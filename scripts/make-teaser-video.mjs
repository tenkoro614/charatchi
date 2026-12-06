// Builds marketing/assets/tiktok-teaser-<lang>.mp4 (1080×1920, about 25 s, with sound): a real round of the
// cat-teaser game (ねこじゃらし) on its super-hard level, recorded from the game itself, with captions and an end card.
// Usage: node scripts/make-teaser-video.mjs [ja|en] [seed]
// It runs its own copy of the game (no login, no AI keys, a throw-away pet, the clock set to the afternoon), drives
// it in headless Google Chrome at phone size, and records the screen plus every sound the game plays.
// The player is a script: it watches the pet and fakes it out just before each jump, then, late in the round,
// stops dodging, so the video ends with the pet's catch. A round that ends too early is played again
// with the next seed. Needs ffmpeg and Google Chrome.
import sharp from "sharp";
import path from "node:path";
import os from "node:os";
import fs from "node:fs/promises";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createApp } from "../server/app.mjs";
import { createLlm, DEFAULT_MODEL } from "../server/llm.mjs";
import { createFal } from "../server/fal.mjs";
import { createAuth } from "../server/auth.mjs";
import { renderSfx } from "../public/sound.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [lang = "ja", seedArg = "1"] = process.argv.slice(2);
if (!["ja", "en"].includes(lang)) throw new Error("usage: make-teaser-video.mjs [ja|en] [seed]");
const SEED = Number(seedArg);
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TEXT = {
  ja: {
    name: "モチ",
    captions: ["ペットと ねこじゃらし", "つかまったら まけ！", "げきむず モード…"],
    title: "キャラっち", sub: ["写真を食べて しんかする ペット"], ask: ["きみは にげきれる？", "あそんでみて！"],
  },
  en: {
    name: "Mochi",
    captions: ["Cat teaser with my pet", "If it's caught, I lose!", "Super hard mode…"],
    title: "Charatchi", sub: ["A pet that evolves", "by eating your photos"], ask: ["Can you get away?", "Come and try!"],
  },
}[lang];

const W = 1080, H = 1920, FPS = 30, RATE = 44100;
const VIEW = { width: 450, height: 800, scale: 2.4 }; // 450 × 2.4 = 1080
const DODGE_UNTIL = 12; // game seconds the pretend player keeps dodging
const LONG_ENOUGH = 10; // a round caught sooner than this is played again
const HOLD = 3.6; // seconds shown after the catch (the pet's bounce and the result)
const OUTRO = 4.5;
// Phones taller than 9:16 (an iPhone 15 is 19.5:9) fill the screen by cutting about 100 px off each side, and the
// apps lay their buttons over the right edge and their caption over the bottom. So everything that matters sits in
// a column 800 px wide in the middle, and nothing goes below about y = 1500.
const SAFE = { x: 140, w: 800 };
// The recording sits under a caption band, scaled to the safe width. Only the top of the page is kept (CROP, in
// pixels of the 1080-wide screen): the header, the counters and the ring with the pet and its result, and at most
// the hint line under it; not the level text and the buttons further down.
const CROP = 1640;
const SHOT = { x: SAFE.x, y: 270, w: SAFE.w, h: Math.round((CROP * SAFE.w) / W) };
const FONT = "'Hiragino Maru Gothic ProN', 'Hiragino Sans', sans-serif";
const COCOA = "#5a3a2c", PAPER = "#fffdf8", PINK = "#e0507a", CREAM = "#fff3e4";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "charatchi-teaser-"));
const children = [];
let server = null;
const cleanup = async () => {
  for (const child of children) child.kill();
  server?.closeAllConnections?.();
  await new Promise((resolve) => (server ? server.close(resolve) : resolve()));
  await fs.rm(tmp, { recursive: true, force: true });
};

// ------------------------------------------------------------------ the game, with a clock the script can set

