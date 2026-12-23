// 「マンションポエムに おどらされて」 (Dancing to the Apartment Poem), on Mushroom Mochi's own channel. In Japan the
// advertisement for a block of flats is, for some reason, a poem (マンションポエム). Mushroom Mochi, the forest's estate
// agent, has one tower to sell, and every poem SELLS it: a glossy page, the building's name, one selling point, one grand
// verse. Then comes the visit, and the verse turns out to be true to the letter, in the worst way: "you will never return
// to the ground" (there is no lift), "a murmuring stream, right by your pillow" (the roof leaks), "nothing stands between
// you and nature" (there is no wall). Hedgehog Mochi asks the plain question; "Exactly as advertised," says Mushroom; and
// the buyers, who want to be seen living somewhere splendid, dance and buy (おどらされる: to be made to dance, to be taken
// in): Sunflower, then Toro as well, then Peacock, who wants two. "One home in the world, for the one who is chosen" has
// three chosen ones, and the shining tower falls flat: it was a painted board with a one-room log behind it. Then somebody
// asks Hedgehog about its own home. "It's one room. It's small. ...I love it." Nobody says a word. "...That would sell,"
// says Mushroom, and it does: the plain truth is the best advertisement of all.
// Pace: a verse has four seconds, no music under the visit until they dance, and a silence after what Hedgehog says.
// The English version keeps the Japanese verse on the page, in gold, over its English: that the ads really look like that
// is half of the joke. Nobody is lied to and nobody loses anything. The poems, the building and its name are the game's own.
// 120 BPM, 104 beats (52 s), then the card. The scene's other pieces: the map spot `mushroom` (the show home), the lesson
// `home-ads`, the badge praise-writer, and three posts on もちグラム.
//   node scripts/make-show-video.mjs mansion-poem ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, bob, within, shaken, jolt, sweat, ctaScene, band, tone, shifted, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "mushroom"; // writes the ads, and never raises its voice
const FOLLOWER = "sunflower"; // the first to buy: turns to whatever is brightest
const TASTE = "sushi"; // buys whatever sounds expensive
const BUYER = "peacock"; // anything limited: it takes two
const ASKER = "hedgehog"; // "It's just a leak, isn't it?"
const STAIRS = 312;
const ADS = ["sky", "water", "nature", "one"];
const GOLD = "#f3d27a", NIGHT = "#15131f", WOOD = "#c79a6b", MOSS = "#8fd19e";

const TEXT = {
  ja: {
    channel: "キノコ不動産", sign: "新築 マンション", name: "ザ・キノコ タワー", logName: "ザ・キノコ 丸太", hook1: "マンションの 広告、", hook2: "なぜか ポエム。", title1: "マンションポエムに", title2: "おどらされて",
    skyHead: "最上階", sky: "天空に、くらす。\nもう 地上には、\nもどれない。", skyAsk: "それ… エレベーターが\nない だけ では？", skyWow: "もう 帰れない！\nすてき！",
    waterHead: "水の ある くらし", water: "小川の 音を、\nきみの\nまくらもとに。", waterAsk: "それ…\n雨もり では？", waterWow: "まくらに 小川！\nすてき！",
    natureHead: "緑に つつまれて", nature: "自然と、きみ。\nその 間には、\n何も ない。", natureAsk: "それ… かべが\nない だけ では？", natureWow: "自然が 近い！\nすてき！",
    oneHead: "限定 1部屋", one: "世界に、一つ。\nえらばれた\nきみの ために。",
    asAd: "広告の とおり です。", buy: "買います！", two: "2つ ください！", me: "えらばれたのは\nわたし！",
    fall: "ぱたん。", oneAsk: "それ…\n丸太 では？", stairs: "312だん 目", tears: "…………。",
    yours: "…きみの 家は？", home1: "1部屋です。", home2: "せまいです。", home3: "…大好きです。", sells: "…売れる。",
    plainHead: "新しい 広告", plain: "せまい。\n大好き。", sold: "完売", squeezed: "せまい！ 大好き！",
    ctaLine: "ぼくの 家は きみの スマホ：むりょうで あそぶ", next: "つぎ：犬小屋を ポエムに",
  },
  en: {
    channel: "Mushroom Homes", sign: "新築 マンション", name: "THE KINOKO TOWER", logName: "THE KINOKO LOG", hook1: "In Japan, apartment ads", hook2: "ARE POEMS.", title1: "DANCING TO THE", title2: "APARTMENT POEM",
    skyHead: "THE TOP FLOOR", sky: "Live in the sky.\nYou will never return\nto the ground.", skyAsk: "So... there's\nno elevator?", skyWow: "I can never go home!\nGORGEOUS!",
    waterHead: "LIVING WITH WATER", water: "A murmuring stream,\nright by your pillow.", waterAsk: "So...\nit leaks?", waterWow: "A stream in my bed!\nGORGEOUS!",
    natureHead: "SURROUNDED BY NATURE", nature: "Nature, and you.\nNothing stands between.", natureAsk: "So... there's\nno wall?", natureWow: "So close to nature!\nGORGEOUS!",
    oneHead: "ONLY ONE RESIDENCE", one: "One home in the world,\nfor the one\nwho is chosen.",
    asAd: "Exactly as advertised.", buy: "SOLD!", two: "I'll take TWO!", me: "The chosen one\nis ME!",
    fall: "flop.", oneAsk: "So...\nit's a log?", stairs: "stair no. 312", tears: ".........",
    yours: "...What's your\nhome like?", home1: "It's one room.", home2: "It's small.", home3: "...I love it.", sells: "...That would sell.",
    plainHead: "A NEW AD", plain: "It's small.\nI love it.", sold: "SOLD OUT", squeezed: "It's small! I love it!",
    ctaLine: "My home is your phone. Play FREE", next: "Next: a poem for a doghouse",
  },
};

// ------------------------------------------------------------------ words

