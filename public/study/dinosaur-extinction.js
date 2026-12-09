// "Peacock Mochi's Earth Class: why did the dinosaurs disappear?". A one-minute lesson for the Study tab, made like
// an episode of Mochi TV (public/shows/): every frame is a pure function of the time. Peacock Mochi teaches it,
// because birds are the dinosaurs that are still here. Seven things, one a scene, each with a chip in the corner and
// a board at the bottom that gives the word, how to read it, and one line of what it means:
//   165 million years of dinosaurs · the 10 km asteroid near the Yucatan, 66 million years ago · the Chicxulub
//   crater, about 180 km across · the thin iridium layer (the Alvarez team, 1980) · impact winter and the broken
//   food chain · about three quarters of species gone (and, some think, India's volcanoes) · small mammals and birds
//   survived, and birds are dinosaurs.
// Then the latest news (July 2026, Science Advances): nickel in the thin clay layer shows the asteroid was a rare,
// dry kind with little sulfur, from far out in the solar system, so the long cold came mostly from dust. The asteroid
// is still the cause; this only tells more of how.
// It ends on the main points again, as a list, and sends the class to the exam (public/study/topics.js asks about exactly
// these things). The dinosaurs are drawn here with the pen, round as mochi. Nobody is hurt on screen: they look
// worried, they fade away. Tempo: 120 BPM, 136 beats (68 s).
import { W, INK, lerp, seg, rnd, ease, pop, slam } from "../shows/stage.js";
import { frac, hop, bob, within, shaken, jolt, band, tone, makeShow } from "../shows/trip.js";
import { note } from "../sound.js";

const BPM = 120;
const HOST = "peacock";
const PAPER = "#fffdf6";
const PINK = "#ff8fa3";
const SOFT = "#a07c68";
const GOLD = "#ffd23f";
const SEA = "#4fa8d8";
const RED = "#e23d4b";
const LEAF = "#7cc46a";
const CREAM = "#fff1c9";
const GREY = "#9a9499";

const TEXT = {
  ja: {
    channel: "クジャクもちの ちきゅう教室",
    series: "1ぷんで わかる！", title: "きょうりゅうは\nなぜ いなくなった？", hello: "とりの せんせい\nだよ！",
    y1: "2おく3000まん〜6600まんねん まえ", r1: "きょうりゅうの じだい", t1: "1おく6500まんねん", l1: "やく2おく3000まんねん まえから\n6600まんねん まえまで、地球に くらした", span: "とっても ながい！",
    y2: "6600まんねん まえ", r2: "しょうわくせい", t2: "小惑星", l2: "はば やく10kmの 小惑星が、メキシコの\nユカタン半島の ちかくに ぶつかった", size10: "はば やく10km", look: "あれ なに？", boom: "ドーン！", where: "メキシコ・ユカタン半島",
    y3: "メキシコ", r3: "ぶつかった あとの くぼみ", t3: "チクシュルーブ", l3: "クレーター（大きな くぼみ）の\nさしわたしは やく180km", km: "やく180km", tiny: "おおきすぎる！",
    y4: "1980ねん", r4: "てがかりの 金ぞく", t4: "イリジウム", l4: "小惑星に 多い 金ぞく。せかいじゅうの\nその ころの 地そうに うすく あった", layer: "この うすい そう！", alvarez: "アルバレスたちが 見つけた", ir: "Ir",
    y5: "なんねんも", r5: "しょうとつの ふゆ", t5: "衝突の冬", l5: "ほこりと すすで 何年も 日が ささない。\nくらくて さむくて、しょくぶつが そだたない", cold: "くらい… さむい…", chain: "たべものの つながり", broken: "きれた！",
    y6: "そして…", r6: "やく 4ぶんの3の しゅるいが", t6: "いなくなった", l6: "とり いがいの きょうりゅうは みんな きえた。\nインドの 火山も えいきょう した という せつも", pct: "やく75%", india: "インドの 火山も？",
    y7: "いまも", r7: "いきのこった なかま", t7: "とりは きょうりゅう！", l7: "小さな ほにゅうるいと とりが いきのこった。\nとりは きょうりゅうの しそん なんだ！", mammal: "ほにゅうるい", bird: "とり", me: "ぼくも\nきょうりゅうの なかま！",
    y8: "2026ねん 7がつ", news: "さいしん ニュース", r8: "ニッケルで わかった", t8: "さむさの もとは ほこり", l8: "イオウの すくない めずらしい 小惑星だった。\nながい さむさは おもに ほこりの せい", ni: "Ni", rare: "めずらしい しゅるい", far: "とおくから きた？", still: "やっぱり げんいんは\n小惑星！",
    recap: "まとめ", keys: ["1おく6500まんねん くらした", "はば10kmの 小惑星", "チクシュルーブ 180km", "イリジウムの うすい そう", "ほこりで しょうとつの ふゆ", "とりは いきている きょうりゅう"], exam: "つぎは\nテスト！", bye: "おぼえた かな？",
  },
  en: {
    channel: "Peacock Mochi's Earth Class",
    series: "In one minute!", title: "Why Did the\nDinosaurs Disappear?", hello: "A bird\nteaches today!",
    y1: "230 to 66 million years ago", r1: "the age of dinosaurs", t1: "165 million years", l1: "From about 230 to 66 million years ago,\ndinosaurs lived all over the Earth", span: "That's SO long!",
    y2: "66 million years ago", r2: "a rock from space", t2: "Asteroid", l2: "An asteroid about 10 km wide hit Earth\nnear the Yucatan Peninsula in Mexico", size10: "About 10 km wide", look: "What's that?", boom: "BOOM!", where: "Yucatan, Mexico",
    y3: "Mexico", r3: "the hole it left", t3: "Chicxulub", l3: "The crater, a giant bowl in the ground,\nis about 180 km across", km: "About 180 km", tiny: "It's HUGE!",
    y4: "1980", r4: "the clue", t4: "Iridium", l4: "A metal common in asteroids, in a thin\nlayer of rock found all over the world", layer: "This thin layer!", alvarez: "Found by the Alvarez team", ir: "Ir",
    y5: "For years", r5: "dark, cold years", t5: "Impact winter", l5: "Dust and soot hid the sun for years.\nIt got dark and cold, and plants struggled", cold: "So dark... so cold...", chain: "The food chain", broken: "Broken!",
    y6: "And so...", r6: "about three quarters of all species", t6: "Disappeared", l6: "Every dinosaur but the birds was gone.\nSome think volcanoes in India added stress", pct: "About 75%", india: "India's volcanoes?",
    y7: "Still today", r7: "the survivors", t7: "Birds are dinosaurs!", l7: "Small mammals and birds survived.\nBirds come from dinosaurs!", mammal: "Mammals", bird: "Birds", me: "I'm part of\nthe dinosaur family!",
    y8: "July 2026", news: "Latest news", r8: "what nickel told us", t8: "Dust made the cold", l8: "It was a rare, dry asteroid with little sulfur.\nSo mostly dust hid the sun for so long", ni: "Ni", rare: "Rare type", far: "From far away?", still: "Still, the asteroid\nwas the cause!",
    recap: "Recap", keys: ["Lived 165 million years", "A 10 km asteroid", "Chicxulub: 180 km", "A thin iridium layer", "Impact winter: dust hid the sun", "Birds are living dinosaurs"], exam: "Now,\nthe exam!", bye: "Got it all?",
  },
};
const DOTS = [GOLD, "#ffb347", "#b88a58", GREY, "#4a4452", SEA];

