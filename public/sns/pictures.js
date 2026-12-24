// もちグラム: the picture of every post (public/sns/posts.js), by the post's id. A picture is one small function that
// draws on a 540 × 540 square with the pen of the shows (public/shows/stage.js): a backdrop (drawn here, or a spot of
// the map), the mochi of the cast in one of their five pictures (idle, win, attack, hurt, down), and the one detail
// the comments under the post are about (the half-price sticker, the tail, the second cup). That detail has to be
// IN the picture, plainly: the post's `about` says what it is.
//
// Words in a picture come through t(ja, en), so every picture is drawn in the player's language. Nothing is left to
// chance (rnd), nothing moves, and a picture asks for its mochi and spots by drawing them: needsOf(id) finds out
// which by a dry run, so there is no list to keep.
//
// To look at all of them at once: /sns/preview.html (add ?lang=en).
import { createPen, rnd, lerp, INK } from "../shows/stage.js";

export const SIZE = 540;
const S = SIZE;
const TAU = Math.PI * 2;
const PAPER = "#fffdf8";

// ------------------------------------------------------------------ the kit

/** A four-pointed glint: the sparkle of a sparkling life. */
function twinkle(g, x, y, r, fill = "#fff", stroke = null) {
  const k = r * 0.26;
  g.path([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]);
  g.paint(fill, stroke, stroke ? 2.5 : 0);
}

function twinkles(g, seed, count, { fill = "#fff", stroke = null, x0 = 24, x1 = S - 24, y0 = 24, y1 = S - 24, size = 16 } = {}) {
  for (let i = 0; i < count; i++) twinkle(g, lerp(x0, x1, rnd(seed + i * 2.3)), lerp(y0, y1, rnd(seed + i * 5.1)), size * (0.5 + rnd(seed + i)), fill, stroke);
}

/** A spot of the map (public/assets/map/spots, 4:3) as the backdrop. `pan` 0…1 says which part of it shows. */
const spot = (g, name, pan = 0.5) => g.image(`spot/${name}`, S * (2 / 3 - pan / 3), S / 2, S);

const ground = (g, y, fill, stroke = INK) => g.rr(-10, y, S + 20, S - y + 20, 0, fill, stroke, 4);

function sun(g, x, y, r, fill = "#ffe08a") {
  g.oval(x, y, r * 1.4, r * 1.4, "rgba(255,243,196,0.5)", null, 0);
  g.oval(x, y, r, r, fill, INK, 4);
}

function cloud(g, x, y, s = 1, fill = "#fff") {
  const blobs = [[-34, 8, 24], [0, -6, 32], [36, 8, 22]];
  for (const [dx, dy, r] of blobs) g.oval(x + dx * s, y + dy * s, r * s, r * s * 0.8, null, INK, 7);
  for (const [dx, dy, r] of blobs) g.oval(x + dx * s, y + dy * s, r * s, r * s * 0.8, fill, null, 0);
}

function specks(g, seed, count, { fill = "#fff", r = 4, y0 = 0, y1 = S } = {}) {
  for (let i = 0; i < count; i++) {
    const k = r * (0.6 + rnd(seed + i * 3.3));
    g.oval(rnd(seed + i * 1.9) * S, lerp(y0, y1, rnd(seed + i * 4.7)), k, k, fill, null, 0);
  }
}

function petals(g, seed, count, fill = "#ffc2d4") {
  for (let i = 0; i < count; i++) g.at(rnd(seed + i * 1.7) * S, rnd(seed + i * 4.3) * S, { rot: rnd(seed + i) * TAU }, () => g.oval(0, 0, 10, 5.5, fill, INK, 2));
}

/** A clock with numbers, as on a cooker: the joke is usually in the minutes. */
function digital(g, x, y, numbers, size = 40) {
  const w = size * 0.62 * numbers.length + size * 0.8;
  g.rr(x - w / 2, y - size * 0.78, w, size * 1.56, 12, "#2e2a33", INK, 4);
  g.text(numbers, x, y + 2, size, { fill: "#9dffb0", max: w - 14 });
}

/** A board with words on it; `post` is how long a post it stands on. */
function board(g, x, y, words, { size = 30, fill = PAPER, color = INK, post = 0, rot = 0 } = {}) {
  const lines = String(words).split("\n");
  g.font(size);
  const w = Math.max(...lines.map((line) => g.c.measureText(line).width)) + size * 1.4;
  const h = lines.length * size * 1.3 + size * 0.7;
  if (post) g.rr(x - 7, y, 14, post, 4, "#b98a5e", INK, 4);
  g.at(x, y, { rot }, () => {
    g.rr(-w / 2, -h / 2, w, h, 12, fill, INK, 4);
    g.text(words, 0, 2, size, { fill: color, max: w - 16 });
  });
}

/** A round sticker with a shout on it. */
function sticker(g, x, y, r, words, { fill = "#ffe14d", color = INK, rot = 0, size = r * 0.4 } = {}) {
  g.burst(x, y, r, { fill, rot, points: 12, depth: 0.86 });
  g.at(x, y, { rot }, () => g.text(words, 0, 2, size, { fill: color, max: r * 1.5 }));
}

function steam(g, x, y, h = 44, color = "rgba(255,255,255,0.9)") {
  const c = g.c;
  c.beginPath();
  c.moveTo(x, y);
  c.bezierCurveTo(x - 14, y - h * 0.3, x + 14, y - h * 0.6, x, y - h);
  g.paint(null, color, 5);
}

function cup(g, x, y, s = 1, fill = PAPER, drink = "#8a5a3c") {
  g.oval(x + 30 * s, y - 24 * s, 13 * s, 13 * s, null, INK, 5 * s);
  g.path([[x - 28 * s, y - 46 * s], [x + 28 * s, y - 46 * s], [x + 21 * s, y], [x - 21 * s, y]]);
  g.paint(fill, INK, 4);
  g.oval(x, y - 46 * s, 28 * s, 7 * s, drink, INK, 3);
}

function carton(g, x, y, w, h, words, small) {
  g.rr(x, y, w, h, 8, "#d9a86c", INK, 4);
  g.rr(x + w / 2 - 9, y + 2, 18, h - 4, 0, "#c48f55", null, 0);
  g.rr(x + 12, y + h * 0.24, w - 24, h * 0.4, 6, PAPER, INK, 3);
  g.text(words, x + w / 2, y + h * 0.44 + 1, h * 0.24, { max: w - 36 });
  if (small) g.text(small, x + w / 2, y + h * 0.82, 11, { weight: 700, max: w - 16 });
}

/** The top half of an oval, closed along the bottom: a mound, a dome, a hat. */
function dome(g, x, y, rx, ry, fill, stroke = INK, lw = 4) {
  const c = g.c;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, Math.PI, 0);
  c.closePath();
  g.paint(fill, stroke, lw);
}

/** The bottom half of an oval, closed along the top: a bowl. */
function bowl(g, x, y, rx, ry, fill, stroke = INK, lw = 4) {
  const c = g.c;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI);
  c.closePath();
  g.paint(fill, stroke, lw);
}

/** Runs `draw` so that nothing of it shows outside the rounded box. */
function inside(g, x, y, w, h, r, draw) {
  const c = g.c;
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.clip();
  draw();
  c.restore();
}

// What a mochi puts on for the picture. Each is something for g.mochi's `wear`, drawn in the mochi's own
// 256 × 256 box: `eyes` and `brim` are how high its eyes are and where a hat sits, `wide` how wide its head is,
// `dx` how far its face is from the middle of the box.

/** Dark glasses: the whole of a disguise, as far as its wearer knows. */
const shades = ({ eyes, wide = 110, dx = 0 }) => (g, { mid }) => {
  const m = mid + dx;
  const k = wide / 110;
  for (const side of [-1, 1]) g.rr(m + side * 27 * k - 22 * k, eyes - 13 * k, 44 * k, 27 * k, 10 * k, "#2e2a33", INK, 4);
  g.line(m - 7 * k, eyes - 4 * k, m + 7 * k, eyes - 4 * k, INK, 4.5);
  for (const side of [-1, 1]) g.line(m + side * 27 * k - 11 * k, eyes - 5 * k, m + side * 27 * k - 3 * k, eyes - 8 * k, "rgba(255,255,255,0.7)", 3);
};

/** A hat with a wide brim: straw for a holiday, or with a ribbon for a mysterious beauty. */
const sunhat = ({ brim, wide = 110, dx = 0, fill = "#f3d38a", band = "#e8545f" }) => (g, { mid }) => {
  const m = mid + dx;
  g.oval(m, brim, wide * 0.74, wide * 0.13, fill, INK, 4);
  dome(g, m, brim - 2, wide * 0.42, wide * 0.4, fill, INK, 4);
  g.rr(m - wide * 0.41, brim - 14, wide * 0.82, 11, 0, band, null, 0);
};

