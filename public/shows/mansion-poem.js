// 「ポエムに おどらされて」 (Dancing to the Brochure), on Mushroom Mochi's own channel. Two ways of saying nothing about a
// home. In Japan Mushroom Mochi, the forest's estate agent, WHISPERS a poem about destiny (マンションポエム: the grand
// verse on Japanese apartment brochures), and the tiny print under it says what is really there. In America Peacock Mochi
// SHOUTS the words of a listing (COZY! OPEN CONCEPT!), and the tiny print does the same. Sunflower Mochi and Toro Mochi,
// who want to be seen living somewhere splendid, cannot help dancing to either (おどらされる: to be made to dance, to be
// taken in), and post every drip and every crooked floor as a way of life. Then Hedgehog Mochi, who
// has a one-room home from the same agent and loves it, asks how many rooms there are. The legend and the lifestyle turn out to be the front door and the back door of one
// log, with one room in it.
// The two countries get four jokes each, the same length, over the same dance: neither is the odd one. Nobody is lied to
// (every word is true in the small print) and nobody loses anything. The poems and the slogans are the game's own.
// 144 BPM, 106 beats (44.2 s), then the card. The scene's other pieces: the map spot `mushroom` (the show home), the lesson
// `home-ads`, the badge praise-writer, and three posts on もちグラム.
//   node scripts/make-show-video.mjs mansion-poem ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, bob, within, shaken, jolt, sweat, ctaScene, band, tone, shifted, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "mushroom"; // the poems, whispered
const CRIER = "peacock"; // the listing, shouted
const FOLLOWER = "sunflower"; // dances to whatever is brightest
const TASTE = "sushi"; // dances to whatever sounds expensive
const ASKER = "hedgehog"; // "So... how many rooms?"
const STAIRS = 312, STEPS = 4000;
const POEMS = ["king", "rain", "sun", "time"];
const SHOUTS = ["cozy", "open", "steps", "character"];
const GOLD = "#f3d27a", NIGHT = "#15131f", WOOD = "#c79a6b", BARK = "#8a5f42", MOSS = "#8fd19e";

const TEXT = {
  ja: {
    channel: "キノコ不動産", inJapan: "日本：ささやく", inUsa: "アメリカ：さけぶ",
    chosen: "森が、えらんだ。\n世界で ただ 一人、\nきみを。", chosenFine: "※ 全員に 送って います", title1: "ポエムに", title2: "おどらされて",
    king: "天空の 頂で、\n王が\n目覚める。", kingFine: "※ 階だん 312だん。エレベーター なし", kingTag: "#空と くらす",
    rain: "雨。それは、\n天から きみへの\n手紙。", rainFine: "※ 雨もり します", rainTag: "#水の ある くらし",
    sun: "太陽さえ、\nきみに\nえんりょ する。", sunFine: "※ 日当たり なし", sunTag: "#まっくら 美人", wait: "……え？",
    time: "時間が、\nきみの 前に\nひざまずく。", timeFine: "※ 駅まで 5分（ロケットもちの 場合）", timeTag: "#駅ちか",
    toUsa: "じゃあ、アメリカは？",
    cozy: "いごこち\nばつぐん！", cozyFine: "※ ドアが ベッドに 当たります", cozyTag: "#ミニマルな くらし",
    open: "かべの ない\n自由！", openFine: "※ おふろは 台所に あります", openTag: "#おふろで ディナー",
    steps: "公園まで\nほんの 数歩！", stepsFine: "※ 4,000歩 です", stepsTag: "#毎日が 旅",
    character: "個性\nたっぷり！", characterFine: "※ 全部 ななめ です", characterTag: "#ななめの 美学",
    ask: "あの… 何部屋\nですか？", legend: "伝説に、\n部屋の 数は ない。", lifestyle: "部屋じゃ ないわ、\n生き方よ！",
    front: "表", back: "うら", same: "同じ 丸太。", one: "1部屋",
    post: "伝説に 住んで います。", postTag: "#広い（気持ちが）", likes: "いいね 2（おたがい）", app: "もちグラム",
    box: "四つの かべ。\n無限の 宇宙。", boxShout: "かべの ない\n自由！", again: "また おどってる！",
    ctaLine: "ぼくの 家は きみの スマホ：むりょうで あそぶ", next: "つぎ：犬小屋 を ポエムに",
  },
  en: {
    channel: "Mushroom Homes", inJapan: "Japan: whisper it", inUsa: "America: SHOUT it",
    chosen: "The forest has chosen.\nIn all the world,\nonly you.", chosenFine: "* sent to everybody", title1: "DANCING TO", title2: "THE BROCHURE",
    king: "At the summit\nof the heavens,\na king awakens.", kingFine: "* 312 stairs. No elevator", kingTag: "#livingwiththesky",
    rain: "Rain. It is a letter\nto you,\nfrom heaven.", rainFine: "* the roof leaks", rainTag: "#indoorwaterfall",
    sun: "Even the sun\nholds back\nbefore you.", sunFine: "* no sunlight", sunTag: "#moodlighting", wait: "...Wait.",
    time: "Time itself\nkneels\nbefore you.", timeFine: "* station 5 min (if you are Rocket Mochi)", timeTag: "#soclosetoeverything",
    toUsa: "So how about America?",
    cozy: "SO COZY!", cozyFine: "* the door hits the bed", cozyTag: "#minimalist",
    open: "OPEN\nCONCEPT!", openFine: "* the bathtub is in the kitchen", openTag: "#dinnerinthetub",
    steps: "STEPS FROM\nTHE PARK!", stepsFine: "* 4,000 steps", stepsTag: "#everydayisajourney",
    character: "TONS OF\nCHARACTER!", characterFine: "* everything is crooked", characterTag: "#itstheangle",
    ask: "Um... how many\nrooms is it?", legend: "A legend\nhas no number\nof rooms.", lifestyle: "It's not a room,\nit's a LIFESTYLE!",
    front: "FRONT", back: "BACK", same: "SAME LOG.", one: "1 ROOM",
    post: "We live in a legend.", postTag: "#spacious (in spirit)", likes: "2 likes (each other's)", app: "Mochigram",
    box: "Four walls.\nInfinite universe.", boxShout: "OPEN\nCONCEPT!", again: "There they go again!",
    ctaLine: "My home is your phone. Play FREE", next: "Next: a poem for a doghouse",
  },
};

