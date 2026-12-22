// "Things every cassette gamer did" (カセットゲーム あるある), on Mochi So Relatable: Yomogi Mochi and its childhood
// rival Rocket Mochi (public/cast.js), in their yellow school hats, in front of a fat little television and a
// red-and-white game machine that takes cassettes. The machine has no name and no maker; the game in it is
// "Mochi Quest" (Yomogi's own show). Seven things everyone did to get a cassette game going, and one that ended it:
//   1. The speed of the switch. One push a try, and only the speed changes: slowly (Yomogi), as fast as it goes
//      (Rocket), and "THIS speed" (Yomogi again: half a title screen, "so close").
//   2. The breath across the bottom of the cassette. Rocket does it faster, and wetter. "* Does nothing".
//   3. The prayer: two claps, a bow, a sweet as an offering, "the one wish of my whole life (third one today)".
//      A beam of light, a bell, stripes. Rocket takes its sweet back.
//   4. In crooked, two millimetres to the left: the title screen. "Nobody move."
//   5. The last boss, thumbs only. A floorboard creaks. "Don't even breathe."
//   6. Mom's vacuum cleaner (she is off-screen, in a speech bubble), in slow motion: bonk. The picture freezes on
//      one long note.
//   7. "Your adventure log is gone." Three hours; the vacuuming took five minutes.
// And then all four tricks again, one of each, in four beats: click, fwoo, clap, tilt. "* Still does nothing".
// The episode ends with the two of them asleep in front of the stripes; the card for the game comes after it, and
// the game's own phone stops before that card (makeShow: `feature`).
// Its music is its own, at 160 BPM: a chiptune in G on square waves that is cut off by a buzz every time the screen
// is stripes, a hush with a bell for the prayer, a fanfare for the title, a boss tune in E minor, the vacuum's hum,
// one stuck note, a slow march for the lost save, a music box for the sleepers, and a card that ends on G.
//   node scripts/make-show-video.mjs cassette-game ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { hop, bob, within, shaken, jolt, sweat, room, frac, ctaScene, band, shifted, tone, makeShow } from "./trip.js";
import { note } from "../sound.js";
import { schoolHat } from "./second-grade.js";

const HOST = "mochi";
const RIVAL = "rocket";

const TEXT = {
  ja: {
    channel: "もちの あるある", make: "ゲーム\nしよう！",
    title1: "カセット", title2: "ゲーム\nあるある", title3: "ぜんぶ やった？", wild: "あるある",
    l1: "あるある 1", l2: "あるある 2", l3: "あるある 3", l4: "あるある 4", l5: "あるある 5", l6: "あるある 6", l7: "あるある 7",
    game: "もちクエスト", wont: "つかない", dots: "……。",
    sw: "スイッチの はやさを\nかえてみる", speed: "はやさ", slow: "ゆっくり……。", clickSlow: "カ……チ。", more: "スピードが\nたりない！", clickFast: "カチッ！",
    colour: "いろが かわった\nだけ。", this: "この はやさ。", click: "カチ。", close: "おしい。",
    breath: "カセットを\nフーッて する", fwoo: "フーッ！\nフーッ！", spit: "いま つば\nとんだ。", noEffect: "※ こうかは ありません",
    pray: "さいごは\nおいのり", please: "おねがい\nします。", clap: "パン パン", wish: "いっしょうの\nおねがい。", third: "（きょう 3かいめ）", giveBack: "……かえして。",
    tilt: "ななめに さすと\nなぜか つく", mm: "ななめ 2ミリ。", still: "うごくな。",
    boss: "うごいたら\nおわり", lastBoss: "ラスボス……！", creak: "ミシ…", noBreath: "いきも\nするな。",
    vac: "そうじきが くる", mom: "おかあさん", cleaning: "そうじ\nするよー", wait: "まって まって\nまって！", bonk: "コツン。",
    beep: "ピーーーーー", lastBoss2: "ラスボス……。",
    save: "きろくは\nきえがち", gone: "ぼうけんのきろくは\nきえました", hours: "3じかん……。", five: "そうじは 5ふん。",
    again: "それでも やる", r1: "カチ。", r2: "フーッ。", r3: "パン。", r4: "ななめ。", noEffect2: "※ やっぱり こうかは ありません",
    know: "わかる ひと、\nコメントで おしえて",
    ctaLine: "カセットは ふかないで。あそぶのは むりょう", next: "つぎの あるあるは？",
  },
  en: {
    channel: "Mochi So Relatable", make: "Let's play\na game!",
    title1: "Things EVERY", title2: "CASSETTE\nGAMER did", title3: "(you did too)", wild: "SO TRUE",
    l1: "#1", l2: "#2", l3: "#3", l4: "#4", l5: "#5", l6: "#6", l7: "#7",
    game: "MOCHI QUEST", wont: "It won't start", dots: "...",
    sw: "Changes the SPEED\nof the switch", speed: "SPEED", slow: "Slowly...", clickSlow: "Cli......ck.", more: "It needs\nmore SPEED!", clickFast: "CLICK!",
    colour: "It only\nchanged colour.", this: "THIS speed.", click: "Click.", close: "So close.",
    breath: "Blows on\nthe cassette", fwoo: "Fwoo!\nFwoo!", spit: "That was\nspit.", noEffect: "* Does nothing",
    pray: "When all else fails:\nPRAY", please: "Please.", clap: "CLAP CLAP", wish: "The one wish of\nmy whole life.", third: "(Third one today)", giveBack: "...Give that back.",
    tilt: "Put it in CROOKED\nand it works", mm: "2 mm to the left.", still: "Nobody move.",
    boss: "Move and\nit's over", lastBoss: "The last boss...!", creak: "creak...", noBreath: "Don't even\nbreathe.",
    vac: "Here comes\nthe vacuum", mom: "Mom", cleaning: "Vacuuming!", wait: "Wait wait\nwait!", bonk: "Bonk.",
    beep: "BEEEEEEP", lastBoss2: "The last boss...",
    save: "The save\nis GONE", gone: "Your adventure log\nis gone.", hours: "Three hours...", five: "The vacuuming took 5 minutes.",
    again: "And yet, again", r1: "Click.", r2: "Fwoo.", r3: "Clap.", r4: "Tilt.", noEffect2: "* Still does nothing",
    know: "If you know,\nyou know.",
    ctaLine: "Don't blow on the cassette. The game is free", next: "More SO TRUE next?",
  },
};

// ------------------------------------------------------------------ who is in it

/** A mochi in its yellow school hat. */
const kid = (g, id, pose, x, y, h, opts = {}) => g.mochi(id, pose, x, y, h, { ...opts, wear: [schoolHat] });
/** A line somebody says between beats `from` and `to`; its tail points down at (x, y). */
const say = (g, str, x, y, b, from, to, opts = {}) => g.bubble(str, x, y, { size: 26, max: 250, ...opts, scale: within(b, from, to) ? pop(b, from, 0.3) : 0 });

// ------------------------------------------------------------------ the game on the screen

const PIXELS = {
  hero: ["..wwww..", ".wwwwww.", "wwkwwkww", "wwwwwwww", "wwwppwww", ".wwwwww.", ".ww..ww."],
  boss: ["v......v", "vv....vv", ".vvvvvv.", "vvyvvyvv", "vvvvvvvv", "vkwkwkwv", "vvvvvvvv", ".vv..vv."],
};
const INKS = { w: "#fffdf6", k: "#2a2230", p: "#ff8fa3", v: "#9a6be0", y: "#ffe14d" };
/** A figure of the game, made of squares `size` wide, standing on (cx, bottom). */
function pixels(g, name, cx, bottom, size) {
  const rows = PIXELS[name];
  rows.forEach((row, j) => [...row].forEach((mark, i) => {
    if (mark === ".") return;
    g.c.fillStyle = INKS[mark];
    g.c.fillRect(cx - (row.length * size) / 2 + i * size, bottom - (rows.length - j) * size, size + 0.6, size + 0.6);
  }));
}

