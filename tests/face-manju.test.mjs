import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { show, TEXT, BOX, NAME_DAYS } from "../public/shows/face-manju.js";
import { episodeOf } from "../public/shows/feed.js";
import { spotOf } from "../public/map/spots.js";
import { ROADS } from "../public/map/roads.js";
import { topicOf } from "../public/study/topics.js";
import { itemOf, ITEMS } from "../public/shop/items.js";
import { postOf } from "../public/sns/posts.js";
import { PROFILES, BONDS } from "../public/cast.js";

// The scene "face-manju": give a thing a face and nobody can eat it. One idea in five places.
const ID = "face-manju";
const SPOT = "volcano";
const LESSON = "faces-everywhere";
const BADGES = ["manju-face-painter", "thing-namer", "sorry-sayer"];
const POSTS = ["ramen-face-bowl", "lighthouse-cone", "pretzel-mascot"];
const STARS = ["donut", "ramen", "volcano"];
const read = (file) => readFile(new URL(`../${file}`, import.meta.url), "utf8");

test("the manju: the scenes in order, on Donut's emergency channel, at a short's length", () => {
  assert.deepEqual(show.scenes.map((s) => s.id), ["cold", "bite", "ramen", "volcano", "days", "twist", "cta"]);
  assert.ok(show.duration > 40 && show.duration < 56, `${show.duration} s`);
  assert.equal(show.host, "donut");
  assert.equal(episodeOf(ID).channel.handle, "@donut.kinkyu");
});

test("the manju: in the game it stops before the card for the game", () => {
  const cta = show.scenes.at(-1);
  assert.equal(cta.id, "cta");
  assert.equal(show.feature, cta.from, "the phone in the game plays up to the card and no further");
  assert.ok(episodeOf(ID).reactions.every((r) => r.at < show.feature), "the pet says nothing over a card it never sees");
});

test("the manju: both languages say the same things, for small readers, and it has sound throughout", () => {
  assert.deepEqual(Object.keys(TEXT.ja).sort(), Object.keys(TEXT.en).sort());
  for (const [key, words] of Object.entries(TEXT.ja)) {
    assert.doesNotMatch(words, /\p{Extended_Pictographic}/u, key);
    assert.doesNotMatch(words, /\p{Script=Han}/u, `${key}: kana only`);
  }
  for (const lang of ["ja", "en"]) {
    const sound = show.soundtrack(lang, 4000);
    assert.equal(sound.length, Math.round(show.duration * 4000));
    assert.ok(sound.some((x) => Math.abs(x) > 0.2), lang);
  }
});

test("the manju: four ways to eat it, and none of them works", () => {
  for (const lang of ["ja", "en"]) for (const key of ["head", "bottom", "back", "shut"]) assert.ok(TEXT[lang][key] && TEXT[lang][`${key}No`], `${lang} ${key}`);
  assert.equal(TEXT.ja.tomorrow, "…あしたに する。");
  assert.equal(TEXT.ja.notAngry.replace("\n", ""), PROFILES.volcano.catch.ja, "Volcano says what it always says");
  assert.match(JSON.stringify(episodeOf(ID).facts), /Nobody can eat it/);
});

test("the manju: nothing in the scene is anybody else's character, sweet or statue", async () => {
  const all = [
    await read(`public/shows/${ID}.js`),
    await read(`public/study/${LESSON}.js`),
    await read("public/sns/pictures.js"),
    JSON.stringify([episodeOf(ID), spotOf(SPOT), topicOf(LESSON), BADGES.map(itemOf), POSTS.map(postOf)]),
  ].join("\n");
  assert.doesNotMatch(all, /アンパン|あんぱん|anpan|だいぶつ|大仏|daibutsu|buddha|くまモン|kumamon|ひこにゃん|ふなっしー|ゆるキャラ グランプリ|ひよ子/i);
  // the statue is the game's own: a big stone mochi
  assert.match(spotOf(SPOT).about.ja, /おおもちさま/);
  assert.match(TEXT.ja.souvenir, /おおもちさま まんじゅう/);
});

