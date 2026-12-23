import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

// Every new video gets music written for it: its own tune, key and ending, never another show's.
const OWN = ["takoyaki-sore", "fox-kotoba", "owl-eigo", "shop-staff", "second-grade", "cassette-game", "somewhere-field", "train-watching", "face-manju", "what-is-bread", "mansion-poem"];

for (const id of OWN) {
  test(`${id}: its music is its own, down to the last card`, async () => {
    const source = await readFile(new URL(`../public/shows/${id}.js`, import.meta.url), "utf8");
    assert.doesNotMatch(source, /MUSIC as|STUDY_MUSIC|theme:/, "no other show's tune or theme is borrowed");
    assert.match(source, /\bcta: \(beats\) =>/, "the card at the end has music of its own");
    assert.match(source, /melody: /, "it has a tune of its own");
  });
}

test("the new videos do not end on the series' own card music", async () => {
  const { show: plain } = await import("../public/shows/donut-kinkyu.js"); // ends on the series' own card music
  const rate = 4000;
  const ending = (show) => {
    const sound = show.soundtrack("ja", rate);
    const cta = show.scenes.at(-1);
    return sound.slice(Math.round(cta.from * rate), Math.round(cta.from * rate) + rate * 2);
  };
  const differ = (a, b) => a.reduce((sum, x, i) => sum + Math.abs(x - b[i]), 0) / a.length;
  const series = ending(plain);
  for (const id of OWN) assert.ok(differ(ending((await import(`../public/shows/${id}.js`)).show), series) > 0.02, id);
});
