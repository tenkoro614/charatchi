// "PIÑATA: NO MORE CANDY": the preview of a film that does not exist, from Piñata Studios. Told the way every
// action trailer is: a ratings card, a very deep voice reading black cards ("IN A WORLD..."), shots a second long cut
// hard against them, a boom under every card, a training montage, slow motion, critics' stars, the title in metal,
// and one more joke after it. The film: a piñata who was born to be hit has had enough, trains, catches the stick...
// and then sneezes, and the candy comes out anyway. Everything is between a film's black bars; nobody talks to the
// camera; there is no host.
//   node scripts/make-show-video.mjs pinata-trailer ja
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { BEAT, frac, hop, bob, within, shaken, jolt, lunge, sweat, ctaScene, band, shifted, tone, makeShow } from "./trip.js";
import { seq, note } from "../sound.js";

const HERO = "pinata";
const MENTOR = "pyramid";
const BATTER = "panda";
const GUESTS = ["mochi", "balloon", "carnival"];
const TOP = 110; // the picture lies between the bars: y = TOP … FLOOR
const FLOOR = 850;
const GOLD = "#ffd76a";

const TEXT = {
  ja: {
    channel: "ピニャータ えいが", footer: "よ こ く へ ん",
    rateHead: "この よこくは", approved: "すべての もちが\nみて よい よこくです", rateBox: "全", contains: "ふくまれる もの：\nあめ",
    presents: "プレゼンツ",
    inWorld: "この\nせかいでは…", sameWay: "パーティーは\nいつも\nおなじ おわりかた", whack: "パコーン！", yay: "わーい！",
    one: "ひとりの\nピニャータが…", enough: "もう\nうんざりだ。",
    counts: ["1", "2", "2.5"], arms: "（うでが みじかい）", bonk: "ポコ", mentor1: "おまえの なかは\nあまさで いっぱいだ", mentor2: "…ほんとうに\nつまっておる", rattle: "カラ カラ",
    summer: "この なつ", hitsBack: "かれは\nやりかえす。", gasp: "えっ…", birthday: "でも… きょう\nぼくの たんじょうび…",
    but: "だが…", holdIn: "がまん できない\nものも ある。", ah: ["は…", "はっ…", "はっ…！"], nooo: "だめぇぇぇ", achoo: "ハクション！！", cheer: "あめだ〜！",
    notThis: "ちがう！\nそうじゃない！", bitFun: "（…ちょっと たのしい）",
    quote1: "「あめが でるほど\nないた」", by1: "― もちもち しんぶん", quote2: "「ぼう 2ほん\nあげます」", by2: "― めかくしの ひょうろんか",
    title1: "ピニャータ", title2: "もう あめは ださない", soon: "ちかぢか こうかい", rated: "あまさ S きゅう",
    stillOpen: "もう われた？", clink: "カン", lampNote: "（それは でんき スタンド）", from: "「ふうせんの こい」の\nスタジオが おくる",
    ctaLine: "ぼうで たたかず あそべます", next: "つぎの よこくも おたのしみに",
  },
  en: {
    channel: "Piñata Studios", footer: "P R E V I E W",
    rateHead: "THE FOLLOWING PREVIEW", approved: "has been approved for\nALL MOCHI", rateBox: "ALL", contains: "Contains:\ncandy",
    presents: "PRESENTS",
    inWorld: "IN A\nWORLD...", sameWay: "WHERE EVERY\nPARTY ENDS\nTHE SAME WAY", whack: "WHACK!", yay: "YAAAY!",
    one: "ONE\nPIÑATA...", enough: "HAS HAD\nENOUGH.",
    counts: ["1", "2", "2.5"], arms: "(his arms are short)", bonk: "bonk", mentor1: "You are full of\nsweetness, my boy.", mentor2: "...Literally.", rattle: "rattle rattle",
    summer: "THIS\nSUMMER", hitsBack: "HE HITS\nBACK.", gasp: "*gasp*", birthday: "But... it's\nmy birthday.",
    but: "BUT SOME\nTHINGS...", holdIn: "YOU CANNOT\nHOLD IN.", ah: ["ah...", "Ah...", "AH...!"], nooo: "NOOOOOO", achoo: "ACHOO!!", cheer: "CANDYYY!",
    notThis: "NO! Not\nLIKE THIS!", bitFun: "(...it is a LITTLE fun)",
    quote1: "\"I cried\ncandy.\"", by1: "— The Daily Mochi", quote2: "\"Two sticks\nup.\"", by2: "— a blindfolded critic",
    title1: "PIÑATA", title2: "NO MORE CANDY", soon: "COMING SOON", rated: "Rated S for SWEET",
    stillOpen: "Is it open\nyet?", clink: "clink", lampNote: "(that is a floor lamp)", from: "From the studio that brought you\n\"A Balloon in Love\"",
    ctaLine: "No stick needed. Free to play", next: "More previews soon. Probably.",
  },
};

// ------------------------------------------------------------------ props

const SWEET = ["#ff6b8b", "#ffd23f", "#7cb7ff", "#7cc58f", "#c79bff"];

/** One wrapped sweet. */
function candy(g, x, y, rot, i, scale = 1) {
  if (scale <= 0) return;
  const fill = SWEET[i % SWEET.length];
  g.at(x, y, { rot, scale }, () => {
    for (const side of [-1, 1]) {
      g.path([[side * 11, 0], [side * 26, -10], [side * 26, 10]]);
      g.paint(fill, INK, 3);
    }
    g.oval(0, 0, 14, 11, fill, INK, 3);
    g.line(-4, -5, 3, 4, "rgba(255,255,255,0.75)", 3);
  });
}

/** Sweets thrown out of (x, y) `p` seconds ago: up, out, and down again. */
function spill(g, x, y, p, count, seed, power = 1) {
  if (p <= 0) return;
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (rnd(seed + i * 1.7) - 0.5) * 2.7;
    const v = (260 + rnd(seed + i * 3.3) * 520) * power;
    const cx = x + Math.cos(a) * v * p;
    const cy = y + Math.sin(a) * v * p + 620 * p * p;
    if (cy > FLOOR + 30 || cx < -30 || cx > W + 30) continue;
    candy(g, cx, cy, p * (4 + rnd(seed + i) * 8) * (i % 2 ? 1 : -1), i + Math.floor(seed), 0.9 + rnd(seed + i * 5) * 0.5);
  }
}

