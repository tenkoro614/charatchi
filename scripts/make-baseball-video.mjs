// Builds marketing/assets/tiktok-baseball-<lang>.mp4 (1080×1920, about 32 s, with sound): もちもちベースボール,
// recorded from the game itself, with captions and an end card.
// Usage: node scripts/make-baseball-video.mjs [ja|en] [seed]
// It runs its own copy of the game (no login, no AI keys, a throw-away pet, the clock set to the afternoon), drives
// it in headless Google Chrome at phone size, and records the screen plus every sound the game plays.
// A whole three-inning game is played by a scripted hand that uses the game as a player does (it points the bat,
// presses the button, picks a pitch and times the ring, with a person's small misses). The video shows the captain
// select and the line-up, then a hit, a home run and a strikeout from that game, and its result.
// Only a game with those moments that the player wins by a few runs is kept; otherwise the next seed is played.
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
if (!["ja", "en"].includes(lang)) throw new Error("usage: make-baseball-video.mjs [ja|en] [seed]");
const SEED = Number(seedArg);
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TEXT = {
  ja: {
    name: "モチ",
    captions: { intro: "ペットと やきゅうゲーム！", select: "もち 10ぴき ・ 3イニング しょうぶ", lineup: "モチの チームと たいけつ！", hit: "ボールに あわせて… スイング！", homer: "いった〜！ ホームラン！", strikeout: "なげるのも きみ！ さんしん！", result: "ペットの チームに かてる？" },
    roster: "うって、なげて、3イニング！",
    title: "キャラっち", sub: ["写真を食べて しんかする ペット"], ask: ["ペットの チームに かてる？", "あそんでみて！"],
  },
  en: {
    name: "Mochi",
    captions: { intro: "Baseball with my pet!", select: "Ten mochi · three innings", lineup: "My team v my pet's team!", hit: "Line it up… and swing!", homer: "Going, going… home run!", strikeout: "You pitch too. Strikeout!", result: "Can you beat your pet's team?" },
    roster: "Bat, pitch, three innings!",
    title: "Charatchi", sub: ["A pet that evolves", "by eating your photos"], ask: ["Can you beat your pet?", "Come and try!"],
  },
}[lang];

const W = 1080, H = 1920, FPS = 30, RATE = 44100;
const VIEW = { width: 450, height: 800, scale: 2.4 }; // 450 × 2.4 = 1080
const CAPTAIN = "mochi";
const LOOKS = ["panda", "rocket"]; // the captains looked at before the one that is picked
const HAND = { aim: 0.2, time: 0.032, ring: 0.03 }; // how far off the scripted hand is: zone units, seconds, seconds
const MOST = { margin: 5, runs: 7 }; // a win bigger than this is not kept
const OUTRO = 4.5;
// Phones taller than 9:16 (an iPhone 15 is 19.5:9) fill the screen by cutting about 100 px off each side, and the
// apps lay their buttons over the right edge and their caption over the bottom. So everything that matters sits in
// a column 800 px wide in the middle, and nothing goes below about y = 1500.
const SAFE = { x: 140, w: 800 };
// The video shows the game itself, cut out of the phone screen and enlarged: on the captain select the whole
// game area, and in a game a window from the top of the picture down (the picture, the line under it, the touch pad).
const BLOCK = { x: SAFE.x, y: 290, w: SAFE.w, h: 1130 }; // where that sits in the video, under the caption
const WINDOW = { pad: 4, h: 566 }; // the game window in page pixels: a margin round the picture, and how far down it goes
const FONT = "'Hiragino Maru Gothic ProN', 'Hiragino Sans', sans-serif";
const COCOA = "#5a3a2c", PAPER = "#fffdf8", PINK = "#e0507a", CREAM = "#fff3e4";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "charatchi-baseball-"));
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

