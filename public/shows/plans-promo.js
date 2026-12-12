// The promotion of よてい (the calendar): 29 seconds (58 beats at 120 BPM), drawn by code like every show, so every
// frame is a pure function of the time. It tells the feature in the order it happens in the game:
//   a hook card · the diary (the pet writes "I want a rematch tomorrow") · the calendar (that wish is now the pet's own
//   plan, beside the player's) · the notification (the invitation drops in when its time comes) · playing it together
//   (いいよ！ → the game → the hanamaru on the ticket) · watching a video together, planned the same way · the end card.
// Nothing here is a screenshot: the screens are redrawn simply, with the game's own colours and words.
// Rendered by scripts/make-plans-promo.mjs; plays in preview.html?show=plans-promo.
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { BEAT as BAND_BEAT, frac, hop, bob, band, phone } from "./trip.js";
import { synth, renderSfx, speech, note } from "../sound.js";
import { CARDS as STUDY_CARDS, CARD_MUSIC as STUDY_MUSIC, hanamaru } from "./study-promo.js";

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

export const TEXT = {
  ja: {
    hookChip: "あたらしい きのう", hookTop: "キャラっちに", hookBig: "よていが\nできた！", hookSub: "モチも じぶんで\nよていを たてるよ",
    diary: "にっき", diaryDay: "17日目", diary1: "きょうは ほしキャッチで", diary2: "まけちゃった。くやしい…", diary3: "あした さいせん したいな！",
    diaryTelop: "よる、にっきを かくと…", diaryTelop2: "モチが よていを たてる！",
    month: "12月", week: "日月火水木金土", pet: "モチ", you: "きみ", rematch: "ほしキャッチの さいせん", trip: "えんそく", allDay: "いちにち",
    planTelop: "きみの よていも\nモチの よていも", planSay: "「えんそく」だね！\nおぼえたよ。",
    from: "モチから おさそい", yes: "いいよ！", later: "あとでね", notiTelop: "じかんに なると\nおしらせ！", notiSay: "さいせんの じかんだよ！",
    apps: ["ごはん", "ゲーム", "どうが", "よてい"],
    playTelop: "いっしょに やると\nはなまる！", score: "てん",
    video: "どうがの じかん", watchTelop: "どうがも べんきょうも\nよていに できる", watchSay: "いっしょに みよ！",
    name: "キャラっち", url: "charatchi.web.app", free: "無料・登録なしで すぐ遊べる",
  },
  en: {
    hookChip: "New feature", hookTop: "Charatchi now has", hookBig: "a calendar!", hookSub: "Your pet makes\nits own plans too",
    diary: "Diary", diaryDay: "Day 17", diary1: "I lost at Star Catch", diary2: "today. That stung…", diary3: "I want a rematch tomorrow!",
    diaryTelop: "At night it writes its diary…", diaryTelop2: "and makes a plan!",
    month: "December", week: "SMTWTFS", pet: "Mochi", you: "You", rematch: "Star Catch rematch", trip: "School trip", allDay: "All day",
    planTelop: "Your plans and\nyour pet's plans", planSay: "A school trip!\nI'll remember.",
    from: "An invitation from Mochi", yes: "Sure!", later: "Later", notiTelop: "When it's time,\nyou get a nudge!", notiSay: "Time for our rematch!",
    apps: ["Food", "Games", "Videos", "Plans"],
    playTelop: "Do it together,\nget a hanamaru!", score: "pts",
    video: "Video time", watchTelop: "Videos and study\ncan be plans too", watchSay: "Let's watch together!",
    name: "Charatchi", url: "charatchi.web.app", free: "Free, no sign-up, play now",
  },
};

