// "Pizza Mochi's World Trip": what the episodes of the series share. Pizza Mochi, the mochi from Italy, goes round
// the Charatchi world with a camera and spends one day somewhere. Every episode is 150 beats at 150 BPM (one
// minute): it opens on the same hook, ends the way a manzai double act does (a slap, "that's enough", a bow, and
// one last gag), and then on the game. An episode gives its words, scenes, music and noises to makeShow().
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam, timeline } from "./stage.js";
import { seq, note, speech, synth, renderSfx } from "../sound.js";

export const BEAT = 0.4; // seconds: 150 beats a minute
export const HOST = "pizza";
const POSES = ["idle", "attack", "hurt", "win", "down", "back-idle", "back-attack", "back-hurt", "back-win"];
const RIDERS = new Set(["mochi", "rocket", "peacock", "pizza", "carnival", "panda", "cuckoo", "pinata", "pyramid", "balloon"]);
const FRIENDS = [["rocket", 62], ["panda", 166], ["cuckoo", 374], ["peacock", 478]];

/** The words every episode uses; an episode's own words are laid over these. */
const SERIES = {
  ja: {
    channel: "ピザもちの せかい旅", ciao: "チャオ！\nピザもち だよ！",
    nande: "なんでやねん！", enough: "もうええわ！", thanks: "どうも\nありがとうございました〜",
    app: "キャラっち", tag: "きみだけの もちを そだてよう", tag2: "写真を たべて まいにち しんか", url: "charatchi.web.app", next: "つぎは どこの くに？",
  },
  en: {
    channel: "Pizza Mochi's World Trip", ciao: "Ciao!\nPizza Mochi here!",
    nande: "OH, COME ON!", enough: "That's ENOUGH!", thanks: "Thank you,\nyou've been great!",
    app: "Charatchi", tag: "Raise a mochi of your own", tag2: "It eats your photos and evolves", url: "charatchi.web.app", next: "Which country next?",
  },
};

// ------------------------------------------------------------------ small helpers

export const frac = (x) => x - Math.floor(x);
/** A bounce on every beat: how far through the hop (0…1…0) a mochi is. */
export const hop = (b, k = 0) => Math.abs(Math.sin(Math.PI * (b + k)));
/** Squash and stretch to the beat. */
export const bob = (b, k = 0, amount = 0.06) => ({ sy: 1 - amount / 2 + amount * hop(b, k), sx: 1 + amount / 2 - amount * hop(b, k) });
/** Is x in [a, b)? */
export const within = (x, a, b) => x >= a && x < b;

/** Runs `draw` with the whole picture jolted, `amount` pixels at most. */
export function shaken(g, amount, seed, draw) {
  if (amount <= 0.2) return draw();
  g.at((rnd(seed) - 0.5) * 2 * amount, (rnd(seed + 9) - 0.5) * 2 * amount, {}, draw);
}
/** The jolt after something lands at beat `at`: strong, gone within `len` beats. */
export const jolt = (b, at, strength = 16, len = 0.8) => (b < at ? 0 : strength * (1 - seg(b, at, at + len)) ** 2);
/** A lunge at beat `at`: out fast, back slowly. 0…1…0. */
export const lunge = (b, at) => ease.out(seg(b, at - 0.15, at)) * (1 - seg(b, at + 0.15, at + 0.6));

// ------------------------------------------------------------------ props

/** The corners of a camera's viewfinder, and its red light. */
export function rec(g, s) {
  const c = g.c;
  c.save();
  c.strokeStyle = "rgba(255,255,255,0.9)";
  c.lineWidth = 5;
  c.lineCap = "round";
  for (const [x, y, dx, dy] of [[30, 150, 1, 1], [W - 30, 150, -1, 1], [30, H - 110, 1, -1], [W - 30, H - 110, -1, -1]]) {
    c.beginPath();
    c.moveTo(x + dx * 44, y);
    c.lineTo(x, y);
    c.lineTo(x, y + dy * 44);
    c.stroke();
  }
  c.restore();
  if (frac(s.t * 1.2) < 0.6) g.oval(W - 118, 176, 8, 8, "#ff4b4b", null, 0);
  g.text("REC", W - 78, 177, 22, { fill: "#fff" });
}

