// Retro game-console sound effects, synthesized from scratch (pulse, triangle, and noise channels),
// and the pet's talking voice: a soft hummed syllable per letter, pitched by its vowel.
// Each mini-game also has a quiet looping tune on the same four channels, like an old console game.
// The synth is pure JavaScript, so the browser and the marketing-video script render identical sounds.

const A4 = 440;
const SEMITONES = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };

/** "C5", "F#4", "Bb3" → frequency in Hz. */
export function note(name) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(name);
  if (!m) throw new Error(`bad note ${name}`);
  const semis = SEMITONES[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (Number(m[3]) - 4) * 12;
  return A4 * 2 ** (semis / 12);
}

/**
 * A melody on one channel. `notes` is a list of note names ("-" is a rest); a trailing "." on a name
 * doubles its length (e.g. "C5.").
 */
export function seq(w, notes, { t = 0, step = 0.1, v = 0.5, gate = 0.9, env } = {}) {
  const voices = [];
  let at = t;
  for (const raw of notes) {
    const long = raw.endsWith(".");
    const name = long ? raw.slice(0, -1) : raw;
    const d = step * (long ? 2 : 1);
    if (name !== "-") voices.push({ w, f: note(name), t: at, d: d * gate, v, env });
    at += d;
  }
  return voices;
}

const slide = (w, from, to, t, d, v = 0.5, extra = {}) => ({ w, f: from, f2: to, t, d, v, ...extra });

