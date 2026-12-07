// "A Balloon in Love": a silent film from Balloon Pictures, a tragedy in one reel. Nobody speaks: the story is told
// by intertitle cards and by pantomime, to a lone piano, in sepia, with the scratches of a film that has been shown
// too often. Balloon Mochi falls for a cactus on the windowsill ("She was sharp."). She does nothing at all, ever,
// and the film treats her as a great actress. He courts her, thinks better of a hug at the last centimetre, sees
// off a villain with a pin (motive: unclear), and then, overjoyed, hugs her after all: "POP." After the
// intermission he is back with a sticking plaster, in bubble wrap. Love finds a way.
//   node scripts/make-show-video.mjs balloon-love ja
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, within, shaken, jolt, ctaScene, band, shifted, tone, makeShow } from "./trip.js";
import { seq } from "../sound.js";

const HERO = "balloon";
const VILLAIN = "rocket";
const PIANIST = "cuckoo";
const SILL = 688; // where everybody on the windowsill stands
const HER = 400; // where she stands. She does not move.
const CREAM = "#f4ead2";
const DARK = "#14100d";
const SERIF = "'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', Georgia, 'Times New Roman', serif";

const TEXT = {
  ja: {
    channel: "ききゅう めいがざ", presents: "ききゅう めいがざ ていきょう", title: "ふうせんの\nこい", sub: "ぜん1かんの ひげき",
    c1: "かれは まどべで\nかのじょを みた。", c2: "かのじょは\nとがっていた。", c3: "かのじょは つれなかった。\nサボテン だったので。", c4: "（かれは かんがえなおした。）", gap: "1センチ",
    c5: "だが そこへ\nあくとうが！", c6: "ぶきは：まちばり。\nどうきは：ふめい。", c7: "たすかった！\nしかし……", pop: "パン。", inter: "〜 きゅうけい 〜",
    c8: "あいは みちを\nみつける。", c9: "（その みちは\nプチプチ である。）", end: "おわり", harmed: "この えいがで ふうせんは\nきずついて いません。", one: "1こ いがい。",
    reel: "だい1かん", ctaLine: "にゅうじょう むりょう。われません", next: "じかい：ふうせんの けっこんしき？",
  },
  en: {
    channel: "Balloon Pictures", presents: "Balloon Pictures presents", title: "A BALLOON\nIN LOVE", sub: "A tragedy in one reel",
    c1: "He saw her\nacross the windowsill.", c2: "She was sharp.", c3: "She played hard to get.\nShe was a cactus.", c4: "(He reconsidered.)", gap: "1 cm",
    c5: "But a VILLAIN\nlurked.", c6: "His weapon: a pin.\nHis motive: unclear.", c7: "Saved!\nAnd yet...", pop: "POP.", inter: "~ Intermission ~",
    c8: "Love finds a way.", c9: "(The way is\nbubble wrap.)", end: "THE END", harmed: "No balloons were harmed\nin this picture.", one: "One was.",
    reel: "REEL 1", ctaLine: "Admission FREE. Nothing pops", next: "Next: A Balloon's Wedding?",
  },
};

// ------------------------------------------------------------------ the film itself

/** Film runs at twelve pictures a second or so, and a little too fast: time in steps of a fifth of a beat. */
const crank = (b) => Math.floor(b * 5 + 1e-6) / 5;
const frameOf = (s) => Math.floor(s.t * 12.5 + 1e-6);

/** Runs `draw` with the picture weaving in the gate, as worn sprocket holes let it. */
function gate(g, s, draw, extra = 0) {
  const f = frameOf(s);
  g.at((rnd(f * 1.3) - 0.5) * 3 + (rnd(f + 7) - 0.5) * extra, (rnd(f * 2.1 + 40) - 0.5) * 5 + (rnd(f + 90) - 0.5) * extra, {}, draw);
}

/** Letters as a title card has them. */
function serif(g, str, x, y, size, { fill = CREAM, max = 400, weight = 700, italic = false, leading = 1.5 } = {}) {
  const c = g.c;
  const lines = String(str).split("\n");
  const font = (px) => `${italic ? "italic " : ""}${weight} ${px}px ${SERIF}`;
  c.font = font(size);
  const widest = Math.max(1, ...lines.map((line) => c.measureText(line).width));
  const px = widest > max ? (size * max) / widest : size;
  c.font = font(px);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = fill;
  lines.forEach((line, i) => c.fillText(line, x, y + (i - (lines.length - 1) / 2) * px * leading));
}

/** Everything black but a round hole of radius r: how a film of the time opens and closes. */
function iris(g, x, y, r) {
  const c = g.c;
  c.save();
  c.fillStyle = "#0b0806";
  c.beginPath();
  c.rect(-20, -20, W + 40, H + 40);
  c.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2);
  c.fill("evenodd");
  c.restore();
}

