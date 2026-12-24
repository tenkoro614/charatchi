import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { HOUR } from "../server/rules.mjs";
import { AppError } from "../server/errors.mjs";
import { createAuth, firebaseConfigFromEnv } from "../server/auth.mjs";
import { startApp, at, tinyJpegDataUrl, fakeLlm, fakeFal, settle, tempDir } from "./helpers.mjs";

async function withApp(options, fn) {
  const ctx = await startApp(options);
  try {
    await fn(ctx);
  } finally {
    await ctx.app.flush();
    await ctx.close();
  }
}

async function createPet(ctx, name = "モチ") {
  const res = await ctx.post("/api/pet", { name });
  assert.equal(res.status, 200);
  return res.body;
}

test("create a pet; a second create needs reset", () =>
  withApp({}, async (ctx) => {
    assert.deepEqual((await ctx.get("/api/state")).body.pet, null);
    const state = await createPet(ctx, "  ぷにぷにぷにぷにぷにぷに長すぎ ");
    assert.equal(state.pet.name, "ぷにぷにぷにぷにぷにぷに");
    assert.equal(state.pet.happiness, 80);
    assert.ok(!("fullness" in state.pet));
    assert.equal((await ctx.post("/api/pet", { name: "x" })).body.error, "petExists");
    assert.equal((await ctx.post("/api/pet", { name: "x", reset: true })).body.pet.name, "x");
  }));

test("security: cross-site origin, non-JSON, foreign Host, path traversal", () =>
  withApp({}, async (ctx) => {
    await createPet(ctx);
    let res = await ctx.post("/api/pat", {}, { origin: "http://evil.example" });
    assert.equal(res.status, 403);
    assert.equal(res.body.error, "origin");
    res = await ctx.request("POST", "/api/pat", "{}", { "content-type": "text/plain" });
    assert.equal(res.status, 415);
    res = await ctx.get("/api/state", { host: "evil.example" });
    assert.equal(res.status, 403);
    assert.equal(res.body.error, "host");
    for (const p of ["/../package.json", "/%2e%2e/package.json", "/.env", "/assets/../../server/app.mjs", "/media/memories/../save.json"]) {
      res = await ctx.get(p);
      assert.equal(res.status, 404, p);
    }
    res = await ctx.get("/");
    assert.equal(res.status, 200);
    assert.match(res.headers["content-security-policy"], /script-src 'self'/);
  }));

test("feed stores a sanitized photo and lifts ごきげん by its nutrition, again and again", () =>
  withApp({}, async (ctx) => {
    await createPet(ctx);
    const { dataUrl } = await tinyJpegDataUrl({ exif: true });
    const res = await ctx.post("/api/feed", { image: dataUrl, caption: "ケーキ", lang: "ja" });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.memory.nutrition, 40);
    assert.equal(res.body.state.pet.happiness, 100); // 80 + 40, clamped
    assert.deepEqual(res.body.delta, { happiness: 20 });
    const photo = await ctx.get(res.body.memory.image);
    assert.equal(photo.status, 200);
    assert.equal(photo.raw.includes("secret-gps-test"), false);
    assert.equal((await sharp(photo.raw).metadata()).format, "jpeg");
    assert.equal((await ctx.post("/api/feed", { image: dataUrl })).status, 200, "a cheerful pet still eats: a photo is never refused");
  }));

test("chat and play", () =>
  withApp({}, async (ctx) => {
    await createPet(ctx);
    let res = await ctx.post("/api/chat", { text: "こんにちは", lang: "ja" });
    assert.equal(res.status, 200);
    assert.equal(res.body.reply, "わーい！");
    assert.equal(res.body.state.chat.length, 2);
    res = await ctx.post("/api/play", { game: "acchimuite", result: { player: 3, pet: 0 } });
    assert.equal(res.status, 200);
    assert.equal(res.body.delta.happiness, 18); // 82 + 32 → 100
    res = await ctx.post("/api/play", { game: "acchimuite", result: { player: 3, pet: 3 } });
    assert.equal(res.body.error, "invalid");
  }));