/** Every effect is a list of voices: { w: p12|p25|p50|tri|noise|soft, f, f2?, t, d, v, env?: "decay"|"hold"|"soft" }. */
export const SFX = {
  ui: [slide("soft", 520, 392, 0, 0.06, 0.55, { env: "soft" })], // a low, soft pop under every button
  open: [...seq("p25", ["E5", "A5"], { step: 0.045, v: 0.38 })],
  pat: [...seq("p50", ["C6", "E6", "G6"], { step: 0.05, v: 0.42 })],
  shh: [slide("tri", 520, 390, 0, 0.22, 0.6)],
  send: [...seq("p25", ["G5", "C6"], { step: 0.05, v: 0.38 })],
  reply: [...seq("p50", ["E5", "G5", "E6"], { step: 0.06, v: 0.4 })],
  select: [...seq("p12", ["A5", "E6"], { step: 0.04, v: 0.4 })],
  toss: [slide("p25", 300, 1300, 0, 0.28, 0.4), slide("tri", 150, 650, 0, 0.28, 0.5)],
  munch: [slide("noise", 900, 500, 0, 0.07, 0.5), slide("p50", 200, 130, 0, 0.08, 0.4)],
  yum: [
    ...seq("p50", ["C5", "E5", "G5", "C6", "E6", "G6."], { step: 0.075, v: 0.42 }),
    ...seq("tri", ["C4", "-", "G4", "-", "C5."], { step: 0.075, v: 0.55 }),
  ],
  error: [...seq("p50", ["F#3", "C3."], { step: 0.13, v: 0.45, env: "hold" })],
  night: [...seq("tri", ["E5", "C5", "A4", "E4."], { step: 0.2, v: 0.7 })],
  morning: [
    ...seq("p25", ["C5", "E5", "G5", "C6."], { step: 0.11, v: 0.4 }),
    ...seq("tri", ["C4", "-", "E4", "G4."], { step: 0.11, v: 0.55 }),
  ],
  diary: [...seq("p12", ["B5", "E6", "B6."], { step: 0.09, v: 0.38 })],
  turbo: [slide("p25", 220, 1760, 0, 0.3, 0.35), slide("noise", 2000, 9000, 0, 0.3, 0.18)],
  count: [slide("p50", 660, 660, 0, 0.09, 0.42, { env: "hold" })],
  go: [slide("p50", 1320, 1320, 0, 0.3, 0.45)],
  star: [...seq("p50", ["B5", "E6."], { step: 0.06, v: 0.42 })],
  candy: [...seq("p25", ["E6", "G6", "C7."], { step: 0.05, v: 0.4 })],
  cloud: [slide("noise", 3000, 300, 0, 0.3, 0.5), slide("p50", 220, 70, 0, 0.3, 0.4)],
  finish: [
    ...seq("p50", ["G5", "G5", "G5", "C6."], { step: 0.11, v: 0.42 }),
    ...seq("tri", ["C4", "C4", "C4", "C5."], { step: 0.11, v: 0.55 }),
  ],
  shake: [slide("noise", 6000, 6000, 0, 0.03, 0.3), slide("p12", 400, 400, 0, 0.03, 0.25)],
  pon: [slide("noise", 1500, 400, 0, 0.12, 0.5), slide("p50", 520, 260, 0, 0.12, 0.42)],
  tie: [...seq("p25", ["A4", "A4"], { step: 0.11, v: 0.4 })],
  good: [...seq("p50", ["G5", "C6", "E6"], { step: 0.07, v: 0.42 })],
  bad: [...seq("p50", ["E5", "C5", "A4"], { step: 0.09, v: 0.4 })],
  hoi: [slide("p25", 500, 1500, 0, 0.1, 0.42)],
  point: [
    ...seq("p50", ["C6", "E6", "G6", "C7."], { step: 0.07, v: 0.42 }),
    slide("noise", 8000, 8000, 0.21, 0.12, 0.2),
  ],
  safe: [...seq("tri", ["G4", "E4"], { step: 0.1, v: 0.65 })],
  // もちもちファイト: a swing, a pat landing, a big hit, a guard, a special move, a super move, a knock-out.
  swish: [slide("noise", 5000, 1500, 0, 0.06, 0.22)],
  hit: [slide("noise", 1800, 500, 0, 0.07, 0.5), slide("tri", 260, 130, 0, 0.07, 0.6)],
  // もちもちボトル: a pair sliding, turning and landing, hard mochi falling in, and four popping, higher with each link of a chain.
  slip: [slide("p25", 700, 620, 0, 0.03, 0.26)],
  twirl: [slide("p25", 560, 840, 0, 0.05, 0.28)],
  plop: [slide("tri", 300, 150, 0, 0.09, 0.62), slide("noise", 900, 300, 0, 0.05, 0.22)],
  thud: [slide("tri", 180, 70, 0, 0.14, 0.7), slide("noise", 1200, 250, 0, 0.1, 0.4)],
  pop1: [...seq("p50", ["E5", "A5."], { step: 0.055, v: 0.4 }), slide("noise", 4000, 1200, 0, 0.05, 0.2)],
  pop2: [...seq("p50", ["G5", "C6."], { step: 0.055, v: 0.4 }), slide("noise", 4000, 1200, 0, 0.05, 0.2)],
  pop3: [...seq("p50", ["B5", "E6."], { step: 0.055, v: 0.4 }), slide("noise", 4000, 1200, 0, 0.05, 0.2)],
  pop4: [...seq("p50", ["D6", "G6", "B6."], { step: 0.05, v: 0.4 }), slide("noise", 5000, 1500, 0, 0.06, 0.2)],
  // マップ: a knock at the door (とん、とん), and small feet walking off.
  knock: [slide("tri", 210, 120, 0, 0.09, 0.75), slide("noise", 1400, 400, 0, 0.05, 0.3), slide("tri", 210, 120, 0.26, 0.09, 0.75), slide("noise", 1400, 400, 0.26, 0.05, 0.3)],
  steps: [0, 0.2, 0.4, 0.6, 0.8, 1.0].flatMap((t, i) => [slide("tri", i % 2 ? 330 : 290, i % 2 ? 250 : 220, t, 0.07, 0.5), slide("noise", 2400, 900, t, 0.03, 0.14)]),
  // もちもちレース: a cushion caught in sticky mochi, and a lap done.
  sticky: [slide("tri", 240, 90, 0, 0.2, 0.65), slide("noise", 700, 300, 0.02, 0.16, 0.3)],
  lap: [...seq("p50", ["G5", "C6", "E6."], { step: 0.07, v: 0.4 })],
  bighit: [slide("noise", 2400, 300, 0, 0.16, 0.6), slide("tri", 220, 70, 0, 0.18, 0.75), slide("p50", 330, 110, 0, 0.12, 0.3)],
  block: [slide("p12", 300, 240, 0, 0.05, 0.3), slide("noise", 3000, 2600, 0, 0.04, 0.25)],
  special: [slide("p25", 330, 990, 0, 0.14, 0.36), slide("noise", 2000, 6000, 0.02, 0.12, 0.18)],
  superfx: [
    ...seq("p50", ["C5", "E5", "G5", "C6", "E6", "G6."], { step: 0.05, v: 0.4 }),
    slide("tri", 110, 440, 0, 0.35, 0.6, { env: "hold" }),
    slide("noise", 1000, 9000, 0.1, 0.3, 0.2),
  ],
  ko: [slide("noise", 3000, 200, 0, 0.4, 0.55), ...seq("tri", ["G4", "E4", "C4", "G3."], { step: 0.11, v: 0.7 }), ...seq("p50", ["G5", "E5", "C5", "G4."], { step: 0.11, v: 0.34 })],
  win: [
    ...seq("p50", ["C5", "C5", "C5", "E5", "G5", "E5", "G5.", "C6."], { step: 0.11, v: 0.42 }),
    ...seq("p25", ["E4", "E4", "E4", "G4", "C5", "G4", "C5.", "E5."], { step: 0.11, v: 0.28 }),
    ...seq("tri", ["C3", "-", "C3", "-", "G3", "-", "G3.", "C4."], { step: 0.11, v: 0.6 }),
  ],
  lose: [
    ...seq("p50", ["G4", "F#4", "F4", "E4."], { step: 0.16, v: 0.4 }),
    ...seq("tri", ["C4", "B3", "Bb3", "A3."], { step: 0.16, v: 0.55 }),
  ],
  // Evolution: "huh?" → a long rising charge (matches the 2.8 s flash) → fanfare.
  huh: [...seq("p25", ["E5", "-", "E5", "B5."], { step: 0.07, v: 0.4 })],
  charge: [
    ...Array.from({ length: 28 }, (_, i) => slide("p25", 220 * 2 ** (i / 12), 233 * 2 ** (i / 12), i * 0.1, 0.085, 0.3 + i * 0.004, { env: "hold" })),
    slide("tri", 55, 220, 0, 2.8, 0.6, { env: "hold" }),
    slide("noise", 400, 9000, 1.6, 1.2, 0.22, { env: "hold" }),
  ],
  evolved: [
    slide("noise", 9000, 1200, 0, 0.25, 0.4),
    ...seq("p50", ["G5", "C6", "E6", "G6", "-", "E6", "G6.", "C7.", "C7."], { step: 0.1, v: 0.42 }),
    ...seq("p25", ["E5", "G5", "C6", "E6", "-", "C6", "E6.", "G6.", "G6."], { step: 0.1, v: 0.3 }),
    ...seq("tri", ["C4", "-", "C4", "C4", "-", "G3", "C4.", "C4.", "C3."], { step: 0.1, v: 0.65 }),
  ],
  hello: [
    ...seq("p50", ["C5", "G5", "E5", "C6."], { step: 0.09, v: 0.42 }),
    ...seq("tri", ["C4", "-", "G4", "C5."], { step: 0.09, v: 0.55 }),
  ],
};

