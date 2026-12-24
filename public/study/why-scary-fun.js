// "Moonlight Mochi's Quiet Class: why is it fun to be scared?" A lesson for the Study tab, made like an episode of Mochi
// TV. It answers what the episode "horror-live" leaves everybody asking: if that sound novel frightened the whole of
// もちグラム, why has everybody played it? Moonlight Mochi teaches, who is afraid of heights and works on the moon, so it
// knows; Penguin Mochi, who is of course not frightened, is the pupil.
// Four things, one a scene, each checked against its source first (the comment above the topic in topics.js names them):
//   fear is the brain's alarm: adrenaline, a faster heart, quicker breath, ready to run ·
//   it is fun when you know it is safe, chose it yourself, and can stop ·
//   the best amount is in the middle: 110 visitors of a haunted house in Denmark, an upside-down U ·
//   afterwards about half of 262 visitors in America felt better than before they went in (and 17% felt worse, which
//   the lesson says too).
// The last point on the list is the one that matters to a child: when it is too much, stop.
// Tempo: 100 BPM, 74 beats (44.4 s).
import { W, INK, lerp, seg, rnd, ease, pop, slam } from "../shows/stage.js";
import { hop, bob, frac, shaken, jolt, sweat, band, shifted, makeShow } from "../shows/trip.js";
import { note } from "../sound.js";

const BPM = 100;
const HOST = "astronaut";
const PUPIL = "penguin";
const PAPER = "#fffdf6", SOFT = "#8b83ab", DEEP = "#5f5aa6", GOLD = "#ffd23f", PINK = "#ff8fa3", MINT = "#8ed8bd";
const DOTS = ["#ff8fa3", "#4a9be8", "#3fae8c", "#9a6be0"];

const TEXT = {
  ja: {
    channel: "つきあかりもちの 静かな 教室",
    series: "1分で 分かる！", title: "こわいのに\n楽しい わけ", sub: "ドキドキ… ワクワク？", hello: "高い ところが\nこわい 先生です。",
    r1: "こわいと 体は にげる 準備を する", t1: "脳の 警報（けいほう）", l1: "「危ない！」と 脳が 警報を 出す。心臓が 速く\nなり、息も 速く なって、すぐ 走れる 体に なる",
    boo: "わっ！", heart: "心臓", breath: "息", legs: "足", fine: "こ、こわく\nありません。",
    r2: "安全と 分かって いるから 楽しめる", t2: "安全な こわさ", l2: "これは お話。自分で えらんだ。いつでも やめられる。\nそう 分かって いると、ドキドキを 楽しめる",
    story: "お話", chose: "自分で えらんだ", stop: "やめられる", phew: "…ほっ。",
    r3: "こわさは「中くらい」が 一番 楽しい", t3: "ちょうど いい こわさ", l3: "デンマークの お化けやしきで 110人を 調べた。\n弱すぎても、強すぎても、楽しさは へった",
    fun: "楽しさ", fear: "こわさ", weak: "弱い", mid: "ちょうど いい！", strong: "強すぎ",
    r4: "終わった 後、気分が よく なる 人も いる", t4: "こわかった 後", l4: "アメリカの お化けやしきで 262人に 聞いた。\n約 半分の 人が、入る 前より いい 気分に なった",
    better: "いい 気分", same: "同じ", worse: "いやな 気分", exit: "出口",
    recap: "今日の まとめ", keys: ["ドキドキは 体の 警報", "安全と 分かると 楽しい", "中くらいが 一番 楽しい", "こわすぎたら やめて いい"],
    bye: "月は 高かった。\nこわかった。\n…楽しかった。", exam: "テストへ！",
  },
  en: {
    channel: "Moonlight Mochi's Quiet Class",
    series: "In one minute!", title: "Why Being Scared\nIs Fun", sub: "Thump thump... yay?", hello: "I am your teacher.\nI am afraid of heights.",
    r1: "Fear gets your body ready to run", t1: "The brain's alarm", l1: "'Danger!' Your brain sounds an alarm. Your heart and\nbreath speed up, and your body is ready to run",
    boo: "BOO!", heart: "Heart", breath: "Breath", legs: "Legs", fine: "I am n-not\nfrightened.",
    r2: "It's fun because you know you're safe", t2: "A safe kind of scary", l2: "It's a story. You chose it. You can stop any time.\nWhen you know that, a pounding heart can be fun",
    story: "It's a story", chose: "I chose it", stop: "I can stop", phew: "...Phew.",
    r3: "A medium scare is the most fun", t3: "Just scary enough", l3: "A test of 110 people at a haunted house in Denmark:\ntoo mild or too scary, and the fun went down",
    fun: "FUN", fear: "FEAR", weak: "mild", mid: "Just right!", strong: "too much",
    r4: "Some people feel better afterwards", t4: "After the scare", l4: "262 people at a haunted house in America were asked.\nAbout half felt better than before they went in",
    better: "better", same: "the same", worse: "worse", exit: "EXIT",
    recap: "Today's points", keys: ["A pounding heart = an alarm", "Knowing it's safe makes it fun", "A medium scare is best", "Too scary? You can stop"],
    bye: "The moon was high.\nIt was scary.\n...It was fun.", exam: "Exam time!",
  },
};

