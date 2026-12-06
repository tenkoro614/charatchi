// Builds marketing/assets/tiktok-layers-<lang>.mp4 (1080×1920, about 26 s, with sound): ten pull-backs in a row,
// each quicker than the one before, out through worlds that are each drawn in their own style and mood.
//    0. The game (the real home screen), a little way back from full screen so all of it is in the phone-safe column.
//    1. Eerie: a dark bedroom. The game is on the phone of a hooded someone seen from behind.
//    2. Loud: a comic. The bedroom is on television, and three monsters on a sofa laugh at it.
//    3. Cute: a pink room of round kittens. The comic is on a tablet one of them pats.
//    4. Dark red: a cinema. The cats' room is the film; the audience has popcorn.
//    5. Underwater: an octopus holds the cinema up on a phone in a waterproof case, among fish and bubbles.
//    6. 8-bit: an arcade cabinet in an old video game, all squares, watched by a pixel hero and two slimes.
//    7. Hushed: a museum. All of that is a painting in a gold frame, with visitors behind a rope.
//    8. Space: a monitor on a space station, held by a floating astronaut.
//    9. Winter: it is all inside a snow globe on a windowsill, and a child in a bobble hat looks in.
//   10. Mochi's bright room: all of it was on Mochi's phone. Mochi turns round, eats all ten worlds as photos, and
//       evolves with something from most of them: the night as a cape, cat ears and tail, the propeller hat, 3D
//       glasses, a fish friend, the 8-bit heart, a planet's ring, a winter scarf.
// Usage: node scripts/make-layers-video.mjs [ja|en]   (or: ... [ja|en] still <seconds> <file.jpg> for one frame)
// The home screen is recorded from a throw-away copy of the game (no login, no AI keys) in headless Google Chrome;
// everything around it is drawn on a canvas in the same browser. Needs ffmpeg and Chrome.
import path from "node:path";
import os from "node:os";
import fs from "node:fs/promises";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createApp } from "../server/app.mjs";
import { createLlm, DEFAULT_MODEL } from "../server/llm.mjs";
import { createFal } from "../server/fal.mjs";
import { createAuth } from "../server/auth.mjs";
import { renderSfx, renderMusic } from "../public/sound.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [lang = "ja"] = process.argv.slice(2);
if (!["ja", "en"].includes(lang)) throw new Error("usage: make-layers-video.mjs [ja|en]");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TEXT = {
  ja: {
    name: "モチ", title: "キャラっち", url: "charatchi.web.app",
    laugh: ["ギャハハ！", "ウケる〜"], meow: "にゃ",
    ask: ["10の せかいを たべて", "しんかした！", "きみは なにを あげる？"],
  },
  en: {
    name: "Mochi", title: "Charatchi", url: "charatchi.web.app",
    laugh: ["HA HA HA!", "LOL"], meow: "meow",
    ask: ["It ate 10 worlds", "and evolved!", "What will you feed it?"],
  },
}[lang];

const W = 1080, H = 1920, FPS = 30, RATE = 44100;
const VIEW = { width: 450, height: 800, scale: 2.4 }; // 450 × 2.4 = 1080
// The ten pull-backs: each is quicker than the one before, with less time to look round between them, so that the
// last few come one on top of another.
const FIRST = 1.8; // seconds of the home screen before the first
const SEGS = [];
for (let k = 0, at = FIRST; k < 10; k++) {
  const dur = 1.5 * 0.82 ** k;
  SEGS.push({ at, dur });
  at += dur + 1.25 * 0.74 ** k;
}
const ARRIVALS = SEGS.map((seg) => seg.at + seg.dur);
const LANDED = ARRIVALS[ARRIVALS.length - 1]; // in Mochi's room
const FLIP_AT = LANDED + 0.8; // Mochi turns round
const FLIP = 0.4;
const EAT_AT = FLIP_AT + 0.5; // the ten worlds come out as photos
const EATS = Array.from({ length: 10 }, (_, i) => EAT_AT + 0.55 + i * 0.2); // and go in, one after another
const EVOLVE_AT = EATS[EATS.length - 1] + 1.1; // full of worlds, it becomes something new
const TRAITS = 8, TRAITS_AT = EVOLVE_AT + 0.35, TRAIT_STEP = 0.13; // what it took from the worlds pops on, one by one
const ASK_AT = TRAITS_AT + TRAITS * TRAIT_STEP + 0.5;
const TOTAL = Math.ceil(ASK_AT + 5);
const GAME_SECONDS = 6; // how much of the home screen is recorded (it loops)
const TAPS = [0.9, 3.4]; // when the pretend player pats the pet

/** How many worlds out the camera is at time t: 0 is the game full screen, 1 the bedroom, and so on. */
function depth(t, SEGS) {
  for (let i = 0; i < SEGS.length; i++) {
    const { at, dur } = SEGS[i];
    if (t <= at) return i;
    if (t < at + dur) {
      const p = (t - at) / dur;
      return i + (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
    }
  }
  return SEGS.length;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "charatchi-layers-"));
const children = [];
let server = null;
const cleanup = async () => {
  for (const child of children) child.kill();
  server?.closeAllConnections?.();
  await new Promise((resolve) => (server ? server.close(resolve) : resolve()));
  await fs.rm(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
};

// ------------------------------------------------------------------ the game and the browser

const port = 4500 + (process.pid % 50);
const origin = `http://127.0.0.1:${port}`;

async function startGame() {
  // The pet's afternoon, whatever the time is here.
  const at = new Date();
  at.setHours(14, 0, 0, 0);
  const offset = at.getTime() - Date.now();
  const dataDir = path.join(tmp, "data");
  const app = createApp({
    config: { dataDir, turbo: false, loopbackOnly: true },
    llm: createLlm({ apiKey: "", model: DEFAULT_MODEL }), // the home screen needs no AI
    fal: createFal({ key: "" }),
    auth: await createAuth({ firebase: null, dataDir, env: {} }),
    now: () => Date.now() + offset,
    log: { info() {}, warn: console.warn, error: console.error },
  });
  await app.loadAll();
  server = app.server;
  await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));
  const response = await fetch(`${origin}/api/pet`, {
    method: "POST", headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify({ name: TEXT.name, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }),
  });
  if (!response.ok) throw new Error(`could not make the pet: ${response.status}`);
}

/** A minimal Chrome DevTools Protocol client over Node's built-in WebSocket. */
async function startBrowser(debugPort) {
  const chrome = spawn(CHROME, [
    "--headless=new", `--remote-debugging-port=${debugPort}`, `--user-data-dir=${path.join(tmp, "chrome")}`, "--hide-scrollbars", "--mute-audio",
    "--no-first-run", "--no-default-browser-check", `--window-size=${VIEW.width},${VIEW.height}`, "about:blank",
  ], { stdio: "ignore" });
  children.push(chrome);
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200);
    try {
      target = (await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json()).find((page) => page.type === "page");
    } catch {
      /* not up yet */
    }
  }
  if (!target) throw new Error("Google Chrome did not start");
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let nextId = 0;
  const pending = new Map();
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id === undefined) return;
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  const shot = async (quality) => Buffer.from((await send("Page.captureScreenshot", { format: "jpeg", quality })).data, "base64");
  return { send, evaluate, shot };
}

/** A few seconds of the real home screen, with the pet patted twice: [{ at, data }], at in seconds. */
async function recordGame(page) {
  await page.send("Emulation.setDeviceMetricsOverride", { width: VIEW.width, height: VIEW.height, deviceScaleFactor: VIEW.scale, mobile: true });
  await page.send("Page.addScriptToEvaluateOnNewDocument", { source: `localStorage.setItem("charatchi-language", ${JSON.stringify(lang)});` });
  await page.send("Page.navigate", { url: origin });
  await sleep(4000);
  const frames = [];
  const taps = [...TAPS];
  const began = Date.now();
  for (;;) {
    const at = (Date.now() - began) / 1000;
    if (at >= GAME_SECONDS) break;
    if (taps.length && at >= taps[0]) {
      taps.shift();
      await page.evaluate(`document.getElementById("character").click()`);
    }
    frames.push({ at, data: await page.shot(88) });
  }
  return frames;
}

// ------------------------------------------------------------------ the picture (runs in the browser)

