// 【ジムカーナ】: an extreme drift video from Rocket Can't Wait. Rocket Mochi puts a gratin in the microwave, sees
// "3:00", and cannot wait three minutes. So it takes its rally car out and drifts through the whole town while the
// microwave runs: sideways through a line of cones, smoking donuts round Sloth Mochi (who is still crossing the road
// and does not notice), a slow-motion jump over Penguin Mochi's orderly queue (Penguin, who does not fly, watches a
// car fly), and a figure in the plaza whose tyre marks, seen from above, are a giant 3. It slides home and bursts
// into the kitchen as the microwave goes ding, exactly on time. Then the microwave says: now let it stand for three
// minutes. 144 BPM, 54 beats (22.5 s), then the card. The timer in the corner is the microwave's, all the way.
//   node scripts/make-show-video.mjs rocket-drift ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam, clamp } from "./stage.js";
import { BEAT, frac, hop, bob, within, shaken, jolt, sweat, ctaScene, band, shifted, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "rocket";
const BPM = 144;
const SEC = 60 / BPM; // one beat, in seconds
const RED = "#ff4b3e";
const SCENE = { kitchen: 8, launch: 6, slalom: 10, jump: 10, three: 10, home: 10 };
// Where the scenes begin, in beats from the start
const FROM = {};
Object.keys(SCENE).reduce((at, id) => ((FROM[id] = at), at + SCENE[id]), 0);
const PRESS = 0.8; // the microwave is started on this beat of the kitchen
const LAST3 = FROM.home + 0.6, DING = FROM.home + 3; // its last three seconds are counted out at home

const TEXT = {
  ja: {
    channel: "ロケット まてない", beep: "ピッ", three: "レンジで 3ぷん…？", cant: "ムリ。", keys: "ちゃりん",
    title: "ロケット\nジムカーナ", until: "レンジが おわる まで", mw: "レンジ", onboard: "しゃない", banner: "ロケット ジムカーナ",
    sloth: "…いま なにか\nとおった？", slow: "スローモーション", queue: "ならんで ください", penguin: "…とべるん だ。",
    three2: "3！", love: "3が いちばん すき！",
    ding: "チン！", made: "まにあった！", stand: "そのまま\n3ぷん むらしてね", again: "また 3ぷん…？", next: "つづく（3ぷんご）",
    ctaLine: "しゃしんで かたちが かわる もち：むりょうで あそぶ",
  },
  en: {
    channel: "Rocket Can't Wait", beep: "beep", three: "3 minutes in the microwave...?", cant: "Can't.", keys: "jingle",
    title: "ROCKET\nGYMKHANA", until: "until the microwave is done", mw: "MICROWAVE", onboard: "ONBOARD", banner: "ROCKET GYMKHANA",
    sloth: "...did something\njust go by?", slow: "SLOW MOTION", queue: "PLEASE QUEUE", penguin: "...so it CAN fly.",
    three2: "3!", love: "3 is my favourite!",
    ding: "DING!", made: "Made it!", stand: "Now let it stand\nfor 3 minutes", again: "ANOTHER 3 minutes...?", next: "To be continued (in 3 minutes)",
    ctaLine: "A mochi shaped by your photos: play FREE",
  },
};

// ------------------------------------------------------------------ the microwave, all through the video

/** Seconds left on the microwave at second `t` of the video: real seconds in the kitchen, then the drive squeezes
 * two minutes and fifty-odd seconds into a few, and the last three are counted out at home. */
function left(t) {
  const b = t / SEC;
  const real = 180 - Math.max(0, b - PRESS) * SEC;
  if (b < FROM.launch) return real;
  const atLaunch = 180 - (FROM.launch - PRESS) * SEC;
  if (b < LAST3) return lerp(atLaunch, 3, seg(b, FROM.launch, LAST3));
  return lerp(3, 0, seg(b, LAST3, DING));
}
const clockText = (sec) => {
  const n = Math.max(0, Math.ceil(sec - 1e-6));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
};
/** The microwave's time, in the corner, while Rocket Mochi is out. */
function timer(g, s) {
  g.chip(`${s.T.mw} ${clockText(left(s.t))}`, W - 24, 120, { size: 21, fill: "#1f2a24", color: "#7dff9a", align: "right" });
}

// ------------------------------------------------------------------ the kitchen

const MW = { x: 60, y: 450, w: 280, h: 190 };
function kitchen(g, s, { running = true, panel = true } = {}) {
  g.fill("#dff3ea");
  for (let x = 0; x < W; x += 60) g.line(x, 0, x, 640, "rgba(90,140,120,0.18)", 2);
  for (let y = 0; y < 640; y += 60) g.line(0, y, W, y, "rgba(90,140,120,0.18)", 2);
  // the window onto the street
  g.rr(40, 170, 230, 200, 10, "#bfe6ff", INK, 5);
  g.c.fillStyle = "#9aa0aa";
  g.c.fillRect(44, 312, 222, 54);
  g.line(155, 170, 155, 370, INK, 4);
  g.rr(310, 300, 190, 16, 4, "#c98b5a", INK, 4); // a shelf, and three mugs on it (three: its favourite number)
  for (let i = 0; i < 3; i++) g.rr(330 + i * 58, 254, 40, 46, 8, ["#ffb0a8", "#ffe14d", "#9fd6ff"][i], INK, 4);
  // the counter and its cupboards
  g.rr(-10, 640, W + 20, 34, 6, "#c98b5a", INK, 5);
  g.c.fillStyle = "#f3d9b1";
  g.c.fillRect(0, 674, W, H - 674);
  for (const x of [20, 190, 360]) g.rr(x, 700, 150, 230, 10, "#f6e2c2", INK, 4);
  // the microwave
  const { x, y, w, h } = MW;
  g.rr(x, y, w, h, 18, "#f4f4f2", INK, 5);
  g.rr(x + 16, y + 18, 180, h - 36, 10, running ? "#ffe9a8" : "#2b3340", INK, 4);
  const spin = running ? Math.sin(s.t * 2.2) * 18 : 0;
  g.oval(x + 106 + spin * 0.3, y + h - 42, 56, 14, "#fff", INK, 3);
  g.oval(x + 106 + spin * 0.3, y + h - 52, 42, 14, "#f2b950", INK, 3); // the gratin, going round
  if (panel) {
    g.rr(x + 206, y + 22, 62, 34, 6, "#132018", INK, 3);
    g.text(clockText(left(s.t)), x + 237, y + 40, 20, { fill: "#7dff9a", max: 56 });
  }
  for (let i = 0; i < 3; i++) g.oval(x + 237, y + 86 + i * 34, 12, 12, "#d9dde3", INK, 3);
}

// ------------------------------------------------------------------ the car

/** The rally car from the side: (x, y) where its wheels meet the road, nose to the right. Rocket Mochi sits up in it. */
function carSide(g, s, x, y, { rot = 0, scale = 1, pose = "idle", wheel = 0 } = {}) {
  g.at(x, y, { rot, scale }, () => {
    g.c.beginPath();
    g.c.arc(-8, -88, 70, Math.PI * 1.05, Math.PI * 1.95);
    g.paint(null, INK, 9); // the roll bar
    g.mochi(HOST, pose, 4, -64, 118, { wear: ["shades"] });
    g.rr(-196, -128, 52, 14, 5, "#1f1f26", INK, 3); // the wing
    g.line(-172, -114, -164, -88, INK, 6);
    g.path([[-170, -30], [-170, -80], [-128, -92], [-40, -96], [70, -96], [128, -82], [172, -58], [172, -30]]);
    g.paint(RED, INK, 5);
    g.rr(-168, -66, 338, 12, 4, "#fff", null, 0);
    g.oval(-30, -58, 24, 24, "#fff", INK, 3.5);
    g.text("3", -30, -57, 28, { fill: INK });
    g.oval(166, -70, 9, 7, "#ffe14d", INK, 3);
    g.rr(-184, -44, 18, 10, 4, "#9aa1ad", INK, 3);
    for (const wx of [-110, 110]) {
      g.oval(wx, -28, 32, 32, "#2f2f38", INK, 4);
      g.oval(wx, -28, 14, 14, "#c7ccd6", INK, 3);
      for (let k = 0; k < 3; k++) {
        const a = wheel + (k * Math.PI * 2) / 3;
        g.line(wx, -28, wx + Math.cos(a) * 12, -28 + Math.sin(a) * 12, INK, 3);
      }
    }
  });
}
/** The car from above, nose pointing along `heading` (0 is up the screen). */
function carTop(g, x, y, heading, { steer = 0 } = {}) {
  g.at(x, y, { rot: heading }, () => {
    for (const [wx, wy, front] of [[-36, -36, true], [36, -36, true], [-36, 38, false], [36, 38, false]]) {
      g.at(wx, wy, { rot: front ? steer : 0 }, () => g.rr(-8, -15, 16, 30, 5, "#2f2f38", INK, 3));
    }
    g.rr(-34, -62, 68, 124, 18, RED, INK, 4.5);
    g.rr(-8, -62, 16, 124, 4, "#fff", null, 0);
    g.rr(-27, -40, 54, 20, 6, "#bfe6ff", INK, 3);
    g.text("3", 0, -50, 15, { fill: INK });
    g.oval(0, 4, 20, 22, "#fde3d6", INK, 3); // Rocket Mochi, from above: round, with a point to the front
    g.path([[-8, -12], [0, -24], [8, -12]]);
    g.paint("#fde3d6", INK, 3);
    g.rr(-38, 52, 76, 12, 4, "#1f1f26", INK, 3);
  });
}
/** Where the rear wheels of a car at (x, y) facing `heading` are, left and right. */
function rear(x, y, heading) {
  const c = Math.cos(heading), s = Math.sin(heading);
  const at = (lx, ly) => [x + lx * c - ly * s, y + lx * s + ly * c];
  return [at(-30, 40), at(30, 40), at(0, 46)];
}
/** A car's path `pos(b)` (world x, y), with where it faces: along the way it goes, plus `slip` of a drift. */
function steer(pos, b, slip = 0) {
  const p = pos(b), a = pos(b - 0.02), z = pos(b + 0.02);
  const heading = Math.atan2(z.x - a.x, -(z.y - a.y));
  return { ...p, heading: heading + slip };
}
/** Black tyre marks behind the car from beat `from` to `b`, drawn through `view` (world to screen). */
function marks(g, path, from, b, view, { width = 8, alpha = 0.6, step = 0.05, spread = null } = {}) {
  if (b <= from) return;
  for (const side of [0, 1]) {
    const pts = [];
    for (let k = from; k <= b; k += step) {
      const p = path(k);
      // `spread`: two lines that far either side of the path itself, instead of where the back wheels were
      const r = spread === null ? rear(p.x, p.y, p.heading)[side] : [p.x + Math.cos(p.heading) * spread * (side ? 1 : -1), p.y + Math.sin(p.heading) * spread * (side ? 1 : -1)];
      pts.push(view(r[0], r[1]));
    }
    if (pts.length > 1) {
      g.path(pts, false);
      g.paint(null, `rgba(35,35,45,${alpha})`, width);
    }
  }
}
/** Tyre smoke: puffs left behind over the last beat and a half, growing and fading. */
function smoke(g, path, b, view, { from = -Infinity, size = 1 } = {}) {
  const step = 0.12;
  const last = Math.floor(b / step) * step;
  for (let k = 12; k >= 0; k--) {
    const at = last - k * step;
    if (at < from) continue;
    const age = b - at;
    const p = path(at);
    const r = rear(p.x, p.y, p.heading)[2];
    const [x, y] = view(r[0], r[1]);
    g.puff(x + rnd(Math.round(at * 100)) * 20 - 10, y - age * 30, (16 + age * 44) * size, 0.85 * (1 - age / 1.6));
  }
}
function cone(g, x, y) {
  g.rr(x - 20, y - 20, 40, 40, 8, "#ff8a3d", INK, 3.5);
  g.oval(x, y, 14, 14, "#fff", INK, 3);
  g.oval(x, y, 7, 7, "#ff8a3d", INK, 2.5);
}

/** The mochi who came out to watch, along the pavements: they cheer whenever it goes past. */
const FANS = ["mochi", "pizza", "carnival", "cuckoo", "dj", "pinata"];
function fan(g, s, i, x, y) {
  g.mochi(FANS[i % FANS.length], "win", x, y - hop(s.b * 2, i * 0.37) * 12, 92, { flip: x > W / 2 });
}
/** The camera inside the car: Rocket Mochi in its sunglasses at the wheel, and how fast it is going. */
function onboard(g, s, speed) {
  const x = 24, y = 690, w = 168, h = 150;
  g.rr(x, y, w, h, 14, "#20242c", INK, 5);
  g.c.save();
  g.c.beginPath();
  g.c.roundRect(x + 4, y + 4, w - 8, h - 8, 10);
  g.c.clip();
  g.fill("#3a4250");
  g.mochi(HOST, "attack", x + w / 2 + Math.sin(s.t * 9) * 5, y + h + 30, 150, { wear: ["shades"], rot: Math.sin(s.t * 5) * 0.08 });
  g.c.beginPath();
  g.c.arc(x + w / 2, y + h + 26, 64, Math.PI * 1.15, Math.PI * 1.85);
  g.paint(null, "#1f1f26", 12);
  g.c.restore();
  g.chip(s.T.onboard, x + 10, y + 22, { size: 15, fill: RED, color: "#fff" });
  g.text(`${Math.round(speed)} km/h`, x + w - 12, y + h - 18, 18, { fill: "#fff", align: "right", max: 110 });
}
/** A banner over the course. */
function banner(g, s, y) {
  g.line(64, y, W - 64, y, INK, 4);
  g.rr(150, y - 4, 240, 44, 8, "#ffe14d", INK, 4);
  g.text(s.T.banner, W / 2, y + 18, 22, { fill: INK, max: 220 });
}

// ------------------------------------------------------------------ the scenes

const kitchenScene = {
  id: "kitchen", beats: SCENE.kitchen, blink: 0,
  draw(g, s) {
    const { b, t, T } = s;
    const press = lunge_(b, PRESS);
    kitchen(g, s, { running: b >= PRESS });
    const gone = ease.in(seg(b, 6.6, 7.4));
    const x = lerp(430, 900, gone) - press * 70;
    g.mochi(HOST, b >= 4.4 ? "attack" : b >= 2.2 ? "hurt" : "idle", x, 940 - (within(b, 2.2, 4.4) ? hop(b * 2) * 10 : 0), 340, { ...bob(b) });
    if (within(b, 2.2, 4.4)) sweat(g, x - 90, 640, b, 1.2);
    if (b >= 5.2 && b < 7) {
      g.at(x - 120, 760 + Math.sin(t * 20) * 4, { rot: Math.sin(t * 16) * 0.3 }, () => {
        g.oval(0, 0, 18, 18, null, "#c7ccd6", 6);
        g.rr(6, 10, 12, 44, 4, "#ffd23f", INK, 3);
        g.rr(-20, 12, 12, 40, 4, "#c7ccd6", INK, 3);
      });
      g.chip(T.keys, x - 150, 700, { size: 20, fill: "#fff", scale: pop(b, 5.2, 0.3) });
    }
    if (gone > 0) g.streaks(Math.floor(t * 10), { count: 10, color: "rgba(255,255,255,0.8)", angle: Math.PI, len: 200, top: 560, bottom: 960 });
    if (within(b, PRESS, PRESS + 1.2)) g.chip(T.beep, MW.x + 240, MW.y - 24, { size: 22, fill: "#fff", scale: pop(b, PRESS, 0.25), align: "center" });
    if (within(b, 2.2, 4.4)) g.telop(T.three, W / 2, 400, s.lang === "ja" ? 46 : 38, { fill: "#fff", edge: INK, scale: pop(b, 2.2, 0.3), max: W - 40 });
    if (b >= 4.4 && b < 6.6) g.telop(T.cant, W / 2, 400, 80, { scale: slam(b, 4.4), rot: -0.05 });
  },
};
/** Out fast, back slowly: the jab of a finger at a button. */
const lunge_ = (b, at) => ease.out(seg(b, at - 0.2, at)) * (1 - seg(b, at + 0.1, at + 0.6));

const launch = {
  id: "launch", beats: SCENE.launch,
  draw(g, s) {
    const { b, t, T } = s;
    const go = ease.in(seg(b, 3.6, 4.4));
    shaken(g, b < 3.6 ? 3 : jolt(b, 3.6, 14), Math.floor(t * 30), () => {
      g.sky("#ffb37a", "#ffe2b8", 720);
      for (let i = 0; i < 7; i++) g.rr(i * 84 - 10, 560 - rnd(i) * 160, 70, 400, 4, "#f0a088", null, 0);
      g.rr(-10, 720, W + 20, 260, 0, "#6f7079", INK, 5);
      for (let i = 0; i < 6; i++) g.rr(i * 110 - frac(go * 4) * 110, 850, 60, 10, 4, "#fff", null, 0);
      // the burnout: the back wheel spins in place and the smoke piles up behind
      const x = 210 + go * 760;
      for (let i = 0; i < 9; i++) {
        const age = frac(t * 1.4 + i / 9);
        g.puff(x - 130 - age * 220, 760 - age * 140 - rnd(i) * 40, 30 + age * 90, (1 - age) * (b < 3.6 ? clamp(b - 0.4) : 1));
      }
      fan(g, s, 0, 420, 730);
      fan(g, s, 2, 490, 740);
      carSide(g, s, x, 790 + (b < 3.6 ? Math.sin(t * 40) * 2 : 0), { scale: 0.95, rot: b < 3.6 ? -0.02 : -0.06 * (1 - go), pose: "attack", wheel: t * 30 });
      if (go > 0) g.streaks(Math.floor(t * 12), { count: 12, color: "rgba(255,255,255,0.85)", angle: Math.PI, len: 260, top: 600, bottom: 900 });
      for (let i = 0; i < 6 && b >= 4.4; i++) g.puff(rnd(i + 3) * W, 520 + rnd(i + 8) * 380, 120 * seg(b, 4.4 + i * 0.1, 5.6), 0.95);
    });
    if (b >= 1) {
      g.burst(W / 2, 310, 170, { fill: RED, scale: pop(b, 1, 0.4), rot: t * 0.4 });
      g.telop(T.title, W / 2, 310, s.lang === "ja" ? 62 : 56, { fill: "#fff", scale: slam(b, 1), rot: -0.05, max: W - 60 });
    }
    if (b >= 2.2) g.chip(T.until, W / 2, 440, { size: 24, fill: "#ffe14d", align: "center", scale: pop(b, 2.2, 0.3) });
    timer(g, s);
  },
};

// The slalom and the donuts, in the world: y goes up the street (more negative), x across it.
const SPEED = 250, AMP = 120;
const P5 = { x: W / 2 + AMP * Math.sin(5 * Math.PI * 0.9), y: -SPEED * 5 };
const RING = { x: P5.x - 150, y: P5.y, r: 150 };
const LAP = 2.2; // beats a turn round Sloth Mochi
function slalomAt(b) {
  if (b <= 5) return { x: W / 2 + AMP * Math.sin(b * Math.PI * 0.9), y: -SPEED * b };
  const a = -((Math.min(b, 9.4) - 5) / LAP) * Math.PI * 2;
  const p = { x: RING.x + RING.r * Math.cos(a), y: RING.y + RING.r * Math.sin(a) };
  if (b <= 9.4) return p;
  return { x: p.x, y: p.y - (b - 9.4) * 620 };
}
const slalomPath = (b) => steer(slalomAt, b, b <= 5 ? 0.55 * Math.cos(b * Math.PI * 0.9) : b <= 9.4 ? -0.95 : 0);
const CONES = [0, 1, 2, 3].map((k) => ({ x: W / 2, y: -SPEED * ((k + 0.5) / 0.9) }));
function slalomCam(b) {
  const follow = (k) => slalomAt(k).y - 640;
  if (b < 4.6) return follow(b);
  if (b < 9.4) return lerp(follow(4.6), RING.y - 560, ease.inOut(seg(b, 4.6, 5.6)));
  return Math.min(RING.y - 560, slalomAt(b).y - 560);
}

const slalom = {
  id: "slalom", beats: SCENE.slalom,
  draw(g, s) {
    const { b, t, T } = s;
    const cam = slalomCam(b);
    const view = (x, y) => [x, y - cam];
    // the street, the pavements, the trees
    g.fill("#7d7f88");
    g.c.fillStyle = "#d8d2c4";
    g.c.fillRect(0, 0, 64, H);
    g.c.fillRect(W - 64, 0, 64, H);
    g.line(64, 0, 64, H, INK, 4);
    g.line(W - 64, 0, W - 64, H, INK, 4);
    for (let k = -2; k < 7; k++) {
      const y = k * 260 - frac(cam / 260) * 260;
      g.oval(30, y, 26, 26, "#7cc58f", INK, 3.5);
      g.oval(W - 30, y + 130, 26, 26, "#7cc58f", INK, 3.5);
    }
    // the crossing, where Sloth Mochi is crossing, slowly
    for (let x = 84; x < W - 84; x += 52) g.rr(x, RING.y - 70 - cam, 30, 140, 4, "rgba(255,255,255,0.85)", null, 0);
    CONES.forEach((c) => cone(g, ...view(c.x, c.y)));
    for (let k = 0; k < 14; k++) {
      const y = 300 - k * 190 - cam;
      if (y > -60 && y < H + 120) fan(g, s, k, k % 2 ? W - 32 : 32, y);
    }
    banner(g, s, -SPEED * 2.6 - cam);
    const car = slalomPath(b);
    marks(g, slalomPath, Math.max(0, b - 3), b, view);
    const behind = car.y < RING.y; // the car is drawn over Sloth Mochi when it is nearer to us
    const sloth = () => g.mochi("sloth", "idle", RING.x, RING.y + 50 - cam, 130, {});
    if (!behind) sloth();
    smoke(g, slalomPath, b, view);
    carTop(g, ...view(car.x, car.y), car.heading, { steer: b <= 5 ? -0.5 * Math.cos(b * Math.PI * 0.9) : 0.6 });
    if (behind) sloth();
    if (b >= 8.2) g.bubble(T.sloth, RING.x + 40, RING.y - 90 - cam, { size: 24, scale: pop(b, 8.2, 0.3), side: 1 });
    onboard(g, s, 96 + Math.sin(b * 2.8) * 22);
    timer(g, s);
  },
};

// The jump, from the side. World x along the road; the camera keeps the car near the left.
const ROAD = 800, RAMP = [480, 600], LAND = 1300;
/** Slow in the middle of the flight: the slow motion. */
const warp = (x) => x + (0.8 * Math.sin(2 * Math.PI * x)) / (2 * Math.PI);
function jumpAt(b) {
  if (b < 2) {
    const x = 300 * b;
    const ramp = seg(x, RAMP[0], RAMP[1]);
    return { x, y: ROAD - 90 * ramp, rot: -0.55 * (ramp > 0 ? 1 : 0) * Math.min(1, ramp * 4), air: 0 };
  }
  if (b < 8) {
    const p = warp(seg(b, 2, 8));
    return { x: lerp(RAMP[1], LAND, p), y: lerp(ROAD - 90, ROAD, p) - 330 * 4 * p * (1 - p), rot: lerp(-0.55, 0.3, p), air: p };
  }
  return { x: LAND + 320 * (b - 8), y: ROAD, rot: 0, air: 1 };
}
const QUEUE = [["penguin", 880], ["koala", 950], ["owl", 1020]];

const jump = {
  id: "jump", beats: SCENE.jump,
  draw(g, s) {
    const { b, t, T } = s;
    const car = jumpAt(b);
    const cam = car.x - 220;
    const slowmo = within(b, 2.9, 7.1);
    shaken(g, jolt(b, 8, 18), Math.floor(t * 30), () => {
      g.sky("#7fcbff", "#d8f1ff", ROAD);
      for (let i = -1; i < 9; i++) {
        const x = i * 90 - frac((cam * 0.3) / 90) * 90;
        g.rr(x, 520 - rnd(i - Math.floor((cam * 0.3) / 90)) * 200, 76, 400, 4, "#b8d4ea", null, 0);
      }
      g.rr(-10, ROAD, W + 20, H - ROAD + 10, 0, "#6f7079", INK, 5);
      for (let i = -1; i < 8; i++) g.rr(i * 110 - frac(cam / 110) * 110, ROAD + 70, 60, 10, 4, "#fff", null, 0);
      // the ramp
      g.path([[RAMP[0] - cam, ROAD], [RAMP[1] - cam, ROAD - 90], [RAMP[1] - cam, ROAD]]);
      g.paint("#d9a66b", INK, 5);
      // the queue, which watches it go over
      g.line(820 - cam, ROAD, 820 - cam, 640, INK, 6);
      g.rr(760 - cam, 600, 120, 50, 8, "#fff", INK, 4);
      g.text(T.queue, 820 - cam, 625, 16, { fill: INK, max: 108 });
      QUEUE.forEach(([id, x], i) => g.mochi(id, b >= 3.4 && b < 8.6 ? "win" : "idle", x - cam, ROAD, 120, { rot: clamp((car.x - x) / 500, -1, 1) * -0.18, flip: car.x > x }));
      if (b < 2 || b >= 8) g.streaks(Math.floor(t * 12), { count: 10, color: "rgba(255,255,255,0.8)", angle: Math.PI, len: 200, top: 650, bottom: 900 });
      carSide(g, s, 220, car.y, { rot: car.rot, scale: 0.8, pose: car.air > 0.2 && car.air < 0.9 ? "win" : "attack", wheel: t * (slowmo ? 4 : 30) });
      if (b >= 8) {
        for (let i = 0; i < 8; i++) {
          const k = seg(b, 8, 8.6);
          const a = Math.PI + (i / 7) * Math.PI;
          g.line(220 + Math.cos(a) * 60 * k, ROAD + Math.sin(a) * 40 * k, 220 + Math.cos(a) * 120 * k, ROAD + Math.sin(a) * 80 * k, "#ffd23f", 5 * (1 - k) + 0.1);
        }
        g.puff(140, ROAD - 10, 40 * (1 - seg(b, 8.6, 9.6)) + 1, 1 - seg(b, 8.6, 9.6));
      }
    });
    if (slowmo) {
      g.grade("mono", 0.25);
      g.letterbox(70 * seg(b, 2.9, 3.3) * (1 - seg(b, 6.7, 7.1)));
      g.chip(T.slow, W / 2, 160, { size: 22, fill: "#fff", align: "center", scale: pop(b, 2.9, 0.3) });
    }
    if (within(b, 4.4, 7.6)) g.bubble(T.penguin, Math.max(110, 880 - cam), 660, { size: 24, scale: pop(b, 4.4, 0.3), side: 1 });
    if (!slowmo) onboard(g, s, b < 2 ? 80 + b * 20 : 112);
    timer(g, s);
  },
};

// The 3 in the plaza: two arcs, one over the other.
const TOP = { x: 270, y: 430, r: 100 }, BOTTOM = { x: 270, y: 640, r: 110 };
const START3 = { x: TOP.x + TOP.r * Math.cos(-0.9 * Math.PI), y: TOP.y + TOP.r * Math.sin(-0.9 * Math.PI) };
const END3 = { x: BOTTOM.x + BOTTOM.r * Math.cos(0.9 * Math.PI), y: BOTTOM.y + BOTTOM.r * Math.sin(0.9 * Math.PI) };
function threeAt(b) {
  if (b < 1) return { x: lerp(-90, START3.x, b), y: lerp(860, START3.y, b) };
  if (b < 4) {
    const a = -0.9 * Math.PI + ((b - 1) / 3) * 1.4 * Math.PI;
    return { x: TOP.x + TOP.r * Math.cos(a), y: TOP.y + TOP.r * Math.sin(a) };
  }
  if (b < 7) {
    const a = -0.5 * Math.PI + ((b - 4) / 3) * 1.4 * Math.PI;
    return { x: BOTTOM.x + BOTTOM.r * Math.cos(a), y: BOTTOM.y + BOTTOM.r * Math.sin(a) };
  }
  if (b < 9.2) return { x: END3.x - ease.out(seg(b, 7, 7.5)) * 20, y: END3.y + ease.out(seg(b, 7, 7.5)) * 6 };
  return { x: END3.x - 20 - ease.in(seg(b, 9.2, 10)) * 400, y: END3.y + 6 };
}
/** The marks the 3 leaves: drawn along the way it went, so the figure reads clean from above. */
const threeTrack = (b) => steer(threeAt, Math.min(b, 6.98), 0);
const threePath = (b) => (b < 7 ? steer(threeAt, b, b < 1 ? 0 : 0.8) : { ...threeAt(b), heading: steer(threeAt, 6.98, 0.8).heading - ease.out(seg(b, 7, 7.5)) * 0.9 });

const three = {
  id: "three", beats: SCENE.three,
  draw(g, s) {
    const { b, t, T } = s;
    const zoom = lerp(1.18, 0.86, ease.inOut(seg(b, 7.2, 8.4)));
    g.fill("#e9dcc6");
    g.at(W / 2, H / 2, { scale: zoom }, () => {
      g.at(-W / 2, -H / 2, {}, () => {
        for (let x = -200; x < W + 200; x += 70) g.line(x, -200, x, H + 200, "rgba(150,120,80,0.25)", 2);
        for (let y = -200; y < H + 200; y += 70) g.line(-200, y, W + 200, y, "rgba(150,120,80,0.25)", 2);
        for (const [x, y] of [[60, 220], [480, 260], [470, 800], [70, 880]]) {
          g.oval(x, y, 46, 46, "#b97a46", INK, 4);
          g.oval(x, y, 36, 36, "#7cc58f", INK, 3);
        }
        [[150, 150], [270, 140], [390, 150], [500, 420], [500, 560], [40, 560]].forEach(([x, y], i) => fan(g, s, i + 1, x, y));
        banner(g, s, 860);
        const view = (x, y) => [x, y];
        marks(g, threeTrack, 1, Math.min(b, 7), view, { width: 11, alpha: 0.75, spread: 11 });
        const car = threePath(b);
        smoke(g, threePath, b, view, { from: 0.6, size: 0.9 });
        carTop(g, car.x, car.y, car.heading, { steer: 0.6 });
      });
    });
    if (b >= 8) {
      g.telop(T.three2, W / 2, 214, 96, { scale: slam(b, 8), rot: -0.06 });
      for (let i = 0; i < 10; i++) g.star(rnd(i) * W, frac(rnd(i + 5) + (b - 8) * 0.2) * H, 12, ["#ff5a6e", "#ffd23f", "#4db8ff"][i % 3], { rot: t * 3 + i });
    }
    if (within(b, 8.4, 9.6)) g.bubble(T.love, 260, 760, { size: 26, scale: pop(b, 8.4, 0.3), side: -1 });
    if (b < 7.2) onboard(g, s, 70 + Math.sin(b * 3.4) * 14);
    timer(g, s);
  },
};

const home = {
  id: "home", beats: SCENE.home, blink: 0.5,
  draw(g, s) {
    const { b, t, T } = s;
    if (b >= 9.6) return g.fill("#000");
    const done = b >= 3;
    shaken(g, jolt(b, 3, 10), Math.floor(t * 30), () => {
      kitchen(g, s, { running: !done });
      // the car slides past the window, sideways, and stops
      if (b < 1.4) {
        g.c.save();
        g.c.beginPath();
        g.c.rect(44, 174, 222, 192);
        g.c.clip();
        const k = ease.out(seg(b, 0, 1));
        carSide(g, s, lerp(420, 150, k), 356, { scale: 0.42, rot: 0.04, pose: "attack", wheel: t * 20 });
        g.puff(lerp(520, 250, k), 330, 40, 0.8);
        g.c.restore();
      }
      const x = b < 1.2 ? 900 : lerp(900, 430, ease.out(seg(b, 1.2, 1.7)));
      const away = ease.in(seg(b, 7, 7.6));
      const pose = b >= 6.6 ? "attack" : b >= 4.8 ? "hurt" : done ? "win" : "idle";
      g.mochi(HOST, pose, x + away * 500, 940 - (within(b, 3, 4.6) ? hop(b * 2) * 26 : 0), 340, { ...bob(b) });
      if (within(b, 1.2, 1.8) || away > 0) g.streaks(Math.floor(t * 10), { count: 10, color: "rgba(255,255,255,0.85)", angle: Math.PI, len: 200, top: 560, bottom: 960 });
      if (within(b, 4.8, 6.6)) sweat(g, x - 90, 640, b, 1.2);
    });
    if (done && b < 4.6) {
      g.burst(MW.x + 140, MW.y - 40, 110, { fill: "#ffd23f", scale: pop(b, 3, 0.3), rot: t });
      g.telop(T.ding, MW.x + 140, MW.y - 40, 64, { fill: "#fff", scale: slam(b, 3) });
      g.flash(0.6 * (1 - seg(b, 3, 3.4)));
    }
    if (within(b, 3.4, 4.6)) g.bubble(T.made, 420, 560, { size: 30, scale: pop(b, 3.4, 0.3) });
    // the microwave has one more thing to say, in big green letters
    if (b >= 4.6 && b < 8.2) {
      g.at(W / 2, 330, { scale: pop(b, 4.6, 0.3) }, () => {
        g.rr(-230, -80, 460, 160, 18, "#132018", INK, 6);
        g.text(T.stand, 0, 2, 40, { fill: "#7dff9a", max: 420 });
      });
    }
    if (within(b, 5.6, 8.2)) g.telop(T.again, W / 2, 500, s.lang === "ja" ? 50 : 40, { fill: "#fff", edge: INK, scale: slam(b, 5.6), max: W - 40 });
    if (b >= 8.2) g.telop(T.next, W / 2, 420, s.lang === "ja" ? 44 : 34, { fill: "#ffe14d", scale: pop(b, 8.2, 0.4), max: W - 40 });
  },
};

// ------------------------------------------------------------------ the sound
// Its own music: rock in E minor, a square lead over an octave bass, and a tune that is this video's alone.

const SCALE = ["E4", "F#4", "G4", "A4", "B4", "C5", "D5", "E5", "F#5", "G5", "A5", "B5", "E6"];
const DRIVE = ["7-77-9a-", "9_7-5_4-", "6-66-8a-", "b_a-8-b_"];
const ROCK = "k.s.kks.";
const drive = (beats, extra = {}) =>
  band(beats, { chords: ["Em", "C", "D", "B7"], drums: ROCK, bass: 0.5, bassStyle: "octave", arp: 0.07, arpStyle: "strum", scale: SCALE, melody: DRIVE, wave: "p12", lead: 0.24, ...extra });
const REV = { voices: [{ w: "p12", f: 80, f2: 240, t: 0, d: 0.45, v: 0.3 }, { w: "p12", f: 120, f2: 300, t: 0.4, d: 0.5, v: 0.3 }, { w: "noise", f: 300, f2: 900, t: 0, d: 0.9, v: 0.12 }] };
const SCREECH = { voices: [{ w: "noise", f: 5200, f2: 4300, t: 0, d: 1.1, v: 0.12 }, { w: "p25", f: 1500, f2: 1320, t: 0, d: 1.1, v: 0.05 }] };
const BEEP = { voices: [{ w: "p50", f: 1900, t: 0, d: 0.09, v: 0.3, env: "hold" }] };
const HUM = { voices: [{ w: "tri", f: 110, t: 0, d: 3, v: 0.18, env: "hold" }] };
const TICK = { voices: [{ w: "p50", f: 1200, t: 0, d: 0.05, v: 0.25, env: "hold" }] };
const DING_ = { voices: [{ w: "tri", f: note("E6"), t: 0, d: 1.4, v: 0.55, env: "decay" }, { w: "tri", f: note("B6"), t: 0.02, d: 1.2, v: 0.3, env: "decay" }] };
const WOMP = { voices: ["E4", "D#4", "D4", "C#4"].map((n, i) => ({ w: "tri", f: note(n), f2: i === 3 ? note("A3") : note(n), t: i * 0.32, d: i === 3 ? 0.9 : 0.3, v: 0.4 })) };

const MUSIC = {
  kitchen: (beats) => band(beats, { chords: ["Em", "C"], drums: "h...h...", bass: 0.25, bassStyle: "root", arp: 0.06, arpStyle: "pad", scale: SCALE, melody: ["7---9---", "a---9---"], wave: "tri", lead: 0.18 }),
  launch: (beats) => [...band(3.6, { chords: ["Em", "Em"], drums: "k.k.k.kk", bass: 0.5, bassStyle: "octave", arp: 0 }), ...shifted(drive(beats - 3.6, { drums: "kkskkks." }), 3.6)],
  slalom: (beats) => drive(beats),
  jump: (beats) => [
    ...drive(2),
    ...shifted(band(6, { chords: ["C", "D", "Em"], drums: "k.......", bass: 0.3, bassStyle: "root", arp: 0.08, arpStyle: "pad", scale: SCALE, melody: ["c_______", "b_______", "a_______"], wave: "soft", lead: 0.22 }), 2),
    ...shifted(drive(2, { melody: ["7-9-a-b-"] }), 8),
  ],
  three: (beats) => drive(beats, { melody: ["c-b-a-9-", "a-9-7-5-", "6-8-a-c-", "b_______"] }),
  home: (beats) => [
    ...drive(3, { drums: "k.k.k.k." }),
    ...shifted(band(3, { chords: ["E", "E"], drums: "k.......", bass: 0.4, bassStyle: "root", arp: 0.1, arpStyle: "strum", scale: SCALE, melody: ["c_______"], wave: "p25" }), 3),
    ...shifted(drive(beats - 7, { drums: "kkskkks." }), 7),
  ],
  cta: (beats) => [
    ...band(beats - 1, { chords: ["C", "D", "Em", "Em"], drums: "k.s.k.s.", bass: 0.45, bassStyle: "walk", arp: 0.07, arpStyle: "updown", scale: SCALE, melody: ["5-6-7-9-", "8-6-8-a-", "b-a-9-7-", "7_______"], wave: "p25", lead: 0.24 }),
    ...shifted([{ w: "p50", f: note("E5"), t: 0, d: 0.6, v: 0.3 }, { w: "p25", f: note("B4"), t: 0, d: 0.6, v: 0.2 }, { w: "tri", f: note("E3"), t: 0, d: 0.6, v: 0.6 }], beats - 1),
  ],
};
const CUES = {
  kitchen: (T) => [[PRESS, BEEP, 0.6], [PRESS + 0.1, HUM, 0.5], [2.2, { say: T.three, who: "host", slow: true }, 0.45], [4.4, "bighit", 0.6], [4.45, { say: T.cant, who: "host" }, 0.55], [5.2, "candy", 0.4], [6.6, "turbo", 0.5]],
  launch: (T) => [[0, REV, 0.8], [1, "bighit", 0.7], [1.6, REV, 0.8], [2.2, "select", 0.4], [3.6, "turbo", 0.7], [3.6, SCREECH, 0.6], [4.4, "cloud", 0.6]],
  slalom: (T) => [[0.4, SCREECH, 0.5], [1.5, SCREECH, 0.5], [2.6, SCREECH, 0.5], [3.7, SCREECH, 0.5], [5, SCREECH, 0.6], [6.2, SCREECH, 0.6], [7.4, SCREECH, 0.6], [9.4, "turbo", 0.6], [8.2, { say: T.sloth, who: "sloth", slow: true }, 0.45]],
  jump: (T) => [[1.4, REV, 0.6], [2, "swish", 0.6], [2.9, "charge", 0.3], [4.4, { say: T.penguin, who: "penguin", slow: true }, 0.45], [8, "bighit", 0.9], [8, "block", 0.5], [8.2, SCREECH, 0.5]],
  three: (T) => [[0.6, SCREECH, 0.6], [2, SCREECH, 0.5], [3.4, SCREECH, 0.5], [4.8, SCREECH, 0.5], [6.2, SCREECH, 0.5], [7, "block", 0.5], [8, "bighit", 0.7], [8, "star", 0.5], [8.4, { say: T.love, who: "host" }, 0.5], [9.2, "turbo", 0.6]],
  home: (T) => [[0, SCREECH, 0.6], [1.2, "turbo", 0.5], [0.6, TICK, 0.5], [1.4, TICK, 0.5], [2.2, TICK, 0.5], [3, DING_, 0.9], [3.4, { say: T.made, who: "host" }, 0.55], [4.6, BEEP, 0.5], [4.8, WOMP, 0.7], [5.6, { say: T.again, who: "host", slow: true }, 0.5], [6.6, "candy", 0.4], [7, "turbo", 0.6], [8.2, "select", 0.4]],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, "hello", 0.5]],
};

export const show = makeShow({
  id: "rocket-drift",
  host: HOST,
  text: TEXT,
  cast: ["sloth", "penguin", "koala", "owl", ...FANS],
  scenes: [kitchenScene, launch, slalom, jump, three, home, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("A5"), sloth: note("C4"), penguin: note("F4") },
  blink: 0.4,
  bar: RED,
  bpm: BPM,
});
