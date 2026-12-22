// 「パンって、何？」 (What Is Bread, Anyway?), on Croissant Mochi's own channel. Croissant, a bread that takes itself for
// granted, goes into an American supermarket to buy "just one bread". Banana bread is a cake, says Croissant; it is
// BREAD, says the clerk, Flamingo Mochi (and the one real cake is a cake). There are 48 kinds, and Pretzel Mochi, who
// wants a tidy chart, ties itself in a knot. Nobody knows when any of it was baked... until the toaster goes "ding":
// there, fresh bread happens at home. Then Flamingo comes to Japan, and it is the one who does not understand: tongs
// everybody clicks and nobody knows why, noodles in bread, a croquette in bread, a whole fish cake in bread, a melon
// bread with no melon. "It's bread!" says the baker, Takoyaki Mochi, every time. The chart ends with one line: bread is
// what does not get angry, whatever you put in it. And Croissant looks down: somebody has put noodles in it.
// The two countries get the same joke, the same number of times: neither is the odd one.
// 136 BPM, 114 beats (50.3 s), then the card. The scene's other pieces: two events at the map spot `bakery`, the lesson
// `what-is-bread`, the badges filling-chooser / tong-clicker, and three posts on もちグラム.
//   node scripts/make-show-video.mjs what-is-bread ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, bob, within, shaken, jolt, sweat, ctaScene, band, tone, shifted, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "croissant";
const SORTER = "pretzel"; // wants every bread in one tidy chart
const CLERK = "flamingo"; // the American supermarket: "It's BREAD!"
const BAKER = "takoyaki"; // the Japanese bakery: 「パンやで！」
const KINDS = 48; // the kinds of bread on the shelf
const CRUST = "#d99a55", CRUMB = "#fbe7bd", DARK = "#a9662f", SOBA = "#b8763a";

const TEXT = {
  ja: {
    channel: "クロワッサンの たぶんね", inUsa: "アメリカの スーパー", inJapan: "日本の パン屋さん",
    just: "パンを 1つ\n買う だけ です。", title1: "パンって、", title2: "何？", bread: "BREAD",
    banana: "バナナ ブレッド", pumpkin: "かぼちゃ ブレッド", corn: "コーン ブレッド", cake: "ふつうの ケーキ",
    isCake: "ケーキ ですね。", isBread: "ブレッド です！", isThis: "では、これも\nブレッド…？", reallyCake: "ケーキ です！",
    chart: "パンの 分類 表", kinds: "{n}しゅるい", k: ["白い", "小麦", "まるごと 小麦", "7つの こくもつ", "12の こくもつ", "21の こくもつ", "はちみつ", "じゃがいも", "ぶどう", "バンズ", "ベーグル", "耳なし"], tidy: "整理 します。", knot: "むすばれた！！",
    when: "何時に\n焼けましたか？", dunno: "……？", soft: "ふわん", days: "2週間 ふわふわ", where: "焼きたては…\nどこ？", here: "ここ です！", ding: "チン！", home: "焼きたては おうちで！",
    toJapan: "じゃあ、日本は？",
    click: "カチ カチ", why: "なんで\nカチカチ するの？", noIdea: "……さあ？", nobody: "だれも 知らない",
    soba: "焼きそばパン", sobaQ: "めんが…\nパンに！？", korokke: "コロッケパン", korokkeQ: "おいもが…\nパンに！？", chikuwa: "ちくわパン", chikuwaQ: "魚が…\nパンに！？",
    curry: "カレーパン", curryQ: "中から\nカレー！？", melon: "メロンパン", melonQ: "メロンは\nどこ！？", yade: "パン やで！", none: "入って へん！", down: "分からない…！",
    answer: "けつろん", rule: "パン ＝ 何を はさんでも\nおこらない もの", agree: "それだ！",
    odd: "…あら？", in: "わたし、何か\nはさまって います？", product: "新発売：クロワッサン 焼きそばパン", maybe: "……たぶんね。",
    ctaLine: "もちは パンに 入る？：むりょうで あそぶ", next: "つぎ：ピザは パンですか？",
  },
  en: {
    channel: "Croissant's Perhaps", inUsa: "A supermarket in America", inJapan: "A bakery in Japan",
    just: "I am only here\nfor one bread.", title1: "WHAT IS", title2: "BREAD?", bread: "BREAD",
    banana: "Banana bread", pumpkin: "Pumpkin bread", corn: "Corn bread", cake: "An ordinary cake",
    isCake: "That is cake.", isBread: "It's BREAD!", isThis: "Then this is...\nbread?", reallyCake: "That's CAKE!",
    chart: "A CHART OF BREAD", kinds: "{n} kinds", k: ["white", "wheat", "whole wheat", "7-grain", "12-grain", "21-grain", "honey", "potato", "raisin", "buns", "bagel", "no crust"], tidy: "I shall tidy this up.", knot: "TIED ITSELF UP!!",
    when: "When was\nthis baked?", dunno: "......?", soft: "boing", days: "Soft for 2 weeks", where: "Fresh bread...\nwhere?", here: "Right HERE!", ding: "DING!", home: "FRESH AT HOME!",
    toJapan: "So how about Japan?",
    click: "click click", why: "Why is everybody\nclicking?", noIdea: "...No idea.", nobody: "NOBODY KNOWS",
    soba: "Fried-noodle bread", sobaQ: "NOODLES...\nin bread!?", korokke: "Croquette bread", korokkeQ: "POTATO...\nin bread!?", chikuwa: "Fish-cake bread", chikuwaQ: "FISH...\nin bread!?",
    curry: "Curry bread", curryQ: "CURRY came\nout of it!?", melon: "Melon bread", melonQ: "Where is\nthe melon!?", yade: "It's BREAD!", none: "There isn't one!", down: "I don't get it...!",
    answer: "THE ANSWER", rule: "BREAD: does not get angry,\nwhatever you put in it", agree: "That's it!",
    odd: "...Oh?", in: "Is there something\ninside me?", product: "NEW: croissant noodle bread", maybe: "......Perhaps.",
    ctaLine: "Is mochi a bread too? Play FREE", next: "Next: is pizza a bread?",
  },
};

// ------------------------------------------------------------------ the breads