export function room(g, { wall, floor, floorY }) {
  g.fill(wall);
  g.c.fillStyle = floor;
  g.c.fillRect(0, floorY, W, H - floorY);
  g.line(0, floorY, W, floorY, INK, 4);
}

/** A potted plant, to make a wall an office. */
export function plant(g, x, y, sway = 0) {
  for (const [dx, a] of [[-26, -0.5], [0, 0], [26, 0.5]]) {
    g.at(x + dx * 0.4, y - 40, { rot: a + sway }, () => {
      g.c.beginPath();
      g.c.ellipse(0, -44, 17, 46, 0, 0, Math.PI * 2);
      g.paint("#7cc58f", INK, 4);
    });
  }
  g.path([[x - 30, y - 44], [x + 30, y - 44], [x + 22, y], [x - 22, y]]);
  g.paint("#e08e5b", INK, 4);
}

export function clock(g, x, y, r, hours) {
  g.oval(x, y, r, r, "#fffdf6", INK, 5);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.line(x + Math.sin(a) * r * 0.8, y - Math.cos(a) * r * 0.8, x + Math.sin(a) * r * 0.9, y - Math.cos(a) * r * 0.9, INK, 2.5);
  }
  const hour = (hours / 12) * Math.PI * 2;
  const minute = frac(hours) * Math.PI * 2;
  g.line(x, y, x + Math.sin(hour) * r * 0.5, y - Math.cos(hour) * r * 0.5, INK, 6);
  g.line(x, y, x + Math.sin(minute) * r * 0.75, y - Math.cos(minute) * r * 0.75, "#e8545f", 4);
  g.oval(x, y, 4, 4, INK, null, 0);
}

export function sweat(g, x, y, k, scale = 1) {
  for (let i = 0; i < 3; i++) {
    const p = frac(k * 1.5 + i / 3);
    g.at(x + (i - 1) * 22 * scale + p * (i - 1) * 16, y - p * 34 * scale, { scale: scale * (1 - p * 0.5), alpha: 1 - p }, () => {
      g.path([[0, -10], [7, 4], [0, 9], [-7, 4]]);
      g.paint("#8fd3ff", INK, 2.5);
    });
  }
}

/** The hotel room at the end of the day: one lamp, a bed, the night outside. */
export function hotelRoom(g) {
  const c = g.c;
  g.sky("#2b2a5a", "#6a548f");
  for (let i = 0; i < 22; i++) g.oval(30 + rnd(i) * (W - 60), 160 + rnd(i + 20) * 440, 3, 3, "rgba(255,255,255,0.18)", null, 0);
  c.save();
  c.globalAlpha = 0.25;
  g.oval(96, 430, 150, 150, "#ffd98a", null, 0);
  c.restore();
  g.path([[66, 400], [126, 400], [140, 460], [52, 460]]);
  g.paint("#ffd98a", INK, 4);
  g.line(96, 460, 96, 640, INK, 6);
  c.fillStyle = "#4a3f72";
  c.fillRect(0, 640, W, H - 640);
  g.rr(-20, 820, W + 40, 200, 40, "#f4e9ff", INK, 5);
}

/** A telephone with somebody on its screen: `drawCaller` draws them, with (0, 0) the middle of the screen. */
export function phone(g, x, y, { scale = 1, rot = 0, name = "", screen = "#dff1ff" } = {}, drawCaller) {
  if (scale <= 0) return;
  const c = g.c;
  g.at(x, y, { scale, rot }, () => {
    g.rr(-94, -164, 188, 328, 28, "#3a2a22", INK, 5);
    g.rr(-80, -138, 160, 264, 12, screen, null, 0);
    c.save();
    c.beginPath();
    c.roundRect(-80, -138, 160, 264, 12);
    c.clip();
    drawCaller?.();
    if (name) {
      g.rr(-80, -138, 160, 36, 0, "rgba(40,30,30,0.55)", null, 0);
      g.text(name, 0, -119, 19, { fill: "#fff", max: 148 });
    }
    c.restore();
    g.oval(0, 144, 9, 9, "#7a6a5e", null, 0);
  });
}

