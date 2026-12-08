// The 40-second promotion of the whole game: marketing/assets/promo-<ja|en>.mp4, 1080×1920 with sound.
//   node scripts/make-promo-video.mjs [ja|en]
// It is cut, on the beat (150 BPM, about 40 s), from the game's own footage in the other videos of marketing/assets:
// the pet eats a photo and evolves, three more evolutions, the games, one episode of the pet's short-video app (Mochi TV), the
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
  photo: { ja: 20.4, en: 22.0 }, home: { ja: 20.8, en: 23.0 }, glow: { ja: 33.4, en: 37.4 }, duck: { ja: 36.1, en: 40.1 },
  ko: { ja: 14.9, en: 15.7 }, race: { ja: 20.5, en: 20.5 }, goal: { ja: 25.9, en: 25.9 },
  homer: { ja: 16.9, en: 21.9 }, strike: { ja: 22.9, en: 7.9 },
  diaryPage: { ja: 8.0, en: 8.0 }, bed: { ja: 4.4, en: 4.4 }, ping: { ja: 1.0, en: 1.0 },
};
const at = (key) => AT[key][lang];
const clip = (name) => path.join(assets, `${name}-${lang}.mp4`);
// The whole phone in each game recording, cut at its outline: the recordings put its bottom edge at different heights.
// It keeps its round corners (`frame: "phone"`), so no part of a screen looks cut off.
const phone = (top, bottom) => ({ x: 136, y: top, w: 808, h: bottom - top + 1, frame: "phone" });
const BOX = {
  fight: phone(286, 1303), race: phone(286, 1303), baseball: phone(286, 1423), puzzle: phone(266, 1466),
  teaser: phone(266, 1488), onboarding: phone(260, 1504), diary: phone(260, 1500),
  photo: { x: 180, y: 482, w: 720, h: 526, frame: "photo" }, // the photo the player picked, as a print
  entry: { ja: { x: 170, y: 684, w: 742, h: 458 }, en: { x: 172, y: 686, w: 744, h: 402 } }[lang], // the night's diary, up close
};
BOX.entry.frame = "card";
// The full-screen recordings fill the whole frame. `dy` moves one down, to keep its own label clear of the caption.
const FULL = { x: 0, y: 0, w: 1080, h: 1920, bleed: true };
const MORNING = { ...FULL, dy: 50 }; // an evolution: "Day 2, morning" sits just under our caption
const LOCK = { x: 0, y: 30, w: 1080, h: 1890, bleed: true }; // the lock screen; its own caption goes under ours
const STAGE = { x: 140, y: 40, w: 800, h: 1422 }; // the stage in the episode videos (make-show-video.mjs)
// The pet's short-video app: three swipes up through its feed, and the third lands on the episode we show, three
// moments of it: Japan for the Japanese cut, the USA for the English.
const SHOW = {
  ja: { id: "japan-company", moments: [2.0, 7.0, 17.6] }, // the title, the 250 % train, the 180° bow
  en: { id: "usa-day", moments: [2.2, 16.0, 24.6] }, // the title, the burger, the $31 tip
}[lang];
const FEED = [["show-rocket-wait", 9.6], ["show-pinata-glowup", 11.3], ["show-cuckoo-waitforit", 26.5]]; // swiped past

const TEXT = {
  ja: {
    eat: "しゃしんを たべる ペット", evolve: "ねている あいだに しんか！", forms: "たべた もので すがたが かわる",
    games: "いっしょに あそぶ ゲーム 7しゅ", tv: "ペットの ショートどうが アプリ", diary: "まいばん にっきを かく",
    read: "よんで よんで！",
    cards: [["つぎは…", "いっしょに\nゲーム！"], ["それから…", "ペットの\nどうが！"], ["よるに なると…", "にっきを\nかく！"]], night: "おやすみ…", tomorrow: "あしたの ぼくは\nなにに なるかな？", name: "キャラっち", sub: "むりょう・とうろく なしで すぐ あそべる",
  },
  en: {
    eat: "A pet that EATS your photos", evolve: "…and EVOLVES overnight!", forms: "Every photo, a new form",
    games: "7 games to play together", tv: "Its very own short-video app", diary: "It writes a diary every night",
    read: "Read it, read it!",
    cards: [["Next…", "Play games\ntogether!"], ["And then…", "Watch its\nvideos!"], ["At night…", "It writes\na diary!"]], night: "Good night…", tomorrow: "What will I be\ntomorrow?", name: "Charatchi", sub: "Free · no sign-up · play now",
  },
}[lang];

