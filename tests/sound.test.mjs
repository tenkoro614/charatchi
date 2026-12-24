import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { SFX, MUSIC, renderSfx, renderMusic, synth, note, seq, mellow, play, speak, hush, music, speech, vowelOf, voicePitch } from "../public/sound.js";

test("notes map to equal-tempered pitches", () => {
  assert.equal(note("A4"), 440);
  assert.ok(Math.abs(note("C5") - 523.25) < 0.01);
  assert.equal(seq("p50", ["C5", "-", "E5."], { step: 0.1 }).length, 2);
});

test("every effect renders audible samples that never clip", () => {
  for (const name of Object.keys(SFX)) {
    const samples = renderSfx(name, 22050);
    assert.ok(samples.length > 0 && samples.length < 4 * 22050, `${name} length`);
    let peak = 0;
    for (const s of samples) peak = Math.max(peak, Math.abs(s));
    assert.ok(peak > 0.05 && peak <= 1, `${name} peak ${peak}`);
  }
});

test("bright effects play an octave down, and ones that are already low keep their pitch", () => {
  const top = (voices) => Math.max(...voices.filter((v) => v.w !== "noise").map((v) => Math.max(v.f, v.f2 ?? v.f)));
  assert.equal(top(mellow(SFX.pat)), top(SFX.pat) / 2);
  assert.equal(top(mellow(SFX.go)), 2 * top(mellow(SFX.count)), "go still answers the countdown an octave up");
  for (const name of ["error", "munch", "cloud", "ui", "night"]) assert.deepEqual(mellow(SFX[name]), SFX[name], name);
  assert.deepEqual(mellow(SFX.win).filter((v) => v.w === "tri"), SFX.win.filter((v) => v.w === "tri"), "the bass line stays");
  for (const name of Object.keys(SFX)) assert.ok(top(mellow(SFX[name])) < 1100, `${name} ${top(mellow(SFX[name]))}`);
});

test("playing without a browser audio context is a silent no-op", () => {
  assert.doesNotThrow(() => play("yum"));
  assert.doesNotThrow(() => play("no-such-sound"));
  assert.doesNotThrow(() => speak("こんにちは"));
  assert.doesNotThrow(() => hush());
  assert.doesNotThrow(() => music("starcatch"));
  assert.doesNotThrow(() => music(null));
});

test("every mini-game has a console-style tune that stays low, fills its bars, and loops cleanly", async () => {
  const app = await fs.readFile(new URL("../public/app.js", import.meta.url), "utf8");
  const games = [.../const GAME_STARTERS = \{([^}]+)\}/.exec(app)[1].matchAll(/(\w+):/g)].map((m) => m[1]);
  assert.deepEqual(Object.keys(MUSIC).sort(), games.sort());
  for (const [name, { voices, length }] of Object.entries(MUSIC)) {
    const bar = length / 8;
    const on = (w) => voices.filter((v) => v.w === w);
    assert.ok(length > 8 && length < 30, `${name} lasts ${length}`);
    // The four channels of an old console: lead, arpeggio, bass, drums.
    for (const w of ["p50", "p25", "tri", "noise"]) assert.ok(on(w).length >= 8, `${name} has no ${w} part`);
    assert.ok(voices.every((v) => v.w !== "soft"), name);
    for (const v of voices) assert.ok(v.t >= 0 && v.t + v.d <= length + 1e-9, `${name}: a note runs past the end`);
    for (const v of on("p50")) assert.ok(v.f >= note("G4") - 1e-6 && v.f <= note("G5") + 1e-6, `${name}: lead at ${v.f} Hz`);
    for (const v of on("tri")) assert.ok(v.f >= note("A2") - 1e-6 && v.f <= note("G3") + 1e-6, `${name}: bass at ${v.f} Hz`);
    for (let b = 0; b < 8; b++) {
      for (const w of ["p50", "p25", "tri", "noise"]) assert.ok(on(w).some((v) => v.t >= b * bar - 1e-9 && v.t < (b + 1) * bar), `${name}: bar ${b + 1} has no ${w}`);
    }

    const samples = renderMusic(name, 22050);
    assert.equal(samples.length, Math.round(length * 22050));
    let peak = 0;
    for (const s of samples) peak = Math.max(peak, Math.abs(s));
    assert.ok(peak > 0.1 && peak < 0.9, `${name} peak ${peak}`);
    assert.ok(Math.abs(samples.at(-1)) < 0.01, `${name}: the loop would click`);
  }
});

