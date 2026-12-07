// "Panda's Quiet Kitchen": an "oddly satisfying" ASMR cooking video. Overhead close-ups, long slow shots, whispered
// captions in small lower case, one soft sound at a time, a gentle pad and no drums at all. Everything is played
// perfectly straight: the cleanest slice, the levellest stack, a glaze like a mirror. And every time, just before
// it is finished, Panda Mochi rises slowly into the frame and quietly eats it. The finale is the most satisfying shot
// of all: an empty, perfectly clean plate. "satisfying…" (Nothing was made today.)
//   node scripts/make-show-video.mjs panda-asmr ja
import { W, H, INK, lerp, seg, rnd, ease, pop } from "./stage.js";
import { frac, within, ctaScene, tone, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "panda";
const BPM = 72; // slow: a beat is 0.83 s
const STRETCH = 150 / BPM; // the band's clock is written at 150; makeShow stretches every voice by this much
const WRITTEN = 60 / 150; // one beat, on the clock the music is written on
/** Voices whose times are in real seconds (makeShow would stretch them otherwise). */
const real = (voices) => voices.map((v) => ({ ...v, t: v.t / STRETCH, d: v.d / STRETCH }));

const TEXT = {
  ja: {
    channel: "パンダの しずかな だいどころ", asmr: "ASMR", phones: "イヤホン すいしょう",
    menu: "きょうの メニュー", dishes: "ロールケーキ ・ パンケーキ ・ ケーキ",
    today: "きょうは… おやつを… つくります…", aligned: "（ぴったり）",
    step1: "その1 ・ きる", step2: "その2 ・ かさねる", step3: "その3 ・ かける", step4: "その4 ・ みがく",
    slice: "ロールケーキを… きって いきます…", clean: "ほら… きれいな だんめん…", gone1: "（ロールケーキ でした）",
    stack: "パンケーキを… かさねて いきます…", level: "まっすぐ…", honey: "はちみつを… とろり…", gone2: "（パンダの なかに つみました）",
    glaze: "グレーズを… ながして いきます…", mirror: "かがみ みたい…", gone3: "（かがみは もう ありません）",
    final: "さいごに… いちばん きもちいい ところ…", crumb: "…あ。 くずが ひとつ…", munch: "もぐ…",
    satisfying: "きもちいい…", made: "（きょうも なにも できませんでした）", jar: "はちみつ",
    ctaLine: "むりょう…（ねだんは パンダが たべました）", next: "つぎは… サンドイッチ（たぶん）",
  },
  en: {
    channel: "Panda's Quiet Kitchen", asmr: "ASMR", phones: "best with headphones",
    menu: "today's menu", dishes: "roll cake · pancakes · mirror cake",
    today: "today… we make… a snack…", aligned: "(aligned)",
    step1: "no.1 · slice", step2: "no.2 · stack", step3: "no.3 · glaze", step4: "no.4 · polish",
    slice: "slicing… the roll…", clean: "look… so clean…", gone1: "(it WAS a roll cake)",
    stack: "stacking… the pancakes…", level: "perfectly level…", honey: "and the honey… slowly…", gone2: "(now stacked inside panda)",
    glaze: "pouring… the glaze…", mirror: "like a mirror…", gone3: "(the mirror is GONE)",
    final: "and now… the most satisfying part…", crumb: "…oh. one crumb…", munch: "munch…",
    satisfying: "satisfying…", made: "(nothing was made today)", jar: "honey",
    ctaLine: "free to play… (panda ate the price)", next: "next time… a sandwich (probably)",
  },
};

// ------------------------------------------------------------------ the furniture of an ASMR video

/** Runs `draw` as the camera sees it: zoomed `z` about (x, y), moved by (dx, dy). */
function cam(g, { x = W / 2, y = H / 2, z = 1, dx = 0, dy = 0, rot = 0 }, draw) {
  g.at(x + dx, y + dy, { scale: z, rot }, () => g.at(-x, -y, {}, draw));
}

/** A whispered caption: small, soft, in a dark pill, low on the screen. Shown from beat `at` until `until`. */
function whisper(g, s, str, at, until = Infinity, { y = 836, size = 25 } = {}) {
  const { b } = s;
  if (b < at || b >= until) return;
  const alpha = ease.out(seg(b, at, at + 0.5)) * (Number.isFinite(until) ? 1 - seg(b, until - 0.4, until) : 1);
  const c = g.c;
  const lines = String(str).split("\n");
  const px = g.fit(lines, size, 430, 500);
  g.font(px, 500);
  const w = Math.max(...lines.map((line) => c.measureText(line).width)) + px * 1.6;
  const h = lines.length * px * 1.35 + px * 0.7;
  g.at(W / 2, y + (1 - alpha) * 6, { alpha }, () => {
    g.rr(-w / 2, -h / 2, w, h, h / 2, "rgba(28,20,16,0.5)", null, 0);
    g.text(str, 0, 1, px, { fill: "#fffaf2", weight: 500, max: 430 });
  });
}

/** Which step we are on, small, under the channel's name. */
function stepLabel(g, s, str) {
  g.at(22, 166, { alpha: seg(s.b, 0.3, 1) }, () => g.chip(str, 0, 0, { size: 16, fill: "rgba(255,250,240,0.85)" }));
}

/** The corner tag every ASMR video has: a panda in headphones, the word, and the sound, barely moving. */
function asmrTag(g, s) {
  const c = g.c;
  g.rr(408, 46, 112, 40, 20, "rgba(255,250,240,0.88)", INK, 3);
  g.oval(430, 66, 15, 15, "#ffe9b8", INK, 3);
  c.save();
  c.beginPath();
  c.arc(430, 66, 13, 0, Math.PI * 2);
  c.clip();
  g.mochi(HOST, "idle", 430, 89, 35, {});
  c.restore();
  c.beginPath();
  c.arc(430, 64, 16, Math.PI * 1.12, Math.PI * 1.88);
  g.paint(null, "#e8545f", 3);
  for (const side of [-1, 1]) g.rr(430 + side * 15 - 3.5, 61, 7, 11, 3.5, "#e8545f", INK, 2);
  g.text(s.T.asmr, 472, 67, 15, { fill: INK, weight: 900, max: 40 });
  for (let i = 0; i < 4; i++) {
    const h = 5 + 10 * Math.abs(Math.sin(s.t * (1.1 + i * 0.37) + i * 1.7));
    g.rr(495 + i * 6, 66 - h / 2, 3.5, h, 2, "#b89a8a", null, 0);
  }
}

/** Soft dark corners, a warm haze, and a slow dip through brown at every cut (no blink in this channel). */
function finish(g, s, scene) {
  if (scene.id === "cta") return;
  const c = g.c;
  c.save();
  c.fillStyle = "rgba(30,18,10,0.09)";
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    c.rect(0, 0, W, H);
    c.roundRect(i * 14 - 8, i * 16 - 8, W - i * 28 + 16, H - i * 32 + 16, 80 + i * 30);
    c.fill("evenodd");
  }
  c.restore();
  g.flash(0.05, "#ffd9a8");
  if (scene.id !== "intro") g.flash(0.85 * (1 - ease.out(seg(s.b, 0, 0.9))), "#1b1411");
  asmrTag(g, s);
}

