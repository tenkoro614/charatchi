// "ROCKET TRIES TO WAIT 10 SECONDS": a loop video from the channel "Rocket Can't Wait". Told the way every
// "watch it twice" loop is: one caption bar at the top, one huge countdown, no intro, no outro, and a last frame that is
// the first frame again, so the phone plays it round and round and nobody can say where it began. Rocket Mochi sits on
// the launch pad and tries to wait for zero. It hums, taps, spins, counts ahead of the clock, presses its face to the
// lens, "warms up", shakes... and at 3 it goes. The clock goes on to 0 over an empty pad, the crowd cheers nobody,
// Rocket falls back down, the clock winds back to 10, and here we are again: attempt #1, forever.
// Fast: 180 BPM, no blink at the cuts, a cut every two beats (then every beat), the clock ticking on the beat.
//   node scripts/make-show-video.mjs rocket-wait ja
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, within, shaken, jolt, sweat, ctaScene, band, shifted, tone, makeShow } from "./trip.js";
import { note } from "../sound.js";

const BPM = 180; // a beat is a third of a second: the clock's second is three beats
const HERO = "rocket";
const KEEPER = "cuckoo"; // the official timekeeper, of course
const CROWD = [["panda", 446, 704], ["mochi", 494, 704], ["pinata", 540, 704], ["carnival", 424, 750], ["peacock", 474, 750], ["balloon", 524, 750]];
const PAD = 280; // where the rocket stands
const FEET = 812;
const TALL = 300;
// beats from the start of the show
const LAUNCH = 23;
const ZERO = 30;
const LAND = 36;
const REWIND = 39;
const HOME = 41.5; // from here to the end it is the first frame again

const TEXT = {
  ja: {
    channel: "ロケット まてない", caption: "ロケットもち、10びょう まてるか？", attempt: "ちょうせん 1かいめ",
    hum: "ふんふ〜ん♪", tap: "トン", spin: "くるっ", fast: "なな ろく ご よん\nさん に いち…", still: "（まだ 7）",
    broken: "これ\nこわれてない？", warm: "あたためてる だけ", hold: "がまん…\nがまん…", cant: "もう ムリ！", liftoff: "はっしゃ！",
    bye: "おさき〜！", now: "…で、\nつぎ なに？", zero: "せいしきな はっしゃ じこく", nobody: "（だれも いない）",
    thud: "ドスン", again: "…もう いっかい", rewind: "まきもどし", pad: "1ばん", go: "がんばれ", up: "？",
    ctaLine: "まてなくても すぐ あそべます", next: "つぎは 5びょうに ちょうせん",
  },
  en: {
    channel: "Rocket Can't Wait", caption: "Rocket tries to wait 10 SECONDS", attempt: "Attempt #1",
    hum: "hm hm hmm♪", tap: "tap", spin: "spin", fast: "seven six five four\nthree two one...", still: "(it is still 7)",
    broken: "Is this thing\nBROKEN?", warm: "just warming up", hold: "wait...\nwait...", cant: "CAN'T!", liftoff: "LIFTOFF!",
    bye: "See ya!", now: "...So.\nNow what?", zero: "OFFICIAL LIFTOFF TIME", nobody: "(nobody there)",
    thud: "THUD", again: "...From the top.", rewind: "REWIND", pad: "PAD 1", go: "GO ROCKET", up: "?",
    ctaLine: "No waiting. Free to play NOW", next: "Next: we try 5 seconds",
  },
};

// ------------------------------------------------------------------ the clock

/** Seconds left on the clock at beat B: down from 10 to 0, then wound back to 10 for the next go. */
function remaining(B) {
  if (B < ZERO) return 10 - B / 3;
  if (B < REWIND) return 0;
  if (B < HOME) return 10 * ease.inOut(seg(B, REWIND, HOME - 0.3));
  return 10;
}
const shown = (B) => Math.ceil(remaining(B) - 1e-9);
const CLOCK_INK = (n) => (n === 0 ? "#7cf29a" : n <= 3 ? "#ff6b6b" : n <= 6 ? "#ffe14d" : "#fff");

