// What is new, and how often everything has been played: a NEW mark for three days until the player tries a game or
// an episode (public/news.js), and the totals of every player together (server/tally.mjs).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { GAME_NAMES } from "../server/plays.mjs";
import { GAME_RELEASED, isRecent, whatsNew, newFirst, byNewest } from "../public/news.js";
import { FEED } from "../public/shows/feed.js";
import { createAuth } from "../server/auth.mjs";
import { AppError } from "../server/errors.mjs";
import { startApp, settle, tempDir } from "./helpers.mjs";

const DAY = 24 * 60 * 60 * 1000;
const NOON_JST = (y, m, d) => Date.UTC(y, m - 1, d, 3); // the pet is awake
const BASEBALL = { level: "hard", captain: "panda", rival: "pizza", runs: 4, petRuns: 0, hits: 6, homers: 1, won: true };
const PUZZLE = { score: 1200, best: 128, moves: 90 };
const RACE = { level: "easy", course: "night", rider: "panda", rival: "pizza", place: 2, petPlace: 1, time: 71.2 };

async function loginApp(options, fn) {
  const dataDir = options.dataDir ?? (await tempDir());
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
  const ctx = await startApp({ ...options, dataDir, auth });
  try {
    await fn(ctx);
  } finally {
    await settle(ctx);
    await ctx.app.flush();
    await ctx.close();
  }
}
const signIn = async (ctx, name) => ({ cookie: (await ctx.post("/api/session", { idToken: `ok:${name}` })).headers["set-cookie"][0].split(";")[0] });

test("every game in the Play sheet has the day it came out", () => {
  assert.deepEqual(Object.keys(GAME_RELEASED).sort(), Object.keys(GAME_NAMES).sort());
  for (const day of [...Object.values(GAME_RELEASED), ...FEED.map((e) => e.released)]) assert.ok(Number.isFinite(Date.parse(`${day}T00:00:00Z`)), day);
});

test("a game or an episode is new for three days from the day it came out, until it is tried", () => {
  const from = Date.parse("2026-12-05T00:00:00Z");
  assert.equal(isRecent("2026-12-05", from), true);
  assert.equal(isRecent("2026-12-05", from + 3 * DAY - 1), true);
  assert.equal(isRecent("2026-12-05", from + 3 * DAY), false);
  const now = NOON_JST(2026, 12, 6);
  assert.deepEqual(whatsNew({}, now).games, ["mochirace", "mochibaseball", "mochibottle", "mochirail", "shiwayose"]);
  assert.deepEqual(whatsNew({ played: { mochibaseball: 1 } }, now).games, ["mochirace", "mochibottle", "mochirail", "shiwayose"]);
  const shows = whatsNew({}, now).shows;
  assert.ok(shows.includes("rocket-wait") && shows.includes("japan-company"));
  assert.ok(!whatsNew({}, NOON_JST(2026, 12, 9)).shows.includes("japan-company"), "out on the 5th, new no more on the 8th");
  assert.ok(!whatsNew({ watched: { "rocket-wait": { count: 1 } } }, now).shows.includes("rocket-wait"));
  assert.deepEqual(whatsNew({}, NOON_JST(2027, 1, 1)), { games: [], shows: [], study: [] }, "a month on, nothing is new");
});

