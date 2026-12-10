// "Panda Mochi's Culture Class: the origin and history of matcha". A one-minute lesson for the Study tab, made like an
// episode of Mochi TV (public/shows/): every frame is a pure function of the time. Panda Mochi, who likes a quiet cup,
// teaches seven things, one a scene, each with when it was in the corner and a board at the bottom that gives the
// word, how to read it, and one line of what it means:
//   matcha is whole tea leaves ground to powder and whisked with a bamboo whisk (chasen): you drink the whole leaf ·
//   around 1000-1100, Song dynasty China whisks powdered tea in bowls (Emperor Huizong's book on tea, 1107) · 1191, the
//   monk Eisai brings tea seeds and the powdered-tea way back to Japan (his book on tea and health, Kissa Yojoki, 1211),
//   and monks drink it to stay awake for meditation · the monk Myoe plants tea, and Uji near Kyoto becomes famous ·
//   from about the 1500s Uji shades its tea fields before picking, so the leaves grow sweeter and greener (tencha),
//   and a stone mill turns them slowly into matcha · Sen no Rikyu (1500s) and wabi: a small, quiet tea room where every
//   guest is equal · today: lattes, ice cream and sweets all over the world.
// Then the latest news (2026): matcha is so popular worldwide that there is not enough of it. The first harvest of 2026
// was good, but the demand was bigger still; the best Uji tencha sold at record prices at the Kyoto tea markets, and
// much matcha sells out within weeks. Kept general: no prices, no brands.
// It ends on the main points again, as a list, and sends the class to the exam (public/study/topics.js asks about
// exactly these things). Everything is drawn with the pen. Tempo: 120 BPM, 130 beats (65 s).
import { W, INK, lerp, seg, rnd, ease, pop, slam } from "../shows/stage.js";
import { frac, hop, bob, within, shaken, jolt, band, makeShow } from "../shows/trip.js";
import { note } from "../sound.js";

const BPM = 120;
const HOST = "panda";
const PAPER = "#fffdf6";
const PINK = "#ff8fa3";
const SOFT = "#a07c68";
const GOLD = "#ffd23f";
const SEA = "#4fa8d8";
const RED = "#e23d4b";
const MATCHA = "#8cc43c"; // the bright green of whisked matcha
const LEAF = "#5fa44a";
const DEEP = "#3f7f3a"; // a shaded leaf, greener
const PALE = "#a9c46a"; // a leaf grown in the sun
const WOOD = "#c99a68";
const TATAMI = "#d8d49a";

const TEXT = {
  ja: {
    channel: "パンダもちの ぶんか教室",
    series: "1ぷんで わかる！", title: "抹茶の はじまり", titleRead: "まっちゃの はじまりと れきし", years: "1000ねんの おちゃの たび", hello: "おちゃの\nじかん だよ！",
    hook: "抹茶は どこから\nきたの？", hookNews: "2026ねん せかいで\n抹茶が たりない！？",
    y1: "いま", r1: "おちゃの はっぱを まるごと こなに", t1: "抹茶（まっちゃ）", l1: "茶せんで シャカシャカ まぜて のむ。\nはっぱを まるごと のむんだ！",
    powder: "こなに する", chasen: "茶せん（ちゃせん）", whole: "はっぱ まるごと！",
    y2: "1000〜1100ねんごろ", r2: "中国の 宋（そう）の じだい", t2: "こなの おちゃ", l2: "こなに した おちゃを おわんに いれて、\nシャカシャカ まぜて のんで いた",
    china: "中国（ちゅうごく）", book: "1107ねん こうていの おちゃの本",
    y3: "1191ねん", r3: "おぼうさん えいさい", t3: "栄西（えいさい）", l3: "中国から おちゃの たねと のみかたを\n日本へ もちかえった",
    japan: "日本", seeds: "おちゃの たね", sleepy: "ねむい…", awake: "シャキッ！", zen: "ざぜんの ときに のんだ", kissa: "1211ねん おちゃと けんこうの 本",
    y4: "1200ねんごろ", r4: "おぼうさん 明恵（みょうえ）が おちゃを うえた", t4: "宇治（うじ）", l4: "京都の ちかくの 宇治は、\nおいしい おちゃの ふるさとに！",
    kyoto: "京都（きょうと）", uji: "宇治", famous: "おちゃの めいさんち！",
    y5: "1500ねんごろ", r5: "つみとる まえに 日かげを つくる", t5: "てん茶（てんちゃ）", l5: "日かげで そだつと あまく、みどりに。\n石うすで ゆっくり ひいて 抹茶に！",
    cover: "おおいで 日かげに", sweet: "あまくて みどり！", mill: "石うす（いしうす）",
    y6: "1500ねんだい", r6: "茶の湯（ちゃのゆ）の 名人", t6: "千利休（せんの りきゅう）", l6: "「わび」：小さく しずかな おちゃの へや。\nおきゃくは みんな おなじ",
    door: "かがんで 入る 小さな 入り口", wabi: "わび", equal: "みんな おなじ！",
    y7: "いま", r7: "せかいじゅうで 大人気", t7: "抹茶ラテ・アイス", l7: "ラテ、アイス、おかし…\nせかいじゅうで 抹茶が 大すき！",
    latte: "ラテ", ice: "アイス", sweets: "おかし", world: "せかいじゅう！",
    y8: "2026ねん", news: "さいしん ニュース", r8: "人気が ありすぎて", t8: "抹茶が たりない！", l8: "2026ねんの 一番茶は よく できた。\nでも ほしい 人は もっと おおかった！",
    made: "つくった おちゃ", want: "ほしい 人", harvest: "一番茶は よく できた！", record: "京都の 市場で 最高ねだん！", soldout: "うりきれ", weeks: "すぐ うりきれ", care: "だいじに\nのもうね",
    recap: "まとめ", keys: ["はっぱを まるごと のむ 抹茶", "1191ねん 栄西が 日本へ", "宇治で 日かげの てん茶", "千利休の「わび」", "2026ねん 人気で たりない"], exam: "つぎは\nテスト！", bye: "おぼえた かな？",
  },
  en: {
    channel: "Panda Mochi's Culture Class",
    series: "In one minute!", title: "The Story of Matcha", titleRead: "where it began, and how it grew", years: "A 1,000-year tea trip", hello: "Tea time\nwith me!",
    hook: "Where did\nmatcha come from?", hookNews: "2026: the world is\nrunning out of matcha!?",
    y1: "Today", r1: "whole tea leaves, ground to powder", t1: "Matcha", l1: "Whisked with a bamboo whisk, a chasen.\nYou drink the whole leaf!",
    powder: "Ground to powder", chasen: "Chasen (bamboo whisk)", whole: "The whole leaf!",
    y2: "Around 1000-1100", r2: "China, in the Song dynasty", t2: "Powdered tea", l2: "People whisked powdered tea\nin bowls",
    china: "China", book: "1107: an emperor's book on tea",
    y3: "1191", r3: "a Buddhist monk", t3: "Eisai", l3: "He brought tea seeds and the powdered-tea way\nfrom China back to Japan",
    japan: "Japan", seeds: "Tea seeds", sleepy: "So sleepy...", awake: "Wide awake!", zen: "Tea for meditation", kissa: "1211: his book on tea and health",
    y4: "Around 1200", r4: "the monk Myoe planted tea", t4: "Uji", l4: "Uji, near Kyoto, became the home\nof the best tea!",
    kyoto: "Kyoto", uji: "Uji", famous: "Famous for tea!",
    y5: "Around 1500", r5: "shade the plants before picking", t5: "Tencha", l5: "Shaded leaves grow sweeter and greener.\nA stone mill grinds them slowly into matcha!",
    cover: "Covered for shade", sweet: "Sweet and green!", mill: "Stone mill",
    y6: "1500s", r6: "master of the tea ceremony", t6: "Sen no Rikyu", l6: "\"Wabi\": a small, quiet tea room\nwhere every guest is equal",
    door: "A tiny door: everyone bows to enter", wabi: "Wabi", equal: "Everyone equal!",
    y7: "Today", r7: "loved all over the world", t7: "Lattes and ice cream", l7: "Lattes, ice cream, sweets...\nthe whole world loves matcha!",
    latte: "Latte", ice: "Ice cream", sweets: "Sweets", world: "All over the world!",
    y8: "2026", news: "Latest news", r8: "so popular that...", t8: "Not enough matcha!", l8: "The 2026 first harvest was good,\nbut even more people wanted matcha!",
    made: "Tea made", want: "People who want it", harvest: "A good first harvest!", record: "Record prices in Kyoto!", soldout: "SOLD OUT", weeks: "Gone in weeks", care: "Let's sip it\nwith care",
    recap: "Recap", keys: ["Matcha: drink the whole leaf", "1191: Eisai brings it to Japan", "Uji: shaded tencha", "Sen no Rikyu's \"wabi\"", "2026: so loved, it runs short"], exam: "Now,\nthe exam!", bye: "Got it all?",
  },
};
const DOTS = [MATCHA, "#ffb347", DEEP, "#9a8a7a", RED];