const SERIF = "'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', Georgia, serif";
/** Verse as a brochure sets it, in gold, down the page from the right, a line at a time; `b` beats since it began. */
function verse(g, str, b, { x = W / 2, top = 210, size = 58, step = 0.5 } = {}) {
  const c = g.c;
  const lines = String(str).split("\n");
  c.save();
  c.fillStyle = GOLD;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.shadowColor = "rgba(243,210,122,0.6)";
  c.shadowBlur = 18;
  c.font = `700 ${size}px ${SERIF}`;
  lines.forEach((line, i) => {
    c.globalAlpha = seg(b, 0.1 + i * step, 0.5 + i * step);
    const px = x + ((lines.length - 1) / 2 - i) * size * 1.75;
    let py = top + i * size * 0.8;
    for (const ch of line) {
      if (ch === " ") { py += size * 0.22; continue; }
      const mark = ch === "、" || ch === "。";
      c.fillText(ch, px + (mark ? size * 0.6 : 0), py - (mark ? size * 0.52 : 0));
      py += mark ? size * 0.5 : size * 1.04;
    }
  });
  c.restore();
}
/** The same verse in English, said with a straight face, under the Japanese one. */
function gloss(g, str, b, y = 668) {
  const c = g.c;
  const lines = String(str).split("\n");
  let size = 40;
  c.save();
  c.fillStyle = "#fffaf0";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `700 ${size}px ${SERIF}`;
  size *= Math.min(1, (W - 50) / Math.max(...lines.map((line) => c.measureText(line).width)));
  c.font = `700 ${size}px ${SERIF}`;
  lines.forEach((line, i) => { c.globalAlpha = seg(b, 0.3 + i * 0.5, 0.7 + i * 0.5); c.fillText(line, W / 2, y + (i - (lines.length - 1) / 2) * size * 1.35); });
  c.restore();
}
const say = (g, str, x, y, b, from, to, opts = {}) => within(b, from, to) && g.bubble(str, x, y, { size: 30, max: 300, ...opts, scale: pop(b, from, 0.3) });

// ------------------------------------------------------------------ the dance

/** One who has been taken in. `much` 0…1 is how far gone; the steps are the same in both countries. */
function dancer(g, id, x, y, h, b, much, { k = 0, wear = null, pose = null, rot = 0 } = {}) {
  const p = b + k;
  const side = Math.sin(p * Math.PI); // a step to each side, over two beats
  const up = Math.abs(Math.sin(p * Math.PI)) * 46 * much;
  g.mochi(id, pose ?? (much > 0.2 && frac(p) < 0.6 ? "win" : "idle"), x + side * 30 * much, y - up, h, {
    ...bob(p, 0, 0.05 + 0.13 * much), rot: rot + side * 0.24 * much, flip: Math.floor(p / 2) % 2 === 1, wear,
  });
}

// ------------------------------------------------------------------ the building

/** The tower of the advertisement: glass, balconies, light. Its foot is at (x, y). `flat` 0…1: how far it has fallen. */
function tower(g, x, y, wide, tall, { t = 0, sign = "", night = false, flat = 0 } = {}) {
  if (flat >= 1) return;
  g.at(x, y, { sy: 1 - flat, sx: 1 + flat * 0.12 }, () => {
    g.rr(-wide / 2, -tall, wide, tall, 10, night ? "#33405f" : "#dff0fb", INK, 5);
    g.rr(-wide * 0.34, -tall - 26, wide * 0.68, 30, 6, night ? "#465680" : "#bfe0f5", INK, 5);
    const rows = Math.floor((tall - 60) / 46), cols = 4, cell = (wide - 24) / cols;
    for (let row = 0; row < rows; row++) {
      for (let i = 0; i < cols; i++) {
        const lit = night && rnd(row * 7 + i) > 0.35;
        g.rr(-wide / 2 + 12 + i * cell + 3, -tall + 18 + row * 46, cell - 6, 25, 3, night ? (lit ? "#ffe08a" : "#26304a") : "#8fcdf0", null, 0);
      }
      g.line(-wide / 2 + 8, -tall + 49 + row * 46, wide / 2 - 8, -tall + 49 + row * 46, night ? "#56678f" : "#fffdf6", 7);
    }
    if (!night) { const p = frac(t * 0.45) * 2 - 0.5; g.c.save(); g.c.beginPath(); g.c.rect(-wide / 2 + 4, -tall + 4, wide - 8, tall - 8); g.c.clip(); g.path([[-wide + p * wide * 2, 0], [-wide + p * wide * 2 + 50, 0], [-wide * 0.6 + p * wide * 2 + 50, -tall], [-wide * 0.6 + p * wide * 2, -tall]]); g.paint("rgba(255,255,255,0.45)", null, 0); g.c.restore(); }
    g.rr(-wide * 0.17, -54, wide * 0.34, 54, 6, night ? "#ffe9b8" : "#fff3c4", INK, 4.5);
    if (sign) { g.rr(-wide * 0.62, -tall * 0.62, wide * 1.24, 70, 8, "#e8343f", INK, 5); g.text(sign, 0, -tall * 0.62 + 37, 40, { fill: "#fff", max: wide * 1.14 }); }
  });
}
/** A room in it. The moss in the corner and the mushroom lamp are there from the first; `log` is what the walls really are. */
function room(g, { log = false, dark = 0, floor = 770 } = {}) {
  g.fill(log ? "#e4c39a" : "#fbf0dc");
  if (log) {
    for (let i = 0; i < 9; i++) { g.c.beginPath(); g.c.ellipse(330, 420, 60 + i * 62, 80 + i * 74, 0.05, 0, Math.PI * 2); g.paint(null, "rgba(138,95,66,0.28)", 6); }
    for (const [x, y, r2] of [[80, 330, 22], [470, 560, 17], [452, 300, 13]]) { g.oval(x, y, r2, r2 * 1.3, "rgba(138,95,66,0.35)", "rgba(90,58,44,0.4)", 3); g.oval(x, y, r2 * 0.45, r2 * 0.6, "rgba(90,58,44,0.35)", null, 0); }
  } else {
    g.c.fillStyle = "#f6e6c9";
    for (let i = 0; i < 9; i++) g.c.fillRect(i * 64 + 8, 0, 26, floor);
    g.rr(-10, floor - 24, W + 20, 26, 0, "#fffdf6", INK, 4);
    g.line(W / 2, 0, W / 2, 128, INK, 4); // the lamp every rented room comes with
    g.oval(W / 2, 140, 58, 16, "#fffdf6", INK, 4);
  }
  g.c.fillStyle = "#b98a5e";
  g.c.fillRect(0, floor, W, H - floor);
  g.line(0, floor, W, floor, INK, 5);
  for (let i = 0; i < 4; i++) g.line(0, floor + 46 + i * 46, W, floor + 46 + i * 46, "rgba(90,50,20,0.16)", 3);
  for (let i = 0; i < 6; i++) g.oval(18 + i * 17, floor - 2 - (i % 2) * 6, 19, 13, MOSS, "rgba(90,58,44,0.4)", 3);
  g.rr(474, floor - 54, 18, 52, 8, "#fffdf6", INK, 4);
  g.c.beginPath(); g.c.ellipse(483, floor - 52, 38, 30, 0, Math.PI, 0); g.c.closePath(); g.paint("#ff9a8a", INK, 4);
  for (const d of [-16, 6]) g.oval(483 + d, floor - 66, 5, 5, "#fffdf6", null, 0);
  if (dark) g.flash(dark, "#0e0c18");
}
/** The log from outside, standing in the forest, its foot at (x, y); `tall` px high. */
function logTower(g, x, y, wide, tall, { door = "#e8545f", lean = 0 } = {}) {
  g.at(x, y, { rot: lean }, () => {
    g.rr(-wide / 2, -tall, wide, tall + 8, 16, WOOD, INK, 6);
    for (let i = 0; i < 7; i++) { const px = -wide * 0.4 + i * wide * 0.13; g.line(px, -tall + 30 + rnd(i) * 40, px + 5, -24 - rnd(i + 4) * 60, "rgba(90,58,44,0.3)", 4); }
    g.oval(0, -tall, wide / 2, wide * 0.15, "#f3dcbc", INK, 6);
    for (const r of [0.34, 0.2, 0.08]) g.oval(0, -tall, wide * r, wide * r * 0.3, null, "rgba(138,95,66,0.7)", 4);
    g.path([[-wide / 2 - 6, 8], [-wide / 2 + 20, -38], [-wide / 2 + 54, 8]]);
    g.paint(MOSS, INK, 4);
    if (door) { g.c.beginPath(); g.c.roundRect(-34, -96, 68, 104, [34, 34, 0, 0]); g.paint(door, INK, 5); g.oval(18, -40, 5, 5, GOLD, INK, 2.5); }
  });
}
function forest(g, top = "#cfeedd", low = "#eaf8dc", floor = 780) {
  g.sky(top, low, floor);
  for (let i = 0; i < 9; i++) { const x = i * 70 - 10, h = 330 + rnd(i) * 220; g.rr(x, floor - h, 26, h, 8, "#a9c9a0", null, 0); g.oval(x + 13, floor - h, 58, 74, i % 2 ? "#a5dcb2" : "#b7e5c0", null, 0); }
  g.c.fillStyle = "#a9d98f";
  g.c.fillRect(0, floor, W, H - floor);
  g.line(0, floor, W, floor, INK, 5);
}
// ------------------------------------------------------------------ the advertisements