/** The board at the bottom of every scene: the point in a line, the word, and what it means. */
function board(g, s, n) {
  const { b, T } = s;
  g.rr(-10, 700, W + 20, 280, 0, "#dcd8f2", INK, 4);
  g.at(0, lerp(300, 0, ease.out(seg(b, 0.2, 1))), {}, () => {
    g.rr(22, 676, W - 44, 232, 28, PAPER, INK, 5);
    g.text(T[`r${n}`], W / 2, 712, 22, { fill: SOFT, weight: 800, max: W - 90 });
    g.telop(T[`t${n}`], W / 2, 768, 50, { fill: "#c3b8ff", scale: pop(b, 1, 0.5), max: W - 120 });
    if (b >= 2.6) g.text(T[`l${n}`], W / 2, 854, 23, { max: W - 84, weight: 800, leading: 1.42 });
  });
}
function night(g, s, a = "#3f3f7a", b = "#7f78b8") {
  g.sky(a, b, 700);
  for (let i = 0; i < 18; i++) g.oval(20 + rnd(i) * 500, 130 + rnd(i + 9) * 420, 2.4, 2.4, `rgba(255,246,210,${0.4 + 0.5 * frac(s.t * 0.4 + rnd(i))})`, null, 0);
}
/** A cosy ghost: a sheet with a face, its middle at (x, y). */
function ghost(g, x, y, k, t) {
  if (k <= 0) return;
  g.at(x, y + Math.sin(t * 2.4) * 8, { scale: k, rot: Math.sin(t * 1.7) * 0.05 }, () => {
    const c = g.c;
    c.beginPath();
    c.moveTo(-70, 74);
    c.bezierCurveTo(-84, -30, -62, -96, 0, -96);
    c.bezierCurveTo(62, -96, 84, -30, 70, 74);
    for (let i = 0; i < 4; i++) c.quadraticCurveTo(52 - i * 35, i % 2 ? 92 : 52, 35 - i * 35, 74);
    c.closePath();
    g.paint("#fffdf8", INK, 5);
    for (const d of [-25, 25]) g.oval(d, -34, 9, 12, INK, null, 0);
    g.oval(0, 0, 15, 20, "#f47f95", INK, 4);
    for (const d of [-46, 46]) g.oval(d, -8, 11, 7, "#f9b6c2", null, 0);
  });
}

const title = {
  id: "title", beats: 8, chips: false,
  draw(g, s) {
    const { b, T, t } = s;
    shaken(g, jolt(b, 2, 10) + jolt(b, 3.5, 8), Math.floor(t * 30), () => {
      g.sky("#34356e", "#8c82c4");
      for (let i = 0; i < 26; i++) g.oval(rnd(i) * W, 30 + rnd(i + 9) * 560, 2.6, 2.6, "rgba(255,246,210,0.8)", null, 0);
      g.oval(W / 2, 1130, 520, 420, "#ffe9a8", INK, 5); // the moon it works on
      for (const [x, y, r] of [[110, 800, 34], [430, 840, 44], [300, 900, 22]]) g.oval(x, y, r, r * 0.5, "#f3d488", INK, 3);
      g.chip(T.series, W / 2, 150, { size: 26, fill: "#fff3c4", scale: pop(b, 0.6, 0.4), align: "center" });
      g.telop(T.title, W / 2, 278, 74, { scale: slam(b, 2), max: W - 60 });
      g.telop(T.sub, W / 2, 402, 38, { fill: "#fff", scale: slam(b, 3.5), max: W - 80 });
      g.mochi(HOST, "win", 170, lerp(1300, 850, ease.back(seg(b, 3.4, 4.4))), 230, bob(b, 0, 0.08));
      g.mochi(PUPIL, "hurt", 424, lerp(1300, 850, ease.back(seg(b, 4, 5))), 200, { rot: Math.sin(t * 36) * 0.02 });
      g.bubble(T.hello, 170, 610, { size: 28, scale: pop(b, 5, 0.5), max: 330 });
    });
  },
};

