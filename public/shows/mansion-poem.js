// 「マンションポエムに おどらされて」 (Dancing to the Apartment Poem), on Mushroom Mochi's own channel. In Japan the
// advertisement for a block of flats is, for some reason, a poem (マンションポエム): grand verse about destiny, the heavens
// and time, which never says anything about the flat. Mushroom Mochi, the forest's estate agent, whispers eight of them,
// each under the heading the ad ought to be answering (top floor, sunlight, near the station), and after each one comes
// the translation: 312 stairs, no lift. Sunflower Mochi and Toro Mochi, who want to be seen living somewhere splendid,
// cannot help dancing (おどらされる: to be made to dance, to be taken in) and post every drip as a way of life; Peacock
// Mochi arrives halfway and takes two. Then Hedgehog Mochi, who has a one-room home from the same agent and loves it, asks
// how many rooms there are. "This is no longer a home. It is a legend." The shining tower falls flat: it was a painted
// board. Translation: it is a log.
// The English version keeps the Japanese verse on the screen, in gold, over its English: that the ads really look like
// that is half of the joke. Nobody is lied to (it is all in the small print) and nobody loses anything. The poems are the
// game's own, and so are the building and its name.
// 144 BPM, 106 beats (44.2 s), then the card. The scene's other pieces: the map spot `mushroom` (the show home), the lesson
// `home-ads`, the badge praise-writer, and three posts on もちグラム.
//   node scripts/make-show-video.mjs mansion-poem ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, bob, within, shaken, jolt, sweat, ctaScene, band, tone, shifted, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "mushroom"; // the poems, whispered
const BUYER = "peacock"; // anything limited: it takes two
const FOLLOWER = "sunflower"; // dances to whatever is brightest
const TASTE = "sushi"; // dances to whatever sounds expensive
const ASKER = "hedgehog"; // "So... how many rooms?"
const STAIRS = 312, STEPS = 4000;
const POEMS = ["king", "rain", "sun", "time", "space", "sea", "level", "quiet"];
const GOLD = "#f3d27a", NIGHT = "#15131f", WOOD = "#c79a6b", BARK = "#8a5f42", MOSS = "#8fd19e";

