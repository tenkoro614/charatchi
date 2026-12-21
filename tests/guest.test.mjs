// Starting without an account, signing in later, and the first minutes with a new pet.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { HOUR, MINUTE, RULES } from "../server/rules.mjs";
import { AppError } from "../server/errors.mjs";
import { createAuth } from "../server/auth.mjs";
import { startApp, at, tinyJpegDataUrl, fakeFal, settle, tempDir } from "./helpers.mjs";

const FIREBASE = { projectId: "demo", apiKey: "k", authDomain: "demo.firebaseapp.com", sdkVersion: "12.18.0" };

async function withApp(options, fn) {
  const ctx = await startApp(options);
  try {
    await fn(ctx);
  } finally {
    await settle(ctx);
    await ctx.app.flush();
    await ctx.close();
  }
}

async function loginApp(options, fn, env = {}) {
  const dataDir = await tempDir();
  const auth = await createAuth({
    firebase: FIREBASE,
    dataDir,
    env: { SESSION_SECRET: "x".repeat(32), ...env },
    now: () => options.clockRef?.t ?? Date.now(),
    verifyIdToken: async (token) => {
      if (!token.startsWith("ok:")) throw new AppError("auth");
      const uid = token.slice(3);
      return { uid, email: `${uid}@example.com`, name: uid, emailVerified: true };
    },
  });
  return withApp({ dataDir, auth, ...options }, fn);
}

const cookieOf = (res) => ({ cookie: res.headers["set-cookie"][0].split(";")[0] });

async function guest(ctx) {
  const res = await ctx.post("/api/guest", {});
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.user, { guest: true });
  assert.match(res.headers["set-cookie"][0], /HttpOnly/);
  assert.match(res.headers["set-cookie"][0], /Max-Age=34560000/); // 400 days
  return cookieOf(res);
}

const usersIn = async (dataDir) => (await fs.readdir(path.join(dataDir, "users")).catch(() => [])).sort();

test("a guest plays without signing in, with a save of their own", () =>
  loginApp({}, async (ctx) => {
    assert.equal((await ctx.get("/api/config")).body.auth.guest, true);
    assert.equal((await ctx.get("/api/state")).body.error, "auth");
    const a = await guest(ctx);
    const b = await guest(ctx);
    assert.notEqual(a.cookie, b.cookie);
    assert.deepEqual((await ctx.get("/api/config", a)).body.user, { guest: true });
    assert.equal((await ctx.post("/api/pet", { name: "ゲスト" }, a)).status, 200);
    assert.equal((await ctx.get("/api/state", a)).body.pet.name, "ゲスト");
    assert.equal((await ctx.get("/api/state", b)).body.pet, null);
    // Asking again with a session keeps the same guest.
    const again = await ctx.post("/api/guest", {}, a);
    assert.equal(again.headers["set-cookie"], undefined);
    const dirs = await usersIn(ctx.dataDir);
    assert.equal(dirs.length, 1);
    assert.match(dirs[0], /^g-[0-9a-f]{32}$/);
  }));

test("no guests where only listed accounts may play, or when switched off", async () => {
  await loginApp({}, async (ctx) => {
    assert.equal((await ctx.get("/api/config")).body.auth.guest, false);
    assert.equal((await ctx.post("/api/guest", {})).body.error, "auth");
  }, { ALLOWED_EMAILS: "friend@example.com" });
  await loginApp({}, async (ctx) => {
    assert.equal((await ctx.post("/api/guest", {})).body.error, "auth");
  }, { CHARATCHI_GUEST: "off" });
});

test("only so many guests may start from one address in a day", () =>
  loginApp({ config: { guestsPerIp: 2 } }, async (ctx) => {
    await guest(ctx);
    await guest(ctx);
    const res = await ctx.post("/api/guest", {});
    assert.equal(res.status, 429);
    assert.equal(res.body.error, "guestLimit");
    ctx.advance(25 * HOUR);
    await guest(ctx);
  }));

