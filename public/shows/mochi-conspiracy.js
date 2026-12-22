// "Yomogi Truth Files": a CONSPIRACY video. A dark room, one desk lamp, a corkboard of blurry photos joined with red
// string, captions that say THEY don't want you to know, a report with black bars, a whiteboard of arrows that goes
// round in a circle, an anonymous source behind a screen with his voice disguised, and a drone that never stops
// building. Yomogi Mochi, very earnest, in a little headlamp, asks the one question: does the fridge light REALLY go
// out when the door closes? He leaves a tiny camera on a stand inside (he waits outside), shuts the door, and we
// watch THE FOOTAGE: the light goes out. Then it comes back on: Panda Mochi, a midnight snack, staring into the lens.
// Tempo: 90 BPM, slow holds and sudden snap zooms on a "dun dun DUN", 75 beats (50 s), then the card for the game.
//   node scripts/make-show-video.mjs mochi-conspiracy ja
import { W, H, INK, lerp, seg, rnd, ease, pop } from "./stage.js";
import { frac, hop, within, shaken, jolt, sweat, ctaScene, band, shifted, tone, makeShow } from "./trip.js";
import { note } from "../sound.js";

const BPM = 90;
const HOST = "mochi";
export const RED = "#e23d3d";
export const CORK = "#b9834f";
export const PAPER = "#fbf6ea";
const NIGHT = "#15131d";

const TEXT = {
  ja: {
    channel: "よもぎの しんじつ ファイル", file: "ファイル 047",
    title: "れいぞうこの でんき\nほんとうに きえてる？", hi: "こんばんは。\nよもぎ です。", truth: "しんじつは れいぞうこの なか",
    labels: ["れいぞうこ", "でんき", "サンド"], exA: "しょうこ A：れいぞうこ", exB: "しょうこ B：でんきゅう", exC: "しょうこ C：サンドイッチ",
    why: "…なぜ サンドイッチ？", lunch: "（おひるの のこり）",
    they: "かれらは\nかくしている", whoThey: "（かれら ＝ れいぞうこ）",
    doc: "れいぞうこ ほうこくしょ", stamp: "ないしょ", red1: ["ドアが", "あいてる", "とき、"], red2: ["でんきは", "ついてる", "。"],
    gasp: "…！", knew: "（しってた）",
    nodes: ["ドアが しまる", "でんきは…？", "だれも みてない", "あやしい", "たしかめる\nために しめる"],
    connects: "ぜんぶ つながってる", circle: "（ぐるっと いっしゅう）",
    anon: "とくめいの じょうほうげん", disguised: "※こえは かえて います", sub1: "なかを… みたことが ある", ask: "いつ？",
    sub2: "まいばん。よなかに。", sub3: "…とくに りゆうは ない", ears: "（みみ みえてる）",
    exp: "じっけん", step: "カメラを いれて、しめる", safe: "（よもぎは そとで まつ）", shut: "バタン",
    footage: "きろく えいぞう", cam: "CAM 1 ・ れいぞうこ", out: "…きえた。", hum: "（ブーン…）",
    theory: "（あたらしい せつ：パンダ）",
    ctaLine: "でんきは きえる。あそぶのは むりょう", next: "つぎ：トーストは なぜ うらで おちる？",
  },
  en: {
    channel: "Yomogi Truth Files", file: "FILE #047",
    title: "Does the fridge light\nREALLY go out?", hi: "Good evening.\nYomogi here.", truth: "The truth is in the FRIDGE.",
    labels: ["FRIDGE", "LIGHT", "SANDWICH"], exA: "EXHIBIT A: a fridge", exB: "EXHIBIT B: a lightbulb", exC: "EXHIBIT C: a sandwich",
    why: "...why a SANDWICH?", lunch: "(leftover lunch)",
    they: "THEY don't want\nyou to know.", whoThey: "(they = the fridge)",
    doc: "FRIDGE REPORT", stamp: "HUSH", red1: ["When the door is", "OPEN", ","], red2: ["the light is", "ON", "."],
    gasp: "...!", knew: "(we knew that)",
    nodes: ["door closes", "the light...?", "nobody sees", "SUSPICIOUS", "close door\nto check"],
    connects: "It all CONNECTS.", circle: "(in a circle)",
    anon: "ANONYMOUS SOURCE", disguised: "*voice disguised", sub1: "I have... seen inside.", ask: "When?",
    sub2: "Every night. At midnight.", sub3: "...No reason.", ears: "(ears visible)",
    exp: "THE EXPERIMENT", step: "Camera in. Door shut.", safe: "(Yomogi waits OUTSIDE)", shut: "THUMP",
    footage: "THE FOOTAGE", cam: "CAM 1 · FRIDGE", out: "...it goes OUT.", hum: "(hmmmmm...)",
    theory: "(new theory: Panda)",
    ctaLine: "The light goes out. The game is FREE.", next: "Next: why does toast land face DOWN?",
  },
};

// ------------------------------------------------------------------ the camera

/** Runs `draw` with the picture scaled by z about (cx, cy). */
export const zoomed = (g, z, cx, cy, draw) => g.at(cx, cy, { scale: z }, () => g.at(-cx, -cy, {}, draw));
/** The snap zoom of a "dun dun DUN" at beat `at`: three jumps, half a beat apart; let go at `release` (if given). */
export const dun = (b, at, k = 0.12, release = Infinity) => {
  let z = 0;
  for (let i = 0; i < 3; i++) z += (i === 2 ? 1.6 : 1) * k * ease.out(seg(b, at + i * 0.5, at + i * 0.5 + 0.08));
  return 1 + z * (release < Infinity ? 1 - ease.inOut(seg(b, release, release + 0.8)) : 1);
};

// ------------------------------------------------------------------ the room and its things

/** The little lamp he wears on his head, for investigating in the dark. */
const headlamp = (g, { mid, head, back }) => {
  g.rr(mid - head.wide * 0.5, head.brim - 4, head.wide, 13, 6, "#3a3a46", INK, 3);
  if (back) return;
  g.oval(mid, head.brim + 2, 15, 12, "#fff3a0", INK, 3);
  g.oval(mid - 4, head.brim - 1, 4, 3, "#fff", null, 0);
};
export const LAMP = [headlamp];

export function darkRoom(g, t) {
  g.sky("#191626", "#2a2236", 860);
  g.c.fillStyle = "#1d1820";
  g.c.fillRect(0, 860, W, H - 860);
  // the wallpaper, hardly there
  for (let i = 0; i < 7; i++) g.line(40 + i * 80, 0, 40 + i * 80, 860, "rgba(255,255,255,0.025)", 18);
  // the lamp's pool of light
  glow(g, 120, 640, 300, 0.07 + 0.01 * Math.sin(t * 7));
}