let offset = 0;
const now = () => Date.now() + offset;
/** Move the game's clock to a time of day, `days` after today (in this computer's time zone, which the pet shares). */
function setClock(days, hours, minutes = 0, seconds = 0) {
  const at = new Date();
  at.setDate(at.getDate() + days);
  at.setHours(hours, minutes, seconds, 0);
  offset = at.getTime() - Date.now();
}

const port = 4440 + (process.pid % 50);
const origin = `http://127.0.0.1:${port}`;

async function startGame() {
  const dataDir = path.join(tmp, "data");
  const quiet = { info() {}, warn: console.warn, error: console.error };
  const app = createApp({
    config: { dataDir, turbo: false, loopbackOnly: true },
    llm: createLlm({ apiKey: "", model: DEFAULT_MODEL }), // the game needs no AI
    fal: createFal({ key: "" }),
    auth: await createAuth({ firebase: null, dataDir, env: {} }),
    now,
    log: quiet,
  });
  await app.loadAll();
  server = app.server;
  await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));
}

/** The game's API, called as its own page would. */
async function call(pathname, body) {
  const response = await fetch(origin + pathname, body === undefined ? {} : {
    method: "POST", headers: { "Content-Type": "application/json", Origin: origin }, body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(`${pathname}: ${data.error ?? response.status}`);
  return data;
}

/** A minimal Chrome DevTools Protocol client over Node's built-in WebSocket. */
async function startBrowser(debugPort) {
  const chrome = spawn(CHROME, [
    "--headless=new", `--remote-debugging-port=${debugPort}`, `--user-data-dir=${path.join(tmp, "chrome")}`, "--hide-scrollbars",
    "--autoplay-policy=no-user-gesture-required", "--no-first-run", "--no-default-browser-check", `--window-size=${VIEW.width},${VIEW.height}`, "about:blank",
  ], { stdio: "ignore" });
  children.push(chrome);
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200);
    try {
      const pages = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
      target = pages.find((page) => page.type === "page");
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
  const listeners = new Map();
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id !== undefined) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    } else {
      listeners.get(message.method)?.(message.params);
    }
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
  const on = (method, handler) => listeners.set(method, handler);
  /** Runs an expression in the page and returns its (awaited) value. */
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  const waitFor = async (expression, what, ms = 15_000) => {
    for (const end = Date.now() + ms; Date.now() < end; await sleep(80)) {
      const value = await evaluate(expression).catch(() => null); // the page may be between two loads
      if (value) return value;
    }
    throw new Error(`timed out waiting for ${what}`);
  };
  /** A real mouse click on the middle of an element. */
  const click = async (selector) => {
    const spot = await waitFor(`(() => { const r = document.querySelector(${JSON.stringify(selector)})?.getBoundingClientRect(); return r && r.width ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null; })()`, selector);
    for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, ...spot, button: "left", clickCount: 1 });
  };
  /** Type like a person: one letter at a time. */
  const type = async (text, ms = 85) => {
    for (const ch of text) {
      await send("Input.insertText", { text: ch });
      await sleep(ms + (ch === " " ? 60 : 0));
    }
  };
  return { send, on, evaluate, waitFor, click, type };
}

// Runs before the page's own scripts: a seeded Math.random (the seed is in the address), the chosen language,
// and a log of every sound played.
const INIT = `(() => {
  let s = (Number(new URLSearchParams(location.hash.slice(1)).get("seed")) || 1) >>> 0;
  Math.random = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  if (window.top !== window) return;
  try { localStorage.setItem("charatchi-language", "${lang}"); } catch {}
  const sounds = (window.__sounds = { log: [], buffers: [] });
  const ids = new WeakMap();
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (to, ...rest) {
    if (this instanceof AudioBufferSourceNode && to instanceof GainNode) this.__gain = to;
    return connect.call(this, to, ...rest);
  };
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...args) {
    const buffer = this.buffer;
    if (!ids.has(buffer)) {
      ids.set(buffer, sounds.buffers.length);
      sounds.buffers.push({ rate: buffer.sampleRate, samples: Array.from(buffer.getChannelData(0), (v) => Math.round(v * 32767)) });
    }
    sounds.log.push({ at: performance.timeOrigin + performance.now(), id: ids.get(buffer), gain: this.__gain ? this.__gain.gain.value : 0.5, loop: this.loop });
    return start.apply(this, args);
  };
})();`;