/** Sweets coming down like rain. */
function shower(g, t, count = 16, alpha = 1) {
  g.c.save();
  g.c.globalAlpha *= alpha;
  for (let i = 0; i < count; i++) {
    const y = TOP - 30 + ((rnd(i + 40) * 800 + t * 300 * (0.6 + rnd(i + 50))) % 800);
    candy(g, 20 + rnd(i * 2.9) * (W - 40) + Math.sin(t * 2 + i) * 12, y, t * 2 + i, i, 0.9);
  }
  g.c.restore();
}

/** The glare a film's lens gives a bright thing. */
function flare(g, x, y, a) {
  if (a <= 0) return;
  const c = g.c;
  c.save();
  c.globalAlpha *= clamp(a) * 0.85;
  g.oval(x, y, 74, 74, "rgba(255,240,190,0.35)", null, 0);
  g.rr(x - 300, y - 3, 600, 6, 3, "rgba(255,246,201,0.9)", null, 0);
  g.rr(x - 2, y - 120, 4, 240, 2, "rgba(255,246,201,0.7)", null, 0);
  g.oval(x, y, 24, 24, "#fff", null, 0);
  for (const [d, r] of [[-0.45, 16], [0.6, 26], [0.95, 12]]) g.oval(x + (W / 2 - x) * 2 * d, y + (480 - y) * 2 * d, r, r, "rgba(150,210,255,0.3)", null, 0);
  c.restore();
}

function stick(g, x, y, rot, len = 170) {
  g.at(x, y, { rot }, () => {
    g.rr(-8, -len, 16, len, 7, "#c9935c", INK, 4);
    for (let i = 1; i < 4; i++) g.line(-7, -len * (i / 4), 7, -len * (i / 4) - 8, "#e8545f", 5);
  });
}

// costumes: they are drawn in the mochi's own 256 × 256 box
const blindfold = (g, { mid, back }) => {
  if (back) return;
  g.path([[mid + 58, 118], [mid + 86, 102], [mid + 82, 136]]);
  g.paint("#e23d4b", INK, 3.5);
  g.rr(mid - 62, 105, 124, 28, 8, "#e23d4b", INK, 4);
};
const partyHat = (fill) => (g, { mid, top }) => {
  g.path([[mid - 24, top + 20], [mid, top - 40], [mid + 24, top + 20]]);
  g.paint(fill, INK, 4);
  g.oval(mid, top - 42, 7, 7, "#fff", INK, 3);
};
const sweatband = (g, { mid, back }) => {
  g.rr(mid - 50, 84, 100, 13, 5, "#e23d4b", INK, 3.5);
  if (!back) g.oval(mid, 90, 4, 4, "#fff", null, 0);
};
const HATS = [partyHat("#7cb7ff"), partyHat("#ffd23f"), partyHat("#ff8fa3")];

/** The party: bunting, balloons on the wall, a table with a cake. `dark` is the same room after everybody went home. */
function partyRoom(g, s, { dark = false } = {}) {
  const c = g.c;
  g.fill(dark ? "#2c2742" : "#ffe6c7");
  c.fillStyle = dark ? "rgba(255,255,255,0.04)" : "rgba(255,150,120,0.14)";
  for (let x = 10; x < W; x += 64) c.fillRect(x, TOP, 30, 600);
  c.fillStyle = dark ? "#3a3355" : "#e9b98a";
  c.fillRect(0, 700, W, H - 700);
  g.line(0, 700, W, 700, INK, 4);
  // bunting
  const sag = (x) => TOP + 34 + Math.sin((x / W) * Math.PI) * 44;
  g.path(Array.from({ length: 19 }, (_, i) => [i * 30, sag(i * 30)]), false);
  g.paint(null, INK, 3);
  for (let i = 0; i < 9; i++) {
    const x = 30 + i * 60;
    g.path([[x - 20, sag(x - 20)], [x + 20, sag(x + 20)], [x, sag(x) + 44]]);
    g.paint(dark ? "#4a4470" : SWEET[i % SWEET.length], INK, 3.5);
  }
  for (const [x, y, i] of [[44, 420, 0], [500, 380, 2]]) {
    g.line(x, y + 46, x + 6, y + 190, INK, 2.5);
    g.oval(x + Math.sin(s.t * 1.5 + i) * 4, y, 36, 46, dark ? "#4a4470" : SWEET[i], INK, 4);
  }
  // the cake
  g.rr(14, 640, 150, 16, 6, dark ? "#4a4470" : "#fffdf6", INK, 4);
  g.rr(44, 588, 90, 54, 10, dark ? "#5b5488" : "#ffd9e2", INK, 4);
  g.rr(44, 588, 90, 16, 8, dark ? "#6a639a" : "#fffdf6", INK, 3.5);
  if (!dark) {
    g.rr(85, 562, 8, 28, 3, "#7cb7ff", INK, 2.5);
    g.oval(89, 552 + Math.sin(s.t * 14) * 2, 6, 10, "#ffb347", INK, 2.5);
  }
}

/** The piñata on its string from the ceiling, its feet `len` below the bar, swung by `rot`. */
function hang(g, x, len, rot, pose, h, how = {}) {
  g.at(x, TOP, { rot }, () => {
    g.line(0, 0, 0, len - h * 0.86, INK, 4);
    g.mochi(HERO, pose, 0, len, h, how);
  });
}

/** A black card with a few very big words, as the deep voice says them. `k` is beats since it came up. */
function card(g, s, words, k, { fill = "#fff", size = 92, big = false } = {}) {
  const c = g.c;
  shaken(g, jolt(k, 0.05, big ? 22 : 12, 0.7), Math.floor(s.t * 30), () => {
    g.fill("#0b0908");
    c.save();
    c.globalAlpha = 0.5;
    for (let i = 0; i < 16; i++) {
      const p = frac(s.t * 0.07 + rnd(i + 3));
      g.oval(rnd(i) * W, lerp(FLOOR, TOP, p), 2 + rnd(i + 9) * 2, 2 + rnd(i + 9) * 2, GOLD, null, 0);
    }
    c.restore();
    const lines = words.split("\n").length;
    const half = (lines * size * 1.22) / 2 + 36;
    const reach = lerp(0, 216, ease.out(seg(k, 0.1, 1.3)));
    for (const y of [480 - half, 480 + half]) g.line(W / 2 - reach, y, W / 2 + reach, y, GOLD, 3);
    g.telop(words, W / 2, 480, size, { fill, rim: fill, edge: "#3a2a22", scale: slam(k, 0.05, 0.3) * (1 + 0.05 * seg(k, 0.3, 4)), max: W - 70 });
  });
  g.flash(0.35 * (1 - seg(k, 0.05, 0.4)));
}

// ------------------------------------------------------------------ the shots (k: beats since the cut)