/** The picture on each page: what the building would like you to see. */
const PICTURE = {
  plain(g, t) {
    g.sky("#120f24", "#5a4636");
    for (let i = 0; i < 34; i++) g.oval(rnd(i) * W, rnd(i + 50) * 640, 2, 2, `rgba(255,240,200,${0.3 + 0.6 * Math.abs(Math.sin(t * 2 + i))})`, null, 0);
    for (let i = 0; i < 6; i++) g.oval(W / 2, 850, 90 + i * 34, 50 + i * 22, "rgba(255,224,138,0.06)", null, 0);
    g.c.fillStyle = "#2c3a24";
    g.c.fillRect(0, 906, W, 60);
    logTower(g, W / 2, 912, 150, 140, {});
    g.oval(W / 2 + 46, 818, 13, 13, "#ffe9a8", INK, 4);
  },
  sky(g, t) {
    g.sky("#10143a", "#c8707c");
    for (let i = 0; i < 26; i++) g.oval(rnd(i) * W, rnd(i + 50) * 420, 2, 2, `rgba(255,240,200,${0.3 + 0.6 * Math.abs(Math.sin(t * 1.5 + i))})`, null, 0);
    g.oval(112, 846, 50, 50, "rgba(255,232,170,0.95)", null, 0);
    tower(g, 436, 980, 124, 236, { t });
    for (let i = 0; i < 16; i++) { const x = ((rnd(i) * 700 + t * (8 + rnd(i) * 14)) % 760) - 110; g.oval(x, 872 + (i % 4) * 28, 96, 30, `rgba(255,${226 + (i % 3) * 10},${214 + (i % 3) * 14},0.95)`, null, 0); }
  },
  water(g, t) {
    g.sky("#0d1b3e", "#2f5f8a");
    g.oval(420, 760, 40, 40, "#fff3c4", null, 0);
    for (let i = 0; i < 7; i++) g.oval(i * 96, 836, 90, 40, i % 2 ? "#173a4c" : "#1d4658", null, 0);
    g.path([[250, 812], [300, 812], [350, 860], [250, 900], [380, 960], [60, 960], [170, 900], [270, 856]]);
    g.paint("#7fc4e8", null, 0);
    for (let i = 0; i < 14; i++) { const p = frac(t * 0.35 + rnd(i)); g.line(lerp(270, 150 + rnd(i) * 160, p), 814 + p * 140, lerp(290, 190 + rnd(i) * 160, p), 814 + p * 140, "rgba(255,255,255,0.75)", 3); }
  },
  nature(g, t) {
    g.sky("#0f2b2c", "#8fb86a");
    for (let i = 0; i < 8; i++) { const x = i * 78 - 10; g.rr(x, 640 - rnd(i) * 80, 22, 340, 6, "#1c4238", null, 0); g.oval(x + 10, 660 - rnd(i) * 80, 62, 84, i % 2 ? "#26564a" : "#2d6350", null, 0); }
    for (const x of [90, 260, 420]) { g.path([[x, 0], [x + 40, 0], [x + 150, 960], [x + 30, 960]]); g.paint("rgba(255,244,190,0.09)", null, 0); }
    g.c.fillStyle = "#4f8a52";
    g.c.fillRect(0, 880, W, 90);
    for (let i = 0; i < 18; i++) g.oval(rnd(i) * W + Math.sin(t + i) * 14, 560 + rnd(i + 9) * 340 + Math.cos(t * 1.3 + i) * 10, 4, 4, `rgba(255,243,168,${0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))})`, null, 0);
  },
  one(g, t) {
    g.sky("#07060d", "#241d3c");
    for (let i = 0; i < 34; i++) g.oval(rnd(i) * W, rnd(i + 50) * 700, 2, 2, `rgba(255,240,200,${0.3 + 0.6 * Math.abs(Math.sin(t * 2 + i))})`, null, 0);
    g.path([[W / 2 - 20, 0], [W / 2 + 20, 0], [W / 2 + 190, H], [W / 2 - 190, H]]);
    g.paint("rgba(243,210,122,0.13)", null, 0);
    tower(g, W / 2, 930, 116, 176, { night: true });
    g.c.fillStyle = "#07060d";
    g.c.fillRect(0, 928, W, 40);
  },
};
/** One page of the campaign: the picture, whose building it is, what is being sold, and the verse that sells it. */
function ad(g, s, id, k) {
  PICTURE[id](g, s.t);
  const shade = g.c.createLinearGradient(0, 0, 0, 760);
  shade.addColorStop(0, "rgba(8,7,16,0.62)");
  shade.addColorStop(0.75, "rgba(8,7,16,0.42)");
  shade.addColorStop(1, "rgba(8,7,16,0)");
  g.c.fillStyle = shade;
  g.c.fillRect(0, 0, W, 760);
  const c = g.c;
  c.save();
  c.fillStyle = "#fffaf0";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `700 25px ${SERIF}`;
  c.fillText(id === "plain" ? s.T.logName : s.T.name, W / 2, 112);
  c.restore();
  g.line(150, 134, 390, 134, GOLD, 2.5);
  g.rr(W / 2 - 150, 146, 300, 40, 3, GOLD, null, 0);
  g.text(s.T[`${id}Head`], W / 2, 167, 23, { fill: "#2a2440", max: 280 });
  if (s.lang === "ja") verse(g, TEXT.ja[id], k - 0.6, { top: 242, size: 58, step: 1 });
  else { verse(g, TEXT.ja[id], k - 0.6, { top: 230, size: 41, step: 0.7 }); gloss(g, s.T[id], k - 0.8, 668); }
}

