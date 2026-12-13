// 【ナイトドリフト】: a night racing film from Rocket Can't Wait. Rocket Mochi puts a gratin in the microwave, sees
// "3:00", puts on its sunglasses and goes out. While the microwave runs it drives one lap of the town at night:
// the chase camera behind the car on a winding road (street lights, the crowd and the traffic rushing past), a low
// tracking shot along the harbour, a mountain pass seen from a drone with long ribbons of tyre smoke, and a jump in
// slow motion across a full moon. It slides home and walks in as the microwave goes ding. Then the microwave says:
// now let it stand for three minutes. 160 BPM, 68 beats (25.5 s), then the card. The time in the corner is the
// microwave's, all the way.
//   node scripts/make-show-video.mjs rocket-drift ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam, clamp } from "./stage.js";
import { frac, hop, bob, within, shaken, jolt, sweat, ctaScene, band, shifted, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "rocket";
const BPM = 160;
const SEC = 60 / BPM; // one beat, in seconds
const RED = "#ff3b47";
const PINK = "#ff4fa3", CYAN = "#4fe3ff", AMBER = "#ffc45c";
const SCENE = { kitchen: 6, ignite: 6, chase: 16, tracking: 8, pass: 10, moon: 8, arrive: 6, home: 8 };
const FROM = {}; // where each scene begins, in beats from the start
Object.keys(SCENE).reduce((at, id) => ((FROM[id] = at), at + SCENE[id]), 0);
const PRESS = 0.6; // the microwave is started on this beat of the kitchen
const LAST3 = FROM.home + 0.6, DING_AT = FROM.home + 2.4; // its last three seconds are counted out at home
/** The mochi who came out to watch the run. */
const FANS = ["mochi", "pizza", "carnival", "cuckoo", "dj", "pinata", "flamingo", "taco"];

const TEXT = {
  ja: {
    channel: "ロケット まてない", three: "レンジで 3ぷん…？", cant: "ムリ。", keys: "ちゃりん",
    title: "NIGHT DRIFT", sub: "レンジが おわる まで", mw: "レンジ", kmh: "km/h",
    made: "まにあった。", stand: "そのまま\n3ぷん むらしてね", again: "…また 3ぷん。", next: "つづく（3ぷんご）",
    ctaLine: "しゃしんで かたちが かわる もち：むりょうで あそぶ",
  },
  en: {
    channel: "Rocket Can't Wait", three: "3 minutes in the microwave...?", cant: "Can't.", keys: "jingle",
    title: "NIGHT DRIFT", sub: "until the microwave is done", mw: "MICROWAVE", kmh: "km/h",
    made: "Made it.", stand: "Now let it stand\nfor 3 minutes", again: "...another 3 minutes.", next: "To be continued (in 3 minutes)",
    ctaLine: "A mochi shaped by your photos: play FREE",
  },
};

// ------------------------------------------------------------------ the microwave, all through the film

/** Seconds left on the microwave at second `t`: real seconds in the kitchen, then the run squeezes almost three
 * minutes into twenty seconds, and the last three are counted out at home. */
function left(t) {
  const b = t / SEC;
  const real = 180 - Math.max(0, b - PRESS) * SEC;
  if (b < FROM.ignite) return real;
  const out = 180 - (FROM.ignite - PRESS) * SEC;
  if (b < LAST3) return lerp(out, 3, seg(b, FROM.ignite, LAST3));
  return lerp(3, 0, seg(b, LAST3, DING_AT));
}
const clockText = (sec) => {
  const n = Math.max(0, Math.ceil(sec - 1e-6));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
};
/** The microwave's time in the corner, and how fast the car is going, in a film's thin white lettering. */
function hud(g, s, speed = null) {
  const c = g.c;
  c.save();
  c.letterSpacing = "2px";
  g.rr(W - 214, 100, 190, 40, 8, "rgba(10,14,24,0.55)", "rgba(255,255,255,0.5)", 2);
  g.text(s.T.mw, W - 200, 120, 15, { fill: "rgba(255,255,255,0.7)", align: "left", weight: 700, max: 100 });
  g.text(clockText(left(s.t)), W - 36, 121, 22, { fill: "#7dff9a", align: "right", weight: 700, max: 70 });
  if (speed !== null) {
    g.text(String(Math.round(speed)), 40, H - 120, 54, { fill: "#fff", align: "left", weight: 700, max: 150 });
    g.text(s.T.kmh, 44, H - 82, 16, { fill: "rgba(255,255,255,0.7)", align: "left", weight: 700, max: 80 });
    c.beginPath();
    c.arc(80, H - 120, 66, Math.PI * 0.8, Math.PI * (0.8 + 1.4 * clamp(speed / 260)));
    g.paint(null, RED, 4);
  }
  c.restore();
}
/** Soft light or smoke, without an outline, fading out from its middle. */
function haze(g, x, y, r, alpha, tint = "255,255,255") {
  if (r <= 0 || alpha <= 0) return;
  const grad = g.c.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, `rgba(${tint},${0.55 * alpha})`);
  grad.addColorStop(1, `rgba(${tint},0)`);
  g.c.fillStyle = grad;
  g.c.fillRect(x - r, y - r, r * 2, r * 2);
}
const glow = (g, x, y, r, rgb, alpha = 1) => haze(g, x, y, r, alpha, rgb);

// ------------------------------------------------------------------ the kitchen

