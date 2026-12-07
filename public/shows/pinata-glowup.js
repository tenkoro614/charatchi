// "Pinata Glow Up": a "transition" video, the trend where somebody strikes a pose, covers the lens on the beat, and
// on the drop is HARD cut into a new outfit. Played completely straight by Piñata Mochi in his bedroom, at 128 BPM on
// a steady four-on-the-floor: four bars of build, the drop, then the looks come faster (two bars, one bar, every
// beat), the counter refuses to reach 5/5 (4.1, 4.2, ... 4.99), he covers the lens one last time, and from somewhere
// offscreen comes a "bonk". LOOK 5/5: covered in his own candy. "Best look yet." No blink at the cuts: a flash, a
// whip-pan smear or a spin instead, always on the downbeat.
//   node scripts/make-show-video.mjs pinata-glowup ja
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, within, shaken, jolt, sweat, plant, ctaScene, band, shifted, tone, makeShow } from "./trip.js";
import { note } from "../sound.js";

const BPM = 128;
const HERO = "pinata";
const FEET = 880; // where he stands
const TALL = 360;
const PINK = "#ff8fa3";
const GOLD = "#ffd23f";
const U = 0.4; // one beat in the band's own units: makeShow plays every music part (written at 150) at BPM

const TEXT = {
  ja: {
    channel: "ピニャータの へんしん", tags: "#へんしん #トランジション #ビートに あわせて", sound: "♪ オリジナル きょく ― ピニャータの へんしん",
    look: "へんしん", before: "ビフォー", names: ["パーティー", "サングラス", "うちゅう", "おうさま", "あめまみれ"], combo: "？？？",
    normal: "ふだんの ぼく", dropMeter: "ドロップまで", drops: "ビートが\nおちたら…", wait: "まってて…",
    hatNote: "（ぼうしは じぶんで かった）", sunNote: "（はれては いない）",
    every: "まいビート！", keepUp: "（きがえが おいつかない）", almost: "（5まで あと すこし）",
    cover: "（レンズ かくし中）", bonk: "ポカッ", offscreen: "（がめんの そとから）", sorry: "ごめん！",
    best: "いちばん いい ルック", credits: ["ぼうし：どこかへ", "あめ：じぶんの なかみ", "ばんそうこう：おまけ"],
    ctaLine: "ほんとの へんしんは こっち（むりょう）", next: "つぎ：あめを もどす チュートリアル",
  },
  en: {
    channel: "Pinata Glow Up", tags: "#glowup #transition #onthebeat", sound: "♪ original sound – Pinata Glow Up",
    look: "LOOK", before: "BEFORE", names: ["PARTY", "SHADES", "ASTRONAUT", "ROYAL", "CANDY"], combo: "???",
    normal: "me, NORMALLY", dropMeter: "TO THE DROP", drops: "but when\nthe beat DROPS...", wait: "wait for it...",
    hatNote: "(bought the hat MYSELF)", sunNote: "(it is NOT sunny)",
    every: "EVERY BEAT!", keepUp: "(the outfits can't keep up)", almost: "(ALMOST five)",
    cover: "(covering the lens)", bonk: "BONK", offscreen: "(from offscreen)", sorry: "SORRY!",
    best: "best look yet.", credits: ["hat: somewhere", "candy: from INSIDE me", "plaster: complimentary"],
    ctaLine: "The REAL glow up is here. Free to play", next: "Next: putting the candy BACK (tutorial)",
  },
};

// ------------------------------------------------------------------ props

const SWEET = ["#ff6b8b", "#ffd23f", "#7cb7ff", "#7cc58f", "#c79bff"];

/** One wrapped sweet. */
function candy(g, x, y, rot, i, scale = 1) {
  if (scale <= 0) return;
  const fill = SWEET[((i % 5) + 5) % 5];
  g.at(x, y, { rot, scale }, () => {
    for (const side of [-1, 1]) {
      g.path([[side * 11, 0], [side * 25, -10], [side * 25, 10]]);
      g.paint(fill, INK, 3);
    }
    g.oval(0, 0, 14, 11, fill, INK, 3);
    g.line(-4, -5, 3, 4, "rgba(255,255,255,0.75)", 3);
  });
}

function stick(g, x, y, rot, len = 220) {
  g.at(x, y, { rot }, () => {
    g.rr(-9, -len, 18, len, 8, "#c9935c", INK, 4);
    for (let i = 1; i < 5; i++) g.line(-8, -len * (i / 5), 8, -len * (i / 5) - 9, "#e8545f", 5);
  });
}

/** A photo pinned to the wall: one of his friends. */
function polaroid(g, x, y, rot, who, pose = "win") {
  g.at(x, y, { rot }, () => {
    g.rr(-44, -52, 88, 104, 4, "#fffdf6", INK, 3.5);
    g.rr(-36, -44, 72, 70, 2, "#cfe8ff", null, 0);
    g.mochi(who, pose, 0, 26, 62, {});
    g.oval(0, -50, 6, 6, "#e8545f", INK, 2.5);
  });
}

