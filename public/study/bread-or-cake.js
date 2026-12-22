// "Chef Mochi's 14-Step Class: what is bread, anyway?" A lesson for the Study tab, made like an episode of Mochi TV
// (public/shows/): every frame is a pure function of the time. It answers the question the episode "what-is-bread"
// asks and does not answer (Croissant Mochi is told that banana bread is bread, and ends with noodles in it); the
// breads are the episode's own drawings. Chef Mochi teaches, whose restaurant has one dish: toast, in 14 steps.
// Five things, one a scene, each with a board at the bottom that gives the word and one line of what it means, and
// each checked against a source before it was written (the comment above the topic in topics.js names them):
//   bread rises because yeast lets out gas and the stretchy dough holds it in ·
//   a cake rises on beaten egg or baking powder, and so does banana bread, which America calls a "quick bread" ·
//   the word パン came from Portuguese (pão) about 500 years ago ·
//   あんパン, 1874: bread with a filling baked inside it, the first of Japan's filled breads ·
//   カレーパン, 1927, and メロンパン, which is named for its looks and has no melon in it.
// It ends on the main points again, as a list, over the scene's last picture (toast, step 14 of 14), and sends the
// class to the exam (public/study/topics.js asks about exactly these things). Tempo: 112 BPM, 80 beats (42.9 s).
import { W, INK, lerp, seg, rnd, ease, pop, slam } from "../shows/stage.js";
import { hop, bob, frac, shaken, jolt, band, shifted, makeShow } from "../shows/trip.js";
import { FOODS } from "../shows/what-is-bread.js";
import { note } from "../sound.js";

const BPM = 112;
const HOST = "chef";
const PAPER = "#fffdf6";
const SOFT = "#a07c68";
const CRUST = "#d98a3a"; // the lesson's colour
const DOUGH = "#fbe9c6";
const RED = "#e2533d";
const DOTS = ["#d98a3a", "#e8788f", "#4a9be8", "#3fae8c"];

