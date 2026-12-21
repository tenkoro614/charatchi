// "Fox Mochi's Shrine Class: why does everything get a face?" A lesson for the Study tab, made like an episode of
// Mochi TV (public/shows/): every frame is a pure function of the time. It answers the question the episode
// "face-manju" leaves open (Donut Mochi cannot eat a souvenir manju, because it looks back); the manju is sold at
// Volcano Mochi's hot-spring inn, a spot on the map (public/map/spots.js, "volcano"), where the stone statue
// おおもちさま sits; the scene's badges are the manju face painter, the thing namer and the sorry-sayer
// (public/shop/items.js). Fox Mochi teaches, by the shrine where it writes the fortune slips.
// Five things, one a scene, each with a board at the bottom that gives the word and one line of what it means, and
// each checked against a source before it was written (the comment above the topic in topics.js names them):
//   the brain looks for faces: three dots are enough, and babies two days old already turn to face-like shapes ·
//   つくもがみ: an old story that a tool used for 100 years gains a spirit, in picture scrolls of the Muromachi
//   period (about 500 years ago). It is a story, and the lesson says so ·
//   はりくよう: broken needles are thanked and laid to rest in soft tofu or konnyaku, on 8 February or 8 December ·
//   ちょうじゅうぎが: scrolls over 800 years old, handed down at a temple in Kyoto, a national treasure, in which
//   rabbits, frogs and monkeys play and wrestle like people ·
//   ゆるキャラ: "yurui" (loose, easy-going) + "character"; towns all over Japan have one, so people get to know them.
// It ends on the main points again, as a list, over the scene's last picture (a box of manju, all looking up), and
// sends the class to the exam (public/study/topics.js asks about exactly these things). Everything is drawn with
// the pen. Tempo: 104 BPM, 80 beats (46.2 s).
import { W, INK, lerp, seg, ease, pop, slam } from "../shows/stage.js";
import { hop, bob, frac, shaken, jolt, band, shifted, makeShow } from "../shows/trip.js";
import { note } from "../sound.js";

const BPM = 104;
const HOST = "fox";
const TAU = Math.PI * 2;
const PAPER = "#fffdf6";
const SOFT = "#a07c68";
const RED = "#e2533d"; // the torii's red, the lesson's colour
const GOLD = "#ffd23f";
const BUN = "#f3d9b1"; // a steamed manju
const NIGHT = "#3b3a78";
const LEAF = "#3fae8c";
const DOTS = ["#e2533d", "#4a9be8", "#9a6be0", "#3fae8c"];