/** A slab of something baked in a tin: `body` its colour, `top` its crust, with whatever is on it. */
function tinLoaf(g, x, y, k, { body = CRUST, top = DARK, bits = null, icing = false } = {}) {
  g.at(x, y, { scale: k }, () => {
    g.rr(-92, -58, 184, 92, 14, body, INK, 5);
    g.c.beginPath();
    g.c.moveTo(-98, -48);
    g.c.bezierCurveTo(-92, -112, 92, -112, 98, -48);
    g.c.quadraticCurveTo(0, -34, -98, -48);
    g.c.closePath();
    g.paint(top, INK, 5);
    if (icing) {
      g.path([[-70, -80], [-30, -96], [30, -96], [70, -80], [60, -56], [42, -66], [24, -46], [4, -66], [-18, -50], [-38, -68], [-58, -54]]);
      g.paint("#fffdf6", INK, 4);
    }
    if (bits) for (let i = 0; i < 9; i++) g.oval(-74 + rnd(i) * 148, -34 + rnd(i + 4) * 52, 6, 5, bits, null, 0);
  });
}
const FOODS = {
  banana(g, x, y, k) {
    tinLoaf(g, x, y, k, { body: "#e7b468", icing: true, bits: "#8a5a2c" });
    g.at(x, y - 96 * k, { scale: k, rot: -0.15 }, () => { for (const d of [-32, 6, 42]) { g.oval(d, 0, 19, 15, "#fff3a8", INK, 4); g.oval(d, 0, 4, 3, "#c9a24a", null, 0); } });
  },
  pumpkin: (g, x, y, k) => tinLoaf(g, x, y, k, { body: "#e58f3c", top: "#c06a22", bits: "#fbe7bd", icing: true }),
  corn(g, x, y, k) {
    g.at(x, y, { scale: k }, () => {
      g.path([[-90, -30], [-40, -76], [96, -76], [50, -30]]);
      g.paint("#f2c14e", INK, 5);
      g.path([[-90, -30], [50, -30], [50, 34], [-90, 34]]);
      g.paint("#ffdf7a", INK, 5);
      g.path([[50, -30], [96, -76], [96, -14], [50, 34]]);
      g.paint("#e3ac3c", INK, 5);
      for (let i = 0; i < 10; i++) g.oval(-78 + rnd(i) * 116, -18 + rnd(i + 5) * 42, 4, 4, "#d99a2b", null, 0);
      g.rr(-24, -92, 46, 22, 6, "#fff6c9", INK, 4); // butter
    });
  },
  cake(g, x, y, k) {
    g.at(x, y, { scale: k }, () => {
      g.oval(0, 32, 108, 18, "#fffdf6", INK, 4);
      g.rr(-84, -56, 168, 86, 12, "#ffd1e0", INK, 5);
      g.rr(-84, -20, 168, 16, 0, "#fffdf6", null, 0);
      g.path([[-84, -44], [-84, -62], [84, -62], [84, -44], [62, -28], [42, -46], [20, -28], [0, -46], [-20, -28], [-42, -46], [-62, -28]]);
      g.paint("#fffdf6", INK, 5);
      for (const d of [-46, 0, 46]) { g.oval(d, -76, 15, 17, "#ff5a6e", INK, 4); g.line(d, -92, d + 6, -102, "#7cc58f", 5); }
    });
  },
  soba: (g, x, y, k) => koppe(g, x, y, k, () => noodles(g, 0, -46, 90, 36)),
  korokke: (g, x, y, k) => koppe(g, x, y, k, () => {
    for (const d of [-44, 40]) { g.oval(d, -48, 50, 34, "#c98238", INK, 4.5); for (let i = 0; i < 7; i++) g.oval(d - 34 + rnd(i + d) * 68, -68 + rnd(i + 3) * 22, 3.5, 2.5, "#f2c078", null, 0); }
    g.path([[-90, -20], [-60, -32], [-30, -20], [0, -32], [30, -20], [60, -32], [90, -20]], false);
    g.paint(null, "#8ed081", 9);
  }),
  chikuwa: (g, x, y, k) => koppe(g, x, y, k, () => {
    g.rr(-122, -66, 244, 46, 22, "#f7ead2", INK, 4.5); // longer than the bread
    g.rr(-66, -64, 132, 42, 6, "#d9a05c", null, 0);
    for (const d of [-118, 118]) g.oval(d + (d > 0 ? -8 : 8), -43, 7, 12, "#8a6a4e", INK, 3);
  }),
  curry(g, x, y, k, bitten = 1) {
    const edge = [[70, -80], [62, -58], [74, -44], [62, -28], [74, -12], [62, 8], [70, 36]];
    g.at(x, y, { scale: k }, () => {
      const c = g.c;
      c.save();
      if (bitten) {
        g.path([[-130, -110], [70, -110], ...edge, [70, 60], [-130, 60]]); // the rest has been eaten
        c.clip();
      }
      g.oval(0, -26, 104, 62, "#c77f36", INK, 5);
      for (let i = 0; i < 26; i++) g.oval(-86 + rnd(i) * 160, -66 + rnd(i + 9) * 78, 4, 3, "#eab56c", null, 0);
      if (bitten) {
        g.path([[62, -50], [72, -40], [60, -28], [72, -14], [60, 2], [34, -2], [24, -26], [36, -48]]);
        g.paint("#a8601c", INK, 3.5);
        g.oval(44, -34, 7, 5, "#ff9a4d", null, 0);
        g.oval(46, -14, 6, 5, "#fff0b0", null, 0);
      }
      c.restore();
      if (!bitten) return;
      g.path(edge.slice(1, 6), false);
      g.paint(null, INK, 5);
      g.oval(66, 26, 8, 12, "#a8601c", INK, 3); // a drop
    });
  },
  melon(g, x, y, k) {
    g.at(x, y, { scale: k }, () => {
      const c = g.c;
      const shape = () => { c.beginPath(); c.ellipse(0, 20, 104, 104, 0, Math.PI, 0); c.quadraticCurveTo(0, 58, -104, 20); c.closePath(); };
      shape();
      g.paint("#f6e39a", INK, 5);
      c.save();
      shape();
      c.clip();
      for (let i = -4; i <= 4; i++) { g.line(i * 34 - 60, 60, i * 34 + 60, -110, "#d9b85a", 5); g.line(i * 34 + 60, 60, i * 34 - 60, -110, "#d9b85a", 5); }
      c.restore();
      shape();
      g.paint(null, INK, 5);
      for (let i = 0; i < 12; i++) g.oval(-70 + rnd(i) * 140, -60 + rnd(i + 2) * 70, 2.5, 2.5, "#fffdf6", null, 0); // sugar
    });
  },
};
/** Fried noodles in a heap `w` wide each way, with a pinch of red ginger. */
function noodles(g, x, y, w, h) {
  const c = g.c;
  g.oval(x, y, w, h, SOBA, INK, 4.5);
  for (let i = 0; i < 12; i++) g.oval(x - w * 0.75 + rnd(i + 20) * w * 1.5, y - h * 0.5 + rnd(i + 31) * h * 0.8, 3, 2.5, "#6fae5a", null, 0); // green laver
  for (let i = 0; i < 9; i++) {
    c.beginPath();
    const px = x - w * 0.8 + i * w * 0.2, py = y - h * 0.4 + rnd(i) * h * 0.7;
    c.moveTo(px - 14, py);
    c.bezierCurveTo(px - 4, py - 16, px + 8, py + 16, px + 20, py - 4);
    g.paint(null, i % 2 ? "#e0a35a" : "#d28f45", 5);
  }
  for (let i = 0; i < 4; i++) g.line(x - 10 + i * 7, y - h * 0.9 + (i % 2) * 5, x - 4 + i * 7, y - h * 0.5, "#ff4b5e", 4.5);
}
/** A long soft roll, cut open along the top, with `filling` drawn in the cut. */
function koppe(g, x, y, k, filling) {
  g.at(x, y, { scale: k }, () => {
    g.rr(-104, -62, 208, 60, 30, "#c98540", INK, 5); // the far half
    filling();
    g.rr(-108, -24, 216, 60, 30, "#e2a458", INK, 5); // the near half
    g.rr(-84, -14, 120, 10, 5, "rgba(255,255,255,0.4)", null, 0);
  });
}