/** Shut eyes, for a mochi drawn asleep: `eyes` are where its two eyes are, `skin` the colour of its face. */
const asleep = ({ eyes, skin }) => (g) => {
  for (const [x, y] of eyes) {
    g.oval(x, y, 12, 12, skin, null, 0);
    g.c.beginPath();
    g.c.arc(x, y - 4, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    g.paint(null, INK, 4);
  }
};

// ------------------------------------------------------------------ the pictures

export const PICTURES = {
  "peacock-mirror": (g, t) => {
    g.fill("#fbe3ea");
    g.dots("rgba(255,255,255,0.55)", 44, 5);
    ground(g, 446, "#e9c9a8");
    // what it "did not mean" to get in the shot: the mops it bought from its own channel, unopened
    for (const [x, y, w] of [[-18, 336, 132], [-6, 226, 118], [-22, 116, 122], [424, 336, 132], [430, 226, 120], [420, 116, 126]]) carton(g, x, y, w, 110, t("モップ", "MOP"), t("返品 不可", "NO RETURNS"));
    sticker(g, 470, 92, 46, "×40", { fill: "#ff5a6e", color: "#fff", rot: 0.15, size: 24 });
    // the mirror that will not let it go
    g.rr(128, 34, 284, 436, 142, "#f2b632", INK, 5);
    g.rr(150, 56, 240, 392, 120, "#dff3fb", INK, 4);
    inside(g, 150, 56, 240, 392, 120, () => {
      g.path([[170, 56], [230, 56], [150, 250], [150, 150]]);
      g.paint("rgba(255,255,255,0.6)", null, 0);
      g.mochi("peacock", "win", 270, 432, 268);
    });
    g.rr(150, 56, 240, 392, 120, null, INK, 4);
    for (const [x, y, r] of [[120, 60, 16], [436, 170, 13], [104, 300, 12], [414, 300, 15], [176, 96, 11], [366, 110, 13]]) twinkle(g, x, y, r, "#fff", INK);
  },

  "rocket-4am": (g, t) => {
    g.sky("#23224a", "#3b3568", S);
    ground(g, 436, "#4a416f");
    // the window: still night
    g.rr(334, 50, 172, 172, 14, "#141433", INK, 5);
    specks(g, 4, 6, { fill: "#fff", r: 2.5, y0: 60, y1: 200 });
    g.oval(462, 96, 22, 22, "#ffe9a8", INK, 3);
    g.line(420, 50, 420, 222, INK, 4);
    g.line(334, 136, 506, 136, INK, 4);
    // the whole morning routine
    g.at(118, 150, { rot: -0.04 }, () => {
      g.rr(-92, -104, 184, 208, 8, PAPER, INK, 4);
      g.text(t("やること", "TO DO"), 0, -74, 24);
      [t("起きる", "Wake up"), t("とうこう", "Post"), ""].forEach((line, i) => {
        const y = -28 + i * 46;
        g.rr(-74, y - 13, 26, 26, 5, "#fff", INK, 3);
        if (line) {
          g.path([[-69, y], [-62, y + 8], [-49, y - 10]], false);
          g.paint(null, "#e8545f", 5);
          g.text(line, -38, y + 1, 21, { align: "left", max: 112 });
        } else g.line(-38, y + 10, 72, y + 10, INK, 3);
      });
    });
    g.oval(330, 344, 170, 84, "rgba(157,255,176,0.14)", null, 0);
    g.rr(214, 388, 236, 60, 10, "#6a5a96", INK, 4);
    digital(g, 332, 340, "4:00", 66);
    g.mochi("rocket", "win", 112, 500, 214);
  },

  "sunflower-followers": (g, t) => {
    spot(g, "flower-field");
    sun(g, 436, 96, 56);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      g.line(436 + Math.cos(a) * 84, 96 + Math.sin(a) * 84, 436 + Math.cos(a) * 104, 96 + Math.sin(a) * 104, "#ffd35c", 6);
    }
    // the fence it measures itself against, every week
    g.rr(418, 214, 22, 300, 6, PAPER, INK, 4);
    for (let y = 240; y < 500; y += 26) g.line(418, y, y % 52 ? 428 : 434, y, INK, 3);
    g.chip(t("2.1メートル", "2.1 m"), 429, 196, { size: 22, fill: "#ffe14d", align: "center" });
    g.mochi("sunflower", "win", 214, 506, 318);
    g.chip(t("フォロワー 2万人", "20,000 followers"), 18, 42, { size: 22 });
    for (const [x, y, r] of [[70, 150, 14], [330, 120, 16], [40, 300, 11], [360, 250, 12]]) twinkle(g, x, y, r, "#fff", INK);
  },

  "sakura-farewell": (g, t) => {
    g.fill("#3a2238");
    ground(g, 446, "#c98f5f");
    g.path([[232, 0], [308, 0], [476, S], [64, S]]);
    g.paint("rgba(255,244,214,0.26)", null, 0);
    g.oval(270, 478, 176, 34, "rgba(255,244,214,0.55)", null, 0);
    for (const side of [-1, 1]) {
      g.path([[0, -10], [112, -10], [84, 170], [100, 340], [62, S + 10], [0, S + 10]].map(([x, y]) => [270 + side * (x - 270), y]));
      g.paint("#a83250", INK, 5);
      for (const x of [34, 70]) g.line(270 + side * (x - 270), 20, 270 + side * (x - 8 - 270), 500, "#8c2742", 4);
    }
    g.rr(74, 30, 392, 86, 14, PAPER, INK, 5);
    g.text(t("さようなら 公演", "FAREWELL SHOW"), 270, 74, 32, { fill: "#c2416a", max: 350 });
    // the sticker that gives the count away
    sticker(g, 452, 128, 50, t("12回目", "No. 12"), { rot: 0.18, size: 19 });
    g.mochi("sakura", "win", 270, 486, 268);
    petals(g, 7, 24);
  },

  "sushi-topshelf": (g, t) => {
    g.fill("#f1e3cf");
    digital(g, 112, 68, "20:03", 40);
    ground(g, 136, "#3d2a26");
    g.rr(46, 180, 448, 316, 28, "#f2b632", INK, 5);
    g.rr(62, 196, 416, 284, 20, "#ffd76a", null, 0);
    g.rr(96, 226, 348, 224, 16, "#2e2a33", INK, 5);
    g.rr(110, 240, 320, 196, 10, "#c9342f", INK, 3);
    g.rr(122, 252, 176, 172, 12, PAPER, INK, 3);
    for (let i = 0; i < 3; i++) {
      g.at(164 + i * 46, 338, { rot: -0.5 }, () => {
        g.oval(0, 0, 21, 56, "#ff9aa8", INK, 3);
        for (const y of [-26, -2, 22]) g.line(-9, y - 8, 9, y + 8, "#ffd4da", 3);
      });
    }
    g.rr(310, 252, 108, 80, 10, "#ffe680", INK, 3);
    g.rr(352, 252, 24, 80, 0, "#2e4a3a", null, 0);
    g.rr(310, 344, 108, 80, 10, PAPER, INK, 3);
    g.oval(342, 384, 22, 15, "#8fd28a", INK, 3);
    g.oval(388, 384, 18, 18, "#ffb0bf", INK, 3);
    twinkles(g, 5, 8, { fill: "#fff", stroke: INK, y0: 170, y1: 400, size: 15 });
    // bottom right: the sticker Owl Mochi zooms in on
    sticker(g, 448, 456, 64, t("半額", "HALF\nPRICE"), { color: "#e8343f", rot: -0.18, size: 25 });
  },

  "croissant-terrace": (g) => {
    g.sky("#ff9d5c", "#ffe1a8", 400);
    sun(g, 424, 252, 60, "#ff8f4d");
    g.path([[0, 310], [90, 256], [170, 304], [262, 244], [362, 306], [540, 262], [540, 420], [0, 420]]);
    g.paint("#e8a27a", null, 0);
    ground(g, 384, "#e6c9a0");
    g.rr(-10, 300, 560, 14, 6, PAPER, INK, 4);
    for (let x = 20; x < S; x += 52) g.rr(x, 314, 10, 70, 4, PAPER, INK, 3);
    // the long shadows of the middle of the afternoon
    g.path([[250, 478], [420, 478], [150, 540], [-10, 540], [-10, 520]]);
    g.paint("rgba(90,58,44,0.2)", null, 0);
    g.rr(336, 440, 16, 110, 4, "#b98a5e", INK, 4);
    g.oval(344, 436, 176, 46, PAPER, INK, 5);
    cup(g, 262, 430);
    steam(g, 252, 376, 40);
    steam(g, 272, 372, 46);
    // the notebook: one line, crossed out and written again
    g.at(400, 418, { rot: -0.08 }, () => {
      g.rr(-74, -36, 148, 64, 6, PAPER, INK, 4);
      g.line(0, -36, 0, 28, INK, 3);
      g.line(-60, -16, -12, -16, "#9aa7c7", 4);
      g.line(-64, -15, -8, -17, "#e8545f", 3);
      g.line(-60, 2, -22, 2, "#5a3a2c", 4);
    });
    g.mochi("croissant", "idle", 104, 508, 236);
  },

  "flamingo-pose": (g) => {
    spot(g, "pond");
    g.flash(0.3, "#ff9a5a");
    sun(g, 104, 104, 50, "#ff8f4d");
    // at the back: the pupil who started at the same time and forgot to stop
    g.path([[550, 96], [318, 118], [318, 138], [550, 132]]);
    g.paint("#8a5a3c", INK, 4);
    for (const [x, y, rot] of [[340, 112, -0.6], [372, 140, 0.5], [500, 92, -0.4]]) g.at(x, y, { rot }, () => g.oval(0, 0, 22, 10, "#8fd28a", INK, 3));
    g.mochi("sloth", "idle", 434, 122, 124);
    g.mochi("flamingo", "win", 232, 508, 316);
    digital(g, 408, 462, "9:00:00", 34);
    for (const [x, y, r] of [[60, 250, 14], [390, 250, 16], [330, 330, 11], [96, 400, 12]]) twinkle(g, x, y, r, "#fff", INK);
  },

  "chef-toast": (g) => {
    g.fill("#f4efe6");
    for (let x = 30; x < S; x += 60) g.line(x, 0, x, S, "rgba(90,58,44,0.05)", 3);
    // top left, half out of the shot: what it really had for dinner
    g.oval(26, 30, 112, 112, "#e8545f", INK, 5);
    g.oval(26, 30, 90, 90, "#f6c35a", INK, 3);
    for (let i = 0; i < 4; i++) {
      const c = g.c;
      c.beginPath();
      c.moveTo(-20 + i * 22, 20 + i * 8);
      c.bezierCurveTo(10 + i * 20, 6, 20 + i * 14, 70, 70 + i * 6, 46 + i * 10);
      g.paint(null, "#ffe9a8", 6);
    }
    g.at(26, 30, { rot: 0.5 }, () => {
      dome(g, 0, -34, 108, 76, "#e9e6ef", INK, 4);
      g.rr(-16, -122, 32, 20, 8, "#e9e6ef", INK, 4);
    });
    // the enormous plate
    g.oval(296, 306, 218, 204, "#fff", INK, 5);
    g.oval(296, 306, 152, 142, null, "#e7e0d6", 3);
    g.rr(277, 289, 38, 34, 6, "#f0b76a", INK, 3);
    g.rr(289, 299, 14, 10, 3, "#ffe680", null, 0);
    for (const [x, y] of [[262, 320], [330, 284], [322, 336]]) g.oval(x, y, 2.5, 2.5, "#b7aea6", null, 0);
    twinkle(g, 340, 262, 13, "#fff", INK);
    // the tweezers
    g.at(462, 438, { rot: -0.9 }, () => {
      for (const side of [-1, 1]) {
        g.line(-76, side * 8, 64, side * 2, INK, 10);
        g.line(-76, side * 8, 64, side * 2, "#c9d0dc", 5);
      }
    });
  },

  "pinata-trailer31": (g, t) => {
    g.rays(270, 300, { a: "#ffd0e4", b: "#ffb3d1", r: 800 });
    for (const x of [0, 494]) {
      g.rr(x, -10, 46, S + 20, 0, "#2e2a33", null, 0);
      for (let y = 14; y < S; y += 46) g.rr(x + 13, y, 20, 26, 5, PAPER, null, 0);
    }
    g.mochi("pinata", "win", 270, 436, 300);
    for (const [x, y, r] of [[96, 120, 16], [440, 130, 14], [84, 300, 12], [452, 290, 17], [120, 400, 11], [420, 400, 12], [150, 200, 10], [396, 210, 10]]) twinkle(g, x, y, r, "#fff", INK);
    g.chip(t("予告編 31本目", "TRAILER No. 31"), 270, 52, { size: 26, fill: "#ffe14d", align: "center" });
    g.telop(t("カミング・スーン", "COMING SOON"), 270, 478, 56, { max: 400 });
  },

  "balloon-sunrise": (g) => {
    g.sky("#6f7fd0", "#ffc38a", 360);
    g.oval(270, 336, 120, 120, "rgba(255,241,176,0.5)", null, 0);
    sun(g, 270, 336, 66, "#ffd35c");
    // the sea of clouds
    for (let i = 0; i < 9; i++) g.oval(i * 70 - 10, 372 + (i % 2) * 14, 62, 40, "#ffe3d6", null, 0);
    for (let i = 0; i < 9; i++) g.oval(i * 70 + 26, 400 + (i % 3) * 8, 66, 40, "#fff5ee", null, 0);
    g.line(44, -10, 8, 420, INK, 5);
    g.line(496, -10, 532, 420, INK, 5);
    // the rim of the basket, and the two cups nobody is to mind
    g.rr(-10, 440, 560, 120, 0, "#c98f5f", INK, 5);
    for (let x = 16; x < S; x += 36) g.line(x, 446, x, S, "#a9713a", 3);
    for (let y = 470; y < S; y += 26) g.line(0, y, S, y, "#a9713a", 3);
    g.rr(-10, 418, 560, 30, 12, "#e0b07c", INK, 5);
    cup(g, 188, 420, 1.15);
    cup(g, 340, 420, 1.15, "#ffd0e4");
    for (const x of [178, 198, 330, 350]) steam(g, x, 356, 44 + (x % 3) * 4);
    twinkles(g, 4, 6, { fill: "#fff", y0: 30, y1: 200, size: 12 });
  },

  "donut-emergency": (g, t) => {
    g.rays(270, 290, { a: "#ff8f9c", b: "#ff6b7d", r: 800 });
    // the siren
    for (const side of [-1, 1]) for (const dy of [-22, 6, 34]) g.line(270 + side * 62, 50 + dy * 0.5, 270 + side * 110, 36 + dy, "#ffe14d", 6);
    dome(g, 270, 86, 46, 62, "#ff3b4e", INK, 5);
    g.line(250, 48, 244, 68, "rgba(255,255,255,0.8)", 5);
    g.rr(212, 84, 116, 22, 8, "#5a5a68", INK, 4);
    g.chip(t("きんきゅう 事態", "EMERGENCY"), 270, 142, { size: 26, fill: "#ffe14d", align: "center" });
    g.mochi("donut", "hurt", 196, 512, 300);
    // the missing one, on its own cheek
    g.at(134, 382, { rot: -0.5 }, () => g.rr(-15, -6, 30, 12, 6, "#ffe14d", INK, 3));
    twinkle(g, 106, 356, 11, "#fff", INK);
    g.at(424, 336, { rot: 0.06 }, () => {
      g.rr(-84, -112, 168, 224, 14, PAPER, INK, 5);
      g.text("212", 0, -50, 62, { fill: "#b7aea6" });
      g.line(-64, -42, 64, -60, "#e8343f", 8);
      g.text("211", 0, 44, 76, { fill: "#e8343f" });
    });
  },

  "koala-fencepost": (g) => {
    spot(g, "crossing-fence", 0.8);
    // the post under review
    g.rr(232, 316, 76, 240, 10, PAPER, INK, 5);
    g.rr(220, 300, 100, 28, 10, PAPER, INK, 5);
    for (const y of [370, 430, 490]) g.line(246, y, 270, y + 6, "#e3d9cc", 3);
    g.mochi("koala", "idle", 270, 306, 200, { wear: asleep({ eyes: [[98, 111], [157, 111]], skin: "#fcf6ef" }) });
    [[352, 176, 26], [392, 132, 36], [440, 80, 48]].forEach(([x, y, size], i) => g.telop("Z", x, y, size, { fill: "#fff", rot: -0.15 + i * 0.12 }));
    g.rr(104, 446, 332, 70, 35, PAPER, INK, 4);
    for (let i = 0; i < 5; i++) g.star(150 + i * 60, 481, 23);
  },

  "penguin-ootd": (g, t) => {
    g.fill("#dff1fb");
    g.dots("rgba(255,255,255,0.7)", 40, 4);
    ground(g, 436, "#bfe3f5");
    [t("昨日", "Yesterday"), t("今日", "Today"), t("明日", "Tomorrow")].forEach((day, i) => {
      const x = 98 + i * 172;
      g.line(x, 60, x, 100, INK, 3);
      g.rr(x - 76, 92, 152, 256, 10, "#f2b632", INK, 5);
      g.rr(x - 62, 106, 124, 228, 6, PAPER, INK, 3);
      inside(g, x - 62, 106, 124, 228, 6, () => g.mochi("penguin", "idle", x, 322, 156));
      g.chip(day, x, 392, { size: 22, align: "center" });
      if (i) g.text("=", x - 86, 220, 40);
    });
    twinkles(g, 8, 6, { fill: "#fff", stroke: INK, y0: 20, y1: 80, size: 12 });
  },

  "mushroom-vintage": (g, t) => {
    spot(g, "big-tree", 0.3);
    g.flash(0.2, "#5f7fa8");
    for (let i = 0; i < 44; i++) {
      const x = rnd(i * 1.3 + 1) * S;
      const y = rnd(i * 2.9 + 2) * S;
      g.line(x, y, x - 6, y + 22, "rgba(255,255,255,0.75)", 3);
    }
    board(g, 196, 262, t("貸します", "TO LET"), { size: 30, post: 90 });
    // the property: "vintage", "with character"
    g.rr(60, 338, 336, 122, 58, "#9a6a45", INK, 5);
    g.oval(386, 399, 40, 59, "#d9b48a", INK, 5);
    g.oval(386, 399, 22, 34, null, "#b98a5e", 3);
    g.oval(386, 399, 7, 11, "#b98a5e", null, 0);
    for (const [x, w] of [[120, 44], [214, 56], [300, 36]]) g.oval(x, 342, w, 15, "#8fd28a", INK, 3);
    for (const [x, y] of [[110, 400], [180, 426], [258, 392]]) g.line(x, y, x + 40, y + 5, "#7a5236", 4);
    g.oval(164, 384, 13, 13, "#5a3a2c", null, 0);
    sticker(g, 92, 440, 54, t("ヴィンテージ", "VINTAGE"), { rot: -0.15, size: 17 });
    g.mochi("mushroom", "win", 446, 516, 204);
  },

  "snowman-holiday": (g) => {
    spot(g, "snowman", 0.2);
    // packed, hat on: everything but the going
    g.mochi("snowman", "win", 196, 506, 286, { wear: sunhat({ brim: 74, wide: 118 }) });
    g.rr(398, 362, 64, 34, 12, null, INK, 7);
    g.rr(352, 386, 156, 114, 16, "#5ac8fa", INK, 5);
    for (const x of [384, 462]) g.rr(x, 388, 14, 110, 0, "#2f8fc4", null, 0);
    g.oval(430, 440, 16, 16, "#ffe14d", INK, 3);
    // the beach brochures
    ["#ffb0bf", "#ffe14d", "#8fd2ff", "#b8e36a"].forEach((fill, i) => {
      g.at(288 + i * 16, 482 - i * 3, { rot: -0.34 + i * 0.2 }, () => {
        g.rr(-27, -38, 54, 76, 6, fill, INK, 3);
        g.oval(0, -14, 10, 10, "#fff8d6", INK, 2);
        g.line(-16, 14, 16, 14, PAPER, 4);
      });
    });
    specks(g, 3, 40, { fill: "#fff", r: 4 });
  },

  "taco-tuesday": (g, t) => {
    g.fill("#ffe9b8");
    g.dots("rgba(255,255,255,0.6)", 40, 5);
    g.at(250, 236, { rot: -0.03 }, () => {
      g.rr(-172, -194, 344, 388, 22, PAPER, INK, 5);
      const c = g.c;
      c.beginPath();
      c.roundRect(-172, -194, 344, 96, [22, 22, 0, 0]);
      g.paint("#e8545f", INK, 5);
      for (const x of [-90, 90]) g.rr(x - 8, -214, 16, 40, 8, "#b7aea6", INK, 4);
      g.text(t("火曜日", "TUESDAY"), 0, -142, 46, { fill: "#fff", max: 300 });
      g.text("15", 0, 52, 214);
    });
    // what a taco is made of, coming down
    for (let i = 0; i < 28; i++) {
      const kind = i % 3;
      g.at(rnd(i * 1.7 + 3) * S, rnd(i * 3.1 + 5) * S, { rot: rnd(i) * TAU }, () => {
        if (kind === 0) g.oval(0, 0, 14, 7, "#8fd28a", INK, 2.5);
        else if (kind === 1) g.rr(-7, -7, 14, 14, 4, "#ff6b5a", INK, 2.5);
        else g.rr(-13, -3.5, 26, 7, 3, "#ffd23f", INK, 2.5);
      });
    }
    g.at(80, 462, { rot: -0.35 }, () => {
      bowl(g, 0, 0, 52, 52, "#b8e36a", INK, 4);
      bowl(g, 0, 0, 40, 40, "#e9f7b8", null, 0);
      for (const a of [0.5, 1.05, 1.57, 2.09, 2.64]) g.line(0, 0, Math.cos(a) * 40, Math.sin(a) * 40, "#b8e36a", 3);
    });
    g.mochi("taco", "win", 420, 522, 226);
  },

  "pirate-almost": (g) => {
    g.sky("#bfe6ff", "#e9f7ff", 300);
    cloud(g, 330, 64, 0.8);
    cloud(g, 480, 120, 0.6);
    // the "island": its own house and letter box are in the shot
    g.rr(24, 150, 196, 160, 8, "#fff3d9", INK, 5);
    g.path([[2, 162], [122, 66], [242, 162]]);
    g.paint("#e8776a", INK, 5);
    g.rr(62, 216, 54, 94, 8, "#b98a5e", INK, 4);
    g.rr(142, 204, 52, 46, 6, "#bfe6ff", INK, 4);
    ground(g, 300, "#a6dd8f");
    g.rr(286, 262, 10, 76, 3, "#b98a5e", INK, 3);
    g.rr(262, 232, 58, 38, 10, "#e8545f", INK, 4);
    g.line(320, 240, 320, 218, INK, 4);
    // behind it, sticking out of the lawn
    g.at(452, 330, { rot: 0.16 }, () => {
      g.rr(-58, -38, 116, 84, 14, "#9a6a45", INK, 5);
      g.rr(-58, -10, 116, 13, 0, "#f2b632", INK, 3);
      g.rr(-10, -16, 20, 25, 4, "#f2b632", INK, 3);
    });
    g.oval(452, 384, 104, 30, "#a6dd8f", null, 0);
    twinkle(g, 498, 280, 14, "#fff", INK);
    // the hole of today
    g.oval(60, 448, 64, 28, "#c79a6b", INK, 4);
    g.oval(176, 452, 92, 28, "#5a3a2c", INK, 4);
    g.line(70, 436, 100, 350, INK, 11);
    g.line(70, 436, 100, 350, "#d9b48a", 6);
    g.mochi("pirate", "win", 330, 524, 240);
    g.at(204, 262, { rot: -0.12 }, () => {
      g.rr(-62, -46, 124, 92, 6, "#f6e3b4", INK, 4);
      for (let i = 0; i < 6; i++) g.oval(-44 + i * 13, 22 - Math.sin(i * 0.9) * 16, 3.5, 3.5, INK, null, 0);
      g.line(26, -22, 46, -2, "#e8343f", 6);
      g.line(46, -22, 26, -2, "#e8343f", 6);
    });
    // and somebody who was not there yesterday
    g.mochi("mushroom", "idle", 494, 526, 88);
  },

  "gelato-seaside": (g) => {
    spot(g, "beach", 0.9);
    sun(g, 104, 96, 60);
    g.path([[112, 404], [438, 404], [508, 512], [44, 512]]);
    g.paint(PAPER, INK, 5);
    for (let i = 0; i < 4; i++) {
      const a = 0.09 + i * 0.25;
      const b = a + 0.11;
      g.path([[lerp(112, 438, a), 404], [lerp(112, 438, b), 404], [lerp(44, 508, b), 512], [lerp(44, 508, a), 512]]);
      g.paint("#ff8fa3", null, 0);
    }
    g.path([[112, 404], [438, 404], [508, 512], [44, 512]]);
    g.paint(null, INK, 5);
    // "styling"
    g.oval(276, 470, 156, 32, "#ffd0e4", INK, 4);
    g.oval(206, 476, 62, 15, "#c9efc2", null, 0);
    g.oval(346, 474, 70, 16, "#fff3c4", null, 0);
    g.mochi("gelato", "idle", 276, 470, 256);
    for (const [x, y] of [[176, 330], [382, 300], [392, 372]]) {
      g.path([[x, y - 14], [x + 8, y + 2], [x, y + 10], [x - 8, y + 2]]);
      g.paint("#bfe6ff", INK, 2.5);
    }
  },

  "cactus-freehugs": (g, t) => {
    g.sky("#ffe2ad", "#fff3da", 340);
    sun(g, 446, 84, 50, "#ffd35c");
    g.path([[-10, 336], [140, 292], [300, 334], [432, 284], [550, 322], [550, 420], [-10, 420]]);
    g.paint("#f3d08f", INK, 4);
    ground(g, 360, "#f8dca4");
    // the queue, roped off, with nobody in it
    for (let i = 0; i < 3; i++) {
      const x = 262 + i * 110;
      if (i < 2) {
        const c = g.c;
        c.beginPath();
        c.moveTo(x, 412);
        c.quadraticCurveTo(x + 55, 452, x + 110, 412);
        g.paint(null, "#e8545f", 7);
      }
      g.rr(x - 6, 404, 12, 84, 4, "#f2b632", INK, 3);
      g.oval(x, 402, 11, 11, "#f2b632", INK, 3);
      g.oval(x, 490, 20, 7, "#f2b632", INK, 3);
    }
    board(g, 404, 258, t("待ち 時間\n0分", "WAIT:\n0 min"), { size: 26, post: 132, fill: "#ffe14d" });
    g.rr(125, 150, 14, 200, 4, "#b98a5e", INK, 4);
    board(g, 132, 100, t("フリー ハグ", "FREE HUGS"), { size: 36, color: "#e8545f" });
    for (const [x, len] of [[70, 16], [118, 26], [182, 12]]) g.rr(x, 136, 8, len, 4, "#e8545f", null, 0);
    g.mochi("cactus", "win", 132, 516, 256);
  },

  "pizza-lunch": (g) => {
    g.fill("#ffe9c9");
    for (let x = 0; x < S; x += 60) g.rr(x, 0, 30, 380, 0, "rgba(255,255,255,0.35)", null, 0);
    // when it sat down, and when it got up
    digital(g, 124, 70, "12:00", 36);
    g.line(214, 70, 296, 70, INK, 7);
    g.path([[294, 52], [326, 70], [294, 88]]);
    g.paint(INK, INK, 4);
    digital(g, 416, 70, "15:00", 36);
    g.mochi("pizza", "win", 366, 412, 256);
    g.rr(-10, 366, 560, 200, 0, PAPER, INK, 5);
    for (let gy = 0; gy < 4; gy++) for (let gx = 0; gx < 12; gx++) if ((gx + gy) % 2) g.rr(gx * 45, 369 + gy * 45, 45, 45, 0, "#ff8f8f", null, 0);
    g.line(-10, 366, 550, 366, INK, 5);
    // the plates
    for (let i = 0; i < 9; i++) g.oval(128 + (i % 2) * 5, 392 - i * 24, 88, 17, "#fff", INK, 4);
    for (const [x, y] of [[250, 420], [290, 452], [228, 470]]) g.oval(x, y, 5, 4, "#f0b76a", INK, 2);
  },

  "dj-soldout": (g) => {
    g.sky("#2b2350", "#4a3a78", S);
    g.path([[270, 94], [40, 560], [210, 560]]);
    g.paint("rgba(255,225,77,0.12)", null, 0);
    g.path([[270, 94], [330, 560], [500, 560]]);
    g.paint("rgba(255,143,163,0.12)", null, 0);
    ["#ffe14d", "#ff8fa3", "#8fd2ff", "#b8e36a"].forEach((fill, k) => {
      for (let i = 0; i < 7; i++) g.oval(rnd(k * 9 + i * 2.1) * S, rnd(k * 5 + i * 3.7) * 330, 5, 5, fill, null, 0);
    });
    g.line(270, -10, 270, 50, INK, 4);
    g.oval(270, 94, 48, 48, "#dfe7f5", INK, 5);
    for (const d of [-24, 0, 24]) {
      g.line(270 + d, 94 - Math.sqrt(48 * 48 - d * d), 270 + d, 94 + Math.sqrt(48 * 48 - d * d), "#aab6cc", 2.5);
      g.line(270 - Math.sqrt(48 * 48 - d * d), 94 + d, 270 + Math.sqrt(48 * 48 - d * d), 94 + d, "#aab6cc", 2.5);
    }
    twinkle(g, 250, 76, 12, "#fff");
    digital(g, 104, 66, "20:00", 34);
    ground(g, 404, "#3a2f66");
    g.mochi("dj", "win", 424, 392, 196);
    g.rr(318, 336, 212, 92, 12, "#1f1a3a", INK, 5);
    for (const x of [372, 476]) {
      g.oval(x, 358, 36, 13, "#2e2a33", INK, 3);
      g.oval(x, 358, 8, 3, "#ffe14d", null, 0);
    }
    // everyone who came: asleep, as planned. Koala Mochi's ears are out of the nearest blanket.
    for (const side of [-1, 1]) g.oval(214 + side * 40, 458, 19, 19, "#c9c4c8", INK, 4);
    [[82, 470, "#ff8fa3"], [214, 502, "#8fd2ff"], [60, 540, "#b8e36a"], [350, 536, "#ffe14d"]].forEach(([x, y, fill], i) => {
      dome(g, x, y, 78, 52, fill, INK, 5);
      for (let k = 0; k < 4; k++) g.oval(x - 40 + k * 26, y - 16 - (k % 2) * 14, 5, 5, "rgba(255,255,255,0.7)", null, 0);
      g.telop("Z", x + 44, y - 70, 26, { fill: "#fff", rot: 0.1 });
      g.telop("Z", x + 66, y - 100, 18, { fill: "#fff", rot: 0.2 + i * 0.05 });
    });
  },

  "volcano-onsen": (g, t) => {
    g.sky("#cfe9f7", "#f3fbff", 300);
    g.path([[40, 310], [196, 92], [240, 118], [300, 86], [348, 112], [470, 310]]);
    g.paint("#9a8791", INK, 5);
    g.path([[196, 92], [240, 118], [300, 86], [348, 112], [326, 150], [286, 130], [250, 156], [214, 132]]);
    g.paint("#ff9a5a", INK, 4);
    ground(g, 300, "#b9d99a");
    board(g, 426, 196, t("「落ち着いて」\n禁止", "Do not say\n\"calm down\""), { size: 21, post: 130 });
    g.oval(270, 432, 240, 98, "#9be0e6", INK, 5);
    g.mochi("volcano", "idle", 270, 528, 250);
    // the water, up to its chin
    bowl(g, 270, 432, 236, 94, "#9be0e6", null, 0);
    g.oval(270, 436, 118, 13, null, "rgba(255,255,255,0.9)", 4);
    for (const [x, y, rx, ry] of [[52, 486, 46, 30], [140, 520, 52, 28], [404, 522, 56, 28], [492, 482, 42, 30]]) g.oval(x, y, rx, ry, "#b3adb8", INK, 4);
    for (const [x, y, h] of [[110, 410, 50], [170, 380, 44], [372, 384, 48], [430, 414, 42]]) steam(g, x, y, h);
    // the eggs
    g.rr(398, 438, 84, 44, 16, "#c98f5f", INK, 4);
    for (const x of [418, 440, 462]) g.oval(x, 436, 12, 15, PAPER, INK, 3);
    // 41 degrees, so far
    g.rr(48, 318, 26, 112, 13, PAPER, INK, 4);
    g.rr(56, 366, 10, 54, 5, "#e8343f", null, 0);
    g.oval(61, 428, 15, 15, "#e8343f", INK, 4);
    g.chip(t("41度", "41°C"), 86, 336, { size: 24 });
  },

  "windmill-opinion": (g, t) => {
    spot(g, "windmill", 0.12);
    // both sides
    g.rr(273, 130, 14, 356, 4, "#b98a5e", INK, 4);
    g.path([[310, 142], [156, 142], [126, 170], [156, 198], [310, 198]]);
    g.paint(PAPER, INK, 4);
    g.text(t("毎日", "DAILY"), 224, 171, 26, { max: 130 });
    g.path([[250, 214], [404, 214], [434, 242], [404, 270], [250, 270]]);
    g.paint("#ffe14d", INK, 4);
    g.text(t("ひかえめに", "SPARINGLY"), 336, 243, 26, { max: 130 });
    g.mochi("windmill", "win", 436, 484, 196);
    // the ruler it plants its tulips by
    g.at(270, 504, { rot: -0.02 }, () => {
      g.rr(-254, -15, 508, 30, 4, "#ffe9a8", INK, 4);
      for (let i = 0; i < 25; i++) g.line(-240 + i * 20, -15, -240 + i * 20, i % 5 ? -5 : 2, INK, 2.5);
    });
  },

  "fox-beauty": (g) => {
    g.sky("#cfe0f2", "#f4f8fc", 380);
    for (const [x, h] of [[40, 150], [470, 170], [520, 120]]) {
      g.path([[x - 44, 386], [x, 386 - h], [x + 44, 386]]);
      g.paint("#9ccfb5", INK, 4);
      g.path([[x - 20, 386 - h * 0.56], [x, 386 - h], [x + 20, 386 - h * 0.56]]);
      g.paint("#fff", INK, 3);
    }
    ground(g, 382, "#fff");
    g.path([[214, 384], [326, 384], [420, 550], [120, 550]]);
    g.paint("#e3e8f0", null, 0);
    // the gate
    for (const x of [112, 398]) g.rr(x, 120, 30, 300, 6, "#e8453c", INK, 5);
    g.rr(92, 156, 356, 22, 4, "#e8453c", INK, 5);
    g.path([[58, 98], [482, 98], [498, 66], [42, 66]]);
    g.paint("#e8453c", INK, 5);
    g.rr(48, 48, 444, 24, 12, "#fff", INK, 4);
    // the "mysterious beauty": hat, dark glasses, and its tail in full view
    g.mochi("fox", "idle", 262, 512, 280, { wear: [shades({ eyes: 124, wide: 104, dx: -10 }), sunhat({ brim: 84, wide: 128, dx: -10, fill: "#fff3d9", band: "#c2416a" })] });
    specks(g, 5, 36, { fill: "#fff", r: 4 });
    twinkles(g, 12, 6, { fill: "#ffd0e4", stroke: INK, x0: 60, x1: 480, y0: 200, y1: 330, size: 14 });
  },

  "astronaut-view": (g) => {
    g.fill("#101428");
    specks(g, 11, 70, { fill: "#fff", r: 2.2, y1: 380 });
    // the view everybody envies
    g.oval(384, 150, 144, 144, "rgba(120,190,255,0.16)", null, 0);
    g.oval(384, 150, 122, 122, "#5ab4ff", INK, 5);
    inside(g, 262, 28, 244, 244, 122, () => {
      g.oval(340, 110, 56, 34, "#8fd28a", null, 0);
      g.oval(440, 190, 60, 40, "#8fd28a", null, 0);
      g.oval(400, 60, 30, 16, "#8fd28a", null, 0);
      g.oval(330, 200, 44, 12, "rgba(255,255,255,0.8)", null, 0);
      g.oval(430, 120, 50, 12, "rgba(255,255,255,0.8)", null, 0);
    });
    g.path([[-10, 404], [140, 374], [330, 394], [550, 360], [550, 550], [-10, 550]]);
    g.paint("#c9ccd6", INK, 5);
    for (const [x, y, rx] of [[130, 440, 40], [420, 500, 54], [470, 410, 26], [280, 512, 30]]) g.oval(x, y, rx, rx * 0.32, "#aeb2bf", INK, 3);
    g.mochi("astronaut", "idle", 236, 486, 176);
    // the postcards it cannot post
    for (let i = 0; i < 5; i++) g.at(372, 474 - i * 9, { rot: i % 2 ? 0.06 : -0.05 }, () => g.rr(-44, -7, 88, 14, 3, PAPER, INK, 3));
    g.rr(392, 426, 14, 10, 2, "#e8545f", null, 0);
    // and somebody who was not there yesterday
    g.mochi("mushroom", "idle", 54, 528, 84);
  },

  "carnival-haul": (g) => {
    g.fill("#fff3da");
    g.dots("rgba(255,214,150,0.5)", 46, 6);
    g.mochi("carnival", "win", 270, 262, 214);
    g.rr(-10, 226, 560, 330, 0, "#ffe0ec", INK, 5);
    // the rest of the "healthy shop"
    const fills = ["#ff8fa3", "#8fd2ff", "#ffe14d", "#b8e36a", "#c9a6ff", "#ffb469"];
    for (let i = 0; i < 46; i++) {
      const x = 24 + rnd(i * 2.7 + 1) * 492;
      const y = 262 + rnd(i * 4.1 + 2) * 262;
      if (Math.abs(x - 270) < 96 && y > 262 && y < 500) continue;
      const fill = fills[i % fills.length];
      g.at(x, y, { rot: rnd(i) * TAU }, () => {
        if (i % 4 === 0) {
          for (const side of [-1, 1]) {
            g.path([[side * 14, 0], [side * 30, -10], [side * 30, 10]]);
            g.paint(fill, INK, 3);
          }
          g.oval(0, 0, 17, 12, fill, INK, 3);
        } else if (i % 4 === 1) {
          g.line(0, 0, 0, 44, INK, 7);
          g.line(0, 0, 0, 44, PAPER, 3);
          g.oval(0, 0, 18, 18, fill, INK, 3);
          g.oval(0, 0, 9, 9, null, PAPER, 3);
        } else if (i % 4 === 2) {
          g.oval(0, 0, 19, 19, "#d9a86c", INK, 3);
          for (const [dx, dy] of [[-7, -5], [6, -7], [1, 7], [-9, 6]]) g.oval(dx, dy, 3, 3, "#7a5236", null, 0);
        } else g.oval(0, 0, 15, 9, fill, INK, 3);
      });
    }
    // the star
    g.oval(270, 478, 84, 20, "#f2b632", INK, 4);
    g.rr(256, 400, 28, 78, 6, "#f2b632", INK, 4);
    g.rr(200, 370, 140, 36, 14, "#c2416a", INK, 4);
    g.at(264, 344, { rot: -0.2 }, () => {
      for (const [dy, rot] of [[-12, -0.4], [0, 0], [12, 0.4]]) g.at(52, dy, { rot }, () => g.oval(16, 0, 22, 7, "#7cc66a", INK, 3));
      g.path([[-70, 0], [50, -24], [50, 24]]);
      g.paint("#ff8f3d", INK, 4);
      for (const x of [-20, 6, 30]) g.line(x, -8, x + 4, 2, "#e0702a", 3);
      for (const side of [-1, 1]) {
        g.path([[0, -22], [side * 26, -40], [side * 26, -8]]);
        g.paint("#e8545f", INK, 3);
      }
      g.oval(0, -23, 7, 7, "#e8545f", INK, 3);
    });
    twinkles(g, 8, 5, { fill: "#fff", stroke: INK, x0: 170, x1: 370, y0: 280, y1: 330, size: 14 });
  },

  "pyramid-throwback": (g, t) => {
    spot(g, "pyramid");
    // at the back of the "old photograph": the mountain that was already there
    g.mochi("volcano", "idle", 444, 348, 116);
    g.mochi("pyramid", "idle", 196, 452, 130);
    g.grade("sepia", 1);
    for (let i = 0; i < 16; i++) {
      const x = rnd(i * 3.1 + 2) * S;
      const y = rnd(i * 5.3 + 1) * S;
      g.line(x, y, x + rnd(i) * 10 - 5, y + 30 + rnd(i + 9) * 90, "rgba(255,244,214,0.55)", 1.5);
    }
    specks(g, 14, 10, { fill: "rgba(255,244,214,0.6)", r: 3 });
    g.rr(0, 0, S, S, 0, null, "#f6ecd9", 44);
    g.rr(22, 22, S - 44, S - 44, 0, null, INK, 3);
    g.chip(t("4500年 前", "4,500 years ago"), 270, 490, { size: 22, fill: "#f6ecd9", align: "center" });
  },

  "mochi-plain": (g, t) => {
    g.fill("#f3efe8");
    ground(g, 308, "#e2d6c4");
    // the proof that it is the middle
    const c = g.c;
    c.setLineDash([10, 10]);
    g.line(270, 30, 270, 520, "#9aa7c7", 3);
    g.line(20, 344, 520, 344, "#9aa7c7", 3);
    c.setLineDash([]);
    for (const [x, y, a] of [[270, 30, -1.57], [270, 520, 1.57], [20, 344, 3.14], [520, 344, 0]]) g.at(x, y, { rot: a }, () => {
      g.path([[-12, -8], [0, 0], [-12, 8]], false);
      g.paint(null, "#9aa7c7", 3);
    });
    g.chip(t("真ん中", "THE MIDDLE"), 288, 62, { size: 20 });
    g.rr(234, 420, 72, 18, 6, "#eef2f7", INK, 4);
    bowl(g, 270, 330, 124, 100, "#eef2f7", INK, 5);
    dome(g, 270, 332, 104, 74, PAPER, INK, 5);
    g.line(146, 330, 394, 330, INK, 5);
    for (const [x, y] of [[236, 296], [282, 282], [306, 306], [254, 316]]) g.line(x, y, x + 7, y - 3, "#d9d2c6", 3);
  },

  "takoyaki-queue": (g) => {
    spot(g, "takoyaki", 0.5);
    g.mochi("takoyaki", "win", 96, 516, 200);
    // the queue of three. The third, in a hat, is nobody we know.
    g.mochi("taco", "idle", 258, 512, 128);
    g.mochi("panda", "idle", 356, 514, 128);
    g.mochi("sushi", "idle", 460, 516, 136, { wear: [shades({ eyes: 124, wide: 104 }), sunhat({ brim: 82, wide: 122, fill: "#2e2a33", band: "#f2b632" })] });
  },

  "wizard-tomorrow": (g, t) => {
    g.sky("#1c2050", "#3b3a80", S);
    specks(g, 5, 50, { fill: "#fff", r: 2.2 });
    // yesterday's photo, which came today
    g.at(184, 178, { rot: -0.07 }, () => {
      g.rr(-132, -142, 264, 296, 8, PAPER, INK, 5);
      g.rr(-114, -124, 228, 204, 4, "#141a44", INK, 3);
      for (let i = 0; i < 12; i++) g.oval(-100 + rnd(i * 2.3) * 200, -112 + rnd(i * 4.9) * 180, 2, 2, "#fff", null, 0);
      g.star(0, -40, 34);
      g.chip(t("ビスケット", "Biscuit"), 0, 30, { size: 20, align: "center" });
      g.text(t("昨日の 分", "Yesterday's"), 0, 116, 26, { max: 226 });
    });
    // today's, which comes tomorrow
    g.at(410, 300, { rot: 0.06 }, () => {
      const c = g.c;
      c.setLineDash([12, 10]);
      g.rr(-104, -124, 208, 248, 8, "rgba(255,255,255,0.08)", PAPER, 4);
      c.setLineDash([]);
      g.text(t("今日の 分", "Today's"), 0, -22, 25, { fill: PAPER, max: 180 });
      g.text(t("明日 出ます", "arrives tomorrow"), 0, 20, 22, { fill: "#ffe14d", max: 180 });
    });
    g.mochi("wizard", "win", 110, 530, 176);
    twinkles(g, 21, 7, { fill: "#ffe14d", x0: 250, y0: 20, y1: 160, size: 12 });
  },
  // ---- the scene "face-manju": things with faces
  "ramen-face-bowl": (g, t) => {
    g.fill("#c98b5a");
    for (let i = 0; i < 6; i++) g.line(0, 40 + i * 96, S, 40 + i * 96, "rgba(90,50,20,0.2)", 3);
    // the bowl, from above
    g.oval(262, 262, 214, 214, "#e8545f", INK, 5);
    g.oval(262, 262, 186, 186, "#f3c877", INK, 4);
    for (let i = 0; i < 9; i++) {
      const c = g.c;
      c.beginPath();
      c.arc(262, 262 + (i - 4) * 4, 60 + i * 13, 0.2 + rnd(i) * 2, 2.2 + rnd(i + 4) * 3);
      g.paint(null, "#f7e3a6", 5);
    }
    // the face somebody made: fishcake eyes, egg cheeks, a slice of pork that smiles
    for (const x of [196, 328]) {
      g.oval(x, 214, 40, 40, PAPER, INK, 4);
      const c = g.c;
      c.beginPath();
      for (let a = 0; a < 11; a += 0.2) c.lineTo(x + Math.cos(a) * a * 2.6, 214 + Math.sin(a) * a * 2.6);
      g.paint(null, "#ff7f9c", 5);
    }
    for (const x of [140, 384]) { g.oval(x, 300, 34, 26, PAPER, INK, 4); g.oval(x, 300, 15, 13, "#ffc23d", INK, 3); }
    const c = g.c;
    c.beginPath();
    c.arc(262, 262, 96, 0.22 * Math.PI, 0.78 * Math.PI);
    g.paint(null, INK, 30);
    c.beginPath();
    c.arc(262, 262, 96, 0.22 * Math.PI, 0.78 * Math.PI);
    g.paint(null, "#d98c6a", 22);
    for (const [x, y] of [[250, 122], [300, 132], [226, 140], [274, 398], [318, 150]]) g.oval(x, y, 7, 7, "#8fd19e", INK, 2.5);
    steam(g, 150, 110, 70);
    steam(g, 380, 96, 60);
    g.chip(t("14枚目", "Photo 14"), 22, 40, { size: 24, fill: "#ffe14d" });
    g.mochi("ramen", "attack", 446, 548, 190, { flip: true });
  },

  "lighthouse-cone": (g, t) => {
    spot(g, "lighthouse", 0.2);
    // behind, at the edge: the one who has been lighting up every night
    g.mochi("lighthouse", "idle", 476, 372, 150);
    // in front: a cone with a face, a name, a birthday and fans
    g.rr(150, 462, 170, 26, 8, "#ff8a3d", INK, 5);
    g.path([[176, 464], [222, 250], [248, 250], [294, 464]]);
    g.paint("#ff8a3d", INK, 5);
    g.path([[193, 386], [201, 346], [269, 346], [277, 386]]);
    g.paint(PAPER, INK, 4);
    g.oval(218, 420, 6, 7, INK, null, 0);
    g.oval(252, 420, 6, 7, INK, null, 0);
    const c = g.c;
    c.beginPath();
    c.arc(235, 428, 13, 0.2 * Math.PI, 0.8 * Math.PI);
    g.paint(null, INK, 4);
    for (const x of [204, 266]) g.oval(x, 434, 9, 6, "rgba(255,120,130,0.6)", null, 0);
    g.path([[214, 252], [235, 196], [256, 252]]);
    g.paint("#ff8fa3", INK, 4);
    g.oval(235, 194, 9, 9, "#ffe14d", INK, 3);
    board(g, 104, 300, t("コンちゃん", "Coney"), { size: 26, fill: "#ffe14d", post: 190, rot: -0.05 });
    // the fan letters
    for (const [x, y, rot] of [[352, 486, -0.2], [392, 468, 0.15], [372, 446, -0.05]]) g.at(x, y, { rot }, () => {
      g.rr(-34, -22, 68, 44, 5, PAPER, INK, 3.5);
      g.heart(0, -1, 11, "#ff6b8b", 1);
    });
    twinkles(g, 4, 5, { fill: "#fff", x0: 130, x1: 330, y0: 180, y1: 330, size: 13 });
  },

  "pretzel-mascot": (g, t) => {
    g.sky("#bfe1ff", "#e6f1ff", S);
    g.dots("rgba(255,255,255,0.6)", 44, 5);
    ground(g, 452, "#5b8fd6");
    // the board that should show the weather
    g.rr(150, 60, 366, 330, 16, PAPER, INK, 5);
    g.line(333, 110, 333, 372, "#d9d2c6", 4);
    g.text(t("食べ物", "FOOD"), 242, 96, 28, { max: 160 });
    g.text(t("友だち", "FRIEND"), 424, 96, 28, { max: 160 });
    g.line(166, 122, 500, 122, INK, 4);
    // the mascot, exactly on the line, and a tick that is half in each
    g.oval(333, 300, 62, 9, "rgba(90,58,44,0.18)", null, 0);
    dome(g, 333, 282, 66, 56, "#dba066", INK, 5);
    g.oval(311, 262, 6, 7, INK, null, 0);
    g.oval(355, 262, 6, 7, INK, null, 0);
    const c = g.c;
    c.beginPath();
    c.arc(333, 266, 13, 0.2 * Math.PI, 0.8 * Math.PI);
    g.paint(null, INK, 4);
    g.path([[303, 226], [303, 194], [318, 212], [333, 188], [348, 212], [363, 194], [363, 226]]);
    g.paint("#ffd34d", INK, 4);
    g.path([[300, 346], [326, 368], [372, 324]], false);
    g.paint(null, "#e8545f", 9);
    g.text("?", 220, 250, 70, { fill: "#9aa7c7" });
    g.text("?", 446, 250, 70, { fill: "#9aa7c7" });
    // tomorrow, in the corner: all of it at once
    g.rr(22, 60, 112, 150, 14, PAPER, INK, 4);
    g.text(t("明日", "TOMORROW"), 78, 84, 18, { max: 96 });
    sun(g, 58, 126, 16);
    cloud(g, 86, 140, 0.5);
    for (const x of [64, 84, 104]) g.line(x, 166, x - 6, 184, "#5b8fd6", 4);
    g.mochi("pretzel", "idle", 84, 520, 200);
    g.chip(t("一言では 言えません", "Not in one word"), 333, 420, { size: 22, fill: "#ffe14d", align: "center" });
  },

  // ------------------------------------------------------------------ 2026-12-22, the scene "what-is-bread"
  "owl-bread-label": (g, t) => {
    g.sky("#2f2d5c", "#4a4480");
    // shelves of books in the dark
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 16; i++) g.rr(8 + i * 34, 34 + row * 104 + rnd(row * 20 + i) * 14, 27, 80, 4, ["#6a62a8", "#7d6cb0", "#58548f", "#8f7ab8"][(i + row) % 4], "rgba(30,24,60,0.5)", 2.5);
      g.rr(-10, 116 + row * 104, 560, 11, 0, "#3b3768", null, 0);
    }
    for (let i = 0; i < 7; i++) g.oval(470, 230, 70 + i * 44, 60 + i * 36, "rgba(255,224,138,0.06)", null, 0); // lamplight
    // the lamp and the desk
    g.line(470, 330, 470, 196, INK, 8);
    dome(g, 470, 206, 54, 44, "#7cc58f");
    g.oval(470, 208, 16, 9, "#fff3c4", INK, 3);
    ground(g, 392, "#5a4a7c");
    g.rr(-10, 326, 560, 38, 0, "#b98a5e", INK, 5);
    // the bag of bread: shut
    g.rr(330, 226, 108, 102, 16, "#d99a55", INK, 4);
    for (let i = 0; i < 4; i++) g.rr(337 + i * 25, 236, 20, 84, 6, "#fbe7bd", null, 0);
    g.rr(326, 222, 116, 108, 18, "rgba(200,228,255,0.35)", INK, 3.5);
    g.rr(350, 262, 68, 34, 8, "#ff5a6e", INK, 3);
    g.text(t("パン", "BREAD"), 384, 280, 19, { fill: "#fff", max: 58 });
    g.mochi("owl", "hurt", 170, 346, 230);
    // the label: over the desk, down, and along the floor
    g.path([[176, 336], [306, 336], [306, 430], [520, 446], [520, 534], [176, 520]]);
    g.paint(PAPER, INK, 4);
    for (let i = 0; i < 6; i++) g.line(192, 352 + i * 14, 214 + rnd(i) * 74, 352 + i * 14, "#a8988c", 3.5);
    for (let i = 0; i < 5; i++) g.line(192, 440 + i * 14, 250 + rnd(i + 8) * 60, 441 + i * 14, "#a8988c", 3.5);
    g.text(t("原材料 1〜41", "1 to 41"), 410, 468, 22, { max: 190 });
    g.text(t("おいしく めしあがれ", "please enjoy"), 412, 502, 14, { max: 190, weight: 700 });
    g.oval(478, 512, 22, 9, "rgba(127,196,240,0.6)", null, 0); // it cried
    // the glass it reads with
    g.line(262, 330, 292, 366, INK, 12);
    g.oval(240, 304, 33, 33, "rgba(255,255,255,0.4)", INK, 6);
    digital(g, 82, 480, "23:00", 32);
  },

  "flamingo-melon-bread": (g, t) => {
    spot(g, "bakery", 0.5);
    g.flash(0.35, "#fff1da");
    g.rr(-10, 340, 560, 220, 0, "#e0b183", INK, 5);
    g.mochi("flamingo", "idle", 128, 366, 268);
    // one melon bread, from above, in 8 pieces, every one of them searched
    g.oval(372, 442, 128, 92, PAPER, INK, 4);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + TAU / 16;
      const c = g.c;
      const px = 372 + Math.cos(a) * 16, py = 442 + Math.sin(a) * 12;
      c.beginPath();
      c.moveTo(px, py);
      c.ellipse(px, py, 92, 66, 0, a - TAU / 16, a + TAU / 16);
      c.closePath();
      g.paint("#f6e39a", INK, 4);
      const x = px + Math.cos(a) * 62, y = py + Math.sin(a) * 45;
      for (const d of [-1, 1]) g.line(x - 11, y - d * 9, x + 11, y + d * 9, "#e2533d", 5);
    }
    // what it found
    board(g, 380, 186, t("メロン：0こ", "MELONS: 0"), { size: 40, rot: 0.04 });
    g.rr(346, 136, 70, 20, 6, "#aab4c2", INK, 3.5);
    // the bag, and what it says at the very bottom
    g.at(112, 456, { rot: -0.08 }, () => {
      g.rr(-92, -66, 184, 128, 14, "#dff3dc", INK, 4);
      g.text(t("メロンパン", "MELON BREAD"), 0, -36, 27, { max: 168 });
      g.oval(0, 4, 24, 19, "#a9dfa0", INK, 3);
      g.text(t("メロンは 入って いません", "contains no melon"), 0, 44, 14.5, { max: 172, weight: 700 });
    });
  },

  "croissant-new-me": (g, t) => {
    g.fill("#fff1da");
    for (let i = 0; i < 9; i++) g.rr(i * 64, 0, 30, S, 0, "#f6dfb8", null, 0);
    // its neighbours on the shelf: two ordinary noodle breads
    const bread = (x, y) => g.at(x, y, {}, () => {
      g.rr(-84, -52, 168, 46, 23, "#c98540", INK, 4);
      g.oval(0, -40, 70, 24, "#b8763a", INK, 4);
      for (let i = 0; i < 6; i++) { g.c.beginPath(); g.c.arc(-48 + i * 19, -44 + (i % 2) * 6, 9, Math.PI, 0); g.paint(null, "#e6ab62", 4); }
      g.rr(-88, -26, 176, 50, 25, "#e2a458", INK, 4);
    });
    g.rr(-10, 428, 560, 30, 0, "#c98b5a", INK, 5);
    g.rr(-10, 458, 560, 100, 0, "#e9c79c", null, 0);
    bread(64, 402);
    bread(478, 402);
    g.mochi("croissant", "idle", 270, 436, 350);
    // …and what is new about it
    g.oval(270, 366, 104, 28, "#b8763a", INK, 5);
    for (let i = 0; i < 9; i++) {
      const c = g.c;
      const x = 184 + i * 20, y = 356 + rnd(i) * 18;
      c.beginPath();
      c.moveTo(x - 12, y);
      c.bezierCurveTo(x - 4, y - 14, x + 8, y + 14, x + 18, y - 4);
      g.paint(null, i % 2 ? "#e6ab62" : "#d28f45", 5);
    }
    for (let i = 0; i < 4; i++) g.line(258 + i * 8, 340 + (i % 2) * 5, 264 + i * 8, 356, "#ff4b5e", 5);
    for (let i = 0; i < 8; i++) g.oval(196 + rnd(i + 3) * 150, 356 + rnd(i + 9) * 18, 3.5, 3, "#5f9e4c", null, 0);
    // the card it has not noticed
    g.at(392, 488, { rot: 0.05 }, () => {
      g.rr(-112, -34, 224, 68, 10, "#ffe14d", INK, 4);
      g.text(t("17時から 半額", "HALF PRICE from 17:00"), 0, 2, 27, { max: 204, fill: "#e2533d" });
    });
    for (const [x, y, r] of [[70, 90, 20], [116, 220, 13], [48, 300, 11], [466, 84, 17], [420, 196, 12], [492, 262, 20]]) twinkle(g, x, y, r, "#fff", INK);
  },

  // the horror sound novel everybody is talking about
  "cuckoo-midnight": (g, t) => {
    g.sky("#23264a", "#3a3a68");
    ground(g, 408, "#4d4470");
    g.oval(150, 330, 190, 150, "rgba(143,224,207,0.12)", null, 0); // the light of the screen
    // the screen, with the novel's cover on it
    g.rr(28, 150, 214, 150, 14, "#4a3a34", INK, 5);
    g.rr(40, 162, 190, 126, 8, "#0b1022", null, 0);
    for (let i = 0; i < 9; i++) g.oval(50 + rnd(i) * 170, 170 + rnd(i + 5) * 50, 2, 2, "#fff", null, 0);
    g.oval(206, 254, 20, 20, "rgba(255,190,90,0.55)", null, 0);
    g.text(t("しわよせ", "Shiwayose"), 135, 226, 34, { fill: "#f2ece0", max: 170 });
    g.rr(118, 300, 34, 20, 0, "#4a3a34", INK, 4);
    g.rr(20, 318, 236, 18, 6, "#b98a5e", INK, 4);
    // the clock behind it: its own, with the bird still out
    g.path([[330, 118], [410, 50], [490, 118]]);
    g.paint("#a5644a", INK, 5);
    g.rr(346, 116, 128, 150, 10, "#c98b5a", INK, 5);
    g.oval(410, 204, 44, 44, PAPER, INK, 4);
    g.line(410, 204, 410, 170, INK, 5);
    g.line(410, 204, 410, 180, "#e8545f", 5);
    g.rr(384, 122, 52, 34, 6, "#3a2a22", INK, 3.5);
    g.line(410, 142, 330, 150, "#aab4c2", 6);
    g.oval(316, 148, 24, 19, "#8fd3ff", INK, 4);
    g.oval(308, 143, 3, 3, INK, null, 0);
    g.path([[294, 146], [276, 152], [294, 156]]);
    g.paint("#ffb52e", INK, 3);
    g.telop(t("ポッポー！", "CUCKOO!"), 268, 88, 46, { fill: "#ffe14d", rot: -0.07, max: 230 });
    digital(g, 424, 330, "0:00", 38);
    g.mochi("cuckoo", "down", 268, 486, 226);
    for (let i = 0; i < 4; i++) g.line(170 + i * 62, 300 - (i % 2) * 10, 160 + i * 66, 278 - (i % 2) * 12, "#fff", 5);
  },

  "painter-all-yes": (g, t) => {
    g.sky("#8fd3ff", "#dff4ff");
    sun(g, 462, 74, 34);
    cloud(g, 96, 70, 0.8);
    ground(g, 402, "#bfe39a");
    g.mochi("pirate", "idle", 470, 404, 92, { flip: true }); // far behind, going the wrong way
    const colours = ["#ff8fa3", "#ffb52e", "#ffe14d", "#8ed081", "#7fc4f0", "#8f87cf", "#d9a0e0"];
    const umbrella = (x, y, k, rot, fill) => g.at(x, y, { scale: k, rot }, () => {
      g.line(0, 0, 0, 62, INK, 5);
      dome(g, 0, 6, 56, 50, fill);
      for (const d of [-37, 0, 37]) g.oval(d, 6, 18.5, 7, fill, INK, 3);
      g.line(0, -44, 0, -54, INK, 5);
    });
    for (let i = 0; i < 20; i++) if (i !== 8 && i !== 9) umbrella(34 + (i % 10) * 47, 372 - Math.floor(i / 10) * 74 - Math.sin(((i % 10) / 9) * Math.PI) * 78, 0.86, (rnd(i) - 0.5) * 0.7, colours[(i * 3) % 7]);
    g.mochi("painter", "win", 262, 470, 268);
    // what else was recommended: a salmon and a loaf
    g.at(150, 414, { rot: -0.3 }, () => { g.oval(0, 0, 52, 21, "#ff9f7a", INK, 4); g.path([[44, 0], [76, -20], [76, 20]]); g.paint("#ff9f7a", INK, 4); g.oval(-32, -4, 4, 4, INK, null, 0); });
    g.rr(338, 384, 84, 50, 18, "#d99a55", INK, 4);
    for (let i = 0; i < 9; i++) umbrella(20 + i * 64, 494 + (i % 2) * 14, 0.8, (rnd(i + 30) - 0.5) * 0.8, colours[(i * 2 + 1) % 7]);
    // one of them has somebody's name on it
    g.line(404, 468, 424, 444, INK, 3);
    g.at(462, 436, { rot: 0.08 }, () => { g.rr(-58, -20, 116, 40, 8, PAPER, INK, 3.5); g.text(t("ジェラートもち", "GELATO"), 0, 1, 17, { max: 104 }); });
    sticker(g, 84, 154, 58, t("48本！", "×48"), { fill: "#ff5a6e", color: "#fff", rot: -0.14, size: 28 });
  },

  "sloth-replied": (g, t) => {
    g.sky("#cdeccf", "#eaf8dc");
    for (let i = 0; i < 9; i++) g.oval(rnd(i) * S, rnd(i + 3) * 160, 54, 34, i % 2 ? "#a9d99a" : "#b9e3a8", null, 0);
    g.rr(-20, 60, 330, 30, 14, "#9a6b45", INK, 5); // its branch
    g.mochi("sloth", "win", 138, 420, 300);
    for (const x of [86, 192]) g.rr(x - 13, 74, 26, 34, 12, "#cbb79b", INK, 4);
    // the telephone, held up to be read
    g.at(384, 292, { rot: 0.05 }, () => {
      g.rr(-134, -226, 268, 446, 34, "#3a2a22", INK, 6);
      g.rr(-116, -196, 232, 384, 14, "#f3f7ea", null, 0);
      g.rr(-116, -196, 232, 40, 0, "#ffe08a", null, 0);
      g.text(t("ひまわりもち", "Sunflower Mochi"), 0, -175, 20, { max: 210 });
      const line = (y, str, mine, when, fill) => {
        g.text(when, 0, y - 36, 14, { fill: "#8a7a6c", weight: 700, max: 200 });
        g.rr(mine ? -48 : -104, y - 22, 152, 46, 16, fill, INK, 3);
        g.text(str, mine ? 28 : -28, y + 2, 21, { max: 138 });
      };
      line(-104, t("…いる？", "...You there?"), false, t("3週間 前 0:00", "3 weeks ago, 0:00"), PAPER);
      line(-8, t("いるよ。", "I'm here."), true, t("3週間 前 0:00", "3 weeks ago, 0:00"), "#bfe8da");
      line(102, t("うん、いるよ〜", "Yeees, I'm here"), true, t("今日", "today"), "#c8ecb0");
      g.oval(0, 204, 9, 9, "#7a6a5e", null, 0);
    });
    g.c.save();
    g.c.setLineDash([10, 8]);
    g.oval(410, 294, 96, 33, null, "#ff5a6e", 5); // two answers: somebody ought to notice
    g.c.restore();
  },

  "sunflower-not-scared": (g, t) => {
    g.fill("#2a2740");
    g.oval(230, 300, 330, 330, "#ffe07a", null, 0);
    g.oval(230, 300, 270, 280, "#fff0a8", null, 0);
    ground(g, 424, "#e9b968", null);
    // the one corner no lamp reaches
    g.path([[420, 0], [540, 0], [540, 540], [456, 540], [436, 300]]);
    g.paint("#17152a", null, 0);
    g.at(500, 452, {}, () => { g.oval(0, -238, 24, 28, "#000", null, 0); g.path([[-28, -204], [28, -204], [42, 0], [-42, 0]]); g.paint("#000", "#000", 12); });
    const bulb = (x, y, r) => { for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; g.line(x + Math.cos(a) * r * 1.45, y + Math.sin(a) * r * 1.45, x + Math.cos(a) * r * 1.9, y + Math.sin(a) * r * 1.9, "#ffb52e", 4); } g.oval(x, y, r, r, "#fffbe0", INK, 4); };
    for (const [x, len] of [[60, 60], [150, 34], [240, 54], [330, 32], [402, 66]]) { g.line(x, 0, x, len, INK, 4); bulb(x, len + 18, 17); }
    for (const [x, y] of [[44, 300], [404, 306]]) { g.line(x, y + 22, x, 470, INK, 7); g.oval(x, 472, 30, 8, "#8a6a4e", INK, 4); g.path([[x - 24, y + 24], [x + 24, y + 24], [x + 15, y - 16], [x - 15, y - 16]]); g.paint("#ffcf6a", INK, 4); }
    for (const [x, y] of [[88, 196], [372, 196], [30, 170]]) bulb(x, y, 13);
    g.mochi("sunflower", "win", 228, 494, 300);
    for (const [x, rot] of [[70, 0.5], [148, 0.25], [312, -0.25], [386, -0.5]]) g.at(x, 516, { rot }, () => { g.path([[-14, 0], [14, 0], [22, -34], [-22, -34]]); g.paint("#7fc4f0", INK, 4); g.oval(0, -35, 22, 7, "#fffbe0", INK, 3); }); // torches from below: fourteen in all
  },
};

