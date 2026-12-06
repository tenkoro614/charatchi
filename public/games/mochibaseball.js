// Mini-game: もちもちベースボール / Mochi Baseball. Two teams of five little mochi play three innings.
// The player picks a captain (who also pitches) and a level; the pet picks another captain and plays the other
// team (its face is on the screen, and reacts as the game goes). The player bats first.
// The rules live in baseball.js; this file draws them. Pitches are seen from behind home plate: at bat, the
// player moves the bat's reach onto the ball and swings as it arrives; on the mound, the player picks a pitch,
// aims it, and presses again as the ring closes. A ball in play is shown from above, and plays itself out.
// Controls: the mouse or the keyboard on a computer, a stick and one button on a touch screen.
import { play } from "../sound.js";
import { t, lang } from "../i18n.js";
import { formImage, posePlacement } from "../character.js";
import { el, nextButton, reducedMotion } from "../fx.js";
import { KITS, FIGHTERS, kitOf } from "./fight.js";
import {
  GAME, LEVELS, PITCHES, BASES, FIELDERS, fenceAt, playerOf, createGame, batter, pitcher, reachOf, makePitch, markAt, ballAt, deliver,
  autoPitch, autoSwing,
} from "./baseball.js";

const W = 360;
const H = 320;
const ZONE = { x: 180, y: 222, w: 40, h: 46 }; // the middle of the strike zone on the screen, and half its size
const HAND = [186, 127]; // where the pitcher lets go of the ball
const FS = 2.2; // the field seen from above: pixels to a metre...
const FO = [180, 304]; // ...and where home plate is
const RING = 800; // milliseconds the pitching ring takes to close
const RATE = 1.5; // a ball in play is shown a little faster than life
const COCOA = "#5a3a2c";
const PAPER = "#fffdf8";
const TEAM = ["#f59bb0", "#8fd3f4"];
const PARTY = ["#f59bb0", "#ffd86b", "#7bd8b0", "#8fd3f4", "#c9a9f2", "#ff9d5c"];
const FONT = "'M PLUS Rounded 1c', system-ui, sans-serif";
const ASSIST = { easy: 0.6, normal: 0.25, hard: 0 }; // how strongly the bat is drawn to the ball
const SHOWN = { easy: 0.08, normal: 0.25, hard: 0.42 }; // how far along the pitch its landing spot appears
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const mix = (a, b, share) => a + (b - a) * share;
const say = (text) => text[lang() === "en" ? "en" : "ja"];
const onScreen = (spot) => [ZONE.x + spot.x * ZONE.w, ZONE.y - spot.y * ZONE.h];
const onField = ([x, y]) => [FO[0] + x * FS, FO[1] - y * FS];

const images = new Map();
function picture(src) {
  if (!images.has(src)) {
    const img = new Image();
    img.src = src;
    images.set(src, img);
  }
  return images.get(src);
}
const ready = (img) => img.complete && img.naturalWidth > 0;
const loaded = (img) => (img.complete ? Promise.resolve() : new Promise((resolve) => ["load", "error"].forEach((type) => img.addEventListener(type, resolve, { once: true }))));
const sprite = (kit, pose) => picture(`/fighters/${kit}/${pose}.webp`);

let manifest = null;
async function loadManifest() {
  manifest ??= await fetch("/fighters/fighters.json").then((r) => r.json());
  return manifest;
}

// ------------------------------------------------------------------ choosing a captain and a level
function pickTeam(root, signal) {
  let chosen = FIGHTERS[Math.floor(Math.random() * FIGHTERS.length)];
  let level = "normal";
  const prompt = el("p", "star-legend fight-prompt", t("ball.pick"));
  const grid = el("div", "fight-grid");
  const info = el("div", "fight-info");
  const levels = el("div", "fight-levels race-levels");
  const start = el("button", "primary-btn next-btn", t("ball.start"));
  start.type = "button";

  function show() {
    const kit = kitOf(chosen);
    const who = playerOf(chosen);
    for (const button of grid.children) button.setAttribute("aria-pressed", String(button.dataset.id === chosen));
    for (const button of levels.children) button.setAttribute("aria-pressed", String(button.dataset.level === level));
    const marks = (keys) => {
      const list = el("ul", "fight-moves race-marks");
      for (const key of keys) {
        const n = who.marks[key];
        const row = el("li");
        row.append(el("b", "", t(`ball.mark.${key}`)), el("span", "", "●".repeat(n) + "○".repeat(5 - n)));
        row.setAttribute("aria-label", `${t(`ball.mark.${key}`)} ${n}/5`);
        list.append(row);
      }
      return list;
    };
    const pitches = el("p", "ball-throws", who.pitches.map((id) => `${PITCHES[id].arrow} ${say(PITCHES[id].name)}`).join("  "));
    info.replaceChildren(el("strong", "", `${kit.country.flag} ${say(kit.name)}`), marks(["contact", "power", "speed"]), marks(["velocity", "control"]), pitches);
  }
  for (const kit of KITS) {
    const button = el("button", "fight-pick");
    button.type = "button";
    button.dataset.id = kit.id;
    button.setAttribute("aria-label", `${say(kit.name)} (${say(kit.country.name)})`);
    const img = el("img");
    img.src = `/fighters/${kit.id}/idle.webp`;
    img.alt = "";
    img.draggable = false;
    button.append(img, el("span", "flag", kit.country.flag));
    button.addEventListener("click", () => {
      chosen = kit.id;
      play("select");
      show();
    });
    grid.append(button);
  }
  for (const id of LEVELS) {
    const button = el("button", "", t(`fight.level.${id}`));
    button.type = "button";
    button.dataset.level = id;
    button.addEventListener("click", () => {
      level = id;
      play("select");
      show();
    });
    levels.append(button);
  }
  root.replaceChildren(prompt, grid, info, levels, start);
  show();
  start.focus({ preventScroll: true });
  return new Promise((resolve, reject) => {
    start.addEventListener("click", () => {
      // The pet picks its own captain; the other eight are dealt out, four to a team. A captain bats third.
      const others = FIGHTERS.filter((id) => id !== chosen);
      for (let i = others.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [others[i], others[j]] = [others[j], others[i]];
      }
      const side = (captain, mates) => ({ lineup: [mates[0], mates[1], captain, mates[2], mates[3]], pitcher: captain });
      play("special");
      resolve({ captain: chosen, rival: others[0], level, teams: [side(chosen, others.slice(1, 5)), side(others[0], others.slice(5, 9))] });
    }, { once: true });
    signal?.addEventListener("abort", () => reject(signal.reason ?? new DOMException("aborted", "AbortError")), { once: true });
  });
}

// ------------------------------------------------------------------ the controls

// By where the key is on the keyboard, not what it types.
const KEYS = {
  ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down",
  Space: "act", Enter: "act", KeyZ: "act", KeyX: "act", Digit1: "pick0", Digit2: "pick1", Digit3: "pick2",
};

