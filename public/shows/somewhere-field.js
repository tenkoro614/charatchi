// "That big field. Where was it?" (あの はらっぱ、どこだっけ), on Mochi So Relatable: Yomogi Mochi and its childhood
// rival Rocket Mochi (public/cast.js), in their yellow school hats, and the one afternoon they spent in a field so
// big it had no end. A quiet one: it is a memory, and nobody can find the place again.
//   1. The way there. Rocket rides ahead ("I can't wait!"), Yomogi only follows: right, left, right…? Already forgotten.
//   2. The grass is taller than they are. It parts: the biggest field in the world ("* as remembered by a second grader").
//   3. What they did: a grasshopper that won, a clover crown Rocket made in three seconds ("…It's for you"), and a
//      cloud that looked like a mochi ("You ARE a mochi").
//   4. The evening chime. "See you tomorrow!"
//   5. They did not go the next day, or the day after. The crown dried on a desk.
//   6. Grown up, at Yomogi's cork board with its red string: there was a river, there wasn't; one tree, three. Mom
//      (off-screen, in a speech bubble): "You never went anywhere like that." UNSOLVED.
//   7. "It's probably gone. But it was there."
// Nothing in the field is drawn that they disagree about later: no river, no tree. The same field is a spot on the
// map ("somewhere-field", public/map/spots.js), the lesson that follows is "Why are childhood memories fuzzy?"
// (public/study/fuzzy-memory.js), and the crown, the four-leaf clover and the chime are badges at the フリマ.
// The card for the game comes after the episode, and the game's own phone stops before it (makeShow: `feature`).
// Its music is its own, at 100 BPM: a five-note tune in F on soft waves and a music box, a ride that hurries, the
// evening chime on bells, a puzzled pluck for the cork board, and a card that at last comes home to F.
//   node scripts/make-show-video.mjs somewhere-field ja
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { hop, bob, within, frac, room, ctaScene, band, shifted, tone, makeShow } from "./trip.js";
import { note } from "../sound.js";
import { schoolHat } from "./second-grade.js";

const HOST = "mochi";
const RIVAL = "rocket";

const TEXT = {
  ja: {
    channel: "もちの あるある",
    title1: "あの はらっぱ、", title2: "どこだっけ", title3: "2ねんせいの おもいで",
    go: "はやく！\nまてない！", wait: "まって〜！", follow: "ついて いった だけ", turn: "みぎ…ひだり…\nみぎ…？", forgot: "（もう わすれた）",
    wide: "ひろい……！", biggest: "せかいで いちばん\nひろかった", memo: "※ 2ねんせいの きおく です",
    bug: "バッタの かち。", crownDone: "3びょうで\nできた！", crownFor: "……あげる。", clouds: "あの くも、\nおもちに みえる。", youAre: "きみも おもち。",
    chime: "ゆうがたの チャイム", home: "かえらなきゃ。", tomorrow: "また あした！", tomorrow2: "また あした ね！",
    never1: "あしたは\nいかなかった。", never2: "つぎの ひも。", never3: "きづいたら、\nおおきく なってた。",
    ask: "あの はらっぱ、\nどこだっけ？", river: "かわが\nあった。", noRiver: "なかった。", tree: "きは 1ぽん。", trees: "3ぼん。",
    mom: "おかあさん", momSays: "そんな とこ、\nいってないよ", unsolved: "みかいけつ",
    gone: "たぶん、もう ない。", was: "でも、あった。", yours: "きみの はらっぱは、どこ？",
    ctaLine: "はらっぱは みつからない。もちには すぐ あえる", next: "つぎの あるあるは？",
  },
  en: {
    channel: "Mochi So Relatable",
    title1: "That big field.", title2: "WHERE\nwas it?", title3: "A second-grade memory",
    go: "Hurry up!\nI can't wait!", wait: "Wait for me!", follow: "I only followed", turn: "Right... left...\nright...?", forgot: "(Already forgotten)",
    wide: "It's so BIG...!", biggest: "The biggest field\nin the world", memo: "* As remembered by a second grader",
    bug: "The grasshopper won.", crownDone: "Done in\n3 seconds!", crownFor: "...It's for you.", clouds: "That cloud looks\nlike a mochi.", youAre: "You ARE a mochi.",
    chime: "The evening chime", home: "We have to go home.", tomorrow: "See you tomorrow!", tomorrow2: "Tomorrow, okay!",
    never1: "We didn't go\nthe next day.", never2: "Or the day after.", never3: "And then we\nwere big.",
    ask: "That field.\nWhere WAS it?", river: "There was\na river.", noRiver: "There wasn't.", tree: "One tree.", trees: "Three.",
    mom: "Mom", momSays: "You never went\nanywhere like that.", unsolved: "UNSOLVED",
    gone: "It's probably gone.", was: "But it was there.", yours: "Where was YOUR field?",
    ctaLine: "The field can't be found. A mochi can", next: "More SO TRUE next?",
  },
};

// ------------------------------------------------------------------ who is in it

