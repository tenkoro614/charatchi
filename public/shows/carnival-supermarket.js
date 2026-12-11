// "HEALTHY TOUR of my LOCAL SUPERMARKET!!": a haul video from the channel "Carnival's Healthy Haul". Carnival Mochi,
// the loudest YouTuber in town, walks the aisles of the little supermarket round the corner and rates everything for
// health, with a HEALTH meter in the corner that overreacts to everything. The automatic doors: healthy already.
// Broccoli is a TINY TREE, so eating it makes you a forest (9999%). A banana turns your bones to steel (it does not).
// Tofu is white like a cloud, and clouds are healthy (not how it works). Then aisle 3: the snack aisle, shot like a
// horror film, chip bags with eyes and the SUGAR KING, and the meter crashes to 3%. Water is 100% water. At the
// checkout the cart is 38 broccoli and Panda Mochi at the till is concerned. On the way home he sneaks a donut out of
// the bag: it has a hole, so it is LESS donut. Balance is everything. A note in the corner says it is all exaggerated.
// Fast: 150 BPM, a cut or a zoom on nearly every beat, 104 beats (42 s), then the card for the game.
//   node scripts/make-show-video.mjs carnival-supermarket ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, bob, within, shaken, jolt, sweat, rec, ctaScene, band, shifted, tone, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "carnival";
const GREEN = "#2fae5b";
const LEAF = "#3f8f3a";
const PINK = "#ff6b8b";

const TEXT = {
  ja: {
    channel: "カーニバルの げんき マーケット", store: "まるもち スーパー",
    hookTitle: "じもとの スーパーで\nけんこう ツアー！！", hookSub: "3ばん つうろが ヤバい", hi: "みんな〜！\nカーニバル だよ！！",
    warn: "※ ぜんぶ おおげさ です", meter: "けんこう",
    doors: "ドアが かってに あいた！", doorsSub: "もう けんこう。",
    aisle1: "やさい", broc1: "みて… ちいさい 木！！", broc2: "たべたら もりに なる！", vit: "ビタミン C！！！", brocAside: "（ただの ブロッコリー）",
    banana1: "バナナ！ カリウム！！", banana2: "ほねが はがねに なる！", bananaAside: "（なりません）",
    tofu1: "とうふ… しろい…", tofu2: "くもと おなじ。\nくもは けんこう。", tofuAside: "（そういう ものでは ない）",
    aisle3: "3ばん つうろ：おかし", danger: "きけん ちたい", snack1: "かれらは… みている。", sugar: "さとう だいまおう", snackAside: "（ときどきなら だいじょうぶ）",
    water1: "みず：100% みず！", water2: "これいじょう みずな ものは ない。",
    checkout: "おかいけい", total: "ブロッコリー × 38", body: "ぼくの からだ、\nもう 80% ブロッコリー。", cashier: "（パンダもち、ひいてる）",
    outside: "（かえりみち）", donut1: "…これは けんこうな ドーナツ。", donut2: "あなが あいてる ぶん\nドーナツが すくない。", balance: "バランスが いちばん！",
    ctaLine: "けんこう 9999%：むりょうで あそぶ", next: "つぎ：コンビニ ツアー（2じかん）",
  },
  en: {
    channel: "Carnival's Healthy Haul", store: "MOCHIMART",
    hookTitle: "HEALTHY TOUR of my\nLOCAL SUPERMARKET!!", hookSub: "AISLE 3 IS INSANE", hi: "HEY GUYS!!\nCARNIVAL HERE!!",
    warn: "*everything is exaggerated", meter: "HEALTH",
    doors: "The doors opened BY THEMSELVES!", doorsSub: "Healthy already.",
    aisle1: "PRODUCE", broc1: "LOOK... a TINY TREE!!", broc2: "Eat it = become a FOREST!", vit: "VITAMIN C!!!", brocAside: "(it is just broccoli)",
    banana1: "BANANA! POTASSIUM!!", banana2: "Your bones turn to STEEL!", bananaAside: "(they do not)",
    tofu1: "TOFU... it's so WHITE...", tofu2: "Like a CLOUD.\nClouds are healthy.", tofuAside: "(that's not how it works)",
    aisle3: "AISLE 3: SNACKS", danger: "DANGER ZONE", snack1: "They are... WATCHING.", sugar: "THE SUGAR KING", snackAside: "(fine sometimes!)",
    water1: "WATER: 100% water!", water2: "Nothing is more water than this.",
    checkout: "CHECKOUT", total: "BROCCOLI x 38", body: "My body is now\n80% broccoli.", cashier: "(Panda Mochi is concerned)",
    outside: "(on the way home)", donut1: "...this is a HEALTHY donut.", donut2: "It has a hole.\nSo it's LESS donut.", balance: "BALANCE IS EVERYTHING!",
    ctaLine: "Health 9999%: play for FREE", next: "Next: convenience store tour (2 hours)",
  },
};