// ------------------------------------------------------------------ what the mochi wear

/** A monk's straw hat. */
const kasa = (g, { mid, head }) => {
  g.path([[mid - head.wide * 0.8, head.brim + 8], [mid, head.brim - 46], [mid + head.wide * 0.8, head.brim + 8]]);
  g.paint("#e6c27a", INK, 4);
  g.line(mid - head.wide * 0.4, head.brim - 14, mid + head.wide * 0.4, head.brim - 14, "rgba(90,58,44,0.35)", 2.5);
};
/** A monk's sash, over one shoulder. */
const kesa = (g, { mid, back }) => {
  if (back) return;
  g.path([[mid - 52, 132], [mid - 30, 120], [mid + 44, 206], [mid + 22, 218]]);
  g.paint("#e08a3c", INK, 3);
};
/** A tea master's soft dark cap. */
const cap = (g, { mid, head }) => {
  const c = g.c;
  c.beginPath();
  c.ellipse(mid, head.brim + 4, head.wide * 0.5, 36, 0, Math.PI, 0);
  c.closePath();
  g.paint("#3a3440", INK, 4);
};
/** A scholar's hat of Song China. */
const scholar = (g, { mid, head }) => {
  g.rr(mid - head.wide * 0.34, head.brim - 36, head.wide * 0.68, 40, 10, "#2e2a33", INK, 4);
  for (const side of [-1, 1]) g.rr(mid + side * head.wide * 0.34 + (side < 0 ? -46 : 0), head.brim - 26, 46, 9, 4, "#2e2a33", INK, 3);
};

// ------------------------------------------------------------------ props

/** The board at the bottom of every scene: how the word is read, the word, and what it means. */
function board(g, s, n) {
  const { b, T } = s;
  g.rr(-10, 700, W + 20, 280, 0, "#f1f6e4", INK, 4);
  g.at(0, lerp(300, 0, ease.out(seg(b, 0.2, 1))), {}, () => {
    g.rr(22, 676, W - 44, 232, 28, PAPER, INK, 5);
    g.text(T[`r${n}`], W / 2, 712, 22, { fill: SOFT, weight: 800, max: W - 90 });
    g.telop(T[`t${n}`], W / 2, 768, 58, { fill: MATCHA, scale: pop(b, 1, 0.5), max: W - 120 });
    if (b >= 2.6) g.text(T[`l${n}`], W / 2, 854, 24, { max: W - 84, weight: 800, leading: 1.42 });
  });
}

/** A tea leaf with its tip up, `k` times its size (about 60 × 90). */
function leaf(g, x, y, k, { rot = 0, fill = LEAF } = {}) {
  if (k <= 0) return;
  const c = g.c;
  g.at(x, y, { scale: k, rot }, () => {
    c.beginPath();
    c.moveTo(0, 44);
    c.bezierCurveTo(-34, 12, -26, -28, 0, -46);
    c.bezierCurveTo(26, -28, 34, 12, 0, 44);
    g.paint(fill, INK, 3.5);
    g.line(0, 40, 0, -36, "rgba(30,70,30,0.45)", 2.5);
    for (const y of [-16, 2, 20]) {
      g.line(0, y, -13, y - 12, "rgba(30,70,30,0.35)", 2);
      g.line(0, y, 13, y - 12, "rgba(30,70,30,0.35)", 2);
    }
  });
}

/** A tea bowl, its rim at (x, y). `foam` is how frothy its tea is, 0…1; `tea` its colour (null: empty). */
function chawan(g, x, y, k = 1, { fill = "#e8dcc8", tea = MATCHA, foam = 1, froth = "#cfe89a" } = {}) {
  if (k <= 0) return;
  const c = g.c;
  g.at(x, y, { scale: k }, () => {
    g.rr(-26, 34, 52, 16, 5, fill, INK, 3.5);
    c.beginPath();
    c.moveTo(-70, 0);
    c.bezierCurveTo(-68, 58, 68, 58, 70, 0);
    c.closePath();
    g.paint(fill, INK, 4);
    g.line(-56, 20, 56, 20, "rgba(90,58,44,0.18)", 3);
    g.oval(0, 0, 70, 13, tea ?? "#6a5a50", INK, 3.5);
    if (tea && foam > 0) for (let i = 0; i < 9; i++) g.oval(-46 + rnd(i) * 92, -4 + rnd(i + 7) * 8, 5 * foam, 3 * foam, froth, null, 0);
  });
}

/** A bamboo whisk (chasen), its tines' tips at (x, y). */
function whisk(g, x, y, k = 1, rot = 0) {
  if (k <= 0) return;
  g.at(x, y, { scale: k, rot }, () => {
    g.path([[-12, -52], [-26, -6], [-18, 0], [18, 0], [26, -6], [12, -52]]);
    g.paint("#f1e0aa", INK, 3);
    for (let i = -3; i <= 3; i++) g.line(i * 2.4, -50, i * 6, -4, "rgba(150,110,50,0.55)", 2);
    g.rr(-9, -112, 18, 64, 8, "#d9bf7a", INK, 3);
    g.line(-9, -70, 9, -70, "rgba(90,58,44,0.6)", 2.5);
  });
}

