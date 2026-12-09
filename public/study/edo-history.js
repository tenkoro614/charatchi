// "Pyramid Mochi's History Class: the Edo period". A one-minute lesson for the Study tab, made like an episode of
// Mochi TV (public/shows/): every frame is a pure function of the time. Pyramid Mochi, who has seen a lot of
// history, teaches six things, one a scene, each with its year in the corner and a board at the bottom that gives
// the word in kanji, how to read it, and one line of what it means:
//   1603 Tokugawa Ieyasu's shogunate in Edo · 1635 sankin-kotai · 1639 the closed country and Dejima ·
//   260 years of peace and the townspeople's culture · 1853 Perry's black ships · 1867-68 power handed back, Meiji.
// It ends on the dates again, as a timeline, and sends the class to the exam (public/study/topics.js asks about
// exactly these six things). Tempo: 120 BPM, 120 beats (60 s).
import { W, INK, lerp, seg, rnd, ease, pop, slam } from "../shows/stage.js";
import { frac, hop, bob, within, shaken, jolt, band, tone, makeShow } from "../shows/trip.js";
import { note } from "../sound.js";

const BPM = 120;
const HOST = "pyramid";
const PAPER = "#fffdf6";
const PINK = "#ff8fa3";
const SOFT = "#a07c68";
const GOLD = "#ffd23f";
const SEA = "#4fa8d8";
const NAVY = "#2b3f6e";
const RED = "#e23d4b";

const TEXT = {
  ja: {
    channel: "ピラミッドもちの れきし教室",
    series: "1ぷんで わかる！", title: "江戸じだい", titleRead: "えど", years: "1603 – 1868", hello: "れきしの\nじかん だよ！",
    y1: "1603ねん", r1: "とくがわ いえやす", t1: "徳川 家康", l1: "しょうぐんに なって、江戸（いまの 東京）に\nばくふを ひらいた", shogun: "しょうぐん", edoTokyo: "江戸 ＝ いまの 東京",
    y2: "1635ねん〜", r2: "さんきん こうたい", t2: "参勤交代", l2: "大名は 1ねん おきに 江戸で くらす。\nおかねが かかって、さからえない！", home: "じぶんの くに", edo: "江戸", everyOther: "1ねん おき",
    y3: "1639ねん〜", r3: "さこく", t3: "鎖国", l3: "がいこくとの つきあいを しぼった。\nぼうえきは 長崎の 出島で だけ", dejima: "出島", dutch: "オランダ", china: "中国", no: "ダメ！",
    y4: "へいわな 260ねん", r4: "ちょうにんの ぶんか", t4: "町人の文化", l4: "いくさの ない 260ねん。\nまちの 人たちの ぶんかが さかえた",
    ukiyoe: "うきよえ", kabuki: "かぶき", sushi: "すし", terakoya: "てらこや", iroha: "いろは", million: "江戸は 100まん人の 大とし！",
    y5: "1853ねん", r5: "くろふね", t5: "黒船", l5: "アメリカの ペリーが 浦賀（うらが）に。\nつぎの年、くにを ひらいた", boom: "ドーン！", what: "な、なに あれ！？", open: "1854 かいこく",
    y6: "1867–68ねん", r6: "たいせい ほうかん", t6: "大政奉還", l6: "15だい しょうぐん 慶喜（よしのぶ）が\nせいけんを かえし、明治じだいへ", tokyo: "東京", meiji: "明治じだいへ！",
    recap: "まとめ", keys: ["ばくふが できる", "参勤交代", "鎖国", "黒船が くる", "明治へ。江戸は 東京に"], exam: "つぎは\nテスト！", bye: "おぼえた かな？",
  },
  en: {
    channel: "Pyramid Mochi's History Class",
    series: "In one minute!", title: "The Edo Period", titleRead: "Japan", years: "1603 – 1868", hello: "Time for\nhistory!",
    y1: "1603", r1: "the first Edo shogun", t1: "Tokugawa Ieyasu", l1: "He became shogun and set up his\ngovernment in Edo, today's Tokyo", shogun: "SHOGUN", edoTokyo: "Edo = today's Tokyo",
    y2: "From 1635", r2: "alternate attendance", t2: "Sankin-kotai", l2: "Every lord lived in Edo every other year.\nIt cost too much to rise up!", home: "Home", edo: "Edo", everyOther: "every other year",
    y3: "From 1639", r3: "the closed country", t3: "Sakoku", l3: "Japan shut out most of the world.\nTrade only at Dejima, in Nagasaki", dejima: "Dejima", dutch: "Dutch", china: "China", no: "NO!",
    y4: "260 years of peace", r4: "the townspeople's culture", t4: "City culture", l4: "No wars for 260 years.\nThe culture of the towns bloomed",
    ukiyoe: "Ukiyo-e", kabuki: "Kabuki", sushi: "Sushi", terakoya: "Schools", iroha: "ABC", million: "Edo: a city of a million!",
    y5: "1853", r5: "the black ships", t5: "Kurofune", l5: "Commodore Perry of the USA came to Uraga.\nA year later Japan opened its ports", boom: "BOOM!", what: "W-what is THAT!?", open: "1854: opened",
    y6: "1867–68", r6: "power handed back", t6: "Taisei Hokan", l6: "The 15th shogun, Yoshinobu, gave power\nback to the emperor. Meiji began", tokyo: "Tokyo", meiji: "The Meiji era!",
    recap: "Recap", keys: ["The shogunate begins", "Sankin-kotai", "Sakoku", "The black ships", "Meiji. Edo becomes Tokyo"], exam: "Now,\nthe exam!", bye: "Got it all?",
  },
};
const YEARS = ["1603", "1635", "1639", "1853", "1868"];

