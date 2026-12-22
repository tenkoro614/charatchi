// What the pet asks for while its ごきげん is low (server/wish.mjs): anything that would lift it, one thing at a time.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createSave, publicState, applyWatch, applyChat, applyPat } from "../server/sim.mjs";
import { personaContext } from "../server/context.mjs";
import { atDay } from "../server/clock.mjs";
import { RULES } from "../server/rules.mjs";
import { WISHES, possibleWishes, wishOf } from "../server/wish.mjs";
import { SHOW_IDS } from "../public/shows/feed.js";
import { dictionaries } from "../public/i18n.js";

const TZ = "Asia/Tokyo";
const HOUR = 3_600_000;
const START = atDay("2026-12-20", 9, 0, TZ);
const sad = (createdAt = START) => {
  const state = createSave({ name: "モチ", realNow: createdAt, tz: TZ });
  state.pet.happiness = RULES.low - 10;
  return state;
};

test("a pet in a good mood asks for nothing", () => {
  const state = sad();
  state.pet.happiness = RULES.low;
  assert.equal(wishOf(state, START), null);
  assert.equal(publicState(state, START, {}).pet.wish, null);
});

test("over a day it asks for everything that would cheer it up, never the same twice running", () => {
  const state = sad();
  const asked = Array.from({ length: 12 }, (_, h) => wishOf(state, START + h * HOUR));
  assert.deepEqual([...new Set(asked)].sort(), WISHES.filter((w) => w !== "box").sort(), "no box has arrived");
  asked.forEach((wish, i) => i && assert.notEqual(wish, asked[i - 1]));
  assert.equal(wishOf(state, START), wishOf(state, START + 30 * 60_000), "it does not change its mind within the hour");
  const orders = new Set(Array.from({ length: 12 }, (_, i) => Array.from({ length: 6 }, (_, h) => wishOf(sad(START + i), START + h * HOUR)).join()));
  assert.ok(orders.size > 1, "and pets differ");
});

test("the wish moves on once something was done together, and what is used up for this hour is not asked for", () => {
  const state = sad();
  const first = wishOf(state, START);
  applyChat(state, START, { text: "やあ", reply: "やあ！", mood: "happy" });
  state.pet.happiness = 5;
  assert.notEqual(wishOf(state, START), first);
  // Five pats are all an hour takes: whatever it had asked for, it asks for something else now.
  for (let h = 0; h < 6; h++) {
    const patted = sad();
    const t = START + h * HOUR;
    const before = wishOf(patted, t);
    for (let i = 0; i < 5; i++) applyPat(patted, t, t + i * 2000);
    patted.pet.happiness = 5;
    assert.ok(![before, "pat"].includes(wishOf(patted, t)), `${before} at ${h}`);
  }
  for (let i = 0; i < 2; i++) applyWatch(state, START, SHOW_IDS[i]);
  assert.ok(!possibleWishes(state, START).includes("watch"), "two videos are all an hour takes");
  assert.ok(possibleWishes(state, START + HOUR).includes("watch"));
});

test("the page, the badge and the chat speak of the same wish", () => {
  for (let h = 0; h < 6; h++) {
    const state = sad();
    const t = START + h * HOUR;
    state.sim.t = t;
    const view = publicState(state, t, {});
    if (view.pet.asleep) continue;
    assert.ok(WISHES.includes(view.pet.wish));
    assert.equal(view.badges.feed, view.pet.wish === "photo" ? 1 : 0);
    assert.ok(personaContext(state, view.gameNow, "ja").status.wouldLike);
  }
  const state = sad();
  state.pet.happiness = 80;
  assert.equal(personaContext(state, START, "ja").status.wouldLike, undefined);
});

test("every wish has its words in both languages and an icon that hops, but the pat, which is the pet itself", () => {
  const app = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
  const icons = /const WISH_ICONS = \{([^}]*)\}/.exec(app)[1];
  for (const wish of WISHES) {
    for (const lang of ["ja", "en"]) assert.ok(dictionaries[lang][`wish.${wish}`]?.length >= 3, `${lang} ${wish}`);
    assert.equal(icons.includes(`${wish}:`), wish !== "pat", wish);
  }
});