// ------------------------------------------------------------------ drawing one

// A pen that draws nothing: every call is allowed, and every number it is asked for is 0.
const NOTHING = new Proxy(function () {}, {
  get: (_, key) => (key === Symbol.toPrimitive ? () => 0 : key === "width" ? 0 : NOTHING),
  set: () => true,
  apply: () => NOTHING,
});

/** The pictures a post's picture is made of: "<mochi>/<pose>" and "spot/<name>". Found by drawing it on nothing. */
export function needsOf(id, lang = "ja") {
  const asked = new Set();
  const images = new Proxy({}, { get: (_, name) => (typeof name === "string" && asked.add(name), undefined) });
  PICTURES[id]?.(createPen(NOTHING, images, new Proxy({}, { get: () => ({ cx: 0.5, feet: 0.9, tall: 0.73 }) })), (ja, en) => (lang === "en" ? en : ja));
  return [...asked];
}

/** Where one of those is kept. */
export const fileOf = (name) => (name.startsWith("spot/") ? `/assets/map/spots/${name.slice(5)}.svg` : `/fighters/${name}.webp`);

/**
 * Draws the picture of post `id` on a canvas context whose canvas is square: `images` maps every name of
 * needsOf(id) to something drawImage accepts, `sprites` is public/fighters/sprites.json, `lang` "ja" or "en".
 */