// ------------------------------------------------------------------ what the mochi wear

/** A samurai lord's helmet, with a golden crescent. */
const kabuto = (g, { mid, head }) => {
  const c = g.c;
  c.beginPath();
  c.arc(mid, head.brim - 26, 30, Math.PI * 1.08, Math.PI * 1.92);
  g.paint(null, GOLD, 9);
  c.beginPath();
  c.ellipse(mid, head.brim + 2, head.wide * 0.5, 46, 0, Math.PI, 0);
  c.closePath();
  g.paint("#3a3340", INK, 4);
  g.rr(mid - head.wide * 0.58, head.brim - 4, head.wide * 1.16, 14, 7, "#7a2c3a", INK, 4);
  g.oval(mid, head.brim - 22, 8, 8, GOLD, INK, 3);
};
/** A topknot. */
const topknot = (g, { mid, head }) => {
  g.rr(mid - 9, head.brim - 40, 18, 34, 8, "#3a3340", INK, 3.5);
  g.oval(mid, head.brim - 44, 13, 9, "#3a3340", INK, 3.5);
};
/** A traveller's straw hat. */
const kasa = (g, { mid, head }) => {
  g.path([[mid - head.wide * 0.72, head.brim + 6], [mid, head.brim - 46], [mid + head.wide * 0.72, head.brim + 6]]);
  g.paint("#e6c27a", INK, 4);
  g.line(mid - head.wide * 0.36, head.brim - 16, mid + head.wide * 0.36, head.brim - 16, "#b98f4a", 3);
};
/** A kabuki actor's red make-up. */
const kumadori = (g, { mid, head }) => {
  for (const side of [-1, 1]) {
    g.line(mid + side * 16, head.eyes - 22, mid + side * 44, head.eyes - 34, RED, 6);
    g.line(mid + side * 20, head.eyes + 20, mid + side * 46, head.eyes + 8, RED, 6);
  }
};

// ------------------------------------------------------------------ props