// The scripted hand, run in the page once the game is up. It plays the player's team through the game's own
// controls (it moves the spot the player points at, presses the pad's button, taps a pitch), and keeps a log of
// every pitch for the cut: { start, flight, result, next (real ms), mode, kind, runs, swung, ... }.
const BOT = (seed) => `(() => {
  const area = document.querySelector("#game-area");
  const w = area.querySelector(".ball-wrap"), v = w.view, game = w.game;
  let s = ${seed} >>> 0;
  const rand = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const bell = () => Math.sqrt(-2 * Math.log(1 - rand() * 0.999999)) * Math.cos(2 * Math.PI * rand());
  const log = (window.__ball = { pitches: [], over: 0, final: null });
  const button = area.querySelector(".ball-pad .race-charge");
  const press = () => {
    button.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerType: "mouse" }));
    setTimeout(() => button.dispatchEvent(new PointerEvent("pointerup", { bubbles: true })), 120);
  };
  const toward = (x, y, k) => {
    v.aim.x += (x - v.aim.x) * k;
    v.aim.y += (y - v.aim.y) * k;
  };
  let phase = "", cur = null, plan = null, pressed = 0, last = performance.now();
  function tick(now) {
    if (!document.body.contains(w)) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const wall = Date.now();
    if (v.phase !== phase) {
      phase = v.phase;
      if (phase === "set" || phase === "aim") {
        if (cur && !cur.next) cur.next = wall;
        if (cur && cur.field && !cur.fieldEnd) cur.fieldEnd = wall; // the next pitch began the moment the play was over
        cur = { start: wall, mode: v.mode, inning: game.inning, outs: game.outs, strikes: game.strikes, half: game.half, score: [...game.score] };
        log.pitches.push(cur);
        pressed = 0;
        plan = null;
      }
      if (phase === "flight" && cur) Object.assign(cur, { flight: wall, type: v.pitch.type });
      if (phase === "result" && cur) Object.assign(cur, { result: wall, swung: Boolean(v.swing) });
      if (phase === "idle" && cur && !cur.next) cur.next = wall;
    }
    // What the pitch came to, once the screen has got that far.
    if (cur && cur.result && !cur.kind && wall - cur.result > 450) {
      if (v.view === "field" && v.play) Object.assign(cur, { kind: v.play.kind, runs: v.play.runs, hit: v.play.hit, sweet: Boolean(v.play.sweet), field: wall });
      else cur.kind = v.kept && cur.strikes === 2 && (game.outs > cur.outs || game.half !== cur.half || game.over) ? "strikeout" : "pitch";
    }
    if (cur && cur.field && !cur.fieldEnd && v.view !== "field") cur.fieldEnd = wall;
    if (!log.over && area.querySelector(".ball-result")) {
      log.over = wall;
      log.final = { score: [...game.score], hits: [...game.hits], homers: [...game.homers], line: game.line };
    }

    if (v.mode === "bat") {
      if (v.phase === "flight" && v.pitch) {
        const p = v.pitch, gone = (now - v.t0) / 1000;
        if (!plan) {
          const strike = Math.abs(p.end.x) <= 1.15 && Math.abs(p.end.y) <= 1.15;
          plan = { x: p.end.x + bell() * ${HAND.aim}, y: p.end.y - v.reach.b * 0.18 + bell() * ${HAND.aim}, swing: strike || rand() < 0.12, at: p.time + bell() * ${HAND.time} - 0.008 };
        }
        if (gone / p.time > 0.3) toward(plan.x, plan.y, 1 - Math.exp(-dt * 10));
        if (plan.swing && !pressed && gone >= plan.at) {
          pressed = 1;
          press();
        }
      } else if (v.phase === "set" || v.phase === "windup") toward(0, 0, 1 - Math.exp(-dt * 4));
    } else if (v.mode === "pitch") {
      if (v.phase === "aim") {
        if (!plan) {
          const types = [...area.querySelectorAll(".ball-pitches button")];
          const n = rand() < (game.strikes === 2 ? 0.25 : 0.45) ? 0 : 1 + Math.floor(rand() * 2);
          plan = { from: now, tap: types[n], x: (rand() < 0.5 ? -1 : 1) * 0.85, y: rand() < 0.75 ? -0.85 : 0.8, off: bell() * ${HAND.ring} };
        }
        if (plan.tap && now >= plan.from + 380) {
          plan.tap.click();
          plan.tap = null;
        }
        if (now >= plan.from + 250) toward(plan.x, plan.y, 1 - Math.exp(-dt * 7));
        if (!pressed && now >= plan.from + 1050) {
          pressed = 1;
          press();
        }
      }
      if (v.phase === "ring" && pressed === 1 && plan && now >= v.ring + 800 + plan.off * 1000 - 8) {
        pressed = 2;
        press();
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  return true;
})()`;

// What the page says about the game, for the script to follow along.
const WATCH = `(() => {
  const area = document.querySelector("#game-area");
  const wrap = area?.querySelector(".ball-wrap");
  if (!wrap?.view) return null;
  const r = wrap.getBoundingClientRect();
  const pad = area.querySelector(".ball-pad")?.getBoundingClientRect();
  const log = window.__ball;
  return {
    over: log?.over ?? 0, pitches: log?.pitches.length ?? 0, score: wrap.game.score, inning: wrap.game.inning, half: wrap.game.half,
    box: { x: r.x, y: r.y, w: r.width, h: r.height }, deep: pad && pad.height ? pad.bottom - r.y : 0,
  };
})()`;