test("the manju is one scene in five places, all out on the same day", () => {
  const day = episodeOf(ID).released;
  const spot = spotOf(SPOT);
  const topic = topicOf(LESSON);
  assert.equal(spot.since, day, "the inn opens with the episode");
  assert.equal(topic.released, day, "the lesson comes out with the episode");
  for (const id of BADGES) assert.equal(itemOf(id).released, day, `${id} comes out with the episode`);
  for (const id of POSTS) assert.equal(postOf(id).released, day, `${id} is posted that day`);
  // …and each of them points at the others
  assert.equal(spot.friend, "volcano");
  assert.ok(ROADS[spot.road], "a road leads to the inn");
  assert.equal(BOX, 12);
  assert.match(spot.about.ja, /まんじゅう 12こ/, "the box of the episode is the inn's souvenir");
  assert.match(TEXT.ja.souvenir, /12こ/);
  assert.ok(spot.events.some((e) => /まんじゅうと めが あった/.test(e.did.ja)), "the pet meets a manju's eyes there too");
  assert.match(topic.about, /manju/i, "the lesson starts from the manju");
  assert.match(itemOf("manju-face-painter").blurb.ja, /だれも たべない/);
  assert.match(itemOf("thing-namer").reviews.find((r) => r.by === "donut").ja, new RegExp(TEXT.ja.nameIs), "the name of the episode is the namer's work");
  assert.match(itemOf("sorry-sayer").blurb.ja, /めが あって/);
  assert.match(postOf("pretzel-mascot").caption.ja, /マスコットに まんじゅうが えらばれました/);
  assert.deepEqual(NAME_DAYS, [2, 3, 5, 9, 12]);
  assert.match(JSON.stringify(episodeOf(ID).facts), /Day 9: it is voted the town's mascot/);
});

test("the manju: the stars do not teach or sell, and the small parts are others'", () => {
  const topic = topicOf(LESSON);
  const sellers = BADGES.map((id) => itemOf(id).maker);
  assert.ok(!STARS.includes(topic.teacher), "the lesson has a teacher of its own");
  assert.equal(new Set([...sellers, topic.teacher, ...STARS]).size, 7, "seven different mochi");
  for (const id of [...sellers, topic.teacher, ...STARS]) assert.ok(PROFILES[id], id);
  assert.equal(new Set(ITEMS.map((item) => item.maker)).size, ITEMS.length, "still one badge a seller");
  // the three who could not eat it are something to each other now
  for (const [a, b] of [["donut", "ramen"], ["donut", "volcano"], ["ramen", "volcano"]]) {
    assert.ok(BONDS.some(([x, y]) => (x === a && y === b) || (x === b && y === a)), `${a} and ${b} have a bond`);
  }
});

test("the manju: on もちグラム the things with faces get the love, and nobody is hurt", () => {
  assert.deepEqual(POSTS.map((id) => postOf(id).by), ["ramen", "lighthouse", "pretzel"]);
  for (const id of POSTS) {
    const post = postOf(id);
    assert.ok(post.comments.length >= 2 && post.comments.length <= 5, id);
    assert.ok(!post.comments.some((c) => c.by === post.by), `${id}: the poster only replies`);
    for (const c of post.comments) for (const r of c.replies) assert.equal(r.by, post.by, `${id}: only the poster replies`);
  }
  // Ramen breaks its own rule by posting; Lighthouse says it three times; Pretzel cannot say it in one word
  assert.match(postOf("ramen-face-bowl").caption.ja, /かおを つくるな。のびる。/);
  assert.equal(postOf("lighthouse-cone").caption.ja.match(/ひかって いる。/g).length, 3);
  assert.match(postOf("pretzel-mascot").caption.ja, /ひとことでは いえません/);
});