/** The little stage a double act stands on: a curtain, a spotlight, boards, and the one microphone between them. */
export function manzaiStage(g, s, { curtain = "#c8323c" } = {}) {
  const c = g.c;
  g.fill(curtain);
  c.fillStyle = "rgba(0,0,0,0.11)";
  for (let x = 0; x < W; x += 68) c.fillRect(x, 0, 30, 790);
  c.save();
  c.globalAlpha = 0.2;
  g.path([[W / 2 - 40, 130], [W / 2 + 40, 130], [W / 2 + 290, 830], [W / 2 - 290, 830]]);
  g.paint("#fff6c9", null, 0);
  c.restore();
  c.fillStyle = "#c18a55";
  c.fillRect(0, 790, W, H - 790);
  g.line(0, 790, W, 790, INK, 5);
  for (let i = 0; i < 6; i++) g.line(i * 108, 790, i * 150 - 105, H, "rgba(90,58,44,0.22)", 3);
  // the microphone
  g.oval(W / 2, 836, 46, 11, "#59606d", INK, 4);
  g.line(W / 2, 836, W / 2, 646, INK, 7);
  g.rr(W / 2 - 17, 590, 34, 60, 10, "#aab4c2", INK, 4);
  for (const y of [606, 620, 634]) g.line(W / 2 - 15, y, W / 2 + 15, y, "rgba(90,58,44,0.4)", 2.5);
}

/** Where a slap lands: a star, and lines flying off it. `p` runs 0…1 from the hit. */
export function slapMark(g, x, y, p) {
  if (p <= 0 || p >= 1) return;
  g.star(x, y, 46, "#fff3a8", { scale: lerp(0.6, 1.5, ease.out(p)) * (1 - p * 0.4), rot: p * 2 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    const r = 50 + p * 70;
    g.line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 26), y + Math.sin(a) * (r + 26), "#fff", 6);
  }
}

// ------------------------------------------------------------------ the scenes every episode has

/** The opening: "Ciao!", then the title in three lines with a badge, and two of the locals. T.title1…3, T.wild. */
export const hookScene = (locals) => ({
  id: "hook", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    shaken(g, jolt(b, 3, 14) + jolt(b, 4, 14) + jolt(b, 5, 14) + jolt(b, 6, 10), Math.floor(s.t * 30), () => {
      g.rays(W / 2, 600, { turn: s.t * 0.6 });
      g.dots("rgba(255,255,255,0.28)", 44, 5, s.t * 24);
      if (b < 3) {
        const up = ease.back(seg(b, 0, 0.9));
        g.mochi(HOST, "win", W / 2 + Math.sin(b * Math.PI) * 10, lerp(1500, 930, up), 520, { ...bob(b, 0, 0.08), rot: 0.05 * Math.sin(b * Math.PI) });
        g.bubble(T.ciao, 270, 372, { size: 44, scale: pop(b, 0.7), max: 420 });
        rec(g, s);
      } else {
        locals.forEach(([id, wear], i) => {
          g.mochi(id, "win", [78, 196][i], lerp(1200, 905, ease.back(seg(b, 5.2 + i * 0.3, 6 + i * 0.3))), 190, { ...bob(b, i * 0.5), wear });
        });
        g.mochi(HOST, "win", 410, 900, 250, { ...bob(b, 0, 0.1) });
        g.telop(T.title1, W / 2, 262, 62, { fill: "#fff", scale: slam(b, 3) });
        g.telop(T.title2, W / 2, 408, s.lang === "ja" ? 112 : 84, { scale: slam(b, 4) });
        g.telop(T.title3, W / 2, 556, 70, { fill: "#fff", scale: slam(b, 5) });
        g.burst(432, 168, 74, { scale: pop(b, 6, 0.5), rot: 0.2 + 0.05 * Math.sin(b * 6) });
        g.telop(T.wild, 432, 168, 40, { fill: "#fff", scale: pop(b, 6, 0.5), rot: 0.2, max: 112 });
      }
    });
    if (b >= 3) g.flash(0.9 * (1 - seg(b, 3, 3.5)));
  },
});