/** A heap of green powder on (x, y). */
function mound(g, x, y, k, fill = MATCHA) {
  if (k <= 0) return;
  g.at(x, y, { scale: k }, () => {
    g.c.beginPath();
    g.c.moveTo(-60, 0);
    g.c.bezierCurveTo(-40, -50, 40, -50, 60, 0);
    g.c.closePath();
    g.paint(fill, INK, 4);
    for (let i = 0; i < 6; i++) g.oval(-30 + rnd(i + 3) * 60, -10 - rnd(i + 5) * 20, 3, 3, "rgba(255,255,255,0.5)", null, 0);
  });
}

/** An arrow from (x1, y) to (x2, y), drawn as far as `k`. */
function arrow(g, x1, x2, y, k = 1, stroke = INK) {
  if (k <= 0) return;
  const x = lerp(x1, x2, k);
  g.line(x1, y, x, y, stroke, 5);
  g.path([[x - 12, y - 10], [x + 2, y], [x - 12, y + 10]], false);
  g.paint(null, stroke, 5);
}

/** A row of tea bushes, round as cushions, on the line y. */
function bushes(g, y, { fill = PALE, count = 4, x0 = 40, step = 120, w = 110, h = 46, grow = 1 } = {}) {
  const c = g.c;
  for (let i = 0; i < count; i++) {
    const k = typeof grow === "function" ? grow(i) : grow;
    if (k <= 0) continue;
    const x = x0 + i * step;
    c.beginPath();
    c.ellipse(x, y, (w / 2) * k, h * k, 0, Math.PI, 0);
    c.closePath();
    g.paint(fill, INK, 3.5);
    for (let j = 0; j < 4; j++) g.oval(x - w * 0.3 * k + j * w * 0.2 * k, y - h * 0.5 * k - rnd(i * 4 + j) * 8, 6 * k, 4 * k, "rgba(255,255,255,0.35)", null, 0);
  }
}

/** The stone mill: two round stones on a tray, its handle round at `turn`, `pile` of powder on the tray (0…1). */
function mill(g, x, y, k, turn, pile) {
  if (k <= 0) return;
  g.at(x, y, { scale: k }, () => {
    g.oval(0, 0, 100, 24, "#b98a50", INK, 4);
    if (pile > 0) g.oval(0, -6, 78 * pile, 12 * pile, MATCHA, INK, 2.5);
    const hx = Math.cos(turn) * 62;
    const behind = Math.sin(turn) < 0;
    const handle = () => g.rr(hx - 7, -150, 14, 56, 6, "#9a6440", INK, 3);
    if (behind) handle();
    g.rr(-64, -58, 128, 50, 12, "#9a9aa4", INK, 4);
    g.rr(-58, -112, 116, 52, 12, "#b8b8c2", INK, 4);
    g.oval(0, -112, 18, 6, "#6f6f78", INK, 2.5);
    for (let i = 0; i < 3; i++) g.line(-40 + i * 40, -100, -46 + i * 40, -70, "rgba(60,60,70,0.25)", 3);
    if (!behind) handle();
    // a little green falls out of the gap between the stones
    for (let i = 0; i < 4; i++) {
      const p = frac(turn * 0.25 + i / 4);
      if (pile > 0) g.oval(-70 + i * 46, -54 + p * 40, 4, 4, MATCHA, null, 0);
    }
  });
}

/** A ship of Song China under one square sail, rocking by `rock`. */
function ship(g, x, y, k, rock = 0) {
  g.at(x, y, { scale: k, rot: rock }, () => {
    g.line(0, 0, 0, -132, "#7a4a30", 6);
    g.rr(-54, -128, 108, 100, 8, "#f3e3c0", INK, 4);
    for (let i = 1; i < 4; i++) g.line(-54, -128 + i * 25, 54, -128 + i * 25, "rgba(90,58,44,0.4)", 3);
    g.path([[-96, -10], [96, -10], [76, 34], [-76, 34]]);
    g.paint("#a8643a", INK, 4);
    g.line(-88, 4, 88, 4, "rgba(60,30,20,0.35)", 3);
  });
}

/** A little bag of seeds. */
function seedBag(g, x, y, k) {
  if (k <= 0) return;
  g.at(x, y, { scale: k }, () => {
    g.path([[-22, -30], [22, -30], [30, 20], [-30, 20]]);
    g.paint("#e8d2a8", INK, 3.5);
    g.line(-20, -22, 20, -22, "#a07c68", 4);
    for (let i = 0; i < 3; i++) g.oval(-12 + i * 12, 2, 5, 5, "#6a4a30", null, 0);
  });
}

/** A latte in a tall glass, with a leaf drawn in its foam. */
function latte(g, x, y, k) {
  if (k <= 0) return;
  g.at(x, y, { scale: k }, () => {
    g.rr(36, -96, 34, 60, 16, null, INK, 6);
    g.path([[-44, -120], [44, -120], [36, 0], [-36, 0]]);
    g.paint("#c8e6a0", INK, 4);
    g.path([[-43, -110], [43, -110], [41, -84], [-41, -84]]);
    g.paint("#f6f1e0", null, 0);
    g.oval(0, -120, 44, 10, "#f6f1e0", INK, 3.5);
    leaf(g, 0, -120, 0.2, { rot: Math.PI / 2, fill: MATCHA });
  });
}

/** An ice cream cone with two green scoops. */
function cone(g, x, y, k) {
  if (k <= 0) return;
  g.at(x, y, { scale: k }, () => {
    g.path([[-38, -80], [38, -80], [0, 0]]);
    g.paint("#e6b46a", INK, 4);
    for (const d of [-20, 0, 20]) g.line(d - 14, -76, d + 8, -30, "rgba(120,70,30,0.35)", 2.5);
    g.oval(0, -94, 40, 28, MATCHA, INK, 4);
    g.oval(0, -134, 32, 26, "#a6d65c", INK, 4);
    g.oval(-10, -144, 6, 4, "rgba(255,255,255,0.6)", null, 0);
  });
}

/** Three green dango on a stick. */
function dango(g, x, y, k) {
  if (k <= 0) return;
  g.at(x, y, { scale: k, rot: 0.25 }, () => {
    g.line(0, 30, 0, -132, "#c9a46a", 6);
    ["#cfe89a", MATCHA, "#6fae3c"].forEach((fill, i) => g.oval(0, -14 - i * 38, 22, 20, fill, INK, 4));
  });
}

/** A round Earth with some green land on it, turned by `spin`. */
function globe(g, x, y, r, spin) {
  const c = g.c;
  g.oval(x, y, r, r, "#8fd0f4", INK, 4);
  c.save();
  c.beginPath();
  c.arc(x, y, r - 2, 0, Math.PI * 2);
  c.clip();
  for (let i = 0; i < 5; i++) {
    const lx = x - r + (((rnd(i) * 2 * r + spin * r) % (3 * r)) + 3 * r) % (3 * r) - r * 0.5;
    g.oval(lx, y - r * 0.5 + rnd(i + 4) * r, r * (0.22 + rnd(i + 2) * 0.2), r * (0.16 + rnd(i + 8) * 0.18), "#9ad06a", null, 0);
  }
  c.restore();
  g.oval(x, y, r, r, null, INK, 4);
}

