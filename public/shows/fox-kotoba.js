// にほんごの ふしぎ: Fox Mochi's classroom by the shrine. Rocket Mochi has come to "master Japanese in three
// minutes", and Fox shows it six strange things about the language, one at a time on the blackboard:
//   はし (chopsticks, bridge and edge are all "hashi"), けっこうです (yes and no in the same words: Rocket loses its
//   tea), counting with 本 (a phone call is long and thin, by agreement), しーん (the sound of no sound: Mushroom
//   turns up), three kinds of letters in one sentence (Rocket's favourite number), and おつかれさま (said to Koala,
//   who only slept).
// At the end Fox asks "got it?" and Rocket answers "けっこうです!", and nobody can tell which it means. Owl Mochi
// nitpicks from the corner throughout. 120 BPM, 58 beats (29 s), then the card.
//   node scripts/make-show-video.mjs fox-kotoba ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, bob, within, shaken, jolt, sweat, ctaScene, band, shifted, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "fox";
const CHALK = "#f4f0e0", PINK = "#ff9cc2", SKY = "#8fe3ff", GOLD = "#ffd65c";
const BOARD = { x: 30, y: 128, w: 480, h: 336 };

const TEXT = {
  ja: {
    channel: "キツネの ことば じゅく", no: "ふしぎ", title: "にほんごの ふしぎ", master: "にほんご、3ぷんで マスター する！",
    chop: "たべる はし", bridge: "わたる はし", edge: "はしっこ", allHashi: "ぜんぶ「はし」！", which: "どれ！？",
    pitch: "…こえの たかさが ちがいます", tea: "おちゃ、いかが？", kekko: "けっこうです！", noThen: "いらない ん ですね",
    good: "＝ いいです", noThanks: "＝ いりません", opposite: "おなじ ことばで はんたい！", myTea: "おちゃ…",
    counting: "ぽん ほん ぼん", thin: "ほそながい ものは「ほん」", phone: "でんわ 1ぽん", film: "えいが 1ぽん",
    phoneThin: "でんわって ほそながい？", agreed: "そういう ことに なってる。",
    silence: "おとが ない おと。", hear: "…きこえる。",
    kata: "カタカナ", hira: "ひらがな", kanji: "かんじ", three: "1つの ぶんに 3しゅるい！", myNumber: "3！ さいこう！",
    notYet: "…うちゅうは まだ いってない",
    tired: "つかれて なくても いう", otsu: "おつかれさま です！", slept: "…ねてた だけ です",
    gotIt: "わかりましたか？", whichOne: "…どっち？", byPitch: "こえの たかさで わかります", tail: "しっぽ でてる",
    ctaLine: "しゃしんで かたちが かわる もち：むりょうで あそぶ",
  },
  en: {
    channel: "Fox's Word School", no: "WONDER", title: "The Wonders of Japanese", master: "I'll master Japanese in 3 minutes!",
    chop: "chopsticks", bridge: "bridge", edge: "edge", allHashi: "All three are \"hashi\"!", which: "WHICH ONE?!",
    pitch: "...the pitch is different, technically.", tea: "Some tea?", kekko: "Kekkō desu!", noThen: "So, no then.",
    good: "= \"That's great!\"", noThanks: "= \"No, thank you.\"", opposite: "Same words. Opposite answers.", myTea: "My tea...",
    counting: "ippon, nihon, sanbon", thin: "long thin things: \"-hon\"", phone: "1 phone call", film: "1 film",
    phoneThin: "A phone call is long and thin?", agreed: "We all just agreed it is.",
    silence: "The sound of no sound.", hear: "...I can hear it.",
    kata: "katakana", hira: "hiragana", kanji: "kanji", three: "3 kinds of letters, 1 sentence!", myNumber: "THREE! My number!",
    notYet: "...I still haven't been to space.",
    tired: "We say it even if you're not tired.", otsu: "Thanks for your hard work!", slept: "...I only slept.",
    gotIt: "Did you get all that?", whichOne: "...which one?", byPitch: "You can tell from the tone.", tail: "tail showing",
    ctaLine: "A mochi shaped by your photos: play FREE",
  },
};

// ------------------------------------------------------------------ the classroom