const MW = { x: 60, y: 450, w: 280, h: 190 };
function kitchen(g, s, { running = true } = {}) {
  g.fill("#1c2230");
  g.c.fillStyle = "#2a3346";
  for (let x = 0; x < W; x += 60) for (let y = (x / 60) % 2 ? 0 : 30; y < 640; y += 60) g.c.fillRect(x + 2, y + 2, 56, 26);
  glow(g, W / 2, 300, 380, "255,214,150", 0.8); // the one lamp over the counter
  g.line(W / 2, 0, W / 2, 130, INK, 4);
  g.path([[W / 2 - 56, 170], [W / 2 + 56, 170], [W / 2 + 26, 130], [W / 2 - 26, 130]]);
  g.paint("#f2c46b", INK, 4);
  g.rr(-10, 640, W + 20, 34, 6, "#8d5a3a", INK, 5);
  g.c.fillStyle = "#4a3426";
  g.c.fillRect(0, 674, W, H - 674);
  for (const x of [20, 190, 360]) g.rr(x, 700, 150, 230, 10, "#5a4030", INK, 4);
  const { x, y, w, h } = MW;
  g.rr(x, y, w, h, 18, "#d8dade", INK, 5);
  g.rr(x + 16, y + 18, 180, h - 36, 10, running ? "#ffd78a" : "#1b222d", INK, 4);
  if (running) glow(g, x + 106, y + 95, 150, "255,200,110", 0.7);
  const spin = running ? Math.sin(s.t * 2.2) * 18 : 0;
  g.oval(x + 106 + spin * 0.3, y + h - 42, 56, 14, "#fff", INK, 3);
  g.oval(x + 106 + spin * 0.3, y + h - 52, 42, 14, "#f2b950", INK, 3); // the gratin, going round
  g.rr(x + 206, y + 22, 62, 34, 6, "#0b140f", INK, 3);
  g.text(clockText(left(s.t)), x + 237, y + 40, 20, { fill: "#7dff9a", max: 56 });
  for (let i = 0; i < 3; i++) g.oval(x + 237, y + 86 + i * 34, 12, 12, "#9aa1ad", INK, 3);
}

// ------------------------------------------------------------------ the car

/** The car from behind: wing, tail lights, the number 3, and Rocket Mochi's back through the rear window. */
function carBack(g, x, y, { scale = 1, rot = 0, flame = 0, brake = 0 } = {}) {
  g.at(x, y, { scale, rot }, () => {
    const c = g.c;
    g.oval(0, 6, 150, 22, "rgba(0,0,0,0.45)", null, 0);
    for (const side of [-1, 1]) g.rr(side * 118 - 24, -50, 48, 58, 10, "#15151b", INK, 4);
    g.path([[-74, -118], [74, -118], [56, -176], [-56, -176]]);
    g.paint("#1b2333", INK, 4);
    c.save();
    g.path([[-70, -120], [70, -120], [54, -172], [-54, -172]]);
    c.clip();
    g.mochi(HOST, "back-idle", 0, -104, 96, {});
    c.restore();
    g.rr(-124, -122, 248, 96, 26, RED, INK, 5);
    g.rr(-124, -80, 248, 10, 3, "#fff", null, 0);
    for (const side of [-1, 1]) {
      glow(g, side * 86, -96, 70 + brake * 40, "255,40,60", 0.8 + brake * 0.4);
      g.rr(side * 86 - 28, -104, 56, 16, 6, "#ff2c3c", INK, 3);
    }
    g.rr(-26, -64, 52, 30, 5, "#fff", INK, 3);
    g.text("3", 0, -48, 24, { fill: INK });
    for (const side of [-1, 1]) {
      g.oval(side * 52, -24, 9, 7, "#30303a", INK, 3);
      if (flame > 0) {
        glow(g, side * 52, -16, 40 * flame, "120,170,255", 1);
        g.path([[side * 52 - 8, -22], [side * 52, -22 + 36 * flame], [side * 52 + 8, -22]]);
        g.paint("#9fd0ff", null, 0);
      }
    }
    g.rr(-150, -206, 300, 16, 5, "#111118", INK, 3);
    for (const side of [-1, 1]) g.line(side * 70, -192, side * 64, -122, INK, 7);
  });
}
/** The car from the side, nose to the right, its lights on. `dark` makes it a silhouette against the moon. */
function carSide(g, s, x, y, { rot = 0, scale = 1, pose = "attack", wheel = 0, dark = false } = {}) {
  g.at(x, y, { rot, scale }, () => {
    const c = g.c;
    if (!dark) {
      c.fillStyle = "rgba(255,240,180,0.16)"; // the headlight beam, out in front
      g.path([[166, -70], [560, -150], [560, 20]]);
      c.fill();
    }
    if (dark) c.filter = "brightness(0.12)";
    c.beginPath();
    c.arc(-8, -88, 70, Math.PI * 1.05, Math.PI * 1.95);
    g.paint(null, INK, 9);
    g.mochi(HOST, pose, 4, -64, 118, { wear: ["shades"] });
    g.rr(-196, -128, 52, 14, 5, "#111118", INK, 3);
    g.line(-172, -114, -164, -88, INK, 6);
    g.path([[-170, -30], [-170, -80], [-128, -92], [-40, -96], [70, -96], [128, -82], [172, -58], [172, -30]]);
    g.paint(RED, INK, 5);
    g.rr(-168, -66, 338, 10, 4, "#fff", null, 0);
    g.oval(-30, -56, 22, 22, "#fff", INK, 3.5);
    g.text("3", -30, -55, 26, { fill: INK });
    for (const wx of [-110, 110]) {
      g.oval(wx, -28, 32, 32, "#202028", INK, 4);
      g.oval(wx, -28, 14, 14, "#c7ccd6", INK, 3);
      for (let k = 0; k < 5; k++) {
        const a = wheel + (k * Math.PI * 2) / 5;
        g.line(wx, -28, wx + Math.cos(a) * 12, -28 + Math.sin(a) * 12, INK, 2.5);
      }
    }
    c.filter = "none";
    if (!dark) {
      glow(g, 168, -68, 60, "255,240,190", 1);
      g.oval(166, -68, 9, 7, "#fffbe0", INK, 3);
      glow(g, -170, -70, 40, "255,40,60", 0.9);
    }
  });
}
/** The car from above, nose along `heading` (0 is up the screen), its lights on. */
function carTop(g, x, y, heading) {
  g.at(x, y, { rot: heading }, () => {
    const c = g.c;
    c.fillStyle = "rgba(255,240,180,0.18)";
    g.path([[-30, -60], [-110, -300], [110, -300], [30, -60]]);
    c.fill();
    for (const [wx, wy] of [[-36, -36], [36, -36], [-36, 38], [36, 38]]) g.rr(wx - 8, wy - 15, 16, 30, 5, "#202028", INK, 3);
    g.rr(-34, -62, 68, 124, 18, RED, INK, 4.5);
    g.rr(-6, -62, 12, 124, 3, "#fff", null, 0);
    g.rr(-27, -40, 54, 20, 6, "#1b2333", INK, 3);
    g.oval(0, 6, 20, 22, "#fde3d6", INK, 3);
    g.path([[-8, -10], [0, -22], [8, -10]]);
    g.paint("#fde3d6", INK, 3);
    g.rr(-38, 52, 76, 12, 4, "#111118", INK, 3);
    for (const side of [-1, 1]) glow(g, side * 22, 62, 30, "255,40,60", 0.9);
  });
}
/** Where the back of a car at (x, y) facing `heading` is. */
const rearOf = (x, y, heading, back = 46) => [x - Math.sin(heading) * back, y + Math.cos(heading) * back];
/** A car's path `pos(b)` with where it faces: along the way it goes, plus `slip` of a drift. */
function steer(pos, b, slip = 0) {
  const p = pos(b), a = pos(b - 0.02), z = pos(b + 0.02);
  return { ...p, heading: Math.atan2(z.x - a.x, -(z.y - a.y)) + slip };
}
const fanOf = (k) => FANS[((k % FANS.length) + FANS.length) % FANS.length];