/** The party as it always goes: a blindfold, a stick, and somebody hanging from the ceiling who knows what comes. */
function shotParty(g, s, k, { hitAt = 99 } = {}) {
  const { T } = s;
  const since = (k - hitAt) * BEAT;
  const hit = k >= hitAt;
  const swing = hit ? Math.sin((k - hitAt) * 2.4) * 0.5 * (1 - seg(k, hitAt, hitAt + 5) * 0.7) : Math.sin(k * 1.3) * 0.06;
  shaken(g, jolt(k, hitAt, 24), Math.floor(s.t * 30), () => {
    partyRoom(g, s);
    GUESTS.forEach((id, i) => {
      const x = [236, 372, 478][i];
      g.mochi(id, hit ? "win" : "idle", x, 716 - (hit ? hop(k * 2, i * 0.3) * 26 : hop(k, i * 0.3) * 6), 120, { wear: HATS[i] });
    });
    hang(g, 356, 480, swing, hit ? (k < hitAt + 2 ? "hurt" : "down") : "idle", 210, hit ? {} : { sx: 1 + Math.sin(s.t * 40) * 0.012 });
    if (!hit) sweat(g, 356, 360, k, 0.8);
    const go = lunge(k, hitAt);
    g.mochi(BATTER, "attack", 120 + go * 70, 820, 250, { ...bob(k, 0, 0.04), wear: blindfold });
    stick(g, 196 + go * 76, 690, lerp(Math.sin(k * 2.2) * 0.5 - 0.3, 1.25, go));
    if (hit) {
      spill(g, 356, 520, since, 26, 11);
      g.star(310, 520, 50, "#fff3a8", { scale: (1 - seg(k, hitAt, hitAt + 0.7)) * 1.5, rot: k });
      g.telop(T.whack, W / 2, 250, 86, { fill: "#ff6b6b", scale: within(k, hitAt, hitAt + 2.2) ? slam(k, hitAt, 0.3) : 0, rot: -0.06 });
      g.bubble(T.yay, 400, 560, { size: 34, scale: pop(k, hitAt + 2.3, 0.3), side: -0.2 });
    }
  });
  if (hit) g.flash(0.8 * (1 - seg(k, hitAt, hitAt + 0.35)));
}

/** Very close: his face, after the party. The plaster and the tear are his own. */
function shotClose(g, s, k, { pose = "hurt", glow = 0 } = {}) {
  const c = g.c;
  g.sky("#1c1a3a", "#4a3f72");
  for (let i = 0; i < 10; i++) {
    const p = frac(s.t * 0.1 + rnd(i + 2));
    g.at(rnd(i + 1) * W, lerp(TOP, FLOOR, p), { rot: s.t + i }, () => g.rr(-7, -4, 14, 8, 2, SWEET[i % 5], null, 0));
  }
  const push = 1 + 0.06 * seg(k, 0, 5);
  g.at(W / 2, 480, { scale: push }, () => g.mochi(HERO, pose, 0, 470, 760, { sx: 1 + Math.sin(s.t * 3) * 0.006 }));
  c.save();
  c.globalAlpha = 0.5;
  g.rr(0, TOP, W, 150, 0, "#0b0908", null, 0);
  c.restore();
  flare(g, 420, 250, glow);
}

function gym(g) {
  const c = g.c;
  g.fill("#59606d");
  c.fillStyle = "rgba(0,0,0,0.12)";
  for (let y = TOP; y < 700; y += 60) c.fillRect(0, y, W, 4);
  for (let i = 0; i < 9; i++) c.fillRect(i * 68, TOP, 4, 600);
  c.fillStyle = "#3d4350";
  c.fillRect(0, 700, W, H - 700);
  g.line(0, 700, W, 700, INK, 4);
  // a punching bag
  g.line(86, TOP, 86, 300, INK, 5);
  g.rr(48, 300, 76, 220, 30, "#c8323c", INK, 4);
  g.rr(48, 380, 76, 14, 0, "#fff3c4", null, 0);
}

/** Push-ups. He gets to two and a half. */
function shotPushups(g, s, k) {
  const { T } = s;
  const n = Math.min(2, Math.floor(k / 1.2));
  const down = n < 2 ? ease.inOut(hop(k / 1.2)) : 0.5 + Math.sin(s.t * 46) * 0.04; // stuck halfway on the third
  gym(g);
  g.oval(290, 806, 150, 16, "rgba(0,0,0,0.25)", null, 0);
  g.mochi(HERO, n < 2 ? "attack" : "hurt", 290, 806, 280, { sy: 1 - down * 0.3, sx: 1 + down * 0.2, wear: sweatband });
  sweat(g, 290, 520 + down * 60, k, 1);
  g.telop(T.counts[n], 392, 300, 112, { fill: GOLD, scale: slam(k, n * 1.2 + 0.05, 0.3) });
  g.chip(T.arms, 170, 452, { size: 22, align: "center", fill: "#fff3c4", scale: pop(k, 2.7, 0.25) });
}

const THROWN = [0.4, 1.3, 2.1, 3]; // when each stick comes; he ducks three

/** Dodging sticks. Three out of four. */
function shotDodge(g, s, k) {
  const { T } = s;
  const hit = k >= 3.35;
  shaken(g, jolt(k, 3.35, 16), Math.floor(s.t * 30), () => {
    gym(g);
    const duck = THROWN.slice(0, 3).reduce((sum, at) => sum + lunge(k, at + 0.3), 0);
    g.mochi(HERO, hit ? "hurt" : "attack", 250 - duck * 26, 806, 260, { sy: 1 - duck * 0.34, sx: 1 + duck * 0.2, rot: hit ? 0.18 : -duck * 0.1, wear: sweatband });
    THROWN.forEach((at, i) => {
      const p = seg(k, at, at + 0.7);
      if (p <= 0 || (i === 3 && p > 0.5)) return;
      stick(g, lerp(W + 60, i === 3 ? 60 : -80, p), [470, 520, 450, 560][i] + Math.sin(p * Math.PI) * -30, k * 9 + i, 120);
    });
    if (hit) {
      const p = (k - 3.35) * BEAT;
      stick(g, 310 + p * 260, 560 - p * 500 + 900 * p * p, k * 6, 120);
      g.star(290, 560, 40, "#fff3a8", { scale: (1 - seg(k, 3.35, 3.9)) * 1.4 });
      candy(g, 250 - p * 150, 640 - p * 300 + 800 * p * p, k * 4, 1, 1.1);
      g.chip(T.bonk, 150, 440, { size: 30, align: "center", scale: pop(k, 3.4, 0.2) });
    }
  });
  g.streaks(31, { count: 9, color: "rgba(255,255,255,0.35)", len: 200, shift: s.t * 1500, top: TOP + 20, bottom: 700 });
}