function scene({ W, H, SEGS, TEXT, TIMES, GAME_SECONDS, depthSource }) {
  const depth = new Function(`return ${depthSource}`)();
  document.documentElement.style.background = "#000";
  document.body.style.cssText = "margin:0;overflow:hidden;background:#000";
  document.body.innerHTML = "";
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  canvas.style.display = "block";
  document.body.append(canvas);
  const c = canvas.getContext("2d");
  const FONT = "'Hiragino Maru Gothic ProN', 'Hiragino Sans', sans-serif";
  const MONO = "'Menlo', monospace";
  const COCOA = "#5a3a2c";
  const TAU = Math.PI * 2;
  // Phones taller than 9:16 (an iPhone 15 is 19.5:9) fill the screen by cutting about 100 px off each side, and the
  // apps lay their buttons over the right edge and their caption over the bottom. So everything the story needs sits
  // in a column 800 px wide in the middle and above about y = 1500; only background art runs to the edges.
  const SAFE = { x: 140, w: 800 };
  // The first picture: the home screen a little way back from full screen, on the game's own paper, so that all of
  // it (the logo, the Send button, the three buttons at the bottom) is in that column.
  const OPENING = { w: 760, cx: 540, cy: 820, paper: "#f0d9c0" };
  const rnd = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const round = (x, y, w, h, r) => {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
  };
  const oval = (x, y, rx, ry, rot = 0) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot, 0, TAU);
  };
  let frame = 0; // the frame being drawn, for things that flicker
  let outerK = 1, outerQ = 1; // the world the camera is pulling back into, and how far it has come

  const game = [];
  const images = {};
  const load = (url) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });
  window.addFrame = async (at, url) => game.push({ at, image: await load(url) });
  window.addImage = async (name, url) => Boolean((images[name] = await load(url)));
  const gameFrame = (t) => {
    const at = t % GAME_SECONDS;
    let found = game[0];
    for (const shot of game) if (shot.at <= at) found = shot;
    return found.image;
  };

  // A spare canvas: a shadow is drawn on it alone, so light can be laid on the shadow and nowhere else.
  const spare = document.createElement("canvas");
  spare.width = W;
  spare.height = H;
  const s = spare.getContext("2d");
  /** Draws a shadow with `paint(s)`, lights it from (lx, ly) in `glow`, and puts it on the picture with a lit edge. */
  function shadow(paint, ink, glow, lx, ly, alpha) {
    s.setTransform(1, 0, 0, 1, 0, 0);
    s.globalCompositeOperation = "source-over";
    s.clearRect(0, 0, W, H);
    s.fillStyle = s.strokeStyle = ink;
    s.lineCap = s.lineJoin = "round";
    paint(s);
    s.globalCompositeOperation = "source-atop";
    const light = s.createRadialGradient(lx, ly, 200, lx, ly, 900);
    light.addColorStop(0, `rgba(${glow},0.5)`);
    light.addColorStop(0.5, `rgba(${glow},0.16)`);
    light.addColorStop(1, `rgba(${glow},0)`);
    s.fillStyle = light;
    s.fillRect(0, 0, W, H);
    c.save();
    c.globalAlpha = alpha;
    c.shadowColor = `rgba(${glow},0.55)`;
    c.shadowBlur = 26;
    c.drawImage(spare, 0, 0);
    c.restore();
  }
  /** Takes the colour out of what is drawn so far (inside the current clip) and tints it. */
  const tint = (colour, strength) => {
    c.globalAlpha = strength;
    c.globalCompositeOperation = "saturation";
    c.fillStyle = "#808080";
    c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = "multiply";
    c.fillStyle = colour;
    c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
  };

  /** 0 before `at`, then up past 1 and back over `span` seconds: something popping into place. */
  const popIn = (t, at, span = 0.35) => {
    const p = clamp((t - at) / span);
    return p === 0 ? 0 : 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2);
  };
  /** Draws `draw` grown by `s` about (x, y); nothing at all while s is 0. */
  const sprout = (s, x, y, draw) => {
    if (!s) return;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.translate(-x, -y);
    draw();
    c.restore();
  };
  /** A small round fish facing `dir` (1 right, −1 left). */
  const fish = (x, y, size, dir, colour) => {
    c.save();
    c.translate(x, y);
    c.scale(dir, 1);
    c.fillStyle = colour;
    c.beginPath();
    c.moveTo(-size * 0.8, 0);
    c.lineTo(-size * 1.6, -size * 0.6);
    c.lineTo(-size * 1.6, size * 0.6);
    c.closePath();
    c.fill();
    oval(0, 0, size, size * 0.62);
    c.fill();
    c.fillStyle = "#1b1b1b";
    oval(size * 0.45, -size * 0.12, size * 0.13, size * 0.13);
    c.fill();
    c.restore();
  };

  // ---------------------------------------------------------------- world 1: a dark bedroom, flat shadows

  const bedroom = {
    radius: 22,
    screen: () => ({ cx: 540, cy: 758, w: 380, rot: 0 }),
    back() {
      const sky = c.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#1c2656");
      sky.addColorStop(1, "#0d1230");
      c.fillStyle = sky;
      c.fillRect(0, 0, W, H);
      c.fillStyle = "#1d2a5c"; // a window, a moon
      c.fillRect(70, 110, 250, 330);
      c.fillStyle = "#e9ecff";
      oval(230, 200, 34, 34);
      c.fill();
      c.fillStyle = "#1d2a5c";
      oval(246, 190, 30, 30);
      c.fill();
      c.strokeStyle = "#070a18";
      c.lineWidth = 14;
      c.strokeRect(70, 110, 250, 330);
      c.beginPath();
      c.moveTo(195, 110);
      c.lineTo(195, 440);
      c.moveTo(70, 275);
      c.lineTo(320, 275);
      c.stroke();
      c.fillStyle = "rgba(0,0,0,0.35)";
      c.fillRect(760, 0, 320, 620); // a wardrobe, or a door left open
      const halo = c.createRadialGradient(540, 758, 150, 540, 758, 760);
      halo.addColorStop(0, "rgba(255,226,190,0.42)");
      halo.addColorStop(1, "rgba(255,226,190,0)");
      c.fillStyle = halo;
      c.fillRect(0, 0, W, H);
      c.fillStyle = "#0b0b10"; // the phone
      round(330, 390, 420, 736, 50);
      c.fill();
    },
    front(t, alpha) {
      const sway = Math.sin(t * 0.7) * 7, breath = Math.sin(t * 1.3) * 5;
      shadow((g) => {
        g.beginPath();
        g.ellipse(540 + sway, 1990 + breath, 600, 350, 0, 0, TAU);
        g.fill();
        g.beginPath();
        g.ellipse(540 + sway, 1420 + breath, 196, 214, 0, 0, TAU); // a hood
        g.fill();
        for (const side of [-1, 1]) {
          g.lineWidth = 100;
          g.beginPath();
          g.moveTo(540 + side * 640, 1560 + breath);
          g.quadraticCurveTo(540 + side * 500, 1185, 540 + side * 232, 1050);
          g.stroke();
          g.beginPath();
          g.arc(540 + side * 232, 1050, 62, 0, TAU);
          g.fill();
          g.lineWidth = 38;
          g.beginPath();
          g.moveTo(540 + side * 225, 1035);
          g.lineTo(540 + side * 150, 985);
          g.stroke();
        }
      }, "#05050c", "255,226,190", 540, 878, alpha);
    },
  };

  // ---------------------------------------------------------------- world 2: a loud comic, three monsters on a sofa

  const OUT = "#1b1b1b";
  /** Fill and outline in the comic's thick black line. */
  const inked = (fill, width = 12) => {
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = OUT;
    c.lineWidth = width;
    c.lineJoin = "round";
    c.stroke();
  };
  /** A spiky speech balloon with words in it. */
  const shout = (text, x, y, size, turn, beat) => {
    c.save();
    c.font = `900 ${size}px ${FONT}`;
    // The balloon's points reach 1.28 × w out and it beats up to 8 % bigger: all of it stays in the column.
    const reach = 1.28 * 1.08, room = (SAFE.w / 2 - 20) / reach;
    let w = c.measureText(text).width / 2 + 70;
    if (w > room) {
      size *= (room - 70) / (w - 70);
      c.font = `900 ${size}px ${FONT}`;
      w = room;
    }
    c.translate(Math.max(SAFE.x + 20 + w * reach, Math.min(SAFE.x + SAFE.w - 20 - w * reach, x)), y);
    c.rotate(turn);
    c.scale(beat, beat);
    const h = size * 0.95;
    c.beginPath();
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU, r = i % 2 ? 1 : 1.28;
      c[i ? "lineTo" : "moveTo"](Math.cos(a) * w * r, Math.sin(a) * h * r);
    }
    c.closePath();
    inked("#fff", 10);
    c.fillStyle = "#e63946";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, 0, 6);
    c.restore();
  };
  const comic = {
    radius: 34,
    screen: () => ({ cx: 540, cy: 720, w: 360, rot: 0.04 }),
    back(t) {
      c.fillStyle = "#ffd23f";
      c.fillRect(-W, -H, W * 3, H * 3);
      c.fillStyle = "#ffb703"; // rays bursting from the television
      for (let i = 0; i < 24; i += 2) {
        const a = (i / 24) * TAU + t * 0.15, b = ((i + 1) / 24) * TAU + t * 0.15;
        c.beginPath();
        c.moveTo(540, 720);
        c.lineTo(540 + Math.cos(a) * 2600, 720 + Math.sin(a) * 2600);
        c.lineTo(540 + Math.cos(b) * 2600, 720 + Math.sin(b) * 2600);
        c.fill();
      }
      c.fillStyle = "rgba(230,57,70,0.3)"; // printer's dots
      for (let y = 0; y < H; y += 44) {
        for (let x = (y / 44) % 2 ? 22 : 0; x < W; x += 44) {
          const far = Math.hypot(x - 540, y - 720) / 1300;
          oval(x, y, 3 + far * 13, 3 + far * 13);
          c.fill();
        }
      }
      // The television.
      c.save();
      c.translate(540, 720);
      c.rotate(0.04);
      c.lineCap = "round";
      c.strokeStyle = OUT;
      c.lineWidth = 12;
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(side * 40, -390);
        c.lineTo(side * 190, -620);
        c.stroke();
        oval(side * 190, -620, 24, 24);
        inked("#e63946");
        c.beginPath();
        c.moveTo(side * 170, 470);
        c.lineTo(side * 220, 560);
        c.stroke();
      }
      round(-250, -390, 500, 870, 60);
      inked("#fb5607", 14);
      for (let i = 0; i < 3; i++) {
        oval(-120 + i * 120, 410, 28, 28);
        inked(["#ffd23f", "#3a86ff", "#ffd23f"][i], 10);
      }
      round(-198, -338, 396, 676, 44);
      inked("#111", 10);
      c.restore();
    },
    filter(t, strength) {
      c.fillStyle = `rgba(0,0,0,${0.09 * strength})`; // the picture is printed too
      for (let y = 0; y < H; y += 40) {
        for (let x = (y / 40) % 2 ? 20 : 0; x < W; x += 40) {
          oval(x, y, 9, 9);
          c.fill();
        }
      }
    },
    front(t, alpha) {
      if (!alpha) return;
      c.save();
      c.globalAlpha = alpha;
      c.lineCap = "round";
      const laugh = (i) => -Math.abs(Math.sin(t * 9 + i * 1.3)) * 30; // they shake with laughing
      // The three of them (and their popcorn) a little smaller, drawn in to the middle of the sofa.
      c.save();
      c.translate(540, 1520);
      c.scale(0.8, 0.8);
      c.translate(-540, -1520);
      // Popcorn in the air.
      for (let i = 0; i < 12; i++) {
        const age = (t * 1.1 + rnd(i) * 3) % 1, x = 690 + (rnd(i + 5) - 0.5) * 420 * age, y = 1500 - Math.sin(age * Math.PI) * (300 + rnd(i + 9) * 260);
        oval(x, y, 20, 17, age * 9);
        inked("#fffbe6", 7);
      }
      // A green one with eyes on stalks.
      let y = 1400 + laugh(0);
      for (const side of [-1, 1]) {
        c.strokeStyle = OUT;
        c.lineWidth = 12;
        c.beginPath();
        c.moveTo(210 + side * 60, y - 120);
        c.quadraticCurveTo(210 + side * 100, y - 250, 210 + side * 84, y - 300);
        c.stroke();
        oval(210 + side * 84, y - 310, 40, 40);
        inked("#fff");
      }
      oval(210, y, 170, 170);
      inked("#7bd389");
      // A blue square one with a tuft.
      y = 1380 + laugh(1);
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.moveTo(450 + i * 36, y - 150);
        c.lineTo(468 + i * 36, y - 250 - (i % 2) * 40);
        c.lineTo(486 + i * 36, y - 150);
        inked("#ff006e", 9);
      }
      round(380, y - 160, 320, 330, 50);
      inked("#3a86ff");
      // A tall pink one in a hat with a propeller.
      y = 1330 + laugh(2);
      round(770, y - 210, 230, 420, 110);
      inked("#ff8fab");
      c.beginPath();
      c.arc(885, y - 180, 96, Math.PI, 0);
      c.closePath();
      inked("#ffd23f");
      c.save();
      c.translate(885, y - 290);
      c.scale(Math.cos(t * 14), 1);
      round(-90, -12, 180, 24, 12);
      inked("#e63946", 8);
      c.restore();
      // The popcorn, and the back of the sofa they sit on.
      c.beginPath();
      c.moveTo(600, 1440);
      c.lineTo(780, 1440);
      c.lineTo(750, 1640);
      c.lineTo(630, 1640);
      c.closePath();
      inked("#fff");
      c.fillStyle = "#e63946";
      for (let i = 0; i < 3; i++) c.fillRect(622 + i * 50, 1448, 22, 180);
      c.restore();
      round(-40, 1560, 1160, 500, 90);
      inked("#8338ec", 14);
      c.strokeStyle = "rgba(0,0,0,0.25)";
      c.lineWidth = 8;
      for (const x of [360, 720]) {
        c.beginPath();
        c.moveTo(x, 1600);
        c.lineTo(x, 1920);
        c.stroke();
      }
      const beat = 1 + Math.abs(Math.sin(t * 9)) * 0.08;
      shout(TEXT.laugh[0], 470, 240, 84, -0.14, beat);
      shout(TEXT.laugh[1], 850, 1130, 64, 0.12, 2.08 - beat);
      c.restore();
    },
  };

  // ---------------------------------------------------------------- world 3: a pink room full of kittens, soft and round

  const FUR = "#f7b267", STRIPE = "#e8964a";
  const CREAM = "#fff8ee", PINK = "#ffb3c7", LINE = "#8a5a44";
  /** Fill and outline in the kittens' soft brown line. */
  const soft = (fill, width = 9) => {
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = LINE;
    c.lineWidth = width;
    c.lineJoin = c.lineCap = "round";
    c.stroke();
  };
  const heart = (x, y, size, colour) => {
    c.fillStyle = colour;
    c.beginPath();
    c.moveTo(x, y + size * 0.9);
    c.bezierCurveTo(x - size * 1.5, y - size * 0.2, x - size * 0.6, y - size * 1.1, x, y - size * 0.35);
    c.bezierCurveTo(x + size * 0.6, y - size * 1.1, x + size * 1.5, y - size * 0.2, x, y + size * 0.9);
    c.fill();
  };
  /** A kitten's head: round, with small ears. With `look` (−1 to 1, which way the eyes turn) it has a face. */
  const kittenHead = (x, y, r, fur, t, look, patch) => {
    for (const side of [-1, 1]) {
      c.beginPath();
      c.moveTo(x + side * r * 0.3, y - r * 0.78);
      c.quadraticCurveTo(x + side * r * 0.86, y - r * 1.5, x + side * r * 0.95, y - r * 0.3);
      c.closePath();
      soft(side < 0 && patch ? patch : fur);
      c.beginPath();
      c.moveTo(x + side * r * 0.5, y - r * 0.8);
      c.quadraticCurveTo(x + side * r * 0.8, y - r * 1.2, x + side * r * 0.82, y - r * 0.55);
      c.closePath();
      c.fillStyle = PINK;
      c.fill();
    }
    oval(x, y, r, r * 0.88);
    soft(fur);
    if (patch) { // a patch of another colour over one ear
      c.save();
      oval(x, y, r - 5, r * 0.88 - 5);
      c.clip();
      oval(x - r * 0.62, y - r * 0.62, r * 0.6, r * 0.5);
      c.fillStyle = patch;
      c.fill();
      c.restore();
    }
    if (look === undefined) return;
    const blink = (t * 0.5 + x * 0.01) % 1 > 0.94 ? 0.12 : 1;
    for (const side of [-1, 1]) {
      const ex = x + side * r * 0.42 + look * r * 0.08, ey = y + r * 0.05;
      oval(ex, ey, r * 0.17, r * 0.22 * blink);
      c.fillStyle = "#3a2a2a";
      c.fill();
      if (blink === 1) { // the shine that makes an eye sweet
        c.fillStyle = "#fff";
        oval(ex + r * 0.06 + look * r * 0.03, ey - r * 0.09, r * 0.065, r * 0.065);
        c.fill();
        oval(ex - r * 0.06, ey + r * 0.08, r * 0.035, r * 0.035);
        c.fill();
      }
      oval(x + side * r * 0.66, y + r * 0.34, r * 0.17, r * 0.1);
      c.fillStyle = "rgba(255,140,170,0.55)";
      c.fill();
    }
    c.fillStyle = "#ff8fab"; // a nose, and a little mouth
    c.beginPath();
    c.moveTo(x + look * r * 0.08 - r * 0.07, y + r * 0.25);
    c.lineTo(x + look * r * 0.08 + r * 0.07, y + r * 0.25);
    c.lineTo(x + look * r * 0.08, y + r * 0.34);
    c.fill();
    c.strokeStyle = LINE;
    c.lineWidth = 6;
    c.beginPath();
    c.arc(x + look * r * 0.08 - r * 0.09, y + r * 0.36, r * 0.09, 0, Math.PI);
    c.arc(x + look * r * 0.08 + r * 0.09, y + r * 0.36, r * 0.09, 0, Math.PI);
    c.stroke();
  };
  const cats = {
    radius: 14,
    screen: () => ({ cx: 540, cy: 660, w: 340, rot: -0.04 }),
    back(t) {
      c.fillStyle = "#ffe6ee";
      c.fillRect(-W, -H, W * 3, H * 3);
      for (let i = 0; i < 40; i++) { // little hearts on the wallpaper
        heart((i % 5) * 230 + (Math.floor(i / 5) % 2) * 115 + 60, Math.floor(i / 5) * 160 + 70, 16, "rgba(255,170,195,0.55)");
      }
      for (let i = 0; i < 9; i++) { // a string of flags
        const x = i * 135, y = 40 + Math.sin((i / 8) * Math.PI) * 70;
        c.beginPath();
        c.moveTo(x - 50, y);
        c.lineTo(x + 50, y + 4);
        c.lineTo(x, y + 96);
        c.closePath();
        c.fillStyle = ["#ffd6a5", "#caffbf", "#bde0fe", "#ffc8dd"][i % 4];
        c.fill();
      }
      c.fillStyle = "#fff3d6"; // the floor, and a round rug
      c.fillRect(-W, 1160, W * 3, H * 2);
      c.fillStyle = "#ffd9e4";
      c.fillRect(-W, 1148, W * 3, 14);
      oval(540, 1640, 560, 330);
      c.fillStyle = "#d8f3dc";
      c.fill();
      c.strokeStyle = "#fff";
      c.lineWidth = 10;
      c.setLineDash([26, 22]);
      oval(540, 1640, 500, 280);
      c.stroke();
      c.setLineDash([]);
      oval(905, 1500, 58, 58); // a ball of wool
      soft("#bde0fe", 8);
      c.beginPath();
      c.arc(905, 1500, 34, 0.5, 2.7);
      c.stroke();
      // The tablet, leaning on a heart-shaped cushion.
      heart(540, 1010, 250, "#ff9ebb");
      c.save();
      c.translate(540, 660);
      c.rotate(-0.04);
      round(-196, -330, 392, 660, 34);
      soft("#fff");
      c.restore();
    },
    front(t, alpha) {
      if (!alpha) return;
      c.save();
      c.globalAlpha = alpha;
      const nod = (i) => Math.sin(t * 2 + i * 2) * 8;
      // A white kitten on the left, patting the screen with one paw.
      const pat = Math.max(0, Math.sin(t * 7)) * 34;
      oval(275, 1290, 135, 155);
      soft(CREAM);
      c.strokeStyle = LINE;
      c.lineWidth = 86;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(340, 1210);
      c.quadraticCurveTo(350, 1090, 345 + pat * 0.5, 940 - pat);
      c.stroke();
      c.strokeStyle = CREAM;
      c.lineWidth = 68;
      c.stroke();
      kittenHead(275, 1050 + nod(0), 130, CREAM, t, 0.9, "#c9c9d6");
      // A small grey one on the right, peeping.
      oval(815, 1300, 115, 135);
      soft("#b8b8c8");
      oval(815, 1340, 62, 74);
      c.fillStyle = CREAM;
      c.fill();
      kittenHead(810, 1090 + nod(1), 112, "#b8b8c8", t, -0.9);
      // The ginger one in the middle, from behind: all head, a round bottom, and a tail that curls.
      const wag = Math.sin(t * 3.2) * 0.25;
      c.save();
      c.translate(760, 1720);
      c.rotate(wag);
      c.strokeStyle = LINE;
      c.lineWidth = 88;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(190, -40, 250, -260, 120, -330);
      c.stroke();
      c.strokeStyle = FUR;
      c.lineWidth = 70;
      c.stroke();
      oval(120, -330, 35, 35);
      c.fillStyle = CREAM;
      c.fill();
      c.restore();
      oval(540, 1710, 290, 250);
      soft(FUR);
      c.strokeStyle = STRIPE;
      c.lineWidth = 22;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(470 - i * 14, 1620 + i * 70);
        c.quadraticCurveTo(540, 1595 + i * 70, 610 + i * 14, 1620 + i * 70);
        c.stroke();
      }
      const hy = 1370 + nod(2);
      kittenHead(540, hy, 240, FUR, t);
      c.strokeStyle = STRIPE;
      c.lineWidth = 22;
      for (let i = -1; i <= 1; i++) {
        c.beginPath();
        c.moveTo(540 + i * 62, hy - 190 + Math.abs(i) * 14);
        c.lineTo(540 + i * 56, hy - 110);
        c.stroke();
      }
      // Hearts drifting up, and what a kitten says.
      for (let i = 0; i < 7; i++) {
        const age = (t * 0.45 + rnd(i + 2)) % 1, x = 100 + rnd(i * 5) * 880 + Math.sin(age * 6 + i) * 30;
        c.globalAlpha = alpha * Math.sin(age * Math.PI);
        heart(x, 1250 - age * 700, 22 + rnd(i) * 22, i % 2 ? "#ff8fab" : "#ffc2d1");
      }
      const says = (text, x, y, at) => {
        const age = (t - at + 100) % 1.6;
        if (age > 0.9) return;
        c.save();
        c.globalAlpha = alpha * clamp((0.9 - age) * 4);
        c.font = `900 76px ${FONT}`;
        const half = c.measureText(text).width / 2 + 20; // the word and its white edge stay in the column
        c.translate(Math.max(SAFE.x + half, Math.min(SAFE.x + SAFE.w - half, x)), y - age * 60);
        c.rotate(-0.1);
        c.textAlign = "center";
        c.lineJoin = "round";
        c.lineWidth = 18;
        c.strokeStyle = "#fff";
        c.strokeText(text, 0, 0);
        c.fillStyle = "#ff6f91";
        c.fillText(text, 0, 0);
        c.restore();
      };
      says(TEXT.meow, 800, 860, 0.2);
      says(TEXT.meow, 280, 800, 1.0);
      c.restore();
    },
  };

  // ---------------------------------------------------------------- world 4: a cinema, red velvet in the dark

  const cinema = {
    radius: 4,
    screen: () => ({ cx: 540, cy: 690, w: 380, rot: 0 }),
    back(t) {
      const dark = c.createLinearGradient(0, 0, 0, H);
      dark.addColorStop(0, "#1c060b");
      dark.addColorStop(1, "#090204");
      c.fillStyle = dark;
      c.fillRect(-W, -H, W * 3, H * 3);
      const glow = c.createRadialGradient(540, 690, 200, 540, 690, 950); // the film lights the room
      glow.addColorStop(0, "rgba(255,236,214,0.3)");
      glow.addColorStop(1, "rgba(255,236,214,0)");
      c.fillStyle = glow;
      c.fillRect(0, 0, W, H);
      // Curtains drawn back to the sides, in folds.
      for (const side of [-1, 1]) {
        const edge = side < 0 ? -40 : W + 40, top = 540 + side * 235, foot = 540 + side * 430;
        const velvet = c.createLinearGradient(edge, 0, top, 0);
        velvet.addColorStop(0, "#4a0812");
        velvet.addColorStop(1, "#a3162b");
        c.fillStyle = velvet;
        c.beginPath();
        c.moveTo(edge, 0);
        c.lineTo(top, 0);
        c.quadraticCurveTo(540 + side * 270, 700, foot, 1260);
        c.lineTo(edge, 1260);
        c.closePath();
        c.fill();
        c.strokeStyle = "rgba(30,0,6,0.45)";
        c.lineWidth = 12;
        for (let f = 1; f < 5; f++) {
          c.beginPath();
          c.moveTo(edge + ((top - edge) * f) / 5, 0);
          c.quadraticCurveTo(edge + ((540 + side * 270 - edge) * f) / 5, 700, edge + ((foot - edge) * f) / 5, 1260);
          c.stroke();
        }
      }
      c.fillStyle = "#7d0f20"; // the pelmet, with a gold edge
      c.fillRect(-W, -H, W * 3, H + 110);
      for (let x = 0; x < W; x += 120) {
        c.beginPath();
        c.arc(x + 60, 110, 60, 0, Math.PI);
        c.fill();
      }
      c.strokeStyle = "#d4a442";
      c.lineWidth = 8;
      c.beginPath();
      for (let x = 0; x < W; x += 120) c.arc(x + 60, 110, 60, Math.PI, 0, true);
      c.stroke();
      c.fillStyle = "#050505"; // the black edge round the picture
      round(540 - 190 - 18, 690 - 338 - 18, 416, 712, 8);
      c.fill();
    },
    filter(t, strength) {
      c.fillStyle = `rgba(255,232,190,${(0.05 + 0.06 * rnd(frame)) * strength})`; // the film flickers
      c.fillRect(0, 0, W, H);
      c.fillStyle = `rgba(255,255,255,${0.3 * strength})`; // and is scratched
      for (let i = 0; i < 2; i++) if (rnd(frame * 3 + i) > 0.5) c.fillRect(rnd(frame + i * 7) * W, 0, 5, H);
    },
    front(t, alpha) {
      if (!alpha) return;
      // The audience, from behind, lit at the edges by the film: a big bow, a muncher, and a tub held up high.
      const munch = Math.abs(Math.sin(t * 8)) * 8;
      shadow((g) => {
        for (const [x, y, r] of [[300, 1290, 92], [540, 1250 - munch, 104], [790, 1290, 90]]) {
          g.beginPath();
          g.ellipse(x, y, r, r * 1.08, 0, 0, TAU);
          g.fill();
          g.beginPath();
          g.ellipse(x, y + r * 2.1, r * 1.9, r * 1.2, 0, 0, TAU);
          g.fill();
        }
        for (const side of [-1, 1]) { // a big bow, tied at one side of the head
          g.beginPath();
          g.ellipse(346 + side * 44, 1196, 46, 28, side * 0.45, 0, TAU);
          g.fill();
        }
        g.lineWidth = 46;
        g.beginPath();
        g.moveTo(820, 1400);
        g.quadraticCurveTo(820, 1260, 740, 1190);
        g.stroke();
      }, "#16040a", "255,236,214", 540, 690, alpha);
      c.save();
      c.globalAlpha = alpha;
      c.lineJoin = "round";
      for (let i = 0; i < 8; i++) { // popcorn jumping out of the tub
        const age = (t * 1.3 + rnd(i + 40)) % 1;
        oval(720 + (rnd(i + 3) - 0.5) * 160 * age, 1110 - Math.sin(age * Math.PI) * (120 + rnd(i) * 120), 15, 13, age * 8);
        c.fillStyle = "#fff4c7";
        c.fill();
      }
      c.beginPath(); // the tub
      c.moveTo(676, 1110);
      c.lineTo(776, 1110);
      c.lineTo(760, 1230);
      c.lineTo(692, 1230);
      c.closePath();
      c.fillStyle = "#fff";
      c.fill();
      c.fillStyle = "#e63946";
      for (let i = 0; i < 3; i++) c.fillRect(686 + i * 30, 1112, 14, 116);
      for (let i = 0; i < 6; i++) {
        oval(684 + i * 17, 1104 - (i % 2) * 10, 16, 14);
        c.fillStyle = "#fff4c7";
        c.fill();
      }
      for (let i = 0; i < 4; i++) { // the backs of the seats in front of them
        round(i * 290 - 70, 1420, 270, 600, 50);
        c.fillStyle = "#3a0710";
        c.fill();
        c.fillStyle = "rgba(255,200,200,0.12)";
        c.fillRect(i * 290 - 40, 1432, 210, 10);
      }
      c.restore();
    },
  };

  // ---------------------------------------------------------------- world 5: under the sea, an octopus with a phone

  const sea = {
    radius: 34,
    screen: () => ({ cx: 540, cy: 690, w: 360, rot: 0.05 }),
    back(t) {
      const water = c.createLinearGradient(0, 0, 0, H);
      water.addColorStop(0, "#38d6e0");
      water.addColorStop(0.45, "#0f7fa8");
      water.addColorStop(1, "#063a5e");
      c.fillStyle = water;
      c.fillRect(-W, -H, W * 3, H * 3);
      c.fillStyle = "rgba(255,255,255,0.08)"; // light from the surface
      for (let i = 0; i < 5; i++) {
        const x = 60 + i * 230 + Math.sin(t * 0.8 + i) * 40;
        c.beginPath();
        c.moveTo(x - 40, -10);
        c.lineTo(x + 50, -10);
        c.lineTo(x + 260, 1500);
        c.lineTo(x + 90, 1500);
        c.fill();
      }
      c.fillStyle = "#e8cf94"; // sand
      c.beginPath();
      c.moveTo(-W, 1600);
      for (let x = -40; x <= W + 40; x += 40) c.lineTo(x, 1580 + Math.sin(x * 0.012) * 26);
      c.lineTo(W * 2, H * 2);
      c.lineTo(-W, H * 2);
      c.fill();
      c.lineCap = c.lineJoin = "round"; // weed swaying at the sides
      for (const [x, h, colour] of [[50, 900, "#2a9d64"], [140, 620, "#3bb273"], [950, 760, "#2a9d64"], [1040, 1020, "#3bb273"]]) {
        c.strokeStyle = colour;
        c.lineWidth = 34;
        c.beginPath();
        c.moveTo(x, 1640);
        for (let k = 1; k <= 6; k++) c.lineTo(x + (Math.sin(t * 1.6 + k * 0.9 + x) * 26 * k) / 3, 1640 - (h * k) / 6);
        c.stroke();
      }
      for (let i = 0; i < 4; i++) { // fish going by
        const dir = i % 2 ? -1 : 1, x = (((t * (90 + i * 30) * dir + i * 400) % 1400) + 1400) % 1400 - 160;
        fish(x, 230 + i * 330, 26 + (i % 2) * 10, dir, ["#ffd166", "#ff8fab", "#8ecae6", "#ffb703"][i]);
      }
      c.save(); // the phone, in a waterproof case
      c.translate(540, 690);
      c.rotate(0.05);
      c.fillStyle = "#0b3d4f";
      round(-200, -346, 400, 692, 48);
      c.fill();
      c.strokeStyle = "#ffd166";
      c.lineWidth = 10;
      c.stroke();
      c.restore();
    },
    filter(t, strength) {
      c.strokeStyle = `rgba(255,255,255,${0.13 * strength})`; // ripples of light over the picture
      c.lineWidth = 10;
      for (let i = 0; i < 9; i++) {
        c.beginPath();
        for (let x = 0; x <= W; x += 60) c.lineTo(x, i * 220 + 60 + Math.sin(x * 0.01 + t * 2 + i) * 40);
        c.stroke();
      }
    },
    front(t, alpha) {
      if (!alpha) return;
      c.save();
      c.globalAlpha = alpha;
      const sway = Math.sin(t * 1.5) * 10;
      const arm = (a, b, d, e, width) => {
        c.lineCap = c.lineJoin = "round";
        c.beginPath();
        c.moveTo(...a);
        c.bezierCurveTo(...b, ...d, ...e);
        c.strokeStyle = "#b8473f";
        c.lineWidth = width + 16;
        c.stroke();
        c.strokeStyle = "#ff7f6e";
        c.lineWidth = width;
        c.stroke();
      };
      for (const side of [-1, 1]) { // legs curled on the sand
        arm([540 + side * 80, 1450], [540 + side * 160, 1600], [540 + side * 330, 1560], [540 + side * 300 + sway, 1480], 54);
        arm([540 + side * 40, 1470], [540 + side * 60, 1650], [540 + side * 200, 1700], [540 + side * 230, 1640], 50);
      }
      arm([420, 1300], [300, 1200], [300, 1020], [374 + sway * 0.3, 960], 56); // two arms up, holding the phone
      arm([660, 1300], [780, 1200], [790, 1000], [716 + sway * 0.3, 944], 56);
      const hx = 540 + sway * 0.4;
      oval(hx, 1270, 230, 255); // its head, from behind, with spots
      c.fillStyle = "#ff7f6e";
      c.fill();
      c.strokeStyle = "#b8473f";
      c.lineWidth = 12;
      c.stroke();
      c.fillStyle = "rgba(255,214,196,0.75)";
      for (const [x, y, r] of [[-90, -120, 34], [70, -160, 22], [110, -40, 30], [-40, -10, 18], [-120, 60, 22], [60, 90, 26]]) {
        oval(hx + x, 1270 + y, r, r);
        c.fill();
      }
      c.strokeStyle = "rgba(255,255,255,0.8)"; // bubbles
      c.lineWidth = 6;
      for (let i = 0; i < 8; i++) {
        const age = (t * 0.6 + rnd(i + 30)) % 1, r = 10 + rnd(i + 3) * 16;
        oval(400 + rnd(i) * 280 + Math.sin(age * 9 + i) * 20, 1000 - age * 800, r, r);
        c.stroke();
      }
      c.restore();
    },
  };

  // ---------------------------------------------------------------- world 6: an 8-bit game, all squares

  const PX = 8; // everything in this world sits on a grid of 8
  /** A picture made of squares: one letter of `rows` is one square, coloured by `palette` ("." is empty). */
  const sprite = (rows, palette, x, y, size) => {
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      if (ch === ".") return;
      c.fillStyle = palette[ch];
      c.fillRect(x + i * size, y + j * size, size, size);
    }));
  };
  const HERO = [ // seen from behind: hair, a red cape over a green tunic, boots
    "....hhhh....",
    "...hhhhhh...",
    "..hhhhhhhh..",
    "..hhhhhhhh..",
    "..shhhhhhs..",
    "...ssssss...",
    ".rrggggggrr.",
    "rrrggggggrrr",
    "rrrggggggrrr",
    "srrggggggrrs",
    "srrggggggrrs",
    ".rrbbbbbbrr.",
    "..rbb..bbr..",
    "..kkk..kkk..",
  ];
  const HERO_COLOURS = { h: "#8b4513", s: "#ffcc99", r: "#d62828", g: "#2a9d8f", b: "#264653", k: "#5c3a1e" };
  const SLIME = [
    "...oooo...",
    "..oooooo..",
    ".oowoowoo.",
    ".oowoowoo.",
    "oooooooooo",
    "oooooooooo",
  ];
  const HEART = [
    ".rr.rr.",
    "rrrrrrr",
    "rrrrrrr",
    ".rrrrr.",
    "..rrr..",
    "...r...",
  ];
  const pixels = {
    screen: () => ({ cx: 540, cy: 704, w: 352, rot: 0 }),
    back(t) {
      const tick = Math.floor(t * 4);
      c.fillStyle = "#0f0f23";
      c.fillRect(-W, -H, W * 3, H * 3);
      for (let i = 0; i < 70; i++) { // stars that blink on and off
        if ((tick + i) % 5 === 0) continue;
        c.fillStyle = ["#ffffff", "#ffd166", "#8ecae6"][i % 3];
        c.fillRect(Math.floor((rnd(i) * W) / 16) * 16, Math.floor((rnd(i + 99) * 1400) / 16) * 16, 16, 16);
      }
      for (let row = 0; row < 6; row++) { // the ground, in bricks
        for (let col = -1; col < 10; col++) {
          const x = col * 128 + (row % 2) * 64, y = 1536 + row * 64;
          c.fillStyle = row === 0 ? "#52b788" : "#9c6644";
          c.fillRect(x, y, 128, 64);
          c.fillStyle = row === 0 ? "#2d6a4f" : "#7f5539";
          c.fillRect(x, y + 56, 128, 8);
          c.fillRect(x + 120, y, 8, 64);
        }
      }
      // An arcade cabinet: a sign, the screen, a stick and two buttons.
      c.fillStyle = "#1d3557";
      c.fillRect(264, 216, 552, 1320);
      c.fillStyle = "#457b9d";
      c.fillRect(280, 232, 520, 1288);
      c.fillStyle = "#e63946";
      c.fillRect(296, 248, 488, 88);
      for (let i = 0; i < 7; i++) {
        c.fillStyle = (i + tick) % 2 ? "#ffd166" : "#ffffff";
        c.fillRect(328 + i * 64, 272, 40, 40);
      }
      c.fillStyle = "#0b132b";
      c.fillRect(340, 368, 400, 672);
      c.fillStyle = "#1d3557";
      c.fillRect(296, 1088, 488, 136);
      c.fillStyle = "#0b132b";
      c.fillRect(392, 1104, 24, 72);
      c.fillStyle = "#e63946";
      c.fillRect(376, 1088 - (tick % 2) * 8, 56, 40);
      c.fillStyle = "#ffd166";
      c.fillRect(560, 1128, 56, 56);
      c.fillStyle = "#06d6a0";
      c.fillRect(656, 1112, 56, 56);
      c.fillStyle = "#0b132b";
      c.fillRect(472, 1296, 136, 152);
      c.fillStyle = "#ffd166";
      c.fillRect(528, 1328, 24, 72);
      // Lives and coins, as every such game has.
      for (let i = 0; i < 3; i++) sprite(HEART, { r: i === 2 && tick % 2 ? "#5c1a1a" : "#ef233c" }, 160 + i * 72, 56, PX);
      for (let i = 0; i < 4; i++) {
        c.fillStyle = "#ffd166";
        c.fillRect(728 + i * 56, 56, 40, 48);
        c.fillStyle = "#b08900";
        c.fillRect(744 + i * 56, 64, 8, 32);
      }
    },
    filter(t, strength) {
      // The picture on the cabinet is in big squares too, however near or far it is.
      const m = c.getTransform();
      const xs = [m.e, m.a * W + m.e, m.c * H + m.e, m.a * W + m.c * H + m.e];
      const ys = [m.f, m.b * W + m.f, m.d * H + m.f, m.b * W + m.d * H + m.f];
      const block = (Math.max(...xs) - Math.min(...xs)) / (60 + (1 - strength) * 600);
      const x0 = Math.max(0, Math.floor(Math.min(...xs))), y0 = Math.max(0, Math.floor(Math.min(...ys)));
      const x1 = Math.min(W, Math.ceil(Math.max(...xs))), y1 = Math.min(H, Math.ceil(Math.max(...ys)));
      if (block < 1.5 || x1 <= x0 || y1 <= y0) return;
      small.width = Math.ceil((x1 - x0) / block);
      small.height = Math.ceil((y1 - y0) / block);
      sm.drawImage(canvas, x0, y0, x1 - x0, y1 - y0, 0, 0, small.width, small.height);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.imageSmoothingEnabled = false;
      c.drawImage(small, 0, 0, small.width, small.height, x0, y0, small.width * block, small.height * block);
      c.restore();
    },
    front(t, alpha) {
      if (!alpha) return;
      c.save();
      c.globalAlpha = alpha;
      const tick = Math.floor(t * 4);
      // Slimes have come to watch as well. They hop.
      for (const [x, phase, colours] of [[144, 0, { o: "#4cc9f0", w: "#0b132b" }], [736, 2, { o: "#f72585", w: "#0b132b" }]]) {
        sprite(SLIME, colours, x, 1400 - ((tick + phase) % 4 === 0 ? 64 : 0), 20);
      }
      // The hero, who has put down the sword to watch.
      sprite(HERO, HERO_COLOURS, 276, 1304 + (tick % 2) * 16, 44);
      c.restore();
    },
  };

  // ---------------------------------------------------------------- world 7: a museum, a painting in a gold frame

  const museum = {
    radius: 0,
    screen: () => ({ cx: 540, cy: 680, w: 360, rot: 0 }),
    back(t) {
      c.fillStyle = "#5a1824";
      c.fillRect(-W, -H, W * 3, H * 3);
      c.fillStyle = "rgba(255,214,170,0.07)"; // the pattern on the wallpaper
      for (let y = 40; y < 1300; y += 120) {
        for (let x = (y / 120) % 2 ? 60 : 0; x < W + 60; x += 120) {
          c.beginPath();
          c.moveTo(x, y - 30);
          c.lineTo(x + 20, y);
          c.lineTo(x, y + 30);
          c.lineTo(x - 20, y);
          c.fill();
        }
      }
      c.fillStyle = "#3a2216"; // wood panelling, then the floor
      c.fillRect(-W, 1290, W * 3, 300);
      c.strokeStyle = "rgba(255,214,170,0.16)";
      c.lineWidth = 6;
      for (let x = 30; x < W; x += 260) c.strokeRect(x, 1320, 220, 220);
      c.fillStyle = "#8a5a34";
      c.fillRect(-W, 1580, W * 3, H * 2);
      c.strokeStyle = "rgba(60,30,10,0.35)";
      c.lineWidth = 5;
      for (let x = -400; x < W + 400; x += 70) {
        c.beginPath();
        c.moveTo(x, 1580);
        c.lineTo(x + 340, H);
        c.stroke();
      }
      const lamp = c.createLinearGradient(0, 240, 0, 1150); // a light over the picture
      lamp.addColorStop(0, "rgba(255,226,160,0.3)");
      lamp.addColorStop(1, "rgba(255,226,160,0)");
      c.fillStyle = lamp;
      c.beginPath();
      c.moveTo(470, 250);
      c.lineTo(610, 250);
      c.lineTo(860, 1150);
      c.lineTo(220, 1150);
      c.fill();
      c.fillStyle = "#c9a23a";
      c.fillRect(530, 180, 20, 60);
      round(440, 230, 200, 26, 13);
      c.fill();
      const h = (360 * H) / W, top = 680 - h / 2; // the gilded frame
      const gold = c.createLinearGradient(0, top - 70, 0, top + h + 70);
      gold.addColorStop(0, "#f5d77a");
      gold.addColorStop(0.5, "#b8862b");
      gold.addColorStop(1, "#f0cd6a");
      c.fillStyle = gold;
      round(540 - 180 - 66, top - 66, 360 + 132, h + 132, 10);
      c.fill();
      c.strokeStyle = "#7a5414";
      c.lineWidth = 6;
      c.stroke();
      c.strokeStyle = "rgba(255,246,200,0.7)";
      c.lineWidth = 4;
      c.strokeRect(540 - 180 - 40, top - 40, 360 + 80, h + 80);
      c.strokeStyle = "#7a5414";
      c.lineWidth = 8;
      c.strokeRect(540 - 180 - 8, top - 8, 360 + 16, h + 16);
      for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        oval(540 + x * 213, 680 + y * (h / 2 + 33), 24, 24);
        c.fillStyle = "#ffe9a0";
        c.fill();
        c.strokeStyle = "#7a5414";
        c.lineWidth = 5;
        c.stroke();
      }
      c.fillStyle = "#d9b45a"; // the little plate with its name
      round(470, top + h + 96, 140, 40, 6);
      c.fill();
      c.fillStyle = "#7a5414";
      c.fillRect(492, top + h + 108, 96, 5);
      c.fillRect(505, top + h + 120, 70, 4);
    },
    filter(t, strength) {
      c.globalAlpha = 0.3 * strength; // old varnish, gone yellow
      c.globalCompositeOperation = "multiply";
      c.fillStyle = "#e0b878";
      c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = 1;
      c.strokeStyle = `rgba(80,50,20,${0.12 * strength})`; // and fine cracks
      c.lineWidth = 3;
      for (let i = 0; i < 40; i++) {
        const x = rnd(i) * W, y = rnd(i + 40) * H;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 60 + rnd(i + 80) * 80, y + 30 * (rnd(i + 5) - 0.5));
        c.stroke();
      }
    },
    front(t, alpha) {
      if (!alpha) return;
      c.save();
      c.globalAlpha = alpha;
      for (const x of [190, 890]) { // brass posts and a velvet rope
        c.fillStyle = "#c9a23a";
        round(x - 14, 1240, 28, 300, 10);
        c.fill();
        oval(x, 1236, 24, 24);
        c.fill();
        oval(x, 1540, 60, 16);
        c.fill();
      }
      c.strokeStyle = "#9b1b30";
      c.lineWidth = 26;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(190, 1262);
      c.quadraticCurveTo(540, 1420, 890, 1262);
      c.stroke();
      c.save(); // a tall visitor in a beret, hands behind the back, leaning in a little
      c.translate(400, 1560);
      c.rotate(Math.sin(t * 1.2) * 0.03);
      c.fillStyle = "#2f3b52";
      c.beginPath();
      c.moveTo(-90, -400);
      c.lineTo(90, -400);
      c.lineTo(140, 0);
      c.lineTo(-140, 0);
      c.closePath();
      c.fill();
      oval(0, -470, 70, 78);
      c.fillStyle = "#3a2a20";
      c.fill();
      oval(10, -532, 88, 34, -0.15);
      c.fillStyle = "#b23a48";
      c.fill();
      oval(12, -568, 11, 11);
      c.fill();
      c.restore();
      const hop = Math.abs(Math.sin(t * 3)) * 14; // a child on tiptoe, pointing at the picture
      c.save();
      c.translate(700, 1560 - hop);
      c.fillStyle = "#f2c14e";
      c.beginPath();
      c.moveTo(-60, -260);
      c.lineTo(60, -260);
      c.lineTo(95, 0);
      c.lineTo(-95, 0);
      c.closePath();
      c.fill();
      c.strokeStyle = "#f2c14e";
      c.lineWidth = 30;
      c.beginPath();
      c.moveTo(-40, -240);
      c.lineTo(-110, -420);
      c.stroke();
      oval(-112, -432, 18, 18);
      c.fillStyle = "#f4c7a1";
      c.fill();
      c.fillStyle = "#5a3a2c";
      oval(0, -320, 62, 66);
      c.fill();
      for (const side of [-1, 1]) {
        oval(side * 66, -330, 22, 30);
        c.fill();
      }
      c.restore();
      c.restore();
    },
  };

  // ---------------------------------------------------------------- world 8: a space station, a monitor in the wall

  const station = {
    radius: 18,
    screen: () => ({ cx: 540, cy: 670, w: 360, rot: 0 }),
    back(t) {
      c.fillStyle = "#1a2232";
      c.fillRect(-W, -H, W * 3, H * 3);
      c.strokeStyle = "rgba(255,255,255,0.07)"; // panels, and their rivets
      c.lineWidth = 6;
      for (let x = 0; x <= W; x += 180) {
        c.beginPath();
        c.moveTo(x, -H);
        c.lineTo(x, H * 2);
        c.stroke();
      }
      for (let y = 0; y <= H; y += 240) {
        c.beginPath();
        c.moveTo(-W, y);
        c.lineTo(W * 2, y);
        c.stroke();
      }
      c.fillStyle = "rgba(255,255,255,0.16)";
      for (let x = 0; x <= W; x += 180) {
        for (let y = 0; y <= H; y += 240) {
          for (const [dx, dy] of [[14, 14], [-14, 14], [14, -14], [-14, -14]]) {
            oval(x + dx, y + dy, 4, 4);
            c.fill();
          }
        }
      }
      for (const [x, y, r] of [[150, 250, 150], [960, 1150, 120]]) { // round windows onto space
        c.save();
        oval(x, y, r, r);
        c.fillStyle = "#03040c";
        c.fill();
        c.clip();
        c.fillStyle = "#fff";
        for (let i = 0; i < 30; i++) {
          oval(x - r + rnd(i + x) * 2 * r, y - r + rnd(i + y) * 2 * r, 2.5, 2.5);
          c.fill();
        }
        oval(x + r * 0.5, y + r * 0.7, r * 0.8, r * 0.8); // a planet
        c.fillStyle = "#3a86ff";
        c.fill();
        oval(x + r * 0.3, y + r * 0.55, r * 0.3, r * 0.18);
        c.fillStyle = "#52b788";
        c.fill();
        c.restore();
        oval(x, y, r, r);
        c.strokeStyle = "#8d99ae";
        c.lineWidth = 22;
        c.stroke();
      }
      const strip = c.createLinearGradient(0, 1240, 0, 1370); // a light along the wall
      strip.addColorStop(0, "rgba(72,202,228,0)");
      strip.addColorStop(0.5, "rgba(72,202,228,0.28)");
      strip.addColorStop(1, "rgba(72,202,228,0)");
      c.fillStyle = strip;
      c.fillRect(-W, 1240, W * 3, 130);
      c.fillStyle = "rgba(72,202,228,0.85)";
      c.fillRect(-W, 1300, W * 3, 10);
      const h = (360 * H) / W; // the monitor, with three lights under the picture
      c.fillStyle = "#cfd8e3";
      round(540 - 180 - 34, 670 - h / 2 - 34, 360 + 68, h + 110, 34);
      c.fill();
      c.strokeStyle = "#8d99ae";
      c.lineWidth = 8;
      c.stroke();
      for (let i = 0; i < 3; i++) {
        oval(480 + i * 60, 670 + h / 2 + 40, 9, 9);
        c.fillStyle = (Math.floor(t * 3) + i) % 3 ? "#5c677d" : ["#ef233c", "#06d6a0", "#ffd166"][i];
        c.fill();
      }
    },
    filter(t, strength) {
      c.fillStyle = `rgba(0,20,40,${0.16 * strength})`; // scan lines, and a cold blue
      for (let y = 0; y < H; y += 12) c.fillRect(0, y, W, 4);
      c.fillStyle = `rgba(72,202,228,${0.08 * strength})`;
      c.fillRect(0, 0, W, H);
    },
    front(t, alpha) {
      if (!alpha) return;
      c.save();
      c.globalAlpha = alpha;
      c.save(); // a juice pouch drifting by
      c.translate(820 + Math.sin(t * 0.7) * 30, 1000 + Math.cos(t * 0.9) * 30);
      c.rotate(t * 0.8);
      c.fillStyle = "#ffb703";
      round(-30, -44, 60, 88, 12);
      c.fill();
      c.fillStyle = "#fff";
      c.fillRect(-6, -66, 12, 26);
      c.restore();
      c.save(); // an astronaut floating, seen from behind, holding the monitor
      c.translate(540, 1260 + Math.sin(t * 1.6) * 16);
      c.rotate(Math.sin(t * 1.1) * 0.05);
      c.lineCap = "round";
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(side * 170, 40);
        c.quadraticCurveTo(side * 260, -120, side * 200, -250);
        c.strokeStyle = "#8d99ae";
        c.lineWidth = 92;
        c.stroke();
        c.strokeStyle = "#f5f7fb";
        c.lineWidth = 76;
        c.stroke();
        oval(side * 200, -262, 44, 44);
        c.fillStyle = "#e63946";
        c.fill();
      }
      c.fillStyle = "#f5f7fb";
      c.strokeStyle = "#8d99ae";
      c.lineWidth = 8;
      round(-200, -10, 400, 380, 120);
      c.fill();
      c.stroke();
      round(-130, 20, 260, 250, 30);
      c.fillStyle = "#dde3ec";
      c.fill();
      c.stroke();
      for (const x of [-60, 60]) {
        round(x - 34, 40, 68, 190, 30);
        c.fillStyle = "#c3ccd8";
        c.fill();
      }
      oval(0, -110, 150, 150);
      c.fillStyle = "#f5f7fb";
      c.fill();
      c.stroke();
      oval(-50, -170, 40, 22, -0.6);
      c.fillStyle = "#fff";
      c.fill();
      c.restore();
      c.restore();
    },
  };

  // ---------------------------------------------------------------- world 9: a snow globe on a windowsill at night

  const globe = {
    radius: [210, 210, 26, 26], // round on top: a dome of glass
    screen: () => ({ cx: 540, cy: 690, w: 420, rot: 0 }),
    back(t) {
      const sky = c.createLinearGradient(0, 0, 0, 1200);
      sky.addColorStop(0, "#0b1a3a");
      sky.addColorStop(1, "#2c4a7a");
      c.fillStyle = sky;
      c.fillRect(-W, -H, W * 3, H * 3);
      c.fillStyle = "#dfe9f5"; // snowy hills and pines outside
      c.beginPath();
      c.moveTo(-W, 1000);
      c.quadraticCurveTo(250, 860, 560, 980);
      c.quadraticCurveTo(820, 1080, W * 2, 900);
      c.lineTo(W * 2, 1300);
      c.lineTo(-W, 1300);
      c.fill();
      for (const [x, y, k] of [[90, 940, 1], [215, 970, 0.7], [880, 960, 0.9], [1000, 930, 1.1]]) {
        c.fillStyle = "#1d3b2a";
        c.beginPath();
        c.moveTo(x, y - 240 * k);
        c.lineTo(x + 90 * k, y);
        c.lineTo(x - 90 * k, y);
        c.fill();
        c.fillStyle = "#f4f8ff";
        c.beginPath();
        c.moveTo(x, y - 240 * k);
        c.lineTo(x + 34 * k, y - 150 * k);
        c.lineTo(x - 34 * k, y - 150 * k);
        c.fill();
      }
      c.fillStyle = "#fff"; // snow falling outside
      for (let i = 0; i < 60; i++) {
        const r = 4 + rnd(i) * 4;
        oval(rnd(i + 3) * W + Math.sin(t + i) * 10, (rnd(i + 7) * 1240 + t * (60 + rnd(i) * 60)) % 1240, r, r);
        c.fill();
      }
      c.strokeStyle = "#e9dcc9"; // the window frame
      c.lineWidth = 40;
      c.strokeRect(-20, 60, W + 40, 1180);
      c.fillStyle = "#c8955f"; // the sill, and the wall under it
      c.fillRect(-W, 1200, W * 3, 70);
      c.fillStyle = "#9c6b3c";
      c.fillRect(-W, 1270, W * 3, 24);
      c.fillStyle = "#3b2d4a";
      c.fillRect(-W, 1294, W * 3, H * 2);
    },
    filter(t, strength) {
      c.fillStyle = `rgba(210,230,255,${0.1 * strength})`; // the glass, and snow inside it
      c.fillRect(0, 0, W, H);
      c.fillStyle = `rgba(255,255,255,${0.9 * strength})`;
      for (let i = 0; i < 70; i++) {
        const r = 9 + rnd(i + 2) * 12;
        oval(rnd(i + 5) * W + Math.sin(t * 2 + i) * 30, (rnd(i + 11) * H + t * (120 + rnd(i) * 160)) % H, r, r);
        c.fill();
      }
    },
    front(t, alpha) {
      if (!alpha) return;
      c.save();
      c.globalAlpha = alpha;
      c.strokeStyle = "rgba(255,255,255,0.55)"; // the rim of the glass, and a shine on it
      c.lineWidth = 10;
      c.beginPath();
      c.roundRect(540 - 216, 690 - 377, 432, 754, [216, 216, 30, 30]);
      c.stroke();
      c.strokeStyle = "rgba(255,255,255,0.4)";
      c.lineWidth = 18;
      c.lineCap = "round";
      c.beginPath();
      c.arc(540, 690 - 373 + 210, 170, Math.PI * 1.1, Math.PI * 1.4);
      c.stroke();
      c.beginPath();
      c.moveTo(372, 600);
      c.lineTo(372, 760);
      c.stroke();
      c.fillStyle = "#7a4a2a"; // the wooden base, with a gold band
      c.beginPath();
      c.moveTo(290, 1040);
      c.lineTo(790, 1040);
      c.lineTo(840, 1210);
      c.lineTo(240, 1210);
      c.closePath();
      c.fill();
      c.fillStyle = "#e0b84f";
      c.fillRect(270, 1110, 540, 22);
      // A child in a bobble hat, from behind, with mittens on the sill either side of the globe.
      const lean = Math.sin(t * 1.4) * 8;
      c.lineCap = "round";
      for (const side of [-1, 1]) {
        c.strokeStyle = "#3b7d5a";
        c.lineWidth = 70;
        c.beginPath();
        c.moveTo(540 + lean + side * 170, 1600);
        c.quadraticCurveTo(540 + side * 300, 1420, 540 + side * 290, 1215);
        c.stroke();
        oval(540 + side * 290, 1200, 52, 42);
        c.fillStyle = "#d64045";
        c.fill();
        c.fillStyle = "#fff";
        c.fillRect(540 + side * 290 - 40, 1228, 80, 18);
      }
      oval(540 + lean, 1720, 300, 260);
      c.fillStyle = "#3b7d5a";
      c.fill();
      oval(540 + lean, 1430, 150, 150);
      c.fillStyle = "#6b4a2b";
      c.fill();
      c.fillStyle = "#d64045";
      c.beginPath();
      c.arc(540 + lean, 1400, 156, Math.PI, 0);
      c.closePath();
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.35)";
      for (let i = -3; i <= 3; i++) c.fillRect(540 + lean + i * 40 - 6, 1270 + Math.abs(i) * 14, 12, 110 - Math.abs(i) * 14);
      c.fillStyle = "#f4f8ff";
      c.fillRect(540 + lean - 162, 1382, 324, 38);
      oval(540 + lean, 1236, 42, 42);
      c.fill();
      c.restore();
    },
  };

  // ---------------------------------------------------------------- world 10: Mochi's room, bright and round

  const snaps = []; // a small picture of each world, for Mochi to eat
  // Mochi stands with its feet at FEET and is drawn at PET of its full size, so that all of the evolved form (ears,
  // hat, cape, tail, the heart on its tummy) is in the column and above y = 1500.
  const FEET = 1690, PET = 0.88;
  const MOUTH = [540, FEET - 600 * PET];
  /** One half of a planet's ring round the evolved Mochi: the far half goes behind it, the near half in front. */
  const ring = (far) => {
    c.save();
    c.translate(0, -265);
    c.rotate(-0.12);
    c.beginPath();
    c.ellipse(0, 0, 440, 95, 0, far ? Math.PI : 0, far ? TAU : Math.PI);
    c.lineCap = "round";
    for (const [w, colour] of [[50, COCOA], [36, "#f4a259"], [10, "#ffe8a3"]]) {
      c.strokeStyle = colour;
      c.lineWidth = w;
      c.stroke();
    }
    c.restore();
  };
  /** A fish friend swimming round the evolved Mochi's head. */
  const swimmer = (t) => {
    const a = t * 2.6, near = Math.sin(a);
    fish(Math.cos(a) * 360, -640 + near * 70, 40 * (0.85 + 0.15 * near), -near >= 0 ? 1 : -1, "#ff9f1c");
  };
  const mochiRoom = {
    radius: 22,
    // Once Mochi turns round, the phone is thrown away upwards.
    screen(t) {
      const p = clamp((t - TIMES.flipAt) / 0.7);
      return { cx: 540 + p * 260, cy: 594 - p * p * 1900, w: 320, rot: p * 2.4 };
    },
    back(t) {
      c.fillStyle = "#fdebd3";
      c.fillRect(-W, -H, W * 3, H * 3);
      for (let i = 0; i < 60; i++) {
        c.fillStyle = "rgba(240,200,170,0.5)";
        oval((i % 6) * 190 + (Math.floor(i / 6) % 2) * 95 + 40, Math.floor(i / 6) * 130 + 50, 7, 7);
        c.fill();
      }
      c.fillStyle = "#bfe6ff"; // the window
      round(70, 170, 300, 400, 20);
      c.fill();
      c.strokeStyle = COCOA;
      c.lineWidth = 12;
      c.stroke();
      c.beginPath();
      c.moveTo(220, 170);
      c.lineTo(220, 570);
      c.stroke();
      for (const side of [0, 1]) { // curtains
        c.fillStyle = "#f6a9bd";
        c.beginPath();
        c.moveTo(side ? 400 : 40, 140);
        c.lineTo(side ? 290 : 150, 140);
        c.quadraticCurveTo(side ? 330 : 110, 380, side ? 400 : 40, 600);
        c.closePath();
        c.fill();
        c.stroke();
      }
      c.fillStyle = COCOA; // a shelf with books
      round(720, 470, 320, 18, 9);
      c.fill();
      ["#f6a9bd", "#ffe08a", "#a9dcc4", "#c9c1f0", "#f6a9bd"].forEach((colour, i) => {
        c.fillStyle = colour;
        round(750 + i * 44, 360 + (i % 2) * 20, 36, 110 - (i % 2) * 20, 6);
        c.fill();
        c.lineWidth = 6;
        c.stroke();
      });
      c.fillStyle = "#f0c389"; // the floor
      c.fillRect(-W, 1250, W * 3, H * 2);
      c.fillStyle = COCOA;
      c.fillRect(-W, 1238, W * 3, 14);
      c.strokeStyle = "rgba(90,58,44,0.18)";
      c.lineWidth = 5;
      for (let y = 1360; y < H; y += 120) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(W, y);
        c.stroke();
      }
      c.fillStyle = "#f8c6d4"; // the rug
      oval(540, FEET - 140, 520, 150);
      c.fill();
      c.strokeStyle = "#ee9fb6";
      c.setLineDash([22, 18]);
      oval(540, FEET - 140, 450, 112);
      c.stroke();
      c.setLineDash([]);
      // The phone: the same warm brown as everything Mochi owns.
      const { cx, cy, w, rot } = this.screen(t);
      c.save();
      c.translate(cx, cy);
      c.rotate(rot);
      c.fillStyle = COCOA;
      round(-w / 2 - 18, -(w * H) / W / 2 - 26, w + 36, (w * H) / W + 52, 46);
      c.fill();
      c.restore();
    },
    front(t, alpha) {
      if (!alpha) return;
      c.save();
      c.globalAlpha = alpha;
      this.draw(t);
      c.restore();
    },
    // What Mochi becomes, drawn round the pet's own picture (feet at 0,0, before scaling): something from most of the
    // worlds it ate. `grow(i)` says how far trait i has popped on (0, then up past 1 and back).
    evolvedBack(t, grow) {
      c.lineJoin = c.lineCap = "round";
      sprout(grow(0), 0, -450, () => { // the bedroom's night, as a cape
        c.beginPath();
        c.moveTo(-230, -780);
        c.quadraticCurveTo(-450, -500, -430, -110);
        for (let i = 0; i < 5; i++) c.quadraticCurveTo(-344 + i * 172, -40, -258 + i * 172, -110);
        c.quadraticCurveTo(450, -500, 230, -780);
        c.closePath();
        c.fillStyle = "#1c2656";
        c.fill();
        c.strokeStyle = COCOA;
        c.lineWidth = 14;
        c.stroke();
        c.fillStyle = "#ffe08a";
        for (const [x, y, r] of [[-355, -330, 12], [-320, -520, 8], [-385, -200, 7], [360, -300, 9], [330, -470, 12], [380, -180, 7]]) {
          oval(x, y, r, r);
          c.fill();
        }
      });
      sprout(grow(1), 220, -170, () => { // the cats' tail
        const swish = Math.sin(t * 4) * 60;
        c.beginPath();
        c.moveTo(220, -170);
        c.bezierCurveTo(400, -120, 440, -430, 360 + swish, -640);
        c.strokeStyle = COCOA;
        c.lineWidth = 92;
        c.stroke();
        c.strokeStyle = FUR;
        c.lineWidth = 64;
        c.stroke();
      });
      sprout(grow(6), 0, -265, () => ring(true)); // the far side of a planet's ring
      if (Math.sin(t * 2.6) < 0) sprout(grow(4), 0, -640, () => swimmer(t)); // the fish friend, when it swims round the back
    },
    evolvedFront(t, grow) {
      c.lineJoin = c.lineCap = "round";
      c.strokeStyle = COCOA;
      sprout(grow(1), 0, -800, () => { // the cats' ears, and whiskers
        for (const side of [-1, 1]) {
          c.beginPath();
          c.moveTo(side * 96, -846);
          c.lineTo(side * 236, -1010);
          c.lineTo(side * 286, -742);
          c.closePath();
          c.fillStyle = FUR;
          c.fill();
          c.strokeStyle = COCOA;
          c.lineWidth = 14;
          c.stroke();
          c.beginPath();
          c.moveTo(side * 160, -842);
          c.lineTo(side * 226, -940);
          c.lineTo(side * 250, -790);
          c.closePath();
          c.fillStyle = "#f7a8b8";
          c.fill();
          c.lineWidth = 8;
          for (let i = -1; i <= 1; i++) {
            c.beginPath();
            c.moveTo(side * 250, -600 + i * 24);
            c.lineTo(side * 360, -616 + i * 48);
            c.stroke();
          }
        }
      });
      sprout(grow(7), 0, -440, () => { // a winter scarf from the snow globe
        c.beginPath();
        c.moveTo(-330, -470);
        c.quadraticCurveTo(10, -400, 350, -470);
        c.strokeStyle = COCOA;
        c.lineWidth = 80;
        c.stroke();
        c.strokeStyle = "#2a9d8f";
        c.lineWidth = 64;
        c.stroke();
        c.strokeStyle = "#ffd166";
        c.lineWidth = 16;
        c.stroke();
        round(196, -450, 78, 190, 18);
        c.fillStyle = "#2a9d8f";
        c.fill();
        c.strokeStyle = COCOA;
        c.lineWidth = 9;
        c.stroke();
        c.fillStyle = "#ffd166";
        c.fillRect(200, -380, 70, 16);
        c.fillRect(200, -320, 70, 16);
      });
      sprout(grow(5), 0, -296, () => sprite(HEART, { r: "#ef233c" }, -63, -350, 18)); // the 8-bit game's heart
      sprout(grow(3), 10, -670, () => { // 3D glasses from the cinema
        for (const [x, lens] of [[-140, "rgba(239,35,60,0.5)"], [160, "rgba(0,180,216,0.5)"]]) {
          round(x - 78, -722, 156, 100, 26);
          c.fillStyle = lens;
          c.fill();
          c.strokeStyle = COCOA;
          c.lineWidth = 22;
          c.stroke();
          c.strokeStyle = "#fffdf8";
          c.lineWidth = 10;
          c.stroke();
        }
        for (const [w, colour] of [[22, COCOA], [10, "#fffdf8"]]) {
          c.strokeStyle = colour;
          c.lineWidth = w;
          c.beginPath();
          c.moveTo(-62, -690);
          c.quadraticCurveTo(10, -720, 82, -690);
          c.moveTo(-218, -690);
          c.lineTo(-300, -704);
          c.moveTo(238, -690);
          c.lineTo(322, -704);
          c.stroke();
        }
      });
      sprout(grow(2), 0, -880, () => { // the comic's hat with a propeller
        c.strokeStyle = COCOA;
        c.lineWidth = 14;
        c.beginPath();
        c.arc(0, -856, 104, Math.PI, 0);
        c.closePath();
        c.fillStyle = "#ffd23f";
        c.fill();
        c.stroke();
        c.beginPath();
        c.moveTo(0, -960);
        c.lineTo(0, -1000);
        c.stroke();
        c.save();
        c.translate(0, -1004);
        c.scale(Math.cos(t * 14), 1);
        round(-100, -13, 200, 26, 13);
        c.fillStyle = "#e63946";
        c.fill();
        c.lineWidth = 9;
        c.stroke();
        c.restore();
      });
      sprout(grow(6), 0, -265, () => ring(false)); // the near side of the ring, from space
      if (Math.sin(t * 2.6) >= 0) sprout(grow(4), 0, -640, () => swimmer(t)); // the fish friend from under the sea
      for (let i = 0; i < 6; i++) { // and it sparkles
        const a = (i / 6) * TAU + 0.4, r = 20 + 18 * Math.abs(Math.sin(t * 5 + i * 1.7));
        const x = Math.cos(a) * 440, y = -500 + Math.sin(a) * 520;
        c.fillStyle = "#fff";
        c.strokeStyle = "#ffb703";
        c.lineWidth = 6;
        c.beginPath();
        for (let k = 0; k < 8; k++) c[k ? "lineTo" : "moveTo"](x + Math.cos((k / 8) * TAU) * (k % 2 ? r * 0.35 : r), y + Math.sin((k / 8) * TAU) * (k % 2 ? r * 0.35 : r));
        c.closePath();
        c.fill();
        c.stroke();
      }
    },
    draw(t) {
      const since = t - TIMES.landed;
      const grow = (i) => popIn(t, TIMES.traitsAt + i * TIMES.traitStep, 0.3);
      const flip = clamp((t - TIMES.flipAt) / TIMES.flip);
      const turn = Math.abs(Math.cos(flip * Math.PI));
      const lastBite = TIMES.eats.filter((at) => at <= t).pop();
      const chew = lastBite === undefined ? 0 : Math.max(0, 1 - (t - lastBite) / 0.4) * Math.abs(Math.sin((t - lastBite) * 24));
      const squash = (since < 0.5 ? Math.sin(clamp(since / 0.5) * Math.PI) * 0.06 : 0) + chew * 0.07; // it lands with a wobble; it chews
      const fullAt = TIMES.eats[TIMES.eats.length - 1] + 0.4; // it has eaten them all
      const charge = clamp((t - fullAt) / (TIMES.evolveAt - fullAt)); // and something is happening inside
      const evolved = t >= TIMES.evolveAt, grown = evolved ? t - TIMES.evolveAt : 0;
      const bob = evolved ? Math.abs(Math.sin(grown * 5)) * -24 : Math.sin(t * 2.2) * 6;
      const shake = evolved ? 0 : (rnd(frame) - 0.5) * 36 * charge;
      const burst = evolved ? 0.94 * (1 + 0.25 * Math.exp(-6 * grown) * Math.cos(grown * 14)) : 1 + charge * 0.05;
      if (evolved) { // light bursting out behind it
        c.save();
        c.translate(540, FEET - 480);
        c.rotate(grown * 0.4);
        c.fillStyle = `rgba(255,214,102,${0.8 - 0.4 * clamp(grown / 1.5)})`;
        for (let i = 0; i < 12; i++) {
          c.beginPath();
          c.moveTo(0, 0);
          c.arc(0, 0, 1700, (i / 12) * TAU, ((i + 0.5) / 12) * TAU);
          c.fill();
        }
        c.restore();
      }
      c.fillStyle = "rgba(90,58,44,0.18)";
      oval(540, FEET + 5, (380 * turn + 40) * PET, 32);
      c.fill();
      c.save();
      c.translate(540 + shake, FEET + bob * PET);
      c.scale(turn * (1 + squash) * burst * PET, (1 - squash) * burst * PET);
      if (flip < 0.5) {
        // From behind: a big white egg, two stubby arms up on the phone.
        c.fillStyle = "#fffdf8";
        c.strokeStyle = COCOA;
        c.lineWidth = 14;
        for (const side of [-1, 1]) {
          oval(side * 190, -900, 58, 96, side * -0.25);
          c.fill();
          c.stroke();
        }
        oval(0, -430, 400, 440);
        c.fill();
        c.stroke();
        c.fillStyle = "rgba(240,200,170,0.35)"; // a little shade low on its back
        oval(0, -250, 300, 190);
        c.fill();
      } else {
        // Facing you: pleased, then hungry for the worlds, then full.
        const face = evolved ? images.happy : t > fullAt ? images.proud : t >= TIMES.eatAt ? images.excited : images.happy;
        if (evolved) this.evolvedBack(t, grow);
        c.drawImage(face, -540, -1030, 1080, 1080);
        if (evolved) this.evolvedFront(t, grow);
        else if (charge > 0) { // it glows from the middle out, until it is all light
          const glow = c.createRadialGradient(0, -480, 0, 0, -480, 250 + charge * 600);
          glow.addColorStop(0, `rgba(255,255,255,${charge})`);
          glow.addColorStop(0.6, `rgba(255,250,220,${charge * 0.9})`);
          glow.addColorStop(1, "rgba(255,240,180,0)");
          c.fillStyle = glow;
          c.fillRect(-900, -1400, 1800, 1800);
        }
      }
      c.restore();
      if (evolved && grown < 0.45) {
        c.fillStyle = `rgba(255,255,255,${1 - grown / 0.45})`;
        c.fillRect(0, 0, W, H);
      }

      // The worlds, as photos: all ten come out at once, two rows of five, then go into Mochi's mouth one after another.
      const pop = (at, span = 0.35) => popIn(t, at, span);
      snaps.forEach((snap, i) => {
        const eaten = TIMES.eats[i], fly = clamp((t - (eaten - 0.3)) / 0.3);
        const shown = pop(TIMES.eatAt + i * 0.05, 0.3);
        if (!shown || t >= eaten) return;
        const home = [W / 2 + ((i % 5) - 2) * 152, (i < 5 ? 330 : 640) + Math.sin(t * 2 + i) * 8], e = fly * fly;
        c.save();
        c.translate(home[0] + (MOUTH[0] - home[0]) * e, home[1] + (MOUTH[1] - home[1]) * e - Math.sin(fly * Math.PI) * 120);
        c.rotate(((i % 5) - 2) * 0.05 + fly * 6);
        const size = 0.62 * shown * (1 - e * 0.85);
        c.scale(size, size);
        c.shadowColor = "rgba(90,58,44,0.3)";
        c.shadowBlur = 24;
        c.shadowOffsetY = 10;
        c.fillStyle = "#fffdf8";
        round(-116, -206, 232, 440, 14);
        c.fill();
        c.shadowColor = "transparent";
        c.drawImage(snap, -100, -190, 200, 356);
        c.restore();
      });
      TIMES.eats.forEach((eaten, i) => { // crumbs
        const age = t - eaten;
        if (age < 0 || age > 0.5) return;
        for (let n = 0; n < 10; n++) {
          const a = rnd(i * 20 + n) * TAU, far = (60 + rnd(i * 7 + n) * 200) * age * 2;
          c.fillStyle = ["#f6a9bd", "#ffe08a", "#a9dcc4", "#c9c1f0"][n % 4];
          oval(MOUTH[0] + Math.cos(a) * far, MOUTH[1] + Math.sin(a) * far + age * age * 500, 14 * (1 - age), 14 * (1 - age));
          c.fill();
        }
      });

      // What it has to say about that.
      const text = (line, y, size, colour, scale, edge = true) => {
        if (!scale) return;
        c.save();
        c.translate(W / 2, y);
        c.scale(scale, scale);
        c.font = `700 ${size}px ${FONT}`;
        const wide = c.measureText(line).width;
        if (wide > SAFE.w - 100) { // well inside the card
          size *= (SAFE.w - 100) / wide;
          c.font = `700 ${size}px ${FONT}`;
        }
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.lineJoin = "round";
        c.lineWidth = size / 4;
        c.strokeStyle = "#fffdf8";
        if (edge) c.strokeText(line, 0, 0);
        c.fillStyle = colour;
        c.fillText(line, 0, 0);
        c.restore();
      };
      const plate = pop(TIMES.askAt - 0.1, 0.3);
      if (plate) { // a clean card for the words
        c.save();
        c.translate(W / 2, 380);
        c.scale(plate, plate);
        c.fillStyle = "rgba(255,253,248,0.94)";
        c.strokeStyle = COCOA;
        c.lineWidth = 10;
        round(-SAFE.w / 2, -330, SAFE.w, 660, 60);
        c.fill();
        c.stroke();
        c.restore();
      }
      text(TEXT.title, 125, 96, COCOA, pop(TIMES.askAt));
      text(TEXT.ask[0], 262, 76, "#e0507a", pop(TIMES.askAt + 0.25));
      text(TEXT.ask[1], 364, 76, "#e0507a", pop(TIMES.askAt + 0.5));
      text(TEXT.ask[2], 476, 54, COCOA, pop(TIMES.askAt + 0.9));
      const pill = pop(TIMES.askAt + 1.3);
      if (pill) {
        c.save();
        c.translate(W / 2, 610);
        c.scale(pill, pill);
        c.fillStyle = COCOA;
        round(-310, -54, 620, 108, 54);
        c.fill();
        c.restore();
        text(TEXT.url, 612, 52, "#fff", 1, false);
      }
    },
  };

  const WORLDS = [null, bedroom, comic, cats, cinema, sea, pixels, museum, station, globe, mochiRoom];
  const LAST = WORLDS.length - 1;

  /** One whole world filling the frame, with the world inside it on its screen. */
  function world(k, t) {
    const m = c.getTransform();
    if (Math.hypot(m.a, m.b) * W < 3) return; // too small to see
    if (k === 0) return c.drawImage(gameFrame(t), 0, 0, W, H);
    const w = WORLDS[k], scr = w.screen(t), h = (scr.w * H) / W;
    // Until the camera starts to pull back into a world, nothing of that world shows: not its look, not its watcher.
    const fade = k === outerK ? clamp(outerQ / 0.25) : 1;
    w.back(t);
    // At the very start the bedroom is not there yet: the home screen lies on the game's paper, with a soft shadow.
    const opening = k === 1 && k === outerK;
    if (opening && fade < 1) {
      c.save();
      c.globalAlpha = 1 - fade;
      c.fillStyle = OPENING.paper;
      c.fillRect(-W, -H, W * 3, H * 3);
      c.shadowColor = "rgba(90,58,44,0.45)";
      c.shadowBlur = 24;
      c.shadowOffsetY = 6;
      c.translate(scr.cx, scr.cy);
      round(-scr.w / 2, -h / 2, scr.w, h, w.radius);
      c.fill();
      c.restore();
    }
    const corner = opening ? 1 : fade, radius = w.radius ?? 0;
    c.save();
    c.translate(scr.cx, scr.cy);
    c.rotate(scr.rot);
    round(-scr.w / 2, -h / 2, scr.w, h, Array.isArray(radius) ? radius.map((r) => r * corner) : radius * corner);
    c.clip();
    c.scale(scr.w / W, scr.w / W);
    c.translate(-W / 2, -H / 2);
    world(k - 1, t);
    w.filter?.(t, fade);
    c.restore();
    w.front(t, fade);
  }

  // A small canvas for drawing the arcade's picture in big squares.
  const small = document.createElement("canvas");
  const sm = small.getContext("2d");

  /** A small picture of each world (the game, and the nine around it), as it looks once the camera has settled on it. */
  function takeSnaps() {
    for (let k = 0; k < LAST; k++) {
      [outerK, outerQ] = [0, 1];
      c.setTransform(1, 0, 0, 1, 0, 0);
      world(k, k ? TIMES.arrivals[k - 1] + 0.3 : 1.2);
      const snap = document.createElement("canvas");
      snap.width = 400;
      snap.height = 712;
      snap.getContext("2d").drawImage(canvas, 0, 0, 400, 712);
      snaps.push(snap);
    }
  }

  window.render = (t) => {
    frame = Math.round(t * 30);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    if (!snaps.length && t >= TIMES.landed) takeSnaps();
    const d = depth(t, SEGS);
    const inner = Math.min(Math.floor(d), SEGS.length - 1), q = d - inner, outer = inner + 1;
    const here = Math.round(d); // the world most in view
    [outerK, outerQ] = [outer, q];
    const sinceLanding = here > 0 ? t - TIMES.arrivals[here - 1] : -1;
    const landed = sinceLanding >= 0 ? clamp(1 - sinceLanding / 0.35) : 0;
    // Every world lands with a little bounce; the comic and Mochi's room with a big one.
    const kick = here === 2 || here === LAST ? 0.07 : 0.035;
    const punch = sinceLanding >= 0 ? 1 + kick * Math.exp(-5 * sinceLanding) * Math.abs(Math.sin(sinceLanding * 16)) : 1;

    // The outer world, placed so that its screen grows from the whole frame (from OPENING, the first time) down to
    // its own size.
    const aim = outer === 1 ? OPENING : { w: W, cx: W / 2, cy: H / 2 };
    const scr = WORLDS[outer].screen(t), full = aim.w / scr.w, zoom = Math.pow(full, 1 - q), near = (zoom - 1) / (full - 1);
    const jolt = landed > 0 && here === 1 ? 18 * landed : 0;
    c.save();
    c.translate(W / 2, H / 2);
    c.scale(punch, punch);
    c.translate(-W / 2, -H / 2);
    c.translate(scr.cx + (aim.cx - scr.cx) * near + (rnd(frame) - 0.5) * jolt, scr.cy + (aim.cy - scr.cy) * near + (rnd(frame + 7) - 0.5) * jolt);
    c.rotate(-scr.rot * (1 - q));
    c.scale(zoom, zoom);
    c.translate(-scr.cx, -scr.cy);
    world(outer, t); // whoever is watching comes out as the picture pulls back
    c.restore();

    // Only the bedroom is dim at the edges and grainy.
    const dark = clamp(d / 0.8) * clamp((1.6 - d) / 0.6);
    if (dark > 0) {
      const vignette = c.createRadialGradient(W / 2, H / 2, 420, W / 2, H / 2, 1150);
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, `rgba(0,0,0,${0.62 * dark})`);
      c.fillStyle = vignette;
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 500 * dark; i++) {
        c.fillStyle = rnd(frame * 3 + i) > 0.5 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.12)";
        c.fillRect(rnd(frame + i * 1.3) * W, rnd(frame * 2 + i * 0.7) * H, 4, 4);
      }
    }
  };
  return true;
}

