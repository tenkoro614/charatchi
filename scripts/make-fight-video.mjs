// Builds marketing/assets/tiktok-fight-<lang>.mp4 (1080×1920, about 30 s, with sound): もちもちファイト at double
// speed, recorded from the game itself, with captions and an end card.
// Usage: node scripts/make-fight-video.mjs [ja|en] [seed]
// It runs its own copy of the game (no login, no AI keys, a throw-away pet, the clock set to the afternoon), drives
// it in headless Google Chrome at phone size, and records the screen plus every sound the game plays.
// Two matches are played in the game's attract mode (a pilot plays the player's side too, as well as the pet
// plays its own): the video shows the fighter select on the world map and the first round of one, then the third,
// deciding round of another (its first two rounds are hurried through unseen), both at twice their real speed.
// Only close rounds are kept (the winner has little health left); a match that is one-sided, or runs too long,
// is played again with the next seed.
// Needs ffmpeg and Google Chrome.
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
import { renderSfx, renderMusic } from "../public/sound.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [lang = "ja", seedArg = "1"] = process.argv.slice(2);
if (!["ja", "en"].includes(lang)) throw new Error("usage: make-fight-video.mjs [ja|en] [seed]");
const SEED = Number(seedArg);
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TEXT = {
  ja: {
    name: "モチ",
    captions: ["ペットと かくとうゲーム！", "せかいの もち 10ぴき", "あいては ペットが そうさ！", "1-1。さいごの ラウンド！"],
    fast: "▶▶ 2ばいそく", roster: "10ぴきの ファイター ・ 10の くに",
    title: "キャラっち", sub: ["写真を食べて しんかする ペット"], ask: ["きみは ペットに かてる？", "あそんでみて！"],
  },
  en: {
    name: "Mochi",
    captions: ["A fighting game with my pet!", "Ten mochi from around the world", "My pet controls the rival!", "1-1. The deciding round!"],
    fast: "▶▶ 2x speed", roster: "Ten fighters · ten countries",
    title: "Charatchi", sub: ["A pet that evolves", "by eating your photos"], ask: ["Can you beat your pet?", "Come and try!"],
  },
}[lang];

const W = 1080, H = 1920, FPS = 30, RATE = 44100;
const VIEW = { width: 450, height: 800, scale: 2.4 }; // 450 × 2.4 = 1080
const SPEED = 2; // the fights are shown at twice their real speed
const ROUND = [9, 26]; // a round shorter or longer than this (real seconds) is played again
const LEVEL = "normal"; // how well both sides play: evenly matched, and quick to trade hits
const CLOSE = [55, 45]; // the most health a round's winner may have left: in the first clip, and in the deciding round
const OUTRO = 4.5;
// Phones taller than 9:16 (an iPhone 15 is 19.5:9) fill the screen by cutting about 100 px off each side, and the
// apps lay their buttons over the right edge and their caption over the bottom. So everything that matters sits in
// a column 800 px wide in the middle, and nothing goes below about y = 1500.
const SAFE = { x: 140, w: 800 };
// The video shows the game itself, cut out of the phone screen and enlarged: on the fighter select the whole
// game area, and in a fight a window from the top of the ring down (the ring, the line under it, the touch pad).
const BLOCK = { x: SAFE.x, y: 290, w: SAFE.w, h: 1010 }; // where that sits in the video, under the caption
const WINDOW = { pad: 6, h: 536 }; // the fight window in page pixels: a margin round the ring, and how far down it goes
const FONT = "'Hiragino Maru Gothic ProN', 'Hiragino Sans', sans-serif";
const COCOA = "#5a3a2c", PAPER = "#fffdf8", PINK = "#e0507a", CREAM = "#fff3e4";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "charatchi-fight-"));
const children = [];
let server = null;
const cleanup = async () => {
  for (const child of children) child.kill();
  server?.closeAllConnections?.();
  await new Promise((resolve) => (server ? server.close(resolve) : resolve()));
  await fs.rm(tmp, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }); // the browser takes a moment to let go of its files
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

const port = 4500 + (process.pid % 50);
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

// What the page says about the match, for the script to follow along.
const WATCH = `(() => {
  const w = document.querySelector("#game-area .fight-wrap")?.world;
  const r = document.querySelector("#game-area .fight-wrap")?.getBoundingClientRect();
  return w ? { round: w.round, phase: w.phase, over: w.over, winner: w.winner, wins: w.wins, kits: w.fighters.map((f) => f.kit), out: w.fighters.map((f) => f.state === "ko"), hp: w.fighters.map((f) => Math.round(f.hp)), box: { x: r.x, y: r.y, w: r.width, h: r.height } } : null;
})()`;