const BARS = {
  grey: ["#8d8f98", "#c3c5cc", "#6f7178", "#a9abb3"],
  pink: ["#e58fb0", "#f6c1d4", "#b85c82", "#f0a3c0"],
  green: ["#7fc58f", "#c2e8c9", "#4f9a63", "#a3d9b0"],
  blue: ["#7fa8e0", "#c5d9f5", "#4f74b8", "#a3c0ea"],
};
// What the television shows. Each is drawn in the screen's own box, (0, 0) to (sw, sh).
const off = () => (g, sw, sh) => {
  g.c.fillStyle = "#2b2f2b";
  g.c.fillRect(0, 0, sw, sh);
};
/** The stripes of a cassette that is not sitting right, in one of four colours, with snow crawling over them. */
const stripes = (kind, t) => (g, sw, sh) => {
  const c = g.c;
  const cols = BARS[kind];
  for (let x = 0, i = 0; x < sw; i++) {
    const w = 8 + rnd(i * 3.3 + kind.length) * 0.09 * sw;
    c.fillStyle = cols[i % cols.length];
    c.fillRect(x, 0, w + 1, sh);
    x += w;
  }
  c.fillStyle = "rgba(255,255,255,0.4)";
  for (let k = 0; k < 4; k++) c.fillRect(0, rnd(k + Math.floor(t * 12) * 1.7) * sh, sw, Math.max(2, sh * 0.012));
};
/** The title of "Mochi Quest"; with `half`, only its top half made it. */
const title = (T, t, { half = false } = {}) => (g, sw, sh) => {
  const c = g.c;
  c.fillStyle = "#1d2b6b";
  c.fillRect(0, 0, sw, sh);
  c.fillStyle = "#fffdf6";
  for (let i = 0; i < 14; i++) c.fillRect(rnd(i) * sw, rnd(i + 5) * sh * 0.5, sw * 0.012, sw * 0.012);
  c.fillStyle = "#3fa46a";
  c.fillRect(0, sh * 0.8, sw, sh * 0.2);
  pixels(g, "hero", sw * 0.5, sh * 0.8, sw * 0.035);
  g.text(T.game, sw / 2 + sw * 0.012, sh * 0.27 + sw * 0.012, sh * 0.2, { fill: "#e8545f", max: sw * 0.88 });
  g.text(T.game, sw / 2, sh * 0.27, sh * 0.2, { fill: "#ffe14d", max: sw * 0.88 });
  if (frac(t * 1.5) < 0.6) g.text("PUSH START", sw / 2, sh * 0.5, sh * 0.085, { fill: "#fffdf6", max: sw * 0.8 });
  if (half) {
    c.save();
    c.beginPath();
    c.rect(0, sh * 0.42, sw, sh);
    c.clip();
    stripes("green", t)(g, sw, sh);
    c.restore();
  }
};
/** The last stage: the hero hops in and hits, `b` beats into the fight; the boss has `hp` (0…1) left. */
const fight = (b, hp) => (g, sw, sh) => {
  const c = g.c;
  c.fillStyle = "#1a1326";
  c.fillRect(0, 0, sw, sh);
  c.fillStyle = "#3a2d52";
  c.fillRect(0, sh * 0.78, sw, sh * 0.22);
  const hit = frac(b) < 0.3;
  pixels(g, "boss", sw * 0.7 + (hit ? sw * 0.012 : 0), sh * 0.78 - hop(b * 0.5) * sh * 0.02, sw * 0.05);
  pixels(g, "hero", sw * 0.24 + (hit ? sw * 0.16 : 0), sh * 0.78 - (hit ? sh * 0.08 : 0), sw * 0.03);
  if (hit) {
    c.fillStyle = "#ffe14d";
    for (let i = 0; i < 4; i++) c.fillRect(sw * (0.5 + i * 0.022), sh * (0.36 + i * 0.05), sw * 0.07, sh * 0.03);
  }
  g.text("LAST STAGE", sw / 2, sh * 0.1, sh * 0.085, { fill: "#fffdf6", max: sw * 0.8 });
  c.fillStyle = "#fffdf6";
  c.fillRect(sw * 0.06, sh * 0.88, sw * 0.3, sh * 0.06);
  c.fillRect(sw * 0.58, sh * 0.88, sw * 0.36, sh * 0.06);
  c.fillStyle = "#7cc58f";
  c.fillRect(sw * 0.07, sh * 0.892, sw * 0.28 * 0.8, sh * 0.036);
  c.fillStyle = "#ff6b6b";
  c.fillRect(sw * 0.59, sh * 0.892, sw * 0.34 * hp, sh * 0.036);
};
/** The same fight after the bonk: in four slices that no longer line up, with squares of nothing all over it. */
const frozen = () => (g, sw, sh) => {
  const c = g.c;
  [-0.11, 0.16, -0.22, 0.07].forEach((dx, k) => {
    c.save();
    c.beginPath();
    c.rect(0, (k * sh) / 4, sw, sh / 4 + 1);
    c.clip();
    c.translate(dx * sw, 0);
    fight(4.1, 0.12)(g, sw, sh);
    c.translate(-Math.sign(dx) * sw, 0);
    fight(4.1, 0.12)(g, sw, sh);
    c.restore();
  });
  for (let i = 0; i < 26; i++) {
    c.fillStyle = ["#ff6b6b", "#ffe14d", "#7fa8e0", "#fffdf6", "#2a2230"][i % 5];
    c.fillRect(Math.floor(rnd(i * 1.9) * 12) * (sw / 12), Math.floor(rnd(i * 4.3 + 2) * 9) * (sh / 9), sw / 12 + 0.6, sh / 18);
  }
};
/** The save screen, `shown` (0…1) of its sentence typed out. */
const saved = (T, shown) => (g, sw, sh) => {
  const c = g.c;
  c.fillStyle = "#0d0b12";
  c.fillRect(0, 0, sw, sh);
  if (shown <= 0) return;
  c.strokeStyle = "#fffdf6";
  c.lineWidth = sw * 0.012;
  c.strokeRect(sw * 0.07, sh * 0.26, sw * 0.86, sh * 0.48);
  const lines = T.gone.split("\n");
  const size = g.fit(lines, sh * 0.105, sw * 0.76);
  let left = Math.ceil(T.gone.replace("\n", "").length * shown);
  lines.forEach((line, i) => {
    g.text(line.slice(0, left), sw * 0.12, sh * (0.42 + i * 0.16), size, { fill: "#fffdf6", align: "left", max: 9999 });
    left = Math.max(0, left - line.length);
  });
};

// ------------------------------------------------------------------ props

/** The television: a fat wooden box, its top at `top`, `w` wide. `screen` is one of the pictures above. */
function tvSet(g, cx, top, w, screen, { ears = true } = {}) {
  const c = g.c;
  const h = w * 0.8;
  if (ears) {
    g.line(cx - 10, top, cx - w * 0.2, top - w * 0.2, INK, 4);
    g.line(cx + 10, top, cx + w * 0.18, top - w * 0.22, INK, 4);
  }
  for (const side of [-1, 1]) g.rr(cx + side * w * 0.32 - w * 0.06, top + h - 4, w * 0.12, 14, 4, "#8c5e3e", INK, 4);
  g.rr(cx - w / 2, top, w, h, w * 0.08, "#b9825a", INK, 5);
  const sx = cx - w / 2 + w * 0.07, sy = top + h * 0.11, sw = w * 0.68, sh = h * 0.76;
  g.rr(sx - 5, sy - 5, sw + 10, sh + 10, w * 0.07, "#3a2a22", INK, 4);
  c.save();
  c.beginPath();
  c.roundRect(sx, sy, sw, sh, w * 0.055);
  c.clip();
  c.translate(sx, sy);
  screen(g, sw, sh);
  c.fillStyle = "rgba(255,255,255,0.1)";
  c.beginPath();
  c.ellipse(sw * 0.28, sh * 0.2, sw * 0.26, sh * 0.1, -0.4, 0, Math.PI * 2);
  c.fill();
  c.restore();
  const kx = cx + w / 2 - w * 0.12;
  for (const k of [0.26, 0.48]) {
    g.oval(kx, top + h * k, w * 0.055, w * 0.055, "#f4ecd8", INK, 3.5);
    g.line(kx, top + h * k, kx + w * 0.03, top + h * k - w * 0.03, INK, 3);
  }
  for (let i = 0; i < 4; i++) g.line(kx - w * 0.05, top + h * (0.66 + i * 0.05), kx + w * 0.05, top + h * (0.66 + i * 0.05), "rgba(90,58,44,0.5)", 2.5);
}