/** A soft round light: rings of a warm colour, each a little fainter. */
export function glow(g, x, y, r, a, colour = "255,226,150") {
  for (let i = 5; i >= 1; i--) g.oval(x, y, (r * i) / 5, (r * i) / 5, `rgba(${colour},${a})`, null, 0);
}

/** Drawn three times, a little apart: a photo nobody held still for. */
export function blurry(g, draw) {
  for (const [dx, dy, a] of [[-5, 1, 0.3], [5, -2, 0.3], [0, 0, 0.55]]) g.at(dx, dy, { alpha: a }, draw);
}

function fridgeIcon(g) {
  g.rr(-34, -52, 68, 104, 10, "#e8eef2", INK, 4);
  g.line(-34, -16, 34, -16, INK, 3);
  g.line(22, -42, 22, -26, INK, 4);
  g.line(22, -6, 22, 20, INK, 4);
}
function bulbIcon(g, on = 1) {
  if (on > 0) glow(g, 0, -10, 56, 0.12 * on, "255,240,150");
  g.oval(0, -12, 30, 32, on > 0 ? "#fff3a0" : "#d8d4c8", INK, 4);
  g.rr(-14, 16, 28, 22, 4, "#aab4c2", INK, 3.5);
  g.line(-14, 24, 14, 24, INK, 2.5);
  g.line(-8, -8, 0, -18, INK, 2.5);
  g.line(0, -18, 8, -8, INK, 2.5);
}
function sandwich(g, x = 0, y = 0, s = 1) {
  g.at(x, y, { scale: s }, () => {
    g.path([[-46, 24], [46, 24], [0, -40]]);
    g.paint("#f1d29a", INK, 4);
    g.path([[-38, 18], [38, 18], [0, -30]]);
    g.paint("#f7e6bf", null, 0);
    g.path([[-48, 14], [-30, 8], [-14, 16], [4, 8], [20, 16], [36, 8], [48, 14], [44, 22], [-44, 22]]);
    g.paint("#8fd06a", INK, 3);
    g.rr(-44, 18, 88, 8, 3, "#ff8b7a", INK, 2.5);
  });
}

/** A photo pinned to the board: a white border, the blurry picture, and a word under it in marker. */
function photo(g, x, y, rot, kind, label, { scale = 1 } = {}) {
  g.at(x, y, { rot, scale }, () => {
    g.rr(-74, -82, 148, 176, 4, PAPER, INK, 4);
    g.rr(-62, -70, 124, 118, 2, kind === 1 ? "#4a4458" : "#a7b5bd", null, 0);
    blurry(g, () => {
      if (kind === 0) g.at(0, -10, { scale: 0.92 }, () => fridgeIcon(g));
      if (kind === 1) g.at(0, -8, { scale: 1.1 }, () => bulbIcon(g, 1));
      if (kind === 2) sandwich(g, 0, -6, 1.05);
    });
    g.text(label, 0, 70, 22, { fill: "#2f3a6a", max: 128, weight: 800 });
    g.oval(0, -78, 10, 10, RED, INK, 3);
  });
}

/** Red string between pins, sagging a little and swinging very slightly. */
export function string(g, points, t) {
  const c = g.c;
  c.save();
  c.strokeStyle = RED;
  c.lineWidth = 4;
  c.lineCap = "round";
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    c.beginPath();
    c.moveTo(x1, y1);
    c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 22 + Math.sin(t * 1.3 + i) * 4, x2, y2);
    c.stroke();
  }
  c.restore();
}

/** The corkboard: photos, string, sticky notes. (ox, oy) is its top left, s its scale. */
const PHOTOS = [[150, 150, -0.08], [370, 160, 0.07], [262, 380, 0.03]];
function corkboard(g, ox, oy, s, T, t) {
  g.at(ox, oy, { scale: s }, () => {
    g.rr(-14, -14, 468, 518, 10, "#6b4a33", INK, 5);
    g.rr(0, 0, 440, 490, 4, CORK, null, 0);
    for (let i = 0; i < 70; i++) g.oval(rnd(i) * 440, rnd(i + 70) * 490, 2.5, 2.5, "rgba(90,58,44,0.25)", null, 0);
    // sticky notes and clippings that are not about anything
    for (const [x, y, r, fill] of [[46, 300, -0.2, "#ffe98a"], [400, 330, 0.15, "#ffc2d1"], [70, 440, 0.1, "#bde7ff"]]) {
      g.at(x, y, { rot: r }, () => {
        g.rr(-30, -30, 60, 60, 3, fill, INK, 3);
        for (let k = 0; k < 3; k++) g.line(-18, -12 + k * 12, 18 - k * 8, -12 + k * 12, "rgba(47,58,106,0.6)", 3);
      });
    }
    string(g, [[150, 72], [370, 82], [262, 302], [150, 72], [46, 274], [262, 302], [400, 306], [370, 82]], t);
    PHOTOS.forEach(([x, y, r], i) => photo(g, x, y, r, i, T.labels[i]));
    // a fourth photo, small, in the corner, that nobody has looked at yet
    g.at(392, 436, { rot: 0.12, scale: 0.5 }, () => {
      g.rr(-74, -82, 148, 176, 4, PAPER, INK, 5);
      g.rr(-62, -70, 124, 118, 2, "#3b3550", null, 0);
      g.c.save();
      g.c.beginPath();
      g.c.rect(-62, -70, 124, 118);
      g.c.clip();
      blurry(g, () => g.mochi("panda", "idle", 0, 70, 150, {}));
      g.c.restore();
      g.text("?", 0, 70, 40, { fill: "#2f3a6a" });
      g.oval(0, -78, 14, 14, RED, INK, 4);
    });
    for (const [x, y] of [[46, 274], [400, 306], [70, 414], [400, 429]]) g.oval(x, y, 7, 7, RED, INK, 2.5);
  });
}

export function desk(g, t) {
  g.rr(-20, 772, W + 40, 220, 8, "#5b3d2b", INK, 5);
  g.rr(-20, 772, W + 40, 22, 6, "#7a5238", INK, 4);
  // the desk lamp
  g.oval(118, 770, 46, 10, "#3a3a46", INK, 4);
  g.line(118, 766, 150, 670, INK, 7);
  g.line(150, 670, 112, 610, INK, 7);
  g.at(112, 610, { rot: -0.5 }, () => {
    g.path([[-34, 30], [34, 30], [18, -20], [-18, -20]]);
    g.paint("#2f6b5e", INK, 4);
  });
  glow(g, 128, 650, 80, 0.12 + 0.02 * Math.sin(t * 9));
  // papers
  g.at(400, 800, { rot: 0.1 }, () => g.rr(-70, -18, 140, 36, 3, PAPER, INK, 3));
  g.at(420, 790, { rot: -0.06 }, () => g.rr(-70, -18, 140, 36, 3, "#fff", INK, 3));
}