// ------------------------------------------------------------------ costumes (drawn in the mochi's 256 × 256 box)
// Piñata Mochi's own box: the tip of his top spike is at (128, 42), his eyes at y 119, his feet at 222.

const partyHat = (k) => (g, { mid }) => {
  g.path([[mid - 40, 84], [mid + 2, -36], [mid + 42, 80]]);
  g.paint("#7cb7ff", INK, 4);
  for (const [x, y, i] of [[-14, 58, 0], [8, 30, 1], [-2, 2, 4], [18, 62, 3]]) g.oval(mid + x, y, 6, 6, SWEET[i], null, 0);
  g.oval(mid + 2, -40, 12, 12, GOLD, INK, 3);
  g.line(mid - 40, 84, mid - 52, 140, "rgba(90,58,44,0.6)", 2);
  // the blower: it unrolls on every beat
  const out = 18 + 46 * hop(k);
  g.rr(mid + 4, 126, out, 12, 6, "#ff6b8b", INK, 3);
  g.oval(mid + 6 + out, 126 + 6 - out * 0.08, 7, 7, "#ff6b8b", INK, 3);
};
const shades = (k) => (g, { mid }) => {
  for (const side of [-1, 1]) g.rr(mid + side * 27 - 24, 103, 48, 31, 12, "#2e2a33", INK, 4);
  g.line(mid - 4, 112, mid + 4, 112, INK, 5);
  g.line(mid - 51, 112, mid - 64, 106, INK, 4);
  g.line(mid + 51, 112, mid + 64, 106, INK, 4);
  const p = frac(k * 0.5);
  for (const side of [-1, 1]) g.line(mid + side * 27 - 16 + p * 20, 128, mid + side * 27 - 6 + p * 20, 108, "rgba(255,255,255,0.75)", 4);
};
const helmet = (k) => (g, { mid }) => {
  const c = g.c;
  g.line(mid, 18, mid, -18, INK, 4);
  g.oval(mid, -24, 8, 8, frac(k) < 0.5 ? "#ff4b4b" : "#ffd0d0", INK, 3);
  g.oval(mid, 108, 96, 92, "rgba(190,230,255,0.3)", "#fffdf6", 11);
  g.oval(mid, 108, 102, 98, null, INK, 3.5);
  c.beginPath();
  c.arc(mid - 18, 92, 64, Math.PI * 1.08, Math.PI * 1.42);
  g.paint(null, "rgba(255,255,255,0.85)", 8);
  g.rr(mid - 66, 190, 132, 20, 10, "#d9dee6", INK, 4);
  for (const x of [-30, 0, 30]) g.oval(mid + x, 200, 4, 4, x ? "#7cc58f" : "#ff4b4b", null, 0);
};
const crown = (k) => (g, { mid }) => {
  g.path([[mid - 46, 70], [mid - 48, 22], [mid - 24, 46], [mid, 4], [mid + 24, 46], [mid + 48, 22], [mid + 46, 70]]);
  g.paint(GOLD, INK, 4);
  for (const [x, y] of [[-48, 20], [0, 2], [48, 20]]) g.oval(mid + x, y, 7, 7, "#fff3a8", INK, 3);
  for (const [x, f] of [[-24, "#e8545f"], [0, "#7cb7ff"], [24, "#7cc58f"]]) g.oval(mid + x, 60, 7, 7, f, INK, 2.5);
  g.rr(mid - 68, 178, 136, 24, 12, "#fffdf6", INK, 4);
  for (let i = 0; i < 6; i++) g.oval(mid - 52 + i * 21, 190, 3, 4.5, "#2e2a33", null, 0);
  // the sceptre, raised on every beat
  const up = hop(k) * 6;
  g.line(mid + 72, 196, mid + 90, 70 - up, "#c98f1d", 8);
  g.oval(mid + 91, 62 - up, 13, 13, "#ff6b8b", INK, 3.5);
};
const CANDY_ON = [[84, 156, 0.4], [176, 172, -0.6], [118, 206, 0.2], [158, 82, 1.1], [196, 124, -0.2], [62, 112, 0.8], [140, 150, -1.2], [100, 64, 0.5]];
const candied = (k) => (g, { mid }) => {
  CANDY_ON.forEach(([x, y, r], i) => candy(g, x + (mid - 128), y, r, i, 0.7));
  // a plaster, and a small crack (he is fine)
  for (const r of [0.6, -0.6]) g.at(mid + 34, 88, { rot: r }, () => g.rr(-20, -7, 40, 14, 6, "#ffd9b8", INK, 3));
  g.path([[mid - 56, 150], [mid - 46, 160], [mid - 54, 170], [mid - 44, 182]], false);
  g.paint(null, INK, 3);
};
const WEAR = { party: partyHat, shades, astro: helmet, royal: crown, candy: candied };

// ------------------------------------------------------------------ the places he is cut to