/** A curl for the corner of a card. */
function flourish(g, x, y, dx, dy) {
  const c = g.c;
  c.save();
  c.translate(x, y);
  c.scale(dx, dy);
  c.strokeStyle = CREAM;
  c.lineWidth = 2.5;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(0, 54);
  c.bezierCurveTo(0, 14, 14, 0, 54, 0);
  c.stroke();
  c.beginPath();
  c.arc(20, 20, 9, 0, Math.PI * 1.5);
  c.stroke();
  c.fillStyle = CREAM;
  c.beginPath();
  c.arc(60, 0, 3.5, 0, Math.PI * 2);
  c.arc(0, 60, 3.5, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

/** A little diamond between two lines, to close a card with. */
function rule(g, y, half = 86) {
  g.line(W / 2 - half, y, W / 2 - 14, y, CREAM, 2);
  g.line(W / 2 + 14, y, W / 2 + half, y, CREAM, 2);
  g.path([[W / 2, y - 7], [W / 2 + 8, y], [W / 2, y + 7], [W / 2 - 8, y]]);
  g.paint(CREAM, null, 0);
}

/** The frame of an intertitle card: black, a double border, a curl in every corner, the studio's mark at the foot. */
function cardFrame(g, s, { mark = "idle", scene = 0 } = {}) {
  g.fill(DARK);
  g.rr(34, 168, W - 68, 650, 6, null, CREAM, 3);
  g.rr(46, 180, W - 92, 626, 3, null, "rgba(244,234,210,0.55)", 1.5);
  for (const [x, y, dx, dy] of [[58, 192, 1, 1], [W - 58, 192, -1, 1], [58, 794, 1, -1], [W - 58, 794, -1, -1]]) flourish(g, x, y, dx, dy);
  if (mark) g.mochi(HERO, mark, W / 2, 752, 52, { rot: mark === "down" ? 0.2 : 0 });
  if (scene) serif(g, `${s.T.reel} ・ ${scene}`, W / 2, 776, 15, { fill: "rgba(244,234,210,0.7)", weight: 400 });
}

/** An intertitle card. `k` is beats since it came up. */
function card(g, s, str, { size = 42, scene = 0, mark = "idle", italic = false, y = 480 } = {}) {
  gate(g, s, () => {
    cardFrame(g, s, { mark, scene });
    rule(g, 250);
    serif(g, str, W / 2, y, size, { max: 400, italic });
    rule(g, 706);
  });
}

/** What the years have done to the print: brown, dark at the edges, flickering, scratched and speckled. */
function finish(g, s, scene) {
  if (scene.id === "cta") return;
  const c = g.c;
  const f = frameOf(s);
  g.grade("sepia");
  g.flash(0.03 + 0.07 * rnd(f * 1.7), "#1a120a");
  if (rnd(f * 0.37) < 0.06) g.flash(0.12, "#fff3d6");
  c.save();
  c.fillStyle = "rgba(20,12,6,0.13)";
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    c.rect(0, 0, W, H);
    c.roundRect(i * 12 - 6, i * 14 - 6, W - i * 24 + 12, H - i * 28 + 12, 60 + i * 30);
    c.fill("evenodd");
  }
  c.restore();
  // one scratch that stays a while and wanders, and others that come for a frame
  const stay = Math.floor(s.t / 3.1);
  if (rnd(stay + 3) < 0.7) g.line(60 + rnd(stay) * 420 + Math.sin(s.t * 5) * 3, 0, 60 + rnd(stay) * 420 + Math.sin(s.t * 5 + 1) * 3, H, "rgba(255,246,224,0.22)", 1.5);
  for (let i = 0; i < 3; i++) {
    if (rnd(f * 3.3 + i * 11) > 0.3) continue;
    const x = rnd(f * 1.9 + i * 5) * W;
    const y = rnd(f * 0.7 + i) * H * 0.6;
    g.line(x, y, x + (rnd(f + i) - 0.5) * 8, y + 120 + rnd(f * 2 + i) * 300, "rgba(255,246,224,0.32)", 1.2);
  }
  for (let i = 0; i < 7; i++) {
    const r = 1 + rnd(f * 5.1 + i * 3) * 3.4;
    g.oval(rnd(f * 2.7 + i * 13) * W, rnd(f * 4.3 + i * 17) * H, r, r * (0.6 + rnd(f + i) * 0.8), i % 3 ? "rgba(20,12,6,0.55)" : "rgba(255,246,224,0.5)", null, 0);
  }
  if (rnd(f * 0.53 + 2) < 0.08) {
    // a hair in the gate
    const x = 40 + rnd(f) * 460;
    const y = 200 + rnd(f + 5) * 500;
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x + 30, y - 20, x + 10, y + 40, x + 46, y + 30);
    g.paint(null, "rgba(20,12,6,0.6)", 1.6);
  }
}

// ------------------------------------------------------------------ props and costumes

/** Our leading lady, in her pot, on (x, y). She wears a bow. That is all the acting she does. */
function cactus(g, x, y) {
  const c = g.c;
  g.path([[x - 46, y - 62], [x + 46, y - 62], [x + 36, y], [x - 36, y]]);
  g.paint("#d98a5c", INK, 4);
  g.rr(x - 52, y - 76, 104, 20, 6, "#e59a6a", INK, 4);
  for (const side of [-1, 1]) {
    // an arm on each side, one a little higher
    const ay = y - (side < 0 ? 138 : 162);
    c.beginPath();
    c.moveTo(x + side * 20, ay + 22);
    c.lineTo(x + side * 52, ay + 22);
    c.lineTo(x + side * 52, ay - 26);
    g.paint(null, INK, 30);
    c.beginPath();
    c.moveTo(x + side * 20, ay + 22);
    c.lineTo(x + side * 52, ay + 22);
    c.lineTo(x + side * 52, ay - 26);
    g.paint(null, "#6fb57c", 22);
  }
  g.rr(x - 30, y - 238, 60, 166, 30, "#6fb57c", INK, 4);
  for (let i = 0; i < 4; i++) g.line(x - 15 + i * 10, y - 222 + (i % 2) * 6, x - 15 + i * 10, y - 84, "rgba(40,90,60,0.35)", 2.5);
  // the spines
  for (let i = 0; i < 7; i++) {
    const sy = y - 222 + i * 22;
    g.line(x - 30, sy, x - 40, sy - 5, "#fffdf6", 2.5);
    g.line(x + 30, sy + 8, x + 40, sy + 3, "#fffdf6", 2.5);
  }
  for (const [sx, sy, dx] of [[-52, -164, -9], [-66, -128, -9], [52, -188, 9], [66, -150, 9], [-52, -112, 0], [52, -136, 0]]) g.line(x + sx, y + sy, x + sx + dx, y + sy - (dx ? 4 : 10), "#fffdf6", 2.5);
  // the bow
  for (const side of [-1, 1]) {
    g.path([[x, y - 240], [x + side * 34, y - 262], [x + side * 34, y - 222]]);
    g.paint("#ff9bb0", INK, 3.5);
  }
  g.oval(x, y - 240, 9, 9, "#ff6b8b", INK, 3.5);
}

/** The room: striped paper, a tall window with its curtains, and the windowsill it all happens on. */
function parlour(g, s) {
  const c = g.c;
  g.fill("#e6d6b0");
  c.fillStyle = "rgba(150,110,70,0.16)";
  for (let x = 8; x < W; x += 52) c.fillRect(x, 0, 22, 700);
  g.rr(84, 196, 372, 500, 10, "#cfe6f2", INK, 6);
  g.puff(190 + Math.sin(s.t * 0.4) * 10, 300, 30, 0.9);
  g.puff(360 - Math.sin(s.t * 0.3) * 12, 386, 24, 0.9);
  g.line(270, 196, 270, 692, INK, 5);
  g.line(84, 436, 456, 436, INK, 5);
  for (const side of [-1, 1]) {
    const x = W / 2 + side * 186;
    g.path([[x + side * 40, 182], [x - side * 62, 182], [x - side * 30, 420], [x - side * 50, 694], [x + side * 40, 694]]);
    g.paint("#b5504a", INK, 4);
    g.line(x - side * 4, 190, x + side * 2, 690, "rgba(60,20,20,0.25)", 3);
    g.rr(x - side * 44 - 12, 404, 24, 22, 8, "#f2b632", INK, 3);
  }
  g.rr(44, 166, 452, 22, 10, "#8a5a3c", INK, 4);
  c.fillStyle = "#9a7450";
  c.fillRect(0, SILL + 26, W, H - SILL - 26);
  for (let i = 0; i < 3; i++) g.rr(22 + i * 172, SILL + 56, 152, 220, 8, null, "rgba(60,36,24,0.35)", 3);
  g.rr(12, SILL - 2, W - 24, 30, 6, "#f3e8d2", INK, 5);
}