/** A tea tin. */
function tin(g, x, y, k = 1, fill = "#3f7f3a") {
  if (k <= 0) return;
  g.at(x, y, { scale: k }, () => {
    g.rr(-22, -56, 44, 56, 6, fill, INK, 3.5);
    g.rr(-24, -64, 48, 12, 4, "#d9c48e", INK, 3);
    g.rr(-14, -38, 28, 22, 4, PAPER, null, 0);
    leaf(g, 0, -27, 0.16, { fill: MATCHA });
  });
}

/** A red stamp across what is below it. */
function stamp(g, str, x, y, k) {
  if (k <= 0) return;
  g.at(x, y, { scale: lerp(1.8, 1, ease.out(Math.min(1, k))), rot: -0.2 }, () => {
    g.rr(-50, -18, 100, 36, 8, "rgba(255,255,255,0.85)", RED, 4);
    g.text(str, 0, 1, 20, { fill: RED, max: 90 });
  });
}

// ------------------------------------------------------------------ the scenes

const title = {
  id: "title", beats: 8, chips: false,
  draw(g, s) {
    const { b, T, t } = s;
    shaken(g, jolt(b, 2, 12) + jolt(b, 3.5, 10), Math.floor(t * 30), () => {
      g.rays(W / 2, 560, { turn: t * 0.4, a: "#e2f3c4", b: "#c8e89a" });
      g.dots("rgba(255,255,255,0.3)", 44, 5, t * 20);
      for (let i = 0; i < 6; i++) leaf(g, 40 + rnd(i) * (W - 80), 120 + frac(t * 0.08 + rnd(i + 3)) * 560, 0.4, { rot: t * (0.5 + rnd(i)) + i, fill: i % 2 ? LEAF : MATCHA });
      g.chip(T.series, W / 2, 150, { size: 26, fill: "#fff3c4", scale: pop(b, 0.6, 0.4), align: "center" });
      g.text(T.titleRead, W / 2, 218, 26, { fill: INK, weight: 900, max: W - 60 });
      g.telop(T.title, W / 2, 292, 80, { fill: MATCHA, scale: slam(b, 2), max: W - 50 });
      g.telop(T.years, W / 2, 396, 42, { fill: "#fff", scale: slam(b, 3.5), max: W - 80 });
      chawan(g, 110, lerp(1200, 820, ease.back(seg(b, 3.6, 4.6))), 1);
      if (b >= 4.6) whisk(g, 110 + Math.sin(t * 14) * 18, 812, 0.9, Math.sin(t * 14) * 0.15);
      g.mochi("mochi", "win", 450, lerp(1200, 930, ease.back(seg(b, 4.2, 5.2))), 150, { ...bob(b, 0.3) });
      g.mochi(HOST, "win", 290, lerp(1300, 936, ease.back(seg(b, 3.4, 4.4))), 230, { ...bob(b, 0, 0.08) });
      g.bubble(T.hello, 290, 690, { size: 30, scale: pop(b, 5, 0.5), max: 300 });
    });
  },
};

const WHISK = 5;
const what = {
  id: "what", beats: 14, label: "y1",
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#eef7e0");
    g.dots("rgba(95,164,74,0.14)", 44, 6, t * 12);
    // a whole leaf is ground to powder
    leaf(g, 110, 300, pop(b, 0.4, 0.5) * 1.3, { rot: -0.2 + Math.sin(t * 2) * 0.05 });
    arrow(g, 180, 268, 300, ease.out(seg(b, 1.6, 2.4)));
    mound(g, 360, 330, pop(b, 2.4, 0.5));
    g.chip(T.powder, 360, 226, { size: 22, fill: "#fff3c4", scale: pop(b, 2.6, 0.4), align: "center" });
    // and whisked in a bowl
    const k = ease.back(seg(b, 3.6, 4.4));
    chawan(g, 250, 540, k * 1.25, { foam: seg(b, WHISK, 9) });
    if (b >= 4.4) {
      const go = within(b, WHISK, 10) ? Math.sin(t * 16) : 0;
      whisk(g, 250 + go * 26, 538, 1.1, go * 0.2);
    }
    g.chip(T.chasen, 250, 410, { size: 21, fill: "#e6f4d0", scale: pop(b, WHISK + 0.4, 0.4), align: "center" });
    g.burst(150, 200, 70, { scale: pop(b, 10, 0.5), fill: "#ff5a6e", rot: -0.08, depth: 0.82 });
    g.telop(T.whole, 150, 200, 24, { fill: "#fff", scale: pop(b, 10, 0.5), rot: -0.08, max: 118 });
    g.mochi("mochi", b >= 10 ? "win" : "idle", 80, 690 - hop(b, 0.2) * 6, 96, {});
    g.mochi(HOST, "idle", 470, 690, 110, { ...bob(b, 0.5), flip: true });
    board(g, s, 1);
  },
};

const china = {
  id: "china", beats: 12, label: "y2",
  draw(g, s) {
    const { b, T, t } = s;
    g.sky("#ffe0b8", "#fff4e0", 680);
    g.oval(450, 230, 40, 40, "#ffb347", INK, 4);
    // a pavilion of Song China, its roof curling up at the ends
    const c = g.c;
    g.rr(70, 330, 26, 200, 4, "#c8443a", INK, 4);
    g.rr(330, 330, 26, 200, 4, "#c8443a", INK, 4);
    c.beginPath();
    c.moveTo(20, 300);
    c.quadraticCurveTo(80, 330, 120, 290);
    c.lineTo(310, 290);
    c.quadraticCurveTo(350, 330, 410, 300);
    c.lineTo(370, 340);
    c.lineTo(60, 340);
    c.closePath();
    g.paint("#3e5a6a", INK, 4);
    g.rr(-10, 530, W + 20, 160, 0, "#e8cf9a", INK, 4);
    g.chip(T.china, 120, 230, { size: 24, fill: "#ffd9e1", scale: pop(b, 0.4, 0.4), align: "center" });
    // a scholar whisks tea in a dark bowl: white foam on top
    g.mochi("pizza", "idle", 150, 540 - hop(b, 0.2) * 4, 120, { wear: [scholar] });
    chawan(g, 290, 500, ease.back(seg(b, 1, 1.8)), { fill: "#3a2e2a", tea: "#b8d88a", foam: seg(b, 2, 6), froth: "#fff" });
    if (b >= 1.8) {
      const go = within(b, 2, 7) ? Math.sin(t * 16) : 0;
      whisk(g, 290 + go * 22, 498, 0.9, go * 0.2);
    }
    // an emperor even wrote a book about it
    const k = pop(b, 6.4, 0.5);
    if (k > 0) {
      g.at(420, 440, { scale: k, rot: 0.06 }, () => {
        g.rr(-58, -74, 116, 148, 8, "#f4e6c4", INK, 4);
        g.rr(-58, -74, 18, 148, 4, "#c8443a", INK, 3);
        for (let i = 0; i < 5; i++) g.line(-28 + i * 16, -52, -28 + i * 16, 50, "rgba(90,58,44,0.35)", 3);
        chawan(g, 14, 36, 0.3, { fill: "#3a2e2a", tea: "#b8d88a", froth: "#fff" });
      });
    }
    g.chip(T.book, W / 2, 604, { size: 20, fill: "#fff3c4", scale: pop(b, 7, 0.4), align: "center" });
    board(g, s, 2);
  },
};