test("bedtime diary → locked while asleep → wakes up evolved with the new form's voice", () =>
  withApp({}, async (ctx) => {
    await createPet(ctx);
    const { dataUrl } = await tinyJpegDataUrl();
    ctx.advance(3 * HOUR); // 12:00
    assert.equal((await ctx.post("/api/feed", { image: dataUrl, lang: "en" })).status, 200);
    ctx.advance(10 * HOUR); // 22:00
    let res = await ctx.get("/api/state");
    assert.equal(res.body.pet.asleep, true);
    for (const [p, b] of [["/api/pat", {}], ["/api/chat", { text: "hi" }], ["/api/play", { game: "starcatch", result: { score: 1, caught: 1, missed: 0 } }]]) {
      const r = await ctx.post(p, b);
      assert.equal(r.status, 409);
      assert.equal(r.body.error, "sleeping");
    }
    await settle(ctx);
    res = await ctx.get("/api/state");
    assert.equal(res.body.form.kind, "original");
    assert.equal(res.body.pet.evolutionWaiting, true);
    // The diary and the new form stay out of sight until the pet wakes up evolved.
    assert.ok(!res.body.events.some((e) => e.type === "diary"));
    let journal = (await ctx.get("/api/journal")).body;
    assert.equal(journal.days.length, 0);
    assert.deepEqual(journal.forms.map((f) => f.id), [0]);
    assert.equal(ctx.fal.calls.length, 1);
    assert.equal(ctx.fal.calls[0].images.length, 2);

    ctx.advance(9 * HOUR); // 07:00
    res = await ctx.get("/api/state");
    assert.equal(res.body.pet.asleep, false);
    assert.equal(res.body.form.id, 1);
    assert.deepEqual(res.body.events.slice(-2).map((e) => e.type), ["evolved", "diary"]);
    journal = (await ctx.get("/api/journal")).body;
    assert.equal(journal.days[0].diary.title.en, "A fun day");
    assert.equal(journal.days[0].diary.sticker, undefined);
    assert.equal(journal.days[0].evolution.status, "done");
    assert.deepEqual(journal.forms.map((f) => f.id), [1, 0]);

    // The room was redrawn from the first room for the new form, and the pet now knows it lives there.
    assert.equal(ctx.fal.roomCalls.length, 1);
    assert.equal(ctx.fal.roomCalls[0].images.length, 1);
    assert.match(ctx.fal.roomCalls[0].prompt, /Strawberry-print wallpaper/);
    assert.deepEqual(journal.forms.map((f) => f.room.image.split("?")[0]), ["/media/forms/1/room.jpg", "/assets/room.svg"]);
    // Picture addresses name the pet as well, so a browser never shows one pet's cached pictures for another.
    assert.match(journal.forms[0].room.image, /\?v=[0-9a-z]+$/);
    assert.match(journal.forms[0].cells.neutral, /^\/media\/forms\/1\/neutral\.png\?v=[0-9a-z]+$/);
    assert.equal(res.body.form.room.description.en, "A room with strawberry wallpaper.");
    const room = await ctx.get(res.body.form.room.image);
    assert.equal(room.status, 200);
    assert.equal((await sharp(room.raw).metadata()).width, 1024);
    assert.equal((await ctx.post("/api/chat", { text: "hi", lang: "en" })).status, 200);
    assert.match(ctx.llm.calls.at(-1).system, /You live indoors.*A room with strawberry wallpaper\./);
    const voice = res.body.form.voice;
    assert.equal(voice.tap.length, 6);
    assert.ok(voice.tap.every((l) => l.ja && l.en));
    assert.equal(voice.tap[2].face, "happy");
    assert.equal(voice.idle.length, 2);
    const cell = await ctx.get(res.body.form.cells.happy);
    assert.equal(cell.status, 200);
    assert.equal((await sharp(cell.raw).metadata()).width, 512);
  }));