// ------------------------------------------------------------------ the kitchen

/** The table, from above: warm planks with their grain. Drawn larger than the stage, for the camera to move over. */
function table(g, seed = 0) {
  const c = g.c;
  c.fillStyle = "#a9774e";
  c.fillRect(-200, -200, W + 400, H + 400);
  for (let i = -2; i < 7; i++) {
    const x = i * 120 + 20;
    c.fillStyle = i % 2 ? "rgba(255,230,190,0.07)" : "rgba(60,30,10,0.06)";
    c.fillRect(x, -200, 120, H + 400);
    g.line(x, -200, x, H + 200, "rgba(70,40,20,0.35)", 3);
    for (let k = 0; k < 4; k++) {
      const gx = x + 18 + rnd(seed + i * 7 + k) * 84;
      c.beginPath();
      for (let y = -200; y <= H + 200; y += 40) c.lineTo(gx + Math.sin(y / 90 + rnd(i + k)) * 6, y);
      g.paint(null, "rgba(80,45,20,0.16)", 2);
    }
  }
}

/** A linen napkin, folded, in a corner. */
function napkin(g, x, y, rot = 0.2) {
  g.at(x, y, { rot }, () => {
    g.rr(-90, -70, 180, 140, 10, "#f2ece0", INK, 3.5);
    for (let i = 1; i < 6; i++) g.line(-90 + i * 30, -70, -90 + i * 30, 70, "rgba(170,140,110,0.25)", 2);
    g.line(-90, 0, 90, 0, "rgba(170,140,110,0.35)", 2.5);
  });
}

function board(g, x, y, w, h) {
  g.rr(x + 10, y + 12, w, h, 26, "rgba(50,25,10,0.25)", null, 0);
  g.rr(x, y, w, h, 26, "#e4b982", INK, 5);
  g.rr(x + 18, y + 18, w - 36, h - 36, 16, null, "rgba(140,90,50,0.35)", 3);
  for (let i = 0; i < 5; i++) g.line(x + 30, y + 40 + i * ((h - 80) / 4), x + w - 30, y + 46 + i * ((h - 80) / 4), "rgba(160,110,60,0.18)", 2);
}

/** A knife from above, pointing down, its blade's middle at (x, y). `lift` 0…1 raises it (its shadow moves off). */
function knife(g, x, y, lift = 0, rot = 0) {
  g.at(x, y, { rot }, () => {
    g.at(10 + lift * 22, 12 + lift * 16, { alpha: 0.25 }, () => {
      g.rr(-10, -220, 20, 310, 10, "#2a1a10", null, 0);
    });
    g.at(0, 0, { scale: 1 + lift * 0.05 }, () => {
      g.path([[-11, -90], [11, -90], [11, 70], [0, 96], [-11, 70]]);
      g.paint("#e2e8ee", INK, 3.5);
      g.line(-4, -84, -4, 74, "rgba(255,255,255,0.9)", 3);
      g.rr(-15, -224, 30, 136, 12, "#6b4a35", INK, 3.5);
      for (const ry of [-196, -156, -116]) g.oval(0, ry, 4, 4, "#d9c2a0", null, 0);
    });
  });
}

/** A panda's arm, from (ox, oy) off the stage, ending in a paw at (x, y). */
function paw(g, x, y, ox, oy, r = 36) {
  const dx = x - ox;
  const dy = y - oy;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  g.line(ox, oy, x, y, INK, r * 1.7 + 8);
  g.line(ox, oy, x, y, "#3b302c", r * 1.7);
  g.oval(x, y, r, r * 0.95, "#3b302c", INK, 4);
  g.oval(x - ux * r * 0.12, y - uy * r * 0.12, r * 0.4, r * 0.32, "#7d6a63", null, 0);
  for (const k of [-1, 0, 1]) g.oval(x + ux * r * 0.55 - uy * k * r * 0.42, y + uy * r * 0.55 + ux * k * r * 0.42, r * 0.15, r * 0.15, "#7d6a63", null, 0);
}