const TEXT = {
  ja: {
    channel: "コックもちの 14工程 教室",
    hook: "パンって、\nそもそも 何？", hookNews: "ケーキと 何が\nちがうの？",
    series: "1分で 分かる！", title: "パンって、\nそもそも 何？", titleRead: "ケーキとは 何が ちがう？", sub: "トーストなら 任せて。", hello: "工程は 14 ある！\n…今日は 5つで いい。",
    r1: "パンを ふくらませる 小さな 生き物", t1: "イースト", l1: "イーストが ガスを 出し、のびる 生地が それを\n中に とじこめる。だから パンは ふくらむ",
    gas: "ぷくっ", tiny: "目に 見えない 小ささ",
    r2: "ケーキは ちがう 方法で ふくらむ", t2: "クイック ブレッド", l2: "ケーキは 卵の あわや ふくらし粉で ふくらむ。\nアメリカの バナナブレッドも、ふくらし粉の なかま",
    yeast: "イースト", powder: "ふくらし粉", named: "名前は ブレッド！", fast: "待たなくて いいから「クイック」",
    r3: "「パン」は どこの 言葉？", t3: "ポルトガル語の パン", l3: "500年ほど 前、船で 来た ポルトガルの 人が\n日本に 伝えた。英語の「ブレッド」とは べつの 言葉",
    from: "ポルトガル", to: "日本", ago: "500年ほど 前",
    r4: "ごはんの 国が 考えた パン", t4: "あんパン", l4: "1874年に 生まれた、あんこ 入りの パン。中に\n具を 入れて 焼く 日本の パンの 始まりと いわれる",
    year4: "1874年", bean: "中は あんこ！",
    r5: "おかずも デザートも パンに なった", t5: "カレーパンと メロンパン", l5: "おかずの パン、カレーパンは 1927年に 東京で 発売。\nメロンパンは 見た目から ついた 名前と いわれる",
    year5: "1927年", none: "メロン：0こ",
    recap: "今日の まとめ",
    keys: ["パンは イーストで ふくらむ", "ふくらし粉なら 待たなくて いい", "「パン」は ポルトガル語から", "あんパン 1874年、具入りの 始まり"],
    bye: "トースト、できたぞ。\n…工程 14 だ！", exam: "テストへ！",
  },
  en: {
    channel: "Chef Mochi's 14-Step Class",
    hook: "What Is Bread,\nAnyway?", hookNews: "And how is it not\na cake?",
    series: "In one minute!", title: "What Is Bread,\nAnyway?", titleRead: "And how is it not a cake?", sub: "Leave the toast to me.", hello: "There are 14 steps!\n...Five will do today.",
    r1: "A tiny living thing makes bread rise", t1: "Yeast", l1: "Yeast lets out gas, and the stretchy dough keeps it\nin. That is why bread puffs up",
    gas: "puff", tiny: "Too small to see",
    r2: "Cake rises another way", t2: "Quick bread", l2: "Cake rises on beaten egg or baking powder. So does\nbanana bread: in America it is a \"quick bread\"",
    yeast: "yeast", powder: "baking powder", named: "But its name is BREAD!", fast: "No waiting, so it is \"quick\"",
    r3: "Where does the word \"pan\" come from?", t3: "Pan, from Portuguese", l3: "Japanese for bread is \"pan\". Portuguese ships brought\nthe word (\"pão\") and the bread about 500 years ago",
    from: "Portugal", to: "Japan", ago: "About 500 years ago",
    r4: "A bread thought up in the land of rice", t4: "Anpan", l4: "Bread with sweet bean paste inside, born in 1874. It is\nsaid to have started Japan's filled breads",
    year4: "1874", bean: "Sweet beans inside!",
    r5: "Dinner and dessert became bread too", t5: "Curry and melon bread", l5: "Curry bread went on sale in Tokyo in 1927. Melon\nbread is said to be named for how it looks",
    year5: "1927", none: "Melons: 0",
    recap: "Today's points",
    keys: ["Yeast makes bread rise", "Baking powder needs no wait", "\"Pan\" comes from Portuguese", "Anpan, 1874: the first filled one"],
    bye: "The toast is ready.\n...That was step 14!", exam: "Exam time!",
  },
};

// ------------------------------------------------------------------ props

/** The board at the bottom of every scene: the point in a line, the word, and what it means. */
function board(g, s, n) {
  const { b, T } = s;
  g.rr(-10, 700, W + 20, 280, 0, "#ffe7c7", INK, 4);
  g.at(0, lerp(300, 0, ease.out(seg(b, 0.2, 1))), {}, () => {
    g.rr(22, 676, W - 44, 232, 28, PAPER, INK, 5);
    g.text(T[`r${n}`], W / 2, 712, 22, { fill: SOFT, weight: 800, max: W - 90 });
    g.telop(T[`t${n}`], W / 2, 768, 50, { fill: CRUST, scale: pop(b, 1, 0.5), max: W - 120 });
    if (b >= 2.6) g.text(T[`l${n}`], W / 2, 854, 22, { max: W - 84, weight: 800, leading: 1.42 });
  });
}

/** A kitchen: tiles above, a worktop below. */
function kitchen(g, s, wall = "#fff6e6", tile = "rgba(217,138,58,0.13)") {
  g.fill(wall);
  for (let x = 0; x <= W; x += 60) g.line(x, 0, x, 600, tile, 3);
  for (let y = 0; y <= 600; y += 60) g.line(0, y, W, y, tile, 3);
  g.rr(-10, 600, W + 20, 120, 0, "#e0b183", INK, 4);
}
const label = (g, str, x, y, b, at, fill = PAPER, size = 20) => g.chip(str, x, y, { size, fill, align: "center", scale: pop(b, at, 0.35) });