/** The huge number and the stopwatch line under it, in the picture's own space (the camera does not move them). */
function clock(g, s, B) {
  const n = shown(B);
  const rem = remaining(B);
  const ticking = B >= 3 && B <= ZERO + 0.5;
  const since = B - Math.floor(B / 3) * 3; // beats since the last whole second
  const scale = ticking ? (B >= ZERO ? slam(B, ZERO, 0.4) : slam(since, 0, 0.3)) : within(B, REWIND, HOME) ? 1 + 0.06 * hop(B * 4) : 1;
  const nerves = B < LAUNCH ? seg(B, 15, LAUNCH) * 5 : 0;
  g.telop(String(n), W / 2 + Math.sin(s.t * 50) * nerves, 330, 220, { fill: CLOCK_INK(n), rim: CLOCK_INK(n), scale, rot: B >= ZERO && B < REWIND ? -0.04 : 0 });
  g.rr(W / 2 - 92, 438, 184, 44, 22, "rgba(20,14,12,0.78)", null, 0);
  g.text(`00:${rem.toFixed(2).padStart(5, "0")}`, W / 2, 461, 26, { fill: "#fff", weight: 700 });
}

/** What is always on the screen: the caption bar, and which attempt this is. It is always the first. */
function furniture(g, s) {
  const { T } = s;
  g.rr(30, 158, W - 60, 56, 14, "rgba(20,14,12,0.8)", null, 0);
  g.text(T.caption, W / 2, 187, 28, { fill: "#fff", max: W - 96 });
  g.chip(T.attempt, W - 18, 66, { size: 18, fill: "#ffe14d", align: "right" });
}

// ------------------------------------------------------------------ props

const fins = (g, { mid }) => {
  for (const side of [-1, 1]) {
    g.path([[mid + side * 62, 174], [mid + side * 92, 228], [mid + side * 86, 234], [mid + side * 58, 216]]);
    g.paint("#e8545f", INK, 4);
  }
};

/** The fire under a rocket: `power` 0…1.5. */
function flame(g, x, y, power, t) {
  if (power <= 0) return;
  const flick = rnd(Math.floor(t * 30));
  const len = (60 + power * 200) * (0.85 + flick * 0.3);
  for (const [w, l, fill] of [[46, 1, "#ff8a3d"], [30, 0.72, "#ffd23f"], [14, 0.42, "#fff6c9"]]) {
    g.path([[x - w * power, y - 4], [x + w * power, y - 4], [x + w * 0.3 * power, y + len * l * 0.7], [x, y + len * l], [x - w * 0.3 * power, y + len * l * 0.7]]);
    g.paint(fill, w === 46 ? INK : null, 3.5);
  }
}

/** A music note, drawn. */
function tune(g, x, y, scale, alpha) {
  if (scale <= 0 || alpha <= 0) return;
  g.at(x, y, { scale, alpha, rot: -0.15 }, () => {
    g.line(9, 0, 9, -38, INK, 4);
    g.path([[9, -38], [24, -28], [22, -20], [9, -28]]);
    g.paint(INK, INK, 2);
    g.oval(0, 0, 11, 8, INK, null, 0);
  });
}

/** The timekeeper's stopwatch. */
function stopwatch(g, x, y, rem) {
  g.rr(x - 6, y - 34, 12, 10, 3, "#aab4c2", INK, 3);
  g.oval(x, y, 24, 24, "#fffdf6", INK, 4);
  const a = (rem / 10) * Math.PI * 2;
  g.line(x, y, x + Math.sin(a) * 17, y - Math.cos(a) * 17, "#e8545f", 3.5);
  g.oval(x, y, 3, 3, INK, null, 0);
}

function confetti(g, k, seed, count = 26) {
  if (k <= 0) return;
  const COLORS = ["#ff6b8b", "#ffd23f", "#7cb7ff", "#7cc58f", "#c79bff"];
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? 1 : -1;
    const x0 = side > 0 ? W - 40 : 40;
    const vx = -side * (100 + rnd(seed + i) * 320);
    const vy = -(420 + rnd(seed + i * 3.3) * 420);
    const p = k * 0.333; // seconds since the pop
    const x = x0 + vx * p;
    const y = 700 + vy * p + 700 * p * p;
    if (y > 840) continue;
    g.at(x, y, { rot: p * (6 + rnd(i) * 8) }, () => g.rr(-8, -4, 16, 8, 2, COLORS[i % COLORS.length], null, 0));
  }
}

// ------------------------------------------------------------------ the launch site

/**
 * The pad at dusk, in the world's own space. `r` is how the rocket is ({ y, pose, flip, sx, sy, rot, power, ghosts,
 * gone }); `crowd` how the stands are ("idle" or "win"); `flag` how far up the timekeeper's flag is; `rem` the clock.
 */
