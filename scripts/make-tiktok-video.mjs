// Builds marketing/assets/tiktok-evolution-<lang>.mp4 (1080×1920, ~22 s, with retro sound) from a pet's real evolutions:
// "I fed it nothing but odd photos for three days". The sound is synthesized by the game's own public/sound.js.
// Each day is a guessing game: the photo, a silhouette of the next form with a countdown, then the reveal.
// Usage: node scripts/make-tiktok-video.mjs <pet folder with save.json, forms/, memories/> [ja|en]
// Needs ffmpeg on PATH. No AI calls: it only reuses saved photos, sprites, and rooms.
import sharp from "sharp";
import path from "node:path";
import os from "node:os";
import fs from "node:fs/promises";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { SFX, synth, seq } from "../public/sound.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [dir, lang = "ja"] = process.argv.slice(2);
if (!dir || !["ja", "en"].includes(lang)) throw new Error("usage: make-tiktok-video.mjs <pet folder> [ja|en]");
const TEXT = {
  ja: {
    intro: ["ペットに 3日間", "へんな写真だけ", "食べさせてみた"], day: (n) => `${n}日目`, munch: "もぐもぐ…", night: "22:00 おやすみ…",
    guess: ["なにに しんかする？"], morning: (n) => `${n + 1}日目の 朝`, evolved: "しんか！", sub: "写真を食べて しんかする ペット",
    ask: ["きみの写真なら", "なにに なる？"], quote: (l) => `「${l}」`,
  },
  en: {
    intro: ["I fed my pet", "only weird photos", "for 3 days"], day: (n) => `Day ${n}`, munch: "nom nom…", night: "10 PM · bedtime",
    guess: ["What will it become?"], morning: (n) => `Day ${n + 1}, morning`, evolved: "It evolved!", sub: "A pet that evolves by eating your photos",
    ask: ["What would YOUR", "photos make?"], quote: (l) => `“${l}”`,
  },
}[lang];
const save = JSON.parse(await fs.readFile(path.join(dir, "save.json"), "utf8"));
const picks = save.forms.filter((f) => f.kind === "evolved").slice(0, 3).map((f) => {
  const memory = save.memories.find((m) => m.id === f.memoryIds[0]);
  return { memoryId: memory.id, formId: String(f.id), parent: String(f.parent), name: f.name[lang], title: memory.title[lang], line: f.voice?.tap?.[0]?.[lang] ?? "" };
});
if (picks.length < 3) throw new Error("the pet needs three evolutions");

const W = 1080, H = 1920, FPS = 30;
const FONT = "'Hiragino Maru Gothic ProN', 'Hiragino Sans', sans-serif";
const COCOA = "#5a3a2c", PAPER = "#fffdf8", PINK = "#f07f9c";
const asset = (name) => path.join(root, "public", "assets", name);
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
/** Rough text width in "em": full-width characters count as one, Latin letters as a bit over half. */
const ems = (text) => [...text].reduce((n, ch) => n + (ch.codePointAt(0) > 0x2e7f ? 1.02 : 0.6), 0);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, k) => a + (b - a) * k;
const easeOut = (k) => 1 - (1 - clamp01(k)) ** 3;
const easeIn = (k) => clamp01(k) ** 2;

const cache = new Map();
const once = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};
const sprite = (file, size) =>
  once(`s|${file}|${size}`, () => sharp(file).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer());
const photo = (memoryId, size) =>
  once(`p|${memoryId}|${size}`, async () => {
    const r = Math.round(size * 0.14), b = Math.max(4, Math.round(size * 0.022));
    const img = await sharp(path.join(dir, "memories", `${memoryId}.jpg`)).resize(size, size, { fit: "cover" })
      .composite([{ input: Buffer.from(`<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}"/></svg>`), blend: "dest-in" }])
      .png().toBuffer();
    const frame = Buffer.from(`<svg width="${size}" height="${size}"><rect x="${b / 2}" y="${b / 2}" width="${size - b}" height="${size - b}" rx="${r}" fill="none" stroke="${COCOA}" stroke-width="${b}"/></svg>`);
    return sharp(img).composite([{ input: frame }]).png().toBuffer();
  });