/** The last card: the game the mochi come from, under the episode's own last line (T.ctaLine). */
export const ctaScene = (beats = 8) => ({
  id: "cta", beats, chips: false,
  draw(g, s) {
    const { b, T } = s;
    g.fill("#fff6e6");
    g.dots("rgba(255,170,120,0.22)", 44, 6, s.t * 16);
    for (let i = 0; i < 7; i++) {
      const p = frac(s.t * 0.12 + i / 7);
      g.heart(40 + rnd(i) * (W - 80), H - p * (H + 80), 13, i % 2 ? "#ffc2d1" : "#ffe9a8", 1);
    }
    FRIENDS.forEach(([id, x], i) => g.mochi(id, "win", x, lerp(1160, 944, ease.back(seg(b, 2.4 + i * 0.3, 3.1 + i * 0.3))) - hop(b, i * 0.25) * 10, 132, {}));
    g.image("pet/happy", W / 2, 520 - hop(b) * 14, 300, { sy: 1 - 0.03 + 0.06 * hop(b) });
    g.chip(T.ctaLine, W / 2, 92, { size: 24, fill: "#ffe14d", scale: pop(b, 0.8, 0.4), align: "center" });
    g.telop(T.app, W / 2, 222, 100, { fill: "#ff8fa3", scale: slam(b, 0.1, 0.4) });
    g.telop(T.tag, W / 2, 326, 38, { fill: "#fff", scale: pop(b, 0.6, 0.4) });
    g.at(W / 2, 712, { scale: pop(b, 1.3, 0.4) }, () => {
      g.rr(-214, -40, 428, 80, 40, "#fffdf6", INK, 5);
      g.text(T.url, 0, 2, 36, { max: 390 });
    });
    if (b >= 1.8) g.text(T.tag2, W / 2, 780, 25, { max: 440, weight: 700 });
    g.chip(T.next, W / 2, 884, { size: 21, fill: "#ffe14d", scale: pop(b, 3.6, 0.4), align: "center" });
  },
});

// ------------------------------------------------------------------ the band
// One band on the game's four channels (lead, arpeggio, triangle bass, noise drums), a part per scene.