/** The room: plaster wall, a window on the shrine at dusk, wooden floor, and the blackboard. */
function room(g, s) {
  g.fill("#f3e3c4");
  g.c.fillStyle = "#e8d2a8";
  for (let x = 0; x < W; x += 90) g.c.fillRect(x, 0, 6, 520);
  g.rr(-10, 0, W + 20, 108, 0, "#7a4b2a", INK, 5); // the beam over the board
  for (const x of [50, 140, 400, 490]) {
    g.line(x, 32, x, 76, "rgba(90,58,44,0.4)", 2);
    g.oval(x, 54, 22, 22, "#ffcf6b", INK, 3); // paper lanterns on the beam
  }
  g.rr(W / 2 - 50, 10, 100, 88, 6, "#fff6e8", INK, 4); // the school's picture of Sakura, over the board
  g.mochi("sakura", "win", W / 2, 92, 70, {});
  g.c.fillStyle = "#b98652";
  g.c.fillRect(0, 520, W, H - 520);
  for (let i = 0; i < 9; i++) g.line(0, 540 + i * 50, W, 540 + i * 50, "rgba(90,58,44,0.25)", 3);
  g.line(0, 520, W, 520, INK, 5);
  // the blackboard
  const { x, y, w, h } = BOARD;
  g.rr(x - 12, y - 12, w + 24, h + 24, 10, "#8a5a32", INK, 5);
  g.rr(x, y, w, h, 6, "#2f5a46", INK, 3);
  g.c.fillStyle = "rgba(255,255,255,0.05)";
  for (let i = 0; i < 6; i++) g.c.fillRect(x + 20 + rnd(i) * (w - 140), y + 20 + rnd(i + 9) * (h - 60), 120, 10);
  g.rr(x + 40, y + h + 8, w - 80, 12, 4, "#8a5a32", INK, 3); // the chalk tray
  g.rr(x + 80, y + h + 2, 26, 8, 3, CHALK, INK, 2);
  g.rr(x + 120, y + h + 2, 26, 8, 3, PINK, INK, 2);
}
/** Chalk writing that appears from `at`, with a scribble of the chalk. */
function chalk(g, s, str, x, y, size, at, { fill = CHALK, max = BOARD.w - 40 } = {}) {
  if (s.b < at) return;
  g.at(x, y, { scale: pop(s.b, at, 0.35) }, () => g.text(str, 0, 0, size, { fill, max }));
}
/** The word of the day, big at the top of the board, and which wonder this is. */
function headline(g, s, n, word, size = 92) {
  chalk(g, s, word, W / 2, BOARD.y + 82, size, 0.15, { fill: GOLD });
  g.line(W / 2 - 150, BOARD.y + 140, W / 2 + 150, BOARD.y + 140, "rgba(244,240,224,0.5)", 3);
  g.chip(`${s.T.no} ${n} / 6`, W - 24, BOARD.y + 24, { size: 17, fill: "#fff3c4", align: "right" });
}
/** Fox at the board with its pointer, and Rocket at its desk. */
function cast(g, s, { fox = "idle", rocket = "idle", point = 0, rocketHop = false } = {}) {
  const b = s.b;
  g.at(204, 640, { rot: -0.9 + point * 0.4 }, () => {
    g.line(0, 0, 0, -170, "#8a5a32", 6);
    g.oval(0, -172, 6, 6, "#e84b4b", INK, 2);
  });
  g.mochi(HOST, fox, 120, 830, 250, { ...bob(b, 0.2) });
  g.mochi("rocket", rocket, 404, 850 - (rocketHop ? hop(b * 2) * 26 : 0), 220, { flip: true, ...bob(b) });
  g.rr(286, 800, 236, 26, 6, "#c98d56", INK, 4); // the desk
  g.rr(300, 826, 208, 150, 6, "#a8703e", INK, 4);
  g.rr(330, 786, 70, 14, 3, "#fffaf0", INK, 2); // an open notebook
}
/** Owl Mochi, coming up in the bottom corner to put it right. */
function owl(g, s, at, line, until = 99) {
  if (!within(s.b, at, until)) return;
  const up = ease.out(seg(s.b, at, at + 0.4)) * (1 - ease.in(seg(s.b, until - 0.4, until)));
  g.mochi("owl", "idle", 468, 1060 - up * 150, 150, { flip: true });
  if (s.b >= at + 0.3 && s.b < until - 0.3) g.chip(line, W - 20, 880, { size: 18, fill: "#fff", align: "right", scale: pop(s.b, at + 0.3, 0.3) });
}
/** A punchline across the middle of the room. */
function punch(g, s, str, at, until, { size, fill = "#fff", y = 560 } = {}) {
  if (!within(s.b, at, until)) return;
  g.telop(str, W / 2, y, size ?? (s.lang === "ja" ? 50 : 40), { fill, scale: slam(s.b, at), rot: -0.03, max: W - 40 });
}
const say = (g, s, str, x, y, at, until, side = -1, size = 24) => {
  if (within(s.b, at, until)) g.bubble(str, x, y, { size, scale: pop(s.b, at, 0.3), side });
};