async function openGame(page, seed) {
  await page.send("Page.navigate", { url: "about:blank" });
  await sleep(200);
  await page.send("Page.navigate", { url: `${origin}/#seed=${seed}` });
  await page.waitFor(`!document.querySelector("#home").hidden && !document.querySelector("#play-btn").disabled`, "the home screen");
  await sleep(500);
  await page.click("#play-btn");
  await page.click('[data-game="mochifight"]');
  await page.waitFor(`document.querySelectorAll("#game-area .fight-pick").length === 10`, "the ten fighters");
  await sleep(500);
}

/**
 * Starts the match: the plane flies to the stage, then the ring comes up. The touch pad is shown as on a phone,
 * and a pilot as good as the pet plays the player's side. With `skipTo`, the rounds before that one are hurried
 * through. Returns when the ring appeared.
 */
async function startMatch(page, skipTo = 1) {
  await page.click(`#game-area .fight-levels [data-level="${LEVEL}"]`);
  await sleep(350);
  await page.click("#game-area .next-btn");
  await page.waitFor(WATCH, "the match");
  const shown = Date.now();
  await page.evaluate(`(() => { document.querySelector("#game-area").classList.add("touch"); document.querySelector("#game-area .fight-wrap").demo("${LEVEL}", 8, ${skipTo}); })()`);
  return shown;
}

/**
 * Follows a match until `until(state, marks)` says to stop. Returns the real times at which each round began
 * to fight and ended, where the ring was on the page (`boxes`), and the last state seen.
 */
async function follow(page, until, ms = 120_000, marks = { fight: {}, end: {}, ready: {}, boxes: [] }) {
  let state = null;
  for (const stop = Date.now() + ms; Date.now() < stop; await sleep(40)) {
    state = await page.evaluate(WATCH);
    const now = Date.now();
    // Where the ring is on the page (it moves when the sheet around it changes height).
    if (marks.boxes.at(-1)?.y !== state.box.y) marks.boxes.push({ at: now, ...state.box });
    if (state.phase === "ready") marks.ready[state.round] ??= now;
    if (state.phase === "fight") marks.fight[state.round] ??= now;
    if (state.phase === "ko" || state.over) marks.end[state.round] ??= now;
    if (until(state, marks)) return { marks, state };
  }
  throw new Error("the match did not get there in time");
}

/**
 * Records the two clips. Each is { frames, sounds, from, to, cut?: real time at which the select screen gives
 * way to the fight }, all times in real milliseconds.
 */