// ------------------------------------------------------------------ the scenes

const kitchenScene = {
  id: "kitchen", beats: SCENE.kitchen, blink: 0,
  draw(g, s) {
    const { b, t, T } = s;
    kitchen(g, s, { running: b >= PRESS });
    const gone = ease.in(seg(b, 5.2, 6));
    const x = 430 + gone * 520;
    const cool = b >= 4.4;
    g.mochi(HOST, cool ? "win" : b >= 1.4 ? "hurt" : "idle", x, 940, 340, { ...bob(b), wear: cool ? ["shades"] : null });
    if (within(b, 1.4, 2.8)) sweat(g, x - 90, 640, b, 1.2);
    if (within(b, 3.6, 5.2)) {
      g.at(x - 130, 770 + Math.sin(t * 20) * 4, { rot: Math.sin(t * 16) * 0.3 }, () => {
        g.oval(0, 0, 18, 18, null, "#c7ccd6", 6);
        g.rr(6, 10, 12, 44, 4, "#ffd23f", INK, 3);
        g.rr(-20, 12, 12, 40, 4, "#c7ccd6", INK, 3);
      });
      g.chip(T.keys, x - 160, 710, { size: 20, fill: "#fff", scale: pop(b, 3.6, 0.3) });
    }
    if (within(b, 1.4, 2.8)) g.telop(T.three, W / 2, 380, s.lang === "ja" ? 46 : 36, { fill: "#fff", edge: INK, scale: pop(b, 1.4, 0.3), max: W - 40 });
    if (within(b, 2.8, 4.4)) g.telop(T.cant, W / 2, 380, 84, { fill: "#fff", scale: slam(b, 2.8), rot: -0.04 });
    g.letterbox(60);
  },
};

const ignite = {
  id: "ignite", beats: SCENE.ignite, blink: 0,
  draw(g, s) {
    const { b, t, T } = s;
    const door = ease.inOut(seg(b, 0.2, 2.2));
    const go = ease.in(seg(b, 4.4, 5.2));
    const rev = (at) => Math.max(0, 1 - Math.abs(b - at) * 3);
    shaken(g, b < 4.4 ? 1.5 + rev(1.6) * 4 + rev(2.8) * 4 : 0, Math.floor(t * 30), () => {
      // the garage door goes up on the night outside
      g.sky("#0b1030", "#3a2560", 560);
      g.c.fillStyle = "#11131c";
      g.c.fillRect(0, 0, W, 560 * (1 - door));
      for (let i = 0; i * 40 < 560 * (1 - door); i++) g.line(0, i * 40, W, i * 40, "rgba(255,255,255,0.06)", 2);
      g.c.fillStyle = "#15171f";
      g.c.fillRect(0, 560, W, H - 560);
      glow(g, W / 2, 560, 420 * door + 1, "180,140,255", 0.5);
      carBack(g, W / 2, lerp(900, 600, go), { scale: lerp(1.15, 0.3, go), flame: Math.max(rev(1.6), rev(2.8), go > 0 ? 1 - go : 0), brake: within(b, 0.3, 4.4) ? 1 : 0 });
      for (let i = 0; i < 6 && b >= 4.4; i++) haze(g, W / 2 + (rnd(i) - 0.5) * 500, 880 - rnd(i + 2) * 200, 300 * seg(b, 4.4 + i * 0.08, 5.8), 0.9);
    });
    // the title, in a film's thin lettering
    if (within(b, 1.8, 4.6)) {
      const a = seg(b, 1.8, 2.4) * (1 - seg(b, 4.2, 4.6));
      g.c.save();
      g.c.letterSpacing = `${Math.round(lerp(30, 12, ease.out(seg(b, 1.8, 3))))}px`;
      g.text(T.title, W / 2 + 6, 300, 52, { fill: `rgba(255,255,255,${a})`, weight: 700, max: W - 40 });
      g.c.restore();
      g.line(W / 2 - 130 * a, 340, W / 2 + 130 * a, 340, `rgba(255,59,71,${a})`, 3);
      g.text(T.sub, W / 2, 372, 20, { fill: `rgba(255,255,255,${0.8 * a})`, weight: 700 });
    }
    g.letterbox(60);
    if (b >= 2) hud(g, s);
  },
};