const STEP = BEAT / 2; // an eighth note
const CHORD = {
  C: ["C4", "E4", "G4"], Am: ["A3", "C4", "E4"], F: ["F3", "A3", "C4"], G: ["G3", "B3", "D4"], Dm: ["D4", "F4", "A4"], Em: ["E4", "G4", "B4"],
  // for the shows that are not in C major all day: a march, a waltz, a rainy night
  D: ["D4", "F#4", "A4"], E: ["E4", "G#4", "B4"], A: ["A3", "C#4", "E4"], Bb: ["A#3", "D4", "F4"], Eb: ["D#4", "G4", "A#4"], Ab: ["G#3", "C4", "D#4"],
  Cm: ["C4", "D#4", "G4"], Fm: ["F3", "G#3", "C4"], Gm: ["G3", "A#3", "D4"], Bm: ["B3", "D4", "F#4"],
  C7: ["C4", "E4", "A#4"], G7: ["G3", "B3", "F4"], D7: ["D4", "F#4", "C5"], E7: ["E4", "G#4", "D5"], A7: ["A3", "C#4", "G4"], B7: ["B3", "D#4", "A4"],
  Am7: ["A3", "C4", "G4"], Dm7: ["D4", "F4", "C5"], Em7: ["E4", "G4", "D5"], Fmaj7: ["F3", "A3", "E4"], Cmaj7: ["C4", "E4", "B4"], Bdim: ["B3", "D4", "F4"],
};
const raise = (name, octaves) => name.replace(/\d/, (d) => String(Number(d) + octaves));
const DRUM = {
  k: (t) => ({ w: "noise", f: 500, f2: 110, t, d: 0.055, v: 0.34 }),
  s: (t) => ({ w: "noise", f: 2600, f2: 1300, t, d: 0.07, v: 0.22 }),
  h: (t) => ({ w: "noise", f: 9000, f2: 9000, t, d: 0.02, v: 0.1 }),
  t: (t) => ({ w: "tri", f: 160, f2: 70, t, d: 0.12, v: 0.4 }), // a low tom, or a taiko
  c: (t) => ({ w: "noise", f: 5200, f2: 3000, t, d: 0.03, v: 0.16 }), // a clap of wood
};
// The channel's tune: one bar over each of C, Am, F, G.
const THEME = [
  ["E5", "G5", "C6", "G5", "E5", "G5", "C6."],
  ["E5", "A5", "C6", "A5", "E5", "A5", "B5."],
  ["F5", "A5", "C6", "A5", "F5", "A5", "D6."],
  ["G5", "B5", "D6", "B5", "G5.", "B5", "D6"],
];

/**
 * `beats` beats of the band. `chords` is one chord per bar (a name from CHORD, or its three notes). `drums` is eight
 * marks, one an eighth: k a kick, s a snare, h a hat. `riff` is one string per bar: eight marks, one an eighth — a
 * digit picks a note of the bar's chord (0 its root, up to 4), "-" rests, "_" holds the note before. `theme` plays
 * bars of THEME instead. `wave` is the lead's sound: "p50", "p25", "p12" (square waves), "tri" or "soft".
 * `drums` may also be sixteen marks, one an eighth over two bars (t a low tom, c a wooden clap). How the bass and the
 * chord under the tune move: `bassStyle` "pulse" (the bounce every eighth), "root" (one long note a bar), "walk"
 * (root, third, fifth, third on the beats) or "octave" (low and high in turn); `arpStyle` "updown" (the quick
 * broken chord), "pluck" (one plucked note a beat, climbing like a koto), "pad" (the chord held soft all bar) or
 * "strum" (the chord on beats 1 and 3) or "waltz" (the chord on the second and third beats of a bar of three).
 * For a tune of its own, in its own key: `scale` is the notes it may use, low to high, and `melody` one string per
 * bar where a digit (or a letter, a = 10) picks a note of the scale, "-" rests and "_" holds. `meter` is eighths a
 * bar (8, or 6 for a waltz), and `swing` (0 to 0.5) pushes every second eighth late, for a shuffle.
 */
