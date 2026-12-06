// Builds marketing/assets/tiktok-diary-<lang>.mp4 (1080×1920, about 30 s, with sound):
// a notification that the pet wrote its diary → reading the diary → talking with the pet the next morning.
// Usage: node --env-file-if-exists=.env scripts/make-diary-video.mjs [ja|en]
// The diary and the pet's replies are real: the script runs the game with your ANTHROPIC_API_KEY (a few small
// requests), lives one day with a throw-away pet, and records the real pages in headless Google Chrome at phone
// size. Only the opening notification is drawn by the script (with the game's own wording), because a phone's
// notification can't be recorded from a browser. Waiting for the pet to answer is cut out. Needs ffmpeg and Chrome.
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
import { wordNotice } from "../server/notify.mjs";
import { renderSfx, synth, seq } from "../public/sound.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [lang = "ja"] = process.argv.slice(2);
if (!["ja", "en"].includes(lang)) throw new Error("usage: make-diary-video.mjs [ja|en]");
if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY is not set (run with --env-file-if-exists=.env): the diary and the replies are written by the real pet");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TEXT = {
  ja: {
    name: "モチ", app: "キャラっち", now: "いま",
    // What the player told the pet during the day, and what they say the next morning (typed on screen).
    day: ["きょう、しごとの プレゼンが うまくいったよ！", "おいわいに ケーキを たべたんだ"],
    morning: ["おはよう！きのうの にっき よんだよ", "きょうも いっしょに あそぼうね"],
    captions: ["ペットから つうちが きた", "まいばん にっきを 書いてくれる", "つぎの あさ、おしゃべり"],
    title: "キャラっち", sub: ["写真を食べて しんかする ペット"], ask: ["きみの ペットも", "にっきを 書くよ！"],
  },
  en: {
    name: "Mochi", app: "Charatchi", now: "now",
    day: ["My big presentation went well today!", "I had cake to celebrate"],
    morning: ["Good morning! I read your diary", "Let's play again today"],
    captions: ["My pet sent me a notification", "It writes a diary every night", "Next morning, we talk"],
    title: "Charatchi", sub: ["A pet that evolves", "by eating your photos"], ask: ["Your pet will write", "a diary for you, too!"],
  },
}[lang];

const W = 1080, H = 1920, FPS = 30, RATE = 44100;
const VIEW = { width: 450, height: 800, scale: 2.4 }; // 450 × 2.4 = 1080
const INTRO = 3.6;
const OUTRO = 4.5;
const READ = 7; // seconds the diary stays open
// Phones taller than 9:16 (an iPhone 15 is 19.5:9) fill the screen by cutting about 100 px off each side, and the
// apps lay their buttons over the right edge and their caption over the bottom. So everything that matters sits in
// a column 800 px wide in the middle, and nothing goes below about y = 1500.
const SAFE = { x: 140, w: 800 };
// The recording sits under a caption band, 800 px wide. It is cut off just under the chat bar (the Feed/Play/Diary
// buttons are left out), so that what is typed stays above the apps' caption; `h` is set once that is measured.
const SHOT = { w: SAFE.w, h: 0, x: SAFE.x, y: 264 };
const FONT = "'Hiragino Maru Gothic ProN', 'Hiragino Sans', sans-serif";
const COCOA = "#5a3a2c", PAPER = "#fffdf8", PINK = "#e0507a", CREAM = "#fff3e4";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "charatchi-diary-"));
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