const TEXT = {
  ja: {
    channel: "キツネもちの じんじゃ教室",
    hook: "なんにでも\nかおが つく わけ", hookNews: "てんが 3つで\nもう かおに みえる！",
    series: "1ぷんで わかる！", title: "なんにでも\nかおが つく わけ", titleRead: "どうして なんにでも かおが つくの？", sub: "まんじゅうと めが あった。", hello: "きょうは かおの はなし。\nしっぽは きに しないで。",
    r1: "てんが 3つで かおに みえる", t1: "かおを さがす のう", l1: "のうは かおを みつけるのが とくい。うまれて 2かの\nあかちゃんも かおっぽい かたちの ほうを みる",
    face: "かお！", socket: "コンセント", house: "おうち", baby: "あかちゃんも かおが すき",
    r2: "ふるい どうぐに こころが やどる おはなし", t2: "つくもがみ", l2: "100ねん つかった どうぐは おばけに なる、という\nむかしの おはなし。500ねんほど まえの えまきに ある",
    years: "ねん", story: "おはなし だよ", care: "だから どうぐを だいじに",
    r3: "おれた はりに「ありがとう」", t3: "はりくよう", l3: "おれた はりを やわらかい とうふや こんにゃくに\nさして やすませる。2がつ 8か や 12がつ 8かに する",
    tofu: "とうふ", thanks: "おつかれさま", dates: "2がつ 8か ・ 12がつ 8か",
    r4: "800ねん まえから どうぶつが ひとの まね", t4: "鳥獣戯画（ちょうじゅうぎが）", l4: "うさぎや かえるが すもうを とる えまきもの。\nきょうとの おてらに つたわる こくほう",
    old: "800ねん いじょう まえ", sumo: "はっけよい！", treasure: "こくほう",
    r5: "いまは まちにも キャラが いる", t5: "ゆるキャラ", l5: "「ゆるい」と「キャラクター」で ゆるキャラ。\nまちを しって もらう ために にほんじゅうに いる",
    m1: "やまさん", m2: "コーンさん", m3: "まんじゅうさん", m4: "ポストさん", hard: "…たべにくい。",
    recap: "きょうの まとめ",
    keys: ["てんが 3つで かおに みえる", "つくもがみ：どうぐの おばけの はなし", "はりくよう：はりに ありがとう", "ちょうじゅうぎが と ゆるキャラ"],
    bye: "かおが あると\nだいじに したく なるね。", exam: "テストへ！",
  },
  en: {
    channel: "Fox Mochi's Shrine Class",
    hook: "Why Everything\nGets a Face", hookNews: "Three dots, and your\nbrain sees a face!",
    series: "In one minute!", title: "Why Everything\nGets a Face", titleRead: "Why do we put a face on everything?", sub: "The manju looked back.", hello: "Today: faces.\nNever mind the tail.",
    r1: "Three dots already look like a face", t1: "A face-finding brain", l1: "Your brain is quick to find faces. Even babies two\ndays old turn towards shapes that look like one",
    face: "A face!", socket: "a socket", house: "a house", baby: "Babies love faces too",
    r2: "A story: old tools come alive", t2: "Tsukumogami", l2: "An old tale says a tool used for 100 years turns into\na spirit. It is in scrolls about 500 years old",
    years: " years", story: "It is a story", care: "So: look after your things",
    r3: "Saying thank you to broken needles", t3: "Hari-kuyo", l3: "Broken needles are laid to rest in soft tofu or\nkonnyaku, on 8 February or 8 December",
    tofu: "tofu", thanks: "Thank you. Rest now.", dates: "8 February / 8 December",
    r4: "Animals acting like people, 800 years ago", t4: "Choju-giga", l4: "Scrolls where rabbits and frogs wrestle like people.\nA national treasure, kept by a temple in Kyoto",
    old: "Over 800 years old", sumo: "Ready... go!", treasure: "National\ntreasure",
    r5: "Today even towns have a character", t5: "Yuru-kyara", l5: "\"Yurui\" (easy-going) + \"character\". Towns all over\nJapan have one, so people get to know them",
    m1: "Mt. Hill", m2: "Coney", m3: "Manju", m4: "Posty", hard: "...hard to eat.",
    recap: "Today's points",
    keys: ["Three dots look like a face", "Tsukumogami: tools come alive", "Hari-kuyo: thanking needles", "Choju-giga and yuru-kyara"],
    bye: "Give it a face and\nyou want to look after it.", exam: "Exam time!",
  },
};

// ------------------------------------------------------------------ props

/** The board at the bottom of every scene: the point in a line, the word, and what it means. */
function board(g, s, n) {
  const { b, T } = s;
  g.rr(-10, 700, W + 20, 280, 0, "#ffe9dc", INK, 4);
  g.at(0, lerp(300, 0, ease.out(seg(b, 0.2, 1))), {}, () => {
    g.rr(22, 676, W - 44, 232, 28, PAPER, INK, 5);
    g.text(T[`r${n}`], W / 2, 712, 22, { fill: SOFT, weight: 800, max: W - 90 });
    g.telop(T[`t${n}`], W / 2, 768, 50, { fill: RED, scale: pop(b, 1, 0.5), max: W - 120 });
    if (b >= 2.6) g.text(T[`l${n}`], W / 2, 854, 22, { max: W - 84, weight: 800, leading: 1.42 });
  });
}