/** A few crumbs where something used to be. */
function crumbs(g, x, y, spread, n, seed, color = "#c9844a") {
  for (let i = 0; i < n; i++) {
    const r = 2.5 + rnd(seed + i) * 4;
    g.oval(x + (rnd(seed + i * 3.3) - 0.5) * spread, y + (rnd(seed + i * 5.1) - 0.5) * spread * 0.6, r, r * 0.8, color, null, 0);
  }
}

/** A honey jar with a little panda on its label. */
function honeyJar(g, s, x, y, { rot = 0, scale = 1 } = {}) {
  const c = g.c;
  g.at(x, y, { rot, scale }, () => {
    g.rr(-54, -70, 108, 140, 30, "#f2b632", INK, 4);
    g.rr(-40, -60, 14, 100, 7, "rgba(255,255,255,0.45)", null, 0);
    g.rr(-46, -96, 92, 30, 8, "#c96f3a", INK, 4);
    g.rr(-38, -14, 76, 66, 10, "#fffaf0", INK, 3);
    c.save();
    c.beginPath();
    c.rect(-38, -14, 76, 66);
    c.clip();
    g.mochi(HOST, "idle", 0, 34, 40, {});
    c.restore();
    g.text(s.T.jar, 0, 42, 13, { max: 70, weight: 900 });
  });
}

/**
 * Panda Mochi, rising slowly into the bottom of the frame to eat, from beat `at` for `len` beats. `mouth` is where
 * its mouth comes to. It holds up the last of the thing (`bite` draws it, at a size 0…1) and takes it in three
 * bites, on the munches, chewing with its mouth open and shut.
 */
function eater(g, b, at, len, mouth, { x = W / 2, h = 900, bite = null } = {}) {
  if (b < at || b > at + len + 1) return;
  const up = ease.inOut(seg(b, at, at + 0.9)) * (1 - ease.inOut(seg(b, at + len, at + len + 0.9)));
  const feet = lerp(H + h + 60, mouth + h * 0.58, up); // its open mouth is 0.42 of the way down
  const chewing = within(b, at + 0.7, at + len);
  const open = !chewing || frac((b - at) * 2) < 0.5;
  const squash = chewing ? 0.03 * Math.sin((b - at) * Math.PI * 2.4) : 0;
  g.mochi(HOST, open ? "win" : "idle", x, feet, h, { sx: 1 + squash, sy: 1 - squash, rot: 0.04 * Math.sin(b * 1.3) });
  const left = 1 - BITES.filter((k) => b >= at + k).length / BITES.length;
  if (bite && left > 0) g.at(x, feet - h * 0.58 + h * 0.06, { scale: (h / 900) * (0.45 + 0.55 * left) }, () => bite(left));
  for (const k of bite ? BITES : []) {
    const p = seg(b, at + k, at + k + 0.6);
    if (p > 0 && p < 1) crumbs(g, x + (p - 0.5) * 40, feet - h * 0.5 + p * 160, 120 + p * 120, 6, k * 10, "rgba(201,132,74,0.9)");
  }
}
const BITES = [0.9, 1.4, 1.9]; // beats after the rise begins: the three munches

/** A star that glints, for things that are clean. */
function glint(g, x, y, r, p) {
  if (p <= 0 || p >= 1) return;
  const k = Math.sin(p * Math.PI);
  g.at(x, y, { scale: k, rot: p * 0.8 }, () => {
    g.path([[0, -r], [r * 0.16, -r * 0.16], [r, 0], [r * 0.16, r * 0.16], [0, r], [-r * 0.16, r * 0.16], [-r, 0], [-r * 0.16, -r * 0.16]]);
    g.paint("#ffffff", null, 0);
  });
}

// ------------------------------------------------------------------ the food

const CRUST = "#d69355";
const SPONGE = "#f6d29a";

/** A roll cake from above, lying across, from x0 to x1. */
function rollLog(g, x0, x1, y, r = 58) {
  if (x1 - x0 < 4) return;
  g.rr(x0 + 8, y - r + 14, x1 - x0, r * 2, 18, "rgba(60,30,10,0.22)", null, 0);
  g.rr(x0, y - r, x1 - x0, r * 2, 18, CRUST, INK, 4);
  for (let x = x0 + 24; x < x1 - 8; x += 30) g.line(x, y - r + 8, x - 14, y + r - 8, "rgba(150,80,30,0.3)", 4);
  g.line(x0 + 12, y - r * 0.55, x1 - 12, y - r * 0.55, "rgba(255,240,210,0.4)", 6);
  for (let i = 0; i < 18; i++) {
    const sx = x0 + 10 + rnd(i * 1.7) * (x1 - x0 - 20);
    g.oval(sx, y - r * 0.8 + rnd(i * 2.3) * r * 1.6, 2.2, 2.2, "rgba(255,255,255,0.8)", null, 0);
  }
}

/** A slice of the roll cake, `rx` × `ry`: on its edge when narrow, lying flat (its spiral, and a panda in it) when round. */
function rollSlice(g, x, y, rx, ry, seed = 0) {
  const c = g.c;
  g.oval(x + 6, y + 9, rx, ry, "rgba(60,30,10,0.22)", null, 0);
  g.oval(x, y, rx, ry, SPONGE, INK, 4);
  g.oval(x, y, rx - 4, ry - 4, null, CRUST, 5);
  const flat = seg(rx / ry, 0.6, 1);
  if (flat <= 0) return;
  c.save();
  c.globalAlpha *= flat;
  c.beginPath();
  for (let a = 0; a <= Math.PI * 5; a += 0.15) {
    const k = (a / (Math.PI * 5)) * 0.78 + 0.08;
    c.lineTo(x + Math.cos(a + seed) * k * rx, y + Math.sin(a + seed) * k * ry);
  }
  g.paint(null, "#fffaf0", 6);
  c.restore();
  if (flat > 0.6) g.mochi(HOST, "idle", x, y + ry * 0.36, ry * 0.74, { alpha: flat });
}