function site(g, s, B, r, { crowd = "idle", flag = 0, smoke = 0, scorch = 0 } = {}) {
  const c = g.c;
  const { T } = s;
  const loop = (Math.PI * 2 * B) / 45; // what drifts goes once round in the whole episode
  g.sky("#ff9fb8", "#ffe0b0", 620);
  for (let i = 0; i < 14; i++) g.oval(rnd(i) * W, 40 + rnd(i + 7) * 300, 2.5, 2.5, `rgba(255,255,255,${(0.25 + 0.6 * hop(B / 3, rnd(i + 3))).toFixed(2)})`, null, 0);
  for (const [x, y, k] of [[140, 380, 1], [420, 300, 0.8]]) g.puff(x + Math.sin(loop + k) * 26, y, 34 * k, 0.8);
  g.oval(150, 610, 64, 64, "#fff3b0", null, 0);
  c.fillStyle = "#86b9e6";
  c.fillRect(0, 600, W, 100);
  for (let i = 0; i < 5; i++) g.line(110 + i * 9 - 30, 624 + i * 14, 190 - i * 9 + 30, 624 + i * 14, "rgba(255,243,176,0.7)", 3);
  c.fillStyle = "#efe2cf";
  c.fillRect(0, 700, W, H - 700);
  g.line(0, 700, W, 700, INK, 4);
  for (let i = 0; i < 5; i++) g.line(40 + i * 120, 880, 20 + i * 140, 960, "rgba(90,58,44,0.12)", 3);
  // the stands, and everybody who came to watch
  g.rr(396, 716, 170, 12, 4, "#c99a6a", INK, 3);
  g.rr(386, 762, 180, 12, 4, "#c99a6a", INK, 3);
  CROWD.forEach(([id, x, y], i) => g.mochi(id, crowd, x, y - (crowd === "win" ? hop(B * 2, i * 0.3) * 14 : hop(B, i * 0.25) * 3), 56, {}));
  g.rr(392, 774, 150, 28, 6, "#fffdf6", INK, 3);
  g.text(T.go, 467, 789, 15, { max: 136 });
  // the tower
  for (const x of [64, 132]) g.line(x, 806, x, 352, "#7a6a7f", 7);
  for (let y = 806; y > 380; y -= 56) {
    g.line(64, y, 132, y - 56, "#7a6a7f", 4);
    g.line(132, y, 64, y - 56, "#7a6a7f", 4);
  }
  for (const y of [560, 660]) g.rr(132, y - 6, r.gone ? 40 : 72, 12, 3, "#9a8a9f", INK, 3);
  g.rr(52, 400, 92, 40, 8, "#fffdf6", INK, 3.5);
  g.text(T.pad, 98, 421, 20, { max: 80 });
  g.oval(98, 342, 11, 11, frac(B) < 0.5 ? "#ff4b4b" : "#7a2a2a", INK, 3);
  // the pad
  g.rr(152, 804, 256, 28, 6, "#8a8f9c", INK, 4);
  c.save();
  c.beginPath();
  c.rect(156, 810, 248, 10);
  c.clip();
  c.fillStyle = "#ffd23f";
  for (let x = 150; x < 420; x += 24) {
    c.beginPath();
    c.moveTo(x, 820);
    c.lineTo(x + 12, 820);
    c.lineTo(x + 22, 810);
    c.lineTo(x + 10, 810);
    c.fill();
  }
  c.restore();
  if (scorch > 0) g.oval(PAD, 806, 110 * scorch, 9, "rgba(40,30,30,0.5)", null, 0);
  // the rocket
  if (!r.gone) {
    const y = r.y ?? FEET;
    flame(g, PAD + (r.dx ?? 0), y + 4, r.power ?? 0, s.t);
    for (let i = 0; i < (r.ghosts ?? 0); i++) {
      const off = (rnd(Math.floor(s.t * 30) + i * 5) - 0.5) * 34;
      g.mochi(HERO, r.pose ?? "idle", PAD + (r.dx ?? 0) + off, y, TALL, { alpha: 0.28, wear: fins, sx: r.sx ?? 1, sy: r.sy ?? 1 });
    }
    g.mochi(HERO, r.pose ?? "idle", PAD + (r.dx ?? 0), y, TALL, { sx: r.sx ?? 1, sy: r.sy ?? 1, rot: r.rot ?? 0, flip: r.flip ?? false, wear: fins });
  }
  for (let i = 0; i < 6; i++) g.puff(PAD + (i - 2.5) * 52 * (1 + smoke * 0.6), 820 - rnd(i + 2) * 30 * smoke, 30 * smoke * (0.7 + rnd(i) * 0.6), smoke);
  // the timekeeper, down in front, with the watch and the flag
  const raised = ease.back(clamp(flag));
  g.at(36, 890, { rot: lerp(-1.25, 0, raised) }, () => {
    g.line(0, 0, 0, -170, INK, 5);
    g.path([[0, -170], [74, -150], [0, -128]]);
    g.paint("#7cc58f", INK, 4);
  });
  g.mochi(KEEPER, flag > 0.5 ? "win" : "idle", 100, 896, 150, {});
  stopwatch(g, 160, 830, remaining(B));
}

