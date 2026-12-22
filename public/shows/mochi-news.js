// "Mochi News 7": a breaking-news broadcast, played completely straight, about the printer on the 2nd floor being
// jammed. Cuckoo Mochi reads the news and cannot help striking the hour; Rocket Mochi reports live from in front of
// the printer and has left before the question ends; Pyramid Mochi is the expert ("We pray."); Panda Mochi is the
// voice of the street; Balloon Mochi does the weather (tomorrow: Monday, all day). The printer is turned off and on,
// works, prints 500 blank pages and asks for cyan. All of it under a lower third, a ticker and a clock, which are
// drawn over every scene by furniture(): a scene says what they show with `lower(s)` and `clock(s)`.
//   node scripts/make-show-video.mjs mochi-news ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { BEAT, frac, hop, bob, within, shaken, jolt, lunge, room, plant, clock, sweat, ctaScene, band, shifted, tone, makeShow } from "./trip.js";
import { note, seq } from "../sound.js";

const ANCHOR = "cuckoo";
const REPORTER = "rocket";
const EXPERT = "pyramid";
const CITIZEN = "panda";
const WEATHER = "balloon";
const NAVY = "#16224a";
const BLUE = "#2b4a9a";
const RED = "#e23d4b";
const PAPER = "#fffdf6";
const GOLD = "#ffd23f";
const SEVEN = 7 * 3600; // seven o'clock, in seconds

const TEXT = {
  ja: {
    channel: "もちもちニュース7", motto: "いつも じかん ぴったり", cuckoo: "カッコー！", live: "LIVE ちゅうけい",
    tags: { time: "じほう", news: "ニュース", breaking: "そくほう", live: "ちゅうけい", expert: "せんもんか", voice: "まちの こえ", weather: "てんき", money: "けいざい" },
    ticker: ["よもぎもち、くつしたの かたほうを はっけん", "おちゃ：まだ あつい", "なぞの ぎょうれつ できる。りゆうは ふめい", "パンダもち、もくようから ねている", "ピザもち、まだ れつに ならんでいる", "あしたは げつようび。たいさく なし", "ロケットもち、もう かえった", "ききゅうもち「われて いません」"],
    hTime: "7時 0分 0びょう ぴったり", hSeven: "7時の ニュースを おつたえ します", excuse: "…しつれい\nしました。", evening: "こんばんは。",
    breaking: "そくほう", b1: "そくほう です。", b2: "2かいの プリンターが\nつまりました。", b3: "おちついて こうどう\nして ください。", b4: "げんばと つながって\nいます。",
    hSoon: "ただいま そくほうが はいりました", hJam: "2かいの プリンター かみづまり", hCalm: "しみんは おちついて こうどうを", alert: "けいかい レベル",
    quiet: "（とても しずかな オフィス）", l1: "こちら げんばです！！", l2: "ランプが オレンジに\nひかって います！", l3: "くりかえします：\nオレンジ！！", orange: "オレンジ",
    a1: "ロケットさん、\nげんいんは—", gone: "（もう いない）", a2: "…ロケットさん？", l4: "かみを はっけん\nしました！", l5: "プリンターの なかに\nかみが！！", a3: "…それ ふつう\nでは？", l6: "いじょう\nげんばでした！",
    hScene: "げんば：2かい プリンターまえ", hOrange: "ランプは オレンジ（くりかえす：オレンジ）", hPaper: "プリンターの なかから かみ",
    studio: "スタジオ", exName: "プリンター ひょうろんか", e0: "せんもんかに\nききます。", e1: "4000ねんの\nれきしで…", e2: "いっぱつで うごいた\nプリンターは ない。", e3: "では どう\nすれば？", e4: "いのる。",
    hExpert: "せんもんかに きく", hNever: "「いっぱつで うごいた プリンターは ない」", hPray: "せんもんか：「いのる」",
    figTitle: "プリンターの しくみ", fig: ["かみ", "？", "？？", "かみづまり"], figNote: "ず1（なにも わからない）", important: "だいじ",
    c1: "1まいだけ…\nいんさつ したかった…", page: "その 1まい", c2: "ささの おべんとうの\nしゃしん…", hStreet: "しみん「1まいだけ だったのに」",
    chart1: "しじょうの はんのう：かみ", crash: "−99％", chart2: "おちゃの うりあげ", soar: "+900％", panic: "（パニック おちゃ）", hTea: "おちゃの うりあげ きゅうじょうしょう",
    wTitle: "あしたの てんき", monday: "げつようび", allDay: "いちにち じゅう", meeting: "かいぎ", storm: "たいふう\n「しめきり」", w3: "かさは いりません。\nきあいが いります。",
    hMon: "あした：げつようび（いちにち じゅう）", hMeet: "ところに より かいぎ（90％）", hStorm: "たいふう「しめきり」せっきん",
    f1: "だれかが でんげんを\nいれなおしました！", works: "うごいた！！", copies: "まい", f2: "ぜんぶ\nまっしろ です！", cyan: "シアンの インクが\nありません", printerSays: "プリンターより",
    f3: "くろで いんさつ\nしてたのに！？", a4: "…いじょう、\nげんば でした。",
    hRestart: "だれかが でんげんを いれなおす", hWorks: "プリンター ふっかつ", hBlank: "しろい かみ 500まい いんさつ", hCyan: "プリンター、シアンを ようきゅう",
    s1: "きょうの ニュースは\nいじょうです。", s2: "とくに なにも\nありませんでした。", s3: "では また あし—", s4: "—た。",
    hAll: "きょうの ニュースは いじょうです", hNone: "ほんじつの ニュース：なし", hHalf: "7時 30分 0びょう ぴったり",
    ctaLine: "プリンター なしで あそべます", next: "つぎの ニュース：とくに なし",
  },
  en: {
    channel: "Mochi News 7", motto: "Always EXACTLY on time", cuckoo: "CUCKOO!", live: "LIVE",
    tags: { time: "TIME CHECK", news: "NEWS", breaking: "BREAKING", live: "LIVE", expert: "EXPERT", voice: "ON THE STREET", weather: "WEATHER", money: "MARKETS" },
    ticker: ["Local mochi finds SECOND sock", "Tea: still hot", "Queue forms; reason unknown", "Panda Mochi asleep since Thursday", "Pizza Mochi still in that queue", "Monday expected tomorrow; no cure", "Rocket Mochi has already left", "Balloon Mochi: \"I have NOT popped\""],
    hTime: "It is 7:00:00. Exactly.", hSeven: "This is the 7 o'clock news", excuse: "...Do excuse\nme.", evening: "Good evening.",
    breaking: "BREAKING", b1: "We have\nbreaking news.", b2: "The printer on the\n2nd floor is JAMMED.", b3: "Please remain\ncalm.", b4: "We go LIVE\nto the scene.",
    hSoon: "Breaking news just in", hJam: "2nd-floor printer: JAMMED", hCalm: "Citizens urged to REMAIN CALM", alert: "ALERT LEVEL",
    quiet: "(a very quiet office)", l1: "I am LIVE at\nthe scene!!", l2: "The light is\nflashing ORANGE!", l3: "I repeat:\nORANGE!!", orange: "ORANGE",
    a1: "Rocket, do we\nknow the cau—", gone: "(already gone)", a2: "...Rocket?", l4: "I have found...\nPAPER!", l5: "There is PAPER\nin the PRINTER!!", a3: "...Isn't that\nnormal?", l6: "Back to\nyou!!",
    hScene: "LIVE: 2nd floor, by the printer", hOrange: "Light is ORANGE (repeat: ORANGE)", hPaper: "PAPER found inside printer",
    studio: "STUDIO", exName: "PRINTER EXPERT", e0: "We ask\nan EXPERT.", e1: "In 4,000 years\nof history...", e2: "no printer has EVER\nworked first try.", e3: "So what do\nwe DO?", e4: "We pray.",
    hExpert: "We ask an expert", hNever: "\"No printer has EVER worked first try\"", hPray: "EXPERT: \"We pray.\"",
    figTitle: "HOW A PRINTER WORKS", fig: ["PAPER", "?", "??", "JAM"], figNote: "Fig. 1 (explains nothing)", important: "KEY",
    c1: "I only wanted to\nprint ONE page...", page: "The page", c2: "A photo of my\nbamboo lunch...", hStreet: "Citizen: \"It was just ONE page\"",
    chart1: "MARKETS REACT: PAPER", crash: "−99%", chart2: "TEA SALES", soar: "+900%", panic: "(panic tea)", hTea: "TEA sales soar",
    wTitle: "TOMORROW", monday: "MONDAY", allDay: "ALL DAY", meeting: "MTG", storm: "Storm\n\"DEADLINE\"", w3: "No umbrella needed.\nJust COURAGE.",
    hMon: "Tomorrow: MONDAY, all day", hMeet: "Chance of MEETINGS: 90%", hStorm: "Storm \"Deadline\" approaching",
    f1: "Someone turned it\nOFF and ON again!", works: "IT WORKS!!", copies: "pages", f2: "They are\nall BLANK!", cyan: "CYAN ink\nis EMPTY", printerSays: "THE PRINTER SAYS",
    f3: "But it was printing\nin BLACK!?", a4: "...Thank you,\nRocket.",
    hRestart: "Someone turns it OFF and ON", hWorks: "PRINTER WORKS", hBlank: "Printer prints 500 BLANK pages", hCyan: "Printer demands CYAN",
    s1: "That's all the\nnews tonight.", s2: "There wasn't\nany, really.", s3: "See you tomorr—", s4: "—ow.",
    hAll: "That's all the news tonight", hNone: "Today's news: NONE", hHalf: "It is 7:30:00. Exactly.",
    ctaLine: "No printer needed. Free to play", next: "Next bulletin: no news expected",
  },
};

