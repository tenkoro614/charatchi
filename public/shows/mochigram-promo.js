// The promotion of もちグラム (the cast's photo app): 35 seconds (83 beats at 144 BPM), drawn by code like every show,
// so every frame is a pure function of the time. It is a comedy told by the owner of a pet that believes everything:
//   a hook ("My pet joined social media." / "So much for peace.") · the feed (three sparkling lives; the pet believes
//   every one of them and decides it is the only plain one) · "so we opened the comments" · Toro Mochi's lunch (Owl
//   Mochi has zoomed in: a half-price sticker, and the clock says 20:03) · Balloon Mochi's sunrise for two (Lighthouse
//   Mochi was watching, and says so three times: the second cup was for the wind) · Fox Mochi's mysterious beauty
//   (Hedgehog Mochi likes the new hat; the tail is in full view) · the comments themselves, where the rivals are
//   (spring against summer, one film director against the other, one show-off against the other) · the pet, cured:
//   "the comments are the best part!" ("Look at the photos.") · the end card.
// Nothing here is a screenshot, and nothing is made up for the video: the pictures are the game's own, drawn by the
// same code (public/sns/pictures.js), and every caption, comment and answer is a post's own (public/sns/posts.js),
// shortened where the screen is small. Its music is its own: G major, a tune per card, and its own last bar.
// Rendered by scripts/make-mochigram-promo.mjs; plays in preview.html?show=mochigram-promo.
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { BEAT as BAND_BEAT, frac, hop, bob, band } from "./trip.js";
import { synth, renderSfx, speech, note } from "../sound.js";
import { CARDS as STUDY_CARDS } from "./study-promo.js";
import { MOCHI } from "./feed.js";
import { ACCOUNTS, POSTS, postOf, commentCount } from "../sns/posts.js";
import { PICTURES, SIZE, needsOf, fileOf } from "../sns/pictures.js";

const BPM = 144;
const BEAT = 60 / BPM;
const PINK = "#ff8fa3";
const HOT = "#ff6b8b";
const RED = "#e8545f";
const PAPER = "#fffdf6";
const SOFT = "#a07c68";
const GOLD = "#ffd23f";
const BLUSH = "#ffe3f4";
const LINK = "#4a7fc0";

// ------------------------------------------------------------------ what it shows, in the game's own words

/** The app as it opened: the posts of its first day, and everything said under them. */
const OPENED = "2026-12-19";
const FIRST = POSTS.filter((post) => post.released <= OPENED);
export const PHOTOS = FIRST.length;
export const COMEBACKS = FIRST.reduce((n, post) => n + commentCount(post), 0);

/** The three posts that are opened, and the three the pet is left looking at. */
export const TORO = postOf("sushi-topshelf");
export const BALLOON = postOf("balloon-sunrise");
export const FOX = postOf("fox-beauty");
export const SHOWN = [TORO, BALLOON, FOX];
export const REST = ["peacock-mirror", "sakura-farewell", "pinata-trailer31"].map(postOf);
/** The rivals of the comments: who writes under whose post, and who answers. */
export const FEUDS = [
  { post: postOf("sunflower-followers"), by: "sakura" },
  { post: postOf("pinata-trailer31"), by: "balloon" },
  { post: postOf("peacock-mirror"), by: "flamingo" },
];
const said = (post, by) => post.comments.find((comment) => comment.by === by);
const count = (n) => n.toLocaleString("en-US");