export function band(beats, { chords, drums = "k.h.s.h.", bass = 0.5, arp = 0.1, riff = null, theme = null, wave = "p50", lead = 0.28, octave = 1, bassStyle = "pulse", arpStyle = "updown", scale = null, melody = null, meter = 8, swing = 0 }) {
  const voices = [];
  const eighths = Math.round(beats * 2);
  for (let n = 0; n < eighths; n++) {
    const bar = Math.floor(n / meter);
    const chord = chords[bar % chords.length];
    const tones = Array.isArray(chord) ? chord : CHORD[chord]; // a name from CHORD, or three notes from low to high
    const t = n * STEP + (n % 2 ? swing * STEP : 0);
    if (melody) {
      const line = melody[bar % melody.length].replace(/\s/g, "");
      const mark = line[n % meter];
      if (/[0-9a-z]/.test(mark ?? "")) {
        let length = 1;
        while (line[(n % meter) + length] === "_") length++;
        voices.push({ w: wave, f: note(scale[parseInt(mark, 36)]), t, d: STEP * length * 0.9, v: lead, ...(wave === "soft" ? { env: "soft" } : {}) });
      }
    }
    const hit = drums[n % drums.length];
    if (DRUM[hit]) voices.push(DRUM[hit](t));
    const e = n % meter; // the eighth within the bar
    const low = (i) => note(raise(tones[i], -1));
    if (bass && bassStyle === "pulse") voices.push({ w: "tri", f: low(e === 2 || e === 6 ? 2 : 0), t, d: STEP * 0.8, v: bass });
    if (bass && bassStyle === "root" && e === 0) voices.push({ w: "tri", f: low(0), t, d: STEP * (meter - 0.4), v: bass, env: "soft" });
    if (bass && bassStyle === "walk" && e % 2 === 0) voices.push({ w: "tri", f: low([0, 1, 2, 1][e / 2]), t, d: STEP * 1.7, v: bass });
    if (bass && bassStyle === "octave") voices.push({ w: "tri", f: note(raise(tones[0], e % 2 ? 0 : -1)), t, d: STEP * 0.7, v: bass });
    if (arp && arpStyle === "updown") for (let k = 0; k < 2; k++) voices.push({ w: "p25", f: note(tones[[0, 1, 2, 1][(n * 2 + k) % 4]]), t: t + (k * STEP) / 2, d: (STEP / 2) * 0.7, v: arp });
    if (arp && arpStyle === "pluck" && e % 2 === 0) voices.push({ w: "tri", f: note(raise([tones[0], tones[1], tones[2], tones[0]][e / 2], e === 6 ? 1 : 0)), t, d: STEP * 1.8, v: arp * 2.2 });
    if (arp && arpStyle === "pad" && e === 0) for (const tone of tones) voices.push({ w: "soft", f: note(tone), t, d: STEP * (meter - 0.2), v: arp * 1.2, env: "soft" });
    if (arp && arpStyle === "waltz" && (e === 2 || e === 4)) tones.forEach((tone) => voices.push({ w: "p25", f: note(tone), t, d: STEP * 1.2, v: arp }));
    if (arp && arpStyle === "strum" && e % 4 === 0) tones.forEach((tone, k) => voices.push({ w: "p25", f: note(tone), t: t + k * 0.018, d: STEP * 1.5, v: arp }));
    if (riff) {
      const mark = riff[bar % riff.length].replace(/\s/g, "")[n % 8];
      if (/\d/.test(mark)) {
        const ladder = [tones[0], tones[1], tones[2], raise(tones[0], 1), raise(tones[1], 1)];
        let length = 1;
        while (riff[bar % riff.length].replace(/\s/g, "")[(n % 8) + length] === "_") length++;
        voices.push({ w: wave, f: note(raise(ladder[Number(mark)], octave)), t, d: STEP * length * 0.9, v: lead, ...(wave === "soft" ? { env: "soft" } : {}) });
      }
    }
  }
  if (theme) theme.forEach((bar, i) => i * 8 < eighths && voices.push(...seq(wave, THEME[bar], { t: i * 8 * STEP, step: STEP, v: lead, gate: 0.85 }).filter((v) => v.t < beats * BEAT - 0.01)));
  return voices;
}

/** The same voices, `by` beats later. */
export const shifted = (voices, by) => voices.map((v) => ({ ...v, t: v.t + by * BEAT }));
/** One sliding tone, for a noise the game has no effect for. */
export const tone = (w, from, to, d, v = 0.5, extra = {}) => [{ w, f: from, f2: to, t: 0, d, v, ...extra }];
/** The last chord of an episode, on beat `at`. */
const lastChord = (at) => shifted([{ w: "p50", f: note("C6"), t: 0, d: 0.5, v: 0.3 }, { w: "p25", f: note("E5"), t: 0, d: 0.5, v: 0.2 }, { w: "tri", f: note("C3"), t: 0, d: 0.5, v: 0.6 }], at);