test("signing in moves the guest's pet, photos and all, to the account", () =>
  loginApp({}, async (ctx) => {
    const g = await guest(ctx);
    const pet = (await ctx.post("/api/pet", { name: "ひっこし" }, g)).body.pet;
    const { dataUrl } = await tinyJpegDataUrl();
    const fed = await ctx.post("/api/feed", { image: dataUrl }, g);
    assert.equal(fed.status, 200);

    const login = await ctx.post("/api/session", { idToken: "ok:alice" }, g);
    assert.equal(login.status, 200);
    assert.equal(login.body.kept, "guest");
    assert.equal(login.body.user.email, "alice@example.com");
    const alice = cookieOf(login);
    const state = (await ctx.get("/api/state", alice)).body;
    assert.equal(state.pet.id, pet.id);
    assert.equal(state.pet.name, "ひっこし");
    assert.equal((await ctx.get(fed.body.memory.image, alice)).status, 200);
    // The guest's own folder is gone, and the old guest cookie now has an empty save.
    const dirs = await usersIn(ctx.dataDir);
    assert.equal(dirs.length, 1);
    assert.match(dirs[0], /^u-/);
    assert.equal((await ctx.get("/api/state", g)).body.pet, null);
    // Signing in again later (no guest session) just signs in.
    const later = await ctx.post("/api/session", { idToken: "ok:alice" });
    assert.equal(later.body.kept, null);
    assert.equal((await ctx.get("/api/state", cookieOf(later))).body.pet.name, "ひっこし");
  }));

test("an account that already has a pet: the player chooses which one to keep", () =>
  loginApp({}, async (ctx) => {
    const alice = cookieOf(await ctx.post("/api/session", { idToken: "ok:alice" }));
    await ctx.post("/api/pet", { name: "まえから" }, alice);

    const g1 = await guest(ctx);
    await ctx.post("/api/pet", { name: "ゲストの子" }, g1);
    const conflict = await ctx.post("/api/session", { idToken: "ok:alice" }, g1);
    assert.equal(conflict.status, 409);
    assert.equal(conflict.body.error, "saveConflict");
    assert.equal(conflict.body.guest.name, "ゲストの子");
    assert.equal(conflict.body.account.name, "まえから");
    assert.equal(conflict.headers["set-cookie"], undefined);
    // Nothing changed yet.
    assert.equal((await ctx.get("/api/state", g1)).body.pet.name, "ゲストの子");
    assert.equal((await ctx.get("/api/state", alice)).body.pet.name, "まえから");

    const keepAccount = await ctx.post("/api/session", { idToken: "ok:alice", keep: "account" }, g1);
    assert.equal(keepAccount.body.kept, "account");
    assert.equal((await ctx.get("/api/state", cookieOf(keepAccount))).body.pet.name, "まえから");
    assert.equal((await ctx.get("/api/state", g1)).body.pet, null);

    const g2 = await guest(ctx);
    await ctx.post("/api/pet", { name: "あたらしい子" }, g2);
    const keepGuest = await ctx.post("/api/session", { idToken: "ok:alice", keep: "guest" }, g2);
    assert.equal(keepGuest.body.kept, "guest");
    assert.equal((await ctx.get("/api/state", alice)).body.pet.name, "あたらしい子");
    assert.deepEqual((await usersIn(ctx.dataDir)).map((d) => d[0]), ["u"]);

    // A guest with no pet yet simply signs in.
    const g3 = await guest(ctx);
    const plain = await ctx.post("/api/session", { idToken: "ok:alice" }, g3);
    assert.equal(plain.body.kept, "account");
    assert.equal((await ctx.get("/api/state", cookieOf(plain))).body.pet.name, "あたらしい子");
  }));

test("a guest can only chat so much in a day", () =>
  loginApp({}, async (ctx) => {
    const g = await guest(ctx);
    await ctx.post("/api/pet", { name: "おしゃべり" }, g);
    for (let i = 0; i < RULES.guest.chatsPerDay; i++) {
      assert.equal((await ctx.post("/api/chat", { text: `hi ${i}` }, g)).status, 200);
    }
    assert.equal((await ctx.post("/api/chat", { text: "one more" }, g)).body.error, "guestChat");
  }));