// ------------------------------------------------------------------ the things on the board

function chopsticks(g, x, y) {
  g.line(x - 40, y + 34, x + 36, y - 40, "#e8b878", 7);
  g.line(x - 28, y + 40, x + 46, y - 30, "#e8b878", 7);
}
function bridge(g, x, y) {
  g.c.beginPath();
  g.c.arc(x, y + 40, 52, Math.PI * 1.1, Math.PI * 1.9);
  g.paint(null, "#ff6b5b", 8);
  for (const dx of [-36, 0, 36]) g.line(x + dx, y + 2 - (dx ? 0 : 12), x + dx, y + 34, "#ff6b5b", 4);
  g.line(x - 60, y + 40, x + 60, y + 40, SKY, 4);
}
function edge(g, x, y) {
  g.path([[x - 50, y - 20], [x + 30, y - 20], [x + 30, y + 40]], false);
  g.paint(null, CHALK, 5);
  g.oval(x + 30, y - 20, 9, 9, PINK, null, 0);
  g.line(x - 10, y + 30, x + 20, y - 10, PINK, 3);
}
function pencil(g, x, y, rot = 0) {
  g.at(x, y, { rot }, () => {
    g.rr(-8, -46, 16, 80, 3, GOLD, INK, 2.5);
    g.path([[-8, 34], [8, 34], [0, 52]]);
    g.paint("#f5d6a8", INK, 2.5);
  });
}
function banana(g, x, y) {
  g.c.beginPath();
  g.c.arc(x, y - 40, 50, Math.PI * 0.2, Math.PI * 0.8);
  g.paint(null, GOLD, 14);
}
function umbrella(g, x, y) {
  g.line(x, y - 36, x, y + 40, CHALK, 4);
  g.c.beginPath();
  g.c.arc(x, y - 30, 36, Math.PI, 0);
  g.paint(PINK, INK, 3);
}
function phone(g, x, y) {
  g.rr(x - 30, y - 10, 60, 36, 8, "#ff6b5b", INK, 3);
  g.c.beginPath();
  g.c.arc(x, y - 6, 30, Math.PI * 1.1, Math.PI * 1.9);
  g.paint(null, INK, 9);
  for (let i = 0; i < 3; i++) g.oval(x - 12 + i * 12, y + 8, 3, 3, "#fff", null, 0);
}
function film(g, x, y) {
  for (const dx of [-18, 18]) {
    g.oval(x + dx, y - 6, 18, 18, "#3a3f52", INK, 3);
    g.oval(x + dx, y - 6, 5, 5, CHALK, null, 0);
  }
  g.rr(x - 34, y + 12, 68, 28, 4, "#3a3f52", INK, 3);
}
function teacup(g, x, y, steam = 0) {
  g.rr(x - 22, y - 18, 44, 34, 10, "#7ec27a", INK, 3);
  g.oval(x, y - 18, 22, 6, "#b9e27a", INK, 2);
  for (let i = 0; i < 2; i++) g.line(x - 6 + i * 12, y - 28, x - 2 + i * 12 + Math.sin(steam * 3 + i) * 4, y - 50, "rgba(255,255,255,0.7)", 3);
}

// ------------------------------------------------------------------ the scenes

const open = {
  id: "open", beats: 6, blink: 0.5,
  draw(g, s) {
    const { b, T } = s;
    room(g, s);
    chalk(g, s, T.title, W / 2, BOARD.y + 150, s.lang === "ja" ? 62 : 44, 0.3, { fill: GOLD });
    chalk(g, s, "あ・ア・亜", W / 2, BOARD.y + 250, 54, 1.4);
    cast(g, s, { fox: b >= 0.3 ? "win" : "idle", rocket: b >= 2.6 ? "win" : "idle", point: Math.sin(b * 2), rocketHop: b >= 2.6 });
    say(g, s, T.master, 360, 600, 2.6, 6, -1, s.lang === "ja" ? 22 : 20);
    owl(g, s, 4.6, "3ぷん…？", 6);
  },
};

