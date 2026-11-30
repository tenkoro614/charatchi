// Team 2048: the player and Mochi take turns moving the real 2048 (bundled in ./2048/, MIT).
// Whoever goes first is drawn at random; both press the game's own arrow keys.
// Mochi lives on the board: it hops to the side it will push from and shoves the tiles across.
import { play } from "../sound.js";
import { t, pick } from "../i18n.js";
import { CharacterView } from "../character.js";
import { wait, el, nextButton } from "../fx.js";
import { chooseMove, simulate, skillFor, maxTile, emptyCount, KEY_CODES } from "./bot2048.js";

const MAX_MOVES = 300; // both players together
const SWIPE_MIN = 24; // px
const SLIDE_MS = 220; // how long the tiles take to slide (set in 2048/frame.css)
const ARROW_KEYS = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
const PAD_ORDER = [3, 0, 2, 1]; // left, up, down, right
// Unit vectors for the game's directions (0 up, 1 right, 2 down, 3 left); also each side's outward normal.
const PUSH = { 0: [0, -1], 1: [1, 0], 2: [0, 1], 3: [-1, 0] };
const SVG_NS = "http://www.w3.org/2000/svg";

const aborted = (signal) => signal.reason ?? new DOMException("aborted", "AbortError");
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/** A drawn arrow pointing in a game direction. */
function arrowIcon(direction) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("watch-arrow", `dir-${direction}`);
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", "M5 12h13M12.5 6.5 18 12l-5.5 5.5");
  svg.append(path);
  return svg;
}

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

/** The tiles that were just made by a merge. */
const mergedTiles = (game) =>
  game.grid.cells.flat().filter((tile) => tile?.mergedFrom).map((tile) => ({ x: tile.x, y: tile.y, value: tile.value }));

/**
 * Which row (left/right) or column (up/down) is worth pushing on: the one where the move does the most.
 * Mochi lines itself up with it. Null when nothing stands out.
 */
function pushLine(cells, direction) {
  const horizontal = direction === 1 || direction === 3;
  let bestLine = null;
  let bestScore = 0;
  for (let i = 0; i < 4; i++) {
    const alone = cells.map((column, x) => column.map((value, y) => ((horizontal ? y : x) === i ? value : 0)));
    const result = simulate(alone, direction);
    if (!result.moved) continue;
    const score = result.gained * 10 + alone.flat().reduce((sum, value) => sum + value, 0);
    if (score > bestScore) {
      bestScore = score;
      bestLine = i;
    }
  }
  return bestLine;
}

/**
 * Mochi on the board. It stands just outside one side of the grid, jumps to the side it wants to push
 * from, and squashes against the tiles as they slide. Coordinates are pixels inside `board`.
 */