/** The picture house's pianist, down in the corner with his back to us, keeping up as best he can. */
function pianist(g, s, speed = 1) {
  const b = s.t / 0.4;
  g.rr(300, 806, 220, 170, 8, "#3a2a22", INK, 5);
  g.rr(312, 792, 196, 20, 6, "#4a362c", INK, 4);
  g.rr(376, 760, 64, 40, 3, "#fffdf6", INK, 3);
  for (let i = 0; i < 3; i++) g.line(384, 770 + i * 9, 432, 770 + i * 9, "rgba(90,58,44,0.5)", 2);
  g.rr(310, 852, 200, 20, 3, "#fffdf6", INK, 3.5);
  for (let i = 1; i < 12; i++) g.line(310 + i * 16.6, 852, 310 + i * 16.6, 872, "rgba(90,58,44,0.6)", 2);
  const sway = Math.sin(b * Math.PI * speed) * 0.09;
  g.mochi(PIANIST, "back-idle", 410 + sway * 60, 1010 - hop(b * speed) * 8, 150, { rot: sway });
}

/** A bunch of flowers held out at (x, y). `droop` 0…1: how far it has given up. */
function bouquet(g, x, y, droop = 0) {
  g.at(x, y, { rot: -0.5 + droop * 0.3 }, () => {
    g.path([[-14, 0], [14, 0], [5, 46], [-5, 46]]);
    g.paint("#fffdf6", INK, 3);
    [[-20, "#ff8fa3"], [0, "#ffd23f"], [20, "#b79cff"]].forEach(([dx, fill], i) => {
      const bend = droop * (1.5 + i * 0.25) * (dx < 0 ? -1 : 1) + dx * 0.012;
      g.at(dx * 0.4, 0, { rot: bend }, () => {
        g.line(0, 0, 0, -44, "#4f9a5f", 4);
        for (let p = 0; p < 5; p++) g.oval(Math.cos((p / 5) * Math.PI * 2) * 10, -52 + Math.sin((p / 5) * Math.PI * 2) * 10, 8, 8, fill, INK, 2.5);
        g.oval(0, -52, 6, 6, "#fff3a8", INK, 2.5);
      });
    });
  });
}

/** A pin as tall as a mochi's arm, its point at (x, y). */
function pin(g, x, y, rot = 0, scale = 1) {
  g.at(x, y, { rot, scale }, () => {
    g.line(0, 0, 0, -84, "#dfe6ee", 5);
    g.line(0, 0, 0, -84, INK, 1.5);
    g.oval(0, -92, 12, 12, "#e23d4b", INK, 3.5);
    g.oval(-4, -96, 3, 3, "#fff", null, 0);
  });
}

/** A top hat with its brim on (x, y). */
function topHat(g, x, y, scale = 1, rot = 0) {
  g.at(x, y, { scale, rot }, () => {
    g.rr(-30, -72, 60, 70, 5, "#2e2a33", INK, 4);
    g.rr(-30, -24, 60, 10, 0, "#8a2f3a", null, 0);
    g.rr(-48, -8, 96, 13, 6, "#2e2a33", INK, 4);
  });
}

/** What a villain wears: a moustache to twirl (`twirl` turns its tips), and a top hat while he keeps it. */
const dastardly = (twirl = 0, hat = true) => (g, { mid, head, back }) => {
  const c = g.c;
  if (hat) topHat(g, mid, head.brim - 14, 1, -0.06);
  if (back) return;
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(mid, head.eyes + 12);
    c.bezierCurveTo(mid + side * 14, head.eyes + 24, mid + side * 34, head.eyes + 22, mid + side * 46, head.eyes + 12 - twirl * 8);
    g.paint(null, "#2e2a33", 7);
    c.beginPath();
    c.arc(mid + side * 44, head.eyes + 7 - twirl * 8, 5, 0, Math.PI * 1.6);
    g.paint(null, "#2e2a33", 5);
  }
};

/** What a balloon wears once it has learned: bubble wrap round the middle, and a sticking plaster where it hurt. */
const wrapped = (g, { mid, top, back }) => {
  g.rr(mid - 72, top + 84, 144, 96, 30, "rgba(214,238,255,0.6)", "#fffdf6", 3.5);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) g.oval(mid - 56 + i * 22 + (row % 2) * 8, top + 100 + row * 22, 7.5, 7.5, "rgba(255,255,255,0.55)", "rgba(120,160,200,0.8)", 1.5);
  if (back) return;
  g.at(mid + 34, top + 30, { rot: 0.6 }, () => {
    g.rr(-22, -8, 44, 16, 7, "#f2c9a0", INK, 2.5);
    g.rr(-7, -8, 14, 16, 0, "#fff3e0", INK, 2);
  });
};

/** Little hearts going from him to her. */
function hearts(g, k, from, { count = 5, to = HER - 30, y = 500 } = {}) {
  for (let i = 0; i < count; i++) {
    const p = frac(k * 0.42 + i / count);
    g.heart(lerp(from, to, p), y - Math.sin(p * Math.PI) * 110 - (i % 2) * 26, 15, i % 2 ? "#ff9bb0" : "#ff6b8b", Math.sin(p * Math.PI) * 1.2);
  }
}

/** The hero, standing (floating, a little) on the sill. */
function hero(g, k, x, pose = "idle", how = {}) {
  g.mochi(HERO, pose, x, SILL - 4 - Math.abs(Math.sin(k * 2.2)) * 7, 200, how);
}

// ------------------------------------------------------------------ the scenes