const DUTY = { p12: 0.125, p25: 0.25, p50: 0.5 };
const TAU = 2 * Math.PI;

/** Mixes voices into mono samples in [-1, 1]. */
export function synth(voices, rate = 44100) {
  const end = Math.max(0, ...voices.map((v) => v.t + v.d));
  const out = new Float32Array(Math.ceil((end + 0.02) * rate));
  for (const voice of voices) {
    const { w, f, f2 = f, t, d, v = 0.5, env = "decay" } = voice;
    const start = Math.round(t * rate);
    const n = Math.max(1, Math.round(d * rate));
    const release = Math.min(n, Math.round(0.004 * rate));
    let phase = 0;
    let lfsr = 1;
    let bit = 1;
    for (let i = 0; i < n && start + i < out.length; i++) {
      const p = i / n;
      const freq = f * (f2 / f) ** p;
      phase += freq / rate;
      let s;
      if (w === "noise") {
        // 15-bit shift register clocked at `freq`, as in old console noise channels.
        while (phase >= 1) {
          phase -= 1;
          const fb = (lfsr ^ (lfsr >> 1)) & 1;
          lfsr = (lfsr >> 1) | (fb << 14);
          bit = lfsr & 1 ? 1 : -1;
        }
        s = bit;
      } else {
        phase -= Math.floor(phase);
        if (w === "tri") s = Math.round((1 - 4 * Math.abs(phase - 0.5)) * 7.5) / 7.5;
        else if (w === "soft") s = (Math.sin(TAU * phase) + 0.22 * Math.sin(2 * TAU * phase)) / 1.15; // a round hum
        else s = phase < DUTY[w] ? 1 : -1;
      }
      let level;
      if (env === "soft") {
        // The pet's voice swells in and melts away, with no steps and no edges.
        const attack = Math.min(n / 3, 0.014 * rate);
        level = i < attack ? 0.5 - 0.5 * Math.cos((Math.PI * i) / attack) : 0.5 + 0.5 * Math.cos((Math.PI * (i - attack)) / (n - attack));
      } else {
        // 4-bit volume steps, with a tiny fade at the very end so notes do not click.
        level = env === "hold" ? 1 : Math.ceil((1 - p) * 15) / 15;
      }
      if (n - i < release) level *= (n - i) / release;
      out[start + i] += s * v * level * 0.5;
    }
  }
  for (let i = 0; i < out.length; i++) out[i] = Math.max(-1, Math.min(1, out[i]));
  return out;
}