/** The clover crown, worn: white clover along the brim of a hat. */
const crownOn = (g, { mid, head }) => {
  for (let i = -3; i <= 3; i++) {
    const x = mid + i * head.wide * 0.15;
    const y = head.brim - 6 - (9 - i * i) * 1.1;
    g.oval(x - 5, y + 6, 6, 4, "#7cc58f", INK, 2);
    g.oval(x, y, 8.5, 8.5, "#fffdf8", INK, 2.5);
  }
};
/** A mochi in its yellow school hat (and whatever else it has on). */
const kid = (g, id, pose, x, y, h, opts = {}, extra = []) => g.mochi(id, pose, x, y, h, { ...opts, wear: [schoolHat, ...extra] });
/** A line somebody says between beats `from` and `to`; its tail points down at (x, y). */
const say = (g, str, x, y, b, from, to, opts = {}) => g.bubble(str, x, y, { size: 26, max: 250, ...opts, scale: within(b, from, to) ? pop(b, from, 0.3) : 0 });
/** A caption that comes in softly at beat `at`: this is not an episode that shouts. */
const soft = (g, str, x, y, size, b, at, opts = {}) => g.telop(str, x, y, size, { fill: "#fffdf6", ...opts, alpha: seg(b, at, at + 0.8), scale: lerp(0.94, 1, ease.out(seg(b, at, at + 0.8))) });

// ------------------------------------------------------------------ the field

const mix = (a, b, p) => {
  const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const [A, B] = [hex(a), hex(b)];
  return `#${A.map((v, i) => Math.round(lerp(v, B[i], clamp(p))).toString(16).padStart(2, "0")).join("")}`;
};
const DAY = { top: "#7fc8ff", low: "#e4f6ff", far: "#bfe6a4", near: "#8fd07a", blade: "#63b860", tip: "#a9e08a", cloud: "#fffdf8" };
const DUSK = { top: "#ff9a62", low: "#ffe2a6", far: "#e3bd72", near: "#c79a4c", blade: "#a87a30", tip: "#edc76c", cloud: "#ffd9c2" };
const paint = (dusk) => Object.fromEntries(Object.keys(DAY).map((k) => [k, mix(DAY[k], DUSK[k], dusk)]));

/** A row of grass standing on `y`, `h` tall, a blade every `step`, leaning in the wind. */
function blades(g, y, { h, step, fill, t = 0, seed = 0, from = -20, to = W + 20, shift = 0 }) {
  const c = g.c;
  c.fillStyle = fill;
  c.beginPath();
  for (let x = from, i = 0; x <= to; x += step, i++) {
    const tall = h * (0.6 + 0.6 * rnd(i * 1.7 + seed));
    const lean = Math.sin(t * 1.6 + i * 0.7 + seed) * tall * 0.14;
    c.moveTo(x + shift - step * 0.45, y);
    c.lineTo(x + shift + lean, y - tall);
    c.lineTo(x + shift + step * 0.45, y);
  }
  c.fill();
}

function cloud(g, x, y, k, fill) {
  for (const [dx, dy, rx, ry] of [[-34, 6, 30, 18], [0, -8, 38, 26], [36, 6, 28, 17], [0, 12, 56, 14]]) g.oval(x + dx * k, y + dy * k, rx * k, ry * k, fill, null, 0);
}

/**
 * The field: sky, one low rise, grass to the bottom of the picture and white clover all over it. `dusk` is how far
 * the evening has come (0 noon … 1 sunset). No river and no tree: nobody agrees there was one.
 */
function meadow(g, s, { dusk = 0, horizon = 480 } = {}) {
  const c = g.c;
  const P = paint(dusk);
  g.sky(P.top, P.low, horizon + 30);
  if (dusk > 0.05) {
    c.save();
    c.globalAlpha = 0.35 * dusk;
    g.oval(390, horizon - 30 + dusk * 24, 150, 150, "#fff3c4", null, 0);
    c.restore();
    g.oval(390, horizon - 30 + dusk * 24, 62, 62, mix("#fffbe0", "#ffe08a", dusk), null, 0);
  }
  for (const [x, y, k, speed] of [[90, 150, 1.2, 5], [330, 250, 0.8, 3], [520, 120, 1, 4]]) cloud(g, ((x + s.t * speed + 80) % (W + 160)) - 80, y, k, P.cloud);
  const ground = c.createLinearGradient(0, horizon, 0, H);
  ground.addColorStop(0, P.far);
  ground.addColorStop(1, P.near);
  c.fillStyle = ground;
  c.fillRect(0, horizon + 10, W, H - horizon);
  c.beginPath();
  c.moveTo(0, horizon + 8);
  c.quadraticCurveTo(W * 0.3, horizon - 28, W * 0.62, horizon);
  c.quadraticCurveTo(W * 0.85, horizon + 14, W, horizon - 6);
  c.lineTo(W, horizon + 44);
  c.lineTo(0, horizon + 44);
  c.closePath();
  c.fillStyle = P.far;
  c.fill();
  for (let r = 0; r < 6; r++) {
    const d = (r / 5) ** 1.3;
    blades(g, lerp(horizon + 44, H + 26, d), { h: lerp(9, 64, d), step: lerp(8, 30, d), fill: mix(P.tip, P.blade, 0.25 + 0.75 * d), t: s.t, seed: r * 9 });
    for (let i = 0; i < 9; i++) {
      const near = lerp(1.6, 6.5, d);
      g.oval(rnd(i * 2.3 + r * 31) * W, lerp(horizon + 44, H + 26, d) - near * (1 + 3 * rnd(i + r)), near, near, "#fffdf8", null, 0);
    }
  }
}