/** A cassette, the middle of its bottom edge at (0, 0): orange, with the game's label and its gold teeth. */
function cassette(g, x, y, { scale = 1, rot = 0 } = {}) {
  g.at(x, y, { scale, rot }, () => {
    g.rr(-36, -12, 72, 14, 3, "#3f7f5a", INK, 3);
    for (let i = -3; i <= 3; i++) g.line(i * 9, -2, i * 9, -9, "#f2b632", 3);
    g.rr(-46, -104, 92, 96, 9, "#ffab3d", INK, 4);
    for (let i = 0; i < 3; i++) g.line(-34, -97 + i * 6, 34, -97 + i * 6, "rgba(90,58,44,0.35)", 2.5);
    g.rr(-35, -76, 70, 52, 5, "#fffdf6", INK, 3);
    g.rr(-35, -76, 70, 16, 4, "#e8545f", INK, 3);
    pixels(g, "hero", 0, -28, 3.6);
  });
}

/**
 * The game machine, its feet at (x, y): cream, with a red band, a slot for the cassette and one power switch.
 * `knob` is the switch, 0 (off) to 1 (on). `cass` is how the cassette sits: { up: 0 in the slot … 1 lifted out,
 * rot: how crooked }, or null when somebody is holding it.
 */
function machine(g, x, y, scale, { knob = 0, cass = {}, lamp = knob >= 1 } = {}) {
  const c = g.c;
  g.at(x, y, { scale }, () => {
    g.rr(-120, -58, 240, 58, 10, "#f4ecd8", INK, 5);
    g.rr(-120, -58, 240, 24, 8, "#c23b48", INK, 5);
    g.rr(-56, -55, 112, 12, 4, "#3a2a22", null, 0);
    if (cass) {
      c.save();
      c.beginPath();
      c.rect(-300, -500, 600, 451); // only what is above the slot shows
      c.clip();
      cassette(g, 0, -12 - (cass.up ?? 0) * 64, { rot: cass.rot ?? 0 });
      c.restore();
    }
    g.rr(-110, -53, 44, 12, 6, "#3a2a22", null, 0);
    g.rr(lerp(-110, -88, knob), -57, 22, 20, 5, "#fffdf6", INK, 3);
    g.oval(98, -46, 5, 5, lamp ? "#ff5a4d" : "#7a2a2a", INK, 2.5);
    for (let i = 0; i < 5; i++) g.line(60 + i * 8, -22, 60 + i * 8, -10, "rgba(90,58,44,0.35)", 2.5);
  });
}

/** The switch, close up, in the middle of (cx, cy): the knob is `p` (0…1) of the way from OFF to ON. */
function switchPanel(g, cx, cy, p, { scale = 1 } = {}) {
  g.at(cx, cy, { scale }, () => {
    g.rr(-225, -92, 450, 184, 20, "#f4ecd8", INK, 6);
    g.rr(-225, -92, 450, 44, 18, "#c23b48", INK, 6);
    g.text("POWER", 0, -69, 24, { fill: "#fffdf6" });
    g.rr(-160, -22, 320, 60, 30, "#3a2a22", INK, 5);
    g.text("OFF", -112, 66, 22);
    g.text("ON", 112, 66, 22);
    g.at(lerp(-104, 104, p), 8, {}, () => {
      g.rr(-52, -40, 104, 80, 14, "#fffdf6", INK, 5);
      for (const dx of [-18, 0, 18]) g.line(dx, -20, dx, 20, "rgba(90,58,44,0.4)", 4);
    });
  });
}

/** How fast the switch is going: a bar that fills from the bottom, blue when slow and red when not. */
function gauge(g, T, x, y, v, wobble = 0) {
  g.chip(T.speed, x, y, { size: 20, align: "center", fill: "#fff3c4" });
  g.rr(x - 20, y + 26, 40, 132, 10, "#fffdf6", INK, 4);
  const fill = Math.max(0, Math.min(1, v + wobble));
  if (fill > 0.01) g.rr(x - 14, y + 152 - fill * 120, 28, fill * 120, 6, v > 0.8 ? "#ff6b6b" : v > 0.3 ? "#7cc58f" : "#8fd3ff", null, 0);
  for (let i = 1; i < 4; i++) g.line(x - 20, y + 26 + i * 33, x - 8, y + 26 + i * 33, INK, 2.5);
}

/** Breath across the bottom of a cassette: lines leaving (x, y) along `dir` (1 right, -1 left), `p` 0…1 through it. */
function breath(g, x, y, dir, p, strong = 1) {
  if (p <= 0 || p >= 1) return;
  g.c.save();
  g.c.globalAlpha = 1 - p;
  for (let i = -1; i <= 1; i++) {
    const from = 6 + p * 50 * strong;
    g.line(x + dir * from, y + i * 14 * (1 + p), x + dir * (from + 34 * strong), y + i * 20 * (1 + p), "#fffdf6", 7);
    g.line(x + dir * from, y + i * 14 * (1 + p), x + dir * (from + 34 * strong), y + i * 20 * (1 + p), "#8fd3ff", 3);
  }
  g.c.restore();
}

/** Two hands that just met: short lines flying off (x, y), `p` 0…1 from the clap. */
function clapMark(g, x, y, p) {
  if (p <= 0 || p >= 1) return;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * (0.1 + (0.8 * i) / 6);
    const r = 16 + p * 34;
    g.line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 16), y + Math.sin(a) * (r + 16), "#ff8fa3", 6);
  }
}

/** A sweet in its wrapper, twisted at both ends. */
function sweet(g, x, y, rot = 0) {
  g.at(x, y, { rot }, () => {
    for (const side of [-1, 1]) {
      g.path([[side * 16, 0], [side * 34, -12], [side * 34, 12]]);
      g.paint("#ffd9e2", INK, 3);
    }
    g.oval(0, 0, 20, 14, "#ff8fa3", INK, 3.5);
    g.line(-8, -6, 8, 6, "rgba(255,255,255,0.7)", 3);
  });
}

/** The head of Mom's vacuum cleaner on the floor at (x, y), its pipe going up and out to the right. */
function nozzle(g, x, y) {
  g.line(x + 14, y - 26, x + 220, y - 320, INK, 24);
  g.line(x + 14, y - 26, x + 220, y - 320, "#aab4c2", 15);
  g.rr(x - 56, y - 34, 112, 34, 11, "#7fa8e0", INK, 5);
  g.rr(x - 56, y - 10, 112, 10, 5, "#4f74b8", null, 0);
}

/**
 * The room they play in: tatami, a calendar, a window, the television on its low stand and the machine on the
 * floor in front of it. `screen`, `knob` and `cass` are the television's picture and the machine's state.
 */
