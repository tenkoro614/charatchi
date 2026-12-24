// "Mochi Quest: Monday Morning": an old role-playing game, played from "PRESS START" to the save screen. The quest is
// getting to work on a Monday. Nobody speaks: the game tells you what you did, in windows that type themselves out.
// An alarm clock appears (Fight / Snooze / Run: Snooze, three times, until it evolves), the futon is a dungeon you
// cannot move in, one sock is found (the other is a legend), the coffee costs nearly all the gold, Rocket joins the
// party and has already left for work, the packed train has 9999 HP, and the last boss is the boss, who falls to one
// item: an apology. EXP +1, Monday becomes Tuesday, and the game cannot be quit.
// The hero is Yomogi Mochi, seen from behind in every fight, who only ever says "...".
//   node scripts/make-show-video.mjs monday-quest ja
import { W, H, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { BEAT, frac, hop, bob, within, shaken, jolt, lunge, ctaScene, band, shifted, tone, makeShow } from "./trip.js";
import { seq } from "../sound.js";

const HERO = "mochi";
const BOSS = "cuckoo";
const DARK = "#14122b"; // the inside of every window, and every outline: this game has no cocoa in it
const WHITE = "#fff";
const GOLD = "#ffd23f";

const TEXT = {
  ja: {
    channel: "もちクエスト", cps: 13, hero: "よもぎ",
    logo: "もちクエスト", sub: "〜 月よう日の あさ 〜", press: "PRESS START", file: "ぼうけんのしょ 1", fileInfo: "よもぎ  Lv 1  ねむい",
    fight: "たたかう", snooze: "スヌーズ", run: "にげる", item: "どうぐ", sigh: "ためいき",
    lAlarm: "AM 7:00 じたく", clock: "めざましどけい", angryClock: "おこった めざましどけい", a1: "めざましどけいが あらわれた！", a2: "よもぎは スヌーズを おした。", a3: "よもぎは 10ぷん うしなった。", a4: "…おや？\nめざましどけいの ようすが…",
    a5: "おこった めざましどけいに\nしんか した！", a6: "よもぎは にげだした！", minus: "−10ぷん", evolved: "しんか！",
    lFuton: "ダンジョン「ふとん」", f1: "あたたかい。\nよもぎは うごけない。", comfy: "ぬくぬく", f2: "よもぎは MPを ぜんぶ つかって\nぬけだした！", f3: "ふとんは さびしそうに\nこちらを みている。",
    lSock: "たからばこ", k1: "よもぎは くつした（かたほう）を\nてに いれた！", k2: "もう かたほうは\nでんせつに なっている。", legend: "でんせつの くつした",
    lShop: "コンビニ", p1: "いらっしゃい！\nなにを かう？", goods: ["コーヒー", "やくそう", "でんせつの くつした"], p2: "よもぎは コーヒーを かった！", p3: "よもぎの ゴールドは\n20に なった。",
    p4: "よもぎの HPは\nかわらなかった。", p5: "かわった きが した。", feel: "きのせい",
    lRoad: "かいしゃへの みち", r1: "ロケットが なかまに なった！", r2: "ロケットは パーティを\nはなれた。", r3: "（もう しゅっしゃ している）", party: "パーティ", rocket: "ロケット", office: "かいしゃ",
    lTrain: "AM 8:20 えき", t1: "まんいんでんしゃが あらわれた！", train: "まんいんでんしゃ", t2: "よもぎの こうげき！", t3: "1の ダメージ！", t4: "よもぎは ためいきを ついた。", t5: "なにも おこらなかった。",
    t6: "ぜんいんが ためいきを ついた。", t7: "よもぎは でんしゃに\nのみこまれた。", haa: "はぁ…",
    lBoss: "AM 9:01 かいしゃ", b1: "ラスボス「ぶちょう」が\nあらわれた！", boss: "ぶちょう", b2: "ぶちょう「1ぷん ちこく だね」", b3: "よもぎは こころに\n11の ダメージ！", bag: ["くつした（かたほう）", "おわび"],
    b4: "よもぎは おわびを つかった！", sorry: "もうしわけ\nございません", b5: "かいしんの いちげき！！", b6: "ぶちょうは ゆるして くれた！", b7: "けいけんち ＋1\nゴールド −500（ひるごはん）", b8: "レベルアップ！",
    b9: "月よう日は 火よう日に\nなった。", days: ["月よう日", "火よう日"],
    s1: "つづく…", s2: "（あと 4日）", s3: "セーブ しますか？", yes: "はい", s4: "この ゲームは\nやめられません。",
    ctaLine: "こっちの ゲームは いつでも やめられます", next: "つぎは 火よう日（Lv 2）",
  },
  en: {
    channel: "Mochi Quest", cps: 24, hero: "YOMOGI",
    logo: "MOCHI QUEST", sub: "~ Monday Morning ~", press: "PRESS START", file: "SAVE FILE 1", fileInfo: "YOMOGI  Lv 1  Sleepy",
    fight: "Fight", snooze: "Snooze", run: "Run", item: "Item", sigh: "Sigh",
    lAlarm: "7:00 AM Home", clock: "ALARM CLOCK", angryClock: "ANGRY ALARM CLOCK", a1: "An ALARM CLOCK appeared!", a2: "YOMOGI pressed Snooze.", a3: "YOMOGI lost 10 minutes.", a4: "...Oh?\nSomething is happening\nto ALARM CLOCK...",
    a5: "It evolved into\nANGRY ALARM CLOCK!", a6: "YOMOGI ran away!", minus: "-10 min", evolved: "EVOLVED!",
    lFuton: "Dungeon: THE FUTON", f1: "It is warm.\nYOMOGI cannot move.", comfy: "COMFY", f2: "YOMOGI used ALL its MP\nto get out!", f3: "The futon looks at you.\nIt seems lonely.",
    lSock: "Treasure", k1: "YOMOGI found ONE SOCK!", k2: "The other one\nis a legend.", legend: "Legendary Sock",
    lShop: "Corner shop", p1: "Welcome!\nWhat will you buy?", goods: ["Coffee", "Herb", "Legendary Sock"], p2: "YOMOGI bought a COFFEE!", p3: "YOMOGI's Gold\nfell to 20.",
    p4: "YOMOGI's HP\ndid not change.", p5: "YOMOGI felt like it did.", feel: "Placebo",
    lRoad: "The road to work", r1: "ROCKET joined the party!", r2: "ROCKET left the party.", r3: "(Already at work.)", party: "PARTY", rocket: "ROCKET", office: "WORK",
    lTrain: "8:20 AM Station", t1: "PACKED TRAIN appeared!", train: "PACKED TRAIN", t2: "YOMOGI attacks!", t3: "1 damage!", t4: "YOMOGI used SIGH.", t5: "Nothing happened.",
    t6: "Everybody else\nsighed too.", t7: "YOMOGI was swallowed\nby the train.", haa: "sigh...",
    lBoss: "9:01 AM The office", b1: "Final boss THE BOSS\nappeared!", boss: "THE BOSS", b2: "THE BOSS: \"You are\nONE minute late.\"", b3: "YOMOGI's heart took\n11 damage!", bag: ["One Sock", "Apology"],
    b4: "YOMOGI used APOLOGY!", sorry: "I am\nSO sorry", b5: "A CRITICAL HIT!!", b6: "THE BOSS forgave you!", b7: "EXP +1\nGold -500 (lunch)", b8: "LEVEL UP!",
    b9: "Monday became\nTuesday.", days: ["MONDAY", "TUESDAY"],
    s1: "To be continued...", s2: "(4 more days)", s3: "Save your game?", yes: "Yes", s4: "You cannot quit\nthis game.",
    ctaLine: "THIS game you can quit. Free to play", next: "Next: Tuesday (Lv 2)",
  },
};

// ------------------------------------------------------------------ the game's own furniture

/** A window: dark, with a white double border. */
function win(g, x, y, w, h, fill = DARK) {
  g.rr(x, y, w, h, 6, fill, WHITE, 4);
  g.rr(x + 7, y + 7, w - 14, h - 14, 3, null, WHITE, 2);
}

/** The line of `script` ([[beat, key], …]) that is on at beat b, and how long it has been on. */
function lineAt(script, b) {
  const i = script.findLastIndex(([at]) => b >= at);
  return i < 0 ? null : { key: script[i][1], since: b - script[i][0] };
}

/** The message window along the bottom: the line types itself out, then a mark blinks to say "go on". */
function message(g, s, script) {
  const now = lineAt(script, s.b);
  win(g, 18, 690, 504, 164);
  if (!now) return;
  const lines = String(s.T[now.key]).split("\n");
  const size = g.fit(lines, 29, 452);
  let left = Math.floor(now.since * s.T.cps);
  const done = left >= lines.join("").length;
  lines.forEach((line, i) => {
    const shown = [...line].slice(0, Math.max(0, left)).join("");
    left -= [...line].length;
    if (shown) g.text(shown, 46, 772 + (i - (lines.length - 1) / 2) * size * 1.38, size, { fill: WHITE, align: "left", max: W * 2 });
  });
  if (done && frac(s.t * 2) < 0.6) g.text("▼", 492, 830, 18, { fill: WHITE });
}

/** The blips of a script's letters, for the cues. */
const typing = (T, script) => script.map(([at, key]) => {
  const letters = Math.min(44, [...String(T[key]).replace(/\n/g, "")].length);
  return [at, { voices: Array.from({ length: Math.ceil(letters / 2) }, (_, i) => ({ w: "p12", f: 1175, t: ((i * 2) / T.cps) * BEAT, d: 0.016, v: 0.2 })) }, 0.5];
});

/** The line across the top: who you are and what you have left. */
function status(g, s, { lv = 1, hp = 12, mp = 3, gold = 500, time = "7:00" } = {}) {
  win(g, 14, 146, 512, 56);
  const low = hp <= 3;
  [[s.T.hero, 62, WHITE], [`Lv ${lv}`, 138, WHITE], [`HP ${hp}`, 220, low ? "#ff8a8a" : WHITE], [`MP ${mp}`, 304, mp ? WHITE : "#ff8a8a"], [`${gold}G`, 388, gold < 0 ? "#ff8a8a" : GOLD], [time, 470, "#9fe3ff"]]
    .forEach(([str, x, fill]) => g.text(str, x, 175, 21, { fill, max: 70 }));
}

/** A menu of commands. `cursor` is the line the hand is on; `picked` blinks it; `off` lists the lines that cannot be chosen. */
function menu(g, s, x, y, items, cursor, { scale = 1, picked = false, w = 190, off = [], size = 25 } = {}) {
  if (scale <= 0) return;
  const h = items.length * 44 + 30;
  g.at(x, y, { scale }, () => {
    win(g, 0, 0, w, h);
    items.forEach((label, i) => {
      const on = i === cursor;
      const lit = on && picked && frac(s.t * 8) < 0.5;
      g.text(label, 48, 37 + i * 44, size, { fill: off.includes(i) ? "#6d6a8c" : lit ? GOLD : WHITE, align: "left", max: w - 64 });
      if (on && (picked || frac(s.t * 2.5) < 0.6)) g.text("▶", 28, 37 + i * 44, 20, { fill: lit ? GOLD : WHITE });
    });
  });
}

/** A number knocked out of somebody: it pops, climbs and fades. */
function damage(g, str, x, y, b, at, { size = 56, fill = WHITE, len = 1.8 } = {}) {
  if (!within(b, at, at + len)) return;
  const p = seg(b, at, at + len);
  g.telop(str, x, y - ease.out(p) * 56, size, { fill, rim: fill, edge: DARK, scale: pop(b, at, 0.25), alpha: 1 - seg(p, 0.75, 1), max: 300 });
}

/** A name and a bar of HP over an enemy. */
function foeBar(g, name, x, y, part, hp) {
  win(g, x - 150, y, 300, 62);
  g.text(name, x - 132, y + 22, 20, { fill: WHITE, align: "left", max: 180 });
  g.text(`HP ${hp}`, x + 132, y + 22, 18, { fill: GOLD, align: "right", max: 100 });
  g.rr(x - 132, y + 38, 264, 10, 2, "#3a375c", null, 0);
  g.rr(x - 132, y + 38, Math.max(2, 264 * clamp(part)), 10, 2, part > 0.3 ? "#6fe08a" : "#ff8a8a", null, 0);
}

/** Where a fight happens: bands of sky in steps, the ground, and a pad under each side. */
function arena(g, [sky, band1, ground, pad]) {
  const c = g.c;
  g.fill(sky);
  c.fillStyle = band1;
  for (let i = 0; i < 6; i++) c.fillRect(0, 300 + i * 34, W, 30 - i * 4);
  c.fillStyle = ground;
  c.fillRect(0, 500, W, H - 500);
  c.fillStyle = "rgba(20,18,43,0.12)";
  for (let i = 0; i < 12; i++) c.fillRect(rnd(i + 3) * W, 520 + rnd(i + 30) * 150, 28, 8);
  g.rr(120, 478, 300, 34, 4, pad, DARK, 5);
  g.rr(26, 668, 216, 30, 4, pad, DARK, 5);
}

/** Clouds made of blocks. */
function blockCloud(g, x, y, k = 1, fill = "#fff") {
  const c = g.c;
  c.fillStyle = fill;
  for (const [dx, dy, w, h] of [[0, 0, 96, 24], [16, -20, 56, 24], [40, -36, 24, 20], [-16, 12, 128, 12]]) c.fillRect(x + dx * k, y + dy * k, w * k, h * k);
}

/** The hero in a fight: its back, at the bottom left. */
function heroBack(g, s, { x = 134, pose = "back-idle", rot = 0, shake = 0, alpha = 1 } = {}) {
  g.mochi(HERO, pose, x + (shake ? Math.sin(s.t * 70) * shake : 0), 684, 200, { ...(shake ? {} : bob(s.b, 0, 0.04)), rot, alpha });
}

/** Lines over the picture, as on an old screen. */
function scanlines(g) {
  const c = g.c;
  c.fillStyle = "rgba(10,8,30,0.07)";
  for (let y = 0; y < H; y += 6) c.fillRect(0, y, W, 2);
}

// ------------------------------------------------------------------ props

/** The first monster. `angry` is what three snoozes make of it. */
function alarmClock(g, s, x, y, { angry = false, asleep = false, scale = 1, white = false } = {}) {
  const c = g.c;
  const ring = asleep ? 0 : Math.sin(s.t * 60) * (angry ? 0.12 : 0.07);
  const body = white ? "#fff" : angry ? "#c9283a" : "#e8545f";
  g.at(x, y, { scale, rot: ring }, () => {
    if (angry && !white) for (let i = 0; i < 5; i++) {
      const h = 60 + rnd(i + 2) * 50 + Math.sin(s.t * 16 + i * 2) * 14;
      g.path([[-90 + i * 45 - 22, -150], [-90 + i * 45, -150 - h], [-90 + i * 45 + 22, -150]]);
      g.paint(i % 2 ? "#ffd23f" : "#ff8a3b", DARK, 4);
    }
    for (const side of [-1, 1]) {
      g.line(side * 46, -18, side * 70, 8, DARK, 12);
      g.at(side * 58, -168, { rot: side * 0.5 }, () => g.rr(-34, -18, 68, 36, 16, white ? "#fff" : GOLD, DARK, 5));
    }
    g.rr(-8, -196, 16, 26, 4, DARK, null, 0);
    g.oval(0, -90, 88, 88, body, DARK, 6);
    g.oval(0, -90, 66, 66, white ? "#fff" : "#fffdf6", DARK, 5);
    if (white) return;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.line(Math.sin(a) * 52, -90 - Math.cos(a) * 52, Math.sin(a) * 60, -90 - Math.cos(a) * 60, DARK, 3);
    }
    // its face: the eyes are where the hands would be
    for (const side of [-1, 1]) {
      if (asleep) g.line(side * 24 - 12, -100, side * 24 + 12, -100, DARK, 5);
      else g.oval(side * 24, -100, 8, angry ? 6 : 10, DARK, null, 0);
      if (angry) g.line(side * 40, -128, side * 10, -114, DARK, 7);
    }
    if (angry) {
      g.path([[-26, -58], [-13, -72], [0, -58], [13, -72], [26, -58]], false);
      g.paint(null, DARK, 5);
    } else if (asleep) g.oval(0, -64, 7, 5, DARK, null, 0);
    else {
      c.beginPath();
      c.arc(0, -72, 16, 0.15 * Math.PI, 0.85 * Math.PI);
      g.paint(null, DARK, 5);
    }
  });
}