function wall(g, s, a, dot) {
  g.fill(a);
  g.dots(dot, 44, 6, s.t * 10);
}

/** Two eyes and a small smile, `k` times the usual size, with its middle at (x, y). `open` 0..1 lets it appear. */
function face(g, x, y, k = 1, open = 1) {
  if (open <= 0) return;
  for (const d of [-1, 1]) g.oval(x + d * 15 * k, y - 4 * k, 5 * k * open, 6 * k * open, INK, null, 0);
  g.c.beginPath();
  g.c.arc(x, y + 5 * k, 9 * k, Math.PI * 0.15, Math.PI * 0.85);
  g.paint(null, INK, 3.5 * k * open);
}

/** A steamed manju sitting on (x, y), `r` wide from its middle. */
function manju(g, x, y, r, looks = 1) {
  g.oval(x, y - r * 0.7, r, r * 0.72, BUN, INK, 4);
  face(g, x, y - r * 0.72, r / 44, looks);
}

/** A torii gate standing on y, its middle at x. */
function torii(g, x, y, k = 1) {
  g.at(x, y, { scale: k }, () => {
    for (const d of [-1, 1]) g.rr(d * 62 - 9, -150, 18, 150, 4, RED, INK, 4);
    g.rr(-84, -122, 168, 14, 4, RED, INK, 4);
    g.rr(-104, -168, 208, 22, 8, RED, INK, 4);
  });
}

/** A rabbit (ears) or a frog (wide, green), drawn in ink on paper as in an old scroll, standing on (x, y). */
function beast(g, kind, x, y, lean) {
  g.at(x, y, { rot: lean }, () => {
    if (kind === "rabbit") {
      for (const d of [-1, 1]) g.oval(d * 11, -112, 8, 26, PAPER, INK, 3.5);
      g.oval(0, -40, 26, 40, PAPER, INK, 3.5);
      g.oval(0, -76, 20, 18, PAPER, INK, 3.5);
      for (const d of [-1, 1]) g.oval(d * 8, -78, 2.6, 3, INK, null, 0);
    } else {
      g.oval(0, -34, 32, 34, "#cfe6b8", INK, 3.5);
      g.oval(0, -66, 26, 16, "#cfe6b8", INK, 3.5);
      for (const d of [-1, 1]) {
        g.oval(d * 14, -80, 8, 8, "#cfe6b8", INK, 3.5);
        g.oval(d * 14, -80, 2.6, 3, INK, null, 0);
      }
    }
  });
}

// ------------------------------------------------------------------ the scenes

const title = {
  id: "title", beats: 8, chips: false,
  draw(g, s) {
    const { b, T, t } = s;
    shaken(g, jolt(b, 2, 10) + jolt(b, 3.5, 8), Math.floor(t * 30), () => {
      g.rays(W / 2, 560, { turn: t * 0.3, a: "#fff0e6", b: "#ffddcc" });
      g.dots("rgba(255,255,255,0.45)", 44, 5, t * 20);
      g.chip(T.series, W / 2, 150, { size: 26, fill: "#fff3c4", scale: pop(b, 0.6, 0.4), align: "center" });
      g.text(T.titleRead, W / 2, 208, 25, { fill: INK, weight: 900, max: W - 60 });
      g.telop(T.title, W / 2, 306, 60, { scale: slam(b, 2), max: W - 70 });
      g.telop(T.sub, W / 2, 404, 36, { fill: "#fff", scale: slam(b, 3.5), max: W - 80 });
      torii(g, 446, 610, 0.72);
      // the manju that looks back
      manju(g, 400, lerp(1200, 936, ease.back(seg(b, 4.2, 5.2))), 84, seg(b, 5.4, 5.8));
      g.mochi(HOST, "win", 170, lerp(1300, 936, ease.back(seg(b, 3.4, 4.4))), 230, { ...bob(b, 0, 0.08) });
      g.bubble(T.hello, 180, 690, { size: 25, scale: pop(b, 5, 0.5), max: 300 });
    });
  },
};