// ------------------------------------------------------------------ the dinosaurs, round as mochi

/** An eye with a shine, a blush and a mouth, for a head facing right: the eye at (x, y). */
function face(g, x, y, r, sad = false) {
  g.oval(x, y, r, r * 1.2, "#2e2a33", null, 0);
  g.oval(x + r * 0.35, y - r * 0.45, r * 0.38, r * 0.38, "#fff", null, 0);
  g.oval(x - r * 0.3, y + r * 1.9, r * 0.9, r * 0.55, "rgba(255,120,140,0.45)", null, 0);
  const c = g.c;
  c.beginPath();
  if (sad) c.arc(x + r * 2, y + r * 2.9, r * 0.8, Math.PI * 1.15, Math.PI * 1.85);
  else c.arc(x + r * 2, y + r * 1.5, r * 0.8, Math.PI * 0.15, Math.PI * 0.85);
  g.paint(null, INK, 3);
}

/**
 * A dinosaur standing with its feet at (x, y), facing right, `k` times its size. `kind` is "long" (a long neck,
 * about 230 tall), "horn" (a frill and three horns, about 130) or "rex" (on two legs, about 185).
 */
function dino(g, x, y, k, { kind = "long", fill, flip = false, rot = 0, sway = 0, sad = false, alpha = 1 } = {}) {
  if (k <= 0 || alpha <= 0) return;
  const body = fill ?? { long: "#8fd17a", horn: "#f2a65a", rex: "#9fb8ff" }[kind];
  const spot = "rgba(90,58,44,0.18)";
  g.at(x, y, { sx: k * (flip ? -1 : 1), sy: k, rot, alpha }, () => {
    if (kind === "long") {
      g.path([[-50, -76], [-170, -36 + sway * 10], [-160, -24 + sway * 10], [-50, -38]]);
      g.paint(body, INK, 4);
      for (const lx of [-56, -22, 24, 54]) g.rr(lx - 12, -52, 26, 52, 10, body, INK, 4);
      g.at(60, -96, { rot: 0.42 + sway * 0.05 }, () => g.rr(-17, -120, 34, 132, 17, body, INK, 4));
      g.oval(0, -72, 84, 48, body, INK, 4);
      g.oval(6, -50, 52, 16, CREAM, null, 0);
      for (const [sx, sy, r] of [[-34, -92, 11], [-6, -102, 8], [20, -90, 10]]) g.oval(sx, sy, r, r * 0.7, spot, null, 0);
      const hx = 112 + sway * 4;
      g.oval(hx, -206, 36, 25, body, INK, 4);
      face(g, hx + 6, -212, 5, sad);
    } else if (kind === "horn") {
      g.path([[-50, -66], [-136, -30 + sway * 8], [-50, -28]]);
      g.paint(body, INK, 4);
      for (const lx of [-46, -16, 22, 48]) g.rr(lx - 12, -44, 26, 44, 10, body, INK, 4);
      g.oval(0, -60, 72, 42, body, INK, 4);
      g.oval(4, -40, 44, 14, CREAM, null, 0);
      g.oval(64, -84, 34, 42, "#e57a5a", INK, 4);
      for (let i = 0; i < 5; i++) g.oval(64 + Math.cos(-1.6 + i * 0.6) * 28, -84 + Math.sin(-1.6 + i * 0.6) * 34, 5, 5, CREAM, null, 0);
      g.oval(88, -62, 34, 27, body, INK, 4);
      g.path([[80, -84], [90, -122], [100, -82]]);
      g.paint(CREAM, INK, 3);
      g.path([[108, -72], [124, -92], [120, -64]]);
      g.paint(CREAM, INK, 3);
      face(g, 92, -68, 4.5, sad);
    } else {
      g.path([[-20, -64], [-120, -18 + sway * 8], [-24, -30]]);
      g.paint(body, INK, 4);
      for (const lx of [-18, 16]) g.rr(lx - 13, -42, 28, 42, 10, body, INK, 4);
      g.oval(0, -84, 48, 58, body, INK, 4);
      g.oval(10, -76, 26, 38, CREAM, null, 0);
      g.rr(34, -104, 22, 11, 5, body, INK, 3.5);
      g.oval(28, -152, 50, 36, body, INK, 4);
      for (const [sx, sy] of [[0, -176], [-20, -166]]) g.oval(sx, sy, 8, 5, spot, null, 0);
      face(g, 40, -162, 6, sad);
    }
  });
}