/** A little smile for things a child should not be afraid of. */
function smile(g, x, y, k = 1) {
  for (const d of [-1, 1]) g.oval(x + d * 5 * k, y - 2 * k, 1.8 * k, 2.2 * k, INK, null, 0);
  g.c.beginPath();
  g.c.arc(x, y + 1 * k, 3.4 * k, Math.PI * 0.15, Math.PI * 0.85);
  g.paint(null, INK, 1.6 * k);
}

/** A round bun, cut through the middle: what is inside is `fill`. */
function cutBun(g, x, y, k, fill) {
  g.at(x, y, { scale: k }, () => {
    const c = g.c;
    c.beginPath();
    c.moveTo(-100, 20);
    c.bezierCurveTo(-104, -84, 104, -84, 100, 20);
    c.quadraticCurveTo(0, 48, -100, 20);
    c.closePath();
    g.paint("#b9702c", INK, 5);
    c.beginPath();
    c.moveTo(-86, 16);
    c.bezierCurveTo(-88, -60, 88, -60, 86, 16);
    c.quadraticCurveTo(0, 38, -86, 16);
    c.closePath();
    g.paint(DOUGH, null, 0);
    g.oval(0, -6, 56, 24, fill, INK, 3.5);
    for (let i = 0; i < 7; i++) g.oval(-38 + rnd(i) * 76, -16 + rnd(i + 3) * 20, 5, 3.5, "rgba(255,255,255,0.25)", null, 0);
    for (let i = 0; i < 5; i++) g.oval(-12 + i * 6, -58 + (i % 2) * 5, 2.4, 2, PAPER, null, 0); // poppy seeds
  });
}

/** A sailing ship, its keel at (x, y). */
function ship(g, x, y, k, rock) {
  g.at(x, y, { scale: k, rot: rock }, () => {
    g.line(0, -20, 0, -150, INK, 7);
    g.path([[6, -146], [70, -100], [6, -62]]);
    g.paint(PAPER, INK, 4);
    g.path([[-6, -138], [-62, -96], [-6, -62]]);
    g.paint("#ffd9a6", INK, 4);
    g.path([[-82, -44], [84, -44], [56, 0], [-54, 0]]);
    g.paint("#b9702c", INK, 5);
    for (const d of [-34, 0, 34]) g.oval(d, -24, 7, 7, "#ffe08a", INK, 3);
  });
}

// ------------------------------------------------------------------ the scenes

const title = {
  id: "title", beats: 8, chips: false,
  draw(g, s) {
    const { b, T, t } = s;
    shaken(g, jolt(b, 2, 10) + jolt(b, 3.5, 8), Math.floor(t * 30), () => {
      g.rays(W / 2, 560, { turn: t * 0.3, a: "#fff3dc", b: "#ffe2b8" });
      g.dots("rgba(255,255,255,0.45)", 44, 5, t * 20);
      g.chip(T.series, W / 2, 150, { size: 26, fill: "#fff3c4", scale: pop(b, 0.6, 0.4), align: "center" });
      g.text(T.titleRead, W / 2, 208, 25, { max: W - 60 });
      g.telop(T.title, W / 2, 306, 62, { scale: slam(b, 2), max: W - 70 });
      g.telop(T.sub, W / 2, 426, 36, { fill: "#fff", scale: slam(b, 3.5), max: W - 80 });
      FOODS.banana(g, 420, lerp(1200, 900, ease.back(seg(b, 4.2, 5.2))), 0.78);
      g.mochi(HOST, "win", 176, lerp(1300, 936, ease.back(seg(b, 3.4, 4.4))), 260, { ...bob(b, 0, 0.08) });
      g.bubble(T.hello, 190, 660, { size: 25, scale: pop(b, 5, 0.5), max: 320 });
    });
  },
};

