// えいごの ふしぎ: Owl Mochi's class in the night library. Yomogi has read the whole manual and is ready to learn
// English; Owl shows it six strange things, one at a time on the pages of a huge open book:
//   PINEAPPLE (no pine, no apple; no egg in an eggplant, no ham in a hamburger), the sleeping K of KNIFE, KNEE and
//   KNIGHT (Owl will not let anyone wake it: "shh"), mouse and mice but house and houses, moose and moose (Yomogi
//   guesses "hice" and "meese"), parking on a driveway and driving on a parkway, ABBREVIATION (the word for a short
//   form is twelve letters long), and QUEUE (only the Q is said; U, E, U, E wait in line, to Penguin's delight).
// At the end Yomogi asks why ENGLISH starts with an E but is said "ING-lish", and Owl, who knows everything, says
// only "shh". Hedgehog Mochi reads on the top shelf throughout. 112 BPM with swing, 58 beats (31 s), then the card.
//   node scripts/make-show-video.mjs owl-eigo ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, bob, within, shaken, jolt, sweat, ctaScene, band, shifted, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "owl";
const PAGE = "#fbf3de", NAVY = "#2b2f55", RED = "#e0484f", DIM = "#b9b3c9", GOLD = "#e6a93a";
const BOOK = { x: 30, y: 136, w: 480, h: 320 };

const TEXT = {
  ja: {
    channel: "フクロウの よる の えいご", no: "ふしぎ", title: "えいごの ふしぎ", shh: "しずかに。じゅぎょう です。",
    manual: "せつめいしょ、ぜんぶ よみました！",
    noPine: "まつも りんごも なし", noEgg: "たまご なし", noHam: "ハム なし", hamless: "ハム、ない…", lies: "なまえと なかみが ちがう！",
    asleep: "K は ねてます。", wake: "おこして あげなきゃ！", hush: "しーっ。", whisper: "（ナイフ…）",
    rule: "きまりは どこ？", backwards: "はんたい では？",
    park: "「ドライブ」に とめて「パーク」を はしる", meansShort: "いみ：ことばを みじかく したもの", long: "「みじかく」の ことばが ながい！",
    twelve: "12もじ…", onlyQ: "よむのは Q だけ。", line: "U・E・U・E は ならんで まってる", splendid: "すばらしい れつ です。",
    questions: "しつもんは？", why: "E から はじまるのに、なんで「イング」リッシュ？", notInManual: "せつめいしょに かいてない…",
    ctaLine: "しゃしんで かたちが かわる もち：むりょうで あそぶ",
  },
  en: {
    channel: "Owl's Night English", no: "ODDITY", title: "Why English Is Strange", shh: "Shh. Class is in session.",
    manual: "I read the whole manual!",
    noPine: "no pine, no apple", noEgg: "no egg", noHam: "no ham", hamless: "No ham...", lies: "The names are lying!",
    asleep: "The K is asleep.", wake: "Should we wake it up?", hush: "Shh.", whisper: "(...nife)",
    rule: "Where is the RULE?", backwards: "Isn't that backwards?",
    park: "We PARK on a driveway and DRIVE on a parkway.", meansShort: "means: a short form of a word", long: "The word for SHORT is LONG!",
    twelve: "12 letters...", onlyQ: "Only the Q is said.", line: "U, E, U, E wait in line.", splendid: "A splendid queue.",
    questions: "Any questions?", why: "If it starts with E, why is it 'ING-lish'?", notInManual: "It's not in the manual...",
    ctaLine: "A mochi shaped by your photos: play FREE",
  },
};

// ------------------------------------------------------------------ the library