/**
 * The mouse and the keyboard, and (on a touch screen) a stick and one button. `aim` is the spot in the strike
 * zone the player points at, moved here; `act()` and `pick(n)` are called when the button or a pitch key is pressed.
 */
function createControls(root, canvas, signal, aim, { act, pick }) {
  const keys = new Set();
  const onKey = (ev) => {
    const what = KEYS[ev.code];
    if (!what || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    ev.preventDefault();
    if (ev.type === "keyup") return void keys.delete(what);
    if (ev.repeat) return;
    if (what === "act") act();
    else if (what.startsWith("pick")) pick(Number(what.slice(4)));
    else keys.add(what);
  };
  const onBlur = () => keys.clear();
  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onKey);
  window.addEventListener("blur", onBlur);

  // On the picture itself: the mouse points straight at a spot (and clicks), a finger drags the spot about.
  const spotOf = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return { x: (((ev.clientX - rect.left) / rect.width) * W - ZONE.x) / ZONE.w, y: (ZONE.y - ((ev.clientY - rect.top) / rect.height) * H) / ZONE.h };
  };
  let drag = null;
  const onMove = (ev) => {
    if (ev.pointerType === "mouse") Object.assign(aim, spotOf(ev));
    else if (drag) {
      const now = spotOf(ev);
      aim.x = drag.aim.x + (now.x - drag.from.x) * 1.5;
      aim.y = drag.aim.y + (now.y - drag.from.y) * 1.5;
    }
  };
  const onDown = (ev) => {
    if (ev.pointerType === "mouse") {
      if (ev.button !== 0) return;
      Object.assign(aim, spotOf(ev));
      act();
    } else {
      canvas.setPointerCapture?.(ev.pointerId);
      drag = { from: spotOf(ev), aim: { ...aim } };
    }
  };
  const onUp = () => (drag = null);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onDown);
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) canvas.addEventListener(type, onUp);

  // The stick points at a spot: pushed all the way, it is at the edge; let go, it is back in the middle.
  const box = el("div", "fight-pad race-pad ball-pad");
  const stick = el("div", "fight-stick");
  const knob = el("i");
  stick.append(knob);
  const held = { on: false, x: 0, y: 0 };
  const tilt = (ev) => {
    const rect = stick.getBoundingClientRect();
    const far = rect.width * 0.32;
    let dx = (ev.clientX - (rect.left + rect.width / 2)) / far, dy = (ev.clientY - (rect.top + rect.height / 2)) / far;
    const size = Math.hypot(dx, dy);
    if (size > 1) [dx, dy] = [dx / size, dy / size];
    knob.style.transform = `translate(${dx * far}px, ${dy * far}px)`;
    Object.assign(held, { on: true, x: dx, y: -dy });
  };
  const rest = () => {
    Object.assign(held, { on: false, x: 0, y: 0 });
    knob.style.transform = "";
    aim.x = 0;
    aim.y = 0;
  };
  stick.addEventListener("pointerdown", (ev) => {
    stick.setPointerCapture?.(ev.pointerId);
    tilt(ev);
  });
  stick.addEventListener("pointermove", (ev) => {
    if (ev.buttons || ev.pointerType === "touch") tilt(ev);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) stick.addEventListener(type, rest);

  const button = el("button", "race-charge", "");
  button.type = "button";
  button.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    button.classList.add("on");
    act();
  });
  for (const type of ["pointerup", "pointercancel", "pointerleave"]) button.addEventListener(type, () => button.classList.remove("on"));
  button.addEventListener("contextmenu", (ev) => ev.preventDefault());
  box.append(stick, el("span"), button);

  // A touch screen gets the pad; a first touch anywhere in the game also brings it up (a laptop with both).
  const touchy = () => root.classList.add("touch");
  if (window.matchMedia?.("(pointer: coarse)").matches) touchy();
  const onTouch = (ev) => ev.pointerType === "touch" && touchy();
  root.addEventListener("pointerdown", onTouch);

  const off = () => {
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("keyup", onKey);
    window.removeEventListener("blur", onBlur);
    root.removeEventListener("pointerdown", onTouch);
    root.classList.remove("touch");
  };
  signal?.addEventListener("abort", off, { once: true });
  return {
    box,
    off,
    label: (text) => (button.textContent = text),
    /** Moves the spot for the time that has passed: the keys push it along, the stick puts it where it points. */
    move(dt) {
      const dx = (keys.has("right") ? 1 : 0) - (keys.has("left") ? 1 : 0), dy = (keys.has("up") ? 1 : 0) - (keys.has("down") ? 1 : 0);
      if (dx || dy) {
        aim.x += dx * 2.9 * dt;
        aim.y += dy * 2.9 * dt;
      }
      if (held.on) {
        aim.x = held.x * 1.5;
        aim.y = held.y * 1.5;
      }
      aim.x = clamp(aim.x, -1.6, 1.6);
      aim.y = clamp(aim.y, -1.6, 1.6);
    },
  };
}

// ------------------------------------------------------------------ the game