/** The rocket as it is when nobody has started waiting yet: humming, on the beat. Also the very last moment. */
function homeRocket(B) {
  return { pose: "idle", sy: 1 - 0.025 + 0.05 * hop(B), sx: 1 + 0.02 - 0.04 * hop(B) };
}

/** Notes rising out of a humming rocket. */
function humming(g, B, x, y) {
  for (let i = 0; i < 3; i++) {
    const p = frac(B / 3 + i / 3);
    tune(g, x + 20 + i * 26 + Math.sin(p * 6 + i) * 10, y - p * 120, 0.9, 1 - p);
  }
}

// ------------------------------------------------------------------ the camera

const SHOT = {
  wide: { z: 1, wx: 270, wy: 480, sx: 270, sy: 480 },
  mid: { z: 1.45, wx: 280, wy: 662, sx: 270, sy: 700 },
  feet: { z: 2.2, wx: 280, wy: 790, sx: 270, sy: 740 },
  low: { z: 1.18, wx: 280, wy: 700, sx: 270, sy: 720, rot: 0.04 },
  face: { z: 2.6, wx: 280, wy: 640, sx: 270, sy: 720 },
  tilt: { z: 1.3, wx: 280, wy: 660, sx: 270, sy: 690, rot: -0.06 },
};
/** The cuts of the waiting: every two beats, then every beat as it gets worse. [beat, shot] */
const CUTS = [[0, "wide"], [2, "mid"], [4, "feet"], [6, "wide"], [8, "low"], [10, "mid"], [12, "face"], [15, "feet"], [17, "wide"], [18, "tilt"], [19, "mid"], [20, "low"], [21, "face"], [22, "wide"]];

/** Draws `draw` (the world) through `shot`, `k` beats after the cut: every shot slowly pushes in. */
function lens(g, shot, k, shake, seed, draw) {
  const { z, wx, wy, sx, sy, rot = 0 } = SHOT[shot];
  const zz = z * (1 + 0.035 * k);
  shaken(g, shake, seed, () => g.at(sx, sy, { scale: zz, rot }, () => g.at(-wx, -wy, {}, draw)));
}

// ------------------------------------------------------------------ the scenes

/** 10 down to 4: everything Rocket does instead of waiting, one thing a second. */
const wait = {
  id: "wait", beats: 21, blink: 0,
  draw(g, s) {
    const { b: B, T } = s;
    const sec = 10 - Math.floor(B / 3);
    const at = CUTS.findLast(([from]) => B >= from);
    const k = B - at[0];
    let r = homeRocket(B);
    if (sec === 9) r = { pose: "idle", sy: 1 - 0.06 * hop(B * 2), sx: 1 + 0.04 * hop(B * 2), rot: Math.sin(B * Math.PI * 2) * 0.05 };
    if (sec === 8) r = { pose: B % 1 < 0.5 ? "idle" : "back-idle", sx: Math.cos(B * Math.PI * 2) || 0.01, y: FEET - hop(B) * 30 };
    if (sec === 7) r = { pose: "attack", y: FEET - hop(B * 3) * 22, sy: 1.02 };
    if (sec === 6) r = { pose: "hurt", sx: 1.05, sy: 0.97 };
    if (sec === 5) r = { pose: "attack", power: 0.15 + 0.1 * hop(B * 2), ghosts: 1, sy: 1 + 0.03 * hop(B * 2) };
    if (sec === 4) r = { pose: "hurt", dx: Math.sin(s.t * 60) * 5, ghosts: 2, power: 0.25 + 0.15 * hop(B * 3) };
    const smoke = sec === 5 ? 0.5 + 0.2 * hop(B) : sec === 4 ? 0.8 : 0;
    const shake = B < 15 ? 0 : lerp(2, 9, seg(B, 15, 21));
    lens(g, at[1], k, shake, Math.floor(s.t * 30), () => {
      site(g, s, B, r, { smoke });
      if (sec === 10) humming(g, B, PAD + 70, 560);
      if (sec === 4) sweat(g, PAD, 540, B, 1.2);
      if (sec === 8) g.streaks(9, { count: 6, color: "rgba(255,255,255,0.8)", len: 70, shift: s.t * 900, top: 560, bottom: 780 });
    });
    if (at[1] !== "wide") g.flash(0.25 * (1 - seg(k, 0, 0.15)), "#000"); // a hard cut, not a blink
    furniture(g, s);
    clock(g, s, B);
    // what it does, a second at a time
    if (sec === 10) g.chip(T.hum, 360, 560, { size: 22, align: "center", fill: "#fffdf6" });
    if (sec === 9) [3, 3.5, 4, 4.5, 5, 5.5].forEach((t, i) => within(B, t, t + 0.5) && g.chip(T.tap, i % 2 ? 380 : 160, 820 - (i % 3) * 40, { size: 30, align: "center", scale: pop(B, t, 0.2) }));
    if (sec === 8) g.telop(T.spin, 380, 560, 54, { fill: "#fff", scale: pop(B, 6.1, 0.25), rot: Math.sin(B * 6) * 0.2 });
    if (sec === 7) {
      g.bubble(T.fast, 260, 640, { size: 28, scale: pop(B, 9.2, 0.25), max: 380 });
      g.chip(T.still, 440, 400, { size: 20, align: "center", fill: "#fff3c4", scale: pop(B, 10.4, 0.3) });
    }
    if (sec === 6) g.bubble(T.broken, 300, 640, { size: 34, scale: pop(B, 12.3, 0.3), max: 300 });
    if (sec === 5) g.chip(T.warm, W / 2, 560, { size: 24, align: "center", fill: "#fff3c4", scale: pop(B, 15.3, 0.3) });
    if (sec === 4) g.bubble(T.hold, 200, 620, { size: 32, scale: pop(B, 18.2, 0.25), max: 260 });
  },
};