/** The black report with its black bars. */
function redLine(g, parts, x, y, size, peel) {
  const c = g.c;
  g.font(size, 800);
  const w0 = c.measureText(`${parts[0]} `).width;
  const w1 = c.measureText(parts[1]).width;
  g.text(parts[0], x, y, size, { align: "left", weight: 800, max: 420 });
  g.text(parts[1], x + w0, y, size, { align: "left", fill: RED, weight: 900, max: 420 });
  g.text(parts[2], x + w0 + w1 + 2, y, size, { align: "left", weight: 800, max: 420 });
  const full = w1 + 14;
  const left = x + w0 - 7 + full * ease.inOut(peel);
  if (peel < 1) {
    g.rr(left, y - size * 0.6, full * (1 - ease.inOut(peel)), size * 1.2, 2, "#141216", null, 0);
    // the curl of tape coming off
    if (peel > 0) g.oval(left, y - size * 0.1, 8 + 6 * peel, size * 0.62, "#3a3640", INK, 2.5);
  }
}

/** The kitchen at night, as it is through a fridge door. */
function kitchen(g, t, light = 0, window = true) {
  g.sky("#1d2138", "#2c2743");
  if (window) kitchen.window(g, t);
  g.c.fillStyle = "#3b3048";
  g.c.fillRect(0, 780, W, H - 780);
  g.line(0, 780, W, 780, INK, 4);
  if (light > 0) glow(g, 270, 700, 420, 0.08 * light, "235,248,255");
}
kitchen.window = (g, t) => {
  g.rr(330, 150, 150, 170, 6, "#0f1426", INK, 5);
  g.line(405, 150, 405, 320, INK, 4);
  g.line(330, 235, 480, 235, INK, 4);
  g.oval(372, 196, 18, 18, "#fff3c4", null, 0);
  g.oval(380, 190, 16, 16, "#0f1426", null, 0);
  for (let i = 0; i < 5; i++) g.oval(340 + rnd(i) * 130, 160 + rnd(i + 5) * 150, 2, 2, `rgba(255,255,255,${0.4 + 0.4 * Math.sin(t * 3 + i)})`, null, 0);
};

/** The fridge from the front. (x, y) its top left; `open` 0…1 how far the door has swung, `lit` its light. */
function fridge(g, x, y, w, h, open, lit, s) {
  g.rr(x, y, w, h, 18, "#e8eef2", INK, 5);
  if (open > 0.02) {
    g.rr(x + 14, y + 14, w - 28, h - 28, 10, lit ? "#fff7d8" : "#363a4a", INK, 3.5);
    for (const k of [0.3, 0.55, 0.8]) g.line(x + 16, y + h * k, x + w - 16, y + h * k, lit ? "#b8d6e8" : "#4a5064", 5);
    if (lit) glow(g, x + w / 2, y + 40, 60, 0.12, "255,250,200");
    sandwich(g, x + w * 0.36, y + h * 0.55 - 26, 0.9);
    g.rr(x + w * 0.62, y + h * 0.3 - 64, 40, 62, 8, "#cfe9ff", INK, 3.5); // a jar of something
    g.rr(x + w * 0.62, y + h * 0.3 - 74, 40, 14, 4, "#e8545f", INK, 3);
    for (let i = 0; i < 3; i++) g.oval(x + 50 + i * 34, y + h * 0.8 - 18, 14, 17, "#fff6e0", INK, 3); // eggs
  }
  // the door, on its hinge at the right
  const turn = Math.cos(ease.inOut(open) * Math.PI * 0.6);
  const dw = w * turn;
  const hinge = x + w;
  if (Math.abs(dw) > 1) {
    const left = Math.min(hinge, hinge - dw);
    g.rr(left, y, Math.abs(dw), h, 16, dw > 0 ? "#f1f5f8" : "#dfe8ee", INK, 5);
    if (dw > 0) {
      g.rr(hinge - dw + 14, y + h * 0.3, 12, 120, 6, "#aab4c2", INK, 3);
      if (dw > 60) g.heart(hinge - dw * 0.5, y + 80, 16, "#ff8fa3", 1);
    } else for (const k of [0.25, 0.5, 0.75]) g.line(left + 6, y + h * k, left + Math.abs(dw) - 6, y + h * k, "#aab4c2", 5);
  }
}

/** The tiny camera on its little stand. */
function camera(g, x, y, s = 1, t = 0) {
  g.at(x, y, { scale: s }, () => {
    g.line(0, 0, -14, 26, INK, 3.5);
    g.line(0, 0, 14, 26, INK, 3.5);
    g.line(0, 0, 0, 26, INK, 3.5);
    g.rr(-22, -30, 44, 30, 6, "#3a3a46", INK, 3.5);
    g.oval(-24, -15, 10, 10, "#7cb7ff", INK, 3);
    if (frac(t * 1.2) < 0.6) g.oval(14, -24, 4, 4, "#ff4b4b", null, 0);
  });
}

/** A line under the picture, in white letters on a dark band, as on a documentary. */
export function subtitle(g, str, y, scale, fill = "#fff") {
  if (scale <= 0) return;
  g.at(W / 2, y, { scale }, () => {
    g.font(30, 800);
    const w = Math.min(W - 30, g.c.measureText(str).width + 40);
    g.rr(-w / 2, -26, w, 52, 8, "rgba(10,8,14,0.78)", null, 0);
    g.text(str, 0, 1, 30, { fill, weight: 800, max: W - 60 });
  });
}

export const caption = (g, str, y, size, scale, fill = "#fff") => g.telop(str, W / 2, y, size, { fill, scale, max: W - 60 });
export const aside = (g, str, x, y, scale) => g.chip(str, x, y, { size: 22, fill: "#e9e4ff", align: "center", scale });

// ------------------------------------------------------------------ the scenes

