import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { HOUR, MINUTE, RULES } from "../server/rules.mjs";
import { createSave, pushEvent } from "../server/sim.mjs";
import { cleanSubscription, encrypt, generateKeys, vapidHeader, createPush } from "../server/push.mjs";
import { addDevice, removeDevice, collectNotices, wordNotice, AWAY_MS, REARM, MAX_DEVICES } from "../server/notify.mjs";
import { startApp, at, tinyJpegDataUrl, fakePush, settle, tempDir } from "./helpers.mjs";
import { WISHES } from "../server/wish.mjs";

const b64 = (bytes) => Buffer.from(bytes).toString("base64url");
const unb64 = (text) => Buffer.from(text, "base64url");

/** A browser's side of a subscription: its keys, and how it would read a message. */
function browser(endpoint = "https://fcm.googleapis.com/fcm/send/abc123") {
  const ecdh = crypto.createECDH("prime256v1");
  ecdh.generateKeys();
  const auth = crypto.randomBytes(16);
  return {
    subscription: { endpoint, keys: { p256dh: b64(ecdh.getPublicKey()), auth: b64(auth) } },
    read(body) {
      const salt = body.subarray(0, 16);
      assert.equal(body.readUInt32BE(16), 4096);
      const sender = body.subarray(21, 21 + body[20]);
      const sealed = body.subarray(21 + body[20]);
      const hkdf = (secret, s, info, n) => Buffer.from(crypto.hkdfSync("sha256", secret, s, info, n));
      const secret = hkdf(ecdh.computeSecret(sender), auth, Buffer.concat([Buffer.from("WebPush: info\0"), ecdh.getPublicKey(), sender]), 32);
      const decipher = crypto.createDecipheriv("aes-128-gcm", hkdf(secret, salt, Buffer.from("Content-Encoding: aes128gcm\0"), 16), hkdf(secret, salt, Buffer.from("Content-Encoding: nonce\0"), 12));
      decipher.setAuthTag(sealed.subarray(-16));
      const text = Buffer.concat([decipher.update(sealed.subarray(0, -16)), decipher.final()]);
      assert.equal(text.at(-1), 2, "ends with the last-record mark");
      return text.subarray(0, -1).toString("utf8");
    },
  };
}

test("a message is encrypted exactly as the Web Push standard's own example", () => {
  // RFC 8291, appendix A.
  const body = encrypt(
    "When I grow up, I want to be a watermelon",
    {
      p256dh: "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4",
      auth: "BTBZMqHH6r4Tts7J_aSIgg",
    },
    { salt: unb64("DGv6ra1nlYgDCS1FRnbzlw"), privateKey: unb64("yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw") },
  );
  assert.equal(b64(body.subarray(0, 16)), "DGv6ra1nlYgDCS1FRnbzlw", "the salt comes first");
  assert.equal(body.readUInt32BE(16), 4096);
  assert.equal(body[20], 65);
  assert.equal(b64(body.subarray(21, 86)), "BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8", "then the sender's key");
  assert.equal(b64(body.subarray(86)), "8pfeW0KbunFT06SuDKoJH9Ql87S1QUrdirN6GcG7sFz1y1sqLgVi1VhjVkHsUoEsbI_0LpXMuGvnzQ", "then the sealed text");
});

test("only the subscribed browser can read a message, and each one is sealed differently", () => {
  const mine = browser();
  const text = JSON.stringify({ title: "モチが しんかしたよ！", body: "🍣" });
  const first = encrypt(text, cleanSubscription(mine.subscription));
  const second = encrypt(text, cleanSubscription(mine.subscription));
  assert.equal(mine.read(first), text);
  assert.equal(mine.read(second), text);
  assert.notDeepEqual(first, second);
  assert.throws(() => browser().read(first), "another browser's keys do not open it");
  assert.throws(() => encrypt("x".repeat(4000), cleanSubscription(mine.subscription)));
});