async function record() {
  setClock(0, 14, 0);
  await startGame();
  await call("/api/pet", { name: TEXT.name, tz: Intl.DateTimeFormat().resolvedOptions().timeZone });
  const page = await startBrowser(port + 100);
  await page.send("Page.enable");
  await page.send("Runtime.enable");
  await page.send("Emulation.setDeviceMetricsOverride", { width: VIEW.width, height: VIEW.height, deviceScaleFactor: VIEW.scale, mobile: true });
  await page.send("Page.addScriptToEvaluateOnNewDocument", { source: INIT });

  // Frames go straight to disk: two whole matches would not fit in memory.
  let frames = [];
  let take = 0;
  const writes = [];
  page.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    const frame = { at: metadata.timestamp * 1000, file: path.join(tmp, `t${take}-${frames.length}.jpg`) };
    frames.push(frame);
    writes.push(fs.writeFile(frame.file, Buffer.from(data, "base64")));
    page.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  const roll = async () => {
    take += 1;
    frames = [];
    await page.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
    await sleep(400);
  };
  const cut = async () => {
    await page.send("Page.stopScreencast");
    await Promise.all(writes.splice(0));
    return frames;
  };
  /** Throws a take away. */
  const drop = (list) => Promise.all(list.map((frame) => fs.rm(frame.file, { force: true })));
  const length = (marks, round) => (marks.end[round] - marks.fight[round]) / 1000;
  const fits = (seconds) => seconds >= ROUND[0] && seconds <= ROUND[1];

  // Clip one: a look at the ten fighters, the pet's pick, and the whole first round.
  let first = null;
  for (let attempt = 0; attempt < 10 && !first; attempt++) {
    const seed = SEED + attempt;
    await openGame(page, seed);
    await roll();
    const from = Date.now() - 250;
    // A look round the world: some fighters picked on the map, some in the grid.
    for (const pick of ['.fight-pin[data-id="panda"]', '.fight-pick[data-id="pinata"]', '.fight-pin[data-id="pyramid"]', '.fight-pick[data-id="rocket"]']) {
      await sleep(620);
      await page.click(`#game-area ${pick}`);
    }
    await sleep(700);
    const area = await page.evaluate(`(() => { const r = document.querySelector("#game-area").getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()`);
    const started = await startMatch(page);
    const { marks, state } = await follow(page, (s, m) => m.end[1] !== undefined);
    await sleep(1500);
    const to = Date.now();
    const shots = await cut();
    const left = Math.max(...state.hp);
    console.log(`  clip 1, seed ${seed}: rocket v ${state.kits[1]}, round 1 took ${length(marks, 1).toFixed(1)} s, the winner had ${left} health left`);
    if (!fits(length(marks, 1)) || !state.out.some(Boolean) || left > CLOSE[0]) {
      await drop(shots);
      continue;
    }
    first = { frames: shots, sounds: await page.evaluate("window.__sounds"), from, to, cut: started, kits: state.kits, area, boxes: marks.boxes };
  }
  if (!first) throw new Error("no first round fitted: try another seed");

  // Clip two: another pair, another country, and a third round that decides the match (with the result after it).
  for (let attempt = 0; attempt < 24; attempt++) {
    const seed = SEED + 100 + attempt;
    await openGame(page, seed);
    await page.click('#game-area .fight-pick[data-id="carnival"]');
    await sleep(300);
    await roll();
    await startMatch(page, 3);
    const early = await page.evaluate(WATCH);
    if (first.kits.includes(early.kits[1])) {
      await drop(await cut());
      continue; // the pet picked a fighter the first clip already showed
    }
    // No need to watch a match that is settled in two rounds.
    const settled = await follow(page, (s) => s.over || Math.max(...s.wins) === 2);
    const marks = settled.marks;
    if (settled.state.round < 3) {
      await drop(await cut());
      console.log(`  clip 2, seed ${seed}: carnival v ${settled.state.kits[1]}, over in two rounds`);
      continue;
    }
    const { state } = await follow(page, (s) => s.over, 20_000, marks); // the winner is only named once the match is over
    const overAt = Date.now();
    const until = overAt + 3200; // the result (the sheet changes height when it comes up)
    await follow(page, () => Date.now() >= until, 10_000, marks);
    const to = Date.now();
    const shots = await cut();
    const last = state.round;
    const left = Math.max(...state.hp);
    console.log(`  clip 2, seed ${seed}: carnival v ${state.kits[1]}, ${state.wins.join("-")}, round ${last} took ${length(marks, last).toFixed(1)} s, the winner had ${left} health left`);
    if (state.winner === null || !fits(length(marks, last)) || !state.out.some(Boolean) || left > CLOSE[1]) {
      await drop(shots);
      continue;
    }
    if (process.env.CHECK_REWARD) {
      // Not for the video: go on to the reward screen and say what it shows.
      await page.click("#game-area .next-btn");
      console.log(`  reward screen: ${await page.waitFor(`document.querySelector("#game-area .reward-line")?.textContent`, "the reward screen")} / ${await page.evaluate(`[...document.querySelectorAll("#game-area .reward-row")].map((r) => r.textContent.trim()).join(" | ")`)}`);
    }
    const from = marks.ready[last] - 150;
    const kept = shots.filter((frame) => frame.at >= from - 500);
    return [first, { frames: kept, sounds: await page.evaluate("window.__sounds"), from, to, over: overAt, kits: state.kits, boxes: marks.boxes }];
  }
  throw new Error("no deciding round fitted: try another seed");
}

// ------------------------------------------------------------------ the cut: what is on screen when

/** The parts of the video in order: { clip, from, to (real ms), speed, at (video seconds), caption }. */
function timeline([one, two]) {
  const parts = [
    { clip: one, from: one.from, to: one.cut, speed: SPEED, caption: 1, select: true },
    { clip: one, from: one.cut, to: one.to, speed: SPEED, caption: 2 },
    { clip: two, from: two.from, to: two.over + 500, speed: SPEED, caption: 3 },
    { clip: two, from: two.over + 500, to: two.to, speed: 1, caption: 3 }, // the result, at its own pace
  ];
  let at = 0;
  for (const part of parts) {
    part.at = at;
    part.length = (part.to - part.from) / 1000 / part.speed;
    at += part.length;
  }
  parts[0].caption = 0; // the very first seconds say what this is...
  parts[0].then = { after: 1.3, caption: 1 }; // ...then what is on screen
  return { parts, play: at };
}

// ------------------------------------------------------------------ sound