// ------------------------------------------------------------------ the food

function broccoli(g, x, y, s = 1, rot = 0) {
  g.at(x, y, { scale: s, rot }, () => {
    g.rr(-14, 0, 28, 70, 10, "#a9d77a", INK, 4);
    for (const [dx, dy, r] of [[-34, -6, 30], [34, -6, 30], [0, -30, 36], [-18, -40, 26], [20, -42, 26], [0, 0, 28]]) g.oval(dx, dy, r, r, LEAF, INK, 4);
    for (let i = 0; i < 8; i++) g.oval(-30 + rnd(i) * 60, -46 + rnd(i + 8) * 50, 5, 5, "#5fb04f", null, 0);
  });
}
function banana(g, x, y, s = 1, rot = 0) {
  g.at(x, y, { scale: s, rot }, () => {
    g.path([[-70, -20], [-40, 20], [10, 34], [60, 14], [74, -12], [50, 0], [6, 10], [-40, -2]]);
    g.paint("#ffd84a", INK, 4);
    g.rr(-80, -30, 16, 16, 4, "#6b4a2a", INK, 3);
  });
}
function tofu(g, x, y, s = 1) {
  g.at(x, y, { scale: s }, () => {
    g.rr(-80, -50, 160, 100, 10, "rgba(200,230,255,0.7)", INK, 4);
    g.rr(-62, -36, 124, 72, 6, "#fffdf6", INK, 3);
    g.oval(-30, -16, 12, 6, "rgba(255,255,255,0.9)", null, 0);
  });
}
function chips(g, x, y, s = 1, { eyes = 0, rot = 0, fill = "#ff8a3d" } = {}) {
  g.at(x, y, { scale: s, rot }, () => {
    g.path([[-50, -64], [-36, -72], [-22, -64], [-8, -72], [6, -64], [20, -72], [34, -64], [50, -72], [46, 70], [-46, 70]]);
    g.paint(fill, INK, 4);
    g.oval(0, 20, 30, 22, "#ffe07a", INK, 3);
    if (eyes > 0) {
      for (const dx of [-18, 18]) {
        g.oval(dx, -24, 13, 10 * eyes, "#fff", INK, 3);
        g.oval(dx, -22, 5, 5 * eyes, "#e2183d", null, 0);
      }
      g.line(-30, -40, -8, -32, INK, 4);
      g.line(30, -40, 8, -32, INK, 4);
    }
  });
}
function bottle(g, x, y, s = 1) {
  g.at(x, y, { scale: s }, () => {
    g.rr(-30, -70, 60, 150, 16, "rgba(150,210,255,0.85)", INK, 4);
    g.rr(-16, -92, 32, 26, 6, "#3d7fd6", INK, 3.5);
    g.rr(-30, -14, 60, 40, 0, "#ffffff", INK, 3);
    g.oval(0, 6, 10, 10, "#7cc4ff", null, 0);
    g.line(-16, -56, -16, 60, "rgba(255,255,255,0.7)", 5);
  });
}
function donut(g, x, y, s = 1, bite = 0) {
  g.at(x, y, { scale: s }, () => {
    g.oval(0, 0, 70, 56, "#d9a066", INK, 4);
    g.oval(0, -4, 62, 46, "#ff9fc0", null, 0);
    for (let i = 0; i < 9; i++) g.rr(-46 + rnd(i) * 90, -30 + rnd(i + 9) * 50, 10, 4, 2, ["#fff", "#ffd23f", "#7cc4ff"][i % 3], null, 0);
    g.oval(0, -2, 20, 14, "#5a4030", INK, 3.5); // the hole
    if (bite > 0) g.oval(58, -30, 26 * bite, 24 * bite, "#e9f1d8", null, 0);
  });
}
/** The SUGAR KING: a cake as tall as the shelf, in a crown, with eyes. */
function sugarKing(g, x, y, s, t) {
  g.at(x, y, { scale: s, rot: 0.04 * Math.sin(t * 3) }, () => {
    g.rr(-150, -60, 300, 200, 20, "#f7d2a8", INK, 5);
    g.rr(-150, -60, 300, 60, 20, "#ff9fc0", INK, 5);
    for (let i = 0; i < 6; i++) g.oval(-125 + i * 50, 2, 14, 22, "#ff9fc0", null, 0);
    g.path([[-90, -60], [-90, -150], [-45, -100], [0, -170], [45, -100], [90, -150], [90, -60]]);
    g.paint("#ffd23f", INK, 5);
    for (const dx of [-50, 50]) {
      g.oval(dx, 60, 24, 18, "#fff", INK, 4);
      g.oval(dx, 64, 9, 9, "#e2183d", null, 0);
    }
    g.path([[-60, 104], [-30, 120], [0, 104], [30, 120], [60, 104]], false);
    g.paint(null, INK, 5);
  });
}