const DROPS = [2, 2.6, 3.2]; // the three dots land
const dots = {
  id: "dots", beats: 12,
  draw(g, s) {
    const { b, T } = s;
    wall(g, s, "#fff3e6", "rgba(226,83,61,0.10)");
    // a plain round thing, and three dots
    const [cx, cy] = [270, 300];
    g.oval(cx, cy, 120, 104, PAPER, INK, 5);
    [[-40, -18, 12, 13], [40, -18, 12, 13], [0, 30, 20, 8]].forEach(([dx, dy, rx, ry], i) => {
      const k = ease.in(seg(b, DROPS[i] - 0.6, DROPS[i]));
      if (b >= DROPS[i] - 0.6) g.oval(cx + dx, lerp(cy - 240, cy + dy, k), rx, ry, INK, null, 0);
    });
    if (b >= DROPS[2]) g.chip(T.face, cx + 150, cy - 110, { size: 28, align: "center", fill: "#fff3c4", scale: pop(b, DROPS[2], 0.4) });
    // things that were never meant to be a face
    const a = pop(b, 5.4, 0.4), h = pop(b, 6.4, 0.4), by = pop(b, 8.4, 0.4);
    g.at(96, 540, { scale: a }, () => {
      g.rr(-48, -60, 96, 120, 16, PAPER, INK, 4);
      for (const d of [-1, 1]) g.rr(d * 18 - 5, -30, 10, 30, 4, INK, null, 0);
      g.oval(0, 30, 9, 9, INK, null, 0);
    });
    if (a > 0) g.chip(T.socket, 96, 630, { size: 18, align: "center", fill: PAPER, scale: a });
    g.at(250, 548, { scale: h }, () => {
      g.path([[-66, -30], [0, -84], [66, -30]]);
      g.paint(RED, INK, 4);
      g.rr(-54, -30, 108, 88, 6, "#ffe9c4", INK, 4);
      for (const d of [-1, 1]) g.rr(d * 26 - 12, -14, 24, 24, 4, "#8fd3ff", INK, 3.5);
      g.rr(-12, 24, 24, 34, 4, "#c79a6b", INK, 3.5);
    });
    if (h > 0) g.chip(T.house, 250, 630, { size: 18, align: "center", fill: PAPER, scale: h });
    if (by > 0) g.chip(T.baby, 300, 446, { size: 20, align: "center", fill: "#ffd9e2", scale: by });
    g.mochi(HOST, b >= DROPS[2] ? "win" : "idle", 450, 668, 150, { ...bob(b, 0, 0.06), flip: true });
    board(g, s, 1);
  },
};