/** The board at the bottom of every scene: how the word is read, the word, and what it means. */
function board(g, s, n) {
  const { b, T } = s;
  // The desk under the picture: the scenes paint down to here, and the board slides up over it.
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

function sea(g, t, top, fill = SEA) {
  g.rr(-10, top, W + 20, 720 - top, 0, fill, INK, 4);
  for (let row = 0; row < 7; row++) {
    const y = top + 30 + row * 44;
    for (let i = 0; i < 4; i++) {
      const x = ((rnd(row * 5 + i) * 700 + t * (10 + row * 3)) % 700) - 80;
      g.c.beginPath();
      g.c.arc(x, y, 16, Math.PI * 1.15, Math.PI * 1.85);
      g.paint(null, "rgba(255,255,255,0.6)", 3);
    }
  }
}

/** Edo Castle, standing on (x, y). */
function castle(g, x, y, k = 1) {
  g.at(x, y, { scale: k }, () => {
    g.path([[-140, 0], [-104, -92], [104, -92], [140, 0]]);
    g.paint("#a9a399", INK, 4);
    for (let i = 0; i < 9; i++) g.rr(-108 + rnd(i) * 190, -78 + rnd(i + 4) * 56, 26, 12, 4, "rgba(90,58,44,0.18)", null, 0);
    for (const [w, h, at] of [[188, 70, -92], [134, 60, -198], [86, 50, -294]]) {
      g.rr(-w / 2, at - h, w, h, 4, PAPER, INK, 4);
      for (let i = 0; i < Math.round(w / 46); i++) g.rr(-w / 2 + 16 + i * 44, at - h + 22, 16, 22, 3, "#3a3340", null, 0);
      g.path([[-w / 2 - 28, at - h + 8], [-w / 2 + 8, at - h - 36], [w / 2 - 8, at - h - 36], [w / 2 + 28, at - h + 8]]);
      g.paint("#4a5a6e", INK, 4);
    }
    for (const side of [-1, 1]) g.oval(side * 26, -388, 7, 10, GOLD, INK, 3);
  });
}

/** The gate of the country: `open` 0…1. */
function gate(g, x, y, open) {
  g.rr(x - 84, y - 150, 20, 150, 4, "#7a4a30", INK, 4);
  g.rr(x + 64, y - 150, 20, 150, 4, "#7a4a30", INK, 4);
  g.rr(x - 96, y - 172, 192, 26, 6, "#b9463c", INK, 4);
  for (const side of [-1, 1]) {
    g.at(x + side * 64, y - 140, { sx: side * lerp(1, 0.16, open) }, () => {
      g.rr(-64, 0, 64, 140, 3, "#9a6440", INK, 4);
      g.line(-48, 0, -48, 140, "#7a4a30", 3);
      g.line(-24, 0, -24, 140, "#7a4a30", 3);
      g.oval(-12, 72, 5, 5, GOLD, INK, 2.5);
    });
  }
}

/** A ship on (x, y). `kind` is "dutch" (sails, a flag), "junk" (a red sail) or "black" (a steamer, smoking). */
function ship(g, t, x, y, k, kind) {
  const black = kind === "black";
  g.at(x, y + Math.sin(t * 2 + x) * 4, { scale: k, rot: Math.sin(t * 1.6 + x) * 0.03 }, () => {
    if (black) {
      for (let i = 0; i < 4; i++) {
        const p = frac(t * 0.5 + i / 4);
        g.puff(-6 - p * 50, -150 - p * 110, 14 + p * 22, 0.75 * (1 - p));
      }
      g.rr(-18, -150, 28, 70, 4, "#2e2a33", INK, 4);
      g.line(-70, -84, -70, -190, INK, 5);
      g.line(70, -84, 70, -176, INK, 5);
      g.path([[-70, -182], [-30, -170], [-70, -158]]);
      g.paint(RED, INK, 3);
    } else {
      g.line(0, -70, 0, -214, INK, 5);
      g.path([[6, -204], [70, -150], [6, -96]]);
      g.paint(kind === "junk" ? "#d9644a" : PAPER, INK, 4);
      g.path([[-6, -190], [-56, -140], [-6, -100]]);
      g.paint(kind === "junk" ? "#d9644a" : PAPER, INK, 4);
      if (kind === "dutch") {
        ["#c8323c", "#fff", "#2b5fa8"].forEach((fill, i) => g.rr(2, -236 + i * 8, 34, 8, 0, fill, null, 0));
        g.rr(2, -236, 34, 24, 0, null, INK, 3);
      }
    }
    g.path([[-110, -84], [110, -84], [84, -20], [-84, -20]]);
    g.paint(black ? "#2e2a33" : "#9a6440", INK, 5);
    if (black) g.oval(0, -48, 34, 34, "#4a4452", INK, 4);
    else g.line(-96, -62, 96, -62, "#7a4a30", 4);
  });
}

/** A sign on a post. */
function signpost(g, str, x, y, scale = 1, fill = PAPER) {
  if (scale <= 0) return;
  g.at(x, y, { scale }, () => {
    g.rr(-5, -70, 10, 70, 3, "#7a4a30", INK, 3);
    g.rr(-62, -116, 124, 50, 8, fill, INK, 4);
    g.text(str, 0, -90, 26, { max: 108 });
  });
}

/** A gold coin of the time. */
const koban = (g, x, y, r, rot) => g.at(x, y, { rot }, () => g.oval(0, 0, r * 0.62, r, GOLD, INK, 3));

// ------------------------------------------------------------------ the scenes

const title = {
  id: "title", beats: 8, chips: false,
  draw(g, s) {
    const { b, T, t } = s;
    shaken(g, jolt(b, 2, 12) + jolt(b, 3.5, 10), Math.floor(t * 30), () => {
      g.rays(W / 2, 560, { turn: t * 0.4, a: "#ffe9a8", b: "#ffd35c" });
      g.dots("rgba(255,255,255,0.3)", 44, 5, t * 20);
      castle(g, W / 2, lerp(1200, 880, ease.out(seg(b, 0.4, 2))), 1.15);
      g.chip(T.series, W / 2, 150, { size: 26, fill: "#fff3c4", scale: pop(b, 0.6, 0.4), align: "center" });
      g.text(T.titleRead, W / 2, 218, 28, { fill: INK, weight: 900 });
      g.telop(T.title, W / 2, 292, 96, { scale: slam(b, 2), max: W - 60 });
      g.telop(T.years, W / 2, 396, 52, { fill: "#fff", scale: slam(b, 3.5) });
      [["mochi", 90], ["pizza", 200], ["panda", 450]].forEach(([id, x], i) => g.mochi(id, "win", x, lerp(1200, 930, ease.back(seg(b, 4 + i * 0.3, 5 + i * 0.3))), 150, { ...bob(b, i * 0.3) }));
      g.mochi(HOST, "win", 330, lerp(1300, 936, ease.back(seg(b, 3.4, 4.4))), 230, { ...bob(b, 0, 0.08) });
      g.bubble(T.hello, 330, 690, { size: 30, scale: pop(b, 5, 0.5), max: 300 });
    });
  },
};

const ieyasu = {
  id: "ieyasu", beats: 16, label: "y1",
  draw(g, s) {
    const { b, T, t } = s;
    g.sky("#9bd8ff", "#fff1d6", 700);
    for (let i = 0; i < 3; i++) g.puff(((rnd(i) * 700 + t * (8 + i * 4)) % 700) - 80, 210 + i * 60, 30 + i * 6, 0.9);
    hills(g, 560, "#a8d88a", 1);
    castle(g, 380, 640, 0.95);
    g.rr(-10, 640, W + 20, 80, 0, "#c9e3a0", INK, 4);
    // the new shogun, and his banner
    const up = ease.back(seg(b, 1, 2.2));
    g.line(96, 660, 96, lerp(660, 330, up), INK, 6);
    if (up > 0.5) {
      g.at(100, 340, { sx: pop(b, 2, 0.5), rot: Math.sin(t * 3) * 0.03 }, () => {
        g.rr(0, 0, 76, 150, 6, PAPER, INK, 4);
        g.oval(38, 40, 22, 22, RED, INK, 3);
        for (let i = 0; i < 3; i++) g.oval(38 + Math.sin((i / 3) * Math.PI * 2) * 9, 40 - Math.cos((i / 3) * Math.PI * 2) * 9, 7, 7, PAPER, null, 0);
        g.text(T.shogun, 38, 106, 22, { max: 64, fill: INK });
      });
    }
    g.mochi("mochi", b > 3 ? "win" : "idle", 200, lerp(900, 672, up), 250, { ...bob(b, 0, 0.07), wear: [kabuto] });
    g.star(254, 420 - hop(b) * 10, 16, GOLD, { scale: pop(b, 3, 0.4), rot: t });
    g.chip(T.edoTokyo, W / 2, 180, { size: 26, fill: "#fff3c4", scale: pop(b, 7, 0.5), align: "center" });
    g.mochi(HOST, "idle", 470, 668, 120, { ...bob(b, 0.5), flip: true });
    board(g, s, 1);
  },
};

const MARCHERS = ["panda", "pizza", "rocket", "cuckoo", "balloon"];
const sankin = {
  id: "sankin", beats: 16, label: "y2",
  draw(g, s) {
    const { b, T, t } = s;
    g.sky("#ffd9a0", "#fff4dc", 700);
    g.oval(430, 250, 54, 54, "#ffb347", INK, 4);
    hills(g, 470, "#c9d88a", 3);
    hills(g, 540, "#9cc56e", 5);
    g.rr(-10, 600, W + 20, 120, 0, "#e8cf9a", INK, 4);
    signpost(g, T.home, 76, 612, pop(b, 0.6, 0.4), "#d9f0c4");
    signpost(g, T.edo, 464, 612, pop(b, 1, 0.4), "#ffd9e1");
    // the lord's procession goes to Edo… and, a year later, home again
    const there = b < 8;
    const p = there ? seg(b, 1, 7.6) : seg(b, 8.4, 15);
    const lead = there ? lerp(-60, 640, p) : lerp(600, -100, p);
    MARCHERS.forEach((id, i) => {
      const x = lead - (there ? 1 : -1) * i * 78;
      if (i === 2) {
        // the lord rides in a box
        g.rr(x - 44, 568 - hop(b * 2, 0.2) * 6, 88, 62, 10, "#7a2c3a", INK, 4);
        g.rr(x - 26, 580 - hop(b * 2, 0.2) * 6, 52, 30, 4, "#ffe9b8", INK, 3);
        g.line(x - 70, 562 - hop(b * 2, 0.2) * 6, x + 70, 562 - hop(b * 2, 0.2) * 6, "#7a4a30", 7);
      } else g.mochi(id, "idle", x, 664 - hop(b * 2, i * 0.3) * 12, 104, { flip: !there, wear: [kasa] });
    });
    // and the money it costs
    for (let i = 0; i < 9; i++) {
      const q = frac(b * 0.5 + i / 9);
      if (b > 2) koban(g, lead - (there ? 1 : -1) * (150 + rnd(i) * 120), 520 - q * 150 + q * q * 210, 13, q * 5 + i);
    }
    const round = pop(b, 8, 0.5);
    g.at(W / 2, 300, { scale: round, rot: Math.sin(b * Math.PI) * 0.04 }, () => {
      g.rr(-140, -34, 280, 68, 34, "#fff3c4", INK, 4);
      g.text(T.everyOther, 0, 2, 28, { max: 250 });
    });
    board(g, s, 2);
  },
};

const sakoku = {
  id: "sakoku", beats: 16, label: "y3",
  draw(g, s) {
    const { b, T, t } = s;
    g.sky("#bfe8ff", "#eaf7ff", 330);
    sea(g, t, 300);
    // the coast, and the gate of the country shut
    g.path([[-10, 250], [150, 270], [210, 360], [150, 470], [190, 560], [130, 720], [-10, 720]]);
    g.paint("#bfe0a0", INK, 4);
    gate(g, 96, 420, lerp(1, 0, ease.out(seg(b, 0.6, 1.8))));
    // a ship from somewhere else is turned away
    const away = seg(b, 5, 7);
    ship(g, t, lerp(620, 380, ease.out(seg(b, 2.4, 4.4))) + away * 260, 330, 0.5, "plain");
    g.burst(330, 250, 48, { scale: pop(b, 4.4, 0.4) * (1 - seg(b, 6.4, 7)), fill: RED });
    g.telop(T.no, 330, 250, 28, { fill: "#fff", scale: pop(b, 4.4, 0.4) * (1 - seg(b, 6.4, 7)), max: 76 });
    // Dejima, the one door left ajar: a fan-shaped island with a bridge
    const isle = pop(b, 7, 0.6);
    g.at(250, 560, { scale: isle }, () => {
      g.rr(-84, -4, 40, 12, 4, "#9a6440", INK, 3);
      g.c.beginPath();
      g.c.arc(0, 80, 150, Math.PI * 1.3, Math.PI * 1.7);
      g.c.arc(0, 80, 80, Math.PI * 1.7, Math.PI * 1.3, true);
      g.c.closePath();
      g.paint("#f4dcb5", INK, 4);
      for (let i = 0; i < 3; i++) g.rr(-44 + i * 34, -52, 22, 20, 3, "#c8564a", INK, 3);
    });
    g.chip(T.dejima, 250, 620, { size: 24, fill: "#fff3c4", scale: pop(b, 7.6, 0.4), align: "center" });
    ship(g, t, lerp(640, 420, ease.out(seg(b, 8.6, 10.6))), 520, 0.5, "dutch");
    ship(g, t, lerp(660, 440, ease.out(seg(b, 10, 12))), 650, 0.44, "junk");
    g.chip(T.dutch, 428, 420, { size: 21, scale: pop(b, 10.6, 0.4), align: "center" });
    g.chip(T.china, 448, 560, { size: 21, scale: pop(b, 12, 0.4), align: "center" });
    g.mochi(HOST, "idle", 70, 664, 110, { ...bob(b, 0.5) });
    board(g, s, 3);
  },
};

/** One of the four pictures of the town's culture, in a frame, with its name. */
function tile(g, s, i, name, draw) {
  const { b, T, t } = s;
  const k = pop(b, 1.4 + i * 2.4, 0.5);
  if (k <= 0) return;
  g.at(150 + (i % 2) * 240, 262 + Math.floor(i / 2) * 226, { scale: k, rot: Math.sin(t * 1.4 + i) * 0.02 }, () => {
    g.rr(-104, -92, 208, 184, 16, PAPER, INK, 5);
    g.c.save();
    g.c.beginPath();
    g.c.rect(-94, -82, 188, 126);
    g.c.clip();
    draw();
    g.c.restore();
    g.rr(-94, -82, 188, 126, 0, null, INK, 3);
    g.text(T[name], 0, 68, 26, { max: 180 });
  });
}

const culture = {
  id: "culture", beats: 20, label: "y4",
  draw(g, s) {
    const { b, T, t } = s;
    g.rays(W / 2, 400, { turn: t * 0.25, a: "#ffe3ee", b: "#ffd1e0" });
    g.dots("rgba(255,255,255,0.35)", 44, 5, t * 14);
    tile(g, s, 0, "ukiyoe", () => {
      g.rr(-94, -82, 188, 126, 0, "#f6ecd4", null, 0);
      g.path([[10, 10], [44, -40], [78, 10]]);
      g.paint("#6f8fb8", INK, 3);
      g.path([[34, -26], [44, -40], [54, -26], [46, -22], [40, -28]]);
      g.paint("#fff", null, 0);
      for (let i = 0; i < 3; i++) {
        g.c.beginPath();
        g.c.arc(-70 + i * 44, 50, 54 - i * 8, Math.PI * 1.02, Math.PI * 1.9);
        g.c.lineTo(-70 + i * 44, 50);
        g.paint("#2b5fa8", INK, 3);
        for (let k = 0; k < 4; k++) g.oval(-70 + i * 44 + 44 - k * 9, 50 - 34 - k * 6 + i * 6, 5, 5, "#fff", null, 0);
      }
    });
    tile(g, s, 1, "kabuki", () => {
      g.rr(-94, -82, 188, 126, 0, "#3f6e58", null, 0);
      for (let i = 0; i < 5; i++) g.rr(-94 + i * 40, -82, 20, 126, 0, i % 2 ? "#c8564a" : "#2e2a33", null, 0);
      g.mochi("peacock", "attack", 0, 60, 128, { ...bob(b, 0, 0.08), wear: [kumadori] });
    });
    tile(g, s, 2, "sushi", () => {
      g.rr(-94, -82, 188, 126, 0, "#fff3c4", null, 0);
      g.rr(-70, 6, 140, 14, 5, "#9a6440", INK, 3);
      [-36, 36].forEach((x, i) => {
        g.rr(x - 28, -22 - hop(b, i * 0.5) * 6, 56, 28, 12, "#fff", INK, 3);
        g.rr(x - 32, -38 - hop(b, i * 0.5) * 6, 64, 22, 10, i ? "#ffb347" : "#ff7a6b", INK, 3);
      });
    });
    tile(g, s, 3, "terakoya", () => {
      g.rr(-94, -82, 188, 126, 0, "#e6d2b0", null, 0);
      g.rr(-64, -60, 80, 92, 4, PAPER, INK, 3);
      g.text(T.iroha, -24, -14, 24, { max: 70 });
      g.at(48, -6, { rot: 0.5 + Math.sin(b * Math.PI) * 0.1 }, () => {
        g.rr(-5, -46, 10, 60, 4, "#9a6440", INK, 3);
        g.path([[-6, 14], [6, 14], [0, 34]]);
        g.paint("#2e2a33", INK, 2.5);
      });
    });
    // a city of a million
    const crowd = seg(b, 12, 14);
    for (let i = 0; i < 9; i++) {
      const id = ["mochi", "pizza", "panda", "rocket", "cuckoo", "balloon", "peacock", "mochi", "panda"][i];
      g.mochi(id, "win", 34 + i * 60, lerp(820, 672, ease.back(seg(crowd, i / 12, i / 12 + 0.3))) - hop(b, i * 0.2) * 8, 84, {});
    }
    g.chip(T.million, W / 2, 152, { size: 25, fill: "#fff3c4", scale: pop(b, 13, 0.5), align: "center" });
    board(g, s, 4);
  },
};

const BOOM = 6;
const perry = {
  id: "perry", beats: 16, label: "y5",
  draw(g, s) {
    const { b, T, t } = s;
    shaken(g, jolt(b, BOOM, 18) + jolt(b, BOOM + 1, 12), Math.floor(t * 30), () => {
      g.sky("#3c4a7a", "#f2a65a", 330);
      g.oval(120, 262, 40, 40, "#ffe9a8", INK, 4);
      sea(g, t, 300, "#3f7fb0");
      g.path([[-10, 380], [120, 400], [176, 500], [130, 620], [150, 720], [-10, 720]]);
      g.paint("#a9cf8c", INK, 4);
      gate(g, 70, 530, ease.out(seg(b, 10.4, 12)));
      // the black ships
      [[380, 470, 0.86, 1], [470, 360, 0.5, 2.2]].forEach(([x, y, k, at]) => ship(g, t, lerp(760, x, ease.out(seg(b, at, at + 3))), y, k, "black"));
      // a salute from their guns
      for (const at of [BOOM, BOOM + 1]) {
        const p = seg(b, at, at + 0.8);
        if (b >= at && p < 1) {
          g.burst(250, 440, 30 + p * 60, { fill: "#ffe14d", scale: 1 - p, rot: at });
          g.puff(250 - p * 40, 430 - p * 30, 20 + p * 30, 1 - p);
        }
      }
      g.telop(T.boom, 300, 214, 64, { scale: slam(b, BOOM) * (1 - seg(b, BOOM + 2.4, BOOM + 3)), rot: -0.08 });
      const scared = b >= BOOM;
      g.mochi("mochi", scared ? "hurt" : "idle", 76, 664 - (scared ? hop(b * 2) * 10 : 0), 120, { wear: [topknot] });
      g.mochi("panda", scared ? "hurt" : "idle", 156, 676 - (scared ? hop(b * 2, 0.4) * 8 : 0), 104, { wear: [topknot] });
      if (within(b, BOOM + 0.6, 10.4)) g.bubble(T.what, 110, 528, { size: 24, scale: pop(b, BOOM + 0.6, 0.4), max: 250, side: 1 });
      g.chip(T.open, W / 2, 186, { size: 28, fill: "#fff3c4", scale: pop(b, 11, 0.5), align: "center" });
    });
    g.flash(0.7 * (1 - seg(b, BOOM, BOOM + 0.4)) * (b >= BOOM ? 1 : 0));
    board(g, s, 5);
  },
};

const FLIP = 8.6;
const meiji = {
  id: "meiji", beats: 16, label: "y6",
  draw(g, s) {
    const { b, T, t } = s;
    const after = b >= FLIP + 0.5;
    if (after) g.rays(W / 2, 420, { turn: t * 0.4, a: "#ffe9a8", b: "#ffd35c" });
    else {
      g.fill("#e9c98a");
      for (let i = 0; i < 6; i++) g.rr(i * 96 - 20, 150, 84, 420, 0, i % 2 ? "#f4dcb5" : "#efd2a0", INK, 3);
      g.rr(-10, 570, W + 20, 150, 0, "#c9a86a", INK, 4);
    }
    // the emperor's side: a blind, and the rising sun over it
    g.oval(410, 250, 50, 50, RED, INK, 4);
    g.rr(330, 300, 170, 250, 8, "#f6ecd4", INK, 4);
    for (let i = 0; i < 9; i++) g.line(336, 326 + i * 26, 494, 326 + i * 26, "#c9a86a", 3);
    g.rr(322, 290, 186, 20, 6, "#7a2c3a", INK, 4);
    // the last shogun hands the rule of the country back
    const give = ease.inOut(seg(b, 2.4, 5.4));
    g.mochi("mochi", give > 0.9 ? "idle" : "attack", 130, 664, 190, { ...bob(b, 0, 0.05), wear: [topknot] });
    g.at(lerp(214, 400, give), lerp(520, 470, give) - Math.sin(give * Math.PI) * 60, { rot: Math.sin(b * 2) * 0.05 }, () => {
      g.rr(-44, -16, 88, 32, 8, PAPER, INK, 4);
      for (const side of [-1, 1]) g.rr(side * 44 - 7, -22, 14, 44, 5, "#7a2c3a", INK, 3);
    });
    g.star(400, 470, 26, GOLD, { scale: pop(b, 5.4, 0.5) * (1 - seg(b, 7, 7.6)), rot: t * 2 });
    // and the city gets a new name
    const turn = seg(b, FLIP, FLIP + 1);
    g.at(W / 2, 250, { sy: Math.abs(Math.cos(turn * Math.PI)) + 0.02, scale: pop(b, 6.4, 0.5) }, () => {
      g.rr(-110, -52, 220, 104, 16, turn < 0.5 ? PAPER : "#fff3c4", INK, 5);
      g.telop(turn < 0.5 ? T.edo : T.tokyo, 0, 2, 64, { fill: turn < 0.5 ? INK : RED, max: 190 });
    });
    if (after) {
      for (let i = 0; i < 12; i++) {
        const p = frac(t * 0.5 + i / 12);
        g.star(30 + rnd(i) * (W - 60), 150 + p * 480, 9 + rnd(i + 3) * 8, i % 2 ? GOLD : PINK, { rot: t * 2 + i });
      }
      g.telop(T.meiji, W / 2, 372, 52, { fill: "#fff", scale: slam(b, FLIP + 1.4) });
      g.mochi(HOST, "win", 458, 668, 130, { ...bob(b, 0.4, 0.08), flip: true });
    }
    board(g, s, 6);
  },
};

const recap = {
  id: "recap", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#fff6e6");
    g.dots("rgba(255,170,120,0.2)", 44, 6, t * 14);
    g.telop(T.recap, W / 2, 168, 54, { fill: PINK, scale: slam(b, 0.2, 0.4) });
    g.line(96, 248, 96, lerp(248, 640, ease.out(seg(b, 0.4, 5.4))), INK, 6);
    YEARS.forEach((year, i) => {
      const k = pop(b, 0.8 + i, 0.45);
      const y = 248 + i * 98;
      g.oval(96, y, 15 * k, 15 * k, [GOLD, "#ffb347", SEA, "#4a4452", RED][i], INK, 4);
      g.at(126, y, { scale: k }, () => {
        g.rr(0, -34, 380, 68, 18, PAPER, INK, 4);
        g.text(year, 54, 2, 30, { fill: RED, max: 90 });
        g.text(T.keys[i], 236, 2, 25, { max: 250, weight: 800 });
      });
    });
    g.mochi(HOST, "win", 130, lerp(1200, 930, ease.back(seg(b, 6, 7))), 200, { ...bob(b, 0, 0.08) });
    g.bubble(T.bye, 130, 722, { size: 26, scale: pop(b, 7, 0.4) * (1 - seg(b, 9, 9.4)), max: 240, side: 1 });
    g.burst(380, 800, 112, { scale: pop(b, 8.6, 0.5), rot: 0.1 + Math.sin(b * Math.PI) * 0.04, fill: "#ff5a6e" });
    g.telop(T.exam, 380, 800, 50, { fill: "#fff", scale: pop(b, 8.6, 0.5), rot: 0.1, max: 170 });
  },
};

