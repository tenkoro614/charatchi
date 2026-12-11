// The promotion of the Study tab: 46 seconds (92 beats at 120 BPM, the tempo of every lesson), cut on the beat from
// the lessons themselves (public/study/<id>.js), which are drawn by code too, so every frame here is still a pure
// function of the time:
//   a hook card (the abc conjecture, and a proof announced with AI in 2026) · the highlights of the abc lesson (a + b = c,
//   primes, rad, usually c < rad, rarely c > rad, Mochizuki, and the whole news scene: two roads to a proof, neither
//   checked yet) · a card for the other lessons' news, then one cut of each (the farthest galaxy, the bridge at Larsa,
//   the dust of the dinosaurs' asteroid, the mini blood vessels) · the exam and its hanamaru · the end card.
// It never says the abc conjecture is proven: the proof is announced and not yet checked, as the lesson says.
// The sound is the lessons' own soundtracks cut at the same moments (with short crossfades), and the band of the
// shows under the cards. Rendered by scripts/make-study-promo.mjs; plays in preview.html?show=study-promo.
// Its end card, its words and its band are shared with the videos of single lessons (study-video.js).
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { BEAT as BAND_BEAT, frac, hop, bob, band } from "./trip.js";
import { synth, renderSfx, speech, note } from "../sound.js";
import { TOPICS } from "../study/topics.js";
import { show as abc } from "../study/abc-conjecture.js";
import { show as space } from "../study/space-edge.js";
import { show as oldest } from "../study/oldest-civilization.js";
import { show as dino } from "../study/dinosaur-extinction.js";
import { show as blood } from "../study/blood-journey.js";

const BPM = 120;
const BEAT = 60 / BPM;
const PINK = "#ff8fa3";
const RED = "#e8545f"; // the hanamaru's red (public/assets/icons.svg)
const PAPER = "#fffdf6";
const SOFT = "#a07c68";
const GOLD = "#ffd23f";

export const TEXT = {
  ja: {
    hookTop: "数学の 大なぞ", hookBig: "『ABC予想』", hookNews: "2026ねん AIで\nしょうめい はっぴょう！？", study: "キャラっちの べんきょう",
    more: "ほかにも\nさいしん ニュースで\nべんきょう！", news: "さいしん ニュース",
    exam: "テスト", examQ: "AIの 力を かりた 新しい しょうめい。\nただしいのは どれ？", passed: "ごうかく！",
    hanamaru: "テストに ごうかくで\nはなまる！",
    name: "キャラっち", url: "charatchi.web.app", free: "無料・登録なしで すぐ遊べる",
  },
  en: {
    hookTop: "Math's big mystery:", hookBig: "The abc conjecture", hookNews: "2026: a proof\nannounced with AI!?", study: "Study with Charatchi",
    more: "More lessons\nwith the\nlatest news!", news: "Latest news",
    exam: "Exam", examQ: "A new proof was announced with AI's help.\nWhat is true about it?", passed: "Passed!",
    hanamaru: "Pass the exam,\nget a hanamaru!",
    name: "Charatchi", url: "charatchi.web.app", free: "Free, no sign-up, play now",
  },
};

const topic = (id) => TOPICS.find((t) => t.id === id);
const ABC = topic("abc-conjecture");
const QUESTION = ABC.exam[2]; // the one about the proof announced with AI: "nobody else has checked it yet"

// ------------------------------------------------------------------ the cuts

/** A cut of a lesson: `beats` beats of scene `scene`, from its beat `at`. `label` names the topic over it. */
const cut = (lesson, scene, at, beats, label = null) => ({ lesson, scene, at, beats, label });
const CUTS = [
  { card: "hook", beats: 6 },
  cut(abc, "addition", 3, 6),
  cut(abc, "primes", 5, 6),
  cut(abc, "radical", 7, 6),
  cut(abc, "usual", 6, 5),
  cut(abc, "rare", 5, 5),
  cut(abc, "mochizuki", 6, 8),
  cut(abc, "news", 0, 12),
  { card: "more", beats: 4 },
  cut(space, "news", 4.5, 5, "space-edge"),
  cut(oldest, "news", 4, 5, "oldest-civilization"),
  cut(dino, "news", 5, 5, "dinosaur-extinction"),
  cut(blood, "news", 3.5, 5, "blood-journey"),
  { card: "exam", beats: 8 },
  { card: "end", beats: 6 },
];
let beatAt = 0;
for (const [i, c] of CUTS.entries()) {
  c.id = c.card ?? `${c.lesson.id}-${c.scene}`;
  c.n = i;
  c.from = beatAt * BEAT;
  c.to = (beatAt += c.beats) * BEAT;
  if (c.lesson) {
    const scene = c.lesson.scenes.find((s) => s.id === c.scene);
    if (!scene) throw new Error(`${c.lesson.id} has no scene "${c.scene}"`);
    c.start = scene.from + c.at * c.lesson.beat; // the second of the lesson the cut starts on
    if (c.start + c.beats * c.lesson.beat > scene.to + 1e-6) throw new Error(`${c.id} runs past the end of its scene`);
  }
}
const DURATION = beatAt * BEAT;
const LESSONS = [abc, space, oldest, dino, blood];