function den(g, { screen, knob = 0, cass = {}, lamp = knob >= 1, night = false, nudge = 0 } = {}) {
  room(g, { wall: night ? "#3b3663" : "#f6e7c8", floor: night ? "#5d6b55" : "#cdd6a0", floorY: 700 });
  for (let i = 0; i < 4; i++) g.line(i * 180, 700, i * 250 - 110, H, "rgba(90,58,44,0.22)", 3);
  g.line(0, 800, W, 800, "rgba(90,58,44,0.18)", 3);
  g.rr(18, 330, 84, 104, 6, night ? "#6a6592" : "#fffdf6", INK, 4);
  g.rr(18, 330, 84, 24, 6, "#e8545f", INK, 4);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) g.rr(27 + k * 18, 364 + r * 21, 13, 13, 2, "rgba(90,58,44,0.18)", null, 0);
  g.rr(438, 320, 86, 110, 6, night ? "#232048" : "#bfe6ff", INK, 5);
  g.line(481, 320, 481, 430, INK, 4);
  if (night) g.oval(500, 350, 12, 12, "#fff3a8", null, 0);
  g.rr(96, 566, 348, 134, 8, "#c98a5a", INK, 5);
  g.rr(116, 592, 308, 84, 6, "#a8703f", INK, 4);
  tvSet(g, 270, 330, 290, screen);
  if (night) {
    g.c.save();
    g.c.globalAlpha = 0.22;
    g.oval(240, 470, 250, 230, "#cfe0ff", null, 0);
    g.c.restore();
  }
  g.line(270 + nudge, 860, 270, 700, INK, 5); // its lead up to the television
  machine(g, 270 + nudge, 894, 0.82, { knob, cass, lamp });
}

/** A close look at something, with the television small in the corner to show what came of it. */
function closeUp(g, s, screen, { a = "#ffe9b8", b = "#ffdf9c" } = {}) {
  g.rays(W / 2, 560, { turn: s.t * 0.3, a, b });
  g.dots("rgba(255,255,255,0.28)", 44, 5, s.t * 16);
  tvSet(g, 160, 310, 210, screen);
}

// ------------------------------------------------------------------ the scenes

const open = {
  id: "open", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    shaken(g, jolt(b, 3, 14) + jolt(b, 4, 14) + jolt(b, 5, 14), Math.floor(s.t * 30), () => {
      g.rays(W / 2, 600, { turn: s.t * 0.6, a: "#ffd0a6", b: "#ffbe8a" });
      g.dots("rgba(255,255,255,0.3)", 44, 5, s.t * 24);
      if (b < 3) {
        const y = lerp(1500, 940, ease.back(seg(b, 0, 0.9)));
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + s.t;
          g.line(270 + Math.cos(a) * 110, y - 600 + Math.sin(a) * 110, 270 + Math.cos(a) * 150, y - 600 + Math.sin(a) * 150, "#fffdf6", 8);
        }
        cassette(g, 270, y - 520 - hop(b) * 10, { scale: 1.5, rot: 0.06 * Math.sin(b * Math.PI) });
        kid(g, HOST, "win", W / 2, y, 440, { ...bob(b, 0, 0.08) });
        g.bubble(T.make, 400, 270, { size: 34, scale: pop(b, 0.7), max: 260, side: -0.3 });
      } else {
        kid(g, HOST, "win", 120, lerp(1200, 905, ease.back(seg(b, 5.2, 6))), 220, { ...bob(b) });
        kid(g, RIVAL, "win", 410, lerp(1200, 905, ease.back(seg(b, 5.5, 6.3))), 220, { ...bob(b, 0.5), flip: true });
        g.telop(T.title1, W / 2, 262, 62, { fill: "#fff", scale: slam(b, 3) });
        g.telop(T.title2, W / 2, 420, s.lang === "ja" ? 96 : 80, { scale: slam(b, 4) });
        g.telop(T.title3, W / 2, 580, 60, { fill: "#fff", scale: slam(b, 5) });
        g.burst(432, 168, 74, { scale: pop(b, 6, 0.5), rot: 0.2 + 0.05 * Math.sin(b * 6) });
        g.telop(T.wild, 432, 168, 36, { fill: "#fff", scale: pop(b, 6, 0.5), rot: 0.2, max: 112 });
      }
    });
    if (b >= 3) g.flash(0.9 * (1 - seg(b, 3, 3.5)));
  },
};

const wont = {
  id: "wont", beats: 6,
  draw(g, s) {
    const { b, T } = s;
    const on = b >= 2;
    shaken(g, jolt(b, 2.05, 8), Math.floor(s.t * 30), () => {
      den(g, { screen: on ? stripes("grey", s.t) : off(), knob: seg(b, 1.9, 2), cass: { up: 1 - ease.out(seg(b, 0.3, 0.9)) } });
      kid(g, HOST, b < 2 ? "win" : "idle", 105, 905 - (b < 2 ? hop(b) * 10 : 0), 200, b < 2 ? bob(b) : {});
      kid(g, RIVAL, b < 2 ? "win" : "idle", 435, 905 - (b < 2 ? hop(b, 0.5) * 10 : 0), 200, { ...(b < 2 ? bob(b, 0.5) : {}), flip: true });
      say(g, T.dots, 130, 700, b, 3.4, 6, { size: 34 });
    });
    if (on) g.telop(T.wont, W / 2, 210, 78, { fill: "#fff", scale: slam(b, 2.3, 0.4) });
  },
};

// The three tries: one push each. [beat the push begins, beat it clicks, how full the gauge is, the stripes it gets]
const TRIES = [[1, 4.5, 0.07, "grey"], [7.5, 7.58, 1, "pink"], [12.6, 13.2, 0.52, "green"]];
const CUTS = [5.9, 10.7]; // where the picture blinks and the switch is back at OFF

const switching = {
  id: "switch", beats: 18, label: "l1",
  draw(g, s) {
    const { b, T } = s;
    const n = b < CUTS[0] ? 0 : b < CUTS[1] ? 1 : 2;
    const [from, click, speed, kind] = TRIES[n];
    const p = n === 0 ? (b < click ? 0.96 * seg(b, from, click) : 1) : n === 1 ? seg(b, from, click) : ease.inOut(seg(b, from, click));
    const lit = b >= click + 0.08;
    const half = n === 2 && within(b, click + 0.08, 15);
    const screen = !lit ? off() : half ? title(T, s.t, { half: true }) : stripes(kind, s.t);
    const slide = n === 1 ? 34 * (1 - seg(b, click, click + 1.2)) ** 2 * (b >= click ? 1 : 0) : 0;
    shaken(g, jolt(b, TRIES[1][1], 20) + jolt(b, TRIES[0][1], 4) + jolt(b, TRIES[2][1], 6), Math.floor(s.t * 30), () => {
      closeUp(g, s, screen);
      gauge(g, T, 400, 300, b >= from ? speed : 0, n === 1 && b >= click ? (rnd(Math.floor(s.t * 30)) - 0.5) * 0.08 : 0);
      if (n === 1 && within(b, click, click + 1)) g.streaks(3, { count: 12, angle: 0, len: 260, shift: (b - click) * 900, top: 500, bottom: 700 });
      switchPanel(g, W / 2 + slide, 596, p);
      // Yomogi pushes the slow one and the right one; Rocket winds up for the fast one
      const windup = n === 1 ? ease.out(seg(b, 6.4, 7.4)) * (1 - seg(b, click, click + 0.2)) : 0;
      const lunge = n === 1 && b >= click ? 1 - seg(b, click + 0.3, click + 1.4) : 0;
      const pleased = half;
      kid(g, HOST, pleased ? "win" : n === 2 && b >= 15 ? "hurt" : n === 0 && b < click ? "attack" : "idle", 100, 945 - (pleased ? hop(b * 2) * 10 : 0), 180, n === 0 && b < click ? {} : bob(b));
      kid(g, RIVAL, pleased || lunge > 0 ? "attack" : n === 2 && b >= 15 ? "hurt" : "idle", 440 - lunge * 60, 945, 180, { ...bob(b, 0.5), flip: true, rot: windup * 0.35 - lunge * 0.3 });
      if (n === 0 && within(b, from, click)) sweat(g, 150, 790, b, 0.8);
      say(g, T.slow, 262, 800, b, 0.5, 4.2, { max: 170, size: 24 });
      say(g, T.more, 278, 800, b, 6, 7.5, { side: -0.3, max: 170, size: 24 });
      say(g, T.colour, 262, 800, b, 8.6, CUTS[1], { max: 170, size: 24 });
      say(g, T.this, 262, 800, b, 11, 12.9, { max: 170, size: 24 });
      say(g, T.close, 262, 800, b, 15.3, 18, { max: 170, size: 24 });
    });
    g.telop(T.sw, W / 2, 196, 46, { scale: slam(b, 0.2) });
    if (within(b, TRIES[0][1], CUTS[0])) g.telop(T.clickSlow, 392, 476, 44, { fill: "#fff", scale: slam(b, TRIES[0][1], 0.3), rot: -0.05 });
    if (within(b, TRIES[1][1], 9.2)) g.telop(T.clickFast, 380, 474, 60, { fill: "#ff6b6b", scale: slam(b, TRIES[1][1], 0.25), rot: -0.08 });
    if (within(b, TRIES[2][1], 14.6)) g.telop(T.click, 392, 476, 48, { fill: "#fff", scale: slam(b, TRIES[2][1], 0.3), rot: -0.05 });
    for (const cut of CUTS) g.flash(0.8 * (1 - seg(b, cut, cut + 0.3)) * (b >= cut ? 1 : 0));
    if (b >= TRIES[1][1]) g.flash(0.5 * (1 - seg(b, TRIES[1][1], TRIES[1][1] + 0.25)));
  },
};