/** The game's own tune all the way through, and every effect it played, moved to where the cut puts it. */
function soundtrack({ parts, play }, seconds) {
  const out = new Float32Array(Math.ceil(seconds * RATE));
  const mix = (samples, t, volume, step = 1) => {
    const start = Math.round(t * RATE);
    for (let i = 0; i * step < samples.length && start + i < out.length; i++) if (start + i >= 0) out[start + i] += samples[Math.floor(i * step)] * volume;
  };
  const tune = renderMusic("mochifight", RATE);
  for (let t = 0; t < seconds; t += tune.length / RATE) mix(tune, t, 0.3);
  for (const part of parts) {
    for (const { at, id, gain, loop } of part.clip.sounds.log) {
      if (loop || at < part.from || at >= part.to) continue;
      const { rate, samples } = part.clip.sounds.buffers[id];
      mix(Float32Array.from(samples, (v) => v / 32767), part.at + (at - part.from) / 1000 / part.speed, gain * 2, rate / RATE);
    }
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
const caption = (index) => words([TEXT.captions[index]], { y: 208, size: fit(TEXT.captions[index], lang === "ja" ? 64 : 68, SAFE.w - 70), panel: true });
const cream = await sharp({ create: { width: W, height: H, channels: 3, background: CREAM } }).png().toBuffer();
// The game sits on a sheet of the game's own paper, with rounded corners and the cocoa outline.
const RADIUS = 46;
const blockMask = Buffer.from(`<svg width="${BLOCK.w}" height="${BLOCK.h}"><rect width="${BLOCK.w}" height="${BLOCK.h}" rx="${RADIUS}"/></svg>`);
const paper = await sharp({ create: { width: BLOCK.w, height: BLOCK.h, channels: 3, background: PAPER } }).png().toBuffer();
const blockFrame = await layer("block-frame", `<rect x="${BLOCK.x}" y="${BLOCK.y}" width="${BLOCK.w}" height="${BLOCK.h}" rx="${RADIUS}" fill="none" stroke="${COCOA}" stroke-width="8"/>`);
const FIGHTERS = ["mochi", "rocket", "peacock", "pizza", "carnival", "panda", "cuckoo", "pinata", "pyramid", "balloon"];

/** The part of a recorded frame the video shows at this moment, enlarged onto the sheet. */
async function gameShot(part, frame, realTime) {
  const { width, height } = await once(`size|${frame.file}`, () => sharp(frame.file).metadata());
  const k = width / VIEW.width; // recorded pixels per page pixel
  let box;
  if (part.select) box = part.clip.area;
  else {
    const ring = part.clip.boxes.findLast((b) => b.at <= realTime) ?? part.clip.boxes[0];
    box = { x: ring.x - WINDOW.pad, y: ring.y - WINDOW.pad, w: ring.w + WINDOW.pad * 2, h: WINDOW.h };
  }
  const left = Math.max(0, Math.round(box.x * k));
  const top = Math.max(0, Math.round(box.y * k));
  const cut = { left, top, width: Math.min(width - left, Math.round(box.w * k)), height: Math.min(height - top, Math.round(box.h * k)) };
  // Enlarged by the same amount both ways, so nothing is squashed: as wide as the sheet, or as tall if that comes first.
  const grow = Math.min(BLOCK.w / cut.width, BLOCK.h / cut.height);
  const wide = Math.round(cut.width * grow);
  const tall = Math.round(cut.height * grow);
  const shot = await sharp(frame.file).extract(cut).resize(wide, tall, { fit: "fill" }).toBuffer();
  // The fighter select is not the sheet's shape: it sits in the middle of it.
  return sharp(paper).composite([{ input: shot, left: Math.round((BLOCK.w - wide) / 2), top: part.select ? Math.round((BLOCK.h - tall) / 2) : 0 }]).png().toBuffer()
    .then((flat) => sharp(flat).composite([{ input: blockMask, blend: "dest-in" }]).png({ compressionLevel: 1 }).toBuffer());
}

const fighter = (id, size) => once(`f|${id}|${size}`, () => sharp(path.join(root, "public", "fighters", id, "win.webp")).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer());
/** All ten fighters in a row along the bottom, with a line under them. */
const roster = () => once("roster", async () => {
  const size = 76;
  const row = await Promise.all(FIGHTERS.map(async (id, n) => ({
    input: await sharp(path.join(root, "public", "fighters", id, "idle.webp")).resize(size, size).png().toBuffer(),
    left: Math.round(W / 2 + (n - 4.5) * 78 - size / 2), top: 1322,
  })));
  const line = await svg(W, H, `<text x="${W / 2}" y="1468" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="${fit(TEXT.roster, 48)}" fill="${COCOA}">${esc(TEXT.roster)}</text>`);
  return sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([...row, { input: line }]).png().toBuffer();
});
const fastBadge = () => {
  const size = 34;
  const w = ems(TEXT.fast) * size + size * 1.2;
  const y = BLOCK.y + BLOCK.h - size * 1.7 - 24; // bottom middle of the sheet, between the stick and the buttons
  return layer("fast", `<rect x="${(W - w) / 2}" y="${y}" width="${w}" height="${size * 1.7}" rx="${size * 0.85}" fill="${PINK}" stroke="${PAPER}" stroke-width="5"/>
    <text x="${W / 2}" y="${y + size * 1.2}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="${size}" fill="${PAPER}">${esc(TEXT.fast)}</text>`);
};

async function picture(t, { parts, play }) {
  if (t < play) {
    const part = parts.findLast((p) => t >= p.at) ?? parts[0];
    // The newest recorded frame at this moment of the match.
    const at = part.from + (t - part.at) * 1000 * part.speed;
    const frames = part.clip.frames;
    let index = frames.findLastIndex((frame) => frame.at <= at);
    if (index < 0) index = 0;
    const frame = frames[index];
    const shot = await once(`shot|${frame.file}`, () => gameShot(part, frame, at));
    if (cache.size > 90) for (const key of [...cache.keys()].filter((k) => (k.startsWith("shot|") || k.startsWith("size|")) && !k.endsWith(frame.file))) cache.delete(key);
    const which = part.then && t - part.at >= part.then.after ? part.then.caption : part.caption;
    const out = [{ input: shot, left: BLOCK.x, top: BLOCK.y }, { input: blockFrame }, { input: await caption(which) }, { input: await roster() }];
    if (part.speed > 1 && !part.select) out.push({ input: await fastBadge() });
    return sharp(cream).composite(out).removeAlpha().raw().toBuffer();
  }
  // The end card: five of the fighters hopping in turn.
  const u = t - play;
  const size = 176;
  const out = [
    { input: await words([TEXT.title], { y: 430, size: fit(TEXT.title, 150) }) },
    { input: await words(TEXT.sub, { y: 560, size: fit(TEXT.sub, 54) }) },
  ];
  for (const [n, id] of ["panda", "carnival", "mochi", "pinata", "rocket"].entries()) {
    const hop = Math.abs(Math.sin(u * 5.2 + n * 0.9)) * 26;
    out.push({ input: await fighter(id, n === 2 ? size + 44 : size), left: Math.round(W / 2 + (n - 2) * 152 - (n === 2 ? size + 44 : size) / 2), top: Math.round((n === 2 ? 760 : 790) - hop) });
  }
  if (u > 0.8) out.push({ input: await words(TEXT.ask, { y: 1150, size: fit(TEXT.ask, 74), fill: PINK }) });
  if (u > 0.8) out.push({ input: await pill("charatchi.web.app", 1400, 52) });
  return sharp(cream).composite(out).removeAlpha().raw().toBuffer();
}

// ------------------------------------------------------------------ build

try {
  const clips = await record();
  const cut = timeline(clips);
  const seconds = cut.play + OUTRO;
  console.log(`recorded ${clips.map((c) => c.frames.length).join(" + ")} frames; ${seconds.toFixed(1)} s in all`);
  for (const clip of clips) if (clip.frames.length < ((clip.to - clip.from) / 1000) * 10) throw new Error("the recording is too choppy to use");

  const outFile = path.join(root, "marketing", "assets", `tiktok-fight-${lang}.mp4`);
  const wavFile = path.join(tmp, "sound.wav");
  await fs.writeFile(wavFile, soundtrack(cut, seconds));
  const ffmpeg = spawn("ffmpeg", [
    "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-", "-i", wavFile,
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", outFile,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  for (let i = 0; i < Math.round(FPS * seconds); i++) {
    const data = await picture(i / FPS, cut);
    if (!ffmpeg.stdin.write(data)) await new Promise((resolve) => ffmpeg.stdin.once("drain", resolve));
  }
  ffmpeg.stdin.end();
  await new Promise((resolve, reject) => ffmpeg.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)))));
  console.log(outFile);
  if (process.env.KEEP_FRAMES) {
    // For checking the drawing: a few stills from each clip.
    await fs.mkdir(process.env.KEEP_FRAMES, { recursive: true });
    for (const [c, clip] of clips.entries()) {
      const step = Math.max(1, Math.floor(clip.frames.length / 14));
      for (let i = 0, n = 0; i < clip.frames.length; i += step, n++) await fs.copyFile(clip.frames[i].file, path.join(process.env.KEEP_FRAMES, `clip${c + 1}-${String(n).padStart(2, "0")}.jpg`));
    }
  }
} finally {
  await cleanup();
}