/** Up the steps at dawn. He leaves a trail. */
function shotSteps(g, s, k, { top = false } = {}) {
  g.sky("#ff9d6e", "#ffe2a8", 700);
  g.oval(404, 404, 70, 70, "#fff6c9", null, 0);
  const step = (i) => [40 + i * 70, 800 - i * 62];
  for (let i = 6; i >= 0; i--) {
    const [x, y] = step(i);
    g.rr(x, y, W - x + 10, FLOOR - y + 20, 0, i % 2 ? "#8d7a8f" : "#7c6a80", INK, 4);
  }
  const at = top ? 6 : Math.min(6, k * 1.9);
  const on = Math.floor(at);
  for (let i = 0; i < on; i++) candy(g, step(i)[0] + 40, step(i)[1] - 10, i, i, 0.8);
  const [x0, y0] = step(on);
  const [x1, y1] = step(Math.min(6, on + 1));
  const p = at - on;
  const arrived = at >= 6;
  g.mochi(HERO, arrived ? "win" : "attack", lerp(x0, x1, p) + 36, lerp(y0, y1, p) - Math.sin(p * Math.PI) * 44 - (arrived ? hop(k * 2) * 18 : 0), 170, { wear: sweatband });
  flare(g, 404, 404, arrived ? 0.5 + 0.5 * Math.sin(s.t * 5) ** 2 : 0.25);
}

/** The mentor, on his rock, at sunset. `said`: 0 nothing yet, 1 the wisdom, 2 "literally". */
function shotMentor(g, s, k, { tapAt = 99 } = {}) {
  const { T } = s;
  const c = g.c;
  const tap = lunge(k, tapAt);
  const rattling = within(k, tapAt, tapAt + 2.6);
  g.sky("#6a3d7c", "#ffb07a", 720);
  g.oval(300, 660, 120, 120, "#ffe2a8", null, 0);
  c.fillStyle = "#4b3458";
  c.fillRect(0, 720, W, H - 720);
  g.path([[-10, 720], [70, 560], [150, 640], [240, 520], [330, 720]]);
  g.paint("#5d416c", INK, 4);
  g.rr(40, 740, 210, 90, 30, "#7a6a7f", INK, 4);
  g.mochi(MENTOR, k >= tapAt - 0.4 ? "attack" : "idle", 146 + tap * 110, 770, 280, { ...bob(k, 0, 0.02), rot: tap * 0.2 });
  g.mochi(HERO, rattling ? "hurt" : "idle", 400 + (rattling ? Math.sin(s.t * 70) * 7 : 0), 820, 220, { ...(rattling ? {} : bob(k, 0.5, 0.03)), wear: sweatband });
  if (rattling) {
    [0, 1].forEach((i) => g.chip(T.rattle, 400 + (i ? 60 : -50), 560 - i * 50, { size: 22, align: "center", fill: "#fff3c4", scale: pop(k, tapAt + 0.1 + i * 0.5, 0.2) }));
    const p = (k - tapAt - 0.6) * BEAT;
    if (p > 0) candy(g, 380 - p * 120, 760 - p * 200 + 900 * p * p > 836 ? 836 : 760 - p * 200 + 900 * p * p, Math.min(p, 0.5) * 9, 3, 1);
  }
}

/** He catches the stick. In slow motion, of course. `k` runs 0…6; it lands at 3. */
function shotCatch(g, s, k) {
  const caught = k >= 3;
  const fall = ease.in(seg(k, 0, 3));
  shaken(g, jolt(k, 3, 20), Math.floor(s.t * 30), () => {
    partyRoom(g, s);
    hang(g, 356, 480, caught ? 0.05 : -0.04 + fall * 0.04, "attack", 210, {});
    g.mochi(BATTER, caught ? "hurt" : "attack", 150 + fall * 50, 820, 250, { wear: blindfold, rot: caught ? -0.08 : fall * 0.1 });
    stick(g, 214 + fall * 50, 700, lerp(-0.9, 1.02, fall) + (caught ? Math.sin(s.t * 60) * 0.03 : 0), 180);
    if (caught) {
      g.star(322, 580, 50, "#fff3a8", { scale: (1 - seg(k, 3, 3.8)) * 1.6, rot: k });
      g.chip("!?", 150, 520, { size: 34, align: "center", fill: "#ffe14d", scale: pop(k, 3.5, 0.2) });
    }
  });
  if (!caught) g.streaks(7, { count: 12, color: "rgba(255,255,255,0.5)", len: 260, shift: s.t * 300, top: TOP + 10, bottom: 780 });
  flare(g, 322, 580, caught ? 1 - seg(k, 3, 5.5) : 0);
  if (caught) g.flash(0.9 * (1 - seg(k, 3, 3.4)));
}

// ------------------------------------------------------------------ the scenes

const rating = {
  id: "rating", beats: 6, chips: false, blink: 0,
  draw(g, s) {
    const { b, T } = s;
    g.fill("#1f7a4a");
    g.rr(34, 236, W - 68, 500, 14, null, "#fff", 5);
    g.text(T.rateHead, W / 2, 300, 28, { fill: "#fff", max: W - 120 });
    g.text(T.approved, W / 2, 398, 36, { fill: "#fff", max: W - 120 });
    g.line(70, 478, W - 70, 478, "#fff", 3);
    g.rr(70, 520, 150, 150, 10, null, "#fff", 5);
    g.text(T.rateBox, 145, 598, 76, { fill: "#fff", max: 124 });
    if (b >= 2.2) g.text(T.contains, 362, 566, 28, { fill: "#fff", max: 250 });
    candy(g, 362, 650, Math.sin(b * 2) * 0.3, 0, 1.5 * pop(b, 2.6, 0.4));
    g.fill(`rgba(11,9,8,${(1 - seg(b, 0, 0.6) + seg(b, 5.4, 6)).toFixed(3)})`);
  },
};