/** The library at night: shelves of books, a round window with the moon, a rug, and the big open book. */
function library(g, s) {
  g.fill("#22264a");
  // the round window, and the moon in it
  g.oval(W / 2, 70, 120, 120, "#121633", INK, 5);
  g.oval(W / 2 + 40, 50, 34, 34, "#fff3c4", null, 0);
  for (let i = 0; i < 8; i++) g.oval(W / 2 - 90 + rnd(i) * 180, 20 + rnd(i + 8) * 90, 1.6, 1.6, "#fff", null, 0);
  // shelves down both sides
  for (const side of [0, 1]) {
    const x0 = side ? W - 26 : 0;
    g.rr(x0 - 4, 0, 30, H, 0, "#5a3a2c", null, 0);
  }
  for (let row = 0; row < 3; row++) {
    const y = 560 + row * 130;
    g.rr(-10, y + 100, W + 20, 14, 3, "#6b4630", INK, 3);
    for (let i = 0; i < 26; i++) {
      const w = 14 + rnd(row * 40 + i) * 10, h = 70 + rnd(row * 40 + i + 7) * 28;
      const x = i * 21;
      g.rr(x, y + 100 - h, w, h, 2, ["#c0504d", "#4f81bd", "#9bbb59", "#e6a93a", "#8064a2", "#4bacc6"][(row * 7 + i) % 6], INK, 2);
    }
  }
  // the big open book on its stand
  const { x, y, w, h } = BOOK;
  g.rr(x - 10, y - 8, w + 20, h + 22, 14, "#7a2f35", INK, 5);
  g.rr(x, y, w / 2, h, 8, PAGE, INK, 3);
  g.rr(x + w / 2, y, w / 2, h, 8, PAGE, INK, 3);
  g.line(W / 2, y + 6, W / 2, y + h - 6, "rgba(90,58,44,0.3)", 4);
  g.c.fillStyle = "rgba(43,47,85,0.06)";
  for (let i = 0; i < 9; i++) g.c.fillRect(x + 24, y + 30 + i * 32, w - 48, 3);
  // Hedgehog Mochi, reading on the corner of the big book the whole time
  g.mochi("hedgehog", "idle", 64, y + 14, 64, {});
  g.rr(76, y - 18, 26, 20, 3, "#c0504d", INK, 2);
}
/** Writing that appears on the pages from `at`. */
function ink(g, s, str, x, y, size, at, { fill = NAVY, max = BOOK.w - 40 } = {}) {
  if (s.b < at) return;
  g.at(x, y, { scale: pop(s.b, at, 0.35) }, () => g.text(str, 0, 0, size, { fill, max }));
}
/** A red line through something that is not there. */
function cross(g, s, x, y, w, at) {
  if (s.b < at) return;
  const k = ease.out(seg(s.b, at, at + 0.3));
  g.line(x - w / 2, y + 10, x - w / 2 + w * k, y + 10 - 20 * k, RED, 6);
}
const counter = (g, s, n) => g.chip(`${s.T.no} ${n} / 6`, W - 24, BOOK.y - 22, { size: 17, fill: "#fff3c4", align: "right" });
/** Owl at its lamp, and Yomogi at its desk with the manual. */
function cast(g, s, { owl = "idle", mochi = "idle", jump = false, hand = false } = {}) {
  const b = s.b;
  g.oval(110, 720, 120, 70, "rgba(255,220,140,0.12)", null, 0); // the lamplight
  g.line(40, 900, 40, 620, "#c7a35a", 6);
  g.path([[10, 640], [70, 640], [56, 600], [24, 600]]);
  g.paint("#ffd77a", INK, 4);
  g.mochi(HOST, owl, 140, 880, 240, { ...bob(b, 0.3) });
  g.mochi("mochi", mochi, 404, 880 - (jump ? hop(b * 2) * 26 : 0), 210, { flip: true, ...bob(b) });
  if (hand) g.at(470, 700 - hop(b * 2) * 8, {}, () => g.oval(0, 0, 18, 18, "#fff", INK, 3));
  g.rr(286, 830, 236, 24, 6, "#7a4b2a", INK, 4);
  g.rr(300, 854, 208, 140, 6, "#5f3a22", INK, 4);
  g.rr(330, 812, 64, 20, 3, "#4f81bd", INK, 2); // the manual, read to the end
  g.text("MANUAL", 362, 823, 10, { fill: "#fff", max: 56 });
}
function punch(g, s, str, at, until, { size, fill = "#fff", y = 540 } = {}) {
  if (!within(s.b, at, until)) return;
  g.telop(str, W / 2, y, size ?? (s.lang === "ja" ? 46 : 40), { fill, scale: slam(s.b, at), rot: -0.03, max: W - 40 });
}
const say = (g, s, str, x, y, at, until, side = -1, size = 22) => {
  if (within(s.b, at, until)) g.bubble(str, x, y, { size, scale: pop(s.b, at, 0.3), side });
};

// ------------------------------------------------------------------ little pictures