test("the server proves who it is with a signed, short-lived token", () => {
  const keys = generateKeys();
  assert.equal(unb64(keys.publicKey).length, 65);
  assert.equal(unb64(keys.privateKey).length, 32);
  const now = Date.UTC(2026, 10, 30);
  const header = vapidHeader("https://fcm.googleapis.com/fcm/send/abc", keys, "https://example.test", now);
  const [, token, key] = /^vapid t=([\w.-]+), k=([\w-]+)$/.exec(header);
  assert.equal(key, keys.publicKey);
  const [head, claims, signature] = token.split(".");
  assert.deepEqual(JSON.parse(unb64(head)), { typ: "JWT", alg: "ES256" });
  assert.deepEqual(JSON.parse(unb64(claims)), { aud: "https://fcm.googleapis.com", exp: now / 1000 + 12 * 3600, sub: "https://example.test" });
  const point = unb64(keys.publicKey);
  const publicKey = crypto.createPublicKey({ format: "jwk", key: { kty: "EC", crv: "P-256", x: b64(point.subarray(1, 33)), y: b64(point.subarray(33)) } });
  assert.ok(crypto.verify("sha256", Buffer.from(`${head}.${claims}`), { key: publicKey, dsaEncoding: "ieee-p1363" }, unb64(signature)));
});

test("subscriptions are only accepted for real push services", () => {
  const { keys } = browser().subscription;
  const ok = (endpoint) => cleanSubscription({ endpoint, keys });
  for (const endpoint of [
    "https://fcm.googleapis.com/fcm/send/abc",
    "https://updates.push.services.mozilla.com/wpush/v2/abc",
    "https://web.push.apple.com/abc",
    "https://wns2-par02p.notify.windows.com/w/?token=abc",
  ]) assert.equal(ok(endpoint)?.endpoint, endpoint);
  for (const endpoint of [
    "http://fcm.googleapis.com/fcm/send/abc",
    "https://evil.example/fcm.googleapis.com",
    "https://fcm.googleapis.com.evil.example/x",
    "https://127.0.0.1/x",
    "https://metadata.google.internal/computeMetadata/v1/",
    "https://user:pw@fcm.googleapis.com/x",
    "https://fcm.googleapis.com:8443/x",
    "https://push.apple.com/x",
    "not a url",
    "",
  ]) assert.equal(ok(endpoint), null, endpoint);
  const endpoint = "https://fcm.googleapis.com/fcm/send/abc";
  assert.equal(cleanSubscription({ endpoint, keys: { ...keys, auth: "short" } }), null);
  assert.equal(cleanSubscription({ endpoint, keys: { ...keys, p256dh: b64(Buffer.alloc(65, 4)) } }), null, "not a point on the curve");
  assert.equal(cleanSubscription({ endpoint }), null);
  assert.equal(cleanSubscription(null), null);
  assert.deepEqual(Object.keys(ok(endpoint)), ["endpoint", "p256dh", "auth"], "nothing else from the request is kept");
});