// ------------------------------------------------------------------ the furniture of a news programme

const two = (n) => String(n).padStart(2, "0");
const timeOf = (sec) => `${Math.floor(sec / 3600)}:${two(Math.floor(sec / 60) % 60)}:${two(Math.floor(sec) % 60)}`;

/** Over every scene of the news: the headline bar, the ticker that never stops, and the clock. */
function furniture(g, s, scene) {
  if (!scene.news) return;
  const { b, T } = s;
  const c = g.c;
  c.fillStyle = NAVY;
  c.fillRect(0, 848, W, H - 848);
  for (let i = 0; i < 8; i++) g.line(i * 90 - 40, H, i * 90 + 20, 848, "rgba(255,255,255,0.05)", 14);
  g.text("MOCHI NEWS 7", W / 2, 902, 26, { fill: "rgba(255,255,255,0.45)" });

  const low = scene.lower?.(s);
  if (low) {
    const x = lerp(-W, 0, ease.out(seg(b, low.at, low.at + 0.35)));
    const tag = T.tags[low.tag];
    g.font(20);
    const tw = c.measureText(tag).width + 30;
    g.rr(x + 14, 724, W - 28, 68, 8, PAPER, INK, 4);
    g.rr(x + 14, 724, 12, 68, 0, low.red ? RED : BLUE, null, 0);
    g.rr(x + 14, 690, tw, 38, 6, low.red ? RED : BLUE, INK, 4);
    g.text(tag, x + 14 + tw / 2, 710, 20, { fill: "#fff", max: tw });
    g.text(T[low.text], x + W / 2 + 6, 759, 29, { fill: NAVY, max: W - 72 });
  }

  // the ticker
  g.rr(-6, 802, W + 12, 44, 0, "#0f1836", INK, 4);
  const line = `${T.ticker.join("   ◆   ")}   ◆   `;
  g.font(21, 700);
  const lw = Math.max(1, c.measureText(line).width);
  const off = (s.t * 80) % lw;
  c.save();
  c.beginPath();
  c.rect(84, 802, W - 84, 44);
  c.clip();
  for (const k of [0, 1]) g.text(line, 96 - off + k * lw, 825, 21, { fill: "#fff", align: "left", weight: 700, max: 1e6 });
  c.restore();
  g.rr(-6, 802, 90, 44, 0, RED, INK, 4);
  g.text("NEWS", 41, 825, 20, { fill: "#fff" });

  // the clock: it matters to the anchor
  const sec = scene.clock(s);
  const struck = scene.strike !== undefined && b >= scene.strike && frac(b * 2) < 0.5 && b < scene.strike + 4;
  g.rr(392, 44, 132, 44, 10, struck ? RED : NAVY, INK, 3.5);
  if (frac(s.t) < 0.6) g.oval(410, 66, 5, 5, struck ? "#fff" : "#ff4b4b", null, 0);
  g.text(timeOf(sec), 465, 67, 24, { fill: "#fff", max: 90 });
}

/** The words BREAKING NEWS across the whole picture, `k` beats after they hit. */
function breakingBanner(g, s, k) {
  if (k < 0 || k >= 1.8) return;
  const out = 1 - seg(k, 1.5, 1.8);
  g.flash(0.55 * (1 - seg(k, 0, 0.5)), RED);
  g.at(W / 2, 330, { scale: slam(k, 0, 0.3) * out, rot: -0.03 }, () => {
    g.rr(-W, -74, W * 2, 148, 0, RED, INK, 5);
    g.rr(-W, -92, W * 2, 14, 0, GOLD, INK, 3.5);
    g.rr(-W, 78, W * 2, 14, 0, GOLD, INK, 3.5);
    g.text(s.T.breaking, 0, 4, s.lang === "ja" ? 104 : 86, { fill: "#fff", max: W - 60 });
  });
}

// ------------------------------------------------------------------ sets and props

function globe(g, x, y, r, t) {
  const c = g.c;
  g.oval(x, y, r, r, "#4f8fe0", INK, 5);
  c.save();
  c.beginPath();
  c.arc(x, y, Math.max(1, r - 2), 0, Math.PI * 2);
  c.clip();
  for (let i = 0; i < 7; i++) {
    const u = frac(rnd(i + 3) + t * 0.16) * 2 - 1;
    const squeeze = Math.sqrt(Math.max(0.04, 1 - u * u));
    g.oval(x + u * r * 1.2, y + (rnd(i + 9) - 0.5) * r * 1.5, r * 0.34 * squeeze * (0.6 + rnd(i)), r * (0.14 + rnd(i + 5) * 0.2), "#7cc58f", INK, 3);
  }
  c.restore();
  for (const k of [0, 0.33, 0.66]) {
    c.beginPath();
    c.ellipse(x, y, Math.max(0.1, r * Math.abs(Math.cos(t * 0.9 + k * Math.PI))), r, 0, 0, Math.PI * 2);
    g.paint(null, "rgba(255,255,255,0.3)", 2.5);
  }
  g.line(x - r, y, x + r, y, "rgba(255,255,255,0.3)", 2.5);
}

/** The studio: a wall of the world, and a picture over the anchor's shoulder (`inset` draws it, centred on 0, 0). */
function studio(g, s, inset) {
  const c = g.c;
  g.sky("#2a3f86", NAVY, 700);
  g.dots("rgba(255,255,255,0.06)", 30, 3, 0);
  for (const [x, y, rx, ry] of [[70, 250, 60, 40], [150, 330, 34, 60], [250, 230, 46, 30], [60, 430, 30, 24], [250, 400, 40, 34]]) g.oval(x, y, rx, ry, "rgba(124,183,255,0.2)", null, 0);
  for (const x of [20, 520]) g.line(x, 150, x, 700, "rgba(255,255,255,0.12)", 10);
  c.fillStyle = "#0f1836";
  c.fillRect(0, 640, W, 60);
  g.rr(300, 170, 214, 204, 14, "#dfe9ff", INK, 5);
  c.save();
  c.beginPath();
  c.roundRect(303, 173, 208, 198, 12);
  c.clip();
  g.at(407, 272, {}, () => inset?.());
  c.restore();
}

function desk(g) {
  g.rr(30, 566, 480, 150, 18, "#3c5a9a", INK, 5);
  g.rr(30, 566, 480, 26, 12, PAPER, INK, 4);
  g.oval(360, 646, 36, 36, RED, INK, 4);
  g.text("7", 360, 649, 44, { fill: "#fff" });
  // the script, which he does not need
  g.at(150, 568, { rot: -0.05 }, () => g.rr(-38, -8, 76, 12, 2, PAPER, INK, 3));
}

