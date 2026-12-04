// Mini-game: もちもちレース / Mochi Race. Four little mochi race round a track on flying cushions.
// The player picks a rider, a course and a level; the pet picks another rider and rides it (its face is on the
// screen, and reacts as the race goes); two more mochi make up the pack. Three laps.
// The rules live in race.js; this file draws them, seen from behind the player's cushion: the flat track is
// drawn in perspective, and everything standing on it (riders, dango trees, lanterns) is a picture facing the
// camera. Controls: the keyboard on a computer, a stick and one button on a touch screen.
import { play } from "../sound.js";
import { t, lang } from "../i18n.js";
import { formImage, posePlacement } from "../character.js";
import { wait, el, nextButton, reducedMotion } from "../fx.js";
import { KITS, FIGHTERS, kitOf } from "./fight.js";
import { RACE, COURSES, LEVELS, rideOf, trackOf, createWorld, createPilot, pilot, step, standings } from "./race.js";

const W = 360;
const H = 320;
const HORIZON = 104; // the screen row of the far distance
const NEAR = 14; // nothing closer to the camera than this is drawn
const FAR = 1500;
const EYE = { back: 78, high: 52, focal: 215 }; // where the camera sits behind the player's cushion
const COCOA = "#5a3a2c";
const PAPER = "#fffdf8";
const PARTY = ["#f59bb0", "#ffd86b", "#7bd8b0", "#8fd3f4", "#c9a9f2", "#ff9d5c"];
const POSES = ["idle", "attack", "hurt", "win"];
const FONT = "'M PLUS Rounded 1c', system-ui, sans-serif";
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const wrap = (a) => a - Math.round(a / (2 * Math.PI)) * 2 * Math.PI;
const say = (text) => text[lang() === "en" ? "en" : "ja"];

// How each course looks: the sky (top, bottom), the ground (far, near), the rough beside the road, the road's
// two shades, the kerb's two, two rows of far hills, and what stands beside the road.
const THEMES = {
  meadow: {
    sky: ["#7cc8f2", "#e6f6fd"], ground: ["#b4e296", "#8fd074"], rough: "#79c063", road: ["#fbefd8", "#f3e3c4"], kerb: ["#f59bb0", PAPER],
    hills: ["#bfe8cf", "#8fd3a8"], speck: "#fff7b8", props: ["dango", "flower"], sun: "#fff3a0",
  },
  dunes: {
    sky: ["#ffb877", "#fff0cf"], ground: ["#f0d39c", "#e3bd7c"], rough: "#d3a868", road: ["#fff8e6", "#f8ecd0"], kerb: ["#ff9d5c", PAPER],
    hills: ["#f6dcae", "#e2b678"], speck: "#fbe9c0", props: ["kagami", "warabi"], sun: "#fffbe0",
  },
  night: {
    sky: ["#231f52", "#7a5596"], ground: ["#544d8a", "#3f3a70"], rough: "#352f62", road: ["#8f84bd", "#857ab3"], kerb: ["#ffb7cf", PAPER],
    hills: ["#5d5594", "#423c78"], speck: "#ffc9dd", props: ["lantern", "sakura"], sun: "#fff8dc", stars: true,
  },
};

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

