// "Cuckoo Mochi's Math Class: the abc conjecture". A lesson of a little over a minute for the Study tab, made like
// an episode of Mochi TV (public/shows/): every frame is a pure function of the time. Cuckoo Mochi teaches one of
// the big open questions about numbers, with the numbers drawn large, one idea a scene, and a board at the bottom
// that gives the word, how to read it, and one line of what it means:
//   a + b = c (1 + 8 = 9) · primes are the building blocks · rad(abc): each different prime once (rad(1·8·9) = 6) ·
//   usually c < rad (2 + 3 = 5 < 30) · rarely c > rad (9 > 6) · the conjecture (Oesterlé and Masser, 1985) ·
//   Mochizuki's IUT proof (2012, published in PRIMS in 2021), still debated (Scholze and Stix, 2018) ·
//   why it matters: adding meets multiplying, and Fermat's Last Theorem for big exponents ·
//   the latest news (as of December 2026): computers have begun checking IUT with the Lean proof assistant (not
//   finished), and on December 7, 2026 Levent Alpöge announced a new proof made with heavy help from AI, not yet
//   released, so nobody else has checked it. Two roads to a proof, both still being checked: nothing is settled.
// It ends on a recap and sends the class to the exam (public/study/topics.js asks about exactly these things).
// Tempo: 120 BPM, 154 beats (77 s).
import { W, INK, lerp, seg, rnd, ease, pop, slam } from "../shows/stage.js";
import { frac, hop, bob, shaken, jolt, band, makeShow } from "../shows/trip.js";
import { note } from "../sound.js";

const BPM = 120;
const HOST = "cuckoo";
const PAPER = "#fffdf6";
const PINK = "#ff8fa3";
const SOFT = "#a07c68";
const GOLD = "#ffd23f";
const SEA = "#4fa8d8";
const RED = "#e23d4b";
const GREEN = "#6cc070";
const CHALK = "#2f5d4a";

