// The home screen is laid out like a phone's: wallpaper, widgets, and a grid of app icons. Talking to the pet is one of the apps.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const root = new URL("../public/", import.meta.url);
const read = (file) => readFileSync(new URL(file, root), "utf8");

test("every app has an icon on the home screen, and each is a button the guidance can point at", () => {
  const html = read("index.html");
  const grid = html.slice(html.indexOf('<nav class="actions"'), html.indexOf("</nav>"));
  const ids = [...grid.matchAll(/class="action" id="([a-z-]+)"/g)].map((m) => m[1]);
  // Three rows: おはなし ごはん もちグラム (in the middle) / どうが ゲーム マップ フリマ / べんきょう カレンダー おもいで せってい.
  assert.deepEqual(ids, ["talk-btn", "feed-btn", "sns-btn", "watch-btn", "play-btn", "map-btn", "shop-btn", "study-btn", "plans-btn", "diary-btn", "settings-btn"]);
  assert.match(read("styles.css"), /\.actions \{[^}]*grid-template-columns: repeat\(4, 1fr\)/);
  assert.match(read("styles.css"), /#talk-btn \{ grid-column: 1; \}\n#talk-btn, #feed-btn, #sns-btn \{ left: calc\(50% \+ 1px\); \}\n#watch-btn \{ grid-column: 1; \}/, "the first row's three icons stand in the middle, half a place along, and the next row starts at the left");
  assert.ok(!html.includes("page-dots"), "one page: nothing to swipe to");
  assert.equal((grid.match(/class="action-icon"/g) ?? []).length, ids.length, "each app shows a drawn tile");
});

test("the message box opens from the talk icon and can be closed again", () => {
  const html = read("index.html");
  const form = html.slice(html.indexOf('<form class="chat-bar"'), html.indexOf("</form>"));
  for (const id of ["chat-log-btn", "chat-input", "chat-send", "chat-close"]) assert.match(form, new RegExp(`id="${id}"`));
  assert.match(read("styles.css"), /\.home:not\(\.talking\) \.dock \.chat-bar, \.home\.talking \.dock \.actions \{\s+opacity: 0; visibility: hidden;/);
  assert.match(read("coach.js"), /id === "chat-form"[^\n]*id = "talk-btn"/, "the guidance points at the icon while the box is closed");
});

test("the wallpaper is the pet's room, and the new words come in both languages", () => {
  assert.ok(existsSync(new URL("assets/room.svg", root)));
  assert.match(read("styles.css"), /\.home > \.stage \{[^}]*background: var\(--room, url\("\/assets\/room\.svg"\)\)[^}]*var\(--floor/);
  assert.match(read("app.js"), /setProperty\("--floor"/);
  const words = read("i18n.js");
  for (const key of ["action.talk", "widget.mood", "chat.close", "hint.asleep", "hint.asleepEvolve", "hint.upLate", "hint.evolveTonight"]) {
    assert.equal((words.match(new RegExp(`"${key}":`, "g")) ?? []).length, 2, key);
  }
});

test("the home screen has one widget: how the pet is. What the note used to say is in the pill, only when it matters", () => {
  const html = read("index.html");
  assert.doesNotMatch(html, /status-line|plan-line|class="note"/);
  assert.doesNotMatch(read("i18n.js"), /"widget\.note"|"line\.[a-zA-Z]+":/);
  const app = read("app.js");
  assert.doesNotMatch(app, /renderStatusLine/);
  for (const key of ["hint.asleep", "hint.asleepEvolve", "hint.upLate", "hint.evolveTonight"]) assert.ok(app.includes(`"${key}"`), key);
});