// ------------------------------------------------------------------ the visits

const VISIT = {
  /** The roof: 312 stairs up, and they are the only way down. */
  sky(g, s, k) {
    g.sky("#8fd0ff", "#f2fbff");
    for (let i = 0; i < 9; i++) g.oval(((rnd(i) * 640 + s.t * (6 + i)) % 700) - 80, 500 + rnd(i + 3) * 420, 84, 30, "#fff", null, 0);
    g.at(0, -140, {}, () => {
    g.rr(70, 700, 400, 460, 0, "#dff0fb", INK, 6);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) g.rr(98 + i * 90, 740 + j * 76, 66, 42, 4, "#8fcdf0", INK, 3);
    for (let i = 0; i < 5; i++) { g.path([[52, 772 + i * 76], [488, 738 + i * 76], [488, 756 + i * 76], [52, 790 + i * 76]]); g.paint("#c9d2de", INK, 4); }
    g.rr(50, 684, 440, 26, 6, "#bfe0f5", INK, 5);
    g.at(430, 650, { rot: 0.06, scale: pop(k, 0.3, 0.3) }, () => { g.line(0, 0, 0, 40, INK, 6); g.rr(-66, -44, 132, 50, 8, "#fffdf6", INK, 4); g.text(s.T.stairs, 0, -18, 22, { max: 118 }); });
    });
    return 550;
  },
  /** A bed, and what comes through the ceiling. */
  water(g, s, k) {
    room(g);
    g.rr(150, 640, 330, 140, 24, "#b9d7ff", INK, 6);
    g.rr(150, 606, 116, 64, 24, "#fffdf6", INK, 5);
    g.rr(132, 560, 22, 232, 8, "#b98a5e", INK, 5);
    const flow = seg(k, 0.4, 2.2);
    g.path([[186, 634], [226, 634], [262, 700], [240, 770], [300, 820], [300 + 240 * flow, 846], [280 + 200 * flow, 874], [230, 846], [196, 776], [214, 704]]);
    if (flow > 0) g.paint("#8fd3ff", INK, 4);
    for (let i = 0; i < 4; i++) { const p = frac(s.t * 1.6 + i / 4); g.at(206 + (i % 2) * 14, lerp(150, 620, p), {}, () => { g.path([[0, -22], [10, 2], [0, 14], [-10, 2]]); g.paint("#8fd3ff", INK, 3); }); }
    for (const d of [-1, 1]) g.line(206 + d * 12, 626, 206 + d * (22 + hop(s.b * 2) * 16), 606, "#8fd3ff", 5);
    return 850;
  },
  /** Where the wall should be: the forest, and its weather. */
  nature(g, s) {
    forest(g, "#bfe8d2", "#eaf8dc", 770);
    g.c.fillStyle = "#b98a5e";
    g.c.fillRect(0, 770, W, H);
    g.line(0, 770, W, 770, INK, 5);
    for (let i = 0; i < 4; i++) g.line(0, 816 + i * 46, W, 816 + i * 46, "rgba(90,50,20,0.16)", 3);
    // what is left of the room: two corners and the lamp
    g.path([[-10, -10], [96, -10], [82, 90], [100, 210], [70, 330], [92, 470], [66, 600], [84, 772], [-10, 772]]);
    g.paint("#fbf0dc", INK, 6);
    g.path([[550, -10], [452, -10], [470, 120], [446, 250], [474, 380], [452, 520], [478, 650], [460, 772], [550, 772]]);
    g.paint("#fbf0dc", INK, 6);
    g.at(W / 2, 0, { rot: Math.sin(s.t * 5) * 0.2 }, () => { g.line(0, 0, 0, 132, INK, 4); g.oval(0, 140, 56, 16, "#fffdf6", INK, 4); });
    g.streaks(5, { count: 9, color: "rgba(255,255,255,0.75)", shift: s.t * 900, top: 230, bottom: 760, len: 160 });
    for (let i = 0; i < 9; i++) { const p = frac(s.t * 0.7 + rnd(i)); g.at(p * (W + 100) - 50, 300 + rnd(i + 4) * 440 + Math.sin(s.t * 4 + i) * 20, { rot: s.t * 4 + i }, () => g.oval(0, 0, 15, 8, ["#ffb35c", "#8fd19e", "#ff9a8a"][i % 3], INK, 3)); }
    return 850;
  },
};