/** One sock. `ghost` is the other one: nobody has seen it. */
function sock(g, x, y, scale = 1, { ghost = false, rot = 0 } = {}) {
  if (scale <= 0) return;
  g.at(x, y, { scale, rot }, () => {
    g.path([[-22, -70], [22, -70], [22, 8], [66, 30], [66, 62], [-22, 62]]);
    g.paint(ghost ? "rgba(255,255,255,0.08)" : "#7cb7ff", ghost ? "#8f8bb8" : DARK, 5);
    if (ghost) return g.text("?", 4, 0, 54, { fill: "#8f8bb8" });
    g.rr(-22, -70, 44, 20, 2, "#fff", DARK, 5);
    g.rr(-22, -30, 44, 12, 0, "#fff", null, 0);
    g.rr(-22, -6, 44, 12, 0, "#fff", null, 0);
  });
}

/** A paper cup of coffee, standing on (x, y). */
function coffee(g, x, y, scale = 1, steam = -1) {
  if (scale <= 0) return;
  g.at(x, y, { scale }, () => {
    g.path([[-26, -76], [26, -76], [20, 0], [-20, 0]]);
    g.paint("#fffdf6", DARK, 5);
    g.rr(-30, -88, 60, 16, 4, "#8a5a3c", DARK, 5);
    g.rr(-22, -52, 44, 26, 2, "#8a5a3c", null, 0);
    if (steam >= 0) for (const [dx, k] of [[-8, 0], [10, 0.5]]) {
      const p = frac(steam * 0.9 + k);
      g.rr(dx - 5 + Math.sin(p * 6) * 5, -108 - p * 40, 10, 10, 2, `rgba(255,255,255,${(0.8 * (1 - p)).toFixed(2)})`, null, 0);
    }
  });
}