test("sending: keys are made once and kept, and the push service's answer says what to do next", async () => {
  const dataDir = await tempDir();
  const calls = [];
  let status = 201;
  const fetchImpl = async (url, init) => {
    calls.push({ url, ...init });
    if (status === 0) throw new Error("offline");
    return { status, ok: status >= 200 && status < 300 };
  };
  const quiet = { warn() {} };
  const push = await createPush({ dataDir, env: {}, fetchImpl, now: () => Date.UTC(2026, 10, 30), log: quiet });
  const again = await createPush({ dataDir, env: {}, fetchImpl, log: quiet });
  assert.equal(again.publicKey, push.publicKey, "the same keys after a restart");
  assert.equal(JSON.parse(await fs.readFile(path.join(dataDir, ".push-keys.json"), "utf8")).publicKey, push.publicKey);
  const fixed = generateKeys();
  const fromEnv = await createPush({ dataDir, env: { VAPID_PUBLIC_KEY: fixed.publicKey, VAPID_PRIVATE_KEY: fixed.privateKey }, fetchImpl, log: quiet });
  assert.equal(fromEnv.publicKey, fixed.publicKey);
  await assert.rejects(createPush({ dataDir, env: { VAPID_PUBLIC_KEY: "nonsense", VAPID_PRIVATE_KEY: "nonsense" }, fetchImpl, log: quiet }));

  const mine = browser();
  const device = { ...cleanSubscription(mine.subscription), origin: "https://pet.example", lang: "en" };
  assert.equal(await push.send(device, { title: "hi" }, { ttl: 60, topic: "care" }), "sent");
  const call = calls.at(-1);
  assert.equal(call.url, device.endpoint);
  assert.equal(call.method, "POST");
  assert.equal(call.redirect, "error");
  assert.equal(call.headers["Content-Encoding"], "aes128gcm");
  assert.equal(call.headers.TTL, "60");
  assert.equal(call.headers.Topic, "care");
  assert.match(call.headers.Authorization, /^vapid t=/);
  assert.match(unb64(call.headers.Authorization.split(".")[1]).toString(), /"sub":"https:\/\/pet\.example"/);
  assert.deepEqual(JSON.parse(mine.read(call.body)), { title: "hi" });

  status = 410;
  assert.equal(await push.send(device, { title: "hi" }), "gone");
  status = 404;
  assert.equal(await push.send(device, { title: "hi" }), "gone");
  status = 500;
  assert.equal(await push.send(device, { title: "hi" }), "failed");
  status = 0;
  assert.equal(await push.send(device, { title: "hi" }), "failed");
});

// ---------------------------------------------------------------- when to notify

function petWithDevice() {
  const start = at(2026, 11, 28, 9);
  const state = createSave({ name: "モチ", realNow: start });
  addDevice(state, { endpoint: "https://fcm.googleapis.com/a", lang: "ja" });
  return { state, start };
}

test("a pet whose ごきげん is low calls once, only when the player is away and it is awake", () => {
  const { state, start } = petWithDevice();
  const away = start + AWAY_MS + 1;
  assert.deepEqual(collectNotices(state, away), [], "nothing to say yet");

  state.pet.happiness = RULES.low - 1;
  assert.deepEqual(collectNotices(state, start + 1000), [], "the player is looking at it");
  const [call, ...rest] = collectNotices(state, away);
  assert.equal(call.kind, "bored", "it waits until they have gone");
  assert.ok(WISHES.includes(call.wish) && !rest.length);
  assert.deepEqual(collectNotices(state, away + HOUR), [], "said once");

  // Cheered up only a little: no second call until it has properly recovered and dipped again.
  state.pet.happiness = RULES.low + REARM - 1;
  collectNotices(state, away + 3 * HOUR);
  state.pet.happiness = RULES.low - 1;
  assert.deepEqual(collectNotices(state, away + 4 * HOUR), []);
  state.pet.happiness = RULES.low + REARM;
  collectNotices(state, away + 5 * HOUR);
  state.pet.happiness = RULES.low - 1;
  assert.deepEqual(collectNotices(state, away + 6 * HOUR).map((n) => n.kind), ["bored"]);

  // A save from when there was an おなか meter too: an empty one says nothing.
  const old = petWithDevice();
  old.state.pet.fullness = 0;
  old.state.push.low = { fullness: false, happiness: false };
  assert.deepEqual(collectNotices(old.state, old.start + AWAY_MS + 1), []);

  const asleep = petWithDevice();
  asleep.state.pet.happiness = 0;
  asleep.state.sim.t = at(2026, 11, 28, 23);
  assert.deepEqual(collectNotices(asleep.state, asleep.start + HOUR), [], "it does not call in its sleep");
  asleep.state.sim.t = at(2026, 11, 29, 7, 30);
  assert.deepEqual(collectNotices(asleep.state, asleep.start + 2 * HOUR).map((n) => n.kind), ["bored"]);
});

