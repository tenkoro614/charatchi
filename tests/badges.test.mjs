// The number an app's icon wears on the home screen (server/badges.mjs): one interface, one count per app.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GAMES } from "../server/rules.mjs";
import { BADGES, badgeCounts } from "../server/badges.mjs";
import { SHOW_IDS } from "../public/shows/feed.js";
import { TOPIC_IDS } from "../public/study/topics.js";
import { startApp, settle } from "./helpers.mjs";

const read = (name) => readFileSync(new URL(`../public/${name}`, import.meta.url), "utf8");
const APPS = ["feed", "play", "watch", "study", "diary", "plans", "shop", "sns"];
const NOW = Date.parse("2026-12-19T03:00:00Z");
const facts = (over = {}) => ({ played: {}, diaryKeys: [], plansToday: [], now: NOW, ...over });
const save = (over = {}) => ({ pet: { happiness: 80 }, watched: {}, study: {}, diaryRead: "", ...over });

test("every app tells its number through the same interface, and the page has a place for each", () => {
  assert.deepEqual(BADGES.map((b) => b.app), APPS);
  for (const b of BADGES) assert.equal(typeof b.count, "function", b.app);
  const html = read("index.html");
  for (const app of APPS) assert.match(html, new RegExp(`id="badge-${app}"`), app);
  assert.doesNotMatch(html, /play-new|tv-new|study-new|diary-dot|plans-dot/, "the NEW tags and dots on the icons are gone");
  assert.doesNotMatch(read("invite.js") + read("styles.css"), /ticket-badge/, "and so is the little ticket");
});

test("しんか wears 1 only while a photo is what the pet asks for", () => {
  assert.equal(badgeCounts(save(), facts()).feed, 0);
  assert.equal(badgeCounts(save({ pet: { happiness: 5 } }), facts({ wish: "photo" })).feed, 1);
  assert.equal(badgeCounts(save({ pet: { happiness: 5 } }), facts({ wish: "play" })).feed, 0);
});

test("ゲーム, どうが and べんきょう count what has not been played, seen or passed", () => {
  const fresh = badgeCounts(save(), facts());
  assert.deepEqual([fresh.play, fresh.watch, fresh.study], [GAMES.length, SHOW_IDS.length, TOPIC_IDS.length]);
  const some = badgeCounts(
    save({
      watched: { [SHOW_IDS[0]]: { show: SHOW_IDS[0], count: 2 } },
      study: { [TOPIC_IDS[0]]: { passed: true }, [TOPIC_IDS[1]]: { passed: false, tries: 3 } },
    }),
    facts({ played: { [GAMES[0]]: 4, [GAMES[1]]: 1 } }),
  );
  assert.deepEqual([some.play, some.watch, some.study], [GAMES.length - 2, SHOW_IDS.length - 1, TOPIC_IDS.length - 1], "a failed exam still counts");
});

test("にっき counts the days not read yet, and カレンダー today's plans still ahead", () => {
  const diaryKeys = ["2026-11-26", "2026-11-27", "2026-11-28"];
  assert.equal(badgeCounts(save(), facts({ diaryKeys })).diary, 3);
  assert.equal(badgeCounts(save({ diaryRead: "2026-11-27" }), facts({ diaryKeys })).diary, 1);
  assert.equal(badgeCounts(save({ diaryRead: "2026-11-28" }), facts({ diaryKeys })).diary, 0);
  const plansToday = [{ status: "planned" }, { status: "done" }, { status: "planned" }, { status: "missed" }];
  assert.equal(badgeCounts(save(), facts({ plansToday })).plans, 2);
});

test("while the pet sleeps the locked apps wear nothing; the diary and the calendar keep theirs", () => {
  const counts = badgeCounts(save({ pet: { happiness: 0 } }), facts({ diaryKeys: ["2026-11-28"], plansToday: [{ status: "planned" }] }), { asleep: true });
  assert.deepEqual(counts, { feed: 0, play: 0, watch: 0, study: 0, diary: 1, plans: 1, shop: 0, sns: 0 });
});

test("the game sends the numbers with its state, and they move as the player plays and plans", async () => {
  const ctx = await startApp({});
  try {
    await ctx.post("/api/pet", { name: "モチ" });
    let state = (await ctx.get("/api/state")).body;
    assert.deepEqual(Object.keys(state.badges), APPS);
    assert.deepEqual([state.badges.play, state.badges.diary, state.badges.plans], [GAMES.length, 0, 0]);
    await ctx.post("/api/play", { game: "starcatch", result: { score: 5, caught: 5, missed: 1 } });
    await ctx.post("/api/plans", { title: "えんそく", dayKey: "2026-11-28", time: "15:00" });
    state = (await ctx.get("/api/state")).body;
    assert.deepEqual([state.badges.play, state.badges.plans], [GAMES.length - 1, 1]);
    assert.ok(!state.unplayed.includes("starcatch") && state.unplayed.length === GAMES.length - 1, "the cards of the other games keep their red dot");
    // A video counts as seen for the number the moment it starts playing, before it is kept as a memory.
    const started = await ctx.post("/api/watch/start", { show: SHOW_IDS[0] });
    assert.equal(started.body.state.badges.watch, SHOW_IDS.length - 1);
    assert.equal((await ctx.post("/api/watch/start", { show: SHOW_IDS[0] })).body.state.badges.watch, SHOW_IDS.length - 1, "once");
    assert.equal((await ctx.post("/api/watch/start", { show: "nope" })).status, 400);
    const res = await ctx.post("/api/diary/read", {});
    assert.equal(res.status, 200);
    assert.equal(res.body.state.badges.diary, 0);
  } finally {
    await settle(ctx);
    await ctx.app.flush();
    await ctx.close();
  }
});