const logo = {
  id: "logo", beats: 4, blink: 0,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const bonk = b >= 2.4;
    g.fill("#0b0908");
    c.save();
    c.globalAlpha = 0.22 * seg(b, 0, 0.8);
    g.path([[W / 2 - 30, TOP], [W / 2 + 30, TOP], [W / 2 + 210, FLOOR], [W / 2 - 210, FLOOR]]);
    g.paint("#fff6c9", null, 0);
    c.restore();
    g.mochi(HERO, bonk ? "down" : "win", W / 2, 640, 250, { sy: bonk ? 1 - 0.12 * (1 - seg(b, 2.4, 2.9)) : 1 });
    const fall = seg(b, 1.9, 2.4);
    if (fall > 0) candy(g, W / 2 + (bonk ? (b - 2.4) * 70 : 0), bonk ? 420 - Math.sin(seg(b, 2.4, 3.4) * Math.PI) * 70 + seg(b, 2.4, 3.4) * 220 : lerp(TOP, 420, ease.in(fall)), b * 5, 1, 1.2);
    g.telop(T.channel, W / 2, 250, 60, { fill: GOLD, rim: GOLD, edge: "#3a2a22", scale: pop(b, 0.3, 0.5) });
    g.text(T.presents, W / 2, 740, 26, { fill: `rgba(255,255,255,${seg(b, 1, 1.6).toFixed(2)})` });
  },
};

const world = {
  id: "world", beats: 16, blink: 0.15,
  draw(g, s) {
    const { b, T } = s;
    if (b < 3) card(g, s, T.inWorld, b);
    else if (b < 8) shotParty(g, s, b - 3);
    else if (b < 10.5) card(g, s, T.sameWay, b - 8, { size: 64 });
    else shotParty(g, s, b - 10.5 + 4, { hitAt: 5 });
  },
};

const one = {
  id: "one", beats: 12, blink: 0.15,
  draw(g, s) {
    const { b, T } = s;
    if (b < 2.5) card(g, s, T.one, b);
    else if (b < 7) shotClose(g, s, b - 2.5, { pose: b < 4.2 ? "down" : "hurt" });
    else if (b < 9.5) card(g, s, T.enough, b - 7, { fill: GOLD, big: true });
    else shotClose(g, s, b - 9.5, { pose: "attack", glow: seg(b, 9.6, 10.6) });
  },
};

const training = {
  id: "training", beats: 22, blink: 0.15,
  draw(g, s) {
    const { b, T } = s;
    if (b < 4) shotPushups(g, s, b);
    else if (b < 8) shotDodge(g, s, b - 4);
    else if (b < 12) shotSteps(g, s, b - 8);
    else {
      const k = b - 12;
      shotMentor(g, s, k, { tapAt: 6.6 });
      g.bubble(T.mentor1, 150, 470, { size: 27, scale: within(k, 0.8, 5.6) ? pop(k, 0.8, 0.3) : 0, max: 300, side: 0.2 });
      g.bubble(T.mentor2, 150, 470, { size: 30, scale: pop(k, 5.8, 0.3), max: 280, side: 0.2 });
    }
    if (b >= 4 && b < 12) g.flash(0.4 * (1 - seg(b % 4, 0, 0.25)), "#000");
  },
};

const summer = {
  id: "summer", beats: 18, blink: 0.15,
  draw(g, s) {
    const { b, T } = s;
    if (b < 2.5) card(g, s, T.summer, b);
    else if (b < 5) card(g, s, T.hitsBack, b - 2.5, { fill: GOLD, big: true });
    else if (b < 11) shotCatch(g, s, b - 5);
    else if (b < 13.5) {
      const k = b - 11;
      partyRoom(g, s);
      GUESTS.forEach((id, i) => {
        const x = 110 + i * 160;
        g.mochi(id, "hurt", x + Math.sin(s.t * 50 + i) * 2, 830, 230, { wear: HATS[i] });
        g.chip(T.gasp, x, 520 - (i % 2) * 54, { size: 26, align: "center", scale: pop(k, 0.15 + i * 0.5, 0.2) });
      });
    } else {
      const k = b - 13.5;
      partyRoom(g, s);
      hang(g, 400, 470, Math.sin(k * 1.1) * 0.04, k < 2.4 ? "attack" : "hurt", 200, {});
      if (k >= 2.4) sweat(g, 400, 350, k, 0.9);
      g.mochi("balloon", "hurt", 170, 830, 280, { wear: HATS[1], sy: 1 - 0.02 * hop(k / 2) });
      g.bubble(T.birthday, 190, 520, { size: 30, scale: pop(k, 0.5, 0.35), max: 300, side: 0.1 });
    }
  },
};

/** The fast part: everything we have seen, a beat each, then half a beat, then a quarter. */
const CUTS = [
  [0, (g, s) => shotPushups(g, s, 0.6)], [1, (g, s) => shotSteps(g, s, 0, { top: true })], [2, (g, s) => shotMentor(g, s, 6.6, { tapAt: 6.6 })], [3, (g, s) => shotCatch(g, s, 3.2)],
  [3.5, (g, s) => shotClose(g, s, 2, { pose: "attack", glow: 1 })], [4, (g, s) => shotDodge(g, s, 1.6)], [4.5, (g, s) => shotParty(g, s, 6, { hitAt: 5 })], [5, (g, s) => shotSteps(g, s, 1.3)],
  [5.25, (g, s) => shotClose(g, s, 0, { pose: "down" })], [5.5, (g, s) => shotCatch(g, s, 1)], [5.75, (g, s) => shotClose(g, s, 4, { pose: "attack", glow: 1 })],
];
const AH = [1, 2, 3];