const BOO = 3;
const alarm = {
  id: "alarm", beats: 14,
  draw(g, s) {
    const { b, T, t } = s;
    const on = b >= BOO;
    const quick = on ? 3 : 1; // how fast its heart goes
    shaken(g, jolt(b, BOO, 20), Math.floor(t * 30), () => {
      night(g, s, on ? "#5a3f7a" : "#3f3f7a", on ? "#a878a8" : "#7f78b8");
      ghost(g, 392, 300, on ? 1.15 * pop(b, BOO, 0.25) : 0, t);
      g.mochi(PUPIL, on ? "hurt" : "idle", 158, 654 - (on ? jolt(b, BOO, 60, 1) : 0), 250, { rot: on ? Math.sin(t * 40) * 0.025 : 0, ...(on ? {} : bob(b)) });
      if (on) sweat(g, 220, 420, b, 1.2);
      if (b >= BOO && b < BOO + 2.4) g.telop(T.boo, 382, 170, 74, { fill: "#ff5a6e", scale: slam(b, BOO), rot: 0.08 });
      const beat = 1 + 0.24 * Math.max(0, Math.sin(b * Math.PI * quick));
      g.heart(158, 582, 26 * beat, "#ff5a6e", 1);
      // three things that get ready
      [["heart", 5.4], ["breath", 6.4], ["legs", 7.4]].forEach(([key, at], i) => {
        const k = pop(b, at, 0.35);
        if (k <= 0) return;
        g.at(398, 460 + i * 64, { scale: k }, () => {
          g.rr(-112, -26, 224, 52, 18, PAPER, INK, 4);
          g.text(T[key], -56, 1, 23, { max: 88 });
          for (let j = 0; j < 5; j++) g.rr(2 + j * 20, 12 - (j + 1) * 5, 14, (j + 1) * 5, 3, frac(b * quick * 0.5) * 5 > j || j < 3 ? "#ff5a6e" : "#f3d0d4", INK, 2);
        });
      });
      if (b >= 9) g.bubble(T.fine, 158, 402, { size: 28, scale: pop(b, 9, 0.35), max: 260 });
    });
    board(g, s, 1);
  },
};

const FRAMED = 2.4;
const safe = {
  id: "safe", beats: 14,
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#ffeccf");
    g.dots("rgba(255,170,120,0.18)", 44, 6, t * 12);
    // the ghost turns out to be on a screen
    const f = ease.out(seg(b, FRAMED, FRAMED + 0.8));
    g.at(W / 2, 306, { scale: lerp(1.5, 1, f) }, () => {
      g.rr(-190, -150, 380, 260, 18, "#4a3a34", INK, 5);
      g.rr(-174, -134, 348, 228, 10, "#5f5aa6", null, 0);
      ghost(g, 0, 0, 0.98, t);
      g.rr(-60, 110, 120, 22, 6, "#4a3a34", INK, 4);
    });
    [["story", 4, 112], ["chose", 5, W / 2], ["stop", 6, 428]].forEach(([key, at, x], i) => g.at(x, 492, { scale: pop(b, at, 0.35) }, () => {
      g.rr(-78, -26, 156, 52, 26, [GOLD, MINT, PINK][i], INK, 4);
      g.text(T[key], 0, 1, 20, { max: 140 });
    }));
    const calm = b >= 7.4;
    g.mochi(PUPIL, calm ? "win" : "hurt", 160, 674, 150, calm ? bob(b) : { rot: Math.sin(t * 36) * 0.02 });
    g.mochi(HOST, "idle", 380, 674, 160, bob(b, 0.5));
    if (calm) for (let i = 0; i < 4; i++) g.heart(110 + i * 34, 560 - frac(t * 0.5 + i / 4) * 40, 10, PINK, 1);
    board(g, s, 2);
  },
};