/** A little bird, `k` times about 50 wide, flapping with `flap` 0…1. */
function birdie(g, x, y, k, { fill = "#6fc3e8", flap = 0, flip = false } = {}) {
  if (k <= 0) return;
  g.at(x, y, { sx: k * (flip ? -1 : 1), sy: k }, () => {
    g.path([[-20, -2], [-34, -10], [-32, 6]]);
    g.paint(fill, INK, 3);
    g.oval(0, 0, 24, 19, fill, INK, 3.5);
    g.oval(4, 6, 13, 8, CREAM, null, 0);
    g.path([[22, -6], [36, -1], [22, 4]]);
    g.paint("#ffb347", INK, 3);
    g.at(-4, -2, { sy: lerp(1, -1, flap) }, () => {
      g.path([[-10, 0], [6, 0], [-2, -22]]);
      g.paint(fill, INK, 3);
    });
    g.oval(12, -6, 3, 3.6, "#2e2a33", null, 0);
  });
}

/** A small furry mammal of the time, about 60 wide. */
function critter(g, x, y, k) {
  if (k <= 0) return;
  g.at(x, y, { scale: k }, () => {
    g.c.beginPath();
    g.c.moveTo(-24, -10);
    g.c.quadraticCurveTo(-50, -8, -46, -34);
    g.paint(null, INK, 3);
    g.oval(0, -16, 28, 18, "#b98f6a", INK, 3.5);
    g.oval(12, -32, 9, 9, "#e8b8a0", INK, 3);
    g.oval(28, -14, 4, 4, "#2e2a33", null, 0);
    g.oval(14, -20, 3.4, 4, "#2e2a33", null, 0);
    g.oval(8, -8, 6, 3.5, "rgba(255,120,140,0.45)", null, 0);
  });
}

/** A fern, drooping and turning brown with `droop` 0…1. */
function fern(g, x, y, k, droop = 0) {
  const leaf = droop > 0.5 ? "#b8a26a" : LEAF;
  g.at(x, y, { scale: k }, () => {
    g.line(0, 0, 0, -70 + droop * 20, "#5c8a3a", 5);
    for (let i = 0; i < 3; i++) {
      for (const side of [-1, 1]) {
        g.at(0, -26 - i * 18 + droop * 8, { rot: side * (1 + droop * 0.9) }, () => g.oval(0, -18, 8, 20, leaf, INK, 3));
      }
    }
  });
}

/** A lumpy rock from space. */
function asteroid(g, x, y, r, rot) {
  g.at(x, y, { rot }, () => {
    const shape = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const d = r * (0.82 + rnd(i + 3) * 0.26);
      shape.push([Math.cos(a) * d, Math.sin(a) * d]);
    }
    g.path(shape);
    g.paint("#8a8390", INK, 4);
    for (const [cx, cy, cr] of [[-0.3, -0.2, 0.22], [0.3, 0.25, 0.16], [0.15, -0.4, 0.1]]) g.oval(cx * r, cy * r, cr * r, cr * r * 0.8, "#6e6873", null, 0);
  });
}

/** The Earth, `r` across, with a star where the rock came down (`mark` 0…1). */
function globe(g, x, y, r, mark) {
  const c = g.c;
  g.oval(x, y, r, r, SEA, INK, 4);
  c.save();
  c.beginPath();
  c.arc(x, y, r - 2, 0, Math.PI * 2);
  c.clip();
  g.oval(x - r * 0.45, y - r * 0.4, r * 0.5, r * 0.34, LEAF, INK, 3);
  g.oval(x - r * 0.08, y + r * 0.42, r * 0.26, r * 0.44, LEAF, INK, 3);
  g.oval(x + r * 0.7, y - r * 0.2, r * 0.3, r * 0.5, LEAF, INK, 3);
  c.restore();
  g.star(x - r * 0.24, y - r * 0.06, r * 0.22, RED, { scale: mark, rot: mark * 2 });
}

// ------------------------------------------------------------------ props

/** The board at the bottom of every scene: how the word is read, the word, and what it means. */
function board(g, s, n) {
  const { b, T } = s;
  g.rr(-10, 700, W + 20, 280, 0, "#fff1dc", INK, 4);
  g.at(0, lerp(300, 0, ease.out(seg(b, 0.2, 1))), {}, () => {
    g.rr(22, 676, W - 44, 232, 28, PAPER, INK, 5);
    g.text(T[`r${n}`], W / 2, 712, 22, { fill: SOFT, weight: 800, max: W - 90 });
    g.telop(T[`t${n}`], W / 2, 768, 58, { fill: PINK, scale: pop(b, 1, 0.5), max: W - 120 });
    if (b >= 2.6) g.text(T[`l${n}`], W / 2, 854, 24, { max: W - 84, weight: 800, leading: 1.42 });
  });
}

function hills(g, y, fill, seed = 0) {
  const c = g.c;
  c.beginPath();
  c.moveTo(0, y + 40);
  for (let x = 0; x <= W; x += 30) c.lineTo(x, y - 22 * Math.sin(x / 70 + seed) - 12 * Math.sin(x / 31 + seed * 2));
  c.lineTo(W, 700);
  c.lineTo(0, 700);
  c.closePath();
  g.paint(fill, INK, 4);
}

/** The land of long ago: a sky, a volcano far off, hills and the ground. */
function longAgo(g, t, top = "#9bd8ff") {
  g.sky(top, "#fff1d6", 700);
  for (let i = 0; i < 3; i++) g.puff(((rnd(i) * 700 + t * (8 + i * 4)) % 700) - 80, 200 + i * 56, 28 + i * 6, 0.85);
  hills(g, 520, "#a8d88a", 2);
  g.rr(-10, 610, W + 20, 110, 0, "#d9c48e", INK, 4);
}