test("news is told once: an evolution covers its diary, and nothing is said about what the player watched", () => {
  const { state, start } = petWithDevice();
  const away = start + AWAY_MS + 1;
  pushEvent(state, { type: "diary", at: state.sim.t, dayKey: "2026-11-28" });
  assert.deepEqual(collectNotices(state, away), [{ kind: "diary", dayKey: "2026-11-28" }]);
  assert.deepEqual(collectNotices(state, away + MINUTE), []);

  state.forms.push({ id: 1, kind: "evolved", name: { ja: "すしモチ", en: "Sushi Mochi" } });
  pushEvent(state, { type: "evolved", at: state.sim.t, from: 0, to: 1 });
  pushEvent(state, { type: "diary", at: state.sim.t, dayKey: "2026-11-29" });
  assert.deepEqual(collectNotices(state, away + HOUR), [{ kind: "evolved", formId: 1 }]);

  pushEvent(state, { type: "evolved", at: state.sim.t, from: 1, to: 1 });
  state.clock.seen = away + 2 * HOUR;
  assert.deepEqual(collectNotices(state, away + 2 * HOUR + 1000), [], "they saw it happen");
  assert.deepEqual(collectNotices(state, away + 9 * HOUR), [], "and it is not saved up for later");

  // Without a device there is nothing to do, and a first device starts from now.
  const fresh = createSave({ name: "モチ", realNow: start });
  pushEvent(fresh, { type: "diary", at: fresh.sim.t, dayKey: "2026-11-28" });
  assert.deepEqual(collectNotices(fresh, away), []);
  assert.equal(addDevice(fresh, { endpoint: "https://fcm.googleapis.com/a", lang: "en" }), true);
  assert.deepEqual(collectNotices(fresh, away), [], "old news is not sent to a new device");
});

test("devices: the same one is updated, the oldest makes room, and notices are worded per language", () => {
  const { state } = petWithDevice();
  assert.equal(addDevice(state, { endpoint: "https://fcm.googleapis.com/a", lang: "en" }), false);
  assert.deepEqual(state.push.subs.map((s) => s.lang), ["en"]);
  for (let i = 0; i < MAX_DEVICES + 2; i++) addDevice(state, { endpoint: `https://fcm.googleapis.com/n${i}`, lang: "ja" });
  assert.equal(state.push.subs.length, MAX_DEVICES);
  assert.equal(state.push.subs.at(-1).endpoint, `https://fcm.googleapis.com/n${MAX_DEVICES + 1}`);
  assert.equal(removeDevice(state, "https://fcm.googleapis.com/nope"), false);
  assert.equal(removeDevice(state, state.push.subs[0].endpoint), true);
  assert.equal(state.push.subs.length, MAX_DEVICES - 1);

  state.forms.push({ id: 1, kind: "evolved", name: { ja: "すしモチ", en: "Sushi Mochi" } });
  const ja = wordNotice({ kind: "evolved", formId: 1 }, state, "ja");
  assert.match(ja.message.title, /^モチが しんかしたよ/);
  assert.match(ja.message.body, /すしモチ/);
  const en = wordNotice({ kind: "evolved", formId: 1 }, state, "en");
  assert.equal(en.message.title, "モチ evolved!");
  assert.match(en.message.body, /Sushi Mochi/);
  assert.ok(en.options.ttl >= 6 * 3600);
  const care = wordNotice({ kind: "bored", wish: "watch" }, state, "en");
  assert.deepEqual([care.message.title, care.message.body], ["モチ is calling you", "It wants to watch a video with you."]);
  for (const lang of ["ja", "en"]) assert.equal(new Set(WISHES.map((wish) => wordNotice({ kind: "bored", wish }, state, lang).message.body)).size, WISHES.length);
  assert.deepEqual(care.options, { ttl: 3 * 3600, topic: "care" });
  assert.doesNotMatch(JSON.stringify(["ja", "en"].map((lang) => ["bored", "hello"].map((kind) => wordNotice({ kind }, state, lang).message))), /hungry|おなか/i);
  for (const kind of ["diary", "bored", "hello", "evolved"]) {
    for (const lang of ["ja", "en"]) {
      const { message, options } = wordNotice({ kind }, state, lang);
      assert.ok(message.title && message.body && message.tag && options.ttl > 0, `${kind} ${lang}`);
    }
  }
});