const TEXT = {
  ja: {
    channel: "キノコ不動産", sign: "新築 マンション", hook1: "マンションの 広告、", hook2: "なぜか ポエム。", tr: "訳",
    chosen: "森が、えらんだ。\n世界で ただ 一人、\nきみを。", chosenHead: "ごあいさつ", chosenFine: "全員に 送って います", title1: "マンションポエムに", title2: "おどらされて",
    king: "天空の 頂で、\n王が\n目覚める。", kingHead: "最上階の お部屋", kingFine: "階だん 312だん。エレベーター なし", kingTag: "#空と くらす",
    rain: "雨。それは、\n天から きみへの\n手紙。", rainHead: "屋根に ついて", rainFine: "雨もり します", rainTag: "#水の ある くらし",
    sun: "太陽さえ、\nきみに\nえんりょ する。", sunHead: "日当たりに ついて", sunFine: "日当たり なし", sunTag: "#まっくら 美人", wait: "……え？",
    time: "時間が、\nきみの 前に\nひざまずく。", timeHead: "駅からの 近さ", timeFine: "駅まで 5分（ロケットもちの 場合）", timeTag: "#駅ちか",
    space: "広さとは、\n心が\n決める もの。", spaceHead: "お部屋の 広さ", spaceFine: "ドアが ベッドに 当たります", spaceTag: "#ミニマルな くらし", two: "2つ ください！",
    sea: "海を、\n台所に\n招いた。", seaHead: "キッチン", seaFine: "おふろは 台所に あります", seaTag: "#おふろで ディナー",
    level: "水平さえ、\n疑え。", levelHead: "ゆかと かべ", levelFine: "全部 ななめ です", levelTag: "#ななめの 美学",
    quiet: "静けさが、\nどこまでも\n続く。", quietHead: "近くの お店", quietFine: "一番 近い 店まで 4,000歩", quietTag: "#毎日が 旅",
    ask: "あの… 何部屋\nですか？", legend: "もはや、\n家では ない。\n伝説だ。", legendHead: "何部屋 ですか", fall: "ぱたん。", log: "丸太 です。（1部屋）",
    post: "伝説に 住んで います。", postTag: "#広い（気持ちが）", likes: "いいね 3（おたがい）", app: "もちグラム",
    box: "四つの かべ。\n無限の\n宇宙。", boxHead: "新しい お部屋", boxFine: "空き箱 です", again: "また おどってる！",
    ctaLine: "ぼくの 家は きみの スマホ：むりょうで あそぶ", next: "つぎ：犬小屋を ポエムに",
  },
  en: {
    channel: "Mushroom Homes", sign: "新築 マンション", hook1: "In Japan, apartment ads", hook2: "ARE POEMS.", tr: "TRANSLATION",
    chosen: "The forest has chosen.\nIn all the world, only you.", chosenHead: "A WORD OF WELCOME", chosenFine: "sent to everybody.", title1: "DANCING TO THE", title2: "APARTMENT POEM",
    king: "At the summit of the heavens,\na king awakens.", kingHead: "THE TOP FLOOR", kingFine: "312 stairs. No elevator.", kingTag: "#livingwiththesky",
    rain: "Rain. It is a letter to you,\nfrom heaven.", rainHead: "ABOUT THE ROOF", rainFine: "it leaks.", rainTag: "#indoorwaterfall",
    sun: "Even the sun\nholds back before you.", sunHead: "ABOUT THE SUNLIGHT", sunFine: "there isn't any.", sunTag: "#moodlighting", wait: "...Wait.",
    time: "Time itself\nkneels before you.", timeHead: "DISTANCE TO THE STATION", timeFine: "5 minutes, if you are a rocket.", timeTag: "#soclosetoeverything",
    space: "Space is something\nthe heart decides.", spaceHead: "SIZE OF THE ROOM", spaceFine: "the door hits the bed.", spaceTag: "#minimalist", two: "I'll take TWO!",
    sea: "We have invited the sea\ninto the kitchen.", seaHead: "THE KITCHEN", seaFine: "the bathtub is in it.", seaTag: "#dinnerinthetub",
    level: "Question\neven the horizon.", levelHead: "WALLS AND FLOORS", levelFine: "nothing is straight.", levelTag: "#itstheangle",
    quiet: "Silence,\nwithout end.", quietHead: "SHOPS NEARBY", quietFine: "4,000 steps to the first one.", quietTag: "#everydayisajourney",
    ask: "Um... how many\nrooms is it?", legend: "This is no longer a home.\nIt is a legend.", legendHead: "NUMBER OF ROOMS", fall: "flop.", log: "it's a log. (1 room)",
    post: "We live in a legend.", postTag: "#spacious (in spirit)", likes: "3 likes (each other's)", app: "Mochigram",
    box: "Four walls.\nInfinite universe.", boxHead: "NEW LISTING", boxFine: "an empty box.", again: "There they go again!",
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
/** What it means: a slip of plain paper stamped over the picture, in plain words. It is the joke, so it goes at the top: the
 *  buttons and the captions of whatever plays the video lie over the bottom and the right-hand side. */
function translation(g, s, str, b, at, y = 210) {
  if (b < at) return;
  g.at(W / 2, y, { scale: slam(b, at, 0.3) }, () => {
    g.rr(-250, -40, 500, 80, 12, "#fffdf6", INK, 5);
    g.text(str, 0, 4, 36, { max: 464 });
    g.font(20);
    const w = g.c.measureText(s.T.tr).width + 26;
    g.rr(-250, -60, w, 34, 8, "#ff5a6e", INK, 4);
    g.text(s.T.tr, -250 + w / 2, -42, 20, { fill: "#fff" });
  });
}
/** What the dancers make of it, for their followers. */
function hashtag(g, str, b, at) {
  if (b < at) return;
  g.flash(0.75 * (1 - seg(b, at, at + 0.4)));
  g.at(W / 2, 312, { scale: slam(b, at, 0.35), rot: -0.04 }, () => {
    g.font(34);
    const w = Math.min(W - 50, g.c.measureText(str).width + 56);
    g.rr(-w / 2, -34, w, 68, 34, "#ff8fb3", INK, 5);
    g.text(str, 0, 2, 34, { fill: "#fff", max: w - 40 });
  });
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
/** A phone held up at arm's length, to be seen dancing with. */
function selfie(g, x, y, b, rot = 0) {
  g.at(x, y - hop(b) * 14, { rot }, () => { g.rr(-15, -28, 30, 54, 7, "#3a2a22", INK, 3.5); g.rr(-10, -21, 20, 38, 3, "#bfe6ff", null, 0); g.oval(0, -2, 6, 6, "#ffe08a", null, 0); });
}
const PAIR = (g, b, much, { y = 780, h = 220, gap = 116, wear = null, pose = null } = {}) => {
  dancer(g, FOLLOWER, W / 2 - gap, y, h, b, much, { wear, pose });
  dancer(g, TASTE, W / 2 + gap, y, h, b, much, { k: 2, wear, pose });
};
const TRIO = (g, b, much, { y = 780, h = 176 } = {}) => [FOLLOWER, BUYER, TASTE].forEach((id, i) => dancer(g, id, W / 2 + (i - 1) * 146, y - (i === 1 ? 26 : 0), h, b, much, { k: i * 2 }));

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
/** A page of the advertisement: night, one shaft of light, the building, what the page is about, and the verse. */
function page(g, s, id, k) {
  g.sky("#0b0a14", "#2a2440");
  for (let i = 0; i < 40; i++) g.oval(rnd(i) * W, rnd(i + 50) * 640, 1.5 + rnd(i + 9) * 2, 1.5 + rnd(i + 9) * 2, `rgba(255,240,200,${0.25 + 0.6 * Math.abs(Math.sin(s.t * 2 + i))})`, null, 0);
  g.path([[W / 2 - 30, 0], [W / 2 + 30, 0], [W / 2 + 230, H], [W / 2 - 230, H]]);
  g.paint("rgba(243,210,122,0.08)", null, 0);
  for (const [x, w, h] of [[250, 70, 92], [344, 84, 128], [456, 112, 168]]) tower(g, x, 896, w, h, { night: true });
  g.c.fillStyle = "#0b0a14";
  g.c.fillRect(0, 894, W, H);
  g.mochi(HOST, "idle", 84, 922, 160, {}); // it does not move: only the words are big
  g.rr(W / 2 - 170, 104, 340, 48, 4, "#fffdf6", GOLD, 4); // what this page ought to be telling us
  g.text(s.T[`${id}Head`], W / 2, 129, 25, { fill: "#2a2440", max: 312 });
  if (s.lang === "ja") verse(g, TEXT.ja[id], k, { top: 216, size: 60 });
  else { verse(g, TEXT.ja[id], k, { top: 200, size: 42, step: 0.25 }); gloss(g, s.T[id], k, 668); }
}

// ------------------------------------------------------------------ what is really there

const TRUTH = {
  king(g, s, k, b) {
    g.sky("#bfe6ff", "#eef9ff");
    for (let i = 0; i < 6; i++) { const y = ((rnd(i) * H + s.t * 260) % (H + 160)) - 80; g.oval(rnd(i + 3) * W, y, 66, 26, "#fff", null, 0); }
    const run = (s.t * 230) % 80;
    g.rr(110, -20, 320, H + 40, 0, "#dff0fb", INK, 6);
    for (let i = -1; i < 13; i++) { const y = i * 80 + run; for (const x of [136, 236, 336]) g.rr(x, y - 8, 70, 40, 4, "#8fcdf0", INK, 3); }
    for (let i = -1; i < 13; i++) { const y = i * 80 + run; g.path([[86, y + 34], [454, y - 6], [454, y + 14], [86, y + 54]]); g.paint("#c9d2de", INK, 4); }
    dancer(g, FOLLOWER, 196, 700, 200, b, 0.45, { rot: 0.08 });
    dancer(g, TASTE, 346, 590, 200, b, 0.45, { k: 2, rot: 0.08 });
    sweat(g, 236, 500, b, 1.2);
    sweat(g, 392, 390, b, 1.2);
    g.at(100, 470, { scale: pop(k, 0.3, 0.3), rot: -0.06 }, () => { g.rr(-74, -34, 148, 68, 12, "#fffdf6", INK, 5); g.text(`${Math.min(STAIRS, 41 + Math.floor(k * 9))} / ${STAIRS}`, 0, 2, 30, { max: 130 }); });
  },
  rain(g, s, k, b) {
    room(g);
    for (let i = 0; i < 9; i++) {
      const x = 46 + i * 56, p = frac(s.t * 1.7 + rnd(i));
      g.at(x, lerp(130, 700, p), {}, () => { g.path([[0, -20], [9, 2], [0, 13], [-9, 2]]); g.paint("#8fd3ff", INK, 3); });
    }
    g.at(0, -22, {}, () => { for (const [x, c] of [[50, "#ff9a8a"], [270, "#ffe08a"], [492, "#a9dfc4"]]) { g.path([[x - 40, 766], [x + 40, 766], [x + 28, 832], [x - 28, 832]]); g.paint(c, INK, 5); g.oval(x, 766, 40, 10, "#8fd3ff", INK, 4); } });
    const pail = (g2, { mid, top }) => { g2.path([[mid - 46, top - 44], [mid + 46, top - 44], [mid + 32, top + 16], [mid - 32, top + 16]]); g2.paint("#7fc4f0", INK, 4); g2.oval(mid, top - 44, 46, 11, "#d7f0ff", INK, 4); };
    PAIR(g, b, 0.6, { wear: [pail], y: 790 });
  },
  sun(g, s, k, b) {
    const seen = k >= 2.2; // Sunflower has understood
    room(g, { dark: 0.72 });
    dancer(g, TASTE, W / 2 + 104, 780, 220, b, 0.75, { k: 2 });
    if (!seen) dancer(g, FOLLOWER, W / 2 - 104, 780, 220, b, 0.95);
    else g.mochi(FOLLOWER, "hurt", W / 2 - 104, 780, 220, { sy: 1 - 0.1 * ease.out(seg(k, 2.2, 2.6)) });
    g.flash(seen ? 0.32 : 0.46, "#0e0c18");
    if (seen) say(g, s.T.wait, W / 2 - 104, 546, k, 2.2, 9, { size: 38 });
  },
  time(g, s, k, b) {
    forest(g, "#ffe3c4", "#fff3df");
    g.streaks(3, { count: 12, color: "rgba(255,255,255,0.8)", shift: s.t * 1500, top: 420, bottom: 800 });
    const zoom = lerp(-160, W + 260, seg(k, 0.4, 1.7));
    PAIR(g, b, 0.85, { y: 806 });
    g.mochi("rocket", "win", zoom, 606, 220, { rot: 0.6 });
    for (let i = 0; i < 5; i++) g.puff(zoom - 110 - i * 46, 560 + (i % 2) * 20, 26 - i * 3, 0.9);
    g.at(448, 420, { scale: pop(k, 0.2, 0.3) }, () => { g.line(0, 30, 0, 376, INK, 9); g.rr(-68, -40, 136, 76, 12, "#4a9be8", INK, 5); g.text(s.lang === "ja" ? "駅" : "STATION", 0, 0, s.lang === "ja" ? 46 : 27, { fill: "#fff", max: 120 }); });
  },
  space(g, s, k, b) {
    room(g);
    // the bed fills the room; the door opens a hand's breadth, and hits it, on the beat
    const hit = hop(b) * 0.12;
    g.rr(44, 620, 380, 170, 26, "#ffb9c4", INK, 6);
    g.rr(60, 590, 96, 66, 22, "#fffdf6", INK, 5);
    g.rr(30, 540, 22, 260, 8, "#b98a5e", INK, 5);
    dancer(g, FOLLOWER, 166, 680, 190, b, 0.5);
    dancer(g, TASTE, 312, 680, 190, b, 0.5, { k: 2 });
    const inn = ease.back(seg(k, 1, 1.5)); // …and here is Peacock, as far as the door lets it in
    if (k >= 1) { g.mochi(BUYER, "win", lerp(700, 476, inn), 792, 200, bob(b * 2, 0, 0.1)); }
    g.at(538, 800, { sx: 0.3 + hit }, () => { g.rr(-190, -420, 190, 420, 10, "#6fbf9b", INK, 6); g.oval(-160, -210, 11, 11, GOLD, INK, 4); });
    say(g, s.T.two, 440, 520, k, 1.2, 9, { size: 42, side: -1 });
    if (hop(b) > 0.8 && k < 1) g.star(440, 540, 34, "#fff3a8", { rot: b });
  },
  sea(g, s, k, b) {
    room(g);
    g.rr(20, 560, 200, 214, 12, "#dfe7f0", INK, 5); // the cooker
    g.rr(44, 640, 152, 96, 10, "#59606d", INK, 4);
    g.rr(56, 510, 124, 56, 12, "#ff9a8a", INK, 5);
    for (let i = 0; i < 3; i++) g.puff(80 + i * 38, 480 - frac(s.t * 0.7 + i / 3) * 110, 17, 0.8 * (1 - frac(s.t * 0.7 + i / 3)));
    dancer(g, FOLLOWER, 126, 512, 170, b, 0.35); // on the pan's lid: there is nowhere else
    g.at(270, 470, { rot: 0.05 * Math.sin(b * Math.PI) }, () => { g.mochi(BUYER, "win", 0, 0, 150, bob(b * 2, 0, 0.1)); g.rr(-86, -4, 172, 14, 6, "#c79a6b", INK, 4); }); // on the shelf
    dancer(g, TASTE, 376, 790, 230, b, 0.55, { k: 2 });
    g.c.beginPath(); g.c.roundRect(238, 668, 282, 146, [18, 18, 70, 70]); g.paint("#fffdf6", INK, 6);
    g.rr(226, 656, 306, 26, 13, "#fffdf6", INK, 5);
    for (let i = 0; i < 9; i++) g.oval(250 + i * 32, 652 - (i % 2) * 14 - hop(b, i * 0.2) * 8, 21, 19, "rgba(225,243,255,0.95)", INK, 3);
    g.line(500, 660, 500, 560, INK, 12);
    g.line(500, 560, 462, 560, INK, 12);
  },
  level(g, s, k, b) {
    const tilt = -0.26 * ease.out(seg(k, 0, 0.4));
    g.fill("#f3dcbc");
    g.at(W / 2, 600, { rot: tilt, scale: 1.35 }, () => {
      g.at(-W / 2, -600, {}, () => {
        room(g);
        g.rr(90, 390, 116, 116, 12, "#bfe6ff", INK, 5);
        g.line(148, 390, 148, 506, INK, 4);
        g.at(380, 430, { rot: 0.5 }, () => { g.rr(-46, -56, 92, 112, 6, GOLD, INK, 5); g.rr(-30, -40, 60, 80, 2, "#fffdf6", INK, 3); });
      });
    });
    TRIO(g, b, 1, { y: 740 });
    const roll = seg(k, 0.4, 3.4);
    g.oval(lerp(480, 40, roll), lerp(730, 884, roll), 23, 23, "#ff8fa3", INK, 4); // it will not stay on any floor in here
  },
  quiet(g, s, k, b) {
    g.sky("#ffd9a8", "#fff1da");
    // the road goes on, and on, and the shop is that dot
    for (let i = 7; i >= 0; i--) { const y = 420 + i * 74; g.path([[-20, y + 60], [120, y - 20 + (i % 2) * 30], [330, y + 14 - (i % 2) * 40], [560, y + 40], [560, H], [-20, H]]); g.paint(i % 2 ? "#b9e6a8" : "#a9d98f", "rgba(90,58,44,0.35)", 3); }
    g.path([[250, 418], [262, 418], [330, 560], [230, 690], [420, 960], [130, 960], [170, 690], [290, 560]]);
    g.paint("#f6e3c0", INK, 4);
    g.rr(242, 396, 30, 22, 3, "#fffdf6", INK, 3);
    g.rr(239, 390, 36, 9, 2, "#e8343f", INK, 3);
    TRIO(g, b, 0.8, { y: 800 });
    g.at(W / 2, 500, { scale: pop(k, 0.3, 0.3) }, () => { g.rr(-130, -38, 260, 76, 16, "#2e2a33", INK, 5); g.text(`${Math.floor(lerp(1, 187, seg(k, 0.3, 4)))} / ${STEPS.toLocaleString("en-US")}`, 0, 2, 36, { fill: "#9dffb0", max: 236 }); });
  },
};

// ------------------------------------------------------------------ the scenes

const POEM = 4.5, TITLE = 9.5;
const open = {
  id: "open", beats: 14, chips: false,
  draw(g, s) {
    const { b, t, T } = s;
    if (b < POEM) {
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
      g.telop(T.hook2, W / 2, 226, s.lang === "ja" ? 82 : 88, { scale: slam(b, 2), rot: -0.03, max: W - 40 });
      return;
    }
    if (b < TITLE) {
      page(g, s, "chosen", b - POEM);
      translation(g, s, T.chosenFine, b, POEM + 3, 430);
      return;
    }
    shaken(g, jolt(b, TITLE, 16) + jolt(b, TITLE + 1, 18), Math.floor(t * 30), () => {
      g.rays(W / 2, 600, { turn: t * 0.6, a: "#ffd98a", b: "#ffc061" });
      for (let i = 0; i < 9; i++) { const p = frac(t * 0.35 + rnd(i)); g.at(rnd(i + 5) * W, p * (H + 100) - 50, { rot: p * 7 + i }, () => { g.rr(-26, -34, 52, 68, 5, NIGHT, INK, 3.5); g.line(-12, -14, 12, -14, GOLD, 4); g.line(-12, 0, 12, 0, GOLD, 4); }); } // the leaflet: everybody's
      PAIR(g, b, 0.95, { y: 850, h: 270, gap: 122 });
      selfie(g, 40, 640, b, -0.3);
      selfie(g, 500, 640, b + 1, 0.3);
      g.mochi(HOST, "idle", W / 2, 940, 180, {});
      g.telop(T.title1, W / 2, 214, 58, { fill: "#fff", scale: slam(b, TITLE), max: W - 40 });
      g.telop(T.title2, W / 2, 330, s.lang === "ja" ? 84 : 70, { scale: slam(b, TITLE + 1), rot: 0.05 * Math.sin(b * Math.PI), max: W - 40 });
    });
    g.flash(0.9 * (1 - seg(b, TITLE, TITLE + 0.5)));
  },
};

// Eight pages: four at an even pace, then four quicker ones. Half of each is the verse, half is what is really there.
const FIRST = 8, QUICK = 7; // beats a page
const pages = (id, list, round) => ({
  id, beats: list.length * round,
  draw(g, s) {
    const { b, t, T } = s;
    const n = Math.min(list.length - 1, Math.floor(b / round));
    const drop = round / 2;
    const k = b - n * round - drop;
    const what = list[n];
    if (k < 0) return page(g, s, what, k + drop);
    shaken(g, jolt(k, 0, 12) + jolt(k, 0.3, 8), Math.floor(t * 30), () => TRUTH[what](g, s, k, b));
    hashtag(g, T[`${what}Tag`], k, what === "sun" ? 1 : 2); // sunlight: posted before it was thought about
    translation(g, s, T[`${what}Fine`], k, 0.3);
    g.flash(0.6 * (1 - seg(k, 0, 0.3)));
    return undefined;
  },
});
const first = pages("first", POEMS.slice(0, 4), FIRST);
const quick = pages("quick", POEMS.slice(4), QUICK);

const LEGEND = 4, BACK = 8, FALLS = 9.6, LOG = 11.6;
const rooms = {
  id: "rooms", beats: 17,
  draw(g, s) {
    const { b, t, T } = s;
    if (within(b, LEGEND, BACK)) return page(g, s, "legend", b - LEGEND);
    const down = ease.in(seg(b, FALLS, FALLS + 0.45));
    const wobble = within(b, BACK + 0.4, FALLS) ? Math.sin((b - BACK) * 9) * 0.014 * (b - BACK) : 0;
    shaken(g, jolt(b, FALLS + 0.45, 22) + jolt(b, LOG, 10), Math.floor(t * 30), () => {
      forest(g, "#cfeedd", "#eaf8dc", 700);
      if (b >= FALLS) logTower(g, W / 2, 704, 190, 250, {});
      if (down < 1) g.at(W / 2, 722, { rot: wobble }, () => tower(g, 0, 0, 268, 470, { t, sign: b < FALLS ? T.sign : "", flat: down }));
      else {
        g.path([[70, 772], [470, 772], [420, 716], [120, 716]]); // the painted board, on its face, and the stick that held it
        g.paint("#d9b98a", INK, 5);
        g.line(110, 744, 430, 744, "#b98a5e", 9);
        for (const x of [170, 370]) g.line(x, 722, x, 766, "#b98a5e", 9);
        for (let i = 0; i < 6; i++) { const p = seg(b, FALLS + 0.45, FALLS + 2.4); if (p < 1) g.puff(80 + i * 76, 760 - p * 60, 40 * (1 - p * 0.4), 1 - p); }
      }
      const saw = b >= FALLS + 0.4;
      g.mochi(HOST, "idle", 58, 800, 140, {});
      g.mochi(FOLLOWER, saw ? "hurt" : "idle", 92, 944, 166, bob(b, 0, 0.03));
      g.mochi(BUYER, saw ? "hurt" : "idle", 484, 806, 146, { ...bob(b, 0.3, 0.03), flip: true });
      g.mochi(TASTE, saw ? "hurt" : "idle", 448, 944, 166, bob(b, 0.5, 0.03));
      g.mochi(ASKER, "idle", W / 2, 946, 168, bob(b, 0, 0.03));
    });
    say(g, T.ask, W / 2, 760, b, 0.8, LEGEND, { size: 42, max: 430 });
    if (b >= FALLS + 0.45 && b < LOG) g.telop(T.fall, W / 2, 300, s.lang === "ja" ? 92 : 84, { fill: "#fff", scale: slam(b, FALLS + 0.45), rot: -0.08 });
    if (b >= LOG) translation(g, s, T.log, b, LOG);
    return undefined;
  },
};

const BOX = 6, AGAIN = 11;
const legend = {
  id: "legend", beats: 15, blink: 0.9,
  draw(g, s) {
    const { b, t, T } = s;
    if (b < BOX) {
      // the post: all of them, in the one room
      g.fill("#fff6f0");
      g.at(0, -46, {}, () => {
      g.rr(22, 158, W - 44, 690, 26, "#fffdf8", INK, 5);
      g.text(T.app, W / 2, 194, 28, { fill: "#ff6b8b" });
      const c = g.c;
      c.save();
      c.beginPath();
      c.rect(40, 222, 460, 440);
      c.clip();
      g.at(0, -118, {}, () => room(g, { log: true }));
      g.mochi(HOST, "idle", 270, 536, 190, {});
      g.mochi(BUYER, "win", 398, 560, 220, { rot: 0.12 });
      g.mochi(ASKER, "hurt", 108, 556, 190, { rot: -0.1, sx: 0.86 });
      g.mochi(FOLLOWER, "win", 196, 656, 236, { rot: -0.06, sx: 0.92, sy: 1.05 });
      g.mochi(TASTE, "win", 346, 660, 236, { rot: 0.06, sx: 0.92, sy: 1.05 });
      c.restore();
      g.rr(40, 222, 460, 440, 4, null, INK, 4);
      g.heart(72, 700, 17, "#ff6b8b", pop(b, 2.4, 0.3));
      if (b >= 2.4) g.text(T.likes, 104, 702, 27, { align: "left", max: 380 });
      g.text(T.post, 52, 752, 32, { align: "left", max: 430 });
      if (b >= 1) g.text(T.postTag, 52, 802, 28, { align: "left", fill: "#4a9be8", max: 430 });
      });
      return;
    }
    const off = b >= AGAIN;
    if (!off) {
      page(g, s, "box", b - BOX);
      translation(g, s, T.boxFine, b, BOX + 3, 430);
      return;
    }
    shaken(g, jolt(b, AGAIN, 18), Math.floor(t * 30), () => {
      g.rays(W / 2, 620, { turn: t * 0.8, a: "#ffd98a", b: "#ffc061" });
      dancer(g, FOLLOWER, 92, 860, 210, b, 1);
      dancer(g, TASTE, 448, 860, 210, b, 1, { k: 2 });
      // a cardboard box, held up like a crown, with a buyer in it already
      g.mochi(HOST, "idle", W / 2, 930, 210, {});
      g.mochi(BUYER, "win", W / 2, 610 - hop(b) * 14, 170, { ...bob(b * 2, 0, 0.1) });
      g.at(W / 2, 700 - hop(b) * 14, {}, () => {
        g.path([[-84, -96], [-118, -128], [-62, -128], [-40, -96]]); g.paint("#e9c48a", INK, 5);
        g.path([[84, -96], [118, -128], [62, -128], [40, -96]]); g.paint("#e9c48a", INK, 5);
        g.rr(-84, -98, 168, 112, 6, "#d9a86a", INK, 6);
        g.rr(-12, -96, 24, 108, 0, "#c48f55", null, 0);
      });
    });
    g.telop(T.again, W / 2, 262, s.lang === "ja" ? 62 : 52, { fill: "#fff", scale: slam(b, AGAIN), rot: -0.04, max: W - 40 });
  },
};

const cta = ctaScene(8);

// ------------------------------------------------------------------ the sound
// Its own tune: a dance in A minor, four kicks to the bar. A verse stops it dead (one held chord and a slow drum), and what
// it means starts it again. When Hedgehog asks its question there is no music at all.

const MINOR = ["E4", "G4", "A4", "B4", "C5", "D5", "E5", "F5", "G5", "A5", "B5", "C6", "D6", "E6"];
const FEET = ["9-9-8-69", "7-7-6-46", "8-8-b-a8", "a-8a-6--"]; // over Am, F, C, G
const CHORDS = ["Am", "F", "C", "G"];
const dance = (beats, extra = {}) => band(beats, { chords: CHORDS, drums: "khkskhks", bass: 0.46, bassStyle: "octave", arp: 0.07, arpStyle: "strum", scale: MINOR, melody: FEET, wave: "p25", lead: 0.24, ...extra });
const hush = (beats, chord) => band(beats, { chords: [chord], drums: "t.....t.", bass: 0.24, bassStyle: "root", arp: 0.08, arpStyle: "pad", scale: MINOR, melody: ["2__4__6_"], wave: "tri", lead: 0.2 });
const turned = (round, lead) => (beats) => Array.from({ length: Math.round(beats / round) }, (_, i) => [
  ...shifted(hush(round / 2, CHORDS[i % 4]), i * round),
  ...shifted(dance(round / 2, { chords: [CHORDS[i % 4]], melody: [FEET[i % 4]], lead: lead + i * 0.015 }), i * round + round / 2),
]).flat();
const WHOOSH = { voices: [{ w: "noise", f: 700, f2: 5200, t: 0, d: 0.35, v: 0.4 }, { w: "noise", f: 5200, f2: 500, t: 0.35, d: 0.45, v: 0.4 }] };
const DRIP = { voices: [...tone("tri", 1500, 700, 0.06, 0.4), ...shifted(tone("tri", 1900, 900, 0.06, 0.3), 0.6), ...shifted(tone("tri", 1300, 600, 0.06, 0.35), 1.1)] };
const THUD = { voices: [{ w: "noise", f: 900, f2: 160, t: 0, d: 0.08, v: 0.5 }, ...tone("tri", 180, 70, 0.12, 0.5)] };
const SPLASH = { voices: [{ w: "noise", f: 2400, f2: 700, t: 0, d: 0.3, v: 0.35 }, ...shifted(tone("tri", 500, 1100, 0.1, 0.3), 0.4)] };
const CREAK = { voices: tone("p12", 150, 320, 0.7, 0.28) };
const SNAP = { voices: [{ w: "noise", f: 8200, f2: 5200, t: 0, d: 0.03, v: 0.4 }, { w: "noise", f: 6000, f2: 3600, t: 0.09, d: 0.04, v: 0.35 }] };
const STOP = { voices: [...tone("p25", 900, 110, 0.4, 0.3)] };
const STAMP = { voices: [{ w: "noise", f: 1600, f2: 300, t: 0, d: 0.06, v: 0.55 }, ...tone("tri", 240, 90, 0.09, 0.5)] };
const FLOP = { voices: [{ w: "noise", f: 1500, f2: 140, t: 0, d: 0.22, v: 0.7 }, ...tone("tri", 130, 48, 0.3, 0.7), ...shifted([{ w: "noise", f: 700, f2: 200, t: 0, d: 0.35, v: 0.18 }], 0.5)] };
const WIND = { voices: [{ w: "noise", f: 500, f2: 1300, t: 0, d: 0.6, v: 0.14 }] };

const MUSIC = {
  open: (beats) => [
    ...band(4, { chords: ["Am"], drums: "k.k.k.ks", bass: 0.4, bassStyle: "octave", arp: 0.08, arpStyle: "pluck", scale: MINOR, melody: ["6-9-b-d-"], wave: "p25", lead: 0.22 }),
    ...shifted(hush(TITLE - POEM, "Am"), POEM), ...shifted(dance(beats - TITLE, { lead: 0.28 }), TITLE),
  ],
  first: turned(FIRST, 0.2),
  quick: turned(QUICK, 0.24),
  rooms: (beats) => [
    ...shifted(hush(BACK - LEGEND, "Dm"), LEGEND),
    ...shifted(band(beats - LOG, { chords: ["Am", "E"], drums: "k...k...", bass: 0.4, bassStyle: "root", arp: 0.06, arpStyle: "pluck", scale: MINOR, melody: ["9---6---", "7-5-3---"], wave: "tri", lead: 0.3 }), LOG),
  ],
  legend: (beats) => [
    ...band(BOX, { chords: ["F", "G"], drums: "k..hk..h", bass: 0.3, bassStyle: "root", arp: 0.08, arpStyle: "pluck", scale: MINOR, melody: ["7-6-4-6-", "8-6-5---"], wave: "tri", lead: 0.26 }),
    ...shifted(hush(AGAIN - BOX - 0.5, "Am"), BOX), ...shifted(dance(beats - AGAIN, { lead: 0.3 }), AGAIN),
  ],
  cta: (beats) => [
    ...dance(beats - 1, { lead: 0.2 }),
    ...shifted([{ w: "p50", f: note("A5"), t: 0, d: 0.6, v: 0.24 }, { w: "p25", f: note("C6"), t: 0, d: 0.6, v: 0.2 }, { w: "p25", f: note("E6"), t: 0, d: 0.6, v: 0.18 }, { w: "tri", f: note("A2"), t: 0, d: 0.7, v: 0.6 }, { w: "noise", f: 5200, f2: 3000, t: 0, d: 0.05, v: 0.3 }], beats - 1), // the last step lands, together
  ],
};
const REAL = { king: [0, "select", 0.4], rain: [0.6, DRIP, 0.9], sun: [2.2, STOP, 0.8], time: [0.5, WHOOSH, 0.9], space: [0.6, THUD, 0.9], sea: [0.6, SPLASH, 0.9], level: [0.1, CREAK, 0.8], quiet: [0.6, WIND, 1] };
const cuesOf = (list, round) => (T) => list.flatMap((id, i) => {
  const at = i * round, real = at + round / 2;
  return [[at + 0.1, { say: T[id], who: "host", slow: true }, 0.5], [real, "swish", 0.35], [real + 0.3, STAMP, 0.9], [real + (id === "sun" ? 1 : 2), SNAP, 0.9], [real + REAL[id][0], REAL[id][1], REAL[id][2]]];
});
const CUES = {
  open: (T) => [[0.1, "bighit", 0.5], [0.2, { say: T.hook1, who: "asker" }, 0.5], [2, "bighit", 0.8], [2.1, "star", 0.4], [POEM + 0.1, { say: T.chosen, who: "host", slow: true }, 0.5], [POEM + 3, STAMP, 0.9], [TITLE, "bighit", 0.7], [TITLE + 1, "bighit", 0.8], [TITLE + 2.5, SNAP, 0.9]],
  first: (T) => [...cuesOf(POEMS.slice(0, 4), FIRST)(T), [2 * FIRST + 4 + 2.4, { say: T.wait, who: "sunflower", slow: true }, 0.6]],
  quick: (T) => [...cuesOf(POEMS.slice(4), QUICK)(T), [QUICK / 2 + 1.2, { say: T.two, who: "buyer" }, 0.65]],
  rooms: (T) => [[0, STOP, 0.7], [0.8, { say: T.ask, who: "asker", slow: true }, 0.6], [LEGEND + 0.1, { say: T.legend, who: "host", slow: true }, 0.55], [BACK + 0.4, CREAK, 0.6], [FALLS + 0.4, FLOP, 1], [LOG, STAMP, 1], [LOG + 1.4, "huh", 0.5]],
  legend: (T) => [[0, SNAP, 1], [1, { say: T.post, who: "sunflower" }, 0.5], [2.4, "pon", 0.4], [BOX + 0.1, { say: T.box, who: "host", slow: true }, 0.5], [BOX + 3, STAMP, 0.9], [AGAIN, "bighit", 0.8], [AGAIN + 0.2, { say: T.two, who: "buyer" }, 0.6], [AGAIN + 1, "star", 0.4]],
  cta: () => [[0.1, "evolved", 0.4], [1.3, "pon", 0.5]],
};

export const show = makeShow({
  id: "mansion-poem",
  host: HOST,
  text: TEXT,
  cast: [BUYER, FOLLOWER, TASTE, ASKER, "rocket"],
  scenes: [open, first, quick, rooms, legend, cta],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("D4"), buyer: note("B5"), sunflower: note("G5"), asker: note("E5") },
  blink: 0.3,
  bar: "#f2b632",
  bpm: 144,
});

export { TEXT, POEMS, STAIRS, STEPS };