export const TEXT = {
  ja: {
    hookTop: "うちの ペット、", hookBig: "SNSを\nはじめた。", hookSub: "へいわが おわった。",
    app: "もちグラム", tagline: "みんなの キラキラな まいにち",
    likes: "いいね {n}けん",
    feedSay: "みんな キラキラ…！", feedSad: "ぼくだけ ふつう…", feedTelop: "ぜんぶ しんじた。",
    openTelop: "そこで\nコメントらんを ひらく。",
    toroCap: "きょうの ランチ。おねだん？ じか です。", toroSee: "「はんがく」の シール。\nとけいは 20じ 3ぷん。", toroBack: said(TORO, "owl").replies[0].ja, toroStamp: "ランチ では ない。",
    balloonCap: "だれと みたかは、ひみつ。", balloonSee: ["みてたよ。ひとり だったよ。", "ひとり だったよ。", "ひとり だったよ。"], balloonBack: said(BALLOON, "lighthouse").replies[0].ja, balloonStamp: "あいては かぜ。",
    foxCap: "なぞの びじん。だれ かしら。", foxSee: "キツネもち、あたらしい\nぼうし にあうね！", foxBack: said(FOX, "hedgehog").replies[0].ja, foxStamp: "ばれてる。", tail: "しっぽ",
    warTop: "そして コメントらんは", warBig: "ギスギス。",
    feud: [
      ["わたしは 2しゅうかんで\nじゅうぶん つたわる から。", "はるは すてき らしいね。\nみじかい らしい けど。", "「はかない」と いって。"],
      ["あらすじが おおすぎる。\nほし 1つ。", "さいぜんれつ、\nあけて おく。"],
      ["うしろの はこ、ぜんぶ モップ？\n（ほめてる）", "インテリア です。"],
    ],
    petSay: "コメントらんが\nいちばん おもしろい！", petRetort: "しゃしんを みて。", petTelop: `しゃしん ${PHOTOS}まい。\nつっこみ ${COMEBACKS}けん。`,
    name: "キャラっち", url: "charatchi.web.app", free: "無料・登録なしで すぐ遊べる",
  },
  en: {
    hookTop: "My pet", hookBig: "joined\nsocial media.", hookSub: "So much for peace.",
    app: "Mochigram", tagline: "Everybody's sparkling life",
    likes: "{n} likes",
    feedSay: "Everybody's so sparkly…!", feedSad: "And I'm just… plain.", feedTelop: "It believed every post.",
    openTelop: "So we opened\nthe comments.",
    toroCap: "Today's lunch. The price? Market price.", toroSee: "A half-price sticker.\nThe clock says 20:03.", toroBack: said(TORO, "owl").replies[0].en, toroStamp: "This is not lunch.",
    balloonCap: "Who I watched it with is a secret.", balloonSee: ["I was watching. It was alone.", "It was alone.", "It was alone."], balloonBack: said(BALLOON, "lighthouse").replies[0].en, balloonStamp: "Its date: the wind.",
    foxCap: "A mysterious beauty. Who could it be?", foxSee: "Fox Mochi, the new hat\nsuits you!", foxBack: said(FOX, "hedgehog").replies[0].en, foxStamp: "We can tell.", tail: "tail",
    warTop: "And the comments", warBig: "get prickly.",
    feud: [
      ["I find two weeks\nsays it all.", "I hear spring is lovely.\nShort, I hear.", "The word is 'fleeting'."],
      ["Too much plot.\nOne star.", "The front row\nis saved for you."],
      ["Those boxes behind you:\nall mops? (That's a compliment.)", "They are décor."],
    ],
    petSay: "The comments are\nthe best part!", petRetort: "Look at the photos.", petTelop: `${PHOTOS} photos.\n${COMEBACKS} comebacks.`,
    name: "Charatchi", url: "charatchi.web.app", free: "Free, no sign-up, play now",
  },
};

const CUTS = [
  { card: "hook", beats: 7 },
  { card: "feed", beats: 9 },
  { card: "open", beats: 3 },
  { card: "toro", beats: 12 },
  { card: "balloon", beats: 12 },
  { card: "fox", beats: 11 },
  { card: "war", beats: 12 },
  { card: "pet", beats: 10 },
  { card: "end", beats: 7 },
];
let beatAt = 0;
for (const [i, c] of CUTS.entries()) {
  c.id = c.card;
  c.n = i;
  c.from = beatAt * BEAT;
  c.to = (beatAt += c.beats) * BEAT;
}
const DURATION = beatAt * BEAT;

// ------------------------------------------------------------------ props

/** A four-pointed sparkle. */
function sparkle(g, x, y, r, fill = "#fff", { scale = 1, rot = 0, stroke = INK, lw = 3 } = {}) {
  if (scale <= 0) return;
  g.at(x, y, { scale, rot }, () => {
    g.path([[0, -r], [r * 0.26, -r * 0.26], [r, 0], [r * 0.26, r * 0.26], [0, r], [-r * 0.26, r * 0.26], [-r, 0], [-r * 0.26, -r * 0.26]]);
    g.paint(fill, stroke, lw);
  });
}

/** The app's icon: a tilted photo with a heart in it and a sparkle on its corner. */
function gram(g, x, y, size, { scale = 1, rot = 0 } = {}) {
  if (scale <= 0) return;
  g.at(x, y, { scale, rot }, () => {
    g.rr(-size / 2, -size / 2, size, size, size * 0.24, BLUSH, INK, 5);
    g.at(-size * 0.03, size * 0.04, { rot: -0.12 }, () => {
      g.rr(-size * 0.27, -size * 0.25, size * 0.54, size * 0.5, size * 0.07, "#fff", INK, 4);
      g.heart(0, size * 0.01, size * 0.12, HOT);
    });
    sparkle(g, size * 0.27, -size * 0.27, size * 0.15, GOLD);
  });
}

/** The app's own top bar. */
function topBar(g, T, k = 1) {
  g.at(0, lerp(-90, 0, k), {}, () => {
    g.rr(-6, -6, W + 12, 90, 0, PAPER, INK, 4);
    gram(g, 50, 42, 54);
    g.text(T.app, 90, 43, 31, { align: "left", max: 300 });
  });
}

const words = (lang) => (ja, en) => (lang === "en" ? en : ja);