/** The train, front on, with everybody already in it. `sigh` is beats since they all sighed (or -1). */
function packedTrain(g, s, x, y, { sigh = -1, open = 0 } = {}) {
  const c = g.c;
  const T = s.T;
  g.at(x, y, { scale: 0.88 }, () => {
    g.rr(-200, -300, 400, 300, 22, "#c9d3dd", DARK, 6);
    g.rr(-200, -132, 400, 38, 0, "#4fae6a", DARK, 4);
    g.text(T.office, 0, -112, 26, { fill: WHITE, max: 300 });
    // three windows, and what is pressed against them
    [-128, 0, 128].forEach((wx, i) => {
      g.rr(wx - 54, -270, 108, 124, 8, "#dff1ff", DARK, 5);
      c.save();
      c.beginPath();
      c.rect(wx - 51, -267, 102, 118);
      c.clip();
      [["panda", -26, 0.2], ["mochi", 22, -0.25], ["rocket", -4, 0.05]].forEach(([id, dx, rot], k) => {
        g.mochi(id, "hurt", wx + dx + Math.sin(s.t * 3 + i + k) * 2, -116 + k * 26 - (k === 2 ? 40 : 0), 118, { rot: rot + (i - 1) * 0.1, sx: 1.12, sy: 0.9 });
      });
      c.restore();
    });
    for (const side of [-1, 1]) g.oval(side * 150, -62, 20, 20, "#fff6c9", DARK, 5);
    // the door that takes the hero in
    if (open > 0) g.rr(-40 * open, -96, 80 * open, 96, 4, "#2a2748", DARK, 5);
    g.rr(-214, -8, 428, 22, 6, "#59606d", DARK, 5);
  });
  if (sigh >= 0) for (let i = 0; i < 7; i++) {
    const at = i * 0.22;
    if (sigh < at) continue;
    const p = seg(sigh, at, at + 2.2);
    const px = x - 150 + ((i * 3) % 7) * 50;
    const py = y - 150 + rnd(i + 12) * 70 - p * 90;
    g.puff(px, py, 30 + p * 12, 1 - p);
    if (p < 0.75) g.text(T.haa, px, py - 2, 19, { fill: DARK, max: 70 });
  }
}

/** Grass in squares, a path across it, and a tree or two, all sliding by as the hero walks. */
function overworld(g, s, speed = 60) {
  const c = g.c;
  const slide = (s.t * speed) % 120;
  g.fill("#79c96a");
  c.fillStyle = "#6bbb5d";
  for (let y = 0; y < 14; y++) for (let x = -1; x < 6; x++) if ((x + y) % 2) c.fillRect(x * 120 - slide + (y % 2 ? 60 : 0), 210 + y * 60, 60, 60);
  c.fillStyle = "#8fd0ff";
  c.fillRect(0, 0, W, 330);
  blockCloud(g, 60 + ((s.t * 8) % 60), 262, 0.8);
  blockCloud(g, 360, 240, 0.6);
  // the company, far off, like a castle
  g.rr(388, 218, 96, 114, 0, "#9aa5b3", DARK, 5);
  for (let i = 0; i < 6; i++) g.rr(402 + (i % 2) * 40, 232 + Math.floor(i / 2) * 32, 26, 18, 0, "#fff6c9", DARK, 3);
  g.line(436, 218, 436, 176, DARK, 5);
  g.path([[436, 176], [476, 188], [436, 200]]);
  g.paint("#e8545f", DARK, 4);
  c.fillStyle = DARK;
  c.fillRect(0, 328, W, 5);
  c.fillStyle = "#e9d7a8";
  c.fillRect(0, 590, W, 96);
  c.fillStyle = "rgba(20,18,43,0.14)";
  for (let i = 0; i < 6; i++) c.fillRect(((i * 110 - s.t * speed) % 660 + 660) % 660 - 60, 612 + (i % 2) * 40, 34, 8);
  for (let i = 0; i < 4; i++) {
    const x = ((i * 190 - s.t * speed) % 760 + 760) % 760 - 110;
    const y = i % 2 ? 560 : 470;
    g.rr(x - 9, y - 30, 18, 34, 0, "#8a5a3c", DARK, 4);
    g.rr(x - 34, y - 86, 68, 60, 4, "#3f9a55", DARK, 5);
    g.rr(x - 20, y - 106, 40, 26, 4, "#3f9a55", DARK, 5);
  }
}