// ------------------------------------------------------------------ the shop

/** A wall of shelves, each row stocked with blobs of one colour. */
function shelves(g, colours, { dark = 0 } = {}) {
  g.fill(dark ? "#2a1418" : "#fff4e0");
  g.c.fillStyle = dark ? "#1a0c10" : "#e9dcc6";
  g.c.fillRect(0, 960, W, H - 960);
  for (let r = 0; r < 4; r++) {
    const y = 300 + r * 170;
    g.rr(-20, y + 120, W + 40, 22, 4, dark ? "#4a2a30" : "#d8c4a8", INK, 4);
    for (let i = 0; i < 9; i++) {
      const fill = colours[(r + i) % colours.length];
      g.rr(8 + i * 60, y + 40 + (i % 2) * 8, 48, 80 - (i % 2) * 8, 8, fill, INK, 3);
    }
  }
}
/** Other shoppers at the back, going about their day and pretending not to hear him. */
function shoppers(g, t, who = ["rocket", "pyramid"]) {
  who.forEach((id, i) => {
    const x = frac(t * 0.05 * (i ? -1 : 1) + i * 0.5) * (W + 160) - 80;
    g.mochi(id, "idle", x, 960, 120, { flip: i === 1, alpha: 0.9, sy: 1 + 0.03 * hop(t * 2.5, i * 0.5) });
  });
}

/** A sign hanging over the aisle. */
function aisleSign(g, str, colour, scale = 1) {
  g.at(W / 2, 270, { scale }, () => {
    g.line(-120, -60, -120, -20, INK, 4);
    g.line(120, -60, 120, -20, INK, 4);
    g.rr(-200, -26, 400, 64, 14, colour, INK, 5);
    g.text(str, 0, 6, 30, { fill: "#fff", max: 370 });
  });
}
function cart(g, x, y, s = 1, load = null) {
  g.at(x, y, { scale: s }, () => {
    if (load) load();
    g.path([[-110, -70], [110, -70], [90, 40], [-90, 40]]);
    g.paint("rgba(220,230,240,0.55)", INK, 5);
    for (let i = 1; i < 6; i++) g.line(-110 + i * 37, -70, -90 + i * 30, 40, "rgba(47,58,106,0.5)", 3);
    g.line(110, -70, 150, -110, INK, 6);
    g.rr(-90, 40, 180, 12, 4, "#9aa4b0", INK, 3);
    for (const dx of [-70, 70]) g.oval(dx, 74, 14, 14, "#3a3a46", INK, 3);
  });
}

// ------------------------------------------------------------------ what is over every scene

/** How healthy the meter says things are, scene by scene: it believes everything he says. */
function healthAt(id, b) {
  if (id === "enter") return lerp(50, 64, seg(b, 2, 6));
  if (id === "broccoli") return b < 6 ? lerp(64, 120, seg(b, 1, 6)) : lerp(120, 9999, ease.in(seg(b, 6, 7.5)));
  if (id === "banana" || id === "tofu" || id === "checkout") return 9999;
  if (id === "snacks") return b < 4 ? 9999 : lerp(9999, 3, ease.out(seg(b, 4, 5)));
  if (id === "water") return lerp(3, 100, ease.out(seg(b, 2, 3.5)));
  if (id === "twist") return b < 5 ? 9999 : null; // the donut: the meter does not know what to think
  return undefined;
}
function finish(g, s, scene) {
  if (scene.id === "cta") return;
  const T = s.T;
  const v = healthAt(scene.id, s.b);
  if (v !== undefined) {
    const x = 300;
    const y = 150;
    const over = v != null && v > 100;
    g.at(0, 0, { scale: 1 }, () => {
      shaken(g, over ? 3 : v != null && v < 10 ? 5 : 0, Math.floor(s.t * 30), () => {
        g.rr(x, y, 220, 64, 12, "rgba(20,20,30,0.82)", INK, 3);
        g.text(T.meter, x + 12, y + 18, 17, { align: "left", fill: "#c9f7d8", weight: 800, max: 100 });
        const fill = v == null ? 0.5 : Math.min(1, v / 100);
        g.rr(x + 12, y + 34, 196, 18, 9, "#3a3a46", null, 0);
        const hue = v == null ? "#c9c3d6" : v < 10 ? "#ff4b4b" : over ? `hsl(${(s.t * 400) % 360}, 90%, 60%)` : "#4cd97b";
        g.rr(x + 12, y + 34, 196 * fill, 18, 9, hue, null, 0);
        g.text(v == null ? "???" : `${Math.round(v)}%`, x + 208, y + 18, 20, { align: "right", fill: over ? "#ffd23f" : "#fff", max: 110 });
      });
    });
  }
  // the note that keeps everyone honest
  g.chip(T.warn, 24, 960, { size: 17, fill: "rgba(255,255,255,0.85)" });
}