/** The printer, its feet on (x, y). `light` is the colour of its lamp, `jam` shows the paper stuck in its mouth. */
function printer(g, x, y, scale, { light = "#ff9a2e", on = true, jam = true } = {}) {
  g.at(x, y, { scale }, () => {
    g.path([[-56, -160], [56, -160], [66, -112], [-66, -112]]);
    g.paint(PAPER, INK, 4);
    g.rr(-104, -122, 208, 122, 16, "#e6e9ef", INK, 5);
    g.rr(-104, -122, 208, 36, 12, "#c5ccd8", INK, 4);
    g.rr(-84, -112, 64, 16, 4, "#9fd0a8", INK, 2.5);
    g.rr(-80, -54, 160, 18, 6, "#3a3f4d", INK, 3);
    if (jam) {
      g.path([[-44, -46], [-22, -18], [-38, -2], [-8, 12], [-24, 26], [22, 20], [10, 0], [36, -14], [18, -30], [42, -46]]);
      g.paint(PAPER, INK, 3.5);
    }
    if (on) g.oval(76, -104, 15, 15, light, null, 0);
    g.oval(76, -104, 9, 9, on ? light : "#7a8799", INK, 3);
  });
}

/** A sheet of paper, centred on (x, y). */
function sheet(g, x, y, rot = 0, scale = 1) {
  g.at(x, y, { rot, scale }, () => g.rr(-22, -30, 44, 60, 3, PAPER, INK, 3));
}

function mic(g, x, y, rot = 0) {
  g.at(x, y, { rot }, () => {
    g.rr(-7, 0, 14, 74, 6, "#3a3f4d", INK, 3.5);
    g.rr(-19, 4, 38, 30, 5, RED, INK, 3.5);
    g.text("7", 0, 20, 22, { fill: "#fff" });
    g.oval(0, -14, 17, 20, "#59606d", INK, 3.5);
  });
}

/** What a reporter wears to a paper jam. */
const helmet = (g, { mid, head, back }) => {
  g.c.beginPath();
  g.c.ellipse(mid, head.brim + 6, head.wide * 0.6, 54, 0, Math.PI, 0);
  g.c.closePath();
  g.paint(GOLD, INK, 4);
  g.rr(mid - head.wide * 0.68, head.brim - 2, head.wide * 1.36, 13, 6, GOLD, INK, 4);
  if (!back) g.rr(mid - 6, head.brim - 44, 12, 40, 4, "#fff", INK, 3);
};

function office(g, { light, on, jam }) {
  room(g, { wall: "#e8eef5", floor: "#b9c2cf", floorY: 620 });
  g.rr(34, 196, 170, 196, 8, "#bfe3ff", INK, 5);
  g.line(119, 196, 119, 392, INK, 4);
  g.line(34, 294, 204, 294, INK, 4);
  g.rr(232, 236, 76, 50, 8, PAPER, INK, 4);
  g.text("2F", 270, 262, 28);
  plant(g, 500, 690);
  for (const x of [296, 476]) g.line(x, 572, x, 700, INK, 7);
  g.rr(266, 552, 240, 24, 6, "#c18a55", INK, 4);
  printer(g, 386, 552, 1, { light, on, jam });
}

/** A small picture of somebody in the corner of the picture, with what they say above it. */
function pip(g, who, pose, how, say, scale) {
  if (scale <= 0) return;
  const c = g.c;
  g.at(426, 300, { scale }, () => {
    g.rr(-92, -80, 184, 160, 12, "#2a3f86", INK, 5);
    c.save();
    c.beginPath();
    c.roundRect(-89, -77, 178, 154, 10);
    c.clip();
    g.mochi(who, pose, 0, 122, 196, how);
    c.restore();
  });
  if (say) g.bubble(say, 426, 216, { size: 24, max: 230, side: -0.5 });
}

// ------------------------------------------------------------------ the scenes

const titles = {
  id: "titles", beats: 6, chips: false,
  draw(g, s) {
    const { b, T } = s;
    g.sky("#0f1836", BLUE);
    g.streaks(3, { count: 12, color: "rgba(255,255,255,0.16)", len: 320, shift: s.t * 1200 });
    shaken(g, jolt(b, 1, 12) + jolt(b, 2, 14), Math.floor(s.t * 30), () => {
      const cx = lerp(-200, W / 2, ease.out(seg(b, 0, 0.8)));
      g.c.beginPath();
      g.c.ellipse(cx, 480, 214, 52, -0.3, 0, Math.PI * 2);
      g.paint(null, GOLD, 6);
      globe(g, cx, 480, 150, s.t);
      g.oval(cx + Math.cos(s.t * 4) * 214, 480 + Math.sin(s.t * 4) * 52 - Math.cos(s.t * 4) * 62, 11, 11, RED, INK, 3);
      g.telop("MOCHI NEWS", W / 2, 214, 66, { fill: "#fff", scale: slam(b, 1, 0.35), max: 440 });
      g.burst(410, 596, 80, { fill: RED, scale: pop(b, 2, 0.35), rot: 0.1 + 0.05 * Math.sin(b * 5) });
      g.telop("7", 410, 600, 104, { fill: "#fff", rim: "#fff", scale: pop(b, 2, 0.35) });
      g.chip(T.motto, W / 2, 722, { size: 25, fill: GOLD, align: "center", scale: pop(b, 3, 0.3) });
    });
    // counting down to the hour
    const sec = SEVEN - (6 - b) * BEAT;
    g.rr(150, 786, 240, 76, 16, NAVY, INK, 5);
    g.text(timeOf(sec), W / 2, 826, 46, { fill: frac(sec) < 0.5 ? "#fff" : "#ffb0b0" });
  },
};

const CUCKOOS = Array.from({ length: 7 }, (_, i) => 0.4 + i * 0.6);
const CUCKOO_X = [84, 232, 140, 250, 100, 222, 160];

const hello = {
  id: "hello", beats: 8, news: true, strike: 0,
  clock: (s) => SEVEN + s.b * BEAT,
  lower: (s) => (s.b < 5 ? { tag: "time", text: "hTime", at: 0.1, red: true } : { tag: "news", text: "hSeven", at: 5 }),
  draw(g, s) {
    const { b, T } = s;
    const n = CUCKOOS.filter((at) => b >= at).length;
    const out = CUCKOOS.reduce((sum, at) => sum + lunge(b, at + 0.05), 0);
    shaken(g, CUCKOOS.reduce((sum, at) => sum + jolt(b, at, 9, 0.4), 0), Math.floor(s.t * 30), () => {
      studio(g, s, () => clock(g, 0, 0, 78, 7 + (b * BEAT) / 3600));
      g.mochi(ANCHOR, b < 4.6 ? (out > 0.25 ? "win" : "idle") : b < 6.4 ? "hurt" : "idle", 172, 610 - out * 40, 300, b < 4.6 ? { sy: 1 + out * 0.12, sx: 1 - out * 0.06 } : bob(b, 0, 0.03));
      desk(g);
      CUCKOOS.forEach((at, i) => {
        if (within(b, at, at + 1)) g.chip(T.cuckoo, CUCKOO_X[i], 262 - (i % 3) * 40, { size: 25, align: "center", fill: i % 2 ? "#fff" : GOLD, scale: pop(b, at, 0.15) });
      });
      if (within(b, 0.4, 5)) g.chip(`${T.cuckoo} ×${Math.max(1, n)}`, 407, 410, { size: 26, align: "center", fill: GOLD, scale: pop(b, 0.4, 0.2) * (1 + 0.15 * (1 - seg(b, CUCKOOS[Math.max(0, n - 1)], CUCKOOS[Math.max(0, n - 1)] + 0.3))) });
      if (within(b, 4.8, 6.4)) sweat(g, 172, 300, b, 0.9);
      g.bubble(T.excuse, 172, 302, { size: 28, scale: within(b, 4.8, 6.4) ? pop(b, 4.8, 0.3) : 0, max: 250, side: 0.2 });
      g.bubble(T.evening, 172, 302, { size: 32, scale: pop(b, 6.4, 0.3), max: 250, side: 0.2 });
    });
  },
};

