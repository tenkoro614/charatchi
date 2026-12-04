// Mini-game: もちもちファイト / Mochi Fight. A one-on-one play-fight between two little mochi from around the world.
// The player picks one of ten fighters on a world map, and a level; the pet picks another and operates it (it is
// shown at the controls, and reacts as the match goes). Best of three rounds, in the country of the pet's fighter.
// The rules live in fight.js; this file draws them: the fighters are still pictures, so every move is acted
// out with squash, lean and spin, and with drawn effects (flames, feathers, a cuckoo on a spring...).
// Controls: keyboard on a computer, a virtual stick and four buttons on a touch screen.
import { play } from "../sound.js";
import { t, lang } from "../i18n.js";
import { formImage, posePlacement } from "../character.js";
import { wait, el, nextButton, reducedMotion } from "../fx.js";
import { ARENA, KITS, FIGHTERS, LEVELS, kitOf, createWorld, createPilot, pilot, step, hitbox } from "./fight.js";

const W = ARENA.w;
const H = 270;
const FLOOR = 236; // where feet stand, in canvas pixels
const SPRITE = 114; // a fighter's picture is drawn as a square this big
const MID = 42; // height of a fighter's middle above its feet
const COCOA = "#5a3a2c";
const PARTY = ["#f59bb0", "#ffd86b", "#7bd8b0", "#8fd3f4", "#c9a9f2", "#ff9d5c"];
const POSES = ["idle", "attack", "hurt", "win", "down"];
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const say = (text) => text[lang() === "en" ? "en" : "ja"];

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

// ------------------------------------------------------------------ choosing a fighter and a level

const SVG = "http://www.w3.org/2000/svg";

/** A little plane flies across the world map from one country to another, along a dashed curve. */
function fly(map, from, to, signal) {
  const [ax, ay] = [from[0] * 100, from[1] * 50]; // the map is twice as wide as tall: 100 × 50 units
  const [bx, by] = [to[0] * 100, to[1] * 50];
  const cx = (ax + bx) / 2;
  const cy = Math.min(ay, by) - 5 - Math.abs(bx - ax) * 0.12;
  const route = document.createElementNS(SVG, "svg");
  route.setAttribute("viewBox", "0 0 100 50");
  route.setAttribute("class", "fight-route");
  const line = document.createElementNS(SVG, "path");
  line.setAttribute("d", `M${ax} ${ay} Q${cx} ${cy} ${bx} ${by}`);
  route.append(line);
  const plane = document.createElementNS(SVG, "svg");
  plane.setAttribute("viewBox", "-12 -12 24 24");
  plane.setAttribute("class", "fight-plane");
  const body = document.createElementNS(SVG, "path");
  body.setAttribute("d", "M11 0 L4 -2.2 L-1 -10 L-4.5 -10 L-2 -2.2 L-7 -2 L-9.5 -5.5 L-11.5 -5.5 L-10 0 L-11.5 5.5 L-9.5 5.5 L-7 2 L-2 2.2 L-4.5 10 L-1 10 L4 2.2 Z");
  plane.append(body);
  map.append(route, plane);
  const span = reducedMotion() ? 250 : 1500;
  return new Promise((resolve, reject) => {
    const begun = performance.now();
    const tick = (now) => {
      if (signal?.aborted) return reject(signal.reason ?? new DOMException("aborted", "AbortError"));
      const p = Math.min(1, (now - begun) / span);
      const e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
      const x = (1 - e) ** 2 * ax + 2 * (1 - e) * e * cx + e ** 2 * bx;
      const y = (1 - e) ** 2 * ay + 2 * (1 - e) * e * cy + e ** 2 * by;
      const dx = (1 - e) * (cx - ax) + e * (bx - cx);
      const dy = (1 - e) * (cy - ay) + e * (by - cy);
      plane.style.left = `${x}%`;
      plane.style.top = `${y * 2}%`;
      plane.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
      if (p < 1) requestAnimationFrame(tick);
      else setTimeout(resolve, reducedMotion() ? 100 : 450);
    };
    requestAnimationFrame(tick);
  });
}

/**
 * The fighter select: a world map with every fighter standing on its country, the ten fighters, the chosen one's
 * moves, and the level. On "fight" the pet picks its own fighter, and a plane flies to that fighter's country,
 * where the match will be. Resolves with { fighter, level, rival }.
 */
