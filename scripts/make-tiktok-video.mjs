// Builds marketing/assets/tiktok-evolution-<lang>.mp4 (1080×1920, ~25 s, with retro sound) from a pet's real evolutions:
// "I fed it nothing but odd photos for three days". The sound is synthesized with the game's own public/sound.js,
// on a Japanese yo-scale tune with taiko-like drums.
// Each day is a guessing game: the photo (with an optional one-line explainer), a silhouette of the next form with a
// countdown, then the reveal with a red hanko-style stamp.
// Usage: node scripts/make-tiktok-video.mjs <pet folder with save.json, forms/, memories/> [ja|en] [--notes <file>]
// Notes (optional, read from <pet folder>/notes.json unless --notes names another file) override the intro and add a
// short explainer under each day's photo, keyed by memory id ("m1") or listed in day order:
//   { "intro": { "ja": ["…", "…", "…"], "en": [...] }, "photos": { "m1": { "ja": "…", "en": "…" } } }
// Needs ffmpeg on PATH. No AI calls: it only reuses saved photos, sprites, and rooms.
import sharp from "sharp";
import path from "node:path";
import os from "node:os";
import fs from "node:fs/promises";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { SFX, synth, seq } from "../public/sound.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const notesAt = args.indexOf("--notes");
const notesFile = notesAt >= 0 ? args.splice(notesAt, 2)[1] : undefined;
const [dir, lang = "ja"] = args;
if (!dir || !["ja", "en"].includes(lang) || (notesAt >= 0 && !notesFile)) throw new Error("usage: make-tiktok-video.mjs <pet folder> [ja|en] [--notes <file>]");
const notes = await fs.readFile(notesFile ?? path.join(dir, "notes.json"), "utf8").then(JSON.parse, (error) => {
  if (notesFile || error.code !== "ENOENT") throw error;
  return {};
});
const TEXT = {
  ja: {
    intro: ["ペットに 3日間", "へんな写真だけ", "食べさせてみた"], day: (n) => `${n}日目`, munch: "もぐもぐ…", night: "22:00 おやすみ…",
    guess: ["なにに しんかする？"], morning: (n) => `${n + 1}日目の 朝`, evolved: "しんか！", sub: ["写真を食べて しんかする ペット"],
    ask: ["きみの写真なら", "なにに なる？"], quote: (l) => `「${l}」`,
  },
  en: {
    intro: ["I fed my pet", "only weird photos", "for 3 days"], day: (n) => `Day ${n}`, munch: "nom nom…", night: "10 PM · bedtime",
    guess: ["What will it", "become?"], morning: (n) => `Day ${n + 1}, morning`, evolved: "EVOLVED!", sub: ["A pet that evolves", "by eating your photos"],
    ask: ["What would YOUR", "photos make?"], quote: (l) => `“${l}”`,
  },
}[lang];
if (notes.intro?.[lang]) TEXT.intro = [notes.intro[lang]].flat();
const save = JSON.parse(await fs.readFile(path.join(dir, "save.json"), "utf8"));
const picks = save.forms.filter((f) => f.kind === "evolved").slice(0, 3).map((f) => {
  const memory = save.memories.find((m) => m.id === f.memoryIds[0]);
  return { memoryId: memory.id, formId: String(f.id), parent: String(f.parent), name: f.name[lang], title: memory.title[lang], line: f.voice?.tap?.[0]?.[lang] ?? "" };
});
for (const [i, pick] of picks.entries()) {
  const note = Array.isArray(notes.photos) ? notes.photos[i] : notes.photos?.[pick.memoryId];
  pick.note = note?.[lang] ?? "";
}
if (picks.length < 3) throw new Error("the pet needs three evolutions");