const TEXT = {
  ja: {
    channel: "カッコーもちの さんすう教室",
    series: "やさしく わかる！", title: "ABC予想", titleRead: "エービーシー よそう", tagline: "たし算と かけ算の なぞ", hello: "すうじの\nなぞ だよ！",
    k1: "その1", r1: "まずは たし算", t1: "a + b = c", l1: "a と b を どちらも わりきれる 数は 1だけ。\nc は 2つを たした こたえ", only1: "1と 8を どちらも わりきれる のは 1だけ",
    k2: "その2", r2: "そすう", t2: "素数", l2: "1と じぶん でしか わりきれない 数。\nかけ算の ブロック だよ", more: "…ずっと つづく",
    k3: "その3", r3: "ラディカル", t3: "rad(abc)", l3: "a×b×c に 出てくる ちがう 素数を\n1こずつ かけた 数", noPrime: "1 には 素数が ない",
    k4: "その4", r4: "ふつうは…", t4: "c < rad", l4: "たいてい c は rad より\nずっと 小さい", usual: "ふつう！",
    k5: "その5", r5: "でも たまに…", t5: "c > rad", l5: "1 + 8 = 9 では 9 > 6。\nこういう 組は とても めずらしい", rare: "めずらしい！", another: "ほかにも 5 + 27 = 32（rad 30）",
    k6: "1985ねん", r6: "オステルレ と マッサーが かんがえた", t6: "ABC予想", l6: "c が rad より ずっと 大きく なる ことは\nほとんど ない！", oesterle: "オステルレ", masser: "マッサー",
    axisC: "c", axisRad: "rad", formal: "が なりたつ 組は、ε > 0 なら かぎられた 数だけ",
    k7: "2012ねん〜", r7: "もちづき しんいち（京都大学 RIMS）", t7: "望月 新一", l7: "「IUT理論」で しょうめいを はっぴょう。\nただしいかは いまも ぎろん中",
    e2012: "しょうめいを はっぴょう", e2018: "ショルツェと スティックス\n「ここが うまく いかない」", e2021: "ざっし PRIMS に のる", debated: "いまも ぎろん中",
    k8: "なぜ？", r8: "なぜ だいじ？", t8: "たし算 と かけ算", l8: "ただしければ フェルマーの 最終定理（大きな n）\nなども みじかく しめせる！", fermat: "フェルマーの 最終定理",
    k9: "2026ねん", r9: "しょうめいへの 2つの みち", t9: "まだ たしかめ中", l9: "どちらも まだ たしかめ おわって いない。\nABC予想は まだ きまって いない！",
    news: "さいしん ニュース", lean: "IUT を コンピューターで\nチェック しはじめた", leanNot: "まだ とちゅう",
    ai: "12月7日 アルポゲさん たちが\nAIの 力で しょうめいを はっぴょう", aiNot: "中みは まだ 見せて いない", nobody: "まだ だれも たしかめて いない",
    recap: "まとめ", keys: ["c は a と b の たし算", "素数は かけ算の ブロック", "ちがう 素数を 1こずつ かける", "ふつう c は rad より 小さい", "しょうめいは まだ たしかめ中"], exam: "つぎは\nテスト！", bye: "わかった かな？",
  },
  en: {
    channel: "Cuckoo Mochi's Math Class",
    series: "Made easy!", title: "The abc Conjecture", titleRead: "a big number mystery", tagline: "A puzzle about + and ×", hello: "A number\nmystery!",
    k1: "Step 1", r1: "first, an addition", t1: "a + b = c", l1: "Only 1 divides both a and b.\nc is what they add up to", only1: "Only 1 divides both 1 and 8",
    k2: "Step 2", r2: "the building blocks", t2: "Primes", l2: "Numbers only 1 and themselves divide.\nThe building blocks of ×", more: "...and on forever",
    k3: "Step 3", r3: "the radical", t3: "rad(abc)", l3: "Multiply each different prime\nin a×b×c just once", noPrime: "1 has no primes",
    k4: "Step 4", r4: "usually...", t4: "c < rad", l4: "Most of the time c is\nmuch smaller than rad", usual: "Usual!",
    k5: "Step 5", r5: "but once in a while...", t5: "c > rad", l5: "In 1 + 8 = 9, 9 > 6.\nCases like this are very rare", rare: "Rare!", another: "Another: 5 + 27 = 32 (rad 30)",
    k6: "1985", r6: "by Oesterlé and Masser", t6: "The abc Conjecture", l6: "c almost never gets\nMUCH bigger than rad!", oesterle: "Oesterlé", masser: "Masser",
    axisC: "c", axisRad: "rad", formal: "only finitely often, for any ε > 0",
    k7: "From 2012", r7: "Kyoto University (RIMS)", t7: "Shinichi Mochizuki", l7: "He announced a proof with his new\nIUT theory. Is it right? Still debated",
    e2012: "A proof is announced", e2018: "Scholze and Stix:\n\"one step does not work\"", e2021: "Printed in PRIMS", debated: "Still debated",
    k8: "Why?", r8: "why it matters", t8: "Adding meets ×", l8: "If true, it gives short proofs of things\nlike Fermat's Last Theorem (big n)", fermat: "Fermat's Last Theorem",
    k9: "2026", r9: "two roads to a proof", t9: "Still being checked", l9: "Neither one has been fully checked yet.\nThe abc conjecture is not settled!",
    news: "Latest news", lean: "Computers have started\nchecking IUT, step by step", leanNot: "Not finished",
    ai: "Dec 7: Levent Alpöge and a colleague\nannounce a proof made with AI's help", aiNot: "The full proof isn't out yet", nobody: "Nobody else has checked it yet",
    recap: "Recap", keys: ["c is a plus b", "Primes are the blocks of ×", "Each different prime, once", "c is usually below rad", "Proofs: still being checked"], exam: "Now,\nthe exam!", bye: "Got it?",
  },
};
const SYMS = ["1+8=9", "2, 3, 5", "rad", "c<rad", "?"];

// ------------------------------------------------------------------ props

/** The board at the bottom of every scene: how the word is read, the word, and what it means. */
function board(g, s, n) {
  const { b, T } = s;
  g.rr(-10, 700, W + 20, 280, 0, "#e9f4ff", INK, 4);
  g.at(0, lerp(300, 0, ease.out(seg(b, 0.2, 1))), {}, () => {
    g.rr(22, 676, W - 44, 232, 28, PAPER, INK, 5);
    g.text(T[`r${n}`], W / 2, 712, 22, { fill: SOFT, weight: 800, max: W - 90 });
    g.telop(T[`t${n}`], W / 2, 768, 58, { fill: PINK, scale: pop(b, 1, 0.5), max: W - 120 });
    if (b >= 2.6) g.text(T[`l${n}`], W / 2, 854, 24, { max: W - 84, weight: 800, leading: 1.42 });
  });
}

/**
 * A line of maths, centred on (x, y): `parts` are strings, or { sup } for a small raised power after the part
 * before it (the font need not have superscript letters).
 */