const CHINA_LAND = [[-10, 180], [110, 200], [170, 260], [150, 340], [190, 420], [140, 520], [60, 580], [-10, 600]];
const JAPAN_LAND = [[470, 200], [510, 220], [520, 300], [490, 380], [430, 450], [380, 480], [370, 450], [420, 400], [460, 320], [450, 240]];
const SAIL = [1, 5];
const eisai = {
  id: "eisai", beats: 16, label: "y3",
  draw(g, s) {
    const { b, T, t } = s;
    if (b < 8) {
      // over the sea, from China to Japan
      g.fill("#bfe6ff");
      for (let i = 0; i < 10; i++) {
        const x = ((rnd(i) * 700 + t * 14) % 700) - 80;
        g.c.beginPath();
        g.c.arc(x, 220 + rnd(i + 3) * 420, 14, Math.PI * 1.15, Math.PI * 1.85);
        g.paint(null, "rgba(255,255,255,0.7)", 3);
      }
      g.path(CHINA_LAND);
      g.paint("#e8d2a0", INK, 4);
      g.path(JAPAN_LAND);
      g.paint("#a8d88a", INK, 4);
      g.chip(T.china, 130, 300, { size: 22, fill: "#ffd9e1", scale: pop(b, 0.2, 0.4), align: "center" });
      g.chip(T.japan, 450, 520, { size: 22, fill: "#fff3c4", scale: pop(b, 0.4, 0.4), align: "center" });
      // the dotted way the ship has come
      const p = ease.inOut(seg(b, SAIL[0], SAIL[1]));
      const sx = lerp(210, 380, p);
      const sy = lerp(500, 400, p) + Math.sin(t * 3) * 4;
      for (let i = 0; i < 12; i++) {
        const q = i / 12;
        if (q < p) g.oval(lerp(210, 380, q), lerp(560, 460, q), 4, 4, "#fff", null, 0);
      }
      ship(g, sx, sy, 0.62, Math.sin(t * 3) * 0.05);
      g.mochi("mochi", "win", sx + 4, sy - 22, 70, { wear: [kasa, kesa] });
      seedBag(g, sx - 40, sy - 34, pop(b, 1.6, 0.4) * 0.7);
      g.chip(T.seeds, 250, 230, { size: 21, fill: "#e6f4d0", scale: pop(b, 2, 0.4), align: "center" });
      g.mochi(HOST, "idle", 470, 690, 100, { ...bob(b, 0.5), flip: true });
    } else {
      // in the temple: the monks sit still for a long time, and tea keeps them awake
      g.fill("#f3e6cf");
      g.rr(-10, 560, W + 20, 140, 0, TATAMI, INK, 4);
      for (let i = 0; i < 4; i++) g.line(i * 150 + 40, 560, i * 150 - 20, 700, "rgba(120,110,60,0.35)", 3);
      for (const x of [40, 500]) g.rr(x - 16, 150, 32, 410, 4, "#9a6440", INK, 4);
      const sip = 10.4;
      const awake = b >= sip + 0.6;
      [["cuckoo", 160], ["rocket", 380]].forEach(([id, x], i) => {
        const nod = awake ? 0 : Math.sin(t * 2 + i) * 0.12;
        g.mochi(id, awake ? "win" : "idle", x, 600 - (awake ? hop(b, i * 0.3) * 8 : 0), 120, { rot: nod, wear: [kesa] });
        if (!awake && b >= 8.4) g.text("z", x + 46 + i * 4, 430 - frac(t * 0.8 + i * 0.5) * 40, 26, { fill: SOFT });
      });
      chawan(g, 270, 600, pop(b, 9.6, 0.4) * 0.7);
      if (within(b, 8.6, sip)) g.bubble(T.sleepy, 160, 440, { size: 22, scale: pop(b, 8.6, 0.4), max: 200 });
      if (awake) {
        g.burst(270, 350, 74, { scale: pop(b, sip + 0.6, 0.5), fill: "#ffd23f", rot: 0.1 });
        g.telop(T.awake, 270, 350, 26, { fill: "#fff", scale: pop(b, sip + 0.6, 0.5), rot: 0.1, max: 130 });
      }
      g.chip(T.zen, W / 2, 190, { size: 22, fill: "#e6f4d0", scale: pop(b, 8.4, 0.4), align: "center" });
      g.chip(T.kissa, W / 2, 244, { size: 19, fill: "#fff3c4", scale: pop(b, 12.6, 0.4), align: "center" });
    }
    board(g, s, 3);
  },
};

const uji = {
  id: "uji", beats: 12, label: "y4",
  draw(g, s) {
    const { b, T, t } = s;
    g.sky("#a8dcff", "#f2fae6", 470);
    for (let i = 0; i < 3; i++) g.puff(((rnd(i) * 700 + t * (8 + i * 4)) % 700) - 80, 200 + i * 40, 24 + i * 6, 0.9);
    // the hills round Kyoto, and the Uji river
    const c = g.c;
    c.beginPath();
    c.moveTo(-10, 470);
    for (let x = -10; x <= W + 10; x += 30) c.lineTo(x, 400 - 40 * Math.sin(x / 90) - 20 * Math.sin(x / 37));
    c.lineTo(W + 10, 470);
    c.closePath();
    g.paint("#8cc47a", INK, 4);
    g.rr(-10, 460, W + 20, 240, 0, "#cfe8a6", INK, 4);
    g.path([[-10, 610], [120, 590], [300, 620], [W + 10, 596], [W + 10, 650], [300, 670], [120, 640], [-10, 660]]);
    g.paint(SEA, INK, 4);
    // a monk plants tea, and the rows grow
    bushes(g, 520, { count: 4, x0: 70, step: 130, w: 100, h: 38, grow: (i) => ease.back(seg(b, 1.4 + i * 0.7, 2.4 + i * 0.7)) });
    bushes(g, 578, { count: 4, x0: 135, step: 130, w: 100, h: 36, grow: (i) => ease.back(seg(b, 3.6 + i * 0.6, 4.6 + i * 0.6)) });
    const walk = lerp(60, 470, ease.inOut(seg(b, 0.6, 6)));
    if (b < 7) g.mochi("rocket", "attack", walk, 470 - hop(b * 2) * 6, 80, { wear: [kasa, kesa] });
    // where we are: Kyoto, and Uji just south of it
    g.chip(T.kyoto, 140, 300, { size: 22, fill: "#ffd9e1", scale: pop(b, 0.4, 0.4), align: "center" });
    const pin = pop(b, 1, 0.5);
    if (pin > 0) {
      g.at(380, 300, { scale: pin }, () => {
        g.path([[-18, -24], [18, -24], [0, 12]]);
        g.paint(RED, INK, 3.5);
        g.oval(0, -28, 20, 20, RED, INK, 3.5);
        g.oval(0, -28, 8, 8, "#fff", null, 0);
      });
    }
    g.chip(T.uji, 380, 228, { size: 24, fill: "#fff3c4", scale: pop(b, 1.2, 0.4), align: "center" });
    g.burst(W / 2, 404, 92, { scale: pop(b, 7, 0.5), fill: "#ff5a6e", rot: 0.06, depth: 0.84 });
    g.telop(T.famous, W / 2, 404, 26, { fill: "#fff", scale: pop(b, 7, 0.5), rot: 0.06, max: 150 });
    if (b >= 7) g.mochi(HOST, "win", 470, 690 - hop(b) * 6, 100, { flip: true });
    board(g, s, 4);
  },
};