// The chase camera: a road that curves away to the horizon, drawn a strip at a time.
const HOR = 430;
const TRAVEL = 60; // world units a beat
/** How hard the road bends at beat b of the chase: left, right, left. */
const bendAt = (b) => 0.95 * Math.sin(((b - 1) * Math.PI) / 5) * seg(b, 0.4, 1.4);
/** How far round the car has turned, for the skyline to slide by. */
const turnedAt = (b) => -0.95 * (5 / Math.PI) * Math.cos(((b - 1) * Math.PI) / 5);
function road(g, b, curve, shift) {
  const c = g.c;
  const travel = b * TRAVEL;
  const view = (p) => ({ cx: W / 2 + curve * 320 * (1 - p) ** 2 + shift * (20 + 380 * p), hw: 20 + 380 * p });
  for (let y = H; y > HOR; y -= 4) {
    const p = (y - HOR) / (H - HOR);
    const { cx, hw } = view(p);
    const light = frac((travel + 12 / p) / 6) < 0.5;
    c.fillStyle = light ? "#141a26" : "#18202e";
    c.fillRect(0, y - 4, W, 4);
    c.fillStyle = light ? RED : "#f2f2f2";
    c.fillRect(cx - hw * 1.12, y - 4, hw * 0.12, 4);
    c.fillRect(cx + hw, y - 4, hw * 0.12, 4);
    c.fillStyle = light ? "#2a2c38" : "#2f3240";
    c.fillRect(cx - hw, y - 4, hw * 2, 4);
    if (light) {
      c.fillStyle = "rgba(255,255,255,0.8)";
      c.fillRect(cx - hw * 0.02, y - 4, hw * 0.04, 4);
    }
    c.fillStyle = `rgba(79,227,255,${0.06 * p})`; // the wet road shines under the lights
    c.fillRect(cx - hw * 0.6, y - 4, hw * 0.3, 4);
  }
  return (distance) => {
    const rel = distance - travel;
    if (rel < 12 || rel > 420) return null;
    const p = 12 / rel;
    return { ...view(p), p, y: HOR + p * (H - HOR) };
  };
}
function skyline(g, slide) {
  g.sky("#070a1c", "#2b1d55", HOR);
  for (let i = 0; i < 30; i++) g.oval(rnd(i) * W, rnd(i + 30) * 280 + 60, 1.6, 1.6, "#fff", null, 0);
  glow(g, W / 2, HOR, 360, "255,79,163", 0.35);
  for (let i = -2; i < 16; i++) {
    const x = i * 44 + frac(slide / 44) * 44 - 40;
    const k = i - Math.floor(slide / 44);
    const h = 40 + rnd(k) * 120;
    g.c.fillStyle = "#101428";
    g.c.fillRect(x, HOR - h, 40, h);
    for (let j = 0; j < 6; j++) {
      if (rnd(k * 7 + j) < 0.5) continue;
      g.c.fillStyle = [PINK, CYAN, AMBER][j % 3];
      g.c.fillRect(x + 6 + (j % 3) * 11, HOR - h + 10 + Math.floor(j / 3) * 16, 5, 7);
    }
  }
}
function lamp(g, at, side) {
  const x = at.cx + side * at.hw * 1.3, h = 520 * at.p;
  g.line(x, at.y, x, at.y - h, "#3a3f52", Math.max(1.5, 10 * at.p));
  g.line(x, at.y - h, x - side * 60 * at.p, at.y - h, "#3a3f52", Math.max(1.5, 8 * at.p));
  glow(g, x - side * 60 * at.p, at.y - h, 160 * at.p + 6, "255,196,92", 1);
  g.oval(x - side * 60 * at.p, at.y - h + 4 * at.p, 16 * at.p + 1, 6 * at.p + 1, "#fff3c4", null, 0);
}
function traffic(g, at, lane, color) {
  g.at(at.cx + lane * at.hw * 0.5, at.y, { scale: at.p * 1.6 }, () => {
    g.oval(0, 4, 60, 10, "rgba(0,0,0,0.4)", null, 0);
    g.rr(-56, -64, 112, 60, 14, color, INK, 3);
    for (const side of [-1, 1]) {
      glow(g, side * 38, -40, 40, "255,40,60", 0.9);
      g.rr(side * 38 - 12, -46, 24, 10, 4, "#ff2c3c", null, 0);
    }
  });
}
const CARS = [[3, -1, "#3a5a9a"], [6.5, 1, "#e8e2d6"], [10, -1, "#2f7a5a"], [13.4, 1, "#7a4a9a"]]; // overtaken at these beats

