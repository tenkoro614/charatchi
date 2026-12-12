// The promotion of よてい (the calendar): 33 seconds (66 beats at 120 BPM), drawn by code like every show, so every
// frame is a pure function of the time. It is a comedy about a pet that only sleeps, eats and plays, and is busier
// than its owner; it tells the feature in the order it happens in the game:
//   a hook ("my pet is busier than I am") · the diary (it lost 0 to 9, takes it badly, and books a rematch without
//   asking) · the calendar (its day is full of sunbathing and "snack meetings"; yours has the dentist, which it looks
//   forward to) · the notification (the invitation, then "well?", "weeell?") · playing it together (it loses 0 to 9
//   again, and gets its hanamaru anyway, for keeping the plan) · watching a video together (the "important meeting",
//   where it falls asleep) · the loop (another rematch every day of the month) · the end card.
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
    hookTop: "うちの ペット、", hookBig: "わたしより\nいそがしい。", hookSub: "ねて たべて あそぶ\nだけなのに。",
    diary: "にっき", diaryDay: "17日目",
    diaryLines: ["きょう ほしキャッチで まけた。", "0 たい 9。", "なっとく いかない。", "あした さいせん。ぜったい。"],
    diaryTelop: "よる、モチは にっきを かく", diaryTelop2: "そして かってに\nよていを いれる",
    dayTitle: "モチの いちにち", pet: "モチ", you: "きみ",
    rows: [["8:00", "ひなたぼっこ"], ["9:30", "さいせん（ぜったい）"], ["13:00", "ごろごろ"], ["15:00", "おやつ かいぎ"]],
    dentist: "はいしゃ", dentistAt: "16:00", planSay: "はいしゃ！\nたのしみだね！", retort: "たのしみ じゃない。",
    from: "モチから おさそい", rematch: "ほしキャッチの さいせん", yes: "いいよ！", later: "あとでね",
    pings: ["まだ？", "ねえ、まだ？", "みてるよね？"], notiTelop: "じかんに なると おしらせ\n（しつこい）",
    apps: ["ごはん", "ゲーム", "どうが", "よてい"],
    score: "てん", result: "0 たい 9", again: "（にどめ）", playTelop: "でも やくそくは まもった。\nはなまる！",
    meeting: "じゅうよう かいぎ", watchSay: "しごと ちゅう。", watchTelop: "かいぎ ＝ どうが。\nそして ねる。",
    loopLine: "あしたも さいせん。ぜったい。", month: "12月", week: "日月火水木金土", loopTelop: "こうして カレンダーは\nうまって いく。",
    name: "キャラっち", url: "charatchi.web.app", free: "無料・登録なしで すぐ遊べる",
  },
  en: {
    hookTop: "My pet is", hookBig: "busier\nthan I am.", hookSub: "All it does is sleep,\neat and play.",
    diary: "Diary", diaryDay: "Day 17",
    diaryLines: ["Lost at Star Catch today.", "0 to 9.", "I do not accept this.", "Rematch tomorrow. For sure."],
    diaryTelop: "At night, Mochi writes its diary", diaryTelop2: "and books a plan\nwithout asking",
    dayTitle: "Mochi's day", pet: "Mochi", you: "You",
    rows: [["8:00", "Sunbathing"], ["9:30", "Rematch (for sure)"], ["13:00", "Lying around"], ["15:00", "Snack meeting"]],
    dentist: "Dentist", dentistAt: "16:00", planSay: "The dentist!\nHow exciting!", retort: "It is not exciting.",
    from: "An invitation from Mochi", rematch: "Star Catch rematch", yes: "Sure!", later: "Later",
    pings: ["Well?", "Weeell?", "You saw it, right?"], notiTelop: "It reminds you on time\n(and keeps reminding)",
    apps: ["Food", "Games", "Videos", "Plans"],
    score: "pts", result: "0 to 9", again: "(again)", playTelop: "But it kept its plan.\nHanamaru!",
    meeting: "Important meeting", watchSay: "I'm working.", watchTelop: "Meeting = videos.\nThen a nap.",
    loopLine: "Rematch tomorrow too. For sure.", month: "December", week: "SMTWTFS", loopTelop: "And so the calendar\nfills up.",
    name: "Charatchi", url: "charatchi.web.app", free: "Free, no sign-up, play now",
  },
};

