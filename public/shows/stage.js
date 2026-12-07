// The drawing kit for "shows": short animated episodes starring the mochi of the Charatchi world.
// A show is plain data and Canvas 2D drawing, with every frame a pure function of the time, so the same code can
// play live in a page (see preview.html) and be rendered frame by frame into a movie (scripts/make-show-video.mjs).
// Everything is laid out on a 540 × 960 stage; the caller scales the canvas to the size it wants.

export const W = 540;
export const H = 960;
export const INK = "#5a3a2c"; // the cocoa outline of the whole game
export const FONT = "'Hiragino Maru Gothic ProN', 'Hiragino Sans', 'Noto Sans JP', sans-serif";

export const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export const lerp = (a, b, p) => a + (b - a) * p;
/** How far x is on its way from a to b, 0…1. */
export const seg = (x, a, b) => clamp((x - a) / (b - a));
/** A number in 0…1 that is always the same for the same n: nothing in a show is left to chance. */
export const rnd = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const ease = {
  out: (p) => 1 - (1 - p) ** 3,
  in: (p) => p ** 3,
  inOut: (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2),
  back: (p) => 1 + 2.70158 * (p - 1) ** 3 + 1.70158 * (p - 1) ** 2,
  bounce: (p) => Math.abs(Math.sin(Math.PI * p)),
};
/** Pops in at `at` (in whatever unit x is in): 0 before, overshoots, settles at 1. */
export const pop = (x, at, len = 0.7) => (x < at ? 0 : ease.back(seg(x, at, at + len)));
/** Slams in at `at`: starts big and lands at 1. Returns 0 before `at`. */
export const slam = (x, at, len = 0.5) => (x < at ? 0 : lerp(1.9, 1, ease.out(seg(x, at, at + len))));

const SPRITE = 256; // every mochi drawing is 256 × 256
// Where the eyes are and where a hat sits on the mochi who dress up, in their 256 × 256 box.
const HEAD = {
  mochi: { eyes: 100, brim: 66, wide: 104 },
  pizza: { eyes: 110, brim: 76, wide: 112 },
  rocket: { eyes: 114, brim: 90, wide: 86 },
};
const HATS = ["cap", "band", "bowler", "bearskin", "ballcap"];

/**
 * The pen: helpers bound to one canvas context. `images` maps "<mochi>/<pose>" (and any other name a show asks
 * for) to something drawImage accepts; `sprites` is public/fighters/fighters.json (where each mochi stands in its box).
 */