// ------------------------------------------------------------------ props

/** The teacher's red flower circle: a spiral inside a ring of petals, drawn in as `draw` goes 0…1. */
export function hanamaru(g, x, y, r, { scale = 1, rot = 0, draw = 1, lw = r * 0.09 } = {}) {
  if (scale <= 0) return;
  const c = g.c;
  g.at(x, y, { scale, rot }, () => {
    g.oval(0, 0, r * 1.08, r * 1.08, "rgba(255,253,246,0.92)", null, 0);
    c.save();
    c.strokeStyle = RED;
    c.lineWidth = lw;
    c.lineCap = "round";
    c.lineJoin = "round";
    // the spiral, from the middle out
    const spiral = clamp(draw / 0.55);
    c.beginPath();
    const turns = 2.6;
    const steps = Math.ceil(120 * spiral);
    for (let i = 0; i <= steps; i++) {
      const p = (i / 120) * turns * Math.PI * 2;
      const d = r * 0.06 + (r * 0.5 * p) / (turns * Math.PI * 2);
      const px = Math.cos(p - Math.PI / 2) * d;
      const py = Math.sin(p - Math.PI / 2) * d;
      if (i) c.lineTo(px, py);
      else c.moveTo(px, py);
    }
    if (steps > 0) c.stroke();
    // nine round petals around it, one after another
    const petals = 9;
    const ring = seg(draw, 0.45, 1) * petals;
    for (let i = 0; i < Math.ceil(ring); i++) {
      const a0 = (i / petals) * Math.PI * 2 - Math.PI / 2;
      const a1 = ((i + 1) / petals) * Math.PI * 2 - Math.PI / 2;
      const mid = (a0 + a1) / 2;
      const pr = r * 0.82;
      const cx = Math.cos(mid) * pr;
      const cy = Math.sin(mid) * pr;
      const half = r * 0.3;
      const start = mid - 1.75; // the outer side of each petal
      const length = 3.5 * Math.min(1, ring - i);
      c.beginPath();
      c.arc(cx, cy, half, start, start + length);
      c.stroke();
    }
    c.restore();
  });
}

/** `str` on two lines, broken at the space nearest its middle, if it is wider than `max` at `size`. */
function wrap(g, str, size, max) {
  g.font(size, 800);
  if (g.c.measureText(str).width <= max || !str.includes(" ")) return str;
  const spaces = [...str].flatMap((ch, i) => (ch === " " ? [i] : []));
  const at = spaces.reduce((best, i) => (Math.abs(i - str.length / 2) < Math.abs(best - str.length / 2) ? i : best));
  return `${str.slice(0, at)}\n${str.slice(at + 1)}`;
}

/** Numbers and signs drifting up behind a card. */
function drift(g, t, color = "rgba(90,58,44,0.2)") {
  for (let i = 0; i < 14; i++) {
    const p = frac(t * 0.12 + rnd(i));
    g.text(["1", "2", "3", "5", "7", "8", "9", "+", "×", "=", "c", "a", "b", "?"][i], 30 + rnd(i + 4) * (W - 60), 980 - p * 1000, 30 + rnd(i + 2) * 30, { fill: color });
  }
}

/** The topic's name over a cut of its lesson: a ribbon where the lesson has its channel's name. */
function ribbon(g, label, k, T, lang) {
  const t = topic(label);
  g.c.save();
  g.rr(-10, 30, W + 20, 72, 0, "#2f3b52", INK, 4);
  g.chip(T.news, 20, 66, { size: 18, fill: "#ffd1e0", align: "left" });
  g.font(18);
  const left = 20 + g.c.measureText(T.news).width + 18 * 1.2 + 14;
  g.text(t.title[lang], left + (W - 20 - left) / 2, 67, 30, { fill: "#fff", max: W - 20 - left - 10 });
  g.c.restore();
  g.flash(0.6 * (1 - k), "#2f3b52");
}

// ------------------------------------------------------------------ the cards