const W = 1080, H = 1920, FPS = 30;
const FONT = "'Hiragino Maru Gothic ProN', 'Hiragino Sans', sans-serif";
const COCOA = "#5a3a2c", PAPER = "#fffdf8", PINK = "#f07f9c";
// Phones taller than 9:16 (an iPhone 15 is 19.5:9) fill the screen by cutting about 100 px off each side, and the
// apps lay their buttons over the right edge and their caption over the bottom. So everything that matters sits in
// a column 800 px wide in the middle, and nothing goes below about y = 1500.
const SAFE = { x: 140, w: 800 };
const asset = (name) => path.join(root, "public", "assets", name);
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
/** Rough text width in "em": full-width characters count as one, Latin letters as a bit over half. */
const ems = (text) => [...text].reduce((n, ch) => n + (ch.codePointAt(0) > 0x2e7f ? 1.02 : 0.6), 0);
/** A font size no bigger than `most` at which the longest of these lines, plus `pad` em of margin, fits in `width`. */
const fit = (lines, most, pad = 0, width = SAFE.w) => Math.min(most, Math.floor(width / (Math.max(...[lines].flat().map(ems)) + pad)));
/** A line too long for the column at `size` (with a panel round it) is broken in two at the space nearest its middle. */
const wrap = (text, size) => {
  if ((ems(text) + 1.2) * size <= SAFE.w) return [text];
  const spaces = [...text.matchAll(/ /g)].map((m) => m.index);
  if (!spaces.length) return [text];
  const cut = spaces.reduce((a, b) => (Math.abs(b - text.length / 2) < Math.abs(a - text.length / 2) ? b : a));
  return [text.slice(0, cut), text.slice(cut + 1)];
};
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
  size = fit(lines, size, panel ? 1.2 : 0, SAFE.w - 24); // a little margin, as the widths are only estimates
  const w = Math.max(...lines.map(ems)) * size + size * 1.2;
  const h = lines.length * size * 1.3 + size * 0.5;
  const back = panel
    ? `<rect x="${(W - w) / 2}" y="${y - size * 1.15}" width="${w}" height="${h}" rx="${size * 0.6}" fill="${PAPER}" fill-opacity="0.93" stroke="${COCOA}" stroke-width="6"/>`
    : "";
  return layer(`c|${lines.join("/")}|${y}|${size}|${fill}|${panel}`, back + lines.map((line, i) =>
    `<text x="${W / 2}" y="${y + i * size * 1.3}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="${size}" fill="${fill}" stroke="${PAPER}" stroke-width="${size * 0.22}" stroke-linejoin="round" paint-order="stroke">${esc(line)}</text>`).join(""));
};
const pill = (text, y, { size = 60, bg = COCOA, fg = PAPER } = {}) => {
  size = fit(text, size, 1.4, SAFE.w - 24);
  const w = ems(text) * size + size * 1.4;
  return layer(`pill|${text}|${y}|${size}|${bg}`, `<rect x="${(W - w) / 2}" y="${y - size * 1.05}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${bg}"/>
    <text x="${W / 2}" y="${y}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="${size}" fill="${fg}">${esc(text)}</text>`);
};
const tint = (color, alpha) => layer(`t|${color}|${alpha}`, `<rect width="${W}" height="${H}" fill="${color}" fill-opacity="${alpha}"/>`);
const SHU = "#c8302b"; // vermilion, the red of seals and shrine gates
/** Like `ems`, but closer for the explainer's mostly lower-case Latin (the card gets extra padding for safety). */
const noteEms = (text) => [...text].reduce((n, ch) => n + (ch.codePointAt(0) > 0x2e7f ? 1.02 : 0.53), 0);
/** Breaks text into lines no wider than `width` at `size`: at "\n", then at spaces, else between any characters. */
const greedyLines = (para, size, width) => {
  const words = para.includes(" ") ? para.split(" ") : [...para];
  const glue = para.includes(" ") ? " " : "";
  const lines = [];
  for (const word of words) {
    const last = lines.at(-1);
    if (last !== undefined && noteEms(last + glue + word) * size <= width) lines[lines.length - 1] = last + glue + word;
    else lines.push(word);
  }
  return lines;
};
/** The same number of lines as greedy wrapping, but as even as can be (no lone word on the last line). */
const wrapLines = (text, size, width) =>
  String(text).split("\n").flatMap((para) => {
    const n = greedyLines(para, size, width).length;
    let best = greedyLines(para, size, width);
    for (let w = width - 8; w > size * 2; w -= 8) {
      const lines = greedyLines(para, size, w);
      if (lines.length > n) break;
      best = lines;
    }
    return best;
  });