function bedroom(g, s, { after = false, pulse = 0 } = {}) {
  const c = g.c;
  g.fill("#ffd9e0");
  c.fillStyle = "rgba(255,255,255,0.35)";
  for (let x = 0; x < W; x += 54) c.fillRect(x, 0, 22, 760);
  c.fillStyle = "#e9c49a";
  c.fillRect(0, 760, W, H - 760);
  g.line(0, 760, W, 760, INK, 4);
  for (let i = 0; i < 5; i++) g.line(i * 130 - 20, 760, i * 170 - 120, H, "rgba(90,58,44,0.15)", 3);
  polaroid(g, 70, 420, after ? 0.35 : -0.08, "mochi");
  polaroid(g, 80, 560, after ? -0.4 : 0.06, "balloon");
  polaroid(g, 470, 420, after ? -0.3 : 0.07, "carnival");
  plant(g, 474, 770, Math.sin(s.t * 2) * 0.05);
  // the ring light: it pulses on the beat (and is knocked crooked after)
  g.at(270, 600, { rot: after ? 0.18 : 0 }, () => {
    c.save();
    c.globalAlpha = 0.18 + pulse * 0.2;
    g.oval(0, 0, 230, 230, "#fffbe6", null, 0);
    c.restore();
    g.line(0, 200, 0, 300, "#59606d", 8);
    g.oval(0, 0, 200, 200, null, INK, 28);
    g.oval(0, 0, 200, 200, null, after ? "#f5efe0" : "#fffbe6", 20 + pulse * 4);
  });
}

function partySet(g, s, k) {
  const c = g.c;
  g.fill("#2a1d4a");
  c.save();
  c.globalAlpha = 0.25;
  [["#ff6b8b", 80], ["#7cb7ff", 270], [GOLD, 460]].forEach(([fill, x], i) => {
    const a = Math.sin(s.t * 2.2 + i * 2) * 0.5;
    g.path([[x - 20, 0], [x + 20, 0], [x + Math.sin(a) * 900 + 140, 960], [x + Math.sin(a) * 900 - 140, 960]]);
    g.paint(fill, null, 0);
  });
  c.restore();
  for (let y = 760; y < H; y += 50) for (let x = ((y - 760) / 50) % 2 ? 0 : 50; x < W; x += 100) {
    c.fillStyle = (Math.floor(s.t / (60 / BPM)) + x / 50) % 2 ? "#5b3f8c" : "#3b2a63";
    c.fillRect(x, y, 50, 50);
  }
  g.line(0, 760, W, 760, INK, 4);
  // the mirror ball
  g.line(270, 0, 270, 360, "#c9c9d9", 3);
  g.oval(270, 396, 38, 38, "#c9d2de", INK, 4);
  for (let i = 0; i < 4; i++) g.line(236 + i * 22, 370, 236 + i * 22, 422, "rgba(90,58,44,0.3)", 2);
  g.line(234, 396, 306, 396, "rgba(90,58,44,0.3)", 2);
  for (let i = 0; i < 26; i++) {
    const y = ((rnd(i + 5) * 960 + s.t * 160 * (0.6 + rnd(i))) % 1000) - 20;
    g.at(rnd(i * 3.3) * W, y, { rot: s.t * 4 + i }, () => g.rr(-6, -3, 12, 6, 1, SWEET[i % 5], null, 0));
  }
  // the guests, dancing on every beat
  [["carnival", 80, 0], ["balloon", 462, 1]].forEach(([id, x, i]) => {
    g.mochi(id, i ? "win" : "attack", x, 800 - hop(k, 0) * 34, 170, { flip: i === 1, rot: (Math.floor(k) % 2 ? 1 : -1) * 0.1 });
  });
}

function beachSet(g, s, k) {
  const c = g.c;
  g.sky("#6cc8ff", "#e1f6ff", 650);
  g.at(440, 420, { rot: s.t * 0.4 }, () => {
    for (let i = 0; i < 10; i++) g.at(0, 0, { rot: (i / 10) * Math.PI * 2 }, () => g.rr(60, -6, 40, 12, 6, "#ffe14d", null, 0));
  });
  g.oval(440, 420, 50, 50, "#ffd23f", INK, 4);
  c.fillStyle = "#3fa9e0";
  c.fillRect(0, 630, W, 110);
  for (let i = 0; i < 6; i++) {
    const x = ((i * 120 + s.t * 50) % 660) - 60;
    g.line(x, 670 + (i % 2) * 30, x + 50, 670 + (i % 2) * 30, "rgba(255,255,255,0.7)", 4);
  }
  c.fillStyle = "#ffe1a1";
  c.fillRect(0, 740, W, H - 740);
  g.line(0, 740, W, 740, INK, 4);
  // a palm
  g.path([[40, 800], [64, 800], [92, 480], [76, 476]]);
  g.paint("#b07a4a", INK, 4);
  for (let i = 0; i < 5; i++) g.at(84, 476, { rot: -2.6 + i * 0.6 + Math.sin(s.t * 2 + i) * 0.05 }, () => {
    c.beginPath();
    c.ellipse(60, 0, 62, 16, 0, 0, Math.PI * 2);
    g.paint("#58b36a", INK, 3.5);
  });
  // Peacock Mochi, sunbathing in the same shades
  g.mochi("peacock", "win", 462, 820 - hop(k) * 12, 160, { wear: "shades", flip: true });
}