test("when the room can't be drawn the pet still evolves and keeps its room", async () => {
  const fal = fakeFal();
  fal.editRoom = async () => {
    throw new AppError("provider");
  };
  await withApp({ fal }, async (ctx) => {
    await createPet(ctx);
    const { dataUrl } = await tinyJpegDataUrl();
    ctx.advance(3 * HOUR);
    await ctx.post("/api/feed", { image: dataUrl });
    ctx.advance(10 * HOUR);
    await ctx.get("/api/state");
    await settle(ctx);
    ctx.advance(9 * HOUR);
    const res = await ctx.get("/api/state");
    assert.equal(res.body.form.id, 1);
    assert.equal(res.body.form.room.image, "/assets/room.svg");
    assert.match(res.body.form.room.description.en, /cream-walled room/);
  });
});

test("a day without photos gets a diary but no evolution", () =>
  withApp({}, async (ctx) => {
    await createPet(ctx);
    await ctx.post("/api/pat", {});
    ctx.advance(13 * HOUR);
    await ctx.get("/api/state");
    await settle(ctx);
    const journal = (await ctx.get("/api/journal")).body;
    assert.equal(journal.days.length, 1);
    assert.equal(journal.days[0].diaryStatus, "done");
    assert.equal(journal.days[0].evolution.status, "none");
    assert.equal(ctx.fal.calls.length, 0);
  }));

test("a failed evolution can be retried and continues from the drawing step", async () => {
  let failing = true;
  const fal = fakeFal();
  const original = fal.editImage;
  fal.editImage = async (input) => {
    if (failing) throw new AppError("provider");
    return original(input);
  };
  await withApp({ fal }, async (ctx) => {
    await createPet(ctx);
    const { dataUrl } = await tinyJpegDataUrl();
    ctx.advance(3 * HOUR);
    await ctx.post("/api/feed", { image: dataUrl });
    ctx.advance(10 * HOUR);
    await ctx.get("/api/state");
    await settle(ctx);
    let journal = (await ctx.get("/api/journal")).body;
    assert.equal(journal.days[0].evolution.status, "failed");
    const diaryCalls = ctx.llm.calls.length;
    failing = false;
    const key = journal.days[0].key;
    const res = await ctx.post("/api/evolution/retry", { dayKey: key });
    assert.equal(res.status, 200);
    await settle(ctx);
    assert.equal((await ctx.get("/api/journal")).body.days.length, 0); // drawn, but hidden until morning
    assert.equal(ctx.llm.calls.length, diaryCalls); // diary not rewritten
    assert.equal((await ctx.post("/api/evolution/retry", { dayKey: key })).body.error, "jobState");
    ctx.advance(9 * HOUR); // 07:00
    await ctx.get("/api/state");
    journal = (await ctx.get("/api/journal")).body;
    assert.equal(journal.days[0].evolution.status, "done");
  });
});

test("without a fal key the evolution fails with noFal and the diary is kept", async () => {
  const fal = { configured: false, imageModel: "x", editImage: async () => { throw new AppError("noFal"); } };
  await withApp({ fal }, async (ctx) => {
    await createPet(ctx);
    const { dataUrl } = await tinyJpegDataUrl();
    ctx.advance(3 * HOUR);
    await ctx.post("/api/feed", { image: dataUrl });
    ctx.advance(10 * HOUR);
    await ctx.get("/api/state");
    await settle(ctx);
    const day = (await ctx.get("/api/journal")).body.days[0];
    assert.equal(day.diaryStatus, "done");
    assert.deepEqual([day.evolution.status, day.evolution.error], ["failed", "noFal"]);
  });
});

test("without keys the game runs and feeding/chat explain the missing key", async () => {
  const llm = { configured: false, model: "claude-haiku-5-5", json: async () => { throw new AppError("noLlm"); } };
  await withApp({ llm }, async (ctx) => {
    await createPet(ctx);
    const { dataUrl } = await tinyJpegDataUrl();
    let res = await ctx.post("/api/feed", { image: dataUrl });
    assert.equal(res.status, 503);
    assert.equal(res.body.error, "noLlm");
    assert.match(res.body.message.en, /ANTHROPIC_API_KEY/);
    res = await ctx.post("/api/chat", { text: "hi" });
    assert.equal(res.body.error, "noLlm");
    assert.equal((await ctx.post("/api/pat", {})).status, 200);
  });
});