// The pretend player, run inside the page: it moves the mouse over the game as a person would. On super hard
// plain dodging is not enough, so just before each jump it starts one way and whips back the other.
const PLAYER = `(() => {
  const canvas = document.querySelector("#game-area canvas");
  const wrap = canvas.parentElement;
  let x = 180, goal = 180, armed = false, back = null, seen = "stalk";
  const tick = () => {
    const world = wrap.world;
    if (world.over) return;
    if (world.time > 0) {
      const pet = world.pet;
      if (pet.state === "crouch" && seen !== "crouch") armed = true;
      seen = pet.state;
      if (world.time < ${DODGE_UNTIL} && armed && pet.state === "crouch" && pet.timer <= 0.3) {
        const away = pet.x < 180 ? 1 : -1;
        goal = away > 0 ? 326 : 34;
        back = { at: world.time + 0.25, goal: away > 0 ? 74 : 286 };
        armed = false;
      }
      if (back && world.time >= back.at) {
        goal = back.goal;
        back = null;
      }
      x += Math.sign(goal - x) * Math.min(Math.abs(goal - x), 15);
      const box = canvas.getBoundingClientRect();
      canvas.dispatchEvent(new PointerEvent("pointermove", { clientX: box.left + (x / 360) * box.width, clientY: box.top + 80, pointerType: "mouse", bubbles: true }));
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})()`;

/** Plays super-hard rounds until one lasts long enough, and returns its frames, sounds, and how it went. */
async function record() {
  setClock(0, 14, 0);
  await startGame();
  await call("/api/pet", { name: TEXT.name, tz: Intl.DateTimeFormat().resolvedOptions().timeZone });
  const page = await startBrowser(port + 100);
  await page.send("Page.enable");
  await page.send("Runtime.enable");
  await page.send("Emulation.setDeviceMetricsOverride", { width: VIEW.width, height: VIEW.height, deviceScaleFactor: VIEW.scale, mobile: true });
  await page.send("Page.addScriptToEvaluateOnNewDocument", { source: INIT });

  let frames = [];
  page.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    frames.push({ at: metadata.timestamp * 1000, data });
    page.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });

  for (let attempt = 0; attempt < 8; attempt++) {
    const seed = SEED + attempt;
    await page.send("Page.navigate", { url: "about:blank" });
    await sleep(200);
    await page.send("Page.navigate", { url: `${origin}/#seed=${seed}` });
    await page.waitFor(`!document.querySelector("#home").hidden && !document.querySelector("#play-btn").disabled`, "the home screen");
    await sleep(500);
    await page.click("#play-btn");
    await page.click('[data-game="nekojarashi"]');
    await page.waitFor(`document.querySelectorAll("#game-area .game-buttons button").length === 3`, "the level buttons");
    await sleep(400);

    frames = [];
    await page.send("Page.startScreencast", { format: "jpeg", quality: 93, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
    await sleep(500);
    const startedAt = Date.now() - 300;
    await sleep(900); // a look at the three levels
    await page.click("#game-area .game-buttons button:nth-child(3)"); // super hard
    await page.evaluate(PLAYER);
    const end = await page.waitFor(`(() => { const w = document.querySelector("#game-area .star-wrap").world; return w.over ? { time: w.time, caught: w.caught, dodged: w.dodged } : null; })()`, "the round to end", 45_000);
    const endedAt = Date.now();
    await sleep(HOLD * 1000 + 300);
    await page.send("Page.stopScreencast");
    console.log(`  seed ${seed}: ${end.caught ? "caught" : "got away"} after ${end.time.toFixed(1)} s, ${end.dodged} dodged`);
    if (!end.caught || end.time < LONG_ENOUGH) continue;

    const sounds = await page.evaluate("window.__sounds");
    const kept = frames;
    await Promise.all(kept.map((frame, i) => fs.writeFile((frame.file = path.join(tmp, `f${i}.jpg`)), Buffer.from(frame.data, "base64"))));
    for (const frame of kept) delete frame.data;
    return { frames: kept, sounds, startedAt, play: (endedAt - startedAt) / 1000 + HOLD, end, seed };
  }
  throw new Error("no round lasted long enough: try another seed");
}

// ------------------------------------------------------------------ sound

/** Everything the game played: its own music, the pounces, the jingles. */
function soundtrack({ sounds, startedAt, play }, seconds) {
  const out = new Float32Array(Math.ceil(seconds * RATE));
  const mix = (samples, t, volume, step = 1, until = seconds) => {
    const start = Math.round(t * RATE);
    const stop = Math.min(out.length, Math.round(until * RATE));
    for (let i = 0; i * step < samples.length && start + i < stop; i++) if (start + i >= 0) out[start + i] += samples[Math.floor(i * step)] * volume;
  };
  for (const { at, id, gain, loop } of sounds.log) {
    const { rate, samples } = sounds.buffers[id];
    const sound = Float32Array.from(samples, (v) => v / 32767);
    const length = samples.length / rate;
    let t = (at - startedAt) / 1000;
    // The game's music is one loop played round and round; it carries on under the end card and fades out with it.
    if (loop) for (; t < seconds; t += length) mix(sound, t, gain * 2.4, rate / RATE);
    else if (t < play - 0.2) mix(sound, t, gain * 2.4, rate / RATE);
  }
  mix(renderSfx("hello", RATE), play + 0.05, 0.6);
  const fade = Math.round(1.5 * RATE);
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
  const pcm = Buffer.alloc(out.length * 2);
  for (let i = 0; i < out.length; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, out[i] * 0.9)) * 32767), i * 2);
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