/** A post's picture, drawn by the game's own code, `size` wide with its middle at (x, y). */
function photo(g, id, lang, x, y, size, { scale = 1, rot = 0, frame = 9 } = {}) {
  if (scale <= 0) return;
  const c = g.c;
  g.at(x, y, { scale, rot }, () => {
    g.rr(-size / 2 - frame, -size / 2 - frame, size + frame * 2, size + frame * 2, 20, "#fff", INK, 5);
    c.save();
    c.beginPath();
    c.roundRect(-size / 2, -size / 2, size, size, 12);
    c.clip();
    c.translate(-size / 2, -size / 2);
    c.scale(size / SIZE, size / SIZE);
    PICTURES[id](g, words(lang));
    c.restore();
    g.rr(-size / 2, -size / 2, size, size, 12, null, INK, 3.5);
  });
}

/** A magnifying glass over the picture of `id`: what is at (fx, fy) of the picture, `zoom` times as big. */
function lens(g, id, lang, x, y, r, fx, fy, zoom, k) {
  if (k <= 0) return;
  const c = g.c;
  g.at(x, y, { scale: k }, () => {
    g.line(r * 0.66, r * 0.66, r * 1.22, r * 1.22, INK, 22);
    g.line(r * 0.7, r * 0.7, r * 1.18, r * 1.18, "#c98a4b", 12);
    g.oval(0, 0, r + 7, r + 7, "#fff", INK, 5);
    c.save();
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.clip();
    c.scale(zoom, zoom);
    c.translate(-fx, -fy);
    PICTURES[id](g, words(lang));
    c.restore();
    g.oval(0, 0, r, r, null, INK, 4);
  });
}

/** A mochi's face in a ring: who is talking. */
function face(g, id, x, y, r, ring = INK) {
  const c = g.c;
  g.oval(x, y, r, r, "#fff3e2", ring, 4);
  c.save();
  c.beginPath();
  c.arc(x, y, r - 2, 0, Math.PI * 2);
  c.clip();
  g.mochi(id, "idle", x, y + r * 1.22, r * 2.3);
  c.restore();
  g.oval(x, y, r, r, null, ring, 4);
}

/** A comment: the face, the name, the words. An answer stands further in, on a warmer paper. */
function comment(g, id, str, x, y, lang, { k = 1, reply = false, wide = 440, size = 25 } = {}) {
  if (k <= 0) return 0;
  const lines = String(str).split("\n");
  const s = g.fit(lines, size, wide - 86, 800);
  const tall = 36 + lines.length * s * 1.3 + 12;
  g.at(x, y, { scale: k }, () => {
    g.rr(0, 0, wide, tall, 18, reply ? "#ffeef3" : "#fff", INK, 4);
    face(g, id, 36, 36, 24);
    g.text(MOCHI[id][lang], 70, 21, 17, { align: "left", fill: SOFT, weight: 800, max: wide - 84 });
    g.text(str, 70, 36 + (lines.length * s * 1.3) / 2 + 2, s, { align: "left", weight: 800, max: wide - 86 });
  });
  return tall;
}

/** A retort in a red box, slammed on at an angle: the owner, who is the straight man of the video. */
function retort(g, str, x, y, k, { size = 34, rot = -0.05, wide = 400 } = {}) {
  if (k <= 0) return;
  const tall = str.split("\n").length * size * 1.3 + size * 0.9;
  g.at(x, y, { scale: k, rot }, () => g.rr(-wide / 2, -tall / 2, wide, tall, 16, RED, INK, 5));
  g.telop(str, x, y, size, { fill: "#fff", scale: k, rot, max: wide - 56 });
}

/** A tap: a ring that opens where the finger lands. */
function tap(g, x, y, k, color = "255,255,255") {
  if (k <= 0 || k >= 1) return;
  g.oval(x, y, 18 + k * 60, 18 + k * 60, null, `rgba(${color},${1 - k})`, 8);
  g.oval(x, y, 15, 15, `rgba(${color},${0.9 * (1 - k)})`, null, 0);
}

/** A ring that beats around something the comment has pointed at. */
function ring(g, x, y, r, b, from, color = RED) {
  if (b < from) return;
  const beat = 1 + 0.08 * Math.sin((b - from) * Math.PI * 2);
  g.oval(x, y, r * beat * pop(b, from, 0.4), r * beat * pop(b, from, 0.4), null, color, 7);
}

/** The app's paper, with its dots. */
function paper(g, t, fill = "#fff6ea") {
  g.fill(fill);
  g.dots("rgba(255,190,150,0.2)", 44, 5, t * 10);
}

const PHOTO = { x: W / 2, y: 366, size: 392 };
/** Where a point of the picture is on the stage. */
const onPhoto = (px, py) => [PHOTO.x + (px - SIZE / 2) * (PHOTO.size / SIZE), PHOTO.y + (py - SIZE / 2) * (PHOTO.size / SIZE)];

