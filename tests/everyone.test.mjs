// みんな: the cast's own app (public/everyone.js), and the way to it from their faces in the other apps.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dictionaries } from "../public/i18n.js";
import { CAST_IDS, profileOf } from "../public/cast.js";
import { MOCHI } from "../public/shows/feed.js";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("the page: an icon, a sheet, and words in both languages", () => {
  const html = read("public/index.html");
  const [app, page, chart] = [read("public/app.js"), read("public/everyone.js"), read("public/everyone/chart.js")];
  for (const [, id] of page.matchAll(/\$\("([a-z-]+)"\)/g)) assert.match(html, new RegExp(`id="${id}"`), id);
  assert.match(read("public/assets/icons.svg"), /<symbol id="everyone" /, "its icon is drawn");
  const from = app.indexOf('$("everyone-btn").addEventListener("click"');
  assert.match(app.slice(from, from + 260), /if \(notYet\(\)\) return;[\s\S]*openEveryone\(\);/, "it waits for the guide");
  const keysOf = (d) => Object.keys(d).filter((key) => /^(chart|everyone)\./.test(key));
  const keys = keysOf(dictionaries.ja);
  assert.deepEqual(keysOf(dictionaries.en), keys);
  const used = page + chart + html;
  for (const key of keys) assert.ok(used.includes(key) || /^chart\.(shows|hides|knows|misses|(layer|note)\.[a-z]+|(pet|inside|outside)(\.[a-z]+)?)$/.test(key), `${key} is used`);
  for (const [, key] of (page + chart).matchAll(/"((?:chart|everyone)\.[a-z.]+)"/g)) if (key !== "chart.js") assert.ok(keys.includes(key), key);
});

test("every character has a page, and its words stay in public/cast.js, fetched when the app is opened", () => {
  for (const id of CAST_IDS) {
    for (const words of [MOCHI[id], profileOf(id).brief, profileOf(id).catch]) assert.ok(words.ja && words.en, id);
  }
  const code = (path) => read(path).replace(/^\s*\/\/.*$|\/\*\*.*?\*\//gm, "").replace(/\/\/ .*$/gm, "");
  for (const path of ["public/everyone.js", "public/everyone/chart.js"]) assert.doesNotMatch(code(path), /[\u3040-\u30ff\u4e00-\u9fff]/, path);
  assert.match(read("public/everyone.js"), /import\("\.\/cast\.js"\)/);
  assert.doesNotMatch(read("public/everyone.js"), /from "\.\/(everyone\/chart|cast)\.js"/, "the game does not wait for the cast's settings");
});

test("a face in another app opens its page in みんな", () => {
  for (const path of ["sns", "shop", "map", "watch"]) assert.match(read(`public/${path}.js`), /castLink\(/, path);
  assert.match(read("public/watch.js"), /c\.cast \? castLink\(/, "a player's pet has no page");
  assert.match(read("server/shows.mjs"), /cast: c\.by/);
});