const hashi = {
  id: "hashi", beats: 8, blink: 0.4,
  draw(g, s) {
    const { b, T } = s;
    room(g, s);
    headline(g, s, 1, "はし");
    const pics = [[chopsticks, "箸", T.chop], [bridge, "橋", T.bridge], [edge, "端", T.edge]];
    pics.forEach(([pic, kanji, label], i) => {
      const at = 1 + i * 0.8;
      if (b < at) return;
      const x = 120 + i * 150;
      g.at(x, BOARD.y + 230, { scale: pop(b, at, 0.35) }, () => pic(g, 0, 0));
      g.text(kanji, x, BOARD.y + 288, 30, { fill: GOLD });
      g.text(label, x, BOARD.y + 320, 16, { fill: CHALK, max: 140 });
    });
    cast(g, s, { fox: "win", rocket: b >= 4.4 ? "hurt" : "idle", point: within(b, 1, 3.4) ? 1 : 0 });
    punch(g, s, T.allHashi, 3.6, 5.2);
    say(g, s, T.which, 380, 620, 4.4, 8);
    if (within(b, 4.4, 6)) sweat(g, 470, 660, b, 1);
    owl(g, s, 5.4, T.pitch);
  },
};

const kekko = {
  id: "kekko", beats: 8, blink: 0.4,
  draw(g, s) {
    const { b, T } = s;
    room(g, s);
    headline(g, s, 2, "けっこうです", 70);
    chalk(g, s, T.good, W / 2, BOARD.y + 210, 34, 3.6);
    chalk(g, s, T.noThanks, W / 2, BOARD.y + 270, 34, 4);
    cast(g, s, { fox: "idle", rocket: b >= 2.6 ? "hurt" : b >= 1.8 ? "win" : "idle" });
    // Penguin the waiter brings the tea, hears "kekkō desu", and takes it away again
    const x = b < 2.6 ? lerp(640, 300, ease.out(seg(b, 0.6, 1.6))) : lerp(300, 660, ease.in(seg(b, 2.8, 3.8)));
    g.mochi("penguin", "idle", x, 760, 170, { flip: b < 2.6 });
    teacup(g, x + (b < 2.6 ? -60 : 60), 650, s.t);
    say(g, s, T.tea, x - 30, 560, 0.9, 1.8, 1, 22);
    say(g, s, T.kekko, 420, 620, 1.8, 2.8, -1, 26);
    if (within(b, 2.6, 4)) g.chip(T.noThen, W - 24, 600, { size: 18, fill: "#fff", align: "right", scale: pop(b, 2.6, 0.3) });
    punch(g, s, T.opposite, 4.6, 6.4, { size: s.lang === "ja" ? 44 : 38 });
    say(g, s, T.myTea, 400, 640, 6.4, 8);
  },
};

const HON = [[pencil, 1.0], [banana, 2.6], [umbrella, 3.0], [phone, 3.6], [film, 4.2]];
const hon = {
  id: "hon", beats: 8, blink: 0.4,
  draw(g, s) {
    const { b, T } = s;
    room(g, s);
    headline(g, s, 3, "1ぽん 2ほん 3ぼん", 58);
    if (b < 2.4) {
      ["ぽん", "ほん", "ぼん"].forEach((sound, i) => {
        const at = 0.5 + i * 0.6;
        if (b < at) return;
        for (let k = 0; k <= i; k++) pencil(g, 110 + i * 150 + (k - i / 2) * 26, BOARD.y + 240, 0.1);
        g.text(sound, 110 + i * 150, BOARD.y + 316, 34, { fill: PINK, max: 120 });
      });
      chalk(g, s, T.counting, W / 2, BOARD.y + 176, 22, 1.8);
    } else {
      chalk(g, s, T.thin, W / 2, BOARD.y + 176, 28, 2.4);
      HON.slice(1).forEach(([pic, at], i) => {
        if (b < at) return;
        const x = 100 + i * 112;
        g.at(x, BOARD.y + 250, { scale: pop(b, at, 0.35) }, () => pic(g, 0, 0));
        if (pic === phone) g.text(T.phone, x, BOARD.y + 310, 16, { fill: GOLD, max: 110 });
        if (pic === film) g.text(T.film, x, BOARD.y + 310, 16, { fill: GOLD, max: 110 });
      });
    }
    cast(g, s, { fox: b >= 5.8 ? "win" : "idle", rocket: b >= 4.8 ? "hurt" : "idle", point: within(b, 2.6, 4.6) ? 1 : 0 });
    say(g, s, T.phoneThin, 370, 620, 4.8, 6.4, -1, 22);
    punch(g, s, T.agreed, 5.8, 8, { size: s.lang === "ja" ? 44 : 38 });
  },
};