export const CARDS = {
  hook(g, b, t, T) {
    g.rays(W / 2, 470, { turn: t * 0.4, a: "#d6f0ff", b: "#b5e2ff" });
    g.dots("rgba(255,255,255,0.35)", 44, 5, t * 20);
    drift(g, t);
    g.chip(T.study, W / 2, 130, { size: 24, fill: "#fff3c4", scale: pop(b, 0.1, 0.4), align: "center" });
    g.telop(T.hookTop, W / 2, 222, 48, { fill: "#fff", scale: slam(b, 0.2), max: W - 70 });
    g.telop(T.hookBig, W / 2, 318, 84, { scale: slam(b, 1), max: W - 40 });
    // the news, in red: announced, with a question mark
    const k = pop(b, 2, 0.5);
    g.at(W / 2, 470, { scale: k, rot: -0.03 + Math.sin(b * Math.PI) * 0.01 }, () => {
      g.rr(-236, -70, 472, 140, 26, RED, INK, 5);
    });
    g.telop(T.hookNews, W / 2, 470, 38, { fill: "#fff", scale: k, rot: -0.03 + Math.sin(b * Math.PI) * 0.01, max: 430 });
    g.mochi("cuckoo", "win", 350, lerp(1250, 900, ease.back(seg(b, 0.6, 1.6))), 260, { ...bob(b, 0, 0.08), flip: true });
    g.image("pet/happy", 150, lerp(1250, 800, ease.back(seg(b, 1, 2))) - hop(b, 0.5) * 10, 190);
    g.bubble("?", 150, 690, { size: 40, scale: pop(b, 3, 0.4) });
  },

  more(g, b, t, T) {
    g.rays(W / 2, 400, { turn: -t * 0.3, a: "#ffe3ee", b: "#ffd1e0" });
    g.dots("rgba(255,255,255,0.35)", 44, 5, t * 20);
    g.chip(T.news, W / 2, 170, { size: 30, fill: "#2f3b52", color: "#fff", scale: pop(b, 0.1, 0.4), align: "center" });
    g.telop(T.more, W / 2, 360, 58, { fill: "#fff", scale: slam(b, 0.4), max: W - 60 });
    ["rocket", "pyramid", "peacock", "balloon"].forEach((who, i) => {
      g.mochi(who, "win", 82 + i * 125, lerp(1200, 800, ease.back(seg(b, 1 + i * 0.35, 1.9 + i * 0.35))), 150, { ...bob(b, i * 0.25) });
    });
  },

  exam(g, b, t, T, lang) {
    g.fill("#f3e3c8");
    g.dots("rgba(255,255,255,0.3)", 44, 5, t * 10);
    // the test paper slides up onto the desk
    const y = lerp(1000, 0, ease.out(seg(b, 0, 0.7)));
    g.at(0, y, {}, () => {
      g.rr(36, 120, W - 72, 520, 18, PAPER, INK, 5);
      for (let i = 0; i < 9; i++) g.line(60, 250 + i * 44, W - 60, 250 + i * 44, "rgba(79,168,216,0.12)", 2);
      g.chip(T.exam, 60, 162, { size: 24, fill: "#ffd1e0" });
      g.text(ABC.title[lang], 290, 163, 26, { max: 250 });
      g.text(T.examQ, W / 2, 238, 22, { max: W - 120, leading: 1.4 });
      QUESTION.choices.forEach((choice, i) => {
        const cy = 310 + i * 78;
        const k = pop(b, 0.6 + i * 0.25, 0.4);
        g.at(W / 2, cy, { scale: k }, () => {
          g.rr(-222, -32, 444, 64, 18, i === QUESTION.answer && b >= 2.2 ? "#fff3c4" : "#fff", INK, 4);
          g.oval(-188, 0, 18, 18, "#e9f4ff", INK, 3);
          g.text("ABC"[i], -188, 1, 20, { max: 24 });
          g.text(wrap(g, choice[lang], 20, 350), 26, 1, 20, { max: 350, weight: 800, leading: 1.2 });
        });
      });
      // the right answer gets a red circle, drawn round it
      const ring = ease.out(seg(b, 2, 2.5));
      if (ring > 0) {
        const c = g.c;
        c.save();
        c.strokeStyle = RED;
        c.lineWidth = 7;
        c.lineCap = "round";
        c.beginPath();
        c.ellipse(W / 2, 310 + QUESTION.answer * 78, 240, 46, -0.03, -2.4, -2.4 + ring * Math.PI * 2.1);
        c.stroke();
        c.restore();
      }
      g.telop(T.passed, 160, 580, 46, { fill: PINK, scale: slam(b, 3.2), rot: -0.06, max: 220 });
    });
    // and the hanamaru, stamped on: big, turning in, as the game stamps it
    const stamp = b < 3.4 ? 0 : ease.out(seg(b, 3.4, 3.9));
    hanamaru(g, 410, 590, 100, { scale: lerp(2.6, 1, stamp) * (b >= 3.4 ? 1 : 0), rot: lerp(-0.9, -0.2, stamp), draw: seg(b, 3.4, 4.3) });
    if (b >= 3.9) for (let i = 0; i < 4; i++) g.star(410 + Math.cos(i * 1.6 + 0.4) * 140, 590 + Math.sin(i * 1.6 + 0.4) * 125, 14, GOLD, { scale: pop(b, 3.9 + i * 0.15, 0.4), rot: t * 2 + i });
    g.telop(T.hanamaru, W / 2, 768, 48, { fill: "#fff", scale: slam(b, 4.6), max: W - 60 });
    g.image("pet/happy", 110, 905 - hop(b, 0.2) * 10 * (b >= 3.9 ? 1 : 0), 120);
    g.mochi("cuckoo", b >= 3.9 ? "win" : "idle", 450, 960, 104, { ...bob(b, 0.5), flip: true });
  },

  /** The end card: the game, its address, free to play. `host` is the teacher who stands beside the pet. */
  end(g, b, t, T, lang, host = "cuckoo") {
    g.rays(W / 2, 420, { turn: t * 0.3, a: "#fff3c4", b: "#ffe39a" });
    g.dots("rgba(255,255,255,0.35)", 44, 5, t * 20);
    hanamaru(g, 440, 170, 60, { scale: pop(b, 1.4, 0.4), rot: -0.2 });
    g.telop(T.name, W / 2, 290, 96, { fill: PINK, scale: slam(b, 0.2), max: W - 60 });
    const url = pop(b, 0.8, 0.4);
    if (url > 0) {
      g.at(W / 2, 404, { scale: url }, () => {
        const wide = T.url.length > 20 ? 250 : 190; // a link straight to one lesson's test is longer than the address
        g.rr(-wide, -34, wide * 2, 68, 34, "#fff", INK, 4);
        g.text(T.url, 0, 2, wide > 190 ? 27 : 32, { max: wide * 2 - 30 });
      });
    }
    g.at(W / 2, 490, { scale: pop(b, 1.2, 0.4) }, () => {
      g.rr(-236, -32, 472, 64, 18, "#2f3b52", INK, 4);
      g.text(T.free, 0, 2, 28, { fill: "#fff", max: 440 });
    });
    g.mochi(host, "win", 360, lerp(1250, 880, ease.back(seg(b, 0.4, 1.4))), 240, { ...bob(b, 0, 0.08), flip: true });
    g.image("pet/happy", 160, lerp(1250, 790, ease.back(seg(b, 0.7, 1.7))) - hop(b, 0.5) * 10, 200);
  },
};