/** A pancake from the side, its middle at (x, y). */
function pancake(g, x, y, { sx = 1, sy = 1 } = {}) {
  g.at(x, y, { sx, sy }, () => {
    g.rr(-130, -16, 260, 32, 16, "#e9a95a", INK, 4);
    g.line(-116, -2, 116, -2, "rgba(255,226,170,0.8)", 6);
    g.line(-110, 9, 110, 9, "rgba(150,80,30,0.35)", 3);
  });
}

// ------------------------------------------------------------------ the scenes

/** The opening: a dark screen and a pair of headphones; then the table, and one knife put straight. */
const intro = {
  id: "intro", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    const nudge = ease.inOut(seg(b, 4.8, 6));
    cam(g, { y: 480, z: lerp(1, 1.1, ease.inOut(seg(b, 3, 8))) }, () => {
      table(g, 3);
      napkin(g, 96, 790, -0.25);
      board(g, 70, 340, 400, 270);
      rollLog(g, 110, 430, 475);
      honeyJar(g, s, 452, 250, { rot: 0.1, scale: 0.85 });
      knife(g, 270, 704, 0, Math.PI / 2 + lerp(0.22, 0, nudge));
      if (within(b, 4.2, 7)) {
        const p = ease.inOut(seg(b, 4.2, 4.9)) * (1 - ease.inOut(seg(b, 6.2, 7)));
        paw(g, 420, lerp(900, 738, p), 560, 1100, 34);
      }
      glint(g, 400, 700, 26, seg(b, 6, 6.8));
    });
    // the menu, which will not be cooked
    if (b >= 3.2) {
      g.at(W / 2, 212, { alpha: ease.out(seg(b, 3.4, 4.2)) }, () => {
        g.rr(-200, -42, 400, 84, 14, "rgba(255,250,240,0.9)", INK, 3);
        g.text(T.menu, 0, -16, 16, { weight: 900, fill: "#a07a64", max: 360 });
        g.text(T.dishes, 0, 14, 20, { weight: 500, max: 370 });
      });
    }
    whisper(g, s, T.today, 3.6, 6);
    whisper(g, s, T.aligned, 6.2, 8);
    // first, in the dark: headphones
    const dark = 1 - ease.inOut(seg(b, 2.8, 3.6));
    if (dark > 0) {
      g.at(0, 0, { alpha: dark }, () => {
        g.fill("#1b1411");
        const a = 1; // there from the first frame: it is the thumbnail, and what the phone shows before the tap
        g.at(W / 2, 430, { alpha: a, scale: 1 + 0.02 * Math.sin(b * 2) }, () => {
          g.c.beginPath();
          g.c.arc(0, 10, 78, Math.PI * 1.08, Math.PI * 1.92);
          g.paint(null, "#fffaf2", 10);
          for (const side of [-1, 1]) g.rr(side * 78 - 18, -4, 36, 64, 16, "#fffaf2", null, 0);
          for (let i = 0; i < 3; i++) {
            const p = frac(s.t * 0.4 + i / 3);
            g.c.beginPath();
            g.c.arc(0, 30, 110 + p * 80, Math.PI * 1.15, Math.PI * 1.85);
            g.paint(null, `rgba(255,250,242,${(0.4 * (1 - p)).toFixed(3)})`, 3);
          }
        });
        g.text(T.phones, W / 2, 560, 26, { fill: `rgba(255,250,242,${a.toFixed(3)})`, weight: 500, max: 420 });
        g.mochi(HOST, "idle", W / 2, 700, 90, { alpha: ease.out(seg(b, 1, 2)), sy: 1 + 0.02 * Math.sin(b * 2) });
      });
    }
  },
};

const CUTS = [1.6, 3.0, 4.4, 5.8]; // beats where the knife meets the board
const LOG = [90, 450]; // the roll's ends, x
const cutAt = (i) => LOG[1] - 46 * (i + 1);
const EAT1 = 7.2;

/** One: the roll cake is sliced, very cleanly. Then it is not there. */
const slice = {
  id: "slice", beats: 11,
  draw(g, s) {
    const { b, T } = s;
    const eaten = seg(b, EAT1 + 0.8, EAT1 + 2);
    // where the knife is and how high
    let kx = 500;
    let lift = 1;
    CUTS.forEach((at, i) => {
      if (b >= at - 1) kx = lerp(i ? cutAt(i - 1) : 500, cutAt(i), ease.inOut(seg(b, at - 1, at - 0.45)));
      if (within(b, at - 1, (CUTS[i + 1] ?? 99) - 1)) lift = b < at ? 1 - ease.inOut(seg(b, at - 0.45, at)) : ease.inOut(seg(b, at + 0.1, at + 0.55));
    });
    const away = ease.inOut(seg(b, 6.4, 7.2));
    cam(g, { x: 270, y: 520, z: lerp(1.08, 1.18, ease.inOut(seg(b, 0, 7))), dx: lerp(30, -30, ease.inOut(seg(b, 0, 7))) }, () => {
      table(g, 11);
      board(g, 50, 360, 440, 420);
      const done = CUTS.filter((at) => b >= at).length;
      if (eaten < 0.3) rollLog(g, LOG[0], done ? cutAt(done - 1) : LOG[1], 470);
      CUTS.forEach((at, i) => {
        if (b < at || eaten > 0.45 + i * 0.13) return;
        const p = ease.inOut(seg(b, at + 0.2, at + 1.2));
        const x = lerp(cutAt(i) + 23 + seg(b, at, at + 0.2) * 6, 120 + i * 100, p);
        rollSlice(g, x, lerp(470, 668, p), lerp(21, 42, p), lerp(58, 40, p), i * 1.3);
      });
      if (eaten > 0) crumbs(g, 270, 560, 260, 12, 5);
      if (away < 1) {
        const ky = 470 - away * 600;
        knife(g, kx, ky, lift);
        paw(g, kx + 4, ky - 200, W + 160, -120, 32);
      }
    });
    eater(g, b, EAT1, 2.2, 560, { bite: () => rollSlice(g, 0, 0, 46, 44, 2) });
    whisper(g, s, T.munch, EAT1 + 0.9, EAT1 + 2.2, { y: 250, size: 22 });
    stepLabel(g, s, T.step1);
    whisper(g, s, T.slice, 0.4, 3.6);
    whisper(g, s, T.clean, 4.6, 7);
    whisper(g, s, T.gone1, 8.6, 11);
  },
};