function pinecone(g, x, y) {
  g.oval(x, y, 20, 28, "#a0703a", INK, 3);
  for (let i = 0; i < 3; i++) g.line(x - 16, y - 14 + i * 14, x + 16, y - 6 + i * 14, INK, 2);
}
function apple(g, x, y) {
  g.oval(x, y, 24, 22, RED, INK, 3);
  g.line(x, y - 22, x + 4, y - 34, INK, 3);
  g.oval(x + 12, y - 28, 8, 4, "#6fbf4a", INK, 2);
}
function burger(g, x, y) {
  g.c.beginPath();
  g.c.arc(x, y - 4, 34, Math.PI, 0);
  g.paint("#e6a93a", INK, 3);
  g.rr(x - 36, y - 4, 72, 10, 4, "#6fbf4a", INK, 2);
  g.rr(x - 34, y + 6, 68, 12, 5, "#7a3f22", INK, 2);
  g.rr(x - 34, y + 18, 68, 12, 5, "#e6a93a", INK, 2);
}
function mouse(g, x, y) {
  g.oval(x, y, 18, 13, "#a9a9b8", INK, 2.5);
  g.oval(x - 10, y - 12, 7, 7, "#d9d0e3", INK, 2);
  g.line(x + 18, y + 4, x + 32, y - 4, INK, 2);
}
function house(g, x, y) {
  g.rr(x - 18, y - 10, 36, 30, 2, "#f2c46b", INK, 2.5);
  g.path([[x - 24, y - 8], [x, y - 30], [x + 24, y - 8]]);
  g.paint(RED, INK, 2.5);
}
function car(g, x, y, color = "#4f81bd") {
  g.rr(x - 30, y - 16, 60, 20, 8, color, INK, 2.5);
  g.rr(x - 16, y - 28, 32, 14, 5, color, INK, 2.5);
  for (const dx of [-16, 16]) g.oval(x + dx, y + 5, 7, 7, NAVY, null, 0);
}
/** A letter tile, for the queue. */
function tile(g, ch, x, y, { fill = PAGE, color = NAVY, size = 54 } = {}) {
  g.rr(x - size / 2, y - size / 2, size, size, 8, fill, INK, 3);
  g.text(ch, x, y + 2, size * 0.7, { fill: color });
}

// ------------------------------------------------------------------ the scenes

const open = {
  id: "open", beats: 6, blink: 0.5,
  draw(g, s) {
    const { b, T } = s;
    library(g, s);
    ink(g, s, T.title, W / 2, BOOK.y + 110, s.lang === "ja" ? 52 : 40, 0.3, { fill: RED });
    ink(g, s, "A, B, C... ?", W / 2, BOOK.y + 210, 46, 1.2);
    cast(g, s, { owl: b >= 0.3 ? "win" : "idle", mochi: b >= 2.8 ? "win" : "idle", jump: b >= 2.8 });
    say(g, s, T.shh, 170, 600, 0.6, 2.6, 1);
    say(g, s, T.manual, 380, 620, 2.8, 6);
  },
};

const pineapple = {
  id: "pineapple", beats: 8, blink: 0.4,
  draw(g, s) {
    const { b, T } = s;
    library(g, s);
    counter(g, s, 1);
    ink(g, s, "PINEAPPLE", W / 2, BOOK.y + 60, 56, 0.15, { fill: RED });
    if (b >= 0.8) {
      pinecone(g, 100, BOOK.y + 136);
      g.text("+", 150, BOOK.y + 136, 34, { fill: NAVY });
      apple(g, 200, BOOK.y + 140);
    }
    cross(g, s, 150, BOOK.y + 132, 170, 2);
    ink(g, s, T.noPine, 150, BOOK.y + 190, 18, 2, { fill: RED, max: 220 });
    ink(g, s, "EGGPLANT", 392, BOOK.y + 136, 28, 3.2, { max: 200 });
    cross(g, s, 392, BOOK.y + 132, 150, 3.6);
    ink(g, s, T.noEgg, 392, BOOK.y + 190, 18, 3.6, { fill: RED, max: 200 });
    ink(g, s, "HAMBURGER", 150, BOOK.y + 254, 28, 4, { max: 220 });
    cross(g, s, 150, BOOK.y + 250, 170, 4.4);
    ink(g, s, T.noHam, 150, BOOK.y + 292, 18, 4.4, { fill: RED, max: 200 });
    if (b >= 4.4) burger(g, 392, BOOK.y + 264);
    cast(g, s, { owl: "idle", mochi: b >= 5 ? "hurt" : "idle" });
    if (b >= 5) { // Yomogi looks for the ham with a magnifying glass
      g.oval(330, 700, 30, 30, "rgba(200,230,255,0.4)", INK, 5);
      g.line(350, 722, 372, 750, INK, 7);
    }
    say(g, s, T.hamless, 420, 600, 5, 6.2);
    punch(g, s, T.lies, 6.2, 8);
  },
};