/** A clover crown lying somewhere: a ring of stems with white clover along the top. `dry` (0…1) is how long ago. */
function crown(g, x, y, { scale = 1, rot = 0, dry = 0 } = {}) {
  if (scale <= 0) return;
  const stem = mix("#63b860", "#b39a62", dry);
  const flower = mix("#fffdf8", "#e3d2ad", dry);
  g.at(x, y, { scale, rot }, () => {
    g.c.beginPath();
    g.c.ellipse(0, 0, 44, 20, 0, 0, Math.PI * 2);
    g.paint(null, INK, 9);
    g.c.beginPath();
    g.c.ellipse(0, 0, 44, 20, 0, 0, Math.PI * 2);
    g.paint(null, stem, 5);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (Math.PI * (i + 0.5)) / 7;
      const droop = dry * 5 * rnd(i);
      g.oval(Math.cos(a) * 44, Math.sin(a) * 20 - 4 + droop, 9 - dry * 1.5, 9 - dry * 1.5, flower, INK, 2.5);
    }
  });
}

/** A grasshopper, its feet at (x, y). */
function hopper(g, x, y, k = 1) {
  g.at(x, y, { scale: k }, () => {
    g.line(-4, -8, -18, -24, INK, 4);
    g.line(-18, -24, -24, -2, INK, 4);
    g.line(12, -14, 22, -30, INK, 2.5);
    g.oval(0, -10, 18, 8, "#8fd07a", INK, 3.5);
    g.oval(15, -13, 7, 7, "#a9e08a", INK, 3);
    g.oval(17, -15, 1.8, 1.8, INK, null, 0);
  });
}

/** A child's bicycle, its wheels standing on (x, y). The rider's feet go at about (x, y - 56 × k). */
function bike(g, x, y, k, spin, fill) {
  g.at(x, y, { scale: k }, () => {
    for (const dx of [-36, 36]) {
      g.oval(dx, -24, 22, 22, "#fffdf6", INK, 6);
      for (let i = 0; i < 3; i++) {
        const a = spin + (i * Math.PI) / 3;
        g.line(dx - Math.cos(a) * 19, -24 - Math.sin(a) * 19, dx + Math.cos(a) * 19, -24 + Math.sin(a) * 19, "rgba(90,58,44,0.4)", 2);
      }
    }
    for (const [colour, lw] of [[INK, 9], [fill, 4.5]]) {
      g.path([[-36, -24], [-6, -62], [30, -58], [6, -24]], true);
      g.paint(null, colour, lw);
      g.line(30, -58, 36, -24, colour, lw);
      g.line(30, -58, 26, -82, colour, lw);
      g.line(18, -86, 36, -80, colour, lw);
    }
  });
}

/** An arrow on a sign: which way they turned. `dir` 1 right, -1 left. */
function turnSign(g, x, y, dir, scale) {
  if (scale <= 0) return;
  g.at(x, y, { scale }, () => {
    g.line(0, 40, 0, 150, INK, 9);
    g.rr(-66, -40, 132, 80, 14, "#fffdf6", INK, 5);
    g.path([[-34 * dir, -9], [8 * dir, -9], [8 * dir, -24], [38 * dir, 0], [8 * dir, 24], [8 * dir, 9], [-34 * dir, 9]]);
    g.paint("#4a9be8", INK, 4);
  });
}

// ------------------------------------------------------------------ the scenes

const open = {
  id: "open", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    meadow(g, s, { dusk: 0.75, horizon: 520 });
    kid(g, HOST, "back-idle", 236, 860, 120, {}, [crownOn]);
    kid(g, RIVAL, "back-idle", 318, 860, 120);
    blades(g, H + 20, { h: 120, step: 26, fill: "#a87a30", t: s.t, seed: 4 });
    g.grade("sepia", 0.35);
    soft(g, T.title1, W / 2, 250, 60, b, 0.6);
    soft(g, T.title2, W / 2, 372, s.lang === "ja" ? 96 : 78, b, 2.2, { fill: "#ffe14d" });
    if (b >= 4.6) g.chip(T.title3, W / 2, 500, { size: 24, align: "center", fill: "#fff3c4", scale: pop(b, 4.6, 0.4) });
  },
};

const SIGNS = [[3, 1], [4, -1], [5, 1]]; // [the beat, which way]

