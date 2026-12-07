// The 30-second promotion of the whole game: marketing/assets/promo-<ja|en>.mp4, 1080×1920 with sound.
//   node scripts/make-promo-video.mjs [ja|en]
// It is cut, on the beat (150 BPM, 75 beats), from the game's own footage in the other videos of marketing/assets:
// the pet eats a photo and evolves, three more evolutions, the games, the pet's short-video app (Mochi TV), the
// diary, and last the pet asleep in bed, wondering what it will be tomorrow. Each cut shows the phone screen (or the
// episode's stage) in the column every phone shows (800 px wide, above y = 1500) under a caption of its own, and the
// music is the shows' band with the game's sound effects on the cuts. Needs ffmpeg and those videos; no AI, no network.
import path from "node:path";
import os from "node:os";
import fs from "node:fs/promises";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { band } from "../public/shows/trip.js";
import { synth, renderSfx, note } from "../public/sound.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lang = process.argv[2] === "en" ? "en" : "ja";
const assets = path.join(root, "marketing", "assets");
const BPM = 150, BEAT = 60 / BPM, FPS = 30, RATE = 44100, W = 1080, H = 1920;
const CREAM = "#fcf2e2", INK = "#5b3a29", PINK = "#ff6f91";

// Where each moment is in each language's recording (seconds). The recordings differ between ja and en.
const AT = {
  photo: { ja: 19.3, en: 22.2 }, glow: { ja: 33.4, en: 37.4 }, duck: { ja: 36.1, en: 40.1 },
  ko: { ja: 14.9, en: 15.7 }, race: { ja: 20.5, en: 20.5 }, goal: { ja: 25.9, en: 25.9 },
  homer: { ja: 16.9, en: 21.9 }, strike: { ja: 22.9, en: 7.9 },
  diaryPage: { ja: 8.0, en: 7.0 }, bed: { ja: 4.4, en: 4.4 },
};
const at = (key) => AT[key][lang];
const clip = (name) => path.join(assets, `${name}-${lang}.mp4`);
const PHONE = { x: 136, y: 270, w: 808, h: 1040 }; // the phone screen in the game recordings
const STAGE = { x: 140, y: 40, w: 800, h: 1422 }; // the stage in the episode videos (make-show-video.mjs)

const TEXT = {
  ja: {
    eat: "しゃしんを たべる ペット", evolve: "ねている あいだに しんか！", forms: "たべた もので すがたが かわる",
    games: "いっしょに あそぶ ゲーム 7しゅ", tv: "ペットの ショートどうが アプリ", diary: "まいばん にっきを かく",
    night: "おやすみ…", tomorrow: "あしたの ぼくは\nなにに なるかな？", name: "キャラっち", sub: "むりょう・とうろく なしで すぐ あそべる",
  },
  en: {
    eat: "A pet that EATS your photos", evolve: "…and EVOLVES overnight!", forms: "Every photo, a new form",
    games: "7 games to play together", tv: "Its very own short-video app", diary: "It writes a diary every night",
    night: "Good night…", tomorrow: "What will I be\ntomorrow?", name: "Charatchi", sub: "Free · no sign-up · play now",
  },
}[lang];

