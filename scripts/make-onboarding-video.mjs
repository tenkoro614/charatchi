// Builds marketing/assets/tiktok-onboarding-<lang>.mp4 (1080×1920, about 35 s, with sound):
// a new player's first minute. The sleeping pet is woken with a tap, asks to be patted, asks for a photo to eat,
// says what the photo tasted like, and evolves from it about a minute later.
// Usage: node --env-file-if-exists=.env scripts/make-onboarding-video.mjs [ja|en]
// Everything on screen is real: the script runs the game with your ANTHROPIC_API_KEY and FAL_KEY (a few small
// requests and one picture), plays the first minutes of a throw-away pet in headless Google Chrome at phone size,
// and records the real pages. The two waits (tasting the photo, drawing the new form) are cut out.
// Needs ffmpeg and Chrome.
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
import { renderSfx, synth, seq } from "../public/sound.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [lang = "ja"] = process.argv.slice(2);
if (!["ja", "en"].includes(lang)) throw new Error("usage: make-onboarding-video.mjs [ja|en]");
if (!process.env.ANTHROPIC_API_KEY || !process.env.FAL_KEY) throw new Error("ANTHROPIC_API_KEY and FAL_KEY must be set (run with --env-file-if-exists=.env): the pet's words and its new form are real");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PHOTO = process.env.ONBOARDING_PHOTO || "rubber-duck"; // which sample photo the pet eats
const TEXT = {
  ja: {
    name: "モチ",
    captions: ["ねている ペットを タップ…", "ペットから おねがい される", "ごはんは きみの「写真」", "1分後… もう しんか！"],
    title: "キャラっち", sub: ["写真を食べて しんかする ペット"], ask: ["ログインなしで", "すぐ あそべる！"],
  },
  en: {
    name: "Mochi",
    captions: ["Tap the sleeping pet…", "It tells you what it wants", "It eats your photos", "One minute later… it evolved!"],
    title: "Charatchi", sub: ["A pet that evolves", "by eating your photos"], ask: ["No sign-up.", "Play right now!"],
  },
}[lang];

const W = 1080, H = 1920, FPS = 30, RATE = 44100;
const VIEW = { width: 450, height: 800, scale: 2.4 }; // 450 × 2.4 = 1080
const INTRO = 0; // the recording itself is the opening
const OUTRO = 4.5;
// Phones taller than 9:16 cut about 100 px off each side, and the apps lay their buttons over the right edge and
// their caption over the bottom. So everything that matters sits in a column 800 px wide in the middle, and nothing
// goes below about y = 1500. That column is less tall than the phone screen, so each clip shows a window of the
// screen WINDOW (page) pixels high: the part where things are happening.
const SAFE = { x: 140, w: 800 };
const WINDOW = 696;
const SHOT = { w: SAFE.w, h: Math.round((SAFE.w * WINDOW) / VIEW.width), x: SAFE.x, y: 264 };
const FONT = "'Hiragino Maru Gothic ProN', 'Hiragino Sans', sans-serif";
const COCOA = "#5a3a2c", PAPER = "#fffdf8", PINK = "#e0507a", CREAM = "#fff3e4";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "charatchi-onboarding-"));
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
    llm: createLlm({ apiKey: process.env.ANTHROPIC_API_KEY, model: process.env.ANTHROPIC_MODEL || DEFAULT_MODEL }),
    fal: createFal({ key: process.env.FAL_KEY, imageModel: process.env.FAL_IMAGE_MODEL || undefined, quality: process.env.FAL_IMAGE_QUALITY || "low" }),
    auth: await createAuth({ firebase: null, dataDir, env: {} }),
    now,
    log: quiet,
  });
  await app.loadAll();
  server = app.server;
  await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));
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

// Runs before the page's own scripts: the chosen language, and a log of every sound played.
const INIT = `(() => {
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
    sounds.log.push({ at: performance.timeOrigin + performance.now(), id: ids.get(buffer), gain: this.__gain ? this.__gain.gain.value : 0.5 });
    return start.apply(this, args);
  };
})();`;

const HOME_READY = `!document.querySelector("#home").hidden && !!document.querySelector("#character-view img, #character-view canvas, #character-view *")`;

const BUBBLE = `(document.querySelector("#bubble").hidden || document.querySelector("#bubble").classList.contains("thinking") ? "" : document.querySelector("#bubble-text").textContent)`;