const DROPS = [0.6, 1.5, 2.4, 3.3, 4.2]; // beats where each pancake lands
const PLATE = 744; // the plate's top, side on
const restY = (i) => PLATE - 18 - i * 32;
const TOP = restY(4) - 16;
const EAT2 = 7.8;

/** Two: pancakes, stacked dead level, with honey. Seen from the side for once. */
const stack = {
  id: "stack", beats: 11,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const eaten = seg(b, EAT2 + 0.8, EAT2 + 2);
    const left = 5 - Math.floor(eaten * 5.99);
    cam(g, { x: 270, y: 600, z: lerp(1, 1.08, ease.inOut(seg(b, 0, 11))), dy: lerp(10, -10, ease.inOut(seg(b, 0, 11))) }, () => {
      // a tiled wall and the edge of the table
      c.fillStyle = "#efe4d4";
      c.fillRect(-200, -200, W + 400, 1000);
      for (let x = -180; x < W + 200; x += 90) g.line(x, -200, x, 790, "rgba(170,140,110,0.25)", 3);
      for (let y = -170; y < 790; y += 90) g.line(-200, y, W + 200, y, "rgba(170,140,110,0.25)", 3);
      c.fillStyle = "#a9774e";
      c.fillRect(-200, 776, W + 400, 600);
      g.line(-200, 776, W + 200, 776, INK, 4);
      // the plate, side on
      g.oval(270, PLATE + 14, 210, 22, "rgba(60,30,10,0.18)", null, 0);
      g.path([[80, PLATE], [460, PLATE], [420, PLATE + 26], [120, PLATE + 26]]);
      g.paint("#fffdf8", INK, 4);
      // the stack
      const sticky = seg(b, 6.4, 8);
      DROPS.forEach((at, i) => {
        if (b < at - 0.7 || i >= left) return;
        const fall = ease.in(seg(b, at - 0.7, at));
        const settle = 1 - seg(b, at, at + 0.4);
        const x = 270 + (rnd(i + 4) - 0.5) * 26 * (b < at ? 1 : 1 - ease.out(seg(b, at, at + 0.9)));
        pancake(g, x, lerp(-80, restY(i), fall), { sy: 1 - 0.16 * settle * (b >= at ? 1 : 0), sx: 1 + 0.06 * settle * (b >= at ? 1 : 0) });
      });
      const topY = restY(left - 1) - 16;
      if (left > 0 && b >= 5.4) {
        // butter, melting
        const melt = seg(b, 5.8, 8);
        const by = lerp(-60, TOP, ease.in(seg(b, 5.0, 5.4)));
        if (left === 5) g.rr(250 - melt * 10, by - 22 * (1 - melt * 0.6), 40 + melt * 20, 22 * (1 - melt * 0.6) + 4, 6, "#ffe98a", INK, 3);
      }
      if (left > 0 && sticky > 0) {
        // honey over the top and down the sides
        g.rr(150 - sticky * 18, topY - 6, 240 + sticky * 36, 14, 7, "rgba(242,182,50,0.85)", null, 0);
        [[142, 70], [196, 30], [338, 52], [398, 84]].forEach(([dx, len], i) => {
          const l = len * ease.out(seg(b, 6.8 + i * 0.25, 8.6)) * Math.min(1, left / 3);
          if (l > 2) g.rr(dx - 7, topY, 14, l, 7, "rgba(242,182,50,0.85)", null, 0);
        });
      }
      if (left === 0) g.rr(170, PLATE - 8, 200, 10, 5, "rgba(242,182,50,0.7)", null, 0);
      // dead level, and a little green line either side to prove it
      const guide = seg(b, 4.6, 5) * (1 - seg(b, 6.2, 6.6));
      if (guide > 0) {
        c.save();
        c.globalAlpha *= guide;
        c.setLineDash([10, 10]);
        for (const x of [140, 400]) g.line(x, TOP - 40, x, PLATE + 10, "#5fb57a", 4);
        c.setLineDash([]);
        g.path([[250, TOP - 70], [264, TOP - 56], [292, TOP - 90]], false);
        g.paint(null, "#5fb57a", 7);
        c.restore();
      }
      // the honey jar, tipped over the stack
      const tip = ease.inOut(seg(b, 5.6, 6.3)) * (1 - ease.inOut(seg(b, 7.8, 8.4)));
      if (tip > 0) {
        if (within(b, 6.3, 7.8)) g.line(296, 326, 272 + Math.sin(b * 3) * 3, topY - 4, "rgba(242,182,50,0.9)", 8);
        honeyJar(g, s, lerp(560, 360, tip), lerp(140, 250, tip), { rot: -2.1 * tip });
      }
    });
    eater(g, b, EAT2, 2, 600, { bite: () => [-16, 16].forEach((dy) => pancake(g, 0, dy, { sx: 0.55, sy: 0.9 })) });
    whisper(g, s, T.munch, EAT2 + 0.9, EAT2 + 2.2, { y: 250, size: 22 });
    stepLabel(g, s, T.step2);
    whisper(g, s, T.stack, 0.3, 4.4);
    whisper(g, s, T.level, 4.6, 6);
    whisper(g, s, T.honey, 6.2, 8.4);
    whisper(g, s, T.gone2, 8.8, 11);
  },
};