const RISE = 4; // the dough begins to rise
const yeast = {
  id: "yeast", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    kitchen(g, s);
    const up = ease.inOut(seg(b, RISE, 9));
    const c = g.c;
    // the dough, seen through a glass bowl, with the yeast at work in it
    const top = lerp(500, 330, up);
    c.beginPath();
    c.moveTo(108, 560);
    c.bezierCurveTo(96, top - 30, 384, top - 30, 372, 560);
    c.quadraticCurveTo(240, 604, 108, 560);
    c.closePath();
    g.paint(DOUGH, INK, 5);
    for (let i = 0; i < 11; i++) {
      const high = rnd(i + 5); // the higher it is, the nearer the middle: the bubbles stay in the dough
      const x = 240 + (rnd(i) - 0.5) * lerp(200, 110, high), y = 556 - high * lerp(30, 130, up);
      const r = lerp(2, 9 + rnd(i + 2) * 11, up);
      if (b > RISE - 0.5) g.oval(x, y, r, r, PAPER, "rgba(90,58,44,0.4)", 2.5);
    }
    [[170, 548], [232, 562], [300, 550]].forEach(([x, y], i) => {
      const k = pop(b, 1.4 + i * 0.4, 0.35);
      if (k > 0) g.at(x, y - hop(b, i * 0.3) * 6, { scale: k }, () => { g.oval(0, 0, 19, 16, "#ffd98a", INK, 3.5); smile(g, 0, 0, 1.2); });
    });
    g.path([[70, 470], [104, 590], [376, 590], [410, 470]], false);
    g.paint("rgba(160,210,245,0.1)", "#8fbfe0", 7);
    for (let i = 0; i < 3; i++) if (b >= RISE + i * 1.6) g.text(T.gas, 130 + i * 104, 300 - i * 18 - frac(t * 0.8 + i * 0.3) * 24, 25, { fill: CRUST });
    label(g, T.tiny, 176, 640, b, 2.8);
    g.mochi(HOST, b >= 9 ? "win" : "idle", 462, 672, 160, { ...bob(b, 0, 0.06), flip: true });
    board(g, s, 1);
  },
};

const HOPS = 5; // banana bread goes over to the cake
const quick = {
  id: "quick", beats: 12,
  draw(g, s) {
    const { b, T } = s;
    kitchen(g, s, "#fff0f3", "rgba(232,120,143,0.13)");
    for (const [x, fill, name, at] of [[140, "#fff3c4", T.yeast, 0.6], [400, "#ffd9e6", T.powder, 1.2]]) {
      g.at(x, 0, { scale: 1 }, () => g.rr(-122, 300, 244, 296, 26, fill, INK, 4));
      label(g, name, x, 300, b, at, PAPER, 24);
    }
    // a loaf on the left, raised by yeast; a cake on the right
    g.at(140, 470, { scale: pop(b, 0.6, 0.4) }, () => {
      g.path([[-66, 60], [-66, -20], [-78, -44], [-50, -70], [50, -70], [78, -44], [66, -20], [66, 60]]);
      g.paint("#c98238", INK, 5);
      g.rr(-50, -50, 100, 96, 16, DOUGH, null, 0);
    });
    FOODS.cake(g, 400, 420, 0.62 * pop(b, 1.2, 0.4));
    // …and banana bread, which has "bread" in its name
    const go = ease.inOut(seg(b, HOPS, HOPS + 1.2));
    if (b >= 2.8) FOODS.banana(g, lerp(140, 400, go), lerp(228, 554, go) - Math.sin(go * Math.PI) * 60, 0.62 * pop(b, 2.8, 0.4));
    if (b >= HOPS + 1.5) g.telop(T.named, W / 2, 236, 40, { fill: "#fff", scale: slam(b, HOPS + 1.5), rot: -0.03, max: W - 60 });
    label(g, T.fast, 330, 640, b, 9, "#fff3c4");
    g.mochi(HOST, b >= HOPS + 1.5 ? "hurt" : "idle", 74, 676, 130, bob(b, 0, 0.06));
    board(g, s, 2);
  },
};