// ------------------------------------------------------------------ the scenes

const TITLE = 5;
const open = {
  id: "open", beats: 8.4, chips: false,
  draw(g, s) {
    const { b, t, T } = s;
    if (b < TITLE) {
      // what is for sale, before anybody says a word about destiny
      g.sky("#8fd0ff", "#eaf7ff");
      for (const [x, y, r] of [[70, 420, 34], [470, 470, 40], [420, 400, 26]]) { g.oval(x, y, r * 1.6, r * 0.7, "#fff", null, 0); }
      g.c.fillStyle = "#a9d98f";
      g.c.fillRect(0, 850, W, H);
      g.line(0, 850, W, 850, INK, 5);
      tower(g, W / 2, 856, 268, 480, { t, sign: T.sign });
      for (const x of [56, 118, 422, 484]) { g.rr(x - 6, 806, 12, 50, 3, "#a87a4e", INK, 3.5); g.oval(x, 786, 34, 40, "#7cc58f", INK, 4); }
      for (let i = 0; i < 7; i++) { const x = 110 + rnd(i) * 320, y = 390 + rnd(i + 5) * 400, q = 26 * hop(b, i * 0.3); g.path([[x, y - q], [x + q * 0.24, y - q * 0.24], [x + q, y], [x + q * 0.24, y + q * 0.24], [x, y + q], [x - q * 0.24, y + q * 0.24], [x - q, y], [x - q * 0.24, y - q * 0.24]]); g.paint("#fff", null, 0); }
      g.telop(T.hook1, W / 2, 128, s.lang === "ja" ? 52 : 44, { fill: "#fff", scale: slam(b, 0.1), max: W - 40 });
      g.telop(T.hook2, W / 2, 226, s.lang === "ja" ? 82 : 88, { scale: slam(b, 1.8), rot: -0.03, max: W - 40 });
      return;
    }
    shaken(g, jolt(b, TITLE, 16) + jolt(b, TITLE + 1, 18), Math.floor(t * 30), () => {
      g.rays(W / 2, 600, { turn: t * 0.6, a: "#ffd98a", b: "#ffc061" });
      for (let i = 0; i < 9; i++) { const p = frac(t * 0.35 + rnd(i)); g.at(rnd(i + 5) * W, p * (H + 100) - 50, { rot: p * 7 + i }, () => { g.rr(-26, -34, 52, 68, 5, NIGHT, INK, 3.5); g.line(-12, -14, 12, -14, GOLD, 4); g.line(-12, 0, 12, 0, GOLD, 4); }); } // the leaflet
      dancer(g, FOLLOWER, 148, 850, 270, b, 0.95);
      dancer(g, TASTE, 392, 850, 270, b, 0.95, { k: 2 });
      g.mochi(HOST, "idle", W / 2, 940, 180, {});
      g.telop(T.title1, W / 2, 214, 58, { fill: "#fff", scale: slam(b, TITLE), max: W - 40 });
      g.telop(T.title2, W / 2, 330, s.lang === "ja" ? 84 : 70, { scale: slam(b, TITLE + 1), rot: 0.05 * Math.sin(b * Math.PI), max: W - 40 });
    });
    g.flash(0.9 * (1 - seg(b, TITLE, TITLE + 0.5)));
  },
};

/** Somebody comes up in front of everybody, says one thing, and goes down again. `side` -1 the left, 1 the right. */
function speaks(g, id, str, b, from, to, side) {
  if (!within(b, from - 0.3, to + 0.2)) return;
  const x = side > 0 ? W / 2 + 70 : W / 2 - 128; // clear of the buttons a player lays over the right-hand side
  const y = 1000 + 340 * (1 - ease.out(seg(b, from - 0.3, from + 0.1))) + 340 * ease.in(seg(b, to - 0.1, to + 0.2));
  g.mochi(id, "idle", x, y, 290, { ...bob(b, 0, 0.02), flip: side > 0 });
  say(g, str, x, 706, b, from + 0.1, to, { size: 44, max: 370, side: -side });
}