async function openGame(page, seed) {
  await page.send("Page.navigate", { url: "about:blank" });
  await sleep(200);
  await page.send("Page.navigate", { url: `${origin}/#seed=${seed}` });
  await page.waitFor(`!document.querySelector("#home").hidden && !document.querySelector("#play-btn").disabled`, "the home screen");
  await sleep(500);
  await page.click("#play-btn");
  await page.click('[data-game="mochibaseball"]');
  await page.waitFor(`document.querySelectorAll("#game-area .fight-pick").length === 10`, "the ten mochi");
  await sleep(500);
}

/** Follows the game until `until(state)` says to stop, noting where the picture was on the page. */
async function follow(page, until, ms, boxes, depth) {
  let state = null;
  for (const stop = Date.now() + ms; Date.now() < stop; await sleep(60)) {
    state = await page.evaluate(WATCH);
    if (!state) continue;
    if (boxes.at(-1)?.y !== state.box.y) boxes.push({ at: Date.now(), ...state.box });
    depth.most = Math.max(depth.most, state.deep);
    if (until(state)) return state;
  }
  throw new Error("the game did not get there in time");
}

/**
 * Plays whole games until one has what the video needs. Returns { frames, sounds, from, cut (the select gives
 * way to the game), area, boxes, deep, log }, all times in real milliseconds.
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

  // Frames go straight to disk: a whole game would not fit in memory.
  const framesDir = process.env.RECORDING ? path.resolve(process.env.RECORDING) : tmp;
  await fs.mkdir(framesDir, { recursive: true });
  let frames = [];
  let take = 0;
  const writes = [];
  page.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    const frame = { at: metadata.timestamp * 1000, file: path.join(framesDir, `${lang}-t${take}-${frames.length}.jpg`) };
    frames.push(frame);
    writes.push(fs.writeFile(frame.file, Buffer.from(data, "base64")));
    page.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });

  for (let attempt = 0; attempt < 10; attempt++) {
    const seed = SEED + attempt;
    await openGame(page, seed);
    take += 1;
    frames = [];
    await page.send("Page.startScreencast", { format: "jpeg", quality: 90, maxWidth: W, maxHeight: H, everyNthFrame: 2 });
    await sleep(400);
    const from = Date.now() - 250;
    for (const id of [...LOOKS, CAPTAIN]) {
      await sleep(620);
      await page.click(`#game-area .fight-pick[data-id="${id}"]`);
    }
    await sleep(800);
    const area = await page.evaluate(`(() => { const r = document.querySelector("#game-area").getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()`);
    await page.click("#game-area .next-btn");
    await page.waitFor(WATCH, "the game");
    const cut = Date.now();
    await page.evaluate(`document.querySelector("#game-area").classList.add("touch")`);
    await page.evaluate(BOT(seed * 7 + 3));
    const boxes = [], depth = { most: 0 };
    let said = 0;
    await follow(page, (s) => {
      if (s.pitches >= said + 25) {
        said = s.pitches;
        console.log(`    ${s.pitches} pitches: ${s.half ? "bottom" : "top"} ${s.inning}, ${s.score.join("-")}`);
      }
      return s.over;
    }, 600_000, boxes, depth);
    const overAt = Date.now();
    await follow(page, () => Date.now() >= overAt + 3600, 10_000, boxes, depth);
    await page.send("Page.stopScreencast");
    await Promise.all(writes.splice(0));
    const log = await page.evaluate("window.__ball");
    const [mine, pets] = log.final.score;
    const scenes = choose(log);
    console.log(`  seed ${seed}: ${mine}-${pets}, ${log.final.hits[0]} hits, ${log.final.homers[0]} home runs, ${log.pitches.filter((p) => p.kind === "strikeout" && p.mode === "pitch").length} strikeouts thrown, ${frames.length} frames${scenes ? "" : " (not kept)"}`);
    if (scenes && mine > pets && mine - pets <= MOST.margin && mine <= MOST.runs) {
      return { frames, sounds: await page.evaluate("window.__sounds"), from, cut, area, boxes, deep: Math.ceil(depth.most), log, scenes };
    }
    await Promise.all(frames.map((frame) => fs.rm(frame.file, { force: true })));
  }
  throw new Error("no game worth showing: try another seed");
}

/** The moments of a game the video shows, or null when it has not got them: a hit, a home run, a strikeout. */
function choose(log) {
  const done = log.pitches.filter((p) => p.kind && p.flight && p.result);
  const best = (list, score) => list.reduce((top, p) => (!top || score(p) > score(top) ? p : top), null);
  const homer = best(done.filter((p) => p.mode === "bat" && p.kind === "homer" && p.fieldEnd), (p) => p.runs + (p.sweet ? 0.5 : 0));
  const strikeout = best(done.filter((p) => p.mode === "pitch" && p.kind === "strikeout"), (p) => (p.swung ? 1 : 0));
  if (!homer || !strikeout) return null;
  const hit = best(done.filter((p) => p.mode === "bat" && ["single", "double", "triple"].includes(p.kind) && p.fieldEnd && p !== homer), (p) => p.runs * 2 + p.hit);
  const scenes = [];
  if (hit) scenes.push({ caption: "hit", from: hit.flight - 900, to: hit.fieldEnd + 100 });
  scenes.push({ caption: "homer", from: homer.flight - 900, to: homer.fieldEnd + 100 });
  scenes.push({ caption: "strikeout", from: strikeout.start + 150, to: strikeout.result + 1150 });
  return scenes.sort((a, b) => a.from - b.from);
}