test("the NEW marks go when a player tries the thing, for that player only; plays and views are counted for everybody", async () => {
  const dataDir = await tempDir();
  await loginApp({ dataDir, now: NOON_JST(2026, 12, 6) }, async (ctx) => {
    const alice = await signIn(ctx, "alice");
    const bob = await signIn(ctx, "bob");
    let mine = (await ctx.post("/api/pet", { name: "アリスのペット" }, alice)).body.whatsNew;
    await ctx.post("/api/pet", { name: "ボブのペット" }, bob);
    assert.deepEqual(mine.games, ["mochirace", "mochibaseball", "mochibottle", "mochirail", "shiwayose"]);
    assert.ok(mine.shows.includes("rocket-wait"));

    mine = (await ctx.post("/api/play", { game: "mochibaseball", result: BASEBALL }, alice)).body.state.whatsNew;
    assert.deepEqual(mine.games, ["mochirace", "mochibottle", "mochirail", "shiwayose"]);
    mine = (await ctx.post("/api/watch", { show: "rocket-wait" }, alice)).body.state.whatsNew;
    assert.ok(!mine.shows.includes("rocket-wait"));
    const bobs = (await ctx.post("/api/play", { game: "watch2048", result: PUZZLE }, bob)).body.state.whatsNew;
    assert.deepEqual(bobs.games, ["mochirace", "mochibaseball", "mochibottle", "mochirail", "shiwayose"], "Bob has not tried them");
    assert.ok(bobs.shows.includes("rocket-wait"));

    await ctx.post("/api/play", { game: "mochibaseball", result: BASEBALL }, bob);
    await ctx.post("/api/watch", { show: "rocket-wait" }, bob);
    await ctx.post("/api/watch", { show: "rocket-wait" }, bob);
    assert.deepEqual((await ctx.get("/api/games", bob)).body.plays, { mochibaseball: 2, watch2048: 1 });
    const list = (await ctx.get("/api/shows", alice)).body.shows;
    assert.equal(list.find((s) => s.id === "rocket-wait").plays, 3);
    assert.equal(list.find((s) => s.id === "uk-day").plays, 0);
    // A like answers with the list too, and the counts are still there.
    const liked = (await ctx.post("/api/shows/like", { show: "uk-day", liked: true }, alice)).body.shows;
    assert.equal(liked.find((s) => s.id === "rocket-wait").plays, 3);

    // A game that fails its check is not counted.
    assert.notEqual((await ctx.post("/api/play", { game: "nosuchgame", result: PUZZLE }, bob)).status, 200);
  });

  // Only the totals are kept, and they are still there when the server starts again.
  const saved = JSON.parse(await fs.readFile(path.join(dataDir, "tally.json"), "utf8"));
  assert.deepEqual(saved, { games: { mochibaseball: 2, watch2048: 1 }, shows: { "rocket-wait": 3 } });
  await loginApp({ dataDir, now: NOON_JST(2027, 1, 1) }, async (ctx) => {
    const alice = await signIn(ctx, "alice");
    assert.equal((await ctx.get("/api/games", alice)).body.plays.mochibaseball, 2);
    const res = await ctx.post("/api/play", { game: "mochirace", result: RACE }, alice);
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.state.whatsNew, { games: [], shows: [], study: [] }, "a month on, nothing is new");
    assert.equal((await ctx.get("/api/games", alice)).body.plays.mochirace, 1);
  });
});

test("an older save without state.played still knows which games the player has tried", async () => {
  const dataDir = await tempDir();
  await loginApp({ dataDir, now: NOON_JST(2026, 12, 6) }, async (ctx) => {
    const alice = await signIn(ctx, "alice");
    await ctx.post("/api/pet", { name: "アリスのペット" }, alice);
    assert.equal((await ctx.post("/api/play", { game: "mochirace", result: RACE }, alice)).status, 200);
  });
  const file = (await fs.readdir(path.join(dataDir, "users"), { recursive: true })).find((f) => f.endsWith("save.json"));
  assert.ok(file, "the save is on disk");
  const statePath = path.join(dataDir, "users", file);
  const state = JSON.parse(await fs.readFile(statePath, "utf8"));
  assert.deepEqual(state.played, { mochirace: 1 });
  delete state.played;
  await fs.writeFile(statePath, JSON.stringify(state));
  await loginApp({ dataDir, now: NOON_JST(2026, 12, 6) + 60_000 }, async (ctx) => {
    const alice = await signIn(ctx, "alice");
    const news = (await ctx.get("/api/state", alice)).body.whatsNew;
    assert.deepEqual(news.games, ["mochibaseball", "mochibottle", "mochirail", "shiwayose"], "mochirace was played: worked out from the day's events");
  });
});

test("new things go first, newest on top, and the rest keep their order", () => {
  const items = [{ id: "a", d: "2026-11-29" }, { id: "b", d: "2026-12-08" }, { id: "c", d: "2026-12-01" }, { id: "d", d: "2026-12-09" }];
  const order = newFirst(items, (x) => x.d >= "2026-12-08", (x) => x.d).map((x) => x.id);
  assert.deepEqual(order, ["d", "b", "a", "c"]);
  assert.deepEqual(newFirst(items, () => false, (x) => x.d), items);
});

test("byNewest puts the newest first, and settles a shared day by the list's order", () => {
  const items = [{ id: "a", d: "2026-12-01" }, { id: "b", d: "2026-12-05" }, { id: "c", d: "2026-12-01" }, { id: "d", d: "2026-12-05" }];
  assert.deepEqual(byNewest(items, (x) => x.d).map((x) => x.id), ["b", "d", "a", "c"]);
  assert.deepEqual(byNewest(items, (x) => x.d, true).map((x) => x.id), ["d", "b", "c", "a"]);
  assert.equal(items[0].id, "a", "the list itself is left alone");
});
