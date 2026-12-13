import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { BEAT } from "../public/shows/trip.js";
import { SHOW_IDS } from "../public/shows/feed.js";
import { createPen, W, H } from "../public/shows/stage.js";

// Every episode of the feed goes through the same checks. SHOW=<id> checks one, in the feed yet or not.
const EPISODES = process.env.SHOW ? [process.env.SHOW] : SHOW_IDS;
const shows = await Promise.all(EPISODES.map(async (id) => (await import(`../public/shows/${id}.js`)).show));

const root = new URL("../public/", import.meta.url);

/** A canvas context that takes every call and remembers nothing, with text as wide as its letters. */
function fakeContext() {
  const calls = { drawImage: 0, fillText: 0 };
  const own = { font: "10px sans-serif", globalAlpha: 1 };
  const context = new Proxy(own, {
    get(target, key) {
      if (key in target) return target[key];
      if (key === "measureText") return (text) => ({ width: [...String(text)].length * Number(/(\d+(\.\d+)?)px/.exec(target.font)?.[1] ?? 10) * 0.9 });
      if (key === "createLinearGradient" || key === "createRadialGradient") return () => ({ addColorStop() {} });
      return (...args) => {
        if (key in calls) calls[key] += 1;
        for (const value of args) if (typeof value === "number") assert.ok(Number.isFinite(value), `${String(key)} was given ${value}`);
      };
    },
    set(target, key, value) {
      target[key] = value;
      return true;
    },
  });
  return { context, calls };
}

for (const show of shows) {
  test(`${show.id}: the show is scenes end to end, a short video's length`, () => {
    assert.equal(show.id, EPISODES[shows.indexOf(show)]);
    assert.ok(show.duration >= 12 && show.duration <= 75, `${show.duration} s`);
    assert.equal(show.beat, 60 / show.bpm);
    assert.equal(BEAT * 150, 60);
    assert.equal(show.scenes[0].from, 0);
    show.scenes.forEach((scene, i) => i && assert.equal(scene.from, show.scenes[i - 1].to));
    assert.equal(show.scenes.at(-1).to, show.duration);
  });

  test(`${show.id}: every picture the show uses is in the game`, () => {
    for (const file of [...Object.values(show.images), show.sprites]) assert.ok(existsSync(new URL(file, root)), `${file} is missing`);
  });

  test(`${show.id}: both languages say the same things`, () => {
    const shape = (value) => (Array.isArray(value) ? value.map(shape) : typeof value);
    assert.deepEqual(Object.keys(show.text.en).sort(), Object.keys(show.text.ja).sort());
    for (const key of Object.keys(show.text.ja)) assert.deepEqual(shape(show.text.en[key]), shape(show.text.ja[key]), key);
  });

  test(`${show.id}: every moment of the show can be drawn, in both languages`, () => {
    const sprites = JSON.parse(readFileSync(new URL(show.sprites, root), "utf8"));
    const images = Object.fromEntries(Object.keys(show.images).map((name) => [name, { width: 256, height: 256 }]));
    for (const lang of show.langs) {
      const { context, calls } = fakeContext();
      const pen = createPen(context, images, sprites);
      for (let t = 0; t <= show.duration; t += 1 / 8) show.draw(pen, t, lang);
      assert.ok(calls.drawImage > 1000 && calls.fillText > 1000, `${lang}: ${JSON.stringify(calls)}`);
    }
    assert.equal(W / H, 9 / 16);
  });

  test(`${show.id}: drawing a moment twice gives the same picture: nothing is left to chance`, () => {
    const sprites = JSON.parse(readFileSync(new URL(show.sprites, root), "utf8"));
    const images = Object.fromEntries(Object.keys(show.images).map((name) => [name, { width: 256, height: 256 }]));
    const record = (t) => {
      const log = [];
      const own = { font: "10px sans-serif" };
      const context = new Proxy(own, {
        get: (target, key) => (key in target ? target[key] : key === "measureText" ? (text) => ({ width: String(text).length * 9 }) : key === "createLinearGradient" || key === "createRadialGradient" ? () => ({ addColorStop() {} }) : (...args) => void log.push([key, ...args.map((a) => (typeof a === "object" ? "·" : a))])),
        set: (target, key, value) => ((target[key] = value), log.push([key, typeof value === "object" ? "·" : value]), true),
      });
      show.draw(createPen(context, images, sprites), t, "ja");
      return JSON.stringify(log);
    };
    for (const t of [1.3, 9.9, 20.05, 33.3, 41.7, 50.4, 55.1, 58.2]) assert.equal(record(t), record(t));
  });

  test(`${show.id}: the soundtrack lasts the whole show and every scene makes a sound`, () => {
    const rate = 8000;
    for (const lang of show.langs) {
      const sound = show.soundtrack(lang, rate);
      assert.equal(sound.length, show.duration * rate);
      for (const scene of show.scenes) {
        let peak = 0;
        for (let i = Math.round(scene.from * rate); i < Math.round(scene.to * rate); i++) peak = Math.max(peak, Math.abs(sound[i]));
        assert.ok(peak > 0.05 && peak <= 1, `${lang} ${scene.id}: peak ${peak}`);
      }
    }
  });
}