// ------------------------------------------------------------------ sound

/** Each world has its own sound: the game's tune bent to suit it, and that world's own noises; and the pull-backs
 *  whoosh, higher and harder as they speed up. */
function soundtrack() {
  const out = new Float32Array(Math.ceil(TOTAL * RATE));
  const mix = (samples, t, volume) => {
    const start = Math.round(t * RATE);
    for (let i = 0; i < samples.length && start + i < out.length; i++) if (start + i >= 0) out[start + i] += samples[i] * volume;
  };
  const tune = renderMusic("starcatch", RATE);
  const TAU = Math.PI * 2;
  const near = (d, k) => Math.max(0, 1 - Math.abs(d - k)); // how much of world k is in the picture
  const blend = (values, d) => {
    const k = Math.min(values.length - 2, Math.floor(d)), f = d - k;
    return values[k] + (values[k + 1] - values[k]) * f;
  };
  // The tune in each world (the game, the bedroom, the comic, the cats, the cinema, under the sea, the 8-bit game, the
  // museum, space, the snow globe): how fast, how muffled, how loud. It gets quicker the further out it goes.
  const SPEED = [1, 0.72, 1.3, 1.0, 1.08, 1.12, 1.3, 1.22, 1.36, 1.5, 1.5];
  const OPEN = [1, 0.12, 1, 0.3, 0.2, 0.05, 1, 0.25, 0.5, 0.35, 1];
  const LOUD = [0.6, 0.5, 0.5, 0.42, 0.5, 0.62, 0.5, 0.42, 0.45, 0.45, 0.5];
  let pos = 0, low = 0, wind = 0, purr = 0, held = 0;
  const stop = Math.round(LANDED * RATE);
  for (let i = 0; i < stop; i++) {
    const t = i / RATE;
    const d = depth(t, SEGS);
    const wobble = 1 + 0.06 * Math.sin(TAU * 2.5 * t) * near(d, 5); // under the sea the tune wavers
    pos = (pos + blend(SPEED, d) * wobble) % tune.length;
    low += (tune[Math.floor(pos)] - low) * blend(OPEN, d);
    const crush = near(d, 6); // in the 8-bit game it is rough: each sample is held for several
    if (i % (1 + Math.round(crush * 7)) === 0) held = Math.round(low * (crush > 0.5 ? 6 : 64)) / (crush > 0.5 ? 6 : 64);
    let v = held * blend(LOUD, d);
    // The bedroom: a low drone, two notes a semitone apart.
    v += (Math.sin(TAU * 82.4 * t) + 0.8 * Math.sin(TAU * 87.3 * t) + 0.5 * Math.sin(TAU * 164.8 * t + Math.sin(TAU * 0.3 * t) * 2) + 0.3 * Math.sin(TAU * 220 * t))
      * 0.06 * near(d, 1);
    // Wind while the picture moves: louder and brighter the faster it goes.
    const white = Math.random() * 2 - 1;
    const speed = Math.min(1, Math.abs(depth(t + 0.01, SEGS) - depth(t - 0.01, SEGS)) / 0.02 / 3);
    wind += (white - wind) * (0.03 + 0.12 * speed);
    v += wind * 0.65 * speed;
    // The cats' room: purring.
    purr += (white - purr) * 0.02;
    v += purr * 1.6 * near(d, 3) * (0.5 + 0.5 * Math.sin(TAU * 26 * t)) * (0.6 + 0.4 * Math.sin(TAU * 0.45 * t));
    out[i] += v;
  }
  /** A note that slides from one pitch to another, through `shape` (0 to 1 → loudness). */
  const slide = (seconds, pitch, shape, rich = 0.4) => {
    const samples = new Float32Array(Math.round(seconds * RATE));
    let phase = 0;
    for (let i = 0; i < samples.length; i++) {
      const p = i / samples.length;
      phase += (TAU * pitch(p)) / RATE;
      samples[i] = (Math.sin(phase) + rich * Math.sin(phase * 2) + rich * 0.5 * Math.sin(phase * 3)) * shape(p);
    }
    return samples;
  };
  const thud = (seconds, from, to) => slide(seconds, (p) => from + (to - from) * p, (p) => Math.pow(1 - p, 2.5));
  const arch = (p) => Math.sin(p * Math.PI);
  const ding = (seconds, pitch) => slide(seconds, () => pitch, (p) => Math.pow(1 - p, 3) * Math.min(1, p * 60), 0.15);
  // Every pull-back sweeps up, each one starting a little higher than the last.
  SEGS.forEach(({ at, dur }, k) => mix(slide(dur, (p) => 200 * 2 ** (k / 5) * (1 + 0.9 * p * p), arch, 0.3), at, 0.11));
  const [bedroom, comic, cats, cinema, sea, pixels, museum, space, globe] = ARRIVALS;
  mix(thud(0.7, 150, 55), bedroom - 0.05, 0.55); // the bedroom lands with a thud
  mix(slide(0.5, (p) => 220 + 160 * Math.sin(p * 40) * (1 - p), (p) => 1 - p, 0.6), comic, 0.4); // a boing, and laughing
  for (let at = comic + 0.15; at < SEGS[2].at + 0.1; at += 0.52) {
    for (let ha = 0; ha < 4; ha++) mix(slide(0.09, (p) => (620 - ha * 60) * (1 - p * 0.25), arch, 0.7), at + ha * 0.11, 0.22);
    for (let ha = 0; ha < 4; ha++) mix(slide(0.09, (p) => (330 - ha * 30) * (1 - p * 0.25), arch, 0.7), at + 0.05 + ha * 0.12, 0.2);
  }
  const meow = (seconds, base) => slide(seconds, (p) => base * (0.8 + 0.75 * Math.sin(Math.min(1, p * 1.6) * Math.PI * 0.62)) + Math.sin(p * 60) * 12, (p) => Math.sin(Math.pow(p, 0.6) * Math.PI) ** 1.5, 0.9);
  mix(meow(0.5, 620), cats + 0.05, 0.3);
  mix(meow(0.35, 820), cats + 0.4, 0.24);
  mix(thud(0.35, 110, 100), cinema, 0.45); // the cinema: a big low "dun", and the projector rattling
  for (let k = 0; k < 14; k++) mix(slide(0.012, () => 2400, (p) => 1 - p, 0), cinema + k / 24, 0.18);
  for (let k = 0; k < 4; k++) mix(slide(0.08, (p) => 300 + 900 * p, (p) => 1 - p, 0.1), sea + k * 0.07, 0.3); // bloop
  mix(renderSfx("candy", RATE), pixels, 0.55); // a coin
  mix(ding(1.4, 1046.5), museum, 0.3); // a soft bell
  mix(ding(1.4, 1568), museum, 0.14);
  mix(slide(0.07, () => 1320, (p) => 1 - p, 0.6), space, 0.25); // beep boop
  mix(slide(0.07, () => 990, (p) => 1 - p, 0.6), space + 0.09, 0.25);
  for (const [k, f] of [2093, 2637, 3136].entries()) mix(ding(0.5, f), globe + k * 0.04, 0.14); // twinkle
  for (const at of TAPS) mix(renderSfx("pat", RATE), at, 0.5);
  // Mochi's room: everything stops, and the tune is itself again. Then the eating, and the evolving.
  mix(renderSfx("hello", RATE), LANDED + 0.02, 0.65);
  for (let t = LANDED + 0.45; t < TOTAL; t += tune.length / RATE) mix(tune, t, 0.45);
  mix(renderSfx("hoi", RATE), FLIP_AT, 0.55);
  mix(renderSfx("toss", RATE), EAT_AT, 0.45);
  for (const at of EATS) mix(renderSfx("munch", RATE), at, 0.9);
  mix(renderSfx("yum", RATE), EATS[EATS.length - 1] + 0.25, 0.6);
  mix(renderSfx("charge", RATE), EATS[EATS.length - 1] + 0.55, 0.6);
  mix(renderSfx("evolved", RATE), EVOLVE_AT, 0.7);
  for (let k = 0; k < TRAITS; k++) mix(slide(0.08, (p) => 660 * 2 ** (k / 8) * (1 + 0.4 * p), (p) => 1 - p, 0.5), TRAITS_AT + k * TRAIT_STEP, 0.2);
  mix(renderSfx("good", RATE), ASK_AT + 0.25, 0.5);
  const fade = Math.round(1.5 * RATE);
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
  const pcm = Buffer.alloc(out.length * 2);
  for (let i = 0; i < out.length; i++) pcm.writeInt16LE(Math.round(Math.tanh(out[i] * 1.1) * 0.92 * 32767), i * 2);
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

// ------------------------------------------------------------------ putting it together

try {
  await startGame();
  const page = await startBrowser(port + 100);
  await page.send("Page.enable");
  await page.send("Runtime.enable");
  const game = await recordGame(page);
  console.log(`recorded ${game.length} frames of the home screen`);

  await page.send("Page.navigate", { url: "about:blank" });
  await sleep(500);
  await page.send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  const TIMES = { arrivals: ARRIVALS, landed: LANDED, flipAt: FLIP_AT, flip: FLIP, eatAt: EAT_AT, eats: EATS, evolveAt: EVOLVE_AT, traitsAt: TRAITS_AT, traitStep: TRAIT_STEP, askAt: ASK_AT };
  const config = { W, H, SEGS, TEXT, GAME_SECONDS, TIMES, depthSource: depth.toString() };
  await page.evaluate(`(${scene.toString()})(${JSON.stringify(config)})`);
  for (const face of ["happy", "excited", "proud"]) {
    const png = await fs.readFile(path.join(root, "public", "assets", `${face}.png`));
    await page.evaluate(`addImage("${face}", "data:image/png;base64,${png.toString("base64")}")`);
  }
  for (const frame of game) await page.evaluate(`addFrame(${frame.at}, "data:image/jpeg;base64,${frame.data.toString("base64")}")`);

  // One frame, to look at: node scripts/make-layers-video.mjs en still 12.5 out.jpg
  const [, mode, at, file] = process.argv.slice(2);
  if (mode === "still") {
    await page.evaluate(`render(${Number(at)})`);
    await fs.writeFile(file, await page.shot(90));
  } else {
    const wavFile = path.join(tmp, "sound.wav");
    await fs.writeFile(wavFile, soundtrack());
    const out = path.join(root, "marketing", "assets", `tiktok-layers-${lang}.mp4`);
    const ffmpeg = spawn("ffmpeg", [
      "-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", String(FPS), "-i", "-", "-i", wavFile,
      "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "22", "-preset", "slow", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", out,
    ], { stdio: ["pipe", "inherit", "inherit"] });
    const frames = Math.round(TOTAL * FPS);
    for (let i = 0; i < frames; i++) {
      await page.evaluate(`render(${i / FPS})`);
      const data = await page.shot(93);
      if (!ffmpeg.stdin.write(data)) await new Promise((resolve) => ffmpeg.stdin.once("drain", resolve));
    }
    ffmpeg.stdin.end();
    await new Promise((resolve, reject) => ffmpeg.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)))));
    console.log(out);
  }
} finally {
  await cleanup();
}