/** 3: it cracks, and goes. */
const crack = {
  id: "crack", beats: 3, blink: 0,
  draw(g, s) {
    const { b, T } = s;
    const B = 21 + b;
    const at = CUTS.findLast(([from]) => B >= from);
    const up = ease.in(seg(B, LAUNCH, LAUNCH + 1));
    const r = B < 22 ? { pose: "attack", dx: Math.sin(s.t * 70) * 7, ghosts: 3, power: 0.4 } : { pose: B < LAUNCH ? "attack" : "win", y: FEET - 14 * seg(B, 22, LAUNCH) - up * 1200, dx: B < LAUNCH ? Math.sin(s.t * 80) * 6 : 0, power: B < LAUNCH ? 0.6 + 0.3 * seg(B, 22, LAUNCH) : 1.5, ghosts: B < LAUNCH ? 2 : 0, sy: 1 + up * 0.25, sx: 1 - up * 0.1 };
    const shake = B < LAUNCH ? 10 : jolt(B, LAUNCH, 30, 1) + 6;
    lens(g, at[1], B - at[0], shake, Math.floor(s.t * 30), () => {
      site(g, s, B, r, { smoke: B < LAUNCH ? 1 : 1.3 + up, scorch: up });
      if (B >= LAUNCH) g.streaks(4, { count: 10, color: "rgba(255,255,255,0.7)", len: 160, angle: Math.PI / 2, shift: s.t * 2000, top: 150, bottom: 760 });
    });
    furniture(g, s);
    clock(g, s, B);
    g.telop(T.cant, W / 2, 610, 104, { fill: "#ff6b6b", scale: B < LAUNCH ? slam(b, 0.02, 0.3) : 0, rot: -0.07 });
    g.telop(T.liftoff, W / 2, 620, 96, { fill: "#ffe14d", scale: slam(B, LAUNCH, 0.3), rot: 0.05 });
    if (B >= LAUNCH) g.flash(0.85 * (1 - seg(B, LAUNCH, LAUNCH + 0.4)));
  },
};