function formula(g, parts, x, y, size, { fill = INK, scale = 1 } = {}) {
  if (scale <= 0) return;
  const items = parts.map((p) => (typeof p === "string" ? { str: p, k: 1, dy: 0 } : { str: p.sup, k: 0.55, dy: -0.42 }));
  const widths = items.map((it) => {
    g.font(size * it.k);
    return g.c.measureText(it.str).width;
  });
  const total = widths.reduce((a, w) => a + w, 0);
  g.at(x, y, { scale }, () => {
    let at = -total / 2;
    items.forEach((it, i) => {
      g.text(it.str, at, it.dy * size, size * it.k, { fill, align: "left", max: widths[i] + 2 });
      at += widths[i];
    });
  });
}

const PRIME = { 2: SEA, 3: PINK, 5: GOLD, 7: GREEN, 11: "#b39ddb" };
/** A prime as a toy block. */
function block(g, n, x, y, { scale = 1, rot = 0, alpha = 1, size = 60 } = {}) {
  if (scale <= 0 || alpha <= 0) return;
  g.at(x, y, { scale, rot, alpha }, () => {
    g.rr(-size / 2, -size / 2, size, size, size / 5, PRIME[n] ?? "#ddd", INK, 4);
    g.rr(-size / 2 + 6, -size / 2 + 5, size - 12, 8, 4, "rgba(255,255,255,0.45)", null, 0);
    g.text(String(n), 0, 3, size * 0.56, { max: size - 8 });
  });
}

/** The class's blackboard, with chalk dust. */
function blackboard(g, t) {
  g.fill("#f3e3c8");
  g.rr(20, 140, W - 40, 470, 18, "#9a6440", INK, 5);
  g.rr(36, 156, W - 72, 438, 10, CHALK, INK, 3);
  for (let i = 0; i < 6; i++) g.oval(60 + rnd(i) * 420, 190 + rnd(i + 9) * 380, 30, 10, "rgba(255,255,255,0.05)", null, 0);
  g.rr(20, 600, W - 40, 22, 6, "#c08a5a", INK, 4);
  g.rr(80, 592, 40, 10, 4, "#fff", INK, 2);
  g.rr(400, 592, 30, 10, 4, "#ffd1e0", INK, 2);
  g.rr(-10, 640, W + 20, 80, 0, "#d9b98c", INK, 4);
}

/** Two bars to weigh c against rad: base at y, `k` pixels a unit; each grows in as `grow` goes 0…1. */
function bars(g, s, { c, rad, k, at = 1 }) {
  const { b } = s;
  const base = 640;
  const grow = (from) => ease.out(seg(b, from, from + 1.4));
  [[c, 150, GOLD, "c", 0], [rad, 380, SEA, "rad", 1.2]].forEach(([v, x, fill, name, delay]) => {
    const h = v * k * grow(at + delay);
    if (h <= 0) return;
    g.rr(x - 54, base - h, 108, h, 10, fill, INK, 4);
    g.text(`${name} = ${v}`, x, base - h - 26, 30, { max: 200 });
  });
  g.line(40, base, W - 40, base, INK, 5);
}

// ------------------------------------------------------------------ the scenes

const title = {
  id: "title", beats: 8, chips: false,
  draw(g, s) {
    const { b, T, t } = s;
    shaken(g, jolt(b, 2, 12) + jolt(b, 3.5, 10), Math.floor(t * 30), () => {
      g.rays(W / 2, 560, { turn: t * 0.4, a: "#d6f0ff", b: "#b5e2ff" });
      g.dots("rgba(255,255,255,0.35)", 44, 5, t * 20);
      // numbers drifting up behind the title
      for (let i = 0; i < 12; i++) {
        const p = frac(t * 0.12 + rnd(i));
        g.text(["1", "2", "3", "5", "7", "8", "9", "+", "×", "=", "c", "a"][i], 30 + rnd(i + 4) * (W - 60), 960 - p * 900, 30 + rnd(i + 2) * 30, { fill: "rgba(90,58,44,0.25)" });
      }
      g.chip(T.series, W / 2, 150, { size: 26, fill: "#fff3c4", scale: pop(b, 0.6, 0.4), align: "center" });
      g.text(T.titleRead, W / 2, 218, 28, { fill: INK, weight: 900, max: W - 80 });
      g.telop(T.title, W / 2, 296, 96, { scale: slam(b, 2), max: W - 60 });
      g.telop(T.tagline, W / 2, 400, 40, { fill: "#fff", scale: slam(b, 3.5), max: W - 80 });
      [["mochi", 90], ["panda", 200], ["pizza", 450]].forEach(([id, x], i) => g.mochi(id, "win", x, lerp(1200, 930, ease.back(seg(b, 4 + i * 0.3, 5 + i * 0.3))), 150, { ...bob(b, i * 0.3) }));
      g.mochi(HOST, "win", 330, lerp(1300, 936, ease.back(seg(b, 3.4, 4.4))), 230, { ...bob(b, 0, 0.08) });
      g.bubble(T.hello, 330, 690, { size: 30, scale: pop(b, 5, 0.5), max: 300 });
    });
  },
};