const breaking = {
  id: "breaking", beats: 14, news: true,
  clock: (s) => SEVEN + 4 + s.b * BEAT,
  lower: (s) => (s.b < 1.8 ? null : s.b < 5 ? { tag: "breaking", text: "hSoon", at: 1.8, red: true } : s.b < 10 ? { tag: "breaking", text: "hJam", at: 5, red: true } : { tag: "breaking", text: "hCalm", at: 10, red: true }),
  draw(g, s) {
    const { b, T } = s;
    const calm = b >= 10 && b < 12;
    shaken(g, jolt(b, 0, 20) + jolt(b, 5, 16) + jolt(b, 7.5, 8), Math.floor(s.t * 30), () => {
      studio(g, s, () => {
        if (b < 1.8) return;
        g.fill("#fff3c4");
        printer(g, 0, 78, 0.78, { on: frac(b) < 0.6 });
        if (b >= 5) g.burst(64, -58, 34, { fill: RED, scale: pop(b, 5, 0.3), rot: Math.sin(b * 4) * 0.1 });
        if (b >= 5) g.telop("!", 64, -56, 44, { fill: "#fff", scale: pop(b, 5, 0.3) });
      });
      // the alert level goes all the way up
      if (b >= 7.5) {
        g.rr(300, 392, 214, 86, 12, NAVY, INK, 4);
        g.text(`${T.alert} ${[7.5, 7.8, 8.1, 8.4, 8.7].filter((at) => b >= at).length}`, 407, 414, 20, { fill: "#fff", max: 190 });
        for (let i = 0; i < 5; i++) g.rr(316 + i * 38, 432, 30, 32, 5, b >= 7.5 + i * 0.3 ? ["#7cc58f", GOLD, "#ffb347", "#ff8a3b", RED][i] : "#3a4a7a", INK, 3);
      }
      g.mochi(ANCHOR, b < 1.8 ? "hurt" : "attack", 172 + (calm ? Math.sin(s.t * 70) * 4 : 0), 610, 300, calm ? {} : bob(b, 0, 0.025));
      desk(g);
      if (calm) sweat(g, 172, 300, b, 1);
      g.bubble(T.b1, 172, 302, { size: 28, scale: within(b, 2.2, 4.8) ? pop(b, 2.2, 0.3) : 0, max: 250, side: 0.2 });
      g.bubble(T.b2, 172, 302, { size: 26, scale: within(b, 5, 9.8) ? pop(b, 5, 0.3) : 0, max: 280, side: 0.3 });
      g.bubble(T.b3, 172, 302, { size: 27, scale: within(b, 10, 12) ? pop(b, 10, 0.3) : 0, max: 270, side: 0.3 });
      g.bubble(T.b4, 172, 302, { size: 27, scale: pop(b, 12.2, 0.3), max: 270, side: 0.3 });
    });
    breakingBanner(g, s, b);
  },
};

/** The badge of a live report. */
function liveBadge(g, s) {
  g.chip(s.T.live, 22, 122, { size: 20, fill: RED, color: "#fff" });
  if (frac(s.t * 1.5) < 0.5) g.oval(22 + 6, 104, 6, 6, "#fff", INK, 2.5);
}

const live = {
  id: "live", beats: 22, news: true,
  clock: (s) => SEVEN + 4 * 60 + s.b * BEAT,
  lower: (s) => (s.b < 5.5 ? { tag: "live", text: "hScene", at: 0.2 } : s.b < 15.2 ? { tag: "live", text: "hOrange", at: 5.5, red: true } : { tag: "breaking", text: "hPaper", at: 15.2, red: true }),
  draw(g, s) {
    const { b, T } = s;
    const here = b < 9.5 || within(b, 12.9, 20.6);
    let rx = 142;
    if (b >= 20.6) rx = lerp(142, 780, ease.in(seg(b, 20.6, 21)));
    else if (b >= 12.5) rx = lerp(-220, 142, ease.out(seg(b, 12.5, 12.9)));
    else if (b >= 9.5) rx = lerp(142, 780, ease.in(seg(b, 9.5, 9.9)));
    const found = b >= 12.5 && b < 20.6;
    shaken(g, 1.6 + jolt(b, 5.5, 14) + jolt(b, 9.5, 10) + jolt(b, 12.9, 12) + jolt(b, 15.2, 16), Math.floor(s.t * 30), () => {
      office(g, { on: frac(b) < 0.6 });
      if (within(b, 9.5, 10.4) || within(b, 12.3, 13.1) || b >= 20.6) g.streaks(Math.floor(s.t * 30), { count: 9, top: 430, bottom: 690, len: 260, color: "rgba(120,140,170,0.55)" });
      g.puff(142, 664, 44 * seg(b, 9.5, 9.9), 1 - seg(b, 9.9, 11));
      g.puff(142, 664, 44 * seg(b, 20.6, 21), 1 - seg(b, 21, 22));
      g.mochi(REPORTER, found && b >= 15.2 ? "win" : "attack", rx, 690 - (here ? hop(b * 2) * 10 : 0), 250, { wear: helmet, sx: here ? 1 + 0.04 * Math.sin(b * 14) : 1.25, sy: here ? 1 - 0.04 * Math.sin(b * 14) : 0.9 });
      mic(g, rx + 78, 560 - (here ? hop(b * 2) * 10 : 0), 0.3);
      if (found) sheet(g, rx - 74, 470 - hop(b * 2) * 10, -0.3 + Math.sin(b * 6) * 0.15, 1.2);
      liveBadge(g, s);
      if (within(b, 1.4, 5.4)) g.chip(T.quiet, 22, 166, { size: 19, fill: "#fff3c4", scale: pop(b, 1.4, 0.3) });
      g.bubble(T.l1, 142, 428, { size: 30, scale: within(b, 0.4, 2.8) ? pop(b, 0.4, 0.25) : 0, max: 270, side: 0.2 });
      g.bubble(T.l2, 142, 428, { size: 27, scale: within(b, 3, 5.4) ? pop(b, 3, 0.25) : 0, max: 280, side: 0.3 });
      g.bubble(T.l3, 142, 428, { size: 30, scale: within(b, 5.5, 7.6) ? pop(b, 5.5, 0.25) : 0, max: 270, side: 0.3 });
      g.bubble(T.l4, 142, 428, { size: 28, scale: within(b, 13.1, 15.1) ? pop(b, 13.1, 0.25) : 0, max: 270, side: 0.3 });
      g.bubble(T.l5, 142, 428, { size: 28, scale: within(b, 15.2, 17.5) ? pop(b, 15.2, 0.25) : 0, max: 280, side: 0.3 });
      g.bubble(T.l6, 142, 428, { size: 30, scale: within(b, 19.5, 20.6) ? pop(b, 19.5, 0.2) : 0, max: 250, side: 0.3 });
      if (within(b, 10, 12.4)) g.chip(T.gone, 142, 520, { size: 24, fill: "#fff3c4", align: "center", scale: pop(b, 10, 0.3) });
    });
    if (within(b, 5.5, 7.6)) g.at(W / 2, 236, { scale: slam(b, 5.5, 0.35), rot: -0.03 }, () => {
      g.rr(-190, -52, 380, 104, 14, "#ff9a2e", INK, 5);
      g.text(T.orange, 0, 3, 68, { fill: "#fff", max: 340 });
    });
    const asks = within(b, 7.8, 12.4);
    const doubts = within(b, 17.6, 20.4);
    pip(g, ANCHOR, asks && b >= 9.9 ? "hurt" : "attack", bob(b, 0, 0.03), within(b, 8, 9.9) ? T.a1 : within(b, 10.8, 12.4) ? T.a2 : doubts && b >= 17.8 ? T.a3 : null, asks ? pop(b, 7.8, 0.3) : doubts ? pop(b, 17.6, 0.3) : 0);
  },
};

const FIG = [[150, 300], [390, 300], [390, 540], [150, 540]];