const sneeze = {
  id: "sneeze", beats: 26, blink: 0.15,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    if (b < 6) {
      const i = CUTS.findLastIndex(([at]) => b >= at);
      CUTS[i][1](g, s);
      g.flash(0.5 * (1 - seg(b, CUTS[i][0], CUTS[i][0] + 0.2)), "#000");
    } else if (b < 8.5) card(g, s, T.but, b - 6);
    else if (b < 11) card(g, s, T.holdIn, b - 8.5, { size: 66 });
    else if (b < 15) {
      // it is coming
      const k = b - 11;
      const n = AH.filter((at) => k >= at).length;
      const puff = n ? 1 + n * 0.035 + 0.03 * (1 - seg(k, AH[n - 1], AH[n - 1] + 0.4)) : 1;
      g.at(W / 2, 760, { sx: puff, sy: puff }, () => g.at(-W / 2, -760, {}, () => shotClose(g, s, k, { pose: n ? "hurt" : "idle" })));
      const drift = seg(k, 0, 1);
      if (k < 1.1) g.at(lerp(330, 276, drift) + Math.sin(k * 8) * 16, lerp(TOP + 20, 560, drift), { rot: k * 3 }, () => g.rr(-9, -5, 18, 10, 3, "#ffd23f", INK, 2.5)); // one piece of confetti, on his nose
      AH.forEach((at, i) => g.chip(T.ah[i], [150, 390, 270][i], [330, 290, 230][i], { size: 26 + i * 8, align: "center", fill: i === 2 ? "#ffe14d" : "#fff", scale: within(k, at, at + (i === 2 ? 1.2 : 0.9)) ? pop(k, at, 0.2) : 0 }));
    } else if (b < 18.5) {
      // everybody, very slowly, tries to stop it
      const k = b - 15;
      partyRoom(g, s);
      hang(g, 356, 480, -0.1 - k * 0.02, "hurt", 210, { sx: 1.1 + k * 0.03, sy: 1.1 + k * 0.03 });
      g.mochi(MENTOR, "hurt", 60 + k * 22, 800 - Math.sin(seg(k, 0, 5) * Math.PI) * 60, 240, { rot: 0.5 });
      g.mochi("balloon", "hurt", 500 - k * 14, 780 - Math.sin(seg(k, 0, 5) * Math.PI) * 40, 170, { rot: -0.4, wear: HATS[1] });
      g.streaks(3, { count: 14, color: "rgba(255,255,255,0.45)", len: 280, shift: s.t * 260, top: TOP + 10, bottom: 800 });
      c.save();
      c.translate(W / 2, 270);
      c.scale(1 + k * 0.06, 1);
      g.telop(T.nooo, 0, 0, 78, { fill: "#fff", scale: slam(k, 0.1, 0.5), max: 440 });
      c.restore();
    } else {
      // and out it all comes
      const k = b - 18.5;
      const glad = k >= 6;
      const cross = within(k, 3.6, 6);
      shaken(g, jolt(k, 0, 30, 1.2), Math.floor(s.t * 30), () => {
        partyRoom(g, s);
        GUESTS.forEach((id, i) => g.mochi(id, "win", [90, 210, 486][i], 826 - hop(k * 2, i * 0.3) * 34, 170, { wear: HATS[i] }));
        g.mochi(BATTER, "win", 316, 836 - hop(k * 2, 0.5) * 20, 150, { wear: blindfold });
        hang(g, 356, 470, Math.sin(k * 2.6) * 0.45 * (1 - seg(k, 0, 4)) + (cross ? Math.sin(s.t * 60) * 0.02 : 0), k < 1.4 ? "hurt" : glad ? "win" : "attack", 220, glad ? bob(k, 0, 0.05) : {});
        spill(g, 356, 500, k * BEAT, 70, 5, 1.25);
        if (k > 1.5) shower(g, s.t, 14, seg(k, 1.5, 2.5));
        g.bubble(T.cheer, 150, 600, { size: 32, scale: within(k, 1.6, 3.6) ? pop(k, 1.6, 0.3) : 0, side: 0.2 });
        g.bubble(T.notThis, 300, 250, { size: 30, scale: cross ? pop(k, 3.6, 0.3) : 0, max: 260, side: 0.3 });
        g.chip(T.bitFun, W / 2, 190, { size: 23, align: "center", fill: "#fff3c4", scale: pop(k, 6.1, 0.3) });
      });
      g.telop(T.achoo, W / 2, 300, 84, { fill: "#ffe14d", scale: k < 1.6 ? slam(k, 0, 0.3) : 0, rot: -0.05 });
      g.flash(1 - seg(k, 0, 0.5));
    }
  },
};

const quotes = {
  id: "quotes", beats: 10, blink: 0.15,
  draw(g, s) {
    const { b, T } = s;
    g.fill("#0b0908");
    if (b < 4) {
      for (let i = 0; i < 5; i++) g.star(W / 2 + (i - 2) * 76, 320, 30, GOLD, { scale: pop(b, 0.1 + i * 0.18, 0.3), rot: 0 });
      g.telop(T.quote1, W / 2, 480, 60, { fill: "#fff", rim: "#fff", edge: "#3a2a22", scale: pop(b, 0.9, 0.3) });
      g.text(T.by1, W / 2, 640, 26, { fill: GOLD, weight: 700 });
    } else if (b < 8) {
      const k = b - 4;
      for (const side of [-1, 1]) stick(g, W / 2 + side * 46, 392, side * 0.16, 130 * pop(k, 0.1 + (side + 1) * 0.12, 0.3));
      g.telop(T.quote2, W / 2, 500, 60, { fill: "#fff", rim: "#fff", edge: "#3a2a22", scale: pop(k, 0.7, 0.3) });
      g.text(T.by2, W / 2, 660, 26, { fill: GOLD, weight: 700 });
    } else {
      // nothing. the title is coming
      const beat = 1 - seg(frac(b), 0, 0.5);
      g.oval(W / 2, 480, 5 + beat * 5, 5 + beat * 5, GOLD, null, 0);
    }
  },
};

/** Letters of metal: light at the top, dark at the bottom, and a line of light going across them. */
function metal(g, str, y, size, scale, sweep) {
  if (scale <= 0) return;
  const c = g.c;
  const lines = [str];
  const fit = g.fit(lines, size, W - 60);
  g.at(W / 2, y, { scale }, () => {
    g.font(fit);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    c.strokeStyle = "#0b0908";
    c.lineWidth = fit * 0.3;
    c.strokeText(str, 0, 0);
    c.strokeStyle = "#7a5a1e";
    c.lineWidth = fit * 0.14;
    c.strokeText(str, 0, 0);
    const grad = c.createLinearGradient(0, -fit / 2, 0, fit / 2);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.45, "#c9d2de");
    grad.addColorStop(0.55, "#6f7c8f");
    grad.addColorStop(1, "#e6ecf3");
    c.fillStyle = grad;
    c.fillText(str, 0, 0);
  });
  flare(g, lerp(-80, W + 80, sweep), y - fit * 0.3, sweep > 0 && sweep < 1 ? 0.9 : 0);
}

const title = {
  id: "title", beats: 14, blink: 0,
  draw(g, s) {
    const { b, T } = s;
    shaken(g, jolt(b, 0.1, 30, 1.2) + jolt(b, 2, 18), Math.floor(s.t * 30), () => {
      g.rays(W / 2, 700, { a: "#3a1016", b: "#190a0d", turn: s.t * 0.15, count: 14 });
      shower(g, s.t * 0.45, 12, 0.5);
      g.mochi(HERO, "attack", W / 2, FLOOR + 6, 330, { sy: 1 + Math.sin(s.t * 3) * 0.01 });
      metal(g, T.title1, 280, s.lang === "ja" ? 104 : 136, slam(b, 0.1, 0.35), seg(b, 3, 5));
      g.telop(T.title2, W / 2, 398, 52, { fill: GOLD, rim: GOLD, edge: "#3a2a22", scale: slam(b, 2, 0.35), max: W - 60 });
      g.text(T.soon, W / 2, 468, 26, { fill: `rgba(255,255,255,${seg(b, 5.6, 6.6).toFixed(2)})`, weight: 700 });
      g.at(110, 610, { scale: pop(b, 8, 0.4), rot: -0.1 }, () => {
        g.rr(-92, -34, 184, 68, 10, "#1f7a4a", "#fff", 4);
        g.text(T.rated, 0, 2, 22, { fill: "#fff", max: 164 });
      });
    });
    g.flash(1 - seg(b, 0.1, 0.6));
  },
};