const leader = {
  id: "leader", beats: 6, chips: false,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    if (b < 4.5) {
      const n = 3 - Math.floor(b / 1.5);
      const p = frac(b / 1.5);
      gate(g, s, () => {
        g.fill("#cfc2a2");
        c.fillStyle = "rgba(60,40,26,0.2)";
        c.beginPath();
        c.moveTo(W / 2, H / 2);
        c.arc(W / 2, H / 2, 620, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
        c.closePath();
        c.fill();
        g.line(0, H / 2, W, H / 2, INK, 3);
        g.line(W / 2, 0, W / 2, H, INK, 3);
        g.oval(W / 2, H / 2, 196, 196, null, INK, 6);
        g.oval(W / 2, H / 2, 168, 168, null, INK, 3);
        serif(g, String(n), W / 2, H / 2 + 8, 250, { fill: INK, weight: 900 });
        serif(g, T.reel, 96, 150, 20, { fill: INK, max: 150 });
        serif(g, "PICTURE START", W / 2, 806, 18, { fill: INK, weight: 400 });
      }, 5);
      if (p < 0.08) g.flash(0.5, "#fff");
      return;
    }
    // the studio's mark
    const k = b - 4.5;
    gate(g, s, () => {
      g.fill(DARK);
      g.oval(W / 2, 440, 150, 150, null, CREAM, 3);
      g.oval(W / 2, 440, 138, 138, null, "rgba(244,234,210,0.5)", 1.5);
      g.mochi(HERO, "win", W / 2, lerp(640, 530, ease.out(seg(k, 0, 1))), 190, {});
      serif(g, T.channel, W / 2, 650, 40, { max: 400 });
      rule(g, 706);
    });
  },
};

const title = {
  id: "title", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    gate(g, s, () => {
      cardFrame(g, s, { mark: null });
      serif(g, T.presents, W / 2, 262, 22, { weight: 400, max: 380 });
      rule(g, 300);
      serif(g, T.title, W / 2, 462, s.lang === "ja" ? 84 : 64, { weight: 900, max: 400, leading: 1.25 });
      g.heart(W / 2, 600, 15, "#ff6b8b", 1 + 0.12 * hop(b));
      serif(g, T.sub, W / 2, 652, 24, { italic: true, weight: 400, max: 380 });
      rule(g, 706);
      g.mochi(HERO, "idle", W / 2 - 56, 782, 52, {});
      g.at(W / 2 + 56, 782, { scale: 0.26 }, () => cactus(g, 0, 0));
    });
    iris(g, W / 2, 470, lerp(0, 660, ease.inOut(seg(b, 0, 1.8))));
  },
};

const meet = {
  id: "meet", beats: 16,
  draw(g, s) {
    const { b, T } = s;
    if (b < 3.5) return card(g, s, T.c1, { scene: 1 });
    if (b >= 12) return card(g, s, T.c2, { scene: 2, size: 50 });
    const k = crank(b - 3.5);
    const seen = k >= 2.2;
    gate(g, s, () => {
      parlour(g, s);
      pianist(g, s, 0.5);
      cactus(g, HER, SILL);
      if (seen) for (let i = 0; i < 5; i++) g.star(HER + [-86, 78, -64, 92, 0][i], SILL - [210, 250, 80, 120, 300][i], 13, "#fff3a8", { rot: k + i, scale: 0.5 + 0.5 * hop(k * 1.5, i * 0.3) });
      const x = lerp(-90, 150, ease.out(seg(k, 0, 1.6))) + (k >= 4.5 ? 14 : 0);
      hero(g, k, x, !seen ? "idle" : k < 3 ? "hurt" : "win", { rot: k >= 4.5 ? 0.12 : 0, sy: seen && k < 2.6 ? 1.12 : 1 });
      if (within(k, 2.2, 3.2)) serif(g, "!", x + 6, SILL - 250, 70, { fill: INK, weight: 900 });
      if (k >= 3.2) hearts(g, k - 3.2, x + 50);
      g.heart(W / 2 + 6, 360, 58, "#ff6b8b", pop(k, 4.6, 0.4) * (1 + 0.1 * hop(k * 2)));
    });
    iris(g, 270, 520, lerp(0, 700, ease.inOut(seg(b, 3.5, 4.6))));
  },
};

const NOTES = [0.4, 1.1, 1.8, 2.5, 3.2, 3.9]; // when each note of the serenade sets off

const court = {
  id: "court", beats: 20,
  draw(g, s) {
    const { b, T } = s;
    if (b >= 14) return card(g, s, T.c3, { scene: 3, size: 36 });
    const k = crank(b);
    gate(g, s, () => {
      parlour(g, s);
      pianist(g, s, b < 6 ? 1 : 0.5);
      cactus(g, HER, SILL);
      if (b < 6) {
        // flowers: fetched, offered, ignored
        const x = k < 1.4 ? lerp(150, -110, ease.in(seg(k, 0.3, 1))) : lerp(-110, 196, ease.out(seg(k, 1.4, 2.4)));
        const droop = ease.out(seg(k, 4.4, 5));
        const reach = ease.out(seg(k, 3, 3.3)) * 44;
        hero(g, k, x, k < 3 ? "win" : droop > 0 ? "hurt" : "idle", { rot: reach * 0.003 });
        if (k >= 1.4) bouquet(g, x + 74 + reach, SILL - 96 + droop * 10, droop);
        if (droop > 0) for (let i = 0; i < 4; i++) {
          const p = seg(k, 4.5 + i * 0.12, 5.6 + i * 0.12);
          if (p > 0 && p < 1) g.oval(x + 96 + reach + i * 9 - 14, SILL - 130 + p * 124, 6, 5, ["#ff8fa3", "#ffd23f", "#b79cff", "#ff8fa3"][i], INK, 2);
        }
        if (within(k, 3.5, 4.4)) serif(g, "…", HER, SILL - 300, 50, { fill: INK, weight: 900 });
        return;
      }
      // a serenade: every note gets as far as her, and no further
      const q = k - 6;
      const done = q >= 5.4;
      hero(g, q, 150, done ? (q >= 6.6 ? "down" : "hurt") : "attack", done ? { rot: q >= 6.6 ? -0.1 : 0 } : { sy: 1 + 0.07 * hop(q * 2), sx: 1 - 0.04 * hop(q * 2), rot: -0.08 });
      NOTES.forEach((at, i) => {
        const p = seg(q, at, at + 1.3);
        if (p <= 0) return;
        const fall = ease.in(seg(q, at + 1.3, at + 1.9));
        const x = lerp(214, HER - 62, p) - (p >= 1 ? 6 + (i % 3) * 16 : 0);
        const y = lerp(SILL - 150 - Math.sin(p * Math.PI * 2) * 22 - (i % 2) * 34, SILL - 16 - Math.floor(i / 3) * 16, fall);
        g.at(x, y, { rot: fall * (i % 2 ? 1.4 : -1.2) }, () => serif(g, i % 2 ? "♪" : "♫", 0, 0, 40, { fill: INK, weight: 900 }));
      });
      if (within(q, 4.9, 6.4)) serif(g, "…", HER, SILL - 300, 50, { fill: INK, weight: 900 });
    });
  },
};