/** An arrow from (x1, y) to (x2, y). */
function arrow(g, x1, x2, y, stroke = INK) {
  g.line(x1, y, x2, y, stroke, 5);
  g.path([[x2 - 12, y - 10], [x2 + 2, y], [x2 - 12, y + 10]], false);
  g.paint(null, stroke, 5);
}

/** A fossil bone in the rock. */
function bone(g, x, y, rot) {
  g.at(x, y, { rot }, () => {
    g.rr(-22, -5, 44, 10, 5, "#f6ecd4", INK, 2.5);
    for (const side of [-1, 1]) for (const up of [-1, 1]) g.oval(side * 22, up * 5, 6, 6, "#f6ecd4", INK, 2.5);
  });
}

function volcano(g, t, x, y, k) {
  g.at(x, y, { scale: k }, () => {
    for (let i = 0; i < 4; i++) {
      const p = frac(t * 0.4 + i / 4);
      g.puff(-4 + p * 30, -110 - p * 120, 14 + p * 24, 0.8 * (1 - p));
    }
    g.path([[-90, 0], [-24, -104], [24, -104], [90, 0]]);
    g.paint("#8a6a5a", INK, 4);
    g.path([[-24, -104], [-12, -80], [0, -96], [12, -78], [24, -104]]);
    g.paint("#ff7a4a", INK, 3);
  });
}

// ------------------------------------------------------------------ the scenes

const title = {
  id: "title", beats: 8, chips: false,
  draw(g, s) {
    const { b, T, t } = s;
    shaken(g, jolt(b, 2, 12), Math.floor(t * 30), () => {
      g.rays(W / 2, 560, { turn: t * 0.4, a: "#d8f5c0", b: "#b9e89a" });
      g.dots("rgba(255,255,255,0.3)", 44, 5, t * 20);
      g.chip(T.series, W / 2, 150, { size: 26, fill: "#fff3c4", scale: pop(b, 0.6, 0.4), align: "center" });
      g.telop(T.title, W / 2, 284, 64, { scale: slam(b, 2), max: W - 60 });
      dino(g, 110, lerp(1200, 900, ease.back(seg(b, 3, 4))), 0.95, { kind: "long", sway: Math.sin(t * 3) });
      dino(g, 450, lerp(1200, 910, ease.back(seg(b, 3.4, 4.4))), 0.9, { kind: "rex", flip: true, sway: Math.sin(t * 3 + 1) });
      g.mochi(HOST, "win", 280, lerp(1300, 936, ease.back(seg(b, 3.8, 4.8))), 230, { ...bob(b, 0, 0.08) });
      g.bubble(T.hello, 280, 690, { size: 30, scale: pop(b, 5, 0.5), max: 300 });
    });
  },
};

const age = {
  id: "age", beats: 16, label: "y1",
  draw(g, s) {
    const { b, T, t } = s;
    longAgo(g, t);
    volcano(g, t, 440, 560, 0.5);
    for (const [x, k] of [[40, 0.9], [300, 0.7], [510, 1]]) fern(g, x, 640, k, 0);
    dino(g, lerp(-200, 170, ease.out(seg(b, 0.6, 3))), 660, 0.9, { kind: "long", sway: Math.sin(t * 2.4) });
    dino(g, lerp(700, 390, ease.out(seg(b, 2, 4))), 676 - hop(b, 0.3) * 6, 0.8, { kind: "horn", flip: true, sway: Math.sin(t * 3) });
    dino(g, lerp(-160, 300, ease.out(seg(b, 3.4, 5.4))), 690 - hop(b * 2) * 10, 0.55, { kind: "rex" });
    // 165 million years, as a bar that fills
    const fill = ease.inOut(seg(b, 5, 9));
    g.rr(60, 190, 420, 34, 17, PAPER, INK, 4);
    if (fill > 0.02) g.rr(64, 194, 412 * fill, 26, 13, LEAF, null, 0);
    g.chip(T.span, W / 2, 262, { size: 26, fill: "#fff3c4", scale: pop(b, 9, 0.5), align: "center" });
    g.mochi(HOST, "idle", 476, 668, 104, { ...bob(b, 0.5), flip: true });
    board(g, s, 1);
  },
};