/** Sliced bread in its bag; `squash` presses it flat. */
function bagged(g, x, y, k, squash = 0) {
  g.at(x, y, { sx: k * (1 + squash * 0.22), sy: k * (1 - squash * 0.5) }, () => {
    g.rr(-110, -120, 220, 120, 22, CRUST, INK, 5);
    for (let i = 0; i < 6; i++) g.rr(-98 + i * 33, -110, 27, 100, 9, CRUMB, "#d9b98a", 3);
    g.rr(-118, -128, 236, 134, 26, "rgba(190,225,255,0.35)", INK, 4);
    g.path([[112, -84], [152, -104], [160, -60], [150, -18], [112, -40]]);
    g.paint("rgba(190,225,255,0.6)", INK, 4);
    g.rr(-62, -88, 124, 52, 12, "#ff5a6e", INK, 4);
    g.text("BREAD", 0, -61, 28, { fill: "#fff", max: 110 });
  });
}
function toast(g, x, y, k, rot = 0) {
  g.at(x, y, { scale: k, rot }, () => {
    g.path([[-46, 40], [-46, -20], [-54, -40], [-34, -58], [34, -58], [54, -40], [46, -20], [46, 40]]);
    g.paint("#c98238", INK, 5);
    g.rr(-34, -40, 68, 68, 12, "#f0bf6e", null, 0);
  });
}
function toaster(g, x, y, k, pressed) {
  g.at(x, y, { scale: k }, () => {
    g.rr(-110, -120, 220, 126, 34, "#ff8fa3", INK, 5);
    for (const d of [-48, 48]) g.rr(d - 38, -128, 76, 14, 6, "#5a3a2c", INK, 4);
    g.rr(108, pressed ? -56 : -92, 26, 18, 6, "#fffdf6", INK, 4);
    g.rr(-84, -92, 50, 14, 7, "rgba(255,255,255,0.6)", null, 0);
    g.oval(0, -44, 17, 17, "#fffdf6", INK, 4);
    g.line(0, -44, 8, -54, INK, 4);
  });
}
/** A pair of tongs held up from (x, y); `open` 0…1. */
function tongs(g, x, y, k, open, rot = 0) {
  g.at(x, y, { scale: k, rot }, () => {
    for (const side of [-1, 1]) {
      const a = side * (0.05 + open * 0.22);
      g.at(0, 0, { rot: a }, () => { g.rr(-6, -120, 12, 120, 6, "#cdd5e0", INK, 4); g.rr(-10, -132, 20, 26, 8, "#aab4c2", INK, 4); });
    }
    g.oval(0, 0, 10, 10, "#aab4c2", INK, 4);
  });
}

// ------------------------------------------------------------------ the two shops