/** Plays a new player's first minute, as the pet leads it, and records it. */
async function record() {
  await startGame();
  setClock(0, 15, 0); // mid-afternoon: the pet is awake and the room is bright

  const page = await startBrowser(port + 100);
  await page.send("Page.enable");
  await page.send("Runtime.enable");
  await page.send("Emulation.setDeviceMetricsOverride", { width: VIEW.width, height: VIEW.height, deviceScaleFactor: VIEW.scale, mobile: true });
  await page.send("Page.addScriptToEvaluateOnNewDocument", { source: INIT });

  const frames = [];
  page.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    frames.push({ at: metadata.timestamp * 1000, file: path.join(tmp, `f${frames.length}.jpg`), data });
    page.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  /** Waits until the pet has finished typing a line (other than `not`), and returns it. */
  const line = async (not = [], ms = 20_000) => {
    let said = "";
    for (let same = 0, end = Date.now() + ms; same < 6; await sleep(100)) {
      if (Date.now() > end) throw new Error("timed out waiting for the pet to speak");
      const shown = await page.evaluate(BUBBLE);
      same = shown && !not.includes(shown) && shown === said ? same + 1 : 0;
      said = shown;
    }
    return said;
  };
  /** The top of the window that shows `selector` (its bottom edge when it is taller than the window, else its middle). */
  const windowOn = (selector, align = "middle") =>
    page.evaluate(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); const top = ${align === "bottom" ? `r.bottom + 10 - ${WINDOW}` : `(r.top + r.bottom) / 2 - ${WINDOW / 2}`}; return Math.round(Math.max(0, Math.min(${VIEW.height - WINDOW}, top))); })()`);
  const read = (text) => sleep(Math.min(2300, 900 + [...text].length * (lang === "ja" ? 48 : 24)));
  const story = [];
  const clips = [];

  await page.send("Page.navigate", { url: `${origin}/` });
  await page.waitFor(`!document.querySelector("#welcome").hidden && !!document.querySelector("#welcome-character *") && !document.querySelector("#story-bubble").hidden`, "the sleeping pet");
  await sleep(600);
  await page.send("Page.startScreencast", { format: "jpeg", quality: 93, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
  await sleep(250);

  // 1. The pet is asleep. A tap wakes it; it says who it is and asks for a name.
  let clip = { from: Date.now(), caption: 0, top: await windowOn(".welcome-card") };
  await sleep(1400);
  await page.click("#story-char");
  await sleep(1800);
  await page.click("#story-char");
  await sleep(2300);
  await page.click("#story-char");
  await page.waitFor(`!document.querySelector("#welcome-form").hidden`, "the name form");
  await sleep(1200);
  await page.click("#welcome-form button[type=submit]");
  await page.waitFor(HOME_READY, "the home screen");
  clip.to = Date.now();
  clips.push(clip);

  // 2. It asks to be patted, and then says it is hungry: its food is photos.
  const home = await windowOn(".actions", "bottom"); // the stage down to the Feed / Play / Diary buttons
  clip = { from: clip.to, caption: 1, top: home };
  const patLine = await line();
  story.push(`  (pat) ${patLine}`);
  await read(patLine);
  await page.click("#character");
  await sleep(700);
  const reaction = await page.evaluate(BUBBLE); // what it says to the pat; its next request comes after
  await sleep(900);
  const feedLine = await line([patLine, reaction]);
  story.push(`  (feed) ${feedLine}`);
  await read(feedLine);
  await page.click("#feed-btn");
  clip.to = Date.now();
  clips.push(clip);

  // 3. A photo is chosen and eaten; the pet says what it tasted like. (Its thinking is cut short.)
  clip = { from: clip.to, caption: 2, top: home };
  await page.waitFor(`!!document.querySelector('#sample-grid .sample[data-id="${PHOTO}"]')`, "the sample photos");
  await sleep(1100);
  await page.evaluate(`document.querySelector('#sample-grid .sample[data-id="${PHOTO}"]').scrollIntoView({ block: "nearest", inline: "center" })`);
  await sleep(250);
  await page.click(`#sample-grid .sample[data-id="${PHOTO}"]`);
  await page.waitFor(`!document.querySelector("#feed-submit").disabled`, "the photo to be chosen");
  await sleep(900);
  await page.evaluate(`document.querySelector("#feed-submit").scrollIntoView({ block: "nearest" })`);
  await sleep(350);
  await page.click("#feed-submit");
  const fed = Date.now();
  await page.waitFor(`!!document.querySelector(".memory-pop")`, "the pet to taste the photo", 60_000);
  const tasted = Date.now();
  if (tasted - fed > 3200) {
    clip.to = fed + 2400; // the photo flies in and the pet munches
    clips.push(clip);
    clip = { from: tasted - 350, caption: 2, top: home };
  }
  const taste = await page.evaluate(`document.querySelector(".memory-pop").innerText`);
  story.push(`  (taste) ${taste.replace(/\s*\n\s*/g, " / ")}`);
  await sleep(3100);
  await page.click(".memory-pop");
  await sleep(700);
  const playLine = await line([feedLine]);
  story.push(`  (play) ${playLine}`);
  await sleep(1500);
  clip.to = Date.now();
  clips.push(clip);

  // 4. About a minute later (cut out) the first photo makes it evolve.
  await page.waitFor(`!document.querySelector("#evolution-scene").hidden`, "the first evolution", 240_000);
  const scene = Date.now();
  console.log(`the evolution arrived ${((scene - fed) / 1000).toFixed(0)} s after the photo`);
  clip = { from: scene - 120, caption: 3, top: await windowOn(".evo-stage") };
  await page.waitFor(`!document.querySelector("#evo-ok").hidden`, "the new form", 30_000);
  clip.top = await page.evaluate(`(() => { const a = document.querySelector(".evo-stage").getBoundingClientRect(), b = document.querySelector("#evo-ok").getBoundingClientRect(); return Math.round(Math.max(0, Math.min(${VIEW.height - WINDOW}, (a.top + b.bottom) / 2 - ${WINDOW / 2}))); })()`);
  story.push(`  (evolved) ${await page.evaluate(`document.querySelector("#evo-text").textContent + " — " + document.querySelector("#evo-desc").textContent`)}`);
  await sleep(2700);
  await page.click("#evo-ok");
  clip.to = Date.now() + 150;
  clips.push(clip);
  clip = { from: clip.to, caption: 3, top: home };
  await sleep(900);
  const after = await line([playLine]);
  story.push(`  (after) ${after}`);
  await read(after);
  clip.to = Date.now();
  clips.push(clip);

  await page.send("Page.stopScreencast");
  const sounds = [await page.evaluate("window.__sounds")];
  await Promise.all(frames.map(({ file, data }) => fs.writeFile(file, Buffer.from(data, "base64"))));
  for (const frame of frames) delete frame.data;
  return { frames, clips, sounds, story };
}