const SERIES_MUSIC = {
  hook: () => band(8, { chords: ["C", "Am"], drums: "k.h.s.hk", theme: [0, 1] }),
  cta: (beats) => [...band(beats - 1, { chords: ["C", "Am", "F", "G"], drums: "k.h.s.hk", theme: [0, 1, 2, 3] }), ...lastChord(beats - 1)],
};
const SERIES_CUES = {
  hook: (T) => [[0, "hello", 0.6], [0.7, { say: T.ciao, who: "host" }, 0.8], [3, "bighit", 0.7], [4, "bighit", 0.7], [5, "bighit", 0.7], [6, "star", 0.7]],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, "hello", 0.5]],
};
const VOICES = { host: note("F5"), staff: note("A4"), boss: note("D4"), local: note("A4"), deep: note("D4"), mamma: note("C5"), narrator: note("A3"), high: note("A5") };

// ------------------------------------------------------------------ putting an episode together

/**
 * An episode: `text` is { ja, en }, `scenes` a list of { id, beats, label?, chips?, blink?, draw(g, s) } where s is
 * { b: beats since the scene began, t: seconds since the show began, T: the words, lang }. `music[id]()` gives a
 * scene's band part and `cues[id](T)` its noises as [beat, what, volume], `what` being the name of one of the game's
 * sound effects, { say, who, slow } for a hummed line, or { voices }. `cast` lists the mochi who appear beside the host.
 *
 * The shows that are not the World Trip say so here: `host` is whose channel it is (its face is in the corner, and
 * text.channel its name), `blink` how white the blink at every cut is (0 for none; a scene's own `blink` wins),
 * `finish(g, s, scene)` draws over every scene before the corner labels (the bars of a film, its grain), and
 * `bar` is the colour of the line that shows how far through the video we are. A scene with `chips: false` has no
 * corner labels.
 *
 * `pictures` are the episode's own pictures (name → path under public/), for g.image().
 *
 * `bpm` is the episode's tempo (150 unless said): a beat lasts 60 / bpm seconds, so scenes, cues and `s.b` all follow
 * it, and the band, written at 150, is played at that tempo (its notes are moved and stretched, not re-pitched). The
 * length of an episode is the sum of its scenes' beats at that tempo.
 */