/** The open: the room, the board, the man, the question. All there from the first frame. */
const cold = {
  id: "cold", beats: 7,
  draw(g, s) {
    const { b, T, t } = s;
    const z = 1 + 0.04 * seg(b, 0, 7);
    zoomed(g, z * (1 + 0.025 * (dun(b, 0, 1) - 1) / 3.6), W / 2, 560, () => {
      darkRoom(g, t);
      corkboard(g, 60, 330, 0.95, T, t);
      glow(g, 300, 640, 150, 0.05, "255,250,190");
      g.mochi(HOST, b >= 2 && b < 4.6 ? "win" : "idle", 300, 840, 270, { wear: LAMP, sy: 1 + 0.015 * Math.sin(b * 2), rot: 0.02 * Math.sin(b * 1.3) });
      desk(g, t);
    });
    // the question, already on screen, throbbing to the sting
    const thump = 0.05 * [0, 0.5, 1].reduce((sum, at) => sum + (1 - seg(b, at, at + 0.45)) * (b >= at ? 1 : 0), 0);
    g.telop(T.title, W / 2, 232, 50, { fill: "#fff", max: W - 60, scale: 1 + thump });
    g.line(80, 312, 460, 312, RED, 5);
    if (within(b, 2, 4.6)) g.bubble(T.hi, 300, 500, { size: 28, scale: pop(b, 2, 0.35), max: 300, side: 0.4 });
    if (b >= 4.6) caption(g, T.truth, 354, 32, pop(b, 4.6, 0.4), "#ffd23f");
  },
};

/** The board: three exhibits, slowly, then a snap zoom on the third. */
const board = {
  id: "board", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    const BX = 40;
    const BY = 330;
    const at = (i) => [BX + PHOTOS[i][0], BY + PHOTOS[i][1]];
    // the camera drifts from exhibit to exhibit, then snaps onto the sandwich
    const look = b < 3.5 ? 0 : b < 6 ? 1 : 2;
    const [fx, fy] = at(look);
    const drift = 1.08 + 0.05 * frac(b < 3.5 ? b / 3.5 : b < 6 ? (b - 3.5) / 2.5 : (b - 6) / 2);
    const z = b < 8 ? drift : dun(b, 8, 0.25) * 1.1;
    const [cx, cy] = b < 8 ? [lerp(W / 2, fx, 0.35), lerp(580, fy, 0.35)] : at(2);
    shaken(g, jolt(b, 8, 5, 0.4) + jolt(b, 8.5, 5, 0.4) + jolt(b, 9, 9, 0.6), Math.floor(t * 30), () => {
      zoomed(g, z, cx, cy, () => {
        darkRoom(g, t);
        corkboard(g, BX, BY, 1, T, t);
        // a ring of marker round the exhibit being talked about
        if (b >= 1) {
          const [rx, ry] = at(look);
          const p = seg(b, [1, 3.5, 6][look], [1, 3.5, 6][look] + 0.6);
          g.c.save();
          g.c.strokeStyle = RED;
          g.c.lineWidth = 6;
          g.c.beginPath();
          g.c.ellipse(rx, ry, 100, 116, -0.1, 0, Math.PI * 2 * p);
          g.c.stroke();
          g.c.restore();
        }
      });
      // he points with a long stick from the corner
      const [px, py] = at(look);
      const tx = lerp(W / 2, px, 0.6) + Math.sin(b * 3) * 4;
      const ty = lerp(560, py, 0.6) + 40;
      if (b < 8) {
        g.line(140, 790, tx, ty, "#d9b27c", 7);
        g.oval(tx, ty, 6, 6, RED, INK, 2);
        g.mochi(HOST, "attack", 96, 950, 210, { wear: LAMP, sy: 1 + 0.02 * hop(b) });
      }
    });
    if (b < 3.5) caption(g, T.exA, 230, 38, pop(b, 1, 0.35));
    else if (b < 6) caption(g, T.exB, 230, 38, pop(b, 3.5, 0.35));
    else if (b < 8) caption(g, T.exC, 230, 38, pop(b, 6, 0.35));
    else caption(g, T.why, 230, 46, pop(b, 8, 0.25), "#ffd23f");
    if (b >= 10) aside(g, T.lunch, W / 2, 300, pop(b, 10, 0.35));
  },
};

/** His face, very close, and the sentence these videos all have. */
const they = {
  id: "they", beats: 5,
  draw(g, s) {
    const { b, T, t } = s;
    const z = dun(b, 0.2, 0.08);
    zoomed(g, z, W / 2, 470, () => {
      g.fill("#1b1018");
      glow(g, W / 2, 520, 420, 0.06 + 0.04 * Math.sin(b * Math.PI), "226,61,61");
      g.mochi(HOST, "idle", W / 2 + Math.sin(t * 2) * 6, 1330, 1050, { wear: LAMP });
      // the headlamp's beam, straight at us
      glow(g, W / 2, 420, 90 + 10 * Math.sin(t * 5), 0.1, "255,243,160");
      sweat(g, 400, 500, b * 0.7, 1.6);
    });
    // red at the edges, pulsing on the beat
    const red = 0.25 + 0.15 * (1 - frac(b));
    g.c.save();
    g.c.globalAlpha = red;
    for (let i = 0; i < 6; i++) {
      g.c.fillStyle = RED;
      g.c.fillRect(0, 0, 18 + i * 10, H);
      g.c.fillRect(W - 18 - i * 10, 0, 18 + i * 10, H);
    }
    g.c.restore();
    g.telop(T.they, W / 2, 250, 54, { fill: "#fff", edge: "#3a0d12", scale: pop(b, 0.2, 0.3) });
    if (b >= 2.8) aside(g, T.whoThey, W / 2, 370, pop(b, 2.8, 0.35));
  },
};

/** The report, with black bars. He peels them off. */
const report = {
  id: "report", beats: 9,
  draw(g, s) {
    const { b, T, t } = s;
    const z = 1.02 + 0.05 * seg(b, 0, 9);
    const size = s.lang === "ja" ? 34 : 31;
    shaken(g, jolt(b, 0.6, 10, 0.4), Math.floor(t * 30), () => {
      zoomed(g, z, W / 2, 520, () => {
        g.fill("#3b2a22");
        for (let i = 0; i < 9; i++) g.line(0, 120 + i * 110, W, 100 + i * 110, "rgba(0,0,0,0.18)", 6);
        glow(g, 260, 520, 330, 0.06);
        g.at(W / 2, 540, { rot: -0.025 }, () => {
          g.rr(-215, -270, 430, 560, 4, PAPER, INK, 5);
          g.text(T.doc, 0, -222, 30, { max: 360 });
          g.line(-180, -192, 180, -192, INK, 3);
          // lines of report, nearly all of them blacked out
          for (let i = 0; i < 9; i++) {
            const y = -160 + i * 30 + (i > 2 ? 120 : 0);
            const w = 300 + rnd(i) * 60;
            g.rr(-180, y - 7, w, 12, 3, "rgba(90,58,44,0.25)", null, 0);
            if (rnd(i + 30) < 0.75) g.rr(-180 + rnd(i + 3) * 120, y - 11, 80 + rnd(i + 9) * 100, 22, 2, "#141216", null, 0);
          }
          redLine(g, T.red1, -180, -50, size, seg(b, 2.4, 3.2));
          redLine(g, T.red2, -180, 2, size, seg(b, 4.2, 5));
          // the stamp
          g.at(110, 220, { rot: -0.25, scale: b < 0.6 ? 0 : lerp(1.6, 1, ease.out(seg(b, 0.6, 0.8))) }, () => {
            g.rr(-80, -32, 160, 64, 8, null, RED, 6);
            g.text(T.stamp, 0, 2, 34, { fill: RED, max: 140 });
          });
        });
      });
      const peel = within(b, 2.2, 5.2);
      g.mochi(HOST, b >= 5.4 && b < 6.4 ? "hurt" : peel ? "attack" : "idle", 92, 960, 190, { wear: LAMP, rot: peel ? 0.06 * Math.sin(b * 14) : 0 });
    });
    if (within(b, 5.4, 6.6)) g.bubble(T.gasp, 110, 740, { size: 40, scale: pop(b, 5.4, 0.3), max: 140 });
    if (b >= 6.4) caption(g, T.knew, 210, 40, pop(b, 6.4, 0.35), "#ffd23f");
  },
};