const shiin = {
  id: "shiin", beats: 6, blink: 0,
  draw(g, s) {
    const { b, T } = s;
    room(g, s);
    headline(g, s, 4, "しーん");
    cast(g, s, { fox: "idle", rocket: "idle" });
    if (b >= 0.8) {
      g.c.fillStyle = `rgba(30,30,50,${0.45 * seg(b, 0.8, 1.2)})`; // everything goes still and grey
      g.c.fillRect(0, 0, W, H);
      const y = lerp(120, 470, ease.out(seg(b, 0.8, 2.4)));
      g.at(W / 2, y, { rot: -0.06 }, () => g.text("シーン", 0, 0, 120, { fill: "rgba(255,255,255,0.9)", max: W - 40 }));
    }
    // Mushroom Mochi turns up, uninvited, without a sound
    if (b >= 1.8) g.mochi("mushroom", "idle", 270, 1000 - ease.out(seg(b, 1.8, 2.6)) * 120, 150, {});
    punch(g, s, T.silence, 2.8, 6, { y: 620 });
    if (b >= 4) g.chip(T.hear, 404, 560, { size: 20, fill: "#fff", scale: pop(b, 4, 0.3) });
  },
};

const moji = {
  id: "moji", beats: 8, blink: 0.4,
  draw(g, s) {
    const { b, T } = s;
    room(g, s);
    g.chip(`${T.no} 5 / 6`, W - 24, BOARD.y + 24, { size: 17, fill: "#fff3c4", align: "right" });
    const parts = [["ロケット", SKY, T.kata, 1.2], ["は", PINK, T.hira, 2.0], ["宇宙", GOLD, T.kanji, 2.8], ["へ いく", PINK, T.hira, 2.0]];
    const size = 38, gap = 10;
    const widths = parts.map(([str]) => [...str].length * size + 4);
    let x = W / 2 - (widths.reduce((a, w) => a + w, 0) + gap * (parts.length - 1)) / 2;
    for (const [i, [str, color, label, at]] of parts.entries()) {
      const w = widths[i];
      chalk(g, s, str, x + w / 2, BOARD.y + 120, size, 0.2, { fill: b >= at ? color : CHALK });
      if (str === "宇宙" && s.lang === "ja") chalk(g, s, "うちゅう", x + w / 2, BOARD.y + 82, 16, 0.6);
      if (b >= at) {
        g.line(x + 6, BOARD.y + 154, x + w - 6, BOARD.y + 154, color, 4);
        g.at(x + w / 2, BOARD.y + 190, { scale: pop(b, at, 0.3) }, () => g.text(label, 0, 0, 20, { fill: color, max: w + 20 }));
      }
      x += w + gap;
    }
    if (s.lang === "en") chalk(g, s, "\"Rocket goes to space\"", W / 2, BOARD.y + 270, 26, 0.6);
    cast(g, s, { fox: "idle", rocket: b >= 4.8 ? (b >= 6 ? "hurt" : "win") : "idle", point: within(b, 1, 3.6) ? 1 : 0, rocketHop: within(b, 4.8, 6) });
    punch(g, s, T.three, 3.8, 4.8, { size: s.lang === "ja" ? 42 : 34 });
    say(g, s, T.myNumber, 380, 620, 4.8, 6);
    if (b >= 6) g.chip(T.notYet, W - 20, 600, { size: 18, fill: "#fff", align: "right", scale: pop(b, 6, 0.3) });
  },
};

const otsukare = {
  id: "otsukare", beats: 6, blink: 0.4,
  draw(g, s) {
    const { b, T } = s;
    room(g, s);
    headline(g, s, 6, "おつかれさま", 66);
    chalk(g, s, T.tired, W / 2, BOARD.y + 220, s.lang === "ja" ? 30 : 24, 3.4);
    cast(g, s, { fox: within(b, 1.6, 3) ? "down" : "idle", rocket: within(b, 1.6, 3) ? "down" : "idle" });
    // Koala Mochi, asleep at the next desk the whole time
    const awake = b >= 3;
    g.mochi("koala", awake ? "hurt" : "down", 270, 900, 150, {});
    if (!awake) for (let i = 0; i < 3; i++) {
      const k = frac(s.t * 0.6 + i / 3);
      g.text("z", 310 + k * 40, 760 - k * 90, 20 + k * 16, { fill: "#6a7bd8" });
    }
    punch(g, s, T.otsu, 1.6, 3, { size: s.lang === "ja" ? 46 : 36 });
    say(g, s, T.slept, 250, 700, 3, 6, 1, 22);
  },
};

