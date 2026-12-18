// The promotion of しんか (the pet's evolution, its "henshin"): 42 seconds (113 beats at 160 BPM), drawn by code like
// every show, so every frame is a pure function of the time. It is a magical-girl transformation, told by the one who
// feeds the pet and hoped for a hero:
//   a hook ("My pet eats pictures and transforms." / "I tested it for 4 days.") · day 1 (a cat in a strawberry hat,
//   and the guess: a cat; the bite; the transformation sequence, with rays and rings and a shout, marked as the
//   dramatization it is; then what really happens: it sleeps, from 22:00 to 7:00, nine hours; and the form it wakes
//   up as, in the room it got: the hat's side of the picture, a strawberry) · day 2 (a toaster; the same sequence,
//   "same footage as yesterday"; it grew toast for ears) · day 3 (an octopus knitting socks; the sequence at double
//   speed, music and all; it took the sock's stripes) · day 4 (a magical girl; the sequence is omitted; it took the
//   hairdo) · the line-up (four days, five shapes: no cat, no octopus, a strawberry four days running; it is cute,
//   so it is allowed) · the end card.
// The pet is a real one: scripts/grow-marketing-pet.mjs raised it on four of the game's own sample pictures, and what
// it said of each, the names and looks of its forms, their rooms and their lines are the game's (henshin-pet.js,
// written from marketing/pets/henshin-2026-12-17 by scripts/make-henshin-promo.mjs pictures). The sleeping hours are
// the game's too. Only the transformation sequence is theatre, and the video says so.
// Rendered by scripts/make-henshin-promo.mjs; plays in preview.html?show=henshin-promo.
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { BEAT as BAND_BEAT, frac, hop, band, shifted } from "./trip.js";
import { synth, renderSfx, speech, note } from "../sound.js";
import { DAYS } from "./henshin-pet.js";

const BPM = 160;
const BEAT = 60 / BPM;
const PINK = "#ff7fb0";
const ROSE = "#ffc1dc";
const LILAC = "#b79cff";
const NAVY = "#2f3460";
const PAPER = "#fffdf6";
const GOLD = "#ffd23f";
const BUTTER = "#ffe08a";
const SOFT = "#a07c68";

// ------------------------------------------------------------------ the pet, in the game's own words

export { DAYS };
export const SLEEP = 22; // it goes to bed at 22:00 and wakes, evolved, at 7:00 (server/clock.mjs)
export const WAKE = 7;
export const NIGHT = 24 - SLEEP + WAKE; // hours
/** The shortest sentence of what the pet said of a picture's taste: there is a mouthful's time to read it. */
export const bite = (taste) => (taste.match(/[^。！!.?？\s][^。！!.?？]*[。！!.?？]+/g) ?? [taste]).reduce((a, b) => (b.length < a.length ? b : a));
export const LINE = [0, 0, 1, 1]; // which of a form's own idle lines it says when it wakes up

const common = (lang) => Object.fromEntries(DAYS.flatMap((day, i) => [
  [`title${i + 1}`, day.title[lang]], [`bite${i + 1}`, bite(day.taste[lang])], [`form${i + 1}`, day.form.name[lang]], [`line${i + 1}`, day.form.idle[LINE[i]][lang]],
]));

export const TEXT = {
  ja: {
    ...common("ja"),
    hookTop: "うちの ペットは", hookBig: "絵を 食べて\nへんしんする。", hookSub: "4日 ためした。",
    day: (n) => `${n}日目`, morning: (n) => `${n}日目の あさ ${WAKE}時`, evolved: "しんかした！",
    shoutA: "へん…", shoutB: "しん！",
    bank1: "※ イメージです", bank2: "※ きのうと おなじ えいぞう", bank3: "※ 2ばいそく", bank4: "※ しょうりゃく",
    nightTop: "※ じっさいの へんしん", nightBig: "ねてるだけ。", nightSub: `${SLEEP}時から ${WAKE}時。${NIGHT}じかん。`,
    guess1: "よそう：ねこに なる", guess2: "よそう：トースターに なる", guess3: "よそう：タコに なる", guess4: "よそう：まほうしょうじょに なる",
    retort1: "ぼうしの ほうに なった。", retort2: "パンの みみが はえた。", retort3: "くつしたの がらに なった。", retort4: "かみがた だけ。",
    lineTop: "4日で こうなった", count: "ねこ 0。タコ 0。\nいちご 4日め。", punch: "かわいいので ゆるす。",
    name: "キャラっち", url: "charatchi.web.app", free: "無料・登録なしで すぐ遊べる", tag: "写真を 食べて しんかする ペット",
  },
  en: {
    ...common("en"),
    hookTop: "My pet", hookBig: "eats pictures\nand transforms.", hookSub: "I tested it for 4 days.",
    day: (n) => `Day ${n}`, morning: (n) => `Day ${n}, ${WAKE} a.m.`, evolved: "Evolved!",
    shoutA: "TRANS…", shoutB: "FORM!",
    bank1: "* Dramatization", bank2: "* Same footage as yesterday", bank3: "* At double speed", bank4: "* Omitted",
    nightTop: "* The real transformation", nightBig: "It just sleeps.", nightSub: `${SLEEP}:00 to ${WAKE}:00. ${NIGHT} hours.`,
    guess1: "My guess: a cat", guess2: "My guess: a toaster", guess3: "My guess: an octopus", guess4: "My guess: a magical girl",
    retort1: "It became the hat.", retort2: "It grew toast ears.", retort3: "It took the sock's stripes.", retort4: "Just the hairdo.",
    lineTop: "Four days later", count: "Cats: 0. Octopuses: 0.\nStrawberry: day 4.", punch: "It's cute, so I'll allow it.",
    name: "Charatchi", url: "charatchi.web.app", free: "Free, no sign-up, play now", tag: "The pet that eats your photos",
  },
};