const WAKE = 5; // the tools open their eyes
const tools = {
  id: "tools", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    wall(g, s, NIGHT, "rgba(255,255,255,0.08)");
    g.oval(450, 200, 40, 40, "#fff3a8", INK, 4);
    g.c.fillStyle = "#2b2a5a";
    g.c.fillRect(0, 600, W, 100);
    g.line(0, 600, W, 600, INK, 4);
    const awake = b >= WAKE;
    const up = (i) => (awake ? hop(b, i * 0.33) * 26 : 0);
    // an umbrella, a teapot and a straw sandal that somebody used for a very long time
    g.at(196, 596 - up(0), { rot: awake ? 0.08 * Math.sin(b * Math.PI) : 0.25 }, () => {
      g.line(0, 0, 0, -70, INK, 6);
      g.path([[-62, -70], [0, -190], [62, -70]]);
      g.paint("#e8788f", INK, 4);
      face(g, 0, -104, 1.2, awake ? 1 : 0);
    });
    g.at(340, 596 - up(1), {}, () => {
      g.c.beginPath();
      g.c.moveTo(52, -60);
      g.c.quadraticCurveTo(96, -70, 92, -106);
      g.paint(null, INK, 11);
      g.oval(-62, -58, 18, 26, null, INK, 8);
      g.oval(0, -54, 58, 52, "#8fd3ff", INK, 4);
      g.rr(-22, -118, 44, 14, 6, "#8fd3ff", INK, 4);
      face(g, 0, -56, 1.3, awake ? 1 : 0);
    });
    g.at(468, 596 - up(2), { rot: awake ? -0.06 * Math.sin(b * Math.PI) : 0 }, () => {
      g.oval(0, -22, 54, 22, "#e6c98a", INK, 4);
      g.path([[-26, -30], [0, -14], [26, -30]], false);
      g.paint(null, RED, 6);
      if (awake) {
        g.oval(0, -70, 30, 26, "#e6c98a", INK, 4);
        face(g, 0, -68, 1, 1);
      }
    });
    // the years go by
    const years = Math.round(lerp(1, 100, ease.inOut(seg(b, 0.6, WAKE - 0.3))));
    g.chip(`${years}${T.years}`, 120, 250, { size: 34, align: "center", fill: years >= 100 ? GOLD : PAPER, scale: pop(b, 0.4, 0.4) * (1 + 0.15 * jolt(b, WAKE, 1)) });
    if (b >= 7) g.chip(T.story, 300, 330, { size: 20, align: "center", fill: "#cfd5ff", scale: pop(b, 7, 0.3) });
    if (b >= 9.4) g.chip(T.care, 300, 384, { size: 21, align: "center", fill: "#fff3c4", scale: pop(b, 9.4, 0.3) });
    for (let i = 0; i < 6; i++) g.star(40 + i * 62 + (i % 2) * 20, 150 + ((i * 53) % 90), 6 + 2 * Math.sin(t * 3 + i), "#fff3a8");
    g.mochi(HOST, awake ? "hurt" : "idle", 60, 690, 120, bob(b, 0, 0.05));
    board(g, s, 2);
  },
};

const PINS = [2.4, 3.6, 4.8, 6]; // the needles go in, one at a time
const needles = {
  id: "needles", beats: 12,
  draw(g, s) {
    const { b, T } = s;
    wall(g, s, "#eef6ff", "rgba(74,155,232,0.10)");
    torii(g, 66, 610, 0.5);
    // a block of tofu on a stand
    g.rr(110, 520, 300, 22, 8, "#c79a6b", INK, 4);
    for (const x of [140, 380]) g.line(x, 542, x, 606, INK, 7);
    const wob = 1 + 0.03 * PINS.reduce((m, at) => Math.max(m, jolt(b, at, 1)), 0);
    g.at(260, 520, { sy: wob, sx: 2 - wob }, () => g.rr(-120, -110, 240, 110, 16, PAPER, INK, 5));
    g.text(T.tofu, 260, 480, 24, { fill: SOFT, weight: 800, max: 160 });
    PINS.forEach((at, i) => {
      if (b < at - 0.8) return;
      const k = ease.in(seg(b, at - 0.8, at));
      const x = 176 + i * 56;
      const top = lerp(140, 356, k);
      const bent = i % 2 ? 10 : -10;
      for (const [colour, lw] of [[INK, 9], ["#c9d2dd", 4.5]]) { // a broken, bent needle
        g.line(x, top, x + bent, top + 34, colour, lw);
        g.line(x + bent, top + 34, x + bent, top + 64, colour, lw);
      }
      g.oval(x, top - 6, 6, 8, null, INK, 3.5);
    });
    if (b >= 6.6) g.bubble(T.thanks, 400, 290, { size: 24, scale: pop(b, 6.6, 0.4), max: 220, side: 1 });
    if (b >= 9) g.chip(T.dates, 250, 640, { size: 21, align: "center", fill: "#fff3c4", scale: pop(b, 9, 0.3) });
    // Fox bows to them
    const bow = ease.inOut(seg(b, 6.4, 7.2)) * (1 - seg(b, 8.6, 9.2));
    g.mochi(HOST, "idle", 468, 668 + bow * 14, 140, { flip: true, rot: -bow * 0.28 });
    board(g, s, 3);
  },
};