export function createPen(c, images, sprites) {
  const g = { c };

  /** Runs `draw` with the origin moved to (x, y), turned and scaled. */
  g.at = (x, y, { scale = 1, sx = scale, sy = scale, rot = 0, alpha = 1 } = {}, draw) => {
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    c.scale(sx, sy);
    if (alpha !== 1) c.globalAlpha *= alpha;
    draw();
    c.restore();
  };

  g.path = (points, close = true) => {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (close) c.closePath();
  };

  g.paint = (fill, stroke = INK, lw = 4) => {
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke && lw) {
      c.strokeStyle = stroke;
      c.lineWidth = lw;
      c.lineJoin = "round";
      c.lineCap = "round";
      c.stroke();
    }
  };

  g.rr = (x, y, w, h, r, fill, stroke = INK, lw = 4) => {
    c.beginPath();
    c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
    g.paint(fill, stroke, lw);
  };

  g.oval = (x, y, rx, ry, fill, stroke = INK, lw = 4) => {
    c.beginPath();
    c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2);
    g.paint(fill, stroke, lw);
  };

  g.line = (x1, y1, x2, y2, stroke = INK, lw = 4) => {
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    g.paint(null, stroke, lw);
  };

  g.font = (size, weight = 900) => {
    c.font = `${weight} ${size}px ${FONT}`;
  };

  /** The size at which every line of `lines` fits in `max` pixels. */
  g.fit = (lines, size, max, weight = 900) => {
    g.font(size, weight);
    const widest = Math.max(...lines.map((line) => c.measureText(line).width));
    return widest > max ? (size * max) / widest : size;
  };

  /** Plain text. `str` may hold line breaks. */
  g.text = (str, x, y, size, { fill = INK, align = "center", weight = 900, max = W - 40, leading = 1.3 } = {}) => {
    const lines = String(str).split("\n");
    const s = g.fit(lines, size, max, weight);
    g.font(s, weight);
    c.textAlign = align;
    c.textBaseline = "middle";
    c.fillStyle = fill;
    lines.forEach((line, i) => c.fillText(line, x, y + (i - (lines.length - 1) / 2) * s * leading));
  };

  /** A caption as on a variety show: fat letters with a white rim and a dark edge. */
  g.telop = (str, x, y, size, { fill = "#ffe14d", rim = "#fff", edge = INK, scale = 1, rot = 0, max = W - 56, alpha = 1, leading = 1.22 } = {}) => {
    if (scale <= 0 || alpha <= 0) return;
    const lines = String(str).split("\n");
    const s = g.fit(lines, size, max);
    g.at(x, y, { scale, rot, alpha }, () => {
      g.font(s);
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.lineJoin = "round";
      const each = (draw) => lines.forEach((line, i) => draw(line, 0, (i - (lines.length - 1) / 2) * s * leading));
      // white letters get one dark outline: a white rim would fill in their insides…
      // …and small letters too: a rim only reads on the big shouts
      const plain = rim.toLowerCase() === fill.toLowerCase() || s < 64;
      c.strokeStyle = edge;
      c.lineWidth = s * (plain ? 0.26 : 0.36);
      each((line, lx, ly) => c.strokeText(line, lx, ly));
      if (!plain) {
        c.strokeStyle = rim;
        c.lineWidth = s * 0.16;
        each((line, lx, ly) => c.strokeText(line, lx, ly));
      }
      c.fillStyle = fill;
      each((line, lx, ly) => c.fillText(line, lx, ly));
    });
  };

  /** A speech bubble whose tail points down at (x, y). */
  g.bubble = (str, x, y, { size = 26, scale = 1, fill = "#fffdf8", color = INK, max = 300, side = 0 } = {}) => {
    if (scale <= 0) return;
    const lines = String(str).split("\n");
    const s = g.fit(lines, size, max);
    g.font(s);
    const w = Math.max(...lines.map((line) => c.measureText(line).width)) + s * 1.3;
    const h = lines.length * s * 1.3 + s * 0.8;
    const cx = clamp(x + side * w * 0.3, w / 2 + 12, W - w / 2 - 12);
    g.at(x, y, { scale }, () => {
      const ox = cx - x;
      g.path([[ox - side * w * 0.3 - 12, -22], [0, 0], [ox - side * w * 0.3 + 12, -22]]);
      g.paint(fill, INK, 4);
      g.rr(ox - w / 2, -20 - h, w, h, 22, fill, INK, 4);
      // hide the seam between the tail and the box
      c.fillStyle = fill;
      c.fillRect(ox - side * w * 0.3 - 9, -24, 18, 6);
      g.text(str, ox, -20 - h / 2 + 1, s, { fill: color, max });
    });
  };

  /** A small label: where and when we are. */
  g.chip = (str, x, y, { size = 22, fill = "#fff", color = INK, scale = 1, align = "left" } = {}) => {
    if (scale <= 0) return;
    g.font(size);
    const w = c.measureText(str).width + size * 1.2;
    const h = size * 1.7;
    g.at(x, y, { scale }, () => {
      const left = align === "left" ? 0 : align === "right" ? -w : -w / 2;
      g.rr(left, -h / 2, w, h, h / 2, fill, INK, 3.5);
      g.text(str, left + w / 2, 1, size, { fill: color, max: w });
    });
  };

  /** A spiky badge to put a shout on. */
  g.burst = (x, y, r, { points = 14, fill = "#ff5a6e", rot = 0, scale = 1, depth = 0.78 } = {}) => {
    if (scale <= 0) return;
    g.at(x, y, { scale, rot }, () => {
      const shape = [];
      for (let i = 0; i < points * 2; i++) {
        const a = (i / (points * 2)) * Math.PI * 2;
        const d = i % 2 ? r * depth : r;
        shape.push([Math.cos(a) * d, Math.sin(a) * d]);
      }
      g.path(shape);
      g.paint(fill, INK, 5);
    });
  };

  /** Rays out from a point, for a title or a shock. */
  g.rays = (x, y, { count = 16, a = "#ffd35c", b = "#ffbe3d", turn = 0, r = 1300 } = {}) => {
    c.fillStyle = b;
    c.fillRect(0, 0, W, H);
    c.fillStyle = a;
    for (let i = 0; i < count; i++) {
      const from = turn + (i / count) * Math.PI * 2;
      const to = from + Math.PI / count;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(from) * r, y + Math.sin(from) * r);
      c.lineTo(x + Math.cos(to) * r, y + Math.sin(to) * r);
      c.closePath();
      c.fill();
    }
  };

  /** Speed lines: thin streaks all going one way. */
  g.streaks = (seed, { count = 14, color = "rgba(255,255,255,0.7)", angle = 0, len = 220, shift = 0, top = 0, bottom = H } = {}) => {
    c.save();
    c.strokeStyle = color;
    c.lineCap = "round";
    for (let i = 0; i < count; i++) {
      const y = lerp(top, bottom, rnd(seed + i * 3.1));
      const l = len * (0.5 + rnd(seed + i * 7.7));
      const x = ((rnd(seed + i * 1.3) * (W + l * 2) + shift * (0.6 + rnd(i))) % (W + l * 2)) - l;
      c.lineWidth = 2 + rnd(i + seed) * 5;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(angle) * l, y + Math.sin(angle) * l);
      c.stroke();
    }
    c.restore();
  };

  /** Dots over the whole stage, like a printed comic. */
  g.dots = (color = "rgba(255,255,255,0.35)", step = 36, r = 5, drift = 0) => {
    c.fillStyle = color;
    for (let y = -step; y < H + step; y += step) {
      for (let x = -step; x < W + step; x += step) {
        c.beginPath();
        c.arc(x + ((y / step) % 2 ? step / 2 : 0) + (drift % step), y + (drift % step), r, 0, Math.PI * 2);
        c.fill();
      }
    }
  };

  g.fill = (color) => {
    c.fillStyle = color;
    c.fillRect(0, 0, W, H);
  };

  g.sky = (top, bottom, to = H) => {
    const grad = c.createLinearGradient(0, 0, 0, to);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bottom);
    c.fillStyle = grad;
    c.fillRect(0, 0, W, to);
  };

  g.flash = (alpha, color = "#fff") => {
    if (alpha <= 0) return;
    c.save();
    c.globalAlpha = clamp(alpha);
    c.fillStyle = color;
    c.fillRect(0, 0, W, H);
    c.restore();
  };

  /**
   * Takes the colour out of everything drawn so far: "mono" leaves black and white, "sepia" an old film's brown.
   * What is drawn afterwards keeps its colour.
   */
  g.grade = (kind = "mono", amount = 1) => {
    c.save();
    c.globalAlpha = clamp(amount);
    c.globalCompositeOperation = "saturation";
    c.fillStyle = "#808080";
    c.fillRect(0, 0, W, H);
    if (kind === "sepia") {
      c.globalCompositeOperation = "color";
      c.globalAlpha = clamp(amount) * 0.55;
      c.fillStyle = "#a9713a";
      c.fillRect(0, 0, W, H);
    }
    c.restore();
  };

  /** Black bars above and below, as a film has: the picture is what lies between y = top and y = H - bottom. */
  g.letterbox = (top = 96, bottom = top, color = "#0d0b0a") => {
    c.fillStyle = color;
    c.fillRect(0, 0, W, top);
    c.fillRect(0, H - bottom, W, bottom);
  };

  g.star = (x, y, r, fill = "#ffd23f", { rot = 0, scale = 1 } = {}) => {
    g.burst(x, y, r, { points: 5, fill, rot: rot - Math.PI / 2, scale, depth: 0.46 });
  };

  g.heart = (x, y, r, fill = "#ff6b8b", scale = 1) => {
    if (scale <= 0) return;
    g.at(x, y, { scale: (scale * r) / 16 }, () => {
      c.beginPath();
      c.moveTo(0, 13);
      c.bezierCurveTo(-22, -3, -11, -19, 0, -8);
      c.bezierCurveTo(11, -19, 22, -3, 0, 13);
      g.paint(fill, INK, 3);
    });
  };

  /** A puff of dust. */
  g.puff = (x, y, r, alpha = 1) => {
    if (r <= 0 || alpha <= 0) return;
    c.save();
    c.globalAlpha *= clamp(alpha);
    for (const [dx, dy, k] of [[-0.7, 0.1, 0.7], [0, -0.25, 1], [0.75, 0.1, 0.75], [0.1, 0.35, 0.6]]) g.oval(x + dx * r, y + dy * r, r * k, r * k * 0.8, "#fff8ee", INK, 3);
    c.restore();
  };

  /**
   * A mochi standing with its feet at (x, y), `h` tall. `sx`/`sy` squash and stretch it about its feet, `rot` tips
   * it over, `flip` mirrors it. `wear` lists what it has on: "tie", "boss" (gold tie and glasses), "cap", "band",
   * "bowler", "bearskin" (a guard's tall hat), "ballcap", "shades", "monocle". An episode's own costume is a function
   * in the list: it is called as draw(g, { id, pose, back, mid, top, head }) and draws in the mochi's 256 × 256 box,
   * `mid` its middle, `top` the top of its head, `head` = { eyes, brim, wide } (how high its eyes and a hat's brim
   * are, and how wide its head is).
   */
  g.mochi = (id, pose, x, y, h, { sx = 1, sy = 1, rot = 0, flip = false, alpha = 1, wear = null } = {}) => {
    const img = images[`${id}/${pose}`];
    const box = sprites[id];
    if (!img || !box || h <= 0) return;
    const s = h / (box.tall * SPRITE);
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    c.scale(sx * (flip ? -1 : 1) * s, sy * s);
    c.translate(-box.cx * SPRITE, -box.feet * SPRITE);
    if (alpha !== 1) c.globalAlpha *= alpha;
    c.drawImage(img, 0, 0, SPRITE, SPRITE);
    const top = (box.feet - box.tall) * SPRITE;
    const mid = box.cx * SPRITE;
    const back = pose.startsWith("back");
    for (const item of wear ? [].concat(wear) : []) {
      const head = HEAD[id] ?? HEAD.mochi;
      if (typeof item === "function") {
        item(g, { id, pose, back, mid, top, head });
        continue;
      }
      if (back && !HATS.includes(item)) continue;
      if (item === "tie" || item === "boss") {
        const colour = item === "boss" ? "#f2b632" : "#e8545f";
        g.path([[mid - 9, 134], [mid + 9, 134], [mid + 6, 146], [mid - 6, 146]]);
        g.paint(colour, INK, 3.5);
        g.path([[mid - 6, 146], [mid + 6, 146], [mid + 12, 178], [mid, 192], [mid - 12, 178]]);
        g.paint(colour, INK, 3.5);
      }
      if (item === "boss") {
        for (const side of [-1, 1]) g.rr(mid + side * 29 - 20, top + 44, 40, 30, 9, "rgba(210,236,255,0.45)", INK, 4.5);
        g.line(mid - 9, top + 57, mid + 9, top + 57, INK, 4.5);
      }
      if (item === "cap") {
        g.path([[mid - 46, top + 22], [mid - 40, top - 12], [mid + 40, top - 12], [mid + 46, top + 22]]);
        g.paint("#3c5a9a", INK, 4);
        if (!back) {
          g.rr(mid - 54, top + 16, 108, 14, 7, "#2b3f6e", INK, 4);
          g.oval(mid, top + 4, 8, 8, "#ffd23f", INK, 3);
        }
      }
      if (item === "bowler") {
        c.beginPath();
        c.ellipse(mid, head.brim - 4, head.wide * 0.42, 42, 0, Math.PI, 0);
        c.closePath();
        g.paint("#2e2a33", INK, 4);
        g.rr(mid - head.wide * 0.4, head.brim - 17, head.wide * 0.8, 9, 0, "#7a7388", null, 0);
        g.rr(mid - head.wide / 2 - 14, head.brim - 8, head.wide + 28, 13, 6, "#2e2a33", INK, 4);
      }
      if (item === "bearskin") {
        g.rr(mid - head.wide * 0.47, head.brim - 96, head.wide * 0.94, 118, 42, "#26222b", INK, 4);
        if (!back) {
          c.beginPath();
          c.arc(mid, head.eyes - 6, head.wide * 0.5, Math.PI * 0.14, Math.PI * 0.86);
          g.paint(null, "#f2b632", 3.5);
        }
      }
      if (item === "ballcap") {
        if (!back) g.rr(mid + head.wide * 0.12, head.brim - 9, head.wide * 0.62, 13, 6, "#e8545f", INK, 4);
        c.beginPath();
        c.ellipse(mid, head.brim, head.wide * 0.5, 50, 0, Math.PI, 0);
        c.closePath();
        g.paint("#3c5a9a", INK, 4);
        if (!back) g.star(mid, head.brim - 24, 11, "#fff");
      }
      if (item === "shades") {
        for (const side of [-1, 1]) g.rr(mid + side * 29 - 23, head.eyes - 14, 46, 28, 11, "#2e2a33", INK, 4);
        g.line(mid - 8, head.eyes - 4, mid + 8, head.eyes - 4, INK, 4.5);
        for (const side of [-1, 1]) g.line(mid + side * 29 - 12, head.eyes - 6, mid + side * 29 - 4, head.eyes - 8, "rgba(255,255,255,0.7)", 3);
      }
      if (item === "monocle") {
        g.oval(mid + 30, head.eyes, 17, 17, "rgba(210,236,255,0.35)", "#f2b632", 4);
        g.line(mid + 44, head.eyes + 10, mid + 54, head.eyes + 52, "#f2b632", 2.5);
      }
      if (item === "band") {
        g.rr(mid - 62, top + 20, 124, 16, 6, "#fff", INK, 3.5);
        if (!back) g.oval(mid, top + 28, 6, 6, "#e8545f", null, 0);
      }
    }
    c.restore();
  };

  /** Any other picture, centred on (x, y) and `h` tall. */
  g.image = (name, x, y, h, { rot = 0, sx = 1, sy = 1, alpha = 1 } = {}) => {
    const img = images[name];
    if (!img || h <= 0) return;
    const w = (h * (img.width || 1)) / (img.height || 1);
    g.at(x, y, { sx, sy, rot, alpha }, () => c.drawImage(img, -w / 2, -h / 2, w, h));
  };

  return g;
}

/**
 * Puts scenes one after another on a beat. Each scene is { id, beats, draw(g, s), cues?(add, s) }.
 * Returns { duration, scenes: [{ ...scene, from, to }], sceneAt(t) } with from/to in seconds.
 */
export function timeline(scenes, beat) {
  let at = 0;
  const placed = scenes.map((scene) => {
    const from = at;
    at += scene.beats * beat;
    return { ...scene, from, to: at };
  });
  return {
    beat,
    duration: at,
    scenes: placed,
    sceneAt: (t) => placed.find((scene) => t < scene.to) ?? placed[placed.length - 1],
  };
}