const STOP = 4.6; // the beat on which the film stops, a centimetre short

const hug = {
  id: "hug", beats: 12,
  draw(g, s) {
    const { b, T } = s;
    if (b >= 7.5) return card(g, s, T.c4, { scene: 4, size: 34, italic: true });
    const frozen = b >= STOP;
    const k = Math.min(crank(b), STOP);
    const draw = () => {
      parlour(g, { ...s, t: frozen ? s.t - (b - STOP) * 0.4 : s.t });
      pianist(g, frozen ? { ...s, t: s.t - (b - STOP) * 0.4 } : s, 1);
      cactus(g, HER, SILL);
      const x = k < 1.2 ? 150 : k < 2.4 ? lerp(150, 84, ease.out(seg(k, 1.2, 2.4))) : lerp(84, 244, ease.in(seg(k, 2.4, STOP)));
      hero(g, k, x, k < 2.4 ? "win" : "attack", { sy: k < 1.2 ? 1 + 0.12 * ease.out(seg(k, 0.2, 1)) : 1, rot: k >= 2.4 ? 0.08 : k >= 1.2 ? -0.1 : 0 });
      if (within(k, 2.4, STOP)) for (let i = 0; i < 3; i++) g.puff(x - 80 - i * 34, SILL - 14, 16 - i * 4, 0.8 - i * 0.2);
    };
    if (frozen) draw();
    else gate(g, s, draw);
    if (!frozen) return;
    // the film has stopped. Nothing moves but what the picture house adds.
    const q = b - STOP;
    g.star(HER - 66, SILL - 150, 20, "#fffdf6", { rot: q * 2, scale: pop(q, 0.2, 0.3) * (0.7 + 0.3 * hop(q * 2)) });
    const drip = SILL - 236 + ease.in(seg(q, 1.2, 2.6)) * 60;
    g.at(210, drip, { scale: pop(q, 0.5, 0.3) }, () => {
      g.path([[0, -16], [10, 4], [0, 13], [-10, 4]]);
      g.paint("#8fd3ff", INK, 3);
    });
    const show = pop(q, 0.9, 0.3);
    if (show > 0) {
      g.line(322, 400, 322, 500, INK, 3);
      g.line(332, 400, 332, 500, INK, 3);
      g.line(268, 414, 316, 414, INK, 3);
      g.path([[322, 414], [310, 407], [310, 421]]);
      g.paint(INK, null, 0);
      g.line(338, 414, 386, 414, INK, 3);
      g.path([[332, 414], [344, 407], [344, 421]]);
      g.paint(INK, null, 0);
      g.at(327, 362, { scale: show }, () => {
        g.rr(-56, -24, 112, 48, 8, "#fffdf6", INK, 3.5);
        serif(g, T.gap, 0, 1, 26, { fill: INK, weight: 900, max: 96 });
      });
    }
  },
};

const villain = {
  id: "villain", beats: 16,
  draw(g, s) {
    const { b, T } = s;
    if (b < 3.5) return card(g, s, T.c5, { scene: 5, size: 46 });
    if (b >= 10.5) return card(g, s, T.c6, { scene: 6, size: 38 });
    const k = crank(b - 3.5);
    const laugh = k >= 5.4;
    shaken(g, jolt(b, 8.4, 14), Math.floor(s.t * 30), () => gate(g, s, () => {
      g.rays(W / 2, 560, { a: "#5a4a6e", b: "#3f3352", turn: -s.t * 0.3, count: 14 });
      g.c.fillStyle = "rgba(20,12,24,0.35)";
      g.c.fillRect(0, 880, W, 80);
      const x = lerp(700, 290, ease.out(seg(k, 0, 1.2)));
      const look = within(k, 1.2, 2.4) && frac(k / 0.8) < 0.5;
      const twirl = within(k, 2.2, 4.6) ? Math.sin(k * Math.PI * 2.5) : laugh ? 1 : 0;
      g.mochi(VILLAIN, laugh ? "win" : "idle", x, 930 - (laugh ? hop(k * 2) * 18 : 0), 450, { flip: look, rot: laugh ? Math.sin(k * Math.PI * 4) * 0.05 : 0, wear: dastardly(twirl) });
      // the pin: produced, admired
      const up = ease.back(seg(k, 4.4, 5));
      if (k >= 4.5) {
        pin(g, 96, lerp(1100, 610, up), -0.2 + Math.sin(k * 3) * 0.05, 2.1);
        g.star(96 - 30, 610 - 196, 26, "#fffdf6", { rot: k * 2, scale: pop(k, 4.9, 0.3) * (0.6 + 0.4 * hop(k * 2)) });
      }
    }));
    if (within(b, 8.4, 9)) g.flash(0.5 * (1 - seg(b, 8.4, 9)));
  },
};

const TRIP = 10; // the beat on which he falls over
const lapAt = (k) => 0.9 * k + 0.2 * k * k; // round and round, faster and faster
/** Where somebody running round the pot is: x, how far to the front (-1…1), and the pose for it. */
function lap(a) {
  const depth = Math.sin(a);
  return { x: W / 2 + Math.cos(a) * 196, y: SILL + depth * 16, h: 170 * (1 + depth * 0.1), depth };
}