// ------------------------------------------------------------------ the scenes

const title = {
  id: "title", beats: 10,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const chosen = b >= 8.4;
    g.sky("#1b1a4a", "#5a3f8f");
    for (let i = 0; i < 26; i++) if (frac(s.t * 0.7 + rnd(i)) < 0.8) g.rr(rnd(i + 1) * W, 150 + rnd(i + 40) * 330, 5, 5, 0, "#fff", null, 0);
    // mountains in steps, and the company on top of the far one
    c.fillStyle = "#3a2f6e";
    for (let i = 0; i < 9; i++) c.fillRect(i * 30, 600 - i * 22, 270 - i * 30, 22);
    c.fillStyle = "#2c2458";
    for (let i = 0; i < 8; i++) c.fillRect(250 + i * 22, 620 - i * 26, 300 - i * 22, 26);
    g.rr(446, 372, 62, 66, 0, "#14122b", null, 0);
    for (let i = 0; i < 4; i++) g.rr(456 + (i % 2) * 26, 382 + Math.floor(i / 2) * 26, 14, 12, 0, frac(s.t + i * 0.3) < 0.7 ? GOLD : "#14122b", null, 0);
    c.fillStyle = "#231d49";
    c.fillRect(0, 620, W, H - 620);
    g.mochi(HERO, "back-idle", 150, 668, 150, { ...bob(b, 0, 0.04) });
    g.telop(T.logo, W / 2, 262, s.lang === "ja" ? 84 : 76, { fill: GOLD, rim: WHITE, edge: DARK, scale: slam(b, 0.4, 0.5) });
    g.text(T.sub, W / 2, 346, 30, { fill: "#cfe6ff", max: 440 });
    if (b < 5 && frac(b / 1) < 0.6) g.text(T.press, W / 2, 742, 34, { fill: WHITE });
    if (b >= 5) g.at(W / 2, 748, { scale: pop(b, 5, 0.35) }, () => {
      win(g, -210, -66, 420, 132);
      g.text(T.file, -150, -28, 22, { fill: "#9fe3ff", align: "left", max: 330 });
      const lit = chosen && frac(s.t * 8) < 0.5;
      g.text(T.fileInfo, -150, 22, 27, { fill: lit ? GOLD : WHITE, align: "left", max: 340 });
      if (chosen || frac(s.t * 2.5) < 0.6) g.text("▶", -178, 22, 22, { fill: lit ? GOLD : WHITE });
    });
    if (b >= 9.2) g.flash(seg(b, 9.2, 10), "#000");
  },
};

const ALARM = [[0.3, "a1"], [4, "a2"], [5.3, "a3"], [7.6, "a2"], [8.5, "a3"], [10.4, "a2"], [11.2, "a3"], [12.6, "a4"], [15, "a5"], [17.7, "a6"]];
const SNOOZE = [[2.5, 3.2, 3.8], [6.8, 7.1, 7.5], [9.8, 10, 10.3]]; // the menu opens, the hand moves, the button is pressed
const LOST = [5.3, 8.5, 11.2];

const alarm = {
  id: "alarm", beats: 20, label: "lAlarm",
  draw(g, s) {
    const { b, T } = s;
    const lost = LOST.filter((at) => b >= at).length;
    const turn = SNOOZE.find(([open, , press]) => within(b, open, press + 0.25));
    const asleep = SNOOZE.some(([, , press], i) => within(b, press, (SNOOZE[i + 1]?.[0] ?? 12.6)));
    const changing = within(b, 12.6, 15);
    const angry = b >= 15 || (changing && frac(b * lerp(1.5, 5, seg(b, 12.6, 15))) < 0.5);
    shaken(g, jolt(b, 0.3, 14) + jolt(b, 15, 22) + (b >= 15 ? 2 : 0), Math.floor(s.t * 30), () => {
      arena(g, ["#ffe9c9", "#ffd9a8", "#d9b98a", "#c9a273"]);
      // the bedroom window, the sun already up
      g.rr(380, 236, 120, 120, 0, "#bfe3ff", DARK, 5);
      g.oval(440, 300, 26, 26, GOLD, null, 0);
      g.line(440, 236, 440, 356, DARK, 4);
      alarmClock(g, s, 270, 484 - hop(b * 2) * (asleep ? 0 : 8), { angry, asleep, scale: pop(b, 0.3, 0.4) * (b >= 15 ? 1.15 : 1), white: changing && frac(b * 6) < 0.25 });
      if (asleep) for (let i = 0; i < 2; i++) {
        const p = frac(s.t * 0.7 + i / 2);
        g.text("z", 356 + p * 40, 330 - p * 60, 22 + p * 18, { fill: `rgba(20,18,43,${(1 - p).toFixed(2)})` });
      }
      foeBar(g, b >= 15 ? T.angryClock : T.clock, 270, 212, 1, b >= 15 ? "???" : 30);
      heroBack(g, s, { x: lerp(134, -160, ease.in(seg(b, 18, 19.2))), pose: b >= 15 && b < 18 ? "back-hurt" : "back-idle", shake: within(b, 15, 17.7) ? 3 : 0 });
      LOST.forEach((at) => damage(g, T.minus, 150, 470, b, at, { size: 40, fill: "#9fe3ff" }));
    });
    if (within(b, 15, 17.6)) g.telop(T.evolved, 356, 610, 60, { fill: "#ff6b6b", rim: WHITE, edge: DARK, scale: slam(b, 15, 0.35), rot: -0.04 });
    if (changing) g.flash(0.25 * hop(b * 3));
    status(g, s, { time: `7:${String(lost * 10).padStart(2, "0")}` });
    message(g, s, ALARM);
    if (turn) menu(g, s, 268, 520, [T.fight, T.snooze, T.run], b < turn[1] ? 0 : 1, { scale: pop(b, turn[0], 0.2), picked: b >= turn[2] });
  },
};

const FUTON = [[0.8, "f1"], [6, "f2"], [9.4, "f3"]];