const NUMS = [["1", 110, "a"], ["+", 190], ["8", 270, "b"], ["=", 350], ["9", 430, "c"]];
const addition = {
  id: "addition", beats: 14, label: "k1",
  draw(g, s) {
    const { b, T, t } = s;
    blackboard(g, t);
    NUMS.forEach(([str, x, letter], i) => {
      const k = pop(b, 0.8 + i * 0.4, 0.4);
      g.at(x, 400, { scale: k }, () => g.text(str, 0, 0, 120, { fill: "#fff", max: 110 }));
      if (letter) {
        const n = ["a", "b", "c"].indexOf(letter);
        const q = pop(b, 3.4 + n * 0.8, 0.4);
        g.at(x, 270 - hop(b, n * 0.3) * 6, { scale: q }, () => {
          g.oval(0, 0, 36, 36, [GOLD, PINK, SEA][n], INK, 4);
          g.text(letter, 0, 0, 40, { max: 50 });
        });
        g.line(x, 300, x, 330, `rgba(255,255,255,${0.7 * q})`, 4);
      }
    });
    g.chip(T.only1, W / 2, 530, { size: 22, fill: "#fff3c4", scale: pop(b, 7.5, 0.5), align: "center" });
    g.mochi(HOST, b > 3 && b < 9 ? "attack" : "idle", 470, 672, 120, { ...bob(b, 0.5), flip: true });
    board(g, s, 1);
  },
};

const primes = {
  id: "primes", beats: 16, label: "k2",
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#fff6e6");
    g.dots("rgba(255,170,120,0.18)", 44, 6, t * 14);
    // the blocks fall in
    [2, 3, 5, 7, 11].forEach((n, i) => {
      const at = 0.8 + i * 0.6;
      const y = lerp(-80, 250, ease.out(seg(b, at, at + 0.6))) - jolt(b, at + 0.6, 10, 0.5);
      if (b >= at) block(g, n, 80 + i * 86, y, { rot: Math.sin(t * 2 + i) * 0.05 });
    });
    g.text(T.more, W / 2, 316, 22, { fill: SOFT, max: 300 });
    // and other numbers are built from them
    const rows = [[8, [2, 2, 2], 6], [9, [3, 3], 9.5]];
    rows.forEach(([n, parts, at], r) => {
      const y = 420 + r * 120;
      const k = pop(b, at, 0.5);
      g.at(110, y, { scale: k }, () => g.text(`${n} =`, 0, 0, 64, { max: 140 }));
      parts.forEach((p, i) => {
        const x = 220 + i * 110;
        if (i) g.text("×", x - 55, y, 40, { fill: INK });
        block(g, p, x, y, { scale: pop(b, at + 0.6 + i * 0.5, 0.4), size: 76 });
      });
    });
    board(g, s, 2);
  },
};

const radical = {
  id: "radical", beats: 16, label: "k3",
  draw(g, s) {
    const { b, T } = s;
    g.fill("#eef8ff");
    g.dots("rgba(79,168,216,0.14)", 44, 6, s.t * 14);
    formula(g, ["1 × 8 × 9 = 72"], W / 2, 210, 56, { scale: pop(b, 0.6, 0.5) });
    g.chip(T.noPrime, W / 2, 268, { size: 20, scale: pop(b, 2, 0.4) * (1 - seg(b, 6, 6.4)), align: "center" });
    // 72 in blocks: 2 × 2 × 2 × 3 × 3, and then each different prime once
    const row = [2, 2, 2, 3, 3];
    const keep = [0, 3];
    const go = ease.inOut(seg(b, 7, 9));
    row.forEach((n, i) => {
      const kept = keep.indexOf(i);
      const x0 = 110 + i * 80;
      const y0 = 350;
      if (i) g.text("×", x0 - 40, y0, 30, { fill: INK });
      if (kept < 0) {
        block(g, n, x0, y0, { scale: pop(b, 3 + i * 0.4, 0.4) * lerp(1, 0.7, go), alpha: lerp(1, 0.25, go) });
      } else {
        const x1 = kept ? 270 : 150;
        if (go > 0) block(g, n, x0, y0, { scale: 0.7, alpha: 0.25 * go });
        block(g, n, lerp(x0, x1, go), lerp(y0, 470, go), { scale: pop(b, 3 + i * 0.4, 0.4) * lerp(1, 1.25, go), rot: Math.sin(go * Math.PI) * 0.3 });
      }
    });
    if (go > 0.9) {
      g.text("×", 210, 470, 40, { fill: INK });
      g.at(385, 470, { scale: pop(b, 9.2, 0.4) }, () => g.text("= 6", 0, 0, 64, { max: 160 }));
    }
    g.at(W / 2 - 30, 590, { scale: pop(b, 10.4, 0.5), rot: -0.03 }, () => g.rr(-140, -46, 280, 92, 46, GOLD, INK, 5));
    g.telop("rad = 6", W / 2 - 30, 592, 52, { fill: "#fff", scale: slam(b, 10.4), max: 250 });
    g.mochi(HOST, b > 10.4 ? "win" : "idle", 480, 672, 100, { ...bob(b, 0.5), flip: true });
    board(g, s, 3);
  },
};