/** 2 and 1: up through the clouds, then out where there is nothing to wait for. */
const up = {
  id: "up", beats: 6, blink: 0,
  draw(g, s) {
    const { b, T } = s;
    const B = 24 + b;
    if (b < 3) {
      shaken(g, 4, Math.floor(s.t * 30), () => {
        g.sky("#4f97e6", "#c4e6ff");
        for (let i = 0; i < 8; i++) {
          const y = ((rnd(i + 30) * 1300 + s.t * 1700) % 1300) - 200;
          g.puff(30 + rnd(i * 2.3) * (W - 60), y, 40 + rnd(i) * 30, 0.95);
        }
        g.streaks(12, { count: 12, color: "rgba(255,255,255,0.75)", len: 240, angle: Math.PI / 2, shift: s.t * 2400, top: -100, bottom: H });
        const x = 220 + Math.sin(s.t * 9) * 8;
        flame(g, x, 784, 1.4, s.t);
        g.mochi(HERO, "win", x, 780, 270, { wear: fins, rot: Math.sin(s.t * 9) * 0.04, sy: 1.12, sx: 0.94 });
        g.mochi(HERO, "win", x, 820, 270, { wear: fins, alpha: 0.25, sy: 1.12, sx: 0.94 });
      });
      g.bubble(T.bye, 330, 600, { size: 34, scale: pop(b, 0.3, 0.25), max: 260, side: 0.2 });
    } else {
      const k = b - 3;
      g.fill("#1b1840");
      for (let i = 0; i < 40; i++) g.oval(rnd(i + 3) * W, rnd(i + 60) * H, 1.5 + rnd(i) * 2, 1.5 + rnd(i) * 2, `rgba(255,255,255,${(0.4 + 0.6 * hop(B, rnd(i))).toFixed(2)})`, null, 0);
      g.oval(W / 2, 1320, 600, 600, "#ff9fb8", INK, 5);
      g.oval(W / 2, 1320, 600, 600, null, "rgba(255,255,255,0.35)", 22);
      g.oval(150, 790, 60, 18, "rgba(255,255,255,0.35)", null, 0);
      const drift = Math.sin(s.t * 2) * 10;
      flame(g, 230 + drift, 804, 0.25 * (1 - seg(k, 0, 1)), s.t);
      g.mochi(HERO, k < 0.6 ? "win" : "idle", 230 + drift, 800 - k * 8, 220, { wear: fins, rot: 0.12 * Math.sin(s.t * 1.5) });
      g.star(90, 600, 18, "#fff3a8", { rot: s.t });
      g.star(450, 380, 14, "#fff3a8", { rot: -s.t });
      g.bubble(T.now, 330, 640, { size: 32, scale: pop(k, 0.6, 0.3), max: 250, side: 0.1 });
    }
    furniture(g, s);
    clock(g, s, B);
  },
};

/** 0: right on time, for nobody. */
const zero = {
  id: "zero", beats: 3, blink: 0,
  draw(g, s) {
    const { b, T } = s;
    const B = ZERO + b;
    lens(g, "wide", b * 0.5, jolt(b, 0, 10, 0.5), Math.floor(s.t * 30), () => {
      site(g, s, B, { gone: true }, { crowd: "win", flag: seg(b, 0, 0.5), smoke: 0.9 - b * 0.25, scorch: 1 });
      confetti(g, b - 0.1, 3);
    });
    furniture(g, s);
    clock(g, s, B);
    g.chip(T.zero, W / 2, 560, { size: 24, align: "center", fill: "#7cf29a", scale: pop(b, 0.15, 0.3) });
    g.chip(T.nobody, W / 2, 640, { size: 24, align: "center", fill: "#fff3c4", scale: pop(b, 1.2, 0.3) });
  },
};