// ------------------------------------------------------------------ the cut: what is on screen when

/** The parts of the video in order: { from, to (real ms), at (video seconds), caption }. */
function timeline(clip) {
  const parts = [
    { from: clip.from, to: clip.cut, caption: "intro", then: { after: 1.3, caption: "select" }, select: true },
    { from: clip.cut, to: clip.cut + 2400, caption: "lineup" },
    ...clip.scenes,
    { from: clip.log.over - 250, to: clip.log.over + 3300, caption: "result" },
  ];
  let at = 0;
  for (const part of parts) {
    part.at = at;
    part.length = (part.to - part.from) / 1000;
    at += part.length;
  }
  return { parts, play: at };
}

// ------------------------------------------------------------------ sound

/** The game's own tune all the way through, and every effect it played, moved to where the cut puts it. */
function soundtrack(clip, { parts, play }, seconds) {
  const out = new Float32Array(Math.ceil(seconds * RATE));
  const mix = (samples, t, volume, step = 1) => {
    const start = Math.round(t * RATE);
    for (let i = 0; i * step < samples.length && start + i < out.length; i++) if (start + i >= 0) out[start + i] += samples[Math.floor(i * step)] * volume;
  };
  const tune = renderMusic("mochibaseball", RATE);
  for (let t = 0; t < seconds; t += tune.length / RATE) mix(tune, t, 0.3);
  for (const part of parts) {
    for (const { at, id, gain, loop } of clip.sounds.log) {
      if (loop || at < part.from || at >= part.to) continue;
      const { rate, samples } = clip.sounds.buffers[id];
      mix(Float32Array.from(samples, (v) => v / 32767), part.at + (at - part.from) / 1000, gain * 2, rate / RATE);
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
const caption = (key) => words([TEXT.captions[key]], { y: 208, size: fit(TEXT.captions[key], lang === "ja" ? 64 : 68, SAFE.w - 70), panel: true });
const cream = await sharp({ create: { width: W, height: H, channels: 3, background: CREAM } }).png().toBuffer();
// The game sits on a sheet of the game's own paper, with rounded corners and the cocoa outline.
const RADIUS = 46;
const blockMask = Buffer.from(`<svg width="${BLOCK.w}" height="${BLOCK.h}"><rect width="${BLOCK.w}" height="${BLOCK.h}" rx="${RADIUS}"/></svg>`);
const paper = await sharp({ create: { width: BLOCK.w, height: BLOCK.h, channels: 3, background: PAPER } }).png().toBuffer();
const blockFrame = await layer("block-frame", `<rect x="${BLOCK.x}" y="${BLOCK.y}" width="${BLOCK.w}" height="${BLOCK.h}" rx="${RADIUS}" fill="none" stroke="${COCOA}" stroke-width="8"/>`);

/** The part of a recorded frame the video shows at this moment, enlarged onto the sheet. */
async function gameShot(clip, part, frame, realTime) {
  const { width, height } = await once(`size|${frame.file}`, () => sharp(frame.file).metadata());
  const k = width / VIEW.width; // recorded pixels per page pixel
  let box;
  if (part.select) box = clip.area;
  else {
    const seen = clip.boxes.findLast((b) => b.at <= realTime) ?? clip.boxes[0];
    box = { x: seen.x - WINDOW.pad, y: seen.y - WINDOW.pad, w: seen.w + WINDOW.pad * 2, h: Math.max(WINDOW.h, clip.deep + WINDOW.pad * 2 + 12) }; // the pad, and the shadow under its button
  }
  const left = Math.max(0, Math.round(box.x * k));
  const top = Math.max(0, Math.round(box.y * k));
  const cut = { left, top, width: Math.min(width - left, Math.round(box.w * k)), height: Math.min(height - top, Math.round(box.h * k)) };
  // Enlarged by the same amount both ways, so nothing is squashed: as wide as the sheet, or as tall if that comes first.
  const grow = Math.min(BLOCK.w / cut.width, BLOCK.h / cut.height);
  const wide = Math.round(cut.width * grow);
  const tall = Math.round(cut.height * grow);
  const shot = await sharp(frame.file).extract(cut).resize(wide, tall, { fit: "fill" }).toBuffer();
  // The captain select is not the sheet's shape: it sits in the middle of it.
  return sharp(paper).composite([{ input: shot, left: Math.round((BLOCK.w - wide) / 2), top: part.select ? Math.round((BLOCK.h - tall) / 2) : 0 }]).png().toBuffer()
    .then((flat) => sharp(flat).composite([{ input: blockMask, blend: "dest-in" }]).png({ compressionLevel: 1 }).toBuffer());
}

const fighter = (id, size) => once(`f|${id}|${size}`, () => sharp(path.join(root, "public", "fighters", id, "win.webp")).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer());
/** One line under the game. */
const roster = () => layer("roster", `<text x="${W / 2}" y="1486" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="${fit(TEXT.roster, 50)}" fill="${COCOA}">${esc(TEXT.roster)}</text>`);
let cursor = 0; // the frames are in order, and so is the video within a part
async function picture(t, clip, { parts, play }) {
  if (t < play) {
    const part = parts.findLast((p) => t >= p.at) ?? parts[0];
    // The newest recorded frame at this moment of the game.
    const at = part.from + (t - part.at) * 1000;
    const frames = clip.frames;
    if (frames[cursor].at > at) cursor = 0;
    while (cursor + 1 < frames.length && frames[cursor + 1].at <= at) cursor += 1;
    const frame = frames[cursor];
    const shot = await once(`shot|${part.at}|${frame.file}`, () => gameShot(clip, part, frame, at));
    if (cache.size > 90) for (const key of [...cache.keys()].filter((k) => (k.startsWith("shot|") || k.startsWith("size|")) && !k.endsWith(frame.file))) cache.delete(key);
    const which = part.then && t - part.at >= part.then.after ? part.then.caption : part.caption;
    const out = [{ input: shot, left: BLOCK.x, top: BLOCK.y }, { input: blockFrame }, { input: await caption(which) }, { input: await roster() }];
    return sharp(cream).composite(out).removeAlpha().raw().toBuffer();
  }
  // The end card: five of the mochi hopping in turn.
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
  // With RECORDING=<folder>, the game that is recorded is kept there, and a later run draws the video from it again.
  const kept = process.env.RECORDING ? path.join(path.resolve(process.env.RECORDING), `clip-${lang}.json`) : null;
  let clip = kept ? await fs.readFile(kept, "utf8").then(JSON.parse, () => null) : null;
  if (!clip) {
    clip = await record();
    if (kept) await fs.writeFile(kept, JSON.stringify(clip));
  }
  const cut = timeline(clip);
  const seconds = cut.play + OUTRO;
  console.log(`recorded ${clip.frames.length} frames; ${cut.parts.map((p) => `${p.caption} ${p.length.toFixed(1)}`).join(", ")}; ${seconds.toFixed(1)} s in all; the pad ends ${clip.deep} px under the top of the picture`);
  for (const part of cut.parts) {
    const seen = clip.frames.filter((frame) => frame.at >= part.from && frame.at < part.to).length;
    if (seen < part.length * 10) throw new Error(`the recording of "${part.caption}" is too choppy to use (${seen} frames in ${part.length.toFixed(1)} s)`);
  }

  const outFile = path.join(root, "marketing", "assets", `tiktok-baseball-${lang}.mp4`);
  const wavFile = path.join(tmp, "sound.wav");
  await fs.writeFile(wavFile, soundtrack(clip, cut, seconds));
  const ffmpeg = spawn("ffmpeg", [
    "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-", "-i", wavFile,
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", outFile,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  for (let i = 0; i < Math.round(FPS * seconds); i++) {
    const data = await picture(i / FPS, clip, cut);
    if (!ffmpeg.stdin.write(data)) await new Promise((resolve) => ffmpeg.stdin.once("drain", resolve));
  }
  ffmpeg.stdin.end();
  await new Promise((resolve, reject) => ffmpeg.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)))));
  console.log(outFile);
} finally {
  await cleanup();
}
