import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ICONS, GAME_ICONS } from "../public/icons.js";
import { GAMES } from "../server/rules.mjs";

const read = (path) => readFileSync(new URL(`../public/${path}`, import.meta.url), "utf8");
const drawn = new Set([...read("assets/icons.svg").matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]));

test("every icon the app asks for is drawn", () => {
  for (const id of [...Object.values(ICONS), ...Object.values(GAME_ICONS)]) assert.ok(drawn.has(id), `no drawing for "${id}"`);
});

test("every game has its own drawn icon", () => {
  for (const game of GAMES) assert.ok(GAME_ICONS[game], `no icon for ${game}`);
  assert.equal(new Set(Object.values(GAME_ICONS)).size, GAMES.length);
});

test("the game list shows a drawn picture for each game, never a platform emoji", () => {
  const html = read("index.html");
  const picker = html.slice(html.indexOf('class="game-picker"'));
  const cards = [...picker.matchAll(/<button[^>]*class="game-card"[^>]*data-game="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g)];
  assert.deepEqual(cards.map((c) => c[1]).sort(), [...GAMES].sort());
  for (const [, game, body] of cards) {
    assert.doesNotMatch(body, /\p{Extended_Pictographic}/u, `${game} still shows an emoji`);
    assert.ok(body.includes(`/assets/games/${game}.svg"`), `${game} does not show its picture`);
    assert.match(read(`assets/games/${game}.svg`), /^<svg /, `${game} has no picture file`);
  }
});