/** A shelf of loaves in the American supermarket, going off into the distance both ways. */
function aisle(g, s, { sign = true, floor = 760 } = {}) {
  g.fill("#dff0ff");
  g.c.fillStyle = "#c6e0f7";
  for (let i = 0; i < 6; i++) g.c.fillRect(0, 210 + i * 92, W, 8);
  for (let row = 0; row < 5; row++) for (let i = 0; i < 7; i++) {
    const n = row * 7 + i;
    const fill = ["#e2a458", "#c98540", "#fbe7bd", "#d99a55", "#a9662f"][Math.floor(rnd(n) * 5)];
    g.rr(-20 + i * 84 + (row % 2) * 20, 228 + row * 92, 70, 62, 16, fill, "rgba(90,58,44,0.35)", 3);
    g.rr(-8 + i * 84 + (row % 2) * 20, 250 + row * 92, 46, 22, 6, ["#ff8fa3", "#7fc4f0", "#a9dfc4", "#ffe08a"][n % 4], null, 0);
  }
  g.c.fillStyle = "rgba(223,240,255,0.45)";
  g.c.fillRect(0, 200, W, floor - 200);
  g.c.fillStyle = "#f4efe6";
  g.c.fillRect(0, floor, W, H - floor);
  for (let i = -2; i < 8; i++) g.line(W / 2 + (i - 3) * 60, floor, W / 2 + (i - 3) * 190, H, "rgba(90,58,44,0.12)", 3);
  g.line(0, floor, W, floor, INK, 4);
  if (sign) {
    for (const x of [170, 370]) g.line(x, 0, x, 142, INK, 4);
    g.rr(130, 138, 280, 66, 14, "#2f8f5b", INK, 5);
    g.text(s.T.bread, 270, 172, 44, { fill: "#fff" });
  }
}
/** The Japanese bakery: wood, a striped awning over the shelf, trays of rolls. */
function bakery(g, floor = 760) {
  g.fill("#fff1da");
  g.c.fillStyle = "#f6dfb8";
  for (let i = 0; i < 9; i++) g.c.fillRect(i * 64, 0, 30, floor);
  for (let i = 0; i < 10; i++) { g.rr(i * 56 - 10, 132, 56, 58, 12, i % 2 ? "#fffdf6" : "#ff8f7a", INK, 3.5); }
  g.rr(-10, 118, W + 20, 26, 0, "#c98b5a", INK, 4);
  for (const y of [330, 470, 610]) {
    g.rr(-10, y, W + 20, 16, 0, "#c98b5a", INK, 4);
    for (let i = 0; i < 7; i++) g.oval(30 + i * 82 + (y % 3) * 8, y - 18, 32, 19, ["#e2a458", "#f6e39a", "#c77f36"][(i + y) % 3], "rgba(90,58,44,0.4)", 3);
  }
  g.c.fillStyle = "rgba(255,241,218,0.5)";
  g.c.fillRect(0, 200, W, floor - 200);
  g.c.fillStyle = "#e0b183";
  g.c.fillRect(0, floor, W, H - floor);
  g.line(0, floor, W, floor, INK, 4);
  for (let i = 0; i < 4; i++) g.line(0, floor + 44 + i * 48, W, floor + 44 + i * 48, "rgba(90,50,20,0.14)", 3);
}
/** The clerk's apron and the baker's hat, in a mochi's own 256 box. */
const apron = (g, { mid }) => { g.rr(mid - 44, 158, 88, 58, 16, "#2f8f5b", INK, 4); g.rr(mid - 26, 170, 52, 18, 6, "#fff", INK, 3); };
const bakerHat = (g, { mid, top }) => { for (const d of [-26, 0, 26]) g.oval(mid + d, top - 6, 24, 24, "#fffdf6", INK, 4); g.rr(mid - 40, top - 2, 80, 26, 6, "#fffdf6", INK, 4); };
const say = (g, str, x, y, b, from, to, opts = {}) => within(b, from, to) && g.bubble(str, x, y, { size: 28, max: 270, ...opts, scale: pop(b, from, 0.3) });
/** What the thing in the middle is, on a price card. */
const card = (g, str, b, at, y = 618, x = 388) => g.chip(str, x, y, { size: 25, fill: "#fffdf6", align: "center", scale: pop(b, at, 0.25) });
/** The same shout, the same way, in both countries. */
function shout(g, s, k, at, str, fill) {
  if (k < at) return;
  g.burst(W / 2, 270, 126, { fill, scale: pop(k, at, 0.25), rot: s.t * 0.4, points: 16, depth: 0.84 });
  g.telop(str, W / 2, 270, s.lang === "ja" ? 54 : 50, { fill: "#fff", scale: slam(k, at, 0.35), rot: -0.05, max: W - 60 });
}

// ------------------------------------------------------------------ the scenes

const TITLE = 4;
const open = {
  id: "open", beats: 8,
  draw(g, s) {
    const { b, t, T } = s;
    if (b < TITLE) {
      aisle(g, s);
      g.mochi(HOST, "idle", W / 2, lerp(1300, 930, ease.back(seg(b, 0, 0.8))), 430, { ...bob(b), rot: 0.03 * Math.sin(b * Math.PI) });
      say(g, T.just, W / 2, 470, b, 0.6, TITLE, { size: 40, max: 420 });
      return;
    }
    shaken(g, jolt(b, TITLE, 14) + jolt(b, 5.5, 16), Math.floor(t * 30), () => {
      g.rays(W / 2, 560, { turn: t * 0.5, a: "#ffe3b0", b: "#ffd08a" });
      const ring = ["banana", "soba", "melon", "corn", "korokke", "curry"];
      ring.forEach((id, i) => { const a = (i / ring.length) * Math.PI * 2 + t * 0.5; FOODS[id](g, W / 2 + Math.cos(a) * 200, 610 + Math.sin(a) * 230, 0.52 * pop(b, TITLE + i * 0.1, 0.4)); });
      g.mochi(HOST, "hurt", W / 2, 730, 230, { ...bob(b) });
      g.telop(T.title1, W / 2, 228, s.lang === "ja" ? 70 : 74, { fill: "#fff", scale: slam(b, TITLE) });
      g.telop(T.title2, W / 2, 344, s.lang === "ja" ? 128 : 100, { scale: slam(b, 5.5) });
    });
  },
};

const ROUND = 4; // beats a food
const CAKES = ["banana", "pumpkin", "corn", "cake"];
const cakes = {
  id: "cakes", beats: 16, label: "inUsa",
  draw(g, s) {
    const { b, t, T } = s;
    const n = Math.min(3, Math.floor(b / ROUND));
    const k = b - n * ROUND;
    const last = n === 3;
    shaken(g, jolt(k, 2, 12), Math.floor(t * 30), () => {
      aisle(g, s, { sign: false });
      g.rays(W / 2, 460, { turn: t * 0.3, a: "rgba(255,255,255,0.45)", b: "rgba(255,255,255,0)", r: 520 });
      FOODS[CAKES[n]](g, W / 2, 528 - hop(b) * 8, 1.3 * pop(k, 0, 0.3));
      g.mochi(HOST, k >= 2 ? "hurt" : "idle", 128, 930, 250, { ...bob(b), rot: k >= 2 ? -0.05 : 0 });
      g.mochi(CLERK, k >= 2 ? "win" : "idle", 412, 930, 260, { ...bob(b, 0.5), flip: true, wear: [apron] });
    });
    card(g, T[CAKES[n]], k, 0.3);
    say(g, last ? T.isThis : T.isCake, 130, 716, k, 0.6, 2, { side: -1 });
    shout(g, s, k, 2, last ? T.reallyCake : T.isBread, last ? "#ff8fa3" : "#2f8f5b");
  },
};