function spaceSet(g, s, k) {
  g.fill("#120f2e");
  for (let i = 0; i < 46; i++) {
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(s.t * 3 + i));
    g.oval(rnd(i) * W, rnd(i + 70) * H, 1.5 + tw * 2, 1.5 + tw * 2, `rgba(255,255,255,${tw.toFixed(2)})`, null, 0);
  }
  g.oval(270, 1220, 520, 480, "#5b8de0", INK, 5);
  for (const [x, y, rx, ry] of [[120, 800, 90, 40], [380, 830, 110, 46], [250, 900, 60, 30]]) g.oval(x, y, rx, ry, "#7cc58f", null, 0);
  g.oval(90, 260, 40, 40, "#ffe9a8", INK, 4);
  g.oval(80, 250, 9, 9, "#f2d98a", null, 0);
  // Rocket Mochi, who lives up here, going past
  const x = lerp(-120, 680, frac(k / 2.2 + 0.1));
  g.mochi("rocket", "attack", x, 560 - x * 0.2, 130, { rot: 0.9 });
  g.streaks(3, { count: 4, color: "rgba(255,200,120,0.6)", angle: Math.PI + 0.9, len: 70, shift: 0, top: 540 - x * 0.2, bottom: 560 - x * 0.2 });
}

function royalSet(g, s, k) {
  const c = g.c;
  g.fill("#7a1f2e");
  c.fillStyle = "rgba(255,210,63,0.12)";
  for (let y = 0; y < 760; y += 70) for (let x = (y / 70) % 2 ? 35 : 0; x < W; x += 70) {
    c.beginPath();
    c.arc(x, y, 9, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = "#c98f1d";
  c.fillRect(0, 760, W, H - 760);
  g.line(0, 760, W, 760, INK, 4);
  g.path([[200, 760], [340, 760], [460, H], [80, H]]);
  g.paint("#d23a4a", INK, 4);
  // the throne behind him
  g.rr(150, 400, 240, 380, 40, "#e8a93a", INK, 5);
  g.rr(176, 426, 188, 330, 30, "#a8243a", INK, 4);
  for (const x of [150, 390]) g.oval(x, 400, 18, 18, GOLD, INK, 4);
  // curtains
  for (const side of [0, 1]) {
    const x = side ? W - 70 : 0;
    g.rr(x, 0, 70, 760, 0, "#b3203a", INK, 4);
    for (let i = 1; i < 3; i++) g.line(x + i * 23, 0, x + i * 23, 760, "rgba(0,0,0,0.15)", 4);
  }
  // the court bows on every beat
  [["cuckoo", 92, 1], ["pyramid", 450, -1]].forEach(([id, x, side]) => {
    g.mochi(id, "idle", x, 840, 160, { rot: side * 0.32 * hop(k, 0.5), flip: side < 0 });
  });
}

const SETS = { party: partySet, shades: beachSet, astro: spaceSet, royal: royalSet };

/** Piñata Mochi, dressed in `looks`; `smear` draws the ghosts a whip-pan leaves behind him (its sign is the way). */
function hero(g, k, { x = W / 2, y = FEET, h = TALL, pose = "win", looks = [], rot = 0, sx = 1, sy = 1, smear = 0, float = false } = {}) {
  const wear = looks.map((id) => WEAR[id](k));
  const up = float ? Math.sin(k * Math.PI * 0.5) * 18 : hop(k) * 26;
  const squash = float ? 0 : 0.07 * (1 - hop(k));
  if (smear) for (let i = 3; i >= 1; i--) g.mochi(HERO, pose, x - smear * i * 46, y - up, h, { sx, sy, rot, alpha: 0.16 * (4 - i), wear });
  g.mochi(HERO, pose, x, y - up, h, { sx: sx * (1 + squash), sy: sy * (1 - squash), rot, wear });
}

// ------------------------------------------------------------------ what is on top of every look

/** The counter that jumps on each change, the look's name under it, and a caption under that. */
function counter(g, s, k, str, name, { fill = "#fff", nameFill = PINK } = {}) {
  g.telop(str, W / 2, 196, 74, { fill, rim: fill, scale: slam(k, 0, 0.22), max: 400 });
  if (name) g.chip(name, W / 2, 262, { size: 24, fill: nameFill, align: "center", scale: pop(k, 0.05, 0.3) });
}
const caption = (g, str, k, at, { size = 38, y = 332 } = {}) => g.telop(str, W / 2, y, size, { fill: "#fff", scale: pop(k, at, 0.3), max: W - 60 });
const lookCount = (T, n) => `${T.look} ${n}/5`;

/** A cut's arrival: a white flash and speed lines, the first fraction of a beat. */
function arrive(g, k, { flash = 0.9, len = 0.3, angle = 0 } = {}) {
  if (k < len) {
    g.streaks(Math.floor(k * 40), { count: 18, color: `rgba(255,255,255,${(0.8 * (1 - k / len)).toFixed(2)})`, angle, len: 300, shift: k * 4000 });
    g.flash(flash * (1 - k / len));
  }
}

/** Over every scene but the card: the beat (a light on each of the four), the tags and the sound, as the app shows them. */
function finish(g, s, scene) {
  if (scene.id === "cta") return;
  const beat = s.t / (60 / BPM);
  const n = Math.floor(beat) % 4;
  const on = 1 - frac(beat);
  g.rr(362, 42, 170, 76, 22, "rgba(40,28,36,0.4)", null, 0);
  const shade = g.c.createLinearGradient(0, 860, 0, H);
  shade.addColorStop(0, "rgba(40,28,36,0)");
  shade.addColorStop(1, "rgba(40,28,36,0.45)");
  g.c.fillStyle = shade;
  g.c.fillRect(0, 860, W, H - 860);
  for (let i = 0; i < 4; i++) {
    const x = 386 + i * 40;
    const lit = i === n;
    g.oval(x, 66, 15 + (lit ? on * 4 : 0), 15 + (lit ? on * 4 : 0), lit ? (i === 0 ? "#ff4b4b" : GOLD) : "rgba(255,255,255,0.55)", INK, 3);
    g.text(String(i + 1), x, 67, 17, { fill: lit ? "#fff" : INK });
  }
  g.text(`${BPM} BPM`, 446, 102, 15, { fill: "rgba(255,255,255,0.9)", weight: 700 });
  g.text(s.T.tags, 24, 906, 18, { fill: "#fff", align: "left", max: 420, weight: 700 });
  // the record that turns while the sound plays, with his face on it
  g.at(500, 912, { rot: s.t * 2 }, () => {
    g.oval(0, 0, 26, 26, "#2e2a33", INK, 3);
    g.c.save();
    g.c.beginPath();
    g.c.arc(0, 0, 15, 0, Math.PI * 2);
    g.c.clip();
    g.oval(0, 0, 15, 15, "#ffe9b8", null, 0);
    g.mochi(HERO, "idle", 0, 24, 40, {});
    g.c.restore();
  });
  g.text(s.T.sound, 24, 934, 16, { fill: "rgba(255,255,255,0.85)", align: "left", max: 420, weight: 700 });
}

// ------------------------------------------------------------------ the scenes (b: beats since the cut)

/** Four bars of build: plain, a point at the camera, "wait for it", a count of four, and he walks into the lens. */
const intro = {
  id: "intro", beats: 16,
  draw(g, s) {
    const { b, T } = s;
    const pulse = 1 - frac(b);
    const walk = ease.in(seg(b, 14, 15.9)); // into the camera
    const z = lerp(1, 7.5, walk);
    g.at(W / 2, 650, { scale: 1 + walk * 0.25 }, () => g.at(-W / 2, -650, {}, () => bedroom(g, s, { pulse })));
    const pose = b < 4 ? "idle" : b < 8 ? (b < 6 ? "attack" : "idle") : within(b, 8, 9) ? "back-idle" : b < 12 ? "win" : b < 14 ? "attack" : "win";
    g.at(W / 2, 660, { scale: z }, () => hero(g, b, { x: 0, y: FEET - 660, pose, rot: within(b, 4, 6) ? -0.06 : 0 }));
    if (b < 14) {
      // already in place on the first frame (it is the thumbnail, and where the phone waits for a tap): no slam
      counter(g, s, b + 1, lookCount(T, 0), T.before, { nameFill: "#fffdf6" });
      if (b < 4) caption(g, T.normal, b, 0.6);
      else if (b < 8) caption(g, T.drops, b, 4, { size: 40, y: 350 });
      else if (b < 12) caption(g, T.wait, b, 8.5);
      else {
        const n = Math.floor(b - 12);
        g.telop(String(4 - n), W / 2, 372, 130, { fill: GOLD, scale: slam(b, 12 + n, 0.25) });
      }
    }
    // how far to the drop
    g.at(W / 2, 472, { alpha: 1 - walk }, () => {
      g.rr(-150, -14, 300, 28, 14, "rgba(255,253,246,0.85)", INK, 3.5);
      g.rr(-146, -10, 292 * seg(b, 0, 16), 20, 10, b >= 12 && frac(b * 2) < 0.5 ? "#ff4b4b" : PINK, null, 0);
      g.text(T.dropMeter, 0, 1, 16, { max: 280 });
    });
    if (b >= 14) g.telop("1", W / 2, 372, 130, { fill: GOLD, scale: lerp(1, 2.2, walk), alpha: 1 - walk });
    if (within(b, 15.5, 16)) g.fill(`rgba(255,246,238,${seg(b, 15.5, 15.85).toFixed(2)})`);
  },
};

/** The drop: party hat. Two bars, then the camera whips off to the left. */
const look1 = {
  id: "look1", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    const whip = ease.in(seg(b, 7.45, 8));
    shaken(g, jolt(b, 0, 22, 0.8), Math.floor(s.t * 30), () => {
      g.at(-whip * W * 1.3, 0, {}, () => {
        partySet(g, s, b);
        hero(g, b, { pose: Math.floor(b / 2) % 2 ? "attack" : "win", looks: ["party"], rot: (Math.floor(b) % 2 ? 1 : -1) * 0.05 });
      });
      if (whip > 0) g.streaks(7, { count: 26, color: `rgba(255,255,255,${(0.9 * whip).toFixed(2)})`, len: 360, shift: whip * 3000 });
    });
    counter(g, s, b, lookCount(T, 1), T.names[0]);
    if (b >= 2) caption(g, T.hatNote, b, 2, { size: 30 });
    arrive(g, b, { flash: 1, len: 0.5 });
  },
};

/** Shades: one bar. It ends in a spin. */
const look2 = {
  id: "look2", beats: 4,
  draw(g, s) {
    const { b, T } = s;
    const come = 1 - ease.out(seg(b, 0, 0.35));
    const spin = seg(b, 3, 4);
    g.at(come * W * 1.2, 0, {}, () => {
      beachSet(g, s, b);
      hero(g, b, { pose: b < 3 ? "win" : "attack", looks: ["shades"], sx: Math.cos(spin * Math.PI * 4), smear: come > 0.05 ? -1 : 0, rot: b < 3 ? 0.04 * Math.sin(b * Math.PI) : 0 });
    });
    if (come > 0.02) g.streaks(9, { count: 22, color: `rgba(255,255,255,${(0.9 * come).toFixed(2)})`, len: 360, shift: come * 3000 });
    counter(g, s, b, lookCount(T, 2), T.names[1]);
    if (b >= 1) caption(g, T.sunNote, b, 1, { size: 32 });
    if (spin > 0) g.flash(spin * spin * 0.8);
  },
};

// Every beat a new look: the four, then all of them at once, and the counter will not reach five.
const RUSH = [
  ["astro", ["astro"], "3", 2], ["royal", ["royal"], "4", 3], ["party", ["party", "shades"], "4.1"], ["astro", ["astro", "royal"], "4.2"],
  ["shades", ["shades", "royal"], "4.3"], ["royal", ["party", "astro"], "4.4"], ["party", ["royal", "party"], "4.5"], ["shades", ["astro", "shades"], "4.6"],
  ["astro", ["party", "shades", "royal"], "4.7"], ["royal", ["astro", "shades", "royal"], "4.8"], ["party", ["shades", "astro", "party"], "4.9"], ["shades", ["party", "shades", "astro", "royal"], "4.99"],
];

const rush = {
  id: "rush", beats: 12,
  draw(g, s) {
    const { b, T } = s;
    const i = Math.min(RUSH.length - 1, Math.floor(b));
    const k = b - i;
    const [set, looks, n, name] = RUSH[i];
    const dizzy = seg(b, 7, 12);
    const side = i % 2 ? 1 : -1;
    g.at(W / 2, 600, { scale: lerp(1.08, 1, ease.out(seg(k, 0, 0.3))) }, () => g.at(-W / 2, -600, {}, () => {
      SETS[set](g, s, b);
      hero(g, b, {
        x: W / 2 + side * 24, pose: i >= 8 && i % 2 ? "hurt" : ["win", "attack"][i % 2], looks, float: set === "astro",
        rot: side * (0.05 + dizzy * 0.1), smear: k < 0.16 ? side * 0.6 : 0,
      });
      if (dizzy > 0.2) sweat(g, W / 2 + 120, 560, b, 1);
    }));
    counter(g, s, k, lookCount(T, n), name === undefined ? T.combo : T.names[name], { fill: i >= 2 ? "#ffe14d" : "#fff", nameFill: name === undefined ? "#fffdf6" : PINK });
    if (b < 2) {
      g.burst(390, 360, 84, { points: 16, fill: "#ff5a6e", scale: pop(b, 0, 0.3), rot: b * 0.3 });
      g.telop(T.every, 390, 360, 40, { fill: "#fff", scale: pop(b, 0, 0.3), max: 150, rot: -0.1 });
    } else if (b < 7) caption(g, T.keepUp, b, 2.05, { size: 30 });
    else caption(g, T.almost, b, 7.05, { size: 34 });
    arrive(g, k, { flash: 0.7, len: 0.18, angle: side < 0 ? Math.PI : 0 });
  },
};

/** He covers the lens one last time: dark. Then, from somewhere outside the picture, bonk: the camera is knocked
 *  crooked, he is gone from the frame, and only his candy flies up through it. */
const bonk = {
  id: "bonk", beats: 4,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const walk = ease.in(seg(b, 0, 0.95));
    if (b < 1) {
      royalSet(g, s, b + 12);
      g.at(W / 2, 700, { scale: lerp(1, 8, walk) }, () => hero(g, b, { x: 0, y: FEET - 700, pose: "attack", looks: ["party", "shades", "astro", "royal"], rot: 0.1 }));
      counter(g, s, b + 1, lookCount(T, "4.99"), T.combo, { fill: "#ffe14d", nameFill: "#fffdf6" });
    } else if (b < 2) {
      // the lens is covered: a little light leaks round his edges
      g.fill("#1a1014");
      c.save();
      c.globalAlpha = 0.35 + 0.1 * Math.sin(s.t * 9);
      for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) g.oval(x, y, 200, 200, "#ff8fa3", null, 0);
      c.restore();
      g.chip(T.cover, W / 2, 470, { size: 24, align: "center", fill: "#fffdf6", scale: pop(b, 1.1, 0.3) });
    } else {
      shaken(g, jolt(b, 2, 34, 1.2), Math.floor(s.t * 30), () => {
        g.at(W / 2, 520, { rot: lerp(0.3, 0.14, ease.out(seg(b, 2, 2.6))) }, () => g.at(-W / 2, -520, {}, () => {
          royalSet(g, s, b);
          // where he was: only a little dust
          g.puff(W / 2, 860, 50 * (1 - seg(b, 2.4, 3.6)), 1 - seg(b, 2.4, 3.6));
          for (let i = 0; i < 14; i++) {
            const p = seg(b, 2 + i * 0.05, 3.3 + i * 0.05);
            if (p <= 0 || p >= 1) continue;
            const x = W / 2 + (rnd(i) - 0.5) * 520 * p;
            const y = 980 - Math.sin(p * Math.PI) * (520 + rnd(i + 4) * 300);
            candy(g, x, y, p * 9 + i, i, 1.3);
          }
          stick(g, W + 60 - ease.out(seg(b, 2, 2.3)) * 170 + seg(b, 2.6, 3.4) * 220, 640, -0.9 - 0.5 * ease.out(seg(b, 2, 2.3)));
        }));
        g.star(W / 2, 600, 90, "#fff3a8", { scale: lerp(1.6, 1, ease.out(seg(b, 2, 2.4))) * (1 - seg(b, 2.8, 3.4)), rot: b * 0.4 });
      });
      g.telop(T.bonk, W / 2, 470, 110, { fill: "#ff6b6b", scale: slam(b, 2, 0.25), rot: -0.08 });
      g.chip(T.offscreen, W / 2, 330, { size: 22, align: "center", fill: "#fffdf6", scale: pop(b, 2.5, 0.3) });
      g.bubble(T.sorry, 380, 640, { size: 34, scale: pop(b, 3.1, 0.25), side: -0.2, max: 220 });
      g.flash(0.9 * (1 - seg(b, 2, 2.3)));
    }
    if (b >= 0.75 && b < 1) g.fill(`rgba(26,16,20,${seg(b, 0.75, 0.95).toFixed(2)})`);
  },
};