const MILL = 8;
const shade = {
  id: "shade", beats: 16, label: "y5",
  draw(g, s) {
    const { b, T, t } = s;
    g.sky("#a8dcff", "#f2fae6", 520);
    // the sun, whose light the cover keeps off
    g.oval(80, 210, 42, 42, "#ffb347", INK, 4);
    g.rr(-10, 520, W + 20, 180, 0, "#cfe8a6", INK, 4);
    const cover = ease.out(seg(b, 1.4, 3));
    const green = seg(b, 3.4, 6);
    const left = MILL > b ? 1 : 1 - ease.inOut(seg(b, MILL, MILL + 1)) * 0.4; // the field moves aside for the mill
    g.at(0, 0, { sx: left }, () => {
      // the rows, paler in the sun and deep green in the shade
      const mix = (a, z) => `rgb(${a.map((v, i) => Math.round(lerp(v, z[i], green))).join(",")})`;
      const fill = mix([169, 196, 106], [63, 127, 58]);
      bushes(g, 560, { count: 4, x0: 80, step: 130, w: 110, h: 44, fill });
      bushes(g, 630, { count: 4, x0: 140, step: 130, w: 110, h: 40, fill });
      // the frame, and the straw mats pulled over it
      for (const x of [20, 520]) g.line(x, 640, x, 420, "#7a4a30", 7);
      g.line(20, 420, 520, 420, "#7a4a30", 7);
      if (cover > 0) {
        g.rr(14, 404, 512 * cover, 24, 6, "#c8a660", INK, 3.5);
        for (let x = 30; x < 14 + 512 * cover; x += 18) g.line(x, 406, x, 426, "rgba(90,58,44,0.35)", 2);
        g.c.save();
        g.c.globalAlpha = 0.25 * cover;
        g.c.fillStyle = "#2e3a2a";
        g.c.fillRect(20, 428, 500 * cover, 212);
        g.c.restore();
      }
      // the sun's rays stop at the mats
      for (let i = 0; i < 4; i++) g.line(130 + i * 40, 250 + i * 14, 170 + i * 60, lerp(560, 400, cover), "rgba(255,180,70,0.6)", 5);
    });
    g.chip(T.cover, 270, 360, { size: 22, fill: "#fff3c4", scale: pop(b, 2, 0.4) * (1 - seg(b, MILL - 0.4, MILL)), align: "center" });
    if (within(b, 4.6, MILL)) {
      leaf(g, 400, 270, pop(b, 4.6, 0.5) * 1.1, { fill: DEEP, rot: 0.2 });
      g.chip(T.sweet, 400, 350, { size: 22, fill: "#ffd9e1", scale: pop(b, 5, 0.4), align: "center" });
      for (let i = 0; i < 3; i++) g.star(350 + i * 50, 200 + (i % 2) * 30, 10, GOLD, { scale: pop(b, 5.2 + i * 0.2, 0.4), rot: t * 2 + i });
    }
    // then the stone mill turns, slowly, and the leaves come out as matcha
    const k = ease.back(seg(b, MILL, MILL + 1));
    mill(g, 400, 560, k * 1.1, (b - MILL) * 0.9, seg(b, MILL + 1.5, 14));
    g.chip(T.mill, 400, 360, { size: 22, fill: "#e6f4d0", scale: pop(b, MILL + 0.8, 0.4), align: "center" });
    if (b >= MILL) g.mochi(HOST, "attack", 470, 690 - hop(b, 0.3) * 4, 96, { flip: true });
    board(g, s, 5);
  },
};

const BOW = [2, 4.4];
const rikyu = {
  id: "rikyu", beats: 14, label: "y6",
  draw(g, s) {
    const { b, T, t } = s;
    // a small tea room: earthen walls, a scroll in the alcove, the tiny door at the side
    g.fill("#e9d8b6");
    g.dots("rgba(160,124,104,0.1)", 30, 3, 0);
    g.rr(-10, 540, W + 20, 160, 0, TATAMI, INK, 4);
    g.line(270, 540, 270, 700, "rgba(120,110,60,0.45)", 4);
    g.rr(30, 170, 150, 300, 4, "#d9c49e", INK, 4);
    g.rr(76, 196, 58, 200, 4, PAPER, INK, 3);
    g.text(T.wabi, 105, 296, 30, { fill: INK, max: 50 });
    // the tiny door: the guests come in on their knees, so every one bows
    g.rr(420, 380, 100, 110, 4, "#c9a46a", INK, 4);
    g.rr(430, 390, 80, 90, 2, "#fff5dc", INK, 3);
    g.chip(T.door, W / 2, 200, { size: 19, fill: "#fff3c4", scale: pop(b, 1.4, 0.4) * (1 - seg(b, 8, 8.4)), align: "center" });
    // Rikyu makes the tea
    g.mochi("mochi", within(b, 5, 8) ? "attack" : "idle", 150, 600, 120, { wear: [cap] });
    chawan(g, 250, 590, 0.6, { foam: seg(b, 5, 8) });
    if (within(b, 5, 8)) whisk(g, 250 + Math.sin(t * 16) * 14, 588, 0.6, Math.sin(t * 16) * 0.2);
    // the guests come through the little door one by one, bowing low
    [["pizza", 0], ["cuckoo", 0.8]].forEach(([id, d], i) => {
      const inP = ease.out(seg(b, BOW[0] + d, BOW[1] + d));
      if (inP <= 0) return;
      const bowing = inP < 1;
      const x = lerp(470, 340 + i * 90, inP);
      g.mochi(id, b >= 9.4 ? "win" : "idle", x, 600 - (b >= 9.4 ? hop(b, i * 0.4) * 6 : 0), bowing ? 70 : 96, { rot: bowing ? -0.5 : 0, flip: true });
    });
    // and inside, everyone sits on the same mat
    g.burst(W / 2, 330, 92, { scale: pop(b, 9, 0.5), fill: "#ff5a6e", rot: -0.06, depth: 0.84 });
    g.telop(T.equal, W / 2, 330, 26, { fill: "#fff", scale: pop(b, 9, 0.5), rot: -0.06, max: 150 });
    board(g, s, 6);
  },
};