const ride = {
  id: "ride", beats: 10,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const far = b * 46; // how far the road has slid by
    g.sky("#7fc8ff", "#e4f6ff", 620);
    cloud(g, 120 - far * 0.1, 210, 1.1, "#fffdf8");
    cloud(g, 470 - far * 0.1, 300, 0.8, "#fffdf8");
    c.fillStyle = "#bfe6a4";
    c.fillRect(0, 590, W, 200);
    // the town thins out: three houses, then none
    for (const [at, wide, wall, roof] of [[120, 120, "#fff3c4", "#e8545f"], [330, 96, "#ffe6d4", "#4a9be8"], [540, 108, "#fffdf6", "#f2994a"]]) {
      const x = at - far * 0.9;
      g.rr(x, 600, wide, 92, 4, wall, INK, 4);
      g.path([[x - 12, 604], [x + wide / 2, 548], [x + wide + 12, 604]]);
      g.paint(roof, INK, 4);
      g.rr(x + wide * 0.36, 640, wide * 0.28, 52, 3, "#c98a5a", INK, 3);
    }
    blades(g, 792, { h: 34, step: 16, fill: "#8fd07a", t: s.t, seed: 2, shift: -(far % 16) });
    c.fillStyle = "#e9d3a4";
    c.fillRect(0, 790, W, 130);
    g.line(0, 790, W, 790, INK, 4);
    for (let i = 0; i < 6; i++) g.rr(((i * 120 - far * 2.4) % 720 + 720) % 720 - 90, 850, 56, 8, 4, "#fffdf6", null, 0);
    // Rocket far ahead, Yomogi behind it
    const lead = 400 + Math.sin(b * 1.3) * 14 + seg(b, 7, 10) * 60;
    bike(g, lead, 868, 0.8, b * 5, "#e8545f");
    kid(g, RIVAL, "attack", lead - 2, 868 - 46, 118, { rot: 0.14 });
    bike(g, 160, 892, 1.15, b * 4, "#4a9be8");
    kid(g, HOST, b < 7 ? "idle" : "hurt", 158, 892 - 66 - hop(b * 2) * 4, 168, bob(b * 2, 0, 0.03));
    for (const [at, dir] of SIGNS) turnSign(g, 270 + dir * 60, 420, dir, within(b, at, at + 0.95) ? pop(b, at, 0.25) : 0);
    blades(g, H + 16, { h: 62, step: 24, fill: "#63b860", t: s.t, seed: 6, shift: -((far * 3) % 24) });
    say(g, T.go, 420, 690, b, 0.5, 2.8, { side: -0.3, size: 24 });
    say(g, T.wait, 170, 668, b, 1.6, 3, { size: 24 });
    g.telop(T.follow, W / 2, 196, 46, { fill: "#fffdf6", scale: b < 3 ? pop(b, 0.3, 0.4) : 1, alpha: 1 - seg(b, 2.6, 3) });
    if (within(b, 3, 7.4)) g.telop(T.turn, W / 2, 196, 46, { fill: "#fffdf6", scale: pop(b, 3, 0.3) });
    if (b >= 7.4) g.chip(T.forgot, W / 2, 196, { size: 28, align: "center", fill: "#fff3c4", scale: pop(b, 7.4, 0.35) });
  },
};

const arrive = {
  id: "arrive", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    const parted = ease.inOut(seg(b, 1.2, 2.8)); // the grass in front of them opens
    const back = ease.inOut(seg(b, 3, 5.4)); // …and the picture steps back to take it all in
    meadow(g, s, { horizon: lerp(520, 420, back) });
    const glad = b >= 2.8;
    kid(g, HOST, glad ? "back-win" : "back-idle", lerp(160, 228, back), lerp(950, 880, back) - (glad ? hop(b) * 10 : 0), lerp(250, 124, back));
    kid(g, RIVAL, glad ? "back-win" : "back-idle", lerp(390, 316, back), lerp(950, 880, back) - (glad ? hop(b, 0.5) * 10 : 0), lerp(250, 124, back));
    if (parted < 1) {
      for (const [side, from, to] of [[-1, -60, W / 2], [1, W / 2, W + 60]]) {
        g.c.fillStyle = "#3f8a48";
        g.c.fillRect(Math.min(from, to) + side * parted * 330, 520, Math.abs(to - from), H);
        blades(g, H + 10, { h: 1100, step: 14, fill: "#3f8a48", t: s.t, seed: 31 + side, from, to, shift: side * parted * 330 });
        blades(g, H + 10, { h: 900, step: 26, fill: "#4f9f52", t: s.t, seed: 11 + side, from, to, shift: side * parted * 350 });
        blades(g, H + 10, { h: 700, step: 30, fill: "#7cc58f", t: s.t, seed: 21 + side, from, to, shift: side * parted * 380 });
      }
    }
    blades(g, H + 20, { h: 90, step: 26, fill: "#63b860", t: s.t, seed: 4 });
    say(g, T.wide, lerp(170, 228, back), lerp(690, 740, back), b, 3, 5.6, { size: 30 });
    soft(g, T.biggest, W / 2, 210, 54, b, 4.6, { fill: "#ffe14d" });
    if (b >= 6.2) g.chip(T.memo, W / 2, 322, { size: 21, align: "center", fill: "#fff3c4", scale: pop(b, 6.2, 0.35) });
  },
};

const FALL = 2.6; // Yomogi's chase ends on its face
const WOVEN = 5; // the crown is done
const GIVEN = 6.6; // …and handed over