/** The one-line explainer under a photo's title: a paper card with a vermilion edge. Returns the layer and its bottom. */
const noteCard = (text, top) => {
  let size = 48, lines;
  for (; size > 30; size -= 2) {
    lines = wrapLines(text, size, SAFE.w - 24 - size * 1.6);
    if (lines.length <= 3) break;
  }
  const w = Math.min(SAFE.w - 24, Math.max(...lines.map(noteEms)) * size + size * 1.6);
  const h = lines.length * size * 1.3 + size * 0.6;
  const body = `<rect x="${(W - w) / 2}" y="${top}" width="${w}" height="${h}" rx="${size * 0.35}" fill="${PAPER}" fill-opacity="0.95" stroke="${SHU}" stroke-width="5"/>` +
    lines.map((line, i) => `<text x="${W / 2}" y="${top + size * 1.12 + i * size * 1.3}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="${size}" fill="${COCOA}">${esc(line)}</text>`).join("");
  return { image: layer(`note|${text}|${top}`, body), bottom: top + h };
};
/** Where a caption's panel ends (the same sums as `caption`). */
const captionBottom = (lines, y, size) => {
  size = fit(lines, size, 1.2, SAFE.w - 24);
  return y - size * 1.15 + lines.length * size * 1.3 + size * 0.5;
};
/** A red hanko-style stamp, tilted, landing from `scale` 1.8 down to 1. */
const stamp = (text, cy, scale) => {
  const s = Math.round(scale * 20) / 20;
  const w = 600, h = 200, size = lang === "ja" ? 118 : 96;
  return layer(`stamp|${text}|${cy}|${s}`, `<g transform="translate(${W / 2} ${cy}) rotate(-6) scale(${s})" opacity="${Math.min(1, 2.4 - s)}">
    <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="26" fill="${PAPER}" fill-opacity="0.94" stroke="${SHU}" stroke-width="14"/>
    <rect x="${-w / 2 + 18}" y="${-h / 2 + 18}" width="${w - 36}" height="${h - 36}" rx="14" fill="none" stroke="${SHU}" stroke-width="4"/>
    <text x="0" y="${size * 0.36}" text-anchor="middle" font-family="'Hiragino Mincho ProN', 'Hiragino Sans', serif" font-weight="700" font-size="${size}" letter-spacing="${lang === "ja" ? 6 : 4}" fill="${SHU}">${esc(text)}</text></g>`);
};
/** Cherry-blossom petals drifting down for `age` seconds (drawn fresh each frame). */
const petals = (age) => {
  const body = Array.from({ length: 18 }, (_, i) => {
    const x = 60 + ((i * 397) % 960) + Math.sin(age * 2.2 + i) * 40;
    const y = -60 + age * (520 + (i % 5) * 90) + ((i * 131) % 260) - 200;
    const r = (age * (90 + i * 17) + i * 40) % 360;
    return y < -40 || y > H ? "" : `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="17" ry="10" transform="rotate(${r.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#f9c0d0" stroke="#ea8fab" stroke-width="2.5"/>`;
  }).join("");
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`)).png().toBuffer();
};

const baseRoom = await sharp(asset("room.svg"), { density: 300 }).resize(H, H).extract({ left: (H - W) / 2, top: 0, width: W, height: H }).removeAlpha().png().toBuffer();
const roomOf = (formId) =>
  formId === "0"
    ? baseRoom
    : once(`room|${formId}`, () => sharp(path.join(dir, "forms", formId, "room.jpg")).resize(H, H).extract({ left: (H - W) / 2, top: 0, width: W, height: H }).png().toBuffer());
const cream = await sharp({ create: { width: W, height: H, channels: 3, background: "#fff3e4" } }).png().toBuffer();
const formFile = (formId, cell) => (formId === "0" ? asset(`${cell}.png`) : path.join(dir, "forms", formId, `${cell}.png`));

const PET = 600, PET_Y = 900; // top of the pet sprite when resting (its feet land just above y = 1500)
const INTRO = 2.4, DAY = 6.4, OUTRO = 3.2;
// Within a day: the photo is up until EAT, flies into the mouth, munching from MUNCH, night from NIGHT, reveal at REVEAL.
const EAT = 1.75, MUNCH = 2.2, NIGHT = 3.1, REVEAL = 4.8;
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
const slide = (w, from, to, t, d, v = 0.5, extra = {}) => ({ w, f: from, f2: to, t, d, v, ...extra });
// Japanese touches, in C to match the game's own jingles: wooden clappers, taiko, and a yo-scale (C D F G A) fanfare.
const JP = {
  clack: [0, 0.13].flatMap((t) => [slide("noise", 5200, 4200, t, 0.035, 0.55), slide("p12", 1900, 1700, t, 0.03, 0.3)]),
  taiko: [slide("tri", 130, 42, 0, 0.42, 1.0), slide("noise", 900, 120, 0, 0.22, 0.55), slide("p50", 95, 48, 0, 0.16, 0.25)],
  fanfare: [
    ...seq("p50", ["C5", "D5", "F5", "G5", "-", "A5", "G5.", "C6.", "C6."], { step: 0.1, v: 0.42 }),
    ...seq("p25", ["G4", "A4", "C5", "D5", "-", "F5", "D5.", "G5.", "G5."], { step: 0.1, v: 0.28 }),
    ...seq("tri", ["C4", "-", "C4", "C4", "-", "G3", "C4.", "C4.", "C3."], { step: 0.1, v: 0.6 }),
  ],
};
const cues = [];
const cue = (t, voices, volume = 1) => cues.push({ t, voices, volume });
cue(0.1, SFX.hello);
for (let d = 0; d < 3; d++) {
  const t0 = INTRO + d * DAY;
  cue(t0 + 0.05, JP.clack, 0.9);
  cue(t0 + EAT, SFX.toss);
  for (const u of [0, 0.16, 0.35, 0.51, 0.7, 0.86]) cue(t0 + MUNCH + u, SFX.munch);
  cue(t0 + NIGHT + 0.05, SFX.huh);
  for (const u of [1.2, 0.8, 0.4]) cue(t0 + REVEAL - u, SFX.count);
  cue(t0 + REVEAL, JP.fanfare);
  cue(t0 + REVEAL + 0.22, JP.taiko, 1.1);
}
cue(INTRO + 3 * DAY + 0.05, SFX.win);

/** A festival-like four-bar loop on the yo scale over a C–G drone with taiko, exactly one "day" long. */
function music() {
  const step = DAY / 32;
  const tune = [
    ["G4", "A4", "C5", "A4", "G4", "F4", "G4", "-"],
    ["C5", "D5", "C5", "A4", "G4", "-", "F4", "D4"],
    ["F4", "G4", "A4", "C5", "D5", "C5", "A4", "G4"],
    ["F4", "D4", "C4", "D4", "F4", "-", "C4."],
  ];
  const voices = [];
  tune.forEach((bar, i) => {
    const t = i * 8 * step;
    voices.push(...seq("p25", bar, { t, step, v: 0.13, gate: 0.75 }));
    voices.push(...seq("tri", ["C3", "-", "-", "C3", "G2", "-", "C3", "-"], { t, step, v: 0.3, gate: 0.9 }));
    for (const k of [0, 3, 4]) voices.push(slide("tri", 120, 50, t + k * step, 0.14, 0.42), slide("noise", 700, 150, t + k * step, 0.06, 0.16));
    for (const k of [2, 6]) voices.push(slide("noise", 6000, 5000, t + k * step, 0.025, 0.12));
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
  for (const { t, voices, volume } of cues) mix(synth(voices, RATE), t, volume);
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
      if (t > 0.5 + i * 0.35) out.push(await centered(photo(pick.memoryId, 240), 240, W / 2 + (i - 1) * 280, 620 + (i === 1 ? 30 : 0)));
    }
  } else if (t < INTRO + 3 * DAY) {
    const d = Math.floor((t - INTRO) / DAY);
    const u = t - INTRO - d * DAY;
    const pick = picks[d];
    if (u < NIGHT) {
      base = await roomOf(pick.parent);
      const eating = u >= EAT, munching = u >= MUNCH;
      out.push(await centered(sprite(formFile(pick.parent, eating ? "happy" : pick.parent === "0" ? "hungry" : "neutral"), PET), PET, W / 2, PET_Y + (munching ? bounce(t, 6, 22) : 0)));
      out.push({ input: await pill(TEXT.day(d + 1), 265, { size: 64 }) });
      // Title, then the explainer card (if any), both kept up while it eats; the photo below them, as big as fits.
      const title = wrap(pick.title, 56);
      let top = captionBottom(title, 390, 56) + 18;
      out.push({ input: await caption(title, { y: 390, size: 56 }) });
      if (pick.note) {
        const card = noteCard(pick.note, top);
        if (u > 0.3) out.push({ input: await card.image });
        top = card.bottom + 22;
      }
      if (munching) {
        out.push({ input: await caption([TEXT.munch], { y: top + 130, size: 100, fill: PINK }) });
      } else {
        const big = Math.min(460, Math.max(320, even(1090 - top)));
        const pop = easeOut((u - 0.1) / 0.3), fly = easeIn((u - EAT) / (MUNCH - EAT));
        const size = even(lerp(lerp(200, big, pop), 120, fly));
        if (u > 0.1) out.push(await centered(photo(pick.memoryId, size), size, W / 2, lerp(top, 1160, fly)));
      }
    } else if (u < REVEAL) {
      // Night: only the outline of tomorrow's form, and a countdown.
      base = await roomOf(pick.parent);
      out.push({ input: await tint("#2b2350", 0.62) });
      const wobble = Math.sin(u * 9) * 10;
      out.push(await centered(silhouette(formFile(pick.formId, "neutral"), PET), PET, W / 2 + wobble, PET_Y));
      out.push({ input: await pill(TEXT.night, 265, { size: 60 }) });
      out.push({ input: await caption(TEXT.guess, { y: 440, size: lang === "ja" ? 84 : 78 }) });
      const n = u < NIGHT + 0.5 ? "？" : u < REVEAL - 0.8 ? "3" : u < REVEAL - 0.4 ? "2" : "1";
      out.push({ input: await caption([n], { y: 800, size: 240, fill: "#ffe08a", panel: false }) });
    } else {
      // Reveal: a flash, the stamp lands with a taiko hit, petals fall, then the name and its first words.
      const v = u - REVEAL;
      base = await roomOf(pick.formId);
      out.push(await centered(sprite(formFile(pick.formId, "happy"), PET), PET, W / 2, PET_Y + bounce(t)));
      out.push({ input: await petals(v) });
      out.push({ input: await pill(TEXT.morning(d + 1), 265, { size: 58 }) });
      if (v < 0.4) out.push({ input: await tint("#ffffff", [1, 0.8, 0.55, 0.3][Math.min(3, Math.floor(v / 0.1))]) });
      if (v > 0.08) out.push({ input: await stamp(TEXT.evolved, 470, 1 + 0.8 * (1 - easeOut((v - 0.08) / 0.14))) });
      if (v > 0.35) out.push({ input: await pill(pick.name, 705, { size: lang === "ja" ? 72 : 62, bg: SHU }) });
      if (v > 0.65 && pick.line) out.push({ input: await caption(wrap(TEXT.quote(pick.line), 56), { y: 870, size: 56 }) });
    }
  } else {
    base = cream;
    const u = t - INTRO - 3 * DAY;
    // The four forms in a row, inside the column: 200 px apart, each 180 px.
    const small = 180, gap = 200;
    const line = ["0", ...picks.map((p) => p.formId)];
    for (const [i, formId] of line.entries()) {
      if (u > i * 0.25) out.push(await centered(sprite(formFile(formId, "happy"), small), small, W / 2 + (i - 1.5) * gap, 760 + bounce(t + i * 0.15, 2.2, 24)));
    }
    out.push({ input: await layer("arrows", [0, 1, 2].map((i) => `<text x="${W / 2 + (i - 1) * gap}" y="880" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="40" fill="${PINK}">▶</text>`).join("")) });
    out.push({ input: await caption([lang === "ja" ? "キャラっち" : "Charatchi"], { y: 430, size: 150, panel: false }) });
    out.push({ input: await caption(TEXT.sub, { y: 560, size: 54, panel: false }) });
    if (u > 1.0) out.push({ input: await caption(TEXT.ask, { y: 1140, size: 76, fill: "#e0507a", panel: false }) });
    if (u > 1.0) out.push({ input: await pill("charatchi.web.app", 1400, { size: 52 }) });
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
