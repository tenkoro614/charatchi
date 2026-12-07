// "MY 4 AM MORNING ROUTINE": a self-improvement video from the channel "Rocket's Mindset". Told the way every
// high-achiever's morning routine is: a time stamp on every shot in thin white type, slow-motion B-roll, soft piano over
// a lo-fi beat, quotes in thin letters, a habit tracker, buzzwords, a cold shower, a gratitude journal and a three-minute
// block of "deep work". Rocket Mochi wakes before the alarm, does all of it, checks every box, is "100% optimized" by
// 6:30... and at 7:00, the very moment the day begins, falls asleep standing up. "Rest is also productivity."
// Slow: 120 BPM, long held shots that push in, soft dips instead of cuts; only the habit tracker runs fast (a check on
// every beat), and the one big moment is the music stopping at 7:00.
//   node scripts/make-show-video.mjs rocket-mindset ja
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop } from "./stage.js";
import { frac, hop, within, clock, plant, ctaScene, band, shifted, makeShow } from "./trip.js";
import { note } from "../sound.js";

const BPM = 120; // a beat is half a second: everything here takes its time
const HERO = "rocket";
const BIRD = "cuckoo"; // lives in the clock on the wall
const THIN = "'Hiragino Sans', 'Helvetica Neue', 'Noto Sans JP', sans-serif";
const CREAM = "#fbf3e6";

const TEXT = {
  ja: {
    channel: "ロケットの いしき たかい チャンネル",
    title: "【4じ おき】\nモーニング ルーティン", titleSub: "（じんせい かわりました）", am: "AM",
    lWake: "おきる", lBed: "ベッドメイク", lShower: "つめたい シャワー", lJournal: "かんしゃ ジャーナル", lQuote: "マインドセット",
    lDeep: "ディープワーク 3ぷん", lTrack: "しゅうかん トラッカー", lReady: "じゅんび かんりょう", lSeven: "いちにちの はじまり",
    wake1: "めざましより さきに おきる。", wake2: "まいにち。かならず。", awake: "（3じはんから おきてた）", cuckoo: "カッコー",
    bedQ: "ベッドを ととのえる。\nそれが きょう さいしょの しょうり。", gap: "ずれ 0.0 ミリ", slow: "0.25x",
    shower1: "つめたい みずが\nこころを きたえる。", splash: "バシャッ", brr: "ガタガタ", alive: "いきてる って かんじ。",
    jHead: "きょう かんしゃ する こと", jList: ["1. 4じ", "2. きりつ", "3. 4じの じぶん"], me: "じぶん", journalSub: "かくと、ほんとうに なる。",
    quote: "きりつ\n＞ やるき", quoteBy: "— ロケットもち（5:00）",
    deepSub: "3ぷんかんの かんぜん しゅうちゅう。", buzz: ["コミット", "アジェンダ", "エビデンス", "シナジー", "10ばい", "グロース マインドセット"],
    lapse: "x45", done: "かんりょう", sticker: "10ばい",
    habits: ["4じに おきる", "ベッドメイク", "つめたい シャワー", "かんしゃ ジャーナル", "マインドセット", "ディープワーク", "グリーン スムージー", "ほんを 1ページ", "せいこうを イメージ"],
    progress: "たっせいりつ", optimized: "さいてきか\nかんりょう",
    ready: ["さいてきか。", "しゅうちゅう。", "むてき。"], readySub: "いちにちを むかえる じゅんびは かんぺき。", startsAt: "いちにちは 7じから。",
    now: "さあ、いちにちの はじまりだ。", zzz: "Z", start: "10. いちにちを はじめる",
    rest: "やすむ ことも\nせいちょうの いちぶ です。", tomorrow: "また あした、4じに。",
    ctaLine: "しゅうかん 10：むりょうで あそぶ", next: "つぎは 3じ おきの ルーティン",
  },
  en: {
    channel: "Rocket's Mindset",
    title: "MY 4 AM\nMORNING ROUTINE", titleSub: "(it changed my life)", am: "AM",
    lWake: "WAKE UP", lBed: "MAKE THE BED", lShower: "COLD SHOWER", lJournal: "GRATITUDE JOURNAL", lQuote: "MINDSET",
    lDeep: "DEEP WORK · 3 MIN", lTrack: "HABIT TRACKER", lReady: "READY", lSeven: "THE DAY BEGINS",
    wake1: "I wake up BEFORE my alarm.", wake2: "Every. Single. Day.", awake: "(up since 3:30)", cuckoo: "cuckoo",
    bedQ: "Make your bed.\nWin your first battle.", gap: "error: 0.0 mm", slow: "0.25x",
    shower1: "Cold water\nbuilds DISCIPLINE.", splash: "SPLASH", brr: "brrr", alive: "I feel so ALIVE.",
    jHead: "Today I am grateful for:", jList: ["1. 4 AM", "2. Discipline", "3. Me, at 4 AM"], me: "me", journalSub: "Write it down. Make it REAL.",
    quote: "Discipline\n> Motivation", quoteBy: "— Rocket Mochi, 5:00 AM",
    deepSub: "Three minutes. Total FOCUS.", buzz: ["synergy", "10x", "growth mindset", "leverage", "deliverables", "KPI"],
    lapse: "x45", done: "DONE", sticker: "10x",
    habits: ["Wake at 4:00", "Make the bed", "Cold shower", "Gratitude journal", "Mindset", "Deep work", "Green smoothie", "Read 1 page", "Visualize success"],
    progress: "PROGRESS", optimized: "100%\nOPTIMIZED",
    ready: ["Optimized.", "Focused.", "Unstoppable."], readySub: "Now I'm ready for the day.", startsAt: "The day starts at 7.",
    now: "And the day starts... NOW.", zzz: "Z", start: "10. Start the day",
    rest: "Rest is also\nproductivity.", tomorrow: "See you tomorrow. 4 AM.",
    ctaLine: "Habit #10: play. It's FREE.", next: "Next: my 3 AM routine",
  },
};