// ------------------------------------------------------------------ picture

const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
/** Rough text width in "em": full-width characters count as one, Latin letters as a bit over half. */
const ems = (text) => [...text].reduce((n, ch) => n + (ch.codePointAt(0) > 0x2e7f ? 1.02 : 0.6), 0);
/** A font size no bigger than `most` at which the longest of these lines fits in `width` pixels. */
const fit = (lines, most, width = SAFE.w) => Math.min(most, Math.floor(width / Math.max(...[lines].flat().map(ems))));
const cache = new Map();
const once = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};
const svg = (w, h, body) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}">${body}</svg>`)).png().toBuffer();
const layer = (key, body) => once(key, () => svg(W, H, body));
const words = (lines, { y, size, fill = COCOA, panel = false }) => {
  const w = Math.max(...lines.map(ems)) * size + size * 1.2;
  const h = lines.length * size * 1.3 + size * 0.5;
  const back = panel ? `<rect x="${(W - w) / 2}" y="${y - size * 1.15}" width="${w}" height="${h}" rx="${size * 0.6}" fill="${PAPER}" stroke="${COCOA}" stroke-width="6"/>` : "";
  return layer(`w|${lines.join("/")}|${y}|${size}|${fill}|${panel}`, back + lines.map((line, i) =>
    `<text x="${W / 2}" y="${y + i * size * 1.3}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="${size}" fill="${fill}" stroke="${PAPER}" stroke-width="${size * 0.22}" stroke-linejoin="round" paint-order="stroke">${esc(line)}</text>`).join(""));
};
const pill = (text, y, size) => {
  const w = ems(text) * size + size * 1.4;
  return layer(`p|${text}|${y}`, `<rect x="${(W - w) / 2}" y="${y - size * 1.05}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${COCOA}"/>
    <text x="${W / 2}" y="${y}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="${size}" fill="${PAPER}">${esc(text)}</text>`);
};
const caption = (index) => words([TEXT.captions[index]], { y: 200, size: fit(TEXT.captions[index], lang === "ja" ? 64 : 68, SAFE.w - 70), panel: true });
const cream = await sharp({ create: { width: W, height: H, channels: 3, background: CREAM } }).png().toBuffer();
// The recording gets rounded corners and the game's cocoa outline.
const RADIUS = 46;
const shotMask = Buffer.from(`<svg width="${SHOT.w}" height="${SHOT.h}"><rect width="${SHOT.w}" height="${SHOT.h}" rx="${RADIUS}"/></svg>`);
const shotFrame = await layer("shot-frame", `<rect x="${SHOT.x}" y="${SHOT.y}" width="${SHOT.w}" height="${SHOT.h}" rx="${RADIUS}" fill="none" stroke="${COCOA}" stroke-width="8"/>`);
const mochi = (size) => once(`m|${size}`, () => sharp(path.join(root, "public", "assets", "happy.png")).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer());