const KNOT = 9;
const chart = {
  id: "chart", beats: 14, label: "inUsa",
  draw(g, s) {
    const { b, t, T } = s;
    const tied = b >= KNOT;
    const count = Math.min(KINDS, Math.floor(ease.in(seg(b, 1, KNOT)) * KINDS));
    shaken(g, jolt(b, KNOT, 18), Math.floor(t * 30), () => {
      g.fill("#eaf4ff");
      g.dots("rgba(127,196,240,0.18)", 40, 5, t * 16);
      g.rr(26, 150, W - 52, 500, 20, "#fffdf6", INK, 5);
      g.text(T.chart, W / 2, 190, 32, { max: 440 });
      T.k.forEach((name, i) => {
        const at = 1 + i * 0.62;
        const x = 112 + (i % 3) * 158, y = 254 + Math.floor(i / 3) * 78;
        if (i > 0 && b >= at) { const px = 112 + ((i - 1) % 3) * 158, py = 254 + Math.floor((i - 1) / 3) * 78; g.line(px, py, x, y, "#ff5a6e", 4); }
      });
      if (tied) for (let i = 0; i < 26; i++) g.line(50 + rnd(i) * 440, 230 + rnd(i + 3) * 390, 50 + rnd(i + 7) * 440, 230 + rnd(i + 11) * 390, "rgba(255,90,110,0.75)", 4);
      T.k.forEach((name, i) => {
        const at = 1 + i * 0.62;
        const x = 112 + (i % 3) * 158, y = 254 + Math.floor(i / 3) * 78;
        g.at(x, y, { scale: pop(b, at, 0.3) }, () => { g.rr(-70, -25, 140, 50, 14, ["#fff3c4", "#ffe4d0", "#dcf3e6", "#e6f1ff"][i % 4], INK, 3.5); g.text(name, 0, 1, 19, { max: 128 }); });
      });
      const spin = tied ? (b - KNOT) * 0.9 : 0;
      g.mochi(SORTER, tied ? "down" : b > 4 ? "hurt" : "win", 300, 930, 270, { ...bob(b), rot: tied ? Math.sin(spin * 5) * 0.16 * Math.max(0, 1 - (b - KNOT) / 5) : 0 });
      if (tied) for (let i = 0; i < 5; i++) { g.c.beginPath(); g.c.ellipse(300, 770 + i * 30, 104 - Math.abs(i - 2) * 8, 15, 0.12 * (i % 2 ? 1 : -1), 0, Math.PI * 2); g.paint(null, "#ff5a6e", 6); }
      g.mochi(HOST, tied ? "hurt" : "idle", 92, 944, 170, { ...bob(b, 0.5) });
      if (b >= 6 && !tied) sweat(g, 380, 690, b, 1.1);
    });
    say(g, T.tidy, 310, 668, b, 0.2, 3, { side: 0 });
    g.at(448, 690, { rot: 0.08, scale: 1 + (count === KINDS ? 0.12 * hop(b) : 0) }, () => { g.burst(0, 0, 74, { fill: "#ffe14d" }); g.text(T.kinds.replace("{n}", String(count)), 0, 2, 25, { max: 112 }); });
    if (tied) g.telop(T.knot, W / 2, 400, s.lang === "ja" ? 62 : 50, { fill: "#fff", scale: slam(b, KNOT), rot: -0.05, max: W - 40 });
  },
};

const PRESS = 5.5, TOASTER = 9.5, DING = 12;
const fresh = {
  id: "fresh", beats: 18, label: "inUsa",
  draw(g, s) {
    const { b, t, T } = s;
    if (b < TOASTER) {
      const squash = within(b, PRESS, PRESS + 0.7) ? ease.out(seg(b, PRESS, PRESS + 0.35)) : b >= PRESS + 0.7 ? Math.sin((b - PRESS - 0.7) * 9) * 0.35 * Math.max(0, 1 - (b - PRESS - 0.7) / 1.6) : 0;
      aisle(g, s, { sign: false });
      g.rr(120, 560, 300, 26, 8, "#fffdf6", INK, 4);
      bagged(g, W / 2, 560, 1.15, squash);
      g.mochi(HOST, b >= 3 && b < PRESS ? "hurt" : b >= PRESS && b < PRESS + 0.7 ? "attack" : "idle", 128, 930, 250, { ...bob(b) });
      g.mochi(CLERK, "idle", 412, 930, 260, { ...bob(b, 0.5), flip: true, wear: [apron], rot: within(b, 2, PRESS) ? 0.12 : 0 });
      say(g, T.when, 130, 716, b, 0.2, 2.2, { side: -1 });
      say(g, T.dunno, 410, 706, b, 2.2, PRESS, { side: 1 });
      if (b >= PRESS + 0.7) { g.telop(T.soft, W / 2, 350, 76, { fill: "#8fd3ff", scale: slam(b, PRESS + 0.7), rot: 0.06 }); card(g, T.days, b, PRESS + 1.2, 634, W / 2); }
      return;
    }
    const k = b - TOASTER;
    const up = ease.out(seg(b, DING, DING + 0.5));
    const fall = ease.in(seg(b, DING + 0.5, DING + 1.1));
    shaken(g, jolt(b, DING, 16), Math.floor(t * 30), () => {
      if (b >= DING) g.rays(W / 2, 480, { turn: t * 0.6, a: "#fff0b8", b: "#ffd56b" });
      else g.fill("#ffeccf");
      g.c.fillStyle = "#c98b5a";
      g.c.fillRect(0, 610, W, H - 610);
      g.line(0, 610, W, 610, INK, 5);
      if (b >= DING) for (const [d, r] of [[-56, -0.1], [56, 0.12]]) toast(g, W / 2 + d, 470 - up * 190 + fall * 104, 1.05, r * up);
      toaster(g, W / 2, 610, 1.25, b < DING);
      if (b < DING) for (let i = 0; i < 3; i++) g.puff(W / 2 - 40 + i * 40, 440 - frac(t + i / 3) * 50, 12, 0.6 * (1 - frac(t + i / 3)));
      else for (let i = 0; i < 5; i++) g.puff(150 + i * 60, 330 - frac(t * 0.6 + i / 5) * 130, 20, 0.7 * (1 - frac(t * 0.6 + i / 5)));
      g.mochi(HOST, b >= DING ? "win" : "hurt", 122, 940, 240, { ...bob(b) });
      g.mochi(CLERK, "win", 418, 940, 250, { ...bob(b, 0.5), flip: true, wear: [apron] });
      if (b >= DING + 1) for (let i = 0; i < 5; i++) g.heart(60 + i * 30, 690 - frac(t * 0.5 + i / 5) * 120, 13, "#ff8fa3", 1);
    });
    say(g, T.where, 130, 722, k, 0.1, 1.4, { side: -1 });
    say(g, T.here, 410, 712, k, 1.4, DING - TOASTER, { side: 1, size: 32 });
    if (b >= DING) { g.telop(T.ding, W / 2, 222, s.lang === "ja" ? 110 : 96, { scale: slam(b, DING), rot: -0.06 }); g.flash(0.6 * (1 - seg(b, DING, DING + 0.4))); }
    if (b >= DING + 2) g.telop(T.home, W / 2, 680, s.lang === "ja" ? 46 : 42, { fill: "#fff", scale: slam(b, DING + 2), max: W - 40 });
  },
};

