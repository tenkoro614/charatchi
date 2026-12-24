// Renders a show (public/shows/<id>.js) into a movie: marketing/assets/show-<id>-<lang>.mp4, 1080×1920 with sound.
//   node scripts/make-show-video.mjs [id] [ja|en]                       the movie
//   node scripts/make-show-video.mjs [id] [ja|en] still <seconds> <file.jpg>   one frame
//   node scripts/make-show-video.mjs [id] [ja|en] sheet <file.jpg> [t,t,…]     many frames on one sheet, to look over
// The pictures are drawn by public/shows/preview.html in headless Google Chrome, one frame at a time from the frame's own
// time, and the sound is rendered here by the same module, so a run always gives the same movie.
// The movie is framed for the phone apps: the whole stage sits in the part of the picture every phone shows (a
// centered column 800 px wide, above y = 1500) over a blurred copy of itself. FRAME=full fills the picture instead.
// Needs ffmpeg and Chrome (CHROME_PATH to point at another one). No AI, no network. Other scripts call renderShow() (make-study-promo.mjs, make-study-video.mjs).
import path from "node:path";
import os from "node:os";
import fs from "node:fs/promises";
import http from "node:http";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const WIDTH = 1080, HEIGHT = 1920, RATE = 44100;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };

/** Serves public/ from this machine only, so the page can import the modules and load the pictures. */
export async function serve() {
  const server = http.createServer(async (req, res) => {
    try {
      const file = path.join(root, "public", decodeURIComponent(new URL(req.url, "http://x").pathname));
      const inside = file.startsWith(path.join(root, "public") + path.sep);
      if (!inside || !TYPES[path.extname(file)]) throw new Error("not served");
      const data = await fs.readFile(file);
      res.writeHead(200, { "Content-Type": TYPES[path.extname(file)], "Cache-Control": "no-store" });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return server;
}

/** A minimal Chrome DevTools Protocol client over Node's built-in WebSocket. */
export async function startBrowser(tmp, children) {
  const debugPort = 9300 + Math.floor(Math.random() * 500);
  const chrome = spawn(CHROME, [
    "--headless=new", `--remote-debugging-port=${debugPort}`, `--user-data-dir=${path.join(tmp, "chrome")}`, "--hide-scrollbars", "--mute-audio",
    "--no-first-run", "--no-default-browser-check", `--window-size=${WIDTH},${HEIGHT}`, "about:blank",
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

function wav(samples) {
  const pcm = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), i * 2);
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

/**
 * Renders show `id` (public/shows/<id>.js) in `lang`: the movie to `out` (by default
 * marketing/assets/show-<id>-<lang>.mp4), or with `mode` "still" (rest: seconds, file) or "sheet" (rest: file, times).
 * With `lesson` (an id of public/study/), it renders that lesson as a video of its own (public/shows/study-video.js).
 */
export async function renderShow({ id, lesson = null, lang = "ja", mode, rest = [], out = path.join(root, "marketing", "assets", `show-${id}-${lang}.mp4`) }) {
  if (!/^[a-z0-9-]+$/.test(lesson ?? id)) throw new Error(`no show "${lesson ?? id}"`);
  const show = lesson
    ? (await import(path.join(root, "public", "shows", "study-video.js"))).lessonVideo((await import(path.join(root, "public", "study", `${lesson}.js`))).show)
    : (await import(path.join(root, "public", "shows", `${id}.js`))).show;
  if (!show.langs.includes(lang)) throw new Error(`${id} has no "${lang}" version (${show.langs.join(", ")})`);
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "charatchi-show-"));
  const children = [];
  let server = null;
  try {
    server = await serve();
    const origin = `http://127.0.0.1:${server.address().port}`;
    const page = await startBrowser(tmp, children);
    await page.send("Page.enable");
    await page.send("Runtime.enable");
    await page.send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });
    await page.send("Page.navigate", { url: `${origin}/shows/preview.html?${lesson ? `lesson=${lesson}` : `show=${id}`}&lang=${lang}&render&scale=2${process.env.FRAME === "full" ? "" : "&frame=social"}` });
    for (let i = 0; i < 100 && !(await page.evaluate("window.ready === true")); i++) await sleep(100);
    if (!(await page.evaluate("window.ready === true"))) throw new Error("the show did not load in the page");

    if (mode === "still") {
      const [at, file] = rest;
      await page.evaluate(`renderAt(${Number(at)})`);
      await fs.writeFile(file, await page.shot(90));
      console.log(file);
    } else if (mode === "sheet") {
      const [file, list] = rest;
      const times = list ? list.split(",").map(Number) : show.scenes.flatMap(({ from, to }) => [0.3, 0.62, 0.92].map((p) => from + (to - from) * p));
      const cell = { width: 270, height: 480 };
      const perRow = Math.min(times.length, 9);
      const tiles = [];
      for (const [i, at] of times.entries()) {
        await page.evaluate(`renderAt(${at})`);
        tiles.push({ input: await sharp(await page.shot(90)).resize(cell.width, cell.height).toBuffer(), left: (i % perRow) * cell.width, top: Math.floor(i / perRow) * cell.height });
      }
      await sharp({ create: { width: perRow * cell.width, height: Math.ceil(times.length / perRow) * cell.height, channels: 3, background: "#15110f" } })
        .composite(tiles).jpeg({ quality: 86 }).toFile(file);
      console.log(file, times.map((t) => t.toFixed(2)).join(" "));
    } else {
      const wavFile = path.join(tmp, "sound.wav");
      await fs.writeFile(wavFile, wav(show.soundtrack(lang, RATE)));
      const ffmpeg = spawn("ffmpeg", [
        "-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", String(show.fps), "-i", "-", "-i", wavFile,
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "slow", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", out,
      ], { stdio: ["pipe", "inherit", "inherit"] });
      const frames = Math.round(show.duration * show.fps);
      for (let i = 0; i < frames; i++) {
        await page.evaluate(`renderAt(${i / show.fps})`);
        const data = await page.shot(93);
        if (!ffmpeg.stdin.write(data)) await new Promise((resolve) => ffmpeg.stdin.once("drain", resolve));
        if (i % 300 === 0) console.log(`${Math.round((i / frames) * 100)}%`);
      }
      ffmpeg.stdin.end();
      await new Promise((resolve, reject) => ffmpeg.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)))));
      console.log(out);
    }
  } finally {
    for (const child of children) child.kill();
    await new Promise((resolve) => (server ? server.close(resolve) : resolve()));
    await fs.rm(tmp, { recursive: true, force: true }).catch(() => {});
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [id = "japan-company", lang = "ja", mode, ...rest] = process.argv.slice(2);
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error("usage: make-show-video.mjs [show] [ja|en] [still <seconds> <file> | sheet <file> [times]]");
  await renderShow({ id, lang, mode, rest });
}