const BOOM = 7;
const impact = {
  id: "impact", beats: 16, label: "y2",
  draw(g, s) {
    const { b, T, t } = s;
    const hit = b >= BOOM;
    shaken(g, jolt(b, BOOM, 20) + jolt(b, BOOM + 1, 10), Math.floor(t * 30), () => {
      longAgo(g, t, hit ? "#ffb070" : "#9bd8ff");
      g.flash(0.35 * seg(b, BOOM, BOOM + 2), "#ff9a4a");
      // the rock comes down beyond the hills
      if (!hit) {
        const p = ease.in(seg(b, 1, BOOM));
        const ax = lerp(560, 300, p);
        const ay = lerp(90, 560, p);
        const r = lerp(16, 46, p);
        const len = 140 + p * 180;
        g.path([[ax + 0.89 * r, ay + 0.45 * r], [ax + 0.45 * len, ay - 0.89 * len], [ax - 0.89 * r, ay - 0.45 * r]]);
        g.paint("#ff9a4a", INK, 3);
        g.path([[ax + 0.5 * r, ay + 0.25 * r], [ax + 0.3 * len, ay - 0.6 * len], [ax - 0.5 * r, ay - 0.25 * r]]);
        g.paint("#ffe14d", null, 0);
        asteroid(g, ax, ay, r, t * 2);
        g.chip(T.size10, 330, 200, { size: 22, fill: "#fff3c4", scale: pop(b, 2.4, 0.4) * (1 - seg(b, 5.6, 6)), align: "center" });
      } else {
        for (let i = 0; i < 9; i++) {
          const p = seg(b, BOOM + i * 0.12, BOOM + 5);
          g.puff(300 + (rnd(i) - 0.5) * 420 * p, 560 - p * (240 + rnd(i + 4) * 140), 30 + p * 60, 0.95);
        }
        g.burst(300, 560, 90, { fill: "#ffe14d", scale: 1 - seg(b, BOOM, BOOM + 1.6), rot: t });
      }
      const fear = hit ? hop(b * 2) * 10 : 0;
      dino(g, 120, 668 - fear, 0.62, { kind: "long", sad: hit, sway: Math.sin(t * 2) });
      dino(g, 300, 684 - fear, 0.5, { kind: "rex", sad: hit });
      if (within(b, 3, BOOM)) g.bubble(T.look, 300, 560, { size: 22, scale: pop(b, 3, 0.4), max: 200 });
      g.telop(T.boom, W / 2, 330, 72, { scale: slam(b, BOOM) * (1 - seg(b, BOOM + 2.4, BOOM + 3)), rot: -0.08 });
      // where on Earth
      const k = pop(b, 10, 0.6);
      if (k > 0) g.at(400, 260, { scale: k }, () => globe(g, 0, 0, 74, pop(b, 10.8, 0.5)));
      g.chip(T.where, 400, 362, { size: 22, fill: "#fff3c4", scale: pop(b, 11.4, 0.4), align: "center" });
      g.mochi(HOST, hit ? "hurt" : "idle", 476, 668, 104, { flip: true });
    });
    g.flash(0.8 * (1 - seg(b, BOOM, BOOM + 0.5)) * (hit ? 1 : 0));
    board(g, s, 2);
  },
};

const crater = {
  id: "crater", beats: 14, label: "y3",
  draw(g, s) {
    const { b, T, t } = s;
    // seen from above: the sea at the top, the land below, and the bowl across the coast
    g.fill("#d9c48e");
    g.rr(-10, 140, W + 20, 170, 0, SEA, INK, 4);
    for (let i = 0; i < 8; i++) {
      const x = ((rnd(i) * 640 + t * 12) % 640) - 50;
      g.c.beginPath();
      g.c.arc(x, 180 + (i % 3) * 40, 14, Math.PI * 1.15, Math.PI * 1.85);
      g.paint(null, "rgba(255,255,255,0.6)", 3);
    }
    for (let i = 0; i < 6; i++) g.oval(40 + rnd(i) * 460, 330 + rnd(i + 5) * 300, 26, 14, "#c4ad74", null, 0);
    const k = pop(b, 0.6, 0.8);
    if (k > 0) {
      g.at(270, 410, { scale: k }, () => {
        g.oval(0, 0, 200, 130, "#b89a62", INK, 5);
        g.oval(0, 8, 150, 94, "#a7874f", INK, 3);
        g.oval(0, 16, 46, 26, "#c4a670", INK, 3);
      });
    }
    // the ruler across it
    const w = ease.out(seg(b, 3, 5));
    if (w > 0) {
      g.line(70, 580, lerp(70, 470, w), 580, RED, 6);
      g.line(70, 560, 70, 600, RED, 6);
      if (w >= 1) g.line(470, 560, 470, 600, RED, 6);
    }
    g.chip(T.km, 270, 580, { size: 28, fill: "#fff3c4", scale: pop(b, 5, 0.5), align: "center" });
    // a tiny mochi at the rim, for size
    g.mochi("mochi", "hurt", 470, 470 - hop(b * 2) * 6, 46, {});
    g.bubble(T.tiny, 450, 420, { size: 22, scale: pop(b, 7, 0.4), max: 200, side: -1 });
    g.mochi(HOST, "idle", 72, 668, 104, { ...bob(b, 0.5) });
    board(g, s, 3);
  },
};

const LAYERS = [[180, 90, "#e6c99a"], [270, 80, "#d4b07a"], [350, 64, "#c39a62"], [414, 18, "#5b5560"], [432, 90, "#b88a58"], [522, 90, "#a77a4a"], [612, 100, "#946a40"]];
const clue = {
  id: "clue", beats: 14, label: "y4",
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#f4e6c8");
    // the rock, cut open: older at the bottom, with the dinosaurs' bones only below the thin dark layer
    for (const [y, h, fill] of LAYERS) g.rr(-10, y, W + 20, h, 0, fill, INK, 3);
    [[90, 470, 0.3], [330, 490, -0.4], [200, 570, 0.1], [440, 640, 0.5], [120, 660, -0.2]].forEach(([x, y, rot]) => bone(g, x, y, rot));
    for (let i = 0; i < 7; i++) g.star(40 + i * 76, 423, 8 + rnd(i) * 4, "#e6e3f0", { scale: pop(b, 2.4 + i * 0.2, 0.4), rot: t * 2 + i });
    g.chip(T.layer, 250, 380, { size: 24, fill: "#fff3c4", scale: pop(b, 3.4, 0.4), align: "center" });
    // a magnifying glass along the layer
    const mx = lerp(60, 420, ease.inOut(seg(b, 1, 5)));
    g.line(mx + 40, 463, mx + 80, 520, "#7a4a30", 12);
    g.oval(mx, 423, 54, 54, "rgba(210,236,255,0.35)", INK, 7);
    g.burst(430, 250, 44, { fill: "#c9c4dc", scale: pop(b, 5, 0.5), rot: Math.sin(b * Math.PI) * 0.06 });
    if (b >= 5) g.telop(T.ir, 430, 252, 40, { fill: "#fff", scale: pop(b, 5, 0.5), max: 70 });
    g.chip(T.alvarez, W / 2, 166, { size: 22, fill: "#fff3c4", scale: pop(b, 6.4, 0.5), align: "center" });
    g.mochi("panda", "win", 110, 330 - hop(b, 0.2) * 8, 110, { wear: ["monocle"] });
    g.mochi(HOST, "idle", 476, 668, 100, { ...bob(b, 0.5), flip: true });
    board(g, s, 4);
  },
};