const futon = {
  id: "futon", beats: 12, label: "lFuton",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const out = b >= 6.6;
    const leap = seg(b, 6.6, 7.6);
    shaken(g, jolt(b, 6.6, 16), Math.floor(s.t * 30), () => {
      // a room of floor tiles, seen from above as dungeons are
      g.fill("#3b345f");
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) g.rr(x * 60, 216 + y * 60, 60, 60, 0, (x + y) % 2 ? "#cfc08f" : "#c4b480", "rgba(20,18,43,0.25)", 2);
      for (let x = 0; x < 9; x++) g.rr(x * 60, 216, 60, 44, 0, "#6d5f9a", DARK, 4);
      g.rr(40, 216, 60, 44, 0, "#2a2748", DARK, 4);
      // the futon: a pillow, a blanket, and whoever is under it
      g.rr(150, 372, 240, 300, 18, "#fffdf6", DARK, 5);
      g.rr(200, 386, 140, 62, 14, "#dfe8ff", DARK, 5);
      if (!out) {
        c.save();
        c.beginPath();
        c.rect(150, 300, 240, 190);
        c.clip();
        g.mochi(HERO, "idle", 270, 566 + Math.sin(b * Math.PI * 0.5) * 3, 200, {});
        c.restore();
      }
      const sag = out ? 0 : Math.sin(b * Math.PI * 0.5) * 4;
      g.rr(150, 486 - sag, 240, 186 + sag, 18, "#8fb7ff", DARK, 5);
      for (let i = 0; i < 6; i++) g.rr(178 + (i % 3) * 72, 520 + Math.floor(i / 3) * 62, 40, 40, 6, "#a9c8ff", null, 0);
      if (b >= 9.4) {
        // the futon has feelings too
        for (const side of [-1, 1]) g.oval(270 + side * 30, 566, 6, 9, DARK, null, 0);
        c.beginPath();
        c.arc(270, 606, 16, 1.15 * Math.PI, 1.85 * Math.PI);
        g.paint(null, DARK, 5);
        g.path([[312, 584], [320, 600], [312, 608], [304, 600]]);
        g.paint("#8fd3ff", DARK, 3);
      }
      if (out) {
        const hx = lerp(270, 96, ease.out(leap));
        g.mochi(HERO, leap < 1 ? "win" : b < 9.4 ? "down" : "back-idle", hx, lerp(566, 660, leap) - Math.sin(leap * Math.PI) * 190, 180, { rot: leap < 1 ? -leap * Math.PI * 2 : 0 });
      } else {
        for (let i = 0; i < 3; i++) {
          const p = frac(s.t * 0.6 + i / 3);
          g.text("z", 332 + p * 50, 372 - p * 70, 20 + p * 20, { fill: `rgba(255,255,255,${(1 - p).toFixed(2)})` });
        }
        g.chip(T.comfy, 270, 330, { size: 24, fill: "#ffb3c7", align: "center", scale: pop(b, 2.4, 0.3) });
      }
      damage(g, "MP −3", 270, 420, b, 6.6, { size: 44, fill: "#9fe3ff" });
    });
    status(g, s, { mp: b >= 6.6 ? 0 : 3, time: b < 6.6 ? "7:30" : "7:45" });
    message(g, s, FUTON);
    if (within(b, 3.6, 6.2)) menu(g, s, 300, 540, [T.fight, T.item, T.run], b < 4.3 ? 0 : b < 5 ? 1 : 2, { scale: pop(b, 3.6, 0.2), off: [0, 1, ...(b < 5.6 ? [2] : [])], picked: b >= 5.6, w: 180 });
  },
};

const SOCK = [[0.8, "k1"], [5, "k2"]];

const found = {
  id: "sock", beats: 10, label: "lSock",
  draw(g, s) {
    const { b, T } = s;
    const up = ease.back(seg(b, 0.6, 1.2));
    g.fill("#231d49");
    g.at(0, 0, { alpha: 0.9 * seg(b, 0.4, 1) * (b < 5 ? 1 : 1 - seg(b, 5, 5.6) * 0.75) }, () => g.rays(W / 2, 420, { a: "#4a3f8f", b: "#2f2766", turn: s.t * 0.5 }));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + s.t;
      if (b >= 1 && b < 5) g.star(W / 2 + Math.cos(a) * 150, 400 + Math.sin(a) * 110, 12, GOLD, { rot: s.t * 3, scale: 0.6 + 0.4 * hop(b, i * 0.2) });
    }
    // the chest it came out of
    g.rr(350, 596, 120, 70, 6, "#b9812a", DARK, 5);
    g.at(350, 596, { rot: -0.5 }, () => g.rr(0, -34, 120, 34, 6, "#d9a03a", DARK, 5));
    g.rr(398, 600, 24, 26, 2, GOLD, DARK, 4);
    g.mochi(HERO, "win", 220, 672, 220, { ...bob(b, 0, 0.05) });
    sock(g, 220, lerp(520, 372, up) - hop(b) * 6, 0.9 * seg(b, 0.6, 0.9), { rot: Math.sin(b * Math.PI) * 0.08 });
    if (b >= 5.6) {
      sock(g, 420, 400, pop(b, 5.6, 0.4), { ghost: true, rot: Math.sin(s.t * 2) * 0.06 });
      g.chip(T.legend, 420, 508, { size: 19, fill: "#3a375c", color: "#cfc9ff", align: "center", scale: pop(b, 6.2, 0.3) });
      for (let i = 0; i < 3; i++) if (frac(s.t * 1.3 + i / 3) < 0.4) g.star(370 + rnd(i + Math.floor(s.t * 1.3)) * 100, 330 + rnd(i + 9 + Math.floor(s.t * 1.3)) * 140, 9, "#cfc9ff");
    }
    status(g, s, { mp: 0, time: "7:50" });
    message(g, s, SOCK);
  },
};

const SHOP = [[0.3, "p1"], [4, "p2"], [7, "p3"], [10, "p4"], [12.8, "p5"]];
const PRICES = ["480G", "8G", "99999G"];

const shop = {
  id: "shop", beats: 16, label: "lShop",
  draw(g, s) {
    const { b, T } = s;
    const gold = Math.round(lerp(500, 20, seg(b, 4.2, 6.6)));
    const felt = b >= 12.8;
    shaken(g, jolt(b, 4, 12) + jolt(b, 7, 8), Math.floor(s.t * 30), () => {
      g.fill("#dff1e6");
      // shelves of things in rows, as a shop in a game has
      for (let row = 0; row < 2; row++) {
        g.rr(20, 300 + row * 76, 216, 12, 0, "#8a5a3c", DARK, 4);
        for (let i = 0; i < 5; i++) g.rr(34 + i * 40, 262 + row * 76, 26, 38, 4, ["#e8545f", "#7cb7ff", GOLD, "#7cc58f", "#ff9bb0"][(i + row * 2) % 5], DARK, 4);
      }
      g.rr(-10, 220, W + 20, 26, 0, "#4fae6a", DARK, 5);
      g.mochi("panda", b < 4 ? "idle" : "win", 390, 520, 200, { ...bob(b, 0, 0.04) });
      g.rr(250, 500, 300, 150, 0, "#b9855a", DARK, 5);
      g.rr(240, 486, 320, 26, 4, "#d9a877", DARK, 5);
      coffee(g, 312, 486, pop(b, 4, 0.3) * (b >= 4.6 ? 0 : 1), s.t);
      heroBack(g, s, { x: 130, pose: felt ? "back-win" : "back-idle" });
      if (b >= 4.6) coffee(g, 224, 640 - hop(b) * 4, 0.9, b < 12 ? s.t : -1);
      if (b >= 4.2 && b < 6.8) damage(g, "−480G", 150, 470, b, 4.2, { size: 46, fill: GOLD, len: 2.4 });
      if (felt) {
        for (let i = 0; i < 5; i++) g.star(70 + rnd(i + 3) * 150, 470 + rnd(i + 8) * 120, 11, GOLD, { rot: s.t * 3 + i, scale: 0.5 + 0.5 * hop(b * 2, i * 0.2) });
        g.chip(T.feel, 134, 446, { size: 22, fill: "#ffb3c7", align: "center", scale: pop(b, 13.6, 0.3) });
      }
      damage(g, "HP +0", 150, 470, b, 10.2, { size: 46, fill: "#6fe08a" });
    });
    status(g, s, { mp: 0, gold, time: "8:05" });
    message(g, s, SHOP);
    if (within(b, 1.4, 4.3)) g.at(22, 430, { scale: pop(b, 1.4, 0.25) }, () => {
      win(g, 0, 0, 330, 162);
      T.goods.forEach((name, i) => {
        const on = i === 0;
        const lit = on && b >= 3.6 && frac(s.t * 8) < 0.5;
        g.text(name, 46, 37 + i * 44, 22, { fill: i === 2 ? "#6d6a8c" : lit ? GOLD : WHITE, align: "left", max: 170 });
        g.text(PRICES[i], 312, 37 + i * 44, 21, { fill: i === 2 ? "#6d6a8c" : GOLD, align: "right", max: 96 });
      });
      if (b >= 3.6 || frac(s.t * 2.5) < 0.6) g.text("▶", 26, 37, 19, { fill: WHITE });
    });
  },
};