/** It comes back down, and the clock goes back to 10. The last beats are the first again. */
const back = {
  id: "back", beats: 12, blink: 0,
  draw(g, s) {
    const { b: k, T } = s;
    const B = 33 + k;
    const c = g.c;
    const fall = ease.in(seg(k, 0.6, LAND - 33));
    const landed = B >= LAND;
    let r;
    if (B >= HOME) r = homeRocket(B);
    else if (B >= REWIND) r = { pose: "idle", y: FEET - Math.sin(seg(B, REWIND, HOME - 0.3) * Math.PI) * 60 };
    else if (landed) r = { pose: "down", sy: lerp(0.72, 1, ease.back(seg(B, LAND, LAND + 0.6))), sx: lerp(1.25, 1, ease.back(seg(B, LAND, LAND + 0.6))) };
    else if (k < 0.6) r = { gone: true };
    else r = { pose: "hurt", y: lerp(-200, FEET, fall), rot: (1 - fall) * Math.PI * 3 };
    const rewinding = within(B, REWIND, HOME);
    lens(g, "wide", 0, jolt(B, LAND, 22), Math.floor(s.t * 30), () => {
      site(g, s, B, r, { flag: B < REWIND ? 1 : 1 - seg(B, REWIND, REWIND + 1), smoke: landed && B < REWIND ? 1 - seg(B, LAND, REWIND) : 0, scorch: B < REWIND ? 1 : 1 - seg(B, REWIND, HOME - 0.5), crowd: "idle" });
      if (!landed && k >= 0.6) g.oval(PAD, 808, 30 + fall * 80, 7, "rgba(40,30,30,0.35)", null, 0);
      if (landed && B < LAND + 1.2) g.puff(PAD, 800, 60 * (1 + seg(B, LAND, LAND + 1)), 1 - seg(B, LAND + 0.4, LAND + 1.2));
      if (B >= HOME) humming(g, B, PAD + 70, 560);
    });
    if (rewinding) {
      // the tape going back: lines across the picture, and a wash of blue
      g.flash(0.12, "#3c5a9a");
      for (let i = 0; i < 5; i++) {
        const y = frac(rnd(i) + s.t * 2.2) * H;
        c.fillStyle = "rgba(255,255,255,0.35)";
        c.fillRect(0, y, W, 4 + rnd(i + 4) * 8);
      }
    }
    furniture(g, s);
    clock(g, s, B);
    if (k < 0.6 || (!landed && k < 2)) g.chip(T.up, 150, 700, { size: 26, align: "center", scale: pop(k, 0.2, 0.2) });
    if (within(B, LAND, LAND + 1.4)) g.telop(T.thud, W / 2, 590, 76, { fill: "#fff", scale: slam(B, LAND, 0.25), rot: -0.05 });
    if (within(B, LAND + 1.4, REWIND)) g.bubble(T.again, 300, 600, { size: 30, scale: pop(B, LAND + 1.4, 0.3), max: 300 });
    if (rewinding) {
      g.at(W / 2, 560, { scale: pop(B, REWIND, 0.2) }, () => {
        g.rr(-110, -26, 220, 52, 26, "rgba(20,14,12,0.8)", null, 0);
        for (const dx of [-80, -58]) {
          g.path([[dx + 18, -12], [dx, 0], [dx + 18, 12]]);
          g.paint("#fff", null, 0);
        }
        g.text(T.rewind, 18, 1, 22, { fill: "#fff", max: 130 });
      });
    }
    if (B >= HOME) g.chip(T.hum, 360, 560, { size: 22, align: "center", fill: "#fffdf6", scale: pop(B, HOME, 0.3) });
  },
};

// ------------------------------------------------------------------ the sound
// The band is written at 150 and played at 180 by makeShow: so are the noises below (one beat of theirs is one beat).

const BAND_BEAT = 60 / 150; // seconds in one of the band's own beats, before makeShow plays it at 180
const kick = (at) => shifted([{ w: "noise", f: 500, f2: 110, t: 0, d: 0.055, v: 0.34 }, { w: "tri", f: 150, f2: 50, t: 0, d: 0.1, v: 0.45 }], at);
const snare = (at) => shifted([{ w: "noise", f: 2600, f2: 1300, t: 0, d: 0.07, v: 0.24 }], at);
/** The clock on every beat: tick, tock. */
const tick = (at) => shifted([{ w: "p12", f: at % 2 ? 1568 : 2093, f2: at % 2 ? 1568 : 2093, t: 0, d: 0.025, v: 0.2 }], at);
/** Four on the floor, a snare on the off beats, and the clock: `from` to `to` beats. */
const groove = (from, to, { snares = true, ticks = true } = {}) => {
  const out = [];
  for (let i = Math.ceil(from); i < to; i++) {
    out.push(...kick(i));
    if (snares && i % 2) out.push(...snare(i));
    if (ticks) out.push(...tick(i));
  }
  return out;
};
const HOMEBAND = (beats) => band(beats, { chords: ["C", "Am", "F", "G"], drums: "hhhhhhhh", bass: 0.42, arp: 0.07, riff: ["0-2-4-2-", "0-2-4-2-", "0-2-3-2-", "4-3-2-1-"], wave: "p25", lead: 0.2 });