const BREAK = 11;
const winter = {
  id: "winter", beats: 16, label: "y5",
  draw(g, s) {
    const { b, T, t } = s;
    const dark = ease.out(seg(b, 0.4, 4));
    g.sky("#9bd8ff", "#fff1d6", 700);
    g.at(0, 0, { alpha: 1 - dark * 0.9 }, () => g.oval(430, 240, 46, 46, "#ffd35c", INK, 4));
    hills(g, 520, "#a8d88a", 2);
    g.rr(-10, 610, W + 20, 110, 0, "#d9c48e", INK, 4);
    for (const [x, k] of [[60, 1], [250, 0.8], [500, 0.9]]) fern(g, x, 640, k, seg(b, 2, 6));
    g.flash(dark * 0.55, "#3a3340");
    // dust and soot drifting down
    for (let i = 0; i < 28; i++) {
      const y = 130 + ((rnd(i + 7) * 560 + t * 30 * (0.5 + rnd(i))) % 560);
      g.oval(rnd(i) * W + Math.sin(t + i) * 10, y, 4, 4, `rgba(200,195,205,${(0.8 * dark).toFixed(2)})`, null, 0);
    }
    const shiver = Math.sin(t * 50) * 2 * dark;
    dino(g, 170 + shiver, 676, 0.6, { kind: "long", sad: dark > 0.5 });
    dino(g, 380 - shiver, 684, 0.62, { kind: "horn", sad: dark > 0.5, flip: true });
    g.chip(T.cold, W / 2, 170, { size: 24, fill: "#e6e3f0", scale: pop(b, 3, 0.4) * (1 - seg(b, 5.6, 6)), align: "center" });
    // the food chain: plants, the plant eater, the meat eater
    g.chip(T.chain, W / 2, 196, { size: 22, fill: "#fff3c4", scale: pop(b, 6, 0.4), align: "center" });
    const broken = b >= BREAK;
    [0, 1, 2].forEach((i) => {
      const k = pop(b, 6.4 + i * 0.6, 0.45);
      if (k <= 0) return;
      const x = 100 + i * 170;
      const fall = broken ? ease.in(seg(b, BREAK + i * 0.3, BREAK + 1.2 + i * 0.3)) : 0;
      g.at(x, 300 + fall * 20, { scale: k, rot: fall * (i - 1) * 0.3 }, () => {
        g.rr(-56, -56, 112, 112, 18, PAPER, INK, 4);
        if (i === 0) fern(g, 0, 40, 0.8, 0);
        if (i === 1) dino(g, -8, 44, 0.36, { kind: "long" });
        if (i === 2) dino(g, -4, 48, 0.46, { kind: "rex", sad: broken });
      });
    });
    [0, 1].forEach((i) => {
      if (b < 8.4 + i * 0.6) return;
      const x = 166 + i * 170;
      arrow(g, x - 4, x + 34, 300, broken ? GREY : INK);
      if (broken) {
        const k = pop(b, BREAK + i * 0.3, 0.4);
        g.at(x + 15, 300, { scale: k }, () => {
          g.line(-16, -16, 16, 16, RED, 7);
          g.line(-16, 16, 16, -16, RED, 7);
        });
      }
    });
    g.telop(T.broken, W / 2, 410, 48, { fill: "#fff", scale: slam(b, BREAK + 0.8), max: 300 });
    g.mochi(HOST, "hurt", 476, 668, 96, { flip: true });
    board(g, s, 5);
  },
};

const ROW = ["long", "horn", "rex", "long", "horn", "rex"];
const gone = {
  id: "gone", beats: 14, label: "y6",
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#ece6dc");
    g.dots("rgba(160,124,104,0.12)", 44, 5, t * 10);
    // the pie: three quarters of all kinds of living things gone
    const c = g.c;
    const cx = 196;
    const cy = 330;
    g.oval(cx, cy, 120, 120, LEAF, INK, 5);
    const p = ease.inOut(seg(b, 1, 5)) * 0.75;
    if (p > 0.001) {
      c.beginPath();
      c.moveTo(cx, cy);
      c.arc(cx, cy, 120, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
      c.closePath();
      g.paint(GREY, INK, 5);
    }
    g.telop(T.pct, cx, cy + 10, 46, { fill: "#fff", scale: pop(b, 5, 0.5), max: 220 });
    // a row of dinosaurs that fade away, and two who stay
    const fade = seg(b, 6, 9);
    ROW.forEach((kind, i) => dino(g, 44 + i * 64, 640, 0.3, { kind, sad: fade > 0.2, alpha: 1 - fade * 0.85, fill: fade > 0.5 ? GREY : undefined }));
    critter(g, 430, 644, 0.8);
    birdie(g, 500, 600 - hop(b) * 10, 0.9, { flap: hop(b * 2) });
    volcano(g, t, 440, 480, 0.7);
    g.chip(T.india, 420, 380, { size: 22, fill: "#fff3c4", scale: pop(b, 9, 0.5), align: "center" });
    g.mochi(HOST, "idle", 480, 280, 80, { ...bob(b, 0.5), flip: true });
    board(g, s, 6);
  },
};