async function picture(t, { frames, startedAt, play }) {
  if (t < play) {
    // The newest recorded frame at this moment.
    const at = startedAt + t * 1000;
    let index = frames.findLastIndex((frame) => frame.at <= at);
    if (index < 0) index = 0;
    const shot = await once(`shot|${index}`, () =>
      sharp(frames[index].file).resize({ width: SHOT.w }).extract({ left: 0, top: 0, width: SHOT.w, height: SHOT.h }).composite([{ input: shotMask, blend: "dest-in" }]).png({ compressionLevel: 1 }).toBuffer());
    if (cache.size > 40) for (const key of [...cache.keys()].filter((k) => k.startsWith("shot|") && k !== `shot|${index}`)) cache.delete(key);
    return sharp(cream).composite([
      { input: shot, left: SHOT.x, top: SHOT.y },
      { input: shotFrame },
      { input: await caption(t < 4 ? 0 : t < 9 ? 1 : 2) },
    ]).removeAlpha().raw().toBuffer();
  }
  const u = t - play;
  const size = 400;
  const hop = Math.abs(Math.sin(u * 5.2)) * 30;
  const out = [
    { input: await words([TEXT.title], { y: 430, size: fit(TEXT.title, 150) }) },
    { input: await words(TEXT.sub, { y: 560, size: fit(TEXT.sub, 54) }) },
    { input: await mochi(size), left: (W - size) / 2, top: Math.round(668 - hop) },
  ];
  if (u > 0.8) out.push({ input: await words(TEXT.ask, { y: 1150, size: fit(TEXT.ask, 74), fill: PINK }) });
  if (u > 0.8) out.push({ input: await pill("charatchi.web.app", 1400, 52) });
  return sharp(cream).composite(out).removeAlpha().raw().toBuffer();
}

// ------------------------------------------------------------------ build

try {
  const take = await record();
  const seconds = take.play + OUTRO;
  console.log(`recorded ${take.frames.length} frames (seed ${take.seed}); ${seconds.toFixed(1)} s in all`);
  if (take.frames.length < take.play * 10) throw new Error("the recording is too choppy to use");

  const outFile = path.join(root, "marketing", "assets", `tiktok-teaser-${lang}.mp4`);
  const wavFile = path.join(tmp, "sound.wav");
  await fs.writeFile(wavFile, soundtrack(take, seconds));
  const ffmpeg = spawn("ffmpeg", [
    "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-", "-i", wavFile,
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", outFile,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  for (let i = 0; i < Math.round(FPS * seconds); i++) {
    const data = await picture(i / FPS, take);
    if (!ffmpeg.stdin.write(data)) await new Promise((resolve) => ffmpeg.stdin.once("drain", resolve));
  }
  ffmpeg.stdin.end();
  await new Promise((resolve, reject) => ffmpeg.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)))));
  console.log(outFile);
} finally {
  await cleanup();
}
