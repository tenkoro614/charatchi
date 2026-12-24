import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import vm from "node:vm";
import { ENDING_IDS, GOOD_ENDINGS, WHISPERS, resultOf } from "../public/games/shiwayose.js";
import { show, TEXT } from "../public/shows/horror-live.js";
import { show as lesson } from "../public/study/why-scary-fun.js";
import { episodeOf } from "../public/shows/feed.js";
import { spotOf } from "../public/map/spots.js";
import { topicOf } from "../public/study/topics.js";
import { itemOf } from "../public/shop/items.js";
import { postOf } from "../public/sns/posts.js";
import { BONDS } from "../public/cast.js";
import { GAME_RELEASED } from "../public/news.js";
import { dictionaries } from "../public/i18n.js";
import { NOVEL_ENDINGS, NOVEL_GOOD } from "../server/rules.mjs";
import { validatePlay } from "../server/sim.mjs";
import { ENDING_NAMES, playMemory, playLine, playRecord, describeGame } from "../server/plays.mjs";

// The scene of the horror sound novel everybody is talking about: "しわよせ" (Shiwayose) is a game here, Sunflower Mochi
// streams it, もちグラム talks about nothing else, the フリマ sells the tie-in badges, and its house is on the map.
const ID = "horror-live";
const LESSON = "why-scary-fun";
const BADGES = ["polite-refuser", "real-one-checker", "toilet-escort"];
const POSTS = ["cuckoo-midnight", "painter-all-yes", "sloth-replied", "sunflower-not-scared"];
const read = (file) => readFileSync(new URL(`../public/${file}`, import.meta.url), "utf8");
const at = (id) => show.scenes.find((s) => s.id === id);

/** The novel's own story files, run as the page runs them. */
function novel() {
  const box = {};
  box.globalThis = box;
  vm.createContext(box);
  for (const file of ["ui", "story", "story.en"]) vm.runInContext(read(`games/shiwayose/js/${file}.js`), box);
  return box;
}