const ROAD = [[1.6, "r1"], [5.6, "r2"], [8.4, "r3"]];

const party = {
  id: "party", beats: 12, label: "lRoad",
  draw(g, s) {
    const { b, T } = s;
    const joined = b >= 1.6;
    const left = b >= 5.2;
    const rx = b < 5 ? lerp(-140, 150, ease.out(seg(b, 0.8, 1.6))) : lerp(150, 760, ease.in(seg(b, 5, 5.6)));
    shaken(g, jolt(b, 1.6, 12) + jolt(b, 5.2, 14), Math.floor(s.t * 30), () => {
      overworld(g, s, left ? 26 : 70);
      if (within(b, 0.8, 5.8)) g.mochi("rocket", b < 5 ? "win" : "attack", rx, 660 - hop(b * 2, 0.5) * 12, 190, { ...bob(b, 0.5) });
      if (within(b, 5, 6.6)) g.streaks(3, { count: 9, color: "rgba(255,255,255,0.85)", shift: s.t * 2600, top: 480, bottom: 660 });
      if (left) for (let i = 0; i < 3; i++) g.puff(150 + i * 50 + seg(b, 5.2, 7) * 40, 646 - i * 8, 26 - i * 4, 1 - seg(b, 5.2, 7.4));
      g.mochi(HERO, left && b < 8.4 ? "hurt" : "idle", 330, 664 - hop(b * 2) * (left ? 3 : 12), 190, { ...bob(b, 0, 0.04), flip: left && b < 8.4 });
      if (b >= 8.4) g.bubble("…", 330, 462, { size: 34, scale: pop(b, 9, 0.3) });
      if (within(b, 1.6, 3.4)) for (let i = 0; i < 6; i++) g.star(90 + rnd(i) * 360, 380 + rnd(i + 6) * 140, 12, GOLD, { rot: s.t * 4 + i, scale: pop(b, 1.6 + i * 0.08, 0.3) * (1 - seg(b, 2.8, 3.4)) });
    });
    status(g, s, { mp: 0, gold: 20, time: "8:10" });
    // who is in the party, top right under the status line
    g.at(318, 216, { scale: pop(b, 0.2, 0.3) }, () => {
      win(g, 0, 0, 206, joined ? 104 : 66);
      g.text(T.party, 20, 22, 16, { fill: "#9fe3ff", align: "left", max: 160 });
      g.text(`${T.hero}  Lv 1`, 20, 46, 20, { fill: WHITE, align: "left", max: 170 });
      if (joined) {
        g.text(`${T.rocket}  Lv 99`, 20, 80, 20, { fill: left ? "#6d6a8c" : GOLD, align: "left", max: 170 });
        if (left) g.line(16, 80, 16 + 174 * seg(b, 5.6, 6), 80, "#ff8a8a", 4);
      }
    });
    message(g, s, ROAD);
  },
};

const TRAIN = [[0.3, "t1"], [4, "t2"], [5.4, "t3"], [9.6, "t4"], [12, "t5"], [14.4, "t6"], [17.4, "t7"]];

const train = {
  id: "train", beats: 20, label: "lTrain",
  draw(g, s) {
    const { b, T } = s;
    const hit = lunge(b, 4.8);
    const sighed = b >= 9.9;
    const eaten = seg(b, 17.8, 19.2);
    const arrive = ease.out(seg(b, 0.3, 1.1));
    shaken(g, jolt(b, 0.3, 16) + jolt(b, 4.8, 5) + jolt(b, 14.4, 10), Math.floor(s.t * 30), () => {
      arena(g, ["#cfd8e3", "#b9c4d1", "#8f99a8", "#737d8c"]);
      for (let i = 0; i < 5; i++) g.rr(i * 120 - 10, 250, 16, 250, 0, "#737d8c", null, 0);
      g.rr(0, 500, W, 14, 0, GOLD, DARK, 4);
      packedTrain(g, s, lerp(900, 270, arrive) + (within(b, 4.8, 5.2) ? Math.sin(s.t * 80) * 2 : 0), 500, { sigh: b >= 14.4 ? b - 14.4 : -1, open: seg(b, 17.4, 17.9) - seg(b, 19.3, 19.8) });
      foeBar(g, T.train, 270, 212, 1, b < 4.9 ? 9999 : 9998);
      if (eaten < 1) g.mochi(HERO, hit > 0.05 ? "back-attack" : "back-idle", lerp(134 + hit * 70, 270, ease.in(eaten)), lerp(684 - hit * 60, 500, ease.in(eaten)), lerp(200, 70, eaten), { ...bob(b, 0, 0.04), rot: -eaten * 0.6 });
      damage(g, "1", 330, 400, b, 4.9, { size: 30, len: 2.2 });
      if (sighed) for (let i = 0; i < 2; i++) {
        const p = seg(b, 9.9 + i * 0.3, 12);
        g.puff(190 + i * 30 + p * 40, 560 - p * 50, 22 + p * 12, (1 - p) * (b >= 9.9 + i * 0.3 ? 1 : 0));
      }
      if (within(b, 9.9, 11.6)) g.chip(T.haa, 216, 530, { size: 24, align: "center", scale: pop(b, 9.9, 0.25) });
      if (within(b, 12, 14.2)) g.text("…", 270, 600, 60, { fill: DARK });
    });
    status(g, s, { mp: 0, gold: 20, time: "8:20" });
    message(g, s, TRAIN);
    if (within(b, 2.4, 4.2)) menu(g, s, 268, 520, [T.fight, T.sigh, T.run], 0, { scale: pop(b, 2.4, 0.2), picked: b >= 3.6 });
    if (within(b, 7.4, 9.8)) menu(g, s, 268, 520, [T.fight, T.sigh, T.run], b < 8.4 ? 0 : 1, { scale: pop(b, 7.4, 0.2), picked: b >= 9.2 });
  },
};

const BOSSFIGHT = [[0.3, "b1"], [3.2, "b2"], [5.8, "b3"], [11.2, "b4"], [13.2, "b5"], [15.6, "b6"], [18, "b7"], [21.6, "b8"], [23, "b9"]];