test("every effect the game plays exists", async () => {
  for (const file of ["public/app.js", "public/games/starcatch.js", "public/games/acchimuite.js", "public/games/watch2048.js", "public/games/nekojarashi.js", "public/games/mochibottle.js", "public/games/mochirail.js"]) {
    const source = await fs.readFile(new URL(`../${file}`, import.meta.url), "utf8");
    for (const [, name] of source.matchAll(/play\("([a-z]+)"/g)) assert.ok(SFX[name], `${file}: ${name}`);
  }
});

test("letters are sung on their vowel, in kana, katakana, and Latin alike", () => {
  assert.deepEqual([..."あきすても"].map(vowelOf), ["a", "i", "u", "e", "o"]);
  assert.deepEqual([..."カキクケコン"].map(vowelOf), ["a", "i", "u", "e", "o", "n"]);
  assert.deepEqual([..."AeIoU"].map(vowelOf), ["a", "e", "i", "o", "u"]);
  assert.equal(vowelOf("ー"), "-");
  for (const ch of [" ", "。", "!", "…", "🍣", "\n"]) assert.equal(vowelOf(ch), null, JSON.stringify(ch));
  for (const ch of ["食", "k", "7"]) assert.match(vowelOf(ch), /^[aiueo]$/, ch);
});

test("a spoken line keeps time with the typing and stays quiet through pauses", () => {
  const step = 0.038;
  const line = "おなかすいた… ごはん！";
  const voices = speech(line, { step });
  assert.deepEqual(voices, speech(line, { step }), "the same line always sounds the same");
  const starts = [...new Set(voices.map((v) => v.t))];
  assert.ok(starts.length >= 4 && starts.length <= [...line].length);
  for (let i = 1; i < starts.length; i++) assert.ok(starts[i] - starts[i - 1] >= 0.07 - 1e-9, "syllables never pile up");
  const chars = [...line];
  for (const at of starts) assert.notEqual(vowelOf(chars[Math.round(at / step)]), null, "only letters are voiced");
  assert.equal(speech("…！？ 🍣").length, 0);
  assert.ok(Math.max(...speech(line.repeat(5), { step, max: 0.5 }).map((v) => v.t)) <= 0.5);

  const samples = synth(voices, 22050);
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  assert.ok(peak > 0.05 && peak <= 1, `peak ${peak}`);
});

test("questions lift, exclamations jump, and every pet has its own pitch", () => {
  const lead = (text) => speech(text).at(-2); // the main hum of the last syllable; its warm octave follows it
  const plain = lead("なに");
  const asked = lead("なに？");
  const shouted = lead("なに！");
  assert.ok(asked.f2 > plain.f2 * 1.2 && asked.d > plain.d);
  assert.ok(shouted.f > plain.f * 1.1 && shouted.v > plain.v);
  assert.equal(lead("なに。そう？").f, lead("そう？").f, "each phrase starts fresh");

  assert.ok(voicePitch({ stage: "baby", id: "mochi" }) > voicePitch({ stage: "grown", id: "mochi" }));
  assert.equal(voicePitch({ stage: "kid", id: "mochi" }), voicePitch({ stage: "kid", id: "mochi" }));
  const pitches = new Set(["mochi", "sushi-mochi", "torii", "rocket", "a", "b"].map((id) => voicePitch({ stage: "kid", id })));
  assert.ok(pitches.size > 1);
  for (const p of [voicePitch(), voicePitch({ stage: "baby", id: "x" }), voicePitch({ stage: "grown", id: "y" })]) assert.ok(p > 350 && p < 1000, String(p));
});