// ---------------------------------------------------------------- through the server

async function withApp(options, fn) {
  const ctx = await startApp({ push: fakePush(), ...options });
  try {
    await fn(ctx);
  } finally {
    await ctx.app.flush();
    await ctx.close();
  }
}

const CRON = { cronSecret: "s".repeat(24), cronWaitMs: 5000 };
const cron = (ctx) => ctx.post("/api/cron/tick", {}, { "x-cron-secret": CRON.cronSecret });
const kinds = (ctx) => ctx.push.sent.map((s) => s.message.title);

test("turning notifications on: the page gets the key, the device is remembered, and the pet says hello", () =>
  withApp({}, async (ctx) => {
    assert.deepEqual((await ctx.get("/api/config")).body.push, { key: "test-push-key" });
    const mine = browser();
    assert.equal((await ctx.post("/api/push/subscribe", { subscription: mine.subscription })).body.error, "noPet");
    await ctx.post("/api/pet", { name: "モチ" });

    for (const subscription of [null, {}, { endpoint: "https://evil.example/x", keys: mine.subscription.keys }, { endpoint: "http://127.0.0.1:1/x", keys: mine.subscription.keys }]) {
      const res = await ctx.post("/api/push/subscribe", { subscription, hello: true });
      assert.equal(res.status, 400);
      assert.equal(res.body.error, "invalid");
    }
    assert.equal(ctx.push.sent.length, 0);

    let res = await ctx.post("/api/push/subscribe", { subscription: mine.subscription, lang: "en", hello: true });
    assert.deepEqual(res.body, { ok: true, devices: 1 });
    assert.equal(ctx.push.sent.length, 1);
    assert.equal(ctx.push.sent[0].endpoint, mine.subscription.endpoint);
    assert.equal(ctx.push.sent[0].message.title, "Notifications are on");

    // The page repeats this at every start; it changes the language and says nothing.
    res = await ctx.post("/api/push/subscribe", { subscription: mine.subscription, lang: "ja" });
    assert.deepEqual(res.body, { ok: true, devices: 1 });
    assert.equal(ctx.push.sent.length, 1);
    const saved = JSON.parse(await fs.readFile(path.join(ctx.dataDir, "save.json"), "utf8"));
    assert.equal(saved.push.subs[0].lang, "ja");
    assert.equal((await ctx.get("/api/state")).body.push, undefined, "devices are never sent to the page");

    // Starting over keeps the devices; turning off forgets this one.
    await ctx.post("/api/pet", { name: "ぷに", reset: true });
    assert.equal([...ctx.app.players.values()][0].state.push.subs.length, 1);
    res = await ctx.post("/api/push/unsubscribe", { endpoint: mine.subscription.endpoint });
    assert.deepEqual(res.body, { ok: true, devices: 0 });
  }));

test("without push set up the page is told so and the routes do not exist", () =>
  withApp({ push: null }, async (ctx) => {
    assert.equal((await ctx.get("/api/config")).body.push, null);
    await ctx.post("/api/pet", { name: "モチ" });
    assert.equal((await ctx.post("/api/push/subscribe", { subscription: browser().subscription })).status, 404);
  }));