/** The whiteboard: an arrow a beat, round and round. */
const LOOP = { x: 262, y: 590, rx: 140, ry: 190 };
const nodeAt = (i) => {
  const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
  return [LOOP.x + Math.cos(a) * LOOP.rx, LOOP.y + Math.sin(a) * LOOP.ry, a];
};
const whiteboard = {
  id: "loop", beats: 9,
  draw(g, s) {
    const { b, T, t } = s;
    const lap2 = seg(b, 6, 7.6) * 5; // the second time round, all at once
    const spin = within(b, 6, 9) ? b - 6 : 0;
    g.fill("#2a2433");
    g.rr(22, 330, 496, 520, 10, "#fbfdff", INK, 5);
    g.rr(22, 838, 496, 18, 4, "#aab4c2", INK, 4);
    for (let i = 0; i < 4; i++) g.line(60 + i * 120, 345, 50 + i * 120, 830, "rgba(150,170,190,0.12)", 10);
    const c = g.c;
    for (let i = 0; i < 5; i++) {
      const drawn = seg(b, 1 + i, 1.8 + i);
      if (drawn <= 0) continue;
      const a0 = nodeAt(i)[2] + 0.36;
      const a1 = a0 + (Math.PI * 2) / 5 - 0.72;
      const end = lerp(a0, a1, drawn);
      const hot = lap2 > i && lap2 < i + 1.4;
      c.save();
      c.strokeStyle = hot ? RED : "#2f6bd0";
      c.lineWidth = hot ? 8 : 6;
      c.lineCap = "round";
      c.beginPath();
      c.ellipse(LOOP.x, LOOP.y, LOOP.rx, LOOP.ry, 0, a0, end);
      c.stroke();
      c.restore();
      if (drawn > 0.95) {
        const hx = LOOP.x + Math.cos(end) * LOOP.rx;
        const hy = LOOP.y + Math.sin(end) * LOOP.ry;
        const dir = Math.atan2(Math.cos(end) * LOOP.ry, -Math.sin(end) * LOOP.rx);
        g.at(hx, hy, { rot: dir }, () => {
          g.path([[8, 0], [-12, -10], [-12, 10]]);
          g.paint(hot ? RED : "#2f6bd0", null, 0);
        });
      }
    }
    T.nodes.forEach((str, i) => {
      const [x, y] = nodeAt(i);
      const on = pop(b, i === 0 ? 0.3 : i, 0.3);
      const hot = Math.floor(lap2) === i % 5 && lap2 > 0 && lap2 < 5;
      g.at(x, y, { scale: on * (hot ? 1.12 : 1), rot: (rnd(i) - 0.5) * 0.12 }, () => {
        const two = str.includes("\n");
        g.rr(-74, two ? -32 : -22, 148, two ? 64 : 44, 10, hot ? "#ffe0e0" : "#fff8d8", INK, 3.5);
        g.text(str, 0, 1, 20, { fill: i === 3 ? RED : "#2f3a6a", max: 136, weight: 800, leading: 1.15 });
      });
    });
    // he follows the arrows with his eyes; the second time round, with all of him
    const [nx] = nodeAt(Math.min(4, Math.floor(b - 1)));
    g.mochi(HOST, b >= 7.4 ? "hurt" : "idle", 262 + (b < 6 ? (nx - 262) * 0.08 : 0), 948, 150, { wear: LAMP, rot: spin > 0 ? Math.sin(spin * 7) * 0.25 * seg(b, 6, 7) : 0 });
    if (b >= 7.4) for (let i = 0; i < 3; i++) g.star(262 + Math.cos(t * 6 + i * 2.1) * 54, 792 + Math.sin(t * 6 + i * 2.1) * 14, 11, "#ffd23f");
    if (b >= 5.2) caption(g, T.connects, 210, 42, pop(b, 5.2, 0.3), "#fff");
    if (b >= 7) aside(g, T.circle, W / 2, 278, pop(b, 7, 0.35));
  },
};

/** A silhouette with a panda's ears, behind a lit screen. The voice is disguised; the ears are not. */
const source = {
  id: "source", beats: 9,
  draw(g, s) {
    const { b, T, t } = s;
    const z = 1 + 0.06 * seg(b, 0, 9);
    zoomed(g, z, W / 2, 560, () => {
      g.fill("#120f17");
      g.rr(64, 330, 412, 440, 8, "#ffdca0", INK, 5);
      glow(g, W / 2, 560, 200, 0.18, "255,250,220");
      for (let i = 1; i < 4; i++) g.line(64 + i * 103, 330, 64 + i * 103, 770, "rgba(150,100,60,0.25)", 4);
      g.line(64, 550, 476, 550, "rgba(150,100,60,0.25)", 4);
      // the shadow
      const sway = Math.sin(t * 1.6) * 6;
      const talk = within(b, 0.8, 3.2) || within(b, 4.2, 6.4) || within(b, 6.6, 8.6) ? 0.03 * Math.abs(Math.sin(t * 11)) : 0;
      g.at(W / 2 + sway, 770, { sy: 1 + talk }, () => {
        const ink = "#1a141c";
        for (const side of [-1, 1]) g.oval(side * 74, -236, 34, 32, ink, null, 0);
        g.oval(0, -120, 132, 130, ink, null, 0);
        g.rr(-150, -40, 300, 50, 20, ink, null, 0);
      });
    });
    // the band along the bottom: who, and how his voice was hidden, with the wobble of it
    g.rr(0, 778, W, 74, 0, "rgba(10,8,14,0.88)", null, 0);
    g.rr(0, 778, 12, 74, 0, RED, null, 0);
    g.text(T.anon, 30, 802, 26, { align: "left", fill: "#fff", max: 300 });
    g.text(T.disguised, 30, 834, 18, { align: "left", fill: "#c9c3d6", weight: 700, max: 250 });
    const c = g.c;
    c.save();
    c.strokeStyle = "#7cf0b0";
    c.lineWidth = 3;
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const x = 330 + i * 4.5;
      const loud = within(b, 0.8, 3.2) || within(b, 4.2, 6.4) || within(b, 6.6, 8.6) ? 1 : 0.1;
      const y = 815 + Math.sin(i * 0.9 + t * 14) * 14 * loud * (0.4 + rnd(i + Math.floor(t * 12)) * 0.6);
      if (i) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
    c.stroke();
    c.restore();
    if (within(b, 0.8, 3.2)) subtitle(g, T.sub1, 250, pop(b, 0.8, 0.25));
    if (within(b, 3.2, 4.2)) subtitle(g, T.ask, 250, pop(b, 3.2, 0.25), "#ffd23f");
    if (within(b, 4.2, 6.4)) subtitle(g, T.sub2, 250, pop(b, 4.2, 0.25));
    if (b >= 6.6) subtitle(g, T.sub3, 250, pop(b, 6.6, 0.25));
    if (b >= 7.2) {
      aside(g, T.ears, 300, 330, pop(b, 7.2, 0.35));
      g.line(230, 350, 210, 390, "#e9e4ff", 4);
    }
  },
};