const WHY = 5;
const tongsScene = {
  id: "tongs", beats: 14, label: "inJapan",
  draw(g, s) {
    const { b, t, T } = s;
    if (b < 2) {
      g.rays(W / 2, 480, { turn: t * 0.6, a: "#ffd9e6", b: "#ffc4d6" });
      g.oval(W / 2, 520, 170, 170, "#fffdf6", INK, 6);
      g.oval(W / 2, 520, 104, 104, "#ff5a6e", null, 0);
      g.mochi(CLERK, "win", W / 2, lerp(1300, 800, ease.back(seg(b, 0, 0.7))), 330, { ...bob(b) });
      g.telop(T.toJapan, W / 2, 262, s.lang === "ja" ? 58 : 46, { fill: "#fff", scale: slam(b, 0.2), max: W - 40 });
      return;
    }
    const still = within(b, WHY + 2.4, WHY + 4.6); // everybody stops, and thinks
    bakery(g);
    const crowd = [["penguin", 82, 700, 150], ["sakura", 230, 690, 150], ["hedgehog", 372, 700, 150], ["snowman", 486, 690, 150], [HOST, 76, 936, 190], [SORTER, 196, 944, 180]];
    crowd.forEach(([id, x, y, h], i) => {
      g.mochi(id, still ? "idle" : "win", x, y, h, still ? {} : bob(b * 2, i * 0.25));
      g.rr(x - 44, y - h * 0.36, 62, 12, 5, "#fffdf6", INK, 3); // a tray
      tongs(g, x + 40, y - h * 0.36, h / 230, still ? 0.4 : 1 - hop(b * 2, i % 2 ? 0.5 : 0), 0.35);
      if (!still && frac(b * 2 + (i % 2) * 0.5) < 0.35) g.text(T.click.split(" ")[0], x + 54, y - h - 16 - (i % 2) * 10, 20, { fill: "#8a6a4e" });
    });
    g.mochi(CLERK, still ? "idle" : b >= WHY ? "hurt" : "idle", 420, 940, 250, { ...bob(b), flip: true });
    if (b < WHY) g.telop(T.click, W / 2, 268, s.lang === "ja" ? 74 : 62, { scale: 0.92 + 0.12 * hop(b * 2), rot: 0.04 * Math.sin(b * Math.PI * 2) });
    say(g, T.why, 410, 716, b, WHY, WHY + 2.4, { side: 1 });
    if (within(b, WHY + 3, WHY + 4.6)) g.bubble(T.noIdea, 190, 740, { size: 28, scale: pop(b, WHY + 3, 0.3) });
    if (b >= WHY + 4.6) g.telop(T.nobody, W / 2, 268, s.lang === "ja" ? 60 : 52, { fill: "#fff", scale: slam(b, WHY + 4.6), rot: -0.04, max: W - 40 });
  },
};

const FILLED = ["soba", "korokke", "chikuwa", "curry", "melon"];
const filled = {
  id: "filled", beats: 22, label: "inJapan",
  draw(g, s) {
    const { b, t, T } = s;
    const n = Math.min(FILLED.length - 1, Math.floor(b / ROUND));
    const k = b - n * ROUND;
    const id = FILLED[n];
    const out = b >= 20; // too much for Flamingo
    shaken(g, jolt(k, 2, 12) + jolt(b, 20, 20), Math.floor(t * 30), () => {
      bakery(g);
      g.rays(W / 2, 460, { turn: t * 0.3, a: "rgba(255,255,255,0.45)", b: "rgba(255,255,255,0)", r: 520 });
      FOODS[id](g, W / 2, 532 - hop(b) * 8, 1.3 * pop(k, 0, 0.3), id === "curry" ? k >= 0.6 : 1);
      g.mochi(CLERK, out ? "down" : k >= 0.6 ? "hurt" : "idle", out ? 292 : 128, out ? 908 : 936, 260, out ? { rot: -1.35 * ease.bounce(seg(b, 20, 20.6) * 0.5), sy: 1 } : { ...bob(b), rot: k >= 0.6 && k < 2 ? Math.sin(t * 20) * 0.02 : 0 });
      g.mochi(BAKER, k >= 2 ? "win" : "idle", 412, 936, 250, { ...bob(b, 0.5), flip: true, wear: [bakerHat] });
    });
    card(g, T[id], k, 0.2);
    if (!out) say(g, T[`${id}Q`], 140, 716, k, 0.6, 2, { side: -1, size: 30 });
    if (!out || n < 4) shout(g, s, k, 2, id === "melon" ? T.none : T.yade, id === "melon" ? "#8fd19e" : "#ff8f3c");
    if (out) g.telop(T.down, W / 2, 288, s.lang === "ja" ? 62 : 52, { fill: "#fff", scale: slam(b, 20), rot: -0.04, max: W - 40 });
  },
};

const answer = {
  id: "answer", beats: 8,
  draw(g, s) {
    const { b, t, T } = s;
    shaken(g, jolt(b, 1.5, 14), Math.floor(t * 30), () => {
      g.rays(W / 2, 420, { turn: t * 0.4, a: "#fff3c4", b: "#ffe69a" });
      g.rr(36, 200, W - 72, 330, 22, "#fffdf6", INK, 6);
      g.telop(T.answer, W / 2, 256, 44, { fill: "#ff5a6e", scale: pop(b, 0.2, 0.3) });
      if (b >= 1.5) g.text(T.rule, W / 2, 392, s.lang === "ja" ? 37 : 33, { max: W - 110, leading: 1.5 });
      [[HOST, 78], [CLERK, 206], [SORTER, 336], [BAKER, 462]].forEach(([id, x], i) => {
        const nod = b >= 4 ? hop(b, i * 0.25) * 22 : 0;
        g.mochi(id, b >= 4 ? "win" : "idle", x, 890 - nod, 200, { ...bob(b, i * 0.25), wear: id === CLERK ? [apron] : id === BAKER ? [bakerHat] : null });
      });
    });
    if (b >= 4) g.telop(T.agree, W / 2, 604, 66, { scale: slam(b, 4), rot: -0.05 });
  },
};