/**
 * The pulse channels sound an octave below what the table says: the bright chip notes were piercing.
 * Effects whose pulse part already dips under 200 Hz (the error buzz, munching, the cloud) are low enough and stay.
 */
const LOW_ENOUGH = 200;
export function mellow(voices) {
  const pulses = voices.filter((v) => v.w in DUTY);
  if (!pulses.length || Math.min(...pulses.map((v) => Math.min(v.f, v.f2 ?? v.f))) < LOW_ENOUGH) return voices;
  return voices.map((v) => (v.w in DUTY ? { ...v, f: v.f / 2, f2: (v.f2 ?? v.f) / 2 } : v));
}

export const renderSfx = (name, rate) => synth(mellow(SFX[name] ?? []), rate);

// ------------------------------------------------------------------ talking voice

// The pet babbles its lines aloud: one short sung syllable per letter, its pitch chosen by the vowel,
// so the same line always sounds the same and different lines have different tunes.
const KANA = {
  a: "あかさたなはまやらわがざだばぱぁゃゎ",
  i: "いきしちにひみりぎじぢびぴぃゐ",
  u: "うくすつぬふむゆるぐずづぶぷぅゅっゔ",
  e: "えけせてねへめれげぜでべぺぇゑ",
  o: "おこそとのほもよろをごぞどぼぽぉょ",
  n: "ん",
};
const LATIN = { a: "a", i: "iy", u: "uw", e: "e", o: "o" };
const VOWEL_OF = new Map();
for (const table of [KANA, LATIN]) for (const [vowel, chars] of Object.entries(table)) for (const ch of chars) VOWEL_OF.set(ch, vowel);

/** Semitones above the voice's own pitch for each vowel: bright vowels sit high, round ones low. */
const VOWEL_STEP = { a: 0, i: 5, u: 3, e: 2, o: -2, n: -4 };
const WOBBLE = [0, 1, 0, -1]; // consonants colour the note a little
const SYLLABLE = 0.09; // seconds: long enough to melt into the next one
const PHRASE_END = /[。．.!?！？、,，…\n]/u;

/** The vowel a letter is sung on; "-" holds the one before (ー); null for spaces, marks, and emoji. */
export function vowelOf(ch) {
  if (ch === "ー") return "-";
  const lower = ch.toLowerCase();
  const code = lower.codePointAt(0);
  const kana = code >= 0x30a1 && code <= 0x30f6 ? String.fromCodePoint(code - 0x60) : lower;
  if (VOWEL_OF.has(kana)) return VOWEL_OF.get(kana);
  if (!/[\p{L}\p{N}]/u.test(ch)) return null;
  return "aiueo"[code % 5]; // kanji, consonants, digits: any vowel, but always the same one
}

const STAGE_STEP = { baby: 5, child: 3, kid: 0, grown: -2 };

/** Each pet's own pitch in Hz: younger is higher, and every form sits a little apart from the others. */
export function voicePitch({ stage, id } = {}) {
  let hash = 0;
  for (const ch of String(id ?? "")) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;
  return note("D5") * 2 ** (((STAGE_STEP[stage] ?? 0) + (hash % 5) - 2) / 12);
}

/**
 * The voices for one spoken line. `step` is the seconds each letter takes to appear, so the voice keeps
 * time with the typing; a syllable sounds at most every `gap` seconds; nothing starts after `max`.
 */