const usual = {
  id: "usual", beats: 16, label: "k4",
  draw(g, s) {
    const { b, T, t } = s;
    g.sky("#c9f0d0", "#f4fff2", 700);
    formula(g, ["2 + 3 = 5"], W / 2, 196, 66, { scale: pop(b, 0.6, 0.5) });
    formula(g, ["rad(2 × 3 × 5) = 30"], W / 2, 272, 36, { scale: pop(b, 2.4, 0.5) });
    bars(g, s, { c: 5, rad: 30, k: 7, at: 4 });
    g.telop("5 < 30", 160, 430, 56, { fill: "#fff", scale: slam(b, 8), max: 220 });
    g.chip(T.usual, 160, 500, { size: 24, fill: "#fff3c4", scale: pop(b, 9, 0.4), align: "center" });
    g.mochi("panda", "win", 500, 672, 76, { ...bob(b, 0.2), flip: true });
    g.star(260, 380 - hop(t) * 6, 14, GOLD, { scale: pop(b, 8.4, 0.4), rot: t });
    board(g, s, 4);
  },
};

const RARE = 6.4;
const rare = {
  id: "rare", beats: 14, label: "k5",
  draw(g, s) {
    const { b, T, t } = s;
    shaken(g, jolt(b, RARE, 14), Math.floor(t * 30), () => {
      g.sky("#ffe0ea", "#fff6f0", 700);
      formula(g, ["1 + 8 = 9"], W / 2, 196, 66, { scale: pop(b, 0.4, 0.5) });
      formula(g, ["rad(1 × 8 × 9) = 6"], W / 2, 266, 36, { scale: pop(b, 1.6, 0.5) });
      bars(g, s, { c: 9, rad: 6, k: 20, at: 2.6 });
      g.burst(400, 390, 64, { fill: RED, scale: pop(b, RARE, 0.4), rot: 0.1 });
      g.telop(T.rare, 400, 390, 30, { fill: "#fff", scale: pop(b, RARE, 0.4), rot: 0.1, max: 104 });
      g.telop("9 > 6", 150, 376, 56, { fill: "#fff", scale: slam(b, RARE + 0.6), max: 200 });
      g.chip(T.another, W / 2, 310, { size: 20, fill: "#fff3c4", scale: pop(b, 9, 0.4), align: "center" });
    });
    g.mochi(HOST, b >= RARE ? "hurt" : "idle", 480, 610 - (b >= RARE ? hop(b * 2) * 6 : 0), 96, { flip: true });
    board(g, s, 5);
  },
};

/** The points (c against rad) for the picture of the conjecture: only a few lie above the line. */
const POINTS = Array.from({ length: 34 }, (_, i) => {
  const x = 70 + rnd(i * 3 + 1) * 400;
  const line = 560 - ((x - 60) / 420) * 190;
  const above = i % 11 === 5;
  return { x, y: above ? line - 16 - rnd(i + 70) * 24 : line + 14 + rnd(i + 40) * (566 - line - 14), above };
});
const conjecture = {
  id: "conjecture", beats: 16, label: "k6",
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#f6f0ff");
    g.dots("rgba(150,120,220,0.12)", 44, 6, t * 14);
    // the two who asked it
    [[T.oesterle, 150, 1], [T.masser, 390, 1.6]].forEach(([name, x, at], i) => {
      g.at(x, 190, { scale: pop(b, at, 0.5), rot: (i ? 1 : -1) * 0.04 }, () => {
        g.rr(-104, -32, 208, 64, 16, PAPER, INK, 4);
        g.text(name, 0, 2, 28, { max: 180 });
      });
    });
    // the picture: c up, rad across; dots for many sums
    const k = seg(b, 3, 4);
    if (k > 0) {
      g.rr(50, 290, 440, 290, 14, "#fff", INK, 4);
      g.text(T.axisC, 70, 312, 22, { fill: SOFT });
      g.text(T.axisRad, 452, 556, 22, { fill: SOFT, max: 60 });
      g.line(60, 560, lerp(60, 480, k), lerp(560, 370, k), RED, 4);
      POINTS.forEach((p, i) => {
        const q = pop(b, 4 + (i / POINTS.length) * 3, 0.3);
        g.oval(p.x, p.y, 7 * q, 7 * q, p.above ? RED : SEA, INK, 2);
      });
      if (b > 7.6) for (const p of POINTS.filter((p) => p.above)) g.oval(p.x, p.y, 15 + hop(b) * 3, 15 + hop(b) * 3, null, RED, 3);
    }
    // the formal line, small
    formula(g, ["c > rad(abc)", { sup: "1+ε" }], W / 2, 614, 28, { scale: pop(b, 9.5, 0.4) });
    if (b >= 9.5) g.text(T.formal, W / 2, 650, 18, { fill: SOFT, max: W - 80, weight: 800 });
    board(g, s, 6);
  },
};