const play = {
  id: "play", beats: 12,
  draw(g, s) {
    const { b, T } = s;
    meadow(g, s, { dusk: lerp(0, 0.4, seg(b, 0, 12)), horizon: 430 });
    if (b < 4) {
      // the grasshopper: one jump a beat, and Yomogi one jump behind it
      const fallen = b >= FALL;
      const mx = 40 + Math.min(b, FALL) * 76;
      kid(g, RIVAL, fallen ? "win" : "idle", 450, 905 - (fallen ? hop(b * 2) * 10 : 0), 190, { ...bob(b), flip: true });
      kid(g, HOST, fallen ? "down" : "attack", mx, 905 - (fallen ? 0 : hop(b) * 46), 190, fallen ? { sy: 0.85 } : { rot: 0.12 });
      if (b < 3.1) hopper(g, 150 + Math.min(b, 3.1) * 82, 890 - hop(b) * 150, 1.5);
      else hopper(g, mx + 6, 905 - 96, 1.5);
      if (fallen) g.puff(mx, 900, 30 * (1 - seg(b, FALL, FALL + 0.8)), 1 - seg(b, FALL, FALL + 0.8));
      if (b >= 3.1) g.chip(T.bug, W / 2, 640, { size: 26, align: "center", fill: "#fff3c4", scale: pop(b, 3.1, 0.3) });
    } else if (b < 8) {
      const busy = within(b, 4.2, WOVEN);
      const handed = ease.inOut(seg(b, GIVEN, GIVEN + 0.6));
      const worn = b >= GIVEN + 0.6;
      const shy = b >= GIVEN + 0.2;
      kid(g, HOST, worn ? "win" : "idle", 150, 905 - (worn ? hop(b * 2) * 10 : 0), 200, bob(b), worn ? [crownOn] : []);
      kid(g, RIVAL, busy ? "attack" : "idle", 400 + (busy ? Math.sin(b * 60) * 5 : 0), 905, 200, { ...bob(b, 0.5), flip: !shy, rot: busy ? Math.sin(b * 45) * 0.06 : 0 });
      if (busy) for (let i = 0; i < 5; i++) g.line(318 + rnd(i + Math.floor(b * 16)) * 40, 770 + rnd(i * 3 + Math.floor(b * 16)) * 60, 300 + rnd(i) * 30, 760 + rnd(i * 7) * 70, "#7cc58f", 4);
      if (b >= WOVEN && !worn) crown(g, lerp(322, 150, handed), lerp(810, 742, handed) - Math.sin(Math.PI * handed) * 60, { scale: pop(b, WOVEN, 0.3) * 1.1, rot: 0.2 * (1 - handed) });
      if (worn) g.heart(205, 700 - seg(b, GIVEN + 0.6, 8) * 26, 15, "#ff8fa3", pop(b, GIVEN + 0.7, 0.3));
      say(g, T.crownDone, 410, 700, b, WOVEN, GIVEN, { side: -0.3 });
      say(g, T.crownFor, 410, 700, b, GIVEN + 0.2, 8, { side: -0.3 });
    } else {
      // on their backs, and a cloud that looks like somebody they know
      const seen = seg(b, 8, 8.8);
      g.at(290 + (b - 8) * 5, 250, { alpha: seen }, () => {
        g.oval(0, 0, 88, 62, "#fffdf8", null, 0);
        g.oval(-62, 26, 44, 26, "#fffdf8", null, 0);
        g.oval(64, 28, 40, 24, "#fffdf8", null, 0);
        for (const dx of [-24, 24]) g.oval(dx, -6, 5, 7, "rgba(90,58,44,0.5)", null, 0);
      });
      kid(g, HOST, "down", 150, 915, 200, { sy: 0.86 + 0.03 * Math.sin(s.t * 2) }, [crownOn]);
      kid(g, RIVAL, "down", 400, 915, 200, { flip: true, sy: 0.86 + 0.03 * Math.sin(s.t * 2 + 1) });
      say(g, T.clouds, 150, 730, b, 8.5, 10.2);
      say(g, T.youAre, 400, 730, b, 10.3, 12, { side: -0.3 });
    }
    blades(g, H + 20, { h: 70, step: 26, fill: mix("#63b860", "#a87a30", lerp(0, 0.4, seg(b, 0, 12))), t: s.t, seed: 4 });
  },
};

const RINGS = [["A4", 0.5], ["C5", 1], ["D5", 1.5], ["C5", 2], ["A4", 3], ["G4", 3.5], ["F4", 4]]; // the chime: [note, beat]
const PART = 5; // the beat they go their two ways

const chime = {
  id: "chime", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    meadow(g, s, { dusk: lerp(0.5, 1, seg(b, 0, 6)), horizon: 470 });
    // the loudspeaker on its pole, at the edge of the field
    g.line(64, 250, 64, 560, INK, 9);
    g.line(64, 250, 64, 560, "#aab4c2", 4);
    g.path([[58, 268], [84, 268], [126, 240], [126, 316], [84, 290], [58, 290]]);
    g.paint("#c9d2dd", INK, 4);
    g.oval(128, 278, 9, 38, "#8e99a8", INK, 4);
    for (const [, at] of RINGS) {
      const p = seg(b, at, at + 1.6);
      if (p <= 0 || p >= 1) continue;
      c.save();
      c.globalAlpha = 1 - p;
      c.beginPath();
      c.arc(128, 278, 20 + p * 150, -0.7, 0.7);
      g.paint(null, "#fffdf6", 6);
      c.restore();
    }
    const away = ease.inOut(seg(b, PART, 8));
    const [mx, rx] = [lerp(190, 120, away), lerp(356, 470, away)];
    for (const x of [mx, rx]) g.oval(x - 74, 906, 92, 9, "rgba(90,58,44,0.2)", null, 0); // long shadows
    kid(g, HOST, b >= PART ? "win" : "idle", mx, 905 - (b >= PART ? hop(b * 2) * 8 : 0), 190, bob(b, 0, 0.03), [crownOn]);
    kid(g, RIVAL, b >= PART ? "win" : "idle", rx, 905 - (b >= PART ? hop(b * 2, 0.5) * 8 : 0), 190, { ...bob(b, 0.5, 0.03), flip: true });
    blades(g, H + 20, { h: 70, step: 26, fill: "#a87a30", t: s.t, seed: 4 });
    if (b >= 0.5) g.chip(T.chime, W / 2, 196, { size: 26, align: "center", fill: "#fff3c4", scale: pop(b, 0.5, 0.35) });
    say(g, T.home, 190, 700, b, 2.4, PART, { size: 26 });
    say(g, T.tomorrow, rx - 20, 700, b, PART + 0.2, 8, { side: -0.3, size: 28 });
    say(g, T.tomorrow2, mx + 10, 612, b, PART + 1.1, 8, { size: 28 });
  },
};

