import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { show, TEXT, KINDS, CAKES, FILLED } from "../public/shows/what-is-bread.js";
import { show as lesson } from "../public/study/bread-or-cake.js";
import { episodeOf } from "../public/shows/feed.js";
import { spotOf } from "../public/map/spots.js";
import { topicOf } from "../public/study/topics.js";
import { itemOf, ITEMS } from "../public/shop/items.js";
import { postOf } from "../public/sns/posts.js";
import { PROFILES, BONDS } from "../public/cast.js";

// The scene "what-is-bread": America calls cake bread, Japan puts dinner in it. One idea in five places.
const ID = "what-is-bread";
const LESSON = "bread-or-cake";
const BADGES = ["filling-chooser", "tong-clicker"];
const POSTS = ["owl-bread-label", "flamingo-melon-bread", "croissant-new-me"];
const STARS = ["croissant", "pretzel", "flamingo", "takoyaki"];
const read = (file) => readFile(new URL(`../${file}`, import.meta.url), "utf8");
const at = (id) => show.scenes.find((s) => s.id === id);

test("the bread: the scenes in order, on Croissant's own channel, at a short's length", () => {
  assert.deepEqual(show.scenes.map((s) => s.id), ["open", "cakes", "chart", "fresh", "tongs", "filled", "answer", "twist", "cta"]);
  assert.ok(show.duration > 40 && show.duration < 58, `${show.duration} s`);
  assert.equal(show.host, "croissant");
  assert.equal(episodeOf(ID).channel.by, "croissant");
});

test("the bread: in the game it stops before the card for the game", () => {
  assert.equal(show.feature, at("cta").from);
  assert.ok(episodeOf(ID).reactions.every((r) => r.at < show.feature), "the pet says nothing over a card it never sees");
});

test("the bread: both languages say the same things, easy to read, and there is sound throughout", () => {
  assert.deepEqual(Object.keys(TEXT.ja).sort(), Object.keys(TEXT.en).sort());
  assert.equal(TEXT.ja.k.length, TEXT.en.k.length);
  for (const [key, words] of Object.entries(TEXT.ja)) assert.doesNotMatch(String(words), /\p{Extended_Pictographic}/u, key);
  for (const lang of ["ja", "en"]) {
    for (const each of [show, lesson]) {
      const sound = each.soundtrack(lang, 4000);
      assert.equal(sound.length, Math.round(each.duration * 4000));
      assert.ok(sound.some((x) => Math.abs(x) > 0.2), lang);
    }
  }
});

test("the bread: the two countries get the same joke, and neither is the odd one", () => {
  // the same shout in both shops, and one thing in each that is not what its name says
  assert.equal(TEXT.en.isBread, TEXT.en.yade, "the clerk and the baker say the very same thing");
  assert.ok(CAKES.includes("cake") && FILLED.includes("melon"));
  for (const lang of ["ja", "en"]) {
    for (const id of CAKES) assert.ok(TEXT[lang][id], `${lang} ${id}`);
    for (const id of FILLED) assert.ok(TEXT[lang][id] && TEXT[lang][`${id}Q`], `${lang} ${id}`);
  }
  const america = at("fresh").to - at("cakes").from, japan = at("filled").to - at("tongs").from;
  assert.ok(Math.abs(america - japan) < 8, `${america} s and ${japan} s`);
  assert.equal(TEXT.ja.maybe.replace(/…/g, ""), PROFILES.croissant.catch.ja, "it ends on what Croissant always says");
});

test("the bread is one scene in five places, all out on the same day", () => {
  const day = episodeOf(ID).released;
  assert.equal(topicOf(LESSON).released, day);
  for (const id of BADGES) assert.equal(itemOf(id).released, day, id);
  for (const id of POSTS) assert.equal(postOf(id).released, day, id);
  const bakery = spotOf("bakery");
  assert.deepEqual(bakery.events.slice(-2).map((e) => e.id), ["tongs", "melon"], "two things can happen at the bakery the map already has");
  assert.equal(postOf("flamingo-melon-bread").place.ja, bakery.name.ja);
  assert.match(topicOf(LESSON).about, /banana bread is bread/, "the lesson starts from the episode's quarrel");
  assert.match(itemOf("tong-clicker").feel[2].ja, /だれも 理由を 知らない/);
  assert.match(TEXT.ja.nobody, /だれも 知らない/);
  assert.match(JSON.stringify(episodeOf(ID).facts), new RegExp(`${KINDS} kinds`));
  assert.match(JSON.stringify(episodeOf(ID).comments), new RegExp(`${KINDS}しゅるい`));
});

test("the bread: the stars do not teach, and those who sell and review have few parts", () => {
  assert.ok(!STARS.includes(topicOf(LESSON).teacher));
  assert.equal(new Set(ITEMS.map((item) => item.maker)).size, ITEMS.length, "still one badge a seller");
  for (const [a, b] of [["croissant", "pretzel"], ["croissant", "flamingo"], ["croissant", "takoyaki"], ["flamingo", "takoyaki"]]) {
    assert.ok(BONDS.some(([x, y]) => (x === a && y === b) || (x === b && y === a)), `${a} and ${b} have a bond`);
  }
});

test("the bread: no real shop, maker or brand anywhere in it", async () => {
  const all = [await read(`public/shows/${ID}.js`), await read(`public/study/${LESSON}.js`), JSON.stringify([episodeOf(ID), spotOf("bakery"), topicOf(LESSON), BADGES.map(itemOf), POSTS.map(postOf)])].join("\n");
  assert.doesNotMatch(all, /木村屋|kimuraya|ヤマザキ|yamazaki|ダブルソフト|wonder ?bread|walmart|costco|trader joe|アンパンマン|anpanman/i);
});