// ------------------------------------------------------------------ drawing

const cutAt = (t) => CUTS.find((c) => t < c.to) ?? CUTS[CUTS.length - 1];

function draw(g, t, lang = "ja") {
  const at = clamp(t, 0, DURATION - 1e-6);
  const c = cutAt(at);
  const b = (at - c.from) / BEAT;
  const T = TEXT[lang] ?? TEXT.ja;
  const ctx = g.c;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  if (c.lesson) {
    c.lesson.draw(g, c.start + (at - c.from), lang);
    if (c.label) ribbon(g, c.label, seg(b, 0, 0.4), T, lang);
  } else CARDS[c.card](g, b, at, T, lang);
  if (c.n > 0) g.flash(0.55 * (1 - seg(b, 0, 0.3))); // a blink at every cut, as in the lessons
  // how far through the promotion, over the lesson's own line
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.fillRect(0, H - 7, W, 7);
  ctx.fillStyle = PINK;
  ctx.fillRect(0, H - 7, W * clamp(at / DURATION), 7);
  ctx.restore();
}

// ------------------------------------------------------------------ sound

export const stretch = BEAT / BAND_BEAT; // the band is written at 150 BPM; the lessons and this run at 120
const atTempo = (voices) => voices.map((v) => ({ ...v, t: v.t * stretch, d: v.d * stretch }));
const lastChord = (at) => [{ w: "p50", f: note("C6"), t: at, d: 0.6, v: 0.3 }, { w: "p25", f: note("E5"), t: at, d: 0.6, v: 0.2 }, { w: "tri", f: note("C3"), t: at, d: 0.6, v: 0.6 }];
export const CARD_MUSIC = {
  hook: (beats) => band(beats, { chords: ["C", "G"], drums: "k.h.s.hk", theme: [0, 3] }),
  more: (beats) => band(beats, { chords: ["F", "G"], drums: "k.h.s.hk", arp: 0.1, riff: ["0-2-4-2-", "4-2-0___"], wave: "p25", lead: 0.22 }),
  exam: (beats) => band(beats, { chords: ["C", "F", "G", "C"], drums: "k..hs..h", bass: 0.4, arp: 0.08, riff: ["0_2_4_2_", "0_2_4___", "1_2_4_2_", "4___4___"], wave: "soft", lead: 0.28 }),
  end: (beats) => [...band(beats - 1, { chords: ["C", "Am", "F", "G"], drums: "k.h.s.hk", theme: [0, 1, 2, 3] }), ...lastChord((beats - 1) * BAND_BEAT)],
};
const said = (T, key, pitch) => ({ say: T[key], pitch });
export const CARD_CUES = {
  hook: (T) => [[0.2, "bighit", 0.7], [1, "bighit", 0.7], [1.2, said(T, "hookBig", note("G4")), 0.5], [2, "evolved", 0.5], [3, "huh", 0.45]],
  more: (T) => [[0.4, "bighit", 0.6], [0.6, said(T, "news", note("G4")), 0.45], ...[0, 1, 2, 3].map((i) => [1 + i * 0.35, "pon", 0.35])],
  exam: (T) => [[0, "swish", 0.4], ...[0, 1, 2].map((i) => [0.6 + i * 0.25, "select", 0.35]), [2, "good", 0.5], [3.2, "bighit", 0.6], [3.4, "star", 0.6], [3.9, "win", 0.5], [4.6, said(T, "passed", note("G4")), 0.5]],
  end: () => [[0.2, "bighit", 0.6], [0.8, "pon", 0.5], [1.4, "hello", 0.5]],
};

