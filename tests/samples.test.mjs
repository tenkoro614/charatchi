// The sample photos (for players without a photo of their own): five kinds, each picture listed, drawn and labelled.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CATEGORIES, SAMPLES, listing } from "../scripts/generate-samples.mjs";

const pub = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
const read = (file) => fs.readFileSync(path.join(pub, file), "utf8");
const KINDS = ["real", "animal", "anime", "object", "unique"];

test("the sample photos come in five kinds, and every one that is listed is there", () => {
  assert.deepEqual(Object.keys(CATEGORIES), KINDS);
  const ids = SAMPLES.map(([id]) => id);
  assert.equal(new Set(ids).size, ids.length, "an id twice");
  for (const [id, kind, ja, en, subject] of SAMPLES) {
    assert.match(id, /^[a-z0-9-]+$/);
    assert.ok(KINDS.includes(kind), `${id}: kind ${kind}`);
    assert.ok(ja && en && subject.length > 40, `${id}: titles and a subject`);
  }
  // At least six of every kind, so no row looks empty.
  for (const kind of KINDS) assert.ok(SAMPLES.filter(([, k]) => k === kind).length >= 6, kind);
  // What the app reads is exactly the list (scripts/generate-samples.mjs --list rewrites it), and the files exist.
  const json = JSON.parse(read("samples/samples.json"));
  assert.deepEqual(json, listing());
  assert.equal(json.length, SAMPLES.length, "a picture of the list has not been drawn");
  for (const s of json) {
    for (const file of [s.image, s.thumb]) assert.ok(fs.statSync(path.join(pub, file)).size > 2000, file);
    assert.ok(s.title.ja && s.title.en);
  }
});

test("each kind is drawn in its own way, and nothing borrows anybody else's work", () => {
  // Real photos and dioramas show no people; the app's own style for animals and things.
  for (const kind of ["real", "animal", "object", "unique"]) assert.match(CATEGORIES[kind], /No people/);
  for (const kind of ["animal", "object"]) assert.match(CATEGORIES[kind], /cocoa-brown outlines/);
  // The anime characters are our own.
  assert.match(CATEGORIES.anime, /does not resemble any existing anime, manga or game character/);
  for (const style of Object.values(CATEGORIES)) assert.match(style, /No text, no letters, no logos, no watermark\./);
  // Cats in every kind.
  for (const kind of KINDS) assert.ok(SAMPLES.some(([, k, , , subject]) => k === kind && /\bcat\b/.test(subject)), `a cat among ${kind}`);
});

test("the feed sheet offers the kinds in a row above the pictures", () => {
  const html = read("index.html");
  const app = read("app.js");
  const css = read("styles.css");
  const i18n = read("i18n.js");
  assert.ok(html.indexOf('id="sample-kinds"') > 0 && html.indexOf('id="sample-kinds"') < html.indexOf('id="sample-grid"'));
  assert.match(app, /const SAMPLE_KINDS = \["real", "animal", "anime", "object", "unique"\];/);
  // A picture without a kind (an older list) counts as a real photo; a single kind shows no row to choose from.
  assert.match(app, /const kindOf = \(s\) => \(SAMPLE_KINDS\.includes\(s\.category\) \? s\.category : SAMPLE_KINDS\[0\]\);/);
  assert.match(app, /\$\("sample-kinds"\)\.hidden = kinds\.length < 2;/);
  assert.match(app, /samples\.filter\(\(s\) => kindOf\(s\) === sampleKind\)\.map/);
  assert.match(css, /\.sample-kinds button\[aria-selected="true"\] \{ background: var\(--lilac\); \}/);
  for (const kind of KINDS) assert.equal(i18n.split(`"feed.kind.${kind}":`).length, 3, `${kind} named in both languages`);
});
