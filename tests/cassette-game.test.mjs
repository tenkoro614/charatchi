import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { show, TEXT, TRIES } from "../public/shows/cassette-game.js";
import { episodeOf } from "../public/shows/feed.js";

test("cassette game: the story runs in the order it was written", () => {
  assert.deepEqual(show.scenes.map((s) => s.id), ["open", "wont", "switch", "breath", "pray", "tilt", "boss", "vacuum", "freeze", "save", "again", "sleep", "cta"]);
  assert.ok(show.duration > 40 && show.duration < 55, `${show.duration} s`);
});

test("cassette game: in the game it stops before the card for the game", () => {
  const cta = show.scenes.at(-1);
  assert.equal(cta.id, "cta");
  assert.equal(show.feature, cta.from, "the phone in the game plays up to the card and no further");
  const episode = episodeOf("cassette-game");
  assert.ok(episode.reactions.every((r) => r.at < show.feature), "the pet says nothing over a card it never sees");
});

test("cassette game: the switch is pushed once a try, and only the speed changes", () => {
  assert.equal(TRIES.length, 3);
  const speeds = TRIES.map(([from, click]) => click - from);
  assert.ok(speeds[0] > 3 && speeds[1] < 0.2 && speeds[2] > 0.3 && speeds[2] < 1, `slow, fast, just right: ${speeds}`);
  for (let i = 1; i < TRIES.length; i++) assert.ok(TRIES[i][0] > TRIES[i - 1][1] + 1, "one try ends before the next begins");
});

test("cassette game: both languages say the same things, and name no real machine or maker", async () => {
  assert.deepEqual(Object.keys(TEXT.ja).sort(), Object.keys(TEXT.en).sort());
  const source = await readFile(new URL("../public/shows/cassette-game.js", import.meta.url), "utf8");
  const episode = JSON.stringify(episodeOf("cassette-game"));
  for (const text of [source, episode]) assert.doesNotMatch(text, /famicom|ファミコン|nintendo|任天堂|ニンテンドー|\bNES\b|dragon quest|ドラゴンクエスト|ドラクエ/i);
});

test("cassette game: it has sound in both languages for its whole length", () => {
  for (const lang of ["ja", "en"]) {
    const sound = show.soundtrack(lang, 4000);
    assert.equal(sound.length, Math.round(show.duration * 4000));
    assert.ok(sound.some((x) => Math.abs(x) > 0.2), lang);
  }
});