const knife = {
  id: "knife", beats: 8, blink: 0.4,
  draw(g, s) {
    const { b, t, T } = s;
    library(g, s);
    counter(g, s, 2);
    const words = [["KNIFE", 0.15, 64, 74], ["KNEE", 1.2, 44, 170], ["KNIGHT", 1.8, 44, 250]];
    for (const [word, at, size, y] of words) {
      if (b < at) continue;
      g.at(W / 2, BOOK.y + y, { scale: pop(b, at, 0.35) }, () => {
        const w = word.length * size * 0.66;
        g.text("K", -w / 2 + size * 0.3, 0, size, { fill: DIM });
        g.text(word.slice(1), size * 0.3, 0, size, { fill: NAVY, max: 360 });
        if (at === 0.15) { // the sleeping K wears a nightcap
          g.path([[-w / 2 + 2, -size * 0.5], [-w / 2 + size * 0.3, -size * 0.95], [-w / 2 + size * 0.6, -size * 0.5]]);
          g.paint("#4f81bd", INK, 2.5);
          g.oval(-w / 2 + size * 0.3, -size * 0.98, 6, 6, "#fff", INK, 2);
          const k = frac(t * 0.7);
          g.text("z", -w / 2 - 10 - k * 20, -size * 0.6 - k * 40, 18 + k * 10, { fill: "#4f81bd" });
        }
      });
    }
    cast(g, s, { owl: b >= 5.2 ? "attack" : "idle", mochi: b >= 4 ? (b >= 5.2 ? "hurt" : "win") : "idle" });
    punch(g, s, T.asleep, 2.8, 4);
    say(g, s, T.wake, 400, 620, 4, 5.2);
    if (within(b, 5.2, 8)) g.telop(T.hush, 160, 620, 48, { fill: "#fff", scale: slam(b, 5.2), rot: 0.05 });
    if (b >= 6.2) g.chip(T.whisper, W - 30, 640, { size: 18, fill: "#fff", align: "right", scale: pop(b, 6.2, 0.3) });
  },
};

const mice = {
  id: "mice", beats: 8, blink: 0.4,
  draw(g, s) {
    const { b, T } = s;
    library(g, s);
    counter(g, s, 3);
    const rows = [
      { y: 50, one: "1 mouse", two: "2 mice", at: 0.2, pic: mouse },
      { y: 120, one: "1 house", two: b >= 2.8 ? "2 houses" : "2 hice?", at: 1.6, pic: house, wrong: [1.6, 2.8] },
      { y: 190, one: "1 goose", two: "2 geese", at: 4, pic: null },
      { y: 260, one: "1 moose", two: b >= 5.8 ? "2 moose" : "2 meese?", at: 4.8, pic: null, wrong: [4.8, 5.8] },
    ];
    for (const r of rows) {
      if (b < r.at) continue;
      const y = BOOK.y + r.y;
      ink(g, s, r.one, 140, y, 30, r.at, { max: 200 });
      g.text("→", 254, y, 30, { fill: GOLD });
      const wrong = r.wrong && within(b, ...r.wrong);
      ink(g, s, r.two, 366, y, 30, r.at + 0.4, { fill: wrong ? RED : NAVY, max: 200 });
      if (wrong && b >= r.wrong[1] - 0.6) cross(g, s, 366, y - 4, 150, r.wrong[1] - 0.6);
      if (r.pic === mouse && b >= 0.6) for (let i = 0; i < 2; i++) mouse(g, 470 + i * 14, y - 12 + i * 16);
      if (r.pic === house && b >= 2.8) house(g, 482, y - 6);
    }
    const guessing = within(b, 1.6, 2.8) || within(b, 4.8, 5.8);
    cast(g, s, { owl: "idle", mochi: b >= 6.6 ? "hurt" : guessing ? "win" : "idle", jump: guessing });
    say(g, s, "hice!", 420, 620, 2, 2.8, -1, 26);
    say(g, s, "meese!", 420, 620, 5.2, 5.8, -1, 26);
    punch(g, s, T.rule, 6.6, 8, { size: s.lang === "ja" ? 52 : 44 });
  },
};