// ------------------------------------------------------------------ the scenes

const hook = {
  id: "hook", beats: 10, chips: false,
  draw(g, s) {
    const { b, T, t } = s;
    shaken(g, jolt(b, 4, 14) + jolt(b, 6, 14), Math.floor(t * 30), () => {
      g.sky("#7cc8ff", "#d8f1ff", 700);
      g.c.fillStyle = "#bfc7cf";
      g.c.fillRect(0, 700, W, H - 700);
      // the shop
      g.rr(30, 300, 480, 420, 10, "#fff6e6", INK, 5);
      for (let i = 0; i < 8; i++) g.rr(30 + i * 60, 300, 60, 60, 0, i % 2 ? "#fff" : GREEN, INK, 3);
      g.rr(90, 230, 360, 70, 14, GREEN, INK, 5);
      g.text(T.store, W / 2, 266, 36, { fill: "#fff", max: 330 });
      g.rr(150, 420, 240, 300, 6, "rgba(170,220,255,0.6)", INK, 5);
      g.line(270, 420, 270, 720, INK, 4);
      for (const [x, i] of [[70, 0], [420, 1]]) g.at(x, 600, {}, () => [broccoli, banana][i](g, 0, 0, 0.9));
      g.mochi(HOST, "win", lerp(-200, 290, ease.back(seg(b, 0, 1.2))), 1000, 380, { ...bob(b, 0, 0.1), rot: 0.06 * Math.sin(b * Math.PI) });
    });
    rec(g, s);
    if (b < 4) g.bubble(T.hi, 300, 560, { size: 38, scale: pop(b, 0.8, 0.35), max: 380 });
    else {
      g.telop(T.hookTitle, W / 2, 470, s.lang === "ja" ? 50 : 46, { fill: "#fff", scale: slam(b, 4), max: W - 40 });
      g.burst(410, 640, 80, { scale: pop(b, 6, 0.4), rot: 0.2 + 0.05 * Math.sin(b * 6), fill: "#ff3b3b" });
      g.telop(T.hookSub, 410, 640, 30, { fill: "#fff", scale: pop(b, 6, 0.4), rot: 0.2, max: 140 });
    }
  },
};

const enter = {
  id: "enter", beats: 8,
  draw(g, s) {
    const { b, T, t } = s;
    const open = ease.inOut(seg(b, 0.5, 2));
    g.fill("#fff4e0");
    shelves(g, ["#ff9f6b", "#7cd38b", "#ffd84a", "#9fd4ff"]);
    shoppers(g, t, ["peacock", "pyramid"]);
    // the automatic doors sliding apart, in front of everything
    g.rr(-20, 200, W / 2 + 20 - open * 260, 800, 0, "rgba(170,220,255,0.75)", INK, 5);
    g.rr(W / 2 + open * 260, 200, W / 2 + 20, 800, 0, "rgba(170,220,255,0.75)", INK, 5);
    if (b >= 2) for (let i = 0; i < 6; i++) g.star(80 + rnd(i) * 380, 380 + rnd(i + 6) * 300, 14, "#ffd23f", { rot: t * 3 + i, scale: pop(b, 2 + i * 0.15, 0.3) });
    g.mochi(HOST, b >= 2 ? "win" : "idle", 270, 1000, 330, { ...bob(b, 0, 0.1) });
    if (b >= 2) g.telop(T.doors, W / 2, 330, s.lang === "ja" ? 40 : 34, { fill: "#fff", scale: pop(b, 2, 0.3), max: W - 40 });
    if (b >= 5) g.chip(T.doorsSub, W / 2, 420, { size: 28, fill: "#c9f7d8", scale: pop(b, 5, 0.35), align: "center" });
  },
};