test("turbo: speed, skip ahead with frozen meters, and stops 20 s after the last visit", () =>
  withApp({}, async (ctx) => {
    await createPet(ctx);
    let res = await ctx.post("/api/clock", { speed: 7 });
    assert.equal(res.body.error, "speed");
    res = await ctx.post("/api/clock", { speed: 1440 });
    assert.equal(res.body.clock.speed, 1440);
    ctx.advance(10_000); // 4 game hours
    res = await ctx.get("/api/state");
    assert.equal(res.body.clock.speed, 1440);
    const mood = res.body.pet.happiness;
    // no visits: the background tick does not count
    ctx.advance(60_000);
    ctx.app.tick();
    res = await ctx.get("/api/state");
    assert.equal(res.body.clock.speed, 1);
    // 20 s of turbo after the last visit = 8 game hours, then ×1
    assert.equal(res.body.pet.happiness, mood - 24);
    res = await ctx.post("/api/clock", { jump: "next" });
    assert.equal(res.body.pet.asleep, true);
    assert.equal(res.body.pet.happiness, mood - 24);
  }));

test("turbo can be disabled", () =>
  withApp({ turbo: false }, async (ctx) => {
    await createPet(ctx);
    const res = await ctx.post("/api/clock", { speed: 60 });
    assert.equal(res.status, 403);
    assert.equal(res.body.error, "speed");
    assert.equal((await ctx.get("/api/state")).body.providers.turbo, false);
  }));

test("jobs resume after a restart, and start-over works", async () => {
  const dataDir = await tempDir();
  const llm = fakeLlm();
  let hold;
  const blocked = new Promise((r) => (hold = r));
  const slowLlm = { ...llm, json: async (args) => { await blocked; return llm.json(args); } };
  const first = await startApp({ dataDir, llm: slowLlm });
  await createPet(first);
  await first.post("/api/pat", {});
  first.advance(13 * HOUR);
  await first.get("/api/state");
  await first.app.flush();
  // simulate a crash while the job is running
  const save = JSON.parse(await fs.readFile(path.join(dataDir, "save.json"), "utf8"));
  save.jobs[0].status = "running";
  await fs.writeFile(path.join(dataDir, "save.json"), JSON.stringify(save));
  await first.close();
  hold();

  const second = await startApp({ dataDir, now: first.clock.t });
  try {
    second.app.kickAll();
    await settle(second);
    const journal = (await second.get("/api/journal")).body;
    assert.equal(journal.days[0].diaryStatus, "done");
    const res = await second.post("/api/pet", { name: "新しい", reset: true });
    assert.equal(res.body.pet.name, "新しい");
    assert.equal((await second.get("/api/journal")).body.days.length, 0);
  } finally {
    await second.app.flush();
    await second.close();
  }
});

test("a v1 save is repaired on load", async () => {
  const dataDir = await tempDir();
  await fs.writeFile(path.join(dataDir, "save.json"), JSON.stringify({ version: 1, pet: { name: "古い", sick: true }, forms: [] }));
  await withApp({ dataDir }, async (ctx) => {
    const res = await ctx.get("/api/state");
    assert.equal(res.body.pet.name, "古い");
    assert.equal(res.body.pet.happiness, 80);
  });
});