export function speech(text, { pitch = note("D5"), step = 0.038, gap = 0.07, max = Infinity } = {}) {
  const voices = [];
  let last = -Infinity;
  let held = "a";
  let sink = 0; // a phrase drifts down as it goes, like a real voice
  let tail = null; // the latest syllable of the phrase, for ? and !
  [...text].forEach((ch, i) => {
    const at = i * step;
    if (at > max) return;
    let vowel = vowelOf(ch);
    if (vowel === null) {
      if (tail && /[?？]/u.test(ch)) {
        for (const v of tail) Object.assign(v, { f2: v.f2 * 2 ** (5 / 12), d: 0.15 }); // a question lifts
      } else if (tail && /[!！]/u.test(ch)) {
        for (const v of tail) Object.assign(v, { f: v.f * 2 ** (3 / 12), f2: v.f2 * 2 ** (3 / 12), v: v.v * 1.2, d: 0.12 });
      }
      if (PHRASE_END.test(ch)) {
        sink = 0;
        tail = null;
      }
      return;
    }
    if (vowel === "-") vowel = held;
    held = vowel;
    if (at - last < gap - 1e-9) return;
    last = at;
    const f = pitch * 2 ** ((VOWEL_STEP[vowel] + WOBBLE[ch.codePointAt(0) % 4] - sink) / 12);
    // Each syllable is a soft hum that scoops up into its note, with a breath of warmth an octave below.
    tail = [
      { w: "soft", f: f * 0.93, f2: f, t: at, d: SYLLABLE, v: 0.5, env: "soft" },
      { w: "soft", f: f * 0.465, f2: f / 2, t: at, d: SYLLABLE, v: 0.14, env: "soft" },
    ];
    voices.push(...tail);
    sink = Math.min(3, sink + 0.25);
  });
  return voices;
}

// ------------------------------------------------------------------ game music

const beats = (notes) => notes.reduce((n, raw) => n + (raw.endsWith(".") ? 2 : 1), 0);

// What the backing channels play under each chord: the second pulse runs up and down `arp` in sixteenths,
// and the triangle bass bounces between the two `bass` notes.
const CHORDS = {
  C: { arp: ["C4", "E4", "G4", "E4"], bass: ["C3", "G3"] },
  Am: { arp: ["A3", "C4", "E4", "C4"], bass: ["A2", "E3"] },
  F: { arp: ["A3", "C4", "F4", "C4"], bass: ["F3", "C3"] },
  G: { arp: ["B3", "D4", "G4", "D4"], bass: ["G3", "D3"] },
};

// Drums on the noise channel: k = kick, s = snare, h = hi-hat.
const DRUMS = {
  k: (t) => slide("noise", 500, 110, t, 0.055, 0.34),
  s: (t) => slide("noise", 2600, 1300, t, 0.07, 0.22),
  h: (t) => slide("noise", 9000, 9000, t, 0.02, 0.1),
};

/**
 * A looping tune for the four channels of an old game console: a square-wave lead, a second pulse running
 * arpeggios, a triangle bass, and noise drums. `lead` is in eighth notes (as for seq), `chords` names one
 * chord per bar, and `beat` is the drum pattern for the eight eighths of a bar ("." is a rest).
 * Everything is in C, as the effects are.
 */
function tune({ step, chords, beat, lead }) {
  if (beats(lead) !== chords.length * 8) throw new Error(`the lead is ${beats(lead)} eighths long, not ${chords.length * 8}`);
  const bar = step * 8;
  const voices = seq("p50", lead, { step, v: 0.3, gate: 0.85 });
  chords.forEach((name, i) => {
    const t = i * bar;
    const { arp, bass } = CHORDS[name];
    const [root, fifth] = bass;
    voices.push(...seq("p25", [...arp, ...arp, ...arp, ...arp], { t, step: step / 2, v: 0.11, gate: 0.7 }));
    voices.push(...seq("tri", [root, root, fifth, root, root, root, fifth, root], { t, step, v: 0.5, gate: 0.8 }));
    [...beat].forEach((hit, n) => DRUMS[hit] && voices.push(DRUMS[hit](t + n * step)));
  });
  return { length: chords.length * bar, voices };
}