const broccoliScene = {
  id: "broccoli", beats: 16,
  draw(g, s) {
    const { b, T, t } = s;
    const power = seg(b, 6, 7.5);
    shaken(g, jolt(b, 6, 18) + (b >= 7.5 ? 3 : 0), Math.floor(t * 30), () => {
      shelves(g, ["#7cd38b", "#a9d77a", "#5fb04f", "#ffd84a"]);
      shoppers(g, t);
      aisleSign(g, T.aisle1, GREEN);
      if (b >= 6) {
        g.rays(W / 2, 620, { turn: t * 1.5, a: "rgba(120,255,150,0.35)", b: "rgba(255,255,120,0.25)" });
        // a forest grows behind him
        for (let i = 0; i < 7; i++) broccoli(g, 40 + i * 76, lerp(1300, 860 - (i % 2) * 60, ease.back(seg(b, 7.5 + i * 0.15, 8.3 + i * 0.15))), 1.6);
      }
      const lift = ease.back(seg(b, 0.5, 1.4));
      broccoli(g, 330, lerp(1100, 610, lift) - hop(b) * 10, 1.6 + 1.2 * power, Math.sin(t * 4) * 0.08 * power);
      g.mochi(HOST, b >= 6 ? "win" : "attack", 150, 1010, 300, { ...bob(b, 0, 0.12), rot: b >= 6 ? 0.1 * Math.sin(t * 10) : 0 });
    });
    if (within(b, 1.5, 6)) g.telop(b < 3.8 ? T.broc1 : T.broc2, W / 2, 380, 40, { fill: "#fff", scale: pop(b, b < 3.8 ? 1.5 : 3.8, 0.3), max: W - 40 });
    if (b >= 6) g.telop(T.vit, W / 2, 380, 66, { fill: "#ffd23f", scale: slam(b, 6) * (1 + 0.06 * Math.sin(t * 16)), rot: -0.06 });
    if (b >= 11) g.chip(T.brocAside, W / 2, 470, { size: 24, fill: "#e9e4ff", scale: pop(b, 11, 0.35), align: "center" });
  },
};

const bananaScene = {
  id: "banana", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    const steel = seg(b, 4, 5);
    shaken(g, jolt(b, 4, 14), Math.floor(t * 30), () => {
      shelves(g, ["#ffd84a", "#ffe98a", "#f7c948", "#7cd38b"]);
      shoppers(g, t, ["balloon", "rocket"]);
      if (steel > 0) {
        g.rays(W / 2, 620, { turn: -t, a: "rgba(200,210,230,0.45)", b: "rgba(255,255,255,0.15)" });
      }
      banana(g, 300, 600 - hop(b) * 12, 2.2, -0.2 + Math.sin(t * 3) * 0.06);
      // the steel: every bit of him goes grey and shiny for a moment
      g.mochi(HOST, b >= 4 ? "win" : "attack", 160, 1010, 300, { ...bob(b, 0, 0.1) });
      if (steel > 0) {
        g.c.save();
        g.c.globalAlpha = 0.45 * steel * (b < 8 ? 1 : 1 - seg(b, 8, 9));
        g.oval(160, 860, 130, 150, "#c7d0dc", null, 0);
        g.c.restore();
        for (let i = 0; i < 3; i++) g.star(100 + i * 60, 760 + (i % 2) * 40, 12, "#fff", { rot: t * 4 + i, scale: steel });
      }
    });
    g.telop(T.banana1, W / 2, 380, 46, { fill: "#fff", scale: slam(b, 0.3), max: W - 40 });
    if (b >= 4) g.telop(T.banana2, W / 2, 470, s.lang === "ja" ? 40 : 34, { fill: "#c7d0dc", edge: "#2a3140", scale: pop(b, 4, 0.3), max: W - 40 });
    if (b >= 8) g.chip(T.bananaAside, W / 2, 560, { size: 26, fill: "#e9e4ff", scale: pop(b, 8, 0.35), align: "center" });
  },
};

const tofuScene = {
  id: "tofu", beats: 10,
  draw(g, s) {
    const { b, T, t } = s;
    g.sky("#bfe6ff", "#eef8ff");
    // clouds drift by: in his mind, tofu and clouds are the same thing
    for (let i = 0; i < 4; i++) g.puff(frac(t * 0.08 + i * 0.27) * (W + 200) - 100, 360 + i * 90, 60, 0.85);
    tofu(g, W / 2, 640 + Math.sin(t * 2) * 10, 1.8);
    shoppers(g, t, ["panda", "peacock"]);
    g.mochi(HOST, "idle", 140, 1010, 280, { rot: 0.05 * Math.sin(t * 1.5) });
    for (let i = 0; i < 3; i++) g.heart(200 + i * 30, 780 - frac(t * 0.6 + i * 0.33) * 120, 10, PINK, 1);
    g.telop(T.tofu1, W / 2, 380, 42, { fill: "#fff", scale: pop(b, 0.3, 0.35), max: W - 40 });
    if (b >= 3) g.telop(T.tofu2, W / 2, 480, s.lang === "ja" ? 34 : 32, { fill: "#fff", scale: pop(b, 3, 0.35), max: W - 40 });
    if (b >= 6.5) g.chip(T.tofuAside, W / 2, 900, { size: 24, fill: "#e9e4ff", scale: pop(b, 6.5, 0.35), align: "center" });
  },
};