function pickFighter(root, signal, name) {
  let chosen = FIGHTERS[Math.floor(Math.random() * FIGHTERS.length)];
  let level = "normal";
  const prompt = el("p", "star-legend fight-prompt", t("fight.pick"));
  const map = el("div", "fight-map");
  const place = el("span", "fight-place");
  map.append(place);
  const grid = el("div", "fight-grid");
  const info = el("div", "fight-info");
  const levels = el("div", "fight-levels");
  const start = el("button", "primary-btn next-btn", t("fight.start"));
  start.type = "button";
  const pins = new Map();

  function show() {
    const kit = kitOf(chosen);
    for (const button of grid.children) button.setAttribute("aria-pressed", String(button.dataset.id === chosen));
    for (const [id, pin] of pins) pin.setAttribute("aria-pressed", String(id === chosen));
    for (const button of levels.children) button.setAttribute("aria-pressed", String(button.dataset.level === level));
    place.textContent = `${kit.country.flag} ${say(kit.country.name)}`;
    const moves = el("ul", "fight-moves");
    for (const key of ["s", "d", "u"]) {
      const row = el("li");
      row.append(el("b", "", t(`fight.move.${key}`)), el("span", "", say(kit[key].name)));
      moves.append(row);
    }
    info.replaceChildren(el("strong", "", `${kit.country.flag} ${say(kit.name)}`), el("span", "", `${say(kit.country.name)} ・ ${say(kit.style)}`), moves);
  }
  const face = (kit) => {
    const img = el("img");
    img.src = `/fighters/${kit.id}/idle.webp`;
    img.alt = "";
    img.draggable = false;
    return img;
  };
  const choose = (id) => {
    chosen = id;
    play("select");
    show();
  };
  for (const kit of KITS) {
    const button = el("button", "fight-pick");
    button.type = "button";
    button.dataset.id = kit.id;
    button.setAttribute("aria-label", `${say(kit.name)} (${say(kit.country.name)})`);
    button.append(face(kit), el("span", "flag", kit.country.flag));
    button.addEventListener("click", () => choose(kit.id));
    grid.append(button);
    // The same fighter on the map, standing on its country.
    const pin = el("button", "fight-pin");
    pin.type = "button";
    pin.tabIndex = -1; // the grid below is the way in for the keyboard
    pin.dataset.id = kit.id;
    pin.setAttribute("aria-label", say(kit.country.name));
    pin.style.left = `${kit.country.map[0] * 100}%`;
    pin.style.top = `${kit.country.map[1] * 100}%`;
    pin.append(face(kit));
    pin.addEventListener("click", () => choose(kit.id));
    map.append(pin);
    pins.set(kit.id, pin);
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
  root.replaceChildren(prompt, map, grid, info, levels, start);
  show();
  start.focus({ preventScroll: true });
  return new Promise((resolve, reject) => {
    start.addEventListener("click", () => {
      // The pet picks its own fighter: any but the player's. The match is in that fighter's country.
      const others = FIGHTERS.filter((id) => id !== chosen);
      const rival = others[Math.floor(Math.random() * others.length)];
      const theirs = kitOf(rival);
      for (const part of [map, grid, levels, start]) part.style.pointerEvents = "none";
      pins.get(rival).classList.add("rival");
      prompt.textContent = t("fight.petPicks", { name, fighter: say(theirs.name) });
      place.textContent = `✈ ${theirs.country.flag} ${say(theirs.country.name)}`;
      play("special");
      fly(map, kitOf(chosen).country.map, theirs.country.map, signal).then(() => resolve({ fighter: chosen, level, rival }), reject);
    }, { once: true });
    signal?.addEventListener("abort", () => reject(signal.reason ?? new DOMException("aborted", "AbortError")), { once: true });
  });
}

// ------------------------------------------------------------------ the controls

// By where the key is on the keyboard, not what it types: the letters work whatever the layout, and with a
// Japanese input method switched on.
const KEYS = {
  ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down",
  KeyZ: "p", KeyJ: "p", KeyX: "k", KeyK: "k", KeyC: "s", KeyL: "s", KeyV: "u", Space: "u",
};

/** The keyboard, and (on a touch screen) a stick and four buttons. `read()` gives what is held down right now. */
function createControls(root, signal) {
  const keys = new Set();
  const pad = { x: 0, y: 0, p: false, k: false, s: false, u: false };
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

  const box = el("div", "fight-pad");
  const stick = el("div", "fight-stick");
  const knob = el("i");
  stick.append(knob);
  const tilt = (ev) => {
    const rect = stick.getBoundingClientRect();
    const dx = ev.clientX - (rect.left + rect.width / 2);
    const dy = ev.clientY - (rect.top + rect.height / 2);
    const far = Math.hypot(dx, dy) || 1;
    const pull = Math.min(far, rect.width * 0.3);
    knob.style.transform = `translate(${(dx / far) * pull}px, ${(dy / far) * pull}px)`;
    pad.x = Math.abs(dx) > rect.width * 0.12 ? Math.sign(dx) : 0;
    pad.y = dy < -rect.height * 0.2 ? -1 : dy > rect.height * 0.2 ? 1 : 0;
  };
  const rest = () => {
    pad.x = 0;
    pad.y = 0;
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

  const buttons = el("div", "fight-btns");
  const superButton = [];
  for (const key of ["p", "k", "s", "u"]) {
    const button = el("button", key, t(`fight.pad.${key}`));
    button.type = "button";
    const set = (on) => {
      pad[key] = on;
      button.classList.toggle("on", on);
    };
    button.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      button.setPointerCapture?.(ev.pointerId);
      set(true);
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) button.addEventListener(type, () => set(false));
    button.addEventListener("contextmenu", (ev) => ev.preventDefault());
    if (key === "u") superButton.push(button);
    buttons.append(button);
  }
  box.append(stick, el("span"), buttons);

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
    superReady: (on) => superButton[0].classList.toggle("ready", on),
    read: () => ({
      x: (keys.has("right") ? 1 : 0) - (keys.has("left") ? 1 : 0) || pad.x,
      y: keys.has("up") ? -1 : keys.has("down") ? 1 : pad.y,
      p: keys.has("p") || pad.p,
      k: keys.has("k") || pad.k,
      s: keys.has("s") || pad.s,
      u: keys.has("u") || pad.u,
    }),
  };
}

// ------------------------------------------------------------------ the game