// A page, and the visit: 8 beats (4 s) for the page; then a look round, the question, the answer, and the dance.
const PAGE = 8, ASK = PAGE + 2, ANSWER = ASK + 2.2, DANCE = ANSWER + 2;
const CROWD = { sky: [FOLLOWER], water: [FOLLOWER, TASTE], nature: [FOLLOWER, BUYER, TASTE] };
const offer = (id) => ({
  id, beats: DANCE + 3.8, blink: 0,
  draw(g, s) {
    const { b, t, T } = s;
    if (b < PAGE) return ad(g, s, id, b);
    const k = b - PAGE;
    const off = b >= DANCE;
    shaken(g, jolt(b, PAGE, 10) + jolt(b, DANCE, 16), Math.floor(t * 30), () => {
      const y = VISIT[id](g, s, k);
      const who = CROWD[id];
      const mid = id === "water" ? 330 : W / 2;
      if (off) g.rays(W / 2, 560, { turn: t * 0.6, a: "rgba(255,224,138,0.6)", b: "rgba(255,243,200,0.25)" });
      const gap = who.length === 3 ? 140 : 170;
      who.forEach((one, i) => {
        const x = mid + (i - (who.length - 1) / 2) * gap;
        const up = id === "sky" ? lerp(230, 0, ease.out(seg(k, 0, 1))) : 0; // it has just climbed the stairs
        if (off) dancer(g, one, x, y - (who.length === 3 && i === 1 ? 24 : 0), who.length === 3 ? 176 : 206, b - DANCE, 1, { k: i * 2 });
        else g.mochi(one, k < 1 && id === "sky" ? "hurt" : "idle", x, y + up, who.length === 3 ? 170 : 200, { ...bob(b, i * 0.3, 0.03), rot: id === "nature" ? 0.1 + 0.04 * Math.sin(t * 9 + i) : 0 });
        if (id === "sky" && k < 2.6) sweat(g, x + 60, y - 170 + up, b, 1.2);
      });
    });
    speaks(g, ASKER, T[`${id}Ask`], b, ASK, ANSWER, 1);
    speaks(g, HOST, T.asAd, b, ANSWER + 0.1, DANCE, -1);
    if (off) {
      g.telop(T[`${id}Wow`], W / 2, 246, s.lang === "ja" ? 62 : 48, { fill: "#fff", scale: slam(b, DANCE), rot: -0.03, max: W - 40 });
      if (id === "nature") say(g, T.two, W / 2 - 10, 610, b, DANCE + 1.2, 99, { size: 40 });
      else { const sx = id === "sky" ? 392 : 410, sy = id === "sky" ? 690 : 410; g.burst(sx, sy, 98, { fill: "#ff5a6e", scale: pop(b, DANCE + 1.2, 0.3), rot: 0.14 }); g.at(sx, sy, { rot: 0.14, scale: pop(b, DANCE + 1.2, 0.3) }, () => g.text(T.buy, 0, 2, 42, { fill: "#fff", max: 156 })); }
      g.flash(0.6 * (1 - seg(b, DANCE, DANCE + 0.3)));
    }
    return undefined;
  },
});

const FALLS = 13.4, LOG_ASK = 16, LOG_ANSWER = 18.2;
const one = {
  id: "one", beats: 20.4, blink: 0,
  draw(g, s) {
    const { b, t, T } = s;
    if (b < PAGE) return ad(g, s, "one", b);
    const down = ease.in(seg(b, FALLS, FALLS + 0.45));
    const wobble = within(b, FALLS - 1.2, FALLS) ? Math.sin((b - FALLS) * 9) * 0.02 : 0;
    const saw = b >= FALLS + 0.4;
    shaken(g, jolt(b, FALLS + 0.45, 22), Math.floor(t * 30), () => {
      forest(g, "#cfeedd", "#eaf8dc", 700);
      if (b >= FALLS) logTower(g, W / 2, 704, 190, 250, {});
      if (down < 1) g.at(W / 2, 722, { rot: wobble }, () => tower(g, 0, 0, 268, 470, { t, sign: b < FALLS ? T.sign : "", flat: down }));
      else {
        g.path([[70, 772], [470, 772], [420, 716], [120, 716]]); // the painted board, on its face, and what held it up
        g.paint("#d9b98a", INK, 5);
        g.line(110, 744, 430, 744, "#b98a5e", 9);
        for (const x of [170, 370]) g.line(x, 722, x, 766, "#b98a5e", 9);
        for (let i = 0; i < 6; i++) { const p = seg(b, FALLS + 0.45, FALLS + 2.4); if (p < 1) g.puff(80 + i * 76, 760 - p * 60, 40 * (1 - p * 0.4), 1 - p); }
      }
      [[FOLLOWER, 100], [BUYER, 270], [TASTE, 440]].forEach(([id, x], i) => {
        const proud = within(b, PAGE + 0.4 + i * 0.9, FALLS - 1.6);
        g.mochi(id, saw ? "hurt" : proud ? "win" : "idle", x, 890, 168, proud ? bob(b, i * 0.3, 0.08) : {});
        if (!saw && b >= PAGE + 0.4 + i * 0.9) g.at(x + 56, 770 - (proud ? hop(b, i * 0.3) * 10 : 0), { rot: 0.2 }, () => { g.oval(0, 0, 15, 15, null, "#d9a53c", 7); g.line(0, 14, 0, 48, "#d9a53c", 7); g.line(0, 44, 13, 44, "#d9a53c", 6); }); // everybody has the key
      });
    });
    // three chosen ones, one after another, and then the same thought
    [100, 270, 440].forEach((x, i) => say(g, T.me, x, 706 - (i === 1 ? 128 : 0), b, PAGE + 0.4 + i * 0.9, FALLS - 1.6, { size: 27, max: 230 }));
    if (within(b, FALLS + 0.45, LOG_ASK)) g.telop(T.fall, W / 2, 300, s.lang === "ja" ? 92 : 84, { fill: "#fff", scale: slam(b, FALLS + 0.45), rot: -0.08 });
    speaks(g, ASKER, T.oneAsk, b, LOG_ASK, LOG_ANSWER, 1);
    speaks(g, HOST, T.asAd, b, LOG_ANSWER + 0.1, 99, -1);
    return undefined;
  },
};