test("the novel is whole, in both languages, and loads nothing from anybody else", () => {
  const { NOVEL, NOVEL_EN } = novel();
  assert.deepEqual([...NOVEL.ENDINGS].map((e) => e.id).sort(), [...ENDING_IDS].sort());
  assert.deepEqual([...NOVEL.ENDINGS].filter((e) => e.good).map((e) => e.id).sort(), [...GOOD_ENDINGS].sort());
  for (const e of NOVEL.ENDINGS) assert.deepEqual(ENDING_NAMES[e.id], { ja: e.name, en: NOVEL_EN.ENDINGS[e.id].name }, "the diary calls an ending what the novel calls it");
  for (const scene of Object.keys(WHISPERS)) assert.ok(NOVEL.N[scene] && NOVEL_EN.N[scene], `${scene} is a scene of the novel`);
  const page = read("games/shiwayose/index.html");
  assert.doesNotMatch(page, /https?:\/\//);
  for (const [, file] of page.matchAll(/(?:src|href)="([^"]+)"/g)) assert.ok(existsSync(new URL(`../public/games/shiwayose/${file}`, import.meta.url)), file);
  assert.match(read("games/shiwayose/js/engine.js"), /window\.__novel = \{/, "the game around it follows the reader through this");
});

test("the server knows the novel: an ending is a result, and a memory of reading together", () => {
  assert.deepEqual([NOVEL_ENDINGS, NOVEL_GOOD], [ENDING_IDS, GOOD_ENDINGS]);
  const result = resultOf({ end: "e7", r: 3, f: 5, node: "e7" });
  assert.deepEqual(result, { ending: "e7", refused: 3, followed: 5 });
  assert.deepEqual(validatePlay("shiwayose", result), { gain: 30, summary: result });
  for (const ending of ENDING_IDS) assert.ok(validatePlay("shiwayose", { ending, refused: 0, followed: 0 }).gain >= 20, "a bad ending is worth reading too");
  for (const bad of [{ ending: "e11" }, { ending: null }, { refused: -1 }, { refused: 31 }, { followed: 1.5 }, { followed: "5" }]) assert.throws(() => validatePlay("shiwayose", { ...result, ...bad }), { code: "invalid" });
  const memory = playMemory({ game: "shiwayose", ...result });
  assert.equal(memory.outcome, "team");
  assert.match(memory.result.ja, /「和」/);
  assert.match(playLine({ game: "shiwayose", ...result }), /“A Sum”.*The|the player refused 3/);
  assert.equal(describeGame({ game: "shiwayose", ...result }).endingWeReached, "A Sum");
  assert.deepEqual(playRecord([result, result, { ...result, ending: "e4" }].map((r) => ({ game: "shiwayose", ...r })))[0].endingsWeReached, ["A Sum", ENDING_NAMES.e4.en]);
});

test("the pet has something to say wherever the reader is, and the reader is told what kind of story it is", () => {
  const screen = read("games/shiwayose.js");
  for (const lang of ["ja", "en"]) {
    const words = dictionaries[lang];
    for (const [key] of [...Object.values(WHISPERS), ["cover"], ["good"], ["bad"]]) assert.ok(words[`novel.pet.${key}`], `${lang} ${key}`);
    for (const key of Object.keys(words).filter((k) => k.startsWith("novel.") && !k.startsWith("novel.pet."))) assert.ok(screen.includes(`"${key}"`), `${key} is shown somewhere`);
  }
  assert.match(dictionaries.ja["novel.warning"], /こわい/);
  assert.match(dictionaries.en["novel.warning"], /scary/);
  assert.match(screen, /reducedMotion\(\)/, "the lights do not fail for somebody who asked for less movement");
});

test("the stream: the scenes in order, a comedy first and the horror after it, at a short's length", () => {
  assert.deepEqual(show.scenes.map((s) => s.id), ["open", "buzz", "invite", "play", "umbrella", "shift", "dark", "swap", "name", "later", "cta"]);
  assert.ok(show.duration > 45 && show.duration < 60, `${show.duration} s`);
  assert.equal(show.feature, at("cta").from);
  assert.ok(episodeOf(ID).reactions.every((r) => r.at < show.feature));
  assert.deepEqual([show.host, episodeOf(ID).channel.by], ["sunflower", "sunflower"]);
  assert.deepEqual(Object.keys(TEXT.ja).sort(), Object.keys(TEXT.en).sort());
  for (const file of Object.values(show.images)) assert.ok(existsSync(new URL(`../public/${file}`, import.meta.url)), file);
});

test("the stream: the band stops where the light does", () => {
  const rate = 4000, sound = show.soundtrack("ja", rate, { music: true });
  const loud = (from, to) => { let sum = 0; const a = Math.round(from * rate), b = Math.round(to * rate); for (let i = a; i < b; i++) sum += sound[i] ** 2; return Math.sqrt(sum / (b - a)); };
  assert.equal(sound.length, Math.round(show.duration * rate));
  const { from } = at("swap");
  assert.ok(loud(from + 2.6, from + 2.95) < loud(at("umbrella").from, at("umbrella").to) * 0.5, "it holds its breath after Sloth's answer");
});

test("the lines of the novel in the stream are the novel's own", () => {
  const { NOVEL, NOVEL_EN } = novel();
  const ja = NOVEL.N.pro.text({}, {}), en = NOVEL_EN.N.pro.text({}, {});
  const bare = (s) => s.replace(/\s+/g, "");
  for (const key of ["d1", "d2", "d3", "d4"]) {
    assert.ok(bare(ja).includes(bare(TEXT.ja[key])), TEXT.ja[key]);
    assert.ok(bare(en).includes(bare(TEXT.en[key])), TEXT.en[key]);
  }
});

test("one scene in every corner of the game, all out on the same day", () => {
  const day = episodeOf(ID).released;
  assert.equal(GAME_RELEASED.shiwayose, day);
  assert.equal(topicOf(LESSON).released, day);
  assert.equal(spotOf("amari").since, day);
  for (const id of BADGES) {
    assert.equal(itemOf(id).released, day, id);
    assert.match(itemOf(id).blurb.ja, /^【しわよせ コラボ】/, "a tie-in says so");
    assert.match(itemOf(id).blurb.en, /^\[Shiwayose tie-in\]/);
  }
  for (const id of POSTS) assert.equal(postOf(id).released, day, id);
  assert.ok(POSTS.every((id) => /しわよせ/.test(JSON.stringify(postOf(id)))), "everybody is talking about it");
  assert.ok(!["sunflower", "sloth"].includes(topicOf(LESSON).teacher));
  assert.ok(lesson.duration >= 30 && lesson.duration < 60);
  for (const [a, b] of [["sunflower", "sloth"], ["painter", "pirate"]]) assert.ok(BONDS.some(([x, y]) => (x === a && y === b) || (x === b && y === a)), `${a} and ${b}`);
});