const LANDS = 6;
const word = {
  id: "word", beats: 12,
  draw(g, s) {
    const { b, T } = s;
    g.sky("#bfe6ff", "#eaf8ff", 480);
    g.c.fillStyle = "#6fbfe8";
    g.c.fillRect(0, 470, W, 240);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 8; i++) { g.c.beginPath(); g.c.arc(i * 78 + (row % 2) * 38 + Math.sin(b + row) * 8, 516 + row * 62, 24, Math.PI * 1.15, Math.PI * 1.85); g.paint(null, "rgba(255,255,255,0.7)", 4); }
    // two shores
    g.path([[-10, 430], [60, 400], [116, 470], [130, 560], [-10, 580]]);
    g.paint("#c9e6a8", INK, 4);
    g.path([[550, 410], [490, 396], [430, 470], [416, 570], [550, 590]]);
    g.paint("#c9e6a8", INK, 4);
    label(g, T.from, 74, 374, b, 0.5, PAPER, 21);
    label(g, T.to, 480, 366, b, 0.9, PAPER, 21);
    const sail = ease.inOut(seg(b, 1.4, LANDS));
    ship(g, lerp(150, 350, sail), 500 + Math.sin(b * Math.PI) * 5, 0.85, Math.sin(b * Math.PI) * 0.05);
    g.bubble("pão", lerp(150, 350, sail), 364, { size: 34, scale: pop(b, 1.6, 0.4) * (1 - seg(b, LANDS, LANDS + 0.3)) });
    label(g, T.ago, W / 2, 190, b, 2.6, "#fff3c4", 26);
    if (b >= LANDS) g.telop("パン", 400, 280, 74, { scale: slam(b, LANDS), rot: 0.05 });
    if (b >= LANDS + 0.4) g.at(476, 470 - hop(b) * 8, { scale: pop(b, LANDS + 0.4, 0.4) }, () => { g.oval(0, 0, 36, 24, "#d99a55", INK, 4); for (const d of [-14, 0, 14]) g.line(d - 5, -14, d + 5, -2, PAPER, 4); });
    g.mochi(HOST, b >= LANDS ? "win" : "idle", 72, 670, 150, bob(b, 0, 0.06));
    board(g, s, 3);
  },
};

const OPENS = 4;
const anpan = {
  id: "anpan", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    kitchen(g, s, "#f6eee0", "rgba(160,124,104,0.14)");
    g.rays(250, 400, { turn: t * 0.25, a: "rgba(255,255,255,0.6)", b: "rgba(255,255,255,0)", r: 380 });
    g.rr(110, 520, 280, 24, 10, "#c79a6b", INK, 4);
    g.line(140, 544, 140, 600, INK, 7);
    g.line(360, 544, 360, 600, INK, 7);
    if (b < OPENS) {
      g.at(250, 520, { scale: 1.4 * pop(b, 0.5, 0.4) }, () => {
        g.c.beginPath();
        g.c.moveTo(-100, -8);
        g.c.bezierCurveTo(-104, -108, 104, -108, 100, -8);
        g.c.quadraticCurveTo(0, 12, -100, -8);
        g.c.closePath();
        g.paint("#b9702c", INK, 4);
        for (let i = 0; i < 5; i++) g.oval(-12 + i * 6, -80 + (i % 2) * 5, 2.6, 2.2, PAPER, null, 0);
        g.oval(-44, -58, 22, 9, "rgba(255,255,255,0.35)", null, 0);
      });
    } else cutBun(g, 250, 484 - hop(b) * 6, 1.4 * (1 + 0.1 * jolt(b, OPENS, 1)), "#6a3340");
    label(g, T.year4, 140, 236, b, 1.6, "#ffd23f", 34);
    if (b >= OPENS + 0.4) label(g, T.bean, 330, 300, b, OPENS + 0.4, "#ffe0e6", 25);
    g.mochi(HOST, b >= OPENS ? "win" : "idle", 462, 672, 160, { ...bob(b, 0, 0.06), flip: true });
    board(g, s, 4);
  },
};