const SWINGS = [1, 3, 5, 9, 11];

const stinger = {
  id: "stinger", beats: 12, blink: 0,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const go = SWINGS.reduce((sum, at) => sum + lunge(b, at), 0);
    const last = SWINGS.findLast((at) => b >= at) ?? -9;
    const wobble = Math.sin((b - last) * 9) * 0.16 * (1 - seg(b, last, last + 1.6));
    partyRoom(g, s, { dark: true });
    [[60, 3], [250, 0], [470, 4], [410, 2]].forEach(([x, i]) => candy(g, x, 836 - (i % 2) * 20, i, i, 0.9));
    // a floor lamp, the only light left on
    g.at(390, 836, { rot: wobble }, () => {
      c.save();
      c.globalAlpha = 0.16;
      g.path([[-54, -380], [54, -380], [200, 0], [-200, 0]]);
      g.paint("#ffe9a8", null, 0);
      c.restore();
      g.oval(0, 0, 50, 10, "#2e2a33", INK, 4);
      g.line(0, 0, 0, -390, "#2e2a33", 9);
      g.path([[-58, -380], [58, -380], [36, -480], [-36, -480]]);
      g.paint("#ffe9a8", INK, 4);
    });
    g.mochi(BATTER, "attack", 170 + go * 60, 836, 260, { ...bob(b, 0, 0.03), wear: blindfold });
    stick(g, 250 + go * 62, 700, lerp(-0.5 + Math.sin(b * 2) * 0.2, 1.15, go));
    SWINGS.forEach((at, i) => {
      g.star(352, 560, 34, "#fff3a8", { scale: within(b, at, at + 0.6) ? (1 - seg(b, at, at + 0.6)) * 1.3 : 0, rot: b });
      if (within(b, at, at + 1)) g.chip(T.clink, 440, 300 + (i % 2) * 44, { size: 24, align: "center", scale: pop(b, at, 0.15) });
    });
    g.bubble(T.stillOpen, 180, 540, { size: 30, scale: within(b, 5.6, 8.8) ? pop(b, 5.6, 0.3) : 0, max: 240, side: 0.2 });
    g.chip(T.lampNote, W / 2, 190, { size: 22, align: "center", fill: "#fff3c4", scale: within(b, 6.8, 9) ? pop(b, 6.8, 0.3) : 0 });
    if (b >= 9) {
      g.rr(30, 150, W - 60, 110, 10, `rgba(11,9,8,${(0.82 * seg(b, 9, 9.4)).toFixed(2)})`, null, 0);
      g.text(T.from, W / 2, 205, 24, { fill: `rgba(255,255,255,${seg(b, 9, 9.5).toFixed(2)})`, max: W - 90, weight: 700 });
    }
    g.fill(`rgba(11,9,8,${(1 - seg(b, 0, 0.8)).toFixed(3)})`);
  },
};

/** The bars of the film, and what is written in the lower one. */
function finish(g, s, scene) {
  if (scene.id === "cta" || scene.id === "rating") return;
  g.letterbox(TOP, H - FLOOR);
  const frames = String(Math.floor(s.t * 24) % 24).padStart(2, "0");
  g.text(`${s.T.footer}   00:${String(Math.floor(s.t)).padStart(2, "0")}:${frames}`, W / 2, 902, 17, { fill: "rgba(255,255,255,0.5)", weight: 700 });
}

// ------------------------------------------------------------------ the sound

const A1 = note("A1"), A2 = note("A2");
/** A low note that just stays there. */
const drone = (beats, f = A2, v = 0.42) => [{ w: "tri", f, f2: f, t: 0, d: beats * BEAT, v }, { w: "p12", f: f * 2.01, f2: f * 2.01, t: 0, d: beats * BEAT, v: v * 0.12 }];
/** The boom under a card. */
const boom = (at, volume = 1) => [at, { voices: [{ w: "tri", f: 120, f2: 36, t: 0, d: 0.8, v: 0.95 }, { w: "noise", f: 1200, f2: 90, t: 0, d: 0.4, v: 0.5 }, { w: "p50", f: 82, f2: 41, t: 0, d: 0.5, v: 0.25 }] }, volume];
/** Something is about to happen. */
const riser = (at, beats, volume = 0.7) => [at, { voices: [...tone("noise", 700, 8000, beats * BEAT, 0.22), ...tone("p25", 220, 880, beats * BEAT, 0.16)] }, volume];
const voice = (at, say) => [at + 0.1, { say, who: "narrator", slow: true }, 1];
const EPIC = { chords: ["Am", "F", "G", "Em"], drums: "k.hsk.hs", riff: ["0-0-2-0-", "0-0-3-0-", "0-0-4-2-", "0-2-1-0-"], lead: 0.3 };