// One line of lead per bar.
export const MUSIC = {
  // 2048: an easy stroll, for thinking.
  watch2048: tune({
    step: 0.22,
    chords: ["C", "Am", "F", "G", "C", "Am", "F", "G"],
    beat: "k.h.s.h.",
    lead: [
      ...["E5.", "G5", "E5", "C5.", "D5", "E5"],
      ...["C5.", "E5", "C5", "A4.", "-."],
      ...["A4", "C5", "F5.", "E5", "D5", "C5."],
      ...["D5.", "B4", "D5", "G5.", "-."],
      ...["E5.", "G5", "E5", "C5.", "D5", "E5"],
      ...["E5.", "C5", "E5", "G5.", "E5."],
      ...["F5", "E5", "D5", "C5", "A4.", "C5."],
      ...["D5.", "G4", "B4", "D5.", "-."],
    ],
  }),
  // Star catch: a dash.
  starcatch: tune({
    step: 0.14,
    chords: ["C", "F", "G", "C", "Am", "F", "G", "C"],
    beat: "khshkhsh",
    lead: [
      ...["C5", "C5", "E5", "G5.", "E5", "C5", "E5"],
      ...["F5", "F5", "A4", "C5.", "A4", "C5", "F5"],
      ...["G5", "G5", "D5", "B4.", "D5", "G5."],
      ...["E5", "D5", "C5.", "G4", "C5", "-."],
      ...["A4", "C5", "E5", "C5", "A4", "C5", "E5."],
      ...["F5", "E5", "D5", "C5", "A4", "C5", "F5."],
      ...["G5.", "D5", "G5", "B4", "D5", "G5", "D5"],
      ...["E5", "G5", "E5", "C5.", "-", "G4."],
    ],
  }),
  // Cat teaser: creeping up on tiptoe, then a scamper.
  nekojarashi: tune({
    step: 0.16,
    chords: ["Am", "Am", "F", "G", "Am", "F", "G", "C"],
    beat: "k.h.k.hs",
    lead: [
      ...["A4", "-", "C5", "-", "E5", "D5", "C5", "-"],
      ...["A4", "-", "C5", "-", "E5.", "-."],
      ...["F5", "-", "E5", "-", "D5", "C5", "A4", "-"],
      ...["B4", "-", "D5", "-", "G5.", "-."],
      ...["A4", "C5", "E5", "C5", "A4", "C5", "E5", "-"],
      ...["F5", "E5", "D5", "C5", "A4.", "C5."],
      ...["D5", "-", "D5", "B4", "G4.", "B4."],
      ...["C5.", "E5", "G5", "C5.", "-."],
    ],
  }),
  // Mochi Fight: a quick march, fists up.
  mochifight: tune({
    step: 0.13,
    chords: ["Am", "Am", "F", "G", "Am", "Am", "F", "G"],
    beat: "k.hsk.hs",
    lead: [
      ...["A4", "A4", "C5", "A4", "E5.", "C5", "A4"],
      ...["A4", "C5", "E5", "G5", "E5", "C5", "A4", "-"],
      ...["F5", "F5", "A4", "C5", "F5.", "E5", "C5"],
      ...["G5", "-", "D5", "G5", "B4", "D5", "G5", "-"],
      ...["A4", "A4", "C5", "A4", "E5.", "C5", "E5"],
      ...["G5", "E5", "C5", "E5", "A4", "C5", "E5", "-"],
      ...["F5", "E5", "D5", "C5", "A4", "C5", "F5", "G5"],
      ...["G5.", "D5", "B4", "G4.", "B4."],
    ],
  }),
  // Mochi Race: flat out, wind in the face.
  mochirace: tune({
    step: 0.127,
    chords: ["C", "C", "F", "G", "Am", "F", "G", "C"],
    beat: "khkhkhsh",
    lead: [
      ...["G4", "C5", "E5", "G5.", "E5", "C5", "E5"],
      ...["G5", "E5", "C5", "E5.", "G4", "C5", "E5"],
      ...["A4", "C5", "F5", "F5.", "C5", "A4", "C5"],
      ...["B4", "D5", "G5", "D5", "B4", "G5.", "-"],
      ...["A4", "C5", "E5", "C5", "E5.", "D5", "C5"],
      ...["F5", "E5", "C5", "A4", "C5", "F5", "C5", "A4"],
      ...["G4", "B4", "D5", "B4", "D5", "G5", "D5", "-"],
      ...["E5.", "C5", "G4", "C5.", "-."],
    ],
  }),
  // Mochi Baseball: an afternoon at the ballpark, the organ in the stands.
  mochibaseball: tune({
    step: 0.15,
    chords: ["C", "C", "F", "G", "C", "Am", "F", "G"],
    beat: "k.hsk.hs",
    lead: [
      ...["G4", "C5", "E5.", "C5", "G4", "C5", "-"],
      ...["E5", "D5", "C5", "E5", "G5.", "E5."],
      ...["A4", "C5", "F5.", "C5", "A4", "C5", "-"],
      ...["G5", "F5", "D5", "B4", "D5.", "G4."],
      ...["G4", "C5", "E5.", "G5", "E5", "C5", "E5"],
      ...["A4.", "E5", "C5", "A4", "C5", "E5", "-"],
      ...["F5", "E5", "F5", "A4", "C5.", "F5."],
      ...["G5.", "B4", "D5", "G5.", "-."],
    ],
  }),
  // Mochi Bottle: plop, plop, plop down the scale, then a little climb back at the other bottle.
  mochibottle: tune({
    step: 0.17,
    chords: ["C", "G", "Am", "F", "C", "G", "F", "C"],
    beat: "k.hsk.h.",
    lead: [
      ...["G5", "E5", "C5", "-", "G5", "E5", "C5", "-"],
      ...["G5", "D5", "B4", "-", "D5.", "G4."],
      ...["E5", "C5", "A4", "-", "E5", "C5", "A4", "C5"],
      ...["F5.", "A4", "C5", "F5.", "-."],
      ...["C5", "E5", "G5", "E5", "C5", "E5", "G5."],
      ...["B4", "D5", "G5", "D5", "B4.", "D5."],
      ...["A4", "C5", "F5", "E5", "D5", "C5", "A4", "B4"],
      ...["C5.", "G4", "C5", "E5.", "-."],
    ],
  }),
  // Link the Rails: a little train clicking along its track.
  mochirail: tune({
    step: 0.16,
    chords: ["C", "F", "C", "G", "Am", "F", "G", "C"],
    beat: "kh.hkhsh",
    lead: [
      ...["E5", "G5", "E5", "C5", "E5.", "G5."],
      ...["F5", "A4", "C5", "F5", "E5.", "C5."],
      ...["E5", "E5", "G5", "E5", "C5.", "G4."],
      ...["B4", "D5", "G5.", "D5", "B4", "-."],
      ...["A4", "C5", "E5", "C5", "A4.", "E5."],
      ...["F5.", "E5", "D5", "C5", "A4", "C5."],
      ...["D5", "G4", "B4", "D5", "G5", "D5", "B4."],
      ...["C5.", "E5", "G5", "C5.", "-."],
    ],
  }),
  // Shiwayose: a music box at story time. It plays over the cover only, and stops when the light fails.
  shiwayose: tune({
    step: 0.24,
    chords: ["C", "G", "Am", "F", "C", "G", "F", "C"],
    beat: "h...h...",
    lead: [
      ...["G5.", "E5", "C5", "E5.", "G5."],
      ...["D5.", "B4", "G4", "B4.", "D5."],
      ...["E5.", "C5", "A4", "C5.", "E5."],
      ...["F5.", "C5", "A4", "C5.", "-."],
      ...["G5", "E5.", "C5", "E5.", "G5."],
      ...["D5", "G5.", "D5", "B4.", "G4."],
      ...["A4", "C5", "F5", "E5", "D5.", "A4."],
      ...["C5.", "G4", "E5", "C5.", "-."],
    ],
  }),
  // Acchi-muite-hoi: a cheeky back-and-forth.
  acchimuite: tune({
    step: 0.18,
    chords: ["C", "C", "F", "G", "C", "Am", "G", "C"],
    beat: "k.shk.sh",
    lead: [
      ...["C5.", "E5", "G5", "-", "G5", "E5."],
      ...["C5.", "E5", "G5", "E5", "C5", "G4."],
      ...["F5.", "A4", "C5", "-", "C5", "F5."],
      ...["G5", "F5", "D5.", "B4.", "-."],
      ...["C5.", "E5", "G5", "-", "G5", "E5."],
      ...["E5.", "C5", "A4", "C5", "E5", "C5."],
      ...["D5", "D5", "B4", "D5", "G5.", "D5."],
      ...["C5.", "G4.", "C5.", "-."],
    ],
  }),
};

