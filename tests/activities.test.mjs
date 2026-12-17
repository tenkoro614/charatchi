// Activities: games, videos and study are remembered through one interface (server/activities.mjs). Each kind must
// give the same things in the same shape, and the page must have the words for it, so adding a kind is one entry.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ACTIVITIES, activityCards, activitiesOfDay, activityRecall, activityHints } from "../server/activities.mjs";
import { dictionaries } from "../public/i18n.js";
import { TOPIC_IDS } from "../public/study/topics.js";
import { FEED } from "../public/shows/feed.js";

const icons = new Set([...readFileSync(new URL("../public/assets/icons.svg", import.meta.url), "utf8").matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]));

/** A save with one of each: a game, a video and a lesson, all on day 1. */
function lived() {
  const show = FEED[0].id;
  const topic = TOPIC_IDS[0];
  return {
    days: {
      "2026-12-01": {
        key: "2026-12-01", age: 1,
        events: [
          { type: "play", id: "p1", at: 1000, game: "starcatch", score: 7 },
          { type: "watch", id: "w1", at: 2000, show },
          { type: "study", id: "s1", at: 3000, topic, lesson: true, tries: 1, score: 3, total: 5, passed: false },
        ],
      },
    },
    watched: { [show]: { show, at: 2000, dayKey: "2026-12-01", count: 2 } },
    study: { [topic]: { topic, at: 3000, dayKey: "2026-12-01", lessons: 1, tries: 1, best: 3, passed: false, last: 3000 } },
  };
}

test("every activity gives the same interface, and the page has its words in both languages", () => {
  assert.deepEqual(ACTIVITIES.map((a) => a.id), ["games", "videos", "study", "plans", "things", "outings"]);
  for (const a of ACTIVITIES) {
    for (const fn of ["cards", "ofDay", "recall"]) assert.equal(typeof a[fn], "function", `${a.id}.${fn}`);
    assert.ok(a.hint.length > 20, `${a.id} has no hint for the chat prompt`);
    assert.ok(activityHints().includes(a.hint));
    for (const lang of ["ja", "en"]) {
      // A kind that keeps no cards among the memories (the calendar has its own sheet) needs no filter there.
      for (const key of a.memories === false ? [] : [`memories.filter.${a.id}`, `memories.none.${a.id}`]) assert.ok(dictionaries[lang][key], `${lang} ${key}`);
    }
    // Nothing done yet: no cards, nothing recalled, and a day's keys are there but empty.
    const empty = { days: {} };
    assert.deepEqual(a.cards(empty), []);
    assert.deepEqual(a.recall(empty, { key: "2026-12-01", t: 0 }), {});
    for (const value of Object.values(a.ofDay(empty, { events: [] }))) assert.deepEqual(value, []);
  }
});

test("each kind's memory is a card of the same shape, newest first", () => {
  const cards = activityCards(lived());
  assert.deepEqual(cards.map((c) => c.kind), ["study", "videos", "games"]);
  for (const c of cards) {
    assert.ok(c.id && Number.isFinite(c.at) && c.dayKey === "2026-12-01", c.kind);
    assert.ok(icons.has(c.icon), `${c.kind}: no drawing for "${c.icon}"`);
    assert.equal(typeof c.tone, "string");
    for (const words of [c.title, c.note, c.facts]) assert.ok(words.ja && words.en, `${c.kind} lacks words`);
    assert.ok(c.meta === null || (c.meta.ja && c.meta.en));
  }
});

test("the AI hears a day and a life from every kind, under keys that never clash", () => {
  const state = lived();
  const day = activitiesOfDay(state, state.days["2026-12-01"]);
  assert.deepEqual(Object.keys(day), ["games", "videosWatched", "studied", "plans"]);
  assert.equal(day.games.length + day.videosWatched.length + day.studied.length, 3);
  assert.deepEqual(day.studied[0].exam, { bestScore: "3/5", passed: false, tries: 1 });

  // Told on a later day, everything is recalled; on the day itself the games are today's, not earlier ones.
  const later = activityRecall(state, { key: "2026-12-02", t: 10_000 });
  assert.deepEqual(Object.keys(later), ["earlierGames", "gameRecord", "watchedVideos", "studiedTopics"]);
  assert.equal(later.studiedTopics[0].lessonsWatched, 1);
  assert.equal(later.watchedVideos[0].timesWatched, 2);
  assert.equal(activityRecall(state, { key: "2026-12-01", t: 10_000 }).earlierGames, undefined);
  // Nothing that had not happened yet at `t` is recalled.
  assert.deepEqual(activityRecall(state, { key: "2026-12-01", t: 500 }), {});

  const keys = ACTIVITIES.flatMap((a) => [...Object.keys(a.ofDay(state, state.days["2026-12-01"])), ...Object.keys(a.recall(state, { key: "2026-12-02", t: 10_000 }))]);
  assert.equal(new Set(keys).size, keys.length);
});