const ROWS = [["2012", "e2012", GOLD], ["2018", "e2018", PINK], ["2021", "e2021", SEA]];
const mochizuki = {
  id: "mochizuki", beats: 18, label: "k7",
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#fff8e8");
    g.dots("rgba(255,190,80,0.16)", 44, 6, t * 14);
    // a tall stack of new pages
    const stack = ease.out(seg(b, 0.6, 2));
    for (let i = 0; i < 9; i++) g.rr(52 + Math.sin(i * 1.7) * 4, 540 - i * 14 * stack, 100, 16, 3, i % 2 ? PAPER : "#f4ead6", INK, 2.5);
    g.at(102, 540 - 9 * 14 * stack - 22, { scale: pop(b, 2, 0.4) }, () => {
      g.rr(-46, -22, 92, 44, 12, "#7a5cc0", INK, 4);
      g.text("IUT", 0, 2, 26, { fill: "#fff", max: 80 });
    });
    // what happened, year by year
    g.line(196, 220, 196, lerp(220, 480, ease.out(seg(b, 2, 9))), INK, 5);
    ROWS.forEach(([year, key, fill], i) => {
      const at = 2.4 + i * 2.6;
      const k = pop(b, at, 0.45);
      const y = 230 + i * 120;
      g.oval(196, y, 14 * k, 14 * k, fill, INK, 4);
      g.at(220, y, { scale: k }, () => {
        g.rr(0, -46, 296, 92, 16, PAPER, INK, 4);
        g.text(year, 50, 0, 28, { fill: RED, max: 80 });
        g.text(T[key], 194, 0, 20, { max: 186, weight: 800 });
      });
    });
    // and the scales still go up and down
    const tip = Math.sin(t * 2.2) * 0.18 * pop(b, 10.5, 0.5);
    g.at(320, 650, { scale: pop(b, 10.5, 0.5) }, () => {
      g.rr(-6, -60, 12, 60, 4, "#9a6440", INK, 3);
      g.at(0, -60, { rot: tip }, () => {
        g.line(-90, 0, 90, 0, INK, 6);
        for (const side of [-1, 1]) {
          g.line(side * 84, 0, side * 84, 20, INK, 3);
          g.oval(side * 84, 24, 26, 8, side < 0 ? GREEN : RED, INK, 3);
        }
      });
    });
    g.chip(T.debated, 320, 548, { size: 24, fill: "#fff3c4", scale: pop(b, 11.5, 0.4), align: "center" });
    g.mochi(HOST, "idle", 492, 672, 96, { ...bob(b, 0.5), flip: true });
    board(g, s, 7);
  },
};

const why = {
  id: "why", beats: 12, label: "k8",
  draw(g, s) {
    const { b, T, t } = s;
    g.rays(W / 2, 330, { turn: t * 0.25, a: "#ffe3ee", b: "#ffd1e0" });
    // plus and times meet in the middle
    const meet = ease.out(seg(b, 0.8, 2.4));
    [["+", -1, GOLD], ["×", 1, SEA]].forEach(([sym, side, fill]) => {
      g.at(W / 2 + side * lerp(200, 76, meet), 290 - hop(b, side * 0.25) * 10, {}, () => {
        g.oval(0, 0, 62, 62, fill, INK, 5);
        g.text(sym, 0, 2, 76, { max: 90 });
      });
    });
    g.heart(W / 2, 220, 22, PINK, pop(b, 2.6, 0.5));
    // and what it would give us
    g.at(W / 2, 480, { scale: pop(b, 5, 0.5) }, () => {
      g.rr(-200, -64, 400, 128, 22, PAPER, INK, 5);
    });
    formula(g, ["x", { sup: "n" }, " + y", { sup: "n" }, " = z", { sup: "n" }], W / 2, 470, 52, { scale: pop(b, 5, 0.5) });
    g.text(T.fermat, W / 2, 526, 20, { fill: SOFT, max: 360, weight: 800 });
    g.mochi("mochi", "win", 70, 672, 100, { ...bob(b, 0.1) });
    g.mochi(HOST, "win", 470, 672, 110, { ...bob(b, 0.4, 0.08), flip: true });
    board(g, s, 8);
  },
};