const today = {
  id: "today", beats: 12, label: "y7",
  draw(g, s) {
    const { b, T, t } = s;
    g.rays(W / 2, 420, { turn: t * 0.3, a: "#eaf7d6", b: "#d6efb6" });
    globe(g, W / 2, 330, 110, t * 0.3);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 0.6;
      g.heart(W / 2 + Math.cos(a) * 150, 330 + Math.sin(a) * 130, 14, i % 2 ? "#ff8fa3" : MATCHA, pop(b, 6.4 + i * 0.15, 0.4));
    }
    latte(g, 100, 620, pop(b, 1, 0.5));
    cone(g, 270, 630, pop(b, 2.4, 0.5));
    dango(g, 430, 630, pop(b, 3.8, 0.5));
    g.chip(T.latte, 100, 468, { size: 21, fill: "#fff3c4", scale: pop(b, 1.4, 0.4), align: "center" });
    g.chip(T.ice, 270, 468, { size: 21, fill: "#fff3c4", scale: pop(b, 2.8, 0.4), align: "center" });
    g.chip(T.sweets, 430, 468, { size: 21, fill: "#fff3c4", scale: pop(b, 4.2, 0.4), align: "center" });
    g.chip(T.world, W / 2, 190, { size: 24, fill: "#ffd9e1", scale: pop(b, 6, 0.5), align: "center" });
    g.mochi("rocket", "win", 60, 690 - hop(b, 0.2) * 8, 80, {});
    g.mochi(HOST, "win", 486, 690 - hop(b) * 8, 80, { flip: true });
    board(g, s, 7);
  },
};

/** The scales of the news: what was made on the left, who wants it on the right. `tilt` > 0 sinks the right. */
function scales(g, x, y, tilt, wanting, alpha = 1) {
  g.at(0, 0, { alpha }, () => {
    g.rr(x - 9, y, 18, 170, 4, "#c99a60", INK, 3.5);
    g.rr(x - 70, y + 166, 140, 20, 8, "#c99a60", INK, 3.5);
    g.at(x, y, { rot: tilt }, () => {
      g.rr(-170, -7, 340, 14, 7, "#e0b46a", INK, 3.5);
      [-1, 1].forEach((side) => {
        g.at(side * 156, 0, { rot: -tilt }, () => {
          g.line(0, 0, -56, 80, INK, 2.5);
          g.line(0, 0, 56, 80, INK, 2.5);
          g.c.beginPath();
          g.c.ellipse(0, 80, 66, 18, 0, 0, Math.PI);
          g.c.closePath();
          g.paint("#d8d8e0", INK, 3.5);
          if (side < 0) [-26, 0, 26].forEach((dx, i) => tin(g, dx, 80, 0.62, i === 1 ? DEEP : LEAF));
          else for (let i = 0; i < wanting; i++) g.mochi(["mochi", "pizza", "rocket", "cuckoo", "mochi", "pizza", "rocket"][i], "win", -46 + (i % 4) * 30 + (i >= 4 ? 15 : 0), 80 - (i >= 4 ? 26 : 0), 40, {});
        });
      });
    });
    g.oval(x, y, 11, 11, GOLD, INK, 3);
  });
}

const RECORD = 6.6;
const news = {
  id: "news", beats: 14, label: "y8",
  draw(g, s) {
    const { b, T, t } = s;
    g.sky("#fff3d6", "#fff9ee", 700);
    g.dots("rgba(255,170,120,0.14)", 44, 5, t * 10);
    g.chip(T.news, W / 2, 176, { size: 26, fill: "#ffe14d", scale: pop(b, 0.2, 0.5), align: "center" });
    // the first harvest was good, but more people want matcha than there is
    const first = 1 - seg(b, RECORD - 0.4, RECORD);
    if (first > 0) {
      const wanting = Math.min(7, Math.floor(seg(b, 2.2, 5) * 8));
      const tilt = lerp(0, 0.2, ease.out(seg(b, 2.2, 5)));
      scales(g, W / 2, 330, tilt, wanting, first);
      g.chip(T.harvest, W / 2, 250, { size: 22, fill: "#e6f4d0", scale: pop(b, 1, 0.4) * first, align: "center" });
      g.chip(T.made, 120, 560, { size: 19, scale: pop(b, 1.6, 0.4) * first, align: "center" });
      g.chip(T.want, 410, 600, { size: 19, fill: "#ffd9e1", scale: pop(b, 2.6, 0.4) * first, align: "center" });
    }
    // so the best Uji tencha sold at record prices, and the shelves empty fast
    if (b >= RECORD) {
      const k = ease.back(seg(b, RECORD, RECORD + 0.6));
      g.at(40, 520, { scale: k }, () => {
        g.line(0, 0, 220, 0, INK, 4);
        g.line(0, 0, 0, -250, INK, 4);
        [40, 56, 70, 96, 190].forEach((h, i) => {
          const grow = ease.out(seg(b, RECORD + 0.3 + i * 0.3, RECORD + 0.8 + i * 0.3));
          if (grow > 0) g.rr(16 + i * 40, -h * grow, 28, h * grow, 4, i === 4 ? RED : "#9ad06a", INK, 3);
        });
      });
      g.star(206, 300, 18, GOLD, { scale: pop(b, RECORD + 1.8, 0.4), rot: t });
      g.chip(T.record, 150, 252, { size: 20, fill: "#fff3c4", scale: pop(b, RECORD + 1.8, 0.4), align: "center" });
      // the shelf of tins
      const shelf = ease.back(seg(b, RECORD + 0.4, RECORD + 1));
      g.at(400, 520, { scale: shelf }, () => {
        g.rr(-110, -250, 220, 250, 6, "#e6cfa6", INK, 4);
        for (const y of [-126, -6]) g.rr(-110, y - 6, 220, 12, 4, "#b98a50", INK, 3);
      });
      [[-60, -132], [0, -132], [60, -132], [-60, -12], [0, -12], [60, -12]].forEach(([dx, dy], i) => tin(g, 400 + dx, 520 + dy, 0.7 * shelf, i % 2 ? DEEP : LEAF));
      [[400, 340], [400, 460]].forEach(([x, y], i) => stamp(g, T.soldout, x, y, seg(b, RECORD + 2.6 + i * 0.6, RECORD + 3 + i * 0.6)));
      g.chip(T.weeks, 400, 556, { size: 19, fill: "#ffd9e1", scale: pop(b, RECORD + 3.8, 0.4), align: "center" });
      g.mochi(HOST, "win", 270, 690 - hop(b) * 4, 80, {});
      if (b >= 11.4) g.bubble(T.care, 270, 600, { size: 20, scale: pop(b, 11.4, 0.4), max: 180, side: -1 });
    }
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
    g.line(80, 250, 80, lerp(250, 570, ease.out(seg(b, 0.4, 5.4))), INK, 6);
    T.keys.forEach((key, i) => {
      const k = pop(b, 0.8 + i * 0.9, 0.45);
      const y = 250 + i * 80;
      g.oval(80, y, 22 * k, 22 * k, DOTS[i], INK, 4);
      if (k > 0) g.text(String(i + 1), 80, y + 1, 22 * k, { fill: "#fff", max: 30 });
      g.at(114, y, { scale: k }, () => {
        g.rr(0, -30, 400, 60, 18, PAPER, INK, 4);
        g.text(key, 200, 2, 25, { max: 370, weight: 800 });
      });
    });
    g.mochi(HOST, "win", 120, lerp(1200, 930, ease.back(seg(b, 6, 7))), 200, { ...bob(b, 0, 0.08) });
    g.bubble(T.bye, 120, 722, { size: 26, scale: pop(b, 7, 0.4) * (1 - seg(b, 9, 9.4)), max: 240, side: 1 });
    g.burst(380, 800, 112, { scale: pop(b, 8.6, 0.5), rot: 0.1 + Math.sin(b * Math.PI) * 0.04, fill: "#ff5a6e" });
    g.telop(T.exam, 380, 800, 50, { fill: "#fff", scale: pop(b, 8.6, 0.5), rot: 0.1, max: 170 });
  },
};

