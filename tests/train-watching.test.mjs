import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { show, TEXT, PASS, PIECES } from "../public/shows/train-watching.js";
import { episodeOf } from "../public/shows/feed.js";
import { spotOf } from "../public/map/spots.js";
import { topicOf } from "../public/study/topics.js";
import { itemOf, ITEMS } from "../public/shop/items.js";
import { GAME_RELEASED } from "../public/news.js";
import { PROFILES } from "../public/cast.js";
import { dictionaries as STRINGS } from "../public/i18n.js";

const ID = "train-watching";
const SPOT = "crossing-fence";
const LESSON = "train-sleep";
const GAME = "mochirail";
const BADGES = ["crossing-keeper", "timetable-reader", "rail-layer"];
const read = (file) => readFile(new URL(`../${file}`, import.meta.url), "utf8");

test("the trains: three cameras, in the order of the day", () => {
  assert.deepEqual(show.scenes.map((s) => s.id), ["open", "wait", "board", "ride", "build", "floor", "night", "cta"]);
  assert.ok(show.duration > 40 && show.duration < 56, `${show.duration} s`);
  assert.equal(show.host, "cuckoo");
  assert.equal(episodeOf(ID).channel.by, "cuckoo");
});

test("the trains: three hours of waiting are for exactly 4 seconds of train, and the picture counts them", () => {
  assert.equal(PASS * show.beat, 4);
  for (const lang of ["ja", "en"]) assert.deepEqual(TEXT[lang].count, ["1", "2", "3", "4"]);
  assert.match(JSON.stringify(episodeOf(ID).facts), /4 seconds/);
});

test("the trains: in the game it stops before the card for the game", () => {
  const cta = show.scenes.at(-1);
  assert.equal(cta.id, "cta");
  assert.equal(show.feature, cta.from, "the phone in the game plays up to the card and no further");
  assert.ok(episodeOf(ID).reactions.every((r) => r.at < show.feature), "the pet says nothing over a card it never sees");
});

test("the trains: both languages say the same things", () => {
  assert.deepEqual(Object.keys(TEXT.ja).sort(), Object.keys(TEXT.en).sort());
  for (const key of Object.keys(TEXT.ja)) assert.equal(Array.isArray(TEXT.ja[key]) ? TEXT.ja[key].length : 1, Array.isArray(TEXT.en[key]) ? TEXT.en[key].length : 1, key);
});

test("the trains: it has sound in both languages for its whole length", () => {
  for (const lang of ["ja", "en"]) {
    const sound = show.soundtrack(lang, 4000);
    assert.equal(sound.length, Math.round(show.duration * 4000));
    assert.ok(sound.some((x) => Math.abs(x) > 0.2), lang);
  }
});

test("the trains: the toy is a toy train set, and no maker of one is named anywhere in the scene", async () => {
  const words = Object.fromEntries(["ja", "en"].map((lang) => [lang, Object.entries(STRINGS[lang]).filter(([key]) => key.includes(GAME)).map(([, value]) => value).join("\n")]));
  const all = [
    await read(`public/shows/${ID}.js`),
    await read(`public/study/${LESSON}.js`),
    await read("public/games/rail.js"),
    await read(`public/games/${GAME}.js`),
    await read(`public/assets/games/${GAME}.svg`),
    JSON.stringify([episodeOf(ID), spotOf(SPOT), topicOf(LESSON), BADGES.map(itemOf)]),
    words.ja,
    words.en,
  ].join("\n");
  assert.doesNotMatch(all, /プラレール|ぷられーる|pla[- ]?rail|トミカ|タカラ|tomy|brio|ブリオ|トーマス|thomas|レゴ|lego/i);
  assert.equal(TEXT.ja.box, "おもちゃの レール");
  assert.match(words.ja, /おもちゃの レール/);
  // the rails are wood: butter, never the blue of a shop's own
  assert.match(await read(`public/shows/${ID}.js`), /const WOOD = "#e[a-f0-9]{5}";/);
});

test("the trains are one scene in five places, all out on the same day", () => {
  const day = episodeOf(ID).released;
  const spot = spotOf(SPOT);
  const topic = topicOf(LESSON);
  const badges = BADGES.map(itemOf);
  assert.equal(spot.since, day, "the spot opens with the episode");
  assert.equal(topic.released, day, "the lesson comes out with the episode");
  for (const badge of badges) assert.equal(badge.released, day, `${badge.id} comes out with the episode`);
  assert.equal(GAME_RELEASED[GAME], day, "the game comes out with the episode");
  // …and each of them points at the others
  assert.match(topic.about, /train/i);
  assert.match(JSON.stringify(topic), /ガタン/);
  assert.ok(spot.events.some((e) => /ガタン ゴトン/.test(e.did.ja)), "the pet can nod off at the fence");
  assert.match(spot.about.ja, /4びょう/);
  assert.match(spot.hours.ja, /10じ 42ふん/);
  assert.match(itemOf("timetable-reader").blurb.ja, /10じ 42ふん/);
  assert.match(itemOf("crossing-keeper").blurb.ja, /1ぽ さがって/);
  // the 48 rails of the room are the rail layer's 48, and the game is laying them
  assert.equal(PIECES, 48);
  assert.match(itemOf("rail-layer").blurb.ja, /レール 48ほん/);
  assert.match(JSON.stringify(episodeOf(ID).facts), /48 rails/);
  assert.match(STRINGS.ja[`play.${GAME}`], /レール/);
});

test("the trains: the stars do not teach or sell, and the small parts are others'", () => {
  const stars = ["cuckoo", "koala"];
  const topic = topicOf(LESSON);
  assert.ok(!stars.includes(topic.teacher), "the lesson has a teacher of its own");
  const sellers = BADGES.map((id) => itemOf(id).maker);
  assert.equal(new Set([...sellers, topic.teacher, ...stars]).size, 6, "six different mochi");
  for (const id of [...sellers, topic.teacher, ...stars]) assert.ok(PROFILES[id], id);
  assert.equal(new Set(ITEMS.map((item) => item.maker)).size, ITEMS.length, "still one badge a seller");
});

test("the trains: one child, one grown-up, and nobody is cross", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../public/shows/train-watching.js", import.meta.url), "utf8");
  // Cuckoo is the child (the yellow hat, drawn smaller) and Koala the grown-up with the bag, in every scene
  assert.match(source, /const kid = .*schoolHat/);
  assert.match(source, /const grownup = .*tote/);
  assert.doesNotMatch(source, /g\.mochi\((HOST|GROWNUP), "/, "they are only ever drawn as the kid and the grown-up");
  assert.doesNotMatch(source, /"attack"|"hurt"/, "no angry face and no tears: it is a happy day");
  assert.match(PROFILES.cuckoo.job, /child/);
  assert.match(PROFILES.koala.job, /grown-up/);
  assert.match(JSON.stringify(episodeOf(ID).facts), /child of the day/);
  for (const lang of ["ja", "en"]) for (const key of ["vow", "right", "stuck", "layer", "atLast"]) assert.ok(TEXT[lang][key], `${lang} ${key}`);
});