export async function startMochifight(root, ctx) {
  const { signal, form, name } = ctx;
  root.replaceChildren();
  let cleanup = () => {};
  try {
    await loadManifest();
    const { fighter, level, rival } = await pickFighter(root, signal, name);
    const mine = kitOf(fighter);
    const theirs = kitOf(rival);

    const wrap = el("div", "fight-wrap");
    const canvas = el("canvas", "fight-canvas");
    const overlay = el("div", "star-overlay");
    wrap.append(canvas, overlay);
    const message = el("p", "game-message", t("fight.petPicks", { name, fighter: say(theirs.name) }));
    const legend = el("p", "star-legend fight-keys", t("fight.keys"));
    const controls = createControls(root, signal);
    const buttons = el("div", "game-buttons single");
    root.replaceChildren(wrap, message, legend, controls.box, buttons);

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const g = canvas.getContext("2d");
    g.scale(dpr, dpr);

    const stage = picture(`/fighters/${rival}/stage.webp`);
    const moods = Object.fromEntries(["calm", "happy", "sad", "excited"].map((mood) => [mood, { img: picture(formImage(form, mood, { still: true })), place: posePlacement(form, mood) }]));
    await Promise.all([stage, ...[fighter, rival].flatMap((id) => POSES.map((pose) => sprite(id, pose))), ...Object.values(moods).map((m) => m.img)].map(loaded));

    const world = createWorld({ fighters: [fighter, rival], seed: Math.floor(Math.random() * 1e9) });
    const mind = createPilot(level, Math.floor(Math.random() * 1e9));
    wrap.world = world; // readable from outside (the video script watches the match through it)
    let auto = null;
    /**
     * Attract mode: a pilot plays the player's side too (the video script uses it). With `speed` and `until`, the
     * rounds before round `until` run that many times faster, to get to a later round without waiting.
     */
    wrap.demo = (skill = "hard", speed = 1, until = 1) => {
      auto = { mind: createPilot(skill, Math.floor(Math.random() * 1e9)), speed, until };
    };

    // What the screen adds to the rules.
    const s = { running: false, freeze: 0, slow: 0, shake: 0, sparks: [], texts: [], banner: null, flash: 0, shown: [100, 100], petMood: "calm", petUntil: 0, call: 0 };
    const lively = () => !reducedMotion();

    function call(text, ms = 900, small = true) {
      const token = ++s.call;
      overlay.replaceChildren(el("span", small ? "count call" : "count", text));
      setTimeout(() => token === s.call && overlay.replaceChildren(), ms);
    }
    function petFeels(mood, ms = 900) {
      s.petMood = mood;
      s.petUntil = performance.now() + ms;
    }

    // ---------------------------------------------------------------- drawing: the stage and the top of the screen

    function drawStage() {
      if (ready(stage)) g.drawImage(stage, 0, 0, W, H);
      else {
        g.fillStyle = "#dff3fc";
        g.fillRect(0, 0, W, H);
        g.fillStyle = "#f3d3a2";
        g.fillRect(0, 196, W, H - 196);
      }
    }

    function roundRect(x, y, w, h, r) {
      g.beginPath();
      g.roundRect(x, y, w, h, r);
    }

    function outlined(text, x, y, { size = 11, align = "left", fill = "#fff", width = 3 } = {}) {
      g.font = `900 ${size}px 'M PLUS Rounded 1c', system-ui, sans-serif`;
      g.textAlign = align;
      g.lineJoin = "round";
      g.lineWidth = width;
      g.strokeStyle = COCOA;
      g.fillStyle = fill;
      g.strokeText(text, x, y);
      g.fillText(text, x, y);
    }

    function drawFace(img, place, cx, cy) {
      g.save();
      g.beginPath();
      g.arc(cx, cy, 15, 0, Math.PI * 2);
      g.fillStyle = "#fffdf8";
      g.fill();
      g.clip();
      if (ready(img)) {
        const size = 42;
        g.drawImage(img, cx - size / 2 + place.x * size, cy - size / 2 - 2 + place.y * size, size * place.scale, size * place.scale);
      }
      g.restore();
      g.lineWidth = 2.5;
      g.strokeStyle = COCOA;
      g.beginPath();
      g.arc(cx, cy, 15, 0, Math.PI * 2);
      g.stroke();
    }

    function drawHud(now, dt) {
      const [a, b] = world.fighters;
      // Health: each bar empties toward its own edge of the screen; a pale tail shows what was just lost.
      [a, b].forEach((f, i) => {
        s.shown[i] += (f.hp - s.shown[i]) * Math.min(1, dt * 4);
        const x = i ? 202 : 40;
        const w = 118;
        roundRect(x - 2, 8, w + 4, 14, 7);
        g.fillStyle = COCOA;
        g.fill();
        roundRect(x, 10, w, 10, 5);
        g.fillStyle = "#fff3e4";
        g.fill();
        const bar = (value, color) => {
          const len = (w * clamp(value, 0, 100)) / 100;
          if (len <= 0.5) return;
          roundRect(i ? x : x + w - len, 10, len, 10, 5);
          g.fillStyle = color;
          g.fill();
        };
        bar(s.shown[i], "#ffb3a8");
        bar(f.hp, f.hp > 50 ? "#7bd88f" : f.hp > 25 ? "#ffd86b" : "#f07f7f");
        // The super gauge.
        const gw = 74;
        const gx = i ? 202 : 40 + w - gw;
        roundRect(gx - 1.5, 24, gw + 3, 8, 4);
        g.fillStyle = COCOA;
        g.fill();
        const full = f.gauge >= 100;
        const len = (gw * f.gauge) / 100;
        if (len > 0.5) {
          roundRect(i ? gx : gx + gw - len, 25.5, len, 5, 2.5);
          g.fillStyle = full ? (Math.floor(now / 160) % 2 ? "#fff3a0" : "#ffd86b") : "#f59bb0";
          g.fill();
        }
        if (full) outlined("★", i ? gx + gw + 9 : gx - 9, 32, { size: 11, align: "center", fill: "#ffd86b" });
        // Rounds won.
        for (let n = 0; n < ARENA.toWin; n++) {
          const px = W / 2 + (i ? 1 : -1) * (7 + n * 11);
          g.beginPath();
          g.arc(px, 41, 4, 0, Math.PI * 2);
          g.fillStyle = world.wins[i] > n ? "#ffd86b" : "#fff3e4";
          g.fill();
          g.lineWidth = 2;
          g.strokeStyle = COCOA;
          g.stroke();
        }
      });
      // The clock.
      g.beginPath();
      g.arc(W / 2, 17, 15, 0, Math.PI * 2);
      g.fillStyle = "#fffdf8";
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = COCOA;
      g.stroke();
      const left = Math.ceil(world.timer);
      g.font = "900 15px 'M PLUS Rounded 1c', system-ui, sans-serif";
      g.textAlign = "center";
      g.fillStyle = left <= 10 ? "#e2574c" : COCOA;
      g.fillText(String(left), W / 2, 22.5);
      // Who is who: the player's fighter on the left; on the right the pet itself, at the controls.
      const face = sprite(fighter, "idle");
      drawFace(face, { x: 0, y: 0, scale: 1 }, 20, 19);
      const mood = now < s.petUntil ? s.petMood : "calm";
      const pet = ready(moods[mood].img) ? moods[mood] : moods.calm;
      drawFace(pet.img, pet.place, W - 20, 19);
      g.font = "13px system-ui, sans-serif";
      g.textAlign = "center";
      g.fillText("🎮", W - 20, 46);
      outlined(`${t("fight.you")}・${say(mine.name)}`, 38, 45, { size: 10 });
      outlined(`${name}・${say(theirs.name)}`, W - 38, 45, { size: 10, align: "right" });
    }

    // ---------------------------------------------------------------- drawing: the things that fly

    function star(x, y, r, fill) {
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * i) / 4;
        const d = i % 2 ? r * 0.42 : r;
        g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
      }
      g.closePath();
      g.fillStyle = fill;
      g.fill();
      g.lineWidth = 1.6;
      g.strokeStyle = COCOA;
      g.stroke();
    }
    const ink = (fill, width = 2) => {
      g.fillStyle = fill;
      g.fill();
      g.lineWidth = width;
      g.strokeStyle = COCOA;
      g.stroke();
    };

    function drawShot(shot, now) {
      const x = shot.x;
      const y = FLOOR - shot.y;
      const spin = lively() ? now / 90 : 0;
      if (shot.wait > 0) {
        // A warning on the floor: something is about to come up here.
        g.save();
        g.globalAlpha = 0.5 + 0.4 * Math.sin(now / 50);
        g.beginPath();
        g.ellipse(x, FLOOR + 2, shot.box[0] / 2, 7, 0, 0, Math.PI * 2);
        g.fillStyle = "#7bd88f";
        g.fill();
        g.restore();
        outlined("!", x, FLOOR - 12, { size: 18, align: "center", fill: "#ffd86b", width: 4 });
        return;
      }
      g.save();
      g.translate(x, y);
      shot.tint ??= PARTY[Math.floor(Math.random() * PARTY.length)];
      switch (shot.look) {
        case "blob": {
          const wob = Math.sin(now / 60) * 2;
          g.beginPath();
          g.ellipse(0, 0, 12 + wob, 11 - wob, 0, 0, Math.PI * 2);
          ink("#fffdf8");
          break;
        }
        case "feather": {
          g.rotate(Math.sin(now / 220) * 0.5 + (shot.vx < 0 ? Math.PI : 0));
          g.beginPath();
          g.ellipse(0, 0, 17, 8, 0, 0, Math.PI * 2);
          ink("#2bb39a");
          g.beginPath();
          g.arc(6, 0, 4.5, 0, Math.PI * 2);
          g.fillStyle = "#2456b8";
          g.fill();
          g.beginPath();
          g.arc(6, 0, 2, 0, Math.PI * 2);
          g.fillStyle = "#ffd86b";
          g.fill();
          g.beginPath();
          g.moveTo(-22, 0);
          g.lineTo(2, 0);
          g.lineWidth = 1.5;
          g.stroke();
          break;
        }
        case "rain": {
          g.beginPath();
          g.moveTo(0, -14);
          g.quadraticCurveTo(8, 0, 0, 7);
          g.quadraticCurveTo(-8, 0, 0, -14);
          ink("#62b6e8");
          break;
        }
        case "pizza": {
          g.rotate(spin * 2);
          g.beginPath();
          g.arc(0, 0, 13, 0, Math.PI * 2);
          ink("#f2c879");
          g.beginPath();
          g.arc(0, 0, 9.5, 0, Math.PI * 2);
          g.fillStyle = "#e2574c";
          g.fill();
          g.fillStyle = "#fff3c4";
          for (const [px, py] of [[-4, -3], [4, 2], [-1, 5], [3, -5]]) {
            g.beginPath();
            g.arc(px, py, 2.2, 0, Math.PI * 2);
            g.fill();
          }
          break;
        }
        case "flame": {
          const [w, h] = shot.box;
          for (const [dx, tall, color] of [[-w * 0.28, 0.75, "#ff9d5c"], [w * 0.28, 0.85, "#ff9d5c"], [0, 1, "#ffd86b"]]) {
            const top = -h * tall * (0.85 + 0.15 * Math.sin(now / 40 + dx));
            g.beginPath();
            g.moveTo(dx - w * 0.3, 0);
            g.quadraticCurveTo(dx - w * 0.34, top * 0.5, dx, top);
            g.quadraticCurveTo(dx + w * 0.34, top * 0.5, dx + w * 0.3, 0);
            g.closePath();
            ink(color);
          }
          break;
        }
        case "soccer": {
          g.rotate(spin * 1.5);
          g.beginPath();
          g.arc(0, 0, 9.5, 0, Math.PI * 2);
          ink("#fffdf8");
          g.fillStyle = COCOA;
          for (let i = 0; i < 5; i++) {
            const a = (Math.PI * 2 * i) / 5;
            g.beginPath();
            g.arc(Math.cos(a) * 6, Math.sin(a) * 6, 2.3, 0, Math.PI * 2);
            g.fill();
          }
          g.beginPath();
          g.arc(0, 0, 2.8, 0, Math.PI * 2);
          g.fill();
          break;
        }
        case "confetti": {
          g.rotate(spin * 2);
          roundRect(-7, -7, 14, 14, 4);
          ink(shot.tint);
          break;
        }
        case "bun": {
          g.beginPath();
          g.ellipse(0, 1, 12, 10, 0, 0, Math.PI * 2);
          ink("#fffdf8");
          g.lineWidth = 1.5;
          for (const dx of [-4, 0, 4]) {
            g.beginPath();
            g.moveTo(dx, -8);
            g.quadraticCurveTo(dx * 1.6, -3, dx * 1.2, 1);
            g.stroke();
          }
          break;
        }
        case "bamboo": {
          const [w, h] = shot.box;
          const grown = h * clamp(shot.t * 9 - 4.4, 0.25, 1); // it shoots up in a blink once the warning ends
          const seg = 26;
          for (let up = 0; up < grown; up += seg) {
            roundRect(-w * 0.28, -Math.min(grown, up + seg), w * 0.56, Math.min(seg, grown - up), 5);
            ink("#7bc86c");
          }
          g.beginPath();
          g.moveTo(-w * 0.3, -grown);
          g.lineTo(0, -grown - 18);
          g.lineTo(w * 0.3, -grown);
          g.closePath();
          ink("#a8dd8e");
          break;
        }
        case "pepper": {
          g.rotate(spin);
          g.beginPath();
          g.ellipse(0, 0, 11, 9.5, 0, 0, Math.PI * 2);
          ink("#e2574c");
          g.beginPath();
          g.ellipse(0, -10, 3, 4, 0, 0, Math.PI * 2);
          ink("#5fae57", 1.5);
          break;
        }
        case "salsa": {
          g.beginPath();
          g.ellipse(0, 1, shot.box[0] / 2, 6, 0, 0, Math.PI * 2);
          ink("#e2574c");
          g.fillStyle = "#ffb199";
          for (const dx of [-12, 2, 13]) {
            const pop = (now / 180 + dx) % 1;
            g.beginPath();
            g.arc(dx, -2 - pop * 9, 2.5 * (1 - pop), 0, Math.PI * 2);
            g.fill();
          }
          break;
        }
        case "candy": {
          g.rotate(spin);
          for (const side of [-1, 1]) {
            g.beginPath();
            g.moveTo(side * 6, 0);
            g.lineTo(side * 14, -5);
            g.lineTo(side * 14, 5);
            g.closePath();
            ink(shot.tint, 1.5);
          }
          g.beginPath();
          g.arc(0, 0, 7.5, 0, Math.PI * 2);
          ink(shot.tint);
          break;
        }
        case "sand": {
          const way = Math.sign(shot.vx) || 1;
          g.globalAlpha = 0.9;
          g.beginPath();
          g.ellipse(0, 0, 15, 7, 0, 0, Math.PI * 2);
          ink("#ecd08f", 1.5);
          g.lineWidth = 2;
          g.strokeStyle = "#d9b77a";
          for (const dy of [-6, 0, 6]) {
            g.beginPath();
            g.moveTo(-way * 14, dy);
            g.lineTo(-way * (26 + ((now / 20 + dy * 3) % 10)), dy);
            g.stroke();
          }
          break;
        }
        case "dust":
        case "shock": {
          const grow = clamp(shot.t / 0.12, 0, 1);
          for (const side of [-1, 1]) {
            g.beginPath();
            g.arc(side * (14 + grow * shot.box[0] * 0.4), -6 - grow * 5, 7 + grow * 5, 0, Math.PI * 2);
            ink(shot.look === "dust" ? "#ecd08f" : "#fffdf8", 1.5);
          }
          break;
        }
        case "storm": {
          const [w, h] = shot.box;
          for (let i = 0; i < 4; i++) {
            const up = (h * (i + 0.5)) / 4;
            const sway = Math.sin(now / 70 + i * 1.7) * 7;
            g.beginPath();
            g.ellipse(sway, -up, (w / 2) * (0.6 + i * 0.16), h / 7, 0, 0, Math.PI * 2);
            ink(i % 2 ? "#ecd08f" : "#d9b77a", 1.5);
          }
          break;
        }
        case "bag": {
          roundRect(-11, -11, 22, 23, 7);
          ink("#d9b77a");
          g.beginPath();
          g.moveTo(-6, -11);
          g.lineTo(0, -18);
          g.lineTo(6, -11);
          g.closePath();
          ink("#c79a5b", 1.5);
          break;
        }
        default: {
          g.beginPath();
          g.arc(0, 0, shot.r || 10, 0, Math.PI * 2);
          ink("#fffdf8");
        }
      }
      g.restore();
    }

    // ---------------------------------------------------------------- drawing: a fighter and what it is doing

    function drawFighter(f, i, now) {
      const m = f.move;
      const since = m ? f.mt - m.startup : 0;
      const going = f.state === "attack" && m && since >= 0;
      let pose = "idle";
      let lean = 0;
      let wide = 1;
      let tall = 1;
      let lift = 0;
      let flat = false;
      if (f.state === "attack") {
        pose = m.kind === "self" ? "win" : "attack";
        if (m.kind === "strike") lean = f.facing * (f.key === "sweep" ? 0.3 : going && since < m.active ? 0.22 : 0.08);
        else if (m.kind === "dash" && going) {
          if (f.key === "d" && (f.kit === "carnival")) lean = (now / 40) % (Math.PI * 2);
          else if (m.low) lean = f.facing * 1.2;
          else if (m.untilLand) lean = f.facing * (f.vy > 0 ? -0.3 : 0.9);
          else if (m.vy) lean = f.facing * 0.2;
          else lean = f.facing * (m.vx > 200 ? 0.9 : 0.25);
          if (f.kit === "balloon" && f.key === "u") lean = (now / 50) % (Math.PI * 2);
        } else if (!going) {
          // Winding up: a little crouch before the move comes out.
          wide = 1.08;
          tall = 0.92;
        }
      } else if (f.state === "hurt") {
        pose = "hurt";
        lean = -f.facing * 0.2;
      } else if (f.state === "guard") {
        lean = -f.facing * 0.12;
        wide = 1.06;
        tall = 0.95;
      } else if (f.state === "fall" || (f.state === "ko" && f.y > 0)) {
        pose = "hurt";
        lean = -f.facing * clamp(0.5 + (340 - f.vy) / 400, 0.4, 1.4);
      } else if (f.state === "down" || f.state === "ko") {
        pose = "down";
        flat = true;
      } else if (f.state === "rise") {
        pose = "hurt";
        tall = 0.85;
        wide = 1.1;
      } else if (f.state === "win") {
        pose = "win";
        if (lively()) lift = Math.abs(Math.sin(now / 160)) * 14;
      } else if (f.state === "sulk") {
        pose = "hurt";
      } else if (f.state === "jump") {
        const rise = clamp(f.vy / 500, -1, 1);
        tall = 1 + 0.1 * Math.abs(rise);
        wide = 1 - 0.07 * Math.abs(rise);
        lean = clamp(f.vx / 300, -1, 1) * 0.18;
      } else if (f.crouch) {
        tall = 0.72;
        wide = 1.14;
      } else if (lively()) {
        // Standing or walking: a small waddle, and a breath when still.
        if (Math.abs(f.vx) > 1) {
          lift = Math.abs(Math.sin(now / 90)) * 3;
          lean = Math.sign(f.vx) * 0.06;
        } else tall = 1 + Math.sin(now / 420 + i) * 0.015;
      }
      if (world.phase === "ready" && lively()) tall *= 1 + Math.sin(now / 200 + i) * 0.02;

      // Its shadow stays on the floor.
      const high = clamp(f.y / 220, 0, 0.7);
      g.fillStyle = "rgba(90, 58, 44, 0.2)";
      g.beginPath();
      g.ellipse(f.x, FLOOR + 3, 34 * (1 - high), 7 * (1 - high), 0, 0, Math.PI * 2);
      g.fill();

      const img = sprite(f.kit, pose);
      const meta = manifest[f.kit] ?? { cx: 0.5, feet: 0.89 };
      const shake = f.state === "hurt" && lively() ? Math.sin(now / 14) * 2 : 0;
      g.save();
      if (f.state === "rise" && Math.floor(now / 60) % 2) g.globalAlpha = 0.55;
      if (flat) {
        // Lying on its back, away from the rival.
        g.translate(f.x, FLOOR - f.y - 32);
        g.rotate(-f.facing * (Math.PI / 2));
        g.translate(0, MID);
      } else {
        g.translate(f.x + shake, FLOOR - f.y - lift - MID);
        g.rotate(lean);
        g.translate(0, MID);
        g.scale(wide, tall);
      }
      if (ready(img)) g.drawImage(img, -meta.cx * SPRITE, -meta.feet * SPRITE, SPRITE, SPRITE);
      else {
        g.beginPath();
        g.arc(0, -MID, 30, 0, Math.PI * 2);
        ink("#fffdf8");
      }
      g.restore();
    }

    function drawStatus(f, now) {
      const cx = f.x;
      const cy = FLOOR - f.y - MID;
      if (f.shield > 0) {
        // A fan of peacock feathers held up around it.
        g.save();
        g.globalAlpha = f.shield < 0.5 ? 0.4 + 0.5 * Math.abs(Math.sin(now / 50)) : 0.92;
        for (let n = 0; n < 7; n++) {
          const a = -Math.PI / 2 + (n - 3) * 0.42;
          g.save();
          g.translate(cx + Math.cos(a) * 46, cy + Math.sin(a) * 46);
          g.rotate(a);
          g.beginPath();
          g.ellipse(0, 0, 13, 7, 0, 0, Math.PI * 2);
          ink("#2bb39a", 1.5);
          g.beginPath();
          g.arc(4, 0, 3.6, 0, Math.PI * 2);
          g.fillStyle = "#2456b8";
          g.fill();
          g.beginPath();
          g.arc(4, 0, 1.6, 0, Math.PI * 2);
          g.fillStyle = "#ffd86b";
          g.fill();
          g.restore();
        }
        g.restore();
      }
      if (f.wound) {
        // Wound up tight: a key turning over its head.
        g.save();
        g.translate(cx, cy - 56);
        g.scale(Math.cos(now / 130), 1);
        g.lineWidth = 3;
        g.strokeStyle = COCOA;
        g.beginPath();
        g.arc(-6, 0, 5, 0, Math.PI * 2);
        g.arc(6, 0, 5, 0, Math.PI * 2);
        g.fillStyle = "#ffd86b";
        g.fill();
        g.stroke();
        g.restore();
      }
      if (f.slow > 0) {
        g.fillStyle = "#fffdf8";
        g.strokeStyle = COCOA;
        g.lineWidth = 1.5;
        for (const dx of [-14, 12]) {
          g.beginPath();
          g.ellipse(cx + dx, FLOOR + 1, 9, 4, 0, 0, Math.PI * 2);
          g.fill();
          g.stroke();
        }
      }
      if (f.floaty > 0 && f.state === "jump") {
        // Hanging under a little balloon.
        g.strokeStyle = COCOA;
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(cx - 8, cy - 40);
        g.lineTo(cx - 4, cy - 62);
        g.moveTo(cx + 8, cy - 40);
        g.lineTo(cx + 4, cy - 62);
        g.stroke();
        g.beginPath();
        g.ellipse(cx, cy - 76, 15, 17, 0, 0, Math.PI * 2);
        ink("#ef8354");
        g.beginPath();
        g.ellipse(cx, cy - 76, 6, 17, 0, 0, Math.PI * 2);
        g.fillStyle = "#ffd86b";
        g.fill();
      }
    }

    /** The drawn part of a move: what the still picture cannot show. */
    function drawMove(f, now) {
      const m = f.move;
      if (f.state !== "attack" || !m) return;
      const since = f.mt - m.startup;
      const cx = f.x;
      const cy = FLOOR - f.y - MID;
      const way = f.facing;
      const box = hitbox(f);
      const id = `${f.kit}.${f.key}`;
      g.save();
      g.lineCap = "round";
      if (m.kind === "strike") {
        if (box) {
          const fx = way > 0 ? box.x1 : box.x0;
          const fy = FLOOR - (box.y0 + box.y1) / 2;
          if (f.key === "p") {
            // A quick pat: a soft paw and two speed lines.
            g.beginPath();
            g.arc(fx - way * 6, fy, 8, 0, Math.PI * 2);
            ink("#fffdf8");
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(fx - way * 20, fy - 6);
            g.lineTo(fx - way * 32, fy - 6);
            g.moveTo(fx - way * 20, fy + 6);
            g.lineTo(fx - way * 30, fy + 6);
            g.stroke();
          } else {
            // A kick, a sweep, or a jumping attack: a crescent where the foot goes.
            const low = f.key === "sweep";
            const air = f.key === "air";
            g.translate(cx + way * (air ? 14 : 20), low ? FLOOR - 8 : air ? cy + 26 : cy + 6);
            g.scale(way, low ? 0.45 : 1);
            g.beginPath();
            g.arc(0, 0, air ? 30 : 44, air ? -0.2 : -1.0, air ? 1.5 : 0.7);
            g.lineWidth = 7;
            g.strokeStyle = COCOA;
            g.stroke();
            g.lineWidth = 4;
            g.strokeStyle = "#fffdf8";
            g.stroke();
          }
        }
        g.restore();
        return;
      }
      if (since < 0) {
        if (id === "rocket.u") {
          // The countdown before lift-off.
          outlined(String(3 - Math.min(2, Math.floor((f.mt / m.startup) * 3))), cx, cy - 52, { size: 22, align: "center", fill: "#ffd86b", width: 4 });
        }
        g.restore();
        return;
      }
      const flame = (x, y, angle, length) => {
        g.save();
        g.translate(x, y);
        g.rotate(angle);
        for (const [w, len, color] of [[13, length, "#ff9d5c"], [7, length * 0.6, "#ffd86b"]]) {
          const flick = len * (0.8 + 0.2 * Math.sin(now / 25));
          g.beginPath();
          g.moveTo(0, -w);
          g.quadraticCurveTo(flick * 0.6, -w * 0.6, flick, 0);
          g.quadraticCurveTo(flick * 0.6, w * 0.6, 0, w);
          g.closePath();
          ink(color, 1.5);
        }
        g.restore();
      };
      const lines = (dx, dy, n = 3) => {
        g.lineWidth = 2.5;
        g.strokeStyle = "#fffdf8";
        for (let k = 0; k < n; k++) {
          const off = (k - (n - 1) / 2) * 14;
          g.beginPath();
          g.moveTo(cx - dx * 30 + (dy ? off : 0), cy - dy * 34 + (dx ? off : 0));
          g.lineTo(cx - dx * 56 + (dy ? off : 0), cy - dy * 60 + (dx ? off : 0));
          g.stroke();
        }
      };
      if (m.kind === "dash" && box) {
        if (id === "rocket.s" || id === "rocket.u") flame(cx - way * 30, cy, way > 0 ? Math.PI : 0, id === "rocket.u" ? 70 : 44);
        else if (id === "rocket.d") flame(cx, cy + 34, Math.PI / 2, 40);
        else if (m.spring) {
          // A cuckoo on a spring pops out, as far as the hit reaches.
          const flurry = f.key === "u";
          const reach = Math.abs((way > 0 ? box.x1 : box.x0) - cx) * (flurry ? 0.55 + 0.45 * Math.abs(Math.sin(since * 28)) : 1);
          const fy = cy - 2;
          g.lineWidth = 3;
          g.strokeStyle = COCOA;
          g.beginPath();
          g.moveTo(cx + way * 20, fy);
          const coils = 9;
          for (let c = 1; c <= coils; c++) g.lineTo(cx + way * (20 + ((reach - 32) * c) / coils), fy + (c % 2 ? -6 : 6));
          g.stroke();
          const bx = cx + way * (reach - 8);
          g.beginPath();
          g.moveTo(bx + way * 8, fy - 4);
          g.lineTo(bx + way * 18, fy);
          g.lineTo(bx + way * 8, fy + 4);
          g.closePath();
          ink("#ff9d5c", 1.5);
          g.beginPath();
          g.arc(bx, fy, 10, 0, Math.PI * 2);
          ink("#ffd86b");
          g.beginPath();
          g.arc(bx + way * 3, fy - 3, 1.8, 0, Math.PI * 2);
          g.fillStyle = COCOA;
          g.fill();
        } else if (id === "pizza.d") {
          // A rolling pin swung all the way round.
          const a = -Math.PI / 2 + way * (since / m.time) * Math.PI * 2.2;
          g.translate(cx, cy + 14);
          g.rotate(a);
          roundRect(26, -5, 44, 10, 5);
          ink("#d9a066");
          roundRect(18, -2.5, 10, 5, 2);
          ink("#b9783f", 1.5);
          roundRect(68, -2.5, 10, 5, 2);
          ink("#b9783f", 1.5);
        } else if (id === "carnival.d" || id === "balloon.u") {
          // A whirl of feathers (or hot air) around it.
          for (let n = 0; n < 6; n++) {
            const a = now / 70 + (Math.PI * 2 * n) / 6;
            g.beginPath();
            g.ellipse(cx + Math.cos(a) * 42, cy + Math.sin(a) * (id === "balloon.u" ? 44 : 20), 9, 4.5, a + Math.PI / 2, 0, Math.PI * 2);
            ink(id === "balloon.u" ? (n % 2 ? "#ff9d5c" : "#ffd86b") : PARTY[n % PARTY.length], 1.5);
          }
        } else if (id === "mochi.u") {
          // A flurry of pats.
          for (let n = 0; n < 3; n++) {
            const a = now / 30 + n * 2.1;
            g.beginPath();
            g.arc(cx + way * (34 + 8 * Math.sin(a)), cy - 6 + 16 * Math.cos(a * 1.3), 7, 0, Math.PI * 2);
            ink("#fffdf8");
          }
        } else if (m.untilLand) {
          if (f.vy < 0) lines(0, 1);
        } else lines(way, 0, m.low ? 2 : 3);
      } else if (m.kind === "self") {
        if (m.heal) {
          // Munching bamboo: leaves drift up.
          for (let n = 0; n < 4; n++) {
            const up = (now / 600 + n / 4) % 1;
            g.save();
            g.globalAlpha = 1 - up;
            g.translate(cx + (n - 1.5) * 16, cy + 10 - up * 60);
            g.rotate(0.6);
            g.beginPath();
            g.ellipse(0, 0, 8, 3.5, 0, 0, Math.PI * 2);
            ink("#7bc86c", 1.5);
            g.restore();
          }
        } else if (m.wind) {
          outlined("カチカチ", cx, cy - 52 - Math.sin(now / 60) * 3, { size: 11, align: "center", fill: "#ffd86b" });
        }
      }
      g.restore();
    }

    function drawSparks(dt) {
      for (const spark of s.sparks) {
        spark.life -= dt;
        const p = 1 - spark.life / spark.span;
        g.save();
        g.globalAlpha = clamp(spark.life / (spark.span * 0.5), 0, 1);
        if (spark.kind === "hit") {
          star(spark.x, spark.y, spark.r * (0.6 + p * 0.9), spark.color);
          for (let n = 0; n < 5; n++) {
            const a = spark.turn + (Math.PI * 2 * n) / 5;
            star(spark.x + Math.cos(a) * spark.r * (1 + p * 1.6), spark.y + Math.sin(a) * spark.r * (1 + p * 1.6), 3.5, "#fffdf8");
          }
        } else if (spark.kind === "guard") {
          g.beginPath();
          g.arc(spark.x, spark.y, 8 + p * 16, 0, Math.PI * 2);
          g.lineWidth = 4;
          g.strokeStyle = "#8fd3f4";
          g.stroke();
        } else {
          // puff
          for (const side of [-1, 1]) {
            g.beginPath();
            g.arc(spark.x + side * (8 + p * 22), spark.y - p * 8, 5 + p * 5, 0, Math.PI * 2);
            g.fillStyle = spark.color;
            g.fill();
          }
        }
        g.restore();
      }
      s.sparks = s.sparks.filter((spark) => spark.life > 0);
      for (const text of s.texts) {
        text.life -= dt;
        text.y -= 26 * dt;
        g.save();
        g.globalAlpha = clamp(text.life / 0.4, 0, 1);
        outlined(text.text, clamp(text.x, 44, W - 44), text.y, { size: text.size ?? 12, align: "center", fill: text.color ?? "#fff3a0" });
        g.restore();
      }
      s.texts = s.texts.filter((text) => text.life > 0);
    }

    function drawBanner(dt) {
      const banner = s.banner;
      if (!banner) return;
      banner.life -= dt;
      if (banner.life <= 0) {
        s.banner = null;
        return;
      }
      const slide = clamp((banner.span - banner.life) / 0.14, 0, 1);
      const out = clamp(banner.life / 0.2, 0, 1);
      g.save();
      g.globalAlpha = out;
      g.translate((banner.who ? 1 : -1) * (1 - slide) * W, 0);
      g.fillStyle = banner.color;
      g.fillRect(0, 62, W, 34);
      g.fillStyle = COCOA;
      g.fillRect(0, 60, W, 3);
      g.fillRect(0, 95, W, 3);
      outlined(`★ ${banner.text} ★`, W / 2, 85, { size: 17, align: "center", fill: "#fffdf8", width: 4 });
      g.restore();
    }

    function render(now, dt) {
      g.save();
      if (s.shake > 0 && lively()) {
        s.shake -= dt;
        g.translate(Math.sin(now / 12) * 3, Math.cos(now / 9) * 2);
      }
      drawStage();
      const order = world.fighters[0].state === "attack" ? [1, 0] : [0, 1];
      for (const i of order) drawStatus(world.fighters[i], now);
      for (const i of order) drawFighter(world.fighters[i], i, now);
      for (const i of order) drawMove(world.fighters[i], now);
      for (const shot of world.shots) drawShot(shot, now);
      drawSparks(dt);
      g.restore();
      if (s.flash > 0) {
        s.flash -= dt;
        g.fillStyle = `rgba(255, 253, 248, ${clamp(s.flash / 0.3, 0, 0.7)})`;
        g.fillRect(0, 0, W, H);
      }
      drawHud(now, dt);
      drawBanner(dt);
    }

    // ---------------------------------------------------------------- what happens → sound, sparks, words

    function react(event) {
      const f = event.who === undefined ? null : world.fighters[event.who];
      switch (event.type) {
        case "fight":
          call(t("fight.go"), 600, false);
          play("go");
          break;
        case "round":
          call(t("fight.round", { n: event.round }), 1100);
          play("count");
          message.textContent = t("fight.keysShort");
          break;
        case "swing":
          play("swish", { volume: 0.6 });
          break;
        case "hit":
          s.sparks.push({ kind: "hit", x: event.x, y: FLOOR - event.y, r: event.heavy ? 13 : 8, life: 0.28, span: 0.28, color: event.heavy ? "#ffd86b" : "#fff3a0", turn: Math.random() * 6 });
          if (event.heavy) {
            s.texts.push({ text: lang() === "en" ? "Pow!" : "ぽかっ！", x: event.x, y: FLOOR - event.y - 18, life: 0.6 });
            s.shake = 0.16;
            petFeels(event.who === 0 ? "happy" : "sad");
          }
          play(event.heavy ? "bighit" : "hit");
          break;
        case "guard":
          s.sparks.push({ kind: "guard", x: event.x, y: FLOOR - event.y, life: 0.22, span: 0.22 });
          play("block");
          break;
        case "special":
          s.texts.push({ text: say(event.name), x: f.x, y: FLOOR - f.y - 86, life: 1.1, size: 13, color: event.who ? "#ffe9a8" : "#fffdf8" });
          play("special");
          break;
        case "super":
          s.banner = { text: say(event.name), who: event.who, life: 1.3, span: 1.3, color: kitOf(f.kit).color };
          if (lively()) {
            s.freeze = 0.38;
            s.flash = 0.3;
          }
          play("superfx");
          message.textContent = event.who ? t("fight.petSuper", { name, move: say(event.name) }) : t("fight.yourSuper", { move: say(event.name) });
          if (event.who) petFeels("excited", 1500);
          break;
        case "self":
          play("candy", { volume: 0.7 });
          break;
        case "thud":
          s.sparks.push({ kind: "puff", x: event.x, y: FLOOR, life: 0.3, span: 0.3, color: "rgba(255, 253, 248, 0.85)" });
          play("pon", { volume: 0.7 });
          break;
        case "pop":
          s.sparks.push({ kind: "puff", x: event.x, y: FLOOR - event.y, life: 0.22, span: 0.22, color: "rgba(255, 253, 248, 0.9)" });
          play("shake");
          break;
        case "ko":
          call(t("fight.ko"), 1500, false);
          s.slow = 0.9;
          s.shake = 0.3;
          play("ko");
          break;
        case "timeup":
          call(t("fight.timeup"), 1500);
          play("finish");
          break;
        case "roundEnd":
          message.textContent = event.winner === null ? t("fight.roundDraw", { n: event.round }) : event.winner === 0 ? t("fight.roundYou", { n: event.round }) : t("fight.roundPet", { n: event.round, name });
          petFeels(event.winner === 1 ? "happy" : event.winner === 0 ? "sad" : "calm", 2400);
          break;
        default:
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
          const hurry = auto && world.round < auto.until ? auto.speed : 1;
          if (s.freeze > 0 && hurry === 1) s.freeze -= real;
          else {
            const dt = real * (s.slow > 0 && hurry === 1 ? 0.35 : 1);
            s.slow = Math.max(0, s.slow - real);
            for (let n = 0; n < hurry && !world.over; n++) {
              const held = auto ? pilot(world, 0, auto.mind, dt) : controls.read();
              for (const event of step(world, dt, [held, pilot(world, 1, mind, dt)])) react(event);
            }
            controls.superReady(world.fighters[0].gauge >= 100);
            if (world.over) {
              s.running = false;
              finished?.();
            }
          }
        }
        render(now, real);
      }
      raf = requestAnimationFrame(frame);
    }
    cleanup = () => {
      cancelAnimationFrame(raf);
      controls.off();
    };
    raf = requestAnimationFrame(frame);

    // The pet shows its pick, then the first round starts.
    overlay.classList.add("dim");
    const versus = el("div", "star-result fight-vs");
    versus.append(
      el("p", "", `${t("fight.you")}: ${mine.country.flag} ${say(mine.name)}`),
      el("p", "big-score", "VS"),
      el("p", "", `${name} 🎮: ${theirs.country.flag} ${say(theirs.name)}`),
      el("p", "stamp-text", t("fight.stage", { country: say(theirs.country.name) })),
    );
    overlay.replaceChildren(versus);
    play("select");
    await wait(1700, signal);
    overlay.classList.remove("dim");
    call(t("fight.round", { n: 1 }), 1100);
    play("count");
    message.textContent = t("fight.keysShort");

    await new Promise((resolve, reject) => {
      finished = resolve;
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      last = performance.now();
      s.running = true;
    });

    // The match is over: the keys go back to the page (so the next button can be pressed with them).
    controls.off();
    legend.hidden = true;
    controls.box.hidden = true;
    const won = world.winner === 0;
    const draw = world.winner === null;
    await wait(500, signal);
    play(won ? "win" : draw ? "tie" : "lose");
    overlay.classList.add("dim");
    const result = el("div", "star-result");
    result.append(
      el("p", "stamp-text", won ? t("fight.win") : draw ? t("fight.draw") : t("fight.lose", { name })),
      el("p", "big-score", `${world.wins[0]} - ${world.wins[1]}`),
      el("p", "", `${say(mine.name)} vs ${say(theirs.name)}`),
    );
    s.call += 1;
    overlay.replaceChildren(result);
    message.textContent = won ? t("fight.winLine") : draw ? t("fight.drawLine") : t("fight.loseLine", { name });
    await nextButton(buttons, t("star.toRewards"), signal);
    return { level, fighter, rival, won, rounds: world.wins[0], lost: world.wins[1] };
  } catch (error) {
    if (signal.aborted) return null;
    throw error;
  } finally {
    cleanup();
  }
}