const CUTS = [
  { card: "hook", beats: 8 },
  { card: "eat", day: 0, beats: 8 }, { card: "bank", day: 0, beats: 10 }, { card: "night", beats: 7 }, { card: "reveal", day: 0, beats: 8 },
  { card: "eat", day: 1, beats: 6 }, { card: "bank", day: 1, beats: 6 }, { card: "reveal", day: 1, beats: 7 },
  { card: "eat", day: 2, beats: 6 }, { card: "bank", day: 2, beats: 4 }, { card: "reveal", day: 2, beats: 7 },
  { card: "eat", day: 3, beats: 6 }, { card: "bank", day: 3, beats: 3 }, { card: "reveal", day: 3, beats: 8 },
  { card: "lineup", beats: 11 },
  { card: "end", beats: 8 },
];
let beatAt = 0;
for (const [i, c] of CUTS.entries()) {
  c.id = c.day === undefined ? c.card : `${c.card}${c.day + 1}`;
  c.n = i;
  c.from = beatAt * BEAT;
  c.to = (beatAt += c.beats) * BEAT;
}
const DURATION = beatAt * BEAT;

// ------------------------------------------------------------------ props

/** The pet in form `id` (0 is the first, white one) with `face`, its feet at (x, y), `h` tall. */
function pet(g, id, face, x, y, h, { sx = 1, sy = 1, rot = 0, alpha = 1 } = {}) {
  g.at(x, y, { sx, sy, rot, alpha }, () => g.image(`f${id}/${face}`, 0, -h * 0.37, h));
}

/** The same, as a shape of light: what a transformation shows of the one transforming. */
function ghost(g, id, face, x, y, h, { sx = 1, glow = PINK } = {}) {
  const c = g.c;
  c.save();
  c.filter = "brightness(0) invert(1)";
  c.shadowColor = glow;
  c.shadowBlur = 36;
  pet(g, id, face, x, y, h, { sx });
  c.restore();
}

/** One of the game's sample pictures in a white frame, `w` wide, centred on (x, y). */
function picture(g, name, x, y, w, { rot = 0, scale = 1 } = {}) {
  if (scale <= 0) return;
  const h = w * 0.75;
  g.at(x, y, { scale, rot }, () => {
    g.rr(-w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 22, "#fff", INK, 5);
    g.c.save();
    g.c.beginPath();
    g.c.roundRect(-w / 2, -h / 2, w, h, 12);
    g.c.clip();
    g.image(name, 0, 0, h);
    g.c.restore();
    g.rr(-w / 2, -h / 2, w, h, 12, null, INK, 3);
  });
}

/** What the one who feeds it says: white on a dark bar, set down at an angle. */
function retort(g, str, x, y, k, { size = 30, rot = -0.04, wide = 400 } = {}) {
  if (k <= 0) return;
  const tall = str.split("\n").length * size * 1.3 + size * 0.9;
  g.at(x, y, { scale: k, rot }, () => g.rr(-wide / 2, -tall / 2, wide, tall, 14, NAVY, "#fff", 5));
  g.telop(str, x, y, size, { fill: "#fff", edge: NAVY, scale: k, rot, max: wide - 56 });
}