/** Lives one day with a new pet, then records reading its diary at night and talking with it in the morning. */
async function record() {
  await startGame();

  // The day: a new pet at three in the afternoon, two things the player tells it, a game, a few pats.
  setClock(0, 15, 0);
  await call("/api/pet", { name: TEXT.name, tz: Intl.DateTimeFormat().resolvedOptions().timeZone });
  const story = [];
  for (const text of TEXT.day) {
    offset += 20 * 60_000;
    const { reply } = await call("/api/chat", { text, lang });
    story.push(`  (day) “${text}” → “${reply}”`);
  }
  offset += 30 * 60_000;
  await call("/api/play", { game: "starcatch", result: { score: 34, caught: 34, missed: 3 } });
  for (let i = 0; i < 3; i++) {
    offset += 2000;
    await call("/api/pat", {});
  }

  // The browser sees the pet once before bedtime, so that the diary is news to it later.
  const page = await startBrowser(port + 100);
  await page.send("Page.enable");
  await page.send("Runtime.enable");
  await page.send("Emulation.setDeviceMetricsOverride", { width: VIEW.width, height: VIEW.height, deviceScaleFactor: VIEW.scale, mobile: true });
  await page.send("Page.addScriptToEvaluateOnNewDocument", { source: INIT });
  const open = async () => {
    await page.send("Page.navigate", { url: `${origin}/` });
    await page.waitFor(HOME_READY, "the home screen");
  };
  const leave = async () => {
    const sounds = await page.evaluate("window.__sounds");
    await page.send("Page.navigate", { url: "about:blank" });
    await sleep(300);
    return sounds;
  };
  await open();
  await sleep(500);
  await leave();

  // Bedtime: the pet writes its diary (the real one, so this takes a little while).
  setClock(0, 22, 0, 20);
  let state = await call("/api/state");
  for (const end = Date.now() + 180_000; state.jobs.length && Date.now() < end; await sleep(1000)) {
    state = await call("/api/state");
    if (state.jobs.some((job) => job.status === "failed")) throw new Error(`the diary was not written: ${state.jobs.map((j) => j.error).join(", ")}`);
  }
  if (state.jobs.length) throw new Error("the diary took too long");
  const { days } = await call("/api/journal");
  const diary = days[0]?.diary;
  if (!diary) throw new Error("no diary was written");
  story.push(`  (diary) ${diary.title[lang]} — ${diary.body[lang]}`);

  const frames = [];
  page.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    frames.push({ at: metadata.timestamp * 1000, file: path.join(tmp, `f${frames.length}.jpg`), data });
    page.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  await page.send("Page.startScreencast", { format: "jpeg", quality: 93, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
  const clips = [];
  const sounds = [];

  // Night, two minutes past ten: the pet is asleep, the diary is waiting.
  setClock(0, 22, 2);
  await open();
  await sleep(250);
  const night = { from: Date.now(), caption: 1 };
  await sleep(2300);
  await page.click("#diary-btn");
  await page.waitFor(`!!document.querySelector("#journal article.entry:not(.today) h3")`, "the diary entry");
  await sleep(900);
  // Lean in on the entry while it is read, so its letters are as big as the screen allows.
  const box = await page.evaluate(`(() => { const r = document.querySelector("#journal article.entry:not(.today)").getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()`);
  night.lean = { at: Date.now(), zoom: Math.min(1.3, VIEW.width / (box.w + 14)), x: (box.x + box.w / 2) * VIEW.scale, y: (box.y + box.h / 2) * VIEW.scale };
  await sleep(READ * 1000);
  night.to = Date.now();
  clips.push(night);
  sounds.push(await leave());

  // The next morning: the pet is up, and the player talks to it.
  setClock(1, 7, 30);
  await open();
  await page.waitFor(`!document.querySelector("#chat-input").disabled`, "the pet to be awake");
  // Where the picture is cut off: halfway between the chat bar and the buttons under it, in recorded pixels.
  const cut = await page.evaluate(`(() => { const a = document.querySelector("#chat-form").getBoundingClientRect(), b = document.querySelector(".actions").getBoundingClientRect(); return Math.round(((a.bottom + b.top) / 2) * ${VIEW.scale}); })()`);
  await sleep(300);
  let clip = { from: Date.now(), caption: 2 };
  await sleep(1300);
  for (const text of TEXT.morning) {
    await page.click("#chat-input");
    await sleep(350);
    await page.type(text);
    await sleep(550);
    await page.click("#chat-send");
    const sent = Date.now();
    await page.waitFor(`!document.querySelector("#bubble").hidden && !document.querySelector("#bubble").classList.contains("thinking") && document.querySelector("#bubble-text").textContent.length > 0`, "the pet's reply", 60_000);
    const answered = Date.now();
    // Keep a moment of "thinking", then jump to just before the answer.
    if (answered - sent > 1600) {
      clip.to = sent + 800;
      clips.push(clip);
      clip = { from: answered - 450, caption: 2 };
    }
    let reply = "";
    for (let same = 0; same < 5; await sleep(100)) {
      const shown = await page.evaluate(`document.querySelector("#bubble-text").textContent`);
      same = shown === reply ? same + 1 : 0;
      reply = shown;
    }
    story.push(`  (morning) “${text}” → “${reply}”`);
    await sleep(Math.min(3200, 1500 + reply.length * (lang === "ja" ? 45 : 22))); // time to read it
  }
  clip.to = Date.now();
  clips.push(clip);
  await page.send("Page.stopScreencast");
  sounds.push(await leave());

  await Promise.all(frames.map(({ file, data }) => fs.writeFile(file, Buffer.from(data, "base64"))));
  for (const frame of frames) delete frame.data;
  return { frames, clips, sounds, story, cut };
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
  mix(renderSfx("diary", RATE), 0.62, 0.5); // the notification arrives
  mix(renderSfx("ui", RATE), INTRO - 0.5, 0.6); // and is tapped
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

// The opening: a phone at night, and the pet's notification dropping in. Worded by the game's own notify.mjs.
const NOTICE = wordNotice({ kind: "diary" }, { pet: { name: TEXT.name }, forms: [] }, lang).message;
const CARD = { w: SAFE.w, h: 270, x: SAFE.x, y: 330 };
const nightSky = () => layer("night", `
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2a4c"/><stop offset="1" stop-color="#5a4a78"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  ${[[140, 760, 5], [930, 690, 4], [760, 1010, 3], [260, 1180, 4], [880, 1380, 5], [120, 1500, 3], [560, 1640, 4], [420, 860, 3], [700, 1500, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6d8" opacity="0.8"/>`).join("")}
  <text x="${W / 2}" y="1120" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="230" fill="#fff6e8" opacity="0.95">22:02</text>`);
const noticeCard = () => once("card", async () => {
  const icon = (await sharp(path.join(root, "public", "assets", "icon-192.png")).resize(150, 150).png().toBuffer()).toString("base64");
  const room = CARD.w - 230;
  return svg(CARD.w, CARD.h, `
    <defs><clipPath id="round"><rect x="40" y="60" width="150" height="150" rx="34"/></clipPath></defs>
    <rect x="3" y="3" width="${CARD.w - 6}" height="${CARD.h - 6}" rx="58" fill="${PAPER}" stroke="${COCOA}" stroke-width="6"/>
    <image x="40" y="60" width="150" height="150" clip-path="url(#round)" xlink:href="data:image/png;base64,${icon}"/>
    <text x="215" y="82" font-family="${FONT}" font-weight="700" font-size="34" fill="#a08678">${esc(TEXT.app)}</text>
    <text x="${CARD.w - 44}" y="82" text-anchor="end" font-family="${FONT}" font-size="32" fill="#a08678">${esc(TEXT.now)}</text>
    <text x="215" y="150" font-family="${FONT}" font-weight="700" font-size="${fit(NOTICE.title, 50, room)}" fill="${COCOA}">${esc(NOTICE.title)}</text>
    <text x="215" y="212" font-family="${FONT}" font-size="${fit(NOTICE.body, 40, room)}" fill="${COCOA}">${esc(NOTICE.body)}</text>`);
});
const ease = (x) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;

async function intro(t) {
  const out = [{ input: await nightSky() }];
  // The card drops in from above the screen, with a small bounce.
  const drop = ease((t - 0.3) / 0.45);
  const bounce = t > 0.75 && t < 1.05 ? Math.sin(((t - 0.75) / 0.3) * Math.PI) * -14 : 0;
  const top = Math.round(-CARD.h + (CARD.y + CARD.h) * drop + bounce);
  if (top > -CARD.h + 4) {
    const card = await noticeCard();
    const hidden = Math.max(0, -top);
    out.push({ input: hidden ? await sharp(card).extract({ left: 0, top: hidden, width: CARD.w, height: CARD.h - hidden }).toBuffer() : card, left: CARD.x, top: Math.max(0, top) });
  }
  // A tap on it.
  const tap = (t - (INTRO - 0.55)) / 0.45;
  if (tap > 0 && tap < 1) {
    const r = Math.round(30 + 90 * tap);
    out.push({ input: await svg(2 * r + 12, 2 * r + 12, `<circle cx="${r + 6}" cy="${r + 6}" r="${r}" fill="${PINK}" opacity="${(0.45 * (1 - tap)).toFixed(2)}" stroke="${PINK}" stroke-width="6" stroke-opacity="${(1 - tap).toFixed(2)}"/>`), left: Math.round(W / 2 - r - 6), top: Math.round(CARD.y + CARD.h / 2 - r - 6) });
  }
  out.push({ input: await caption(0) });
  return sharp(cream).composite(out).removeAlpha().raw().toBuffer();
}

async function picture(t, { frames, clips }, { played }) {
  if (t < INTRO) return intro(t);
  if (t < played) {
    const clip = clips.findLast((c) => t >= c.start) ?? clips[0];
    // The newest recorded frame at this moment of its clip.
    const at = clip.from + (t - clip.start) * 1000;
    let index = frames.findLastIndex((frame) => frame.at <= at);
    if (index < 0) index = 0;
    // While the diary is read the picture leans in on it (see record()).
    // The window shows the top of the screen, and moves down onto the entry as it leans in.
    const lean = clip.lean ? ease((at - clip.lean.at) / 900) : 0;
    const zoom = 1 + ((clip.lean?.zoom ?? 1) - 1) * lean;
    const tall = (W * SHOT.h) / SHOT.w;
    const crop = { width: Math.round(W / zoom), height: Math.round(tall / zoom) };
    const middle = { x: W / 2 + ((clip.lean?.x ?? W / 2) - W / 2) * lean, y: tall / 2 + ((clip.lean?.y ?? tall / 2) - tall / 2) * lean };
    crop.left = Math.round(Math.min(W - crop.width, Math.max(0, middle.x - crop.width / 2)));
    crop.top = Math.round(Math.min(H - crop.height, Math.max(0, middle.y - crop.height / 2)));
    const key = `shot|${index}|${crop.width}|${crop.left}|${crop.top}`;
    const shot = await once(key, async () => {
      // The recorded frame may be a pixel or two off the nominal size: cut in its own measure.
      const size = await once("frame-size", () => sharp(frames[index].file).metadata());
      const fx = size.width / W, fy = size.height / H;
      const cut = { left: Math.floor(crop.left * fx), top: Math.floor(crop.top * fy), width: Math.floor(crop.width * fx), height: Math.floor(crop.height * fy) };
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
  SHOT.h = Math.round((take.cut * SHOT.w) / W);
  console.log(`the recording is cut off at ${take.cut} px, so it ends at y = ${SHOT.y + SHOT.h}`);
  const cut = arrange(take.clips);
  console.log(`recorded ${take.frames.length} frames; ${take.clips.length} clips, ${cut.seconds.toFixed(1)} s in all`);
  for (const clip of take.clips) console.log(`  ${clip.start.toFixed(1)}–${(clip.start + clip.length).toFixed(1)} s: ${TEXT.captions[clip.caption]}`);
  for (const line of take.story) console.log(line);

  const outFile = path.join(root, "marketing", "assets", `tiktok-diary-${lang}.mp4`);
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