test("a guest who never signed in and stays away is forgotten; one who comes back is kept", async () => {
  const dataDir = await tempDir();
  const clockRef = { t: at(2026, 11, 28, 9) };
  const make = () => createAuth({ firebase: FIREBASE, dataDir, env: { SESSION_SECRET: "x".repeat(32) }, now: () => clockRef.t });
  let gone, stays;
  await withApp({ dataDir, auth: await make(), now: clockRef.t }, async (ctx) => {
    gone = await guest(ctx);
    stays = await guest(ctx);
    await ctx.post("/api/pet", { name: "さよなら" }, gone);
    await ctx.post("/api/pet", { name: "ただいま" }, stays);
  });
  clockRef.t += 40 * 24 * HOUR;
  await withApp({ dataDir, auth: await make(), now: clockRef.t }, async (ctx) => {
    // The cookie is renewed for a guest who comes back.
    const config = await ctx.get("/api/config", stays);
    assert.match(config.headers["set-cookie"][0], /Max-Age=34560000/);
    assert.equal((await ctx.get("/api/state", stays)).body.pet.name, "ただいま");
  });
  clockRef.t += 40 * 24 * HOUR;
  await withApp({ dataDir, auth: await make(), now: clockRef.t }, async (ctx) => {
    assert.equal((await usersIn(dataDir)).length, 1);
    assert.equal((await ctx.get("/api/state", stays)).body.pet.name, "ただいま");
    assert.equal((await ctx.get("/api/state", gone)).body.pet, null);
  });
});

// ------------------------------------------------------------------ the first minutes

const introPet = async (ctx, headers) => (await ctx.post("/api/pet", { name: "モチ", intro: true }, headers)).body;

test("a pet that introduces itself starts not quite cheerful and remembers how far it got", () =>
  withApp({}, async (ctx) => {
    const state = await introPet(ctx);
    assert.equal(state.pet.happiness, RULES.intro.happiness);
    assert.ok(RULES.intro.happiness >= RULES.low && RULES.intro.happiness < RULES.startStats.happiness, "low enough that its first photo shows, never so low that it starts out sad");
    assert.deepEqual(state.intro, { step: "pat", done: false, first: null });
    assert.equal((await ctx.post("/api/intro", { step: "feed" })).body.intro.step, "feed");
    assert.equal((await ctx.post("/api/intro", { step: "nonsense" })).body.error, "invalid");
    assert.equal((await ctx.post("/api/intro", { done: true })).body.intro.done, true);
    assert.equal((await ctx.post("/api/intro", { step: "pat" })).body.intro.step, "feed");
    // Starting over does not start the introduction again; a plain new pet never has one.
    assert.equal((await ctx.post("/api/pet", { name: "x", reset: true, intro: true })).body.intro, null);
  }));

test("the first photo makes a new pet evolve within minutes; that night it only writes its diary", () =>
  withApp({}, async (ctx) => {
    await introPet(ctx);
    const { dataUrl } = await tinyJpegDataUrl();
    const fed = await ctx.post("/api/feed", { image: dataUrl });
    assert.equal(fed.status, 200);
    assert.equal(fed.body.state.intro.first, "queued");
    assert.equal(fed.body.state.jobs[0].kind, "first");
    assert.equal(fed.body.state.today.fresh, 0); // this photo is spoken for: it won't count again tonight
    await settle(ctx);
    const state = (await ctx.get("/api/state")).body;
    assert.equal(state.intro.first, "done");
    assert.equal(state.form.id, 1);
    assert.equal(state.form.early, true);
    assert.equal(state.form.room.image, "/assets/room.svg");
    assert.equal(state.jobs.length, 0);
    assert.deepEqual(state.events.map((e) => e.type), ["evolved"]);
    assert.equal(ctx.fal.calls.length, 1);
    assert.equal(ctx.fal.calls[0].images.length, 2);
    assert.equal(ctx.fal.roomCalls.length, 0);
    assert.equal((await ctx.get("/media/forms/1/neutral.png")).status, 200);
    assert.equal((await ctx.get("/api/journal")).body.forms[0].early, true);

    // Bedtime: a diary, and no second evolution from the same photo.
    ctx.advance(13 * HOUR);
    await ctx.get("/api/state");
    await settle(ctx);
    const journal = (await ctx.get("/api/journal")).body;
    assert.equal(journal.days[0].diaryStatus, "done");
    assert.equal(journal.days[0].evolution.status, "none");
    assert.equal(ctx.fal.calls.length, 1);
    assert.equal(journal.forms.length, 2);
  }));

