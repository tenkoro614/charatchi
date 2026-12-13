// The promotion of the フリマ (the flea market): 35 seconds (70 beats at 120 BPM), drawn by code like every show, so
// every frame is a pure function of the time. It is a comedy about buying a job for a pet that does nothing, told in
// the order a delivery happens in the game:
//   a hook ("I bought my Mochi a job", for 2 hanamaru) · the shop (Mochi picks Sloth's Pillow Inspector badge; Sloth,
//   who answers customers in three weeks, asks if the day after tomorrow would do; the order flies into よてい) ·
//   the calendar (it comes tomorrow: fast, for a sloth) · the night before (too excited about its job to sleep) ·
//   the delivery (the notification, the box, the badge) · happy (hired! ごきげん fills up) · the night after (the job
//   is sleeping, same as always; the badge on the pillow; result: pass) · the end card.
// The badge, its seller and its words are the catalogue's own (public/shop/items.js, "pillow-inspector"; Sloth as
// public/cast.js has it). Nothing here is a screenshot: the screens are redrawn simply, with the game's colours and words.
// Rendered by scripts/make-shop-promo.mjs; plays in preview.html?show=shop-promo.
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { BEAT as BAND_BEAT, frac, hop, bob, band } from "./trip.js";
import { synth, renderSfx, speech, note } from "../sound.js";
import { CARDS as STUDY_CARDS, hanamaru } from "./study-promo.js";

const BPM = 120;
const BEAT = 60 / BPM;
const PINK = "#ff8fa3";
const MINT = "#7fd1ae";
const RED = "#e8545f";
const PAPER = "#fffdf6";
const SOFT = "#a07c68";
const GOLD = "#ffd23f";
const BUTTER = "#ffe08a";
const NIGHT = "#2b2f5a";
const SKYBLUE = "#dcecff";

export const TEXT = {
  ja: {
    hookTop: "うちの モチに", hookBig: "しごとを\nかった。", hookSub: "はなまる 2こで。",
    shop: "フリマ", item: "まくらの けんさかん", seller: "ナマケモノ", rating: "3.7 (3)",
    want: "これ！ これに する！", sellerSay: "あしたの\nあしたで いい？", order: "ちゅうもんする", left: "のこり 0こ。",
    plans: "よてい", tomorrow: "あした", allDay: "いちにち", you: "きみ", delivery: "おとどけ：まくらの けんさかん",
    soon: "とどくのは… あした！", fast: "ナマケモノ なのに\nはやい。",
    night: "しごとが たのしみで\nねむれない。", nightSay: "あした から\nけんさかん！",
    notiFrom: "モチより：にもつが とどいたよ！", notiBody: "「まくらの けんさかん」が とどいたよ。\nいっしょに あけよう！", open: "あける",
    hired: "しゅうしょく\nおめでとう！", proud: "きょう から\nけんさかん です。", mood: "ごきげん",
    sleepSay: "けんさ ちゅう です。", job: "しごとの ないよう：\nねる。", same: "いつもと おなじ。", pass: "ごうかく", result: "けっか：ごうかく。",
    name: "キャラっち", url: "charatchi.web.app", free: "無料・登録なしで すぐ遊べる",
  },
  en: {
    hookTop: "I bought my Mochi", hookBig: "a job.", hookSub: "For 2 hanamaru.",
    shop: "Flea Market", item: "Pillow Inspector", seller: "Sloth", rating: "3.7 (3)",
    want: "This one! This one!", sellerSay: "Would the day after\ntomorrow do?", order: "Order", left: "0 left.",
    plans: "Plans", tomorrow: "Tomorrow", allDay: "All day", you: "You", delivery: "Delivery: Pillow Inspector",
    soon: "It comes... tomorrow!", fast: "Fast,\nfor a sloth.",
    night: "Too excited about\nwork to sleep.", nightSay: "Inspector\nfrom tomorrow!",
    notiFrom: "From Mochi: a parcel is here!", notiBody: "“Pillow Inspector” has arrived.\nLet's open it together!", open: "Open",
    hired: "You're hired!", proud: "Inspector,\nstarting today.", mood: "Mood",
    sleepSay: "Inspection in progress.", job: "The job:\nsleeping.", same: "Same as always.", pass: "PASS", result: "Result: pass.",
    name: "Charatchi", url: "charatchi.web.app", free: "Free, no sign-up, play now",
  },
};