/**
 * A post, opened: the bar, who posted it, the picture, its likes and caption. The comments are the card's own.
 * `mood` is the pet's face in the corner: it reads along.
 */
function post(g, b, t, T, lang, it, caption, mood) {
  paper(g, t);
  topBar(g, T);
  const up = ease.out(seg(b, 0, 0.5));
  g.at(0, lerp(60, 0, up), { alpha: up }, () => {
    face(g, it.by, 54, 128, 24, HOT);
    g.text(MOCHI[it.by][lang], 90, 118, 23, { align: "left", max: 300 });
    g.text(`${ACCOUNTS[it.by]}${it.place ? ` ・ ${it.place[lang]}` : ""}`, 90, 143, 15, { align: "left", fill: SOFT, weight: 800, max: 420 });
  });
  photo(g, it.id, lang, PHOTO.x, PHOTO.y, PHOTO.size, { scale: slam(b, 0, 0.4), rot: (1 - up) * 0.04 });
  const row = pop(b, 0.5, 0.4);
  if (row > 0) {
    g.heart(64, 596, 13 * row, HOT);
    g.text(T.likes.replace("{n}", count(it.likes)), 88, 597, 21, { align: "left", max: 300 });
    g.text(caption, 48, 630, 20, { align: "left", weight: 800, max: 444 });
  }
  g.image(`pet/${mood}`, 466, 880 - hop(b, 0) * 5, 140);
}

// ------------------------------------------------------------------ the cards