// The cuts, in beats. `from` is a recording and a time in it, `box` the part of its picture to show.
const CUTS = [
  { beats: 8, file: clip("tiktok-onboarding"), t: at("photo"), box: PHONE, caption: TEXT.eat, cue: [[0, "toss"], [4, "munch"], [6, "yum"]] },
  { beats: 2, file: clip("tiktok-onboarding"), t: at("glow"), box: PHONE, caption: TEXT.evolve, cue: [[0, "shake"]] },
  { beats: 4, file: clip("tiktok-onboarding"), t: at("duck"), box: PHONE, caption: TEXT.evolve, cue: [[0, "evolved"]] },
  { beats: 2, file: clip("tiktok-evolution"), t: 7.2, box: PHONE, caption: TEXT.forms, cue: [[0, "bighit"]] },
  { beats: 2, file: clip("tiktok-evolution"), t: 14.2, box: PHONE, caption: TEXT.forms, cue: [[0, "bighit"]] },
  { beats: 2, file: clip("tiktok-evolution"), t: 20.2, box: PHONE, caption: TEXT.forms, cue: [[0, "bighit"]] },
  { beats: 2, file: clip("tiktok-layers"), t: 19.1, box: PHONE, caption: TEXT.forms, cue: [[0, "star"]] },
  { beats: 2, file: clip("tiktok-fight"), t: at("ko"), box: PHONE, caption: TEXT.games, cue: [[0, "ko"]] },
  { beats: 2, file: clip("tiktok-race"), t: at("race"), box: PHONE, caption: TEXT.games, cue: [[0, "lap"]] },
  { beats: 2, file: clip("tiktok-race"), t: at("goal"), box: PHONE, caption: TEXT.games, cue: [[0, "finish"]] },
  { beats: 2, file: clip("tiktok-baseball"), t: at("homer"), box: PHONE, caption: TEXT.games, cue: [[0, "hit"]] },
  { beats: 2, file: clip("tiktok-baseball"), t: at("strike"), box: PHONE, caption: TEXT.games, cue: [[0, "swish"]] },
  { beats: 2, file: clip("tiktok-2048"), t: 12, box: PHONE, caption: TEXT.games, cue: [[0, "pon"]] },
  { beats: 2, file: clip("tiktok-teaser"), t: 7, box: PHONE, caption: TEXT.games, cue: [[0, "pat"]] },
  { beats: 3, file: clip("show-japan-company"), t: 21, box: STAGE, phone: true, caption: TEXT.tv, cue: [[0, "swish"]] },
  { beats: 3, file: clip("show-rocket-wait"), t: 9.6, box: STAGE, phone: true, caption: TEXT.tv, cue: [[0, "swish"]] },
  { beats: 3, file: clip("show-pinata-glowup"), t: 12.2, box: STAGE, phone: true, caption: TEXT.tv, cue: [[0, "swish"]] },
  { beats: 3, file: clip("show-pizza-speedrun"), t: 26.4, box: STAGE, phone: true, caption: TEXT.tv, cue: [[0, "swish"]] },
  { beats: 3, file: clip("show-cuckoo-waitforit"), t: 26.5, box: STAGE, phone: true, caption: TEXT.tv, cue: [[0, "swish"], [1, "pat"]] },
  { beats: 8, file: clip("tiktok-diary"), t: at("diaryPage"), box: PHONE, caption: TEXT.diary, cue: [[0, "diary"]] },
  { beats: 16, file: clip("tiktok-diary"), t: at("bed"), box: PHONE, still: true, ending: true, cue: [[0, "night"]] },
];
const TOTAL = CUTS.reduce((n, c) => n + c.beats, 0);
if (TOTAL !== 75) throw new Error(`${TOTAL} beats, not 75 (30 s)`);

const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "charatchi-promo-"));
const run = (args) =>
  new Promise((resolve, reject) => {
    const child = spawn("ffmpeg", ["-y", "-loglevel", "error", ...args], { stdio: ["ignore", "inherit", "inherit"] });
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
  });
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const FONT = "Hiragino Maru Gothic ProN, Hiragino Sans, sans-serif";