/** The experiment: the camera goes in, he stays out, the door shuts. */
const plan = {
  id: "plan", beats: 8,
  draw(g, s) {
    const { b, T, t } = s;
    const open = 1 - ease.in(seg(b, 4.6, 6));
    shaken(g, jolt(b, 6, 12, 0.5), Math.floor(t * 30), () => {
      kitchen(g, t, open, false);
      g.c.fillStyle = "rgba(0,0,0,0.25)";
      g.c.fillRect(0, 0, W, H);
      fridge(g, 150, 350, 240, 470, open, open > 0.02, s);
      // the camera, lowered onto the top shelf on its stand
      if (open > 0.3) {
        const down = ease.out(seg(b, 1, 1.6));
        camera(g, 210, lerp(250, 350 + 470 * 0.3 - 26, down), 1, t);
        if (b < 1.6) g.line(210, 0, 210, lerp(250, 350 + 470 * 0.3 - 26, down) - 30, "#aab4c2", 2);
      }
      if (b >= 6 && b < 7) g.puff(390, 820, 40 * seg(b, 6, 6.3), 1 - seg(b, 6.3, 7));
      // he is outside, and stays outside, with the remote
      const pose = b >= 6.4 ? "win" : within(b, 4.6, 6) ? "attack" : "idle";
      g.mochi(HOST, pose, 82, 900, 170, { wear: LAMP, sy: 1 + 0.02 * hop(b), flip: true });
      g.rr(108, 820, 22, 34, 5, "#3a3a46", INK, 3);
      g.oval(119, 830, 4, 4, frac(t * 2) < 0.5 ? "#ff4b4b" : "#7a2a2a", null, 0);
    });
    caption(g, T.exp, 196, 46, pop(b, 0.1, 0.35), "#ffd23f");
    if (b >= 1.4) g.chip(T.step, W / 2, 262, { size: 23, fill: "#fff", align: "center", scale: pop(b, 1.4, 0.35) });
    if (b >= 3) aside(g, T.safe, W / 2, 314, pop(b, 3, 0.35));
    if (b >= 6) g.telop(T.shut, 420, 650, 40, { fill: "#fff", rot: 0.15, scale: pop(b, 6, 0.25), alpha: 1 - seg(b, 7.2, 8) });
  },
};

// ------------------------------------------------------------------ the footage

const O = { x: 110, y: 270, w: 320, h: 480 }; // the way out of the fridge, seen from inside
const ROLL = 59 * (60 / BPM); // the second the footage starts: the camera's clock counts from there
const two = (n) => String(n).padStart(2, "0");

/** The camera's own furniture: corners, a red dot, the time it has been running. */
function viewfinder(g, s, since, T) {
  const c = g.c;
  c.save();
  c.strokeStyle = "rgba(255,255,255,0.85)";
  c.lineWidth = 3;
  for (const [x, y, dx, dy] of [[20, 150, 1, 1], [W - 20, 150, -1, 1], [20, 860, 1, -1], [W - 20, 860, -1, -1]]) {
    c.beginPath();
    c.moveTo(x + dx * 30, y);
    c.lineTo(x, y);
    c.lineTo(x, y + dy * 30);
    c.stroke();
  }
  c.restore();
  g.line(W / 2 - 14, 520, W / 2 + 14, 520, "rgba(255,255,255,0.35)", 2);
  g.line(W / 2, 506, W / 2, 534, "rgba(255,255,255,0.35)", 2);
  g.rr(30, 156, 240, 32, 6, "rgba(10,8,14,0.55)", null, 0);
  g.rr(30, 820, 140, 32, 6, "rgba(10,8,14,0.55)", null, 0);
  g.text(T.cam, 40, 172, 20, { align: "left", fill: "#fff", weight: 800, max: 260 });
  if (frac(s.t * 0.9) < 0.6) g.oval(W - 60, 172, 9, 9, "#ff3b3b", null, 0);
  const sec = Math.max(0, Math.floor(s.t - since));
  g.text(`00:${two(Math.floor(sec / 60))}:${two(sec % 60)}`, 40, 836, 22, { align: "left", fill: "#fff", weight: 800 });
  // the battery
  g.rr(W - 92, 824, 44, 22, 4, null, "#fff", 2.5);
  g.rr(W - 89, 827, 26, 16, 2, "#fff", null, 0);
  g.rr(W - 48, 830, 5, 10, 1, "#fff", null, 0);
}

