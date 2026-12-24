import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import sharp from "sharp";
import { createApp } from "../server/app.mjs";
import { createAuth } from "../server/auth.mjs";

export async function tempDir(prefix = "charatchi-test-") {
  return fs.mkdtemp(path.join(os.tmpdir(), prefix));
}

/** Local timestamp (server time zone) for a given date and hour. */
export function at(y, m, d, h = 0, min = 0) {
  return new Date(y, m - 1, d, h, min, 0, 0).getTime();
}

/** A 3×3 sheet of ellipses (SVG), optionally opaque, optionally missing a cell, optionally crossing the grid. */
export async function syntheticSheet({ size = 900, opaque = false, missing = null, cross = false } = {}) {
  const cell = size / 3;
  const shapes = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const i = r * 3 + c;
      if (i === missing) continue;
      const cx = c * cell + cell / 2;
      const cy = r * cell + cell * 0.55;
      const ry = cross && i === 4 ? cell * 0.56 : cell * 0.3; // pose 4 crosses into neighbors
      shapes.push(`<ellipse cx="${cx}" cy="${cy}" rx="${cell * 0.28}" ry="${ry}" fill="#fff6f0" stroke="#5a3a2c" stroke-width="6"/>`);
    }
  }
  const bg = opaque ? `<rect width="${size}" height="${size}" fill="#f4f1ea"/>` : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">${bg}${shapes.join("")}</svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

export async function tinyJpegDataUrl({ exif = false } = {}) {
  let img = sharp({ create: { width: 64, height: 48, channels: 3, background: { r: 240, g: 120, b: 140 } } }).jpeg();
  if (exif) img = img.withMetadata({ exif: { IFD0: { Copyright: "secret-gps-test" } } });
  const buf = await img.toBuffer();
  return { buffer: buf, dataUrl: `data:image/jpeg;base64,${buf.toString("base64")}` };
}

/** Fake Claude client: answers by schema (feed / chat / a game's note / diary). `plans`: the diary's calendar answer, or a function of the call that gives it. */
export function fakeLlm({ fail = null, plans = [] } = {}) {
  const calls = [];
  return {
    configured: true,
    model: "fake-haiku",
    calls,
    async json({ schema, system, text, images }) {
      calls.push({ schema, system, text, images: images?.length ?? 0 });
      if (fail) throw fail();
      const keys = Object.keys(schema.properties);
      if (keys.includes("taste")) {
        return {
          title: { ja: "いちごケーキ", en: "Strawberry cake" },
          taste: { ja: "あまくて ふわふわ！", en: "Sweet and fluffy!" },
          flavor: "sweet",
          nutrition: 99, // clamped to 40
          mood: "excited",
          motif: "a swirl of pink cream",
        };
      }
      if (keys.includes("reply")) return { reply: "わーい！", mood: "happy" };
      if (keys.includes("line")) return { line: { ja: "わあ、たのしみだね！ あとで おしえてね。", en: "Ooh, how fun! Tell me about it later." }, mood: "excited" };
      if (keys.includes("comment")) return { comment: text.includes("LEAK") ? { ja: "ここに きてね https://example.com", en: "Visit https://example.com" } : { ja: "ぺったんこで わらった。", en: "Flat mochi got me." } };
      if (keys.includes("note")) return { note: { ja: "まけて くやしい〜！ でも たのしかった。", en: "Losing stung! But it was fun." }, mood: "proud" };
      const plan = {
        name: { ja: "ショートモチ", en: "Shortcake Mochi" },
        description: { ja: "いちごの もようが ついた。", en: "Strawberry spots appeared." },
        personality: { ja: "あまえんぼう", en: "Sweet-toothed" },
        visual: "Add pink cream swirls on the head and small strawberry spots.",
        tap: [
          { ja: "ぷるん", en: "Boing", face: "happy" },
          { ja: "くすぐったい", en: "Tickles", face: "playing" },
          { ja: "", en: "incomplete", face: "happy" }, // dropped
          { ja: "てれる", en: "Shy", face: "nope" }, // face → happy
          { ja: "もう！", en: "Hey!", face: "angry" },
          { ja: "あまい？", en: "Sweet?", face: "neutral" },
          { ja: "ふわ", en: "Fluff", face: "sleepy" },
        ],
        idle: [
          { ja: "クリーム…", en: "Cream…" },
          { ja: "いちご！", en: "Strawberry!" },
        ],
      };
      // The first evolution is planned on its own: no diary, no room.
      if (keys.includes("visual")) return plan;
      return {
        title: { ja: "たのしい日", en: "A fun day" },
        body: { ja: "ケーキを たべたよ。", en: "I ate cake." },
        mood: "happy",
        plans: typeof plans === "function" ? plans({ system, text }) : plans,
        evolution: {
          ...plan,
          room: {
            description: { ja: "いちごの かべがみの へや。", en: "A room with strawberry wallpaper." },
            visual: "Strawberry-print wallpaper, a cream-colored rug, a cake-shaped cushion.",
          },
        },
      };
    },
  };
}