/** A transparent 1080×1920 layer: the caption over the picture, the phone around an episode, or the last card. */
async function layer(cut, file) {
  const parts = [];
  if (cut.caption) {
    // Kana and kanji are a whole em wide, Latin letters and spaces about half: fit the line in the chip's 820 px.
    const ems = [...cut.caption].reduce((w, ch) => w + (ch.charCodeAt(0) > 0xff ? 1 : 0.56), 0);
    const size = Math.min(66, Math.floor(820 / ems));
    parts.push(`<rect x="90" y="96" width="900" height="132" rx="66" fill="#fffaf2" stroke="${INK}" stroke-width="8"/>`);
    parts.push(`<text x="540" y="${162 + size * 0.34}" font-family="${FONT}" font-size="${size}" font-weight="700" fill="${INK}" text-anchor="middle">${esc(cut.caption)}</text>`);
  }
  if (cut.phone) {
    // the pet's phone around the episode: a bezel, and the like / comment / share buttons of a short-video app
    const { x, y, w, h } = FRAME_OF(cut);
    parts.push(`<rect x="${x - 18}" y="${y - 18}" width="${w + 36}" height="${h + 36}" rx="56" fill="none" stroke="#2a211c" stroke-width="36"/>`);
    parts.push(`<rect x="${x - 36}" y="${y - 36}" width="${w + 72}" height="${h + 72}" rx="70" fill="none" stroke="${INK}" stroke-width="6"/>`);
    const bx = x + w - 62;
    for (const [i, glyph] of ["♥", "…", "↗"].entries()) {
      const cy = y + h * 0.5 + i * 118;
      parts.push(`<circle cx="${bx}" cy="${cy}" r="44" fill="rgba(0,0,0,0.35)"/>`);
      parts.push(`<text x="${bx}" y="${cy + 17}" font-family="${FONT}" font-size="48" fill="${i === 0 ? PINK : "#fff"}" text-anchor="middle">${glyph}</text>`);
    }
  }
  if (cut.ending) {
    // a dark night over the bed, the pet's last thought, and the name of the game
    const pic = FRAME_OF(cut);
    parts.push(`<rect x="${pic.x}" y="${pic.y}" width="${pic.w}" height="${pic.h}" fill="rgba(30,24,52,0.3)"/>`);
    const lines = TEXT.tomorrow.split("\n");
    parts.push(`<rect x="110" y="130" width="860" height="${110 + lines.length * 96}" rx="48" fill="#fffaf2" stroke="${INK}" stroke-width="8"/>`);
    parts.push(`<text x="540" y="206" font-family="${FONT}" font-size="44" fill="#8a6a58" text-anchor="middle">${esc(TEXT.night)}</text>`);
    lines.forEach((line, i) => parts.push(`<text x="540" y="${300 + i * 96}" font-family="${FONT}" font-size="80" font-weight="700" fill="${INK}" text-anchor="middle">${esc(line)}</text>`));
    parts.push(`<rect x="150" y="1180" width="780" height="270" rx="44" fill="#fffaf2" stroke="${INK}" stroke-width="8"/>`);
    parts.push(`<text x="540" y="1290" font-family="${FONT}" font-size="96" font-weight="700" fill="${PINK}" stroke="${INK}" stroke-width="3" text-anchor="middle">${esc(TEXT.name)}</text>`);
    parts.push(`<text x="540" y="1360" font-family="${FONT}" font-size="40" fill="${INK}" text-anchor="middle">charatchi.web.app</text>`);
    parts.push(`<text x="540" y="1414" font-family="${FONT}" font-size="34" fill="#8a6a58" text-anchor="middle">${esc(TEXT.sub)}</text>`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${parts.join("")}</svg>`;
  await sharp(Buffer.from(svg)).png().toFile(file);
}

/** Where a cut's picture goes in the frame. */
function FRAME_OF(cut) {
  if (cut.phone) {
    const h = 1190, w = Math.round((h * cut.box.w) / cut.box.h);
    return { x: Math.round((W - w) / 2), y: 280, w, h };
  }
  return { x: (W - cut.box.w) / 2, y: 280, w: cut.box.w, h: cut.box.h };
}

// ------------------------------------------------------------------ the pictures, one short movie a cut

const parts = [];
let beat = 0;
for (const [i, cut] of CUTS.entries()) {
  const seconds = cut.beats * BEAT;
  const overlay = path.join(tmp, `layer-${i}.png`);
  await layer(cut, overlay);
  const { x, y, w, h } = FRAME_OF(cut);
  const out = path.join(tmp, `cut-${i}.mp4`);
  const frames = Math.round((beat + cut.beats) * BEAT * FPS) - Math.round(beat * BEAT * FPS);
  const pick = `crop=${cut.box.w}:${cut.box.h}:${cut.box.x}:${cut.box.y},scale=${w}:${h},setsar=1`;
  // a still (the bed) pushes in slowly; a moving cut starts with a small pop, as if it landed on the beat
  const move = cut.still
    ? `,zoompan=z='1+0.06*on/${frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${w}x${h}:fps=${FPS}`
    : `,fps=${FPS},scale=w='trunc(${w}*(1+0.05*max(0,1-t/0.15))/2)*2':h='trunc(${h}*(1+0.05*max(0,1-t/0.15))/2)*2':eval=frame,crop=${w}:${h}`;
  const input = cut.still ? ["-ss", String(cut.t), "-i", cut.file, "-frames:v", "1"] : ["-ss", String(cut.t), "-t", String(seconds + 0.5), "-i", cut.file];
  await run([
    ...(cut.still ? ["-ss", String(cut.t), "-i", cut.file] : input),
    "-i", overlay,
    "-f", "lavfi", "-i", `color=c=${CREAM}:s=${W}x${H}:r=${FPS}`,
    "-filter_complex",
    `[0:v]${cut.still ? "trim=end_frame=1," : ""}${pick}${move}[pic];[2:v][pic]overlay=${x}:${y}:shortest=0[bg];[bg][1:v]overlay=0:0`,
    "-frames:v", String(frames), "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", "-preset", "fast", "-r", String(FPS), out,
  ]);
  parts.push(out);
  beat += cut.beats;
  console.log(`cut ${i + 1}/${CUTS.length}`);
}

// ------------------------------------------------------------------ the sound

const seconds = TOTAL * BEAT;
const mixed = new Float32Array(Math.round(seconds * RATE));
const add = (samples, atSec, gain) => {
  const start = Math.round(atSec * RATE);
  for (let i = 0; i < samples.length && start + i < mixed.length; i++) mixed[start + i] += samples[i] * gain;
};
// the music: a quiet start, the band from the evolution on, softer under the diary, and a lullaby in bed
const MUSIC = [
  [0, 8, { chords: ["C", "Am"], drums: "k...k...", arp: 0.08, lead: 0 }],
  [8, 14, { chords: ["F", "G", "C", "Am"], drums: "k.h.s.hk", theme: [2, 3, 0, 1] }],
  [22, 14, { chords: ["C", "Am", "F", "G"], drums: "khshkhsh", theme: [0, 1, 2, 3], riff: null }],
  [36, 15, { chords: ["F", "G", "Em", "Am"], drums: "k.h.s.hk", riff: ["0_2_4_2_", "0_2_4_2_", "1_3_4_3_", "0_2_4_2_"], wave: "p25" }],
  [51, 8, { chords: ["F", "C"], drums: "k...s...", arp: 0.1, lead: 0 }],
  [59, 16, { chords: ["F", "C", "Dm", "G"], drums: "........", bass: 0.3, arp: 0.06, riff: ["0___2___", "4___2___", "0___2___", "1_______"], wave: "soft", lead: 0.2 }],
];
for (const [from, beats, options] of MUSIC) add(synth(band(beats, options), RATE), from * BEAT, 0.8);
add(synth([{ w: "p50", f: note("C6"), t: 0, d: 1.2, v: 0.25 }, { w: "tri", f: note("C3"), t: 0, d: 1.2, v: 0.5 }], RATE), (TOTAL - 3) * BEAT, 0.8);
beat = 0;
for (const cut of CUTS) {
  for (const [b, what] of cut.cue ?? []) add(renderSfx(what, RATE), (beat + b) * BEAT, 0.55);
  beat += cut.beats;
}
const fade = Math.round(1.2 * RATE);
for (let i = 0; i < fade; i++) mixed[mixed.length - 1 - i] *= i / fade;
for (let i = 0; i < mixed.length; i++) mixed[i] = Math.tanh(mixed[i] * 1.1) * 0.9;
const pcm = Buffer.alloc(mixed.length * 2);
for (let i = 0; i < mixed.length; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mixed[i])) * 32767), i * 2);
const header = Buffer.alloc(44);
header.write("RIFF", 0); header.writeUInt32LE(36 + pcm.length, 4); header.write("WAVEfmt ", 8); header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22); header.writeUInt32LE(RATE, 24); header.writeUInt32LE(RATE * 2, 28);
header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34); header.write("data", 36); header.writeUInt32LE(pcm.length, 40);
const wavFile = path.join(tmp, "sound.wav");
await fs.writeFile(wavFile, Buffer.concat([header, pcm]));

// ------------------------------------------------------------------ all together

const list = path.join(tmp, "cuts.txt");
await fs.writeFile(list, parts.map((p) => `file '${p}'`).join("\n"));
const out = path.join(assets, `promo-${lang}.mp4`);
await run([
  "-f", "concat", "-safe", "0", "-i", list, "-i", wavFile,
  "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "slow", "-r", String(FPS),
  "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", out,
]);
await fs.rm(tmp, { recursive: true, force: true });
console.log(out);