test("Google login: each signed-in player has a separate save; media is private", async () => {
  const dataDir = await tempDir();
  const auth = await createAuth({
    firebase: { projectId: "demo", apiKey: "k", authDomain: "demo.firebaseapp.com", sdkVersion: "12.18.0" },
    dataDir,
    env: { SESSION_SECRET: "x".repeat(32) },
    verifyIdToken: async (token) => {
      if (!token.startsWith("ok:")) throw new AppError("auth");
      const uid = token.slice(3);
      return { uid, email: `${uid}@example.com`, name: uid, emailVerified: true };
    },
  });
  await withApp({ dataDir, auth }, async (ctx) => {
    assert.equal((await ctx.get("/api/state")).body.error, "auth");
    const config = (await ctx.get("/api/config")).body;
    assert.equal(config.auth.enabled, true);
    assert.equal(config.auth.projectId, "demo");
    assert.equal((await ctx.post("/api/session", { idToken: "bad" })).status, 401);

    const login = async (uid) => {
      const res = await ctx.post("/api/session", { idToken: `ok:${uid}` });
      assert.equal(res.status, 200);
      assert.match(res.headers["set-cookie"][0], /HttpOnly/);
      return { cookie: res.headers["set-cookie"][0].split(";")[0] };
    };
    const alice = await login("alice");
    const bob = await login("bob");
    assert.equal((await ctx.post("/api/pet", { name: "アリス" }, alice)).status, 200);
    assert.equal((await ctx.get("/api/state", bob)).body.pet, null);
    const { dataUrl } = await tinyJpegDataUrl();
    const fed = await ctx.post("/api/feed", { image: dataUrl }, alice);
    assert.equal(fed.status, 200);
    assert.equal((await ctx.get(fed.body.memory.image, alice)).status, 200);
    assert.equal((await ctx.get(fed.body.memory.image, bob)).status, 404);
    assert.equal((await ctx.get(fed.body.memory.image)).status, 401);
    assert.equal((await ctx.get("/api/state", { cookie: `${alice.cookie}x` })).status, 401);
    const html = await ctx.get("/");
    assert.match(html.headers["content-security-policy"], /https:\/\/www\.gstatic\.com/);
    assert.match(html.headers["content-security-policy"], /frame-src 'self' https:\/\/demo\.firebaseapp\.com/);
  });
});

test("ALLOWED_EMAILS restricts who can sign in", async () => {
  const dataDir = await tempDir();
  const auth = await createAuth({
    firebase: { projectId: "demo", apiKey: "k", authDomain: "demo.firebaseapp.com", sdkVersion: "12.18.0" },
    dataDir,
    env: { ALLOWED_EMAILS: "friend@example.com" },
    verifyIdToken: async (token) => ({ uid: token, email: `${token}@example.com`, name: token, emailVerified: true }),
  });
  await withApp({ dataDir, auth }, async (ctx) => {
    assert.equal((await ctx.post("/api/session", { idToken: "stranger" })).body.error, "forbiddenUser");
    assert.equal((await ctx.post("/api/session", { idToken: "friend" })).status, 200);
  });
});

test("kicking the job runner with no jobs does not block later jobs", () =>
  withApp({}, async (ctx) => {
    await createPet(ctx);
    const player = [...ctx.app.players.values()][0];
    await player.jobs.kick();
    await ctx.post("/api/pat", {});
    ctx.advance(13 * HOUR);
    await ctx.get("/api/state");
    await settle(ctx);
    assert.equal((await ctx.get("/api/journal")).body.days[0].diaryStatus, "done");
  }));

test("at() helper sanity", () => {
  assert.ok(at(2026, 11, 28, 9) < at(2026, 11, 28, 10));
});

test("Firebase config comes from the deployer's firebase.config.json, env overrides it, CHARATCHI_LOGIN=off disables it", () => {
  const file = { apiKey: "file-key", projectId: "charatchi", appId: "1:1:web:1" };
  assert.deepEqual(firebaseConfigFromEnv({}, file), {
    apiKey: "file-key", projectId: "charatchi", authDomain: "charatchi.firebaseapp.com", appId: "1:1:web:1", sdkVersion: "12.18.0",
  });
  assert.equal(firebaseConfigFromEnv({ FIREBASE_PROJECT_ID: "other", FIREBASE_API_KEY: "k" }, file).projectId, "other");
  assert.equal(firebaseConfigFromEnv({ CHARATCHI_LOGIN: "off" }, file), null);
  assert.equal(firebaseConfigFromEnv({}, null), null);
});