const blowing = {
  id: "breath", beats: 12, label: "l2",
  draw(g, s) {
    const { b, T } = s;
    const back = ease.inOut(seg(b, 9, 9.5)); // the cassette goes home
    const held = b < 9.5;
    const lit = b >= 9.9;
    const grab = ease.out(seg(b, 4.3, 4.8)); // Rocket takes over
    shaken(g, jolt(b, 5.4, 16) + jolt(b, 9.95, 6), Math.floor(s.t * 30), () => {
      den(g, { screen: lit ? stripes("blue", s.t) : off(), knob: seg(b, 9.8, 9.9), cass: held ? null : {} });
      const lean = within(b, 1, 3.4) ? Math.sin(Math.PI * frac(b)) * 0.12 : 0;
      kid(g, HOST, b >= 5.5 && b < 9 ? "hurt" : "idle", 105, 905, 200, { ...bob(b), rot: lean });
      const rush = grab * (1 - seg(b, 8.6, 9.2));
      kid(g, RIVAL, within(b, 5.3, 6.2) ? "attack" : "idle", 435 - rush * 100, 905, 200, { ...bob(b, 0.5), flip: true, rot: within(b, 5.3, 6.2) ? -0.2 : 0 });
      if (held) {
        // out of the slot to Yomogi's mouth, then across to Rocket's, then back in
        const lift = ease.out(seg(b, 0, 0.6));
        const x = lerp(lerp(270, 214, lift), 262, grab);
        const y = lerp(lerp(840, 800, lift), 800, grab);
        const rot = lerp(lerp(0, -Math.PI / 2, lift), Math.PI / 2, grab);
        cassette(g, lerp(x, 270, back), lerp(y, 836, back), { scale: 0.8, rot: lerp(rot, 0, back) });
        for (const at of [1, 2]) breath(g, 150, 800, 1, seg(b, at, at + 0.8));
        breath(g, 320, 800, -1, seg(b, 5.4, 6.5), 2.4);
        // …and what came with it
        const p = seg(b, 5.4, 6.3);
        if (p > 0 && p < 1) for (let i = 0; i < 6; i++) g.oval(300 - p * (140 + i * 22), 790 + (i - 2.5) * 14 * p + 40 * p * p, 6, 8, "#8fd3ff", INK, 2.5);
      }
      say(g, T.fwoo, 120, 700, b, 0.8, 3.8, { size: 28 });
      say(g, T.spit, 120, 700, b, 6.5, 9.2, { size: 28 });
    });
    g.telop(T.breath, W / 2, 196, 52, { scale: slam(b, 0.2) });
    if (b >= 10.2) g.chip(T.noEffect, W / 2, 640, { size: 24, align: "center", fill: "#fff3c4", scale: pop(b, 10.2, 0.3) });
  },
};

const praying = {
  id: "pray", beats: 12, label: "l3",
  draw(g, s) {
    const { b, T } = s;
    const beam = Math.min(seg(b, 6.4, 6.9), 1 - seg(b, 8.5, 8.9));
    const lit = b >= 9.1;
    const bow = (at) => Math.sin(Math.PI * seg(b, at, at + 1.3));
    const given = ease.out(seg(b, 3.6, 4.1)) * (1 - ease.inOut(seg(b, 10, 10.6))); // the sweet: put down, and taken back
    shaken(g, jolt(b, 9.15, 8), Math.floor(s.t * 30), () => {
      den(g, { screen: lit ? stripes("pink", s.t) : off(), knob: seg(b, 9, 9.1) });
      if (beam > 0) {
        g.c.save();
        g.c.globalAlpha = 0.5 * beam;
        g.path([[232, 0], [308, 0], [372, 860], [168, 860]]);
        g.paint("#fff6c9", null, 0);
        g.c.restore();
        for (let i = 0; i < 6; i++) g.star(200 + rnd(i) * 140, 620 + rnd(i + 3) * 200 - frac(s.t + i / 6) * 60, 9, "#fff3a8", { scale: beam, rot: s.t * 2 + i });
      }
      const up = within(b, 6.6, 9.1);
      kid(g, HOST, lit ? "hurt" : up ? "win" : "idle", 105, 905, 200, { ...(lit ? {} : bob(b, 0, 0.03)), rot: bow(2.4) * 0.32 });
      kid(g, RIVAL, lit ? "hurt" : up ? "win" : "idle", 435, 905, 200, { ...(lit ? {} : bob(b, 0.5, 0.03)), flip: true, rot: -bow(2.6) * 0.32 });
      for (const at of [1.4, 1.9]) clapMark(g, 178, 792, seg(b, at, at + 0.45));
      if (within(b, 1.4, 2.6)) g.chip(T.clap, 196, 742, { size: 22, align: "center", fill: "#ffd9e2", scale: pop(b, 1.4, 0.25) });
      if (b >= 3.4) sweet(g, lerp(392, 270, given), lerp(842, 930, given), given * 0.2);
      say(g, T.please, 115, 700, b, 0.3, 2.4);
      say(g, T.wish, 420, 700, b, 4.1, 6.5, { side: -0.3 });
      say(g, T.giveBack, 420, 700, b, 10.2, 12, { side: -0.3 });
    });
    g.telop(T.pray, W / 2, 196, 52, { scale: slam(b, 0.2) });
    if (within(b, 5.1, 6.6)) g.chip(T.third, 396, 548, { size: 22, align: "center", fill: "#fff3c4", scale: pop(b, 5.1, 0.3) });
  },
};

const TILT = 0.1; // radians: about two millimetres at the top of a cassette

const tilting = {
  id: "tilt", beats: 10, label: "l4",
  draw(g, s) {
    const { b, T } = s;
    const going = ease.inOut(seg(b, 0.3, 2.2));
    const lit = b >= 3.6;
    const hush = b >= 5.8;
    shaken(g, jolt(b, 3.6, 12), Math.floor(s.t * 30), () => {
      closeUp(g, s, lit ? title(T, s.t) : off(), { a: "#d9f0ff", b: "#c5e6ff" });
      machine(g, W / 2, 742, 1.6, { knob: seg(b, 3.4, 3.5), cass: { up: lerp(0.5, 0.04, going), rot: TILT * going } });
      if (b >= 2.2) {
        g.chip(T.mm, 404, 430, { size: 24, align: "center", fill: "#fff3c4", scale: pop(b, 2.2, 0.3) });
        g.line(372, 462, 340, 506, "#e23d3d", 5);
        g.path([[340, 506], [342, 488], [356, 500]]);
        g.paint("#e23d3d", "#e23d3d", 3);
      }
      const glad = lit && !hush;
      kid(g, HOST, glad ? "win" : "idle", 100, 945 - (glad ? hop(b * 2) * 12 : 0), 180, hush ? {} : bob(b));
      kid(g, RIVAL, glad ? "win" : "idle", 440, 945 - (glad ? hop(b * 2, 0.5) * 12 : 0), 180, { ...(hush ? {} : bob(b, 0.5)), flip: true });
      if (within(b, 0.3, 2.2)) sweat(g, 150, 790, b, 0.8);
      if (hush) sweat(g, 400, 790, b * 0.5, 0.8);
      say(g, T.still, 120, 772, b, 6, 10, { size: 30 });
    });
    g.telop(T.tilt, W / 2, 196, 46, { scale: slam(b, 0.2) });
    if (lit) g.flash(0.7 * (1 - seg(b, 3.6, 4)));
  },
};