const park = {
  id: "park", beats: 6, blink: 0.4,
  draw(g, s) {
    const { b, T } = s;
    library(g, s);
    counter(g, s, 4);
    ink(g, s, "DRIVEWAY", 140, BOOK.y + 60, 36, 0.2);
    ink(g, s, "PARKWAY", 400, BOOK.y + 60, 36, 1.2);
    if (b >= 0.6) { // a car parked on the driveway, with a P
      g.rr(70, BOOK.y + 110, 140, 90, 6, "#d9d0e3", INK, 2.5);
      car(g, 140, BOOK.y + 170, RED);
      g.rr(80, BOOK.y + 116, 28, 28, 5, "#4f81bd", INK, 2);
      g.text("P", 94, BOOK.y + 131, 20, { fill: "#fff" });
    }
    if (b >= 1.6) { // and a car driving along the parkway, between trees
      g.rr(290, BOOK.y + 150, 210, 40, 4, "#8a8f9e", INK, 2.5);
      for (let i = 0; i < 3; i++) g.oval(310 + i * 80, BOOK.y + 120, 16, 18, "#6fbf4a", INK, 2);
      car(g, 300 + frac(s.t * 0.5) * 180, BOOK.y + 176, "#4f81bd");
    }
    ink(g, s, "PARK  /  DRIVE", W / 2, BOOK.y + 260, 30, 2.4, { fill: RED });
    cast(g, s, { owl: "idle", mochi: b >= 4.2 ? "hurt" : "idle" });
    punch(g, s, T.park, 2.8, 4.4, { size: s.lang === "ja" ? 30 : 26, y: 520 });
    say(g, s, T.backwards, 410, 620, 4.2, 6);
  },
};

const abbreviation = {
  id: "abbreviation", beats: 6, blink: 0.4,
  draw(g, s) {
    const { b, T } = s;
    library(g, s);
    counter(g, s, 5);
    const stretch = 1 + 0.6 * ease.inOut(seg(b, 1.6, 2.8)); // it grows too long for the book
    g.at(W / 2, BOOK.y + 110, { sx: stretch, sy: 1 }, () => g.text("ABBREVIATION", 0, 0, 54, { fill: RED }));
    ink(g, s, T.meansShort, W / 2, BOOK.y + 200, s.lang === "ja" ? 24 : 22, 0.8);
    cast(g, s, { owl: "idle", mochi: b >= 4 ? "hurt" : "idle" });
    punch(g, s, T.long, 2.8, 4.4, { size: s.lang === "ja" ? 40 : 36 });
    if (b >= 4) {
      for (let i = 0; i < 12; i++) if (b >= 4 + i * 0.12) g.oval(90 + i * 33, BOOK.y + 270, 10, 10, GOLD, INK, 2);
      say(g, s, T.twelve, 420, 620, 4.2, 6);
    }
  },
};

const LINE = ["U", "E", "U", "E"];
const queue = {
  id: "queue", beats: 8, blink: 0.4,
  draw(g, s) {
    const { b, T } = s;
    library(g, s);
    counter(g, s, 6);
    const apart = ease.inOut(seg(b, 2.2, 3.4)); // the silent letters step back into a tidy line
    tile(g, "Q", lerp(150, 110, apart), BOOK.y + 120, { fill: GOLD, color: "#fff", size: 74 });
    LINE.forEach((ch, i) => {
      const x = lerp(220 + i * 64, 210 + i * 76, apart), y = BOOK.y + 120 + apart * 90;
      tile(g, ch, x, y, { fill: apart > 0.5 ? "#e8e4f0" : PAGE, color: apart > 0.5 ? DIM : NAVY, size: 60 });
    });
    if (b >= 0.2 && apart < 0.5) g.text("QUEUE", W / 2, BOOK.y + 40, 30, { fill: RED });
    if (apart >= 1) g.text("\"Q\"", 110, BOOK.y + 190, 28, { fill: RED });
    cast(g, s, { owl: "win", mochi: b >= 1 ? "idle" : "idle" });
    // Penguin Mochi comes to admire the line
    if (b >= 4.6) g.mochi("penguin", "win", lerp(640, 300, ease.out(seg(b, 4.6, 5.4))), 790, 150, { flip: true });
    punch(g, s, T.onlyQ, 1, 2.6);
    punch(g, s, T.line, 3.4, 5, { size: s.lang === "ja" ? 34 : 36 });
    say(g, s, T.splendid, 300, 620, 5.4, 8, 1);
  },
};