const chase = {
  id: "chase", beats: 20,
  draw(g, s) {
    const { b } = s;
    const k = crank(b);
    const c = g.c;
    shaken(g, jolt(b, TRIP, 18), Math.floor(s.t * 30), () => gate(g, s, () => {
      parlour(g, s);
      pianist(g, s, b < TRIP ? 2 : b < 12 ? 0 : 1);
      const running = k < TRIP;
      const he = lap(lapAt(Math.min(k, TRIP)));
      const him = lap(lapAt(Math.min(k, TRIP)) - 1.05);
      // after the fall
      const q = k - TRIP;
      const fled = ease.in(seg(q, 3.5, 6));
      const vx = running ? him.x : lerp(him.x, 420, ease.out(seg(q, 0, 0.8))) + fled * 300;
      const hx = running ? he.x : lerp(he.x, 124, ease.out(seg(q, 0.2, 1.4)));
      const drawHero = () => {
        if (running) return g.mochi(HERO, he.depth < 0 ? "back-idle" : "hurt", he.x, he.y - hop(k * 2.5) * 16, he.h, { rot: he.depth < 0 ? -0.1 : 0.1 });
        g.mochi(HERO, q < 3.5 ? "idle" : "win", hx, SILL - 4 - (q >= 3.5 ? hop(q) * 34 : 0), 200, q >= 3.5 ? { rot: Math.sin(q * Math.PI) * 0.12 } : {});
      };
      const drawVillain = () => {
        if (running) {
          g.mochi(VILLAIN, him.depth < 0 ? "back-attack" : "attack", him.x, him.y - hop(k * 2.5, 0.5) * 16, him.h, { rot: him.depth < 0 ? -0.12 : 0.12, wear: dastardly(1) });
          pin(g, him.x + (him.depth < 0 ? -1 : 1) * 62, him.y - 70, him.depth < 0 ? -1.2 : 1.2, 0.9);
          return;
        }
        const up = q >= 2.2;
        g.mochi(VILLAIN, up ? "hurt" : "down", vx, SILL - (fled > 0 ? hop(q * 2) * 30 : 0), 190, { rot: up ? 0 : lerp(1.6, 0, ease.out(seg(q, 0, 0.7))) * 0.4, wear: dastardly(0, false) });
        if (within(q, 2.4, 3.6)) serif(g, "!?", vx + 10, SILL - 232, 46, { fill: INK, weight: 900 });
      };
      const order = running && he.depth < him.depth ? [drawHero, drawVillain] : [drawVillain, drawHero];
      const behind = running ? order.filter((_, i) => (i ? Math.max(he.depth, him.depth) : Math.min(he.depth, him.depth)) < 0) : [];
      behind.forEach((draw) => draw());
      cactus(g, W / 2, SILL);
      order.filter((draw) => !behind.includes(draw)).forEach((draw) => draw());
      if (running) for (let i = 0; i < 4; i++) {
        const trail = lap(lapAt(k) - 1.6 - i * 0.5);
        if (trail.depth > 0) g.puff(trail.x, SILL - 12, 18 - i * 3, 0.7 - i * 0.14);
      }
      if (!running) {
        g.star(him.x, SILL - 40, 44, "#fff3a8", { scale: q < 0.8 ? lerp(0.6, 1.6, q / 0.8) * (1 - q / 0.8) : 0, rot: q * 3 });
        // the pin leaves him, turns over three times, and stays in the wall, where it can hurt nobody
        const p = seg(q, 0, 1.6);
        const stuck = p >= 1;
        const px = lerp(him.x + 40, 334, p);
        const py = lerp(SILL - 110, 132, p) - Math.sin(p * Math.PI) * 150;
        pin(g, px, py, stuck ? Math.PI + 0.3 + Math.sin(q * 14) * 0.25 * (1 - seg(q, 1.6, 2.8)) : p * 19, 0.9);
        if (stuck) g.star(px + 26, py + 76, 12, "#fffdf6", { rot: q, scale: 0.6 + 0.4 * hop(q * 1.5) });
        // his hat, which has had enough of him too
        const chase2 = seg(q, 3.9, 6.6);
        const hatX = lerp(vx - 64, 306, seg(q, 0.1, 1)) + (q >= 3.9 ? ease.in(chase2) * 380 : 0);
        const hatY = q < 1 ? SILL - Math.sin(seg(q, 0.1, 1) * Math.PI) * 90 : SILL - (q >= 3 ? hop(q * 2, 0.5) * (q >= 3.9 ? 46 : 12) : 0);
        topHat(g, hatX, hatY, 0.95, q < 1 ? seg(q, 0.1, 1) * 6.28 : q >= 3 ? Math.sin(q * Math.PI * 2) * 0.2 : 0);
        if (q >= 6.2) hearts(g, q - 6.2, hx + 60, { to: W / 2 - 40, count: 4 });
      }
    }));
    if (within(b, TRIP, TRIP + 0.5)) g.flash(0.6 * (1 - seg(b, TRIP, TRIP + 0.5)));
    c.globalAlpha = 1;
  },
};

const BANG = 8; // the beat of the card that says it

const popped = {
  id: "pop", beats: 18,
  draw(g, s) {
    const { b, T } = s;
    if (b < 3.5) return card(g, s, T.c7, { scene: 7, size: 48 });
    if (b >= 13) return card(g, s, T.inter, { scene: 0, mark: "down", size: 34, italic: true, y: 470 });
    if (b >= BANG) {
      const q = b - BANG;
      shaken(g, jolt(b, BANG, 30, 1.2), Math.floor(s.t * 30), () => gate(g, s, () => {
        cardFrame(g, s, { mark: null, scene: 8 });
        serif(g, T.pop, W / 2, 480, 150 * (q < 0.5 ? lerp(1.5, 1, ease.out(q / 0.5)) : 1), { weight: 900, max: 430 });
        // what is left of him goes round the card once or twice and is gone
        const p = seg(q, 0.7, 3.6);
        if (p > 0 && p < 1) {
          const trail = (d) => [W / 2 + Math.cos((p - d) * 15) * lerp(210, 30, p - d), 480 + Math.sin((p - d) * 15) * lerp(280, 40, p - d)];
          for (let i = 1; i < 7; i++) {
            const [tx, ty] = trail(i * 0.012);
            g.oval(tx, ty, 5 - i * 0.6, 5 - i * 0.6, "rgba(244,234,210,0.5)", null, 0);
          }
          const [x, y] = trail(0);
          g.mochi(HERO, "hurt", x, y + lerp(46, 12, p), lerp(96, 22, p), { rot: p * 26 });
        }
      }, 4));
      if (q < 0.4) g.flash(0.9 * (1 - q / 0.4));
      return;
    }
    const k = crank(b - 3.5);
    gate(g, s, () => {
      parlour(g, s);
      pianist(g, s, 1.5);
      cactus(g, HER, SILL);
      // pure joy, then a run-up, then no second thoughts at all
      const x = k < 1.8 ? 124 : k < 2.6 ? lerp(124, 70, ease.out(seg(k, 1.8, 2.6))) : lerp(70, 318, ease.in(seg(k, 2.6, 4.4)));
      g.mochi(HERO, k < 2.6 ? "win" : "attack", x, SILL - 4 - (k < 1.8 ? hop(k * 1.2) * 60 : 0), 200, { rot: k >= 2.6 ? 0.18 : Math.sin(k * Math.PI * 1.2) * 0.14 });
      hearts(g, k, x + 50, { count: 6 });
      if (k >= 2.6) for (let i = 0; i < 3; i++) g.puff(x - 80 - i * 34, SILL - 14, 16 - i * 4, 0.8 - i * 0.2);
    });
  },
};