/** Inside the fridge, looking out: walls in perspective, the shelf the camera stands on, and the way out. */
function insideFridge(g, s, { cover = 0, lit = true, outside }) {
  const c = g.c;
  if (!lit) {
    g.fill("#040406");
    return;
  }
  g.fill("#cfdde5");
  // the side walls
  g.path([[0, 0], [O.x, O.y], [O.x, O.y + O.h], [0, H]]);
  g.paint("#e3edf2", null, 0);
  g.path([[W, 0], [O.x + O.w, O.y], [O.x + O.w, O.y + O.h], [W, H]]);
  g.paint("#d4e2ea", null, 0);
  g.path([[0, 0], [W, 0], [O.x + O.w, O.y], [O.x, O.y]]);
  g.paint("#f2f7fa", null, 0);
  for (const k of [0.3, 0.62]) {
    g.line(0, H * k * 0.9, O.x, O.y + O.h * k, "#9ec3d8", 6);
    g.line(W, H * k * 0.9, O.x + O.w, O.y + O.h * k, "#9ec3d8", 6);
  }
  // the light, at the top
  glow(g, W / 2, 210, 140, 0.2, "255,252,215");
  // the way out, and what is out there
  c.save();
  c.beginPath();
  c.rect(O.x, O.y, O.w, O.h);
  c.clip();
  g.at(O.x - 30, O.y - 120, { scale: 0.7 }, outside);
  // the inside of the door, swinging across from the left
  if (cover > 0) {
    const w = O.w * cover;
    g.rr(O.x - 10, O.y - 10, w + 10, O.h + 20, 0, "#dfe8ee", INK, 5);
    for (const k of [0.25, 0.5, 0.75]) g.line(O.x, O.y + O.h * k, O.x + w - 10, O.y + O.h * k, "#aab4c2", 6);
    for (let i = 0; i < 2; i++) if (w > 60 + i * 80) g.rr(O.x + 18 + i * 80, O.y + O.h * 0.5 - 70, 44, 66, 10, ["#ffe0a8", "#cfe9ff"][i], INK, 3);
  }
  c.restore();
  g.rr(O.x, O.y, O.w, O.h, 0, null, INK, 6);
  // the shelf under the camera, and the sandwich right in front of the lens
  g.path([[0, 820], [W, 820], [W, H], [0, H]]);
  g.paint("rgba(200,230,245,0.75)", INK, 4);
}

export function grain(g, t, strength) {
  for (let i = 0; i < 40; i++) {
    const k = i + Math.floor(t * 24) * 41;
    g.oval(rnd(k) * W, rnd(k + 0.5) * H, 1.5, 1.5, `rgba(255,255,255,${strength * rnd(k + 0.3)})`, null, 0);
  }
}

const footage = {
  id: "footage", beats: 10, blink: 0.9,
  draw(g, s) {
    const { b, T, t } = s;
    const cover = ease.inOut(seg(b, 0.8, 3));
    const lit = b < 3.3;
    insideFridge(g, s, {
      cover, lit,
      outside: () => {
        kitchen(g, t, 1);
        g.mochi(HOST, b < 1.6 ? "win" : "idle", 420, 770, 260, { wear: LAMP, rot: b < 1.6 ? Math.sin(b * 8) * 0.12 : 0 });
      },
    });
    if (lit) {
      sandwich(g, 120, 870, 2.2);
      g.rr(360, 790, 120, 90, 12, "#fff6e0", INK, 4);
    }
    grain(g, t, lit ? 0.25 : 0.35);
    viewfinder(g, s, ROLL, T);
    if (b < 2.4) caption(g, T.footage, 228, 46, pop(b, 0.1, 0.3), "#fff");
    if (b >= 4.4) g.text(T.out, W / 2, 520, 44, { fill: "#fff", max: 440 });
    if (b >= 7) g.text(T.hum, W / 2, 600, 24, { fill: `rgba(255,255,255,${0.35 + 0.1 * Math.sin(t * 9)})`, weight: 700 });
  },
};

const twist = {
  id: "twist", beats: 6, blink: 0,
  draw(g, s) {
    const { b, T, t } = s;
    const cover = 1 - ease.out(seg(b, 0, 0.35)) + ease.in(seg(b, 5, 5.6));
    const lit = cover < 0.999;
    const grab = within(b, 3, 3.6);
    const z = dun(b, 1.4, 0.07);
    zoomed(g, z, W / 2, 500, () => {
      insideFridge(g, s, {
        cover: Math.min(1, cover), lit,
        outside: () => {
          kitchen(g, t, 1);
          const lean = 0.04 * Math.sin(t * 1.4);
          g.mochi("panda", grab ? "attack" : b >= 3.6 ? "win" : "idle", 271, 1230, 1150, { rot: lean, sy: b >= 3.6 ? 1 + 0.03 * hop(b * 2) : 1 });
        },
      });
      if (lit && b < 3.2) sandwich(g, lerp(120, 270, ease.in(seg(b, 3, 3.2))), lerp(870, 400, ease.in(seg(b, 3, 3.2))), 2.2);
      if (lit) g.rr(360, 790, 120, 90, 12, "#fff6e0", INK, 4);
    });
    g.flash(0.7 * (1 - seg(b, 0.1, 0.6)), "#fffbe0");
    grain(g, t, 0.3);
    viewfinder(g, s, ROLL, T);
    if (b >= 3.8 && lit) aside(g, T.theory, W / 2, 230, pop(b, 3.8, 0.35));
  },
};

// ------------------------------------------------------------------ what is over every scene