test("time zones: each pet keeps the bedtime of the zone it was created in", () =>
  withApp({ now: Date.UTC(2026, 10, 28, 12, 0) }, async (ctx) => {
    // 12:00 UTC is 21:00 in Tokyo (awake) …
    let state = (await ctx.post("/api/pet", { name: "a", tz: "Asia/Tokyo" })).body;
    assert.equal(state.clock.tz, "Asia/Tokyo");
    assert.equal(state.clock.tzOffsetMin, 540);
    assert.equal(state.pet.asleep, false);
    assert.equal(state.today.key, "2026-11-28");
    assert.equal(state.clock.nextChangeAt, Date.UTC(2026, 10, 28, 13, 0));
    // … and 02:00 in Honolulu (asleep until 07:00 there).
    state = (await ctx.post("/api/pet", { name: "b", reset: true, tz: "Pacific/Honolulu" })).body;
    assert.equal(state.clock.tzOffsetMin, -600);
    assert.equal(state.pet.asleep, true);
    assert.equal(state.clock.nextChangeAt, Date.UTC(2026, 10, 28, 17, 0));
    assert.equal((await ctx.post("/api/pat")).body.error, "sleeping");
    // A zone the server does not know falls back to the server's own.
    state = (await ctx.post("/api/pet", { name: "c", reset: true, tz: "Mars/Olympus" })).body;
    assert.equal(state.clock.tz, new Intl.DateTimeFormat().resolvedOptions().timeZone);
  }));

test("scheduled tick: needs the secret, then runs night jobs for players who are away", () =>
  withApp({ now: Date.UTC(2026, 10, 28, 3, 0), config: { cronSecret: "s".repeat(24), cronWaitMs: 5000 } }, async (ctx) => {
    await ctx.post("/api/pet", { name: "モチ", tz: "Asia/Tokyo" }); // 12:00 in Tokyo
  await ctx.post("/api/pat", {}); // a day with something in it gets a diary
    const { dataUrl } = await tinyJpegDataUrl();
    assert.equal((await ctx.post("/api/feed", { image: dataUrl })).status, 200);
    ctx.advance(11 * HOUR); // 23:00 in Tokyo, nobody visits
    assert.equal((await ctx.post("/api/cron/tick")).status, 404);
    assert.equal((await ctx.post("/api/cron/tick", {}, { "x-cron-secret": "wrong".repeat(5) })).status, 404);
    const res = await ctx.post("/api/cron/tick", {}, { "x-cron-secret": "s".repeat(24) });
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { players: 1, jobs: 1, unfinished: 0 });
    const player = [...ctx.app.players.values()][0];
    assert.equal(player.state.days["2026-11-28"].evolution.status, "done");
    assert.equal(player.state.pet.pendingFormId, 1);
    const saved = JSON.parse(await fs.readFile(path.join(ctx.dataDir, "save.json"), "utf8"));
    assert.equal(saved.pet.pendingFormId, 1);
  }));

test("/api/wait answers when the running job has finished", () =>
  withApp({ now: Date.UTC(2026, 10, 28, 3, 0) }, async (ctx) => {
    await ctx.post("/api/pet", { name: "モチ", tz: "Asia/Tokyo" });
    const { dataUrl } = await tinyJpegDataUrl();
    await ctx.post("/api/feed", { image: dataUrl });
    ctx.advance(11 * HOUR);
    const state = (await ctx.get("/api/wait")).body;
    assert.deepEqual(state.jobs, []);
    assert.equal(state.pet.evolutionWaiting, true); // drawn, shown at 07:00
  }));

test("POSTs through a proxy are checked against X-Forwarded-Host", () =>
  withApp({}, async (ctx) => {
    await createPet(ctx);
    const proxied = { origin: "https://charatchi.web.app", "x-forwarded-host": "charatchi.web.app" };
    assert.equal((await ctx.post("/api/pat", {}, proxied)).status, 200);
    assert.equal((await ctx.post("/api/pat", {}, { ...proxied, origin: "https://evil.example" })).body.error, "origin");
  }));