const CUTS = [
  { card: "hook", beats: 6 },
  { card: "diary", beats: 10 },
  { card: "plan", beats: 10 },
  { card: "noti", beats: 8 },
  { card: "play", beats: 10 },
  { card: "watch", beats: 8 },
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

/** Whose plan it is: a small round label. */
function owner(g, str, x, y, mine, size = 17) {
  g.font(size);
  const w = g.c.measureText(str).width + size * 1.1;
  g.rr(x, y - size * 0.8, w, size * 1.6, size * 0.8, mine ? PINK : MINT, null, 0);
  g.text(str, x + w / 2, y + 1, size, { fill: "#fff" });
  return w;
}

/** One plan as the calendar lists it: the time, whose it is, its name. */
function planRow(g, y, when, who, mine, title, { scale = 1, done = false } = {}) {
  if (scale <= 0) return;
  g.at(W / 2, y, { scale }, () => {
    g.rr(-226, -34, 452, 68, 20, done ? "#efe4d6" : "#fff", INK, 4);
    g.text(when, -206, 1, 21, { align: "left", weight: 800, max: 80 });
    const w = owner(g, who, -122, 0, mine);
    g.text(title, -122 + w + 10, 1, 23, { align: "left", max: 330 - w });
  });
}

/** The pet's invitation: a ticket with a torn edge, its two answers, and the stamp when the plan was kept. */
function ticket(g, x, y, T, { scale = 1, press = 0, stamp = 0, stampDraw = 1, buttons = true } = {}) {
  if (scale <= 0) return;
  g.at(x, y, { scale }, () => {
    const h = buttons ? 170 : 96;
    g.rr(-236, -h / 2, 472, h, 18, "#fff2cf", INK, 5);
    g.c.save();
    g.c.setLineDash([7, 7]);
    g.line(-212, -h / 2 + 10, -212, h / 2 - 10, SOFT, 2.5);
    g.c.restore();
    g.rr(-196, -h / 2 + 16, 58, 58, 14, "#fff", INK, 4);
    g.star(-167, -h / 2 + 46, 17, GOLD);
    g.text(T.from, -124, -h / 2 + 30, 17, { align: "left", fill: SOFT, weight: 800, max: 330 });
    g.text(T.rematch, -124, -h / 2 + 58, 25, { align: "left", max: buttons ? 330 : 244 });
    if (buttons) {
      g.at(-78, 42, { scale: 1 - press * 0.08 }, () => {
        g.rr(-118, -28, 236, 56, 28, press ? "#e77f95" : PINK, INK, 4);
        g.text(T.yes, 0, 1, 24, { fill: "#fff", max: 200 });
      });
      g.rr(72, 14, 148, 56, 28, BUTTER, INK, 4);
      g.text(T.later, 146, 43, 21, { max: 130 });
    }
    if (stamp > 0) hanamaru(g, 176, buttons ? -30 : 0, 40, { scale: lerp(2.6, 1, stamp), rot: lerp(-0.9, -0.2, stamp), draw: stampDraw });
  });
}

/** A tap: a ring that opens where the finger lands. */
function tap(g, x, y, k) {
  if (k <= 0 || k >= 1) return;
  g.oval(x, y, 18 + k * 46, 18 + k * 46, null, `rgba(255,255,255,${1 - k})`, 7);
  g.oval(x, y, 14, 14, `rgba(255,255,255,${0.9 * (1 - k)})`, null, 0);
}

/** The meadow of the home screen: sky, a sun, two hills. */
function meadow(g, t) {
  g.fill("#dff1ff");
  g.sky("#9fd3f5", "#dff1ff", 560);
  g.oval(430, 170, 46, 46, "#ffe08a", null, 0);
  for (const [x, y, s] of [[110, 150, 1], [370, 300, 0.7]]) {
    const dx = Math.sin(t * 0.3 + x) * 10;
    g.oval(x + dx, y, 46 * s, 24 * s, "#fff", INK, 4);
    g.oval(x + dx + 26 * s, y - 14 * s, 26 * s, 22 * s, "#fff", null, 0);
  }
  g.oval(W / 2 + 160, 800, 420, 300, "#a8d8b9", null, 0);
  g.oval(W / 2 - 120, 880, 460, 330, "#cfead6", INK, 4);
}

/** The night sky of Star Catch (and of the diary), with slow stars. */
function nightSky(g, t, top = NIGHT, bottom = "#7d7fc4") {
  g.sky(top, bottom);
  for (let i = 0; i < 26; i++) {
    const tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
    g.oval(rnd(i) * W, rnd(i + 40) * 620, 1.5 + rnd(i + 9) * 2, 1.5 + rnd(i + 9) * 2, `rgba(255,255,255,${0.35 + 0.5 * tw})`, null, 0);
  }
}

// ------------------------------------------------------------------ the cards

export const CARDS = {
  hook(g, b, t, T) {
    g.rays(W / 2, 470, { turn: t * 0.4, a: "#d6f0ff", b: "#b5e2ff" });
    g.dots("rgba(255,255,255,0.35)", 44, 5, t * 20);
    g.chip(T.hookChip, W / 2, 120, { size: 24, fill: "#fff3c4", scale: pop(b, 0.1, 0.4), align: "center" });
    g.telop(T.hookTop, W / 2, 205, 46, { fill: "#fff", scale: slam(b, 0.2), max: W - 70 });
    g.telop(T.hookBig, W / 2, 340, 84, { scale: slam(b, 1), max: W - 50 });
    const k = pop(b, 2.2, 0.5);
    g.at(W / 2, 520, { scale: k, rot: -0.03 + Math.sin(b * Math.PI) * 0.01 }, () => g.rr(-226, -62, 452, 124, 26, RED, INK, 5));
    g.telop(T.hookSub, W / 2, 520, 34, { fill: "#fff", scale: k, rot: -0.03 + Math.sin(b * Math.PI) * 0.01, max: 410 });
    g.image("pet/happy", 190, lerp(1250, 790, ease.back(seg(b, 0.6, 1.6))) - hop(b, 0.5) * 12, 250);
    calPage(g, 400, lerp(1250, 800, ease.back(seg(b, 1, 2))), 130, 16, { rot: 0.08 + Math.sin(b * Math.PI) * 0.03 });
    for (let i = 0; i < 3; i++) g.star(330 + i * 70, 690 - i * 22, 13, GOLD, { scale: pop(b, 2.6 + i * 0.2, 0.4), rot: t * 2 + i });
  },

  diary(g, b, t, T) {
    nightSky(g, t);
    g.oval(450, 650, 36, 36, "#ffeaa0", null, 0);
    g.oval(465, 640, 33, 33, "#6163a8", null, 0);
    // the diary's page slides up
    const y = lerp(1000, 0, ease.out(seg(b, 0, 0.7)));
    g.at(0, y, {}, () => {
      g.rr(40, 190, W - 80, 380, 20, PAPER, INK, 5);
      g.rr(40, 190, 26, 380, 0, "#f6c6d2", INK, 5);
      for (let i = 0; i < 5; i++) g.line(86, 330 + i * 52, W - 62, 330 + i * 52, "rgba(160,124,104,0.25)", 2);
      g.chip(T.diary, 88, 236, { size: 24, fill: "#ffd1e0" });
      g.text(T.diaryDay, W - 70, 237, 22, { align: "right", fill: SOFT, weight: 800 });
      // the pet writes, a line at a time
      const lines = [T.diary1, T.diary2, T.diary3];
      lines.forEach((line, i) => {
        const from = 1 + i * 1.3;
        const shown = Math.ceil(line.length * seg(b, from, from + 1.1));
        if (!shown) return;
        const yy = 310 + i * 52;
        if (i === 2) {
          // the wish is marked: this is what becomes a plan
          const mark = ease.out(seg(b, 5.4, 6.1));
          g.font(27);
          const w = Math.min(g.c.measureText(line).width, W - 160);
          if (mark > 0) g.rr(88, yy - 20, (w + 12) * mark, 40, 8, "rgba(255,224,138,0.9)", null, 0);
        }
        g.text(line.slice(0, shown), 94, yy, 27, { align: "left", max: W - 160, weight: 800 });
      });
    });
    g.image("pet/sleepy", 130, 740 + Math.sin(b * Math.PI) * 4, 210);
    g.telop(b < 5.4 ? T.diaryTelop : T.diaryTelop2, W / 2, 110, b < 5.4 ? 38 : 46, { fill: "#fff", scale: b < 5.4 ? slam(b, 0.5) : slam(b, 5.4), max: W - 50 });
    // the wish leaves the page for the calendar
    const fly = ease.inOut(seg(b, 6.4, 7.6));
    calPage(g, 400, 770, 120, 17, { scale: pop(b, 5.8, 0.5), rot: -0.06 + hop(b, 0) * 0.03 * (b > 7.6 ? 1 : 0) });
    if (b >= 6.4 && b < 7.7) g.star(lerp(300, 400, fly), lerp(410, 770, fly) - Math.sin(fly * Math.PI) * 90, 20, GOLD, { rot: t * 6 });
    if (b >= 7.6) {
      g.oval(440, 720, 15, 15, MINT, "#fff", 4);
      for (let i = 0; i < 5; i++) g.star(400 + Math.cos(i * 1.3) * 100, 770 + Math.sin(i * 1.3) * 95, 11, GOLD, { scale: pop(b, 7.6 + i * 0.1, 0.4) * (1 - seg(b, 9, 10)), rot: t * 2 + i });
    }
  },

  plan(g, b, t, T) {
    g.fill("#fdf3df");
    g.dots("rgba(255,255,255,0.5)", 44, 5, t * 10);
    const y = lerp(1000, 0, ease.out(seg(b, 0, 0.6)));
    g.at(0, y, {}, () => {
      g.rr(30, 70, W - 60, 420, 26, PAPER, INK, 5);
      g.text(T.month, W / 2, 112, 30);
      const cell = (W - 100) / 7;
      [...T.week].forEach((d, i) => g.text(d, 50 + cell * (i + 0.5), 158, 17, { fill: SOFT, weight: 800 }));
      // December 2026 starts on a Tuesday
      for (let day = 1; day <= 31; day++) {
        const at = day + 1;
        const cx = 50 + cell * ((at % 7) + 0.5);
        const cy = 206 + Math.floor(at / 7) * 60;
        if (day === 16) g.rr(cx - 26, cy - 26, 52, 52, 14, null, INK, 3);
        const pick = day === 17 ? pop(b, 1, 0.4) : day === 19 ? pop(b, 3, 0.4) : 0;
        if (pick > 0) g.at(cx, cy, { scale: pick }, () => g.rr(-27, -27, 54, 54, 14, BUTTER, INK, 3));
        g.text(String(day), cx, cy - 3, 23, { weight: 800 });
        if (day === 17) g.oval(cx, cy + 17, 5 * pop(b, 1.1, 0.4), 5 * pop(b, 1.1, 0.4), MINT, null, 0);
        if (day === 19) g.oval(cx, cy + 17, 5 * pop(b, 3.1, 0.4), 5 * pop(b, 3.1, 0.4), PINK, null, 0);
      }
    });
    planRow(g, 540, "9:30", T.pet, false, T.rematch, { scale: pop(b, 1.4, 0.4) });
    planRow(g, 620, T.allDay, T.you, true, T.trip, { scale: pop(b, 3.4, 0.4) });
    g.telop(T.planTelop, 330, 770, 38, { fill: "#fff", scale: slam(b, 5.6), max: 380 });
    g.image(b >= 4.4 ? "pet/happy" : "pet/curious", 100, 850 - hop(b, 0) * 8 * (b >= 4.4 ? 1 : 0), 170);
    g.bubble(T.planSay, 120, 740, { size: 21, scale: pop(b, 4.4, 0.4) * (1 - seg(b, 5.4, 5.6)), side: 1, max: 280 });
  },

  noti(g, b, t, T) {
    meadow(g, t);
    // the home screen's icons, one of them wearing its number
    T.apps.forEach((name, i) => {
      const x = 84 + i * 124;
      g.rr(x - 42, 800, 84, 84, 22, ["#ffe9c9", "#d9f2e3", "#dcecff", "#fff"][i], INK, 4);
      g.text(name, x, 908, 18, { weight: 800, max: 110 });
      if (i === 3) calPage(g, x, 842, 50, 17);
      else g.star(x, 842, 16, ["#ffb3a0", "#7fd1ae", "#8fb8ff"][i]);
      if (i === 1) {
        const k = pop(b, 1.6, 0.4);
        g.at(x + 38, 802, { scale: k }, () => {
          g.oval(0, 0, 17, 17, RED, "#fff", 4);
          g.text("1", 0, 1, 20, { fill: "#fff" });
        });
      }
    });
    g.image(b >= 1 ? "pet/excited" : "pet/happy", W / 2, 600 - hop(b, 0) * 16 * (b >= 1 ? 1 : 0), 270);
    g.bubble(T.notiSay, W / 2, 430, { size: 23, scale: pop(b, 2.2, 0.4) * (1 - seg(b, 3.3, 3.5)), max: 380 });
    // the invitation drops in from the top, as a notification does
    ticket(g, W / 2, lerp(-140, 120, ease.back(seg(b, 0.8, 1.6))), T);
    g.telop(T.notiTelop, W / 2, 330, 48, { fill: "#fff", scale: slam(b, 3.6), max: W - 60 });
  },

  play(g, b, t, T) {
    if (b < 2) {
      // いいよ！ is tapped
      meadow(g, t);
      g.image("pet/excited", W / 2, 600 - hop(b, 0) * 16, 270);
      ticket(g, W / 2, 120, T, { press: b >= 0.6 && b < 1.4 ? 1 : 0 });
      tap(g, W / 2 - 78, 162, seg(b, 0.6, 1.4));
      g.flash(seg(b, 1.6, 2));
      return;
    }
    // Star Catch: the pet runs under the falling stars
    nightSky(g, t, "#272b5c", "#9a9ce0");
    g.oval(W / 2, 1010, 420, 190, "#b9e6c9", INK, 4);
    const run = b - 2;
    const px = W / 2 + Math.sin(run * 1.25) * 150;
    let score = 0;
    for (let i = 0; i < 9; i++) {
      const born = i * 0.6;
      const fall = (run - born) / 1.5;
      if (fall >= 1) score += 1;
      if (fall <= 0 || fall >= 1) continue;
      const sx = W / 2 + Math.sin((born + 1.5) * 1.25) * 150 + Math.sin(i * 2.1) * 26 * (1 - fall);
      g.star(sx, lerp(120, 760, fall * fall * 0.6 + fall * 0.4), 22, GOLD, { rot: t * 4 + i });
    }
    const caught = frac(run / 0.6) < 0.25 && run > 1.5 && b < 7;
    g.image(caught ? "pet/happy" : "pet/playing", px, 770 - (caught ? 12 : 0), 210);
    if (caught) for (let i = 0; i < 4; i++) g.star(px + Math.cos(i * 1.6) * 90, 700 + Math.sin(i * 1.6) * 60, 9, "#fff", { rot: t * 5 });
    g.chip(`${Math.min(score, 9) * 10} ${T.score}`, W - 40, 70, { size: 26, fill: "#fff", align: "right" });
    g.flash(1 - seg(b, 2, 2.4));
    // the plan was kept: the ticket comes back and is stamped
    const back = ease.back(seg(b, 6.6, 7.3));
    if (b >= 6.6) {
      g.flash(0.35 * seg(b, 6.6, 7), "#1d1f44");
      ticket(g, W / 2, lerp(-140, 330, back), T, { buttons: false, scale: 1.06, stamp: b >= 7.4 ? ease.out(seg(b, 7.4, 7.8)) : 0, stampDraw: seg(b, 7.4, 8.2) });
      if (b >= 7.8) for (let i = 0; i < 6; i++) g.star(W / 2 + Math.cos(i * 1.05 + 0.4) * 250, 330 + Math.sin(i * 1.05 + 0.4) * 110, 14, GOLD, { scale: pop(b, 7.8 + i * 0.1, 0.4), rot: t * 2 + i });
      g.telop(T.playTelop, W / 2, 520, 50, { fill: "#fff", scale: slam(b, 8), max: W - 60 });
    }
  },

  watch(g, b, t, T) {
    g.rays(W / 2, 470, { turn: -t * 0.3, a: "#ffe3ee", b: "#ffd1e0" });
    g.dots("rgba(255,255,255,0.35)", 44, 5, t * 20);
    planRow(g, 110, "15:00", T.pet, false, T.video, { scale: pop(b, 0.2, 0.4) });
    // the phone the two of them watch, with a mochi of Mochi TV dancing in it
    phone(g, 330, lerp(1300, 470, ease.back(seg(b, 0.8, 1.7))), { scale: 1.25, rot: 0.04, screen: "#ffe9b8" }, () => {
      g.rays(0, 0, { turn: t, a: "#ffe9b8", b: "#ffd98a", r: 300 });
      g.mochi("cuckoo", "win", Math.sin(b * Math.PI) * 14, 96, 150, { ...bob(b, 0, 0.1) });
      for (let i = 0; i < 3; i++) g.heart(-50 + i * 50, -70 - frac(b * 0.5 + i * 0.33) * 50, 9, "#ff6b8b", 1 - frac(b * 0.5 + i * 0.33));
    });
    g.image("pet/happy", 120, lerp(1250, 720, ease.back(seg(b, 1.2, 2.1))) - hop(b, 0.5) * 12, 220);
    g.bubble(T.watchSay, 130, 590, { size: 22, scale: pop(b, 2.4, 0.4) * (1 - seg(b, 4.6, 4.8)), side: 1, max: 280 });
    g.telop(T.watchTelop, W / 2, 860, 38, { fill: "#fff", scale: slam(b, 4.8), max: W - 50 });
  },

  end: (g, b, t, T, lang) => {
    STUDY_CARDS.end(g, b, t, T, lang);
    calPage(g, 96, 170, 86, 17, { scale: pop(b, 1.6, 0.4), rot: -0.12 });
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
const CARD_MUSIC = {
  hook: (beats) => band(beats, { chords: ["C", "G"], drums: "k.h.s.hk", theme: [0, 3] }),
  diary: (beats) => band(beats, { chords: ["Am", "F", "C", "G", "F"], drums: "k...h...", bass: 0.35, arp: 0.1, riff: ["0_2_4___", "1_2_3___", "4_2_0___", "1_2_4___", "2_3_4___"], wave: "soft", lead: 0.24 }),
  plan: (beats) => band(beats, { chords: ["C", "F", "G", "C", "F"], drums: "k.h.s.h.", arp: 0.1, riff: ["0-2-4-2-", "4-2-0___"], wave: "p25", lead: 0.22 }),
  noti: (beats) => band(beats, { chords: ["F", "G", "C", "G"], drums: "k.h.s.hk", theme: [1, 2] }),
  play: (beats) => band(beats, { chords: ["C", "Am", "F", "G", "C"], drums: "k.hks.hk", arp: 0.12, riff: ["0-2-4-2-", "1-3-4-3-"], wave: "p50", lead: 0.24 }),
  watch: (beats) => band(beats, { chords: ["F", "G", "Am", "G"], drums: "k.h.s.h.", arp: 0.1, riff: ["0-2-4-2-", "4-2-0___"], wave: "p25", lead: 0.22 }),
  end: STUDY_MUSIC.end,
};
const said = (str, pitch = note("G4")) => ({ say: str, pitch });
const CARD_CUES = {
  hook: (T) => [[0.2, "bighit", 0.7], [1, "bighit", 0.7], [1.2, said(T.hookBig), 0.5], [2.2, "evolved", 0.5], [2.6, "star", 0.4]],
  diary: (T) => [[0, "night", 0.5], ...[1, 2.3, 3.6].map((at) => [at, "diary", 0.35]), [3.8, said(T.diary3, note("A4")), 0.45], [5.4, "bighit", 0.6], [5.8, "pon", 0.5], [6.4, "swish", 0.5], [7.6, "star", 0.7], [7.7, "good", 0.5]],
  plan: (T) => [[0, "swish", 0.4], [1, "select", 0.45], [1.4, "pon", 0.4], [3, "select", 0.45], [3.4, "pon", 0.4], [4.4, said(T.planSay), 0.5], [5.6, "bighit", 0.6]],
  noti: (T) => [[0.8, "swish", 0.5], [1.5, "hello", 0.6], [1.6, "pon", 0.5], [2.2, said(T.notiSay), 0.5], [3.6, "bighit", 0.6]],
  play: (T) => [[0.6, "select", 0.6], [1.6, "go", 0.5], ...[0, 1, 2, 3, 4, 5].map((i) => [3.5 + i * 0.6, "star", 0.5]), [6.6, "swish", 0.5], [7.4, "bighit", 0.6], [7.5, "star", 0.6], [7.8, "win", 0.5], [8.2, said(T.playTelop), 0.45]],
  watch: (T) => [[0.2, "pon", 0.45], [0.8, "swish", 0.4], [1.7, "open", 0.5], [2.4, said(T.watchSay), 0.5], [4.8, "bighit", 0.6]],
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
  ...Object.fromEntries(["happy", "sleepy", "curious", "excited", "playing"].map((mood) => [`pet/${mood}`, `assets/${mood}.png`])),
  "cuckoo/win": "fighters/cuckoo/win.webp",
  "cuckoo/idle": "fighters/cuckoo/idle.webp",
};
const tidy = (seconds) => Math.round(seconds * 1000) / 1000;

export const show = {
  id: "plans-promo",
  host: "cuckoo",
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