const end = {
  id: "end", beats: 8, blink: 0.4,
  draw(g, s) {
    const { b, t, T } = s;
    shaken(g, jolt(b, 3.6, 8), Math.floor(t * 30), () => {
      library(g, s);
      if (b >= 1.4) {
        g.at(W / 2, BOOK.y + 120, { scale: pop(b, 1.4, 0.4) }, () => {
          g.text("E", -150, 0, 80, { fill: RED });
          g.text("NGLISH", 40, 0, 80, { fill: NAVY, max: 330 });
        });
        ink(g, s, "\"ING-lish\"", W / 2, BOOK.y + 230, 44, 2.4, { fill: GOLD });
      }
      cast(g, s, { owl: b >= 3.6 ? "hurt" : "idle", mochi: b >= 5.4 ? "hurt" : "idle", hand: within(b, 1.4, 3.6) });
    });
    say(g, s, T.questions, 170, 600, 0.4, 1.4, 1);
    say(g, s, T.why, 360, 610, 1.4, 3.6, -1, s.lang === "ja" ? 18 : 18);
    punch(g, s, `……${T.hush}`, 3.6, 8, { size: 56 });
    if (within(b, 3.8, 6)) sweat(g, 220, 660, b, 1.2);
    if (b >= 5.4) g.chip(T.notInManual, W - 24, 640, { size: 18, fill: "#fff", align: "right", scale: pop(b, 5.4, 0.3) });
  },
};

// ------------------------------------------------------------------ the sound
// Its own music: a late-night library swing in B flat (I, vi, ii, V), brushed drums, a walking bass, soft chords
// and a sly tune of its own, a hush for the silent K, and a card that ends on B flat.

const SCALE = ["F4", "G4", "Bb4", "C5", "D5", "Eb5", "F5", "G5", "Bb5", "C6", "D6"];
const ROUND = ["Bb", "Gm", "Cm", "F"];
const TUNE = ["4-6-7-6-", "4_3-2-3-", "2-4-5-4-", "3_1-0___"];
const OTHER = ["7-6-4-6-", "5-4-3-2-", "4-5-7-8-", "7___6___"];
const BRUSH = "k.h.s.hhk.h.s.h.";
const swing = (beats, extra = {}) =>
  band(beats, { chords: ROUND, drums: BRUSH, bass: 0.5, bassStyle: "walk", arp: 0.08, arpStyle: "strum", scale: SCALE, melody: TUNE, wave: "soft", lead: 0.26, swing: 0.3, ...extra });
const PAGE_TURN = { voices: [{ w: "noise", f: 2000, f2: 900, t: 0, d: 0.25, v: 0.2 }] };
const WRONG = { voices: [{ w: "p25", f: note("Eb4"), t: 0, d: 0.18, v: 0.3 }, { w: "p25", f: note("D4"), t: 0.2, d: 0.35, v: 0.3 }] };
const SHUSH = { voices: [{ w: "noise", f: 6000, f2: 5000, t: 0, d: 0.7, v: 0.2 }] };
const SNORE = { voices: [{ w: "tri", f: 110, f2: 150, t: 0, d: 0.6, v: 0.2 }, { w: "tri", f: 150, f2: 100, t: 0.8, d: 0.6, v: 0.2 }] };