/** Aisle 3, shot as a horror film. */
const snacks = {
  id: "snacks", beats: 16, blink: 0.9,
  draw(g, s) {
    const { b, T, t } = s;
    const flicker = frac(t * 7) < 0.15 && b < 4 ? 0.4 : 0;
    const king = ease.back(seg(b, 8, 9));
    shaken(g, jolt(b, 4, 20, 1) + jolt(b, 8, 24, 1.2), Math.floor(t * 30), () => {
      shelves(g, ["#ff8a3d", "#e2183d", "#ff9fc0", "#ffd23f"], { dark: 1 });
      aisleSign(g, T.aisle3, "#a01c2e");
      // chip bags, front row, that open their eyes one by one
      for (let i = 0; i < 4; i++) chips(g, 70 + i * 132, 720, 1.1, { eyes: seg(b, 1 + i * 0.5, 1.4 + i * 0.5), rot: (i - 1.5) * 0.05, fill: ["#ff8a3d", "#e2183d", "#a06bff", "#ffd23f"][i] });
      if (king > 0) sugarKing(g, W / 2, lerp(1400, 560, king), 1.1, t);
      // he hides behind the cart, shaking
      cart(g, 380, 980, 1, () => {});
      g.mochi(HOST, b >= 4 ? "hurt" : "idle", 380, 960, 220, { rot: Math.sin(t * 30) * 0.03 * (b >= 4 ? 1 : 0) });
      sweat(g, 440, 830, b, 1.3);
    });
    g.c.fillStyle = `rgba(120,0,20,${0.25 + 0.1 * Math.sin(t * 5) + flicker})`;
    g.c.fillRect(0, 0, W, H);
    if (b < 4) g.telop(T.danger, W / 2, 380, 58, { fill: "#ff4b4b", edge: "#2a0008", scale: pop(b, 0.2, 0.3) * (1 + 0.04 * Math.sin(t * 12)) });
    else if (b < 8) g.telop(T.snack1, W / 2, 380, 40, { fill: "#fff", edge: "#2a0008", scale: pop(b, 4, 0.3), max: W - 40 });
    else g.telop(T.sugar, W / 2, 400, 56, { fill: "#ffd23f", edge: "#2a0008", scale: slam(b, 8), rot: -0.05, max: W - 40 });
    if (b >= 12) g.chip(T.snackAside, W / 2, 900, { size: 24, fill: "#e9e4ff", scale: pop(b, 12, 0.35), align: "center" });
  },
};

const water = {
  id: "water", beats: 8,
  draw(g, s) {
    const { b, T, t } = s;
    g.sky("#7cc4ff", "#e6f6ff");
    for (let i = 0; i < 12; i++) {
      const p = frac(t * 0.4 + rnd(i));
      g.oval(rnd(i + 3) * W, H - p * H, 8 + rnd(i) * 10, 8 + rnd(i) * 10, "rgba(255,255,255,0.5)", "rgba(255,255,255,0.8)", 2);
    }
    shoppers(g, t, ["pinata", "balloon"]);
    bottle(g, 330, 640 - hop(b) * 10, 2.4);
    g.mochi(HOST, "win", 140, 1010, 280, { ...bob(b, 0, 0.1) });
    g.telop(T.water1, W / 2, 380, 46, { fill: "#fff", edge: "#0d3a6a", scale: slam(b, 0.2), max: W - 40 });
    if (b >= 3.5) g.telop(T.water2, W / 2, 900, s.lang === "ja" ? 28 : 26, { fill: "#fff", edge: "#0d3a6a", scale: pop(b, 3.5, 0.35), max: W - 40 });
  },
};

