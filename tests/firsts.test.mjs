// What a player meets once, after the first minutes' guide (server/firsts.mjs, public/app.js renderFirsts and
// speakOfFirsts): the apps the guide leaves out, はなまる, and the pet's first outing.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createSave, publicState, INTRO_STEPS } from "../server/sim.mjs";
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
    assert.match(handler, id === "map-btn" ? /if \(notYet\("map"\)\) return;/ : /if \(notYet\(\)\) return;/, id);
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

test("the guide ends with the pet's first outing, and points at よびもどす while it is out", async () => {
  const coach = read("coach.js");
  const app = read("app.js");
  const i18n = read("i18n.js");
  // The outing is the last step, here and on the server.
  assert.match(coach, /const STEPS = \[[^\]]*"notify", "outing"\];/);
  assert.equal(INTRO_STEPS.at(-1), "outing");
  // Every way out of the steps before it leads there, as long as the outing is still ahead.
  assert.match(coach, /if \(host\.state\(\)\.map\?\.first\) return go\("outing"\);/);
  assert.ok(!/\(\) => finish\(\)\]/.test(coach), "no button ends the guide before the outing");
  // It points at the map, then at よびもどす once the signboard is down, and ends when the pet is home and has told of it.
  assert.match(coach, /target: "map-btn"/);
  assert.match(coach, /note: t\("coach\.outing\.out"\), target: "away-back"/);
  assert.match(coach, /step === "outing" && !s\.pet\.away && !s\.map\?\.back && s\.map\?\.first === false\) return void finish\(\);/);
  // On that step the map does not wait, and the pet may leave and come home while the guide runs.
  assert.match(app, /if \(!coach\.running\(\) \|\| \(app === "map" && outingStep\(\)\)\) return false;/);
  assert.match(app, /classList\.toggle\("later", guiding && !\(app === "map" && outingStep\(\)\)\);/);
  assert.match(app, /bare: \(\) => roomIsBare\(\) && \(!coach\.running\(\) \|\| outingStep\(\)\),/);
  assert.match(app, /busy: \(\) => busy \|\| \(coach\.running\(\) && !outingStep\(\)\) \|\| cutscenePlaying,/);
  for (const key of ["coach.outing", "coach.outing.nudge", "coach.outing.out"]) {
    assert.equal(i18n.split(`"${key}":`).length, 3, `${key} in both languages`);
  }
  assert.match(i18n, /"coach\.outing\.out": "[^"]*よびもどす/);
  assert.match(i18n, /"coach\.outing\.out": "[^"]*Call back/);
  assert.ok(!/"coach\.done": "[^"]*(マップから|from the Map)/.test(i18n), "the last line no longer asks for what the guide has just done");

  // The server keeps the step like any other.
  const ctx = await startApp();
  try {
    await ctx.post("/api/pet", { name: "モチ", intro: true });
    assert.equal((await ctx.post("/api/intro", { step: "outing" })).body.intro.step, "outing");
    assert.equal((await ctx.post("/api/intro", { done: true })).body.intro.done, true);
  } finally {
    await ctx.close();
  }
});

test("the new words come in both languages, and no line is too long for the bubble", () => {
  const i18n = read("i18n.js");
  const keys = [
    "coach.later", "coach.done", "coach.notify", "coach.outing", "coach.outing.nudge", "coach.outing.out", "first.map", "first.watch", "first.study", "first.shop", "first.plans", "first.hanamaru",
    "help.hanamaru", "help.map", "help.apps", "map.no.tingly", "map.first.hint", "map.first.run", "plans.hello.first",
  ];
  for (const key of keys) {
    const lines = [...i18n.matchAll(new RegExp(`^  "${key.replaceAll(".", "\\.")}": "([^"]+)",$`, "gm"))].map((m) => m[1]);
    assert.equal(lines.length, 2, key);
    if (key.startsWith("first.") || key.startsWith("coach.")) assert.ok([...lines[0]].length <= 60, `${key} is ${[...lines[0]].length} characters`);
  }
  // The guide's last line asks for an outing; the notification ask names the homecoming it will announce.
  assert.match(i18n, /"coach\.outing": "[^"]*マップ[^"]*おでかけ|"coach\.outing": "[^"]*おでかけ[^"]*マップ/, "the guide asks for the outing");
  assert.match(i18n, /"coach\.notify": "[^"]*おでかけから かえった/);
  // Help says how はなまる is earned, and the page shows the three new rows with drawn icons.
  assert.match(read("app.js"), /\[icon\("hanamaru"\), t\("help\.hanamaru"\)\],\n\s+\[icon\("map"\), t\("help\.map"\)\],\n\s+\[icon\("phone"\), t\("help\.apps"\)\],/);
});

test("the pet's words are in front of the meters, and the guide's controls are one row under its feet", () => {
  const html = read("index.html");
  const css = read("styles.css");
  const app = read("app.js");
  const coach = read("coach.js");
  // The bubble is the home screen's own child, after the stage (which is drawn behind the meters), and above them.
  const stage = html.slice(html.indexOf('<section class="stage" id="stage"'), html.indexOf("</section>", html.indexOf('<section class="stage" id="stage"')));
  assert.ok(!stage.includes('id="bubble"'), "not inside the stage");
  assert.ok(html.indexOf('id="bubble"') > html.indexOf('id="stage"'));
  assert.match(css, /\.home > \.bubble \{[^}]*z-index: 2;[^}]*bottom: var\(--head\);[^}]*max-height: max\(3\.4em, calc\(100% - var\(--head\)\)\);/);
  assert.ok(!/calc\(100% - var\(--ground\) - var\(--char-size\) \* 0\.74 - 190px\)/.test(css), "no guessed room above its head");
  // The measures the bubble stands on are the home screen's, so both it and the stage can use them.
  assert.match(css, /\.home \{[^}]*--ground: [^;]+;[^}]*--char-size: [^;]+;/);
  // One row: the answers, the note, the way out. No dots, and it sits just above the icons.
  const bar = html.slice(html.indexOf('id="coach-bar"'), html.indexOf("</div>\n\n", html.indexOf('id="coach-bar"')));
  assert.match(bar, /id="coach-buttons"[\s\S]*id="coach-note"[\s\S]*id="coach-skip"/);
  assert.ok(!html.includes("coach-steps") && !coach.includes("DOTS"), "the dots are gone");
  assert.match(css, /\.coach-bar \{[^}]*margin: auto 0 -16px;/);
  assert.match(css, /\.coach-bar:not\(\[hidden\]\) \+ \.stage-footer \{ margin-top: 0; \}/);
  // Two answers or a note fill the row: there the way out waits for the next step.
  assert.match(app, /skipBtn\.hidden = !skip \|\| buttons\.length > 1 \|\| Boolean\(note\);/);
  assert.match(coach, /host\.bar\(\{ buttons: c\.buttons \?\? \[\], note: c\.note \?\? "", skip: \(\) => finish\("coach\.skipped"\) \}\);/);
});