const INSIDE = 2.8, SELLS = 10.6, POSTER = 13.2, SOLD = 16.4, HOME = 17.8;
const home = {
  id: "home", beats: 21.2, blink: 0,
  draw(g, s) {
    const { b, t, T } = s;
    if (b < INSIDE) {
      forest(g, "#ffd9b8", "#fff1da", 700);
      [[TASTE, 96, 850], [BUYER, 200, 864], [FOLLOWER, 318, 870]].forEach(([id, x, y]) => g.mochi(id, "hurt", x, y, 176, { sy: 0.92 }));
      g.mochi(ASKER, "idle", 446, 870, 180, { flip: true });
      say(g, T.yours, 318, 676, b, 0.5, INSIDE, { size: 40, max: 360 });
      return;
    }
    if (b < SELLS) {
      // its own home: one room, and everything in it is where it wants it
      room(g, { log: true });
      g.rr(330, 300, 130, 120, 60, "#ffe9b8", INK, 6);
      g.line(395, 300, 395, 420, INK, 4);
      g.line(330, 362, 460, 362, INK, 4);
      for (let i = 0; i < 16; i++) g.at(44 + rnd(i) * 140, 772 - rnd(i + 3) * 46, { rot: rnd(i) * 6 }, () => g.oval(0, 0, 20, 11, ["#ffb35c", "#ff9a5c", "#f2c14e"][i % 3], INK, 3)); // its leaves
      g.rr(176, 690, 70, 12, 5, "#c98b5a", INK, 4);
      g.rr(196, 700, 9, 70, 3, "#c98b5a", INK, 3.5);
      g.rr(196, 660, 32, 30, 7, "#fffdf6", INK, 4);
      g.puff(212, 640 - frac(t * 0.5) * 34, 9, 0.8 * (1 - frac(t * 0.5)));
      const close = ease.inOut(seg(b, INSIDE + 3.6, INSIDE + 5));
      g.mochi(ASKER, close > 0.4 ? "win" : "idle", 320, 860 + close * 30, 250 + close * 40, bob(b, 0, 0.02));
      const line = b < INSIDE + 2 ? T.home1 : b < INSIDE + 4 ? T.home2 : T.home3;
      const at = b < INSIDE + 2 ? INSIDE + 0.3 : b < INSIDE + 4 ? INSIDE + 2.1 : INSIDE + 4.4;
      if (b >= at) g.telop(line, W / 2, 226, line === T.home3 ? 72 : 60, { fill: "#fff", scale: pop(b, at, 0.5), max: W - 60 });
      return;
    }
    if (b < POSTER) {
      // nobody has ever seen it move before
      g.fill("#2a2440");
      g.path([[W / 2 - 40, 0], [W / 2 + 40, 0], [W / 2 + 300, H], [W / 2 - 300, H]]);
      g.paint("rgba(243,210,122,0.16)", null, 0);
      g.mochi(HOST, "idle", W / 2, 1010, lerp(520, 580, seg(b, SELLS, POSTER)), {});
      g.star(W / 2 - 72, 698, 22 * pop(b, SELLS + 0.9, 0.4), "#fff3a8", { rot: t });
      g.star(W / 2 + 72, 698, 22 * pop(b, SELLS + 0.9, 0.4), "#fff3a8", { rot: t });
      if (b >= SELLS + 0.9) g.telop(T.sells, W / 2, 270, s.lang === "ja" ? 86 : 58, { scale: pop(b, SELLS + 0.9, 0.4), max: W - 40 });
      return;
    }
    if (b < HOME) {
      ad(g, s, "plain", b - POSTER + 0.5);
      if (b >= SOLD) { g.at(W / 2, 450, { rot: -0.16, scale: slam(b, SOLD, 0.35) }, () => { g.rr(-190, -74, 380, 148, 16, "rgba(255,253,246,0.94)", "#e2334f", 12); g.text(T.sold, 0, 6, 86, { fill: "#e2334f", max: 340 }); }); }
      return;
    }
    shaken(g, jolt(b, HOME, 14), Math.floor(t * 30), () => {
      room(g, { log: true });
      g.mochi(HOST, "idle", 270, 690, 180, bob(b, 0, 0.05));
      dancer(g, BUYER, 428, 720, 200, b, 0.35);
      dancer(g, TASTE, 112, 730, 200, b, 0.35);
      dancer(g, FOLLOWER, 156, 880, 220, b, 0.35);
      g.mochi(ASKER, "win", 370, 890, 230, bob(b, 0, 0.1));
      for (let i = 0; i < 6; i++) g.heart(60 + rnd(i) * 420, 620 - frac(t * 0.4 + i / 6) * 260, 15, i % 2 ? "#ff8fa3" : "#ffd35c", 1);
    });
    g.telop(T.squeezed, W / 2, 250, s.lang === "ja" ? 60 : 50, { fill: "#fff", scale: slam(b, HOME), rot: -0.03, max: W - 40 });
  },
};

const cta = ctaScene(6);

// ------------------------------------------------------------------ the sound
// Two tunes. The advertisement has a slow, glossy one, all held chords and a high bell; the buyers have a dance, the same
// one each time and with one more voice each time. Between them there is no music at all: a visit is quiet, and the quietest
// place in the show is after what Hedgehog says about its home. The poster at the end plays the glossy tune on its own.

const MAJOR = ["F4", "G4", "A4", "C5", "D5", "F5", "G5", "A5", "C6", "D6", "F6"];
const CHORDS = { sky: ["Fmaj7", "Am7"], water: ["Dm7", "Am7"], nature: ["Bb", "Fmaj7"], one: ["Dm7", "C"], plain: ["Fmaj7", "C"] };
const BELLS = { sky: ["2___5___", "8___7_5_"], water: ["4_5_7_5_", "4_3_2___"], nature: ["5___7___", "8_7_5___"], one: ["4___7___", "9___8___"], plain: ["2___3___", "5___"] };
const glossy = (beats, id) => band(beats, { chords: CHORDS[id], drums: "........", bass: 0.2, bassStyle: "root", arp: 0.1, arpStyle: "pad", scale: MAJOR, melody: BELLS[id], wave: "tri", lead: 0.24 });
const FEET = ["5-55-75-", "8-87-5-4"]; // over F, C: "I'll take it"
const dance = (beats, more = 0, extra = {}) => band(beats, { chords: ["F", "C"], drums: more ? "khkskhks" : "k.k.k.ks", bass: 0.46, bassStyle: "octave", arp: 0.05 + more * 0.03, arpStyle: more > 1 ? "updown" : "strum", scale: MAJOR, melody: FEET, wave: more > 1 ? "p50" : "p25", lead: 0.24 + more * 0.02, ...extra });
const DRIP = { voices: [...tone("tri", 1500, 700, 0.06, 0.4), ...shifted(tone("tri", 1900, 900, 0.06, 0.3), 0.7), ...shifted(tone("tri", 1300, 600, 0.06, 0.35), 1.3)] };
const WIND = { voices: [{ w: "noise", f: 400, f2: 1500, t: 0, d: 0.8, v: 0.22 }, { w: "noise", f: 1500, f2: 350, t: 0.8, d: 0.9, v: 0.2 }] };
const PANT = { voices: [0, 0.35, 0.7].map((at) => ({ w: "noise", f: 1200, f2: 700, t: at, d: 0.16, v: 0.24 })) };
const CREAK = { voices: tone("p12", 150, 320, 0.7, 0.28) };
const FLOP = { voices: [{ w: "noise", f: 1500, f2: 140, t: 0, d: 0.22, v: 0.7 }, ...tone("tri", 130, 48, 0.3, 0.7), ...shifted([{ w: "noise", f: 700, f2: 200, t: 0, d: 0.35, v: 0.18 }], 0.5)] };
const STAMP = { voices: [{ w: "noise", f: 1600, f2: 300, t: 0, d: 0.06, v: 0.55 }, ...tone("tri", 240, 90, 0.09, 0.5)] };
const BELL = { voices: [{ w: "tri", f: note("C6"), t: 0, d: 1.4, v: 0.3, env: "decay" }, { w: "tri", f: note("F6"), t: 0.05, d: 1.2, v: 0.2, env: "decay" }] };
const KEYS = { voices: [0, 0.07, 0.13].map((at, i) => ({ w: "tri", f: 2600 + i * 420, t: at, d: 0.12, v: 0.3, env: "decay" })) };