const CUTS = [
  { card: "hook", beats: 6 },
  { card: "diary", beats: 10 },
  { card: "plan", beats: 10 },
  { card: "noti", beats: 8 },
  { card: "play", beats: 12 },
  { card: "watch", beats: 9 },
  { card: "loop", beats: 5 },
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

/** A retort in a red box, slammed on at an angle: the straight man of the video. */
function retort(g, str, x, y, k, { size = 30, rot = -0.05, wide = 380 } = {}) {
  if (k <= 0) return;
  const tall = str.split("\n").length * size * 1.3 + size * 0.9;
  g.at(x, y, { scale: k, rot }, () => g.rr(-wide / 2, -tall / 2, wide, tall, 16, RED, INK, 5));
  g.telop(str, x, y, size, { fill: "#fff", scale: k, rot, max: wide - 64 });
}

/** A month of the calendar; `dot(day)` says how big that day's dot is (0…1). */
function monthGrid(g, y0, T, dot) {
  g.rr(30, y0, W - 60, 420, 26, PAPER, INK, 5);
  g.text(T.month, W / 2, y0 + 42, 30);
  const cell = (W - 100) / 7;
  [...T.week].forEach((d, i) => g.text(d, 50 + cell * (i + 0.5), y0 + 88, 17, { fill: SOFT, weight: 800 }));
  for (let day = 1; day <= 31; day++) {
    const at = day + 1; // December 2026 starts on a Tuesday
    const cx = 50 + cell * ((at % 7) + 0.5);
    const cy = y0 + 136 + Math.floor(at / 7) * 60;
    g.text(String(day), cx, cy - 3, 23, { weight: 800 });
    const k = dot(day);
    if (k > 0) g.oval(cx, cy + 17, 6 * k, 6 * k, MINT, null, 0);
  }
}

export const CARDS = {
  hook(g, b, t, T) {
    g.rays(W / 2, 470, { turn: t * 0.4, a: "#d6f0ff", b: "#b5e2ff" });
    g.dots("rgba(255,255,255,0.35)", 44, 5, t * 20);
    g.telop(T.hookTop, W / 2, 150, 50, { fill: "#fff", scale: slam(b, 0.2), max: W - 70 });
    g.telop(T.hookBig, W / 2, 300, 84, { scale: slam(b, 1), max: W - 50 });
    // the pet, far too pleased with itself, and its calendar
    g.image("pet/confident", 190, lerp(1250, 760, ease.back(seg(b, 0.6, 1.6))) - hop(b, 0.5) * 8, 260);
    calPage(g, 400, lerp(1250, 770, ease.back(seg(b, 1, 2))), 130, 17, { rot: 0.08 + Math.sin(b * Math.PI) * 0.03 });
    retort(g, T.hookSub, W / 2, 500, pop(b, 2.6, 0.5), { size: 32, wide: 430, rot: -0.03 });
  },

  diary(g, b, t, T) {
    nightSky(g, t);
    g.oval(450, 650, 36, 36, "#ffeaa0", null, 0);
    g.oval(465, 640, 33, 33, "#6163a8", null, 0);
    const y = lerp(1000, 0, ease.out(seg(b, 0, 0.6)));
    const mark = ease.out(seg(b, 6, 6.6));
    g.at(0, y, {}, () => {
      g.rr(40, 190, W - 80, 380, 20, PAPER, INK, 5);
      g.rr(40, 190, 26, 380, 0, "#f6c6d2", INK, 5);
      for (let i = 0; i < 5; i++) g.line(86, 330 + i * 52, W - 62, 330 + i * 52, "rgba(160,124,104,0.25)", 2);
      g.chip(T.diary, 88, 236, { size: 24, fill: "#ffd1e0" });
      g.text(T.diaryDay, W - 70, 237, 22, { align: "right", fill: SOFT, weight: 800 });
      // it writes a line at a time, harder and harder
      T.diaryLines.forEach((line, i) => {
        const from = 0.8 + i * 1.25;
        const shown = Math.ceil(line.length * seg(b, from, from + 0.9));
        if (!shown) return;
        const yy = 310 + i * 52;
        const size = i === 1 ? 34 : 27;
        if (i === 3 && mark > 0) {
          g.font(size);
          g.rr(88, yy - 20, (Math.min(g.c.measureText(line).width, W - 160) + 12) * mark, 40, 8, "rgba(255,224,138,0.9)", null, 0);
        }
        g.text(line.slice(0, shown), 94, yy, size, { align: "left", max: W - 160, weight: i === 1 ? 900 : 800, fill: i === 1 ? RED : INK });
      });
    });
    // sad at first; then it reads the score again
    const cross = b >= 2.05;
    const shake = cross && b < 6 ? Math.sin(t * 46) * 4 : 0;
    g.image(cross ? "pet/angry" : "pet/sad", 130 + shake, 740, 210);
    if (cross && b < 6) for (let i = 0; i < 3; i++) g.text("!", 60 + i * 26, 610 - frac(b + i * 0.3) * 30, 30, { fill: RED });
    g.telop(b < 6 ? T.diaryTelop : T.diaryTelop2, W / 2, 105, b < 6 ? 36 : 44, { fill: "#fff", scale: b < 6 ? slam(b, 0.3) : slam(b, 6), max: W - 50 });
    // the wish leaves the page for the calendar, and lands hard
    const fly = ease.in(seg(b, 6.8, 7.6));
    calPage(g, 400, 770, 120, 17, { scale: pop(b, 6.2, 0.5) * (1 + 0.25 * (1 - seg(b, 7.6, 8)) * (b >= 7.6 ? 1 : 0)), rot: -0.06 });
    if (b >= 6.8 && b < 7.6) g.star(lerp(300, 400, fly), lerp(470, 770, fly) - Math.sin(fly * Math.PI) * 120, 22, GOLD, { rot: t * 8 });
    if (b >= 7.6) {
      g.oval(440, 720, 15, 15, MINT, "#fff", 4);
      for (let i = 0; i < 6; i++) g.star(400 + Math.cos(i * 1.05) * 105, 770 + Math.sin(i * 1.05) * 98, 11, GOLD, { scale: pop(b, 7.6 + i * 0.08, 0.4) * (1 - seg(b, 9, 10)), rot: t * 2 + i });
    }
  },

  plan(g, b, t, T) {
    g.fill("#fdf3df");
    g.dots("rgba(255,255,255,0.5)", 44, 5, t * 10);
    g.telop(T.dayTitle, W / 2, 80, 46, { fill: "#fff", scale: slam(b, 0.1), max: W - 60 });
    // its day fills up, one very important thing after another
    T.rows.forEach(([when, title], i) => planRow(g, 180 + i * 78, when, T.pet, false, title, { scale: pop(b, 0.8 + i * 0.55, 0.35) }));
    // and yours
    g.line(60, 505, W - 60, 505, "rgba(160,124,104,0.35)", 3);
    planRow(g, 560, T.dentistAt, T.you, true, T.dentist, { scale: pop(b, 3.8, 0.4) });
    const glad = b >= 4.8;
    g.image(glad ? "pet/excited" : "pet/curious", 110, 830 - hop(b, 0) * 12 * (glad ? 1 : 0), 190);
    g.bubble(T.planSay, 150, 715, { size: 24, scale: pop(b, 4.8, 0.4), side: 1, max: 300 });
    retort(g, T.retort, 360, 835, slam(b, 6.6) * (b >= 6.6 ? 1 : 0), { size: 28, wide: 330, rot: 0.04 });
  },

  noti(g, b, t, T) {
    meadow(g, t);
    const count = 1 + (b >= 2.6) + (b >= 3.4) + (b >= 4.2);
    T.apps.forEach((name, i) => {
      const x = 84 + i * 124;
      g.rr(x - 42, 800, 84, 84, 22, ["#ffe9c9", "#d9f2e3", "#dcecff", "#fff"][i], INK, 4);
      g.text(name, x, 908, 18, { weight: 800, max: 110 });
      if (i === 3) calPage(g, x, 842, 50, 17);
      else g.star(x, 842, 16, ["#ffb3a0", "#7fd1ae", "#8fb8ff"][i]);
      if (i === 1) {
        const k = pop(b, 1.4, 0.4) * (1 + 0.3 * Math.max(0, 1 - frac((b - 2.6) / 0.8) * 3) * (b >= 2.6 && b < 5 ? 1 : 0));
        g.at(x + 38, 802, { scale: k }, () => {
          g.oval(0, 0, 17, 17, RED, "#fff", 4);
          g.text(String(count), 0, 1, 20, { fill: "#fff" });
        });
      }
    });
    // it stares. It leans in a little more with every message.
    const lean = 1 + 0.06 * (count - 1);
    g.image(b >= 4.2 ? "pet/worried" : "pet/curious", W / 2, 640, 220 * lean);
    ticket(g, W / 2, lerp(-140, 110, ease.back(seg(b, 0.5, 1.3))), T);
    T.pings.forEach((str, i) => {
      const k = pop(b, 2.6 + i * 0.8, 0.35);
      if (k <= 0) return;
      g.at(W / 2, 236 + i * 56, { scale: k }, () => {
        g.rr(-236, -23, 472, 46, 14, "#fff", INK, 4);
        g.oval(-208, 0, 12, 12, MINT, INK, 3);
        g.text(`${T.pet}：${str}`, -184, 1, 22, { align: "left", max: 400 });
      });
    });
    g.telop(T.notiTelop, W / 2, 460, 36, { fill: "#fff", scale: slam(b, 5.2), max: W - 40 });
  },

  play(g, b, t, T) {
    if (b < 2) {
      meadow(g, t);
      g.image("pet/excited", W / 2, 640 - hop(b, 0) * 16, 240);
      ticket(g, W / 2, 110, T, { press: b >= 0.6 && b < 1.4 ? 1 : 0 });
      tap(g, W / 2 - 78, 152, seg(b, 0.6, 1.4));
      g.flash(seg(b, 1.6, 2));
      return;
    }
    // Star Catch. It runs with all its heart, to wherever the star is not.
    nightSky(g, t, "#272b5c", "#9a9ce0");
    g.oval(W / 2, 1010, 420, 190, "#b9e6c9", INK, 4);
    const run = Math.min(b, 6.4) - 2;
    const px = W / 2 - Math.sin(run * 1.25 + 1.9) * 150;
    for (let i = 0; i < 7; i++) {
      const born = i * 0.6;
      const fall = (run - born) / 1.5;
      if (fall <= 0) continue;
      const sx = W / 2 + Math.sin((born + 1.5) * 1.25 + 1.9) * 150;
      if (fall < 1) g.star(sx, lerp(120, 800, fall * fall * 0.6 + fall * 0.4), 22, GOLD, { rot: t * 4 + i });
      else if (fall < 1.5) g.puff(sx, 812, 20 + (fall - 1) * 40, 1 - (fall - 1) * 2); // it lands on the grass, alone
    }
    const over = b >= 6.4;
    g.image(over ? "pet/surprised" : run > 2 ? "pet/worried" : "pet/playing", px, 770, 210);
    g.chip(`0 ${T.score}`, W - 40, 70, { size: 26, fill: "#fff", align: "right" });
    g.flash(1 - seg(b, 2, 2.4));
    if (over) {
      g.flash(0.4 * seg(b, 6.4, 6.8), "#1d1f44");
      g.telop(T.result, W / 2, 250, 96, { scale: slam(b, 6.4), max: W - 60 });
      g.telop(T.again, W / 2, 345, 40, { fill: "#fff", scale: slam(b, 7), max: W - 60 });
    }
    // and yet: the plan was kept, so the ticket is stamped
    if (b >= 8) {
      ticket(g, W / 2, lerp(-140, 480, ease.back(seg(b, 8, 8.7))), T, { buttons: false, scale: 1.06, stamp: b >= 8.8 ? ease.out(seg(b, 8.8, 9.2)) : 0, stampDraw: seg(b, 8.8, 9.6) });
      if (b >= 9.2) for (let i = 0; i < 6; i++) g.star(W / 2 + Math.cos(i * 1.05 + 0.4) * 250, 480 + Math.sin(i * 1.05 + 0.4) * 100, 14, GOLD, { scale: pop(b, 9.2 + i * 0.1, 0.4), rot: t * 2 + i });
      g.telop(T.playTelop, W / 2, 640, 40, { fill: "#fff", scale: slam(b, 9.3), max: W - 50 });
      if (b >= 9.2) g.image("pet/proud", px, 770 - hop(b, 0) * 8, 210);
    }
  },

  watch(g, b, t, T) {
    g.rays(W / 2, 470, { turn: -t * 0.3, a: "#ffe3ee", b: "#ffd1e0" });
    g.dots("rgba(255,255,255,0.35)", 44, 5, t * 20);
    planRow(g, 110, "15:00", T.pet, false, T.meeting, { scale: pop(b, 0.2, 0.4) });
    // the meeting: a phone, and a mochi of Mochi TV dancing in it
    phone(g, 340, lerp(1300, 450, ease.back(seg(b, 0.8, 1.7))), { scale: 1.25, rot: 0.04, screen: "#ffe9b8" }, () => {
      g.rays(0, 0, { turn: t, a: "#ffe9b8", b: "#ffd98a", r: 300 });
      g.mochi("cuckoo", "win", Math.sin(b * Math.PI) * 14, 96, 150, { ...bob(b, 0, 0.1) });
      for (let i = 0; i < 3; i++) g.heart(-50 + i * 50, -70 - frac(b * 0.5 + i * 0.33) * 50, 9, "#ff6b8b", 1 - frac(b * 0.5 + i * 0.33));
    });
    const asleep = b >= 4.6;
    g.image(asleep ? "pet/sleepy" : "pet/confident", 120, lerp(1250, 720, ease.back(seg(b, 1.2, 2.1))) + (asleep ? Math.sin(b * Math.PI) * 4 : -hop(b, 0.5) * 6), 220);
    g.bubble(T.watchSay, 130, 590, { size: 24, scale: pop(b, 2.4, 0.4) * (1 - seg(b, 4.4, 4.6)), side: 1, max: 280 });
    if (asleep) for (let i = 0; i < 3; i++) {
      const p = frac(b * 0.4 + i * 0.33);
      g.text("Z", 170 + i * 16 + p * 30, 610 - p * 90, 22 + i * 8, { fill: `rgba(90,58,44,${1 - p})` });
    }
    g.telop(T.watchTelop, W / 2, 850, 40, { fill: "#fff", scale: slam(b, 5.6), max: W - 50 });
  },

  loop(g, b, t, T) {
    g.fill("#fdf3df");
    g.dots("rgba(255,255,255,0.5)", 44, 5, t * 10);
    // that night's diary, again
    g.at(W / 2, 110, { scale: slam(b, 0.2), rot: -0.02 }, () => {
      g.rr(-236, -42, 472, 84, 16, PAPER, INK, 5);
      g.rr(-236, -42, 22, 84, 0, "#f6c6d2", INK, 5);
      g.text(T.loopLine, 8, 1, 26, { max: 420, weight: 800 });
    });
    monthGrid(g, 190, T, (day) => (day < 17 ? 0 : pop(b, 1 + (day - 17) * 0.13, 0.3)));
    g.image("pet/angry", 100, 800 + Math.sin(t * 40) * 2, 170);
    g.telop(T.loopTelop, 345, 760, 36, { fill: "#fff", scale: slam(b, 3.2), max: 360 });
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
  diary: (beats) => band(beats, { chords: ["Am", "F", "Am", "G", "F"], drums: "k...h...", bass: 0.35, arp: 0.1, riff: ["0_2_4___", "1_2_3___", "4_2_0___", "1_2_4___", "2_3_4___"], wave: "soft", lead: 0.24 }),
  plan: (beats) => band(beats, { chords: ["C", "F", "G", "C", "F"], drums: "k.h.s.h.", arp: 0.1, riff: ["0-2-4-2-", "4-2-0___"], wave: "p25", lead: 0.22 }),
  noti: (beats) => band(beats, { chords: ["F", "G", "F", "G"], drums: "k.hks.hk", bass: 0.45, arp: 0.08, riff: ["0-0-0-2-", "0-0-0-3-"], wave: "p25", lead: 0.2 }),
  play: (beats) => band(beats, { chords: ["C", "Am", "F", "G", "Am", "F"], drums: "k.hks.hk", arp: 0.12, riff: ["0-2-4-2-", "1-3-4-3-"], wave: "p50", lead: 0.24 }),
  watch: (beats) => band(beats, { chords: ["F", "G", "Am", "G", "F"], drums: "k.h.s.h.", arp: 0.1, riff: ["0-2-4-2-", "4-2-0___"], wave: "p25", lead: 0.22 }),
  loop: (beats) => band(beats, { chords: ["Am", "G", "F"], drums: "k.hks.hk", arp: 0.1, riff: ["0-1-2-3-", "4-3-2-1-"], wave: "p25", lead: 0.2 }),
  end: STUDY_MUSIC.end,
};
const said = (str, pitch = note("G4")) => ({ say: str, pitch });
const LOW = note("C4"); // the retorts are said low and flat
const CARD_CUES = {
  hook: (T) => [[0.2, "bighit", 0.7], [1, "bighit", 0.7], [1.2, said(T.hookBig), 0.5], [2.6, "huh", 0.5], [2.8, said(T.hookSub, LOW), 0.45]],
  diary: (T) => [[0, "night", 0.5], [0.8, "diary", 0.3], [2.05, "bad", 0.55], [2.1, said(T.diaryLines[1], LOW), 0.5], [3.3, "error", 0.4], [4.55, "bighit", 0.5], [4.6, said(T.diaryLines[3], note("A4")), 0.5], [6, "bighit", 0.6], [6.8, "swish", 0.5], [7.6, "bighit", 0.7], [7.7, "star", 0.6]],
  plan: (T) => [[0.1, "bighit", 0.5], ...[0, 1, 2, 3].map((i) => [0.8 + i * 0.55, "pon", 0.4]), [3.8, "select", 0.5], [4.8, "good", 0.5], [4.9, said(T.planSay, note("A4")), 0.5], [6.6, "bighit", 0.6], [6.7, said(T.retort, LOW), 0.5]],
  noti: (T) => [[0.5, "swish", 0.5], [1.2, "hello", 0.6], ...[0, 1, 2].flatMap((i) => [[2.6 + i * 0.8, "pon", 0.5], [2.65 + i * 0.8, said(T.pings[i], note("A4")), 0.45]]), [5.2, "bighit", 0.6]],
  play: (T) => [[0.6, "select", 0.6], [1.6, "go", 0.5], ...[0, 1, 2, 3, 4].map((i) => [3.5 + i * 0.6, "swish", 0.35]), [6.4, "bighit", 0.7], [6.5, "lose", 0.55], [7, said(T.again, LOW), 0.45], [8, "swish", 0.5], [8.8, "bighit", 0.6], [8.9, "star", 0.6], [9.2, "win", 0.5]],
  watch: (T) => [[0.2, "pon", 0.45], [0.8, "swish", 0.4], [1.7, "open", 0.5], [2.4, said(T.watchSay, LOW), 0.5], [4.6, "night", 0.5], [5.6, "bighit", 0.6]],
  loop: (T) => [[0.2, "bighit", 0.6], [0.3, said(T.loopLine, note("A4")), 0.45], ...Array.from({ length: 8 }, (_, i) => [1 + i * 0.26, "select", 0.3]), [3.2, "bighit", 0.6]],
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
  ...Object.fromEntries(["happy", "sleepy", "curious", "excited", "playing", "confident", "sad", "angry", "worried", "surprised", "proud"].map((mood) => [`pet/${mood}`, `assets/${mood}.png`])),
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