const CUTS = [
  { card: "hook", beats: 6 },
  { card: "buy", beats: 12 },
  { card: "plan", beats: 8 },
  { card: "night", beats: 7 },
  { card: "arrive", beats: 10 },
  { card: "happy", beats: 7 },
  { card: "sleep", beats: 14 },
  { card: "end", beats: 6 },
];
let beatAt = 0;
for (const [i, c] of CUTS.entries()) {
  c.id = c.card;
  c.n = i;
  c.from = beatAt * BEAT;
  c.to = (beatAt += c.beats) * BEAT;
}
const DURATION = beatAt * BEAT;

// ------------------------------------------------------------------ props

/** The badge, drawn from the catalogue's own picture. */
const badge = (g, x, y, size, { rot = 0, scale = 1 } = {}) => scale > 0 && g.image("badge", x, y, size * scale, { rot });

/** The pet, with the badge pinned on its chest where the game pins it (public/shop.js BADGE_AT: 64%, 50%, 26%). */
function pet(g, mood, x, y, h, { wearing = false, sx = 1, sy = 1, rot = 0 } = {}) {
  g.image(`pet/${mood}`, x, y, h, { sx, sy, rot });
  if (wearing) badge(g, x + (0.64 - 0.5) * h * sx, y + (0.5 - 0.5 + 0.13) * h * sy, 0.26 * h);
}

/** The pet in bed, the badge on the pillow beside its head (public/shop.js PILLOW_AT: 80%, 21%, 17%, tilted). */
function inBed(g, x, y, h, { badgeOn = true, breathe = 0 } = {}) {
  g.image("pet/in-bed", x, y, h, { sy: 1 + breathe * 0.015 });
  if (badgeOn) badge(g, x + 0.3 * h, y - 0.205 * h, 0.17 * h, { rot: 0.24 });
}

/** The cardboard box the badge comes in. */
const box = (g, x, y, size, opts = {}) => g.image("box", x, y, size, opts);

/** A tap: a ring that opens where the finger lands. */
function tap(g, x, y, k) {
  if (k <= 0 || k >= 1) return;
  g.oval(x, y, 18 + k * 46, 18 + k * 46, null, `rgba(90,58,44,${0.7 * (1 - k)})`, 7);
  g.oval(x, y, 14, 14, `rgba(255,255,255,${0.9 * (1 - k)})`, INK, 3);
}

/** The wallet: the hanamaru and how many are left. */
function wallet(g, x, y, n, { scale = 1, shake = 0 } = {}) {
  if (scale <= 0) return;
  g.at(x + shake, y, { scale }, () => {
    g.rr(-74, -30, 148, 60, 30, "#fff", INK, 4);
    hanamaru(g, -38, 0, 20, { lw: 3.2 });
    g.text(String(n), 22, 2, 34, { fill: n ? INK : RED });
  });
}

/** The よてい icon: a page of a tear-off calendar with a day's number. */
function calPage(g, x, y, size, num, { scale = 1, rot = 0 } = {}) {
  if (scale <= 0) return;
  g.at(x, y, { scale, rot }, () => {
    g.rr(-size / 2, -size / 2, size, size, size * 0.2, "#fff", INK, 5);
    g.c.save();
    g.c.beginPath();
    g.c.roundRect(-size / 2, -size / 2, size, size, size * 0.2);
    g.c.clip();
    g.rr(-size / 2, -size / 2, size, size * 0.3, 0, PINK, null, 0);
    g.c.restore();
    g.rr(-size / 2, -size / 2, size, size, size * 0.2, null, INK, 5);
    g.text(String(num), 0, size * 0.16, size * 0.46);
  });
}