/** Full-frame transparent layer drawn from SVG (text, pills, tints). */
const layer = (key, body) => once(`l|${key}`, () => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`)).png().toBuffer());
const caption = (lines, { y = 330, size = 76, fill = COCOA, panel = true } = {}) => {
  const w = Math.max(...lines.map(ems)) * size + size * 1.2;
  const h = lines.length * size * 1.3 + size * 0.5;
  const back = panel
    ? `<rect x="${(W - w) / 2}" y="${y - size * 1.15}" width="${w}" height="${h}" rx="${size * 0.6}" fill="${PAPER}" fill-opacity="0.93" stroke="${COCOA}" stroke-width="6"/>`
    : "";
  return layer(`c|${lines.join("/")}|${y}|${size}|${fill}|${panel}`, back + lines.map((line, i) =>
    `<text x="${W / 2}" y="${y + i * size * 1.3}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="${size}" fill="${fill}" stroke="${PAPER}" stroke-width="${size * 0.22}" stroke-linejoin="round" paint-order="stroke">${esc(line)}</text>`).join(""));
};
const pill = (text, y, { size = 60, bg = COCOA, fg = PAPER } = {}) => {
  const w = ems(text) * size + size * 1.4;
  return layer(`pill|${text}|${y}|${size}|${bg}`, `<rect x="${(W - w) / 2}" y="${y - size * 1.05}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${bg}"/>
    <text x="${W / 2}" y="${y}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="${size}" fill="${fg}">${esc(text)}</text>`);
};
const tint = (color, alpha) => layer(`t|${color}|${alpha}`, `<rect width="${W}" height="${H}" fill="${color}" fill-opacity="${alpha}"/>`);

const baseRoom = await sharp(asset("room.svg"), { density: 300 }).resize(H, H).extract({ left: (H - W) / 2, top: 0, width: W, height: H }).removeAlpha().png().toBuffer();
const roomOf = (formId) =>
  formId === "0"
    ? baseRoom
    : once(`room|${formId}`, () => sharp(path.join(dir, "forms", formId, "room.jpg")).resize(H, H).extract({ left: (H - W) / 2, top: 0, width: W, height: H }).png().toBuffer());
const cream = await sharp({ create: { width: W, height: H, channels: 3, background: "#fff3e4" } }).png().toBuffer();
const formFile = (formId, cell) => (formId === "0" ? asset(`${cell}.png`) : path.join(dir, "forms", formId, `${cell}.png`));

const PET = 600, PET_Y = 960; // top of the pet sprite when resting
const INTRO = 2.4, DAY = 5.6, OUTRO = 3.2;
const SECONDS = INTRO + 3 * DAY + OUTRO;
const bounce = (t, speed = 2.2, height = 46) => -Math.abs(Math.sin(t * Math.PI * speed)) * height;
const centered = async (bufferPromise, size, cx, top) => ({ input: await bufferPromise, left: Math.round(cx - size / 2), top: Math.round(top) });
/** The next form as a dark shape, for the "what will it become?" moment. */
const silhouette = (file, size) =>
  once(`sil|${file}|${size}`, async () => {
    const alpha = await sharp(await sprite(file, size)).extractChannel(3).toBuffer();
    return sharp({ create: { width: size, height: size, channels: 3, background: "#120d2b" } }).joinChannel(alpha).png().toBuffer();
  });
const even = (n) => Math.max(100, Math.round(n / 20) * 20);

// ------------------------------------------------------------------ sound track