const scroll = {
  id: "scroll", beats: 12,
  draw(g, s) {
    const { b, T } = s;
    wall(g, s, "#f3ecd8", "rgba(160,124,104,0.12)");
    // the scroll unrolls from the left
    const open = lerp(60, 492, ease.out(seg(b, 0.4, 2.4)));
    g.rr(30, 190, open - 30, 300, 6, "#f7efd9", INK, 4);
    g.c.save();
    g.c.beginPath();
    g.c.rect(34, 194, open - 38, 292);
    g.c.clip();
    g.line(40, 450, 500, 450, "rgba(90,58,44,0.35)", 3);
    for (const x of [70, 470]) for (let i = 0; i < 3; i++) g.line(x - 14 + i * 14, 450, x - 20 + i * 14, 420, "rgba(90,58,44,0.45)", 3); // grass
    // a rabbit and a frog wrestle; the frog wins, as it does in the scroll
    const push = Math.sin(b * Math.PI) * 10;
    const thrown = ease.inOut(seg(b, 8, 9));
    beast(g, "rabbit", 222 + push - thrown * 60, 450 - Math.sin(thrown * Math.PI) * 60, -0.2 - thrown * 1.4);
    beast(g, "frog", 318 + push + thrown * 10, 450 - (thrown >= 1 ? hop(b * 2) * 14 : 0), 0.2 * (1 - thrown));
    g.c.restore();
    for (const x of [30, open]) g.rr(x - 12, 176, 24, 328, 10, "#c79a6b", INK, 4);
    if (b >= 3 && b < 8) g.chip(T.sumo, 270, 250, { size: 24, align: "center", fill: PAPER, scale: pop(b, 3, 0.3) });
    if (b >= 5) g.chip(T.old, 150, 150, { size: 21, align: "center", fill: "#fff3c4", scale: pop(b, 5, 0.3) });
    if (b >= 9.4) {
      g.burst(420, 150, 70, { scale: pop(b, 9.4, 0.4), fill: GOLD, rot: 0.1 });
      g.text(T.treasure, 420, 152, 17, { fill: INK, weight: 900, max: 96, leading: 1.1 });
    }
    g.mochi(HOST, thrown >= 1 ? "win" : "idle", 96, 668, 140, bob(b, 0, 0.06));
    board(g, s, 4);
  },
};

const HARD = 9; // …and now it is hard to eat
const mascots = {
  id: "mascots", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    wall(g, s, "#e6f6ee", "rgba(63,174,140,0.13)");
    g.c.fillStyle = "#c9eedd";
    g.c.fillRect(0, 560, W, 140);
    g.line(0, 560, W, 560, INK, 4);
    // a banner across the street
    g.line(20, 150, 520, 150, INK, 3.5);
    for (let i = 0; i < 9; i++) {
      g.path([[40 + i * 56, 150], [84 + i * 56, 150], [62 + i * 56, 186 + 4 * Math.sin(t * 3 + i)]]);
      g.paint(DOTS[i % 4], INK, 3);
    }
    const who = [
      // a hill, a traffic cone, a manju and a post box: each with a face and a name
      (g2) => { g2.path([[-56, 0], [0, -104], [56, 0]]); g2.paint("#9dd98a", INK, 4); face(g2, 0, -40, 1); },
      (g2) => { g2.path([[-30, -8], [-10, -110], [10, -110], [30, -8]]); g2.paint("#ff9a4d", INK, 4); g2.rr(-42, -10, 84, 12, 4, "#ff9a4d", INK, 4); g2.rr(-19, -74, 38, 12, 0, PAPER, null, 0); face(g2, 0, -42, 0.8); },
      (g2) => manju(g2, 0, 0, 52),
      (g2) => { g2.rr(-8, -40, 16, 40, 0, RED, INK, 4); g2.rr(-40, -120, 80, 84, 16, RED, INK, 4); g2.rr(-24, -108, 48, 9, 4, INK, null, 0); face(g2, 0, -70, 0.9); },
    ];
    who.forEach((draw, i) => {
      const at = 1 + i * 1.1;
      const k = pop(b, at, 0.4);
      if (k <= 0) return;
      const x = 132 + i * 112;
      g.at(x, 556 - hop(b, i * 0.25) * 12, { scale: k }, () => draw(g));
      g.chip(T[`m${i + 1}`], x, 600, { size: 14, align: "center", fill: PAPER, scale: k });
    });
    // the manju is the one from the episode: it looks back
    if (b >= HARD) {
      g.bubble(T.hard, 350, 400, { size: 26, scale: pop(b, HARD, 0.4), max: 240 });
    }
    g.mochi(HOST, b >= HARD ? "hurt" : "win", 40, 668, 96, bob(b, 0, 0.06));
    board(g, s, 5);
  },
};