const MELON = 6;
const filled = {
  id: "filled", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    kitchen(g, s, "#eef8ef", "rgba(63,174,140,0.13)");
    // curry bread comes out of the pan
    g.rr(24, 500, 236, 62, 20, "#59606d", INK, 5);
    g.oval(142, 502, 112, 17, "#f2c14e", INK, 4);
    for (let i = 0; i < 6; i++) g.oval(60 + i * 32, 500 - frac(t * 1.4 + i * 0.37) * 14, 6, 5, "#ffe9a8", INK, 2);
    const lift = ease.back(seg(b, 1, 2));
    if (b >= 1) FOODS.curry(g, 142, lerp(520, 420, lift), 0.86, b >= 3.4);
    label(g, T.year5, 142, 270, b, 2, "#ffd23f", 32);
    // melon bread, and a search of it
    FOODS.melon(g, 404, 500, 0.92 * pop(b, 4.4, 0.4));
    if (b >= MELON && b < MELON + 2.4) {
      const x = 404 + Math.sin((b - MELON) * 3) * 50, y = 468 + Math.cos((b - MELON) * 2.3) * 24;
      g.line(x + 22, y + 24, x + 52, y + 60, INK, 11);
      g.oval(x, y, 34, 34, "rgba(255,255,255,0.45)", INK, 6);
    }
    label(g, T.none, 404, 330, b, MELON + 2.4, PAPER, 27);
    g.mochi(HOST, b >= MELON + 2.4 ? "hurt" : "idle", 290, 676, 130, bob(b, 0, 0.06));
    board(g, s, 5);
  },
};

const recap = {
  id: "recap", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#fff6e6");
    g.dots("rgba(217,138,58,0.13)", 44, 6, t * 14);
    g.telop(T.recap, W / 2, 168, 54, { fill: CRUST, scale: slam(b, 0.2, 0.4) });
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
    // one slice of toast, on an enormous plate
    const laid = ease.out(seg(b, 1, 3));
    g.at(376, 880 + (1 - laid) * 240, {}, () => {
      g.oval(0, 24, 148, 34, PAPER, INK, 5);
      g.oval(0, 20, 100, 20, "#f2ebdd", null, 0);
      g.path([[-34, 22], [-34, -14], [-40, -28], [-24, -42], [24, -42], [40, -28], [34, -14], [34, 22]]);
      g.paint("#c98238", INK, 4);
      g.rr(-24, -28, 48, 42, 8, "#f0bf6e", null, 0);
      g.rr(-9, -14, 18, 13, 3, "#fff6c9", INK, 2.5);
    });
    g.mochi(HOST, "win", 120, lerp(1200, 930, ease.back(seg(b, 5, 6))), 210, { ...bob(b, 0, 0.08) });
    g.bubble(T.bye, 150, 706, { size: 24, scale: pop(b, 6, 0.4) * (1 - seg(b, 8.6, 9)), max: 280, side: 1 });
    g.burst(392, 680, 108, { scale: pop(b, 9, 0.5), rot: 0.1 + Math.sin(b * Math.PI) * 0.04, fill: RED });
    g.telop(T.exam, 392, 680, 50, { fill: "#fff", scale: pop(b, 9, 0.5), rot: 0.1, max: 166 });
  },
};

// ------------------------------------------------------------------ sound