/** `str` broken at its spaces into lines no wider than `max` at `size`. */
function wrapped(g, str, size, max) {
  g.font(size);
  const lines = [""];
  for (const word of str.replace(/、/g, "、 ").split(/[ \u3000]+/).filter(Boolean)) {
    const next = lines.at(-1) ? `${lines.at(-1)}${lines.at(-1).endsWith("、") ? "" : " "}${word}` : word;
    if (g.c.measureText(next).width > max && lines.at(-1)) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines.join("\n");
}

/** A wall clock showing `hours` of the day. */
function wallClock(g, x, y, r, hours, scale = 1) {
  if (scale <= 0) return;
  g.at(x, y, { scale }, () => {
    g.oval(0, 0, r, r, "#fff", INK, 5);
    for (let i = 0; i < 12; i++) g.line(Math.cos(i * 0.5236) * r * 0.8, Math.sin(i * 0.5236) * r * 0.8, Math.cos(i * 0.5236) * r * 0.9, Math.sin(i * 0.5236) * r * 0.9, INK, 3);
    const hour = (hours / 12) * Math.PI * 2;
    const minute = hours * Math.PI * 2;
    g.line(0, 0, Math.sin(hour) * r * 0.45, -Math.cos(hour) * r * 0.45, INK, 6);
    g.line(0, 0, Math.sin(minute) * r * 0.7, -Math.cos(minute) * r * 0.7, INK, 4);
    g.oval(0, 0, 4, 4, INK, null, 0);
  });
}

/** A four-pointed twinkle. */
function twinkle(g, x, y, r, fill = "#fff", rot = 0) {
  if (r <= 0) return;
  g.at(x, y, { rot }, () => {
    g.path([[0, -r], [r * 0.24, -r * 0.24], [r, 0], [r * 0.24, r * 0.24], [0, r], [-r * 0.24, r * 0.24], [-r, 0], [-r * 0.24, -r * 0.24]]);
    g.paint(fill, INK, 2.5);
  });
}

// ------------------------------------------------------------------ the cards

const FEET = 800; // where the pet stands
const BANK_NOTE = ["bank1", "bank2", "bank3", "bank4"];
const BANK_SPEED = [1, 1, 2, 1]; // day 3 runs the same sequence twice as fast
const eaten = (beats) => beats - 2.8; // the beat of an "eat" card on which the picture is swallowed

export const CARDS = {
  hook(g, b, t, T) {
    g.rays(W / 2, 470, { turn: t * 0.5, a: "#ffe3ef", b: ROSE });
    g.dots("rgba(255,255,255,0.45)", 44, 5, t * 20);
    g.telop(T.hookTop, W / 2, 96, 44, { fill: "#fff", scale: slam(b, 0.2), max: W - 60 });
    g.telop(T.hookBig, W / 2, 232, 76, { scale: slam(b, 1), max: W - 44 });
    // the four pictures, dealt like cards
    DAYS.forEach((day, i) => {
      const k = pop(b, 2 + i * 0.4, 0.4);
      picture(g, `photo/${i}`, 96 + i * 116, 470 + (i % 2) * 54, 150, { rot: (i - 1.5) * 0.09, scale: k });
    });
    pet(g, 0, b >= 3.6 ? "excited" : "happy", W / 2, lerp(1300, 920, ease.back(seg(b, 0.6, 1.5))) - hop(b, 0) * 14, 300);
    retort(g, T.hookSub, W / 2, 606, slam(b, 4.4), { size: 34, wide: 400 });
  },

  eat(g, b, t, T, lang, { day, beats }) {
    g.fill("#fff6e6");
    g.dots("rgba(255,190,210,0.4)", 44, 5, t * 16);
    g.chip(T.day(day + 1), 24, 56, { size: 30, fill: BUTTER });
    const bitten = eaten(beats);
    const fly = ease.in(seg(b, bitten - 0.7, bitten));
    // the picture and what it should make of the pet; then into the mouth it goes
    if (fly < 1) picture(g, `photo/${day}`, W / 2, lerp(318, FEET - 150, fly), 400, { rot: -0.03 + fly * 1.4, scale: slam(b, 0.15, 0.35) * (1 - fly * 0.93) });
    g.chip(T[`title${day + 1}`], W / 2, 512, { size: 24, align: "center", scale: pop(b, 0.5, 0.3) * (1 - seg(b, bitten - 0.7, bitten - 0.5)) });
    retort(g, T[`guess${day + 1}`], W / 2 + 40, 112, slam(b, 1.3), { size: 27, wide: 420, rot: 0.025 });
    const chew = b >= bitten ? 1 - seg(b, bitten, bitten + 1.2) : 0;
    const squash = 1 - 0.1 * chew * Math.abs(Math.sin(b * Math.PI * 2));
    pet(g, day, b >= bitten ? "playing" : "happy", W / 2, FEET + 60 - hop(b, 0) * 8, 400, { sy: squash, sx: 2 - squash }); // in yesterday's form
    for (let i = 0; i < 7; i++) {
      const p = seg(b, bitten, bitten + 1);
      if (p > 0 && p < 1) twinkle(g, W / 2 + Math.cos(i * 0.9) * (60 + p * 150), FEET - 130 + Math.sin(i * 0.9) * (60 + p * 150), 22 * (1 - p), [GOLD, "#fff", ROSE][i % 3], i);
    }
    g.bubble(wrapped(g, T[`bite${day + 1}`], 32, 400), W / 2 - 20, FEET - 346, { size: 32, scale: pop(b, bitten + 0.25, 0.35), side: 0.2, max: 400 });
  },

  bank(g, b, t, T, lang, { day, beats }) {
    const speed = BANK_SPEED[day];
    const p = clamp(b / beats);
    const turn = t * 1.6 * speed;
    g.rays(W / 2, 520, { turn, a: day % 2 ? "#d9c8ff" : ROSE, b: day % 2 ? LILAC : PINK, count: 18 });
    g.dots("rgba(255,255,255,0.3)", 40, 4, t * 60 * speed);
    // rings of light opening from the middle
    for (let i = 0; i < 4; i++) {
      const q = frac((b * speed) / 2 + i / 4);
      g.oval(W / 2, 560, q * 560, q * 560, null, `rgba(255,255,255,${0.75 * (1 - q)})`, 12);
    }
    // a belt of stars round it: the far half behind, the near half in front
    const belt = (near) => {
      for (let i = 0; i < 12; i++) {
        const a = i * 0.5236 + b * 1.3 * speed;
        if ((Math.sin(a) > 0) !== near) continue;
        g.star(W / 2 + Math.cos(a) * 236, 600 + Math.sin(a) * 74 - p * 60, near ? 17 : 12, [GOLD, "#fff", "#ffe3ef"][i % 3], { rot: a * 2 });
      }
    };
    belt(false);
    // it spins, a shape of light; half-way round it is somebody else
    if (beats >= 4) {
      const spin = Math.cos(p * Math.PI * (beats >= 8 ? 6 : 4) * speed);
      const next = p >= 0.5;
      const settle = seg(p, 0.86, 1);
      ghost(g, next ? day + 1 : day, next ? "playing" : "happy", W / 2, FEET - 30 - Math.sin(p * Math.PI) * 70, 320, { sx: lerp(spin, 1, settle), glow: day % 2 ? LILAC : PINK });
    } else {
      ghost(g, day + 1, "playing", W / 2, FEET - 60, 320, { glow: LILAC });
    }
    belt(true);
    for (let i = 0; i < 8; i++) {
      const q = frac(rnd(i) + (b * speed) / 3);
      g.heart(60 + rnd(i + 9) * 420, lerp(980, 380, q), 15 + rnd(i + 4) * 12, i % 2 ? "#fff" : "#ff6b9a", 1 - q * 0.6);
    }
    // the shout
    if (beats >= 4) {
      const half = beats * 0.5;
      g.telop(T.shoutA, 180, 250, 92, { fill: "#fff", edge: "#c2337a", rim: PINK, scale: slam(b, beats * 0.08, 0.4) * (b < half ? 1 + 0.04 * Math.sin(b * 9) : 1), rot: -0.08, max: 300 });
      g.telop(T.shoutB, 366, 362, 116, { fill: GOLD, edge: "#c2337a", scale: slam(b, half, 0.4), rot: 0.06, max: 330 });
    }
    // what kind of footage this is
    const note = pop(b, beats >= 4 ? 0.4 : 0.1, 0.3);
    g.chip(T[BANK_NOTE[day]], 22, 60, { size: day ? 25 : 22, fill: day ? "#fff" : "rgba(255,255,255,0.85)", scale: note });
    if (speed > 1 && note > 0) {
      for (const dx of [0, 22]) {
        g.path([[W - 84 + dx, 44], [W - 62 + dx, 60], [W - 84 + dx, 76]]);
        g.paint("#fff", INK, 3.5);
      }
    }
    g.flash(seg(p, 0.9, 1) * 0.9);
  },

  night(g, b, t, T) {
    g.sky("#1f2552", "#4b4f93");
    for (let i = 0; i < 22; i++) twinkle(g, rnd(i) * W, 30 + rnd(i + 40) * 460, 4 + 5 * Math.abs(Math.sin(t * 1.7 + i)), i % 4 ? "#fff" : BUTTER, i);
    g.oval(432, 150, 44, 44, BUTTER, "#fff3c4", 8);
    g.oval(450, 138, 36, 36, "#262c5c", null, 0);
    g.rr(-10, 700, W + 20, 280, 0, "#3a3f7d", INK, 5);
    g.oval(W / 2, 836, 250, 50, "rgba(20,22,60,0.35)", null, 0);
    g.image("f0/in-bed", W / 2, 690 + Math.sin(t * 1.6) * 3, 360);
    for (let i = 0; i < 3; i++) {
      const q = frac(b / 3 + i / 3);
      g.text("z", 356 + q * 60 + i * 6, 560 - q * 130, 26 + q * 30, { fill: `rgba(255,255,255,${0.9 * (1 - q)})` });
    }
    // the clock goes round from bedtime to morning
    const hours = lerp(SLEEP, SLEEP + NIGHT, seg(b, 1, 6.2));
    wallClock(g, 104, 420, 54, hours, pop(b, 0.4, 0.4));
    g.chip(`${Math.floor(hours) % 24}:00`, 104, 494, { size: 22, align: "center", scale: pop(b, 0.6, 0.4) });
    g.chip(T.nightTop, 22, 60, { size: 24, scale: pop(b, 0.2, 0.3) });
    g.telop(T.nightBig, W / 2, 210, 78, { fill: "#fff", edge: "#14173d", scale: slam(b, 1), max: W - 60 });
    retort(g, T.nightSub, W / 2, 890, slam(b, 3.2), { size: 30, wide: 470, rot: 0.03 });
    g.flash(seg(b, 6.3, 7) * 0.85, "#fff6d8");
  },

  reveal(g, b, t, T, lang, { day, beats }) {
    const id = day + 1;
    // the room the game drew for this form
    g.image(`room/${id}`, W / 2, H / 2, H * lerp(1.1, 1, ease.out(seg(b, 0, beats))));
    g.c.fillStyle = "rgba(255,253,246,0.2)";
    g.c.fillRect(0, 0, W, H);
    for (let i = 0; i < 12; i++) {
      const q = seg(b, 0, 1.6);
      if (q < 1) twinkle(g, W / 2 + Math.cos(i * 0.5236) * q * 300, FEET - 170 + Math.sin(i * 0.5236) * q * 300, 22 * (1 - q), i % 2 ? GOLD : "#fff", i);
    }
    const k = ease.back(seg(b, 0, 0.7));
    const dance = b >= beats * 0.45;
    g.oval(W / 2, FEET + 6, 120 * k, 20 * k, "rgba(90,58,44,0.18)", null, 0);
    pet(g, id, dance ? "playing" : "happy", W / 2, FEET - hop(b, 0) * (dance ? 20 : 10), 360 * k, { rot: dance ? Math.sin(b * Math.PI) * 0.05 : 0 });
    g.chip(T.morning(day + 2), 22, 56, { size: 23, scale: pop(b, 0.1, 0.3) });
    g.telop(T[`form${id}`], W / 2, 160, 66, { fill: GOLD, scale: slam(b, 0.4), max: W - 50 });
    g.chip(T.evolved, W / 2, 238, { size: 26, fill: PINK, color: "#fff", align: "center", scale: pop(b, 0.9, 0.3) });
    g.bubble(wrapped(g, T[`line${id}`], 25, 300), W / 2 + 40, FEET - 372, { size: 25, scale: pop(b, 1.5, 0.35) * (1 - seg(b, beats - 0.5, beats - 0.3)), side: 0.4, max: 320 });
    retort(g, T[`retort${id}`], W / 2, 884, slam(b, beats * 0.5), { size: 31, wide: 460, rot: day % 2 ? 0.035 : -0.035 });
  },

  lineup(g, b, t, T) {
    g.rays(W / 2, 560, { turn: t * 0.35, a: "#e8f8ee", b: "#c9eedb" });
    g.dots("rgba(255,255,255,0.45)", 44, 5, t * 18);
    g.telop(T.lineTop, W / 2, 96, 56, { fill: "#fff", scale: slam(b, 0.2), max: W - 50 });
    // every shape it has been, in order
    for (let i = 0; i <= DAYS.length; i++) {
      const k = pop(b, 0.8 + i * 0.5, 0.35);
      if (k <= 0) continue;
      const x = 62 + i * 104;
      g.oval(x, 322, 40 * k, 8 * k, "rgba(90,58,44,0.16)", null, 0);
      pet(g, i, "happy", x, 320 - hop(b, i * 0.25) * 8, 112 * k);
      g.chip(i ? T.day(i) : "0", x, 354, { size: 16, align: "center", scale: k, fill: i === DAYS.length ? BUTTER : "#fff" });
      if (i) g.text("›", x - 52, 270, 34 * k, { fill: SOFT });
    }
    // the first and the last, side by side
    const side = pop(b, 3.4, 0.4);
    if (side > 0) {
      g.oval(140, 886, 86 * side, 15 * side, "rgba(90,58,44,0.16)", null, 0);
      pet(g, 0, "calm", 140, 880, 200 * side);
      g.text("→", W / 2 - 12, 790, 60 * side, { fill: INK });
      g.oval(392, 886, 104 * side, 17 * side, "rgba(90,58,44,0.16)", null, 0);
      pet(g, DAYS.length, b >= 7.4 ? "playing" : "happy", 392, 880 - hop(b, 0) * 14, 260 * side);
    }
    retort(g, T.count, W / 2, 470, slam(b, 4.6), { size: 31, wide: 440, rot: -0.03 });
    g.telop(T.punch, W / 2, 584, 46, { scale: slam(b, 7.4), rot: 0.02, max: W - 50 });
  },

  end(g, b, t, T) {
    g.rays(W / 2, 420, { turn: t * 0.3, a: "#fff0f6", b: "#ffd9e8" });
    g.dots("rgba(255,255,255,0.5)", 44, 5, t * 20);
    g.chip(T.tag, W / 2, 138, { size: 25, fill: BUTTER, align: "center", scale: pop(b, 1.5, 0.4) });
    g.telop(T.name, W / 2, 262, 96, { fill: PINK, scale: slam(b, 0.2), max: W - 60 });
    const url = pop(b, 0.8, 0.4);
    if (url > 0) {
      g.at(W / 2, 376, { scale: url }, () => {
        g.rr(-190, -34, 380, 68, 34, "#fff", INK, 4);
        g.text(T.url, 0, 2, 32, { max: 350 });
      });
    }
    g.at(W / 2, 462, { scale: pop(b, 1.2, 0.4) }, () => {
      g.rr(-236, -32, 472, 64, 18, NAVY, INK, 4);
      g.text(T.free, 0, 2, 28, { fill: "#fff", max: 440 });
    });
    DAYS.forEach((day, i) => picture(g, `photo/${i}`, 84 + i * 124, 588 - hop(b, i * 0.25) * 6, 100, { rot: (i - 1.5) * 0.06, scale: pop(b, 1.8 + i * 0.18, 0.4) }));
    pet(g, 0, "happy", 150, lerp(1300, 900, ease.back(seg(b, 0.5, 1.5))) - hop(b, 0.5) * 10, 210);
    pet(g, DAYS.length, "playing", 384, lerp(1300, 906, ease.back(seg(b, 0.7, 1.7))) - hop(b, 0) * 16, 270);
  },
};

// ------------------------------------------------------------------ drawing

const cutAt = (t) => CUTS.find((c) => t < c.to) ?? CUTS[CUTS.length - 1];

function draw(g, t, lang = "ja") {
  const at = clamp(t, 0, DURATION - 1e-6);
  const c = cutAt(at);
  const b = (at - c.from) / BEAT;
  const T = TEXT[lang] ?? TEXT.ja;
  const ctx = g.c;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  CARDS[c.card](g, b, at, T, TEXT[lang] ? lang : "ja", c);
  if (c.n > 0) g.flash(0.6 * (1 - seg(b, 0, 0.3)), c.card === "night" ? "#0d1030" : "#fff"); // a blink at every cut; the night falls dark
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.fillRect(0, H - 7, W, 7);
  ctx.fillStyle = PINK;
  ctx.fillRect(0, H - 7, W * clamp(at / DURATION), 7);
  ctx.restore();
}

// ------------------------------------------------------------------ sound

const stretch = BEAT / BAND_BEAT; // the band is written at 150 BPM; this runs at 160
const atTempo = (voices, k = 1) => voices.map((v) => ({ ...v, t: v.t * stretch * k, d: v.d * stretch * k }));
// Its own tune, shared with no other video: "the henshin fanfare", in E major. It skips in on a plucked figure while
// the pet eats, then the fanfare itself: a four-on-the-floor climb over A, B7 and C sharp minor that never gets to
// resolve, because the sequence is cut short a little more every day (and on day 3 it is played twice as fast). The
// night is the same climb as a lullaby, slow and soft; each morning lands on E at last; and the end card runs a harp
// up the E chord to a bell.
const SCALE = ["E4", "F#4", "G#4", "A4", "B4", "C#5", "D#5", "E5", "F#5", "G#5", "A5", "B5"]; // 0…9, a, b
const CSM = ["C#4", "E4", "G#4"];
const FANFARE = { chords: ["A", "B7", CSM, "B7"], drums: "khshkhsh", bassStyle: "octave", bass: 0.52, arp: 0.11, scale: SCALE, melody: ["0-2-4-7-", "4-6-8-b-", "9_b_9_7_", "8-9-a-b_"], wave: "p50", lead: 0.3 };
const harp = (beats) => ["E3", "B3", "E4", "G#4", "B4", "E5", "G#5", "B5"].map((name, i) => ({ w: "tri", f: note(name), t: beats * BAND_BEAT + i * 0.07, d: 0.5, v: 0.3 }));
const lastChord = (beats, tones, v = 0.15) => tones.map((name) => ({ w: "soft", f: note(name), t: beats * BAND_BEAT, d: BAND_BEAT * 1.8, v, env: "soft" }));
const bell = (beats) => [{ w: "p12", f: note("E6"), t: beats * BAND_BEAT, d: 0.6, v: 0.16 }, { w: "tri", f: note("B5"), t: beats * BAND_BEAT, d: 0.6, v: 0.2 }];
const CARD_MUSIC = {
  hook: ({ beats }) => band(beats, { chords: ["E", "A"], drums: "k.hsk.hs", bassStyle: "octave", bass: 0.42, arp: 0.07, scale: SCALE, melody: ["4-7-9-7-", "a_9_7___"], wave: "p25", lead: 0.22 }),
  eat: ({ beats }) => band(beats, { chords: ["E", CSM], drums: "k.c.k.cc", bassStyle: "walk", bass: 0.38, arp: 0.09, arpStyle: "pluck", scale: SCALE, melody: ["0-2-4-2-", "5-4-2___"], wave: "tri", lead: 0.24 }),
  bank: ({ beats, day }) => atTempo(band(beats * BANK_SPEED[day], FANFARE), 1 / BANK_SPEED[day]).map((v) => ({ ...v, t: v.t / stretch, d: v.d / stretch })),
  night: ({ beats }) => band(beats, { chords: ["A", CSM], drums: "........", bassStyle: "root", bass: 0.3, arp: 0.1, arpStyle: "pad", scale: SCALE, melody: ["0___2___", "4___7___"], wave: "soft", lead: 0.24 }),
  reveal: ({ beats }) => band(beats, { chords: ["E", "B7", "A", "E"], drums: "k.hsk.hs", bassStyle: "octave", bass: 0.42, arp: 0.1, arpStyle: "strum", scale: SCALE, melody: ["7-9-b-9-", "8_6_4___", "5-7-9-7-", "7_______"], wave: "p50", lead: 0.22 }),
  lineup: ({ beats }) => band(beats, { chords: [CSM, "A", "B7"], drums: "k.s.k.ss", bassStyle: "walk", bass: 0.4, arp: 0.08, scale: SCALE, melody: ["4-4-5-7-", "5-3-2___", "6-4-6-8-"], wave: "p25", lead: 0.22 }),
  end: ({ beats }) => [...band(beats - 2, { chords: ["A", "B7"], drums: "k.c.k.cc", bassStyle: "octave", bass: 0.42, arp: 0.08, arpStyle: "pluck", scale: SCALE, melody: ["a-9-7-5-", "6_8_b___"], wave: "p25", lead: 0.22 }), ...harp(beats - 2), ...lastChord(beats - 1.2, ["E3", "G#3", "B3", "E4"]), ...bell(beats - 1.2)],
};
const said = (str, pitch = note("A4"), step = 0.05) => ({ say: str, pitch, step });
const LOW = note("C4"); // the one who feeds it says its retorts low and flat
const CARD_CUES = {
  hook: (T) => [[0.2, "bighit", 0.6], [1, "bighit", 0.7], [1.1, said(T.hookBig, LOW), 0.45], ...DAYS.map((day, i) => [2 + i * 0.4, "pon", 0.4]), [3.6, "hello", 0.4], [4.4, "bighit", 0.6], [4.5, said(T.hookSub, LOW, 0.04), 0.45]],
  eat: (T, { day, beats }) => [[0.15, "swish", 0.4], [0.5, "select", 0.4], [1.3, "bighit", 0.5], [1.4, said(T[`guess${day + 1}`], LOW, 0.04), 0.42], [eaten(beats) - 0.7, "toss", 0.35], [eaten(beats), "munch", 0.7], [eaten(beats) + 0.3, "munch", 0.6], [eaten(beats) + 0.3, said(T[`bite${day + 1}`], note("A4"), 0.035), 0.42]],
  bank: (T, { day, beats }) => (beats >= 4
    ? [[0, "special", 0.45], [beats * 0.08, said(T.shoutA, note("D5"), 0.09), 0.45], [beats * 0.5, "bighit", 0.6], [beats * 0.5, said(T.shoutB, note("E5"), 0.07), 0.5], [beats * 0.5, "twirl", 0.4], [beats * 0.9, "star", 0.4]]
    : [[0, "special", 0.45], [0.1, "huh", 0.4], [1.4, "star", 0.4]]),
  night: (T) => [[0, "night", 0.5], [1, "bighit", 0.5], [1.1, said(T.nightBig, LOW), 0.45], ...[0, 1, 2, 3].map((i) => [1.6 + i * 1.2, "count", 0.2]), [3.2, "bighit", 0.6], [3.3, said(T.nightSub, LOW, 0.04), 0.45], [6.3, "morning", 0.4]],
  reveal: (T, { day, beats }) => [[0, "evolved", 0.5], [0.4, "bighit", 0.6], [0.9, "pon", 0.45], [1.5, said(T[`line${day + 1}`]), 0.45], [beats * 0.5, "bighit", 0.7], [beats * 0.5 + 0.1, said(T[`retort${day + 1}`], LOW, 0.045), 0.5]],
  lineup: (T) => [[0.2, "bighit", 0.5], ...[0, 1, 2, 3, 4].map((i) => [0.8 + i * 0.5, "pon", 0.4]), [3.4, "swish", 0.4], [4.6, "bighit", 0.8], [4.7, said(T.count, LOW), 0.5], [7.4, "bighit", 0.7], [7.5, said(T.punch, LOW), 0.5], [8.2, "good", 0.4]],
  end: () => [[0.2, "bighit", 0.6], [0.8, "pon", 0.5], [1.5, "hello", 0.5]],
};

/** The whole soundtrack as mono samples in [-1, 1]. */
function soundtrack(lang = "ja", rate = 44100) {
  const T = TEXT[lang] ?? TEXT.ja;
  const out = new Float32Array(Math.round(DURATION * rate));
  const mix = (samples, at, gain) => {
    const start = Math.round(at * rate);
    for (let i = 0; i < samples.length && start + i < out.length; i++) if (start + i >= 0) out[start + i] += samples[i] * gain;
  };
  for (const c of CUTS) {
    const until = Math.round((c.to - c.from) * rate); // a card's music stops where the card is cut, as footage would
    const music = synth(atTempo(CARD_MUSIC[c.card](c)), rate).slice(0, until);
    const fade = Math.min(music.length, Math.round(0.012 * rate)); // …without a click
    for (let i = 0; i < fade; i++) music[music.length - 1 - i] *= i / fade;
    mix(music, c.from, 0.8);
    for (const [when, what, volume] of CARD_CUES[c.card](T, c)) {
      const at = c.from + when * BEAT;
      if (typeof what === "string") mix(renderSfx(what, rate), at, volume);
      else mix(synth(speech(what.say.replace(/\n/g, " "), { pitch: what.pitch, step: what.step }), rate), at, volume);
    }
  }
  const end = Math.round(0.6 * rate);
  for (let i = 0; i < end; i++) out[out.length - 1 - i] *= i / end;
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * 1.05) * 0.95;
  return out;
}