/** LOOK 5/5. He is covered in his own candy, the room is crooked, and he is very pleased. */
const glow = {
  id: "glow", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    bedroom(g, s, { after: true, pulse: 0 });
    for (let i = 0; i < 11; i++) candy(g, 30 + rnd(i + 8) * (W - 60), 800 + rnd(i + 30) * 60, rnd(i) * 6, i, 1);
    // whoever did it, leaving
    if (b < 1.5) stick(g, W - 30 + ease.in(seg(b, 0.3, 1.5)) * 200, 640, -1.25);
    hero(g, 0.5, { pose: "idle", looks: ["candy"], h: 360, sy: 1 + Math.sin(s.t * 2) * 0.008 });
    for (let i = 0; i < 3; i++) {
      const a = s.t * 3 + (i / 3) * Math.PI * 2;
      g.star(W / 2 + Math.cos(a) * 110, 540 + Math.sin(a) * 26, 16, GOLD, { rot: a });
    }
    counter(g, s, b, lookCount(T, 5), T.names[4], { fill: GOLD, nameFill: PINK });
    caption(g, T.best, b, 0.5, { size: 40 });
    g.at(W / 2, 438, { scale: pop(b, 3, 0.3) }, () => {
      g.rr(-170, -52, 340, 104, 14, "rgba(255,253,246,0.94)", INK, 3.5);
      T.credits.forEach((line, i) => g.text(line, 0, -30 + i * 30, 21, { max: 316, weight: 700, fill: b >= 3 + i ? INK : "rgba(0,0,0,0)" }));
    });
    arrive(g, b, { flash: 1, len: 0.5 });
  },
};