const boss = {
  id: "boss", beats: 26, label: "lBoss",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const won = b >= 15.6;
    const bow = ease.out(seg(b, 11.6, 12.1)) - ease.inOut(seg(b, 14.6, 15.2));
    const crit = b >= 13.2;
    const up = b >= 21.6;
    shaken(g, jolt(b, 0.3, 18) + jolt(b, 5.8, 14) + jolt(b, 13.2, 26, 1.2) + jolt(b, 21.6, 14), Math.floor(s.t * 30), () => {
      arena(g, won ? ["#ffe9c9", "#ffd9a8", "#d9b98a", "#c9a273"] : ["#2a1f4f", "#3b2a6e", "#231d49", "#4a3f8f"]);
      // the office: a window of blinds, a clock at one minute past, and the desk
      g.rr(30, 236, 120, 150, 0, won ? "#bfe3ff" : "#4a3f8f", DARK, 5);
      for (let i = 0; i < 5; i++) g.line(30, 262 + i * 26, 150, 262 + i * 26, DARK, 4);
      g.oval(456, 290, 40, 40, "#fffdf6", DARK, 5);
      g.line(456, 290, 456, 264, DARK, 5);
      g.line(456, 290, 460, 262, "#e8545f", 4);
      if (!won) {
        c.save();
        c.globalAlpha = 0.5 + 0.2 * Math.sin(s.t * 6);
        g.burst(270, 410, 160 + Math.sin(s.t * 8) * 8, { points: 12, fill: "#7a3fd1", rot: s.t * 0.8, depth: 0.7 });
        c.restore();
      }
      const shook = within(b, 13.2, 15.6);
      g.mochi(BOSS, won ? "win" : shook ? "hurt" : within(b, 3.2, 5.6) ? "attack" : "idle", 270 + (shook ? Math.sin(s.t * 80) * 6 : 0), 500, 216 * pop(b, 0.3, 0.4), { ...(shook ? {} : bob(b, 0, 0.03)), wear: "boss" });
      g.rr(150, 468, 240, 40, 4, "#8a5a3c", DARK, 5);
      g.rr(250, 448, 40, 22, 2, "#fffdf6", DARK, 4);
      foeBar(g, T.boss, 270, 212, crit ? 0 : 1, crit ? 0 : 9999);
      if (within(b, 3.2, 5.6)) g.bubble("9:01", 404, 330, { size: 30, scale: pop(b, 3.4, 0.25), side: -0.6 });
      heroBack(g, s, { pose: within(b, 5.8, 8) ? "back-hurt" : won ? "back-win" : "back-idle", rot: bow * 0.5, shake: within(b, 5.8, 7) ? 4 : 0 });
      if (within(b, 11.6, 15)) g.bubble(T.sorry, 150, 470, { size: 24, scale: pop(b, 11.7, 0.25), max: 200, side: 0.2 });
      damage(g, "−11", 150, 470, b, 5.8, { size: 54, fill: "#ff8a8a" });
      damage(g, "9999", 270, 420, b, 13.2, { size: 104, fill: GOLD, len: 2.3 });
      if (won) for (let i = 0; i < 9; i++) g.star(40 + rnd(i) * 460, 250 + rnd(i + 7) * 230, 13, [GOLD, "#ff9bb0", "#9fe3ff"][i % 3], { rot: s.t * 3 + i, scale: 0.5 + 0.5 * hop(b, i * 0.2) });
    });
    if (within(b, 13.2, 14)) g.flash(0.9 * (1 - seg(b, 13.2, 13.8)));
    if (up) {
      g.telop(T.b8, W / 2, 560, 70, { fill: GOLD, rim: WHITE, edge: DARK, scale: slam(b, 21.6, 0.35), rot: -0.03 });
      // the day turns over like a counter
      const flip = seg(b, 23.2, 23.7);
      g.at(W / 2, 640, { sy: Math.max(0.05, Math.abs(1 - flip * 2)), scale: pop(b, 22.2, 0.3) }, () => {
        g.rr(-120, -26, 240, 52, 6, flip < 0.5 ? "#59606d" : "#e8545f", DARK, 5);
        g.text(T.days[flip < 0.5 ? 0 : 1], 0, 2, 28, { fill: WHITE, max: 210 });
      });
    }
    status(g, s, { lv: up ? 2 : 1, hp: b >= 5.8 ? 1 : 12, mp: 0, gold: b >= 18.6 ? -480 : 20, time: "9:01" });
    message(g, s, BOSSFIGHT);
    if (within(b, 8, 9.6)) menu(g, s, 268, 520, [T.fight, T.item, T.run], b < 8.7 ? 0 : 1, { scale: pop(b, 8, 0.2), picked: b >= 9.2 });
    if (within(b, 9.6, 11.3)) menu(g, s, 196, 548, T.bag, b < 10.2 ? 0 : 1, { scale: pop(b, 9.6, 0.2), picked: b >= 10.8, w: 262, size: 22 });
  },
};

const SAVE = [[9, "s4"]];

const save = {
  id: "save", beats: 14,
  draw(g, s) {
    const { b, T } = s;
    g.fill("#0d0b1f");
    for (let i = 0; i < 20; i++) if (frac(s.t * 0.5 + rnd(i)) < 0.7) g.rr(rnd(i + 1) * W, 150 + rnd(i + 40) * 520, 4, 4, 0, "#5a568a", null, 0);
    const shown = [...T.s1].slice(0, Math.floor(seg(b, 0.3, 1.8) * [...T.s1].length + 0.01)).join("");
    if (shown) g.text(shown, W / 2, 290, 54, { fill: WHITE, max: 460 });
    if (b >= 2.6) g.text(T.s2, W / 2, 366, 30, { fill: "#9fe3ff", max: 400 });
    // four days still to go, as hearts not yet spent
    if (b >= 2.6) for (let i = 0; i < 5; i++) g.rr(W / 2 - 118 + i * 50, 410, 36, 36, 4, i === 0 ? "#3a375c" : "#e8545f", WHITE, 3);
    g.mochi(HERO, "back-idle", 78, 672, 140, { ...bob(b, 0, 0.03) });
    if (b >= 11.4) g.bubble("…", 78, 524, { size: 34, scale: pop(b, 11.4, 0.3), side: 0.4 });
    if (within(b, 4.6, 9)) g.at(300, 500, { scale: pop(b, 4.6, 0.25) }, () => {
      win(g, -150, 0, 300, 170);
      g.text(T.s3, 0, 36, 25, { fill: WHITE, max: 280 });
      const at = b < 6 ? 0 : Math.floor((b - 6) * 2) % 2; // the hand looks for the other answer; there is none
      for (let i = 0; i < 2; i++) {
        g.text(T.yes, -60, 86 + i * 44, 27, { fill: b >= 8.4 && i === at && frac(s.t * 8) < 0.5 ? GOLD : WHITE, align: "left", max: 160 });
        if (i === at) g.text("▶", -92, 86 + i * 44, 21, { fill: WHITE });
      }
    });
    if (b >= 9) message(g, s, SAVE);
    else win(g, 18, 690, 504, 164);
  },
};

// ------------------------------------------------------------------ the sound

const jingle = (notes, { step = 0.09, v = 0.34, w = "p50" } = {}) => ({ voices: [...seq(w, notes, { step, v }), ...seq("tri", notes.map((n) => (n === "-" ? n : n.replace(/\d/, (d) => String(Number(d) - 2)))), { step, v: v * 1.4 })] });
const ITEM_GET = ["E5", "G5", "B5", "E6", "-", "D6", "E6."];
const JOIN = ["C5", "E5", "G5", "C6."];
const LEAVE = ["C6", "G5", "E5", "C5."];
const FANFARE = ["G4", "C5", "E5", "G5.", "E5", "G5", "C6.", "-", "A5", "B5", "C6."];
const cursor = (at) => [at, "select", 0.5];
const press = (at) => [at, "send", 0.7];

const BATTLE = { chords: ["Am", "Am", "F", "G"], drums: "k.hsk.hs", arp: 0.12, riff: ["0-02-0-3", "0-02-0-4", "2-24-2-1", "3-34-3-2"] };