const CAKE = [270, 480, 150]; // x, y, radius
const EAT3 = 7.6;

/** Three: a glaze poured over a cake until it is a mirror. In the mirror, someone leans closer. */
const glaze = {
  id: "glaze", beats: 11,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const [cx, cy, r] = CAKE;
    const eaten = seg(b, EAT3 + 0.8, EAT3 + 2);
    const R = r * ease.out(seg(b, 0.8, 5.2));
    cam(g, { x: cx, y: cy, z: lerp(1.04, 1.2, ease.inOut(seg(b, 0, 7.6))), rot: lerp(-0.04, 0.04, ease.inOut(seg(b, 0, 11))) }, () => {
      table(g, 21);
      // the tray and the rack
      g.rr(40, 240, 460, 480, 20, "#d8dde3", INK, 4);
      for (let i = 0; i < 9; i++) {
        g.line(70 + i * 50, 260, 70 + i * 50, 700, "#9aa3ad", 3);
        g.line(60, 270 + i * 54, 480, 270 + i * 54, "#9aa3ad", 3);
      }
      // the drips through the rack: they stay when the cake has gone
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + 0.2;
        const l = (10 + rnd(i + 2) * 22) * ease.out(seg(b, 3.6 + rnd(i) * 1.2, 6.5));
        if (l > 1) g.oval(cx + Math.cos(a) * (r + l * 0.5), cy + Math.sin(a) * (r + l * 0.5), 8 + l * 0.2, 8 + l * 0.2, "#f08bb0", INK, 2.5);
      }
      if (eaten < 1) {
        const k = 1 - ease.in(eaten);
        g.oval(cx + 8, cy + 12, r * k, r * k, "rgba(60,30,10,0.25)", null, 0);
        g.oval(cx, cy, r * k, r * k, "#f7e1c4", INK, 4);
        for (let i = 0; i < 20; i++) g.oval(cx + (rnd(i) - 0.5) * r * 1.5 * k, cy + (rnd(i + 30) - 0.5) * r * 1.5 * k, 3, 3, "rgba(200,150,90,0.5)", null, 0);
        if (R > 1) {
          const wob = (a) => R * k * (1 + 0.04 * Math.sin(a * 5 + b * 2) * (1 - seg(b, 4.5, 5.2)));
          c.beginPath();
          for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.1) c.lineTo(cx + Math.cos(a) * wob(a), cy + Math.sin(a) * wob(a));
          c.closePath();
          g.paint("#f08bb0", INK, 4);
          c.save();
          c.clip();
          // marbling, turning slowly
          for (let i = 1; i < 6; i++) {
            c.beginPath();
            c.arc(cx + Math.sin(b * 0.5 + i) * 10, cy, i * 26, b * 0.3 + i, b * 0.3 + i + 2.2);
            g.paint(null, "rgba(255,255,255,0.22)", 5);
          }
          // the mirror, and who is in it
          const mirror = seg(b, 5.6, 6.4);
          if (mirror > 0) g.mochi(HOST, "idle", cx + 10, cy + 120 * k, lerp(150, 300, ease.inOut(seg(b, 6.2, 7.8))) * k, { alpha: 0.32 * mirror });
          c.restore();
          c.beginPath();
          c.arc(cx, cy, R * k * 0.78, Math.PI * 1.1, Math.PI * 1.45);
          g.paint(null, "rgba(255,255,255,0.75)", 10);
        }
        // the jug, pouring round and round, from the middle outwards
        const pour = within(b, 0.4, 5.6);
        if (pour) {
          const a = b * 2.1;
          const pr = R * k * 0.75;
          const px = cx + Math.cos(a) * pr;
          const py = cy + Math.sin(a) * pr;
          for (let i = 0; i < 3; i++) {
            const p = frac(s.t * 1.4 + i / 3);
            g.oval(px, py, 8 + p * 30, 8 + p * 30, null, `rgba(255,255,255,${(0.5 * (1 - p)).toFixed(3)})`, 2.5);
          }
          const comeIn = ease.inOut(seg(b, 0.4, 1)) * (1 - ease.inOut(seg(b, 5, 5.6)));
          const jx = lerp(W + 140, px + 70, comeIn);
          const jy = lerp(-140, py - 80, comeIn);
          g.line(jx - 34, jy + 40, px, py, "#f08bb0", 10);
          g.oval(jx, jy, 54, 54, "#fffdf8", INK, 4);
          g.oval(jx, jy, 42, 42, "#f08bb0", INK, 3);
          g.rr(jx + 46, jy - 14, 40, 28, 12, "#fffdf8", INK, 4);
        }
      }
      if (eaten > 0) crumbs(g, cx, cy, 200, 10, 41, "#f08bb0");
    });
    eater(g, b, EAT3, 2.2, cy, {
      bite: () => {
        g.path([[0, 50], [-62, -40], [62, -40]]);
        g.paint("#f7e1c4", INK, 4);
        g.path([[-62, -40], [62, -40], [56, -22], [-56, -22]]);
        g.paint("#f08bb0", INK, 4);
      },
    });
    whisper(g, s, T.munch, EAT3 + 0.9, EAT3 + 2.2, { y: 250, size: 22 });
    stepLabel(g, s, T.step3);
    whisper(g, s, T.glaze, 0.5, 5.4);
    whisper(g, s, T.mirror, 5.8, 8);
    whisper(g, s, T.gone3, 8.8, 11);
  },
};