/** A small seeded dice, for where the scenery stands (the same every time on a course). */
function dice(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let v = Math.imul(s ^ (s >>> 15), 1 | s);
    v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------------ choosing a rider, a course and a level

const SVG = "http://www.w3.org/2000/svg";

/** A course's shape as a small drawing. */
function courseMap(id) {
  const track = trackOf(id);
  const xs = [...track.x], ys = [...track.y];
  const [x0, x1, y0, y1] = [Math.min(...xs) - 60, Math.max(...xs) + 60, Math.min(...ys) - 60, Math.max(...ys) + 60];
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
  svg.setAttribute("aria-hidden", "true");
  const d = `M${xs.map((x, i) => `${x.toFixed(0)} ${ys[i].toFixed(0)}`).join("L")}Z`;
  for (const [stroke, width] of [[COCOA, 96], [THEMES[id].road[0], 62]]) {
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", stroke);
    path.setAttribute("stroke-width", width);
    path.setAttribute("stroke-linejoin", "round");
    svg.append(path);
  }
  return svg;
}

/**
 * The rider select: the ten mochi with how each rides, the three courses, and the level.
 * Resolves with { rider, course, level, rival, pack } once the pet has picked its own rider.
 */
function pickRider(root, signal, name) {
  let chosen = FIGHTERS[Math.floor(Math.random() * FIGHTERS.length)];
  let course = COURSES[Math.floor(Math.random() * COURSES.length)].id;
  let level = "normal";
  const prompt = el("p", "star-legend fight-prompt", t("race.pick"));
  const courses = el("div", "race-courses");
  const grid = el("div", "fight-grid");
  const info = el("div", "fight-info");
  const levels = el("div", "fight-levels race-levels");
  const start = el("button", "primary-btn next-btn", t("race.start"));
  start.type = "button";

  function show() {
    const kit = kitOf(chosen);
    for (const button of grid.children) button.setAttribute("aria-pressed", String(button.dataset.id === chosen));
    for (const button of courses.children) button.setAttribute("aria-pressed", String(button.dataset.course === course));
    for (const button of levels.children) button.setAttribute("aria-pressed", String(button.dataset.level === level));
    const marks = el("ul", "fight-moves race-marks");
    for (const [key, n] of Object.entries(rideOf(chosen).marks)) {
      const row = el("li");
      row.append(el("b", "", t(`race.mark.${key}`)), el("span", "", "●".repeat(n) + "○".repeat(5 - n)));
      row.setAttribute("aria-label", `${t(`race.mark.${key}`)} ${n}/5`);
      marks.append(row);
    }
    info.replaceChildren(el("strong", "", `${kit.country.flag} ${say(kit.name)}`), marks);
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
  for (const { id, name: title } of COURSES) {
    const button = el("button", `race-course ${id}`);
    button.type = "button";
    button.dataset.course = id;
    button.append(courseMap(id), el("span", "", say(title)));
    button.addEventListener("click", () => {
      course = id;
      play("select");
      show();
    });
    courses.append(button);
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
  root.replaceChildren(prompt, grid, info, courses, levels, start);
  show();
  start.focus({ preventScroll: true });
  return new Promise((resolve, reject) => {
    start.addEventListener("click", () => {
      // The pet picks its own rider, and two more join: any but the player's.
      const others = FIGHTERS.filter((id) => id !== chosen);
      for (let i = others.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [others[i], others[j]] = [others[j], others[i]];
      }
      play("special");
      resolve({ rider: chosen, course, level, rival: others[0], pack: others.slice(1, RACE.riders - 1) });
    }, { once: true });
    signal?.addEventListener("abort", () => reject(signal.reason ?? new DOMException("aborted", "AbortError")), { once: true });
  });
}

// ------------------------------------------------------------------ the controls

// By where the key is on the keyboard, not what it types.
const KEYS = {
  ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
  Space: "c", KeyZ: "c", KeyX: "c", ArrowDown: "c", KeyS: "c", ArrowUp: "c", KeyW: "c", ShiftLeft: "c", ShiftRight: "c",
};

/** The keyboard, and (on a touch screen) a stick and the charge button. `read()` gives what is held right now. */
function createControls(root, signal) {
  const keys = new Set();
  const pad = { x: 0, c: false };
  const onKey = (ev) => {
    const what = KEYS[ev.code];
    if (!what || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    ev.preventDefault();
    if (ev.type === "keydown") keys.add(what);
    else keys.delete(what);
  };
  const onBlur = () => keys.clear();
  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onKey);
  window.addEventListener("blur", onBlur);

  const box = el("div", "fight-pad race-pad");
  const stick = el("div", "fight-stick");
  const knob = el("i");
  stick.append(knob);
  const tilt = (ev) => {
    const rect = stick.getBoundingClientRect();
    const dx = clamp((ev.clientX - (rect.left + rect.width / 2)) / (rect.width * 0.3), -1, 1);
    knob.style.transform = `translate(${dx * rect.width * 0.3}px, 0)`;
    pad.x = Math.abs(dx) < 0.15 ? 0 : dx;
  };
  const rest = () => {
    pad.x = 0;
    knob.style.transform = "";
  };
  stick.addEventListener("pointerdown", (ev) => {
    stick.setPointerCapture?.(ev.pointerId);
    tilt(ev);
  });
  stick.addEventListener("pointermove", (ev) => {
    if (ev.buttons || ev.pointerType === "touch") tilt(ev);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) stick.addEventListener(type, rest);

  const button = el("button", "race-charge", t("race.pad.c"));
  button.type = "button";
  const set = (on) => {
    pad.c = on;
    button.classList.toggle("on", on);
  };
  button.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    button.setPointerCapture?.(ev.pointerId);
    set(true);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) button.addEventListener(type, () => set(false));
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
    charged: (on) => button.classList.toggle("ready", on),
    read: () => ({ x: (keys.has("right") ? 1 : 0) - (keys.has("left") ? 1 : 0) || pad.x, c: keys.has("c") || pad.c }),
  };
}

// ------------------------------------------------------------------ the scenery

/** What stands beside a course: trees and the like clear of the road, and arrow boards round the outside of bends. */
function scenery(track, theme) {
  const r = dice(track.n * 7 + 3);
  const edge = RACE.half + RACE.rough;
  const clear = (x, y, room) => {
    for (let i = 0; i < track.n; i += 2) if ((x - track.x[i]) ** 2 + (y - track.y[i]) ** 2 < room ** 2) return false;
    return true;
  };
  const props = [];
  for (let i = 0; i < track.n; i += 5) {
    for (const way of [-1, 1]) {
      if (r() < 0.25) continue;
      const out = edge + 18 + r() * 70;
      const x = track.x[i] - track.ty[i] * out * way, y = track.y[i] + track.tx[i] * out * way;
      if (clear(x, y, edge + 12)) props.push({ x, y, kind: theme.props[r() < 0.62 ? 0 : 1], seed: r() });
    }
  }
  // Arrow boards: on the outside of every sharp bend, pointing the way the road goes.
  for (let i = 0; i < track.n; i += 4) {
    const bend = track.bend[i];
    if (Math.abs(bend) < 1 / 85) continue;
    const way = -Math.sign(bend);
    const x = track.x[i] - track.ty[i] * (edge + 4) * way, y = track.y[i] + track.tx[i] * (edge + 4) * way;
    if (clear(x, y, edge)) props.push({ x, y, kind: "arrow", turn: Math.sign(bend) });
  }
  const specks = [];
  const [x0, x1, y0, y1] = [Math.min(...track.x) - 160, Math.max(...track.x) + 160, Math.min(...track.y) - 160, Math.max(...track.y) + 160];
  for (let n = 0; n < 420; n++) specks.push({ x: x0 + r() * (x1 - x0), y: y0 + r() * (y1 - y0) });
  return { props, specks: specks.filter((s) => clear(s.x, s.y, RACE.half + 4)) };
}

// ------------------------------------------------------------------ the game

export async function startMochirace(root, ctx) {
  const { signal, form, name } = ctx;
  root.replaceChildren();
  let cleanup = () => {};
  try {
    await loadManifest();
    const { rider, course, level, rival, pack } = await pickRider(root, signal, name);
    const riders = [rider, rival, ...pack];
    const kits = riders.map(kitOf);
    const theme = THEMES[course];

    const wrapper = el("div", "fight-wrap race-wrap");
    const canvas = el("canvas", "fight-canvas race-canvas");
    const overlay = el("div", "star-overlay");
    wrapper.append(canvas, overlay);
    const message = el("p", "game-message", t("race.petPicks", { name, rider: say(kits[1].name) }));
    const legend = el("p", "star-legend fight-keys", t("race.keys"));
    const controls = createControls(root, signal);
    const buttons = el("div", "game-buttons single");
    // The race gets all the room there is: the sheet it is played in grows wide on a big screen.
    const sheet = root.closest("dialog");
    sheet?.classList.add("wide");
    cleanup = () => sheet?.classList.remove("wide");
    root.replaceChildren(wrapper, message, legend, controls.box, buttons);

    // As sharp as the screen: the picture is drawn at the size it is shown.
    const dpr = clamp(((canvas.clientWidth || W) * (window.devicePixelRatio || 1)) / W, 1, 3.5);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const g = canvas.getContext("2d");
    g.scale(dpr, dpr);

    const moods = Object.fromEntries(["calm", "happy", "sad", "excited"].map((mood) => [mood, { img: picture(formImage(form, mood, { still: true })), place: posePlacement(form, mood) }]));
    await Promise.all([...riders.flatMap((id) => POSES.flatMap((pose) => [sprite(id, pose), sprite(id, `back-${pose}`)])), ...Object.values(moods).map((m) => m.img)].map(loaded));

    const world = createWorld({ course, riders, seed: Math.floor(Math.random() * 1e9) });
    const { track } = world;
    const minds = [null, createPilot(level, Math.floor(Math.random() * 1e9)), ...pack.map(() => createPilot(level, Math.floor(Math.random() * 1e9), { slower: 0.03 }))];
    const land = scenery(track, theme);
    wrapper.world = world; // readable from outside (the video script watches the race through it)
    let auto = null;
    /**
     * Attract mode: a pilot rides the player's cushion too, keeping pace with the pet (the video script uses it). With `speed` and `until`,
     * the laps before lap `until` run that many times faster, to get to the last lap without waiting.
     */
    wrapper.demo = (skill = "hard", speed = 1, until = 1) => {
      auto = { mind: createPilot(skill, Math.floor(Math.random() * 1e9)), speed, until };
    };

    // What the screen adds to the rules.
    const me = world.riders[0];
    const pet = world.riders[1];
    const s = {
      running: false, call: 0, puffs: [], shake: 0, flash: 0, petMood: "calm", petUntil: 0, hurt: riders.map(() => 0), ahead: null, wrong: 0, lines: 0,
      cam: { x: 0, y: 0, a: me.a, back: EYE.back, cos: 1, sin: 0, f: EYE.focal },
    };
    const lively = () => !reducedMotion();
    function call(text, ms = 900, small = true) {
      const token = ++s.call;
      overlay.replaceChildren(el("span", small ? "count call" : "count", text));
      setTimeout(() => token === s.call && overlay.replaceChildren(), ms);
    }
    function petFeels(mood, ms = 1100) {
      s.petMood = mood;
      s.petUntil = performance.now() + ms;
    }
    const puff = (x, y, z, color, r = 5, span = 0.4) => s.puffs.push({ x, y, z, color, r, life: span, span });

    // ---------------------------------------------------------------- the camera, and the flat ground seen through it

    /** A point of the world as the camera sees it: [how far to the right, how far ahead]. */
    const seen = (x, y) => {
      const dx = x - s.cam.x, dy = y - s.cam.y;
      return [-dx * s.cam.sin + dy * s.cam.cos, dx * s.cam.cos + dy * s.cam.sin];
    };
    /** Where a point `z` above the ground lands on the screen, or null if it is behind the camera. */
    function project(x, y, z = 0) {
      const [side, depth] = seen(x, y);
      if (depth < NEAR) return null;
      const k = s.cam.f / depth;
      return { x: W / 2 + side * k, y: HORIZON + (EYE.high - z) * k, k, depth };
    }
    /** Adds a flat shape to the path being drawn: points [side, depth, height], cut off where it passes behind the camera. */
    function trace(points) {
      const kept = [];
      for (let i = 0; i < points.length; i++) {
        const a = points[i], b = points[(i + 1) % points.length];
        if (a[1] >= NEAR) kept.push(a);
        if (a[1] >= NEAR !== b[1] >= NEAR) {
          const share = (NEAR - a[1]) / (b[1] - a[1]);
          kept.push([a[0] + (b[0] - a[0]) * share, NEAR, (a[2] ?? 0) + ((b[2] ?? 0) - (a[2] ?? 0)) * share]);
        }
      }
      if (kept.length < 3) return;
      for (const [i, [side, depth, z = 0]] of kept.entries()) {
        const k = s.cam.f / depth;
        if (i) g.lineTo(W / 2 + side * k, HORIZON + (EYE.high - z) * k);
        else g.moveTo(W / 2 + side * k, HORIZON + (EYE.high - z) * k);
      }
      g.closePath();
    }
    /** A flat shape lying on the track at point `i` of the ring: corners given as [along, across, height]. */
    const lying = (i, corners) => corners.map(([along, across, z = 0]) => {
      const [side, depth] = seen(track.x[i] + track.tx[i] * along - track.ty[i] * across, track.y[i] + track.ty[i] * along + track.tx[i] * across);
      return [side, depth, z];
    });

    const { n } = track;
    const mid = new Float64Array(n * 2); // every point of the ring as the camera sees it this frame...
    const across = new Float64Array(n * 2); // ...and the direction across the road there
    function strip(inner, outer, pick, fill) {
      g.beginPath();
      for (let i = 0; i < n; i++) {
        if (!pick(i)) continue;
        const j = (i + 1) % n;
        const [d0, d1] = [mid[i * 2 + 1], mid[j * 2 + 1]];
        if ((d0 < NEAR && d1 < NEAR) || Math.min(d0, d1) > FAR) continue;
        const at = (p, off) => [mid[p * 2] + across[p * 2] * off, mid[p * 2 + 1] + across[p * 2 + 1] * off];
        trace([at(i, inner), at(j, inner), at(j, outer), at(i, outer)]);
      }
      g.fillStyle = fill;
      g.fill();
    }

    function drawSky(now) {
      const sky = g.createLinearGradient(0, 0, 0, HORIZON);
      sky.addColorStop(0, theme.sky[0]);
      sky.addColorStop(1, theme.sky[1]);
      g.fillStyle = sky;
      g.fillRect(0, 0, W, HORIZON + 1);
      // The sky turns with the camera: everything in it has a direction in the world.
      const aim = (angle) => W / 2 + Math.tan(clamp(wrap(angle - s.cam.a), -1.4, 1.4)) * s.cam.f;
      if (theme.stars) {
        g.fillStyle = "rgba(255, 253, 248, 0.85)";
        for (let i = 0; i < 46; i++) {
          const angle = i * 2.399, x = aim(angle);
          if (x > -4 && x < W + 4) g.fillRect(x, 6 + ((i * 37) % 62), i % 5 === 0 ? 2 : 1.2, i % 5 === 0 ? 2 : 1.2);
        }
      }
      const sun = aim(-0.9);
      g.fillStyle = theme.sun;
      g.beginPath();
      g.arc(sun, 34, theme.stars ? 13 : 17, 0, Math.PI * 2);
      g.fill();
      if (theme.stars) {
        g.fillStyle = theme.sky[0];
        g.beginPath();
        g.arc(sun + 6, 30, 11, 0, Math.PI * 2);
        g.fill();
      }
      // Clouds, soft and round like mochi.
      g.fillStyle = theme.stars ? "rgba(255, 253, 248, 0.16)" : "rgba(255, 253, 248, 0.85)";
      for (let i = 0; i < 7; i++) {
        const x = aim(i * 0.93 + 0.3 + now / 90000), y = 18 + ((i * 29) % 40);
        if (x < -50 || x > W + 50) continue;
        g.beginPath();
        g.ellipse(x, y, 22, 7, 0, 0, Math.PI * 2);
        g.ellipse(x - 9, y - 5, 10, 7, 0, 0, Math.PI * 2);
        g.ellipse(x + 8, y - 6, 12, 8, 0, 0, Math.PI * 2);
        g.fill();
      }
      for (const [row, color] of theme.hills.entries()) {
        g.fillStyle = color;
        g.beginPath();
        g.moveTo(0, HORIZON + 1);
        for (let x = 0; x <= W; x += 6) {
          const angle = s.cam.a + Math.atan((x - W / 2) / s.cam.f);
          const high = row ? 9 + 6 * Math.sin(angle * 5 + 1) + 3 * Math.sin(angle * 11) : 17 + 9 * Math.sin(angle * 3) + 5 * Math.sin(angle * 7 + 2);
          g.lineTo(x, HORIZON + 1 - Math.max(2, high));
        }
        g.lineTo(W, HORIZON + 1);
        g.fill();
      }
    }

    function drawGround(now) {
      const ground = g.createLinearGradient(0, HORIZON, 0, H);
      ground.addColorStop(0, theme.ground[0]);
      ground.addColorStop(1, theme.ground[1]);
      g.fillStyle = ground;
      g.fillRect(0, HORIZON, W, H - HORIZON);
      for (let i = 0; i < n; i++) {
        const [side, depth] = seen(track.x[i], track.y[i]);
        mid[i * 2] = side;
        mid[i * 2 + 1] = depth;
        across[i * 2] = track.ty[i] * s.cam.sin + track.tx[i] * s.cam.cos;
        across[i * 2 + 1] = -track.ty[i] * s.cam.cos + track.tx[i] * s.cam.sin;
      }
      // Specks on the ground (petals, pebbles): they show how fast it goes by.
      g.fillStyle = theme.speck;
      g.beginPath();
      for (const speck of land.specks) {
        const p = project(speck.x, speck.y);
        if (!p || p.depth > 460 || p.x < -10 || p.x > W + 10) continue;
        g.moveTo(p.x + 2.2 * p.k, p.y);
        g.ellipse(p.x, p.y, 2.2 * p.k, 0.8 * p.k, 0, 0, Math.PI * 2);
      }
      g.fill();
      const edge = RACE.half + RACE.rough;
      const all = () => true;
      strip(-edge, edge, all, theme.rough);
      for (const tone of [0, 1]) strip(-RACE.half - 5, RACE.half + 5, (i) => (i >> 1) % 2 === tone, theme.kerb[tone]);
      for (const tone of [0, 1]) strip(-RACE.half, RACE.half, (i) => Math.floor(i / 3) % 2 === tone, theme.road[tone]);
      strip(-1.6, 1.6, (i) => i % 4 === 0, theme.kerb[0]);

      // The start line: two rows of squares.
      for (const tone of [0, 1]) {
        g.beginPath();
        for (let row = 0; row < 2; row++) {
          for (let col = 0; col < 8; col++) {
            if ((row + col) % 2 !== tone) continue;
            const [a, b] = [-RACE.half + col * (RACE.half / 4), -RACE.half + (col + 1) * (RACE.half / 4)];
            trace(lying(0, [[row * 6, a], [row * 6 + 6, a], [row * 6 + 6, b], [row * 6, b]]));
          }
        }
        g.fillStyle = tone ? PAPER : COCOA;
        g.fill();
      }
      // Dash arrows: a bright panel with two chevrons that run forward.
      const run = (now / 260) % 1;
      for (const pad of track.pads) {
        const [, depth] = seen(pad.x, pad.y);
        if (depth < -30 || depth > 700) continue;
        g.beginPath();
        trace(lying(pad.i, [[-15, pad.side - 13], [15, pad.side - 13], [15, pad.side + 13], [-15, pad.side + 13]]));
        g.fillStyle = "#ffd86b";
        g.fill();
        g.beginPath();
        for (const at of [-12 + run * 10, -2 + run * 10]) {
          trace(lying(pad.i, [[at, pad.side - 10], [at + 9, pad.side], [at, pad.side + 10], [at + 5, pad.side + 10], [at + 14, pad.side], [at + 5, pad.side - 10]]));
        }
        g.fillStyle = "#ff7d5c";
        g.fill();
      }
      // Jump ramps: a striped slope right across the road.
      for (const ramp of track.ramps) {
        const [, depth] = seen(ramp.x, ramp.y);
        if (depth < -40 || depth > 800) continue;
        for (let stripe = 0; stripe < 8; stripe++) {
          const [a, b] = [-RACE.half + stripe * (RACE.half / 4), -RACE.half + (stripe + 1) * (RACE.half / 4)];
          g.beginPath();
          trace(lying(ramp.i, [[-22, a, 0], [0, a, 9], [0, b, 9], [-22, b, 0]]));
          g.fillStyle = stripe % 2 ? "#8fd3f4" : PAPER;
          g.fill();
        }
        g.beginPath();
        trace(lying(ramp.i, [[0, -RACE.half, 9], [0, RACE.half, 9], [0, RACE.half, 0], [0, -RACE.half, 0]]));
        g.fillStyle = "#62a8d0";
        g.fill();
      }
      // Sticky puddles of mochi.
      for (const blob of track.sticky) {
        const [, depth] = seen(blob.x, blob.y);
        if (depth < -30 || depth > 700) continue;
        const round = (r, lift = 0) => Array.from({ length: 12 }, (_, k) => {
          const turn = (k / 12) * Math.PI * 2, far = r * (1 + 0.14 * Math.sin(k * 2.4 + blob.i));
          const [side, deep] = seen(blob.x + Math.cos(turn) * far, blob.y + Math.sin(turn) * far);
          return [side, deep, lift];
        });
        g.beginPath();
        trace(round(16));
        g.fillStyle = "#e9dcc6";
        g.fill();
        g.beginPath();
        trace(round(13, 1.5));
        g.fillStyle = PAPER;
        g.fill();
      }
    }

    // ---------------------------------------------------------------- things that stand up

    const stroke = (k, width = 1) => {
      g.lineWidth = Math.max(0.6, width * k);
      g.strokeStyle = COCOA;
      g.stroke();
    };
    const ball = (x, y, r, fill, k) => {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fillStyle = fill;
      g.fill();
      if (k) stroke(k, 0.9);
    };
    const PROPS = {
      // Three dango on a stick, tall as a tree.
      dango(x, y, k) {
        g.fillStyle = "#b98a5e";
        g.fillRect(x - 1.2 * k, y - 52 * k, 2.4 * k, 52 * k);
        for (const [n, color] of ["#b9dd8a", PAPER, "#f8b4c8"].entries()) ball(x, y - (18 + n * 14) * k, 8.5 * k, color, k);
      },
      flower(x, y, k, seed) {
        g.fillStyle = "#6fb35a";
        g.fillRect(x - 0.6 * k, y - 9 * k, 1.2 * k, 9 * k);
        for (let p = 0; p < 5; p++) ball(x + Math.cos(p * 1.257) * 3 * k, y - 10 * k + Math.sin(p * 1.257) * 3 * k, 2.4 * k, PARTY[Math.floor(seed * 5)]);
        ball(x, y - 10 * k, 1.8 * k, "#fff3a0");
      },
      // A new-year mochi: two rounds and an orange on top.
      kagami(x, y, k) {
        g.fillStyle = "#c98a5a";
        g.fillRect(x - 15 * k, y - 5 * k, 30 * k, 5 * k);
        for (const [w, h, up] of [[15, 8, 11], [11, 6.5, 22]]) {
          g.beginPath();
          g.ellipse(x, y - up * k, w * k, h * k, 0, 0, Math.PI * 2);
          g.fillStyle = PAPER;
          g.fill();
          stroke(k, 0.9);
        }
        ball(x, y - 31 * k, 4.5 * k, "#ff9d5c", k);
        g.fillStyle = "#6fb35a";
        g.beginPath();
        g.ellipse(x + 3 * k, y - 36 * k, 3.4 * k, 1.5 * k, -0.5, 0, Math.PI * 2);
        g.fill();
      },
      // A cube of warabi mochi under its roasted flour.
      warabi(x, y, k) {
        g.beginPath();
        g.roundRect(x - 9 * k, y - 17 * k, 18 * k, 17 * k, 4 * k);
        g.fillStyle = "#e9c98f";
        g.fill();
        stroke(k, 0.9);
        g.fillStyle = "rgba(255, 253, 248, 0.6)";
        g.fillRect(x - 6 * k, y - 14 * k, 4 * k, 3 * k);
      },
      lantern(x, y, k, seed, now) {
        g.fillStyle = "#2c2850";
        g.fillRect(x - 1 * k, y - 46 * k, 2 * k, 46 * k);
        const glow = 0.5 + 0.2 * Math.sin(now / 400 + seed * 9);
        ball(x, y - 50 * k, 15 * k, `rgba(255, 216, 107, ${glow * 0.35})`);
        g.beginPath();
        g.roundRect(x - 6.5 * k, y - 58 * k, 13 * k, 16 * k, 5 * k);
        g.fillStyle = seed < 0.5 ? "#ffd86b" : "#ffb7cf";
        g.fill();
        stroke(k, 0.8);
      },
      sakura(x, y, k) {
        g.fillStyle = "#6a4a44";
        g.fillRect(x - 2.2 * k, y - 26 * k, 4.4 * k, 26 * k);
        for (const [dx, dy, r] of [[-11, -30, 12], [10, -32, 13], [0, -42, 14]]) ball(x + dx * k, y + dy * k, r * k, "#ffb7cf");
        for (const [dx, dy, r] of [[-8, -34, 5], [8, -38, 6], [1, -47, 6]]) ball(x + dx * k, y + dy * k, r * k, "#ffd3e2");
      },
      arrow(x, y, k, seed, now, prop) {
        g.fillStyle = COCOA;
        g.fillRect(x - 1 * k, y - 14 * k, 2 * k, 14 * k);
        g.beginPath();
        g.roundRect(x - 11 * k, y - 28 * k, 22 * k, 15 * k, 3 * k);
        g.fillStyle = "#ffd86b";
        g.fill();
        stroke(k, 1);
        g.fillStyle = "#e0507a";
        g.beginPath();
        for (const off of [-5, 2]) {
          const tip = x + (off + 5) * k * prop.turn, tail = x + off * k * prop.turn;
          g.moveTo(tail, y - 25 * k);
          g.lineTo(tip, y - 20.5 * k);
          g.lineTo(tail, y - 16 * k);
        }
        g.fill();
      },
    };

    /** A rider on its cushion, at its place on the screen. */
    function drawRider(r, p, now) {
      const kit = kits[r.who];
      const k = p.k;
      const x = p.x;
      const ground = p.y;
      const hover = (5 + r.z + (r.z === 0 ? Math.sin(now / 170 + r.who * 2) * 0.9 : 0)) * k;
      const lean = clamp(wrap(r.a - s.cam.a) * 0.9 + r.steer * 0.22, -0.55, 0.55);
      // Its shadow stays on the ground.
      g.fillStyle = `rgba(40, 30, 60, ${clamp(0.26 - r.z * 0.004, 0.08, 0.26)})`;
      g.beginPath();
      g.ellipse(x, ground, 12 * k, 3.6 * k, 0, 0, Math.PI * 2);
      g.fill();
      const y = ground - hover;
      const dashing = r.dash > 0;
      if (dashing) {
        // A flare of sparks behind the cushion (the camera is behind it too, so they are in front of it here).
        for (let f = 0; f < 3; f++) ball(x + Math.sin(now / 40 + f * 2) * 5 * k, y + (3 + f * 3.4 + ((now / 30 + f * 7) % 4)) * k, (5 - f * 1.2) * k, ["#fff3a0", "#ffd86b", "#ff9d5c"][f]);
      }
      g.save();
      g.translate(x, y);
      g.rotate(lean * 0.6);
      // The cushion: a plump square seen edge on, with a tassel at each corner.
      for (const way of [-1, 1]) {
        g.fillStyle = PAPER;
        g.beginPath();
        g.ellipse(way * 13.5 * k, 1.2 * k + Math.sin(now / 120 + way + r.who) * 0.8 * k, 1.8 * k, 2.8 * k, way * 0.4, 0, Math.PI * 2);
        g.fill();
        stroke(k, 0.7);
      }
      g.beginPath();
      g.roundRect(-13.5 * k, -4.2 * k, 27 * k, 8.4 * k, 4.2 * k);
      g.fillStyle = kit.color;
      g.fill();
      stroke(k, 1.1);
      g.fillStyle = "rgba(255, 253, 248, 0.45)";
      g.beginPath();
      g.ellipse(0, -1.8 * k, 9 * k, 1.5 * k, 0, 0, Math.PI * 2);
      g.fill();
      // The rider: a still picture, so it acts with squash and stretch. The race is seen from behind, so a rider
      // going away shows its back; one coming this way, or one past the line (it turns round), shows its face.
      const pose = performance.now() < s.hurt[r.who] || r.stuck > 0 ? "hurt" : dashing || (r.done && r.place === 1) ? "win" : r.charging ? "attack" : "idle";
      const side = !r.done && Math.cos(r.a - s.cam.a) > 0 ? "back-" : "";
      const img = ready(sprite(r.kit, side + pose)) ? sprite(r.kit, side + pose) : sprite(r.kit, `${side}idle`);
      const squash = r.charging ? 0.9 + Math.sin(now / 45) * 0.02 : dashing ? 1.06 : 1;
      const size = 38 * k;
      const feet = manifest?.[r.kit]?.feet ?? 0.89;
      g.rotate(lean * 0.25);
      g.scale(1 / squash, squash);
      if (ready(img)) g.drawImage(img, -size / 2, -3 * k - size * feet, size, size);
      g.restore();
      // The charge: a ring that fills round the cushion, bright when it is full.
      if (r.charging && r.charge > 0.05) {
        g.beginPath();
        g.ellipse(x, y + 1.5 * k, 17 * k, 6 * k, 0, -Math.PI / 2, -Math.PI / 2 + r.charge * Math.PI * 2);
        g.lineWidth = Math.max(1.2, 2.2 * k);
        g.strokeStyle = r.charge >= 1 ? (Math.floor(now / 70) % 2 ? "#fff3a0" : "#ff7d5c") : "#ffd86b";
        g.stroke();
      }
      // Who is who.
      if (r.who === 1 || (r.who === 0 && world.clock < RACE.count + 1.5)) {
        const label = r.who ? `🎮 ${name}` : `▼ ${t("fight.you")}`;
        const size = clamp(8 * k * 0.55 + 5, 7, 11);
        g.font = `900 ${size}px ${FONT}`;
        g.textAlign = "center";
        const top = y - 3 * k - 38 * k * 0.86;
        g.lineWidth = 3;
        g.strokeStyle = r.who ? "#3f6f8f" : "#b03a5e";
        g.strokeText(label, x, top);
        g.fillStyle = PAPER;
        g.fillText(label, x, top);
      }
    }

    function drawStanding(now, dt) {
      const things = [];
      for (const prop of land.props) {
        const p = project(prop.x, prop.y);
        if (p && p.depth < 760 && p.x > -60 && p.x < W + 60) things.push({ depth: p.depth, draw: () => PROPS[prop.kind](p.x, p.y, p.k, prop.seed, now, prop) });
      }
      // The gate over the start line: two poles and a banner.
      const gate = [-1, 1].map((way) => seen(track.x[0] - track.ty[0] * (RACE.half + 8) * way, track.y[0] + track.tx[0] * (RACE.half + 8) * way));
      if (gate.every(([, depth]) => depth > NEAR) && gate[0][1] < 900) {
        things.push({
          depth: (gate[0][1] + gate[1][1]) / 2,
          draw: () => {
            for (const [side, depth] of gate) {
              g.beginPath();
              trace([[side - 1.5, depth, 0], [side + 1.5, depth, 0], [side + 1.5, depth, 62], [side - 1.5, depth, 62]]);
              g.fillStyle = COCOA;
              g.fill();
            }
            g.beginPath();
            trace([[gate[0][0], gate[0][1], 46], [gate[1][0], gate[1][1], 46], [gate[1][0], gate[1][1], 62], [gate[0][0], gate[0][1], 62]]);
            g.fillStyle = "#e0507a";
            g.fill();
            const k = s.cam.f / ((gate[0][1] + gate[1][1]) / 2);
            g.font = `900 ${Math.max(5, 11 * k)}px ${FONT}`;
            g.textAlign = "center";
            g.fillStyle = PAPER;
            g.fillText(world.riders[0].lap >= RACE.laps - 1 ? "GOAL" : "MOCHI RACE", W / 2 + ((gate[0][0] + gate[1][0]) / 2) * k, HORIZON + (EYE.high - 50) * k);
          },
        });
      }
      for (const r of world.riders) {
        const p = project(r.x, r.y);
        if (!p || p.depth > 900) continue;
        // A rider that drops behind the player would hide the player and the road: it fades away at once.
        const solid = r.who === 0 ? 1 : clamp((p.depth - (s.cam.back - 28)) / 14, 0, 1);
        if (solid > 0) {
          things.push({
            depth: p.depth - 0.5,
            draw: () => {
              g.globalAlpha = solid;
              drawRider(r, p, now);
              g.globalAlpha = 1;
            },
          });
        }
      }
      for (const one of s.puffs) {
        one.life -= dt;
        const p = project(one.x, one.y, one.z);
        if (p && one.life > 0) {
          things.push({
            depth: p.depth - 1,
            draw: () => {
              g.globalAlpha = clamp(one.life / one.span, 0, 1) * 0.85;
              ball(p.x, p.y - (1 - one.life / one.span) * 6 * p.k, one.r * p.k * (1.4 - one.life / one.span), one.color);
              g.globalAlpha = 1;
            },
          });
        }
      }
      s.puffs = s.puffs.filter((one) => one.life > 0);
      things.sort((a, b) => b.depth - a.depth);
      for (const thing of things) thing.draw();
    }

    // ---------------------------------------------------------------- the top of the screen

    const mapBox = (() => {
      const xs = [...track.x], ys = [...track.y];
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const k = Math.min(64 / (x1 - x0), 46 / (y1 - y0));
      return { at: (x, y) => [8 + (x - x0) * k, H - 8 - (y1 - y0) * k + (y - y0) * k], k };
    })();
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
    const clock = (seconds) => `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(1).padStart(4, "0")}`;

    function drawHud(now) {
      const order = standings(world);
      const place = order.indexOf(0) + 1;
      outlined(`LAP ${clamp(me.lap + 1, 1, RACE.laps)}/${RACE.laps}`, 10, 20, { size: 14 });
      outlined(clock(world.time), W / 2, 20, { size: 13, align: "center" });
      outlined(t(`race.place.${place}`), W - 44, 24, { size: 22, align: "right", fill: place === 1 ? "#ffd86b" : PAPER, width: 4.5 });
      // The pet itself, at the controls of its cushion, and where it is in the race.
      const mood = now < s.petUntil ? s.petMood : "calm";
      const face = ready(moods[mood].img) ? moods[mood] : moods.calm;
      drawFace(face.img, face.place, W - 22, 22);
      outlined(`🎮 ${t(`race.place.${order.indexOf(1) + 1}`)}`, W - 22, 50, { size: 10, align: "center" });
      // The little map: the ring, and a dot for each rider.
      g.beginPath();
      for (let i = 0; i <= n; i += 2) {
        const [x, y] = mapBox.at(track.x[i % n], track.y[i % n]);
        if (i) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
      g.closePath();
      g.lineJoin = "round";
      g.lineWidth = 6;
      g.strokeStyle = "rgba(90, 58, 44, 0.75)";
      g.stroke();
      g.lineWidth = 3;
      g.strokeStyle = PAPER;
      g.stroke();
      for (const r of [...world.riders].reverse()) {
        const [x, y] = mapBox.at(r.x, r.y);
        ball(x, y, r.who === 0 ? 3.6 : 2.8, r.who === 0 ? "#e0507a" : r.who === 1 ? "#62b6e8" : "#b9a79a");
        g.lineWidth = 1;
        g.strokeStyle = COCOA;
        g.stroke();
      }
      // Lines of speed, while the player dashes.
      if (s.lines > 0 && lively()) {
        g.strokeStyle = `rgba(255, 253, 248, ${clamp(s.lines, 0, 1) * 0.6})`;
        g.lineWidth = 1.6;
        g.beginPath();
        for (let i = 0; i < 16; i++) {
          const turn = (i / 16) * Math.PI * 2 + ((now / 50) % 1), from = 118 + ((i * 53 + now / 3) % 40);
          g.moveTo(W / 2 + Math.cos(turn) * from * 1.3, H * 0.56 + Math.sin(turn) * from * 1.15);
          g.lineTo(W / 2 + Math.cos(turn) * (from + 34) * 1.3, H * 0.56 + Math.sin(turn) * (from + 34) * 1.15);
        }
        g.stroke();
      }
    }

    function render(now, dt) {
      // The camera follows behind the player, swinging round a little later than the cushion does.
      const cam = s.cam;
      cam.a = wrap(cam.a + wrap(me.a - cam.a) * Math.min(1, dt * 6.5));
      const rush = clamp(me.v / 130 - 1, 0, 0.6);
      cam.back += (EYE.back + rush * 26 - cam.back) * Math.min(1, dt * 5);
      cam.f = EYE.focal * (1 - rush * 0.16);
      cam.cos = Math.cos(cam.a);
      cam.sin = Math.sin(cam.a);
      cam.x = me.x - cam.cos * cam.back;
      cam.y = me.y - cam.sin * cam.back;
      s.lines = Math.max(0, s.lines - dt * 1.4, me.dash > 0 ? 1 : 0);
      g.save();
      if (s.shake > 0 && lively()) {
        s.shake -= dt;
        g.translate(Math.sin(now / 12) * 2.5, Math.cos(now / 9) * 1.5);
      }
      drawSky(now);
      drawGround(now);
      drawStanding(now, dt);
      g.restore();
      if (s.flash > 0) {
        s.flash -= dt;
        g.fillStyle = `rgba(255, 253, 248, ${clamp(s.flash / 0.3, 0, 0.5)})`;
        g.fillRect(0, 0, W, H);
      }
      drawHud(now);
    }

    // ---------------------------------------------------------------- what happens → sound, puffs, words

    /** How loud something a rider did sounds from the player's cushion: full for the player, fading with distance. */
    const heard = (who) => (who === 0 ? 1 : clamp(1 - Math.hypot(world.riders[who].x - me.x, world.riders[who].y - me.y) / 260, 0, 1) * 0.5);
    function react(event) {
      const r = event.who === undefined ? null : world.riders[event.who];
      const loud = r ? heard(event.who) : 1;
      switch (event.type) {
        case "count":
          call(String(event.n), 800, false);
          play("count");
          break;
        case "go":
          call(t("race.go"), 700, false);
          play("go");
          message.textContent = t("race.keysShort");
          break;
        case "dash":
          for (let i = 0; i < 5; i++) puff(r.x - Math.cos(r.a) * (8 + i * 5), r.y - Math.sin(r.a) * (8 + i * 5), 4, PARTY[i % PARTY.length], 3.5, 0.45);
          if (loud > 0.05) play("turbo", { volume: loud * (0.5 + event.power * 0.4) });
          if (event.who === 1) petFeels("excited");
          break;
        case "pad":
          if (loud > 0.05) play("special", { volume: loud * 0.8 });
          if (event.who === 0) s.flash = 0.18;
          break;
        case "jump":
          if (loud > 0.05) play("toss", { volume: loud * 0.8 });
          break;
        case "land":
          for (const way of [-1, 1]) puff(r.x - Math.sin(r.a) * 9 * way, r.y + Math.cos(r.a) * 9 * way, 1, "rgba(255, 253, 248, 0.9)", 5, 0.35);
          if (loud > 0.05) play("pon", { volume: loud * 0.7 });
          if (event.who === 0) s.shake = 0.12;
          break;
        case "sticky":
          s.hurt[event.who] = performance.now() + 700;
          for (let i = 0; i < 4; i++) puff(r.x + (Math.random() - 0.5) * 14, r.y + (Math.random() - 0.5) * 14, 3, PAPER, 4, 0.5);
          if (loud > 0.05) play("sticky", { volume: loud });
          if (event.who === 1) petFeels("sad");
          break;
        case "bump":
          if (event.who === 0 || event.other === 0) {
            s.shake = 0.14;
            play("hit", { volume: 0.7 });
          }
          break;
        case "lap":
          if (event.who === 0) {
            call(event.last ? t("race.final") : t("race.lap", { n: event.lap }), 1200);
            play(event.last ? "special" : "lap");
          }
          break;
        case "finish":
          if (event.who === 0) {
            call(t("race.finish"), 1500, false);
            play("finish");
          } else if (event.who === 1) {
            petFeels("happy", 4000);
            message.textContent = t("race.petFinished", { name, place: t(`race.place.${event.place}`) });
          }
          break;
        default:
      }
    }
    /** Between events: who is ahead of whom, dust off the road, and the player going the wrong way. */
    function watch(dt) {
      if (world.phase !== "race") return;
      const ahead = me.progress > pet.progress;
      if (s.ahead !== null && ahead !== s.ahead && !me.done && !pet.done) {
        message.textContent = ahead ? t("race.passed", { name }) : t("race.passedBy", { name });
        petFeels(ahead ? "sad" : "happy", 1400);
      }
      s.ahead = ahead;
      for (const r of world.riders) {
        if (r.off && r.z === 0 && r.v > 30 && Math.random() < dt * 14) puff(r.x - Math.cos(r.a) * 10, r.y - Math.sin(r.a) * 10, 1, theme.ground[0], 4.5, 0.4);
        if (r.dash > 0 && Math.random() < dt * 22) puff(r.x - Math.cos(r.a) * 12, r.y - Math.sin(r.a) * 12, 3 + r.z, PARTY[Math.floor(Math.random() * PARTY.length)], 2.6, 0.35);
      }
      const back = Math.abs(wrap(track.angle[me.near] - me.a)) > 2.1 && !me.done;
      s.wrong = back ? s.wrong + dt : 0;
      if (s.wrong > 0.9) {
        s.wrong = -1.5;
        call(t("race.wrongWay"), 1100);
      }
    }

    // One drawing loop for the whole game.
    let raf = 0;
    let last = performance.now();
    let finished = null;
    function frame(now) {
      const real = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!document.hidden) {
        if (s.running) {
          const hurry = auto && me.lap + 1 < auto.until && world.phase === "race" ? auto.speed : 1;
          for (let pass = 0; pass < hurry && !world.over; pass++) {
            const held = auto ? pilot(world, 0, auto.mind, real) : controls.read();
            // In attract mode the player's pilot keeps pace with the pet, as the pet does with the player.
            if (auto) held.pace = (held.pace ?? 1) + 0.03 * clamp(((pet.progress - me.progress) * track.length) / 260, -1, 1);
            const events = step(world, real, [held, ...world.riders.slice(1).map((r) => pilot(world, r.who, minds[r.who], real))]);
            for (const event of events) if (hurry === 1 || event.type === "lap" || event.type === "finish") react(event);
            if (hurry === 1) watch(real);
          }
          controls.charged(me.charge >= 1);
          if (world.over) {
            s.running = false;
            finished?.();
          }
        }
        render(now, real);
      }
      raf = requestAnimationFrame(frame);
    }
    cleanup = () => {
      cancelAnimationFrame(raf);
      controls.off();
      sheet?.classList.remove("wide");
    };
    raf = requestAnimationFrame(frame);

    // The line-up, then the count.
    overlay.classList.add("dim");
    const versus = el("div", "star-result fight-vs");
    versus.append(
      el("p", "", `${t("fight.you")}: ${kits[0].country.flag} ${say(kits[0].name)}`),
      el("p", "big-score", "VS"),
      el("p", "", `${name} 🎮: ${kits[1].country.flag} ${say(kits[1].name)}`),
      el("p", "stamp-text", t("race.course", { course: say(track.name) })),
    );
    overlay.replaceChildren(versus);
    play("select");
    await wait(1900, signal);
    overlay.classList.remove("dim");
    overlay.replaceChildren();
    message.textContent = t("race.ready");

    await new Promise((resolve, reject) => {
      finished = resolve;
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      last = performance.now();
      s.running = true;
    });

    // The race is over: the keys go back to the page (so the next button can be pressed with them).
    controls.off();
    legend.hidden = true;
    controls.box.hidden = true;
    const place = me.place;
    const petPlace = pet.place;
    await wait(900, signal);
    play(place === 1 ? "win" : place < petPlace ? "tie" : "lose");
    overlay.classList.add("dim");
    const result = el("div", "star-result race-result");
    const list = el("ol", "race-order");
    for (const who of standings(world)) {
      const row = el("li", who === 0 ? "you" : "", `${kits[who].country.flag} ${say(kits[who].name)}${who === 0 ? ` (${t("fight.you")})` : who === 1 ? ` (${name} 🎮)` : ""}`);
      list.append(row);
    }
    result.append(
      el("p", "stamp-text", place === 1 ? t("race.first") : t("race.placed", { place: t(`race.place.${place}`) })),
      el("p", "big-score", t(`race.place.${place}`)),
      el("p", "", me.time === null ? "" : t("race.time", { time: clock(me.time) })),
      list,
    );
    s.call += 1;
    overlay.replaceChildren(result);
    message.textContent = place === 1 ? t("race.winLine") : place < petPlace ? t("race.aheadLine", { name }) : t("race.behindLine", { name });
    await nextButton(buttons, t("star.toRewards"), signal);
    return { level, course, rider, rival, place, petPlace, time: Math.round(world.time * 10) / 10 };
  } catch (error) {
    if (signal.aborted) return null;
    throw error;
  } finally {
    cleanup();
  }
}