/** A news card: an icon on the left, what happened, and in red what is still missing. */
function newsCard(g, y, k, head, not, icon) {
  if (k <= 0) return;
  g.at(W / 2, y, { scale: k }, () => {
    g.rr(-246, -64, 492, 128, 18, PAPER, INK, 4);
    icon();
    g.text(head, 56, -18, 19, { max: 296, weight: 800 });
    g.text(not, 56, 38, 19, { fill: RED, max: 296 });
  });
}
const NOBODY = 7.6;
const news = {
  id: "news", beats: 12, label: "k9",
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#f2f6ff");
    g.dots("rgba(122,92,192,0.12)", 44, 6, t * 14);
    g.chip(T.news, W / 2, 190, { size: 28, fill: "#ffd1e0", scale: pop(b, 0.3, 0.5), align: "center" });
    // road 1: a computer checks IUT one step at a time, and is not done
    const fill = 0.62 * ease.out(seg(b, 2, 5));
    newsCard(g, 304, pop(b, 1.2, 0.45), T.lean, T.leanNot, () => {
      g.rr(-226, -44, 104, 72, 10, "#2f3b52", INK, 4);
      g.text("Lean", -174, -18, 22, { fill: "#fff", max: 90 });
      g.rr(-214, 4, 80, 12, 6, "#55607a", null, 0);
      if (fill > 0) g.rr(-214, 4, 80 * fill, 12, 6, GREEN, null, 0);
      g.rr(-186, 28, 24, 14, 3, "#9aa3b5", INK, 3);
    });
    // road 2: a new proof made with AI, still in a closed box
    newsCard(g, 456, pop(b, 4.4, 0.45), T.ai, T.aiNot, () => {
      g.at(-174, 0, { rot: Math.sin(t * 3) * 0.04 }, () => {
        g.rr(-48, -30, 96, 66, 10, "#c08a5a", INK, 4);
        g.rr(-54, -42, 108, 18, 6, "#d9a674", INK, 4);
        g.text("AI", 0, 4, 30, { fill: "#fff", max: 70 });
      });
    });
    // nobody has opened the box to check it yet
    if (b >= NOBODY) {
      [[90, 402], [250, 396], [140, 520]].forEach(([x, y], i) => g.text("?", x, y - hop(b, i * 0.3) * 8, 30, { fill: "#7a5cc0", max: 30 }));
    }
    g.chip(T.nobody, 214, 582, { size: 21, fill: "#fff3c4", scale: pop(b, NOBODY, 0.5), align: "center" });
    g.mochi(HOST, b >= NOBODY ? "hurt" : "idle", 484, 672, 92, { ...bob(b, 0.5), flip: true });
    board(g, s, 9);
  },
};