const chase = {
  id: "chase", beats: SCENE.chase, blink: 0.3,
  draw(g, s) {
    const { b, t } = s;
    const curve = bendAt(b);
    shaken(g, 1.2 + Math.abs(curve) * 2, Math.floor(t * 30), () => {
      skyline(g, -turnedAt(b) * 140);
      const at = road(g, b, curve, curve * 0.25);
      // everything beside the road, from far to near
      const things = [];
      for (let k = 0; k < 40; k++) things.push({ d: k * 30 + 15, draw: (a) => (lamp(g, a, -1), lamp(g, a, 1)) });
      for (let k = 0; k < 60; k++) {
        const side = k % 2 ? 1 : -1;
        things.push({ d: k * 21 + 8, draw: (a) => {
          const x = a.cx + side * a.hw * 1.52;
          g.mochi(fanOf(k), "win", x, a.y - hop(b * 2, k * 0.3) * 20 * a.p, 300 * a.p, { flip: side > 0 });
          if (rnd(k * 13 + Math.floor(b * 3)) < 0.18) glow(g, x, a.y - 200 * a.p, 120 * a.p, "255,255,255", 1); // a camera flash
        } });
      }
      // the traffic, going the same way, slower: each car is passed on its beat
      CARS.forEach(([when, lane, color]) => things.push({ d: (when + 1.5) * TRAVEL + (b - when) * TRAVEL * 0.45, draw: (a) => traffic(g, a, lane, color) }));
      things.sort((p, q) => q.d - p.d).forEach((thing) => {
        const a = at(thing.d);
        if (a) thing.draw(a);
      });
      // the car, sliding: its tail goes out of the bend and the smoke comes back at us
      const x = W / 2 - curve * 60 + Math.sin(t * 3) * 6;
      const slide = clamp((Math.abs(curve) - 0.35) * 3);
      for (let i = 0; i < 8 && slide > 0; i++) {
        const age = frac(t * 1.6 + i / 8);
        haze(g, x - Math.sign(curve) * (40 + age * 240) + (i % 2 ? 90 : -90), 830 - age * 60, 90 + age * 220, 1.6 * (1 - age) * slide);
      }
      carBack(g, x, 880, { scale: 0.95, rot: curve * 0.32, flame: rnd(Math.floor(t * 8)) < 0.15 ? 1 : 0 });
    });
    // speed lines out of the vanishing point
    for (let i = 0; i < 14; i++) {
      const a = rnd(i) * Math.PI * 2, k = frac(t * 2.2 + rnd(i + 4));
      const r1 = 260 + k * 500, r2 = r1 + 120;
      g.line(W / 2 + Math.cos(a) * r1, HOR + Math.sin(a) * r1 * 0.7, W / 2 + Math.cos(a) * r2, HOR + Math.sin(a) * r2 * 0.7, `rgba(255,255,255,${0.35 * k})`, 2);
    }
    g.letterbox(60);
    hud(g, s, 188 + Math.abs(curve) * 30 + Math.sin(b) * 8);
  },
};

const tracking = {
  id: "tracking", beats: SCENE.tracking, blink: 0.3,
  draw(g, s) {
    const { b, t } = s;
    const run = b * SEC * 1400; // how far the camera has slid along
    shaken(g, 1.5, Math.floor(t * 30), () => {
      g.sky("#06091a", "#24184a", 700);
      glow(g, 380, 260, 120, "255,250,220", 0.5);
      g.oval(380, 260, 46, 46, "#f6f0d8", null, 0);
      // the harbour: the far skyline, the water
      for (let i = -1; i < 14; i++) {
        const x = i * 46 - frac((run * 0.05) / 46) * 46, k = i + Math.floor((run * 0.05) / 46);
        const h = 60 + rnd(k) * 180;
        g.c.fillStyle = "#121633";
        g.c.fillRect(x, 640 - h, 42, h);
        for (let j = 0; j < 8; j++) {
          if (rnd(k * 9 + j) <= 0.45) continue;
          g.c.fillStyle = [PINK, CYAN, AMBER][j % 3];
          g.c.fillRect(x + 6 + (j % 3) * 11, 640 - h + 12 + Math.floor(j / 3) * 18, 5, 8);
        }
      }
      g.c.fillStyle = "#0b1230";
      g.c.fillRect(0, 640, W, 60);
      for (let i = 0; i < 14; i++) g.line(rnd(i) * W, 650 + rnd(i + 3) * 40, rnd(i) * W + 40, 650 + rnd(i + 3) * 40, `rgba(255,${Math.round(120 + rnd(i) * 120)},200,0.5)`, 2);
      g.c.fillStyle = "#1a1d2a";
      g.c.fillRect(0, 700, W, H - 700);
      // the crowd behind the rail, and the rail posts going by in a blur
      for (let i = -1; i < 9; i++) {
        const x = i * 70 - frac((run * 0.6) / 70) * 70, k = i + Math.floor((run * 0.6) / 70);
        g.mochi(fanOf(k), "win", x, 712 - hop(b * 2, k * 0.4) * 10, 92, {});
        if (rnd(k * 5 + Math.floor(b * 3)) < 0.15) glow(g, x, 660, 70, "255,255,255", 1);
      }
      g.rr(-10, 704, W + 20, 14, 4, "#c7ccd6", INK, 3);
      for (let i = -1; i < 7; i++) g.rr(i * 100 - frac(run / 100) * 100, 704, 12, 60, 3, "#9aa1ad", INK, 2);
      for (let i = 0; i < 9; i++) g.rr(i * 90 - frac((run * 1.4) / 90) * 90, 880, 50, 8, 3, "rgba(255,255,255,0.7)", null, 0);
      // the smoke it leaves, and the sparks under it
      const x = 250 + Math.sin(b * 0.8) * 30;
      for (let i = 0; i < 9; i++) {
        const age = frac(t * 1.8 + i / 9);
        haze(g, x - 170 - age * 420, 820 - age * 90, 70 + age * 160, 1 - age, "235,235,255");
      }
      carSide(g, s, x, 850 + Math.sin(t * 9) * 2, { rot: -0.05, scale: 0.92, wheel: t * 40 });
      for (let i = 0; i < 6; i++) {
        const k = frac(t * 3 + i / 6);
        g.line(x - 120 - k * 160, 852 - k * 30 * rnd(i), x - 132 - k * 160, 850 - k * 30 * rnd(i), "#ffd23f", 3 * (1 - k) + 0.2);
      }
      g.streaks(Math.floor(t * 14), { count: 10, color: "rgba(255,255,255,0.5)", angle: Math.PI, len: 260, top: 720, bottom: 940 });
    });
    g.letterbox(60);
    hud(g, s, 204 + Math.sin(b * 2) * 6);
  },
};