// ------------------------------------------------------------------ words

const SERIF = "'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', Georgia, serif";
/** A poem, as a brochure sets it: in Japanese down the page from the right, in English in the middle, line by line. */
function poem(g, s, str, b, { x = W / 2, y = 430, size = 58, fill = GOLD } = {}) {
  const c = g.c;
  const lines = String(str).split("\n");
  c.save();
  c.fillStyle = fill;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.shadowColor = "rgba(243,210,122,0.6)";
  c.shadowBlur = 18;
  if (s.lang !== "ja") {
    c.font = `700 ${size * 0.86}px ${SERIF}`;
    size *= Math.min(1, (W - 56) / Math.max(...lines.map((line) => c.measureText(line).width)));
  }
  lines.forEach((line, i) => {
    c.globalAlpha = seg(b, 0.1 + i * 0.5, 0.6 + i * 0.5);
    if (s.lang === "ja") {
      c.font = `700 ${size}px ${SERIF}`;
      const px = x + ((lines.length - 1) / 2 - i) * size * 1.75;
      let py = y - 220 + i * 46;
      for (const ch of line) {
        if (ch === " ") { py += size * 0.22; continue; }
        const mark = ch === "、" || ch === "。";
        c.fillText(ch, px + (mark ? size * 0.6 : 0), py - (mark ? size * 0.52 : 0));
        py += mark ? size * 0.5 : size * 1.04;
      }
    } else {
      c.font = `700 ${size * 0.86}px ${SERIF}`;
      c.fillText(line, x, y + (i - (lines.length - 1) / 2) * size * 1.35);
    }
  });
  c.restore();
}
/** The small print: a line so small that a glass comes and holds itself over it. */
function finePrint(g, str, b, at, y = 868) {
  if (b < at) return;
  const k = ease.back(seg(b, at, at + 0.35));
  g.at(W / 2, y, { scale: k }, () => {
    g.rr(-246, -31, 470, 62, 31, "#fffdf6", INK, 5);
    g.line(214, 22, 244, 56, INK, 13);
    g.text(str, -10, 2, 26, { max: 420 });
    g.path([[-222, -16], [-204, -20]], false);
    g.paint(null, "rgba(127,196,240,0.8)", 5);
  });
}
/** What the dancers make of it, for their followers. */
function hashtag(g, str, b, at) {
  if (b < at) return;
  g.flash(0.75 * (1 - seg(b, at, at + 0.4)));
  g.at(W / 2, 226, { scale: slam(b, at, 0.35), rot: -0.04 }, () => {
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
const PAIR = (g, b, much, { y = 800, h = 220, gap = 116, wear = null, pose = null } = {}) => {
  dancer(g, FOLLOWER, W / 2 - gap, y, h, b, much, { wear, pose });
  dancer(g, TASTE, W / 2 + gap, y, h, b, much, { k: 2, wear, pose });
};

// ------------------------------------------------------------------ the log

/** The one room, from inside: rings of wood, a round window, a shelf. `back` is the same room from the other door. */
function room(g, { back = false, dark = 0, floor = 770 } = {}) {
  g.at(back ? W : 0, 0, { sx: back ? -1 : 1, sy: 1 }, () => {
    g.fill(back ? "#f3dcbc" : "#e4c39a");
    for (let i = 0; i < 9; i++) { g.c.beginPath(); g.c.ellipse(330, 420, 60 + i * 62, 80 + i * 74, 0.05, 0, Math.PI * 2); g.paint(null, back ? "rgba(199,154,107,0.35)" : "rgba(138,95,66,0.28)", 6); }
    for (const [x, y, r] of [[80, 330, 22], [470, 560, 17], [452, 300, 13]]) { g.oval(x, y, r, r * 1.3, "rgba(138,95,66,0.35)", "rgba(90,58,44,0.4)", 3); g.oval(x, y, r * 0.45, r * 0.6, "rgba(90,58,44,0.35)", null, 0); }
    g.c.fillStyle = "#b98a5e";
    g.c.fillRect(0, floor, W, H - floor);
    g.line(0, floor, W, floor, INK, 5);
    for (let i = 0; i < 4; i++) g.line(0, floor + 46 + i * 46, W, floor + 46 + i * 46, "rgba(90,50,20,0.16)", 3);
    // moss in the corner, and the little mushroom lamp: the same ones, whichever door you came in by
    for (let i = 0; i < 6; i++) g.oval(18 + i * 17, floor - 2 - (i % 2) * 6, 19, 13, MOSS, "rgba(90,58,44,0.4)", 3);
    g.rr(474, floor - 54, 18, 52, 8, "#fffdf6", INK, 4);
    g.c.beginPath(); g.c.ellipse(483, floor - 52, 38, 30, 0, Math.PI, 0); g.c.closePath(); g.paint("#ff9a8a", INK, 4);
    for (const d of [-16, 6]) g.oval(483 + d, floor - 66, 5, 5, "#fffdf6", null, 0);
  });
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
/** Night, stars, and one shaft of light: where a poem is said. */
function brochure(g, s, k, feet = 918) {
  g.sky("#0b0a14", "#2a2440");
  for (let i = 0; i < 40; i++) g.oval(rnd(i) * W, rnd(i + 50) * 640, 1.5 + rnd(i + 9) * 2, 1.5 + rnd(i + 9) * 2, `rgba(255,240,200,${0.25 + 0.6 * Math.abs(Math.sin(s.t * 2 + i))})`, null, 0);
  g.path([[W / 2 - 30, 0], [W / 2 + 30, 0], [W / 2 + 230, H], [W / 2 - 230, H]]);
  g.paint("rgba(243,210,122,0.08)", null, 0);
  g.c.fillStyle = "#0b0a14";
  g.c.fillRect(0, feet - 38, W, H);
  g.mochi(HOST, "idle", 84, feet, 170 + k * 4, {}); // it does not move: only the words get bigger
}

// ------------------------------------------------------------------ what is really there

const TRUTH = {
  king(g, s, k, b) {
    g.sky("#bfe6ff", "#eef9ff");
    for (let i = 0; i < 6; i++) { const y = ((rnd(i) * H + s.t * 260) % (H + 160)) - 80; g.oval(rnd(i + 3) * W, y, 66, 26, "#fff", null, 0); }
    g.rr(120, -20, 300, H + 40, 0, WOOD, INK, 6);
    for (let i = 0; i < 6; i++) g.line(150 + i * 48, 0, 154 + i * 48, H, "rgba(90,58,44,0.22)", 5);
    const run = (s.t * 230) % 80;
    for (let i = -1; i < 13; i++) { const y = i * 80 + run; g.path([[96, y + 34], [444, y - 6], [444, y + 14], [96, y + 54]]); g.paint("#e9c79c", INK, 4); }
    dancer(g, FOLLOWER, 196, 720, 200, b, 0.45, { rot: 0.08 });
    dancer(g, TASTE, 346, 610, 200, b, 0.45, { k: 2, rot: 0.08 });
    sweat(g, 236, 520, b, 1.2);
    sweat(g, 392, 410, b, 1.2);
    g.at(438, 318, { scale: pop(k, 0.3, 0.3), rot: 0.06 }, () => { g.rr(-74, -34, 148, 68, 12, "#fffdf6", INK, 5); g.text(`${Math.min(STAIRS, 41 + Math.floor(k * 9))} / ${STAIRS}`, 0, 2, 30, { max: 130 }); });
  },
  rain(g, s, k, b) {
    room(g);
    for (let i = 0; i < 9; i++) {
      const x = 46 + i * 56, p = frac(s.t * 1.7 + rnd(i));
      g.at(x, lerp(130, 700, p), {}, () => { g.path([[0, -20], [9, 2], [0, 13], [-9, 2]]); g.paint("#8fd3ff", INK, 3); });
    }
    for (const [x, c] of [[50, "#ff9a8a"], [270, "#ffe08a"], [492, "#a9dfc4"]]) { g.path([[x - 40, 766], [x + 40, 766], [x + 28, 832], [x - 28, 832]]); g.paint(c, INK, 5); g.oval(x, 766, 40, 10, "#8fd3ff", INK, 4); }
    const pail = (g2, { mid, top }) => { g2.path([[mid - 46, top - 44], [mid + 46, top - 44], [mid + 32, top + 16], [mid - 32, top + 16]]); g2.paint("#7fc4f0", INK, 4); g2.oval(mid, top - 44, 46, 11, "#d7f0ff", INK, 4); };
    PAIR(g, b, 0.6, { wear: [pail], y: 812 });
  },
  sun(g, s, k, b) {
    const seen = k >= 2.2; // Sunflower has understood
    room(g, { dark: 0.72 });
    dancer(g, TASTE, W / 2 + 104, 800, 220, b, 0.75, { k: 2 });
    if (!seen) dancer(g, FOLLOWER, W / 2 - 104, 800, 220, b, 0.95);
    else g.mochi(FOLLOWER, "hurt", W / 2 - 104, 800, 220, { sy: 1 - 0.1 * ease.out(seg(k, 2.2, 2.6)) });
    g.flash(seen ? 0.32 : 0.46, "#0e0c18");
    if (seen) say(g, s.T.wait, W / 2 - 104, 566, k, 2.2, 9, { size: 38 });
  },
  time(g, s, k, b) {
    forest(g, "#ffe3c4", "#fff3df");
    g.streaks(3, { count: 12, color: "rgba(255,255,255,0.8)", shift: s.t * 1500, top: 420, bottom: 800 });
    const zoom = lerp(-160, W + 260, seg(k, 0.4, 1.7));
    PAIR(g, b, 0.85, { y: 830 });
    g.mochi("rocket", "win", zoom, 606, 220, { rot: 0.6 });
    for (let i = 0; i < 5; i++) g.puff(zoom - 110 - i * 46, 560 + (i % 2) * 20, 26 - i * 3, 0.9);
    g.at(448, 330, { scale: pop(k, 0.2, 0.3) }, () => { g.line(0, 30, 0, 460, INK, 9); g.rr(-68, -40, 136, 76, 12, "#4a9be8", INK, 5); g.text(s.lang === "ja" ? "駅" : "STATION", 0, 0, s.lang === "ja" ? 46 : 27, { fill: "#fff", max: 120 }); });
  },
  cozy(g, s, k, b) {
    room(g, { back: true });
    // the bed fills the room; the door opens a hand's breadth, and hits it, on the beat
    const hit = hop(b) * 0.12;
    g.rr(44, 640, 380, 170, 26, "#ffb9c4", INK, 6);
    g.rr(60, 610, 96, 66, 22, "#fffdf6", INK, 5);
    g.rr(30, 560, 22, 260, 8, "#b98a5e", INK, 5);
    g.at(506, 820, { sx: 0.42 + hit }, () => { g.rr(-190, -420, 190, 420, 10, "#6fbf9b", INK, 6); g.oval(-160, -210, 11, 11, GOLD, INK, 4); });
    dancer(g, FOLLOWER, 166, 700, 190, b, 0.5);
    dancer(g, TASTE, 312, 700, 190, b, 0.5, { k: 2 });
    if (hop(b) > 0.8) g.star(430, 560, 34, "#fff3a8", { rot: b });
  },
  open(g, s, k, b) {
    room(g, { back: true });
    g.rr(20, 560, 200, 214, 12, "#dfe7f0", INK, 5); // the cooker
    g.rr(44, 640, 152, 96, 10, "#59606d", INK, 4);
    g.rr(56, 510, 124, 56, 12, "#ff9a8a", INK, 5);
    for (let i = 0; i < 3; i++) g.puff(80 + i * 38, 480 - frac(s.t * 0.7 + i / 3) * 110, 17, 0.8 * (1 - frac(s.t * 0.7 + i / 3)));
    dancer(g, FOLLOWER, 126, 512, 170, b, 0.35); // on the pan's lid: there is nowhere else
    dancer(g, TASTE, 376, 790, 230, b, 0.55, { k: 2 });
    g.c.beginPath(); g.c.roundRect(238, 668, 282, 146, [18, 18, 70, 70]); g.paint("#fffdf6", INK, 6);
    g.rr(226, 656, 306, 26, 13, "#fffdf6", INK, 5);
    for (let i = 0; i < 9; i++) g.oval(250 + i * 32, 652 - (i % 2) * 14 - hop(b, i * 0.2) * 8, 21, 19, "rgba(225,243,255,0.95)", INK, 3);
    g.line(500, 660, 500, 560, INK, 12);
    g.line(500, 560, 462, 560, INK, 12);
  },
  steps(g, s, k, b) {
    g.sky("#ffd9a8", "#fff1da");
    // the road goes on, and on, and the park is that dot
    for (let i = 7; i >= 0; i--) { const y = 420 + i * 74; g.path([[-20, y + 60], [120, y - 20 + (i % 2) * 30], [330, y + 14 - (i % 2) * 40], [560, y + 40], [560, H], [-20, H]]); g.paint(i % 2 ? "#b9e6a8" : "#a9d98f", "rgba(90,58,44,0.35)", 3); }
    g.path([[250, 418], [262, 418], [330, 560], [230, 690], [420, 960], [130, 960], [170, 690], [290, 560]]);
    g.paint("#f6e3c0", INK, 4);
    g.oval(256, 398, 15, 15, "#59b36b", INK, 3);
    g.line(256, 412, 256, 420, INK, 4);
    dancer(g, FOLLOWER, 190, 820, 200, b, 0.7);
    dancer(g, TASTE, 356, 838, 200, b, 0.7, { k: 2 });
    g.at(W / 2, 326, { scale: pop(k, 0.3, 0.3) }, () => { g.rr(-130, -38, 260, 76, 16, "#2e2a33", INK, 5); g.text(`${Math.floor(lerp(1, 187, seg(k, 0.3, 4)))} / ${STEPS.toLocaleString("en-US")}`, 0, 2, 36, { fill: "#9dffb0", max: 236 }); });
  },
  character(g, s, k, b) {
    const tilt = -0.26 * ease.out(seg(k, 0, 0.4));
    g.fill("#f3dcbc");
    g.at(W / 2, 600, { rot: tilt, scale: 1.35 }, () => {
      g.at(-W / 2, -600, {}, () => {
        room(g, { back: true });
        g.rr(90, 390, 116, 116, 12, "#bfe6ff", INK, 5);
        g.line(148, 390, 148, 506, INK, 4);
        g.at(380, 430, { rot: 0.5 }, () => { g.rr(-46, -56, 92, 112, 6, GOLD, INK, 5); g.rr(-30, -40, 60, 80, 2, "#fffdf6", INK, 3); });
      });
    });
    PAIR(g, b, 1, { y: 760 });
    const roll = seg(k, 0.4, 3.4);
    g.oval(lerp(480, 40, roll), lerp(730, 884, roll), 23, 23, "#ff8fa3", INK, 4); // it will not stay on any floor in here
  },
};

// ------------------------------------------------------------------ the scenes

const TITLE = 5;
const open = {
  id: "open", beats: 10, chips: false,
  draw(g, s) {
    const { b, t, T } = s;
    if (b < TITLE) {
      brochure(g, s, 0, 856);
      poem(g, s, T.chosen, b, { size: 60, y: 400 });
      finePrint(g, T.chosenFine, b, 3, 904);
      return;
    }
    shaken(g, jolt(b, TITLE, 16) + jolt(b, TITLE + 1, 18), Math.floor(t * 30), () => {
      g.rays(W / 2, 600, { turn: t * 0.6, a: "#ffd98a", b: "#ffc061" });
      for (let i = 0; i < 9; i++) { const p = frac(t * 0.35 + rnd(i)); g.at(rnd(i + 5) * W, p * (H + 100) - 50, { rot: p * 7 + i }, () => { g.rr(-26, -34, 52, 68, 5, NIGHT, INK, 3.5); g.line(-12, -14, 12, -14, GOLD, 4); g.line(-12, 0, 12, 0, GOLD, 4); }); } // the leaflet: everybody's
      PAIR(g, b, 0.95, { y: 850, h: 270, gap: 122 });
      selfie(g, 40, 640, b, -0.3);
      selfie(g, 500, 640, b + 1, 0.3);
      g.mochi(HOST, "idle", W / 2, 940, 180, {});
      g.telop(T.title1, W / 2, 214, s.lang === "ja" ? 78 : 62, { fill: "#fff", scale: slam(b, TITLE) });
      g.telop(T.title2, W / 2, 330, s.lang === "ja" ? 84 : 76, { scale: slam(b, TITLE + 1), rot: 0.05 * Math.sin(b * Math.PI) });
    });
    g.flash(0.9 * (1 - seg(b, TITLE, TITLE + 0.5)));
  },
};

const ROUND = 8, DROP = 4; // beats a joke, and the beat its small print comes on
const TAG = DROP + 2;
const japan = {
  id: "japan", beats: POEMS.length * ROUND, label: "inJapan",
  draw(g, s) {
    const { b, t, T } = s;
    const n = Math.min(POEMS.length - 1, Math.floor(b / ROUND));
    const k = b - n * ROUND;
    const id = POEMS[n];
    if (k < DROP) {
      brochure(g, s, n);
      poem(g, s, T[id], k, { size: 58 + n * 3 });
      return;
    }
    shaken(g, jolt(k, DROP, 12), Math.floor(t * 30), () => TRUTH[id](g, s, k - DROP, b));
    finePrint(g, T[`${id}Fine`], k, DROP + 0.3);
    if (id !== "sun") hashtag(g, T[`${id}Tag`], k, TAG);
    else hashtag(g, T.sunTag, k, DROP + 1); // posted before it was thought about
    g.flash(0.7 * (1 - seg(k, DROP, DROP + 0.3)));
  },
};

const usa = {
  id: "usa", beats: SHOUTS.length * ROUND, label: "inUsa",
  draw(g, s) {
    const { b, t, T } = s;
    const n = Math.min(SHOUTS.length - 1, Math.floor(b / ROUND));
    const k = b - n * ROUND;
    const id = SHOUTS[n];
    if (k < DROP) {
      const first = n === 0 && k < 1.6; // over the sea, first
      shaken(g, first ? 0 : jolt(k, n ? 0.3 : 1.7, 20) + 2.5, Math.floor(t * 30), () => {
        g.rays(W / 2, 430, { turn: t * 0.9, a: ["#ff8fa3", "#7fc4f0", "#ffd35c", "#a9dfc4"][n], b: ["#ff6f88", "#5bb0e8", "#ffbe3d", "#84cfa9"][n] });
        g.dots("rgba(255,255,255,0.3)", 44, 6, t * 60);
        g.mochi(CRIER, first ? "idle" : "win", W / 2, 940 - (first ? 0 : hop(b * 2) * 26), 400 + n * 14, { ...bob(b * 2, 0, 0.1), rot: Math.sin(b * Math.PI) * 0.05 });
        if (first) g.telop(T.toUsa, W / 2, 330, 52, { fill: "#fff", scale: slam(k, 0.1), max: W - 40 });
        else {
          const at = n ? 0.3 : 1.7;
          g.burst(W / 2, 338, 214, { points: 18, fill: "#fffdf6", depth: 0.86, rot: t * 0.5, scale: pop(k, at, 0.3) });
          g.telop(T[id], W / 2, 338, s.lang === "ja" ? 74 : 80, { fill: "#ff3d5a", scale: slam(k, at, 0.35) * (1 + 0.05 * hop(b * 2)), rot: -0.06, max: W - 60 });
        }
      });
      return;
    }
    shaken(g, jolt(k, DROP, 12), Math.floor(t * 30), () => TRUTH[id](g, s, k - DROP, b));
    finePrint(g, T[`${id}Fine`], k, DROP + 0.3);
    hashtag(g, T[`${id}Tag`], k, TAG);
    g.flash(0.7 * (1 - seg(k, DROP, DROP + 0.3)));
  },
};

const LEGEND = 4, LIFE = 8, SAME = 12;
const rooms = {
  id: "rooms", beats: 18,
  draw(g, s) {
    const { b, t, T } = s;
    if (b < SAME) {
      // two agents, two doors, and the wall between them
      const c = g.c;
      for (const [left, who, words, at, until, colour] of [[true, HOST, T.legend, LEGEND, LIFE, "#2a2440"], [false, CRIER, T.lifestyle, LIFE, SAME, "#ff8fa3"]]) {
        c.save();
        c.beginPath();
        c.rect(left ? 0 : W / 2, 0, W / 2, H);
        c.clip();
        g.fill(colour);
        if (!left) for (let i = 0; i < 8; i++) { g.path([[405, 420], [405 + Math.cos(i * 0.785 + t) * 700, 420 + Math.sin(i * 0.785 + t) * 700], [405 + Math.cos(i * 0.785 + t + 0.39) * 700, 420 + Math.sin(i * 0.785 + t + 0.39) * 700]]); g.paint("rgba(255,255,255,0.22)", null, 0); }
        else for (let i = 0; i < 20; i++) g.oval(rnd(i) * 270, rnd(i + 30) * 600, 2, 2, "rgba(255,240,200,0.7)", null, 0);
        const x = left ? 135 : 405;
        c.beginPath(); c.roundRect(x - 74, 330, 148, 260, [74, 74, 0, 0]); g.paint(left ? "#e8545f" : "#6fbf9b", INK, 6);
        g.oval(x + 46, 470, 9, 9, GOLD, INK, 3);
        g.mochi(who, !left && within(b, at, until) ? "win" : "idle", x, 640, 200, !left && within(b, at, until) ? bob(b * 2, 0, 0.1) : {});
        c.restore();
      }
      g.line(W / 2, 0, W / 2, 660, INK, 8);
      g.c.fillStyle = "#a9d98f";
      g.c.fillRect(0, 640, W, H - 640);
      g.line(0, 640, W, 640, INK, 5);
      g.mochi(FOLLOWER, "idle", 82, 880, 170, bob(b, 0, 0.03));
      g.mochi(TASTE, "idle", 458, 880, 170, bob(b, 0.5, 0.03));
      g.mochi(ASKER, "idle", W / 2, 930, 230, bob(b, 0, 0.03));
      say(g, T.ask, W / 2, 684, b, 0.8, LEGEND, { size: 40, max: 420 });
      if (within(b, LEGEND, LIFE)) {
        g.rr(24, 136, W - 48, 190, 14, NIGHT, GOLD, 5); // the brochure again: the same gold on the same night
        poem(g, { ...s, lang: "en" }, T.legend, b - LEGEND, { y: 231, size: s.lang === "ja" ? 54 : 46 });
      }
      if (b >= LIFE) g.telop(T.lifestyle, W / 2, 246, s.lang === "ja" ? 54 : 56, { fill: "#fff", scale: slam(b, LIFE), rot: 0.04, max: W - 30 });
      return;
    }
    const k = b - SAME;
    shaken(g, jolt(k, 0, 20) + jolt(k, 2, 14), Math.floor(t * 30), () => {
      forest(g);
      logTower(g, W / 2, 800, 236, 330, { door: null });
      for (const [side, colour, word] of [[-1, "#e8545f", T.front], [1, "#6fbf9b", T.back]]) {
        g.c.beginPath(); g.c.roundRect(W / 2 + side * 88 - 30, 702, 60, 100, [30, 30, 0, 0]); g.paint(colour, INK, 5);
        g.chip(word, W / 2 + side * 88, 670, { size: 22, align: "center", scale: pop(k, 0.4, 0.3) });
      }
      g.mochi(HOST, "idle", 74, 830, 170, {});
      g.mochi(CRIER, "hurt", 466, 830, 180, { flip: true });
      g.mochi(ASKER, "idle", W / 2, 944, 150, bob(b, 0, 0.03));
      g.telop(T.same, W / 2, 238, s.lang === "ja" ? 88 : 84, { fill: "#fff", scale: slam(k, 0) });
    });
    if (k >= 2) { g.burst(W / 2, 400, 112, { fill: "#ffe14d", scale: pop(k, 2, 0.3), rot: 0.1 }); g.at(W / 2, 400, { scale: slam(k, 2) }, () => g.text(T.one, 0, 2, 46, { fill: "#e2334f", max: 156 })); }
    g.flash(0.9 * (1 - seg(k, 0, 0.4)));
  },
};

const BOX = 6, AGAIN = 10.5;
const legend = {
  id: "legend", beats: 14, blink: 0.9,
  draw(g, s) {
    const { b, t, T } = s;
    if (b < BOX) {
      // the post: all of them, in the one room
      g.fill("#fff6f0");
      g.rr(22, 158, W - 44, 690, 26, "#fffdf8", INK, 5);
      g.text(T.app, W / 2, 194, 28, { fill: "#ff6b8b" });
      const c = g.c;
      c.save();
      c.beginPath();
      c.rect(40, 222, 460, 440);
      c.clip();
      g.at(0, -118, {}, () => room(g));
      g.mochi(HOST, "idle", 270, 536, 190, {});
      g.mochi(CRIER, "win", 398, 560, 220, { rot: 0.12 });
      g.mochi(ASKER, "hurt", 108, 556, 190, { rot: -0.1, sx: 0.86 });
      g.mochi(FOLLOWER, "win", 196, 656, 236, { rot: -0.06, sx: 0.92, sy: 1.05 });
      g.mochi(TASTE, "win", 346, 660, 236, { rot: 0.06, sx: 0.92, sy: 1.05 });
      c.restore();
      g.rr(40, 222, 460, 440, 4, null, INK, 4);
      g.heart(72, 700, 17, "#ff6b8b", pop(b, 2.4, 0.3));
      if (b >= 2.4) g.text(T.likes, 104, 702, 27, { align: "left", max: 380 });
      g.text(T.post, 52, 752, 32, { align: "left", max: 430 });
      if (b >= 1) g.text(T.postTag, 52, 802, 28, { align: "left", fill: "#4a9be8", max: 430 });
      return;
    }
    const k = b - BOX;
    const off = b >= AGAIN;
    shaken(g, jolt(b, AGAIN, 18), Math.floor(t * 30), () => {
      if (off) g.rays(W / 2, 620, { turn: t * 0.8, a: "#ffd98a", b: "#ffc061" });
      else { g.sky("#0b0a14", "#2a2440"); for (let i = 0; i < 30; i++) g.oval(rnd(i) * W, rnd(i + 50) * 700, 2, 2, "rgba(255,240,200,0.7)", null, 0); }
      const much = off ? 1 : 0.22 * seg(k, 2, 4); // the feet have started already
      dancer(g, FOLLOWER, 92, 860, 210, b, much);
      dancer(g, TASTE, 448, 860, 210, b, much, { k: 2 });
      // a cardboard box, held up like a crown
      g.mochi(HOST, "idle", W / 2, 930, 210, {});
      g.at(W / 2, 700 - (off ? hop(b) * 14 : 0), {}, () => {
        g.path([[-84, -96], [-118, -128], [-22, -128], [0, -96]]); g.paint("#e9c48a", INK, 5);
        g.path([[84, -96], [118, -128], [22, -128], [0, -96]]); g.paint("#e9c48a", INK, 5);
        g.rr(-84, -98, 168, 112, 6, "#d9a86a", INK, 6);
        g.rr(-12, -96, 24, 108, 0, "#c48f55", null, 0);
      });
      if (off) g.mochi(CRIER, "win", W / 2, 590, 170, { ...bob(b * 2, 0, 0.1) });
    });
    if (!off) poem(g, { ...s, lang: "en" }, T.box, k, { y: 340, size: s.lang === "ja" ? 66 : 62 });
    else g.telop(T.again, W / 2, 262, s.lang === "ja" ? 62 : 52, { fill: "#fff", scale: slam(b, AGAIN), rot: -0.04, max: W - 40 });
  },
};

const cta = ctaScene(8);

// ------------------------------------------------------------------ the sound
// Its own tune: a dance in A minor, four kicks to the bar. A poem stops it dead (one held chord and a slow drum); a slogan
// stops it with brass. What they dance to afterwards is the same tune, note for note, in both countries: that is the joke.

const MINOR = ["E4", "G4", "A4", "B4", "C5", "D5", "E5", "F5", "G5", "A5", "B5", "C6", "D6", "E6"];
const FEET = ["9-9-8-69", "7-7-6-46", "8-8-b-a8", "a-8a-6--"]; // over Am, F, C, G
const dance = (beats, extra = {}) => band(beats, { chords: ["Am", "F", "C", "G"], drums: "khkskhks", bass: 0.46, bassStyle: "octave", arp: 0.07, arpStyle: "strum", scale: MINOR, melody: FEET, wave: "p25", lead: 0.24, ...extra });
const hush = (beats, chord) => band(beats, { chords: [chord], drums: "t.....t.", bass: 0.24, bassStyle: "root", arp: 0.08, arpStyle: "pad", scale: MINOR, melody: ["2__4__6_"], wave: "tri", lead: 0.2 });
const brass = (beats, chord) => band(beats, { chords: [chord], drums: "sksksssk", bass: 0.5, bassStyle: "pulse", arp: 0.16, arpStyle: "strum", scale: MINOR, melody: ["6-66-6-9"], wave: "p50", lead: 0.22 });
const CHORDS = ["Am", "F", "C", "G"];
/** Four rounds: something is said for four beats, and danced to for four. */
const rounds = (saying) => (beats) => Array.from({ length: beats / ROUND }, (_, i) => [
  ...shifted(saying(DROP, CHORDS[i]), i * ROUND),
  ...shifted(dance(ROUND - DROP, { chords: [CHORDS[i], CHORDS[(i + 1) % 4]], melody: [FEET[i], FEET[(i + 1) % 4]], lead: 0.2 + i * 0.02 }), i * ROUND + DROP),
]).flat();
const WHOOSH = { voices: [{ w: "noise", f: 700, f2: 5200, t: 0, d: 0.35, v: 0.4 }, { w: "noise", f: 5200, f2: 500, t: 0.35, d: 0.45, v: 0.4 }] };
const DRIP = { voices: [...tone("tri", 1500, 700, 0.06, 0.4), ...shifted(tone("tri", 1900, 900, 0.06, 0.3), 0.6), ...shifted(tone("tri", 1300, 600, 0.06, 0.35), 1.1)] };
const THUD = { voices: [{ w: "noise", f: 900, f2: 160, t: 0, d: 0.08, v: 0.5 }, ...tone("tri", 180, 70, 0.12, 0.5)] };
const SPLASH = { voices: [{ w: "noise", f: 2400, f2: 700, t: 0, d: 0.3, v: 0.35 }, ...shifted(tone("tri", 500, 1100, 0.1, 0.3), 0.4)] };
const CREAK = { voices: tone("p12", 150, 320, 0.7, 0.28) };
const SNAP = { voices: [{ w: "noise", f: 8200, f2: 5200, t: 0, d: 0.03, v: 0.4 }, { w: "noise", f: 6000, f2: 3600, t: 0.09, d: 0.04, v: 0.35 }] };
const STOP = { voices: [...tone("p25", 900, 110, 0.4, 0.3)] };

const MUSIC = {
  open: (beats) => [...hush(TITLE, "Am"), ...shifted(dance(beats - TITLE, { lead: 0.28 }), TITLE)],
  japan: rounds(hush),
  usa: rounds(brass),
  rooms: (beats) => [
    ...shifted(hush(LIFE - LEGEND, "Dm"), LEGEND), ...shifted(brass(SAME - LIFE, "G"), LIFE),
    ...shifted(band(beats - SAME, { chords: ["Am", "E"], drums: "k...k...", bass: 0.4, bassStyle: "root", arp: 0.06, arpStyle: "pluck", scale: MINOR, melody: ["9---6---", "7-5-3---"], wave: "tri", lead: 0.3 }), SAME),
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
const TRUTH_SOUND = { king: [0, "select", 0.4], rain: [0.4, DRIP, 0.9], sun: [2.2, STOP, 0.8], time: [0.3, WHOOSH, 0.9], cozy: [0.5, THUD, 0.9], open: [0.4, SPLASH, 0.9], steps: [0.3, "select", 0.4], character: [0, CREAK, 0.8] };
const round = (id, i, line, who, slow, at) => [
  [i * ROUND + at, { say: line, who, slow }, slow ? 0.5 : 0.65], ...(slow ? [] : [[i * ROUND + at, "bighit", 0.6]]),
  [i * ROUND + DROP, "swish", 0.4], [i * ROUND + DROP + 0.3, "pon", 0.4], [i * ROUND + DROP + (id === "sun" ? 1 : 2), SNAP, 0.9],
  [i * ROUND + DROP + TRUTH_SOUND[id][0], TRUTH_SOUND[id][1], TRUTH_SOUND[id][2]],
];
const CUES = {
  open: (T) => [[0.1, { say: T.chosen, who: "host", slow: true }, 0.55], [3, "pon", 0.4], [TITLE, "bighit", 0.7], [TITLE + 1, "bighit", 0.8], [TITLE + 1.1, "star", 0.4], [8, SNAP, 0.9]],
  japan: (T) => [...POEMS.flatMap((id, i) => round(id, i, T[id], "host", true, 0.1)), [2 * ROUND + DROP + 2.4, { say: T.wait, who: "sunflower", slow: true }, 0.6]],
  usa: (T) => [[0.1, "hello", 0.4], [0.2, { say: T.toUsa, who: "crier" }, 0.5], ...SHOUTS.flatMap((id, i) => round(id, i, T[id], "crier", false, i ? 0.3 : 1.7))],
  rooms: (T) => [[0, STOP, 0.7], [0.8, { say: T.ask, who: "asker", slow: true }, 0.6], [LEGEND, { say: T.legend, who: "host", slow: true }, 0.55], [LIFE, "bighit", 0.6], [LIFE, { say: T.lifestyle, who: "crier" }, 0.65], [SAME, "bighit", 0.9], [SAME + 2, "bighit", 0.7], [SAME + 2.6, "huh", 0.5]],
  legend: (T) => [[0, SNAP, 1], [1, { say: T.post, who: "sunflower" }, 0.5], [2.4, "pon", 0.4], [BOX + 0.1, { say: T.box, who: "host", slow: true }, 0.55], [AGAIN, "bighit", 0.8], [AGAIN, { say: T.boxShout, who: "crier" }, 0.6], [AGAIN + 0.6, "star", 0.4]],
  cta: () => [[0.1, "evolved", 0.4], [1.3, "pon", 0.5]],
};

export const show = makeShow({
  id: "mansion-poem",
  host: HOST,
  text: TEXT,
  cast: [CRIER, FOLLOWER, TASTE, ASKER, "rocket"],
  scenes: [open, japan, usa, rooms, legend, cta],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("D4"), crier: note("B5"), sunflower: note("G5"), asker: note("E5") },
  blink: 0.3,
  bar: "#f2b632",
  bpm: 144,
});

export { TEXT, POEMS, SHOUTS, STAIRS, STEPS, ROUND, DROP, room, logTower };