/** One pass of a tune, cut to exactly its length so it loops without a seam. */
export function renderMusic(name, rate = 44100) {
  const { voices, length } = MUSIC[name];
  const pass = new Float32Array(Math.round(length * rate)); // a tune may end on a rest, so pad as well as cut
  pass.set(synth(voices, rate).subarray(0, pass.length));
  return pass;
}

// ------------------------------------------------------------------ browser player

const KEY = "charatchi-sound";
let enabled = true;
try {
  enabled = globalThis.localStorage?.getItem(KEY) !== "off";
} catch {
  /* private mode: keep the default */
}
let ctx = null;
const buffers = new Map();
const lastAt = new Map();

export const soundOn = () => enabled;

export function setSound(on) {
  enabled = Boolean(on);
  try {
    localStorage.setItem(KEY, enabled ? "on" : "off");
  } catch {
    /* ignore */
  }
  if (enabled) play("select");
  retune();
}

function context() {
  const Ctor = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!Ctor) return null;
  ctx ??= new Ctor();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

/** Browsers only allow sound after a tap or key press; call this from one. */
export function unlockSound() {
  if (enabled) context();
}

/** The running audio context, or null. Never creates one outside a user gesture: unlockSound() does that. */
function running() {
  if (!enabled || !ctx || globalThis.document?.hidden) return null;
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function start(audio, buffer, volume) {
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const gain = audio.createGain();
  gain.gain.value = 0.5 * volume;
  source.connect(gain).connect(audio.destination);
  source.start();
  return { source, gain };
}

function bufferOf(audio, samples) {
  const buffer = audio.createBuffer(1, samples.length, audio.sampleRate);
  buffer.getChannelData(0).set(samples);
  return buffer;
}

/** Effects sit well under the pet's voice, so the talking is what you hear first. */
const SFX_LEVEL = 0.45;

/** Play an effect. `gap` (ms) drops repeats of the same effect that come too close together. */
export function play(name, { volume = 1, gap = 0 } = {}) {
  if (!SFX[name]) return;
  try {
    const audio = running();
    if (!audio) return;
    const now = audio.currentTime;
    if (gap && now - (lastAt.get(name) ?? -1) < gap / 1000) return;
    lastAt.set(name, now);
    let buffer = buffers.get(name);
    if (!buffer) {
      buffer = bufferOf(audio, renderSfx(name, audio.sampleRate));
      buffers.set(name, buffer);
    }
    start(audio, buffer, volume * SFX_LEVEL);
  } catch {
    /* sound is never worth breaking the game for */
  }
}

let talking = null;

/** Stop the pet's voice mid-line (it fades in a blink, so it never clicks). */
export function hush() {
  const voice = talking;
  talking = null;
  if (!voice) return;
  try {
    const now = voice.audio.currentTime;
    voice.gain.gain.setTargetAtTime(0, now, 0.012);
    voice.source.stop(now + 0.08);
  } catch {
    /* already over */
  }
}

/** The pet says `text` aloud in its babble voice; a new line cuts the old one off. Options as for speech(). */
export function speak(text, { volume = 0.8, ...options } = {}) {
  hush();
  try {
    const audio = running();
    if (!audio) return;
    const voices = speech(text, options);
    if (!voices.length) return;
    talking = { audio, ...start(audio, bufferOf(audio, synth(voices, audio.sampleRate)), volume) };
  } catch {
    /* sound is never worth breaking the game for */
  }
}

/** Music sits under everything else. */
const MUSIC_LEVEL = 0.25;
const tunes = new Map();
let wanted = null; // the tune that should be playing
let band = null; // the one that is

/** Start a game's looping tune, or stop the music with no name. It waits out a muted switch or a hidden tab. */
export function music(name) {
  wanted = MUSIC[name] ? name : null;
  retune();
}

function retune() {
  try {
    const audio = wanted ? running() : null;
    if (band && (!audio || band.name !== wanted)) {
      const now = band.audio.currentTime;
      band.gain.gain.setTargetAtTime(0, now, 0.08);
      band.source.stop(now + 0.5);
      band = null;
    }
    if (!audio || band) return;
    let buffer = tunes.get(wanted);
    if (!buffer) {
      buffer = bufferOf(audio, renderMusic(wanted, audio.sampleRate));
      tunes.set(wanted, buffer);
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const gain = audio.createGain();
    gain.gain.value = 0.5 * MUSIC_LEVEL;
    source.connect(gain).connect(audio.destination);
    source.start();
    band = { audio, source, gain, name: wanted };
  } catch {
    /* sound is never worth breaking the game for */
  }
}

globalThis.document?.addEventListener?.("visibilitychange", retune);