const never = {
  id: "never", beats: 6,
  draw(g, s) {
    const { b, T } = s;
    const dry = seg(b, 0.6, 5.4);
    g.fill("#f6ecd8");
    g.dots("rgba(255,255,255,0.4)", 44, 5, 0);
    // a desk, and what was left on it
    g.rr(-20, 610, W + 40, 60, 10, "#c98a5a", INK, 5);
    g.oval(W / 2, 606, 110, 12, "rgba(90,58,44,0.16)", null, 0);
    crown(g, W / 2, 580, { scale: 2.2, dry });
    for (let i = 0; i < 4; i++) {
      const p = seg(b, 1.6 + i * 0.9, 2.6 + i * 0.9);
      if (p > 0) g.oval(W / 2 - 70 + i * 46, lerp(566, 604, ease.in(p)), 6, 4, "#e3d2ad", INK, 2);
    }
    g.grade("sepia", 0.3 * dry);
    soft(g, T.never1, W / 2, 210, 52, b, 0.4, { fill: INK, edge: "#fffdf6", rim: INK });
    soft(g, T.never2, W / 2, 380, 46, b, 2.3, { fill: INK, edge: "#fffdf6", rim: INK });
    soft(g, T.never3, W / 2, 800, 46, b, 4, { fill: INK, edge: "#fffdf6", rim: INK });
  },
};

/** A card pinned to the cork board, `draw`n in its own box (88 × 72, the pin at the top). */
function card(g, x, y, rot, scale, draw) {
  if (scale <= 0) return;
  g.at(x, y, { rot, scale }, () => {
    g.rr(-44, -36, 88, 72, 4, "#fffdf6", INK, 3);
    draw();
    g.oval(0, -36, 5.5, 5.5, "#e23d3d", INK, 2);
  });
}
const pine = (g, x) => {
  g.line(x, 22, x, 6, INK, 4);
  g.path([[x - 13, 8], [x, -22], [x + 13, 8]]);
  g.paint("#7cc58f", INK, 2.5);
};
const PINS = [[150, 330], [392, 326], [146, 508], [396, 512]];
const STAMP = 10.6;

const asking = {
  id: "ask", beats: 12,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    room(g, { wall: "#efe3cf", floor: "#c9b594", floorY: 770 });
    c.save();
    c.globalAlpha = 0.3;
    g.oval(W / 2, 400, 300, 260, "#fff3c4", null, 0);
    c.restore();
    // Yomogi's cork board: everything it knows about the field, tied to one question with red string
    g.rr(60, 244, 420, 352, 10, "#a8703f", INK, 6);
    g.rr(76, 260, 388, 320, 5, "#e3b97c", null, 0);
    const shown = [1, b >= 3 ? 1 : 0, b >= 6 ? 1 : 0, 1];
    PINS.forEach(([x, y], i) => shown[i] && g.line(x, y - 36, 270, 420, "#e23d3d", 3));
    g.oval(270, 420, 46, 46, "#fffdf6", INK, 4);
    g.text("?", 270, 424, 62, { fill: "#e23d3d" });
    card(g, PINS[0][0], PINS[0][1], -0.08, 1, () => {
      g.rr(-38, -30, 76, 34, 2, "#bfe6ff", null, 0);
      g.rr(-38, 4, 76, 26, 2, "#8fd07a", null, 0);
    });
    card(g, PINS[1][0], PINS[1][1], 0.07, pop(b, 3, 0.3), () => {
      for (const dy of [-8, 8]) {
        c.beginPath();
        c.moveTo(-32, dy);
        c.bezierCurveTo(-16, dy - 14, 0, dy + 14, 32, dy - 4);
        g.paint(null, "#4a9be8", 5);
      }
      if (b >= 4.6) for (const d of [-1, 1]) g.line(-30, -24 * d, 30, 24 * d, "#e23d3d", 6);
    });
    card(g, PINS[2][0], PINS[2][1], 0.06, pop(b, 6, 0.3), () => {
      if (b < 7.2) pine(g, 0);
      else for (const x of [-24, 0, 24]) pine(g, x);
    });
    card(g, PINS[3][0], PINS[3][1], -0.06, 1, () => {
      g.oval(0, 0, 26, 18, "#eef6ff", INK, 2.5);
      for (const dx of [-8, 8]) g.oval(dx, -2, 2, 3, INK, null, 0);
    });
    g.at(270, 420, { rot: -0.14, scale: slam(b, STAMP, 0.3) }, () => {
      g.rr(-150, -46, 300, 92, 12, "rgba(255,253,246,0.9)", "#e23d3d", 7);
      g.text(T.unsolved, 0, 3, 56, { fill: "#e23d3d", max: 270 });
    });
    const told = b >= 9;
    g.mochi(HOST, told ? "hurt" : "idle", 110, 935, 210, told ? {} : bob(b, 0, 0.03));
    g.mochi(RIVAL, told ? "hurt" : "idle", 430, 935, 210, { ...(told ? {} : bob(b, 0.5, 0.03)), flip: true });
    say(g, T.ask, 130, 722, b, 0.4, 3, { size: 26 });
    say(g, T.river, 410, 722, b, 3, 4.6, { side: -0.3 });
    say(g, T.noRiver, 130, 722, b, 4.6, 6);
    say(g, T.tree, 410, 722, b, 6, 7.2, { side: -0.3 });
    say(g, T.trees, 130, 722, b, 7.2, 8.5);
    g.bubble(T.momSays, 440, 722, { size: 26, scale: within(b, 8.6, 12) ? pop(b, 8.6, 0.3) : 0, max: 280, side: -0.4, fill: "#fff3f6" });
    if (b >= 8.6) g.chip(T.mom, W - 14, 596, { size: 18, align: "right", fill: "#ffd9e2", scale: pop(b, 8.6, 0.3) });
  },
};