// ------------------------------------------------------------------ the sound (times in the band's units: U a beat)

const clap = (t, v = 0.26) => ({ w: "noise", f: 2400, f2: 1100, t, d: 0.09, v });
/** A clap on 2 and 4 (or `every` beat). */
const claps = (beats, every = false) => Array.from({ length: beats }, (_, i) => i).filter((i) => every || i % 2).map((i) => clap(i * U));
const thump = (t, v = 0.55) => ({ w: "tri", f: 90, f2: 40, t, d: 0.14, v });
const DROP = { chords: ["Am", "F", "C", "G"], drums: "khkhkhkh", bass: 0.55, arp: 0.12, wave: "p25", lead: 0.3 };
const STABS = ["A4", "B4", "C5", "D5", "E5", "F5", "G5", "A5", "B5", "C6", "D6", "E6"];

const MUSIC = {
  intro: () => [
    ...band(8, { chords: ["Am", "F"], drums: "k.k.k.k.", bass: 0, arp: 0.06 }),
    ...shifted(band(4, { chords: ["C"], drums: "khkhkhkh", bass: 0.45, arp: 0.08 }), 8),
    ...shifted(band(2, { chords: ["G"], drums: "ksksksks", bass: 0.5, arp: 0.1 }), 12),
    ...Array.from({ length: 6 }, (_, i) => ({ w: "noise", f: 2600, f2: 1300, t: (14 + i * 0.25) * U, d: 0.06, v: 0.16 + i * 0.03 })),
    ...shifted(tone("noise", 600, 8000, 3.5 * U, 0.2), 12), ...shifted(tone("p25", 220, 880, 3.5 * U, 0.12), 12),
  ],
  look1: () => [...band(8, { ...DROP, chords: ["Am", "F"], riff: ["0-2-4-3-", "0-2-3-2-"] }), ...claps(8), { w: "noise", f: 6000, f2: 3000, t: 0, d: 0.6, v: 0.25 }, ...shifted(tone("noise", 9000, 500, 0.5 * U, 0.2), 7.5)],
  look2: () => [...band(4, { ...DROP, chords: ["C"], riff: ["4-3-4-2-"] }), ...claps(4), ...shifted(tone("p25", 300, 1200, U, 0.14), 3)],
  rush: () => [
    ...band(12, { ...DROP, chords: ["Am", "F", "G"], arp: 0.14, bass: 0.6, riff: ["02420242", "02320232", "02340234"], wave: "p50", lead: 0.24 }),
    ...claps(12, true), ...STABS.map((n, i) => ({ w: "p50", f: note(n), t: i * U, d: 0.12, v: 0.22 })),
  ],
  bonk: () => [{ w: "p50", f: note("A5"), t: 0, d: 0.3, v: 0.25 }, { w: "tri", f: note("A2"), t: 0, d: 0.3, v: 0.6 }, thump(1 * U), thump(1.5 * U, 0.4), thump(2 * U, 0.9), ...tone("tri", 500, 80, 0.5, 0.5).map((v) => ({ ...v, t: 2 * U }))],
  glow: () => band(8, { chords: ["Am", "F"], drums: "k.......", bass: 0.25, arp: 0.05, riff: ["4___2___", "3___0___"], wave: "soft", lead: 0.36 }),
};

