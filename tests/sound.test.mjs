import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { SFX, renderSfx, note, seq, play } from "../public/sound.js";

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

test("playing without a browser audio context is a silent no-op", () => {
  assert.doesNotThrow(() => play("yum"));
  assert.doesNotThrow(() => play("no-such-sound"));
});

test("every effect the game plays exists", async () => {
  for (const file of ["public/app.js", "public/games/starcatch.js", "public/games/acchimuite.js"]) {
    const source = await fs.readFile(new URL(`../${file}`, import.meta.url), "utf8");
    for (const [, name] of source.matchAll(/play\("([a-z]+)"/g)) assert.ok(SFX[name], `${file}: ${name}`);
  }
});