const last = {
  id: "last", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    meadow(g, s, { dusk: 0.8, horizon: 450 });
    // the two of them, as small as they were: going, and then there after all
    const there = 1 - 0.8 * seg(b, 0.8, 2.6) + 0.8 * seg(b, 3.4, 4.6);
    kid(g, HOST, "back-idle", 236, 820, 124, { alpha: there }, [crownOn]);
    kid(g, RIVAL, "back-idle", 318, 820, 124, { alpha: there });
    blades(g, H + 20, { h: 110, step: 26, fill: "#a87a30", t: s.t, seed: 4 });
    for (let i = 0; i < 8; i++) {
      const p = frac(s.t * 0.12 + i / 8);
      g.oval(40 + rnd(i * 5) * (W - 80), 860 - p * 420, 3.5, 3.5, `rgba(255,253,246,${0.8 * Math.sin(Math.PI * p)})`, null, 0);
    }
    g.grade("sepia", 0.3);
    soft(g, T.gone, W / 2, 200, 50, b, 0.8);
    soft(g, T.was, W / 2, 300, 62, b, 3.4, { fill: "#ffe14d" });
    if (b >= 5.6) g.chip(T.yours, W / 2, 640, { size: 24, align: "center", fill: "#fff3c4", scale: pop(b, 5.6, 0.4) });
  },
};

// ------------------------------------------------------------------ the sound
// Its own music, at 100 BPM: a tune of five notes in F (no fourth, no seventh, the way a children's song is made),
// first on a music box over the title, hurrying along on the ride, held wide open when the grass parts, skipping
// while they play. The evening chime is its first line on bells; the days they did not go are two long notes; the
// cork board gets a puzzled pluck in D minor that stops for Mom; the last scene waits on C, and only the card
// comes home to F.

const F_FIVE = ["C4", "D4", "F4", "G4", "A4", "C5", "D5", "F5", "G5", "A5", "C6", "D6"];
const tune = (beats, extra = {}) =>
  band(beats, { chords: ["F", "Dm", "Bb", "C"], drums: "........", bass: 0.26, bassStyle: "root", arp: 0.07, arpStyle: "pluck", scale: F_FIVE, melody: ["4-5-6_5-", "4-3-2___", "3-4-5-7-", "6___5___"], wave: "tri", lead: 0.3, ...extra });
const ring = (name, at, v = 0.36) =>
  shifted([{ w: "tri", f: note(name), t: 0, d: 1.5, v, env: "soft" }, { w: "soft", f: note(name) * 2, t: 0, d: 1.1, v: v * 0.4, env: "soft" }], at);

const BIKE_BELL = { voices: [...tone("tri", 2100, 2100, 0.09, 0.4), ...shifted(tone("tri", 2100, 2100, 0.22, 0.34, { env: "soft" }), 0.3)] };
const RUSTLE = { voices: [...tone("noise", 3800, 6400, 0.5, 0.2), ...shifted(tone("noise", 5200, 2600, 0.6, 0.16), 1)] };
const BOING = { voices: tone("tri", 420, 860, 0.12, 0.4) };
const STAMPED = { voices: [...tone("tri", 150, 70, 0.16, 0.7), ...tone("noise", 1400, 500, 0.08, 0.4)] };

