import test from "node:test";
import assert from "node:assert/strict";
import { HOUR, MINUTE, RULES } from "../server/rules.mjs";
import { newClock, gameTime, setSpeed, settleTurbo, dayKey, isAsleep, nextChange } from "../server/clock.mjs";
import {
  createSave, advance, petStatus, baseMood, applyFeed, applyPlay, applyChat, applyPat, validatePlay, addForm,
  closeDay, publicState, migrate,
} from "../server/sim.mjs";
import { at } from "./helpers.mjs";

const taste = { title: { ja: "a", en: "a" }, taste: { ja: "b", en: "b" }, flavor: "sweet", nutrition: 30, mood: "happy", motif: "x" };
const providers = { llm: false, fal: false, llmModel: "", falModel: "", turbo: true };

function newPet(t = at(2026, 11, 28, 9)) {
  return createSave({ name: "モチ", realNow: t });
}

test("clock: turbo runs faster and re-anchoring does not jump", () => {
  const c = newClock(1000);
  assert.equal(gameTime(c, 2000), 2000);
  setSpeed(c, 60, 2000);
  assert.equal(gameTime(c, 2000), 2000);
  assert.equal(gameTime(c, 3000), 2000 + 60_000);
  setSpeed(c, 1, 3000);
  assert.equal(gameTime(c, 3000), 62_000);
});

test("clock: calendar days and sleep boundaries", () => {
  assert.equal(dayKey(at(2026, 11, 28, 23, 59)), "2026-11-28");
  assert.equal(dayKey(at(2026, 11, 29, 0, 0)), "2026-11-29");
  assert.equal(isAsleep(at(2026, 11, 28, 21, 59)), false);
  assert.equal(isAsleep(at(2026, 11, 28, 22, 0)), true);
  assert.equal(isAsleep(at(2026, 11, 29, 6, 59)), true);
  assert.equal(isAsleep(at(2026, 11, 29, 7, 0)), false);
  assert.equal(nextChange(at(2026, 11, 28, 9)), at(2026, 11, 28, 22));
  assert.equal(nextChange(at(2026, 11, 28, 23)), at(2026, 11, 29, 7));
});

test("clock: turbo settles to ×1 twenty seconds after the last visit", () => {
  const c = newClock(0);
  setSpeed(c, 1440, 0);
  c.seen = 0;
  assert.equal(settleTurbo(c, 10_000), false);
  assert.equal(settleTurbo(c, 100_000), true);
  assert.equal(c.speed, 1);
  assert.equal(gameTime(c, 100_000), 20_000 * 1440 + 80_000);
});

test("meters drop while awake and are frozen while asleep", () => {
  const s = newPet(at(2026, 11, 28, 9));
  advance(s, at(2026, 11, 28, 19));
  assert.equal(Math.round(s.pet.happiness), 50);
  assert.ok(!("fullness" in s.pet), "ごきげん is the only meter");
  advance(s, at(2026, 11, 28, 22));
  const night = s.pet.happiness;
  advance(s, at(2026, 11, 29, 7));
  assert.equal(s.pet.happiness, night);
});

test("every action throws sleeping while asleep", () => {
  const s = newPet(at(2026, 11, 28, 23));
  const t = s.sim.t;
  assert.throws(() => applyFeed(s, t, { memoryId: "m1", caption: "", taste }), { code: "sleeping" });
  assert.throws(() => applyPlay(s, t, "starcatch", { score: 3, caught: 3, missed: 0 }), { code: "sleeping" });
  assert.throws(() => applyChat(s, t, { text: "hi", reply: "yo", mood: "happy" }), { code: "sleeping" });
  assert.throws(() => applyPat(s, t, 99999), { code: "sleeping" });
});

test("a photo, a game, a chat and a pat all raise ごきげん, the only meter", () => {
  const s = newPet();
  s.pet.happiness = 50;
  const t = s.sim.t;
  let r = applyFeed(s, t, { memoryId: "m1", caption: "", taste });
  assert.deepEqual(r.delta, { happiness: 30 }, "a photo cheers the pet up by its nutrition");
  assert.equal(r.memory.nutrition, 30);
  s.pet.happiness = 50;
  r = applyPlay(s, t, "acchimuite", { player: 3, pet: 1 });
  assert.deepEqual(r.delta, { happiness: 32 });
  s.pet.happiness = 50;
  r = applyChat(s, t, { text: "hi", reply: "yo", mood: "happy" });
  assert.deepEqual(r.delta, { happiness: 2 });
  r = applyPat(s, t, 1_000_000);
  assert.deepEqual(r.delta, { happiness: 2 });
});