// ------------------------------------------------------------------ the show

const FIRST = ["happy", "excited", "playing", "calm", "in-bed"]; // the faces of the first form the cards use
export const FACES = ["happy", "playing"]; // and of every form after it
const IMAGES = {
  ...Object.fromEntries(FIRST.map((face) => [`f0/${face}`, `assets/${face}.png`])),
  ...Object.fromEntries(DAYS.flatMap(({ form }) => FACES.map((face) => [`f${form.id}/${face}`, `shows/henshin/f${form.id}-${face}.webp`]))),
  ...Object.fromEntries(DAYS.map(({ form }) => [`room/${form.id}`, `shows/henshin/r${form.id}.webp`])),
  ...Object.fromEntries(DAYS.map((day, i) => [`photo/${i}`, `samples/${day.sample}.jpg`])),
};
const tidy = (seconds) => Math.round(seconds * 1000) / 1000;

export const show = {
  id: "henshin-promo",
  host: "mochi",
  langs: Object.keys(TEXT),
  fps: 30,
  beat: BEAT,
  bpm: BPM,
  duration: tidy(DURATION),
  feature: tidy(CUTS.at(-1).from),
  scenes: CUTS.map((c) => ({ id: c.id, from: tidy(c.from), to: tidy(c.to) })),
  images: IMAGES,
  sprites: "fighters/sprites.json",
  text: TEXT,
  draw,
  soundtrack,
};
