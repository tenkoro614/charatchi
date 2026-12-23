import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { show, TEXT, ADS, STAIRS, PAGE } from "../public/shows/mansion-poem.js";
import { show as lesson } from "../public/study/home-ads.js";
import { episodeOf } from "../public/shows/feed.js";
import { spotOf } from "../public/map/spots.js";
import { topicOf } from "../public/study/topics.js";
import { itemOf } from "../public/shop/items.js";
import { postOf } from "../public/sns/posts.js";
import { BONDS } from "../public/cast.js";

// The scene "mansion-poem": in Japan the advertisement for an apartment is a poem. These are true to the letter.
const ID = "mansion-poem";
const LESSON = "home-ads";
const BADGE = "praise-writer";
const POSTS = ["sunflower-skylife", "sushi-tub-dinner", "whale-seafront"];
const STARS = ["mushroom", "peacock", "sunflower", "sushi", "hedgehog"];
const read = (file) => readFile(new URL(`../${file}`, import.meta.url), "utf8");
const at = (id) => show.scenes.find((s) => s.id === id);

test("the poem: the scenes in order, on Mushroom's own channel, at a short's length", () => {
  assert.deepEqual(show.scenes.map((s) => s.id), ["open", "sky", "water", "nature", "one", "home", "cta"]);
  assert.ok(show.duration > 40 && show.duration < 58, `${show.duration} s`);
  assert.equal(show.host, "mushroom");
  assert.equal(episodeOf(ID).channel.by, "mushroom");
  assert.equal(show.feature, at("cta").from, "in the game it stops before the card for the game");
  assert.ok(episodeOf(ID).reactions.every((r) => r.at < show.feature), "the pet says nothing over a card it never sees");
});

test("the poem: it is an advertisement, and says so at once: a building with a name, a selling point, a verse", () => {
  assert.match(TEXT.ja.hook1, /マンション/);
  assert.match(TEXT.ja.title1, /マンションポエム/);
  assert.match(TEXT.en.hook1, /apartment ads/);
  assert.match(TEXT.en.title2, /APARTMENT POEM/);
  assert.match(episodeOf(ID).title.ja, /マンションポエム/);
  assert.match(episodeOf(ID).title.en, /Apartment Poem/);
  assert.deepEqual(ADS, ["sky", "water", "nature", "one"]);
  for (const lang of ["ja", "en"]) {
    assert.ok(TEXT[lang].name && TEXT[lang].logName, lang);
    for (const id of [...ADS, "plain"]) assert.ok(TEXT[lang][id] && TEXT[lang][`${id}Head`], `${lang} ${id}`);
    for (const id of ADS) assert.ok(TEXT[lang][`${id}Ask`], `${lang} ${id}: somebody asks the plain question`);
  }
  // the English version shows the Japanese verse too: the building's sign is the same in both
  assert.equal(TEXT.en.sign, TEXT.ja.sign);
});

test("the poem: there is time to read each one, and Hedgehog's own words sell the log", () => {
  assert.ok(PAGE * show.beat >= 4, `${PAGE * show.beat} s for a page`);
  for (const id of ADS) assert.ok(at(id).to - at(id).from >= 8.9, `${id}: a page and a visit`);
  for (const [lang, end] of [["ja", /です。$/], ["en", /\.$/]]) for (const key of ["home2", "home3"]) assert.match(TEXT[lang][key], end);
  assert.equal(TEXT.ja.plain.replace(/\s/g, ""), "せまい。大好き。");
  assert.equal(TEXT.en.plain.replace(/\n/g, " "), `${TEXT.en.home2} ${TEXT.en.home3.replace("...", "")}`);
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
    assert.match(TEXT[lang].stairs, new RegExp(String(STAIRS)));
  }
});

test("the poem is one scene in five places, all out on the same day", () => {
  const day = episodeOf(ID).released;
  assert.equal(topicOf(LESSON).released, day);
  assert.equal(itemOf(BADGE).released, day);
  for (const id of POSTS) assert.equal(postOf(id).released, day, id);
  const home = spotOf("mushroom");
  assert.equal(home.since, day);
  assert.match(home.about.ja, /中は 1部屋/);
  assert.match(TEXT.ja.oneHead, /1部屋/);
  assert.match(postOf("sunflower-skylife").about, new RegExp(`4 / ${STAIRS}`));
  assert.match(postOf("sushi-tub-dinner").about, /bathtub is in the kitchen/);
  assert.match(topicOf(LESSON).about, /one-room log/, "the lesson starts from the episode's question");
  assert.ok(topicOf(LESSON).exam.some((q) => q.choices[q.answer].ja.includes(String(STAIRS))));
});

test("the poem: the stars do not teach or sell, and those who meet in it know each other", () => {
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