const MUSIC = {
  wait: () => [
    ...HOMEBAND(9), ...groove(0, 9, { snares: false }),
    ...shifted(band(6, { chords: ["Dm", "G", "Em"], drums: "hhhhhhhh", bass: 0.45, arp: 0.1, riff: ["01230123", "01240124", "02420242"], wave: "p25", lead: 0.22 }), 9),
    ...shifted(band(6, { chords: ["F", "G", "E7"], drums: "hshshshs", bass: 0.5, arp: 0.13, riff: ["02420242", "13431343", "44444444"], wave: "p50", lead: 0.22 }), 15),
    ...groove(9, 21),
  ],
  crack: () => [
    ...band(2, { chords: ["E7"], drums: "kkkkkkkk", bass: 0.5, arp: 0.15, riff: ["4444____"], lead: 0.26 }),
    ...shifted([{ w: "tri", f: 110, f2: 40, t: 0, d: 0.9, v: 0.9 }, { w: "noise", f: 1800, f2: 200, t: 0, d: 0.4, v: 0.6 }], 2),
    ...shifted(band(1, { chords: ["C"], drums: "k.k.k.k.", bass: 0.5, arp: 0.12, riff: ["4_______"], lead: 0.3 }), 2),
  ],
  up: () => [
    ...band(3, { chords: ["C", "G"], drums: "hshshshs", bass: 0.45, arp: 0.14, riff: ["01234_4_"], lead: 0.26 }), ...groove(0, 3),
    ...shifted(band(3, { chords: ["Fmaj7"], drums: "..h...h.", bass: 0.2, arp: 0.05, riff: ["4_______"], wave: "soft", lead: 0.3 }), 3),
  ],
  zero: () => [...band(3, { chords: ["C"], drums: "h.h.h.h.", bass: 0.15, arp: 0.03 }), ...shifted(tone("p50", 392, 330, 1.2 * BAND_BEAT, 0.25), 1.8)],
  back: () => [
    ...shifted(tone("p50", 2200, 300, 2.4 * BAND_BEAT, 0.22), 0.6), ...band(3, { chords: ["C"], drums: "h.h.h.h.", bass: 0.1, arp: 0 }),
    ...shifted(band(3, { chords: ["Am"], drums: "h...h...", bass: 0.3, arp: 0.05, riff: ["2___0___"], wave: "soft", lead: 0.3 }), 3),
    ...shifted([...tone("p25", 1400, 300, 1.2 * BAND_BEAT, 0.22), ...tone("p25", 300, 1400, 1.2 * BAND_BEAT, 0.22).map((v) => ({ ...v, t: 1.2 * BAND_BEAT }))], 6), ...shifted(band(2.5, { chords: ["G"], drums: "hhhhhhhh", bass: 0.3, arp: 0.1 }), 6),
    ...shifted(band(3.5, { chords: ["G"], drums: "hhhhhhhh", bass: 0.42, arp: 0.07, riff: ["4-3-2-1-"], wave: "p25", lead: 0.2 }), 8.5), ...groove(8.5, 12, { snares: false }),
  ],
};

const CUES = {
  wait: (T) => [
    [0.15, { say: T.hum, who: "host" }, 0.6],
    ...[3, 6, 9, 12, 15, 18].map((at) => [at, "count", 0.5]),
    ...[3, 3.5, 4, 4.5, 5, 5.5].map((at) => [at, "block", 0.5]),
    ...[6.1, 6.6, 7.1, 7.6, 8.1, 8.6].map((at) => [at, "swish", 0.6]),
    [9.2, { say: T.fast, who: "host" }, 0.8], ...[9.3, 9.6, 9.9, 10.2, 10.5].map((at) => [at, "select", 0.25]), [10.4, "huh", 0.35],
    [12.1, "pon", 0.5], [12.3, { say: T.broken, who: "host" }, 0.9],
    [15, "cloud", 0.45], [15.3, { say: T.warm, who: "host" }, 0.7], [16.5, "cloud", 0.4],
    [18.2, { say: T.hold, who: "host", slow: true }, 0.8], ...[18, 19, 20].map((at) => [at, "shake", 0.5]),
  ],
  crack: (T) => [[0, "count", 0.6], [0, "error", 0.5], [0.05, { say: T.cant, who: "host" }, 1], [1, "charge", 0.6], [2, "turbo", 0.9], [2, "bighit", 1], [2.05, "superfx", 0.5], [2.1, { say: T.liftoff, who: "crowd" }, 0.6]],
  up: (T) => [[0, "count", 0.5], [0, "turbo", 0.5], [0.3, { say: T.bye, who: "host" }, 0.9], [3, "count", 0.5], [3.1, "star", 0.35], [3.6, { say: T.now, who: "host", slow: true }, 0.85]],
  zero: (T) => [[0, "go", 0.6], [0.1, "lap", 0.6], [0.15, "candy", 0.5], [0.2, "good", 0.4], [0.3, { say: T.go, who: "crowd" }, 0.5], [1.2, "huh", 0.5]],
  back: (T) => [
    [0.2, "huh", 0.3], [3, "bighit", 1], [3, "pon", 0.7], [4.4, { say: T.again, who: "host", slow: true }, 0.8],
    [6, "special", 0.5], [8.4, "select", 0.4], [8.65, { say: T.hum, who: "host" }, 0.6],
  ],
};

export const show = makeShow({
  id: "rocket-wait",
  host: HERO,
  text: TEXT,
  cast: [KEEPER, ...CROWD.map(([id]) => id)],
  scenes: [wait, crack, up, zero, back, ctaScene(9)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("A5"), crowd: note("E5") },
  blink: 0,
  bar: "#ff6b6b",
  bpm: BPM,
});