function createMochi({ board, frame, form, reducedMotion, signal }) {
  const doc = frame.contentDocument;
  const stage = el("div", "watch-stage");
  const outer = el("div", "watch-mochi"); // where it stands
  const shadow = el("div", "watch-shadow");
  const lifter = el("div", "watch-lift"); // height off the ground
  const pose = el("div", "watch-pose"); // squash, stretch and lean
  const viewRoot = el("div");
  const thought = el("div", "watch-thought");
  thought.hidden = true;
  pose.append(viewRoot);
  lifter.append(pose, thought); // the bubble rides along when it jumps
  outer.append(shadow, lifter);
  outer.hidden = true;
  stage.append(outer);
  board.append(stage);
  const view = new CharacterView(viewRoot);
  view.setForm(form);

  const lively = () => !reducedMotion();
  let size = 64;
  let at = { side: 3, line: null, x: 0, y: 0 };

  const origin = () => ({ x: frame.offsetLeft + frame.clientLeft, y: frame.offsetTop + frame.clientTop });
  function gridBox() {
    const rect = doc.querySelector(".game-container").getBoundingClientRect();
    const o = origin();
    return { cx: o.x + rect.left + rect.width / 2, cy: o.y + rect.top + rect.height / 2, half: rect.width / 2 };
  }
  function cellBox(x, y) {
    const rect = doc.querySelector(`.grid-row:nth-child(${y + 1}) .grid-cell:nth-child(${x + 1})`).getBoundingClientRect();
    const o = origin();
    return { x: o.x + rect.left + rect.width / 2, y: o.y + rect.top + rect.height / 2, size: rect.width };
  }

  /** Fit the grid into the frame with room for Mochi on every side. */
  function layout() {
    const width = frame.clientWidth;
    // The drawn character fills about two thirds of its box, so the gutters can be a little smaller than it.
    size = width >= 440 ? 88 : 60;
    const gutter = Math.round(size * 0.84) + 4;
    const scale = Math.min(1, (width - size * 1.52) / 280);
    doc.documentElement.style.setProperty("--k", String(scale));
    doc.documentElement.style.setProperty("--top", `${gutter}px`);
    const grid = doc.querySelector(".game-container").getBoundingClientRect();
    frame.style.height = `${Math.round(grid.height + gutter * 2 + 20)}px`;
    stage.style.setProperty("--s", `${size}px`);
  }

  /** The spot beside `side` of the grid, lined up with a row or column when one is given. */
  function standAt(side, line) {
    const grid = gridBox();
    const [nx, ny] = PUSH[side];
    const reach = grid.half + size * 0.34 - 2; // shoulder to the grid's edge
    let x = grid.cx + nx * reach;
    let y = grid.cy + ny * reach;
    if (line !== null) {
      const cell = cellBox(nx ? 0 : line, nx ? line : 0);
      if (nx) y = cell.y;
      else x = cell.x;
    }
    return { x, y };
  }

  const spot = ({ x, y }) => `translate(${x}px, ${y}px)`;

  function place(side, line = null) {
    at = { side, line, ...standAt(side, line) };
    outer.style.transform = spot(at);
    outer.hidden = false;
  }

  function relayout() {
    layout();
    place(at.side, at.line);
  }

  /** A drawn effect that plays once and removes itself. */
  function effect(cls, x, y, frames, options) {
    const node = el("div", cls);
    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
    stage.append(node);
    const remove = () => node.remove();
    node.animate(frames, { fill: "both", ...options }).finished.then(remove, remove);
    return node;
  }

  /** Two small puffs kicked out along (dx, dy) from Mochi's feet. */
  function dust(dx, dy) {
    const feet = { x: at.x, y: at.y + size * 0.34 };
    for (const sign of [-1, 1]) {
      const sx = dx ? dx * 14 : sign * 15;
      const sy = dy ? dy * 10 : -3;
      const startX = dx ? 0 : sign * 6;
      effect(
        "watch-dust",
        feet.x + startX,
        feet.y + (dx ? sign * 4 : 0),
        [
          { transform: "translate(-50%, -50%) scale(0.4)", opacity: 0.7 },
          { transform: `translate(-50%, -50%) translate(${sx}px, ${sy}px) scale(1.5)`, opacity: 0 },
        ],
        { duration: 380, easing: "ease-out" },
      );
    }
  }

  /** One jump from where it stands to another side of the grid: the farther, the higher. */
  async function goTo(side, line = null) {
    const from = { x: at.x, y: at.y };
    place(side, line);
    const distance = Math.hypot(at.x - from.x, at.y - from.y);
    if (!lively() || distance < 4) return;
    const crouch = 110;
    const air = clamp(240 + distance * 0.8, 280, 560);
    const lift = clamp(distance * 0.2, 12, 54);
    const settle = 190;
    const total = crouch + air + settle;
    const timing = { duration: air, delay: crouch };
    outer.animate([{ transform: spot(from) }, { transform: spot(at) }], { ...timing, easing: "linear", fill: "backwards" });
    lifter.animate(
      [
        { transform: "translateY(0)", easing: "cubic-bezier(.2, .8, .5, 1)" },
        { transform: `translateY(${-lift}px)`, easing: "cubic-bezier(.5, 0, .8, .2)" },
        { transform: "translateY(0)" },
      ],
      timing,
    );
    shadow.animate(
      [
        { transform: "scale(1)", opacity: 0.18 },
        { transform: "scale(0.55)", opacity: 0.08 },
        { transform: "scale(1)", opacity: 0.18 },
      ],
      { ...timing, easing: "ease-in-out" },
    );
    pose.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.14, 0.84)", offset: crouch / total },
        { transform: "scale(0.9, 1.12)", offset: (crouch + air * 0.2) / total },
        { transform: "scale(0.95, 1.06)", offset: (crouch + air * 0.85) / total },
        { transform: "scale(1.17, 0.82)", offset: (crouch + air + 40) / total },
        { transform: "scale(0.97, 1.04)", offset: (crouch + air + 120) / total },
        { transform: "scale(1)" },
      ],
      { duration: total, easing: "ease-out" },
    );
    await wait(crouch + air, signal);
    dust(0, 0);
    await wait(settle, signal);
  }

  /** Mochi looks the board over, with a thought bubble of bouncing dots. */
  async function think(ms) {
    thought.replaceChildren(el("span", "watch-dot"), el("span", "watch-dot"), el("span", "watch-dot"));
    thought.classList.toggle("flip", at.x > gridBox().cx);
    thought.hidden = false;
    view.react("curious", ms + 500);
    if (lively()) {
      thought.animate([{ transform: "scale(0)" }, { transform: "scale(1.12)", offset: 0.7 }, { transform: "scale(1)" }], { duration: 220, easing: "ease-out" });
      pose.animate(
        [
          { transform: "rotate(0deg)" },
          { transform: "rotate(-5deg)", offset: 0.3 },
          { transform: "rotate(4deg)", offset: 0.7 },
          { transform: "rotate(0deg)" },
        ],
        { duration: ms, easing: "ease-in-out" },
      );
    }
    await wait(ms, signal);
  }

  /** The dots turn into the direction it picked. */
  function decide(direction) {
    thought.replaceChildren(arrowIcon(direction));
    if (lively()) thought.animate([{ transform: "scale(1.3)" }, { transform: "scale(1)" }], { duration: 200, easing: "ease-out" });
  }

  /**
   * The shove: Mochi leans back, then presses itself against the grid and squashes while the tiles slide
   * away from it. `press` makes the move, at the moment its weight lands.
   */
  async function push(direction, press) {
    thought.hidden = true;
    if (!lively()) {
      press();
      return;
    }
    const [px, py] = PUSH[direction];
    // `along` squeezes Mochi in the push direction, `across` bulges it sideways.
    const shape = (d, along, across, lean = 0) =>
      `translate(${px * d}px, ${py * d}px) rotate(${px * lean}deg) scale(${px ? along : across}, ${px ? across : along})`;
    const total = 660;
    const lead = 0.28;
    pose.animate(
      [
        { transform: shape(0, 1, 1) },
        { transform: shape(-7, 1.07, 0.95, -5), offset: lead, easing: "cubic-bezier(.3, 0, .2, 1)" },
        { transform: shape(12, 0.76, 1.18, 9), offset: 0.52 },
        { transform: shape(10, 0.85, 1.1, 7), offset: 0.7 },
        { transform: shape(-2, 1.04, 0.98, -2), offset: 0.87 },
        { transform: shape(0, 1, 1) },
      ],
      { duration: total },
    );
    await wait(total * lead, signal);
    press();
    // The grid gives a little under the push, and its feet scuff backwards.
    frame.animate(
      [{ transform: "translate(0, 0)" }, { transform: `translate(${px * 3}px, ${py * 3}px)`, offset: 0.45 }, { transform: "translate(0, 0)" }],
      { duration: 300, delay: 70, easing: "ease-out" },
    );
    dust(-px, -py);
    await wait(total * (1 - lead), signal);
  }

  /** The player pushed the tiles toward the side Mochi stands on: it gets nudged back. */
  function bump(direction) {
    if (direction !== at.side || !lively()) return;
    const [nx, ny] = PUSH[direction];
    pose.animate(
      [
        { transform: "translate(0, 0) rotate(0deg)" },
        { transform: `translate(${nx * 10}px, ${ny * 10}px) rotate(${nx ? nx * 9 : 7}deg)`, offset: 0.3 },
        { transform: `translate(${nx * -2}px, ${ny * -2}px) rotate(${nx ? nx * -3 : -3}deg)`, offset: 0.7 },
        { transform: "translate(0, 0) rotate(0deg)" },
      ],
      { duration: 460, delay: SLIDE_MS - 90, easing: "ease-out" },
    );
    view.react("surprised", 1000);
  }

  /** A happy hop on the spot (two for a big moment). */
  function cheer(big, delay = 0) {
    if (!lively()) return;
    const up = big ? 20 : 12;
    const options = { duration: 300, delay, iterations: big ? 2 : 1 };
    lifter.animate(
      [
        { transform: "translateY(0)", easing: "cubic-bezier(.2, .8, .5, 1)" },
        { transform: `translateY(${-up}px)`, easing: "cubic-bezier(.5, 0, .8, .2)" },
        { transform: "translateY(0)" },
      ],
      options,
    );
    shadow.animate([{ transform: "scale(1)" }, { transform: "scale(0.7)" }, { transform: "scale(1)" }], options);
    pose.animate(
      [{ transform: "scale(1.12, 0.88)" }, { transform: "scale(0.94, 1.08)", offset: 0.5 }, { transform: "scale(1.12, 0.88)" }],
      options,
    );
  }

  /** Stars burst from each newly merged tile as it pops; bigger tiles get a ring too. */
  function sparkle(merges) {
    if (!lively()) return;
    for (const { x, y, value } of merges) {
      const cell = cellBox(x, y);
      const count = value >= 64 ? 6 : 4;
      const turn = Math.random() * 360;
      for (let i = 0; i < count; i++) {
        const angle = ((turn + (360 / count) * i) * Math.PI) / 180;
        const far = cell.size * (value >= 64 ? 0.95 : 0.75);
        const dx = Math.cos(angle) * far;
        const dy = Math.sin(angle) * far;
        effect(
          i % 2 ? "watch-spark pink" : "watch-spark",
          cell.x,
          cell.y,
          [
            { transform: "translate(-50%, -50%) scale(0) rotate(0deg)", opacity: 1 },
            { transform: `translate(-50%, -50%) translate(${dx * 0.75}px, ${dy * 0.75}px) scale(1.1) rotate(60deg)`, opacity: 1, offset: 0.55 },
            { transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(0) rotate(120deg)`, opacity: 0.9 },
          ],
          { duration: 520, delay: SLIDE_MS, easing: "ease-out" },
        );
      }
      if (value >= 32) {
        const ring = effect(
          "watch-ring",
          cell.x,
          cell.y,
          [
            { transform: "translate(-50%, -50%) scale(0.9)", opacity: 0.9 },
            { transform: "translate(-50%, -50%) scale(1.45)", opacity: 0 },
          ],
          { duration: 460, delay: SLIDE_MS + 40, easing: "ease-out" },
        );
        ring.style.width = ring.style.height = `${cell.size}px`;
      }
    }
  }

  layout();
  return { view, place, relayout, goTo, think, decide, push, bump, cheer, sparkle, hideThought: () => (thought.hidden = true), side: () => at.side };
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
  const scoreEl = el("span", "game-score", t("watch.score", { n: 0 }));
  const turnEl = el("span", "watch-turn", "…");
  turnEl.setAttribute("aria-live", "polite");
  const bestEl = el("span", "game-score", t("watch.best", { n: 2 }));
  top.append(scoreEl, turnEl, bestEl);

  const bubble = el("p", "watch-bubble", t("watch.ready", { name }));
  bubble.setAttribute("aria-live", "polite");

  // The game page sits under a transparent layer that takes the player's swipes, so the page itself is
  // never touched directly and nobody can move out of turn. Mochi is drawn between the two.
  const board = el("div", "watch-board");
  const frame = el("iframe", "watch-frame");
  frame.title = "2048";
  frame.setAttribute("scrolling", "no");
  frame.tabIndex = -1;
  const touch = el("div", "watch-touch");
  board.append(frame);

  const pad = el("div", "watch-pad");
  const padButtons = PAD_ORDER.map((direction) => {
    const button = el("button", "watch-pad-btn");
    button.type = "button";
    button.disabled = true;
    button.setAttribute("aria-label", t(`watch.dir.${direction}`));
    button.append(arrowIcon(direction));
    button.addEventListener("click", () => submit(direction));
    pad.append(button);
    return button;
  });
  const buttons = el("div", "game-buttons");
  root.append(top, bubble, board, pad, buttons);

  const say = (text) => {
    bubble.textContent = text;
  };

  // The player's turn: a promise that the keyboard, a swipe, or the arrow buttons settle.
  let resolveTurn = null;
  let game = null;
  function submit(direction) {
    if (!resolveTurn) return;
    if (!simulate(readBoard(game), direction).moved) {
      if (!reducedMotion()) {
        frame.animate(
          [{ transform: "translateX(0)" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(0)" }],
          { duration: 220 },
        );
      }
      say(t("watch.cantMove"));
      play("ui", { volume: 0.4 });
      return;
    }
    const done = resolveTurn;
    resolveTurn = null;
    done(direction);
  }
  const playerMove = () =>
    new Promise((resolve, reject) => {
      const onAbort = () => reject(aborted(signal));
      signal.addEventListener("abort", onAbort, { once: true });
      resolveTurn = (direction) => {
        signal.removeEventListener("abort", onAbort);
        resolve(direction);
      };
    });

  const inputs = new AbortController();
  signal.addEventListener("abort", () => inputs.abort(), { once: true });
  document.addEventListener(
    "keydown",
    (event) => {
      const direction = ARROW_KEYS[event.key];
      if (direction === undefined || !resolveTurn || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      submit(direction);
    },
    { signal: inputs.signal },
  );
  let swipeFrom = null;
  touch.addEventListener("pointerdown", (event) => {
    swipeFrom = { x: event.clientX, y: event.clientY };
    touch.setPointerCapture?.(event.pointerId);
  });
  touch.addEventListener("pointercancel", () => (swipeFrom = null));
  touch.addEventListener("pointerup", (event) => {
    if (!swipeFrom) return;
    const dx = event.clientX - swipeFrom.x;
    const dy = event.clientY - swipeFrom.y;
    swipeFrom = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN) return;
    submit(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0);
  });

  game = await loadGame(frame, signal);
  const mochi = createMochi({ board, frame, form, reducedMotion, signal });
  board.append(touch);
  const { view } = mochi;
  view.setMood("curious");
  mochi.place(3);
  window.addEventListener("resize", () => mochi.relayout(), { signal: inputs.signal });

  await nextButton(buttons, t("watch.start"), signal);
  buttons.replaceChildren();
  const stop = el("button", "ghost-btn", t("watch.stop"));
  stop.type = "button";
  let stopped = false;
  stop.addEventListener(
    "click",
    () => {
      stopped = true;
      const done = resolveTurn;
      resolveTurn = null;
      done?.(null);
    },
    { once: true },
  );
  buttons.className = "game-buttons single";
  buttons.append(stop);

  const turnLabel = (who) => (who === "you" ? t("watch.turn.you") : t("watch.turn.pet", { name }));
  const showTurn = (who) => {
    turnEl.textContent = turnLabel(who);
    turnEl.dataset.who = who;
    touch.classList.toggle("yours", who === "you");
    for (const button of padButtons) button.disabled = who !== "you";
  };

  // Draw who starts: the label flickers between the two, then lands.
  let turn = Math.random() < 0.5 ? "you" : "pet";
  if (!reducedMotion()) {
    play("ui", { volume: 0.6 });
    for (let i = 7; i >= 0; i--) {
      turnEl.textContent = turnLabel((i % 2 === 0) === (turn === "you") ? "you" : "pet");
      await wait(90 + (7 - i) * 25, signal);
    }
  }
  turnEl.textContent = turnLabel(turn);
  turnEl.dataset.who = turn;
  say(t(turn === "you" ? "watch.first.you" : "watch.first.pet", { name }));
  view.setMood("playing");
  play("go");
  mochi.cheer(false);
  await wait(1100, signal);

  const skill = skillFor({ happiness: ctx.happiness, stage: ctx.stage });
  let moves = 0;
  let best = maxTile(readBoard(game));
  let worried = false;
  let quiet = false; // the last move drew no remark, so the bubble is free

  while (!stopped && moves < MAX_MOVES && !game.over && !game.won) {
    const yours = turn === "you";
    showTurn(turn);
    let direction;
    let scoreBefore = game.score;
    // Makes the move in the game and lights up whatever merged.
    const press = () => {
      scoreBefore = game.score;
      pressArrow(frame, direction);
      moves += 1;
      scoreEl.textContent = t("watch.score", { n: game.score });
      mochi.sparkle(mergedTiles(game));
    };
    if (yours) {
      direction = await playerMove();
      if (direction === null) break;
      press();
      mochi.bump(direction);
    } else {
      if (quiet) say(pick("watch.thinking"));
      await mochi.think(700);
      if (stopped) break;
      const cells = readBoard(game);
      direction = chooseMove(cells, { skill });
      if (direction === null) break;
      mochi.decide(direction);
      await wait(280, signal);
      // It goes round to the far side of the tiles it wants to move, then shoves.
      await mochi.goTo((direction + 2) % 4, pushLine(cells, direction));
      await mochi.push(direction, press);
    }

    const after = readBoard(game);
    const top2 = maxTile(after);
    const gained = game.score - scoreBefore;
    const cheerDelay = yours ? SLIDE_MS : 0;
    let remarked = true;
    if (top2 > best) {
      best = top2;
      bestEl.textContent = t("watch.best", { n: best });
      if (best >= 32) {
        view.setMood(best >= 256 ? "proud" : "excited");
        say(t("watch.big", { n: best }));
        play(best >= 128 ? "point" : "good");
        mochi.cheer(best >= 128, cheerDelay);
        worried = false;
      } else {
        remarked = false;
      }
    } else if (emptyCount(after) <= 2 && !worried) {
      worried = true;
      view.setMood("worried");
      say(pick("watch.tight"));
      play("tie");
    } else if (gained >= 16 && Math.random() < 0.5) {
      view.setMood("happy");
      say(pick(yours ? "watch.nice" : "watch.merge"));
      play("star", { gap: 300 });
      mochi.cheer(false, cheerDelay);
    } else {
      if (emptyCount(after) > 5 && worried) {
        worried = false;
        view.setMood("playing");
      }
      remarked = false;
      play("ui", { volume: 0.6 });
    }
    // Let the tiles settle (and the remark be read) before the other one moves.
    await wait(remarked ? 1000 : yours ? 450 : 200, signal);
    quiet = !remarked;
    turn = yours ? "pet" : "you";
    if (turn === "you" && !remarked && !game.over && !game.won && moves < MAX_MOVES) say(pick("watch.yourTurn"));
  }

  inputs.abort();
  resolveTurn = null;
  mochi.hideThought();
  touch.classList.remove("yours");
  turnEl.textContent = "…";
  delete turnEl.dataset.who;
  stop.remove();
  pad.remove();
  if (game.won) {
    view.setMood("proud");
    say(t("watch.win"));
    play("win");
    mochi.cheer(true);
  } else if (game.over) {
    view.setMood("sad");
    say(t("watch.over"));
    play("lose");
  } else {
    view.setMood("happy");
    say(t(stopped ? "watch.stopped" : "watch.tired"));
    play("finish");
  }
  await nextButton(buttons, t("star.toRewards"), signal);
  return { score: Math.min(200_000, game.score), best: Math.max(2, best), moves };
}