export const CARDS = {
  hook(g, b, t, T) {
    g.rays(W / 2, 480, { turn: t * 0.4, a: "#ffd6e6", b: "#ffc2d9" });
    g.dots("rgba(255,255,255,0.35)", 44, 5, t * 20);
    for (let i = 0; i < 7; i++) sparkle(g, 40 + rnd(i) * (W - 80), 560 + rnd(i + 20) * 340, 12 + rnd(i + 9) * 12, "#fff", { scale: 0.6 + 0.4 * Math.sin(t * 5 + i * 1.3), stroke: null, lw: 0 });
    g.telop(T.hookTop, W / 2, 150, 50, { fill: "#fff", scale: slam(b, 0.2), max: W - 70 });
    g.telop(T.hookBig, W / 2, 300, 84, { scale: slam(b, 1), max: W - 50 });
    // the pet, delighted with its new app
    g.image("pet/excited", 190, lerp(1250, 760, ease.back(seg(b, 0.6, 1.6))) - hop(b, 0.5) * 10, 260);
    gram(g, 404, lerp(1250, 770, ease.back(seg(b, 1, 2))), 130, { rot: 0.08 + Math.sin(b * Math.PI) * 0.04 });
    for (let i = 0; i < 3; i++) {
      const p = frac(b * 0.5 + i * 0.33);
      if (b >= 2) g.heart(370 + i * 34, 690 - p * 80, 11, HOT, 1 - p);
    }
    retort(g, T.hookSub, W / 2, 500, pop(b, 3.4, 0.5), { size: 36, wide: 420, rot: -0.03 });
  },

  feed(g, b, t, T, lang) {
    paper(g, t);
    topBar(g, T, ease.out(seg(b, 0, 0.4)));
    g.text(T.tagline, W / 2, 116, 20, { fill: SOFT, weight: 800, max: W - 60 });
    // three sparkling lives, one after another
    [[150, 288, -0.06], [392, 330, 0.05], [262, 520, -0.02]].forEach(([x, y, rot], i) => {
      const it = SHOWN[i];
      const at = 0.5 + i * 0.8;
      photo(g, it.id, lang, x, y, 220, { scale: slam(b, at, 0.4) * (b >= at ? 1 : 0), rot, frame: 7 });
      g.chip(T.likes.replace("{n}", count(it.likes)), x, y + 118, { size: 17, fill: "#fff", scale: pop(b, at + 0.3, 0.3), align: "center" });
      if (b >= at) for (let k = 0; k < 2; k++) sparkle(g, x - 96 + k * 190, y - 100 + k * 30, 13, GOLD, { scale: 0.7 + 0.3 * Math.sin(t * 6 + i + k * 2) });
    });
    // it believes all of it; then it looks at itself
    const sad = b >= 5.2;
    g.image(sad ? "pet/sad" : "pet/excited", 118, 820 - (sad ? 0 : hop(b, 0) * 12), 200);
    g.bubble(sad ? T.feedSad : T.feedSay, 160, 720, { size: 25, scale: sad ? pop(b, 5.2, 0.4) : pop(b, 3, 0.4), side: 1, max: 320 });
    retort(g, T.feedTelop, 350, 860, slam(b, 6.8) * (b >= 6.8 ? 1 : 0), { size: 30, wide: 340, rot: 0.04 });
  },

  open(g, b, t, T) {
    g.rays(W / 2, 520, { turn: -t * 0.5, a: "#ffe9b8", b: "#ffd98a" });
    g.dots("rgba(255,255,255,0.35)", 44, 5, t * 20);
    g.telop(T.openTelop, W / 2, 260, 56, { scale: slam(b, 0.1), max: W - 50 });
    // the button under every picture
    g.at(W / 2, 600, { scale: pop(b, 0.4, 0.4) * (1 - 0.08 * (b >= 1.4 && b < 1.9 ? 1 : 0)) }, () => {
      g.rr(-110, -84, 220, 150, 40, "#fff", INK, 7);
      g.path([[-40, 60], [-56, 108], [0, 64]]);
      g.paint("#fff", INK, 7);
      g.rr(-36, 54, 40, 14, 0, "#fff", null, 0);
      for (let i = 0; i < 3; i++) g.oval(-48 + i * 48, -10 - hop(b * 2, i * 0.3) * 8, 13, 13, INK, null, 0);
    });
    tap(g, W / 2, 600, seg(b, 1.4, 2.4), "232,84,95");
    g.flash(seg(b, 2.5, 3));
  },

  toro(g, b, t, T, lang) {
    post(g, b, t, T, lang, TORO, T.toroCap, b < 3 ? "curious" : b < 9 ? "surprised" : "worried");
    let y = 664;
    y += comment(g, "owl", T.toroSee, 30, y, lang, { k: pop(b, 2.6, 0.35) }) + 10;
    // Owl Mochi zooms in. Twice.
    ring(g, ...onPhoto(448, 456), 58, b, 3.6);
    lens(g, TORO.id, lang, 150, 452, 88, 448, 456, 1.9, pop(b, 3.9, 0.4));
    ring(g, ...onPhoto(112, 68), 54, b, 5.3);
    lens(g, TORO.id, lang, 396, 262, 76, 112, 68, 1.8, pop(b, 5.6, 0.4));
    comment(g, "sushi", T.toroBack, 60, y, lang, { k: pop(b, 7.2, 0.35), reply: true, wide: 330 });
    retort(g, T.toroStamp, W / 2, 548, slam(b, 9) * (b >= 9 ? 1 : 0), { size: 36, wide: 420 });
  },

  balloon(g, b, t, T, lang) {
    post(g, b, t, T, lang, BALLOON, T.balloonCap, b < 2.6 ? "curious" : b < 7.4 ? "surprised" : "happy");
    // the two cups, which nobody was to mind
    ring(g, ...onPhoto(284, 418), 78, b, 1.4, GOLD);
    const heard = 1 + (b >= 3.6) + (b >= 4.4);
    let y = 664;
    y += comment(g, "lighthouse", T.balloonSee.slice(0, heard).join("\n"), 30, y, lang, { k: pop(b, 2.6, 0.35) * (1 + 0.04 * Math.max(0, 1 - frac((b - 2.6) / 0.8) * 3) * (b < 5.2 ? 1 : 0)) }) + 10;
    comment(g, "balloon", T.balloonBack, 60, y, lang, { k: pop(b, 6.4, 0.35), reply: true, wide: 330 });
    // the wind, which had the second cup
    if (b >= 7.4) g.streaks(3, { count: 9, color: "rgba(255,255,255,0.85)", len: 150, shift: t * 520, top: PHOTO.y - 150, bottom: PHOTO.y + 150 });
    retort(g, T.balloonStamp, W / 2, 548, slam(b, 9) * (b >= 9 ? 1 : 0), { size: 36, wide: 400, rot: 0.04 });
  },

  fox(g, b, t, T, lang) {
    post(g, b, t, T, lang, FOX, T.foxCap, b < 2.6 ? "excited" : b < 8.4 ? "embarrassed" : "surprised");
    let y = 664;
    y += comment(g, "hedgehog", T.foxSee, 30, y, lang, { k: pop(b, 2.6, 0.35) }) + 10;
    // what the caption asked nobody to mind
    const [tx, ty] = onPhoto(446, 380);
    ring(g, tx, ty, 62, b, 4.4);
    g.chip(T.tail, tx, ty - 84, { size: 24, fill: "#ffe14d", scale: pop(b, 4.7, 0.35), align: "center" });
    comment(g, "fox", T.foxBack, 60, y, lang, { k: pop(b, 6.2, 0.35), reply: true, wide: 300 });
    retort(g, T.foxStamp, W / 2, 548, slam(b, 8.4) * (b >= 8.4 ? 1 : 0), { size: 44, wide: 320 });
  },

  war(g, b, t, T, lang) {
    const round = Math.min(2, Math.floor(b / 3.6));
    const r = b - round * 3.6;
    const { post: under, by } = FEUDS[round];
    const lines = T.feud[round];
    g.rays(W / 2, 560, { turn: t * 0.25 * (round % 2 ? -1 : 1), a: ["#c9c4f2", "#ffd0b8", "#bfe6d6"][round], b: ["#b3acec", "#ffbd9c", "#a5dbc6"][round] });
    g.dots("rgba(255,255,255,0.3)", 44, 5, t * 20);
    g.telop(T.warTop, W / 2, 84, 40, { fill: "#fff", scale: slam(b, 0.1), max: W - 60 });
    // whose post it is, small, between them: the thing they are being so nice about
    photo(g, under.id, lang, W / 2, 270, 220, { scale: pop(r, 0, 0.3), rot: 0.03, frame: 7 });
    // the one who came to say something, and the one who posted
    const lean = (at) => Math.max(0, 1 - Math.abs(r - at) * 3) * 16;
    g.mochi(by, "win", 124 + lean(0.5) + (lines[2] ? lean(2.5) : 0), 900, 236, { ...bob(b, 0, 0.05) });
    g.mochi(under.by, "win", 416 - lean(1.5), 900, 236, { ...bob(b, 0.5, 0.05), flip: true });
    g.chip(MOCHI[by][lang], 124, 928, { size: 18, fill: "#fff", align: "center" });
    g.chip(MOCHI[under.by][lang], 416, 928, { size: 18, fill: "#fff", align: "center" });
    // sparks where their eyes meet
    for (let i = 0; i < 4; i++) sparkle(g, 232 + i * 26, 746 + Math.sin(t * 22 + i * 2) * 10, 11, GOLD, { scale: r >= 0.5 ? 0.6 + 0.4 * Math.sin(t * 16 + i) : 0, rot: t * 3 });
    const third = lines[2] && r >= 2.5;
    g.bubble(third ? lines[2] : lines[0], 140, 664, { size: 25, scale: third ? pop(r, 2.5, 0.3) : pop(r, 0.5, 0.3), side: 1, max: 330 });
    g.bubble(lines[1], 400, 548, { size: 25, scale: pop(r, 1.5, 0.3), side: -1, max: 320, fill: "#ffeef3" });
    if (b >= 10.8) {
      g.flash(0.55 * seg(b, 10.8, 11.1), "#2b1f3a");
      g.telop(T.warBig, W / 2, 440, 104, { scale: slam(b, 10.8), max: W - 50 });
    }
  },

  pet(g, b, t, T, lang) {
    g.rays(W / 2, 560, { turn: t * 0.35, a: "#fff3c4", b: "#ffe39a" });
    g.dots("rgba(255,255,255,0.35)", 44, 5, t * 20);
    // the three it has not opened yet
    REST.forEach((it, i) => photo(g, it.id, lang, 100 + i * 170, 838 + (i % 2) * 14, 150, { scale: pop(b, 5.4 + i * 0.2, 0.35), rot: [-0.06, 0.03, 0.07][i], frame: 6 }));
    const smug = b >= 3.4;
    g.image(smug ? "pet/confident" : "pet/excited", W / 2, 520 - hop(b, 0) * (smug ? 5 : 16), 290);
    for (let i = 0; i < 5; i++) {
      const p = frac(b * 0.45 + i * 0.2);
      g.heart(150 + i * 60 + Math.sin(i * 2.1) * 20, 470 - p * 190, 13, HOT, (1 - p) * (b < 5.4 ? 1 : 0.5));
    }
    g.bubble(T.petSay, W / 2, 360, { size: 32, scale: pop(b, 0.5, 0.4), max: 440 });
    retort(g, T.petRetort, 350, 640, slam(b, 3.4) * (b >= 3.4 ? 1 : 0), { size: 34, wide: 330, rot: 0.04 });
    g.telop(T.petTelop, W / 2, 128, 44, { fill: "#fff", scale: slam(b, 6.4), max: W - 50 });
  },

  end(g, b, t, T, lang) {
    STUDY_CARDS.end(g, b, t, T, lang, "fox");
    gram(g, 96, 170, 86, { scale: pop(b, 1.6, 0.4), rot: -0.12 });
  },
};