const DISH = [270, 470, 196];
const CRUMB = [322, 540];
const BIG = 8.2; // the beat of the most satisfying shot

/** Four: the plate is polished. One crumb. Then the cleanest plate there has ever been. */
const plate = {
  id: "plate", beats: 13,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const [px, py, pr] = DISH;
    // the camera goes to the crumb, back, and then in, very slowly, on the plate
    const toCrumb = ease.inOut(seg(b, 4.4, 5.2)) * (1 - ease.inOut(seg(b, 6.8, 7.8)));
    const z = lerp(1, 1.4, toCrumb) + 0.12 * ease.inOut(seg(b, 7.6, 13));
    cam(g, { x: lerp(px, CRUMB[0], toCrumb), y: lerp(py, CRUMB[1], toCrumb), z, dx: lerp(0, px - CRUMB[0], toCrumb), dy: lerp(0, py - CRUMB[1], toCrumb) }, () => {
      table(g, 31);
      g.rr(-40, 180, W + 80, 600, 0, "rgba(242,236,224,0.6)", null, 0); // a linen runner
      for (let x = 0; x < W; x += 36) g.line(x, 180, x, 780, "rgba(170,140,110,0.14)", 2);
      g.oval(px + 10, py + 14, pr, pr, "rgba(60,30,10,0.22)", null, 0);
      g.oval(px, py, pr, pr, "#fffdf8", INK, 4);
      g.oval(px, py, pr * 0.78, pr * 0.78, null, "#ebe4d8", 4);
      c.save();
      c.beginPath();
      c.arc(px, py, pr * 0.78, 0, Math.PI * 2);
      c.clip();
      // so clean you can see who is looking at it
      g.mochi(HOST, b >= BIG ? "win" : "idle", px - 20, py + 150, 250, { alpha: 0.1 + 0.06 * seg(b, BIG, BIG + 1) });
      c.restore();
      c.beginPath();
      c.arc(px, py, pr * 0.88, Math.PI * 1.08, Math.PI * 1.4);
      g.paint(null, "rgba(255,255,255,0.95)", 7);
      // sparkles as it is polished
      for (let i = 0; i < 7; i++) {
        const at = 1 + i * 0.5;
        const p = frac((b - at) / 2.6);
        if (b >= at) glint(g, px + (rnd(i * 3.1) - 0.5) * pr * 1.4, py + (rnd(i * 4.7) - 0.5) * pr * 1.4, 14 + rnd(i) * 10, p);
      }
      // the crumb, until it is not
      const held = b >= 5.8;
      const carry = ease.inOut(seg(b, 5.9, 6.6));
      const [cx, cy] = held ? [lerp(CRUMB[0], 300, carry), lerp(CRUMB[1], 880, carry)] : CRUMB;
      if (b < 6.6) g.oval(cx, cy, 6, 5, "#c9844a", INK, 2);
      if (within(b, 4.6, 5.8)) {
        const p = frac((b - 4.6) * 0.9);
        g.oval(CRUMB[0], CRUMB[1], 14 + p * 22, 14 + p * 22, null, `rgba(232,84,95,${(0.8 * (1 - p)).toFixed(3)})`, 3);
      }
      // the paw: a cloth going round and round, then two claws for the crumb
      if (within(b, 0.3, 4.6)) {
        const inOut = ease.inOut(seg(b, 0.3, 0.9)) * (1 - ease.inOut(seg(b, 4, 4.6)));
        const a = -b * 1.8;
        const wx = lerp(W + 120, px + Math.cos(a) * 80, inOut);
        const wy = lerp(H + 120, py + Math.sin(a) * 60, inOut);
        paw(g, wx, wy, W + 160, H + 200, 38);
        g.at(wx - 8, wy - 18, { rot: a * 0.3 }, () => {
          g.rr(-46, -36, 92, 72, 14, "#bfe0f0", INK, 3.5);
          for (const k of [-16, 0, 16]) g.line(-40, k, 40, k, "rgba(90,140,180,0.4)", 3);
        });
      }
      if (within(b, 5.1, 6.8)) {
        const reach = ease.inOut(seg(b, 5.1, 5.8));
        const wx = held ? cx + 6 : lerp(W + 80, CRUMB[0] + 6, reach);
        const wy = held ? cy + 30 : lerp(H + 80, CRUMB[1] + 30, reach);
        paw(g, wx, wy, W + 120, H + 200, 30);
      }
    });
    eater(g, b, 5.9, 1.4, 880, { h: 700 });
    stepLabel(g, s, T.step4);
    whisper(g, s, T.final, 0.4, 4.4);
    whisper(g, s, T.crumb, 4.6, 6.4);
    whisper(g, s, T.munch, 6.6, 7.6, { y: 250, size: 22 });
    // the big moment: one glint, and the word
    glint(g, 390, 330, 60, seg(b, BIG - 0.2, BIG + 1.4));
    if (b >= BIG + 0.3) {
      const a = ease.out(seg(b, BIG + 0.3, BIG + 1.6));
      const lines = [T.satisfying];
      const px2 = g.fit(lines, 50, 380, 500);
      g.at(W / 2, 742 - a * 8, { alpha: a }, () => {
        g.rr(-220, -px2 * 0.9, 440, px2 * 1.8, px2 * 0.9, "rgba(28,20,16,0.42)", null, 0);
        g.text(T.satisfying, 0, 2, px2, { fill: "#fffaf2", weight: 500, max: 380 });
      });
    }
    whisper(g, s, T.made, 10.6);
  },
};

// ------------------------------------------------------------------ the sound: a pad, and one small noise at a time

