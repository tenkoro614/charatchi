// Builds marketing/assets/tiktok-2048-<lang>.mp4 (1080×1920, ~23 s, with sound): a real round of "2048 with Mochi"
// recorded from the game itself, with captions and an end card.
// Usage: node scripts/make-2048-video.mjs [ja|en] [seed]
// It starts its own copy of the game (no login, no AI keys, a throw-away save), drives it in headless Google Chrome
// at phone size, and records the screen plus every sound the game plays. Needs ffmpeg and Google Chrome.
// The round is seeded, so the same seed gives the same video.
import sharp from "sharp";
import path from "node:path";
import os from "node:os";
import fs from "node:fs/promises";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { SFX, synth, seq } from "../public/sound.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [lang = "ja", seedArg = "7"] = process.argv.slice(2);
if (!["ja", "en"].includes(lang)) throw new Error("usage: make-2048-video.mjs [ja|en] [seed]");
const SEED = Number(seedArg);
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TEXT = {
  ja: {
    name: "モチ",
    captions: ["ペットと いっしょに 2048", "かわりばんこに うごかすよ", "モチは じぶんで おす！"],
    title: "キャラっち", sub: ["写真を食べて しんかする ペット"], ask: ["きみも モチと", "あそんでみて！"],
  },
  en: {
    name: "Mochi",
    captions: ["2048 with my pet", "We take turns", "It pushes the tiles!"],
    title: "Charatchi", sub: ["A pet that evolves", "by eating your photos"], ask: ["Come play 2048", "with Mochi!"],
  },
}[lang];

const W = 1080, H = 1920, FPS = 30, RATE = 44100;
const VIEW = { width: 450, height: 800, scale: 2.4 }; // 450 × 2.4 = 1080
const PLAY = 18.5; // seconds of gameplay shown
const OUTRO = 4.5;
const SECONDS = PLAY + OUTRO;
// Phones taller than 9:16 (an iPhone 15 is 19.5:9) fill the screen by cutting about 100 px off each side, and the
// apps lay their buttons over the right edge and their caption over the bottom. So everything that matters sits in
// a column 800 px wide in the middle, and nothing goes below about y = 1500.
const SAFE = { x: 140, w: 800 };
// The recording sits under a caption band, scaled to the safe width. Only the top of the page is kept (CROP, in
// pixels of the 1080-wide screen): the header, the score line, the message and the board with Mochi (down to
// the bottom of its frame); not the arrow buttons and "Stop here" under it.
const CROP = 1610;
const SHOT = { x: SAFE.x, y: 270, w: SAFE.w, h: Math.round((CROP * SAFE.w) / W) };
const FONT = "'Hiragino Maru Gothic ProN', 'Hiragino Sans', sans-serif";
const COCOA = "#5a3a2c", PAPER = "#fffdf8", PINK = "#e0507a", CREAM = "#fff3e4";
// A mid-game board ([x, y, value], y = 3 is the bottom row) so the round has something to merge.
const BOARD = [[0, 3, 4], [1, 3, 32], [2, 3, 32], [3, 3, 64], [0, 2, 2], [1, 2, 4], [2, 2, 8], [3, 2, 16], [2, 1, 2], [3, 1, 4]];
const BOARD_SCORE = 588;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "charatchi-2048-"));
const children = [];
const cleanup = async () => {
  for (const child of children) child.kill();
  await fs.rm(tmp, { recursive: true, force: true });
};

// ------------------------------------------------------------------ the game and the browser

async function startServer(port) {
  const env = { ...process.env, PORT: String(port), HOST: "127.0.0.1", CHARATCHI_LOGIN: "off", CHARATCHI_DATA_DIR: path.join(tmp, "data"), ANTHROPIC_API_KEY: "", FAL_KEY: "" };
  const server = spawn(process.execPath, [path.join(root, "server", "index.mjs")], { cwd: root, env, stdio: ["ignore", "pipe", "inherit"] });
  children.push(server);
  await new Promise((resolve, reject) => {
    server.stdout.on("data", (chunk) => String(chunk).includes("is running") && resolve());
    server.on("exit", (code) => reject(new Error(`the game server stopped (${code})`)));
    setTimeout(() => reject(new Error("the game server did not start")), 10_000);
  });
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
  const waitFor = async (expression, what, ms = 10_000) => {
    for (const end = Date.now() + ms; Date.now() < end; await sleep(100)) {
      const value = await evaluate(expression);
      if (value) return value;
    }
    throw new Error(`timed out waiting for ${what}`);
  };
  /** A real mouse click on the middle of an element. */
  const click = async (selector) => {
    const spot = await waitFor(`(() => { const r = document.querySelector(${JSON.stringify(selector)})?.getBoundingClientRect(); return r && r.width ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null; })()`, selector);
    for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, ...spot, button: "left", clickCount: 1 });
  };
  const KEYS = { 0: ["ArrowUp", 38], 1: ["ArrowRight", 39], 2: ["ArrowDown", 40], 3: ["ArrowLeft", 37] };
  const pressArrow = async (direction) => {
    const [key, code] = KEYS[direction];
    for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key, code: key, windowsVirtualKeyCode: code });
  };
  return { send, on, evaluate, waitFor, click, pressArrow };
}

