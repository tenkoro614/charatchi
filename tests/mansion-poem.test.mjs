import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { show, TEXT, POEMS, SHOUTS, STAIRS, STEPS, ROUND, DROP } from "../public/shows/mansion-poem.js";
import { show as lesson } from "../public/study/home-ads.js";
import { episodeOf } from "../public/shows/feed.js";
import { spotOf } from "../public/map/spots.js";
import { topicOf } from "../public/study/topics.js";
import { itemOf } from "../public/shop/items.js";
import { postOf } from "../public/sns/posts.js";
import { BONDS } from "../public/cast.js";

// The scene "mansion-poem": Japan whispers a poem about a home, America shouts about it, and it is the same log.
const ID = "mansion-poem";
const LESSON = "home-ads";
const BADGE = "praise-writer";
const POSTS = ["sunflower-skylife", "sushi-tub-dinner", "whale-seafront"];
const STARS = ["mushroom", "peacock", "sunflower", "sushi", "hedgehog"];
const read = (file) => readFile(new URL(`../${file}`, import.meta.url), "utf8");
const at = (id) => show.scenes.find((s) => s.id === id);

test("the poem: the scenes in order, on Mushroom's own channel, at a short's length", () => {
  assert.deepEqual(show.scenes.map((s) => s.id), ["open", "japan", "usa", "rooms", "legend", "cta"]);
  assert.ok(show.duration > 40 && show.duration < 58, `${show.duration} s`);
  assert.equal(show.host, "mushroom");
  assert.equal(episodeOf(ID).channel.by, "mushroom");
  assert.equal(show.feature, at("cta").from, "in the game it stops before the card for the game");
  assert.ok(episodeOf(ID).reactions.every((r) => r.at < show.feature), "the pet says nothing over a card it never sees");
});

test("the poem: half Japan and half America, to the second, with the same number of jokes", () => {
  assert.equal(POEMS.length, SHOUTS.length);
  const length = (id) => at(id).to - at(id).from;
  assert.ok(Math.abs(length("japan") - length("usa")) < 0.01, `${length("japan")} s and ${length("usa")} s`);
  assert.ok(DROP < ROUND);
  // every grand word has the truth under it, in small print, in both languages
  for (const lang of ["ja", "en"]) {
    for (const id of [...POEMS, ...SHOUTS]) {
      for (const key of [id, `${id}Fine`, `${id}Tag`]) assert.ok(TEXT[lang][key], `${lang} ${key}`);
      assert.match(TEXT[lang][`${id}Fine`], /^[※*] /, `${lang} ${id}: small print`);
      assert.match(TEXT[lang][`${id}Tag`], /^#/, `${lang} ${id}: a hashtag`);
    }
  }
});

test("the poem: both languages say the same things, without emoji, and there is sound throughout", () => {
  assert.deepEqual(Object.keys(TEXT.ja).sort(), Object.keys(TEXT.en).sort());
  for (const [key, words] of Object.entries(TEXT.ja)) assert.doesNotMatch(words + TEXT.en[key], /\p{Extended_Pictographic}/u, key);
  for (const lang of ["ja", "en"]) {
    for (const each of [show, lesson]) {
      const sound = each.soundtrack(lang, 4000);
      assert.equal(sound.length, Math.round(each.duration * 4000));
      assert.ok(sound.some((x) => Math.abs(x) > 0.2), lang);
    }
    assert.match(TEXT[lang].kingFine, new RegExp(String(STAIRS)));
    assert.match(TEXT[lang].stepsFine, new RegExp(STEPS.toLocaleString("en-US")));
  }
});

test("the poem is one scene in five places, all out on the same day", () => {
  const day = episodeOf(ID).released;
  assert.equal(topicOf(LESSON).released, day);
  assert.equal(itemOf(BADGE).released, day);
  for (const id of POSTS) assert.equal(postOf(id).released, day, id);
  const home = spotOf("mushroom");
  assert.equal(home.since, day);
  assert.match(home.about.ja, /同じ 1部屋/);
  assert.match(TEXT.ja.one, /1部屋/);
  assert.match(postOf("sunflower-skylife").about, new RegExp(`4 / ${STAIRS}`));
  assert.match(postOf("sushi-tub-dinner").about, /bathtub is in the kitchen/);
  assert.match(TEXT.en.openFine, /bathtub is in the kitchen/);
  assert.match(topicOf(LESSON).about, /same one-room log/, "the lesson starts from the episode's question");
  assert.ok(topicOf(LESSON).exam.some((q) => q.choices[q.answer].ja.includes(String(STAIRS))));
});

test("the poem: the stars do not teach or sell, and the two agents know each other", () => {
  assert.ok(!STARS.includes(topicOf(LESSON).teacher));
  assert.ok(!STARS.includes(itemOf(BADGE).maker));
  for (const [a, b] of [["mushroom", "peacock"], ["mushroom", "hedgehog"], ["sunflower", "peacock"]]) {
    assert.ok(BONDS.some(([x, y]) => (x === a && y === b) || (x === b && y === a)), `${a} and ${b} have a bond`);
  }
});

test("the poem: no real builder, building or home-finding service anywhere in it", async () => {
  const all = [await read(`public/shows/${ID}.js`), await read(`public/study/${LESSON}.js`), JSON.stringify([episodeOf(ID), spotOf("mushroom"), topicOf(LESSON), itemOf(BADGE), POSTS.map(postOf)])].join("\n");
  assert.doesNotMatch(all, /三井|三菱|住友|野村|東急|森ビル|ヒルズ|スーモ|suumo|zillow|redfin|trump|century ?21/i);
});
