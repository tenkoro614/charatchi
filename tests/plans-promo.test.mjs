// The promotion of よてい (public/shows/plans-promo.js): the story it tells, in order, in both languages.
import test from "node:test";
import assert from "node:assert/strict";
import { show, TEXT, CARDS } from "../public/shows/plans-promo.js";

test("the promotion tells the calendar in the order it happens: diary, plan, notification, playing, watching", () => {
  assert.deepEqual(show.scenes.map((s) => s.id), ["hook", "diary", "plan", "noti", "play", "watch", "loop", "end"]);
  for (const scene of show.scenes) assert.equal(typeof CARDS[scene.id], "function", scene.id);
  assert.equal(show.scenes[0].from, 0);
  show.scenes.forEach((scene, i) => i && assert.equal(scene.from, show.scenes[i - 1].to));
  assert.equal(show.scenes.at(-1).to, show.duration);
  assert.ok(show.duration >= 20 && show.duration <= 40, "a short video");
});

test("it has every word in Japanese and English, and a soundtrack as long as the pictures", () => {
  assert.deepEqual(show.langs, ["ja", "en"]);
  assert.deepEqual(Object.keys(TEXT.en), Object.keys(TEXT.ja));
  for (const lang of show.langs) {
    for (const [key, words] of Object.entries(TEXT[lang])) assert.ok(Array.isArray(words) ? words.every(Boolean) : words, `${lang}.${key}`);
    const sound = show.soundtrack(lang, 8000);
    assert.equal(sound.length, Math.round(show.duration * 8000));
    assert.ok(sound.some((v) => Math.abs(v) > 0.05), "not silent");
    assert.ok(sound.every((v) => Math.abs(v) <= 1));
  }
});