export function makeShow({ id, text, scenes, music = {}, score = null, cues = {}, cast = [], voices = {}, host = HOST, blink = 0.6, finish = null, bar = "#ff4b4b", bpm = 150, pictures = {} }) {
  const tidy = (seconds) => Math.round(seconds * 1000) / 1000; // 150 beats of 0.4 s is not quite 60 in floating point
  const TEXT = Object.fromEntries(Object.keys(SERIES).map((lang) => [lang, { ...SERIES[lang], ...text[lang] }]));
  const beat = 60 / bpm;
  const stretch = beat / BEAT; // the band and its own notes are written in beats of 0.4 s
  const atTempo = (voices) => (stretch === 1 ? voices : voices.map((v) => ({ ...v, t: v.t * stretch, d: v.d * stretch })));
  const line = timeline(scenes, beat);
  const MUSIC = { ...SERIES_MUSIC, ...music };
  const CUES = { ...SERIES_CUES, ...cues };
  const VOICE = { ...VOICES, ...voices };
  const IMAGES = { "pet/happy": "assets/happy.png", ...pictures };
  // Only the ten fighters have back views (they race); the newer cast is seen from the front.
  for (const who of new Set([host, ...cast])) for (const pose of POSES) if (!pose.startsWith("back") || RIDERS.has(who)) IMAGES[`${who}/${pose}`] = `fighters/${who}/${pose}.webp`;
  for (const [who] of FRIENDS) IMAGES[`${who}/win`] = `fighters/${who}/win.webp`;

  /** The channel's name in the corner, where and when we are, and how far through the video. */
  function overlay(g, s, scene, length) {
    const c = g.c;
    if (scene.chips !== false) {
      g.chip(s.T.channel, 78, 66, { size: 19 });
      g.oval(46, 66, 27, 27, "#ffe9b8", INK, 3.5);
      c.save();
      c.beginPath();
      c.arc(46, 66, 25, 0, Math.PI * 2);
      c.clip();
      g.mochi(host, "idle", 46, 104, 62, {});
      c.restore();
      if (scene.label) g.chip(s.T[scene.label], 22, 116, { size: 21, fill: "#fff3c4", scale: pop(s.b, 0.1, 0.4) });
    }
    c.fillStyle = "rgba(255,255,255,0.45)";
    c.fillRect(0, H - 7, W, 7);
    c.fillStyle = bar;
    c.fillRect(0, H - 7, W * clamp(s.t / length), 7);
  }

  // The game's own phone stops before the last card (nobody in the game needs telling about the game).
  const last = line.scenes[line.scenes.length - 1];
  const feature = last.id === "cta" ? last.from : line.duration;

  /** Draws second `t`. `length` is where the line along the bottom is full: the whole show, or `show.feature`. */
  function draw(g, t, lang = "ja", { length = line.duration } = {}) {
    const at = clamp(t, 0, line.duration - 1e-6);
    const scene = line.sceneAt(at);
    const s = { b: (at - scene.from) / beat, t: at, T: TEXT[lang] ?? TEXT.ja, lang };
    const c = g.c;
    c.save();
    c.beginPath();
    c.rect(0, 0, W, H);
    c.clip();
    scene.draw(g, s);
    finish?.(g, s, scene);
    if (scene.from > 0) g.flash((scene.blink ?? blink) * (1 - seg(s.b, 0, 0.3))); // every cut is a blink
    overlay(g, s, scene, length);
    c.restore();
  }

  /** The whole soundtrack as mono samples in [-1, 1]. */
  function soundtrack(lang = "ja", rate = 44100, { music = true } = {}) {
    const T = TEXT[lang] ?? TEXT.ja;
    const out = new Float32Array(Math.round(tidy(line.duration) * rate));
    const mix = (samples, at, gain) => {
      const start = Math.round(at * rate);
      for (let i = 0; i < samples.length && start + i < out.length; i++) out[start + i] += samples[i] * gain;
    };
    // `score` is one song under the whole show, from the first beat to the last, instead of a part per scene.
    if (score && music) mix(synth(atTempo(score(line.duration / beat)), rate), 0, 0.85);
    for (const scene of line.scenes) {
      const part = score ? [] : MUSIC[scene.id]?.(scene.beats) ?? [];
      if (part.length) mix(synth(atTempo(part), rate), scene.from, 0.85);
      for (const [when, what, volume] of CUES[scene.id]?.(T) ?? []) {
        const at = scene.from + when * beat;
        if (typeof what === "string") mix(renderSfx(what, rate), at, volume);
        else if (what.voices) mix(synth(atTempo(what.voices), rate), at, volume);
        else mix(synth(speech(what.say.replace(/\n/g, " "), { pitch: VOICE[what.who], step: what.slow ? 0.07 : 0.045 }), rate), at, volume);
      }
    }
    const fade = Math.round(0.35 * rate);
    for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
    for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * 1.15) * 0.92;
    return out;
  }

  return {
    id,
    host,
    langs: Object.keys(TEXT),
    fps: 30,
    beat,
    bpm,
    duration: tidy(line.duration),
    /** The seconds of the episode itself, without the card for the game at the end. */
    feature: tidy(feature),
    scenes: line.scenes.map(({ id: scene, from, to }) => ({ id: scene, from: tidy(from), to: tidy(to) })),
    /** Every picture the show needs: name → path from the top of the repository. */
    images: IMAGES,
    sprites: "fighters/sprites.json",
    text: TEXT,
    draw,
    soundtrack,
    /** The voices of the show's one song over `beats` beats (at its tempo), when it has one rather than a part per scene. */
    score: score && ((beats) => atTempo(score(beats))),
  };
}