// The cuts, in beats. `from` is a recording and a time in it, `box` the part of its picture to show.
const CUTS = [
  { beats: 3, file: clip("tiktok-onboarding"), t: at("photo"), box: BOX.photo, still: true, y: 380, caption: TEXT.eat, cue: [[0, "toss"]],
    sprite: { file: path.join(root, "public", "assets", "hungry.png"), x: 270, y: 1000, size: 540 } },
  { beats: 5, file: clip("tiktok-onboarding"), t: at("home"), box: BOX.onboarding, caption: TEXT.eat, cue: [[1, "munch"], [3, "yum"]] },
  { beats: 2, file: clip("tiktok-onboarding"), t: at("glow"), box: BOX.onboarding, caption: TEXT.evolve, cue: [[0, "shake"]] },
  { beats: 4, file: clip("tiktok-onboarding"), t: at("duck"), box: BOX.onboarding, caption: TEXT.evolve, cue: [[0, "evolved"]] },
  { beats: 2, file: clip("tiktok-evolution"), t: 7.45, box: MORNING, caption: TEXT.forms, cue: [[0, "bighit"]] },
  { beats: 2, file: clip("tiktok-evolution"), t: 14.45, box: MORNING, caption: TEXT.forms, cue: [[0, "bighit"]] },
  { beats: 2, file: clip("tiktok-evolution"), t: 20.45, box: MORNING, caption: TEXT.forms, cue: [[0, "bighit"]] },
  // the last one puts on everything it ate, piece by piece: played a little slower, then held so it can be taken in
  { beats: 6, file: clip("tiktok-layers"), t: 18.5, play: 1.35, slow: 1.25, box: FULL, caption: TEXT.forms, cue: [[0, "star"], [4, "bighit"]] },
  { beats: 2, card: 0 },
  { beats: 3, file: clip("tiktok-fight"), t: at("ko"), box: BOX.fight, caption: TEXT.games, cue: [[0, "ko"]] },
  { beats: 3, file: clip("tiktok-race"), t: at("race"), box: BOX.race, caption: TEXT.games, cue: [[0, "lap"]] },
  { beats: 3, file: clip("tiktok-race"), t: at("goal"), box: BOX.race, caption: TEXT.games, cue: [[0, "finish"]] },
  { beats: 3, file: clip("tiktok-baseball"), t: at("homer"), box: BOX.baseball, caption: TEXT.games, cue: [[0, "hit"]] },
  { beats: 3, file: clip("tiktok-baseball"), t: at("strike"), box: BOX.baseball, caption: TEXT.games, cue: [[0, "swish"]] },
  { beats: 3, file: clip("tiktok-2048"), t: 12, box: BOX.puzzle, caption: TEXT.games, cue: [[0, "pon"]] },
  { beats: 3, file: clip("tiktok-teaser"), t: 7, box: BOX.teaser, caption: TEXT.games, cue: [[0, "pat"]] },
  { beats: 2, card: 1 },
  { beats: 3, file: clip(FEED[1][0]), t: FEED[1][1], box: STAGE, phone: true, caption: TEXT.tv, cue: [[0, "swish"]],
    swipe: { file: clip(FEED[0][0]), t: FEED[0][1] } },
  { beats: 3, file: clip(FEED[2][0]), t: FEED[2][1], box: STAGE, phone: true, caption: TEXT.tv, cue: [[0, "swish"]],
    swipe: { file: clip(FEED[1][0]), t: FEED[1][1] + 3 * BEAT } },
  { beats: 4, file: clip(`show-${SHOW.id}`), t: SHOW.moments[0], box: STAGE, phone: true, caption: TEXT.tv, cue: [[0, "swish"]],
    swipe: { file: clip(FEED[2][0]), t: FEED[2][1] + 3 * BEAT } },
  { beats: 6, file: clip(`show-${SHOW.id}`), t: SHOW.moments[1], box: STAGE, phone: true, caption: TEXT.tv, cue: [[0, "pat"]] },
  { beats: 6, file: clip(`show-${SHOW.id}`), t: SHOW.moments[2], box: STAGE, phone: true, caption: TEXT.tv, cue: [[0, "pat"]] },
  { beats: 2, card: 2 },
  { beats: 4, file: clip("tiktok-diary"), t: at("ping"), box: LOCK, caption: TEXT.diary, cue: [[0, "send"]] },
  { beats: 6, file: clip("tiktok-diary"), t: at("diaryPage"), box: BOX.entry, y: 400, caption: TEXT.diary, cue: [[0, "diary"], [2, "pat"]],
    sprite: { file: path.join(root, "public", "assets", "excited.png"), x: 600, y: 980, size: 380 }, bubble: TEXT.read },
  { beats: 16, file: clip("tiktok-diary"), t: at("bed"), box: BOX.diary, still: true, ending: true, cue: [[0, "night"]] },
];
// A title card between two parts says what comes next: a colour, two lines and a mochi, over the whole frame.
const CARDS = [
  { color: "#ffd166", mood: "playing" }, { color: "#8fd3f4", mood: "excited" }, { color: "#6c5b9c", mood: "sleepy", light: true },
];
for (const cut of CUTS) if (cut.card !== undefined) Object.assign(cut, { title: cut.card, box: FULL, still: true, t: 0, cue: [[0, "go"]] });
const TOTAL = CUTS.reduce((n, c) => n + c.beats, 0);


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
  const edge = EDGE_OF(cut);
  if (edge) {
    // the picture's own edge, drawn over it: a phone's outline, a photo's white border, a diary card's line
    const { x, y, w, h } = FRAME_OF(cut);
    if (cut.box.frame === "photo") parts.push(`<rect x="${x + 9}" y="${y + 9}" width="${w - 18}" height="${h - 18}" rx="${edge.r - 6}" fill="none" stroke="#fff" stroke-width="18"/>`);
    parts.push(`<rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="${edge.r - 2}" fill="none" stroke="${INK}" stroke-width="6"/>`);
  }
  if (cut.bubble) {
    // the pet's speech bubble, beside it
    parts.push(`<rect x="110" y="1080" width="480" height="130" rx="65" fill="#fffaf2" stroke="${INK}" stroke-width="7"/>`);
    parts.push(`<path d="M585 1130 L640 1150 L585 1170 Z" fill="#fffaf2" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`);
    parts.push(`<rect x="570" y="1132" width="20" height="36" fill="#fffaf2"/>`);
    parts.push(`<text x="350" y="1162" font-family="${FONT}" font-size="50" font-weight="700" fill="${INK}" text-anchor="middle">${esc(cut.bubble)}</text>`);
  }
  if (cut.ending) {
    // a dark night over the bed, the pet's last thought, and the name of the game
    const pic = FRAME_OF(cut);
    parts.push(`<rect x="${pic.x}" y="${pic.y}" width="${pic.w}" height="${pic.h}" rx="${edge?.r ?? 0}" fill="rgba(30,24,52,0.3)"/>`);
    const lines = TEXT.tomorrow.split("\n");
    parts.push(`<rect x="110" y="130" width="860" height="${110 + lines.length * 96}" rx="48" fill="#fffaf2" stroke="${INK}" stroke-width="8"/>`);
    parts.push(`<text x="540" y="206" font-family="${FONT}" font-size="44" fill="#8a6a58" text-anchor="middle">${esc(TEXT.night)}</text>`);
    lines.forEach((line, i) => parts.push(`<text x="540" y="${300 + i * 96}" font-family="${FONT}" font-size="80" font-weight="700" fill="${INK}" text-anchor="middle">${esc(line)}</text>`));
    parts.push(`<rect x="150" y="1330" width="780" height="270" rx="44" fill="#fffaf2" stroke="${INK}" stroke-width="8"/>`);
    parts.push(`<text x="540" y="1440" font-family="${FONT}" font-size="96" font-weight="700" fill="${PINK}" stroke="${INK}" stroke-width="3" text-anchor="middle">${esc(TEXT.name)}</text>`);
    parts.push(`<text x="540" y="1510" font-family="${FONT}" font-size="40" fill="${INK}" text-anchor="middle">charatchi.web.app</text>`);
    parts.push(`<text x="540" y="1564" font-family="${FONT}" font-size="34" fill="#8a6a58" text-anchor="middle">${esc(TEXT.sub)}</text>`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${parts.join("")}</svg>`;
  await sharp(Buffer.from(svg)).png().toFile(file);
}

/** Where a cut's picture goes in the frame. */
function FRAME_OF(cut) {
  if (cut.box.bleed) return { x: 0, y: cut.box.dy ?? 0, w: W, h: H };
  if (cut.phone) {
    const h = 1320, w = 2 * Math.round((h * cut.box.w) / cut.box.h / 2);
    return { x: Math.round((W - w) / 2), y: 290, w, h };
  }
  // the whole picture, as large as fits in the column (808 px wide, 1330 px tall), in the middle of y 250 to 1660:
  // about as much room under it as the caption takes over it
  const k = Math.min(808 / cut.box.w, 1330 / cut.box.h);
  const w = 2 * Math.round((cut.box.w * k) / 2), h = 2 * Math.round((cut.box.h * k) / 2);
  return { x: (W - w) / 2, y: cut.y ?? 2 * Math.round((250 + (1410 - h) / 2) / 2), w, h };
}

/** How round the corners of a cut's picture are, in the frame's pixels; nothing for a picture with square corners. */
function EDGE_OF(cut) {
  if (!cut.box.frame) return null;
  const k = FRAME_OF(cut).w / cut.box.w;
  return { r: Math.round({ phone: 40 * k, photo: 22, card: 30 }[cut.box.frame]) };
}

// ------------------------------------------------------------------ the pictures, one short movie a cut

const finger = path.join(tmp, "finger.png");
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"><circle cx="70" cy="70" r="52" fill="rgba(255,255,255,0.85)" stroke="${INK}" stroke-width="6"/><circle cx="70" cy="70" r="24" fill="rgba(91,58,41,0.35)"/></svg>`)).png().toFile(finger);