const MUSIC = {
  open: (beats) => tune(beats),
  ride: (beats) => band(beats, { chords: ["F", "Bb", "C"], drums: "k.h.k.hh", bass: 0.4, bassStyle: "walk", arp: 0.07, arpStyle: "strum", scale: F_FIVE, melody: ["2-45-54-", "6-76-5-4", "5-67-6--"], wave: "p25", lead: 0.2 }),
  // nothing while the grass is still shut, then two wide chords
  arrive: (beats) => shifted(band(beats - 2.4, { chords: ["Bb", "F"], drums: "........", bass: 0.4, bassStyle: "root", arp: 0.1, arpStyle: "pad", scale: F_FIVE, melody: ["5-7-9_7-", "a___"], wave: "soft", lead: 0.32 }), 2.4),
  play: (beats) => band(beats, { chords: ["F", "Dm", "Bb"], drums: "k.h.s.h.", bass: 0.36, bassStyle: "pulse", arp: 0.07, arpStyle: "pluck", scale: F_FIVE, melody: ["7-5-7-9-", "6-4-6-7-", "5-4-3-2-"], wave: "p25", lead: 0.2 }),
  chime: (beats) => [
    ...band(beats, { chords: ["F", "C"], drums: "........", bass: 0.24, bassStyle: "root", arp: 0.06, arpStyle: "pad", scale: F_FIVE, melody: ["--------"], wave: "soft", lead: 0 }),
    ...RINGS.flatMap(([name, at]) => ring(name, at)),
  ],
  never: (beats) => band(beats, { chords: ["Dm", "Bb"], drums: "........", bass: 0.3, bassStyle: "root", arp: 0, scale: F_FIVE, melody: ["4---2---", "3---"], wave: "tri", lead: 0.28 }),
  ask: () => band(8.4, { chords: ["Dm", "Gm", "C7"], drums: "c...c...", bass: 0.34, bassStyle: "walk", arp: 0.07, arpStyle: "pluck", scale: F_FIVE, melody: ["1-2-4-2-", "3-4-5-4-", "5-4-3-"], wave: "p25", lead: 0.2 }),
  last: (beats) => tune(beats, { chords: ["Bb", "C"], melody: ["3-4-5-7-", "6___5___"], wave: "soft", lead: 0.34, arpStyle: "pad", arp: 0.09 }),
  cta: (beats) => [
    ...tune(beats - 1, { drums: "k.h.s.h.", bass: 0.4, bassStyle: "pulse", melody: ["7-6-5_4-", "5-4-2___", "3-4-5-3-", "2___"], wave: "p50", lead: 0.24 }),
    ...shifted([{ w: "p50", f: note("F5"), t: 0, d: 0.8, v: 0.24 }, { w: "p25", f: note("A4"), t: 0, d: 0.8, v: 0.2 }, { w: "tri", f: note("F2"), t: 0, d: 0.9, v: 0.6 }], beats - 1),
  ],
};

const CUES = {
  open: () => [[0.6, "night", 0.3], [2.2, "select", 0.3]],
  ride: (T) => [
    [0.2, BIKE_BELL, 0.7], [0.5, { say: T.go, who: "local" }, 0.9], [1.6, { say: T.wait, who: "host" }, 0.8],
    ...SIGNS.map(([at]) => [at, "select", 0.5]), [6.6, BIKE_BELL, 0.4], [7.4, "huh", 0.5],
  ],
  arrive: (T) => [[1.2, RUSTLE, 0.9], [2.8, "star", 0.4], [3, { say: T.wide, who: "host", slow: true }, 0.8], [6.2, "select", 0.3]],
  play: (T) => [
    [0, BOING, 0.6], [1, BOING, 0.6], [2, BOING, 0.6], [FALL, "thud", 0.7], [3.1, "plop", 0.6],
    [4.2, "turbo", 0.4], [WOVEN, "pon", 0.6], [WOVEN + 0.1, { say: T.crownDone, who: "local" }, 0.9], [GIVEN + 0.2, { say: T.crownFor, who: "local", slow: true }, 0.7], [GIVEN + 0.7, "candy", 0.4],
    [8.5, { say: T.clouds, who: "host", slow: true }, 0.7], [10.3, { say: T.youAre, who: "local" }, 0.8],
  ],
  chime: (T) => [[2.4, { say: T.home, who: "host", slow: true }, 0.6], [PART + 0.2, { say: T.tomorrow, who: "local" }, 0.8], [PART + 1.1, { say: T.tomorrow2, who: "host" }, 0.8]],
  never: () => [[4, "night", 0.3]],
  ask: (T) => [
    [0.4, { say: T.ask, who: "host" }, 0.8], [3, { say: T.river, who: "local" }, 0.8], [3, "pat", 0.3], [4.6, { say: T.noRiver, who: "host" }, 0.8], [4.6, "error", 0.3],
    [6, { say: T.tree, who: "local" }, 0.8], [6, "pat", 0.3], [7.2, { say: T.trees, who: "host" }, 0.8], [7.2, "pat", 0.3],
    [8.6, { say: T.momSays, who: "mamma", slow: true }, 0.8], [9, "huh", 0.5], [STAMP, STAMPED, 1],
  ],
  last: () => [[3.4, "star", 0.25]],
  cta: () => [[0.1, "evolved", 0.4], [1.3, "pon", 0.5], [2.4, "hello", 0.5]],
};

export const show = makeShow({
  id: "somewhere-field",
  host: HOST,
  text: TEXT,
  cast: [RIVAL],
  scenes: [open, ride, arrive, play, chime, never, asking, last, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("E5"), local: note("C5"), mamma: note("A4") },
  blink: 0.3,
  bpm: 100,
});

export { TEXT, RINGS };