// ------------------------------------------------------------------ the cut: which stretch of recording plays when

/** Lays the clips end to end after the intro. Each gets `start` (video seconds) and `length`. */
function arrange(clips) {
  let start = INTRO;
  for (const clip of clips) {
    clip.start = start;
    clip.length = (clip.to - clip.from) / 1000;
    start += clip.length;
  }
  return { played: start, seconds: start + OUTRO };
}

// ------------------------------------------------------------------ sound

/** A soft, slow loop (C · Am · F · G) under everything. */
function music(length) {
  const bar = 3.2, step = bar / 8;
  const bars = [["C4", "E4", "G4", "E4", "C3"], ["A3", "C4", "E4", "C4", "A2"], ["F3", "A3", "C4", "A3", "F2"], ["G3", "B3", "D4", "B3", "G2"]];
  const voices = [];
  for (let i = 0; i * bar < length; i++) {
    const [a, b, c, d, bass] = bars[i % 4];
    const t = i * bar;
    voices.push(...seq("soft", [a, b, c, d, a, b, c, d], { t, step, v: 0.22, gate: 1, env: "soft" }));
    voices.push(...seq("soft", [bass, "-", "-", "-", bass, "-", "-", "-"], { t, step, v: 0.3, gate: 3, env: "soft" }));
  }
  return synth(voices, RATE);
}