const EQUALS = 5;
const survivors = {
  id: "survivors", beats: 14, label: "y7",
  draw(g, s) {
    const { b, T, t } = s;
    g.rays(W / 2, 640, { turn: t * 0.3, a: "#fff3c4", b: "#ffe3a0" });
    g.rr(-10, 610, W + 20, 110, 0, "#bfe0a0", INK, 4);
    fern(g, 200, 640, 0.9, 0);
    // a mammal from its burrow, birds in the air
    g.oval(80, 624, 50, 16, "#5a4434", INK, 4);
    critter(g, 80, lerp(660, 620, ease.back(seg(b, 0.8, 1.6))), 1);
    g.chip(T.mammal, 80, 540, { size: 21, fill: "#fff3c4", scale: pop(b, 1.6, 0.4), align: "center" });
    for (let i = 0; i < 3; i++) {
      const x = ((t * 70 + i * 190) % 700) - 80;
      birdie(g, x, 190 + i * 30 + Math.sin(t * 3 + i) * 10, 0.8, { flap: hop(b * 2, i * 0.3), fill: ["#6fc3e8", "#ff8fa3", "#ffd23f"][i] });
    }
    g.chip(T.bird, 270, 140, { size: 21, fill: "#fff3c4", scale: pop(b, 2.6, 0.4), align: "center" });
    // a dinosaur equals a bird
    const k = pop(b, EQUALS, 0.5);
    if (k > 0) {
      g.at(270, 360, { scale: k }, () => {
        g.rr(-230, -110, 460, 170, 28, PAPER, INK, 5);
        dino(g, -130, 40, 0.68, { kind: "rex", sway: Math.sin(t * 3) });
        g.telop("=", 0, -24, 72, { fill: PINK });
        birdie(g, 130, -30, 2.2, { flap: hop(b * 2) });
      });
    }
    g.mochi(HOST, b >= 8 ? "win" : "idle", 440, lerp(900, 676, ease.back(seg(b, 7.4, 8.4))), 170, { ...bob(b, 0, 0.08), flip: true });
    g.bubble(T.me, 380, 520, { size: 24, scale: pop(b, 8.6, 0.4), max: 280, side: -1 });
    board(g, s, 7);
  },
};

// The latest news (Science Advances, July 2026; a team from the University of British Columbia and others): the
// nickel in the thin clay layer says the rock was a rare, dry kind (a "CO chondrite") with little sulfur, likely from
// far out, near Jupiter or beyond. So the long cold came mostly from dust, not sulfur. The asteroid is still the cause.
const NEWS_LAYERS = [[470, 46, "#d4b07a"], [516, 14, "#5b5560"], [530, 50, "#b88a58"], [580, 60, "#a77a4a"], [640, 70, "#946a40"]];
const news = {
  id: "news", beats: 12, label: "y8",
  draw(g, s) {
    const { b, T, t } = s;
    g.sky("#dfe9ff", "#fff6e6", 470);
    g.dots("rgba(79,168,216,0.12)", 44, 5, t * 10);
    g.chip(T.news, W / 2, 170, { size: 26, fill: "#ffe14d", scale: pop(b, 0.3, 0.5), align: "center" });
    // the rock, cut open again, and the thin clay layer from 66 million years ago
    for (const [y, h, fill] of NEWS_LAYERS) g.rr(-10, y, W + 20, h, 0, fill, INK, 3);
    [[400, 570, 0.3], [470, 620, -0.3]].forEach(([x, y, rot]) => bone(g, x, y, rot));
    // a scientist looks at it with a magnifying glass, and finds nickel
    const mx = lerp(210, 290, ease.inOut(seg(b, 1, 3.4)));
    g.line(mx - 34, 489, mx - 66, 452, "#7a4a30", 12);
    g.oval(mx, 523, 44, 44, "rgba(210,236,255,0.35)", INK, 7);
    g.burst(250, 420, 36, { fill: "#a8e0c8", scale: pop(b, 3.4, 0.5), rot: Math.sin(b * Math.PI) * 0.06 });
    if (b >= 3.4) g.telop(T.ni, 250, 422, 34, { fill: "#fff", scale: pop(b, 3.4, 0.5), max: 60 });
    g.mochi("panda", b >= 8 ? "win" : "idle", 100, 478 - hop(b, 0.2) * 6, 110, { wear: ["monocle"] });
    // where the rock came from: far out, near Jupiter
    const jk = pop(b, 4.4, 0.5);
    if (jk > 0) {
      g.at(492, 246, { scale: jk }, () => {
        g.oval(0, 0, 34, 34, "#f2c48a", INK, 4);
        for (const y of [-12, 4]) g.rr(-30, y, 60, 7, 3, "#d8955a", null, 0);
      });
    }
    const p = ease.out(seg(b, 5, 7));
    if (b >= 5) asteroid(g, lerp(470, 400, p), lerp(280, 316, p), lerp(14, 34, p), t * 1.5);
    g.chip(T.rare, 410, 378, { size: 21, fill: "#fff3c4", scale: pop(b, 6.4, 0.4), align: "center" });
    g.chip(T.far, 410, 428, { size: 20, fill: "#e6e3f0", scale: pop(b, 7, 0.4) * (1 - seg(b, 9.4, 9.8)), align: "center" });
    g.bubble(T.still, 140, 360, { size: 22, scale: pop(b, 8.6, 0.4), max: 250 });
    board(g, s, 8);
  },
};

const recap = {
  id: "recap", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#f0f9e6");
    g.dots("rgba(124,196,106,0.2)", 44, 6, t * 14);
    g.telop(T.recap, W / 2, 168, 54, { fill: PINK, scale: slam(b, 0.2, 0.4) });
    g.line(80, 240, 80, lerp(240, 620, ease.out(seg(b, 0.4, 6))), INK, 6);
    T.keys.forEach((key, i) => {
      const k = pop(b, 0.8 + i * 0.9, 0.45);
      const y = 240 + i * 76;
      g.oval(80, y, 22 * k, 22 * k, DOTS[i], INK, 4);
      if (k > 0) g.text(String(i + 1), 80, y + 1, 22 * k, { fill: "#fff", max: 30 });
      g.at(114, y, { scale: k }, () => {
        g.rr(0, -30, 400, 60, 18, PAPER, INK, 4);
        g.text(key, 200, 2, 25, { max: 370, weight: 800 });
      });
    });
    g.mochi(HOST, "win", 120, lerp(1200, 930, ease.back(seg(b, 6.4, 7.4))), 200, { ...bob(b, 0, 0.08) });
    g.bubble(T.bye, 120, 722, { size: 26, scale: pop(b, 7.4, 0.4) * (1 - seg(b, 9, 9.4)), max: 240, side: 1 });
    g.burst(380, 800, 112, { scale: pop(b, 8.6, 0.5), rot: 0.1 + Math.sin(b * Math.PI) * 0.04, fill: "#ff5a6e" });
    g.telop(T.exam, 380, 800, 50, { fill: "#fff", scale: pop(b, 8.6, 0.5), rot: 0.1, max: 170 });
  },
};