test("AI failures are reported as one structured log line; refusals and missing keys are not", async () => {
  const { withAlerts } = await import("../server/alerts.mjs");
  const lines = [];
  const llm = withAlerts(fakeLlm({ fail: () => new AppError("provider", { detail: "500 boom" }) }), "llm", ["json"], (l) => lines.push(JSON.parse(l)));
  assert.equal(llm.configured, true);
  await assert.rejects(() => llm.json({ schema: { properties: {} } }), /provider/);
  assert.equal(lines.length, 1);
  assert.deepEqual(
    { alert: lines[0].alert, provider: lines[0].provider, code: lines[0].code, detail: lines[0].detail, severity: lines[0].severity },
    { alert: "ai-error", provider: "llm", code: "provider", detail: "500 boom", severity: "ERROR" },
  );
  const fal = withAlerts(fakeFal({ fail: () => new AppError("blocked") }), "image", ["editImage", "editRoom"], (l) => lines.push(l));
  await assert.rejects(() => fal.editImage({}), /blocked/);
  assert.equal(lines.length, 1);
  assert.equal((await fal.editRoom({})).length > 0, true);
});

test("the pet's own 2048 session is rewarded, and the bundled game may only be framed by this site", () =>
  withApp({}, async (ctx) => {
    await ctx.post("/api/pet", { name: "モチ" });
    let res = await ctx.post("/api/play", { game: "watch2048", result: { score: 1200, best: 128, moves: 90 } });
    assert.equal(res.status, 200);
    assert.ok(res.body.delta.happiness > 0);
    for (const bad of [{ score: 10, best: 100, moves: 5 }, { score: -1, best: 64, moves: 5 }, { score: 10, best: 64, moves: 9999 }, { score: 10, best: 1, moves: 5 }]) {
      res = await ctx.post("/api/play", { game: "watch2048", result: bad });
      assert.equal(res.status, 400, JSON.stringify(bad));
    }
    const game = await ctx.get("/games/2048/index.html");
    assert.equal(game.status, 200);
    assert.match(game.headers["content-security-policy"], /frame-ancestors 'self'/);
    const novel = await ctx.get("/games/shiwayose/index.html");
    assert.equal(novel.status, 200);
    assert.match(novel.headers["content-security-policy"], /frame-ancestors 'self'/);
    const home = await ctx.get("/");
    assert.match(home.headers["content-security-policy"], /frame-ancestors 'none'/);
    assert.match((await ctx.get("/games/2048/style/fonts/ClearSans-Bold-webfont.woff")).headers["content-type"], /font\/woff/);
    assert.match((await ctx.get("/games/2048/LICENSE.txt")).raw.toString(), /Gabriele Cirulli/);
  }));

/** A fake AI whose answers are held back until `open()` is called: a diary that takes a while to write. */
function slowLlm() {
  const llm = fakeLlm();
  const json = llm.json.bind(llm);
  let open;
  const gate = new Promise((resolve) => { open = resolve; });
  llm.json = async (input) => {
    await gate;
    return json(input);
  };
  return { llm, open };
}

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** A pet at ×1440 just after bedtime, its diary still being written. */
async function turboNight(ctx) {
  await ctx.post("/api/pet", { name: "モチ", tz: "Asia/Tokyo" }); // 12:00 in Tokyo
  await ctx.post("/api/pat", {}); // a day with something in it gets a diary
  await ctx.post("/api/clock", { speed: 1440 });
  ctx.advance(15_000); // 18:00
  await ctx.get("/api/state");
  ctx.advance(12_000); // 22:48
  const night = (await ctx.get("/api/state")).body;
  assert.equal(night.pet.asleep, true);
  assert.equal(night.jobs.length, 1);
}

test("turbo keeps running while the page waits for the night's diary, and the pet wakes at 07:00", async () => {
  const { llm, open } = slowLlm();
  await withApp({ now: Date.UTC(2026, 10, 28, 3, 0), llm }, async (ctx) => {
    await turboNight(ctx);
    const waiting = ctx.get("/api/wait");
    await pause(50);
    ctx.advance(25_000); // ten game hours with the request open the whole time: 08:48
    open();
    const state = (await waiting).body;
    assert.equal(state.clock.speed, 1440);
    assert.equal(state.pet.asleep, false);
  });
});