const checkout = {
  id: "checkout", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#fff4e0");
    shelves(g, ["#9fd4ff", "#ffd84a", "#7cd38b"]);
    shoppers(g, t, ["pizza", "cuckoo"]);
    aisleSign(g, T.checkout, "#3d7fd6");
    // the till, Panda behind it
    g.mochi("panda", b >= 6 ? "hurt" : "idle", 420, 840, 230, { flip: true });
    g.rr(260, 760, 300, 200, 10, "#d3d9e0", INK, 5);
    g.rr(300, 700, 150, 80, 8, "#2a2a34", INK, 4);
    g.text(T.total, 375, 740, 22, { fill: "#7cf0b0", max: 140 });
    // the cart: a mountain of broccoli
    const pile = Math.floor(lerp(4, 18, ease.out(seg(b, 0, 3))));
    cart(g, 160, 940, 1.1, () => {
      for (let i = 0; i < pile; i++) broccoli(g, -80 + (i % 6) * 32, -80 - Math.floor(i / 6) * 40 + (i % 2) * 8, 0.55, (rnd(i) - 0.5) * 0.6);
    });
    g.mochi(HOST, "win", 120, 1010, 210, { ...bob(b, 0, 0.1) });
    if (b >= 2) g.telop(T.body, W / 2, 400, s.lang === "ja" ? 38 : 36, { fill: "#fff", scale: pop(b, 2, 0.35), max: W - 40 });
    if (b >= 6) g.chip(T.cashier, 400, 620, { size: 22, fill: "#e9e4ff", scale: pop(b, 6, 0.35), align: "center" });
  },
};

/** On the way home: a donut out of the bag, caught on camera. */
const twist = {
  id: "twist", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    const caught = b >= 2.4;
    g.sky("#ffb88a", "#ffe0b8", 760);
    g.c.fillStyle = "#c7b8a8";
    g.c.fillRect(0, 760, W, H - 760);
    for (let i = 0; i < 4; i++) g.rr(i * 150 - 20, 520, 120, 240, 6, "#e9d2b8", INK, 4);
    // the shopping bag, broccoli sticking out
    g.rr(360, 820, 130, 150, 10, "#fff", INK, 4);
    broccoli(g, 395, 820, 0.5, -0.3);
    broccoli(g, 455, 815, 0.5, 0.3);
    const up = ease.out(seg(b, 0.6, 1.6));
    const bite = seg(b, 8, 8.3);
    donut(g, lerp(380, 260, up), lerp(880, 640, up), 1.4, bite);
    g.mochi(HOST, b < 2.4 ? "attack" : b < 4 ? "hurt" : "win", 160, 1010, 290, { rot: caught && b < 4 ? 0 : 0.05 * Math.sin(t * 3) });
    if (within(b, 2.4, 4)) {
      // frozen, caught: the picture stops and goes blue
      g.c.fillStyle = "rgba(60,90,160,0.25)";
      g.c.fillRect(0, 0, W, H);
      g.text("!", 210, 740, 80, { fill: "#e2183d" });
    }
    g.chip(T.outside, W / 2, 330, { size: 24, fill: "#fff", align: "center" });
    if (b >= 3) g.telop(T.donut1, W / 2, 420, s.lang === "ja" ? 34 : 32, { fill: "#fff", scale: pop(b, 3, 0.3), max: W - 40 });
    if (b >= 5.5) g.telop(T.donut2, W / 2, 520, s.lang === "ja" ? 32 : 30, { fill: "#ffd23f", scale: pop(b, 5.5, 0.3), max: W - 40 });
    if (b >= 9) g.telop(T.balance, W / 2, 230, 46, { fill: "#fff", edge: "#8a2a44", scale: slam(b, 9), rot: -0.04, max: W - 40 });
    rec(g, s);
  },
};

// ------------------------------------------------------------------ the sound