test("status is a pure function of ごきげん (never sick, never hungry)", () => {
  const t = at(2026, 11, 28, 12);
  const pet = (h) => ({ happiness: h });
  assert.equal(petStatus(pet(29), t), "bored");
  assert.equal(petStatus(pet(30), t), "ok");
  assert.equal(petStatus(pet(69), t), "ok");
  assert.equal(petStatus(pet(70), t), "happy");
  assert.equal(petStatus(pet(0), at(2026, 11, 28, 23)), "asleep");
  assert.equal(baseMood("bored"), "sad");
  assert.equal(baseMood("happy"), "happy");
  assert.equal(baseMood("hungry"), "neutral", "there is no hungry state any more");
});

test("bedtime queues a diary job for active days and evolves only with photos", () => {
  const s = newPet();
  applyPlay(s, s.sim.t, "starcatch", { score: 10, caught: 5, missed: 1 });
  advance(s, at(2026, 11, 28, 22));
  const day = s.days["2026-11-28"];
  assert.equal(day.closed, true);
  assert.equal(day.diaryStatus, "queued");
  assert.equal(day.evolution.status, "none");
  assert.equal(s.jobs.length, 1);
  assert.equal(s.jobs[0].evolve, false);

  advance(s, at(2026, 11, 29, 9));
  applyFeed(s, s.sim.t, { memoryId: "m1", caption: "", taste });
  advance(s, at(2026, 11, 29, 22));
  assert.equal(s.days["2026-11-29"].evolution.status, "queued");
  assert.equal(s.jobs[1].evolve, true);

  advance(s, at(2026, 11, 30, 22)); // inactive day
  assert.equal(s.days["2026-11-30"].diaryStatus, "none");
  assert.equal(s.jobs.length, 2);
});

test("a turbo skip to bedtime keeps the meters", () => {
  const s = newPet();
  const before = { ...s.pet };
  advance(s, at(2026, 11, 28, 22), { frozen: true });
  assert.equal(s.pet.happiness, before.happiness);
  assert.equal(s.days["2026-11-28"].closed, true);
});

test("a photo is never refused, however cheerful the pet is", () => {
  const s = newPet();
  s.pet.happiness = 100;
  const r = applyFeed(s, s.sim.t, { memoryId: "m1", caption: "", taste });
  assert.deepEqual(r.delta, { happiness: 0 });
  assert.equal(s.pet.happiness, 100);
  assert.equal(s.memories.length, 1, "it is eaten all the same: photos are what the pet grows from");
});

test("a save from when the pet had an おなか meter loses it and keeps everything else", () => {
  const s = newPet();
  s.pet.fullness = 12;
  s.pet.happiness = 66;
  advance(s, s.sim.t + MINUTE);
  assert.ok(!("fullness" in s.pet));
  assert.equal(Math.round(s.pet.happiness), 66);
});

test("chat and tap gains are capped at +10 per game hour, separately", () => {
  const s = newPet();
  s.pet.happiness = 10;
  const t = s.sim.t;
  for (let i = 0; i < 8; i++) applyChat(s, t, { text: "hi", reply: "yo", mood: "happy" });
  assert.equal(Math.round(s.pet.happiness), 20);
  for (let i = 0; i < 8; i++) applyPat(s, t, 10_000 * (i + 1));
  assert.equal(Math.round(s.pet.happiness), 30);
  assert.equal(s.days[dayKey(t)].care.pats, 8);
  applyChat(s, t + HOUR, { text: "hi", reply: "yo", mood: "happy" });
  assert.equal(Math.round(s.pet.happiness), 32);
});

test("taps have a real-time cooldown", () => {
  const s = newPet();
  applyPat(s, s.sim.t, 10_000);
  assert.throws(() => applyPat(s, s.sim.t, 10_500), { code: "cooldown" });
});

test("mini-game results are validated", () => {
  assert.equal(validatePlay("acchimuite", { player: 3, pet: 2 }).gain, 32);
  assert.equal(validatePlay("acchimuite", { player: 0, pet: 3 }).gain, 20);
  assert.equal(validatePlay("starcatch", { score: 0, caught: 0, missed: 0 }).gain, 12);
  assert.equal(validatePlay("starcatch", { score: 60, caught: 30, missed: 0 }).gain, 35);
  for (const bad of [{ player: 3, pet: 3 }, { player: 2, pet: 1 }, { player: 4, pet: 0 }, { player: 1.5, pet: 3 }]) {
    assert.throws(() => validatePlay("acchimuite", bad), { code: "invalid" });
  }
  assert.throws(() => validatePlay("starcatch", { score: 1000, caught: 0, missed: 0 }), { code: "invalid" });
  assert.throws(() => validatePlay("tetris", {}), { code: "invalid" });
});