// ------------------------------------------------------------------ sound

const calm = (chords, riff) => (beats) => band(beats, { chords, drums: "k..hs..h", bass: 0.4, arp: 0.08, riff, wave: "soft", lead: 0.3 });
const MUSIC = {
  title: (beats) => band(beats, { chords: ["C", "G"], drums: "k.h.s.hk", theme: [0, 3] }),
  ieyasu: calm(["C", "Am", "F", "G"], ["0_2_4_2_", "0_2_4_2_", "0_2_3_2_", "1_2_4___"]),
  sankin: (beats) => band(beats, { chords: ["F", "C", "G", "C"], drums: "k.s.k.s.", bass: 0.45, arp: 0.08, riff: ["0-0-2-2-", "0-0-2-2-", "1-1-2-2-", "0_______"], wave: "p25", lead: 0.2 }),
  sakoku: calm(["Am", "F", "C", "G"], ["0___2___", "0___1___", "2___1___", "0_______"]),
  culture: (beats) => band(beats, { chords: ["C", "F", "G", "C", "Am"], drums: "k.h.s.hk", arp: 0.1, riff: ["0-2-4-2-", "0-2-3-2-", "1-2-4-2-", "4-2-0___", "0-2-4-2-"], wave: "p25", lead: 0.22 }),
  perry: (beats) => band(beats, { chords: ["Am", "Dm", "E", "Am"], drums: "k.k.s.kk", bass: 0.55, arp: 0.06, riff: ["0___0___", "0___0___", "2___1___", "0_______"], wave: "p50", lead: 0.18, octave: 0 }),
  meiji: calm(["F", "G", "C", "C"], ["0_2_4_2_", "0_2_4_2_", "0_2_4_3_", "4___4___"]),
  recap: (beats) => band(beats, { chords: ["C", "Am", "F"], drums: "k.h.s.hk", theme: [0, 1, 2] }),
};