// ------------------------------------------------------------------ type and furniture

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** Two colours mixed, `p` of the way from a to b. */
const mixc = (a, b, p) => {
  const A = hex(a);
  const B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(p)))).join(",")})`;
};

/** Thin letters, the genre's own: no rim, no edge, only a soft shadow. */
function thin(g, str, x, y, size, { fill = "#fff", weight = 300, max = W - 80, align = "center", alpha = 1, shadow = 0.5, spacing = 0, leading = 1.28, dy = 0 } = {}) {
  if (alpha <= 0) return;
  const c = g.c;
  const lines = String(str).split("\n");
  c.save();
  c.font = `${weight} ${size}px ${THIN}`;
  if (spacing) c.letterSpacing = `${spacing}px`;
  const widest = Math.max(...lines.map((line) => c.measureText(line).width));
  const s = widest > max ? (size * max) / widest : size;
  c.font = `${weight} ${s}px ${THIN}`;
  c.globalAlpha *= clamp(alpha);
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillStyle = fill;
  if (shadow) {
    c.shadowColor = `rgba(40,25,20,${shadow})`;
    c.shadowBlur = 10;
    c.shadowOffsetY = 2;
  }
  lines.forEach((line, i) => c.fillText(line, x, y + dy + (i - (lines.length - 1) / 2) * s * leading));
  c.restore();
}

/** How a line of the video arrives: it fades in and rises a little. 0…1, and the rise in pixels. */
const arrive = (b, at, len = 0.8) => ({ alpha: seg(b, at, at + len), dy: 14 * (1 - ease.out(seg(b, at, at + len))) });
/** A line that comes at `from` and goes at `to`. */
const during = (b, from, to, len = 0.6) => ({ alpha: seg(b, from, from + len) * (1 - seg(b, to - 0.4, to)), dy: 12 * (1 - ease.out(seg(b, from, from + len))) });

/**
 * What every shot has: a soft shade at the top and the bottom, the time stamp, what this part of the routine is, and
 * the subtitle of what Rocket is telling us. `minutes` is minutes after midnight.
 */
function furniture(g, s, minutes, label, sub = null, { appear = 0, labelAt = 0.2 } = {}) {
  const c = g.c;
  const top = c.createLinearGradient(0, 130, 0, 330);
  top.addColorStop(0, "rgba(30,22,26,0.42)");
  top.addColorStop(1, "rgba(30,22,26,0)");
  c.fillStyle = top;
  c.fillRect(0, 130, W, 200);
  const foot = c.createLinearGradient(0, 760, 0, 900);
  foot.addColorStop(0, "rgba(30,22,26,0)");
  foot.addColorStop(1, "rgba(30,22,26,0.4)");
  c.fillStyle = foot;
  c.fillRect(0, 760, W, 140);
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  const time = `${h}:${String(m).padStart(2, "0")}`;
  const k = appear <= 0 ? 1 : seg(s.b, 0, appear);
  thin(g, time, W / 2 - 18, 214, 74, { weight: 200, alpha: k });
  c.save();
  c.font = `200 74px ${THIN}`;
  const wide = c.measureText(time).width;
  c.restore();
  thin(g, s.T.am, W / 2 - 18 + wide / 2 + 10, 226, 26, { weight: 400, align: "left", alpha: k });
  if (label) {
    const l = arrive(s.b, labelAt, 0.6);
    thin(g, s.T[label], W / 2, 274, 20, { weight: 600, spacing: 5, alpha: l.alpha, max: W - 120 });
    c.save();
    c.globalAlpha = l.alpha * 0.8;
    g.line(W / 2 - 150, 296, W / 2 + 150, 296, "#fff", 1.5);
    c.restore();
  }
  if (sub) {
    const [str, from, to] = sub;
    const d = during(s.b, from, to, 0.5);
    thin(g, str, W / 2, 836, 26, { weight: 600, alpha: d.alpha, max: W - 70, shadow: 0.85 });
  }
}

/** The camera never cuts hard: every shot slowly pushes in on (x, y). */
function push(g, b, rate, x, y, draw) {
  g.at(x, y, { scale: 1 + rate * b }, () => g.at(-x, -y, {}, draw));
}
/** A dip through cream at a cut, where another channel would blink. */
const dip = (g, b) => g.flash(0.7 * (1 - seg(b, 0, 0.8)), CREAM);

/** A soft dark band behind a line of thin type that sits over a busy room. */
function veil(g, y, h, alpha = 0.5, rgb = "24,20,36") {
  if (alpha <= 0) return;
  const c = g.c;
  const grad = c.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  grad.addColorStop(0, `rgba(${rgb},0)`);
  grad.addColorStop(0.22, `rgba(${rgb},${alpha.toFixed(3)})`);
  grad.addColorStop(0.78, `rgba(${rgb},${alpha.toFixed(3)})`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = grad;
  c.fillRect(0, y - h / 2, W, h);
}

/** Film grain and warmth, over every shot of the routine. */
function finish(g, s, scene) {
  if (scene.id === "cta") return;
  const c = g.c;
  const frame = Math.floor(s.t * 12);
  c.save();
  for (let i = 0; i < 70; i++) {
    c.fillStyle = i % 2 ? "rgba(255,255,255,0.07)" : "rgba(60,40,30,0.07)";
    c.fillRect(rnd(frame * 3.7 + i) * W, rnd(frame * 1.9 + i * 2.3) * H, 2 + rnd(i) * 2, 2 + rnd(i + 1) * 2);
  }
  c.globalAlpha = 0.06;
  c.fillStyle = "#ffb36b";
  c.fillRect(0, 0, W, H);
  c.restore();
}

// ------------------------------------------------------------------ costumes

const fins = (g, { mid }) => {
  for (const side of [-1, 1]) {
    g.path([[mid + side * 62, 174], [mid + side * 92, 228], [mid + side * 86, 234], [mid + side * 58, 216]]);
    g.paint("#e8545f", INK, 4);
  }
};
/** Ice on the fins after the cold shower: `k` 0…1 how much. */
const icicles = (k) => (g, { mid }) => {
  if (k <= 0) return;
  for (const side of [-1, 1]) {
    for (const [dx, len] of [[70, 16], [80, 24], [88, 13]]) {
      g.path([[mid + side * dx - 5, 226], [mid + side * dx + 5, 226], [mid + side * dx, 226 + len * k]]);
      g.paint("#cfefff", "#7fb6d9", 2.5);
    }
  }
  for (let i = 0; i < 4; i++) g.oval(mid - 30 + i * 20, 46 + (i % 2) * 6, 8 * k, 5 * k, "#eaf8ff", "#9cc9e3", 2);
};
/** Eyes shut, and the bubble every cartoon sleeper blows: `bubble` its size, 0 for none. */
const asleep = (shut, bubble) => (g, { mid }) => {
  if (shut > 0) {
    for (const side of [-1, 1]) {
      g.oval(mid + side * 29, 109, 13, 13 * shut, "#fcefe5", null, 0);
      g.c.beginPath();
      g.c.arc(mid + side * 29, 104, 10, Math.PI * 0.2, Math.PI * 0.8);
      g.paint(null, INK, 4 * shut);
    }
  }
  if (bubble > 0) {
    g.oval(mid + 10 + bubble * 0.8, 128, bubble, bubble * 0.92, "rgba(200,236,255,0.55)", "#7fb6d9", 3);
    g.oval(mid + 10 + bubble * 0.5, 128 - bubble * 0.4, bubble * 0.22, bubble * 0.15, "rgba(255,255,255,0.9)", null, 0);
  }
};

// ------------------------------------------------------------------ props

/** The cuckoo clock on the wall: `hours` on its face, and its bird `out` 0…1 of the way out of its door. */
function cuckooClock(g, s, x, y, hours, out = 0) {
  const swing = 0.32 * Math.sin(Math.PI * s.t * 2);
  g.at(x, y + 70, { rot: swing }, () => {
    g.line(0, 0, 0, 74, "#8a5a3a", 3);
    g.oval(0, 80, 9, 9, "#f2b632", INK, 3);
  });
  for (const dx of [-14, 14]) {
    g.line(x + dx, y + 66, x + dx, y + 120 + (dx > 0 ? 14 : 0), INK, 2);
    g.rr(x + dx - 5, y + 120 + (dx > 0 ? 14 : 0), 10, 22, 4, "#6b4a32", INK, 2.5);
  }
  g.path([[x - 52, y - 28], [x, y - 66], [x + 52, y - 28]]);
  g.paint("#7a4e30", INK, 4);
  g.rr(x - 40, y - 34, 80, 104, 8, "#a8714a", INK, 4);
  clock(g, x, y, 22, hours);
  g.rr(x - 12, y + 34, 24, 26, 4, "#3a2618", INK, 3);
  if (out > 0) {
    g.at(x, y + 60, { scale: out }, () => {
      g.line(0, -4, 0, 16, INK, 3);
      g.mochi(BIRD, "win", 0, 8, 54, {});
    });
  }
}

/** A framed photo of Rocket: the vision board of one. */
function framed(g, x, y, w, h) {
  g.rr(x - w / 2, y - h / 2, w, h, 4, "#fffdf6", INK, 3.5);
  g.rr(x - w / 2 + 7, y - h / 2 + 7, w - 14, h - 14, 2, "#f6d6b8", null, 0);
  g.mochi(HERO, "win", x, y + h / 2 - 8, h - 22, { wear: fins });
}

/**
 * The flat: a wall, a window on the day, the cuckoo clock and a photo. `light` is how far the morning is: 0 the night,
 * 0.5 the dawn, 1 the day.
 */
function flat(g, s, light, { hours = 4, out = 0 } = {}) {
  const c = g.c;
  g.sky(mixc("#4a4a68", "#efe4d6", light), mixc("#3c3c58", "#e4d4c0", light), 760);
  c.fillStyle = mixc("#2e2a3a", "#d6b48c", light);
  c.fillRect(0, 760, W, H - 760);
  g.line(0, 760, W, 760, "rgba(60,40,30,0.5)", 3);
  for (let i = 0; i < 6; i++) g.line(i * 110 - 20, 760, i * 150 - 120, H, "rgba(60,40,30,0.12)", 3);
  // the window
  const top = light < 0.5 ? mixc("#141a36", "#f29a7a", light * 2) : mixc("#f29a7a", "#7fc4f2", (light - 0.5) * 2);
  const bottom = light < 0.5 ? mixc("#2c2f5a", "#ffd7a0", light * 2) : mixc("#ffd7a0", "#dff3ff", (light - 0.5) * 2);
  g.rr(54, 310, 160, 236, 6, "#fffaf2", INK, 4);
  c.save();
  c.beginPath();
  c.rect(66, 322, 136, 212);
  c.clip();
  const sky = c.createLinearGradient(0, 322, 0, 534);
  sky.addColorStop(0, top);
  sky.addColorStop(1, bottom);
  c.fillStyle = sky;
  c.fillRect(66, 322, 136, 212);
  for (let i = 0; i < 9; i++) g.oval(70 + rnd(i) * 128, 330 + rnd(i + 9) * 150, 2, 2, `rgba(255,255,255,${(0.8 * (1 - light * 2.5) * (0.5 + 0.5 * hop(s.t, rnd(i)))).toFixed(2)})`, null, 0);
  g.oval(150, lerp(560, 380, light), 26, 26, "#fff3b0", null, 0);
  c.fillStyle = mixc("#1e2038", "#9fb39a", light);
  g.path([[66, 534], [66, 490], [100, 470], [140, 492], [180, 462], [202, 480], [202, 534]]);
  c.fill();
  c.restore();
  g.line(134, 312, 134, 544, INK, 4);
  g.line(56, 428, 212, 428, INK, 4);
  g.rr(40, 540, 188, 14, 5, "#fffaf2", INK, 3.5);
  if (light > 0.45) {
    c.save();
    c.globalAlpha = 0.28 * seg(light, 0.45, 1);
    g.path([[66, 760], [202, 760], [330, 900], [150, 900]]);
    g.paint("#fff0c8", null, 0);
    c.restore();
  }
  framed(g, 270, 380, 62, 76);
  cuckooClock(g, s, 430, 404, hours, out);
  plant(g, 486, 800, 0.05 * Math.sin(s.t * 1.3));
}

/** The night over a room, and the warm lamp that keeps it from being black. */
function night(g, light, lamp = 0) {
  g.flash((1 - light) * 0.34, "#1b2040");
  if (lamp > 0) {
    const c = g.c;
    c.save();
    c.globalCompositeOperation = "lighter";
    for (const [r, a] of [[120, 0.05], [80, 0.07], [46, 0.09]]) g.oval(70, 640, r, r, `rgba(255,190,110,${(a * lamp).toFixed(3)})`, null, 0);
    c.restore();
  }
}

function bedside(g) {
  g.path([[40, 620], [100, 620], [112, 670], [28, 670]]);
  g.paint("#ffd98a", INK, 4);
  g.line(70, 670, 70, 724, INK, 5);
  g.rr(20, 722, 100, 90, 8, "#b98b5e", INK, 4);
}

/** The bed, seen from its foot: `made` 0…1 how flat and neat its blanket is. Rocket (draw) sits in it. */
function bed(g, made, draw) {
  g.rr(130, 590, 300, 130, 26, "#c9b39a", INK, 4);
  g.rr(150, 640, 110, 44, 18, "#fffdf6", INK, 3.5);
  g.rr(290, 640, 110, 44, 18, "#fffdf6", INK, 3.5);
  draw?.();
  const c = g.c;
  const ruck = (1 - made) * 22;
  c.beginPath();
  c.moveTo(108, 740);
  for (let i = 0; i <= 8; i++) c.lineTo(108 + i * 43, 726 - Math.sin(i * 1.7) * ruck);
  c.lineTo(452, 830);
  c.lineTo(108, 830);
  c.closePath();
  g.paint("#f3ece2", INK, 4);
  g.line(116, 770, 444, 770, "rgba(90,58,44,0.25)", 3);
  g.rr(96, 826, 368, 22, 8, "#b0957a", INK, 3.5);
}

/** A cup, from the side. */
function cup(g, x, y, s = 1, fill = "#fffdf6") {
  g.at(x, y, { scale: s }, () => {
    g.rr(-14, -20, 28, 30, 6, fill, INK, 3);
    g.c.beginPath();
    g.c.arc(15, -6, 7, -Math.PI / 2, Math.PI / 2);
    g.paint(null, INK, 3);
  });
}

/** A check mark, drawn by a pen: `p` 0…1 how much of it. */
function tick(g, x, y, size, p, color = "#5fb87a", lw = 6) {
  if (p <= 0) return;
  const a = [x - size * 0.5, y];
  const b = [x - size * 0.12, y + size * 0.38];
  const d = [x + size * 0.55, y - size * 0.45];
  const first = clamp(p * 2.2);
  const second = clamp(p * 2.2 - 1);
  g.line(a[0], a[1], lerp(a[0], b[0], first), lerp(a[1], b[1], first), color, lw);
  if (second > 0) g.line(b[0], b[1], lerp(b[0], d[0], second), lerp(b[1], d[1], second), color, lw);
}

// ------------------------------------------------------------------ the scenes

const MIN = (h, m) => h * 60 + m;
const ROCK = { x: 270, h: 300 };

/** 4:00. Awake before the alarm. The thumbnail: the title, Rocket in bed, the dark room. */
const wake = {
  id: "wake", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    const calls = [2, 2.5, 3, 3.5];
    const out = Math.max(0, ...calls.map((at) => Math.sin(Math.PI * seg(b, at, at + 0.45))));
    push(g, b, 0.012, 270, 700, () => {
      flat(g, s, 0.06, { hours: 4, out });
      bedside(g);
      bed(g, 0, () => g.mochi(HERO, b < 2 ? "idle" : "attack", ROCK.x, 790, ROCK.h, { wear: fins, sy: 1 - 0.01 + 0.02 * hop(b / 2), sx: 1 + 0.01 - 0.02 * hop(b / 2) }));
      night(g, 0.06, 1);
    });
    calls.forEach((at, i) => within(b, at, at + 0.5) && g.chip(T.cuckoo, 352, 372 - (i % 2) * 8, { size: 18, align: "center", fill: "#fffdf6", scale: pop(b, at, 0.2) }));
    // the title, there from the very first frame
    const fade = 1 - seg(b, 5.4, 6.2);
    veil(g, 410, 200, 0.55 * Math.max(fade, seg(b, 6, 6.5)));
    thin(g, T.title, W / 2, 380, s.lang === "ja" ? 44 : 50, { weight: 300, alpha: fade, max: W - 70, shadow: 0.8 });
    thin(g, T.titleSub, W / 2, 462, 22, { weight: 400, alpha: fade, shadow: 0.8 });
    const a = arrive(b, 6, 0.5);
    thin(g, T.awake, W / 2, 420, 24, { weight: 500, alpha: a.alpha, dy: a.dy, shadow: 0.8 });
    furniture(g, s, MIN(4, 0), "lWake", null, { labelAt: -1 });
    const sub = b < 4.7 ? [T.wake1, 0.6, 4.7] : [T.wake2, 5, 8.6];
    subtitle(g, s, sub);
  },
};

/** The subtitle line, for the shots that draw their own furniture first. */
function subtitle(g, s, [str, from, to]) {
  const d = during(s.b, from, to, 0.5);
  thin(g, str, W / 2, 836, 26, { weight: 600, alpha: d.alpha, max: W - 70, shadow: 0.85 });
}

/** 4:01. The blanket comes down in slow motion, perfectly. */
const bedScene = {
  id: "bed", beats: 6,
  draw(g, s) {
    const { b, T } = s;
    const land = ease.inOut(seg(b, 0, 4));
    push(g, b, 0.015, 280, 700, () => {
      flat(g, s, 0.1, { hours: 4.02 });
      bed(g, land > 0.98 ? 1 : 0.4, null);
      // the blanket, floating down at a quarter of the speed of life
      if (land < 0.99) {
        const c = g.c;
        const y = lerp(470, 726, land);
        const wave = (1 - land) * 26;
        c.beginPath();
        c.moveTo(108, y);
        for (let i = 0; i <= 8; i++) c.lineTo(108 + i * 43, y - Math.sin(i * 0.9 + s.t * 2.2) * wave);
        c.lineTo(452, y + 70 + (1 - land) * 20);
        for (let i = 8; i >= 0; i--) c.lineTo(108 + i * 43, y + 70 + Math.sin(i * 0.9 + s.t * 2.2 + 1) * wave * 0.7);
        c.closePath();
        g.paint("#f3ece2", INK, 4);
      } else {
        for (const [x, y] of [[112, 736], [448, 736]]) g.star(x, y, 14, "#fff3a8", { scale: pop(b, 4, 0.4), rot: s.t });
      }
      const pose = b < 4 ? "attack" : "win";
      g.mochi(HERO, pose, 96, 900, 220, { wear: fins, sy: 1 - 0.01 + 0.02 * hop(b / 2) });
      night(g, 0.1, 1);
    });
    g.chip(T.slow, 452, 330, { size: 18, align: "right", fill: "rgba(255,255,255,0.85)" });
    const q = arrive(b, 0.4, 1);
    veil(g, 400, 150, 0.5 * q.alpha);
    thin(g, T.bedQ, W / 2, 400, s.lang === "ja" ? 30 : 38, { weight: 300, alpha: q.alpha, dy: q.dy, max: W - 70, shadow: 0.8 });
    if (b >= 4.3) g.chip(T.gap, 270, 690, { size: 20, align: "center", fill: "#fff3c4", scale: pop(b, 4.3, 0.4) });
    furniture(g, s, MIN(4, 1), "lBed");
    dip(g, b);
  },
};

/** 4:05. Cold water, slowly. */
const shower = {
  id: "shower", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const on = b >= 2;
    const shiver = on ? Math.sin(s.t * 60) * 4 * (1 - seg(b, 6.5, 8) * 0.5) : 0;
    push(g, b, 0.012, 270, 640, () => {
      g.fill("#d9eef0");
      c.strokeStyle = "rgba(120,160,170,0.35)";
      c.lineWidth = 2;
      for (let x = 0; x <= W; x += 60) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, 860);
        c.stroke();
      }
      for (let y = 0; y <= 860; y += 60) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(W, y);
        c.stroke();
      }
      c.fillStyle = "#b9d3d6";
      c.fillRect(0, 860, W, 100);
      g.line(0, 860, W, 860, INK, 4);
      // the shower head, and its pipe
      g.line(420, 120, 420, 330, "#aab4c2", 12);
      g.line(420, 330, 330, 360, "#aab4c2", 12);
      g.path([[290, 360], [370, 360], [360, 392], [300, 392]]);
      g.paint("#cfd6df", INK, 4);
      g.oval(480, 600, 18, 18, "#cfd6df", INK, 4);
      g.line(480, 600, 498, 590, INK, 4);
      // water: in slow motion, so it falls slowly
      if (on) {
        for (let i = 0; i < 34; i++) {
          const p = frac(s.t * 0.55 + rnd(i));
          const x = 300 + rnd(i + 40) * 60 + (rnd(i + 80) - 0.5) * p * 220;
          g.oval(x, 396 + p * 440, 4, 9, "rgba(140,205,255,0.85)", "#5fa4d6", 2);
        }
      }
      // a slow-motion ghost of the shiver, then Rocket
      if (on) g.mochi(HERO, "hurt", ROCK.x - shiver * 3, 846, ROCK.h, { wear: fins, alpha: 0.25 });
      g.mochi(HERO, on ? "hurt" : "attack", ROCK.x + shiver, 846, ROCK.h, { wear: [fins, icicles(seg(b, 3, 5.5))] });
      if (on) {
        const p = seg(b, 2, 3.2);
        for (let i = 0; i < 14; i++) {
          const a = Math.PI + (i / 13) * Math.PI;
          const r = 30 + ease.out(p) * 170;
          g.oval(ROCK.x + Math.cos(a) * r, 560 + Math.sin(a) * r * 0.7 + p * p * 120, 9 * (1 - p), 12 * (1 - p), "rgba(140,205,255,0.9)", "#5fa4d6", 2);
        }
      }
    });
    if (on) g.flash(0.55 * (1 - seg(b, 2, 2.7)), "#bfe8ff");
    const q = during(b, 0.3, 2.1, 0.6);
    thin(g, T.shower1, W / 2, 470, 40, { weight: 300, alpha: q.alpha, dy: q.dy, fill: "#2f4d5a", shadow: 0 });
    if (within(b, 2, 3.4)) g.telop(T.splash, W / 2, 470, 70, { fill: "#8fd3ff", scale: pop(b, 2, 0.3), max: 380, rot: -0.06 });
    [3.2, 3.9, 4.6, 5.3].forEach((at, i) => within(b, at, at + 0.7) && g.chip(T.brr, i % 2 ? 404 : 120, 620 - (i % 2) * 40, { size: 22, align: "center", fill: "#eaf8ff", scale: pop(b, at, 0.2) }));
    const secs = Math.floor(clamp((b - 2) * 0.5, 0, 9));
    g.chip(`00:0${secs} / 03:00`, 40, 340, { size: 18, fill: "rgba(255,255,255,0.9)" });
    furniture(g, s, MIN(4, 5), "lShower", [T.alive, 5.2, 8.4]);
    dip(g, b);
  },
};

/** 4:30. Three things to be grateful for. */
const journal = {
  id: "journal", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const lines = [T.jHead, ...T.jList];
    const times = [0.4, 2, 3.4, 4.8];
    const writing = times.findLastIndex((at) => b >= at);
    push(g, b, 0.012, 270, 700, () => {
      g.sky("#6b5a64", "#a58b7e", 620);
      // string lights
      c.beginPath();
      c.moveTo(0, 330);
      c.quadraticCurveTo(270, 420, W, 330);
      g.paint(null, "rgba(60,40,30,0.5)", 2);
      for (let i = 0; i < 9; i++) {
        const x = 30 + i * 60;
        const y = 330 + Math.sin((x / W) * Math.PI) * 45;
        g.oval(x, y + 8, 7, 9, `rgba(255,214,140,${(0.6 + 0.4 * hop(s.t * 0.7, i * 0.3)).toFixed(2)})`, null, 0);
      }
      g.mochi(HERO, "attack", ROCK.x, 700, 270, { wear: fins, rot: 0.03 * Math.sin(s.t * 9) * (writing >= 0 ? 1 : 0) });
      c.fillStyle = "#b98b5e";
      c.fillRect(0, 600, W, H - 600);
      g.line(0, 600, W, 600, INK, 4);
      // the notebook
      g.rr(56, 612, 208, 206, 8, "#fffaf0", INK, 4);
      g.rr(266, 612, 208, 206, 8, "#fffaf0", INK, 4);
      for (let y = 650; y < 810; y += 34) g.line(70, y + 14, 252, y + 14, "rgba(120,150,200,0.3)", 1.5);
      for (let i = 0; i < 6; i++) g.oval(265, 630 + i * 32, 5, 5, "#aab4c2", INK, 2);
      lines.forEach((line, i) => {
        const p = seg(b, times[i], times[i] + 1.1);
        if (p <= 0) return;
        const y = i === 0 ? 646 : 650 + i * 40;
        c.save();
        c.beginPath();
        c.rect(66, y - 22, 190 * p, 44);
        c.clip();
        g.text(line, 72, y, i === 0 ? 16 : 24, { fill: "#4a3a6a", align: "left", weight: 700, max: 184 });
        c.restore();
      });
      // the other page: a sticker of the one being thanked
      g.mochi(HERO, "win", 372, 790, 96, { wear: fins, rot: 0.05 * Math.sin(s.t * 2) });
      for (const [x, y] of [[310, 650], [436, 680], [300, 760]]) g.heart(x, y, 9, "#ff9fb8", pop(b, 5.5, 0.4));
      if (b >= 5.5) {
        g.text(T.me, 400, 650, 20, { fill: "#e8545f", weight: 700, max: 80 });
        g.line(388, 666, 380, 694, "#e8545f", 3);
      }
      // the pen, where the writing is
      if (writing >= 0 && b < times[writing] + 1.2) {
        const p = seg(b, times[writing], times[writing] + 1.1);
        const y = writing === 0 ? 646 : 650 + writing * 40;
        g.at(72 + 184 * p, y - 6 + Math.sin(s.t * 40) * 3, { rot: 0.5 }, () => {
          g.rr(-5, -70, 10, 70, 4, "#2e2a33", INK, 2.5);
          g.path([[-5, 0], [5, 0], [0, 10]]);
          g.paint("#f2b632", INK, 2);
        });
      }
      // a latte with a heart in it
      g.oval(470, 880, 40, 30, "#fffdf6", INK, 4);
      g.oval(470, 880, 30, 22, "#c99a6a", null, 0);
      g.heart(470, 880, 10, "#fff3e6", 1);
    });
    furniture(g, s, MIN(4, 30), "lJournal", [T.journalSub, 6, 8.6]);
    dip(g, b);
  },
};

/** 5:00. A quote, over mountains, by the person in the video. */
const quote = {
  id: "quote", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    push(g, b, 0.014, 270, 600, () => {
      g.sky("#f1c9b8", "#cfdcdc", 780);
      g.oval(300, lerp(640, 590, seg(b, 0, 8)), 60, 60, "rgba(255,240,200,0.85)", null, 0);
      for (const [base, amp, fill, k] of [[560, 90, "#b7c4c2", 1], [620, 70, "#94a8a6", 2], [690, 50, "#72898a", 3]]) {
        c.beginPath();
        c.moveTo(0, 790);
        for (let x = 0; x <= W; x += 18) c.lineTo(x, base - amp * Math.abs(Math.sin(x / (110 + k * 30) + k)) - 20 * Math.sin(x / 37 + k));
        c.lineTo(W, 790);
        c.closePath();
        c.fillStyle = fill;
        c.fill();
      }
      for (let i = 0; i < 3; i++) {
        c.fillStyle = "rgba(255,255,255,0.25)";
        c.fillRect(((s.t * 18 * (i + 1) + i * 160) % (W + 300)) - 300, 610 + i * 40, 300, 16);
      }
      // the lake, and Rocket on its rock, facing the sun
      c.fillStyle = "#9db8c0";
      c.fillRect(0, 780, W, H - 780);
      for (let i = 0; i < 5; i++) g.line(60 + i * 90, 820 + i * 22, 140 + i * 90, 820 + i * 22, "rgba(255,255,255,0.4)", 2);
      g.oval(330, 786, 60, 16, "#7a7069", INK, 3);
      g.mochi(HERO, "back-idle", 330, 776, 96, { wear: fins });
      g.mochi(HERO, "back-idle", 330, 798, 96, { wear: fins, sy: -0.6, alpha: 0.25 });
      for (let i = 0; i < 3; i++) {
        const x = ((s.t * 26 + i * 70) % 620) - 40;
        const y = 520 - i * 22 + Math.sin(s.t * 3 + i) * 6;
        const flap = 6 * Math.sin(s.t * 8 + i);
        c.beginPath();
        c.moveTo(x - 10, y - flap);
        c.lineTo(x, y);
        c.lineTo(x + 10, y - flap);
        g.paint(null, "#5a5a6a", 2.5);
      }
    });
    const q = arrive(b, 0.5, 1.4);
    thin(g, T.quote, W / 2, 420, 58, { weight: 300, alpha: q.alpha, dy: q.dy, max: W - 80, fill: "#3a4850", shadow: 0 });
    const by = arrive(b, 3, 1);
    thin(g, T.quoteBy, W / 2, 530, 20, { weight: 400, alpha: by.alpha, dy: by.dy, fill: "#3a4850", shadow: 0 });
    furniture(g, s, MIN(5, 0), "lQuote");
    dip(g, b);
  },
};

/** 5:30 to 5:33. Deep work, in a time-lapse: three minutes, six buzzwords, seven coffees. */
const deep = {
  id: "deep", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const k = seg(b, 0.5, 7);
    push(g, b, 0.01, 270, 640, () => {
      g.sky("#efe4d6", "#e2d2be", 700);
      // the sun's patch on the wall, racing across it
      c.save();
      c.globalAlpha = 0.35;
      const sx = lerp(-160, 560, k);
      g.path([[sx, 330], [sx + 120, 330], [sx + 60, 620], [sx - 60, 620]]);
      g.paint("#fff0c8", null, 0);
      c.restore();
      framed(g, 90, 420, 56, 70);
      // Rocket, too fast to be in one place
      for (let i = 0; i < 2; i++) g.mochi(HERO, "attack", ROCK.x + (rnd(Math.floor(s.t * 12) + i * 7) - 0.5) * 40, 720, 290, { wear: [fins, "band"], alpha: 0.28 });
      g.mochi(HERO, "attack", ROCK.x, 720, 290, { wear: [fins, "band"], rot: (rnd(Math.floor(s.t * 12)) - 0.5) * 0.08 });
      c.fillStyle = "#c99a6a";
      c.fillRect(0, 700, W, H - 700);
      g.line(0, 700, W, 700, INK, 4);
      // the laptop, from behind, with its stickers
      g.rr(160, 560, 220, 146, 10, "#d7dbe0", INK, 4);
      g.oval(270, 630, 14, 14, "#fffdf6", "#aab4c2", 3);
      g.mochi(HERO, "win", 212, 690, 50, { wear: fins });
      g.at(334, 598, { rot: 0.15 }, () => {
        g.rr(-26, -14, 52, 28, 6, "#ffe14d", INK, 2.5);
        g.text(T.sticker, 0, 1, 16, { max: 46 });
      });
      g.rr(140, 704, 260, 14, 6, "#b9c0c8", INK, 3);
      // the coffees: one more every beat
      const cups = Math.min(7, Math.floor(b));
      for (let i = 0; i < cups; i++) cup(g, i < 4 ? 40 + i * 30 : 420 + (i - 4) * 32, 760 - (i % 2) * 6, 1.1);
    });
    // the clock of the block, three minutes in four seconds
    const left = Math.round(180 * (1 - k));
    if (b < 7) thin(g, `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`, W / 2, 360, 60, { weight: 200, shadow: 0.6 });
    g.at(446, 360, {}, () => {
      g.rr(-38, -17, 76, 34, 17, "rgba(30,22,26,0.6)", null, 0);
      for (const dx of [-26, -14]) {
        g.path([[dx, -8], [dx + 11, 0], [dx, 8]]);
        g.paint("#fff", null, 0);
      }
      g.text(T.lapse, 14, 1, 17, { fill: "#fff", max: 40 });
    });
    const SPOTS = [[140, 450], [380, 430], [130, 530], [370, 510], [150, 610], [360, 600]];
    T.buzz.forEach((word, i) => {
      const at = 1 + i;
      if (b < at) return;
      const p = ease.out(seg(b, at, at + 0.5));
      const [x, y] = SPOTS[i];
      g.chip(word, lerp(270, x, p), lerp(640, y, p) + Math.sin(s.t * 3 + i) * 4, { size: 19, align: "center", fill: ["#ffe9b8", "#d7f0ff", "#e6f5d8"][i % 3], scale: pop(b, at, 0.3) });
    });
    if (b >= 7) {
      g.at(W / 2, 360, { scale: pop(b, 7, 0.3) }, () => {
        g.rr(-90, -26, 180, 52, 26, "#5fb87a", INK, 3.5);
        tick(g, -58, 0, 26, 1, "#fff", 5);
        g.text(T.done, 16, 1, 24, { fill: "#fff", max: 110 });
      });
    }
    furniture(g, s, MIN(5, 30) + 3 * k, "lDeep", [T.deepSub, 0.6, 6.8]);
    dip(g, b);
  },
};

const ROW = (i) => 404 + i * 43;
const CHECK = (i) => 0.5 + i * 0.85;

/** 6:00 to 6:30. Every box, a beat each. The only fast part of the morning. */
const tracker = {
  id: "tracker", beats: 10,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    g.fill("#f3ecdf");
    c.strokeStyle = "rgba(150,130,110,0.18)";
    c.lineWidth = 1.5;
    for (let x = 0; x <= W; x += 30) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, H);
      c.stroke();
    }
    for (let y = 0; y <= H; y += 30) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(W, y);
      c.stroke();
    }
    const done = T.habits.filter((_, i) => b >= CHECK(i)).length;
    const bump = Math.max(0, ...T.habits.map((_, i) => 1 - seg(b, CHECK(i), CHECK(i) + 0.3))) * (done ? 1 : 0);
    g.at(0, 0, { scale: 1 }, () => {
      g.rr(36, 326, 418, 470, 18, "#fffdf8", INK, 4);
      g.text(T.progress, 60, 354, 16, { align: "left", weight: 700, max: 150 });
      g.rr(200, 344, 200, 18, 9, "#ece4d6", null, 0);
      const pct = done / T.habits.length;
      if (pct > 0) g.rr(200, 344, 200 * pct, 18, 9, "#5fb87a", null, 0);
      g.text(`${Math.round(pct * 100)}%`, 428, 354, 16, { weight: 700, max: 48 });
      g.line(52, 378, 438, 378, "rgba(90,58,44,0.2)", 2);
      T.habits.forEach((habit, i) => {
        const y = ROW(i);
        const p = seg(b, CHECK(i), CHECK(i) + 0.25);
        if (p > 0) g.rr(50, y - 19, 390, 38, 10, `rgba(95,184,122,${(0.16 * p).toFixed(2)})`, null, 0);
        g.rr(62, y - 13, 26, 26, 6, "#fffdf8", INK, 3);
        g.text(habit, 104, y, 21, { align: "left", weight: 700, max: 280, fill: p > 0 ? "#3d7a52" : INK });
        tick(g, 76, y - 2, 30, p, "#5fb87a", 6);
        if (p > 0) g.mochi(HERO, "win", 414, y + 16, 34 * pop(b, CHECK(i) + 0.1, 0.3), { wear: fins });
      });
    });
    // Rocket, at the corner of the page, nodding at every box
    g.mochi(HERO, b < 8.3 ? "attack" : "win", 100, 950, 150, { wear: fins, sy: 1 - 0.06 * bump, sx: 1 + 0.04 * bump });
    // the stamp
    if (b >= 8.3) {
      const k = pop(b, 8.3, 0.35);
      g.at(245, 570, { scale: k, rot: -0.16 }, () => {
        g.rr(-170, -76, 340, 152, 18, "rgba(255,253,248,0.9)", "#e8545f", 8);
        g.rr(-158, -64, 316, 128, 12, null, "#e8545f", 3);
        g.text(T.optimized, 0, 2, 48, { fill: "#e8545f", max: 290, leading: 1.1 });
      });
      g.flash(0.4 * (1 - seg(b, 8.3, 8.7)));
    }
    const minutes = MIN(6, 0) + Math.min(29, Math.floor(30 * seg(b, 0, 9.4)));
    furniture(g, s, minutes, "lTrack");
    dip(g, b);
  },
};

/** 6:30. Optimized, focused, unstoppable, in slow motion, in the golden light. */
const ready = {
  id: "ready", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    push(g, b, 0.014, 260, 640, () => {
      flat(g, s, 0.78, { hours: 6.5 + 0.48 * seg(b, 0, 8) });
      c.save();
      c.globalAlpha = 0.16 + 0.04 * Math.sin(s.t * 2);
      for (const [a, w] of [[0.5, 60], [0.75, 90], [1.0, 50]]) {
        g.path([[134, 430], [134 + Math.cos(a) * 900 - w, 430 + Math.sin(a) * 900], [134 + Math.cos(a) * 900 + w, 430 + Math.sin(a) * 900]]);
        g.paint("#fff3c4", null, 0);
      }
      c.restore();
      const float = Math.sin(s.t * 1.6) * 6;
      const sway = 0.03 * seg(b, 5.5, 8) * Math.sin(s.t * 2.4);
      g.mochi(HERO, "win", 250, 850 + float * 0.3, 340, { wear: fins, rot: sway, sy: 1 + 0.01 * Math.sin(s.t * 1.6) });
      c.save();
      c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 4; i++) {
        const p = 0.25 + i * 0.2;
        g.oval(lerp(134, 470, p), lerp(430, 800, p), 16 + i * 10, 16 + i * 10, `rgba(255,220,150,${(0.12 + 0.05 * Math.sin(s.t * 2 + i)).toFixed(2)})`, null, 0);
      }
      c.restore();
    });
    veil(g, 402, 210, 0.82 * seg(b, 0.2, 0.8), "251,243,230");
    T.ready.forEach((word, i) => {
      const a = arrive(b, 0.4 + i * 1.5, 0.9);
      thin(g, word, 56, 350 + i * 52, 36, { weight: 300, align: "left", alpha: a.alpha, dy: a.dy, fill: "#4a3a32", shadow: 0, max: 300 });
    });
    furniture(g, s, MIN(6, 30), "lReady", b < 5.2 ? [T.readySub, 1, 5.2] : [T.startsAt, 5.4, 8.6]);
    dip(g, b);
  },
};

const CALLS = [0, 0.5, 1, 1.5, 2, 2.5, 3];
const POP = 12; // the beat the bubble pops (it grows back: Rocket does not wake)
/** How big the bubble is at beat b of the last shot. */
function bubbleAt(b) {
  if (b < 3.6) return 0;
  if (b >= POP && b < POP + 1) return 0;
  const from = b < POP ? 3.6 : POP + 1;
  const grow = seg(b, from, from + 1.2);
  return grow * (16 + 10 * Math.sin(Math.PI * (b - from) / 2));
}

/** 7:00. The day begins. Rocket does not. */
const seven = {
  id: "seven", beats: 16,
  draw(g, s) {
    const { b, T } = s;
    const out = Math.max(0, ...CALLS.map((at) => Math.sin(Math.PI * seg(b, at, at + 0.45))));
    const shut = seg(b, 2.2, 3);
    const nod = b < 1.5 ? 0 : 0.05 * seg(b, 1.5, 3) * Math.sin(Math.PI * (b - 1.5) / 2) + 0.06 * seg(b, 2.5, 4);
    const jerk = within(b, 8, 8.6) ? -0.08 * Math.sin(Math.PI * seg(b, 8, 8.6)) : 0;
    push(g, b, 0.006, 250, 640, () => {
      flat(g, s, 1, { hours: 7, out });
      g.mochi(HERO, b < 1.5 ? "win" : "idle", 250, 850, 330, { wear: [fins, asleep(shut, bubbleAt(b))], rot: nod + jerk, sy: 1 - 0.015 + 0.03 * hop(b / 4) });
      if (b >= 4) {
        for (let i = 0; i < 3; i++) {
          const p = frac(b / 3 + i / 3);
          thin(g, T.zzz, 350 + p * 80 + i * 6, 620 - p * 110, 30 + p * 26, { weight: 700, alpha: (1 - p) * seg(b, 4, 5), fill: "#5a6f96", shadow: 0 });
        }
      }
      if (within(b, POP, POP + 0.6)) {
        const p = seg(b, POP, POP + 0.6);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          g.oval(300 + Math.cos(a) * (18 + p * 30), 560 + Math.sin(a) * (18 + p * 30), 4 * (1 - p), 4 * (1 - p), "#bfe8ff", null, 0);
        }
      }
    });
    CALLS.forEach((at, i) => within(b, at, at + 0.5) && g.chip(T.cuckoo, 352, 372 - (i % 2) * 8, { size: 18, align: "center", fill: "#fffdf6", scale: pop(b, at, 0.2) }));
    const r = arrive(b, 6, 1.4);
    veil(g, 392, 170, 0.85 * r.alpha, "251,243,230");
    thin(g, T.rest, W / 2, 392, s.lang === "ja" ? 36 : 44, { weight: 300, alpha: r.alpha, dy: r.dy, max: W - 80, fill: "#4a3a32", shadow: 0 });
    if (b >= 9) {
      g.at(250, 474, { scale: pop(b, 9, 0.4) }, () => {
        g.rr(-150, -22, 300, 44, 12, "rgba(255,253,248,0.92)", INK, 3);
        g.rr(-136, -11, 22, 22, 5, "#fffdf8", INK, 3);
        g.text(T.start, 12, 1, 18, { max: 230, weight: 700 });
      });
    }
    const sub = b < 5 ? [T.now, 0.3, 5] : [T.tomorrow, 10, 16.6];
    furniture(g, s, MIN(7, 0), "lSeven", sub, { labelAt: 0.4 });
  },
};

// ------------------------------------------------------------------ the sound
// Soft piano over a lo-fi beat, at 120. The band is written at 150 and makeShow plays it at 120, and so are the voices
// below: their times are in the band's own beats of 0.4 s.

const BB = 60 / 150; // one of the band's own beats, before it is slowed to 120
const PIANO = {
  Fmaj7: ["F3", "A3", "C4", "E4"], Em7: ["E3", "G3", "B3", "D4"], Dm7: ["D3", "F3", "A3", "C4"], Cmaj7: ["C3", "E3", "G3", "B3"],
  Am7: ["A2", "C3", "E3", "G3"], G: ["G2", "B2", "D3", "G3"], G7: ["G2", "B2", "D3", "F3"],
};
/** The piano: each chord rolled, from the bottom up, and left to ring for `every` beats. */
function keys(beats, chords, { v = 0.15, every = 4 } = {}) {
  const out = [];
  for (let i = 0; i * every < beats; i++) {
    const chord = PIANO[chords[i % chords.length]];
    chord.forEach((n, k) => out.push({ w: "soft", f: note(n), t: i * every * BB + k * 0.035, d: Math.min(every, beats - i * every) * BB * 0.95, v }));
    out.push({ w: "soft", f: note(n2(chord[0])), t: i * every * BB, d: Math.min(every, beats - i * every) * BB * 0.95, v: v * 0.8 });
  }
  return out;
}
const n2 = (name) => name.replace(/\d/, (d) => String(Number(d) - 1));
const LOFI = "k.h.s.hk";
const lofi = (beats, chords, riff, extra = {}) => band(beats, { chords, drums: LOFI, bass: 0.3, arp: 0, riff, wave: "soft", lead: 0.2, ...extra });

const CUCKOO = { voices: [{ w: "p50", f: note("E6"), t: 0, d: 0.12, v: 0.3 }, { w: "p50", f: note("C6"), t: 0.15, d: 0.18, v: 0.3 }] };
const SNORE = { voices: [{ w: "noise", f: 260, f2: 180, t: 0, d: 0.9, v: 0.22 }, { w: "tri", f: 92, f2: 70, t: 0, d: 0.9, v: 0.4 }, { w: "p12", f: 900, f2: 1500, t: 1.0, d: 0.5, v: 0.08 }] };
const CHIRP = { voices: [{ w: "p12", f: 3000, f2: 3900, t: 0, d: 0.05, v: 0.12 }, { w: "p12", f: 3200, f2: 4200, t: 0.08, d: 0.05, v: 0.12 }] };
const SPLASH = { voices: [{ w: "noise", f: 7000, f2: 2000, t: 0, d: 0.7, v: 0.35 }] };
const SCRIBBLE = { voices: [0, 1, 2, 3, 4].map((i) => ({ w: "noise", f: 5000 + i * 300, f2: 4000, t: i * 0.08, d: 0.05, v: 0.12 })) };
const ding = (name) => ({ voices: [{ w: "p25", f: note(name), t: 0, d: 0.14, v: 0.3 }, { w: "p50", f: note(name) * 2, t: 0.02, d: 0.08, v: 0.1 }] });
const DINGS = ["C6", "D6", "E6", "F6", "G6", "A6", "B6", "C7", "D7"];

const MUSIC = {
  wake: () => [...keys(8, ["Fmaj7", "Em7"]), ...band(8, { chords: ["Fmaj7", "Em7"], drums: "....h...", bass: 0.22, arp: 0, riff: ["2_1_0___", "--4_2___"], wave: "soft", lead: 0.2 })],
  bed: () => [...keys(6, ["Dm7", "Cmaj7"]), ...lofi(6, ["Dm7", "Cmaj7"], ["0_2_4___", "3_2_____"])],
  shower: () => [...keys(8, ["Fmaj7", "Em7"]), ...lofi(8, ["Fmaj7", "Em7"], ["4_3_2___", "1_2_0___"])],
  journal: () => [...keys(8, ["Dm7", "Cmaj7"]), ...lofi(8, ["Dm7", "Cmaj7"], ["0_1_2_4_", "3___2___"])],
  quote: () => [...keys(8, ["Fmaj7", "Em7"], { v: 0.19 }), ...band(8, { chords: ["Fmaj7", "Em7"], drums: "........", bass: 0.2, arp: 0, riff: ["4___3___", "2___1___"], wave: "soft", lead: 0.24 })],
  deep: () => [...keys(8, ["Dm7", "G7"], { v: 0.12 }), ...band(8, { chords: ["Dm7", "G7"], drums: "khhhshhh", bass: 0.32, arp: 0.05, riff: ["02420242", "13431343"], wave: "p25", lead: 0.11 })],
  tracker: () => [
    ...keys(10, ["Fmaj7", "G", "Am7"], { v: 0.12 }),
    ...band(8, { chords: ["Fmaj7", "G"], drums: "khskkhsh", bass: 0.36, arp: 0.08, riff: ["0_2_4_2_", "1_3_4_3_"], wave: "p25", lead: 0.13 }),
    ...shifted(band(2, { chords: ["Am7"], drums: "k.k.s...", bass: 0.4, arp: 0, riff: ["4_______"], wave: "soft", lead: 0.28 }), 8),
  ],
  ready: () => [...keys(8, ["Fmaj7", "G"], { v: 0.2 }), ...band(8, { chords: ["Fmaj7", "G"], drums: "k...s...", bass: 0.3, arp: 0.04, riff: ["4___3_4_", "2_______"], wave: "soft", lead: 0.26 })],
  seven: () => [
    // the beat goes on for a moment, then the tape runs down
    ...band(1.5, { chords: ["Cmaj7"], drums: LOFI, bass: 0.3, arp: 0, riff: ["4___"], wave: "soft", lead: 0.2 }),
    ...PIANO.Cmaj7.map((n) => shifted([{ w: "soft", f: note(n) * 2, f2: note(n) * 0.5, t: 0, d: 1.6 * BB, v: 0.16 }], 1.5)).flat(),
    ...shifted([{ w: "tri", f: 130, f2: 40, t: 0, d: 1.6 * BB, v: 0.4 }], 1.5),
    ...shifted(keys(4, ["Cmaj7"], { v: 0.1 }), 6),
    ...shifted(keys(6, ["Fmaj7"], { v: 0.08, every: 6 }), 10),
  ],
};

const CUES = {
  wake: (T) => [
    [0.6, { say: T.wake1, who: "host", slow: true }, 0.45],
    ...[2, 2.5, 3, 3.5].map((at) => [at, CUCKOO, 0.8]),
    [5, { say: T.wake2, who: "host", slow: true }, 0.45], [6, "huh", 0.25],
  ],
  bed: (T) => [[0, "swish", 0.35], [0.5, { say: T.bedQ, who: "host", slow: true }, 0.4], [4, "star", 0.45], [4.3, "good", 0.3]],
  shower: (T) => [
    [0.3, { say: T.shower1, who: "host", slow: true }, 0.4], [2, "cloud", 0.7], [2, "bighit", 0.45], [2, SPLASH, 0.8],
    ...[3.2, 3.9, 4.6, 5.3].map((at) => [at, "shake", 0.45]), [5.2, { say: T.alive, who: "host" }, 0.5],
  ],
  journal: (T) => [...[0.4, 2, 3.4, 4.8].map((at) => [at, SCRIBBLE, 0.8]), [5.5, "candy", 0.35], [6, { say: T.journalSub, who: "host", slow: true }, 0.4]],
  quote: (T) => [[0.5, "star", 0.3], [0.7, { say: T.quote, who: "host", slow: true }, 0.4], [3, CHIRP, 0.7], [5, CHIRP, 0.6]],
  deep: (T) => [
    [0.6, { say: T.deepSub, who: "host" }, 0.35],
    ...T.buzz.map((_, i) => [1 + i, "pon", 0.4]), ...T.buzz.map((word, i) => [1.05 + i, { say: word, who: "host" }, 0.3]),
    ...[1, 2, 3, 4, 5, 6].map((at) => [at + 0.5, "select", 0.15]), [7, "good", 0.5],
  ],
  tracker: (T) => [...T.habits.map((_, i) => [CHECK(i), ding(DINGS[i]), 0.9]), [8.3, "bighit", 0.6], [8.3, "win", 0.5], [8.4, { say: T.optimized, who: "host" }, 0.5]],
  ready: (T) => [[0.3, "star", 0.35], ...T.ready.map((word, i) => [0.4 + i * 1.5, { say: word, who: "host", slow: true }, 0.4]), [5.5, { say: T.startsAt, who: "host", slow: true }, 0.4]],
  seven: (T) => [
    ...CALLS.map((at) => [at, CUCKOO, 0.85]), [0.3, { say: T.now, who: "host" }, 0.5],
    [4, SNORE, 0.9], [7, SNORE, 0.9], [10, SNORE, 0.9], [POP, "pon", 0.6], [14, SNORE, 0.9],
    [5, CHIRP, 0.6], [9, CHIRP, 0.5], [13, CHIRP, 0.5],
    [6.2, { say: T.rest, who: "host", slow: true }, 0.4], [10.2, { say: T.tomorrow, who: "host", slow: true }, 0.35],
  ],
};

export const show = makeShow({
  id: "rocket-mindset",
  host: HERO,
  text: TEXT,
  cast: [BIRD],
  scenes: [wake, bedScene, shower, journal, quote, deep, tracker, ready, seven, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("E5") },
  blink: 0,
  finish,
  bar: "#d9b58c",
  bpm: BPM,
});