const sweet = {
  id: "sweet", beats: 14,
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#eaf4ff");
    g.dots("rgba(127,196,240,0.18)", 44, 6, t * 12);
    const [x0, y0, w, h] = [84, 566, 400, 330];
    const curve = (u) => y0 - 26 - (h - 90) * (1 - (2 * u - 1) ** 2); // how much fun at how much fear: an upside-down U
    g.rr(30, 146, W - 60, 500, 26, PAPER, INK, 5);
    g.line(x0, y0, x0 + w, y0, INK, 5);
    g.line(x0, y0, x0, y0 - h, INK, 5);
    g.text(T.fun, x0 + 4, y0 - h - 22, 26, { fill: "#ff5a6e" });
    g.text(T.fear, x0 + w / 2, y0 + 50, 26, { fill: DEEP });
    g.text(T.weak, x0 + 34, y0 + 26, 20, { fill: SOFT });
    g.text(T.strong, x0 + w - 34, y0 + 26, 20, { fill: SOFT });
    // the 110 visitors, then the shape they make
    const shown = Math.floor(110 * seg(b, 1, 4));
    for (let i = 0; i < shown; i++) { const u = 0.04 + rnd(i) * 0.92; g.oval(x0 + u * w, curve(u) + (rnd(i + 50) - 0.5) * 84, 5, 5, "rgba(95,90,166,0.35)", null, 0); }
    const drawn = seg(b, 4, 6);
    if (drawn > 0) { g.path(Array.from({ length: 41 }, (_, i) => (i / 40) * drawn).map((u) => [x0 + u * w, curve(u)]), false); g.paint(null, "#ff5a6e", 9); }
    // the pupil tries them: too little, too much, just right
    const u = b < 6.4 ? 0.06 : b < 8 ? lerp(0.06, 0.95, ease.inOut(seg(b, 6.4, 7.6))) : lerp(0.95, 0.5, ease.inOut(seg(b, 9, 10)));
    if (b >= 6) g.mochi(PUPIL, b >= 9.8 ? "win" : u > 0.7 ? "hurt" : "idle", x0 + u * w, curve(u) - 4, 104, b >= 9.8 ? bob(b, 0, 0.1) : u > 0.7 ? { rot: Math.sin(t * 40) * 0.04 } : {});
    if (b >= 9.8) g.telop(T.mid, W / 2 + 14, 434, 46, { scale: slam(b, 9.8), rot: -0.04, max: 330 });
    board(g, s, 3);
  },
};

const after = {
  id: "after", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    g.sky("#ffd9a8", "#fff1d6", 700);
    // out of the haunted house, into the morning
    g.path([[20, 560], [20, 250], [118, 158], [216, 250], [216, 560]]);
    g.paint("#7a5478", INK, 5);
    g.rr(64, 380, 108, 182, 12, "#2f2b52", INK, 4);
    g.rr(62, 316, 112, 40, 8, MINT, INK, 4);
    g.text(T.exit, 118, 337, 23, { max: 96 });
    g.rr(-10, 560, W + 20, 160, 0, "#bfe39a", INK, 4);
    for (let i = 0; i < 3; i++) g.mochi([PUPIL, "gelato", "taco"][i], "win", lerp(110, 270 + i * 92, ease.out(seg(b, 0.6 + i * 0.5, 2.4 + i * 0.5))), 640, 128, bob(b, i * 0.3, 0.1));
    // what the 262 said: about half better, a third the same, and some worse
    const k = pop(b, 3.6, 0.4);
    g.at(374, 318, { scale: k }, () => {
      g.rr(-142, -150, 284, 278, 22, PAPER, INK, 5);
      [["better", 50, "#8ed081"], ["same", 33, "#ffe08a"], ["worse", 17, "#c9c3dc"]].forEach(([key, share, fill], i) => {
        const y = -100 + i * 88;
        g.text(T[key], -124, y - 8, 21, { align: "left", max: 160 });
        g.rr(-124, y + 10, 248, 26, 13, "#f1ece2", INK, 3);
        const wide = 248 * (share / 100) * ease.out(seg(b, 4.4 + i * 0.7, 5.6 + i * 0.7));
        if (wide > 8) g.rr(-124, y + 10, wide, 26, 13, fill, INK, 3);
      });
    });
    board(g, s, 4);
  },
};

const recap = {
  id: "recap", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#e9e6f8");
    g.dots("rgba(95,90,166,0.12)", 44, 6, t * 14);
    g.telop(T.recap, W / 2, 168, 54, { fill: PINK, scale: slam(b, 0.2, 0.4) });
    g.line(80, 250, 80, lerp(250, 490, ease.out(seg(b, 0.4, 4.4))), INK, 6);
    T.keys.forEach((key, i) => {
      const k = pop(b, 0.8 + i * 0.9, 0.45), y = 250 + i * 80;
      if (k <= 0) return;
      g.oval(80, y, 22 * k, 22 * k, DOTS[i], INK, 4);
      g.text(String(i + 1), 80, y + 1, 22 * k, { fill: "#fff", max: 30 });
      g.at(114, y, { scale: k }, () => { g.rr(0, -30, 400, 60, 18, i === 3 ? "#fff3c4" : PAPER, INK, 4); g.text(key, 200, 2, 25, { max: 370, weight: 800 }); });
    });
    ghost(g, 452, 850, 0.62 * pop(b, 4.6, 0.4), t);
    g.mochi(PUPIL, "win", 326, lerp(1200, 936, ease.back(seg(b, 5.2, 6.2))), 150, bob(b, 0.5, 0.08));
    g.mochi(HOST, "win", 130, lerp(1200, 936, ease.back(seg(b, 5, 6))), 200, { ...bob(b, 0, 0.08) });
    g.bubble(T.bye, 130, 728, { size: 24, scale: pop(b, 6, 0.4) * (1 - seg(b, 8.6, 9)), max: 270, side: 1 });
    g.burst(392, 674, 108, { scale: pop(b, 9, 0.5), rot: 0.1 + Math.sin(b * Math.PI) * 0.04, fill: "#ff5a6e" });
    g.telop(T.exam, 392, 674, 50, { fill: "#fff", scale: pop(b, 9, 0.5), rot: 0.1, max: 166 });
  },
};