// The mountain pass from the drone: the road snakes up the screen and the car swings through it, tail out.
const PATH = (sd) => ({ x: W / 2 + 160 * Math.sin(sd / 140), y: -sd });
const PASS_SPEED = 300;
const passAt = (b) => PATH(b * PASS_SPEED);
function passCar(b) {
  const p = steer(passAt, b);
  return { ...p, heading: p.heading - 0.75 * Math.cos((b * PASS_SPEED) / 140) };
}
const pass = {
  id: "pass", beats: SCENE.pass, blink: 0.3,
  draw(g, s) {
    const { b } = s;
    const car = passCar(b);
    const cam = car.y - 640;
    const view = (x, y) => [x, y - cam];
    const c = g.c;
    g.fill("#1d2a2a");
    // the forest
    for (let k = Math.floor(cam / 60) - 2; k < Math.floor(cam / 60) + 20; k++) {
      for (let j = 0; j < 6; j++) {
        const x = rnd(k * 6 + j) * W, y = k * 60 + rnd(k * 6 + j + 99) * 60 - cam;
        if (Math.abs(x - PATH(-(k * 60)).x) < 110) continue;
        g.oval(x, y, 26, 26, j % 2 ? "#264037" : "#2f4c40", null, 0);
      }
    }
    // the road, with white edges and a yellow line down the middle
    const pts = [];
    for (let sd = -cam - 1100; sd < -cam + 200; sd += 20) pts.push(view(PATH(sd).x, PATH(sd).y));
    for (const [w, color] of [[124, "#e8e8ee"], [112, "#353744"]]) {
      g.path(pts, false);
      g.paint(null, color, w);
    }
    c.setLineDash([22, 22]);
    g.path(pts, false);
    g.paint(null, AMBER, 4);
    c.setLineDash([]);
    // the mochi who climbed up to watch, on the bends
    for (let k = Math.floor((-cam - H) / 260) - 1; k <= Math.floor(-cam / 260) + 1; k++) {
      const at = PATH(k * 260 + 130), side = k % 2 ? 1 : -1;
      g.mochi(fanOf(k), "win", at.x + side * 100, at.y - cam + 20 - hop(b * 2, k * 0.5) * 10, 90, { flip: side > 0 });
    }
    // tyre marks, and a long ribbon of smoke
    const trail = [];
    for (let k = Math.max(0, b - 2.6); k <= b; k += 0.05) {
      const p = passCar(k);
      trail.push(view(...rearOf(p.x, p.y, p.heading, 40)));
    }
    if (trail.length > 1) {
      g.path(trail, false);
      g.paint(null, "rgba(20,20,26,0.5)", 10);
      for (const [w, a] of [[110, 0.08], [60, 0.12], [26, 0.16]]) {
        g.path(trail, false);
        g.paint(null, `rgba(240,240,255,${a})`, w);
      }
    }
    carTop(g, ...view(car.x, car.y), car.heading);
    c.fillStyle = "rgba(60,30,90,0.25)"; // dusk over everything
    c.fillRect(0, 0, W, H);
    g.letterbox(60);
    hud(g, s, 142 + Math.abs(Math.sin((b * PASS_SPEED) / 140)) * 40);
  },
};

const moon = {
  id: "moon", beats: SCENE.moon, blink: 0.5,
  draw(g, s) {
    const { b, t } = s;
    const fly = seg(b, 1, 6.6);
    const p = fly + (0.75 * Math.sin(2 * Math.PI * fly)) / (2 * Math.PI); // slow in the middle
    shaken(g, jolt(b, 6.6, 18), Math.floor(t * 30), () => {
      g.sky("#05071a", "#1b1440", H);
      for (let i = 0; i < 50; i++) g.oval(rnd(i) * W, rnd(i + 50) * 700 + 80, 1.4 + rnd(i + 9), 1.4 + rnd(i + 9), "#fff", null, 0);
      glow(g, W / 2, 470, 420, "255,244,210", 0.6);
      g.oval(W / 2, 470, 250, 250, "#f8f1d6", null, 0);
      for (const [x, y, r] of [[-80, -60, 40], [60, 40, 30], [-20, 110, 22], [110, -90, 18]]) g.oval(W / 2 + x, 470 + y, r, r, "rgba(210,198,160,0.5)", null, 0);
      // the crest it leaves from, and the road it lands on, black against the sky
      g.path([[-20, H], [-20, 720], [180, 690], [230, 700], [230, H]]);
      g.paint("#05060d", null, 0);
      g.path([[400, H], [430, 820], [W + 20, 800], [W + 20, H]]);
      g.paint("#05060d", null, 0);
      if (b < 6.6) carSide(g, s, lerp(170, 500, p), lerp(690, 812, p) - 380 * 4 * p * (1 - p), { rot: lerp(-0.3, 0.25, p), scale: 0.62, wheel: t * 3, dark: true });
      else carSide(g, s, 500, 812, { scale: 0.62, wheel: t * 30, dark: true });
      for (let i = 0; i < 10; i++) g.oval(lerp(170, 500, rnd(i)) + Math.sin(t + i) * 10, 700 - rnd(i + 1) * 300 + frac(t * 0.1 + rnd(i)) * 40, 2, 2, "rgba(255,255,255,0.6)", null, 0);
      if (b >= 6.6) haze(g, 470, 810, 160 * seg(b, 6.6, 7.6) + 1, 1 - seg(b, 7, 8), "200,190,170");
    });
    g.letterbox(lerp(60, 150, seg(b, 0.6, 1.6)) * (1 - seg(b, 6.4, 6.8)) + 60 * seg(b, 6.4, 6.8));
    hud(g, s);
  },
};

