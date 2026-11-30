// Watch mode: Mochi plays the real 2048 (bundled in ./2048/, MIT) by pressing its arrow keys.
import { play } from "../sound.js";
import { t, pick } from "../i18n.js";
import { CharacterView } from "../character.js";
import { wait, el, nextButton } from "../fx.js";
import { chooseMove, skillFor, maxTile, emptyCount, KEY_CODES } from "./bot2048.js";

const MAX_MOVES = 160;
const ARROWS = { 0: "⬆️", 1: "➡️", 2: "⬇️", 3: "⬅️" };

const aborted = (signal) => signal.reason ?? new DOMException("aborted", "AbortError");

/** Loads the game page and waits until the game inside it has started. */
function loadGame(frame, signal) {
  return new Promise((resolve, reject) => {
    const deadline = Date.now() + 10_000;
    const onAbort = () => reject(aborted(signal));
    signal.addEventListener("abort", onAbort, { once: true });
    const check = () => {
      if (signal.aborted) return;
      const game = frame.contentWindow?.game2048;
      if (game?.grid) {
        signal.removeEventListener("abort", onAbort);
        resolve(game);
      } else if (Date.now() > deadline) {
        signal.removeEventListener("abort", onAbort);
        reject(new Error(t("watch.loadFailed")));
      } else {
        setTimeout(check, 100);
      }
    };
    frame.addEventListener("load", check, { once: true });
    frame.src = "/games/2048/index.html";
  });
}

/** The board as plain numbers: cells[x][y], 0 for empty. */
const readBoard = (game) => game.grid.cells.map((column) => column.map((tile) => (tile ? tile.value : 0)));

/** A real key press inside the game page, exactly what a player's keyboard would send. */
function pressArrow(frame, direction) {
  const view = frame.contentWindow;
  const event = new view.KeyboardEvent("keydown", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "which", { get: () => KEY_CODES[direction] });
  frame.contentDocument.dispatchEvent(event);
}

export async function startWatch2048(root, ctx) {
  try {
    return await watch(root, ctx);
  } catch (error) {
    if (ctx.signal.aborted) return null;
    root.replaceChildren(el("p", "error", error.message));
    return null;
  }
}

async function watch(root, ctx) {
  const { name, form, signal, reducedMotion } = ctx;
  root.replaceChildren();

  const top = el("div", "game-top");
  const moveEl = el("span", "game-score", t("watch.moves", { n: 0 }));
  const bestEl = el("span", "game-score", t("watch.best", { n: 2 }));
  top.append(moveEl, bestEl);

  const row = el("div", "watch-row");
  const charBox = el("div", "watch-character");
  const viewRoot = el("div");
  charBox.append(viewRoot);
  const view = new CharacterView(viewRoot);
  view.setForm(form);
  view.setMood("curious");
  const side = el("div", "watch-side");
  const bubble = el("p", "watch-bubble", t("watch.ready", { name }));
  bubble.setAttribute("aria-live", "polite");
  const keyEl = el("span", "watch-key", "🎮");
  keyEl.setAttribute("aria-hidden", "true");
  side.append(bubble, keyEl);
  row.append(charBox, side);

  const frame = el("iframe", "watch-frame");
  frame.title = "2048";
  frame.setAttribute("scrolling", "no");
  frame.tabIndex = -1;
  const buttons = el("div", "game-buttons");
  root.append(top, row, frame, buttons);

  const say = (text) => {
    bubble.textContent = text;
  };

  const game = await loadGame(frame, signal);
  await nextButton(buttons, t("watch.start"), signal);
  buttons.replaceChildren();
  const stop = el("button", "ghost-btn", t("watch.stop"));
  stop.type = "button";
  let stopped = false;
  stop.addEventListener("click", () => (stopped = true), { once: true });
  buttons.className = "game-buttons single";
  buttons.append(stop);

  const skill = skillFor({ happiness: ctx.happiness, stage: ctx.stage });
  const pace = reducedMotion() ? 150 : 430;
  let moves = 0;
  let best = maxTile(readBoard(game));
  let worried = false;
  say(pick("watch.go"));
  view.setMood("playing");
  play("go");
  await wait(700, signal);

  while (!stopped && moves < MAX_MOVES && !game.over && !game.won) {
    const board = readBoard(game);
    const direction = chooseMove(board, { skill });
    if (direction === null) break;
    keyEl.textContent = ARROWS[direction];
    const scoreBefore = game.score;
    pressArrow(frame, direction);
    moves += 1;
    moveEl.textContent = t("watch.moves", { n: moves });

    const after = readBoard(game);
    const top2 = maxTile(after);
    const gained = game.score - scoreBefore;
    if (top2 > best) {
      best = top2;
      bestEl.textContent = t("watch.best", { n: best });
      if (best >= 32) {
        view.setMood(best >= 256 ? "proud" : "excited");
        say(t("watch.big", { n: best }));
        play(best >= 128 ? "point" : "good");
        worried = false;
      }
    } else if (emptyCount(after) <= 2 && !worried) {
      worried = true;
      view.setMood("worried");
      say(pick("watch.tight"));
      play("tie");
    } else if (gained >= 16 && Math.random() < 0.5) {
      view.setMood("happy");
      say(pick("watch.merge"));
      play("star", { gap: 300 });
    } else {
      if (emptyCount(after) > 5 && worried) {
        worried = false;
        view.setMood("playing");
      }
      play("ui", { volume: 0.6 });
    }
    await wait(pace, signal);
  }

  stop.remove();
  if (game.won) {
    view.setMood("proud");
    say(t("watch.win"));
    play("win");
  } else if (game.over) {
    view.setMood("sad");
    say(t("watch.over"));
    play("lose");
  } else {
    view.setMood("happy");
    say(t(stopped ? "watch.stopped" : "watch.tired"));
    play("finish");
  }
  keyEl.textContent = "🎮";
  await nextButton(buttons, t("star.toRewards"), signal);
  return { score: Math.min(200_000, game.score), best: Math.max(2, best), moves };
}