/** Fig. 1. `k` is beats since it came up. */
function diagram(g, s, k) {
  const { T } = s;
  const c = g.c;
  g.at(W / 2, lerp(1100, 420, ease.out(seg(k, 0, 0.4))), {}, () => {
    g.rr(-244, -256, 488, 520, 16, PAPER, INK, 5);
    g.rr(-244, -256, 488, 56, 14, BLUE, INK, 5);
    g.text(T.figTitle, 0, -226, 28, { fill: "#fff", max: 440 });
    FIG.forEach(([x, y], i) => {
      const at = 0.6 + i * 0.5;
      const [nx, ny] = FIG[(i + 1) % 4];
      if (k >= at + 0.3) {
        // an arrow on to the next box, round and round
        const [ax, ay, bx, by] = [lerp(x, nx, 0.36) - W / 2, lerp(y, ny, 0.36) - 420, lerp(x, nx, 0.64) - W / 2, lerp(y, ny, 0.64) - 420];
        g.line(ax, ay, bx, by, RED, 6);
        const a = Math.atan2(by - ay, bx - ax);
        g.path([[bx + Math.cos(a) * 16, by + Math.sin(a) * 16], [bx + Math.cos(a + 2.4) * 14, by + Math.sin(a + 2.4) * 14], [bx + Math.cos(a - 2.4) * 14, by + Math.sin(a - 2.4) * 14]]);
        g.paint(RED, INK, 3);
      }
      g.at(x - W / 2, y - 420, { scale: pop(k, at, 0.3) }, () => {
        g.rr(-78, -36, 156, 72, 12, i === 3 ? "#ffd9d0" : "#dfe9ff", INK, 4);
        g.text(T.fig[i], 0, 2, 28, { max: 136 });
      });
    });
    // and, for no reason, a pyramid
    if (k >= 2.6) g.at(0, 4, { scale: pop(k, 2.6, 0.3) }, () => {
      g.path([[-52, 40], [0, -48], [52, 40]]);
      g.paint(GOLD, INK, 4);
      c.beginPath();
      c.moveTo(-26, -4);
      c.lineTo(26, -4);
      g.paint(null, INK, 3);
      g.text(T.important, 0, 62, 20, { fill: RED, max: 120 });
    });
    g.chip(T.figNote, 0, 226, { size: 22, fill: "#fff3c4", align: "center", scale: pop(k, 2.2, 0.3) });
  });
}

const expert = {
  id: "expert", beats: 18, news: true,
  clock: (s) => SEVEN + 11 * 60 + s.b * BEAT,
  lower: (s) => (s.b < 5 ? { tag: "expert", text: "hExpert", at: 0.2 } : s.b < 14.4 ? { tag: "expert", text: "hNever", at: 5 } : { tag: "expert", text: "hPray", at: 14.4, red: true }),
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const prays = b >= 14.4;
    shaken(g, jolt(b, 5, 10) + jolt(b, 14.4, 14), Math.floor(s.t * 30), () => {
      g.sky("#2a3f86", NAVY, 700);
      g.dots("rgba(255,255,255,0.06)", 30, 3, 0);
      [[ANCHOR, 20, "#2f4a96"], [EXPERT, 278, "#6b4a8a"]].forEach(([who, x, fill], i) => {
        g.rr(x, 196, 242, 350, 14, fill, INK, 5);
        c.save();
        c.beginPath();
        c.roundRect(x + 3, 199, 236, 344, 12);
        c.clip();
        if (i) for (let k = 0; k < 4; k++) g.rr(x + 14 + k * 56, 214, 44, 150, 4, ["#c9785a", "#7cc58f", "#e0a85a", "#7cb7ff"][k], INK, 3); // his books
        const pose = i ? "idle" : b >= 15.2 ? "hurt" : within(b, 12.6, 14.4) ? "attack" : "idle";
        g.mochi(who, pose, x + 121, 590, 300, i ? { sy: 1 + Math.sin(b * Math.PI * 0.5) * 0.012 } : bob(b, 0, 0.03));
        c.restore();
        g.rr(x + 10, 552, 222, 40, 8, PAPER, INK, 4);
        g.text(i ? T.exName : T.studio, x + 121, 573, 21, { fill: NAVY, max: 204 });
      });
      if (b >= 15.2) sweat(g, 141, 300, b, 0.9);
      if (prays) for (let i = 0; i < 5; i++) g.star(300 + rnd(i) * 200, 220 + rnd(i + 4) * 120, 12, GOLD, { rot: b + i, scale: 0.6 + 0.4 * hop(b, i * 0.3) });
      g.bubble(T.e0, 141, 300, { size: 27, scale: within(b, 0.4, 2) ? pop(b, 0.4, 0.3) : 0, max: 230, side: 0.2 });
      g.bubble(T.e1, 399, 284, { size: 27, scale: within(b, 2.2, 5) ? pop(b, 2.2, 0.3) : 0, max: 240, side: -0.2 });
      g.bubble(T.e2, 399, 284, { size: 25, scale: within(b, 5, 8) ? pop(b, 5, 0.3) : 0, max: 290, side: -0.4 });
      g.bubble(T.e3, 141, 300, { size: 28, scale: within(b, 12.6, 14.3) ? pop(b, 12.6, 0.3) : 0, max: 230, side: 0.2 });
      g.bubble(T.e4, 399, 284, { size: 44, scale: pop(b, 14.4, 0.3), max: 240, side: -0.2 });
      if (within(b, 8, 12.5)) diagram(g, s, b - 8);
    });
  },
};

const CRASH = [[0, 0.3], [0.1, 0.24], [0.2, 0.32], [0.3, 0.22], [0.4, 0.28], [0.5, 0.2], [0.58, 0.26], [0.7, 1], [0.78, 1.42]]; // x across the chart, y down it
const SOAR = [[0, 0.8], [0.15, 0.78], [0.3, 0.74], [0.45, 0.66], [0.6, 0.5], [0.72, 0.2], [0.8, -0.16]];

/** A chart whose line leaves the chart. `p` is how much of the line is drawn. */
function chart(g, title, points, p, color, k) {
  const c = g.c;
  const [x0, y0, w, h] = [80, 262, 400, 330];
  g.at(0, lerp(900, 0, ease.out(seg(k, 0, 0.4))), {}, () => {
    g.rr(40, 176, 460, 444, 16, PAPER, INK, 5);
    g.rr(40, 176, 460, 56, 14, BLUE, INK, 5);
    g.text(title, W / 2, 205, 26, { fill: "#fff", max: 420 });
    for (let i = 1; i < 5; i++) g.line(x0, y0 + (h * i) / 5, x0 + w, y0 + (h * i) / 5, "rgba(90,58,44,0.14)", 2.5);
    g.line(x0, y0, x0, y0 + h, INK, 4);
    g.line(x0, y0 + h, x0 + w, y0 + h, INK, 4);
    const at = p * (points.length - 1);
    const shown = points.slice(0, Math.floor(at) + 1).map(([x, y]) => [x0 + x * w, y0 + y * h]);
    const [a, z] = [points[Math.floor(at)], points[Math.min(points.length - 1, Math.floor(at) + 1)]];
    const tip = [x0 + lerp(a[0], z[0], frac(at)) * w, y0 + lerp(a[1], z[1], frac(at)) * h];
    shown.push(tip);
    c.beginPath();
    shown.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    g.paint(null, color, 8);
    g.oval(tip[0], tip[1], 11, 11, color, INK, 3.5);
  });
}

function street(g) {
  g.sky("#8fd0ff", "#e9f7ff", 620);
  for (let i = 0; i < 4; i++) {
    const [x, top] = [-20 + i * 150, [300, 240, 330, 270][i]];
    g.rr(x, top, 134, 330, 6, ["#c9d6e6", "#e6d3c0", "#bcd0c0", "#d8cbe6"][i], INK, 4);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) g.rr(x + 16 + k * 38, top + 22 + r * 54, 24, 30, 3, "#dff1ff", INK, 2.5);
  }
  g.c.fillStyle = "#cfc8bd";
  g.c.fillRect(0, 620, W, 80);
  g.line(0, 620, W, 620, INK, 4);
}