/** Mochi's room: a dotted wall, a window (day sky or night with the moon), the floor and its rug. */
function room(g, t, { night = false, dim = 0 } = {}) {
  g.fill(night ? "#c9b6c9" : "#fdf3df");
  for (let y = 40; y < 700; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < W + 40; x += 64) g.oval(x, y, 6, 6, night ? "rgba(255,255,255,0.18)" : "rgba(244,190,160,0.35)", null, 0);
  // the window
  g.rr(46, 120, 190, 210, 18, night ? NIGHT : "#9fd3f5", INK, 6);
  if (night) {
    g.oval(180, 176, 22, 22, "#ffeaa0", null, 0);
    g.oval(190, 168, 20, 20, NIGHT, null, 0);
    for (let i = 0; i < 6; i++) g.star(70 + rnd(i) * 130, 150 + rnd(i + 7) * 150, 4 + rnd(i + 3) * 3, `rgba(255,236,160,${0.5 + 0.5 * Math.sin(t * 2 + i)})`);
  } else {
    g.oval(186, 172, 24, 24, BUTTER, null, 0);
    const dx = Math.sin(t * 0.4) * 8;
    g.oval(110 + dx, 250, 34, 16, "#fff", null, 0);
    g.oval(130 + dx, 240, 22, 16, "#fff", null, 0);
  }
  g.line(141, 120, 141, 330, INK, 5);
  g.line(46, 225, 236, 225, INK, 5);
  g.rr(36, 330, 210, 18, 8, "#f6c6d2", INK, 4);
  // a shelf with books
  g.rr(330, 300, 170, 16, 6, "#e2b68a", INK, 4);
  [["#bfe3f5", 352, 72], ["#d8c8f0", 382, 92], ["#ffe08a", 412, 64]].forEach(([fill, x, tall]) => g.rr(x, 300 - tall, 26, tall, 6, fill, INK, 4));
  // the floor
  g.rr(-10, 640, W + 20, H - 620, 0, night ? "#b89a86" : "#f4cfa6", INK, 5);
  g.oval(W / 2, 860, 250, 70, night ? "#c8a6b6" : "#f9dbe4", INK, 4);
  if (dim > 0) g.flash(dim, "#1b1d3c");
}

/** The night sky of the night before, with slow stars. */
function nightSky(g, t) {
  g.sky(NIGHT, "#6f71b8");
  for (let i = 0; i < 26; i++) {
    const tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
    g.oval(rnd(i) * W, rnd(i + 40) * 620, 1.5 + rnd(i + 9) * 2, 1.5 + rnd(i + 9) * 2, `rgba(255,255,255,${0.35 + 0.5 * tw})`, null, 0);
  }
}

/** A retort in a red box, slammed on at an angle: the straight man of the video. */
function retort(g, str, x, y, k, { size = 30, rot = -0.05, wide = 380 } = {}) {
  if (k <= 0) return;
  const tall = str.split("\n").length * size * 1.3 + size * 0.9;
  g.at(x, y, { scale: k, rot }, () => g.rr(-wide / 2, -tall / 2, wide, tall, 16, RED, INK, 5));
  g.telop(str, x, y, size, { fill: "#fff", scale: k, rot, max: wide - 64 });
}

/** The listing as the shop shows it: the badge on its dotted blue, the name, the stars, the seller, the price. */
function card(g, x, y, T, { scale = 1, sold = 0 } = {}) {
  if (scale <= 0) return;
  g.at(x, y, { scale }, () => {
    g.rr(-170, -230, 340, 460, 30, "#fff", INK, 6);
    g.c.save();
    g.c.beginPath();
    g.c.roundRect(-170, -230, 340, 250, [30, 30, 0, 0]);
    g.c.clip();
    g.rr(-170, -230, 340, 250, 0, SKYBLUE, null, 0);
    for (let yy = -214; yy < 20; yy += 26) for (let xx = -160; xx < 170; xx += 26) g.oval(xx, yy, 2.5, 2.5, "rgba(255,255,255,0.8)", null, 0);
    g.c.restore();
    g.line(-170, 20, 170, 20, INK, 5);
    badge(g, 0, -106, 190);
    g.text(T.item, 0, 62, 30, { max: 310 });
    for (let i = 0; i < 5; i++) g.star(-86 + i * 28, 104, 12, i < 4 ? "#f2b33d" : "#e8ddd4");
    g.text(T.rating, 62, 105, 20, { align: "left", fill: SOFT, weight: 800 });
    g.c.save();
    g.c.beginPath();
    g.c.arc(-58, 150, 19, 0, Math.PI * 2);
    g.c.fillStyle = "#ffe9ef";
    g.c.fill();
    g.c.clip();
    g.mochi("sloth", "idle", -58, 190, 74);
    g.c.restore();
    g.text(T.seller, -30, 151, 22, { align: "left", fill: SOFT, weight: 800 });
    g.rr(-50, 176, 100, 44, 22, "#fff", INK, 4);
    hanamaru(g, -20, 198, 13, { lw: 2.4 });
    g.text("2", 16, 200, 26);
    if (sold > 0) {
      g.at(0, -20, { scale: lerp(2.2, 1, ease.out(sold)), rot: -0.2, alpha: Math.min(1, sold * 2) }, () => {
        g.rr(-120, -38, 240, 76, 14, null, RED, 7);
        g.text(T.order, 0, 2, 34, { fill: RED, max: 220 });
      });
    }
  });
}

// ------------------------------------------------------------------ the cards