const MUSIC = {
  title: () => band(9, { chords: ["C", "G", "Am", "F"], drums: "k..hs..h", arp: 0.12, riff: ["0_2_4___", "0_2_3___", "2_3_4___", "4_3_2_0_"], wave: "p50" }),
  alarm: () => [
    ...band(12.5, BATTLE),
    ...shifted(band(2.4, { chords: ["Dm"], drums: "khkhkhkh", arp: 0.14, bass: 0.4 }), 12.6),
    ...shifted(band(5, { chords: ["Dm", "E"], drums: "kkskkksk", arp: 0.12, riff: ["0-0-2-2-", "4-4-3-3-"], wave: "p25" }), 15),
  ],
  futon: () => [
    ...band(6.5, { chords: ["F", "C"], drums: "........", bass: 0.3, arp: 0.05, riff: ["2___1___", "2___0___"], wave: "soft", lead: 0.4 }),
    ...shifted(band(5.4, { chords: ["Am", "F"], drums: "..h...h.", bass: 0.3, arp: 0.06, riff: ["4_3_2_1_", "3_2_1_0_"], wave: "tri", lead: 0.4 }), 6.6),
  ],
  sock: () => shifted(band(5, { chords: ["Am", "Em"], drums: "........", bass: 0.25, arp: 0.05, riff: ["0___2___", "1___0___"], wave: "soft", lead: 0.4 }), 5),
  shop: () => band(16, { chords: ["C", "F", "G", "C"], drums: "k.s.k.s.", arp: 0.08, riff: ["0-2-4-2-", "4-2-0-2-", "0-2-3-2-", "4-3-2-0-"], wave: "p25" }),
  party: () => [
    ...band(5, { chords: ["C", "Am"], drums: "k.h.s.hk", riff: ["0-2-3-4-", "4-3-2-0-"] }),
    ...shifted(band(6.6, { chords: ["F", "G"], drums: "..h...h.", bass: 0.3, arp: 0.06, riff: ["4___2___", "3___0___"], wave: "tri", lead: 0.4 }), 5.4),
  ],
  train: () => [
    ...band(9.6, { ...BATTLE, chords: ["Dm", "Dm", "Bb", "A"] }),
    ...shifted(band(4.6, { chords: ["Dm"], drums: "........", bass: 0.25, arp: 0.04 }), 9.8),
    ...shifted(band(5.6, { chords: ["Bb", "A"], drums: "k...s...", bass: 0.4, arp: 0.08, riff: ["4_3_2_1_", "3_2_1_0_"], wave: "tri", lead: 0.42 }), 14.4),
  ],
  boss: () => [
    ...band(11.4, { chords: ["Dm", "Dm", "Bb", "A"], drums: "k.kks.kk", arp: 0.13, bass: 0.6, riff: ["0-0-1-0-", "0-0-2-0-", "0-0-1-0-", "2-1-0-0-"], wave: "p25", octave: 0 }),
    ...shifted(band(8, { chords: ["C", "F", "G", "C"], drums: "k.s.k.sk", arp: 0.1, riff: ["0-2-4-2-", "0-2-4-3-"] }), 18),
  ],
  save: () => band(13, { chords: ["Am", "F"], drums: "........", bass: 0.26, arp: 0.045, riff: ["0_______", "2_______"], wave: "soft", lead: 0.36 }),
};

const sighs = (at, n) => Array.from({ length: n }, (_, i) => [at + i * 0.22, { voices: tone("noise", 2400 - i * 150, 600, 0.3, 0.3) }, 0.7]);

const CUES = {
  title: () => [[0.4, "bighit", 0.6], [0.4, "star", 0.6], [5, "open", 0.7], [8.4, "send", 0.8], [8.6, "good", 0.6], [9.2, { voices: tone("p25", 880, 110, 0.3, 0.3) }, 0.6]],
  alarm: (T) => [
    ...typing(T, ALARM), [0.3, "bighit", 0.7], ...[0.4, 1, 1.6, 2.2].map((at) => [at, { voices: [0, 0.06, 0.12].map((t) => ({ w: "p50", f: 1760, t, d: 0.04, v: 0.3 })) }, 0.7]),
    ...SNOOZE.flatMap(([open, move, pushed]) => [[open, "open", 0.5], cursor(move), press(pushed), [pushed + 0.1, "shh", 0.6]]),
    ...LOST.map((at) => [at, "bad", 0.6]), [12.6, "huh", 0.6], [12.6, "charge", 0.6], [15, "bighit", 0.9], [15, "evolved", 0.6], [15.2, "error", 0.5], [18, "swish", 0.9], [18.2, "toss", 0.5],
  ],
  futon: (T) => [
    ...typing(T, FUTON), [0.1, "night", 0.4], [2.4, "pon", 0.5], [3.6, "open", 0.5], cursor(4.3), cursor(5), [4.3, "error", 0.3], [5.6, "send", 0.7], [6.6, "bighit", 0.7], [6.6, "toss", 0.7], [7.6, "pon", 0.6], [9.4, "bad", 0.4],
  ],
  sock: (T) => [...typing(T, SOCK), [0.5, "open", 0.6], [0.8, jingle(ITEM_GET), 0.9], [5.6, "huh", 0.5], [6.2, "star", 0.5]],
  shop: (T) => [
    ...typing(T, SHOP), [0.3, "hello", 0.5], [1.4, "open", 0.5], press(3.6), [4, "pon", 0.7], ...[4.3, 4.6, 4.9, 5.2, 5.5, 5.8, 6.1, 6.4].map((at) => [at, "count", 0.35]), [7, "bad", 0.6],
    [10.2, "tie", 0.6], [12.8, "star", 0.6], [13.6, "pon", 0.5],
  ],
  party: (T) => [
    ...typing(T, ROAD), [0.8, "turbo", 0.6], [1.6, jingle(JOIN), 0.9], [5, "turbo", 0.8], [5.2, "swish", 0.9], [5.6, jingle(LEAVE, { w: "p25" }), 0.8], [8.4, "huh", 0.5], [9, "pon", 0.4],
  ],
  train: (T) => [
    ...typing(T, TRAIN), [0.3, "bighit", 0.8], [0.3, { voices: tone("p25", 392, 392, 0.5, 0.3) }, 0.7], [2.4, "open", 0.5], press(3.6), [4.7, "swish", 0.8], [4.9, "block", 0.9], [5.4, "tie", 0.5],
    [7.4, "open", 0.5], cursor(8.4), press(9.2), ...sighs(9.9, 1), [12, "error", 0.4], ...sighs(14.4, 7), [14.4, "bad", 0.4], [17.5, "open", 0.6], [18.4, "swish", 0.8], [19.2, "pon", 0.7],
  ],
  boss: (T) => [
    ...typing(T, BOSSFIGHT), [0.3, "bighit", 0.9], [0.3, "superfx", 0.5], [3.3, { say: T.b2, who: "boss", slow: true }, 0.8], [5.8, "hit", 0.9], [5.8, "ko", 0.4], [8, "open", 0.5], cursor(8.7), press(9.2), cursor(10.2), press(10.8),
    [11.6, "swish", 0.7], [11.7, { say: T.sorry, who: "high" }, 0.6], [13.2, "bighit", 1], [13.2, "special", 0.8], [13.3, "ko", 0.7], [15.6, "good", 0.6], [16, jingle(FANFARE, { step: 0.1 }), 1],
    ...[18.6, 18.9, 19.2].map((at) => [at, "count", 0.4]), [18.6, "bad", 0.4], [21.6, "bighit", 0.7], [21.6, "evolved", 0.6], [23.4, "pon", 0.7], [23.5, "star", 0.6],
  ],
  save: (T) => [
    ...typing(T, [[0.3, "s1"], ...SAVE]), [2.6, "bad", 0.5], [4.6, "open", 0.6], ...[6, 6.5, 7, 7.5, 8].map(cursor), press(8.4), [9, "error", 0.6], [11.4, "pon", 0.4],
  ],
};

export const show = makeShow({
  id: "monday-quest",
  host: HERO,
  text: TEXT,
  cast: [BOSS, "rocket", "panda"],
  scenes: [title, alarm, futon, found, shop, party, train, boss, save, ctaScene(10)],
  music: MUSIC,
  cues: CUES,
  voices: {},
  blink: 0.5,
  bar: GOLD,
  finish: (g, s, scene) => {
    if (scene.id !== "cta") scanlines(g);
  },
});