const RATE = 44100;
const cues = [];
const cue = (t, name, volume = 1) => cues.push({ t, name, volume });
cue(0.1, "hello");
for (let d = 0; d < 3; d++) {
  const t0 = INTRO + d * DAY;
  cue(t0 + 0.15, "select");
  cue(t0 + 0.95, "toss");
  for (const u of [1.4, 1.56, 1.75, 1.91, 2.1, 2.26]) cue(t0 + u, "munch");
  cue(t0 + 2.35, "huh");
  for (const u of [2.8, 3.2, 3.6]) cue(t0 + u, "count");
  cue(t0 + 4.0, "evolved");
}
cue(INTRO + 3 * DAY + 0.05, "win");

/** A cheerful four-bar loop (C · Am · F · G), exactly one "day" long. */
function music() {
  const step = DAY / 32;
  const bars = [
    ["C5", "E5", "G5", "E5", "C3"],
    ["A4", "C5", "E5", "C5", "A2"],
    ["F4", "A4", "C5", "A4", "F2"],
    ["G4", "B4", "D5", "B4", "G2"],
  ];
  const voices = [];
  bars.forEach(([a, b, c, d, bass], i) => {
    const t = i * 8 * step;
    voices.push(...seq("p25", [a, b, c, d, a, b, c, d], { t, step, v: 0.13, gate: 0.7 }));
    voices.push(...seq("tri", [bass, "-", bass, "-", bass, "-", bass, bass], { t, step, v: 0.34, gate: 0.8 }));
    for (const k of [2, 6]) voices.push({ w: "noise", f: 7000, t: t + k * step, d: 0.03, v: 0.1 });
  });
  return synth(voices, RATE);
}

