// The promotion of the フリマ (public/shows/shop-promo.js): the story it tells, in order, in both languages.
import test from "node:test";
import assert from "node:assert/strict";
import { show, TEXT, CARDS } from "../public/shows/shop-promo.js";
import { itemOf } from "../public/shop/items.js";

test("the promotion tells a delivery in the order it happens: buy, calendar, delivery, happy, sleep", () => {
  assert.deepEqual(show.scenes.map((s) => s.id), ["hook", "buy", "plan", "night", "arrive", "happy", "sleep", "end"]);
  for (const scene of show.scenes) assert.equal(typeof CARDS[scene.id], "function", scene.id);
  assert.equal(show.scenes[0].from, 0);
  show.scenes.forEach((scene, i) => i && assert.equal(scene.from, show.scenes[i - 1].to));
  assert.equal(show.scenes.at(-1).to, show.duration);
  assert.ok(show.duration >= 20 && show.duration <= 40, "a short video");
});

test("the badge it buys is the catalogue's own: its name, seller, price and one day's delivery", () => {
  const item = itemOf("pillow-inspector");
  assert.equal(item.maker, "sloth");
  assert.equal(item.price, 2);
  assert.equal(item.days, 1);
  for (const lang of show.langs) assert.equal(TEXT[lang].item, item.name[lang]);
  assert.equal(show.images.badge, `assets/${item.icon}.svg`);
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

test("its music is its own: no other show's tune, theme or ending is borrowed", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../public/shows/shop-promo.js", import.meta.url), "utf8");
  assert.doesNotMatch(source, /MUSIC as|STUDY_MUSIC|theme:/);
});