const CREAK = 5;

const lastBoss = {
  id: "boss", beats: 10, label: "l5",
  draw(g, s) {
    const { b, T } = s;
    shaken(g, jolt(b, CREAK, 5), Math.floor(s.t * 30), () => {
      room(g, { wall: "#f6e7c8", floor: "#cdd6a0", floorY: 700 });
      for (let i = 0; i < 4; i++) g.line(i * 180, 700, i * 250 - 110, H, "rgba(90,58,44,0.22)", 3);
      g.rr(40, 628, 460, 72, 8, "#c98a5a", INK, 5);
      tvSet(g, 270, 300, 400, fight(b < CREAK ? b : CREAK + (b - CREAK) * 0.5, lerp(0.9, 0.2, seg(b, 0, 10))));
      // seen from behind, not moving: only the leads to their pads and the sweat
      g.line(250, 800, 190, 840, INK, 4);
      g.line(290, 800, 350, 840, INK, 4);
      machine(g, 270, 812, 0.55, { knob: 1, cass: { rot: TILT, up: 0.04 } });
      kid(g, HOST, "back-idle", 140, 950, 240);
      kid(g, RIVAL, "back-idle", 400, 950, 240);
      if (b >= CREAK) {
        sweat(g, 140, 730, b * 0.6);
        sweat(g, 400, 730, b * 0.6 + 0.4);
      }
      if (within(b, CREAK, CREAK + 1.6)) g.chip(T.creak, 270, 900, { size: 24, align: "center", fill: "#fffdf6", scale: pop(b, CREAK, 0.25) });
      say(g, T.lastBoss, 400, 716, b, 0.5, 3.4, { side: -0.3, size: 28 });
      say(g, T.noBreath, 150, 716, b, 6.4, 10, { size: 28 });
    });
    g.telop(T.boss, W / 2, 190, 50, { scale: slam(b, 0.2) });
  },
};

const BONK = 8;

const vacuum = {
  id: "vacuum", beats: 11, label: "l6",
  draw(g, s) {
    const { b, T } = s;
    const hit = b >= BONK;
    const x = hit ? 392 + 30 * ease.out(seg(b, BONK, BONK + 0.6)) : lerp(640, 392, seg(b, 0.8, BONK));
    const dive = ease.inOut(seg(b, 5.5, BONK));
    const slow = within(b, 5.5, BONK);
    shaken(g, jolt(b, BONK, 22), Math.floor(s.t * 30), () => {
      den(g, { screen: hit ? frozen() : fight(b * (slow ? 0.4 : 1), 0.12), knob: 1, cass: { rot: hit ? -0.06 : TILT, up: hit ? 0.16 : 0.04 }, nudge: hit ? -10 : 0 });
      kid(g, RIVAL, b < 1 ? "idle" : "hurt", 440, 905, 200, { flip: true });
      kid(g, HOST, dive > 0 ? "attack" : "idle", lerp(105, 190, dive), 905 - Math.sin(Math.PI * dive) * 40, 200, { rot: dive * 1.1 });
      nozzle(g, x, 892);
      if (hit && b < BONK + 1) {
        const p = seg(b, BONK, BONK + 1);
        g.star(346, 852, 30, "#fff3a8", { scale: lerp(0.6, 1.6, ease.out(p)) * (1 - p * 0.4), rot: p * 2 });
      }
      g.bubble(T.cleaning, 440, 610, { size: 26, scale: within(b, 0.3, 3) ? pop(b, 0.3, 0.3) : 0, max: 280, side: -0.4, fill: "#fff3f6" });
      if (within(b, 0.3, 3)) g.chip(T.mom, W - 14, 608, { size: 18, align: "right", fill: "#ffd9e2", scale: pop(b, 0.3, 0.3) });
      say(g, T.wait, 130, 700, b, 2.8, 6.4, { size: 28 });
    });
    if (slow) g.letterbox(70);
    g.telop(T.vac, W / 2, 196, 52, { scale: slam(b, 0.2) });
    if (hit) {
      g.flash(0.7 * (1 - seg(b, BONK, BONK + 0.3)));
      g.telop(T.bonk, W / 2, 650, 80, { fill: "#fff", scale: slam(b, BONK + 0.1, 0.35), rot: -0.05 });
    }
  },
};

/** The television filling the picture, and the two of them under it. */
function bigScreen(g, screen, wall = "#f6e7c8") {
  g.fill(wall);
  g.dots("rgba(255,255,255,0.3)", 44, 5, 0);
  tvSet(g, 270, 246, 470, screen, { ears: false });
}

const freeze = {
  id: "freeze", beats: 8, label: "l6", blink: 0,
  draw(g, s) {
    const { b, T } = s;
    bigScreen(g, frozen());
    kid(g, HOST, "hurt", 130, 950, 230);
    kid(g, RIVAL, "hurt", 410, 950, 230, { flip: true });
    g.grade("mono", 0.75 * seg(b, 0.4, 2.2));
    const shiver = (rnd(Math.floor(s.t * 30)) - 0.5) * 6;
    g.telop(T.beep, W / 2 + shiver, 196, s.lang === "ja" ? 74 : 66, { fill: "#ff6b6b", scale: slam(b, 0.1, 0.3) });
    say(g, T.lastBoss2, 410, 712, b, 4.4, 8, { side: -0.3, size: 28 });
  },
};

const lost = {
  id: "save", beats: 11, label: "l7",
  draw(g, s) {
    const { b, T } = s;
    const fallen = b >= 4.8;
    shaken(g, jolt(b, 4.8, 12) + jolt(b, 8, 8), Math.floor(s.t * 30), () => {
      bigScreen(g, b < 0.7 ? off() : saved(T, seg(b, 1, 3.6)), "#e9e1f2");
      kid(g, HOST, b >= 4 ? "hurt" : "idle", 130, 950, 230);
      kid(g, RIVAL, fallen ? "down" : "idle", 410, 950, 230, { flip: true, ...(fallen ? { sy: 0.85 } : {}) });
      say(g, T.hours, 400, 760, b, 5.2, 8, { side: -0.3, size: 28 });
    });
    g.telop(T.save, W / 2, 150, 48, { scale: slam(b, 3.8, 0.4) });
    if (b >= 8) g.telop(T.five, W / 2, 690, 46, { fill: "#fff", scale: slam(b, 8, 0.4), rot: -0.03 });
  },
};

const CARDS = [["r1", "#ffd35c", "#ffbe3d"], ["r2", "#bfe6ff", "#9fd2f5"], ["r3", "#ffd9e2", "#ffc2d1"], ["r4", "#cdeccf", "#aadcb0"]];
const REPLAY = 2.4; // the beat the four tricks begin, one a beat