const MUSIC = {
  rating: () => drone(6, A2, 0.5),
  logo: () => [...drone(4, A1 * 2, 0.3), ...seq("p25", ["A4", "C5", "E5", "A5."], { t: 0.12, step: 0.14, v: 0.26 })],
  world: () => [
    ...drone(3), ...shifted(band(5, { chords: ["C", "G"], drums: "k.h.s.h.", theme: [0, 3] }), 3), ...shifted(drone(2.5), 8),
    ...shifted(band(1, { chords: ["C"], drums: "k.h.k.hs", arp: 0.1 }), 10.5), ...shifted(band(4.5, { chords: ["F", "G", "C"], drums: "k.s.k.sk", riff: ["0-2-4-2-", "0-2-3-2-", "01234321"] }), 11.5),
  ],
  one: () => [
    ...drone(2.5), ...shifted(band(4.5, { chords: ["Am", "Em"], drums: "........", bass: 0.3, arp: 0.05, riff: ["4___3___", "2___0___"], wave: "soft", lead: 0.42 }), 2.5),
    ...shifted(drone(2.5), 7), ...shifted(band(2.5, { chords: ["Am"], drums: "k...k.k.", arp: 0.08, bass: 0.55 }), 9.5),
  ],
  training: () => [
    ...band(12, EPIC),
    ...shifted(band(10, { chords: ["F", "G", "Am"], drums: "k...s...", arp: 0.07, bass: 0.4, riff: ["0---2---", "0---3---", "4_______"], wave: "soft", lead: 0.4 }), 12),
  ],
  summer: () => [
    ...drone(5), ...shifted([{ w: "tri", f: A2, f2: A1, t: 0, d: 3 * BEAT, v: 0.5 }], 5), ...shifted(drone(3, A1 * 2, 0.3), 8),
    ...shifted(band(4.5, { chords: ["Am", "F"], drums: "........", bass: 0.25, arp: 0.04, riff: ["2___1___", "0_______"], wave: "soft", lead: 0.4 }), 13.5),
  ],
  sneeze: () => [
    ...band(6, { chords: ["Am", "E"], drums: "kshskshs", arp: 0.14, riff: ["02420242", "02320232"], lead: 0.3 }), ...shifted(drone(5), 6),
    ...shifted(band(4, { chords: ["Dm", "E"], drums: "k.k.k.k.", arp: 0.1, bass: 0.5 }), 11), ...shifted([{ w: "tri", f: 330, f2: 82, t: 0, d: 3.4 * BEAT, v: 0.45 }], 15),
    ...shifted(band(7.5, { chords: ["C", "Am", "F", "G"], drums: "k.h.s.hk", theme: [0, 1] }), 18.5),
  ],
  quotes: () => drone(8, A2, 0.3),
  title: () => [...shifted(band(13.5, { ...EPIC, chords: ["Am", "F", "G", "Am"], riff: ["0-2-4-2-", "0-2-3-2-", "0-2-4-4-", "4_______"] }), 0.1)],
  stinger: () => band(12, { chords: ["Am", "Dm"], drums: "..h...h.", bass: 0.25, arp: 0.04 }),
};

const CUES = {
  rating: () => [[0.2, "select", 0.5], [2.6, "candy", 0.6]],
  logo: () => [[0.3, "star", 0.6], [2.4, "pon", 0.8], [2.5, "huh", 0.4]],
  world: (T) => [
    boom(0), voice(0, T.inWorld), [3.3, "hello", 0.4], boom(8), voice(8, T.sameWay), riser(10.5, 1),
    [11.5, "hit", 0.9], [11.5, "bighit", 0.9], [11.6, "candy", 0.7], [12, "candy", 0.5], [13.8, { say: T.yay, who: "high" }, 0.8], [13.8, "good", 0.5],
  ],
  one: (T) => [boom(0), voice(0, T.one), [4.2, "bad", 0.35], boom(7, 1.1), voice(7, T.enough), [9.6, "charge", 0.5], [10.4, "star", 0.5]],
  training: (T) => [
    [0.05, "count", 0.6], [1.25, "count", 0.6], [2.45, "error", 0.5], [2.7, "huh", 0.4], boom(4, 0.6), ...THROWN.map((at) => [4 + at, "swish", 0.8]), [7.35, "hit", 0.9], [7.4, "pon", 0.7], [7.5, "candy", 0.5],
    boom(8, 0.6), ...[8, 8.5, 9, 9.5, 10, 10.5].map((at) => [at, "toss", 0.35]), [11.2, "win", 0.5], boom(12, 0.6),
    [12.8, { say: T.mentor1, who: "deep", slow: true }, 0.9], [17.8, { say: T.mentor2, who: "deep", slow: true }, 0.9], [18.6, "pat", 0.7], ...[18.7, 18.95, 19.2, 19.45, 19.7, 20].map((at) => [at, "shake", 0.7]), [19.4, "candy", 0.6], [20.4, "huh", 0.4],
  ],
  summer: (T) => [
    boom(0), voice(0, T.summer), boom(2.5, 1.1), voice(2.5, T.hitsBack), riser(5, 3), [8, "bighit", 1], [8, "block", 0.9], [8.5, "huh", 0.6],
    ...[11.15, 11.65, 12.15].map((at) => [at, "huh", 0.5]), [14, { say: T.birthday, who: "high", slow: true }, 0.9], [15.9, "bad", 0.4],
  ],
  sneeze: (T) => [
    ...CUTS.map(([at]) => boom(at, at < 3.5 ? 0.7 : 0.5)), boom(6), voice(6, T.but), boom(8.5, 1.1), voice(8.5, T.holdIn),
    ...AH.map((at, i) => [11 + at, { say: T.ah[i], who: "host" }, 0.7 + i * 0.1]), riser(12, 3, 0.6), [15.1, { say: T.nooo, who: "deep", slow: true }, 0.9],
    [18.5, "bighit", 1], [18.5, "ko", 0.7], [18.6, { say: T.achoo, who: "host" }, 1], ...[18.7, 19, 19.3, 19.7, 20.2].map((at) => [at, "candy", 0.6]),
    [20.1, { say: T.cheer, who: "high" }, 0.8], [20.2, "good", 0.5], [22.1, { say: T.notThis, who: "host" }, 0.9], [24.6, "yum", 0.5], [24.7, "pon", 0.4],
  ],
  quotes: (T) => [
    ...[0, 1, 2, 3, 4].map((i) => [0.1 + i * 0.18, "select", 0.5]), boom(0.9, 0.7), voice(0.9, T.quote1), [4.1, "block", 0.6], [4.35, "block", 0.6], boom(4.7, 0.7), voice(4.7, T.quote2),
    [8, { voices: tone("tri", 60, 50, 0.16, 0.8) }, 0.9], [9, { voices: tone("tri", 60, 50, 0.16, 0.8) }, 0.9],
  ],
  title: (T) => [
    boom(0.1, 1.2), [0.1, "superfx", 0.6], voice(0.2, T.title1), boom(2, 1.1), voice(2, T.title2), [3, "special", 0.4], [5.6, { say: T.soon, who: "narrator", slow: true }, 0.9], [8, "pon", 0.7], [8.1, "candy", 0.6],
  ],
  stinger: (T) => [
    ...SWINGS.flatMap((at) => [[at - 0.15, "swish", 0.8], [at, "block", 0.9], [at + 0.05, "select", 0.5]]), [5.6, { say: T.stillOpen, who: "staff", slow: true }, 0.9], [6.8, "huh", 0.4], boom(9, 0.5),
  ],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [1.4, "candy", 0.5], [2.4, "hello", 0.5]],
};

export const show = makeShow({
  id: "pinata-trailer",
  host: HERO,
  text: TEXT,
  cast: [MENTOR, BATTER, ...GUESTS],
  scenes: [rating, logo, world, one, training, summer, sneeze, quotes, title, stinger, ctaScene(10)],
  music: MUSIC,
  cues: CUES,
  voices: { narrator: note("D3"), deep: note("G3"), high: note("G5"), host: note("C5") },
  blink: 0.15,
  finish,
  bar: GOLD,
});