const arrive = {
  id: "arrive", beats: SCENE.arrive, blink: 0.4,
  draw(g, s) {
    const { b, t } = s;
    const k = ease.out(seg(b, 0, 2.6)); // it slides in sideways and stops dead at the kerb
    shaken(g, jolt(b, 2.6, 8), Math.floor(t * 30), () => {
      g.sky("#0a0d22", "#2a1f50", 760);
      g.rr(300, 420, 260, 340, 0, "#2c2a3d", INK, 5);
      g.path([[280, 430], [430, 330], [580, 430]]);
      g.paint("#3a2f4a", INK, 5);
      glow(g, 385, 545, 160, "255,200,110", 0.6);
      g.rr(330, 500, 110, 90, 6, "#ffd78a", INK, 4); // the kitchen window, lit
      g.rr(460, 600, 70, 160, 6, "#5a4030", INK, 4);
      g.c.fillStyle = "#1a1d2a";
      g.c.fillRect(0, 760, W, H - 760);
      g.line(0, 760, W, 760, "#9aa1ad", 4);
      for (let i = 0; i < 6; i++) haze(g, lerp(-200, 120, k) - i * 60, 800 - i * 10, 90 + i * 30 + b * 20, (1 - seg(b, 2, 6)) * 0.9);
      carSide(g, s, lerp(-300, 200, k), 860, { rot: -0.12 * (1 - k), scale: 0.8, wheel: t * 30 * (1 - k), pose: b >= 2.6 ? "win" : "attack" });
      const walk = ease.inOut(seg(b, 3.2, 4.6));
      if (b >= 3 && walk < 1) g.mochi(HOST, "win", lerp(260, 495, walk), 760 - hop(walk * 3) * 30, 110 * (1 - walk * 0.3), { wear: ["shades"] });
    });
    g.letterbox(60);
    hud(g, s);
  },
};

const home = {
  id: "home", beats: SCENE.home, blink: 0.5,
  draw(g, s) {
    const { b, T } = s;
    if (b >= 7.8) return g.fill("#000");
    const done = b >= 2.4;
    kitchen(g, s, { running: !done });
    const pose = b >= 6 ? "attack" : b >= 4.6 ? "hurt" : "win";
    const leave = ease.in(seg(b, 6.4, 7));
    g.mochi(HOST, pose, 430 + leave * 520, 940 - (within(b, 2.4, 3.6) ? hop(b * 2) * 18 : 0), 340, { wear: b < 4.6 || b >= 6 ? ["shades"] : null, ...bob(b) });
    if (within(b, 4.6, 6)) sweat(g, 340, 640, b, 1.2);
    if (done && b < 4) {
      glow(g, MW.x + 106, MW.y + 95, 300 * (1 - seg(b, 2.4, 3.4)) + 1, "255,255,255", 1);
      g.flash(0.5 * (1 - seg(b, 2.4, 2.8)));
    }
    if (within(b, 2.8, 4)) g.bubble(T.made, 420, 570, { size: 30, scale: pop(b, 2.8, 0.3) });
    if (b >= 3.8) {
      g.at(W / 2, 250, { scale: pop(b, 3.8, 0.3) }, () => {
        g.rr(-230, -80, 460, 160, 18, "#0b140f", INK, 6);
        glow(g, 0, 0, 260, "125,255,154", 0.25);
        g.text(T.stand, 0, 2, 40, { fill: "#7dff9a", max: 420 });
      });
    }
    if (within(b, 4.6, 6.4)) g.text(T.again, W / 2, 405, s.lang === "ja" ? 36 : 30, { fill: "#fff", max: W - 40 });
    if (b >= 6.4) {
      g.c.save();
      g.c.letterSpacing = "4px";
      g.text(T.next, W / 2, 405, s.lang === "ja" ? 34 : 26, { fill: `rgba(255,255,255,${seg(b, 6.4, 6.9)})`, weight: 700, max: W - 40 });
      g.c.restore();
    }
    g.letterbox(60);
  },
};

// ------------------------------------------------------------------ the sound
// Its own music: a driving synth score in F sharp minor (i, VI, III, VII), a pulse bass and a fast arpeggio,
// a tune of its own on top, a moonlit half that holds its breath, and an ending on the same chord.

const SCALE = ["F#4", "G#4", "A4", "B4", "C#5", "D5", "E5", "F#5", "G#5", "A5", "B5", "C#6", "F#6"];
const FSM = ["F#3", "A3", "C#4"];
const RUN = [FSM, "D", "A", "E"];
const TUNE = ["7-4-7-9-", "9_7-5-7-", "9-b-9-7-", "8_6-a-8_"];
const KIT = "k.h.s.h.k.hks.hh";
const turned = (bars, by) => bars.map((_, i) => bars[(i + by) % bars.length]);
const score = (beats, extra = {}) =>
  band(beats, { chords: RUN, drums: KIT, bass: 0.5, bassStyle: "octave", arp: 0.09, arpStyle: "updown", scale: SCALE, melody: TUNE, wave: "p50", lead: 0.22, ...extra });
const REV = { voices: [{ w: "p12", f: 80, f2: 260, t: 0, d: 0.45, v: 0.3 }, { w: "noise", f: 300, f2: 900, t: 0, d: 0.5, v: 0.12 }] };
const SCREECH = { voices: [{ w: "noise", f: 5200, f2: 4300, t: 0, d: 1.2, v: 0.1 }, { w: "p25", f: 1500, f2: 1320, t: 0, d: 1.2, v: 0.04 }] };
const PASSBY = { voices: [{ w: "noise", f: 1200, f2: 300, t: 0, d: 0.5, v: 0.2 }, { w: "p12", f: 300, f2: 140, t: 0, d: 0.5, v: 0.1 }] };
const BEEP = { voices: [{ w: "p50", f: 1900, t: 0, d: 0.09, v: 0.3, env: "hold" }] };
const HUM = { voices: [{ w: "tri", f: 110, t: 0, d: 2.4, v: 0.18, env: "hold" }] };
const TICK = { voices: [{ w: "p50", f: 1200, t: 0, d: 0.05, v: 0.25, env: "hold" }] };
const DING = { voices: [{ w: "tri", f: note("E6"), t: 0, d: 1.4, v: 0.55, env: "decay" }, { w: "tri", f: note("B6"), t: 0.02, d: 1.2, v: 0.3, env: "decay" }] };
const WOMP = { voices: ["F#4", "F4", "E4", "D#4"].map((n, i) => ({ w: "tri", f: note(n), f2: i === 3 ? note("B3") : note(n), t: i * 0.3, d: i === 3 ? 0.9 : 0.28, v: 0.4 })) };
const THUD = { voices: [{ w: "tri", f: 140, f2: 50, t: 0, d: 0.4, v: 0.7 }, { w: "noise", f: 600, f2: 150, t: 0, d: 0.3, v: 0.3 }] };