const again = {
  id: "again", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    const k = Math.floor(b - REPLAY);
    if (b >= REPLAY && k < CARDS.length) {
      // one trick a beat, each on a card of its own
      const [word, a, c2] = CARDS[k];
      const p = b - REPLAY - k;
      shaken(g, 10 * (1 - seg(p, 0, 0.4)) ** 2, Math.floor(s.t * 30), () => {
        g.rays(W / 2, 560, { turn: k, a, b: c2 });
        if (k === 0) switchPanel(g, W / 2, 620, ease.inOut(seg(p, 0.05, 0.35)));
        if (k === 1) {
          cassette(g, 330, 650, { scale: 1.7, rot: Math.PI / 2 });
          breath(g, 250, 650, -1, seg(p, 0.02, 0.95), 3.2);
        }
        if (k === 2) for (const dx of [-60, 60]) clapMark(g, W / 2 + dx, 680, seg(p, 0.02, 0.8));
        if (k === 2) kid(g, HOST, "win", W / 2, 900, 260, { rot: 0.1 });
        if (k === 3) machine(g, W / 2, 760, 1.6, { knob: 1, cass: { up: 0.04, rot: TILT * ease.out(seg(p, 0, 0.4)) } });
        g.telop(T[word], W / 2, 330, 120, { scale: slam(p, 0, 0.3), rot: k % 2 ? 0.04 : -0.04 });
      });
      g.flash(0.6 * (1 - seg(p, 0, 0.25)));
      return;
    }
    const after = b >= REPLAY;
    den(g, { screen: after ? stripes("grey", s.t) : saved(T, 1), knob: 1, cass: { rot: after ? TILT : -0.06, up: after ? 0.04 : 0.16 } });
    const up = b >= 1.4 || after;
    kid(g, HOST, after ? "idle" : up ? "win" : "down", 105, 905 - (up && !after ? hop(b * 2) * 14 : 0), 200, up ? {} : { sy: 0.85 });
    kid(g, RIVAL, after ? "idle" : "down", 435, 905, 200, { flip: true, ...(after ? {} : { sy: 0.85 }) });
    if (!after) g.telop(T.again, W / 2, 210, 64, { scale: slam(b, 1.4, 0.4) });
    else {
      g.flash(0.7 * (1 - seg(b, REPLAY + 4, REPLAY + 4.3)));
      g.chip(T.noEffect2, W / 2, 640, { size: 23, align: "center", fill: "#fff3c4", scale: pop(b, REPLAY + 4.4, 0.3) });
    }
  },
};

const asleep = {
  id: "sleep", beats: 5,
  draw(g, s) {
    const { b, T } = s;
    den(g, { screen: stripes("grey", s.t), knob: 1, cass: { rot: TILT, up: 0.04 }, night: true });
    kid(g, HOST, "down", 110, 915, 200, { sy: 0.86 + 0.03 * Math.sin(s.t * 2) });
    kid(g, RIVAL, "down", 430, 915, 200, { flip: true, sy: 0.86 + 0.03 * Math.sin(s.t * 2 + 1) });
    for (const [x, k] of [[150, 0], [392, 0.5]]) {
      for (let i = 0; i < 3; i++) {
        const p = frac(s.t * 0.5 + k + i / 3);
        g.text("z", x + p * 30, 800 - p * 90, 20 + p * 22, { fill: `rgba(255,253,246,${1 - p})` });
      }
    }
    g.telop(T.know, W / 2, 220, s.lang === "ja" ? 42 : 52, { scale: slam(b, 0.5, 0.4) });
  },
};

// ------------------------------------------------------------------ the sound
// Its own music, at 160 BPM: the tune of the game they are trying to play, in G on square waves, as a machine of
// that age would play it. It never gets far: every time the screen comes up stripes it is cut off by a buzz. The
// prayer is a hush with a bell, the title a fanfare, the last stage a boss tune in E minor, and under the vacuum's
// hum that tune goes quiet. The frozen picture is one stuck note, the lost save a slow march, the sleepers get the
// tune as a music box, and the card ends on G.

const G_SCALE = ["D4", "E4", "F#4", "G4", "A4", "B4", "C5", "D5", "E5", "F#5", "G5", "A5", "B5", "D6"];
const chip = (beats, extra = {}) =>
  band(beats, { chords: ["G", "Em", "C", "D"], drums: "k.h.s.hk", bass: 0.45, bassStyle: "octave", arp: 0.1, arpStyle: "updown", scale: G_SCALE, melody: ["3-57a-75", "5-78a-87", "6-8ac-a8", "97549---"], wave: "p50", lead: 0.26, ...extra });
const bossTune = (beats, extra = {}) =>
  band(beats, { chords: ["Em", "C", "D", "B7"], drums: "kkskkksk", bass: 0.5, bassStyle: "octave", arp: 0.1, arpStyle: "updown", scale: G_SCALE, melody: ["1-5-8-5-", "6-8-a-8-", "7-9-b-9-", "8-9-b-c-"], wave: "p50", lead: 0.26, ...extra });

const CLICK = { voices: [...tone("noise", 3200, 1200, 0.03, 0.6), ...tone("p12", 900, 700, 0.03, 0.3)] };
const SLOW_CLICK = { voices: [...tone("noise", 2200, 900, 0.05, 0.4), ...tone("p12", 600, 480, 0.05, 0.22)] };
const BUZZ = { voices: [...tone("p12", 110, 110, 0.55, 0.26, { env: "hold" }), ...tone("noise", 700, 700, 0.55, 0.16)] };
const FWOO = { voices: tone("noise", 2400, 5200, 0.42, 0.34) };
const BIG_FWOO = { voices: [...tone("noise", 1800, 7000, 0.6, 0.5), ...tone("tri", 240, 120, 0.3, 0.3)] };
const CLAP = { voices: tone("noise", 5200, 3000, 0.04, 0.6) };
const BELL = { voices: ["B5", "D6"].map((n, i) => ({ w: "tri", f: note(n), t: i * 0.02, d: 1.6, v: 0.34, env: "soft" })) };
const CREAKING = { voices: [...tone("p12", 170, 230, 0.35, 0.22), ...tone("noise", 900, 1400, 0.3, 0.1)] };
const HUM = { voices: [...tone("tri", 92, 104, 3.1, 0.5, { env: "hold" }), ...tone("noise", 620, 760, 3.1, 0.2), ...tone("p12", 184, 208, 3.1, 0.08, { env: "hold" })] };
const STUCK = { voices: [...tone("p50", note("B5"), note("B5"), 3.1, 0.2, { env: "hold" }), ...tone("p25", note("C6"), note("C6"), 3.1, 0.1, { env: "hold" }), ...tone("noise", 5000, 5000, 3.1, 0.05)] };
const STAB = (root) => ({ voices: [{ w: "p50", f: note(`${root}5`), t: 0, d: 0.22, v: 0.3 }, { w: "p25", f: note(`${root}4`), t: 0, d: 0.22, v: 0.22 }, { w: "tri", f: note(`${root}2`), t: 0, d: 0.25, v: 0.6 }] });