test("a player who is away hears that the pet wrote its diary and evolved; one who is looking does not", () =>
  withApp({ now: Date.UTC(2026, 10, 28, 0, 0), config: CRON }, async (ctx) => {
    await ctx.post("/api/pet", { name: "モチ", tz: "Asia/Tokyo" }); // 09:00 in Tokyo
    await ctx.post("/api/push/subscribe", { subscription: browser().subscription, lang: "en" });

    // The day passes with nobody there: its ごきげん has gone down (80 − 3 an hour), but not so far that it calls.
    ctx.clock.t = Date.UTC(2026, 10, 28, 12, 40); // 21:40 in Tokyo
    assert.deepEqual((await cron(ctx)).body, { players: 1, jobs: 0, unfinished: 0 });
    assert.deepEqual(kinds(ctx), []);
    const { dataUrl } = await tinyJpegDataUrl();
    assert.equal((await ctx.post("/api/feed", { image: dataUrl, lang: "en" })).status, 200);

    // Bedtime: the diary is written, but an evolving day keeps it until morning.
    ctx.clock.t = Date.UTC(2026, 10, 28, 13, 1); // 22:01 in Tokyo
    assert.equal((await cron(ctx)).body.jobs, 1);
    assert.deepEqual(kinds(ctx), []);

    // Morning: one notice for the new form and its diary.
    ctx.clock.t = Date.UTC(2026, 10, 28, 22, 1); // 07:01 in Tokyo
    await cron(ctx);
    assert.deepEqual(kinds(ctx), ["モチ evolved!"]);
    assert.match(ctx.push.sent[0].message.body, /^Meet .+\. Its diary/);
    await cron(ctx);
    assert.equal(ctx.push.sent.length, 1);
    const saved = JSON.parse(await fs.readFile(path.join(ctx.dataDir, "save.json"), "utf8"));
    assert.equal(saved.push.event, saved.seq, "what was said is saved, so a restart does not repeat it");
  }));

test("a day without photos: the diary is announced that night; a device the browser dropped is forgotten", () =>
  withApp({ now: Date.UTC(2026, 10, 28, 0, 0), config: CRON }, async (ctx) => {
    await ctx.post("/api/pet", { name: "モチ", tz: "Asia/Tokyo" });
    await ctx.post("/api/push/subscribe", { subscription: browser("https://fcm.googleapis.com/fcm/send/one").subscription });
    await ctx.post("/api/push/subscribe", { subscription: browser("https://web.push.apple.com/two").subscription, lang: "en" });
    await ctx.post("/api/pat", {});
    ctx.clock.t = Date.UTC(2026, 10, 28, 13, 1); // 22:01 in Tokyo: 13 hours at 3 an hour leave its ごきげん well above the low line
    await cron(ctx);
    await settle(ctx);
    assert.deepEqual(kinds(ctx).sort(), ["モチ wrote in its diary", "モチが にっきを 書いたよ"].sort(), "each device in its own language");

    // The page is open in the morning: the player sees the pet wake up, so nothing is sent.
    ctx.clock.t = Date.UTC(2026, 10, 28, 22, 0, 30);
    await ctx.get("/api/state");
    ctx.app.tick();
    await ctx.app.idle();
    assert.equal(ctx.push.sent.length, 2);

    // Later the push service says one device is gone.
    ctx.push.result = "gone";
    ctx.clock.t = Date.UTC(2026, 10, 29, 12, 0); // 21:00 the next day: a second day alone, and its ごきげん is low
    await cron(ctx);
    assert.equal(ctx.push.sent.length, 4);
    assert.equal(ctx.push.sent.at(-1).message.tag, "care");
    assert.ok(kinds(ctx).includes("モチ is calling you") || kinds(ctx).includes("モチが よんでいるよ"));
    assert.equal([...ctx.app.players.values()][0].state.push.subs.length, 0);
    await cron(ctx);
    assert.equal(ctx.push.sent.length, 4);
  }));