const streetScene = {
  id: "street", beats: 18, news: true,
  clock: (s) => SEVEN + 16 * 60 + s.b * BEAT,
  lower: (s) => (s.b < 8 ? { tag: "voice", text: "hStreet", at: 0.2 } : s.b < 13.4 ? null : { tag: "money", text: "hTea", at: 13.4 }),
  draw(g, s) {
    const { b, T } = s;
    shaken(g, jolt(b, 10.6, 18) + jolt(b, 15.4, 12), Math.floor(s.t * 30), () => {
      if (b < 8) {
        street(g);
        g.mochi(CITIZEN, "hurt", 356, 690, 270, { sy: 1 + Math.sin(b * Math.PI * 0.5) * 0.012 });
        mic(g, lerp(-80, 150, ease.out(seg(b, 0, 0.5))), 580, 1.1);
        g.bubble(T.c1, 356, 418, { size: 27, scale: within(b, 0.6, 4) ? pop(b, 0.6, 0.3) : 0, max: 300, side: -0.2 });
        g.bubble(T.c2, 356, 418, { size: 26, scale: within(b, 5.2, 8) ? pop(b, 5.2, 0.3) : 0, max: 280, side: -0.5 });
        // the page that was never printed
        if (b >= 4.2) g.at(104, 330, { scale: pop(b, 4.2, 0.3), rot: -0.06 + Math.sin(b * 2) * 0.02 }, () => {
          g.rr(-66, -84, 132, 168, 6, PAPER, INK, 4);
          g.rr(-46, -30, 92, 62, 8, "#e08e5b", INK, 3.5);
          for (let i = 0; i < 4; i++) g.rr(-36 + i * 20, -22, 12, 46, 5, "#7cc58f", INK, 2.5);
          g.text(T.page, 0, -58, 20, { max: 116 });
          g.text("…", 0, 58, 24, { fill: "rgba(90,58,44,0.4)" });
        });
        return;
      }
      g.sky("#2a3f86", NAVY, 860);
      g.dots("rgba(255,255,255,0.06)", 30, 3, 0);
      if (b < 13) {
        chart(g, T.chart1, CRASH, ease.in(seg(b, 8.5, 10.6)), RED, b - 8);
        if (b >= 10.6) {
          g.burst(392, 742, 46, { fill: GOLD, scale: pop(b, 10.6, 0.3) * (1 - seg(b, 11.4, 12)), points: 10 });
          g.at(250, 440, { scale: slam(b, 10.6, 0.35), rot: -0.06 }, () => {
            g.rr(-120, -50, 240, 100, 14, RED, INK, 5);
            g.text(T.crash, 0, 4, 64, { fill: "#fff", max: 210 });
          });
        }
      } else {
        chart(g, T.chart2, SOAR, ease.in(seg(b, 13.4, 15.4)), "#4fae6a", b - 13);
        if (b >= 15.4) {
          g.at(250, 430, { scale: slam(b, 15.4, 0.35), rot: 0.05 }, () => {
            g.rr(-126, -50, 252, 100, 14, "#4fae6a", INK, 5);
            g.text(T.soar, 0, 4, 62, { fill: "#fff", max: 220 });
          });
          g.chip(T.panic, 250, 520, { size: 24, fill: "#fff3c4", align: "center", scale: pop(b, 16.2, 0.3) });
        }
      }
    });
  },
};

const MEETINGS = [[250, 470], [388, 420], [330, 560], [450, 540]];

const weather = {
  id: "weather", beats: 14, news: true,
  clock: (s) => SEVEN + 21 * 60 + s.b * BEAT,
  lower: (s) => (s.b < 5.5 ? { tag: "weather", text: "hMon", at: 1.5 } : s.b < 8.5 ? { tag: "weather", text: "hMeet", at: 5.5 } : { tag: "weather", text: "hStorm", at: 8.5, red: true }),
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    shaken(g, jolt(b, 1.5, 14) + jolt(b, 8.5, 10), Math.floor(s.t * 30), () => {
      g.sky("#6fb6f0", "#bfe3ff", 700);
      for (let i = 0; i < 5; i++) g.line(0, 360 + i * 70, W, 360 + i * 70, "rgba(255,255,255,0.25)", 2.5);
      g.path([[196, 420], [250, 372], [330, 386], [404, 356], [486, 400], [520, 486], [492, 590], [420, 640], [330, 622], [262, 648], [204, 590], [182, 500]]);
      g.paint("#9ad183", INK, 4);
      g.rr(160, 150, 232, 44, 22, NAVY, INK, 4);
      g.text(T.wTitle, 276, 173, 24, { fill: "#fff", max: 200 });
      // tomorrow
      g.at(330, 276, { scale: slam(b, 1.5, 0.35), rot: -0.02 }, () => {
        g.rr(-170, -56, 340, 112, 16, PAPER, INK, 5);
        g.puff(-116, 0, 30);
        g.text(T.monday, 36, -8, 50, { fill: NAVY, max: 216 });
        if (b >= 3) g.text(T.allDay, 36, 34, 22, { fill: RED, max: 216 });
      });
      MEETINGS.forEach(([x, y], i) => {
        const at = 5.5 + i * 0.35;
        if (b < at) return;
        g.at(x, y - hop(b, i * 0.25) * 6, { scale: pop(b, at, 0.25) }, () => {
          g.puff(0, -16, 30);
          g.rr(-34, -2, 68, 30, 6, "#7a8799", INK, 3);
          g.text(T.meeting, 0, 14, 19, { fill: "#fff", max: 60 });
        });
      });
      // the storm with a name
      if (b >= 8.5) {
        const sx = lerp(660, 436, ease.out(seg(b, 8.5, 10)));
        g.at(sx, 470, { rot: -s.t * 3 }, () => {
          for (let i = 0; i < 3; i++) {
            c.beginPath();
            c.arc(0, 0, 26 + i * 20, i * 2.1, i * 2.1 + 4.2);
            g.paint(null, i % 2 ? "#fff" : "#dfe9ff", 9);
          }
          g.oval(0, 0, 9, 9, NAVY, null, 0);
        });
        g.at(sx - 30, 380, { scale: pop(b, 9, 0.3) }, () => {
          g.rr(-92, -34, 184, 68, 10, RED, INK, 4);
          g.text(T.storm, 0, 2, 22, { fill: "#fff", max: 166 });
        });
      }
      g.mochi(WEATHER, b >= 11.5 ? "win" : "idle", 100, 690 - hop(b) * 8, 250, { ...bob(b, 0, 0.04) });
      g.line(150, 560, lerp(214, 236, hop(b * 0.5)), 470, INK, 5); // the pointer
      g.bubble(T.w3, 110, 436, { size: 25, scale: pop(b, 11.5, 0.3), max: 300, side: 0.6 });
    });
  },
};

const PAGES = Array.from({ length: 16 }, (_, i) => 8 + i * 0.3);
const CONFETTI = ["#ff6b8b", GOLD, "#7cb7ff", "#7cc58f"];