const MUSIC = {
  kitchen: (beats) => band(beats, { chords: [FSM, FSM, "D"], drums: "h.h.h.h.", bass: 0.25, bassStyle: "root", arp: 0.07, arpStyle: "pad", scale: SCALE, melody: ["7-------", "6-------", "5-------"], wave: "tri", lead: 0.16 }),
  ignite: (beats) => [...band(4.4, { chords: [FSM, "D", "E"], drums: "k...k...k.k.kkkk", bass: 0.4, bassStyle: "pulse", arp: 0.08, arpStyle: "updown" }), ...shifted(score(beats - 4.4), 4.4)],
  chase: (beats) => score(beats),
  tracking: (beats) => score(beats, { melody: turned(TUNE, 2), wave: "p25", lead: 0.24 }),
  pass: (beats) => score(beats, { melody: ["b-a-9-7-", "9-7-5-7-", "9-b-c-b-", "a_8_6_8_"], drums: "k.hsk.hsk.hsk.ss" }),
  moon: (beats) => [
    ...band(6.6, { chords: ["D", "A", "E"], drums: "........", bass: 0.25, bassStyle: "root", arp: 0.1, arpStyle: "pad", scale: SCALE, melody: ["c_______", "b_______", "a_______"], wave: "soft", lead: 0.24 }),
    ...shifted(score(beats - 6.6, { drums: "k.k.k.k." }), 6.6),
  ],
  arrive: (beats) => score(beats, { drums: "k.h.s.h.", arp: 0.06 }),
  home: (beats) => [
    ...band(2.4, { chords: [FSM], drums: "........", bass: 0.2, bassStyle: "root", arp: 0.06, arpStyle: "pad" }),
    ...shifted(band(3.6, { chords: ["A", "E"], drums: "k.......", bass: 0.3, bassStyle: "root", arp: 0.08, arpStyle: "strum", scale: SCALE, melody: ["9_______"], wave: "p25" }), 2.4),
    ...shifted(score(beats - 6, { drums: "kkskkks." }), 6),
  ],
  cta: (beats) => [
    ...band(beats - 1, { chords: ["D", "E", FSM, FSM], drums: "k.s.k.sk", bass: 0.45, bassStyle: "walk", arp: 0.07, arpStyle: "updown", scale: SCALE, melody: ["5-7-9-a-", "9-8-6-8-", "7-9-b-c-", "7_______"], wave: "p25", lead: 0.24 }),
    ...shifted([{ w: "p50", f: note("F#5"), t: 0, d: 0.6, v: 0.3 }, { w: "p25", f: note("C#5"), t: 0, d: 0.6, v: 0.2 }, { w: "tri", f: note("F#3"), t: 0, d: 0.6, v: 0.6 }], beats - 1),
  ],
};
const CUES = {
  kitchen: (T) => [[PRESS, BEEP, 0.6], [PRESS + 0.1, HUM, 0.5], [1.4, { say: T.three, who: "host", slow: true }, 0.45], [2.8, "bighit", 0.6], [2.85, { say: T.cant, who: "host" }, 0.55], [3.6, "candy", 0.4], [5.2, "swish", 0.5]],
  ignite: () => [[0.2, "shake", 0.3], [0.3, "select", 0.3], [1.6, REV, 0.9], [2.8, REV, 0.9], [1.8, "star", 0.3], [4.4, "turbo", 0.7], [4.4, SCREECH, 0.5]],
  chase: () => [[1, SCREECH, 0.4], ...CARS.map(([when]) => [when, PASSBY, 0.6]), [6, SCREECH, 0.45], [11, SCREECH, 0.45], [15, REV, 0.6]],
  tracking: () => [[0, "turbo", 0.5], [0.4, SCREECH, 0.5], [3, SCREECH, 0.45], [5.6, SCREECH, 0.45]],
  pass: () => [[0.2, SCREECH, 0.45], [2.4, SCREECH, 0.45], [4.7, SCREECH, 0.45], [7, SCREECH, 0.45], [9.2, SCREECH, 0.45]],
  moon: () => [[0.6, REV, 0.6], [1, "swish", 0.5], [1.2, "charge", 0.25], [6.6, THUD, 0.9], [6.6, "bighit", 0.6]],
  arrive: () => [[0, SCREECH, 0.7], [2.6, "block", 0.5], [3.2, "pat", 0.4], [4.4, "select", 0.3]],
  home: (T) => [[0.6, TICK, 0.5], [1.2, TICK, 0.5], [1.8, TICK, 0.5], [2.4, DING, 0.9], [2.8, { say: T.made, who: "host", slow: true }, 0.5], [3.8, BEEP, 0.5], [4.2, WOMP, 0.7], [4.6, { say: T.again, who: "host", slow: true }, 0.45], [6, "candy", 0.4], [6.4, "turbo", 0.6]],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, "hello", 0.5]],
};

export const show = makeShow({
  id: "rocket-drift",
  host: HOST,
  text: TEXT,
  cast: FANS,
  scenes: [kitchenScene, ignite, chase, tracking, pass, moon, arrive, home, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("A5") },
  blink: 0.3,
  bar: RED,
  bpm: BPM,
});