const HUG = 5; // beats into the last shot

const way = {
  id: "way", beats: 24,
  draw(g, s) {
    const { b, T } = s;
    if (b < 4) return card(g, s, T.c8, { scene: 9, size: 46 });
    if (within(b, 13, 17.5)) return card(g, s, T.c9, { scene: 10, size: 38, italic: true });
    if (b >= 21.5) {
      g.fill("#0b0806");
      serif(g, T.harmed, W / 2, 440, 24, { weight: 400, max: 420, fill: `rgba(244,234,210,${ease.out(seg(b, 21.6, 22)).toFixed(2)})` });
      serif(g, T.one, W / 2, 540, 30, { italic: true, max: 420, fill: `rgba(244,234,210,${ease.out(seg(b, 22.6, 22.9)).toFixed(2)})` });
      return;
    }
    if (b >= 17.5) {
      gate(g, s, () => {
        cardFrame(g, s, { mark: null });
        rule(g, 330, 120);
        serif(g, T.end, W / 2, 470, s.lang === "ja" ? 96 : 78, { weight: 900, max: 400 });
        rule(g, 610, 120);
        g.mochi(HERO, "win", W / 2 - 50, 760, 70, { wear: wrapped });
        g.at(W / 2 + 54, 760, { scale: 0.32 }, () => cactus(g, 0, 0));
        g.heart(W / 2 + 2, 690, 13, "#ff6b8b", 1 + 0.12 * hop(b));
      });
      iris(g, W / 2, 470, lerp(700, 0, ease.inOut(seg(b, 19.9, 21.3))));
      return;
    }
    const k = crank(b - 4);
    const held = k >= HUG;
    gate(g, s, () => {
      parlour(g, s);
      pianist(g, s, 0.5);
      cactus(g, HER, SILL);
      const x = k < 2 ? lerp(-110, 150, seg(k, 0, 2)) : k < 3 ? 150 : lerp(150, 306, ease.inOut(seg(k, 3, HUG)));
      const waddle = k < 2 || within(k, 3, HUG) ? Math.sin(k * Math.PI * 2) * 0.1 : 0;
      g.mochi(HERO, within(k, 2, 3) || held ? "win" : "idle", x, SILL - 4, 200, { rot: waddle + (held ? 0.12 : 0), sx: held ? 0.94 + 0.03 * hop(k) : 1, wear: wrapped });
      if (within(k, 2, 3.2)) for (let i = 0; i < 4; i++) g.star(150 + [-90, 84, -70, 96][i], SILL - [200, 230, 70, 110][i], 13, "#fff3a8", { rot: k + i, scale: 0.5 + 0.5 * hop(k * 2, i * 0.3) });
      if (held) {
        // the bubbles go, one by one. He does not.
        [0, 0.4, 0.8, 1.6, 2.6].forEach((at, i) => {
          const p = seg(k, HUG + at, HUG + at + 0.5);
          if (p > 0 && p < 1) g.star(352 + (i % 2) * 12, SILL - 60 - i * 22, 15, "#fffdf6", { scale: lerp(0.5, 1.3, p) * (1 - p * 0.5), rot: i });
        });
        for (let i = 0; i < 7; i++) {
          const p = frac((k - HUG) * 0.3 + i / 7);
          g.heart(250 + rnd(i + 3) * 190, SILL - 180 - p * 330, 17, i % 2 ? "#ff9bb0" : "#ff6b8b", Math.sin(p * Math.PI) * 1.2);
        }
      }
    });
  },
};

// ------------------------------------------------------------------ the sound: one piano, and whatever falls over

const QUIET = "........";
/** The picture-house piano: a left hand that goes oom-pah, a right hand with too much to do. */
const rag = (beats, chords, riff, extra = {}) => band(beats, { chords, drums: QUIET, bass: 0.5, arp: 0.07, riff, wave: "tri", lead: 0.5, ...extra });
/** The love theme: slow, and sure of itself. */
const love = (beats, extra = {}) => band(beats, { chords: ["C", "Am", "F", "G7"], drums: QUIET, bass: 0.38, arp: 0.08, riff: ["2___4___", "3___2___", "2___4_3_", "2_1_0___"], wave: "soft", lead: 0.5, ...extra });
/** The villain's: low, in a minor key, on tiptoe. */
const menace = (beats, extra = {}) => band(beats, { chords: ["Am", "E7", "Am", "Dm"], drums: "k...k...", bass: 0.6, arp: 0.04, riff: ["0-0-1-2-", "0-0-2-1-", "0-0-1-2-", "4-3-2-1-"], wave: "p25", lead: 0.26, octave: 0, ...extra });
const chordOn = (names, d = 0.7, v = 0.4) => ({ voices: names.map((name, i) => ({ ...seq("tri", [name], { step: d, v })[0], t: i * 0.02 })) });
/** The projector, for as long as there is nothing else to hear. */
const projector = (beats) => ({ voices: Array.from({ length: Math.floor(beats * 5) }, (_, i) => ({ w: "noise", f: 1800, f2: 900, t: i * 0.08, d: 0.012, v: 0.2 })) });