const recap = {
  id: "recap", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#fff3e6");
    g.dots("rgba(226,83,61,0.12)", 44, 6, t * 14);
    g.telop(T.recap, W / 2, 168, 54, { fill: RED, scale: slam(b, 0.2, 0.4) });
    g.line(80, 250, 80, lerp(250, 490, ease.out(seg(b, 0.4, 4.4))), INK, 6);
    T.keys.forEach((key, i) => {
      const k = pop(b, 0.8 + i * 0.9, 0.45);
      const y = 250 + i * 80;
      if (k <= 0) return;
      g.oval(80, y, 22 * k, 22 * k, DOTS[i], INK, 4);
      g.text(String(i + 1), 80, y + 1, 22 * k, { fill: "#fff", max: 30 });
      g.at(114, y, { scale: k }, () => {
        g.rr(0, -30, 400, 60, 18, PAPER, INK, 4);
        g.text(key, 200, 2, 24, { max: 370, weight: 800 });
      });
    });
    // the scene's last picture: a box of souvenir manju, every one of them looking up
    const laid = ease.out(seg(b, 1, 3));
    if (laid > 0) {
      g.at(0, (1 - laid) * 200, {}, () => {
        g.rr(250, 846, 270, 100, 12, "#c79a6b", INK, 4);
        g.rr(260, 856, 250, 80, 8, "#fff6dc", INK, 3);
        for (let i = 0; i < 4; i++) manju(g, 294 + i * 60, 926 + 2 * Math.sin(t * 2 + i), 26, 1);
      });
    }
    g.mochi(HOST, "win", 120, lerp(1200, 930, ease.back(seg(b, 5, 6))), 200, { ...bob(b, 0, 0.08) });
    g.bubble(T.bye, 150, 716, { size: 24, scale: pop(b, 6, 0.4) * (1 - seg(b, 8.6, 9)), max: 280, side: 1 });
    g.burst(392, 690, 108, { scale: pop(b, 9, 0.5), rot: 0.1 + Math.sin(b * Math.PI) * 0.04, fill: "#ff5a6e" });
    g.telop(T.exam, 392, 690, 50, { fill: "#fff", scale: pop(b, 9, 0.5), rot: 0.1, max: 166 });
  },
};

// ------------------------------------------------------------------ sound

