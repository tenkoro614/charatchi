// The promotion of しんか (public/shows/henshin-promo.js): the story it tells, in order, in both languages, with a
// real pet: what it ate, what it said, what it became and the rooms it got are the game's own.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { show, TEXT, CARDS, DAYS, SLEEP, WAKE, NIGHT, LINE, FACES, bite } from "../public/shows/henshin-promo.js";
import { petWords, petModule, FACES as COPIED } from "../scripts/make-henshin-promo.mjs";
import { SAMPLES } from "../scripts/generate-samples.mjs";
import { RULES } from "../server/rules.mjs";
import { dictionaries } from "../public/i18n.js";

const root = new URL("../public/", import.meta.url);
const pet = new URL("../marketing/pets/henshin-2026-12-17/", import.meta.url);

test("the promotion tells four days in the order they happen: eat, transform, wake up changed; then the line-up", () => {
  assert.deepEqual(show.scenes.map((s) => s.id), [
    "hook", "eat1", "bank1", "night", "reveal1", "eat2", "bank2", "reveal2", "eat3", "bank3", "reveal3", "eat4", "bank4", "reveal4", "lineup", "end",
  ]);
  for (const scene of show.scenes) assert.equal(typeof CARDS[scene.id.replace(/\d$/, "")], "function", scene.id);
  assert.equal(show.scenes[0].from, 0);
  show.scenes.forEach((scene, i) => i && assert.equal(scene.from, show.scenes[i - 1].to));
  assert.equal(show.scenes.at(-1).to, show.duration);
  assert.ok(show.duration >= 20 && show.duration <= 45, "a short video");
  assert.ok(show.bpm >= 150, "a quick one");
  // the transformation sequence is cut shorter every day
  const bank = (n) => show.scenes.find((s) => s.id === `bank${n}`);
  for (let n = 2; n <= 4; n++) assert.ok(bank(n).to - bank(n).from < bank(n - 1).to - bank(n - 1).from, `day ${n}`);
});

test("the pet is a real one: its days are the saved pet's, word for word", async () => {
  const days = await petWords();
  assert.deepEqual(DAYS, days);
  assert.equal(await readFile(new URL("shows/henshin-pet.js", root), "utf8"), petModule(days), "run node scripts/make-henshin-promo.mjs pictures");
  const save = JSON.parse(await readFile(new URL("save.json", pet), "utf8"));
  assert.equal(DAYS.length, 4);
  DAYS.forEach((day, i) => {
    const form = save.forms.find((f) => f.id === day.form.id);
    assert.equal(form.kind, "evolved");
    assert.equal(form.parent, i, "each form grew out of the one before");
    assert.deepEqual(day.title, save.memories[i].title);
    assert.deepEqual(day.taste, save.memories[i].taste);
    assert.deepEqual(day.form.name, form.name);
  });
});

test("it eats the game's own sample pictures, none of them a realistic photo", () => {
  const kinds = DAYS.map((day) => SAMPLES.find(([id]) => id === day.sample)?.[1]);
  assert.ok(kinds.every((kind) => ["animal", "anime", "object"].includes(kind)), kinds.join(", "));
  assert.equal(new Set(kinds).size, 3, "an animal, a thing and an anime character are all in it");
  DAYS.forEach((day, i) => assert.equal(show.images[`photo/${i}`], `samples/${day.sample}.jpg`));
});

test("what the cards say of the pet is what the game wrote", () => {
  for (const lang of show.langs) {
    const T = TEXT[lang];
    DAYS.forEach((day, i) => {
      assert.equal(T[`title${i + 1}`], day.title[lang]);
      assert.equal(T[`form${i + 1}`], day.form.name[lang]);
      assert.equal(T[`line${i + 1}`], day.form.idle[LINE[i]][lang], "it says one of the form's own lines");
      assert.ok(day.taste[lang].includes(T[`bite${i + 1}`]), "and a sentence of what it said of the taste");
    });
    assert.equal(T.evolved, dictionaries[lang]["evolution.status.done"]);
  }
  assert.equal(bite("ながい ぶん。みじかい！ ふつうの ぶん。"), "みじかい！");
});

test("the night is as long as the game's: bed at 22, up at 7", () => {
  assert.equal(SLEEP, RULES.sleepHour);
  assert.equal(WAKE, RULES.wakeHour);
  assert.equal(NIGHT, 24 - RULES.sleepHour + RULES.wakeHour);
  for (const lang of show.langs) for (const n of [SLEEP, WAKE, NIGHT]) assert.ok(TEXT[lang].nightSub.includes(String(n)), TEXT[lang].nightSub);
  assert.match(TEXT.ja.bank1, /イメージ/, "the transformation sequence is marked as a dramatization");
  assert.match(TEXT.en.bank1, /Dramatization/);
});

test("every picture it draws exists, and the forms' pictures are copies of the pet's", () => {
  for (const [name, file] of Object.entries(show.images)) assert.ok(existsSync(new URL(file, root)), `${name}: ${file}`);
  assert.deepEqual(FACES, COPIED);
  for (const { form } of DAYS) {
    for (const face of FACES) assert.ok(existsSync(new URL(`forms/${form.id}/${face}.png`, pet)), `${form.id}/${face}`);
    assert.ok(existsSync(new URL(`forms/${form.id}/room.jpg`, pet)));
  }
});

test("it has every word in Japanese and English, and a soundtrack as long as the pictures", () => {
  assert.deepEqual(show.langs, ["ja", "en"]);
  assert.deepEqual(Object.keys(TEXT.en), Object.keys(TEXT.ja));
  for (const lang of show.langs) {
    for (const [key, words] of Object.entries(TEXT[lang])) assert.ok(typeof words === "function" ? words(1) : words, `${lang}.${key}`);
    const sound = show.soundtrack(lang, 8000);
    assert.ok(Math.abs(sound.length - show.duration * 8000) < 8, "as long as the pictures, to the millisecond");
    assert.ok(sound.some((v) => Math.abs(v) > 0.05), "not silent");
    assert.ok(sound.every((v) => Math.abs(v) <= 1));
  }
});

test("its music is its own: no other show's tune, theme or ending is borrowed", async () => {
  const source = await readFile(new URL("shows/henshin-promo.js", root), "utf8");
  assert.doesNotMatch(source, /MUSIC as|STUDY_MUSIC|theme:|from "\.\/(shop|plans|study|map)-promo\.js"/);
  assert.match(source, /melody: /);
  const rate = 4000;
  const ending = (other) => {
    const sound = other.soundtrack("ja", rate);
    const from = Math.round(other.scenes.at(-1).from * rate);
    return sound.slice(from, from + rate * 2);
  };
  const differ = (a, b) => a.reduce((sum, x, i) => sum + Math.abs(x - b[i]), 0) / a.length;
  for (const id of ["shop-promo", "plans-promo", "map-promo"]) assert.ok(differ(ending(show), ending((await import(`../public/shows/${id}.js`)).show)) > 0.02, id);
});

test("the renderer can serve the sample pictures to a show", async () => {
  assert.match(await readFile(new URL("../scripts/make-show-video.mjs", import.meta.url), "utf8"), /"\.jpg": "image\/jpeg"/);
});
