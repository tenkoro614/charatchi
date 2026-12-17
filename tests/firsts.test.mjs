// What a player meets once, after the first minutes' guide (server/firsts.mjs, public/app.js renderFirsts and
// speakOfFirsts): the apps the guide leaves out, はなまる, and the pet's first outing.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createSave, publicState } from "../server/sim.mjs";
import { FIRSTS, metOf, markMet } from "../server/firsts.mjs";
import { atDay } from "../server/clock.mjs";
import { startApp, settle } from "./helpers.mjs";

const TZ = "Asia/Tokyo";
const START = atDay("2026-12-20", 9, 0, TZ);
const read = (name) => readFileSync(new URL(`../public/${name}`, import.meta.url), "utf8");
const codeOf = (fn) => { try { fn(); } catch (error) { return error.code; } return null; };

test("a new pet has met nothing; each thing is met once", () => {
  const state = createSave({ name: "モチ", realNow: START, tz: TZ, intro: true });
  assert.deepEqual(publicState(state, START, {}).firsts, ["map", "watch", "study", "shop", "plans", "hanamaru"]);
  markMet(state, "watch");
  markMet(state, "hanamaru");
  markMet(state, "watch");
  assert.deepEqual(publicState(state, START, {}).firsts, ["map", "study", "shop", "plans"]);
  assert.equal(codeOf(() => markMet(state, "games")), "invalid");
  // The first outing is kept beside them, but it is the map's to mark and the page is not told of it here.
  markMet(state, "outing");
  assert.equal(metOf(state).outing, true);
  assert.ok(!FIRSTS.includes("outing"));
});

test("a save from before this was kept has met everything but the map, and that too once its pet has been out", () => {
  const state = createSave({ name: "モチ", realNow: START, tz: TZ });
  delete state.met;
  assert.deepEqual(publicState(state, START, {}).firsts, ["map"]);
  assert.equal(metOf(state).outing, false);
  assert.equal(state.met, undefined, "looking does not change the save");
  state.spots = { pond: { n: 1, event: "frog", stars: 4, dayKey: "2026-12-19" } };
  assert.deepEqual(publicState(state, START, {}).firsts, []);
  assert.equal(metOf(state).outing, true);
  // Marking one thing keeps what the old save already knew.
  delete state.spots;
  markMet(state, "map");
  assert.deepEqual(publicState(state, START, {}).firsts, []);
});

test("the route: the page says what was met, and only what it may say", async () => {
  const ctx = await startApp({});
  try {
    const born = (await ctx.post("/api/pet", { name: "モチ", intro: true })).body;
    assert.equal(born.firsts.length, FIRSTS.length);
    const after = await ctx.post("/api/met", { what: "map" });
    assert.equal(after.status, 200);
    assert.ok(!after.body.firsts.includes("map"));
    assert.ok((await ctx.get("/api/state")).body.firsts.includes("shop"));
    for (const what of ["outing", "nonsense", undefined]) assert.equal((await ctx.post("/api/met", { what })).body.error, "invalid", String(what));
  } finally {
    await settle(ctx);
    await ctx.app.flush();
    await ctx.close();
  }
});

test("the guide: the apps it leaves out answer a tap, the numbers wait, and its lines point at what is there", () => {
  const app = read("app.js");
  const css = read("styles.css");
  const i18n = read("i18n.js");
  // Every app that is not part of the guide says "later" instead of doing nothing.
  for (const id of ["map-btn", "shop-btn", "study-btn", "plans-btn"]) {
    const from = app.indexOf(`$("${id}").addEventListener("click"`);
    assert.ok(from > 0, id);
    const handler = app.slice(from, from + 260);
    assert.match(handler, /if \(notYet\(\)\) return;/, id);
    assert.ok(!handler.includes("coach.running()"), `${id} does not go quiet during the guide`);
  }
  assert.match(app, /function openTv\([^)]*\) \{\n[^\n]*\n\s+if \(notYet\(\)\) return;/);
  assert.match(app, /const LATER_APPS = \{ map: "map-btn", watch: "watch-btn", study: "study-btn", shop: "shop-btn", plans: "plans-btn" \};/);
  assert.match(css, /\.action\.later \.action-icon \{ opacity: 0\.55; \}/);
  assert.match(css, /\.action\.is-new::before \{\s+content: "NEW";/);
  assert.match(app, /mark\.hidden = guiding \|\| n <= 0;/, "the icons' numbers wait for the guide to end");
  // Help is in せってい, and that is where the skip line sends the player.
  const settings = read("index.html");
  const dialog = settings.slice(settings.indexOf('id="settings-dialog"'), settings.indexOf("</dialog>", settings.indexOf('id="settings-dialog"')));
  assert.match(dialog, /id="help-btn"/);
  assert.ok(!/"coach\.skipped": "[^"]*うえの ？/.test(i18n) && !/"coach\.skipped": "[^"]*at the top/.test(i18n));
  assert.match(i18n, /"coach\.skipped": "[^"]*せってい[^"]*あそびかた/);
  assert.match(i18n, /"coach\.skipped": "[^"]*Settings[^"]*How to play/);
});

test("the new words come in both languages, and no line is too long for the bubble", () => {
  const i18n = read("i18n.js");
  const keys = [
    "coach.later", "coach.done", "coach.notify", "first.map", "first.watch", "first.study", "first.shop", "first.plans", "first.hanamaru",
    "help.hanamaru", "help.map", "help.apps", "map.no.tingly", "map.first.hint", "map.first.run", "plans.hello.first",
  ];
  for (const key of keys) {
    const lines = [...i18n.matchAll(new RegExp(`^  "${key.replaceAll(".", "\\.")}": "([^"]+)",$`, "gm"))].map((m) => m[1]);
    assert.equal(lines.length, 2, key);
    if (key.startsWith("first.") || key.startsWith("coach.")) assert.ok([...lines[0]].length <= 60, `${key} is ${[...lines[0]].length} characters`);
  }
  // The guide's last line asks for an outing; the notification ask names the homecoming it will announce.
  assert.match(i18n, /"coach\.done": "[^"]*マップ[^"]*おでかけ/);
  assert.match(i18n, /"coach\.notify": "[^"]*おでかけから かえった/);
  // Help says how はなまる is earned, and the page shows the three new rows with drawn icons.
  assert.match(read("app.js"), /\[icon\("hanamaru"\), t\("help\.hanamaru"\)\],\n\s+\[icon\("map"\), t\("help\.map"\)\],\n\s+\[icon\("phone"\), t\("help\.apps"\)\],/);
});