export const CARDS = {
  hook(g, b, t, T) {
    g.rays(W / 2, 470, { turn: t * 0.4, a: "#ffe3ee", b: "#ffd1e0" });
    g.dots("rgba(255,255,255,0.35)", 44, 5, t * 20);
    g.telop(T.hookTop, W / 2, 140, 48, { fill: "#fff", scale: slam(b, 0.2), max: W - 60 });
    g.telop(T.hookBig, W / 2, 285, 92, { scale: slam(b, 1), max: W - 50 });
    // the pet has never worked a day in its life, and looks it
    pet(g, "calm", 170, lerp(1250, 770, ease.back(seg(b, 0.6, 1.6))) - hop(b, 0.5) * 6, 260);
    box(g, 400, lerp(1250, 800, ease.back(seg(b, 1, 2))), 140, { rot: 0.08 + Math.sin(b * Math.PI) * 0.04 });
    retort(g, T.hookSub, W / 2, 520, pop(b, 2.8, 0.5), { size: 34, wide: 400, rot: -0.04 });
  },

  buy(g, b, t, T) {
    g.fill("#fffaf2");
    g.dots("rgba(244,190,160,0.25)", 40, 4, t * 8);
    // the shop's top bar: its name and the wallet
    g.rr(-10, -10, W + 20, 100, 0, "#fff0f2", INK, 4);
    g.text(T.shop, 34, 46, 32, { align: "left" });
    const paid = b >= 7.2;
    const left = paid ? Math.max(0, 2 - Math.floor(seg(b, 7.2, 8) * 3)) : 2;
    wallet(g, W - 110, 46, left, { shake: paid && b < 8.2 ? Math.sin(t * 50) * 4 : 0 });
    // the listing, and the pet's mind made up at once
    card(g, 190, 380, T, { scale: pop(b, 0.3, 0.5), sold: b >= 6.2 ? seg(b, 6.2, 6.6) : 0 });
    const flying = b >= 6.8;
    if (!flying || b < 6.9) pet(g, b >= 1.6 ? "excited" : "curious", 430, 610 - (b >= 1.6 ? hop(b, 0) * 14 : 0), 170);
    g.bubble(T.want, 410, 470, { size: 24, scale: pop(b, 1.6, 0.4) * (1 - seg(b, 3.4, 3.6)), side: -1, max: 230 });
    // the seller, who answers its customers in three weeks, has a question
    const sloth = ease.out(seg(b, 3.4, 4.2));
    if (sloth > 0) {
      g.mochi("sloth", "idle", lerp(W + 120, 440, sloth), 740, 170, { ...bob(b * 0.25, 0, 0.04), flip: true });
      g.bubble(T.sellerSay, 380, 560, { size: 23, scale: pop(b, 4.2, 0.4) * (1 - seg(b, 6, 6.2)), side: 1, max: 260 });
    }
    // the order: a tap, and the box flies to よてい
    g.at(W / 2, 770, { scale: pop(b, 4.8, 0.4) * (b >= 5.8 && b < 6.2 ? 0.92 : 1) }, () => {
      g.rr(-190, -40, 380, 80, 40, PINK, INK, 5);
      g.text(T.order, 0, 2, 34, { fill: "#fff", max: 340 });
    });
    tap(g, W / 2 + 40, 780, seg(b, 5.8, 6.5));
    calPage(g, 470, 900, 76, 18, { scale: pop(b, 6, 0.3) * (1 + 0.22 * Math.max(0, 1 - Math.abs(b - 8.3) * 3)) });
    if (b >= 6.6 && b < 8.3) {
      const k = seg(b, 6.6, 8.3);
      const x = lerp(190, 470, k);
      const y = lerp(380, 900, k * k) - Math.sin(k * Math.PI) * 220;
      g.at(x, y, { scale: lerp(1, 0.45, k), rot: k * 0.9 }, () => {
        badge(g, 0, -42, 70);
        box(g, 0, 0, 110);
      });
    }
    if (b >= 8.3) for (let i = 0; i < 6; i++) g.star(470 + Math.cos(i * 1.05) * 70, 900 + Math.sin(i * 1.05) * 64, 9, GOLD, { scale: pop(b, 8.3 + i * 0.06, 0.4) * (1 - seg(b, 10, 11)), rot: t * 2 + i });
    retort(g, T.left, 150, 160, slam(b, 8.6), { size: 34, wide: 250, rot: 0.05 });
  },

  plan(g, b, t, T) {
    g.fill("#fdf3df");
    g.dots("rgba(255,255,255,0.5)", 44, 5, t * 10);
    g.telop(T.plans, W / 2, 80, 46, { fill: "#fff", scale: slam(b, 0.1), max: W - 60 });
    // tomorrow, the whole day: a box on the calendar
    g.at(W / 2, 260, { scale: 1.08 * pop(b, 0.5, 0.4) }, () => {
      g.rr(-236, -110, 472, 220, 24, PAPER, INK, 5);
      g.chip(T.tomorrow, -210, -72, { size: 24, fill: "#ffd1e0" });
      g.rr(-210, -10, 420, 84, 20, "#fff", INK, 4);
      box(g, -164, 32, 56);
      g.font(17);
      const w = g.c.measureText(T.you).width + 19;
      g.rr(-124, 4, w, 28, 14, PINK, null, 0);
      g.text(T.you, -124 + w / 2, 19, 17, { fill: "#fff" });
      g.text(T.allDay, -124 + w + 10, 19, 17, { align: "left", fill: SOFT, weight: 800 });
      g.text(T.delivery, -124, 52, 25, { align: "left", max: 320 });
    });
    g.telop(T.soon, W / 2, 470, 44, { scale: slam(b, 2), max: W - 40 });
    pet(g, b >= 2 ? "surprised" : "curious", 140, 760, 200);
    g.mochi("sloth", "win", 400, 880, 190, { ...bob(b * 0.25, 0, 0.04), flip: true });
    retort(g, T.fast, 360, 640, slam(b, 4.2), { size: 32, wide: 320, rot: 0.05 });
  },

  night(g, b, t, T) {
    room(g, t, { night: true });
    g.flash(0.35, "#1b1d3c");
    // it is wide awake in the middle of the night, and the clock goes round and round
    g.image("pet/surprised", W / 2, 700 + Math.sin(t * 30) * (b > 3 ? 2 : 0), 230);
    g.at(W / 2, 470, { scale: pop(b, 0.3, 0.4) }, () => {
      g.oval(0, 0, 60, 60, "#fff", INK, 5);
      for (let i = 0; i < 12; i++) g.line(Math.cos(i * 0.5236) * 48, Math.sin(i * 0.5236) * 48, Math.cos(i * 0.5236) * 54, Math.sin(i * 0.5236) * 54, INK, 3);
      const turn = seg(b, 0.5, 6) * Math.PI * 2 * 4;
      g.line(0, 0, Math.sin(turn / 12) * 26, -Math.cos(turn / 12) * 26, INK, 6);
      g.line(0, 0, Math.sin(turn) * 42, -Math.cos(turn) * 42, INK, 4);
    });
    g.bubble(T.nightSay, 380, 590, { size: 23, scale: pop(b, 1.2, 0.4), side: -1, max: 220 });
    g.telop(T.night, W / 2, 140, 42, { fill: "#fff", scale: slam(b, 2.6), max: W - 40 });
  },

  arrive(g, b, t, T) {
    room(g, t);
    // the notification drops in
    const noti = ease.back(seg(b, 0.3, 1)) * (1 - ease.in(seg(b, 4, 4.6)));
    if (noti > 0) {
      g.at(W / 2, lerp(-140, 120, noti), {}, () => {
        g.rr(-250, -80, 500, 160, 28, "rgba(255,255,255,0.97)", INK, 4);
        g.image("icon", -196, -2, 76);
        g.text(T.notiFrom, -146, -40, 25, { align: "left", max: 380 });
        g.text(T.notiBody, -146, 18, 21, { align: "left", fill: SOFT, weight: 800, max: 380 });
      });
    }
    // the box, a little impatient, by the pet
    const land = b < 1.4 ? lerp(-200, 770, ease.in(seg(b, 0.8, 1.4))) : 770;
    const opening = b >= 5;
    const shake = b >= 4 && b < 5.6 ? Math.sin(t * 40) * 0.12 : Math.sin(b * Math.PI) * 0.04;
    if (b >= 0.8 && b < 5.6) box(g, 380, land, 150, { rot: shake });
    if (b >= 1.4 && b < 1.8) g.puff(380, 830, 40, 1 - seg(b, 1.4, 1.8) * 2);
    pet(g, b >= 1.6 ? "excited" : "happy", 170, 720 - (b >= 1.6 && b < 4 ? hop(b, 0) * 20 : 0), 230);
    if (b >= 2.2 && b < 4) {
      g.at(W / 2, 960 - 110, { scale: pop(b, 2.2, 0.3) * (b >= 3.4 ? 0.92 : 1) }, () => {
        g.rr(-120, -36, 240, 72, 36, PINK, INK, 5);
        g.text(T.open, 0, 2, 32, { fill: "#fff", max: 210 });
      });
      tap(g, W / 2 + 30, 860, seg(b, 3.4, 4));
    }
    // the lid pops and the badge rises with stars
    if (b >= 5.6) {
      box(g, 380, 800, 150, { sy: 0.85 });
      const rise = ease.back(seg(b, 5.6, 6.6));
      g.rays(380, lerp(780, 470, rise), { count: 12, a: "rgba(255,240,170,0.6)", b: "rgba(255,255,255,0)", turn: t, r: 240 * rise });
      badge(g, 380, lerp(780, 470, rise), 200 * rise, { rot: Math.sin(t * 3) * 0.06 });
      for (let i = 0; i < 7; i++) g.star(380 + Math.cos(i * 0.9 + t) * 150, 470 + Math.sin(i * 0.9 + t) * 120, 12, GOLD, { scale: pop(b, 6 + i * 0.07, 0.4), rot: t * 3 + i });
      g.telop(T.item, W / 2, 290, 46, { scale: slam(b, 6.6), max: W - 40 });
    }
    g.flash(0.6 * (1 - seg(b, 5.6, 6)) * (b >= 5.6 ? 1 : 0));
  },

  happy(g, b, t, T) {
    g.rays(W / 2, 520, { turn: t * 0.5, a: "#fff3c4", b: "#ffe39a" });
    g.dots("rgba(255,255,255,0.35)", 44, 5, t * 20);
    // the mood meter fills, heart by heart
    g.at(W / 2, 90, { scale: pop(b, 0.2, 0.4) }, () => {
      g.rr(-200, -34, 400, 68, 34, "rgba(255,255,255,0.9)", INK, 4);
      g.text(T.mood, -120, 2, 24, { max: 130 });
      for (let i = 0; i < 4; i++) g.heart(-20 + i * 52, 0, 17, b >= 0.8 + i * 0.35 ? "#ff6b8b" : "#f1e2e6", pop(b, 0.8 + i * 0.35, 0.3) || 1);
    });
    pet(g, "proud", W / 2, 640 - hop(b, 0) * 10, 330, { wearing: true });
    g.bubble(T.proud, W / 2 + 60, 420, { size: 26, scale: pop(b, 1.8, 0.4), side: -1, max: 300 });
    g.telop(T.hired, W / 2, 230, 56, { fill: PINK, scale: slam(b, 3.2), max: W - 40 });
    for (let i = 0; i < 10; i++) {
      const p = frac(b * 0.35 + rnd(i));
      g.star(rnd(i + 20) * W, lerp(-20, H + 20, p), 8 + rnd(i + 5) * 6, ["#ffd23f", "#ff8fa3", "#7fd1ae"][i % 3], { rot: t * 2 + i });
    }
  },

  sleep(g, b, t, T) {
    room(g, t, { night: true, dim: 0.25 + 0.15 * seg(b, 0, 1) });
    // the night after: the badge goes on the pillow, the pet goes to work
    const breathe = Math.sin(t * 2.4);
    inBed(g, W / 2, 700, 400, { breathe });
    g.bubble(T.sleepSay, 340, 470, { size: 24, scale: pop(b, 0.8, 0.4) * (1 - seg(b, 3.4, 3.6)), side: -1, max: 280 });
    for (let i = 0; i < 3; i++) {
      const p = frac(b * 0.4 + i * 0.33);
      g.text("Z", 250 + i * 20 + p * 30, 520 - p * 100, 24 + i * 9, { fill: `rgba(255,255,255,${(1 - p) * seg(b, 1.5, 2)})` });
    }
    g.telop(T.job, W / 2, 150, 50, { fill: "#fff", scale: slam(b, 3.6), max: W - 40 });
    retort(g, T.same, W / 2, 300, slam(b, 6), { size: 34, wide: 360, rot: -0.04 });
    // and the inspection's result is stamped: pass
    const stamp = b >= 8.6 ? ease.out(seg(b, 8.6, 9)) : 0;
    if (stamp > 0) {
      g.at(118, 560, { scale: lerp(2.6, 1, stamp), rot: -0.25, alpha: Math.min(1, stamp * 2) }, () => {
        g.oval(0, 0, 92, 92, "rgba(255,255,255,0.15)", RED, 9);
        g.oval(0, 0, 78, 78, null, RED, 3);
        g.text(T.pass, 0, 4, T.pass.length > 3 ? 40 : 46, { fill: RED, max: 150 });
      });
    }
    g.telop(T.result, W / 2, 880, 46, { fill: "#fff", scale: slam(b, 10), max: W - 40 });
  },

  end: (g, b, t, T, lang) => {
    STUDY_CARDS.end(g, b, t, T, lang, "sloth");
    badge(g, 96, 170, 96, { scale: pop(b, 1.6, 0.4), rot: -0.12 });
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
  CARDS[c.card](g, b, at, T, lang);
  if (c.n > 0) g.flash(0.55 * (1 - seg(b, 0, 0.3))); // a blink at every cut
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.fillRect(0, H - 7, W, 7);
  ctx.fillStyle = PINK;
  ctx.fillRect(0, H - 7, W * clamp(at / DURATION), 7);
  ctx.restore();
}

// ------------------------------------------------------------------ sound

const stretch = BEAT / BAND_BEAT; // the band is written at 150 BPM; this runs at 120
const atTempo = (voices) => voices.map((v) => ({ ...v, t: v.t * stretch, d: v.d * stretch }));
// Its own tune, not shared with any other video: "the Sloth shuffle", a lazy swung shopping tune in F major (the
// other promos are in C), with a walking bass. Its four-bar motif comes back in every scene in another mood: bouncy
// on the calendar, restless at night (the wood block ticks like the clock), bright for the parcel, a fanfare when it
// is hired, slowed to a lullaby for the job, and once more at the end on a held F.
const MELODY = ["F4", "G4", "A4", "A#4", "C5", "D5", "E5", "F5", "G5", "A5", "A#5", "C6"]; // 0…9, a, b
const MOTIF = ["4-5-7_5-", "5-4-2___", "3-4-5-7-", "6_4_1___"];
const lastChord = (beats, tones, v = 0.16) => tones.map((tone) => ({ w: "soft", f: note(tone), t: beats * BAND_BEAT, d: BAND_BEAT * 1.6, v, env: "soft" }));
const CARD_MUSIC = {
  hook: (beats) => band(beats, { chords: ["F", "Bb"], drums: "k.hck.hc", swing: 0.33, bassStyle: "walk", bass: 0.45, arp: 0.08, arpStyle: "pluck", scale: MELODY, melody: ["7-7-9_7-", "5_4_____"], wave: "p25", lead: 0.22 }),
  buy: (beats) => band(beats, { chords: ["F", "Dm7", "Gm", "C7"], drums: "k.hck.hc", swing: 0.33, bassStyle: "walk", bass: 0.45, arp: 0.08, arpStyle: "pluck", scale: MELODY, melody: MOTIF, wave: "p25", lead: 0.22 }),
  plan: (beats) => band(beats, { chords: ["Bb", "C7"], drums: "k.hsk.hs", bass: 0.45, arp: 0.1, arpStyle: "strum", scale: MELODY, melody: ["2-3-4-7-", "6-6-7___"], wave: "p12", lead: 0.2 }),
  night: (beats) => band(beats, { chords: ["Dm", "Bb"], drums: "c...c...", bassStyle: "root", bass: 0.35, arp: 0.09, arpStyle: "pad", scale: MELODY, melody: ["5___4_2_", "3___2___"], wave: "soft", lead: 0.22 }),
  arrive: (beats) => band(beats, { chords: ["F", "Bb", "C"], drums: "k.hsk.hs", bassStyle: "octave", bass: 0.4, arp: 0.1, scale: MELODY, melody: ["7-6-7-9-", "8_7_5_3_", "4-6-8___"], wave: "p50", lead: 0.22 }),
  happy: (beats) => band(beats, { chords: ["Bb", "C", "F"], drums: "kkhskkhs", bass: 0.5, arp: 0.1, arpStyle: "strum", scale: MELODY, melody: ["3-5-7-a-", "8_9_b___", "7_______"], wave: "p50", lead: 0.24 }),
  sleep: (beats) => band(beats, { chords: ["Fmaj7", "Dm7", "Bb", "C7"], drums: "k.......", bassStyle: "root", bass: 0.3, arp: 0.08, arpStyle: "pad", scale: MELODY, melody: ["7___5___", "4___2___", "3___1___", "0_______"], wave: "soft", lead: 0.2 }),
  end: (beats) => [...band(beats - 1, { chords: ["Bb", "C7"], drums: "k.hck.hc", swing: 0.33, bassStyle: "walk", bass: 0.45, arp: 0.08, arpStyle: "pluck", scale: MELODY, melody: ["4-5-7_5-", "6_4_7___"], wave: "p25", lead: 0.22 }), ...lastChord(beats - 1, ["F3", "A3", "C4", "F4"])],
};
const said = (str, pitch = note("G4")) => ({ say: str, pitch });
const LOW = note("C4"); // the retorts are said low and flat
const SLOW = note("E3"); // and Sloth says everything slowly and low
const CARD_CUES = {
  hook: (T) => [[0.2, "bighit", 0.7], [1, "bighit", 0.7], [1.2, said(T.hookBig), 0.5], [2.8, "bighit", 0.5], [2.9, said(T.hookSub, LOW), 0.45]],
  buy: (T) => [[0.3, "pon", 0.5], [1.6, "good", 0.5], [1.7, said(T.want, note("A4")), 0.45], [3.4, "swish", 0.4], [4.2, said(T.sellerSay, SLOW), 0.45], [4.8, "pon", 0.4], [5.8, "select", 0.6], [6.2, "bighit", 0.5], [6.6, "toss", 0.45], [7.2, "count", 0.35], [7.5, "count", 0.35], [8.3, "pon", 0.6], [8.35, "star", 0.5], [8.6, "bighit", 0.6], [8.7, said(T.left, LOW), 0.45]],
  plan: (T) => [[0.1, "bighit", 0.5], [0.5, "select", 0.5], [2, "bighit", 0.6], [2.1, said(T.soon, note("A4")), 0.5], [4.2, "bighit", 0.6], [4.3, said(T.fast, LOW), 0.45]],
  night: (T) => [[0, "night", 0.5], [1.2, said(T.nightSay, note("A4")), 0.45], ...[0, 1, 2, 3].map((i) => [0.6 + i * 1.3, "count", 0.25]), [2.6, "bighit", 0.6]],
  arrive: (T) => [[0.3, "hello", 0.6], [0.4, said(T.notiFrom, note("A4")), 0.4], [1.4, "pon", 0.6], [2.2, "pon", 0.4], [3.4, "select", 0.6], [4, "shake", 0.5], [4.4, "shake", 0.5], [4.8, "shake", 0.5], [5.6, "open", 0.6], [5.7, "bighit", 0.5], [6, "star", 0.6], [6.6, "evolved", 0.5]],
  happy: (T) => [...[0, 1, 2, 3].map((i) => [0.8 + i * 0.35, "pat", 0.4]), [1.8, said(T.proud, note("A4")), 0.45], [3.2, "bighit", 0.6], [3.3, "win", 0.5]],
  sleep: (T) => [[0, "night", 0.5], [0.8, said(T.sleepSay, note("E4")), 0.4], [3.6, "bighit", 0.6], [3.7, said(T.job, note("G4")), 0.45], [6, "bighit", 0.6], [6.1, said(T.same, LOW), 0.5], [8.6, "bighit", 0.8], [8.65, "pon", 0.6], [10, "bighit", 0.5], [10.1, said(T.result, SLOW), 0.45], [10.6, "star", 0.5]],
  end: () => [[0.2, "bighit", 0.6], [0.8, "pon", 0.5], [1.4, "hello", 0.5]],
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
    mix(synth(atTempo(CARD_MUSIC[c.card](c.beats)), rate), c.from, 0.8);
    for (const [when, what, volume] of CARD_CUES[c.card](T)) {
      const at = c.from + when * BEAT;
      if (typeof what === "string") mix(renderSfx(what, rate), at, volume);
      else mix(synth(speech(what.say.replace(/\n/g, " "), { pitch: what.pitch, step: 0.06 }), rate), at, volume);
    }
  }
  const end = Math.round(0.6 * rate);
  for (let i = 0; i < end; i++) out[out.length - 1 - i] *= i / end;
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * 1.05) * 0.95;
  return out;
}

// ------------------------------------------------------------------ the show

const IMAGES = {
  ...Object.fromEntries(["happy", "calm", "curious", "excited", "surprised", "proud", "in-bed"].map((mood) => [`pet/${mood}`, `assets/${mood}.png`])),
  badge: "assets/shop/pillow-inspector.svg",
  box: "assets/shop/box.svg",
  icon: "assets/icon-192.png",
  "sloth/idle": "fighters/sloth/idle.webp",
  "sloth/win": "fighters/sloth/win.webp",
};
const tidy = (seconds) => Math.round(seconds * 1000) / 1000;

export const show = {
  id: "shop-promo",
  host: "sloth",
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