for (const [n, card] of CARDS.entries()) {
  const [small, big] = TEXT.cards[n];
  const lines = big.split("\n");
  const ink = card.light ? "#fffaf2" : INK;
  const rays = Array.from({ length: 12 }, (_, r) => `<path d="M540 900 L${540 + 2200 * Math.cos((r * Math.PI) / 6 - 0.13)} ${900 + 2200 * Math.sin((r * Math.PI) / 6 - 0.13)} L${540 + 2200 * Math.cos((r * Math.PI) / 6 + 0.13)} ${900 + 2200 * Math.sin((r * Math.PI) / 6 + 0.13)} Z" fill="rgba(255,255,255,0.16)"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${card.color}"/>${rays}` +
    `<text x="540" y="430" font-family="${FONT}" font-size="64" font-weight="700" fill="${ink}" opacity="0.8" text-anchor="middle">${esc(small)}</text>` +
    lines.map((line, l) => `<text x="540" y="${600 + l * 150}" font-family="${FONT}" font-size="${lang === "ja" ? 132 : 112}" font-weight="700" fill="#fff" stroke="${INK}" stroke-width="14" paint-order="stroke" stroke-linejoin="round" text-anchor="middle">${esc(line)}</text>`).join("") +
    `</svg>`;
  const mochi = await sharp(path.join(root, "public", "assets", `${card.mood}.png`)).resize(560, 560).toBuffer();
  card.file = path.join(tmp, `card-${n}.png`);
  await sharp(Buffer.from(svg)).composite([{ input: mochi, left: 260, top: 900 }]).png().toFile(card.file);
}
for (const cut of CUTS) if (cut.title !== undefined) cut.file = CARDS[cut.title].file;

const parts = [];
let beat = 0;
for (const [i, cut] of CUTS.entries()) {
  const seconds = cut.beats * BEAT;
  const overlay = path.join(tmp, `layer-${i}.png`);
  await layer(cut, overlay);
  const { x, y, w, h } = FRAME_OF(cut);
  const out = path.join(tmp, `cut-${i}.mp4`);
  const frames = Math.round((beat + cut.beats) * BEAT * FPS) - Math.round(beat * BEAT * FPS);
  const inputs = [];
  const input = (...args) => inputs.push(args) - 1;
  const recording = (file, t) => (cut.still ? ["-ss", String(t), "-i", file] : ["-ss", String(t), "-t", String(cut.play ?? seconds + 0.5), "-i", file]);
  // `play` seconds of the recording, `slow` times slower, and then its last frame stays
  const held = cut.play ? `setpts=${cut.slow ?? 1}*PTS,fps=${FPS},tpad=stop_mode=clone:stop_duration=${seconds},` : "";
  const src = input(...recording(cut.file, cut.t));
  const top = input("-i", overlay);
  const cream = input("-f", "lavfi", "-i", `color=c=${CREAM}:s=${W}x${H}:r=${FPS}`);
  const box = `crop=${cut.box.w}:${cut.box.h}:${cut.box.x}:${cut.box.y}`;
  const pick = `${box},scale=${w}:${h},setsar=1`;
  // a still (the photo, the bed) pushes in slowly; a moving cut starts with a small pop, as if it landed on the beat
  const move = cut.still
    ? `,zoompan=z='1+0.06*on/${frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${w}x${h}:fps=${FPS}`
    : `,fps=${FPS},scale=w='trunc(${w}*(1+0.05*max(0,1-t/0.15))/2)*2':h='trunc(${h}*(1+0.05*max(0,1-t/0.15))/2)*2':eval=frame,crop=${w}:${h}`;
  // Behind the picture, filling the whole frame (the bottom too, where the apps put their captions), a blurred copy of
  // the same picture under a cream veil, so no part of the frame is left empty.
  const graph = [
    ...(cut.swipe
      ? [`[${src}:v]null[src]`]
      : [
          `[${src}:v]${cut.still ? "trim=end_frame=1," : held}split=2[src][back]`,
          `[back]${box},scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},setsar=1,gblur=sigma=36` +
            `${cut.still ? `,loop=loop=${frames}:size=1,setpts=N/${FPS}/TB` : `,fps=${FPS}`}[blur]`,
        ]),
    `[${cream}:v]format=rgba,colorchannelmixer=aa=0.45[veil]`,
  ];
  const backdrop = () => graph.push(`[blur][veil]overlay=0:0[base]`);
  if (!cut.swipe) backdrop();
  // a swipe starts on the first frame and eases in and out, as a thumb flicks the feed
  const p0 = 0, p1 = 0.36;
  const k = `min(1,max(0,(t-${p0})/${p1 - p0}))`;
  const eased = `${k}*${k}*(3-2*${k})`;
  if (cut.swipe) {
    // the video before slides up and out while this one slides in from below
    const prev = input(...recording(cut.swipe.file, cut.swipe.t));
    graph.push(`[src]${pick},fps=${FPS}[next]`, `[${prev}:v]${pick},fps=${FPS}[prev]`, `[prev][next]vstack=2,crop=${w}:${h}:0:'${h}*${eased}',split=2[pic][back]`,
      `[back]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},setsar=1,gblur=sigma=36[blur]`);
    backdrop();
  } else graph.push(`[src]${pick}${move}[pic]`);
  let pic = "pic";
  const edge = EDGE_OF(cut);
  if (edge) {
    // round corners, as the phone (the photo, the card) has them
    const maskFile = path.join(tmp, `mask-${i}.png`);
    await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#000"/><rect width="${w}" height="${h}" rx="${edge.r}" fill="#fff"/></svg>`)).png().toFile(maskFile);
    const mask = input("-loop", "1", "-i", maskFile);
    graph.push(`[${mask}:v]format=gray,fps=${FPS}[mask]`, `[pic]format=yuv420p[opaque]`, `[opaque][mask]alphamerge[round]`);
    pic = "round";
  }
  graph.push(`[base][${pic}]overlay=${x}:${y}:shortest=1[bg]`);
  let last = "bg";
  if (cut.swipe) {
    // the finger that swipes up
    const f = input("-loop", "1", "-i", finger);
    graph.push(`[${f}:v]format=rgba,fps=${FPS}[finger]`, `[bg][finger]overlay=x=${x + w / 2 + 60}:y='${y + h - 260}-${h - 520}*${eased}':enable='lte(t,${p1 + 0.1})':shortest=1[swiped]`);
    last = "swiped";
  }
  if (cut.sprite) {
    // the pet, bouncing on the beat
    const sprite = input("-loop", "1", "-i", cut.sprite.file);
    const { x: sx, y: sy, size } = cut.sprite;
    graph.push(`[${sprite}:v]scale=${size}:${size},format=rgba,fps=${FPS}[pet]`, `[${last}][pet]overlay=x=${sx}:y='${sy}-abs(sin(t*PI/${BEAT}))*34':shortest=1[withpet]`);
    last = "withpet";
  }
  graph.push(`[${last}][${top}:v]overlay=0:0`);
  await run([
    ...inputs.flat(), "-filter_complex", graph.join(";"),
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
  [8, 20, { chords: ["F", "G", "C", "Am"], drums: "k.h.s.hk", theme: [2, 3, 0, 1] }],
  [28, 23, { chords: ["C", "Am", "F", "G"], drums: "khshkhsh", theme: [0, 1, 2, 3], riff: null }],
  [51, 24, { chords: ["F", "G", "Em", "Am"], drums: "k.h.s.hk", riff: ["0_2_4_2_", "0_2_4_2_", "1_3_4_3_", "0_2_4_2_"], wave: "p25" }],
  [75, 10, { chords: ["F", "C"], drums: "k...s...", arp: 0.1, lead: 0 }],
  [85, 16, { chords: ["F", "C", "Dm", "G"], drums: "........", bass: 0.3, arp: 0.06, riff: ["0___2___", "4___2___", "0___2___", "1_______"], wave: "soft", lead: 0.2 }],
];
if (MUSIC.at(-1)[0] + MUSIC.at(-1)[1] !== TOTAL) throw new Error(`the music is not ${TOTAL} beats long`);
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