const end = {
  id: "end", beats: 8, blink: 0.4,
  draw(g, s) {
    const { b, t, T } = s;
    shaken(g, jolt(b, 1.6, 10), Math.floor(t * 30), () => {
      room(g, s);
      chalk(g, s, "けっこうです", W / 2, BOARD.y + 120, 64, 1.6, { fill: GOLD });
      chalk(g, s, "？", W / 2, BOARD.y + 240, 110, 3, { fill: PINK });
      cast(g, s, { fox: b >= 3 ? "hurt" : "win", rocket: within(b, 1.6, 3) ? "win" : "idle", rocketHop: within(b, 1.6, 3) });
    });
    say(g, s, T.gotIt, 150, 590, 0.4, 1.6, 1);
    punch(g, s, T.kekko, 1.6, 3, { size: s.lang === "ja" ? 58 : 48, fill: GOLD });
    punch(g, s, T.whichOne, 3, 8, { size: s.lang === "ja" ? 56 : 46 });
    if (b >= 3.4) {
      // Fox's tail gives it away: it puffs up when it is puzzled
      g.at(36, 800, { rot: -0.4 + Math.sin(t * 8) * 0.1, scale: pop(b, 3.4, 0.4) }, () => {
        g.oval(0, 0, 30, 60, "#f4a24a", INK, 4);
        g.oval(0, -40, 18, 24, "#fffaf0", INK, 3);
      });
      g.chip(T.tail, 30, 700, { size: 16, fill: "#fff", align: "left" });
    }
    owl(g, s, 4.6, T.byPitch);
  },
};

// ------------------------------------------------------------------ the sound
// Its own music: a light koto-and-taiko tune in F (a pentatonic of F, G, A, C, D), plucked chords F, Dm, Bb, C,
// a still, empty bar for the silence, and a card that ends on F.

const SCALE = ["F4", "G4", "A4", "C5", "D5", "F5", "G5", "A5", "C6", "D6", "F6"];
const LESSON = [["F", "Dm", "Bb", "C"], ["F", "Bb", "C", "F"]];
const TUNE = ["5-4-3-5-", "6_5-3-2-", "3-5-6-8-", "7_6-5___"];
const ANSWER = ["8-7-5-6-", "5-3-2-3-", "5-6-5-3-", "2_1-0___"];
const KIT = "k...t.h.k.k.t.h.";
const play = (beats, { melody = TUNE, chords = LESSON[0], drums = KIT, ...extra } = {}) =>
  band(beats, { chords, drums, bass: 0.4, bassStyle: "root", arp: 0.1, arpStyle: "pluck", scale: SCALE, melody, wave: "tri", lead: 0.26, ...extra });
const CHALK_SFX = { voices: [0, 1, 2, 3].map((i) => ({ w: "noise", f: 3600, f2: 2800, t: i * 0.06, d: 0.05, v: 0.12 })) };
const RIGHT = { voices: [{ w: "tri", f: note("C6"), t: 0, d: 0.15, v: 0.35 }, { w: "tri", f: note("F6"), t: 0.12, d: 0.3, v: 0.35 }] };
const HUH = { voices: [{ w: "p25", f: note("F4"), f2: note("A4"), t: 0, d: 0.3, v: 0.3 }] };
const CRICKET = { voices: [0, 1, 2, 3, 4, 5].map((i) => ({ w: "p50", f: 4200, t: i * 0.09 + Math.floor(i / 3) * 0.4, d: 0.04, v: 0.05 })) };