export function paint(c, id, images, sprites, lang = "ja") {
  const draw = PICTURES[id];
  if (!draw) return;
  const scale = c.canvas.width / SIZE;
  c.save();
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.beginPath();
  c.rect(0, 0, S, S);
  c.clip();
  draw(createPen(c, images, sprites), (ja, en) => (lang === "en" ? en : ja));
  c.restore();
}

/**
 * Loads what the pictures of `ids` are made of. The spots of the map are SVG with no size of their own, which a
 * canvas cannot draw everywhere, so they are given one on the way in. Returns { images, sprites }.
 */
const loaded = new Map();
let boxes = null;

function load(name) {
  if (!loaded.has(name)) {
    loaded.set(name, (async () => {
      const img = new Image();
      if (name.startsWith("spot/")) {
        const svg = await (await fetch(fileOf(name))).text();
        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace("<svg ", '<svg width="800" height="600" '))}`;
      } else img.src = fileOf(name);
      await img.decode();
      return img;
    })().catch(() => null));
  }
  return loaded.get(name);
}

export async function loadPictures(ids) {
  const names = [...new Set(ids.flatMap(needsOf))];
  const [sprites, ...images] = await Promise.all([(boxes ??= fetch("/fighters/sprites.json").then((r) => r.json())), ...names.map(load)]);
  return { sprites, images: Object.fromEntries(names.map((name, i) => [name, images[i]]).filter(([, img]) => img)) };
}