// One song under the whole lesson, its own: a festival tune by the shrine, in D on the five notes of an old
// Japanese scale (D E G A B, no half steps), at 104 BPM. A small drum on the beat with a clap at the end of each
// second bar, a bass that stays on the root, plucked chords, and a flute-like lead that answers itself two bars at
// a time. The last bars drop the drums and let the tune slow to a held D, like the end of a lesson.
const YO = ["D3", "E3", "G3", "A3", "B3", "D4", "E4", "G4", "A4", "B4", "D5", "E5", "G5", "A5", "B5"];
const FEST = ["D", "G", "D", "A"];
const CLOSE = 8; // beats, at least
const score = (beats) => {
  const set = Math.max(0, Math.floor((beats - CLOSE) / 4) * 4);
  const rest = beats - set;
  const at = (rest - 1) * 0.4; // the last beat, in the band's own seconds
  return [
    ...band(set, {
      chords: FEST, drums: "k.h.k.hck.h.kkhc", bass: 0.28, bassStyle: "root", arp: 0.07, arpStyle: "pluck",
      scale: YO, melody: ["a_9_8_a_", "c_b_a___", "8_9_a_c_", "b_a_9___", "d_c_a_c_", "b_a_8_9_", "a_8_7_8_", "5___a___"], wave: "soft", lead: 0.3,
    }),
    ...shifted([
      ...band(rest - 1, {
        chords: ["G", "A", "D", "D"], drums: "........", bass: 0.24, bassStyle: "root", arp: 0.07, arpStyle: "pluck",
        scale: YO, melody: ["c___b___", "a___8___", "9___7___", "5_______"], wave: "tri", lead: 0.26,
      }),
      ...["D2", "A3", "D4", "A4"].map((name, i) => ({ w: i ? "soft" : "tri", f: note(name), t: at + i * 0.04, d: 0.9, v: i ? 0.16 : 0.3, env: "soft" })),
    ], set),
  ];
};

// A shrine bell: struck once when something old is thanked.
const BELL = { voices: [{ w: "tri", f: note("D5"), t: 0, d: 1.2, v: 0.4, env: "decay" }, { w: "tri", f: note("A5"), t: 0.02, d: 1, v: 0.22, env: "decay" }] };
const said = (line) => ({ say: line, who: "host", slow: true });
const CUES = {
  title: (T) => [[0.4, "swish", 0.4], [2, "bighit", 0.6], [3.5, "bighit", 0.5], [5, "hello", 0.4], [5.2, said(T.hello), 0.6], [5.5, "pon", 0.4]],
  dots: (T) => [[1.2, said(T.r1), 0.6], ...DROPS.map((at) => [at, "pon", 0.5]), [DROPS[2] + 0.1, "good", 0.4], [5.4, "select", 0.35], [6.4, "select", 0.35], [8.4, "candy", 0.35]],
  tools: (T) => [[0.4, "night", 0.4], [1.2, said(T.r2), 0.6], [WAKE, "huh", 0.5], [WAKE, "bighit", 0.4], [7, "select", 0.35], [9.4, "good", 0.4]],
  needles: (T) => [[1.2, said(T.r3), 0.6], ...PINS.map((at) => [at, "pon", 0.45]), [6.6, BELL, 0.6], [6.8, said(T.thanks), 0.5], [9, "select", 0.35]],
  scroll: (T) => [[0.4, "swish", 0.5], [1.2, said(T.r4), 0.6], [3, "hello", 0.4], [5, "select", 0.35], [8, "swish", 0.5], [9, "bighit", 0.5], [9.4, "star", 0.5]],
  mascots: (T) => [[1.2, said(T.r5), 0.6], ...[0, 1, 2, 3].map((i) => [1 + i * 1.1, "pon", 0.45]), [HARD, "huh", 0.5], [HARD + 0.2, said(T.hard), 0.5]],
  recap: (T) => [...T.keys.map((_, i) => [0.8 + i * 0.9, "select", 0.35]), [6, said(T.bye), 0.6], [9, "pon", 0.5], [9.2, "good", 0.4], [10, BELL, 0.5]],
};

export const show = makeShow({
  id: "faces-everywhere",
  host: HOST,
  text: TEXT,
  cast: [],
  scenes: [title, dots, tools, needles, scroll, mascots, recap],
  score,
  cues: CUES,
  voices: { host: note("B4") },
  blink: 0.5,
  bar: RED,
  bpm: BPM,
});