// Runs before the page's own scripts: a seeded Math.random, the chosen language, and a log of every sound played.
const INIT = `(() => {
  let s = ${SEED} >>> 0;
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
    sounds.log.push({ at: performance.timeOrigin + performance.now(), id: ids.get(buffer), gain: this.__gain ? this.__gain.gain.value : 0.5 });
    return start.apply(this, args);
  };
})();`;

/** Plays one seeded round and returns the screen frames, the sounds, and what happened. */
async function record() {
  const port = 4390 + (process.pid % 50);
  await startServer(port);
  const page = await startBrowser(port + 100);
  await page.send("Page.enable");
  await page.send("Runtime.enable");
  await page.send("Emulation.setDeviceMetricsOverride", { width: VIEW.width, height: VIEW.height, deviceScaleFactor: VIEW.scale, mobile: true });
  await page.send("Page.addScriptToEvaluateOnNewDocument", { source: INIT });
  await page.send("Page.navigate", { url: `http://127.0.0.1:${port}/` });

  // A new pet (made directly, without the pet's own introduction: this video is about the game), then the
  // Play sheet and the game.
  await page.waitFor(`document.querySelector("#welcome") && !document.querySelector("#welcome").hidden`, "the first screen");
  await page.evaluate(`fetch("/api/pet", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: ${JSON.stringify(TEXT.name)}, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }),
  }).then((r) => r.ok)`);
  await page.send("Page.navigate", { url: `http://127.0.0.1:${port}/` });
  await page.waitFor(`!document.querySelector("#play-btn").disabled && document.querySelector("#play-btn").offsetParent !== null`, "the pet to be awake (it sleeps 22:00–07:00)");
  await sleep(600);
  await page.click("#play-btn");
  await page.click('[data-game="watch2048"]');
  await page.waitFor(`document.querySelector("#game-area .next-btn") && document.querySelector(".watch-mochi:not([hidden])")`, "the game to load");

  // Lay out the mid-game board, and make the sheet's own numbers agree with it.
  await page.evaluate(`(() => {
    const view = document.querySelector(".watch-frame").contentWindow;
    const game = view.game2048;
    game.grid.cells = game.grid.empty();
    for (const [x, y, value] of ${JSON.stringify(BOARD)}) game.grid.insertTile(new view.Tile({ x, y }, value));
    game.score = ${BOARD_SCORE};
    game.actuate();
    const [score, best] = document.querySelectorAll(".game-top .game-score");
    score.textContent = score.textContent.replace(/\\d+/, "${BOARD_SCORE}");
    best.textContent = best.textContent.replace(/\\d+/, "${Math.max(...BOARD.map((tile) => tile[2]))}");
  })()`);
  await sleep(500);

  const frames = [];
  page.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    frames.push({ at: metadata.timestamp * 1000, file: path.join(tmp, `f${frames.length}.jpg`), data });
    page.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  await page.send("Page.startScreencast", { format: "jpeg", quality: 93, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
  await sleep(700);
  const startedAt = Date.now() - 500;
  await page.click("#game-area .next-btn");

  // The player's side: a short human pause, then the move Mochi's own chooser thinks is best.
  const events = [];
  let lastMoves = 0;
  while (Date.now() - startedAt < (PLAY + 1.5) * 1000) {
    const state = await page.evaluate(`(async () => {
      const turn = document.querySelector(".watch-turn")?.dataset.who;
      const ready = turn === "you" && !!document.querySelector(".watch-pad-btn:not(:disabled)");
      const game = document.querySelector(".watch-frame").contentWindow.game2048;
      const cells = game.grid.cells.map((column) => column.map((tile) => (tile ? tile.value : 0)));
      let direction = null;
      if (ready) direction = (await import("/games/bot2048.js")).chooseMove(cells, { skill: 1, random: () => 0 });
      return { turn, ready, direction, score: game.score, over: game.over, best: Math.max(...cells.flat()), bubble: document.querySelector(".watch-bubble").textContent };
    })()`);
    if (state.score !== lastMoves) {
      events.push({ t: ((Date.now() - startedAt) / 1000).toFixed(1), after: state.turn === "you" ? "mochi" : "you", score: state.score, best: state.best, bubble: state.bubble });
      lastMoves = state.score;
    }
    if (state.over) break;
    if (state.ready && state.direction !== null) {
      await sleep(750);
      await page.pressArrow(state.direction);
      await sleep(300);
    } else {
      await sleep(60);
    }
  }
  await page.send("Page.stopScreencast");
  const sounds = await page.evaluate("window.__sounds");
  await Promise.all(frames.map(({ file, data }) => fs.writeFile(file, Buffer.from(data, "base64"))));
  for (const frame of frames) delete frame.data;
  return { frames, sounds, events, startedAt };
}

// ------------------------------------------------------------------ sound

/** A light four-bar loop (C · Am · F · G) under the game's own effects. */
function music(length) {
  const bar = 2.4, step = bar / 8;
  const bars = [["C5", "E5", "G5", "E5", "C3"], ["A4", "C5", "E5", "C5", "A2"], ["F4", "A4", "C5", "A4", "F2"], ["G4", "B4", "D5", "B4", "G2"]];
  const voices = [];
  for (let i = 0; i * bar < length; i++) {
    const [a, b, c, d, bass] = bars[i % 4];
    const t = i * bar;
    voices.push(...seq("p25", [a, b, c, d, a, b, c, d], { t, step, v: 0.1, gate: 0.6 }));
    voices.push(...seq("tri", [bass, "-", "-", "-", bass, "-", bass, "-"], { t, step, v: 0.3, gate: 0.8 }));
  }
  return synth(voices, RATE);
}

function soundtrack({ sounds, startedAt }) {
  const out = new Float32Array(Math.ceil(SECONDS * RATE));
  const mix = (samples, t, volume, step = 1) => {
    const start = Math.round(t * RATE);
    for (let i = 0; i * step < samples.length && start + i < out.length; i++) if (start + i >= 0) out[start + i] += samples[Math.floor(i * step)] * volume;
  };
  mix(music(PLAY), 0, 0.5);
  for (const { at, id, gain } of sounds.log) {
    const { rate, samples } = sounds.buffers[id];
    const t = (at - startedAt) / 1000;
    if (t < PLAY - 0.2) mix(Float32Array.from(samples, (v) => v / 32767), t, gain * 1.5, rate / RATE);
  }
  mix(synth(SFX.win, RATE), PLAY + 0.05, 0.7);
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
const layer = (key, body) => once(key, () => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`)).png().toBuffer());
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
const cream = await sharp({ create: { width: W, height: H, channels: 3, background: CREAM } }).png().toBuffer();
// The recording gets rounded corners and the game's cocoa outline.
const RADIUS = 46;
const shotMask = Buffer.from(`<svg width="${SHOT.w}" height="${SHOT.h}"><rect width="${SHOT.w}" height="${SHOT.h}" rx="${RADIUS}"/></svg>`);
const shotFrame = await layer("shot-frame", `<rect x="${SHOT.x}" y="${SHOT.y}" width="${SHOT.w}" height="${SHOT.h}" rx="${RADIUS}" fill="none" stroke="${COCOA}" stroke-width="8"/>`);
const mochi = (size) => once(`m|${size}`, () => sharp(path.join(root, "public", "assets", "happy.png")).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer());

async function picture(t, frames, startedAt) {
  if (t < PLAY) {
    // The newest recorded frame at this moment.
    const at = startedAt + t * 1000;
    let index = frames.findLastIndex((frame) => frame.at <= at);
    if (index < 0) index = 0;
    const shot = await once(`shot|${index}`, () =>
      sharp(frames[index].file).resize({ width: SHOT.w }).extract({ left: 0, top: 0, width: SHOT.w, height: SHOT.h }).composite([{ input: shotMask, blend: "dest-in" }]).png({ compressionLevel: 1 }).toBuffer());
    if (cache.size > 40) for (const key of [...cache.keys()].filter((k) => k.startsWith("shot|") && k !== `shot|${index}`)) cache.delete(key);
    const line = TEXT.captions[Math.min(TEXT.captions.length - 1, Math.floor((t / PLAY) * TEXT.captions.length))];
    return sharp(cream).composite([
      { input: shot, left: SHOT.x, top: SHOT.y },
      { input: shotFrame },
      { input: await words([line], { y: 200, size: fit(line, lang === "ja" ? 64 : 68, SAFE.w - 70), panel: true }) },
    ]).removeAlpha().raw().toBuffer();
  }
  const u = t - PLAY;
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
  const span = take.frames.length ? (take.frames.at(-1).at - take.frames[0].at) / 1000 : 0;
  console.log(`recorded ${take.frames.length} frames over ${span.toFixed(1)} s (${(take.frames.length / Math.max(span, 0.1)).toFixed(0)} per second), ${take.sounds.log.length} sounds`);
  for (const event of take.events) console.log(`  ${event.t}s after ${event.after}: score ${event.score}, best ${event.best}, “${event.bubble}”`);
  if (take.frames.length < PLAY * 10) throw new Error("the recording is too choppy to use");

  const outFile = path.join(root, "marketing", "assets", `tiktok-2048-${lang}.mp4`);
  const wavFile = path.join(tmp, "sound.wav");
  await fs.writeFile(wavFile, soundtrack(take));
  const ffmpeg = spawn("ffmpeg", [
    "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-", "-i", wavFile,
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", outFile,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  for (let i = 0; i < Math.round(FPS * SECONDS); i++) {
    const data = await picture(i / FPS, take.frames, take.startedAt);
    if (!ffmpeg.stdin.write(data)) await new Promise((resolve) => ffmpeg.stdin.once("drain", resolve));
  }
  ffmpeg.stdin.end();
  await new Promise((resolve, reject) => ffmpeg.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)))));
  console.log(outFile);
} finally {
  await cleanup();
}