export function fakeFal({ fail = null } = {}) {
  const calls = [];
  return {
    configured: true,
    imageModel: "fake/gpt-image",
    calls,
    async editImage(input) {
      calls.push(input);
      if (fail) throw fail();
      return syntheticSheet({ size: 900 });
    },
    roomCalls: [],
    async editRoom(input) {
      this.roomCalls.push(input);
      return sharp({ create: { width: 64, height: 64, channels: 3, background: "#fdecd8" } }).jpeg().toBuffer();
    },
  };
}

/** Stands in for the push services: records what would have been sent. `result` is what every send reports. */
export function fakePush() {
  return {
    publicKey: "test-push-key",
    sent: [],
    result: "sent",
    async send(device, message, options) {
      this.sent.push({ endpoint: device.endpoint, lang: device.lang, message, options });
      return this.result;
    },
  };
}

export async function startApp({ dataDir, llm = fakeLlm(), fal = fakeFal(), now, turbo = true, auth, push = null, config = {} } = {}) {
  dataDir ??= await tempDir();
  const clock = { t: now ?? at(2026, 11, 28, 9) };
  const theAuth = auth ?? (await createAuth({ firebase: null, dataDir, env: {} }));
  const app = createApp({
    config: { dataDir, turbo, loopbackOnly: true, ...config },
    llm,
    fal,
    auth: theAuth,
    push,
    now: () => clock.t,
    log: { info() {}, warn() {}, error() {} },
  });
  await app.loadAll();
  await new Promise((r) => app.server.listen(0, "127.0.0.1", r));
  const port = app.server.address().port;
  return {
    app,
    dataDir,
    llm,
    fal,
    push,
    clock,
    port,
    advance(ms) {
      clock.t += ms;
    },
    close: () => new Promise((r) => app.server.close(r)),
    request: (method, pathname, body, headers = {}) => request(port, method, pathname, body, headers),
    /** A request the test can walk away from, like a page being closed. */
    abortable(method, pathname) {
      const req = http.request({ host: "127.0.0.1", port, method, path: pathname, headers: { host: `127.0.0.1:${port}` } });
      req.on("error", () => {});
      req.end();
      return { abort: () => req.destroy() };
    },
    get: (p, h) => request(port, "GET", p, undefined, h),
    post: (p, b = {}, h) => request(port, "POST", p, b, h),
  };
}

export function request(port, method, pathname, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? null : typeof body === "string" ? body : JSON.stringify(body);
    const req = http.request(
      {
        host: "127.0.0.1",
        port,
        method,
        path: pathname,
        headers: {
          host: `127.0.0.1:${port}`,
          ...(data !== null ? { "content-type": "application/json", "content-length": Buffer.byteLength(data) } : {}),
          ...headers,
        },
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const buf = Buffer.concat(chunks);
          let json = null;
          try {
            json = JSON.parse(buf.toString("utf8"));
          } catch {
            /* binary */
          }
          resolve({ status: res.statusCode, headers: res.headers, body: json, raw: buf });
        });
      },
    );
    req.on("error", reject);
    if (data !== null) req.write(data);
    req.end();
  });
}

/** Wait until the player's job runner is idle. */
export async function settle(ctx) {
  for (let i = 0; i < 50; i++) {
    await ctx.app.idle();
    await new Promise((r) => setTimeout(r, 10));
    const busy = [...ctx.app.players.values()].some((p) => p.jobs.running || p.jobs.hasQueued());
    if (!busy) return;
  }
}