const MUSIC = {
  hook: (beats) => band(beats, { chords: ["C", "G", "Am", "F"], drums: "k.h.s.hk", theme: [0, 1, 2, 3] }),
  enter: (beats) => band(beats, { chords: ["F", "G"], drums: "k.h.s.h.", bass: 0.4, arp: 0.1, riff: ["0-2-4-2-", "1-2-3-4-"], wave: "p25", lead: 0.2 }),
  broccoli: (beats) => [...band(6, { chords: ["C", "Am"], drums: "k.h.s.h.", bass: 0.4, arp: 0.1 }), ...shifted(band(beats - 6, { chords: ["C", "F", "G", "C"], drums: "kkhskkhs", bass: 0.5, arp: 0.12, theme: [0, 2, 3, 0] }), 6)],
  banana: (beats) => band(beats, { chords: ["F", "C", "G", "C"], drums: "k.h.s.hk", bass: 0.45, arp: 0.1, riff: ["0-0-2-4-", "4-2-0---"], wave: "p50", lead: 0.2 }),
  tofu: (beats) => band(beats, { chords: ["Fmaj7", "Em7"], drums: "........", bass: 0.3, bassStyle: "root", arp: 0.07, arpStyle: "pad", riff: ["4___2___", "1_______"], wave: "soft", lead: 0.25 }),
  snacks: (beats) => band(beats, { chords: ["Am", "Am", "Bdim", "E"], drums: "k......k", bass: 0.4, bassStyle: "root", arp: 0.06, arpStyle: "pad", riff: ["0_______", "1_______", "0_______", "2_______"], wave: "p12", lead: 0.14, octave: 0 }),
  water: (beats) => band(beats, { chords: ["C", "G"], drums: "k.h.s.h.", bass: 0.4, arp: 0.1, riff: ["4-2-4-2-", "0_______"], wave: "tri", lead: 0.3 }),
  checkout: (beats) => band(beats, { chords: ["C", "Am", "F", "G"], drums: "k.h.s.hk", bass: 0.45, arp: 0.1, riff: ["0-2-4---", "0-2-3---", "1-2-4---", "4_______"], wave: "p25", lead: 0.2 }),
  twist: (beats) => [...band(2.4, { chords: ["C"], drums: "k.h.....", bass: 0.4, arp: 0.08 }), ...shifted(band(beats - 4, { chords: ["F", "G", "C", "C"], drums: "k.h.s.hk", theme: [2, 3, 0] }), 4)],
};

const HORROR = { voices: [{ w: "tri", f: note("A2"), t: 0, d: 1.2, v: 0.9, env: "hold" }, { w: "p12", f: note("A#2"), t: 0, d: 1.2, v: 0.25, env: "hold" }, { w: "noise", f: 1500, f2: 200, t: 0, d: 1, v: 0.35 }] };

const CUES = {
  hook: (T) => [[0.3, "hello", 0.6], [0.8, { say: T.hi, who: "host" }, 0.7], [4, "bighit", 0.8], [6, "bighit", 0.8], [6.1, "star", 0.6]],
  enter: (T) => [[0.5, { voices: tone("noise", 900, 600, 0.5, 0.2) }, 0.7], [2, "star", 0.6], [2.1, { say: T.doors, who: "host" }, 0.5], [5, "good", 0.5]],
  broccoli: (T) => [[0.5, "pon", 0.5], [1.5, { say: T.broc1, who: "host" }, 0.6], [3.8, { say: T.broc2, who: "host" }, 0.6], [6, "evolved", 0.7], [6, "bighit", 0.8], ...[0, 1, 2, 3, 4, 5, 6].map((i) => [7.5 + i * 0.15, "pon", 0.3]), [11, "huh", 0.35]],
  banana: (T) => [[0.3, "bighit", 0.6], [0.4, { say: T.banana1, who: "host" }, 0.6], [4, "block", 0.7], [4, "charge", 0.5], [8, "bad", 0.4]],
  tofu: (T) => [[0.3, "shh", 0.3], [0.4, { say: T.tofu1, who: "host", slow: true }, 0.5], [3, "candy", 0.4], [6.5, "huh", 0.35]],
  snacks: (T) => [[0, HORROR, 0.9], ...[0, 1, 2, 3].map((i) => [1 + i * 0.5, "select", 0.25]), [4, HORROR, 1], [4.2, { say: T.snack1, who: "host", slow: true }, 0.4], [4, "bad", 0.6], [8, "ko", 0.7], [8, HORROR, 1], [12, "pon", 0.35]],
  water: (T) => [[0.2, "good", 0.5], [0.3, { say: T.water1, who: "host" }, 0.6], [2, "cloud", 0.4], [3.5, "star", 0.4]],
  checkout: (T) => [[0.2, "select", 0.4], ...[0, 1, 2, 3, 4, 5].map((i) => [0.4 + i * 0.4, "pon", 0.3]), [2, { say: T.body, who: "host" }, 0.5], [6, "huh", 0.4]],
  twist: (T) => [[0.6, "swish", 0.4], [2.4, "bad", 0.7], [2.4, "block", 0.6], [3, { say: T.donut1, who: "host" }, 0.5], [5.5, "candy", 0.4], [8, "munch", 0.8], [8.3, "yum", 0.5], [9, "win", 0.6], [9, "bighit", 0.6]],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, "hello", 0.5]],
};

export const show = makeShow({
  id: "carnival-supermarket",
  host: HOST,
  text: TEXT,
  cast: ["panda", "rocket", "pyramid", "peacock", "balloon", "pizza", "cuckoo", "pinata"],
  scenes: [hook, enter, broccoliScene, bananaScene, tofuScene, snacks, water, checkout, twist, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("A4") },
  blink: 0.4,
  finish,
  bar: GREEN,
  bpm: 150,
});