const MUSIC = {
  title: () => rag(8, ["C", "G7"], ["0-23-432", "4-32-1-0"]),
  meet: () => [
    ...rag(3.5, ["F"], ["2---3---"], { arp: 0.05 }),
    ...shifted(love(8.5), 3.5),
    ...shifted(rag(3.6, ["G7"], ["4-2-0---"], { arp: 0.04 }), 12.2),
  ],
  court: () => [
    ...rag(4.4, ["C", "F"], ["0-23-432", "0-23-4-4"]),
    ...shifted(band(5.4, { chords: ["Am", "Dm"], drums: QUIET, bass: 0.36, arp: 0.08, riff: ["0_2_4_2_", "0_2_3_2_"], wave: "soft", lead: 0.5 }), 6),
    ...shifted(rag(5.6, ["C", "G7"], ["0---2---", "4-2-0---"], { arp: 0.05 }), 14.2),
  ],
  hug: () => [
    ...rag(4.6, ["F", "G7"], ["0-1-2-3-", "01234444"], { arp: 0.1 }),
    ...shifted(rag(4.2, ["C"], ["0---2---", "0-------"], { arp: 0.04, bass: 0.36 }), 7.7),
  ],
  villain: () => menace(16),
  chase: () => [
    ...band(TRIP, { chords: ["Am", "E7"], drums: "k.s.k.s.", bass: 0.55, arp: 0.1, riff: ["01234321", "43210123"], wave: "tri", lead: 0.5 }),
    ...shifted(rag(8, ["C", "F", "C", "G7"], ["0-23-432", "0-23-4-4", "4-32-1-0", "0-2-4---"]), 12),
  ],
  pop: () => [
    ...rag(3.5, ["C"], ["0-2-4-2-"]),
    ...shifted(rag(4.3, ["F", "G7"], ["0-1-2-3-", "01234444"], { arp: 0.1 }), 3.5),
    ...shifted(band(4.6, { chords: ["Am", "F"], drums: QUIET, bass: 0.3, arp: 0, riff: ["2___1___", "0_______"], wave: "soft", lead: 0.45 }), 13.2),
  ],
  way: () => [
    ...rag(4, ["F", "G7"], ["0---2---", "3---4---"], { arp: 0.05 }),
    ...shifted(love(9), 4),
    ...shifted(rag(4.4, ["C", "G7"], ["0-23-432", "4-2-0---"]), 13),
    ...shifted(rag(3, ["F", "G7"], ["0-2-3-4-"]), 17.5),
  ],
};

const tick = (at, v = 0.5) => [at, { voices: tone("noise", 3000, 1500, 0.03, 0.5) }, v];

const CUES = {
  leader: () => [[0, projector(6), 0.7], [0, "count", 0.6], [1.5, "count", 0.6], [3, "count", 0.6], [4.5, "go", 0.4], [4.6, { voices: seq("tri", ["C5", "E5", "G5", "C6."], { step: 0.11, v: 0.5 }) }, 0.8]],
  title: () => [[0, "open", 0.4]],
  meet: () => [[5.7, "huh", 0.6], [5.7, "pon", 0.5], [6.7, "candy", 0.5], [8.1, "good", 0.5], [12, chordOn(["G3", "B3", "F4"], 0.5), 0.7]],
  court: () => [
    [0.3, "swish", 0.7], [1.4, "toss", 0.5], [3, "hoi", 0.6], [3.5, tick(0)[1], 0.5], [4.4, "bad", 0.7], [4.6, "cloud", 0.3],
    ...NOTES.flatMap((at) => [[6 + at + 1.3, "block", 0.6], [6 + at + 1.9, "pat", 0.3]]), [11.4, "lose", 0.5], [12.6, "pon", 0.5],
  ],
  hug: () => [
    [0.2, "charge", 0.5], [2.4, "turbo", 0.6], [STOP, "block", 0.9], [STOP, "error", 0.5], ...[0.2, 0.5, 0.8, 1.1, 1.4].map((at) => tick(STOP + at, 0.5)),
    [STOP + 0.2, "star", 0.5], [STOP + 0.9, "select", 0.6], [STOP + 1.2, { voices: tone("tri", 700, 300, 0.5, 0.4) }, 0.6],
  ],
  villain: () => [[3.5, "cloud", 0.6], [4.7, "swish", 0.5], [5.5, "swish", 0.5], ...[5.8, 6.2, 6.6, 7, 7.4].map((at) => [at, "shake", 0.5]), [7.9, "special", 0.5], [8.4, "bighit", 0.7], [8.4, "star", 0.7], ...[9, 9.4, 9.8].map((at) => [at, "hoi", 0.4])],
  chase: () => [
    ...[0, 1.5, 3, 4.2, 5.4, 6.4, 7.3, 8.1, 8.8, 9.4].map((at) => [at, "swish", 0.5]), [TRIP, "bighit", 0.9], [TRIP, "hit", 0.8], [TRIP + 0.1, "toss", 0.7], [TRIP + 1, "pon", 0.6],
    [TRIP + 1.6, "block", 0.9], [TRIP + 1.7, "star", 0.6], [TRIP + 2.4, "huh", 0.7], ...[3, 3.5, 3.9, 4.4, 4.9, 5.4, 5.9].map((at) => [TRIP + at, "pon", 0.5]), [TRIP + 3.6, "win", 0.4], [TRIP + 6.2, "candy", 0.5],
  ],
  pop: () => [
    [3.6, "good", 0.5], [4.7, "hoi", 0.5], [5.3, "charge", 0.4], [6.1, "turbo", 0.6], [BANG, "bighit", 1], [BANG, { voices: tone("noise", 7000, 400, 0.22, 0.8) }, 1], [BANG, "ko", 0.5],
    [BANG + 0.7, { voices: tone("p25", 1500, 180, 1.1, 0.3) }, 0.8], [BANG + 0.7, { voices: tone("noise", 5000, 800, 1.1, 0.14) }, 0.8], [BANG + 3.7, "pon", 0.4], [13, "night", 0.4],
  ],
  way: () => [
    [4.1, "hello", 0.4], ...[4.4, 4.9, 5.4, 5.9].map((at) => [at, "shake", 0.5]), [6, "evolved", 0.4], ...[7.2, 7.7, 8.2, 8.7].map((at) => [at, "shake", 0.5]),
    [4 + HUG, "pon", 0.7], [4 + HUG + 0.4, "pon", 0.6], [4 + HUG + 0.8, "pon", 0.6], [4 + HUG + 1.6, "pon", 0.5], [4 + HUG + 2.6, "pon", 0.5], [4 + HUG + 0.2, "candy", 0.5], [4 + HUG + 1.2, "yum", 0.4],
    [20.3, chordOn(["C3", "G4", "C5", "E5", "C6"], 1), 0.9], [21.6, "select", 0.4], [22.6, "pon", 0.6],
  ],
};

export const show = makeShow({
  id: "balloon-love",
  host: HERO,
  text: TEXT,
  cast: [VILLAIN, PIANIST],
  scenes: [leader, title, meet, court, hug, villain, chase, popped, way, ctaScene(10)],
  music: MUSIC,
  cues: CUES,
  blink: 0,
  finish,
  bar: "#c9a36a",
});