const horn = { voices: [...tone("p25", note("A2"), note("A2"), 0.9, 0.5), ...tone("tri", note("E2"), note("E2"), 0.9, 0.5)] };
const said = (line) => ({ say: line, who: "host", slow: true });
const CUES = {
  title: (T) => [[0.4, "swish", 0.4], [2, "bighit", 0.7], [3.5, "bighit", 0.6], [5, "hello", 0.5], [5.2, said(T.hello), 0.6]],
  ieyasu: (T) => [[1, "swish", 0.4], [1.2, said(T.r1), 0.6], [2, "pon", 0.5], [3, "star", 0.5], [7, "pon", 0.5]],
  sankin: (T) => [[0.6, "pon", 0.4], [1, "pon", 0.4], [1.2, said(T.r2), 0.6], [8, "select", 0.5], ...[2.5, 4, 5.5, 9.5, 11, 12.5].map((at) => [at, "candy", 0.25])],
  sakoku: (T) => [[0.8, "block", 0.6], [1.2, said(T.r3), 0.6], [4.4, "bad", 0.5], [7, "pon", 0.5], [10.6, "good", 0.35], [12, "good", 0.35]],
  culture: (T) => [[1.2, said(T.r4), 0.6], ...[0, 1, 2, 3].map((i) => [1.4 + i * 2.4, "pon", 0.5]), [13, "star", 0.5], [12.2, "hello", 0.4]],
  perry: (T) => [[1, horn, 0.5], [1.2, said(T.r5), 0.5], [BOOM, "bighit", 0.9], [BOOM + 1, "bighit", 0.7], [BOOM + 0.6, "huh", 0.6], [10.4, "open", 0.5], [11, "pon", 0.5]],
  meiji: (T) => [[1.2, said(T.r6), 0.6], [2.4, "swish", 0.4], [5.4, "star", 0.6], [FLIP, "swish", 0.5], [FLIP + 0.5, "evolved", 0.5], [FLIP + 1.4, "bighit", 0.6]],
  recap: (T) => [...YEARS.map((_, i) => [0.8 + i, "select", 0.4]), [7, said(T.bye), 0.6], [8.6, "bighit", 0.7], [8.8, "win", 0.4]],
};

export const show = makeShow({
  id: "edo-history",
  host: HOST,
  text: TEXT,
  cast: ["mochi", "pizza", "panda", "rocket", "cuckoo", "balloon", "peacock"],
  scenes: [title, ieyasu, sankin, sakoku, culture, perry, meiji, recap],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("D4") },
  blink: 0.5,
  bar: PINK,
  bpm: BPM,
});