export async function startMochibaseball(root, ctx) {
  const { signal, form, name } = ctx;
  root.replaceChildren();
  let cleanup = () => {};
  try {
    const sheets = await loadManifest();
    const { captain, rival, level, teams } = await pickTeam(root, signal);
    const game = createGame({ teams, level, seed: Math.floor(Math.random() * 1e9), human: 0 });
    const flags = [kitOf(captain).country.flag, kitOf(rival).country.flag];
    const everyone = [...teams[0].lineup, ...teams[1].lineup];

    const wrapper = el("div", "fight-wrap race-wrap ball-wrap");
    const canvas = el("canvas", "fight-canvas race-canvas");
    const overlay = el("div", "star-overlay");
    wrapper.append(canvas, overlay);
    const message = el("p", "game-message", t("ball.petPicks", { name, captain: say(kitOf(rival).name) }));
    const pitchRow = el("div", "fight-levels race-levels ball-pitches");
    pitchRow.hidden = true;
    const legend = el("p", "star-legend fight-keys", t("ball.keys.bat"));
    const buttons = el("div", "game-buttons single");

    // What the screen adds to the rules.
    const s = {
      view: "duel", mode: "bat", phase: "idle", aim: { x: 0, y: 0 }, cur: { x: 0, y: 0 }, spot: null, type: "fast",
      pitch: null, t0: 0, swing: null, plan: null, ring: 0, wind: 0, reach: reachOf(game), up: batter(game), arm: pitcher(game),
      play: null, playT0: 0, before: null, heard: new Set(), tag: null, call: 0, flash: 0, shake: 0, hit: 0,
      petMood: "calm", petUntil: 0, act: null, auto: false, hud: null, kept: false,
    };
    // The scoreboard shows the game as far as the player has seen it: a play is on the board only once it is over.
    const snap = (extra = {}) => (s.hud = {
      balls: game.balls, strikes: game.strikes, outs: game.outs, bases: [...game.bases], score: [...game.score],
      line: game.line.map((row) => [...row]), half: game.half, inning: game.inning, over: game.over, ...extra,
    });
    snap();
    const controls = createControls(root, canvas, signal, s.aim, {
      act: () => s.act?.(),
      pick: (n) => choose(playerOf(teams[0].pitcher).pitches[n]),
    });
    function choose(type) {
      if (!type || s.mode !== "pitch" || s.phase !== "aim") return;
      s.type = type;
      play("select");
      for (const button of pitchRow.children) button.setAttribute("aria-pressed", String(button.dataset.type === type));
    }
    for (const [n, type] of playerOf(teams[0].pitcher).pitches.entries()) {
      const button = el("button", "", `${PITCHES[type].arrow} ${say(PITCHES[type].name)}`);
      button.type = "button";
      button.dataset.type = type;
      button.setAttribute("aria-pressed", String(n === 0));
      button.addEventListener("click", () => choose(type));
      pitchRow.append(button);
    }
    // The game gets all the room there is: the sheet it is played in grows wide on a big screen.
    const sheet = root.closest("dialog");
    sheet?.classList.add("wide");
    cleanup = () => sheet?.classList.remove("wide");
    root.replaceChildren(wrapper, message, pitchRow, legend, controls.box, buttons);

    // As sharp as the screen: the picture is drawn at the size it is shown.
    const dpr = clamp(((canvas.clientWidth || W) * (window.devicePixelRatio || 1)) / W, 1, 3.5);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const g = canvas.getContext("2d");
    g.scale(dpr, dpr);

    const moods = Object.fromEntries(["calm", "happy", "sad", "excited"].map((mood) => [mood, { img: picture(formImage(form, mood, { still: true })), place: posePlacement(form, mood) }]));
    await Promise.all([...everyone.flatMap((id) => ["idle", "attack", "win", "back-idle", "back-attack"].map((pose) => sprite(id, pose))), ...Object.values(moods).map((m) => m.img)].map(loaded));

    wrapper.game = game; // readable from outside (a video script can watch the game through it)
    wrapper.view = s; // and what is on the screen right now
    /** Attract mode: the player's team plays by itself too. */
    wrapper.demo = () => {
      s.auto = true;
    };

    const lively = () => !reducedMotion();
    function call(text, ms = 900, small = true) {
      const token = ++s.call;
      overlay.replaceChildren(el("span", small ? "count call" : "count", text));
      setTimeout(() => token === s.call && overlay.replaceChildren(), ms);
    }
    function petFeels(mood, ms = 1600) {
      s.petMood = mood;
      s.petUntil = performance.now() + ms;
    }

    // Everything waits on the drawing loop: `until` resolves on the first frame its test is true.
    const waiters = new Set();
    const until = (test) => new Promise((resolve, reject) => waiters.add({ test, resolve, reject }));
    const pause = (ms) => {
      const from = performance.now();
      return until((now) => now - from >= ms);
    };
    signal.addEventListener("abort", () => {
      for (const waiter of waiters) waiter.reject(signal.reason ?? new DOMException("aborted", "AbortError"));
      waiters.clear();
    }, { once: true });

    // ---------------------------------------------------------------- drawing: shared pieces

    function outlined(text, x, y, { size = 12, align = "left", fill = PAPER, line = COCOA, width = 3.5 } = {}) {
      g.font = `900 ${size}px ${FONT}`;
      g.textAlign = align;
      g.lineJoin = "round";
      g.lineWidth = width;
      g.strokeStyle = line;
      g.strokeText(text, x, y);
      g.fillStyle = fill;
      g.fillText(text, x, y);
    }
    /** A mochi standing with its feet at (x, y), `tall` pixels high. */
    function stand(img, kit, x, y, tall) {
      if (!ready(img)) return;
      const box = sheets?.[kit] ?? { cx: 0.5, feet: 0.89, tall: 0.73 };
      const size = tall / box.tall;
      g.drawImage(img, x - box.cx * size, y - box.feet * size, size, size);
    }
    function drawFace(img, place, cx, cy) {
      g.save();
      g.beginPath();
      g.arc(cx, cy, 15, 0, Math.PI * 2);
      g.fillStyle = PAPER;
      g.fill();
      g.clip();
      if (ready(img)) {
        const size = 42;
        g.drawImage(img, cx - size / 2 + place.x * size, cy - size / 2 - 2 + place.y * size, size * place.scale, size * place.scale);
      }
      g.restore();
      g.beginPath();
      g.arc(cx, cy, 15, 0, Math.PI * 2);
      g.lineWidth = 2.5;
      g.strokeStyle = COCOA;
      g.stroke();
    }
    function panel(x, y, w, h, fill = "rgba(90, 58, 44, 0.82)") {
      g.beginPath();
      g.roundRect(x, y, w, h, 7);
      g.fillStyle = fill;
      g.fill();
    }

    /** The scoreboard, the count, the bases and the pet: on top of both views. */
    function drawHud(now) {
      const game = s.hud; // (not the game itself: see `snap`)
      // The line score: an inning to a column, then the runs.
      panel(5, 5, 126, 36);
      g.font = `900 9px ${FONT}`;
      g.textAlign = "center";
      g.fillStyle = "rgba(255, 253, 248, 0.7)";
      for (let i = 0; i < GAME.innings; i++) g.fillText(String(i + 1), 58 + i * 17, 14);
      g.fillText("R", 116, 14);
      for (const team of [0, 1]) {
        const y = 25 + team * 11;
        const batting = !game.over && game.half === team;
        g.font = `900 10px ${FONT}`;
        g.textAlign = "left";
        g.fillStyle = batting ? "#ffd86b" : PAPER;
        g.fillText(`${batting ? "▸" : " "}${flags[team]}${team === 1 ? "🎮" : ""}`, 9, y);
        g.textAlign = "center";
        for (let i = 0; i < GAME.innings; i++) {
          const runs = game.line[team][i];
          g.fillStyle = runs === undefined ? "rgba(255, 253, 248, 0.35)" : PAPER;
          g.fillText(runs === undefined ? "-" : String(runs), 58 + i * 17, y);
        }
        g.fillStyle = TEAM[team];
        g.fillText(String(game.score[team]), 116, y);
      }
      // Balls, strikes, outs.
      panel(136, 5, 62, 36);
      const lamps = [["B", game.balls, 3, "#7bd8b0"], ["S", game.strikes, 2, "#ffd86b"], ["O", game.outs, 2, "#ff7d5c"]];
      for (const [row, [letter, lit, of, color]] of lamps.entries()) {
        const y = 16 + row * 10;
        g.font = `900 9px ${FONT}`;
        g.textAlign = "left";
        g.fillStyle = PAPER;
        g.fillText(letter, 141, y);
        for (let i = 0; i < of; i++) {
          g.beginPath();
          g.arc(156 + i * 12, y - 3, 3.6, 0, Math.PI * 2);
          g.fillStyle = i < lit ? color : "rgba(255, 253, 248, 0.22)";
          g.fill();
        }
      }
      // The bases, lit where a runner stands.
      panel(203, 5, 44, 36);
      for (const [base, [dx, dy]] of [[1, [9, 0]], [2, [0, -9]], [3, [-9, 0]]]) {
        g.save();
        g.translate(225 + dx, 26 + dy);
        g.rotate(Math.PI / 4);
        g.fillStyle = game.bases[base - 1] !== null ? TEAM[game.half] : "rgba(255, 253, 248, 0.22)";
        g.fillRect(-4.5, -4.5, 9, 9);
        g.restore();
      }
      // The inning, and the pet itself, managing its team.
      outlined(t(game.half === 0 ? "ball.inning.top" : "ball.inning.bottom", { n: game.inning }), 252, 18, { size: 10 });
      const mood = now < s.petUntil ? s.petMood : "calm";
      const face = ready(moods[mood].img) ? moods[mood] : moods.calm;
      drawFace(face.img, face.place, W - 22, 22);
      if (s.tag && now < s.tag.until) outlined(s.tag.text, W - 8, H - 10, { size: 11, align: "right" });
    }

    // ---------------------------------------------------------------- drawing: pitcher against batter

    const still = (paint) => {
      const sheet = document.createElement("canvas");
      sheet.width = W * dpr;
      sheet.height = H * dpr;
      const pen = sheet.getContext("2d");
      pen.scale(dpr, dpr);
      paint(pen);
      return sheet;
    };
    /** The ballpark from behind home plate, drawn once. */
    const park = still((p) => {
      const sky = p.createLinearGradient(0, 0, 0, 70);
      sky.addColorStop(0, "#9fd6f5");
      sky.addColorStop(1, "#dff3fc");
      p.fillStyle = sky;
      p.fillRect(0, 0, W, 70);
      // The stands, full of round heads.
      p.fillStyle = "#c9b8a8";
      p.fillRect(0, 46, W, 44);
      for (let row = 0; row < 4; row++) {
        for (let i = 0; i < 46; i++) {
          p.beginPath();
          p.arc(i * 8 + (row % 2) * 4, 52 + row * 9, 3.3, 0, Math.PI * 2);
          p.fillStyle = (i * 7 + row * 3) % 5 === 0 ? PAPER : PARTY[(i * 5 + row * 2) % PARTY.length];
          p.fill();
        }
      }
      p.fillStyle = "#3f8a63";
      p.fillRect(0, 86, W, 14);
      p.fillStyle = "#ffd86b";
      p.fillRect(0, 86, W, 2);
      // The outfield grass, mown in stripes, and the dirt of the infield.
      for (let i = 0; i < 9; i++) {
        p.fillStyle = i % 2 ? "#93d184" : "#a2da92";
        p.fillRect(0, 100 + i * i * 2.8, W, (2 * i + 1) * 2.8 + 1);
      }
      p.fillStyle = "#e6bf92";
      p.beginPath();
      p.ellipse(180, 166, 150, 20, 0, 0, Math.PI * 2);
      p.fill();
      p.fillStyle = "#a2da92";
      p.beginPath();
      p.ellipse(180, 172, 96, 12, 0, 0, Math.PI * 2);
      p.fill();
      p.fillStyle = "#e6bf92";
      p.beginPath();
      p.ellipse(180, 162, 30, 7, 0, 0, Math.PI * 2);
      p.fill();
      p.fillStyle = PAPER;
      p.fillRect(173, 160, 14, 2.5);
      // Home: the dirt round the plate, the plate, and the batter's boxes.
      p.fillStyle = "#e6bf92";
      p.beginPath();
      p.ellipse(180, 330, 230, 86, 0, 0, Math.PI * 2);
      p.fill();
      p.strokeStyle = "rgba(255, 253, 248, 0.85)";
      p.lineWidth = 2.5;
      p.strokeRect(62, 288, 78, 40);
      p.strokeRect(220, 288, 78, 40);
      p.fillStyle = PAPER;
      p.beginPath();
      p.moveTo(158, 296);
      p.lineTo(202, 296);
      p.lineTo(202, 306);
      p.lineTo(180, 318);
      p.lineTo(158, 306);
      p.closePath();
      p.fill();
      p.strokeStyle = COCOA;
      p.lineWidth = 1.5;
      p.stroke();
    });

    /** Where the ball is on the screen `u` (0..1) of its way to the plate, and how big it looks. */
    function ballOnScreen(pitch, u) {
      const near = 2.4, far = 18.4 + near;
      const depth = far - (far - near) * clamp(u, 0, 1);
      const close = (1 / depth - 1 / far) / (1 / near - 1 / far);
      const [mx, my] = onScreen(markAt(pitch, u));
      return { x: mix(HAND[0], mx, close), y: mix(HAND[1], my, close) - Math.sin(clamp(u, 0, 1) * Math.PI) * 5, r: 2 + 6.5 * close };
    }
    function drawBall(x, y, r) {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fillStyle = PAPER;
      g.fill();
      g.lineWidth = Math.max(1, r * 0.22);
      g.strokeStyle = COCOA;
      g.stroke();
      if (r > 4) {
        g.strokeStyle = "#f0738f";
        g.lineWidth = 1;
        g.beginPath();
        g.arc(x - r * 0.9, y, r * 0.75, -0.9, 0.9);
        g.arc(x + r * 0.9, y, r * 0.75, Math.PI - 0.9, Math.PI + 0.9);
        g.stroke();
      }
    }

    function drawDuel(now) {
      g.drawImage(park, 0, 0, W, H);
      const flight = s.pitch ? (now - s.t0) / 1000 / s.pitch.time : -1;
      const batting = s.mode === "bat";

      // The pitcher on the mound.
      const winding = s.phase === "windup" || s.phase === "ring" || (s.phase === "flight" && flight < 0.22);
      const lift = winding ? Math.sin(clamp((now - s.wind) / 500, 0, 1) * Math.PI) * 4 : 0;
      stand(sprite(s.arm, winding ? "attack" : "idle"), s.arm, 180, 163 - lift, 36);

      // The strike zone.
      g.strokeStyle = "rgba(255, 253, 248, 0.85)";
      g.lineWidth = 2;
      g.strokeRect(ZONE.x - ZONE.w, ZONE.y - ZONE.h, ZONE.w * 2, ZONE.h * 2);
      g.strokeStyle = "rgba(255, 253, 248, 0.28)";
      g.lineWidth = 1;
      g.beginPath();
      for (const k of [-1 / 3, 1 / 3]) {
        g.moveTo(ZONE.x + k * ZONE.w, ZONE.y - ZONE.h);
        g.lineTo(ZONE.x + k * ZONE.w, ZONE.y + ZONE.h);
        g.moveTo(ZONE.x - ZONE.w, ZONE.y + k * ZONE.h);
        g.lineTo(ZONE.x + ZONE.w, ZONE.y + k * ZONE.h);
      }
      g.stroke();

      // On the mound: the glove the pitch is aimed at, and the ring that closes on it.
      if (!batting && (s.phase === "aim" || s.phase === "ring" || s.phase === "flight")) {
        const [mx, my] = onScreen(s.spot ?? s.cur);
        g.strokeStyle = COCOA;
        g.lineWidth = 3.5;
        g.beginPath();
        g.arc(mx, my, 10, 0, Math.PI * 2);
        g.stroke();
        g.strokeStyle = "#ffd86b";
        g.lineWidth = 2;
        g.stroke();
        g.beginPath();
        g.moveTo(mx - 5, my);
        g.lineTo(mx + 5, my);
        g.moveTo(mx, my - 5);
        g.lineTo(mx, my + 5);
        g.stroke();
        if (s.phase === "ring") {
          const closed = clamp((now - s.ring) / RING, 0, 1.3);
          g.strokeStyle = closed > 0.85 && closed < 1.15 ? "#ff7d5c" : PAPER;
          g.lineWidth = 3;
          g.beginPath();
          g.arc(mx, my, Math.max(2, 10 + (1 - closed) * 34), 0, Math.PI * 2);
          g.stroke();
        }
        if (s.phase === "aim") outlined(`${PITCHES[s.type].arrow} ${say(PITCHES[s.type].name)}`, mx, my - 16, { size: 10, align: "center" });
      }

      // The ball on its way: where it is heading (once that can be seen), and the ball itself.
      if (s.pitch && s.phase === "flight") {
        const u = clamp(flight, 0, 1);
        const [mx, my] = onScreen(markAt(s.pitch, u));
        if (!batting || u >= SHOWN[level]) {
          g.strokeStyle = "rgba(90, 58, 44, 0.55)";
          g.lineWidth = 1.5;
          g.beginPath();
          g.arc(mx, my, 8.5, 0, Math.PI * 2);
          g.stroke();
          if (batting && level !== "hard" && u < 1) {
            // A ring that closes on the spot: swing as it meets the ball.
            g.strokeStyle = "rgba(255, 253, 248, 0.8)";
            g.beginPath();
            g.arc(mx, my, 8.5 + (1 - u) * 26, 0, Math.PI * 2);
            g.stroke();
          }
        }
        const ball = ballOnScreen(s.pitch, u);
        if (flight <= 1.02 || !s.swing) drawBall(ball.x, ball.y, ball.r);
      } else if (s.pitch && s.phase === "result" && s.kept) {
        // Past the bat and into the catcher's glove: there it stays while the call is made.
        const [mx, my] = onScreen(s.pitch.end);
        drawBall(mx, my, 8.5);
      }

      // The bat's reach: the player's own while batting, a glimpse of the other batter's swing while pitching.
      const swung = s.swing ? (now - s.swing.at) / 1000 : -1;
      if (batting || swung >= 0) {
        const [bx, by] = onScreen(s.swing ?? s.cur);
        const hot = swung >= 0 && swung < 0.2;
        g.beginPath();
        g.ellipse(bx, by, s.reach.a * ZONE.w, s.reach.b * ZONE.h, 0, 0, Math.PI * 2);
        g.fillStyle = hot ? "rgba(255, 216, 107, 0.55)" : "rgba(245, 155, 176, 0.3)";
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = hot ? "#ffb347" : "rgba(240, 115, 143, 0.9)";
        g.stroke();
        g.beginPath();
        g.arc(bx, by, 2.2, 0, Math.PI * 2);
        g.fillStyle = COCOA;
        g.fill();
      }

      // The batter, seen from behind, and the bat.
      const swinging = swung >= 0 && swung < 0.3;
      stand(sprite(s.up.id, swinging ? "back-attack" : "back-idle"), s.up.id, 94, 318, 120);
      const hands = [128, 252];
      let tip;
      if (swung >= 0) {
        const [bx, by] = onScreen(s.swing);
        const through = clamp(swung / 0.12, 0, 1);
        tip = [mix(hands[0] + 6, bx + 16, through), mix(hands[1] - 56, by, through)];
        if (swinging && lively()) {
          g.strokeStyle = `rgba(255, 253, 248, ${0.6 * (1 - swung / 0.3)})`;
          g.lineWidth = 9;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(hands[0] + 8, hands[1] - 40);
          g.quadraticCurveTo(bx - 10, by - 26, bx + 18, by);
          g.stroke();
        }
      } else tip = [hands[0] + 10 + Math.sin(now / 260) * 2, hands[1] - 58];
      g.lineCap = "round";
      g.strokeStyle = COCOA;
      g.lineWidth = 9;
      g.beginPath();
      g.moveTo(...hands);
      g.lineTo(...tip);
      g.stroke();
      g.strokeStyle = "#e0b070";
      g.lineWidth = 5.5;
      g.stroke();
      g.lineCap = "butt";

      if (s.hit > 0) {
        // The crack of the bat.
        const [bx, by] = onScreen(s.pitch.end);
        g.fillStyle = `rgba(255, 216, 107, ${clamp(s.hit / 0.18, 0, 1)})`;
        g.beginPath();
        for (let i = 0; i < 16; i++) {
          const turn = (i / 16) * Math.PI * 2, far = i % 2 ? 12 : 30;
          g.lineTo(bx + Math.cos(turn) * far, by + Math.sin(turn) * far);
        }
        g.closePath();
        g.fill();
      }
    }

    // ---------------------------------------------------------------- drawing: a ball in play, from above

    const ground = still((p) => {
      // The stands all the way round, full of round heads.
      p.fillStyle = "#c9b8a8";
      p.fillRect(0, 0, W, H);
      for (let row = 0; row * 9 < H + 9; row++) {
        for (let i = 0; i < 46; i++) {
          p.beginPath();
          p.arc(i * 8 + (row % 2) * 4, 4 + row * 9, 3.3, 0, Math.PI * 2);
          p.fillStyle = (i * 7 + row * 3) % 5 === 0 ? PAPER : PARTY[(i * 5 + row * 2) % PARTY.length];
          p.fill();
        }
      }
      p.fillStyle = "rgba(201, 184, 168, 0.35)";
      p.fillRect(0, 0, W, H);
      // The fence, and the grass inside it, foul line to foul line.
      const edge = [];
      for (let phi = -45; phi <= 45; phi += 3) edge.push(onField([Math.sin((phi * Math.PI) / 180) * fenceAt(phi), Math.cos((phi * Math.PI) / 180) * fenceAt(phi)]));
      const shape = (grow) => {
        p.beginPath();
        p.moveTo(FO[0], FO[1] + grow);
        for (const [x, y] of edge) p.lineTo(FO[0] + (x - FO[0]) * (1 + grow / 200), FO[1] + (y - FO[1]) * (1 + grow / 200));
        p.closePath();
      };
      shape(10);
      p.fillStyle = "#3f8a63";
      p.fill();
      shape(0);
      p.fillStyle = "#a2da92";
      p.fill();
      p.save();
      p.clip();
      p.fillStyle = "#93d184";
      for (let r = 20; r < 120; r += 20) {
        p.beginPath();
        p.arc(FO[0], FO[1], (r + 10) * FS, 0, Math.PI * 2);
        p.arc(FO[0], FO[1], r * FS, 0, Math.PI * 2, true);
        p.fill();
      }
      // The infield dirt, with the grass diamond inside it.
      p.fillStyle = "#e6bf92";
      p.beginPath();
      p.arc(FO[0], FO[1] - 18.4 * FS, 29 * FS, 0, Math.PI * 2);
      p.fill();
      p.restore();
      const corners = BASES.map(onField);
      p.fillStyle = "#a2da92";
      p.beginPath();
      for (const [i, [x, y]] of corners.entries()) {
        const [cx, cy] = onField([0, 19.4]);
        const point = [cx + (x - cx) * 0.82, cy + (y - cy) * 0.82];
        if (i) p.lineTo(...point);
        else p.moveTo(...point);
      }
      p.closePath();
      p.fill();
      p.fillStyle = "#e6bf92";
      p.beginPath();
      p.arc(...onField([0, 18.4]), 2.7 * FS, 0, Math.PI * 2);
      p.arc(...onField([0, 0]), 4 * FS, 0, Math.PI * 2);
      p.fill();
      // The foul lines and the bases.
      p.strokeStyle = PAPER;
      p.lineWidth = 1.5;
      p.beginPath();
      p.moveTo(...edge[0]);
      p.lineTo(...FO);
      p.lineTo(...edge[edge.length - 1]);
      p.stroke();
      for (const [x, y] of corners) {
        p.save();
        p.translate(x, y);
        p.rotate(Math.PI / 4);
        p.fillStyle = PAPER;
        p.fillRect(-3, -3, 6, 6);
        p.strokeStyle = COCOA;
        p.lineWidth = 1;
        p.strokeRect(-3, -3, 6, 6);
        p.restore();
      }
    });

    /** A fielder: a small white mochi in its team's cap. */
    function drawFielder([x, y], team, glow = false) {
      const [sx, sy] = onField([x, y]);
      g.beginPath();
      g.ellipse(sx, sy, 5.5, 5, 0, 0, Math.PI * 2);
      g.fillStyle = PAPER;
      g.fill();
      g.lineWidth = glow ? 2.2 : 1.5;
      g.strokeStyle = COCOA;
      g.stroke();
      g.beginPath();
      g.arc(sx, sy - 1.5, 5, Math.PI, 0);
      g.closePath();
      g.fillStyle = TEAM[team];
      g.fill();
      g.stroke();
    }
    /** Where a runner is, part of the way from one base to another (4 is home again). */
    function along(from, to, share) {
      const at = from + (to - from) * clamp(share, 0, 1);
      const a = Math.min(3, Math.floor(at)), b = a + 1;
      const [ax, ay] = BASES[a % 4], [bx, by] = BASES[b % 4];
      return [mix(ax, bx, at - a), mix(ay, by, at - a)];
    }

    function drawField(now) {
      g.drawImage(ground, 0, 0, W, H);
      const { play: p, before } = s;
      const time = ((now - s.playT0) / 1000) * RATE;
      const got = p.fielder;
      const field = 1 - before.half;
      // The fielders: one goes for the ball, the rest cover their bases.
      const second = got && (got.who === 3 || (got.at[0] > 0 && got.who !== 5)) ? 5 : 3; // who covers second base
      for (const [who, f] of FIELDERS.entries()) {
        let at = f.at;
        if (got?.who === who) at = [mix(f.at[0], got.at[0], clamp((time - f.react) / Math.max(0.1, got.t - f.react), 0, 1)), mix(f.at[1], got.at[1], clamp((time - f.react) / Math.max(0.1, got.t - f.react), 0, 1))];
        else if (!p.flight.homer) {
          const base = who === 2 || (who === 0 && got?.who === 2) ? 1 : who === 4 ? 3 : who === second ? 2 : null;
          if (base !== null) at = [mix(f.at[0], BASES[base][0], clamp(time / 1.5, 0, 1)), mix(f.at[1], BASES[base][1], clamp(time / 1.5, 0, 1))];
        }
        drawFielder(at, field, got?.who === who && time >= got.t);
      }
      // The runners: those who stay where they are, and those on the move.
      const moving = new Set(p.moves.map((m) => m.from));
      for (const base of [1, 2, 3]) {
        const slot = before.bases[base - 1];
        if (slot === null || moving.has(base)) continue;
        const [x, y] = onField(BASES[base]);
        stand(sprite(before.lineup[slot], "idle"), before.lineup[slot], x, y + 5, 15);
      }
      const trot = p.flight.homer ? p.flight.hang + 2.4 : 0;
      for (const m of p.moves) {
        const share = trot ? time / trot : (time - m.t0) / Math.max(0.1, m.t1 - m.t0);
        if (share >= 1 && (m.out || m.to >= 4)) continue; // out, or home
        if (time < m.t0 && m.from === 0) continue;
        const [x, y] = onField(along(m.from, m.to, share));
        const id = before.lineup[m.slot];
        stand(sprite(id, share < 1 ? "idle" : "win"), id, x, y + 5 - (share < 1 ? Math.abs(Math.sin(time * 14)) * 1.5 : 0), 15);
      }
      // The ball: off the bat, then in a glove, then thrown.
      let ball = null;
      if (!got || time < got.t) {
        const b = ballAt(p.flight, time);
        if (!(p.flight.homer && time > p.flight.hang + 0.3)) ball = { at: [b.x, b.y], h: b.h };
      } else {
        ball = { at: got.at, h: 0, held: true };
        for (const th of p.throws) {
          const from = th.from, to = BASES[th.to];
          if (time >= th.t0) {
            const share = clamp((time - th.t0) / Math.max(0.05, th.t1 - th.t0), 0, 1);
            ball = { at: [mix(from[0], to[0], share), mix(from[1], to[1], share)], h: Math.sin(share * Math.PI) * 2.5, held: share >= 1 };
          }
        }
      }
      if (ball && !ball.held) {
        const [sx, sy] = onField(ball.at);
        g.beginPath();
        g.ellipse(sx, sy + 1, 3, 1.6, 0, 0, Math.PI * 2);
        g.fillStyle = "rgba(90, 58, 44, 0.35)";
        g.fill();
        drawBall(sx, sy - ball.h * 1.5, 2.6 + Math.min(4, ball.h * 0.12));
      }
      // What can be heard: the catch, the throws arriving.
      const hear = (key, at, sound, volume = 0.6) => {
        if (time >= at && !s.heard.has(key)) {
          s.heard.add(key);
          play(sound, { volume });
        }
      };
      if (got) hear("got", got.t, "pon");
      for (const [i, th] of p.throws.entries()) hear(`throw${i}`, th.t1, "pon", 0.4);
    }

    // One drawing loop for the whole game.
    let raf = 0;
    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      controls.move(dt);
      // The bat is drawn a little toward where the ball is heading (more on an easier level).
      const pull = s.mode === "bat" && s.phase === "flight" && !s.auto ? ASSIST[level] : 0;
      const u = s.pitch ? (now - s.t0) / 1000 / s.pitch.time : 0;
      if (pull && u >= SHOWN[level] && u <= 1) {
        const mark = markAt(s.pitch, u);
        const near = Math.hypot(mark.x - s.aim.x, mark.y - s.aim.y) < 0.95;
        s.cur = near ? { x: mix(s.aim.x, mark.x, pull), y: mix(s.aim.y, mark.y, pull) } : { ...s.aim };
      } else s.cur = { ...s.aim };
      // A batter nobody is playing swings when it planned to.
      if (s.plan && !s.swing && s.phase === "flight" && (now - s.t0) / 1000 >= s.pitch.time + s.plan.dt - 0.03) {
        s.swing = { x: s.plan.x, y: s.plan.y, at: now };
        play("swish", { volume: 0.7 });
      }
      for (const waiter of [...waiters]) {
        if (!waiter.test(now)) continue;
        waiters.delete(waiter);
        waiter.resolve();
      }
      if (!document.hidden) {
        g.save();
        if (s.shake > 0 && lively()) {
          s.shake -= dt;
          g.translate(Math.sin(now / 12) * 2.5, Math.cos(now / 9) * 1.5);
        }
        if (s.view === "field" && s.play) drawField(now);
        else drawDuel(now);
        g.restore();
        if (s.hit > 0) s.hit -= dt;
        if (s.flash > 0) {
          s.flash -= dt;
          g.fillStyle = `rgba(255, 253, 248, ${clamp(s.flash / 0.3, 0, 0.6)})`;
          g.fillRect(0, 0, W, H);
        }
        drawHud(now);
      }
      raf = requestAnimationFrame(frame);
    }
    cleanup = () => {
      cancelAnimationFrame(raf);
      controls.off();
      sheet?.classList.remove("wide");
    };
    raf = requestAnimationFrame(frame);

    // ---------------------------------------------------------------- the game, pitch by pitch

    const nameOf = (id) => say(kitOf(id).name);
    const tagPitch = (pitch) => (s.tag = { text: `${pitch.speed} km/h  ${say(PITCHES[pitch.type].name)}`, until: performance.now() + 2200 });
    /** Who is up, and whose turn it is to do what. */
    function comeUp() {
      s.up = batter(game);
      s.arm = pitcher(game);
      s.reach = reachOf(game);
      s.mode = game.half === 0 ? "bat" : "pitch";
      s.pitch = null;
      s.swing = null;
      s.plan = null;
      s.spot = null;
      pitchRow.hidden = s.mode !== "pitch" || s.auto;
      legend.textContent = t(s.mode === "bat" ? "ball.keys.bat" : "ball.keys.pitch");
      controls.label(t(s.mode === "bat" ? "ball.pad.swing" : "ball.pad.throw"));
      message.textContent = `${t(s.mode === "bat" ? "ball.youBat" : "ball.petBats", { name })} ${t("ball.atBat", { n: s.up.slot + 1, who: nameOf(s.up.id) })}`;
    }

    /** The player at bat: the pet's pitcher throws, the player swings (or not). */
    async function atBat() {
      s.phase = "set";
      s.pitch = null;
      s.swing = null;
      s.plan = null;
      await pause(420 + Math.random() * 380);
      const pitch = makePitch(game, autoPitch(game));
      s.phase = "windup";
      s.wind = performance.now();
      await pause(520);
      play("toss", { volume: 0.45 });
      const { window } = s.reach;
      s.pitch = pitch;
      s.t0 = performance.now();
      s.phase = "flight";
      if (s.auto) s.plan = autoSwing(game, pitch);
      else {
        s.act = () => {
          if (s.swing || s.phase !== "flight") return;
          s.swing = { x: s.cur.x, y: s.cur.y, at: performance.now() };
          play("swish");
        };
      }
      await until((now) => {
        const gone = (now - s.t0) / 1000;
        return gone >= pitch.time + window * 1.25 + 0.03 || (s.swing && gone >= pitch.time);
      });
      s.act = null;
      const swing = s.auto ? s.plan : s.swing ? { x: s.swing.x, y: s.swing.y, dt: (s.swing.at - s.t0) / 1000 - pitch.time } : null;
      if (s.auto && s.plan && !s.swing) s.swing = { x: s.plan.x, y: s.plan.y, at: performance.now() };
      return { pitch, swing };
    }

    /** The player on the mound: pick, aim, press, and press again as the ring closes. The pet's batter does the rest. */
    async function onMound() {
      s.phase = "aim";
      s.pitch = null;
      s.swing = null;
      s.plan = null;
      s.spot = null;
      let spec;
      if (s.auto) {
        await pause(700);
        spec = autoPitch(game);
        s.type = spec.type;
        s.spot = spec.aim;
        s.wind = performance.now();
        s.phase = "windup";
        await pause(520);
      } else {
        const presses = [];
        s.act = () => presses.push(performance.now());
        await until(() => presses.length >= 1);
        s.spot = { x: clamp(s.cur.x, -1.6, 1.6), y: clamp(s.cur.y, -1.6, 1.6) };
        s.ring = presses[0];
        s.wind = presses[0];
        s.phase = "ring";
        play("select");
        await until((now) => presses.length >= 2 || now >= s.ring + RING + 260);
        s.act = null;
        const timing = presses.length >= 2 ? clamp(1 - Math.abs(presses[1] - (s.ring + RING)) / 240, 0, 1) : 0.15;
        spec = { type: s.type, aim: s.spot, timing };
      }
      const pitch = makePitch(game, spec);
      if (pitch.nice && !s.auto) call(t("ball.call.nice"), 650);
      play("toss", { volume: 0.45 });
      s.pitch = pitch;
      s.t0 = performance.now();
      s.phase = "flight";
      s.plan = autoSwing(game, pitch);
      await until((now) => (now - s.t0) / 1000 >= pitch.time + 0.13);
      if (s.plan && !s.swing) s.swing = { x: s.plan.x, y: s.plan.y, at: performance.now() };
      return { pitch, swing: s.plan };
    }

    /** A ball in play, shown from above until everyone has stopped. */
    async function showPlay(p, before, settle) {
      const mine = before.half === 0;
      s.hit = 0.18;
      s.shake = p.sweet || p.kind === "homer" ? 0.25 : 0.1;
      play(p.sweet || p.kind === "homer" ? "bighit" : "hit");
      if (p.sweet && mine) call(t("ball.call.sweet"), 700);
      await pause(260);
      Object.assign(s, { view: "field", play: p, before, playT0: performance.now(), heard: new Set() });
      const stops = p.flight.homer
        ? p.flight.hang + 2.6
        : Math.min(9, Math.max(p.fielder.t, ...p.throws.map((th) => th.t1), ...p.moves.filter((m) => !m.out).map((m) => m.t1)) + 0.3); // nobody waits for a runner who is out
      if (p.flight.homer) {
        await until((now) => ((now - s.playT0) / 1000) * RATE >= p.flight.hang);
        s.flash = 0.4;
        play("special");
        call(t("ball.call.homer"), 1700, false);
        petFeels(mine ? "sad" : "excited", 2600);
      }
      await until((now) => ((now - s.playT0) / 1000) * RATE >= stops);
      settle();
      if (!p.flight.homer) {
        const text = p.hit ? t(`ball.call.${p.kind}`) : p.kind === "dp" ? t("ball.call.dp") : p.kind === "sacfly" ? t("ball.call.sacfly") : t("ball.call.out");
        call(text, 1100, !p.hit && p.kind !== "dp");
        play(p.hit ? "good" : "safe", { volume: 0.7 });
        petFeels(Boolean(p.hit) === mine ? "sad" : "happy");
      }
      if (p.runs) scored(p.runs, mine);
      await pause(p.runs ? 1300 : 900);
      Object.assign(s, { view: "duel", play: null });
    }
    function scored(runs, mine) {
      play("point");
      message.textContent = t(mine ? "ball.youScore" : "ball.petScores", { name, n: runs });
      petFeels(mine ? "sad" : "excited", 2400);
    }

    async function sideCard() {
      overlay.classList.add("dim");
      const card = el("div", "star-result fight-vs");
      card.append(
        el("p", "stamp-text", t("ball.call.change")),
        el("p", "big-score", `${game.score[0]} - ${game.score[1]}`),
        el("p", "", `${t(game.half === 0 ? "ball.inning.top" : "ball.inning.bottom", { n: game.inning })}: ${t(game.half === 0 ? "ball.youBat" : "ball.youPitch", { name })}`),
      );
      s.call += 1;
      overlay.replaceChildren(card);
      play("select");
      await pause(1500);
      overlay.classList.remove("dim");
      overlay.replaceChildren();
    }

    // The line-up, then play ball.
    overlay.classList.add("dim");
    const versus = el("div", "star-result fight-vs");
    versus.append(
      el("p", "", `${t("fight.you")}: ${flags[0]} ${nameOf(captain)}`),
      el("p", "big-score", "VS"),
      el("p", "", `${name} 🎮: ${flags[1]} ${nameOf(rival)}`),
      el("p", "stamp-text", t("ball.innings", { n: GAME.innings })),
    );
    overlay.replaceChildren(versus);
    play("select");
    await pause(1800);
    overlay.classList.remove("dim");
    overlay.replaceChildren();
    call(t("ball.start"), 900);
    play("go");
    comeUp();

    let walkoff = false;
    while (!game.over) {
      const before = { half: game.half, bases: [...game.bases], lineup: game.teams[game.half].lineup };
      const mine = before.half === 0;
      const { pitch, swing } = mine ? await atBat() : await onMound();
      const events = deliver(game, pitch, swing);
      s.phase = "result";
      s.kept = !events.some((event) => event.type === "play" || event.type === "foul");
      tagPitch(pitch);
      // What the scoreboard shows once this pitch has been seen: the game as it is, or (when the side is retired)
      // the third out, before the card that changes sides.
      const turned = events.some((event) => event.type === "side");
      const settle = () => (turned ? (s.hud = { ...s.hud, balls: 0, strikes: 0, outs: 3, bases: [null, null, null], score: [...game.score] }) : snap());
      for (const event of events) {
        switch (event.type) {
          case "ball":
          case "strike":
          case "foul":
            snap();
            call(t(`ball.call.${event.type}`), 600);
            play(event.type === "strike" ? (mine ? "bad" : "good") : "select", { volume: 0.6 });
            if (event.type === "foul") s.hit = 0.14;
            await pause(620);
            break;
          case "strikeout":
            settle();
            call(t("ball.call.strikeout"), 1100, false);
            play(mine ? "bad" : "good");
            petFeels(mine ? "happy" : "sad");
            await pause(1050);
            break;
          case "walk":
            settle();
            call(t("ball.call.walk"), 1000);
            play("safe");
            if (event.runs) scored(event.runs, mine);
            await pause(950);
            break;
          case "play":
            await showPlay(event.play, before, settle);
            break;
          case "side":
            snap();
            await sideCard();
            break;
          case "over":
            snap();
            walkoff = game.half === 1 && game.outs < 3;
            break;
          default:
        }
      }
      if (!game.over) comeUp();
    }

    // The game is over: the keys go back to the page (so the next button can be pressed with them).
    s.phase = "idle";
    s.pitch = null;
    controls.off();
    legend.hidden = true;
    pitchRow.hidden = true;
    controls.box.hidden = true;
    const [runs, petRuns] = game.score;
    const won = runs > petRuns;
    await pause(500);
    play(won ? "win" : runs === petRuns ? "tie" : "lose");
    petFeels(won ? "sad" : runs === petRuns ? "calm" : "happy", 60000);
    overlay.classList.add("dim");
    const result = el("div", "star-result ball-result");
    const table = el("table", "ball-line");
    const head = el("tr");
    head.append(el("th", "", ""), ...Array.from({ length: GAME.innings }, (_, i) => el("th", "", String(i + 1))), el("th", "", "R"), el("th", "", "H"));
    table.append(head);
    for (const team of [0, 1]) {
      const row = el("tr", team === 0 ? "you" : "");
      row.append(
        el("th", "", team === 0 ? `${flags[0]} ${t("fight.you")}` : `${flags[1]} ${name} 🎮`),
        ...Array.from({ length: GAME.innings }, (_, i) => el("td", "", game.line[team][i] === undefined ? "x" : String(game.line[team][i]))),
        el("td", "total", String(game.score[team])),
        el("td", "", String(game.hits[team])),
      );
      table.append(row);
    }
    result.append(
      el("p", "stamp-text", walkoff ? t("ball.call.walkoff") : t(won ? "ball.win" : runs === petRuns ? "ball.draw" : "ball.lose")),
      el("p", "big-score", `${runs} - ${petRuns}`),
      table,
    );
    s.call += 1;
    overlay.replaceChildren(result);
    message.textContent = t(won ? "ball.winLine" : runs === petRuns ? "ball.drawLine" : "ball.loseLine", { name });
    await nextButton(buttons, t("star.toRewards"), signal);
    return { level, captain, rival, runs, petRuns, hits: game.hits[0], homers: game.homers[0], won };
  } catch (error) {
    if (signal.aborted) return null;
    throw error;
  } finally {
    cleanup();
  }
}