// ------------------------------------------------------------------ drawing

const cutAt = (t) => CUTS.find((c) => t < c.to) ?? CUTS[CUTS.length - 1];

function draw(g, t, lang = "ja") {
  const at = clamp(t, 0, DURATION - 1e-6);
  const c = cutAt(at);
  const b = (at - c.from) / BEAT;
  const T = TEXT[lang] ?? TEXT.ja;
  const ctx = g.c;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  CARDS[c.card](g, b, at, T, lang in TEXT ? lang : "ja");
  if (c.n > 0) g.flash(0.55 * (1 - seg(b, 0, 0.3))); // a blink at every cut
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.fillRect(0, H - 7, W, 7);
  ctx.fillStyle = PINK;
  ctx.fillRect(0, H - 7, W * clamp(at / DURATION), 7);
  ctx.restore();
}

// ------------------------------------------------------------------ sound

const stretch = BEAT / BAND_BEAT; // the band is written at 150 BPM; this runs at 144
const atTempo = (voices) => voices.map((v) => ({ ...v, t: v.t * stretch, d: v.d * stretch }));
// G major, from the G below the stave's top to the E two octaves up: the app's own tune, a little too pleased with itself.
const SCALE = ["G4", "A4", "B4", "D5", "E5", "G5", "A5", "B5", "D6", "E6"];
const own = (beats, parts) => band(beats, { scale: SCALE, ...parts });
const lastBar = (at) => [{ w: "p50", f: note("G6"), t: at, d: 0.7, v: 0.3 }, { w: "p25", f: note("B5"), t: at, d: 0.7, v: 0.2 }, { w: "p25", f: note("D5"), t: at + 0.05, d: 0.65, v: 0.18 }, { w: "tri", f: note("G3"), t: at, d: 0.7, v: 0.6 }];
const CARD_MUSIC = {
  hook: (beats) => own(beats, { chords: ["G", "D"], drums: "k.h.s.hk", melody: ["5-5-7_5-", "4-3-4___"], wave: "p25", lead: 0.24 }),
  feed: (beats) => own(beats, { chords: ["G", "Em", "C"], drums: "k.h.s.h.", arpStyle: "pluck", melody: ["3-5-7-5-", "4-5-7___", "5-7-8-7-"], wave: "p25", lead: 0.22 }),
  open: (beats) => own(beats, { chords: ["D7"], drums: "k.k.k.kk", bass: 0.45, arp: 0.06, melody: ["4-5-6-7-"], wave: "p50", lead: 0.22 }),
  toro: (beats) => own(beats, { chords: ["Em", "C", "D"], drums: "k.hks.hk", bassStyle: "walk", arp: 0.07, melody: ["2-__2-4-", "3-__1-__", "2-3-4-6-"], wave: "p12", lead: 0.26 }),
  balloon: (beats) => own(beats, { chords: ["C", "G", "Am"], drums: "k...h...", bass: 0.35, arpStyle: "pad", melody: ["7___5___", "6___4_5_", "7___8___"], wave: "soft", lead: 0.3 }),
  fox: (beats) => own(beats, { chords: ["Am", "D", "G"], drums: "k.h.s.hk", swing: 0.3, arp: 0.08, melody: ["4-6-7-6-", "5-__3-__", "4-5-7-8-"], wave: "p25", lead: 0.24 }),
  war: (beats) => own(beats, { chords: ["Em", "Bm", "C"], drums: "kkhks.hk", bassStyle: "octave", bass: 0.45, arp: 0.08, melody: ["4-4-7-4-", "6-6-8-6-", "5-7-9-7-"], wave: "p50", lead: 0.24 }),
  pet: (beats) => own(beats, { chords: ["G", "C", "D"], drums: "k.h.s.hk", arp: 0.1, melody: ["5-7-8-7-", "5-7-9___", "6-8-9-8-"], wave: "p50", lead: 0.24 }),
  end: (beats) => [...own(beats - 1, { chords: ["G", "Em"], drums: "k.h.s.hk", arp: 0.1, melody: ["7-5-7-8-", "9-8-7_5_"], wave: "p25", lead: 0.24 }), ...lastBar((beats - 1) * BAND_BEAT)],
};
const voice = (str, pitch = note("G4")) => ({ say: str, pitch });
const LOW = note("C4"); // the retorts are said low and flat
const HIGH = note("B4");
const CARD_CUES = {
  hook: (T) => [[0.2, "bighit", 0.7], [1, "bighit", 0.7], [1.2, voice(T.hookBig), 0.5], [2, "hello", 0.5], [3.4, "bighit", 0.6], [3.5, voice(T.hookSub, LOW), 0.5]],
  feed: (T) => [[0.5, "pon", 0.5], [1.3, "pon", 0.5], [2.1, "pon", 0.5], [3, "star", 0.5], [3.1, voice(T.feedSay, HIGH), 0.5], [5.2, "bad", 0.5], [5.3, voice(T.feedSad, note("E4")), 0.5], [6.8, "bighit", 0.6], [6.9, voice(T.feedTelop, LOW), 0.45]],
  open: (T) => [[0.1, "bighit", 0.6], [0.2, voice(T.openTelop, LOW), 0.45], [1.4, "select", 0.7], [2.5, "swish", 0.5]],
  toro: (T) => [[0, "open", 0.5], [2.6, "pon", 0.5], [2.7, voice(T.toroSee, note("D4")), 0.45], [3.6, "huh", 0.5], [3.9, "swish", 0.4], [5.3, "huh", 0.5], [5.6, "swish", 0.4], [7.2, "pon", 0.5], [7.3, voice(T.toroBack, note("F4")), 0.5], [9, "bighit", 0.7], [9.1, voice(T.toroStamp, LOW), 0.5]],
  balloon: (T) => [[0, "open", 0.5], [1.4, "star", 0.4], ...[0, 1, 2].flatMap((i) => [[2.6 + i * 0.8, "pon", 0.5], [2.65 + i * 0.8, voice(T.balloonSee[2], note("E4")), 0.45]]), [6.4, "pon", 0.5], [6.5, voice(T.balloonBack, note("A4")), 0.5], [7.4, "swish", 0.6], [9, "bighit", 0.7], [9.1, voice(T.balloonStamp, LOW), 0.5]],
  fox: (T) => [[0, "open", 0.5], [2.6, "pon", 0.5], [2.7, voice(T.foxSee, HIGH), 0.45], [4.4, "huh", 0.6], [4.7, "select", 0.5], [6.2, "pon", 0.5], [6.3, voice(T.foxBack, note("E4")), 0.5], [8.4, "bighit", 0.7], [8.5, voice(T.foxStamp, LOW), 0.5]],
  war: (T) => [[0.1, "bighit", 0.5], ...[0, 1, 2].flatMap((i) => [
    [i * 3.6 + 0.5, "pon", 0.5], [i * 3.6 + 0.55, voice(T.feud[i][0], note("A4")), 0.45],
    [i * 3.6 + 1.5, "pon", 0.5], [i * 3.6 + 1.55, voice(T.feud[i][1], note("E4")), 0.45],
    ...(T.feud[i][2] ? [[i * 3.6 + 2.5, "error", 0.4], [i * 3.6 + 2.55, voice(T.feud[i][2], note("A4")), 0.45]] : []),
  ]), [10.8, "bighit", 0.8], [10.9, voice(T.warBig, LOW), 0.5]],
  pet: (T) => [[0.5, "good", 0.5], [0.6, voice(T.petSay, HIGH), 0.5], [3.4, "bighit", 0.6], [3.5, voice(T.petRetort, LOW), 0.5], ...[0, 1, 2].map((i) => [5.4 + i * 0.2, "pon", 0.4]), [6.4, "bighit", 0.6], [6.6, "star", 0.5]],
  end: () => [[0.2, "bighit", 0.6], [0.8, "pon", 0.5], [1.6, "star", 0.5]],
};