const MUSIC = {
  open: (beats) => play(beats, { drums: "k.......k...t.t." }),
  hashi: (beats) => play(beats),
  kekko: (beats) => play(beats, { melody: ANSWER, chords: LESSON[1] }),
  hon: (beats) => play(beats, { drums: "k.t.h.t.k.t.htt." }),
  shiin: (beats) => [...play(0.8), ...shifted(band(beats - 0.8, { chords: ["F"], drums: "........", bass: 0.15, bassStyle: "root", arp: 0.05, arpStyle: "pad" }), 0.8)],
  moji: (beats) => play(beats, { melody: ["3-3-5-6-", "8_6-5-3-", "5-6-8-9-", "a_8-6___"] }),
  otsukare: (beats) => play(beats, { melody: ANSWER, arpStyle: "pad", drums: "k.......h.......", lead: 0.2 }),
  end: (beats) => [...play(3, { chords: ["F", "C"] }), ...shifted(play(beats - 3, { melody: ["8-6-5-3-", "2___1___", "0_______"], chords: ["Dm", "Bb", "C"], drums: "k...k..." }), 3)],
  cta: (beats) => [
    ...band(beats - 1, { chords: ["Bb", "C", "Dm", "F"], drums: "k.t.k.tt", bass: 0.45, bassStyle: "walk", arp: 0.08, arpStyle: "pluck", scale: SCALE, melody: ["3-5-6-5-", "6-8-7-6-", "5-3-2-3-", "5_______"], wave: "tri", lead: 0.26 }),
    ...shifted([{ w: "tri", f: note("F5"), t: 0, d: 0.7, v: 0.35 }, { w: "tri", f: note("C5"), t: 0, d: 0.7, v: 0.25 }, { w: "tri", f: note("F3"), t: 0, d: 0.7, v: 0.6 }], beats - 1),
  ],
};
const CUES = {
  open: (T) => [[0.3, CHALK_SFX, 0.6], [1.4, CHALK_SFX, 0.6], [2.6, { say: T.master, who: "rocket" }, 0.45], [4.6, "pon", 0.4]],
  hashi: (T) => [[0.15, CHALK_SFX, 0.6], [1, "pon", 0.5], [1.8, "pon", 0.5], [2.6, "pon", 0.5], [3.6, "bighit", 0.5], [4.4, { say: T.which, who: "rocket" }, 0.5], [5.4, HUH, 0.5]],
  kekko: (T) => [[0.15, CHALK_SFX, 0.6], [0.9, { say: T.tea, who: "penguin" }, 0.45], [1.8, { say: T.kekko, who: "rocket" }, 0.5], [2.6, "swish", 0.5], [3.6, CHALK_SFX, 0.5], [4, CHALK_SFX, 0.5], [4.6, "bighit", 0.5], [6.4, HUH, 0.5]],
  hon: (T) => [[0.15, CHALK_SFX, 0.6], [0.5, "pon", 0.5], [1.1, "pon", 0.5], [1.7, "pon", 0.5], [2.6, "pon", 0.4], [3, "pon", 0.4], [3.6, "pon", 0.4], [4.2, "pon", 0.4], [4.8, { say: T.phoneThin, who: "rocket" }, 0.45], [5.8, RIGHT, 0.6]],
  shiin: () => [[0.15, CHALK_SFX, 0.6], [0.8, "swish", 0.4], [2.2, CRICKET, 0.8], [3.6, CRICKET, 0.8]],
  moji: (T) => [[0.2, CHALK_SFX, 0.6], [1.2, "pon", 0.5], [2, "pon", 0.5], [2.8, "pon", 0.5], [3.8, "bighit", 0.5], [4.8, { say: T.myNumber, who: "rocket" }, 0.5], [4.8, "star", 0.4]],
  otsukare: (T) => [[0.15, CHALK_SFX, 0.6], [1.6, { say: T.otsu, who: "host" }, 0.5], [3, { say: T.slept, who: "koala", slow: true }, 0.45]],
  end: (T) => [[0.4, { say: T.gotIt, who: "host" }, 0.5], [1.6, { say: T.kekko, who: "rocket" }, 0.55], [1.6, "bighit", 0.5], [3, { say: T.whichOne, who: "host", slow: true }, 0.5], [3.4, "shake", 0.4], [4.6, HUH, 0.4]],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, "hello", 0.5]],
};

export const show = makeShow({
  id: "fox-kotoba",
  host: HOST,
  text: TEXT,
  cast: ["rocket", "owl", "penguin", "mushroom", "koala", "sakura"],
  scenes: [open, hashi, kekko, hon, shiin, moji, otsukare, end, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("A5"), rocket: note("D5"), penguin: note("G4"), koala: note("C4"), owl: note("E4") },
  blink: 0.4,
  bar: "#e88a3a",
  bpm: 120,
});