const NOTES = {
  Fmaj7: ["F3", "A3", "C4", "E4"], Em7: ["E3", "G3", "B3", "D4"], Dm7: ["D3", "F3", "A3", "C4"], Cmaj7: ["C3", "E3", "G3", "B3"],
  Am7: ["A2", "C3", "E3", "G3"], G6: ["G2", "B2", "D3", "E3"],
};
const up = (name, n) => name.replace(/\d/, (d) => String(Number(d) + n));

/** A soft pad: one chord a bar of four beats, every note held right through, and now and then one high glassy note. */
function pad(beats, chords, { bells = [], v = 0.11 } = {}) {
  const voices = [];
  for (let bar = 0; bar * 4 < beats; bar++) {
    const tones = NOTES[chords[bar % chords.length]];
    const len = Math.min(4, beats - bar * 4) + 0.6;
    tones.forEach((name, i) => voices.push({ w: "soft", f: note(up(name, 1)), t: (bar * 4 + i * 0.04) * WRITTEN, d: len * WRITTEN, v, env: "soft" }));
    voices.push({ w: "soft", f: note(up(tones[0], -1)), t: bar * 4 * WRITTEN, d: len * WRITTEN, v: v * 1.6, env: "soft" });
  }
  for (const [at, name] of bells) voices.push({ w: "tri", f: note(name), t: at * WRITTEN, d: 1.6 * WRITTEN, v: 0.07 }, { w: "soft", f: note(up(name, 1)), t: at * WRITTEN, d: 1.2 * WRITTEN, v: 0.04, env: "soft" });
  return voices.filter((voice) => voice.t < beats * WRITTEN);
}

const MUSIC = {
  intro: () => pad(8, ["Fmaj7", "Em7"], { bells: [[4, "E6"], [6, "C6"]] }),
  slice: () => pad(11, ["Fmaj7", "Em7", "Dm7"], { bells: [[2.3, "A5"], [6.5, "G5"], [10, "E6"]] }),
  stack: () => pad(11, ["Dm7", "G6", "Cmaj7"], { bells: [[5, "D6"], [9.6, "B5"]] }),
  glaze: () => pad(11, ["Fmaj7", "Em7", "Am7"], { bells: [[2, "C6"], [6.2, "E6"]] }),
  plate: () => pad(13, ["Fmaj7", "Em7", "Dm7", "Cmaj7"], { bells: [[2, "A5"], [8.2, "G6"], [9.2, "E6"], [10.2, "C6"]] }),
  cta: (beats) => pad(beats, ["Fmaj7", "Cmaj7"], { bells: [[0.2, "C6"], [1.3, "E6"], [2.4, "G6"], [4, "C6"]], v: 0.13 }),
};

/** The knife meeting the board: a short dry tap and a small low knock. */
const tap = { voices: real([...tone("noise", 2600, 1900, 0.025, 0.55), { w: "tri", f: 190, f2: 140, t: 0, d: 0.06, v: 0.5 }]) };
/** Something soft landing on something soft. */
const flop = { voices: real([{ w: "noise", f: 700, f2: 300, t: 0, d: 0.09, v: 0.35, env: "soft" }, { w: "soft", f: 150, f2: 110, t: 0, d: 0.12, v: 0.5, env: "soft" }]) };
/** A long quiet pour. */
const pour = (seconds) => ({ voices: real([{ w: "noise", f: 520, f2: 380, t: 0, d: seconds, v: 0.12, env: "soft" }, { w: "noise", f: 1400, f2: 1100, t: 0, d: seconds, v: 0.04, env: "soft" }]) });
/** A cloth on a plate. */
const rub = { voices: real([{ w: "noise", f: 3200, f2: 2400, t: 0, d: 0.5, v: 0.12, env: "soft" }]) };
/** Something small, perfectly in place. */
const tick = { voices: real([{ w: "tri", f: note("E6"), t: 0, d: 0.18, v: 0.3 }, ...tone("noise", 5000, 5000, 0.015, 0.2)]) };
const munch = (at, v = 0.5) => [at, "munch", v];
const hush = (str) => ({ say: str, who: "host", slow: true });

const CUES = {
  intro: (T) => [[0.3, "shh", 0.3], [3.7, hush(T.today), 0.22], [6, tick, 0.6]],
  slice: (T) => [[0.5, hush(T.slice), 0.2], ...CUTS.map((at) => [at, tap, 0.8]), [4.7, hush(T.clean), 0.18], munch(EAT1 + 0.9), munch(EAT1 + 1.4), munch(EAT1 + 1.9, 0.4)],
  stack: (T) => [[0.2, hush(T.stack), 0.18], ...DROPS.map((at) => [at, flop, 0.8]), [4.8, tick, 0.5], [5.4, flop, 0.5], [6.3, pour(1.6), 0.8], munch(EAT2 + 0.9), munch(EAT2 + 1.4), munch(EAT2 + 1.9, 0.4)],
  glaze: (T) => [[0.4, hush(T.glaze), 0.18], [0.8, pour(3.6), 0.8], [5.8, tick, 0.4], munch(EAT3 + 0.9), munch(EAT3 + 1.4), munch(EAT3 + 1.9, 0.4)],
  plate: (T) => [[0.3, hush(T.final), 0.18], [1, rub, 0.8], [2.2, rub, 0.8], [3.4, rub, 0.8], [4.7, "huh", 0.25], [5.8, tick, 0.4], munch(6.7, 0.35), [BIG, "star", 0.4], [BIG + 0.4, hush(T.satisfying), 0.22]],
  cta: () => [[0.1, "evolved", 0.4], [1.3, "pon", 0.4], [2.4, "hello", 0.4]],
};

export const show = makeShow({
  id: "panda-asmr",
  host: HOST,
  text: TEXT,
  cast: [],
  scenes: [intro, slice, stack, glaze, plate, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("E4") },
  blink: 0,
  finish,
  bar: "#c9a07a",
  bpm: BPM,
});