const SEEN = 3, NAMED = 6.5, MAYBE = 9.5;
const twist = {
  id: "twist", beats: 14, blink: 0.3,
  draw(g, s) {
    const { b, t, T } = s;
    bakery(g, 800);
    const zoom = ease.inOut(seg(b, SEEN, SEEN + 1));
    const y = lerp(1190, 900, zoom), h = lerp(640, 500, zoom); // its face first; then the picture pulls back
    if (b >= NAMED) g.rays(W / 2, 560, { turn: t * 0.5, a: "rgba(255,224,138,0.7)", b: "rgba(255,240,200,0.4)" });
    g.mochi(HOST, b >= MAYBE ? "idle" : b >= SEEN ? "hurt" : "win", W / 2, y, h, { ...bob(b, 0, 0.03) });
    // …somebody has put noodles in it, right across the middle
    g.at(W / 2, y - h * 0.2, { scale: h / 420 }, () => {
      noodles(g, 0, 0, 122, 30);
      g.path([[-118, 14], [-80, 30], [-40, 18], [0, 32], [40, 18], [80, 30], [118, 14]], false);
      g.paint(null, "#8ed081", 9);
    });
    if (b >= NAMED) {
      g.mochi(BAKER, "win", 470, 950 - hop(b) * 10, 170, { flip: true, wear: [bakerHat] });
      g.chip(T.product, W / 2, 236, { size: s.lang === "ja" ? 24 : 26, fill: "#ffe14d", align: "center", scale: pop(b, NAMED, 0.3) });
      g.burst(74, 440, 50, { fill: "#ff5a6e", rot: 0.1, scale: pop(b, NAMED + 0.3, 0.3) });
      g.at(74, 440, { rot: -0.15, scale: pop(b, NAMED + 0.3, 0.3) }, () => g.text("NEW", 0, 2, 26, { fill: "#fff" }));
    }
    say(g, T.odd, W / 2, 520, b, 1, SEEN, { size: 36 });
    say(g, T.in, W / 2, 390, b, SEEN + 0.4, NAMED, { size: 34, max: 380 });
    if (b >= MAYBE) g.telop(T.maybe, W / 2, 322, s.lang === "ja" ? 62 : 60, { fill: "#fff", scale: pop(b, MAYBE, 0.5), max: W - 60 });
    if (b >= SEEN && b < MAYBE) sweat(g, 420, 430, b - SEEN, 1.2);
  },
};

const cta = ctaScene(8);

// ------------------------------------------------------------------ the sound
// Its own tune, a shuffle in F for the supermarket; in the bakery the same walk goes over to a five-note scale with
// wooden claps (the tongs), and the two meet when the chart is done.

const KEY = ["C4", "D4", "E4", "F4", "G4", "A4", "Bb4", "C5", "D5", "E5", "F5", "G5", "A5"].map((n) => n.replace("Bb", "A#"));
const FIVE = ["C4", "D4", "F4", "G4", "A4", "C5", "D5", "F5", "G5", "A5", "C6"];
const STROLL = ["5-7-a-75", "6-8-7-6-", "7-9-b-97", "a--75---"]; // over F, Bb, C7, F
const COUNTER = ["7-5-7-8-", "7-4-2---", "5-7-8-57", "4-5-2---"]; // over F, Dm, Bb, C
const shuffle = (beats, extra = {}) => band(beats, { chords: ["F", "Bb", "C7", "F"], drums: "k.hhs.hh", bass: 0.44, bassStyle: "walk", arp: 0.08, arpStyle: "strum", scale: KEY, melody: STROLL, wave: "p25", lead: 0.24, swing: 0.3, ...extra });
const counter = (beats, extra = {}) => band(beats, { chords: ["F", "Dm", "Bb", "C"], drums: "k.c.k.cc", bass: 0.42, bassStyle: "octave", arp: 0.1, arpStyle: "pluck", scale: FIVE, melody: COUNTER, wave: "p50", lead: 0.22, ...extra });
const TOING = { voices: [...tone("tri", 180, 520, 0.16, 0.5), ...shifted(tone("tri", 480, 260, 0.2, 0.35), 0.35), ...shifted(tone("tri", 300, 400, 0.16, 0.25), 0.8)] };
const CHIN = { voices: [{ w: "tri", f: note("E7"), t: 0, d: 1.1, v: 0.55, env: "decay" }, { w: "tri", f: note("B6"), t: 0.01, d: 0.9, v: 0.3, env: "decay" }, { w: "noise", f: 6000, f2: 3000, t: 0, d: 0.05, v: 0.3 }] };
const CLACK = { voices: [{ w: "noise", f: 7200, f2: 4200, t: 0, d: 0.03, v: 0.45 }, { w: "p12", f: 2100, t: 0, d: 0.03, v: 0.2 }] };
const YANK = { voices: [...tone("p25", 220, 880, 0.35, 0.3), ...shifted(tone("p25", 880, 180, 0.3, 0.3), 0.9)] };
const FLOP = { voices: [...tone("tri", 420, 90, 0.5, 0.5), { w: "noise", f: 500, f2: 120, t: 0.45, d: 0.12, v: 0.5 }] };
const SHUT = { voices: [{ w: "noise", f: 1800, f2: 700, t: 0, d: 0.08, v: 0.3 }] };

