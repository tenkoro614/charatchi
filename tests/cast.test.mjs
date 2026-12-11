// The newer cast (scripts/cast.mjs, cut by scripts/make-cast.mjs): mochi who are not fighters but appear in videos.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { MOCHI } from "../public/shows/feed.js";

const read = (file) => JSON.parse(readFileSync(new URL(`../public/fighters/${file}`, import.meta.url), "utf8"));

test("every mochi with a name has its pictures and a place to stand, and the fighters are untouched", () => {
  const fighters = read("fighters.json"), sprites = read("sprites.json");
  for (const [id, box] of Object.entries(fighters)) assert.deepEqual(sprites[id], box, `${id} moved`);
  assert.deepEqual(Object.keys(sprites).sort(), Object.keys(MOCHI).sort());
  for (const id of Object.keys(sprites)) {
    for (const pose of ["idle", "attack", "hurt", "win", "down"]) assert.ok(existsSync(new URL(`../public/fighters/${id}/${pose}.webp`, import.meta.url)), `${id}/${pose}.webp`);
    assert.ok(MOCHI[id].ja && MOCHI[id].en);
  }
});