// ------------------------------------------------------------------ sound

const calm = (chords, riff) => (beats) => band(beats, { chords, drums: "k..hs..h", bass: 0.4, arp: 0.08, riff, wave: "soft", lead: 0.3 });
const MUSIC = {
  title: (beats) => band(beats, { chords: ["C", "G"], drums: "k.h.s.hk", theme: [0, 3] }),
  age: (beats) => band(beats, { chords: ["C", "F", "G", "C"], drums: "k.h.s.h.", bass: 0.45, arp: 0.08, riff: ["0-2-4-2-", "0-2-4-2-", "1-2-3-2-", "0_______"], wave: "p25", lead: 0.22 }),
  impact: (beats) => band(beats, { chords: ["Am", "Dm", "E", "Am"], drums: "k.k.s.kk", bass: 0.55, arp: 0.06, riff: ["0___0___", "0___0___", "2___1___", "0_______"], wave: "p50", lead: 0.18, octave: 0 }),
  crater: calm(["Am", "F", "C", "G"], ["0___2___", "0___1___", "2___1___", "0_______"]),
  clue: (beats) => band(beats, { chords: ["C", "Am", "F", "G"], drums: "k..hs..h", bass: 0.4, arp: 0.1, riff: ["0-2-4---", "0-2-3---", "1-2-4---", "4_______"], wave: "p12", lead: 0.2 }),
  winter: calm(["Am", "Em", "F", "E"], ["0_______", "0___1___", "2_______", "1_______"]),
  gone: calm(["Dm", "Am", "F", "E"], ["0___2___", "0_______", "2___1___", "0_______"]),
  survivors: (beats) => band(beats, { chords: ["C", "F", "G", "C"], drums: "k.h.s.hk", arp: 0.1, riff: ["0-2-4-2-", "0-2-3-2-", "1-2-4-2-", "4-2-0___"], wave: "p25", lead: 0.22 }),
  news: (beats) => band(beats, { chords: ["F", "G", "Em", "Am"], drums: "k..hs..h", bass: 0.4, arp: 0.1, riff: ["0-2-4---", "1-2-3---", "2-1-0---", "0_______"], wave: "p12", lead: 0.2 }),
  recap: (beats) => band(beats, { chords: ["C", "Am", "F"], drums: "k.h.s.hk", theme: [0, 1, 2] }),
};

const whoosh = { voices: [...tone("noise", 400, 3000, 1.8, 0.4), ...tone("tri", note("A4"), note("A2"), 1.8, 0.35)] };
const said = (line) => ({ say: line, who: "host", slow: true });
const CUES = {
  title: (T) => [[0.4, "swish", 0.4], [2, "bighit", 0.7], [3, "pon", 0.5], [3.4, "pon", 0.5], [5, "hello", 0.5], [5.2, said(T.hello), 0.6]],
  age: (T) => [[1, "swish", 0.4], [1.2, said(T.r1), 0.6], [2, "pon", 0.4], [3.4, "pon", 0.4], [5, "charge", 0.3], [9, "star", 0.5]],
  impact: (T) => [[1, whoosh, 0.5], [1.2, said(T.r2), 0.5], [3, "huh", 0.5], [BOOM, "bighit", 0.9], [BOOM, "cloud", 0.6], [BOOM + 1, "bighit", 0.6], [10, "pon", 0.5], [10.8, "star", 0.5]],
  crater: (T) => [[0.6, "pon", 0.5], [1.2, said(T.r3), 0.6], [3, "swish", 0.4], [5, "select", 0.5], [7, "huh", 0.4]],
  clue: (T) => [[1, "swish", 0.3], [1.2, said(T.r4), 0.6], ...[0, 1, 2, 3].map((i) => [2.4 + i * 0.4, "candy", 0.2]), [5, "star", 0.5], [6.4, "good", 0.4]],
  winter: (T) => [[0.4, "cloud", 0.4], [1.2, said(T.r5), 0.6], [3, "shh", 0.4], ...[0, 1, 2].map((i) => [6.4 + i * 0.6, "pon", 0.4]), [BREAK, "bad", 0.5], [BREAK + 0.8, "block", 0.6]],
  gone: (T) => [[1.2, said(T.r6), 0.6], [5, "select", 0.5], [6, "lose", 0.3], [9, "pon", 0.4]],
  survivors: (T) => [[0.8, "pon", 0.5], [1.2, said(T.r7), 0.6], [2.6, "candy", 0.4], [EQUALS, "evolved", 0.5], [8, "bighit", 0.5], [8.6, said(T.me), 0.6]],
  news: (T) => [[0.3, "star", 0.5], [1.2, said(T.r8), 0.6], [3.4, "candy", 0.4], [4.4, "pon", 0.4], [6.4, "select", 0.5], [8.6, said(T.still), 0.6]],
  recap: (T) => [...T.keys.map((_, i) => [0.8 + i * 0.9, "select", 0.4]), [7.4, said(T.bye), 0.6], [8.6, "bighit", 0.7], [8.8, "win", 0.4]],
};

export const show = makeShow({
  id: "dinosaur-extinction",
  host: HOST,
  text: TEXT,
  cast: ["mochi", "panda"],
  scenes: [title, age, impact, crater, clue, winter, gone, survivors, news, recap],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("A4") },
  blink: 0.5,
  bar: LEAF,
  bpm: BPM,
});