function soundtrack() {
  const out = new Float32Array(Math.ceil(SECONDS * RATE));
  const mix = (samples, t, volume) => {
    const start = Math.round(t * RATE);
    for (let i = 0; i < samples.length && start + i < out.length; i++) out[start + i] += samples[i] * volume;
  };
  const loop = music();
  for (let t = INTRO; t < INTRO + 3 * DAY - 0.01; t += DAY) mix(loop.subarray(0, Math.round(DAY * RATE)), t, 0.8);
  for (const { t, name, volume } of cues) mix(synth(SFX[name], RATE), t, volume);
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

async function frame(t) {
  const out = [];
  let base = baseRoom;
  if (t < INTRO) {
    out.push(await centered(sprite(formFile("0", "happy"), PET), PET, W / 2, PET_Y + bounce(t)));
    out.push({ input: await caption(TEXT.intro, { y: 300, size: lang === "ja" ? 80 : 84 }) });
    for (const [i, pick] of picks.entries()) {
      if (t > 0.5 + i * 0.35) out.push(await centered(photo(pick.memoryId, 260), 260, 220 + i * 320, 640 + (i === 1 ? 30 : 0)));
    }
  } else if (t < INTRO + 3 * DAY) {
    const d = Math.floor((t - INTRO) / DAY);
    const u = t - INTRO - d * DAY;
    const pick = picks[d];
    if (u < 2.3) {
      base = await roomOf(pick.parent);
      const eating = u >= 1.4;
      out.push(await centered(sprite(formFile(pick.parent, eating ? "happy" : pick.parent === "0" ? "hungry" : "neutral"), PET), PET, W / 2, PET_Y + (eating ? bounce(t, 6, 22) : 0)));
      out.push({ input: await pill(TEXT.day(d + 1), 265, { size: 64 }) });
      if (!eating) {
        const pop = easeOut((u - 0.1) / 0.3), fly = easeIn((u - 0.95) / 0.45);
        const size = even(lerp(lerp(200, 460, pop), 120, fly));
        out.push({ input: await caption([pick.title], { y: 420, size: 60 }) });
        if (u > 0.1) out.push(await centered(photo(pick.memoryId, size), size, W / 2, lerp(480, 1220, fly)));
      } else {
        out.push({ input: await caption([TEXT.munch], { y: 460, size: 110, fill: PINK }) });
      }
    } else if (u < 4.0) {
      // Night: only the outline of tomorrow's form, and a countdown.
      base = await roomOf(pick.parent);
      out.push({ input: await tint("#2b2350", 0.62) });
      const wobble = Math.sin(u * 9) * 10;
      out.push(await centered(silhouette(formFile(pick.formId, "neutral"), PET), PET, W / 2 + wobble, PET_Y));
      out.push({ input: await pill(TEXT.night, 265, { size: 60 }) });
      out.push({ input: await caption(TEXT.guess, { y: 440, size: lang === "ja" ? 84 : 78 }) });
      const n = u < 2.8 ? "？" : u < 3.2 ? "3" : u < 3.6 ? "2" : "1";
      out.push({ input: await caption([n], { y: 800, size: 240, fill: "#ffe08a", panel: false }) });
    } else {
      const v = u - 4.0;
      base = await roomOf(pick.formId);
      out.push(await centered(sprite(formFile(pick.formId, "happy"), PET), PET, W / 2, PET_Y + bounce(t)));
      out.push({ input: await pill(TEXT.morning(d + 1), 265, { size: 58 }) });
      out.push({ input: await caption([TEXT.evolved], { y: 450, size: lang === "ja" ? 130 : 110, fill: "#e0507a" }) });
      if (v > 0.3) out.push({ input: await pill(pick.name, 680, { size: lang === "ja" ? 72 : 62, bg: "#e0507a" }) });
      if (v > 0.65 && pick.line) out.push({ input: await caption([TEXT.quote(pick.line)], { y: 850, size: 56 }) });
      if (v < 0.4) out.push({ input: await tint("#ffffff", [1, 0.8, 0.55, 0.3][Math.min(3, Math.floor(v / 0.1))]) });
    }
  } else {
    base = cream;
    const u = t - INTRO - 3 * DAY;
    const small = 250;
    const line = ["0", ...picks.map((p) => p.formId)];
    for (const [i, formId] of line.entries()) {
      if (u > i * 0.25) out.push(await centered(sprite(formFile(formId, "happy"), small), small, 148 + i * 261, 900 + bounce(t + i * 0.15, 2.2, 30)));
    }
    out.push({ input: await layer("arrows", [0, 1, 2].map((i) => `<text x="${278 + i * 261}" y="1050" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="54" fill="${PINK}">▶</text>`).join("")) });
    out.push({ input: await caption([lang === "ja" ? "キャラっち" : "Charatchi"], { y: 500, size: 170, panel: false }) });
    out.push({ input: await caption([TEXT.sub], { y: 650, size: lang === "ja" ? 58 : 46, panel: false }) });
    if (u > 1.0) out.push({ input: await caption(TEXT.ask, { y: 1330, size: 76, fill: "#e0507a", panel: false }) });
    if (u > 1.0) out.push({ input: await pill("charatchi.web.app", 1570, { size: 54 }) });
  }
  return sharp(base).composite(out).removeAlpha().raw().toBuffer();
}

const outFile = path.join(root, "marketing", "assets", `tiktok-evolution-${lang}.mp4`);
const wavFile = path.join(await fs.mkdtemp(path.join(os.tmpdir(), "charatchi-video-")), "sound.wav");
await fs.writeFile(wavFile, soundtrack());
const ffmpeg = spawn("ffmpeg", [
  "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-", "-i", wavFile,
  "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", outFile,
], { stdio: ["pipe", "inherit", "inherit"] });
for (let i = 0; i < Math.round(FPS * SECONDS); i++) {
  const data = await frame(i / FPS);
  if (!ffmpeg.stdin.write(data)) await new Promise((r) => ffmpeg.stdin.once("drain", r));
}
ffmpeg.stdin.end();
await new Promise((resolve, reject) => ffmpeg.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)))));
await fs.rm(path.dirname(wavFile), { recursive: true, force: true });
console.log(outFile);