test("a form drawn at night is revealed at 07:00, one drawn by day immediately", () => {
  const s = newPet(at(2026, 11, 28, 23));
  addForm(s, { id: 1, kind: "evolved", name: { ja: "a", en: "a" } }, s.sim.t);
  assert.equal(s.pet.formId, 0);
  assert.equal(s.pet.pendingFormId, 1);
  advance(s, at(2026, 11, 29, 7));
  assert.equal(s.pet.formId, 1);
  assert.equal(s.events.at(-1).type, "evolved");

  advance(s, at(2026, 11, 29, 10));
  addForm(s, { id: 2, kind: "evolved", name: { ja: "b", en: "b" } }, s.sim.t);
  assert.equal(s.pet.formId, 2);
  assert.deepEqual([s.events.at(-1).from, s.events.at(-1).to], [1, 2]);
});

test("public state: new pet is at 80, original form, day 1, baby", () => {
  const t = at(2026, 11, 28, 9);
  const s = newPet(t);
  const v = publicState(s, t, providers);
  assert.equal(v.pet.happiness, 80);
  assert.ok(!("fullness" in v.pet) && !("full" in v.pet) && !("fullAt" in v.rules));
  assert.deepEqual(v.rules.decay, { happiness: 3 });
  assert.equal(v.pet.age, 1);
  assert.equal(v.pet.stage, "baby");
  assert.equal(v.form.kind, "original");
  assert.equal(v.pet.status, "happy");
});

test("closing an already-closed day does nothing", () => {
  const s = newPet();
  applyPat(s, s.sim.t, 99_999);
  assert.equal(closeDay(s, "2026-11-28", s.sim.t), true);
  assert.equal(closeDay(s, "2026-11-28", s.sim.t), false);
});

test("v1 save migration keeps name, forms, chat, memories and finished diaries", () => {
  const now = at(2026, 11, 28, 9);
  const v1 = {
    version: 1,
    pet: { name: "ぷに", formId: 1, sick: true },
    forms: [{ id: 0, kind: "original", name: { ja: "x", en: "x" } }, { id: 1, kind: "evolved", name: { ja: "y", en: "y" } }],
    chat: [{ role: "user", text: "hi", at: now }],
    memories: [{ id: "m1", at: now + 10 * HOUR, title: { ja: "t", en: "t" } }],
    days: { "2026-11-27": { diary: { title: { ja: "d", en: "d" } } } },
  };
  const { state, migrated } = migrate(v1, now);
  assert.equal(migrated, true);
  assert.equal(state.version, 2);
  assert.equal(state.pet.name, "ぷに");
  assert.equal(state.pet.formId, 1);
  assert.equal(state.forms[1].voice, null);
  assert.equal(state.pet.happiness, 80);
  assert.ok(state.memories[0].at <= state.sim.t);
  assert.equal(state.days["2026-11-27"].diaryStatus, "done");
  assert.equal(state.chat.length, 1);
});

test("care tracking counts the minutes the pet wanted company", () => {
  const s = newPet();
  s.pet.happiness = 20;
  advance(s, s.sim.t + 2 * HOUR);
  const care = s.days["2026-11-28"].care;
  assert.equal(care.minutes, 120);
  assert.equal(care.bored, 120);
  assert.ok(care.happiness / care.minutes < 20);
  assert.deepEqual(Object.keys(care).sort(), ["bored", "happiness", "minutes", "pats"]);
  assert.equal(MINUTE * 10, RULES.step);
});

test("clock: zones, including a daylight-saving night", async () => {
  const { atHour, hhmm } = await import("../server/clock.mjs");
  const t = Date.UTC(2026, 10, 28, 12, 30);
  assert.equal(dayKey(t, "Asia/Tokyo"), "2026-11-28");
  assert.equal(dayKey(t, "Pacific/Kiritimati"), "2026-11-29");
  assert.equal(hhmm(t, "Asia/Kolkata"), "18:00");
  assert.equal(isAsleep(t, "Asia/Tokyo"), false);
  assert.equal(isAsleep(t, "America/New_York"), false); // 07:30
  assert.equal(isAsleep(t, "America/Los_Angeles"), true); // 04:30
  const bed = atHour(t, 22, 0, "Asia/Kolkata");
  assert.equal(bed, Date.UTC(2026, 10, 28, 16, 30));
  assert.equal(atHour(bed, 22, 0, "Asia/Kolkata"), bed);
  // New York springs forward on 2026-03-08: 23:00 EST → 07:00 EDT is only 7 real hours.
  const night = Date.UTC(2026, 2, 8, 4, 0);
  assert.equal(hhmm(night, "America/New_York"), "23:00");
  assert.equal(nextChange(night, "America/New_York"), Date.UTC(2026, 2, 8, 11, 0));
});