const fixed = {
  id: "fixed", beats: 26, news: true,
  clock: (s) => SEVEN + 26 * 60 + s.b * BEAT,
  lower: (s) => (s.b < 1.8 ? null : s.b < 4.5 ? { tag: "breaking", text: "hRestart", at: 1.8, red: true } : s.b < 11 ? { tag: "breaking", text: "hWorks", at: 4.5, red: true } : s.b < 15 ? { tag: "live", text: "hBlank", at: 11 } : s.b < 22.2 ? { tag: "breaking", text: "hCyan", at: 15, red: true } : { tag: "expert", text: "hPray", at: 22.2 }),
  draw(g, s) {
    const { b, T } = s;
    const works = b >= 4.5 && b < 14;
    const cyan = b >= 14;
    const rx = b >= 20.4 ? lerp(142, 780, ease.in(seg(b, 20.4, 20.8))) : 142;
    const count = Math.round(lerp(1, 500, ease.in(seg(b, 8, 12.6))));
    shaken(g, 1.4 + jolt(b, 0, 20) + jolt(b, 4.5, 16) + jolt(b, 15, 18), Math.floor(s.t * 30), () => {
      office(g, { light: cyan ? "#2ec4e6" : works ? "#4fd06a" : "#ff9a2e", on: works || frac(b) < 0.6, jam: b < 4.5 });
      // 500 pages, every one of them white
      PAGES.forEach((at, i) => {
        const p = seg(b, at, at + 0.7);
        if (p <= 0) return;
        const [tx, ty] = [250 - (i % 5) * 26 + (i % 2) * 300 * (i % 3 === 0 ? 0 : 0), 676 - Math.floor(i / 2) * 5];
        sheet(g, lerp(386, i % 3 === 2 ? 440 + (i % 4) * 16 : tx, ease.out(p)), lerp(506, ty, p) - Math.sin(p * Math.PI) * (120 + (i % 4) * 30), (1 - p) * (i % 2 ? 3 : -3) + (rnd(i) - 0.5) * 0.5, 1);
      });
      if (b >= 20.4) g.streaks(Math.floor(s.t * 30), { count: 9, top: 430, bottom: 690, len: 260, color: "rgba(120,140,170,0.55)" });
      g.puff(142, 664, 44 * seg(b, 20.4, 20.8), 1 - seg(b, 20.8, 22));
      const hold = within(b, 10.6, 20.4);
      g.mochi(REPORTER, within(b, 4.5, 10.6) ? "win" : b >= 10.6 ? "hurt" : "attack", rx, 690 - hop(b * 2) * (within(b, 4.5, 8) ? 30 : 8), 250, { wear: helmet, ...(b >= 20.4 ? { sx: 1.25, sy: 0.9 } : {}) });
      mic(g, rx + 78, 560, 0.3);
      if (hold) sheet(g, rx - 74, 476, -0.2 + Math.sin(b * 5) * 0.1, 1.25);
      if (within(b, 4.5, 8.4)) for (let i = 0; i < 26; i++) {
        const y = 140 + ((rnd(i + 40) * 600 + (b - 4.5) * 190 * (0.6 + rnd(i))) % 560);
        g.at(rnd(i) * W + Math.sin(b * 3 + i) * 14, y, { rot: b * 4 + i }, () => g.rr(-7, -4, 14, 8, 2, CONFETTI[i % 4], INK, 2));
      }
      liveBadge(g, s);
      g.bubble(T.f1, 142, 428, { size: 27, scale: within(b, 1.9, 4.4) ? pop(b, 1.9, 0.25) : 0, max: 290, side: 0.3 });
      g.bubble(T.f2, 142, 428, { size: 30, scale: within(b, 11, 13.8) ? pop(b, 11, 0.25) : 0, max: 250, side: 0.3 });
      g.bubble(T.f3, 142, 428, { size: 27, scale: within(b, 17, 20.2) ? pop(b, 17, 0.25) : 0, max: 290, side: 0.3 });
      if (within(b, 8, 14)) g.chip(`${count} ${T.copies}`, 386, 366, { size: 30, fill: GOLD, align: "center", scale: pop(b, 8, 0.25) });
    });
    if (within(b, 4.5, 7.8)) g.at(W / 2, 186, { scale: slam(b, 4.5, 0.35), rot: -0.02 }, () => {
      g.rr(-210, -46, 420, 92, 14, "#4fae6a", INK, 5);
      g.text(T.works, 0, 3, 64, { fill: "#fff", max: 380 });
    });
    // what the printer has to say
    if (within(b, 15, 22)) g.at(W / 2, 232, { scale: slam(b, 15, 0.35) * (1 - seg(b, 21.7, 22)) }, () => {
      g.rr(-216, -76, 432, 152, 14, PAPER, INK, 5);
      g.rr(-216, -76, 432, 40, 12, "#2ec4e6", INK, 5);
      g.text(T.printerSays, 0, -55, 21, { fill: "#fff", max: 390 });
      g.text(T.cyan, 0, 22, 36, { fill: NAVY, max: 390 });
    });
    const cheer = within(b, 5, 7.9);
    const thanks = within(b, 20.2, 22);
    const prays = b >= 22.2;
    if (b < 15 || b >= 22.2 || thanks) pip(g, prays ? EXPERT : ANCHOR, cheer ? "win" : "hurt", cheer ? bob(b * 2, 0, 0.08) : {}, thanks && b >= 20.6 ? T.a4 : prays && b >= 22.8 ? T.e4 : null, cheer ? pop(b, 5, 0.3) : thanks ? pop(b, 20.2, 0.3) : prays ? pop(b, 22.2, 0.3) : 0);
    breakingBanner(g, s, b);
  },
};

const signoff = {
  id: "signoff", beats: 14, news: true, strike: 8,
  clock: (s) => SEVEN + 30 * 60 - 8 * BEAT + s.b * BEAT,
  lower: (s) => (s.b < 3.5 ? { tag: "news", text: "hAll", at: 0.2 } : s.b < 8 ? { tag: "news", text: "hNone", at: 3.5 } : { tag: "time", text: "hHalf", at: 8, red: true }),
  draw(g, s) {
    const { b, T } = s;
    const out = lunge(b, 8.05);
    shaken(g, jolt(b, 8, 20), Math.floor(s.t * 30), () => {
      studio(g, s, () => clock(g, 0, 0, 78, 7.5 - ((8 - Math.min(b, 8)) * BEAT) / 3600));
      g.mochi(ANCHOR, within(b, 8, 9.2) ? "win" : b >= 9.2 ? "hurt" : "idle", 172, 610 - out * 60, 300, b >= 8 ? { sy: 1 + out * 0.16, sx: 1 - out * 0.08 } : bob(b, 0, 0.03));
      desk(g);
      if (b >= 9.4) sweat(g, 172, 300, b, 0.9);
      g.bubble(T.s1, 172, 302, { size: 27, scale: within(b, 0.5, 3.3) ? pop(b, 0.5, 0.3) : 0, max: 270, side: 0.3 });
      g.bubble(T.s2, 172, 302, { size: 27, scale: within(b, 3.5, 6) ? pop(b, 3.5, 0.3) : 0, max: 270, side: 0.3 });
      g.bubble(T.s3, 172, 302, { size: 28, scale: within(b, 6.2, 8) ? pop(b, 6.2, 0.3) : 0, max: 280, side: 0.3 });
      g.bubble(T.s4, 172, 302, { size: 40, scale: pop(b, 9.8, 0.3), max: 250, side: 0.2 });
      g.flash(seg(b, 12, 14) * 0.6, "#060a18"); // the lights go down
    });
    if (within(b, 8, 9.7)) {
      g.flash(0.5 * (1 - seg(b, 8, 8.4)));
      g.at(W / 2, 250, { scale: slam(b, 8, 0.3), rot: -0.05 }, () => {
        g.rr(-220, -60, 440, 120, 16, GOLD, INK, 5);
        g.text(T.cuckoo, 0, 4, 76, { fill: RED, max: 400 });
      });
    }
  },
};

// ------------------------------------------------------------------ the sound

/** The bed under the news: it never lets you relax. */
const bed = (beats) => band(beats, { chords: ["Dm", "Dm", "Bb", "C"], drums: "k.hhk.hh", arp: 0.09, bass: 0.42, riff: ["0---0-2-", "0---0-3-"], wave: "p25", lead: 0.14 });
const quiet = (beats) => band(beats, { chords: ["Dm"], drums: "........", bass: 0.25, arp: 0.05 });