const MUSIC = {
  open: () => [
    ...band(3, { chords: ["G", "D"], drums: "........", bass: 0.25, bassStyle: "root", arp: 0.05, arpStyle: "pad", scale: G_SCALE, melody: ["--------"], wave: "soft", lead: 0 }),
    ...shifted(chip(5, { drums: "k.k.s.s.", melody: ["3-57a-75", "a-a-a___"] }), 3),
  ],
  wont: () => chip(2, { drums: "k.h.", melody: ["3-57"] }),
  // a tiptoe while the switch creeps, a roll for Rocket's wind-up, a climb to "this speed", and the title's first notes
  switch: () => [
    ...band(4.5, { chords: ["Em"], drums: "h...h...", bass: 0.3, bassStyle: "root", arp: 0, scale: G_SCALE, melody: ["1---1---", "1---2---"], wave: "p25", lead: 0.2 }),
    ...shifted(band(1.5, { chords: ["D"], drums: "ssss", bass: 0.4, arp: 0.1, scale: G_SCALE, melody: ["789a"], wave: "p50", lead: 0.24 }), 6),
    ...shifted(band(2.2, { chords: ["C", "D"], drums: "k.h.k.h.", bass: 0.4, bassStyle: "walk", arp: 0.08, arpStyle: "pluck", scale: G_SCALE, melody: ["3-5-7-9-"], wave: "p25", lead: 0.22 }), 11),
    ...shifted(chip(1.6, { drums: "k.k.", melody: ["357a"] }), 13.3),
  ],
  breath: () => [
    ...chip(4.2, { drums: "k...s...", bassStyle: "pulse", arpStyle: "pluck", arp: 0.07, melody: ["3---5---", "7-5-3---"], lead: 0.2 }),
    ...shifted(band(1.2, { chords: ["D"], drums: "kkss", bass: 0.4, arp: 0.1, scale: G_SCALE, melody: ["579b"], wave: "p50", lead: 0.24 }), 4.2),
  ],
  pray: () => band(8.8, { chords: ["C", "G", "C", "G"], drums: "........", bass: 0.3, bassStyle: "root", arp: 0.07, arpStyle: "pad", scale: G_SCALE, melody: ["7---8---", "a-------", "8---a---", "c-------"], wave: "soft", lead: 0.22 }),
  // holding its breath, the fanfare, and then the game's tune as quiet as they are
  tilt: (beats) => [
    ...band(3.4, { chords: ["Em", "B7"], drums: "........", bass: 0.3, bassStyle: "root", arp: 0.06, arpStyle: "pluck", scale: G_SCALE, melody: ["1-2-4-5-", "6-7-8---"], wave: "p25", lead: 0.2 }),
    ...shifted(band(2.2, { chords: ["G", "D"], drums: "k.k.s.s.", bass: 0.5, bassStyle: "octave", arp: 0.1, scale: G_SCALE, melody: ["357a_-a-", "d___"], wave: "p50", lead: 0.28 }), 3.6),
    ...shifted(chip(beats - 5.8, { drums: "........", bass: 0.18, arp: 0.04, lead: 0.1 }), 5.8),
  ],
  boss: (beats) => [...bossTune(CREAK), ...shifted(bossTune(beats - CREAK - 1.2, { drums: "k...s...", bass: 0.3, arp: 0.05, lead: 0.14 }), CREAK + 1.2)],
  vacuum: () => bossTune(BONK, { drums: "k...s...", bass: 0.26, arp: 0.05, lead: 0.13 }),
  // a slow march in E minor for an adventure log
  save: (beats) => shifted(band(beats - 0.8, { chords: ["Em", "Am", "B7", "Em"], drums: "t.......", bass: 0.4, bassStyle: "root", arp: 0.06, arpStyle: "pad", scale: G_SCALE, melody: ["1---1-1-", "1---3-2-", "2-1-1-0-", "1-------"], wave: "tri", lead: 0.3 }), 0.8),
  sleep: (beats) => band(beats, { chords: ["G", "C"], drums: "........", bass: 0.22, bassStyle: "root", arp: 0.08, arpStyle: "pluck", scale: G_SCALE, melody: ["a---7---", "8---5---"], wave: "tri", lead: 0.26 }),
  cta: (beats) => [
    ...chip(beats - 1, { chords: ["C", "D", "Em", "D"], melody: ["6-8ac-a8", "7-9bd-b9", "8-abd-ba", "b-b-b___"] }),
    ...shifted([{ w: "p50", f: note("G5"), t: 0, d: 0.7, v: 0.26 }, { w: "p25", f: note("B4"), t: 0, d: 0.7, v: 0.2 }, { w: "tri", f: note("G2"), t: 0, d: 0.8, v: 0.6 }], beats - 1),
  ],
};

const CUES = {
  open: (T) => [[0, "evolved", 0.4], [0.7, { say: T.make, who: "host" }, 0.8], [3, "bighit", 0.7], [4, "bighit", 0.7], [5, "bighit", 0.7], [6, "star", 0.7]],
  wont: () => [[0.9, "plop", 0.6], [1.95, CLICK, 0.8], [2.05, BUZZ, 0.8], [2.3, "bighit", 0.5], [3.4, "huh", 0.5]],
  switch: (T) => [
    [0.5, { say: T.slow, who: "host", slow: true }, 0.7], ...[1.6, 2.4, 3.2, 4].map((at) => [at, "slip", 0.25]), [TRIES[0][1], SLOW_CLICK, 0.8], [TRIES[0][1] + 0.1, BUZZ, 0.7],
    [6, { say: T.more, who: "local" }, 0.9], [6.6, "charge", 0.5], [TRIES[1][1], CLICK, 1], [TRIES[1][1], "bighit", 0.8], [TRIES[1][1] + 0.1, BUZZ, 0.7], [8.6, { say: T.colour, who: "host" }, 0.8],
    [11, { say: T.this, who: "host" }, 0.8], [TRIES[2][1], CLICK, 0.8], [TRIES[2][1] + 0.1, "good", 0.5], [15, BUZZ, 0.8], [15, "error", 0.4], [15.3, { say: T.close, who: "host", slow: true }, 0.8],
  ],
  breath: (T) => [
    [0.1, "toss", 0.4], [1, FWOO, 0.9], [2, FWOO, 0.9], [4.3, "turbo", 0.5], [5.4, BIG_FWOO, 1], [5.5, "plop", 0.5], [5.7, "plop", 0.4], [5.6, "huh", 0.5],
    [6.5, { say: T.spit, who: "host", slow: true }, 0.8], [9.5, "plop", 0.6], [9.85, CLICK, 0.8], [9.95, BUZZ, 0.8], [10.2, "select", 0.4],
  ],
  pray: (T) => [
    [0.3, { say: T.please, who: "host", slow: true }, 0.7], [1.4, CLAP, 0.9], [1.9, CLAP, 0.9], [3.6, "pat", 0.4], [4.1, { say: T.wish, who: "local" }, 0.8], [5.1, "select", 0.4],
    [6.5, BELL, 0.9], [6.6, "candy", 0.4], [9.05, CLICK, 0.8], [9.15, BUZZ, 0.8], [9.2, "error", 0.4], [10, "swish", 0.6], [10.2, { say: T.giveBack, who: "local", slow: true }, 0.8],
  ],
  tilt: (T) => [[2.2, "select", 0.5], [3.45, CLICK, 0.8], [3.6, "evolved", 0.5], [3.6, "bighit", 0.5], [5.8, "shh", 0.7], [6, { say: T.still, who: "host", slow: true }, 0.7]],
  boss: (T) => [
    [0.5, { say: T.lastBoss, who: "local" }, 0.8], ...[1, 2, 3, 4].map((at) => [at, "hit", 0.35]), [CREAK, CREAKING, 1], [CREAK + 0.3, "huh", 0.4],
    [6.4, { say: T.noBreath, who: "host", slow: true }, 0.7], ...[7.2, 8.4, 9.6].map((at) => [at, "hit", 0.2]),
  ],
  vacuum: (T) => [
    [0.3, { say: T.cleaning, who: "mamma" }, 0.8], [0.4, HUM, 0.8], [2.8, { say: T.wait, who: "host" }, 0.9], [5.5, "toss", 0.5],
    [BONK, "thud", 1], [BONK, "hit", 0.9], [BONK + 0.1, "bighit", 0.6],
  ],
  freeze: (T) => [[0, STUCK, 0.9], [4.4, { say: T.lastBoss2, who: "local", slow: true }, 0.6]],
  save: (T) => [
    [0.3, CLICK, 0.8], ...[1, 1.4, 1.8, 2.2, 2.6, 3, 3.4].map((at) => [at, "slip", 0.3]), [3.8, "bad", 0.5], [4.8, "thud", 0.8],
    [5.2, { say: T.hours, who: "local", slow: true }, 0.7], [8, "bighit", 0.6],
  ],
  again: () => [
    [1.4, "hoi", 0.6], [1.4, "bighit", 0.5],
    [REPLAY, CLICK, 1], [REPLAY, STAB("G"), 0.9], [REPLAY + 1, FWOO, 1], [REPLAY + 1, STAB("A"), 0.9], [REPLAY + 2, CLAP, 1], [REPLAY + 2, STAB("B"), 0.9], [REPLAY + 3, "slip", 0.7], [REPLAY + 3, STAB("D"), 0.9],
    [REPLAY + 4, BUZZ, 0.9], [REPLAY + 4.4, "select", 0.4],
  ],
  sleep: () => [[0.5, "night", 0.5]],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, "hello", 0.5]],
};

export const show = makeShow({
  id: "cassette-game",
  host: HOST,
  text: TEXT,
  cast: [RIVAL],
  scenes: [open, wont, switching, blowing, praying, tilting, lastBoss, vacuum, freeze, lost, again, asleep, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("E5"), local: note("C5"), mamma: note("A4") },
  bpm: 160,
});

export { TEXT, TRIES };