test("a visit while the page waits does not stop turbo either", async () => {
  const { llm, open } = slowLlm();
  await withApp({ now: Date.UTC(2026, 10, 28, 3, 0), llm }, async (ctx) => {
    await turboNight(ctx);
    const waiting = ctx.get("/api/wait");
    await pause(50);
    ctx.advance(25_000);
    const state = (await ctx.get("/api/state")).body;
    open();
    await waiting;
    assert.equal(state.clock.speed, 1440);
    assert.equal(state.pet.asleep, false);
  });
});

test("turbo still stops when the waiting page goes away", async () => {
  const { llm, open } = slowLlm();
  await withApp({ now: Date.UTC(2026, 10, 28, 3, 0), llm }, async (ctx) => {
    await turboNight(ctx);
    const gone = ctx.abortable("GET", "/api/wait");
    await pause(50);
    gone.abort();
    await pause(50);
    ctx.advance(60_000);
    open();
    const state = (await ctx.get("/api/state")).body;
    assert.equal(state.clock.speed, 1);
    // 22:48 + 8 game hours, then ×1, and the game skips on to the real hour in Tokyo (about 12:02): awake again
    assert.equal(state.pet.asleep, false);
    assert.equal(new Date(state.gameNow).getUTCHours(), new Date(ctx.clock.t).getUTCHours());
  });
});

test("back to normal speed after turbo put the pet to bed, it keeps the player's own day and wakes", () =>
  withApp({ now: Date.UTC(2026, 10, 28, 3, 0) }, async (ctx) => {
    await turboNight(ctx); // 12:00 in Tokyo for real, 22:48 in the game: asleep
    const before = (await ctx.get("/api/state")).body;
    const res = await ctx.post("/api/clock", { speed: 1 });
    assert.equal(res.body.clock.speed, 1);
    assert.equal(res.body.pet.asleep, false);
    assert.equal(res.body.pet.happiness, before.pet.happiness); // skipped like a turbo jump: its ごきげん did not drop
    const lead = res.body.gameNow - ctx.clock.t;
    assert.ok(lead >= 0 && lead % 86_400_000 < 1000, "the game clock reads the real hour"); // whole days ahead
  }));

test("/api/wait answers at 07:00 even if the diary is still being written", async () => {
  const { llm, open } = slowLlm();
  await withApp({ now: Date.UTC(2026, 10, 28, 3, 0), llm, config: { waitMs: 5000 } }, async (ctx) => {
    await turboNight(ctx);
    ctx.advance(10_000); // 02:48
    await ctx.get("/api/state");
    ctx.advance(10_000); // 06:48
    await ctx.get("/api/state");
    ctx.advance(400); // 06:57:36 — morning is 100 real milliseconds away
    const started = Date.now();
    const waiting = ctx.get("/api/wait");
    await pause(30);
    ctx.advance(300);
    const state = (await waiting).body;
    const took = Date.now() - started;
    open();
    assert.ok(took < 2000, "held until the wait ran out");
    assert.equal(state.pet.asleep, false);
    assert.equal(state.jobs.length, 1);
  });
});

test("pats lift the mood five times an hour; after that the page is told the pet has had enough", () =>
  withApp({}, async (ctx) => {
    await createPet(ctx);
    ctx.advance(6 * HOUR); // 15:00, mood down to 62
    let res = await ctx.get("/api/state");
    assert.equal(res.body.pet.pattedEnough, false);
    const before = res.body.pet.happiness;
    for (let i = 0; i < 5; i++) {
      res = await ctx.post("/api/pat", {});
      assert.equal(res.body.delta.happiness, 2);
      ctx.advance(1500);
    }
    assert.equal(res.body.state.pet.happiness, before + 10);
    assert.equal(res.body.state.pet.pattedEnough, true);
    res = await ctx.post("/api/pat", {});
    assert.equal(res.body.delta.happiness, 0);
    ctx.advance(HOUR); // a new hour: pats count again
    res = await ctx.get("/api/state");
    assert.equal(res.body.pet.pattedEnough, false);
    assert.equal((await ctx.post("/api/pat", {})).body.delta.happiness, 2);
  }));