test("a photo eaten later that day still makes it evolve overnight, from that photo alone", () =>
  withApp({}, async (ctx) => {
    await introPet(ctx);
    const { dataUrl } = await tinyJpegDataUrl();
    await ctx.post("/api/feed", { image: dataUrl });
    await settle(ctx);
    ctx.advance(8 * HOUR);
    const second = await ctx.post("/api/feed", { image: dataUrl });
    assert.equal(second.status, 200);
    assert.equal(second.body.state.today.counts.feeds, 2);
    assert.equal(second.body.state.today.fresh, 1);
    ctx.advance(5 * HOUR);
    await ctx.get("/api/state");
    await settle(ctx);
    assert.equal(ctx.fal.calls.length, 2);
    assert.equal(ctx.fal.calls[1].images.length, 2); // the pet as it is, and the second photo only
    ctx.advance(9 * HOUR);
    assert.equal((await ctx.get("/api/state")).body.form.id, 2);
  }));

test("if the first evolution can't be drawn, the photo makes the pet evolve overnight as usual", () => {
  let broken = true;
  const fal = fakeFal({ fail: null });
  const draw = fal.editImage.bind(fal);
  fal.editImage = async (input) => {
    if (broken) throw new AppError("provider");
    return draw(input);
  };
  return withApp({ fal }, async (ctx) => {
    await introPet(ctx);
    const { dataUrl } = await tinyJpegDataUrl();
    await ctx.post("/api/feed", { image: dataUrl });
    await settle(ctx);
    let state = (await ctx.get("/api/state")).body;
    assert.equal(state.intro.first, "failed");
    assert.equal(state.form.id, 0);
    assert.equal(state.jobs.length, 0);
    broken = false;
    // A second photo does not start a first evolution again.
    ctx.advance(8 * HOUR);
    assert.equal((await ctx.post("/api/feed", { image: dataUrl })).body.state.jobs.length, 0);
    ctx.advance(5 * HOUR);
    await ctx.get("/api/state");
    await settle(ctx);
    ctx.advance(9 * HOUR);
    state = (await ctx.get("/api/state")).body;
    assert.equal(state.form.id, 1);
    assert.equal(state.form.early, false);
  });
});

test("a pet without an introduction evolves only overnight", () =>
  withApp({}, async (ctx) => {
    await ctx.post("/api/pet", { name: "ふつう" });
    const { dataUrl } = await tinyJpegDataUrl();
    const fed = await ctx.post("/api/feed", { image: dataUrl });
    assert.equal(fed.body.state.jobs.length, 0);
    assert.equal(fed.body.state.intro, null);
  }));

test("born at night, a new pet stays up to meet its player, then sleeps", () =>
  withApp({ now: at(2026, 11, 28, 23, 30) }, async (ctx) => {
    const state = await introPet(ctx);
    assert.equal(state.pet.asleep, false);
    assert.equal(state.pet.upLate, true);
    assert.equal(state.clock.nextChangeAt, at(2026, 11, 28, 23, 30) + RULES.intro.awakeMs);
    assert.equal((await ctx.post("/api/pat", {})).status, 200);
    const { dataUrl } = await tinyJpegDataUrl();
    assert.equal((await ctx.post("/api/feed", { image: dataUrl })).status, 200);
    await settle(ctx);
    let now = (await ctx.get("/api/state")).body;
    assert.equal(now.form.id, 1); // revealed at once: it is awake
    assert.equal(now.today.key, "2026-11-29"); // what it does tonight belongs to tomorrow's diary
    assert.equal(now.today.counts.feeds, 1);

    ctx.advance(RULES.intro.awakeMs + MINUTE);
    now = (await ctx.get("/api/state")).body;
    assert.equal(now.pet.asleep, true);
    assert.equal((await ctx.post("/api/pat", {})).body.error, "sleeping");

    // The next evening its first diary covers the night it was born.
    ctx.advance(23 * HOUR);
    await ctx.get("/api/state");
    await settle(ctx);
    const journal = (await ctx.get("/api/journal")).body;
    assert.equal(journal.days[0].key, "2026-11-29");
    assert.equal(journal.days[0].diaryStatus, "done");
    assert.equal(journal.days[0].counts.feeds, 1);
  }));

test("a pet without an introduction born at night is asleep, as before", () =>
  withApp({ now: at(2026, 11, 28, 23, 30) }, async (ctx) => {
    const state = (await ctx.post("/api/pet", { name: "ねむい" })).body;
    assert.equal(state.pet.asleep, true);
    assert.equal(state.pet.upLate, false);
  }));