const MUSIC = {
  open: (beats) => shuffle(beats, { drums: "k.h.s.hh" }),
  cakes: (beats) => shuffle(beats),
  chart: (beats) => [...band(KNOT, { chords: ["Dm", "Bb", "C7", "C7"], drums: "k.hhk.hh", bass: 0.44, bassStyle: "pulse", arp: 0.1, scale: KEY, melody: ["5-6-7-8-", "6-7-8-9-", "7-8-9-a-", "89ab9abc"], wave: "p25", lead: 0.22 }), ...shifted(band(beats - KNOT, { chords: ["Dm", "F"], drums: "t...t...", bass: 0.3, bassStyle: "root", arp: 0, scale: KEY, melody: ["5---4---", "3-------"], wave: "tri", lead: 0.3 }), KNOT)],
  fresh: (beats) => [
    ...band(2, { chords: ["F"], drums: "k.h.s.h.", bass: 0.4, bassStyle: "walk", arp: 0.08, arpStyle: "strum", scale: KEY, melody: ["7-5-3---"], wave: "p25", lead: 0.22, swing: 0.3 }),
    ...shifted(shuffle(3.5, { drums: "k.hhs.hh" }), 6),
    ...shifted(shuffle(beats - DING - 0.5, { chords: ["F", "Bb"], melody: ["a-c-a-75", "8-a-c---"], lead: 0.26 }), DING + 0.5),
  ],
  tongs: (beats) => [...counter(WHY + 2.4, { drums: "c.c.c.cc" }), ...shifted(counter(beats - WHY - 4.6), WHY + 4.6)],
  filled: (beats) => [...counter(20), ...shifted(band(beats - 20, { chords: ["Dm"], drums: "t.......", bass: 0.3, bassStyle: "root", arp: 0, scale: FIVE, melody: ["4-2-1---"], wave: "tri", lead: 0.3 }), 20)],
  answer: (beats) => shuffle(beats, { chords: ["Bb", "C7"], melody: ["6-8-a-86", "7-9-b-c-"], drums: "k.cck.cc", lead: 0.25 }),
  twist: (beats) => [
    ...counter(SEEN, { drums: "........", bassStyle: "root", bass: 0.26 }),
    ...shifted(band(3, { chords: ["Dm"], drums: "k...k...", bass: 0.3, bassStyle: "root", arp: 0.05, arpStyle: "pad", scale: KEY, melody: ["5-4-3---"], wave: "tri", lead: 0.28 }), SEEN + 0.4),
    ...shifted(counter(MAYBE - NAMED - 0.2), NAMED),
    ...shifted(band(beats - MAYBE, { chords: ["Bb", "F"], drums: "........", bass: 0.24, bassStyle: "root", arp: 0.07, arpStyle: "pad", scale: KEY, melody: ["8---6---", "5-------"], wave: "soft", lead: 0.3 }), MAYBE),
  ],
  cta: (beats) => [
    ...shuffle(beats - 1, { melody: ["5-7-a-75", "6-8-a-8-", "7-9-b-97", "a-c-a---"], lead: 0.22 }),
    ...shifted([{ w: "p50", f: note("F5"), t: 0, d: 0.7, v: 0.24 }, { w: "p25", f: note("A5"), t: 0.06, d: 0.7, v: 0.2 }, { w: "p25", f: note("D6"), t: 0.12, d: 0.7, v: 0.16 }, { w: "tri", f: note("F2"), t: 0, d: 0.8, v: 0.6 }], beats - 1), // a sixth on top: perhaps
  ],
};
/** The four beats of every food, in both shops: `asker` cannot believe it, `teller` says what it is. */
const quiz = (list, asker, ask, teller, tell) => list.flatMap((id, i) => [[i * ROUND, "swish", 0.35], [i * ROUND + 0.2, "pon", 0.4], [i * ROUND + 0.6, { say: ask(id), who: asker }, 0.5], [i * ROUND + 2, "bighit", 0.7], [i * ROUND + 2.05, { say: tell(id), who: teller }, 0.6]]);
const CUES = {
  open: (T) => [[0, "swish", 0.4], [0.6, { say: T.just, who: "host", slow: true }, 0.55], [TITLE, "bighit", 0.7], [5.5, "bighit", 0.8], [5.6, "star", 0.5]],
  cakes: (T) => quiz(CAKES, "host", (id) => (id === "cake" ? T.isThis : T.isCake), "clerk", (id) => (id === "cake" ? T.reallyCake : T.isBread)),
  chart: (T) => [[0.2, { say: T.tidy, who: "pretzel" }, 0.5], ...T.k.map((_, i) => [1 + i * 0.62, "select", 0.3]), [KNOT - 0.6, YANK, 0.6], [KNOT, "bighit", 0.9], [KNOT + 0.2, { say: T.knot, who: "pretzel" }, 0.5], [KNOT + 2.4, "huh", 0.4]],
  fresh: (T) => [
    [0.2, { say: T.when, who: "host", slow: true }, 0.55], [2.2, "huh", 0.5], [3.7, "select", 0.2], [4.2, "select", 0.2], [4.7, "select", 0.2],
    [PRESS, SHUT, 0.7], [PRESS + 0.7, TOING, 0.9], [PRESS + 1.2, "pon", 0.4], [TOASTER, SHUT, 0.5], [TOASTER + 0.1, { say: T.where, who: "host" }, 0.5], [TOASTER + 1.4, { say: T.here, who: "clerk" }, 0.6],
    [DING, CHIN, 1], [DING, "bighit", 0.4], [DING + 1, "candy", 0.4], [DING + 2, "good", 0.5],
  ],
  tongs: (T) => [
    [0, "swish", 0.5], [0.2, "hello", 0.5], [0.3, { say: T.toJapan, who: "clerk" }, 0.5],
    ...Array.from({ length: 11 }, (_, i) => [2 + i * 0.5, CLACK, 0.7]), [WHY, { say: T.why, who: "clerk" }, 0.55], [WHY + 2.4, "huh", 0.3], [WHY + 3, { say: T.noIdea, who: "host", slow: true }, 0.5],
    [WHY + 4.6, "bighit", 0.7], ...Array.from({ length: 7 }, (_, i) => [WHY + 5 + i * 0.5, CLACK, 0.6]),
  ],
  filled: (T) => [...quiz(FILLED, "clerk", (id) => T[`${id}Q`], "baker", (id) => (id === "melon" ? T.none : T.yade)), [20, FLOP, 0.9], [20.2, { say: T.down, who: "clerk", slow: true }, 0.5]],
  answer: (T) => [[0.2, "pon", 0.5], [1.5, "bighit", 0.7], [1.6, { say: T.rule, who: "pretzel" }, 0.5], [4, "win", 0.5], [4, { say: T.agree, who: "baker" }, 0.5]],
  twist: (T) => [
    [1, { say: T.odd, who: "host" }, 0.5], [SEEN, "huh", 0.6], [SEEN + 0.4, { say: T.in, who: "host" }, 0.5], [NAMED, "bighit", 0.7], [NAMED, "evolved", 0.35], [NAMED + 0.3, "star", 0.4],
    [MAYBE, "cloud", 0.4], [MAYBE + 0.1, { say: T.maybe, who: "host", slow: true }, 0.55],
  ],
  cta: () => [[0.1, "evolved", 0.4], [1.3, "pon", 0.5]],
};

export const show = makeShow({
  id: "what-is-bread",
  host: HOST,
  text: TEXT,
  cast: [SORTER, CLERK, BAKER, "penguin", "sakura", "hedgehog", "snowman"],
  scenes: [open, cakes, chart, fresh, tongsScene, filled, answer, twist, cta],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("D5"), clerk: note("A5"), pretzel: note("F4"), baker: note("G4") },
  blink: 0.3,
  bar: "#ff8f3c",
  bpm: 136,
});

export { TEXT, KINDS, CAKES, FILLED, FOODS };