/** The whole soundtrack as mono samples in [-1, 1]. */
function soundtrack(lang = "ja", rate = 44100) {
  const T = TEXT[lang] ?? TEXT.ja;
  const out = new Float32Array(Math.round(DURATION * rate));
  const mix = (samples, at, gain) => {
    const start = Math.round(at * rate);
    for (let i = 0; i < samples.length && start + i < out.length; i++) if (start + i >= 0) out[start + i] += samples[i] * gain;
  };
  for (const c of CUTS) {
    mix(synth(atTempo(CARD_MUSIC[c.card](c.beats)), rate), c.from, 0.8);
    for (const [when, what, volume] of CARD_CUES[c.card](T)) {
      const at = c.from + when * BEAT;
      if (typeof what === "string") mix(renderSfx(what, rate), at, volume);
      else mix(synth(speech(what.say.replace(/\n/g, " "), { pitch: what.pitch, step: 0.06 }), rate), at, volume);
    }
  }
  const end = Math.round(0.6 * rate);
  for (let i = 0; i < end; i++) out[out.length - 1 - i] *= i / end;
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * 1.05) * 0.95;
  return out;
}

// ------------------------------------------------------------------ the show

/** Everybody who is drawn: in a post's picture, as a face beside a comment, or standing in the comments. */
const FACES = ["owl", "sushi", "lighthouse", "balloon", "hedgehog", "fox"];
const IMAGES = {
  ...Object.fromEntries(["happy", "curious", "excited", "confident", "sad", "worried", "surprised", "embarrassed"].map((mood) => [`pet/${mood}`, `assets/${mood}.png`])),
  ...Object.fromEntries(FACES.map((id) => [`${id}/idle`, `fighters/${id}/idle.webp`])),
  ...Object.fromEntries(FEUDS.flatMap(({ post: under, by }) => [by, under.by]).map((id) => [`${id}/win`, `fighters/${id}/win.webp`])),
  "fox/win": "fighters/fox/win.webp",
  ...Object.fromEntries([...SHOWN, ...REST, ...FEUDS.map((feud) => feud.post)].flatMap((it) => ["ja", "en"].flatMap((lang) => needsOf(it.id, lang))).map((name) => [name, fileOf(name).slice(1)])),
};
const tidy = (seconds) => Math.round(seconds * 1000) / 1000;

export const show = {
  id: "mochigram-promo",
  host: "fox",
  langs: Object.keys(TEXT),
  fps: 30,
  beat: BEAT,
  bpm: BPM,
  duration: tidy(DURATION),
  feature: tidy(CUTS.at(-1).from),
  scenes: CUTS.map((c) => ({ id: c.id, from: tidy(c.from), to: tidy(c.to) })),
  images: IMAGES,
  sprites: "fighters/sprites.json",
  text: TEXT,
  draw,
  soundtrack,
};