const recap = {
  id: "recap", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#eef8ff");
    g.dots("rgba(79,168,216,0.16)", 44, 6, t * 14);
    g.telop(T.recap, W / 2, 168, 54, { fill: PINK, scale: slam(b, 0.2, 0.4) });
    g.line(96, 248, 96, lerp(248, 640, ease.out(seg(b, 0.4, 5.4))), INK, 6);
    SYMS.forEach((sym, i) => {
      const k = pop(b, 0.8 + i, 0.45);
      const y = 248 + i * 98;
      g.oval(96, y, 15 * k, 15 * k, [GOLD, SEA, PINK, GREEN, "#7a5cc0"][i], INK, 4);
      g.at(126, y, { scale: k }, () => {
        g.rr(0, -34, 380, 68, 18, PAPER, INK, 4);
        g.text(sym, 58, 2, 24, { fill: RED, max: 96 });
        g.text(T.keys[i], 244, 2, 22, { max: 260, weight: 800 });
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
  addition: calm(["C", "F", "G", "C"], ["0_2_4_2_", "0_2_4_2_", "1_2_4_2_", "0_______"]),
  primes: (beats) => band(beats, { chords: ["C", "Am", "F", "G"], drums: "k.s.k.s.", bass: 0.45, arp: 0.08, riff: ["0-1-2-3-", "0-1-2-3-", "2-1-0-1-", "4___2___"], wave: "p25", lead: 0.2 }),
  radical: calm(["F", "G", "Em", "Am"], ["0___2___", "0___2___", "4___2___", "0_______"]),
  usual: calm(["C", "G", "F", "C"], ["0_2_4_2_", "0_2_4___", "0_2_3_2_", "0_______"]),
  rare: (beats) => band(beats, { chords: ["Am", "Dm", "E", "Am"], drums: "k.k.s.kk", bass: 0.5, arp: 0.06, riff: ["0___0___", "0___2___", "2___1___", "0_______"], wave: "p50", lead: 0.18, octave: 0 }),
  conjecture: calm(["F", "C", "Dm", "G"], ["0_2_4_2_", "0_2_4_2_", "0_2_3_2_", "4___4___"]),
  mochizuki: calm(["Am", "F", "C", "G"], ["0___2___", "0___1___", "2___1___", "0_______"]),
  why: (beats) => band(beats, { chords: ["C", "F", "G", "C"], drums: "k.h.s.hk", arp: 0.1, riff: ["0-2-4-2-", "0-2-3-2-", "1-2-4-2-", "4-2-0___"], wave: "p25", lead: 0.22 }),
  news: calm(["Am", "F", "Dm", "E"], ["0___2___", "1___2___", "0___1___", "2_______"]),
  recap: (beats) => band(beats, { chords: ["C", "Am", "F"], drums: "k.h.s.hk", theme: [0, 1, 2] }),
};

const said = (line) => ({ say: line, who: "host", slow: true });
const CUES = {
  title: (T) => [[0.4, "swish", 0.4], [2, "bighit", 0.7], [3.5, "bighit", 0.6], [5, "hello", 0.5], [5.2, said(T.hello), 0.6]],
  addition: (T) => [...NUMS.map((_, i) => [0.8 + i * 0.4, "pon", 0.4]), [1.2, said(T.r1), 0.5], ...[0, 1, 2].map((n) => [3.4 + n * 0.8, "select", 0.4]), [7.5, "star", 0.4]],
  primes: (T) => [[1, said(T.r2), 0.5], ...[0, 1, 2, 3, 4].map((i) => [1.4 + i * 0.6, "block", 0.5]), [6, "pon", 0.5], [9.5, "pon", 0.5], ...[0, 1, 2].map((i) => [6.6 + i * 0.5, "candy", 0.25])],
  radical: (T) => [[0.6, "pon", 0.4], [1.2, said(T.r3), 0.5], ...[0, 1, 2, 3, 4].map((i) => [3 + i * 0.4, "select", 0.35]), [7, "swish", 0.5], [9.2, "pon", 0.5], [10.4, "bighit", 0.6], [10.6, "star", 0.5]],
  usual: (T) => [[0.6, "pon", 0.4], [1.2, said(T.r4), 0.5], [4, "count", 0.4], [5.2, "count", 0.4], [8, "good", 0.5], [9, "star", 0.4]],
  rare: (T) => [[0.4, "pon", 0.4], [1.2, said(T.r5), 0.5], [2.6, "count", 0.4], [3.8, "count", 0.4], [RARE, "bighit", 0.8], [RARE + 0.2, "huh", 0.5], [9, "pon", 0.4]],
  conjecture: (T) => [[1, "pon", 0.5], [1.6, "pon", 0.5], [1.8, said(T.l6), 0.5], [7.6, "huh", 0.4], [9.5, "select", 0.4]],
  mochizuki: (T) => [[1, "swish", 0.4], [1.4, said(T.t7), 0.5], ...ROWS.map((_, i) => [2.4 + i * 2.6, "select", 0.45]), [10.5, "huh", 0.5], [11.5, "pon", 0.4]],
  why: (T) => [[0.8, "swish", 0.4], [1.2, said(T.r8), 0.5], [2.6, "star", 0.5], [5, "evolved", 0.5]],
  news: (T) => [[0.3, "bighit", 0.5], [0.8, said(T.news), 0.5], [1.2, "select", 0.4], [4.4, "select", 0.4], [NOBODY, "huh", 0.5]],
  recap: (T) => [...SYMS.map((_, i) => [0.8 + i, "select", 0.4]), [7, said(T.bye), 0.6], [8.6, "bighit", 0.7], [8.8, "win", 0.4]],
};

export const show = makeShow({
  id: "abc-conjecture",
  host: HOST,
  text: TEXT,
  cast: ["mochi", "panda", "pizza"],
  scenes: [title, addition, primes, radical, usual, rare, conjecture, mochizuki, why, news, recap],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("G4") },
  blink: 0.5,
  bar: SEA,
  bpm: BPM,
});