const MUSIC = {
  open: (beats) => swing(beats, { drums: "k.......s.......", melody: ["0-2-3-4-", "6___4___", "3-2-1-0-"] }),
  pineapple: (beats) => swing(beats),
  knife: (beats) => [...swing(5.2, { melody: OTHER }), ...shifted(band(beats - 5.2, { chords: ["Cm", "F"], drums: "........", bass: 0.2, bassStyle: "root", arp: 0.05, arpStyle: "pad" }), 5.2)],
  mice: (beats) => swing(beats, { melody: OTHER, drums: "k.h.s.h.k.hks.h." }),
  park: (beats) => swing(beats, { chords: ["Eb", "Bb", "Cm", "F"] }),
  abbreviation: (beats) => swing(beats, { melody: ["0-1-2-3-", "4-5-6-7-", "8-9-a-9-"], drums: "k.h.s.h.k.h.ssss" }),
  queue: (beats) => swing(beats, { melody: ["4-4-4-4-", "6-6-6-6-", "4_5_6_7_", "8_______"], arpStyle: "pad" }),
  end: (beats) => [...swing(3.6, { melody: OTHER }), ...shifted(band(beats - 3.6, { chords: ["Cm", "F", "Bb"], drums: "........", bass: 0.3, bassStyle: "root", arp: 0.06, arpStyle: "pad", scale: SCALE, melody: ["2_______", "1_______", "0_______"], wave: "soft", lead: 0.2 }), 3.6)],
  cta: (beats) => [
    ...band(beats - 1, { chords: ["Eb", "F", "Gm", "Bb"], drums: "k.h.s.hk", bass: 0.45, bassStyle: "walk", arp: 0.07, arpStyle: "strum", scale: SCALE, melody: ["4-6-7-8-", "7-6-4-3-", "4-6-8-9-", "8_______"], wave: "soft", lead: 0.26, swing: 0.3 }),
    ...shifted([{ w: "tri", f: note("Bb4"), t: 0, d: 0.8, v: 0.3 }, { w: "tri", f: note("D5"), t: 0, d: 0.8, v: 0.25 }, { w: "tri", f: note("Bb2"), t: 0, d: 0.8, v: 0.6 }], beats - 1),
  ],
};
const CUES = {
  open: (T) => [[0.3, PAGE_TURN, 0.6], [0.6, { say: T.shh, who: "host", slow: true }, 0.45], [2.8, { say: T.manual, who: "mochi" }, 0.5]],
  pineapple: (T) => [[0.15, PAGE_TURN, 0.6], [0.8, "pon", 0.5], [2, WRONG, 0.5], [3.6, WRONG, 0.5], [4.4, WRONG, 0.5], [5, { say: T.hamless, who: "mochi" }, 0.45], [6.2, "bighit", 0.5]],
  knife: (T) => [[0.15, PAGE_TURN, 0.6], [0.6, SNORE, 0.6], [1.2, "pon", 0.4], [1.8, "pon", 0.4], [2.8, { say: T.asleep, who: "host" }, 0.45], [4, { say: T.wake, who: "mochi" }, 0.5], [5.2, SHUSH, 0.7]],
  mice: () => [[0.15, PAGE_TURN, 0.6], [0.6, "pon", 0.4], [2, { say: "hice!", who: "mochi" }, 0.5], [2.2, WRONG, 0.5], [4, "pon", 0.4], [5.2, { say: "meese!", who: "mochi" }, 0.5], [5.4, WRONG, 0.5], [6.6, "bighit", 0.5]],
  park: (T) => [[0.2, PAGE_TURN, 0.6], [0.6, "block", 0.4], [1.6, "turbo", 0.3], [2.8, "bighit", 0.5], [4.2, { say: T.backwards, who: "mochi" }, 0.45]],
  abbreviation: (T) => [[0.15, PAGE_TURN, 0.6], [1.6, "charge", 0.3], [2.8, "bighit", 0.5], [4.2, { say: T.twelve, who: "mochi", slow: true }, 0.45]],
  queue: (T) => [[0.2, PAGE_TURN, 0.6], [1, "pon", 0.5], [2.2, "swish", 0.4], [3.4, "star", 0.4], [5.4, { say: T.splendid, who: "penguin" }, 0.45]],
  end: (T) => [[0.4, { say: T.questions, who: "host" }, 0.5], [1.4, { say: T.why, who: "mochi" }, 0.5], [3.6, SHUSH, 0.8], [5.4, "pat", 0.4]],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, "hello", 0.5]],
};

export const show = makeShow({
  id: "owl-eigo",
  host: HOST,
  text: TEXT,
  cast: ["mochi", "penguin", "hedgehog"],
  scenes: [open, pineapple, knife, mice, park, abbreviation, queue, end, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("D4"), mochi: note("A5"), penguin: note("G4") },
  blink: 0.4,
  bar: "#4f81bd",
  bpm: 112,
});