/** The whole soundtrack as mono samples in [-1, 1]. */
function soundtrack(lang = "ja", rate = 44100) {
  const T = TEXT[lang] ?? TEXT.ja;
  const out = new Float32Array(Math.round(DURATION * rate));
  const mix = (samples, at, gain) => {
    const start = Math.round(at * rate);
    for (let i = 0; i < samples.length && start + i < out.length; i++) if (start + i >= 0) out[start + i] += samples[i] * gain;
  };
  const tracks = new Map(LESSONS.filter((lesson) => CUTS.some((c) => c.lesson === lesson)).map((lesson) => [lesson, lesson.soundtrack(lang, rate)]));
  const fade = Math.round(0.03 * rate); // each cut of a lesson's sound overlaps the next by this much, faded across
  for (const c of CUTS) {
    if (c.lesson) {
      const track = tracks.get(c.lesson);
      const from = Math.round(c.start * rate) - fade;
      const length = Math.round((c.to - c.from) * rate) + 2 * fade;
      const piece = new Float32Array(length);
      for (let i = 0; i < length; i++) {
        const k = Math.min(1, i / (2 * fade), (length - 1 - i) / (2 * fade));
        piece[i] = (track[from + i] ?? 0) * k;
      }
      mix(piece, c.from - fade / rate, 1);
      continue;
    }
    mix(synth(atTempo(CARD_MUSIC[c.card](c.beats)), rate), c.from, 0.8);
    for (const [when, what, volume] of CARD_CUES[c.card](T)) {
      const at = c.from + when * BEAT;
      if (typeof what === "string") mix(renderSfx(what, rate), at, volume);
      else mix(synth(speech(what.say.replace(/\n/g, " "), { pitch: what.pitch, step: 0.06 }), rate), at, volume);
    }
  }
  const end = Math.round(0.6 * rate);
  for (let i = 0; i < end; i++) out[out.length - 1 - i] *= i / end;
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * 1.05) * 0.95;
  return out;
}

// ------------------------------------------------------------------ the show

const IMAGES = Object.assign({ "pet/happy": "assets/happy.png" }, ...LESSONS.map((lesson) => lesson.images));
const tidy = (seconds) => Math.round(seconds * 1000) / 1000;

export const show = {
  id: "study-promo",
  host: "cuckoo",
  langs: Object.keys(TEXT),
  fps: 30,
  beat: BEAT,
  bpm: BPM,
  duration: tidy(DURATION),
  feature: tidy(CUTS.at(-1).from),
  scenes: CUTS.map((c) => ({ id: c.id, from: tidy(c.from), to: tidy(c.to) })),
  images: IMAGES,
  sprites: abc.sprites,
  text: TEXT,
  draw,
  soundtrack,
};