// One tune under the whole lesson, its own: a tiptoe in E minor, plucked, that never gets round to being frightening and
// ends in the major.
const TIPTOE = ["E4", "F#4", "G4", "A4", "B4", "C5", "D5", "E5", "F#5", "G5", "A5"];
const score = (beats) => {
  const walk = Math.floor((beats - 12) / 4) * 4;
  return [
    ...band(walk, { chords: ["Em", "Em", "C", "B7", "Em", "Am", "B7", "Em"], drums: "c...h.c.", bass: 0.34, bassStyle: "walk", arp: 0.06, arpStyle: "pluck", scale: TIPTOE, melody: ["0-2-4-2-", "7---4---", "5-4-2-0-", "1-3-4---", "0-2-4-7-", "9-7-5---", "4-3-1-3-", "2---0---"], wave: "tri", lead: 0.3, swing: 0.24 }),
    ...shifted(band(beats - walk - 1, { chords: ["C", "D", "E"], drums: "c.h.c.h.", bass: 0.32, bassStyle: "walk", arp: 0.06, arpStyle: "strum", scale: TIPTOE, melody: ["2-5-7-5-", "6-8-a-8-", "7---4---"], wave: "tri", lead: 0.3, swing: 0.24 }), walk),
    ...shifted(["E3", "G#4", "B4", "E5"].map((name, i) => ({ w: i ? "soft" : "tri", f: note(name), t: i * 0.04, d: 0.5, v: i ? 0.2 : 0.34, env: "soft" })), beats - 1.3),
  ];
};
const THUMP = { voices: [{ w: "tri", f: 78, f2: 44, t: 0, d: 0.13, v: 0.6 }, { w: "tri", f: 70, f2: 40, t: 0.13, d: 0.12, v: 0.4 }] };
const said = (line, who = "host") => ({ say: line, who, slow: who === "host" });
const CUES = {
  title: (T) => [[0.4, "swish", 0.4], [2, "bighit", 0.6], [3.5, "bighit", 0.5], [5.2, said(T.hello), 0.6]],
  alarm: (T) => [[0.4, THUMP, 0.5], [1.4, THUMP, 0.5], [BOO, "bighit", 0.7], [BOO, "huh", 0.6], ...Array.from({ length: 8 }, (_, i) => [BOO + 0.8 + i * 0.6, THUMP, 0.55]), [5.4, "select", 0.4], [6.4, "select", 0.4], [7.4, "select", 0.4], [9.1, said(T.fine, "penguin"), 0.55]],
  safe: (T) => [[1.2, said(T.r2), 0.5], [FRAMED, "pon", 0.5], [4, "select", 0.4], [5, "select", 0.4], [6, "select", 0.4], [7.4, "good", 0.5]],
  sweet: (T) => [[1, "swish", 0.4], [1.2, said(T.r3), 0.5], [4, "slip", 0.4], [8, "huh", 0.4], [9.8, "win", 0.4]],
  after: (T) => [[0.4, "open", 0.4], [1.2, said(T.r4), 0.5], [3.6, "pon", 0.4], [4.6, "good", 0.4]],
  recap: (T) => [...T.keys.map((_, i) => [0.8 + i * 0.9, "select", 0.35]), [6, said(T.bye), 0.6], [9, "pon", 0.5], [9.2, "good", 0.4]],
};

export const show = makeShow({
  id: "why-scary-fun",
  host: HOST,
  text: TEXT,
  cast: [PUPIL, "gelato", "taco"],
  scenes: [title, alarm, safe, sweet, after, recap],
  score,
  cues: CUES,
  voices: { host: note("A3"), penguin: note("D4") },
  blink: 0.5,
  bar: DEEP,
  bpm: BPM,
});