const MUSIC = {
  titles: () => band(6, { chords: ["Dm", "Bb"], drums: "k.k.s.kk", arp: 0.1, riff: ["0-02-4-4", "3-32-4_4"], lead: 0.3 }),
  hello: () => quiet(8),
  breaking: () => shifted(bed(12), 2),
  live: () => band(22, { chords: ["Am", "Am", "F", "G"], drums: "khshkhsh", arp: 0.1, riff: ["0-0-2-0-", "0-0-3-0-"], wave: "p25", lead: 0.15 }),
  expert: () => band(18, { chords: ["Dm", "Gm"], drums: "k...s...", arp: 0.06, bass: 0.35, riff: ["0___2___", "0___1___"], wave: "tri", lead: 0.3 }),
  street: () => [
    ...band(8, { chords: ["Am", "F"], drums: "........", arp: 0.05, bass: 0.3, riff: ["4___3___", "2___1___"], wave: "soft", lead: 0.4 }),
    ...shifted(bed(10), 8),
  ],
  weather: () => band(14, { chords: ["C", "Am", "F", "G"], drums: "k.h.s.h.", riff: ["0-2-4-2-", "0-2-3-2-"], wave: "p25", lead: 0.2 }),
  fixed: () => [
    ...shifted(bed(2.5), 2),
    ...shifted(band(9.5, { chords: ["C", "F", "G", "C"], drums: "k.s.k.sk", riff: ["0-2-4-2-", "0-2-4-4-"] }), 4.5),
    ...shifted(band(11, { chords: ["Dm", "Bb"], drums: "k...s...", arp: 0.06, bass: 0.35, riff: ["4_3_2_1_"], wave: "tri", lead: 0.35 }), 15),
  ],
  signoff: () => [...band(8, { chords: ["Dm", "Bb"], drums: "k.h.s.h.", arp: 0.08, riff: ["0---2---", "0---3---"], wave: "p25", lead: 0.16 }), ...shifted(quiet(4), 9.6)],
  cta: (beats) => [
    ...band(beats - 1, { chords: ["C", "F", "G", "C"], drums: "k.h.s.hk", riff: ["0-2-4-2-", "0-2-3-2-", "0-2-4-4-", "4-2-0---"] }),
    ...shifted([{ w: "p50", f: note("C6"), t: 0, d: 0.5, v: 0.3 }, { w: "tri", f: note("C3"), t: 0, d: 0.5, v: 0.6 }], beats - 1),
  ],
};

const cuckoo = { voices: [{ w: "tri", f: note("G5"), t: 0, d: 0.08, v: 0.65 }, { w: "tri", f: note("E5"), t: 0.1, d: 0.12, v: 0.65 }] };
/** The four notes that mean something has happened. */
const sting = { voices: [...seq("p50", ["D5", "D5", "D5", "A5."], { step: 0.09, v: 0.4 }), ...seq("tri", ["D3", "D3", "D3", "A3."], { step: 0.09, v: 0.6 })] };
const beep = { voices: [0, 0.16].map((t) => ({ w: "p50", f: 1760, t, d: 0.09, v: 0.35 })) };
const whoosh = { voices: tone("noise", 1200, 6000, 0.22, 0.3) };

const CUES = {
  titles: () => [[0, "turbo", 0.5], [1, "bighit", 0.7], [2, "bighit", 0.8], [2, "star", 0.6], [3, "select", 0.6], [1, "count", 0.5], [3.5, "count", 0.5]],
  hello: (T) => [
    [0, "go", 0.4], ...CUCKOOS.map((at) => [at, cuckoo, 0.9]), [4.8, { say: T.excuse, who: "anchor", slow: true }, 0.8], [4.8, "bad", 0.35], [6.4, { say: T.evening, who: "anchor" }, 0.8],
  ],
  breaking: (T) => [
    [0, sting, 0.9], [0, "bighit", 0.8], [2.2, { say: T.b1, who: "anchor" }, 0.8], [5, "bighit", 0.7], [5, { say: T.b2, who: "anchor", slow: true }, 0.9],
    ...[7.5, 7.8, 8.1, 8.4, 8.7].map((at) => [at, "count", 0.5]), [8.7, "error", 0.5], [10, { say: T.b3, who: "anchor" }, 0.8], [12.2, { say: T.b4, who: "anchor" }, 0.8], [13.4, whoosh, 0.7],
  ],
  live: (T) => [
    [0.4, { say: T.l1, who: "reporter" }, 0.9], [3, { say: T.l2, who: "reporter" }, 0.9], [5.5, "bighit", 0.8], [5.5, { say: T.l3, who: "reporter" }, 1], [7.8, "open", 0.5],
    [8, { say: T.a1, who: "anchor" }, 0.8], [9.5, "turbo", 0.7], [10, "huh", 0.5], [10.8, { say: T.a2, who: "anchor", slow: true }, 0.8], [12.5, "turbo", 0.6], [12.9, "pon", 0.7],
    [13.1, { say: T.l4, who: "reporter" }, 0.9], [15.2, "bighit", 0.8], [15.2, sting, 0.7], [15.3, { say: T.l5, who: "reporter" }, 1], [17.8, { say: T.a3, who: "anchor", slow: true }, 0.8],
    [19.5, { say: T.l6, who: "reporter" }, 0.9], [20.6, "turbo", 0.7],
  ],
  expert: (T) => [
    [0.4, { say: T.e0, who: "anchor" }, 0.8], [2.2, { say: T.e1, who: "expert", slow: true }, 0.9], [5, "bighit", 0.6], [5, { say: T.e2, who: "expert", slow: true }, 0.9], [8, whoosh, 0.6],
    ...[0, 1, 2, 3].map((i) => [8.6 + i * 0.5, "select", 0.6]), [10.2, "huh", 0.5], [10.6, "pon", 0.5], [12.6, { say: T.e3, who: "anchor" }, 0.8],
    [14.4, "bighit", 0.8], [14.4, { say: T.e4, who: "expert", slow: true }, 1], [14.6, "star", 0.5], [15.6, "bad", 0.4],
  ],
  street: (T) => [
    [0.1, "swish", 0.6], [0.6, { say: T.c1, who: "citizen", slow: true }, 0.9], [4.2, "pon", 0.6], [5.2, { say: T.c2, who: "citizen", slow: true }, 0.9], [8, whoosh, 0.6], [8, sting, 0.6],
    [8.6, { voices: tone("p25", 700, 90, 0.8, 0.3) }, 0.7], [10.6, "bighit", 0.9], [10.6, "ko", 0.5], [13, whoosh, 0.6], [13.4, { voices: tone("p25", 300, 1800, 0.8, 0.3) }, 0.7],
    [15.4, "bighit", 0.7], [15.4, "good", 0.5], [16.2, "yum", 0.5],
  ],
  weather: (T) => [
    [0.2, "open", 0.6], [1.5, "bighit", 0.8], [1.5, "bad", 0.5], [3, "error", 0.5], ...MEETINGS.map((_, i) => [5.5 + i * 0.35, "pon", 0.55]), [8.5, { voices: tone("noise", 1500, 3500, 1.2, 0.3) }, 0.7],
    [9, "bighit", 0.6], [11.5, { say: T.w3, who: "weather" }, 0.9], [13, "star", 0.5],
  ],
  fixed: (T) => [
    [0, sting, 0.9], [0, "bighit", 0.8], [1.9, { say: T.f1, who: "reporter" }, 0.9], [4, "select", 0.6], [4.5, "bighit", 0.8], [4.5, "win", 0.6], [6.2, "good", 0.5],
    ...PAGES.map((at) => [at, "swish", 0.5]), [11, { say: T.f2, who: "reporter" }, 0.9], [11, "huh", 0.5], [14, beep, 0.8], [15, "bighit", 0.9], [15, "error", 0.7],
    [17, { say: T.f3, who: "reporter" }, 1], [20.4, "turbo", 0.7], [20.6, { say: T.a4, who: "anchor", slow: true }, 0.8], [22.2, "open", 0.5], [22.8, { say: T.e4, who: "expert", slow: true }, 1], [23, "star", 0.5], [24.4, beep, 0.5],
  ],
  signoff: (T) => [
    [0.5, { say: T.s1, who: "anchor" }, 0.8], [3.5, { say: T.s2, who: "anchor", slow: true }, 0.8], [3.5, "bad", 0.3], [6.2, { say: T.s3, who: "anchor" }, 0.8], [8, cuckoo, 1], [8, "bighit", 0.8],
    [9.8, { say: T.s4, who: "anchor", slow: true }, 0.8], [9.8, "pon", 0.5], [12, "night", 0.5],
  ],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, cuckoo, 0.7]],
};

export const show = makeShow({
  id: "mochi-news",
  host: ANCHOR,
  text: TEXT,
  cast: [REPORTER, EXPERT, CITIZEN, WEATHER],
  scenes: [titles, hello, breaking, live, expert, streetScene, weather, fixed, signoff, ctaScene(10)],
  music: MUSIC,
  cues: CUES,
  voices: { anchor: note("G4"), reporter: note("A5"), expert: note("A3"), citizen: note("D4"), weather: note("C5") },
  blink: 0.35,
  finish: furniture,
  bar: RED,
});
