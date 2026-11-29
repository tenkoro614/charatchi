// Retro game-console sound effects, synthesized from scratch (pulse, triangle, and noise channels).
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

/** Every effect is a list of voices: { w: p12|p25|p50|tri|noise, f, f2?, t, d, v, env?: "decay"|"hold" }. */
export const SFX = {
  ui: [slide("p25", 1040, 1040, 0, 0.035, 0.35)],
  open: [...seq("p25", ["E5", "A5"], { step: 0.045, v: 0.38 })],
  pat: [...seq("p50", ["C6", "E6", "G6"], { step: 0.05, v: 0.42 })],
  shh: [slide("tri", 520, 390, 0, 0.22, 0.6)],
  talk: [slide("p25", 700, 700, 0, 0.022, 0.2)],
  send: [...seq("p25", ["G5", "C6"], { step: 0.05, v: 0.38 })],
  reply: [...seq("p50", ["E5", "G5", "E6"], { step: 0.06, v: 0.4 })],
  select: [...seq("p12", ["A5", "E6"], { step: 0.04, v: 0.4 })],
  toss: [slide("p25", 300, 1300, 0, 0.28, 0.4), slide("tri", 150, 650, 0, 0.28, 0.5)],
  munch: [slide("noise", 900, 500, 0, 0.07, 0.5), slide("p50", 200, 130, 0, 0.08, 0.4)],
  yum: [
    ...seq("p50", ["C5", "E5", "G5", "C6", "E6", "G6."], { step: 0.075, v: 0.42 }),
    ...seq("tri", ["C4", "-", "G4", "-", "C5."], { step: 0.075, v: 0.55 }),
  ],
  full: [...seq("p50", ["E5", "C5"], { step: 0.11, v: 0.4 })],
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
        else s = phase < DUTY[w] ? 1 : -1;
      }
      // 4-bit volume steps, with a tiny fade at the very end so notes do not click.
      let level = env === "hold" ? 1 : Math.ceil((1 - p) * 15) / 15;
      if (n - i < release) level *= (n - i) / release;
      out[start + i] += s * v * level * 0.5;
    }
  }
  for (let i = 0; i < out.length; i++) out[i] = Math.max(-1, Math.min(1, out[i]));
  return out;
}

export const renderSfx = (name, rate) => synth(SFX[name] ?? [], rate);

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

/** Play an effect. `gap` (ms) drops repeats of the same effect that come too close together. */
export function play(name, { volume = 1, gap = 0 } = {}) {
  if (!enabled || !SFX[name] || globalThis.document?.hidden) return;
  try {
    const audio = ctx ?? null;
    // Never create the context outside a user gesture: unlockSound() does that.
    if (!audio || audio.state !== "running") {
      if (audio?.state === "suspended") audio.resume().catch(() => {});
      if (!audio) return;
    }
    const now = audio.currentTime;
    if (gap && now - (lastAt.get(name) ?? -1) < gap / 1000) return;
    lastAt.set(name, now);
    let buffer = buffers.get(name);
    if (!buffer) {
      const samples = renderSfx(name, audio.sampleRate);
      buffer = audio.createBuffer(1, samples.length, audio.sampleRate);
      buffer.getChannelData(0).set(samples);
      buffers.set(name, buffer);
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    const gain = audio.createGain();
    gain.gain.value = 0.5 * volume;
    source.connect(gain).connect(audio.destination);
    source.start();
  } catch {
    /* sound is never worth breaking the game for */
  }
}