function soundtrack({ clips, sounds }, { played, seconds }) {
  const out = new Float32Array(Math.ceil(seconds * RATE));
  const mix = (samples, t, volume, step = 1) => {
    const start = Math.round(t * RATE);
    for (let i = 0; i * step < samples.length && start + i < out.length; i++) if (start + i >= 0) out[start + i] += samples[Math.floor(i * step)] * volume;
  };
  mix(music(seconds), 0, 0.5); // through the end card too, fading out with it
  // Everything the game itself played (the pet's voice, the buttons), moved to where its clip landed.
  for (const page of sounds) {
    for (const { at, id, gain } of page.log) {
      const clip = clips.find((c) => at >= c.from && at < c.to);
      if (!clip) continue;
      const { rate, samples } = page.buffers[id];
      mix(Float32Array.from(samples, (v) => v / 32767), clip.start + (at - clip.from) / 1000, gain * 2, rate / RATE);
    }
  }
  mix(renderSfx("hello", RATE), played + 0.05, 0.6);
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
/** A font size no bigger than `most` at which the longest of these lines fits in `width` pixels. */
const fit = (lines, most, width = SAFE.w) => Math.min(most, Math.floor(width / Math.max(...[lines].flat().map(ems))));
const caption = (index) => words([TEXT.captions[index]], { y: 208, size: fit(TEXT.captions[index], lang === "ja" ? 64 : 68, SAFE.w - 70), panel: true });
const cream = await sharp({ create: { width: W, height: H, channels: 3, background: CREAM } }).png().toBuffer();
// The recording gets rounded corners and the game's cocoa outline.
const RADIUS = 46;
const shotMask = () => once("shot-mask", () => Buffer.from(`<svg width="${SHOT.w}" height="${SHOT.h}"><rect width="${SHOT.w}" height="${SHOT.h}" rx="${RADIUS}"/></svg>`));
const shotFrame = () => layer("shot-frame", `<rect x="${SHOT.x}" y="${SHOT.y}" width="${SHOT.w}" height="${SHOT.h}" rx="${RADIUS}" fill="none" stroke="${COCOA}" stroke-width="8"/>`);
const mochi = (size) => once(`m|${size}`, () => sharp(path.join(root, "public", "assets", "happy.png")).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer());

async function picture(t, { frames, clips }, { played }) {
  if (t < played) {
    const clip = clips.findLast((c) => t >= c.start) ?? clips[0];
    // The newest recorded frame at this moment of its clip.
    const at = clip.from + (t - clip.start) * 1000;
    let index = frames.findLastIndex((frame) => frame.at <= at);
    if (index < 0) index = 0;
    const key = `shot|${index}|${clip.top}`;
    const shot = await once(key, async () => {
      // The recorded frame may be a pixel or two off the nominal size: cut in its own measure.
      const size = await once("frame-size", () => sharp(frames[index].file).metadata());
      const k = size.height / VIEW.height;
      const cut = { left: 0, top: Math.floor(clip.top * k), width: size.width, height: Math.min(size.height - Math.floor(clip.top * k), Math.floor(WINDOW * k)) };
      return sharp(frames[index].file).extract(cut).resize(SHOT.w, SHOT.h, { fit: "fill" }).composite([{ input: shotMask(), blend: "dest-in" }]).png({ compressionLevel: 1 }).toBuffer();
    });
    if (cache.size > 40) for (const k of [...cache.keys()].filter((k) => k.startsWith("shot|") && k !== key)) cache.delete(k);
    return sharp(cream).composite([
      { input: shot, left: SHOT.x, top: SHOT.y },
      { input: await shotFrame() },
      { input: await caption(clip.caption) },
    ]).removeAlpha().raw().toBuffer();
  }
  const u = t - played;
  const size = 400;
  const hop = Math.abs(Math.sin(u * 5.2)) * 30;
  const out = [
    { input: await words([TEXT.title], { y: 430, size: fit(TEXT.title, 150) }) },
    { input: await words(TEXT.sub, { y: 560, size: fit(TEXT.sub, 54) }) },
    { input: await mochi(size), left: (W - size) / 2, top: Math.round(690 - hop) },
  ];
  if (u > 0.8) out.push({ input: await words(TEXT.ask, { y: 1170, size: fit(TEXT.ask, 74), fill: PINK }) });
  if (u > 0.8) out.push({ input: await pill("charatchi.web.app", 1400, 52) });
  return sharp(cream).composite(out).removeAlpha().raw().toBuffer();
}

// ------------------------------------------------------------------ build

try {
  const take = await record();
  const cut = arrange(take.clips);
  console.log(`recorded ${take.frames.length} frames; ${take.clips.length} clips, ${cut.seconds.toFixed(1)} s in all`);
  for (const clip of take.clips) console.log(`  ${clip.start.toFixed(1)}–${(clip.start + clip.length).toFixed(1)} s: ${TEXT.captions[clip.caption]}`);
  for (const line of take.story) console.log(line);

  const outFile = path.join(root, "marketing", "assets", `tiktok-onboarding-${lang}.mp4`);
  const wavFile = path.join(tmp, "sound.wav");
  await fs.writeFile(wavFile, soundtrack(take, cut));
  const ffmpeg = spawn("ffmpeg", [
    "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-", "-i", wavFile,
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", outFile,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  for (let i = 0; i < Math.round(FPS * cut.seconds); i++) {
    const data = await picture(i / FPS, take, cut);
    if (!ffmpeg.stdin.write(data)) await new Promise((resolve) => ffmpeg.stdin.once("drain", resolve));
  }
  ffmpeg.stdin.end();
  await new Promise((resolve, reject) => ffmpeg.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)))));
  console.log(outFile);
} finally {
  await cleanup();
}