// ------------------------------------------------------------------ sound

// Each stop on the trip has its own groove, so the lesson never sits on one loop: a bouncy kitchen for the whisk,
// taiko and a plucked koto for old China, a slow sway at sea, the stone mill's clatter, a hush under the shade
// cloth, almost nothing in Rikyu's quiet room, a pop beat for today's sweets and a busy pulse for the news.
const MUSIC = {
  title: (beats) => band(beats, { chords: ["C", "G"], drums: "k.h.s.hk", theme: [0, 3] }),
  what: (beats) => band(beats, { chords: ["C", "F", "G", "C"], drums: "k.c.k.cc", bass: 0.45, bassStyle: "walk", arp: 0.08, arpStyle: "strum", riff: ["0-2-4-2-", "0-2-4-2-", "1-2-3-2-", "0_______"], wave: "p25", lead: 0.22 }),
  china: (beats) => band(beats, { chords: ["Am", "Dm", "Am", "Em"], drums: "t...t.t.t...tt..", bass: 0.35, bassStyle: "root", arp: 0.09, arpStyle: "pluck", riff: ["0___2___", "4___2___", "0_1_2___", "0_______"], wave: "tri", lead: 0.32, octave: 1 }),
  eisai: (beats) => band(beats, { chords: ["F", "C", "Dm", "Am"], drums: "k.....h.", bass: 0.4, bassStyle: "root", arp: 0.08, arpStyle: "pluck", riff: ["0_2_4___", "2_1_0___", "0_2_4_2_", "1_______"], wave: "soft", lead: 0.3 }),
  uji: (beats) => band(beats, { chords: ["C", "Am", "F", "G"], drums: "kc.ck.cc", bass: 0.4, bassStyle: "octave", arp: 0.09, arpStyle: "strum", riff: ["0-2-4---", "0-2-3---", "1-2-4---", "4_______"], wave: "p12", lead: 0.2 }),
  shade: (beats) => band(beats, { chords: ["Fmaj7", "G", "Em7", "Am7"], drums: "........", bass: 0.35, bassStyle: "root", arp: 0.07, arpStyle: "pad", riff: ["0___2___", "0___1___", "2___1___", "0_______"], wave: "soft", lead: 0.3 }),
  rikyu: (beats) => band(beats, { chords: ["Am", "Em", "F", "C"], drums: "........", bass: 0.25, bassStyle: "root", arp: 0.05, arpStyle: "pad", riff: ["0_______", "--2_____", "----1___", "0_______"], wave: "tri", lead: 0.22, octave: 2 }),
  today: (beats) => band(beats, { chords: ["C", "Am", "F", "G"], drums: "k.hsk.hsk.hsk.hc", bass: 0.45, bassStyle: "walk", arp: 0.08, arpStyle: "strum", riff: ["0-2-4-2-", "0-2-3-2-", "1-2-4-2-", "4-2-0___"], wave: "p50", lead: 0.2 }),
  news: (beats) => band(beats, { chords: ["F", "G", "Em", "Am"], drums: "k.s.k.s.", bass: 0.45, bassStyle: "octave", arp: 0.1, riff: ["0-2-4---", "1-2-3---", "2-1-0---", "0_______"], wave: "p12", lead: 0.2 }),
  recap: (beats) => band(beats, { chords: ["C", "Am", "F"], drums: "k.h.s.hk", theme: [0, 1, 2] }),
};

const said = (line) => ({ say: line, who: "host", slow: true });
const CUES = {
  title: (T) => [[0.4, "swish", 0.4], [2, "bighit", 0.7], [3.5, "bighit", 0.6], [5, "hello", 0.5], [5.2, said(T.hello), 0.6]],
  what: (T) => [[0.4, "pon", 0.5], [1.2, said(T.r1), 0.6], [2.4, "candy", 0.4], [3.6, "pon", 0.4], ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [WHISK + i * 0.6, "shake", 0.3]), [10, "star", 0.6]],
  china: (T) => [[0.4, "swish", 0.4], [1.2, said(T.r2), 0.6], ...[0, 1, 2, 3, 4, 5].map((i) => [2 + i * 0.8, "shake", 0.25]), [6.4, "pon", 0.5], [7, "select", 0.4]],
  eisai: (T) => [[0.2, "swish", 0.4], [1.2, said(T.r3), 0.6], [1.6, "candy", 0.3], [SAIL[1], "good", 0.4], [8, "swish", 0.4], [8.6, "shh", 0.4], [9.6, "pon", 0.4], [11, "bighit", 0.6], [11.1, "star", 0.5], [12.6, "select", 0.4]],
  uji: (T) => [[0.4, "pon", 0.4], [1.2, said(T.r4), 0.6], ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [1.4 + i * 0.6, "block", 0.3]), [7, "star", 0.6]],
  shade: (T) => [[1.2, said(T.r5), 0.6], [1.4, "swish", 0.5], [3.4, "charge", 0.3], [4.6, "pon", 0.4], [5.2, "candy", 0.4], [MILL, "pon", 0.5], ...[0, 1, 2, 3].map((i) => [MILL + 1.5 + i * 1.5, "block", 0.3])],
  rikyu: (T) => [[0.4, "shh", 0.4], [1.2, said(T.r6), 0.6], [BOW[0], "pon", 0.4], [BOW[0] + 0.8, "pon", 0.4], ...[0, 1, 2, 3].map((i) => [5 + i * 0.7, "shake", 0.25]), [9, "good", 0.5]],
  today: (T) => [[1, "candy", 0.4], [1.2, said(T.r7), 0.5], [2.4, "candy", 0.4], [3.8, "candy", 0.4], [6, "star", 0.5], ...[0, 1, 2].map((i) => [6.4 + i * 0.3, "pon", 0.3])],
  news: (T) => [[0.2, "bighit", 0.6], [1.2, said(T.r8), 0.6], [1, "good", 0.4], ...[0, 1, 2, 3, 4, 5, 6].map((i) => [2.2 + i * 0.4, "pon", 0.3]), [RECORD, "swish", 0.4], [RECORD + 1.8, "star", 0.5], [RECORD + 2.6, "bighit", 0.5], [RECORD + 3.2, "bighit", 0.5], [11.4, said(T.care), 0.6]],
  recap: (T) => [...T.keys.map((_, i) => [0.8 + i * 0.9, "select", 0.4]), [7, said(T.bye), 0.6], [8.6, "bighit", 0.7], [8.8, "win", 0.4]],
};

export const show = makeShow({
  id: "matcha-history",
  host: HOST,
  text: TEXT,
  cast: ["mochi", "pizza", "rocket", "cuckoo"],
  scenes: [title, what, china, eisai, uji, shade, rikyu, today, news, recap],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("G4") },
  blink: 0.5,
  bar: MATCHA,
  bpm: BPM,
});