const sale = (id, more) => (beats) => [...glossy(PAGE - 0.6, id), ...shifted(dance(beats - DANCE, more), DANCE)];
const MUSIC = {
  open: (beats) => [...dance(4, 0), ...shifted(dance(beats - TITLE, 2), TITLE)],
  sky: sale("sky", 0),
  water: sale("water", 1),
  nature: sale("nature", 2),
  one: () => glossy(PAGE - 0.6, "one"),
  home: (beats) => [...shifted(glossy(SOLD - POSTER + 0.6, "plain"), POSTER), ...shifted(dance(beats - HOME, 2), HOME)],
  cta: (beats) => [
    ...dance(beats - 1, 1, { lead: 0.2 }),
    ...shifted([{ w: "p50", f: note("F5"), t: 0, d: 0.6, v: 0.22 }, { w: "p25", f: note("A5"), t: 0, d: 0.6, v: 0.2 }, { w: "p25", f: note("C6"), t: 0, d: 0.6, v: 0.18 }, { w: "tri", f: note("F2"), t: 0, d: 0.7, v: 0.6 }, { w: "tri", f: note("F6"), t: 0.1, d: 1, v: 0.2, env: "decay" }], beats - 1), // the dance's last step, and the advertisement's bell on top
  ],
};
const SEEN = { sky: [PAGE + 0.2, PANT, 0.8], water: [PAGE + 0.4, DRIP, 0.9], nature: [PAGE + 0.1, WIND, 0.9] };
const cuesOf = (id, i) => (T) => [
  [0.1, BELL, 0.6], [0.8, { say: T[id], who: "host", slow: true }, 0.5], SEEN[id],
  [ASK, { say: T[`${id}Ask`], who: "asker", slow: true }, 0.55], [ANSWER, { say: T.asAd, who: "host", slow: true }, 0.55],
  [DANCE, "bighit", 0.7], [DANCE + 0.1, { say: T[`${id}Wow`], who: ["sunflower", "sushi", "peacock"][i] }, 0.6], [DANCE + 1.2, STAMP, 0.9], ...(id === "nature" ? [[DANCE + 1.4, { say: T.two, who: "peacock" }, 0.6]] : []),
];
const CUES = {
  open: (T) => [[0.1, "bighit", 0.5], [0.2, { say: T.hook1, who: "asker" }, 0.5], [1.8, "bighit", 0.8], [1.9, "star", 0.4], [TITLE, "bighit", 0.7], [TITLE + 1, "bighit", 0.8]],
  sky: cuesOf("sky", 0), water: cuesOf("water", 1), nature: cuesOf("nature", 2),
  one: (T) => [
    [0.1, BELL, 0.6], [0.8, { say: T.one, who: "host", slow: true }, 0.5], ...["sunflower", "peacock", "sushi"].flatMap((who, i) => [[PAGE + 0.4 + i * 0.9, KEYS, 0.9], [PAGE + 0.5 + i * 0.9, { say: T.me, who }, 0.5]]),
    [FALLS - 1.2, CREAK, 0.7], [FALLS + 0.4, FLOP, 1], [LOG_ASK, { say: T.oneAsk, who: "asker", slow: true }, 0.55], [LOG_ANSWER, { say: T.asAd, who: "host", slow: true }, 0.55],
  ],
  home: (T) => [
    [0.5, { say: T.yours, who: "sunflower", slow: true }, 0.5], [INSIDE + 0.3, { say: T.home1, who: "asker", slow: true }, 0.5], [INSIDE + 2.1, { say: T.home2, who: "asker", slow: true }, 0.5], [INSIDE + 4.4, { say: T.home3, who: "asker", slow: true }, 0.55],
    [SELLS + 0.9, { say: T.sells, who: "host", slow: true }, 0.65], [SELLS + 0.9, "star", 0.4], [POSTER + 0.1, BELL, 0.6], [SOLD, STAMP, 1], [SOLD, "bighit", 0.6], [HOME, "bighit", 0.6], [HOME + 0.1, { say: T.squeezed, who: "sunflower" }, 0.55],
  ],
  cta: () => [[0.1, "evolved", 0.4], [1.3, "pon", 0.5]],
};

export const show = makeShow({
  id: "mansion-poem",
  host: HOST,
  text: TEXT,
  cast: [FOLLOWER, TASTE, BUYER, ASKER],
  scenes: [open, offer("sky"), offer("water"), offer("nature"), one, home, cta],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("D4"), peacock: note("B5"), sunflower: note("G5"), sushi: note("C5"), asker: note("E5") },
  blink: 0.3,
  bar: "#f2b632",
  bpm: 120,
});

export { TEXT, ADS, STAIRS, PAGE };