function finish(g, s, scene) {
  if (scene.id === "cta") return;
  const c = g.c;
  // dark corners: everything in these videos is filmed at night
  for (const [x0, y0, x1, y1] of [[0, 0, 0, 220], [0, H, 0, H - 220], [0, 0, 120, 0], [W, 0, W - 120, 0]]) {
    const grad = c.createLinearGradient(x0, y0, x1, y1);
    grad.addColorStop(0, "rgba(0,0,0,0.5)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = grad;
    c.fillRect(0, 0, W, H);
  }
  // dust in the air, drifting
  if (scene.id !== "footage" && scene.id !== "twist") {
    for (let i = 0; i < 14; i++) {
      const p = frac(s.t * (0.02 + rnd(i) * 0.03) + rnd(i + 7));
      g.oval(rnd(i + 3) * W + Math.sin(s.t + i) * 20, H - p * H, 2, 2, "rgba(255,240,200,0.35)", null, 0);
    }
  }
  // the case number, top right
  g.rr(W - 172, 48, 152, 36, 6, "rgba(10,8,14,0.8)", RED, 3);
  g.text(T_FILE[s.lang] ?? T_FILE.ja, W - 96, 67, 19, { fill: "#fff", max: 130 });
}
const T_FILE = { ja: TEXT.ja.file, en: TEXT.en.file };

// ------------------------------------------------------------------ the sound
// Written in the band's own beats (0.4 s); makeShow plays them at 90 BPM.

const BB = 0.4;
export const held = (w, f, beats, v, extra = {}) => [{ w, f, t: 0, d: beats * BB, v, env: "hold", ...extra }];
/** The drone: a low note and its fifth, a hair out of tune, so it beats. */
export const drone = (beats, root, v) => [...held("soft", note(root), beats, v), ...held("soft", note(root) * 1.503, beats, v * 0.6), ...held("tri", note(root) / 2, beats, v * 0.5)];
/** A heart, two kicks a bar. */
export const pulse = (beats, chords, extra = {}) => band(beats, { chords, drums: "kk..h...", bass: 0.28, arp: 0.035, ...extra });
export const DUN = {
  voices: [
    { w: "tri", f: note("E3"), t: 0, d: 0.12, v: 0.9 }, { w: "p50", f: note("E3"), t: 0, d: 0.12, v: 0.25 },
    { w: "tri", f: note("E3"), t: 0.2, d: 0.12, v: 0.9 }, { w: "p50", f: note("E3"), t: 0.2, d: 0.12, v: 0.25 },
    { w: "tri", f: note("C3"), t: 0.4, d: 0.7, v: 1, env: "hold" }, { w: "p50", f: note("C3"), t: 0.4, d: 0.7, v: 0.28 },
    { w: "tri", f: note("C2"), t: 0.4, d: 0.8, v: 0.8 }, { w: "noise", f: 2400, f2: 200, t: 0.4, d: 0.5, v: 0.4 },
  ],
};
export const TYPE = { voices: [0, 0.05, 0.13, 0.2, 0.26, 0.37].map((t, i) => ({ w: "noise", f: 5000 + i * 300, f2: 3000, t, d: 0.02, v: 0.35 })) };
/** The disguised voice: a wobbling hum, nothing anyone could understand. */
export const wobble = (n) => ({
  voices: Array.from({ length: n }, (_, i) => ({ w: "soft", f: 150 * (1 + 0.25 * Math.sin(i * 1.7)), f2: 150 * (1 + 0.25 * Math.sin(i * 1.7 + 1)), t: i * 0.09, d: 0.1, v: 0.55, env: "soft" })),
});
export const click = { voices: [{ w: "noise", f: 7000, f2: 5000, t: 0, d: 0.015, v: 0.3 }, { w: "tri", f: 1500, t: 0, d: 0.012, v: 0.2 }] };

const MUSIC = {
  cold: () => [...drone(7, "A2", 0.12), ...shifted(pulse(5, ["Am", "F"]), 2)],
  board: () => [...drone(12, "A2", 0.14), ...pulse(12, ["Am", "F", "Dm", "E"], { riff: ["0___----", "1___----", "0___2___", "1_______"], wave: "soft", lead: 0.12, octave: 0 })],
  they: () => [...drone(5, "D#2", 0.2), ...held("noise", 400, 5, 0.04)],
  report: () => [...drone(9, "A2", 0.15), ...pulse(9, ["Dm", "Am", "E"], { drums: "kk..h.h." })],
  loop: () => [...drone(9, "D2", 0.15), ...band(6, { chords: ["Am", "F"], drums: "kk..h...", bass: 0.28, arp: 0.05 }), ...shifted(band(3, { chords: ["Am", "E"], drums: "khkhkhkh", bass: 0.3, arp: 0.09 }), 6)],
  source: () => [...drone(9, "F2", 0.16), ...held("noise", 900, 9, 0.03)],
  plan: () => [...drone(8, "A2", 0.15), ...pulse(6, ["Am", "Dm"], { riff: ["0-0-1-0-", "2-1-0---"], wave: "p12", lead: 0.12, drums: "kk..h.h." })],
  // the drone runs until the light goes out, then only the fridge's own hum
  footage: () => [...drone(3.3, "A2", 0.18), ...shifted(held("soft", note("A1"), 6.7, 0.1), 3.3)],
  twist: () => [...drone(6, "C2", 0.16)],
};

const CUES = {
  cold: (T) => [[0, DUN, 0.9], [0.05, "shake", 0.3], [2, { say: T.hi, who: "host" }, 0.5], [4.6, "select", 0.35], [4.6, { say: T.truth, who: "host", slow: true }, 0.4]],
  board: (T) => [
    [1, "pat", 0.3], [1, { say: T.exA, who: "host" }, 0.35], [3.5, "pat", 0.3], [3.5, { say: T.exB, who: "host" }, 0.35], [6, "pat", 0.3],
    [6, { say: T.exC, who: "host" }, 0.35], [8, DUN, 1], [10, "huh", 0.4],
  ],
  they: (T) => [[0.2, DUN, 0.9], [0.2, { say: T.they, who: "host", slow: true }, 0.4], [2.8, "select", 0.35]],
  report: () => [[0.1, TYPE, 0.6], [0.6, "bighit", 0.6], [1.2, TYPE, 0.5], [2.4, { voices: tone("noise", 1500, 4000, 0.3, 0.45) }, 0.8], [4.2, { voices: tone("noise", 1500, 4000, 0.3, 0.45) }, 0.8], [5.4, "huh", 0.6], [6.4, "bad", 0.45]],
  loop: () => [...[0, 1, 2, 3, 4].map((i) => [1 + i, "swish", 0.35]), ...[0, 1, 2, 3, 4].map((i) => [1 + i, "select", 0.2]), [5.2, "good", 0.4], [6, "turbo", 0.5], [7.4, "ko", 0.35], [7, "huh", 0.3]],
  source: () => [[0.8, wobble(14), 0.8], [3.2, { say: "?", who: "host" }, 0.3], [3.2, "select", 0.3], [4.2, wobble(14), 0.8], [6.6, wobble(10), 0.8], [7.2, "pon", 0.4]],
  plan: (T) => [[0.1, "open", 0.5], [1, { voices: tone("p25", 900, 500, 0.3, 0.3) }, 0.6], [1.6, "pon", 0.5], [1.4, { say: T.step, who: "host" }, 0.4], [3, "safe", 0.5], [6, "bighit", 0.8], [6, "block", 0.6], [6.4, "good", 0.4]],
  footage: () => [[0, "select", 0.4], [0.8, { voices: tone("noise", 300, 120, 1.2, 0.25) }, 0.8], [3, "block", 0.6], [3.3, click, 1], [3.3, "cloud", 0.2], [4.4, "shh", 0.25], ...[5, 6, 7, 8, 9].map((i) => [i, click, 0.25])],
  twist: () => [[0, click, 1], [0, "open", 0.6], [0.05, "bighit", 0.5], [1.4, DUN, 1], [3, "munch", 0.8], [3.3, "munch", 0.8], [3.6, "yum", 0.5], [3.8, "huh", 0.4], [5.5, "block", 0.6]],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, "hello", 0.5]],
};

export const show = makeShow({
  id: "mochi-conspiracy",
  host: HOST,
  text: TEXT,
  cast: ["panda"],
  scenes: [cold, board, they, report, whiteboard, source, plan, footage, twist, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("D4") },
  blink: 0.35,
  finish,
  bar: RED,
  bpm: BPM,
});