// One song under the whole lesson, its own: a waltzing kitchen would be too slow for Chef, so a brisk two-step in G
// with a wooden spoon on the off-beat, a bass that jumps octaves and a tune that keeps adding one more note, like a
// recipe with one more step. The last bars let the spoon rest and end on a held G.
const G_MAJOR = ["D4", "E4", "F#4", "G4", "A4", "B4", "C5", "D5", "E5", "F#5", "G5", "A5", "B5"];
const KITCHEN = ["G", "Em", "C", "D"];
const CLOSE = 8; // beats, at least
const score = (beats) => {
  const set = Math.max(0, Math.floor((beats - CLOSE) / 4) * 4);
  const rest = beats - set;
  const at = (rest - 1) * 0.4; // the last beat, in the band's own seconds
  return [
    ...band(set, {
      chords: KITCHEN, drums: "k.c.s.c.k.c.s.cc", bass: 0.26, bassStyle: "octave", arp: 0.06, arpStyle: "strum",
      scale: G_MAJOR, melody: ["3-5-7---", "3-5-7-8-", "6-8-7-6-", "4_4-6-4-", "7-5-7-a-", "8-7-5-3-", "6-7-8-6-", "7-4-3___"], wave: "p25", lead: 0.2,
    }),
    ...shifted([
      ...band(rest - 1, {
        chords: ["C", "D", "G", "G"], drums: "........", bass: 0.24, bassStyle: "root", arp: 0.07, arpStyle: "pad",
        scale: G_MAJOR, melody: ["8___6___", "7___4___", "5___3___", "3_______"], wave: "tri", lead: 0.26,
      }),
      ...["G2", "D4", "G4", "B4"].map((name, i) => ({ w: i ? "soft" : "tri", f: note(name), t: at + i * 0.04, d: 0.9, v: i ? 0.16 : 0.3, env: "soft" })),
    ], set),
  ];
};

const TIMER = { voices: [{ w: "tri", f: note("G6"), t: 0, d: 0.7, v: 0.4, env: "decay" }, { w: "tri", f: note("D7"), t: 0.02, d: 0.6, v: 0.2, env: "decay" }] };
const said = (line) => ({ say: line, who: "host", slow: true });
const CUES = {
  title: (T) => [[0.4, "swish", 0.4], [2, "bighit", 0.6], [3.5, "bighit", 0.5], [5, "hello", 0.4], [5.2, said(T.hello), 0.6]],
  yeast: (T) => [[1.2, said(T.r1), 0.6], ...[0, 1, 2].map((i) => [1.4 + i * 0.4, "select", 0.35]), ...[0, 1, 2].map((i) => [RISE + i * 1.6, "pon", 0.45]), [9, "good", 0.4]],
  quick: (T) => [[1.2, said(T.r2), 0.6], [2.8, "pon", 0.4], [HOPS, "swish", 0.5], [HOPS + 1.5, "bighit", 0.5], [HOPS + 1.6, said(T.named), 0.5], [9, "select", 0.35]],
  word: (T) => [[1.2, said(T.r3), 0.6], [1.6, "pon", 0.4], [LANDS, "bighit", 0.5], [LANDS + 0.4, "star", 0.4]],
  anpan: (T) => [[1.2, said(T.r4), 0.6], [1.6, "select", 0.35], [OPENS, "bighit", 0.4], [OPENS + 0.4, "candy", 0.45], [OPENS + 0.6, said(T.bean), 0.5]],
  filled: (T) => [[1, "swish", 0.4], [1.2, said(T.r5), 0.6], [2, "select", 0.35], [3.4, "munch", 0.4], [4.4, "pon", 0.4], [MELON, "huh", 0.4], [MELON + 2.4, "select", 0.4], [MELON + 2.6, said(T.none), 0.5]],
  recap: (T) => [...T.keys.map((_, i) => [0.8 + i * 0.9, "select", 0.35]), [3, TIMER, 0.5], [6, said(T.bye), 0.6], [9, "pon", 0.5], [9.2, "good", 0.4], [10, TIMER, 0.5]],
};

export const show = makeShow({
  id: "bread-or-cake",
  host: HOST,
  text: TEXT,
  cast: [],
  scenes: [title, yeast, quick, word, anpan, filled, recap],
  score,
  cues: CUES,
  voices: { host: note("G4") },
  blink: 0.5,
  bar: CRUST,
  bpm: BPM,
});