const CUES = {
  intro: (T) => [[0.1, "hello", 0.4], [0.4, { say: T.normal, who: "host" }, 0.6], [4, "point", 0.5], [4.3, { say: T.drops, who: "host" }, 0.6], [8, "huh", 0.35], [8.6, { say: T.wait, who: "host", slow: true }, 0.6], ...[12, 13, 14, 15].map((at) => [at, "count", 0.6]), [15.4, "swish", 0.7]],
  look1: () => [[0, "bighit", 0.8], [0, "special", 0.5], [0.1, "star", 0.4], [4, "pon", 0.4], [7.45, "swish", 0.9]],
  look2: () => [[0, "hit", 0.5], [0.1, "swish", 0.5], [3, "toss", 0.6], [3.5, "toss", 0.6]],
  rush: (T) => [[0, "superfx", 0.5], [0.05, { say: T.every, who: "host" }, 0.5], ...RUSH.map((_, i) => [i, "select", 0.4]), [8, "huh", 0.35], [10, "huh", 0.35]],
  bonk: (T) => [[0, "swish", 0.8], [1, "pat", 0.3], [2, "block", 1], [2, "hit", 0.9], [2.3, "candy", 0.7], [2.6, "candy", 0.5], [2.9, "candy", 0.4], [3.1, { say: T.sorry, who: "staff" }, 0.8]],
  glow: (T) => [[0, "candy", 0.6], [0.05, "star", 0.4], [0.5, { say: T.best, who: "host", slow: true }, 0.8], [3, "pon", 0.35], [4, "pon", 0.35], [5, "pon", 0.35], [6.5, "candy", 0.3]],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [1.4, "candy", 0.5], [2.4, "hello", 0.5]],
};

export const show = makeShow({
  id: "pinata-glowup",
  host: HERO,
  text: TEXT,
  cast: ["mochi", "balloon", "carnival", "peacock", "rocket", "cuckoo", "pyramid"],
  scenes: [intro, look1, look2, rush, bonk, glow, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("C5"), staff: note("A4") },
  blink: 0,
  finish,
  bar: PINK,
  bpm: BPM,
});
