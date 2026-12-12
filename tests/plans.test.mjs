// よてい, the calendar (docs/yotei-spec.md, server/plans.mjs): the player's own plans — adding, editing and deleting
// them, what is refused, and how the clock settles them.
import test from "node:test";
import assert from "node:assert/strict";
import { HOUR, DAY, RULES } from "../server/rules.mjs";
import { dayKey, atDay, SERVER_TZ } from "../server/clock.mjs";
import { readFileSync } from "node:fs";
import { dayAfter, planAt, addPlan, LATE_MS } from "../server/plans.mjs";
import { createSave } from "../server/sim.mjs";
import { addDevice, collectNotices, wordNotice, AWAY_MS } from "../server/notify.mjs";
import { dictionaries } from "../public/i18n.js";
import { ERRORS } from "../server/errors.mjs";
import { startApp, settle, at } from "./helpers.mjs";

async function withApp(options, fn) {
  const ctx = await startApp(options);
  try {
    await fn(ctx);
  } finally {
    await settle(ctx);
    await ctx.app.flush();
    await ctx.close();
  }
}

const TODAY = "2026-11-28"; // the tests start at 9:00 that morning
const code = (res) => res.body.error?.code ?? res.body.code ?? res.body.error;

test("a day and a time make one moment in the player's time zone", () => {
  assert.equal(atDay(TODAY, 9, 0, SERVER_TZ), at(2026, 11, 28, 9));
  assert.equal(dayKey(atDay("2026-12-31", 23, 30, "Asia/Tokyo"), "Asia/Tokyo"), "2026-12-31");
  assert.equal(atDay("2026-07-01", 12, 0, "America/New_York") - atDay("2026-07-01", 12, 0, "Asia/Tokyo"), 13 * HOUR);
  assert.equal(dayAfter("2026-12-31", 1), "2027-01-01");
  const state = { clock: { tz: "Asia/Tokyo" } };
  assert.equal(planAt(state, { dayKey: TODAY, time: null }), atDay(TODAY, RULES.wakeHour, 0, "Asia/Tokyo"), "an all-day plan counts from waking");
});

test("the player adds, edits and deletes plans, and the calendar lists them in order", () =>
  withApp({}, async (ctx) => {
    await ctx.post("/api/pet", { name: "モチ" });
    let res = await ctx.get("/api/plans");
    assert.deepEqual(res.body.plans, []);
    assert.equal(res.body.today, TODAY);
    assert.equal(res.body.limits.left, RULES.plans.future);

    res = await ctx.post("/api/plans", { title: "  はいしゃ\n ", dayKey: TODAY, time: "15:00", note: "ほけんしょう" });
    assert.equal(res.status, 200);
    const dentist = res.body.plan;
    assert.deepEqual(
      [dentist.owner, dentist.title, dentist.dayKey, dentist.time, dentist.remind, dentist.note, dentist.status, dentist.past],
      ["player", "はいしゃ", TODAY, "15:00", "at", "ほけんしょう", "planned", false],
    );
    // An all-day plan is reminded of in the morning, whatever was asked.
    const trip = (await ctx.post("/api/plans", { title: "えんそく", dayKey: dayAfter(TODAY, 2), remind: "before30" })).body.plan;
    assert.deepEqual([trip.time, trip.remind], [null, "morning"]);
    const morning = (await ctx.post("/api/plans", { title: "あさごはん", dayKey: TODAY, time: "10:30", remind: "none" })).body;

    // The home screen hears of today's plans and of the next one coming up.
    assert.deepEqual(morning.state.plans.today.map((p) => p.title), ["あさごはん", "はいしゃ"]);
    assert.deepEqual(morning.state.plans.next, { title: "えんそく", inDays: 2 });
    assert.deepEqual((await ctx.get("/api/plans")).body.plans.map((p) => p.title), ["あさごはん", "はいしゃ", "えんそく"]);
    assert.deepEqual((await ctx.get(`/api/plans?from=${dayAfter(TODAY, 1)}&to=${dayAfter(TODAY, 9)}`)).body.plans.map((p) => p.title), ["えんそく"]);

    // Edit: only what is sent changes.
    res = await ctx.post("/api/plans/edit", { id: dentist.id, time: "16:30" });
    assert.deepEqual([res.body.plan.title, res.body.plan.time, res.body.plan.note], ["はいしゃ", "16:30", "ほけんしょう"]);
    res = await ctx.post("/api/plans/edit", { id: trip.id, title: "えんそく（どうぶつえん）", note: "" });
    assert.deepEqual([res.body.plan.title, res.body.plan.note], ["えんそく（どうぶつえん）", ""]);

    // Delete: it is gone, and cannot be deleted twice.
    assert.equal((await ctx.post("/api/plans/delete", { id: morning.plan.id })).status, 200);
    assert.deepEqual((await ctx.get("/api/plans")).body.plans.map((p) => p.id), [dentist.id, trip.id]);
    res = await ctx.post("/api/plans/delete", { id: morning.plan.id });
    assert.deepEqual([res.status, code(res)], [404, "planGone"]);
  }));

test("what is not a plan is refused, each with its reason", () =>
  withApp({}, async (ctx) => {
    assert.equal((await ctx.get("/api/plans")).status, 409, "no pet, no calendar");
    await ctx.post("/api/pet", { name: "モチ" });
    const ok = { title: "ピアノ", dayKey: TODAY, time: "18:00" };
    const refused = async (change, status, why) => {
      const res = await ctx.post("/api/plans", { ...ok, ...change });
      assert.deepEqual([res.status, code(res)], [status, why], JSON.stringify(change));
    };
    await refused({ title: "   " }, 400, "invalid");
    await refused({ dayKey: "2026-02-30" }, 400, "invalid");
    await refused({ dayKey: "tomorrow" }, 400, "invalid");
    await refused({ time: "18:15" }, 400, "invalid");
    await refused({ time: "25:00" }, 400, "invalid");
    await refused({ remind: "loudly" }, 400, "invalid");
    await refused({ dayKey: dayAfter(TODAY, RULES.plans.aheadDays + 1) }, 400, "invalid");
    await refused({ dayKey: dayAfter(TODAY, -1) }, 400, "planPast");
    await refused({ time: "08:30" }, 400, "planPast");
    // A title is cut to its length, not refused.
    const long = (await ctx.post("/api/plans", { ...ok, title: "あ".repeat(80) })).body.plan;
    assert.equal([...long.title].length, RULES.plans.title);

    // A day holds only so many, and the calendar only so many ahead.
    for (let i = 1; i < RULES.plans.perDay; i++) assert.equal((await ctx.post("/api/plans", ok)).status, 200);
    await refused({}, 409, "planDayFull");
    let day = 1;
    for (let n = RULES.plans.perDay; n < RULES.plans.future; n++) {
      assert.equal((await ctx.post("/api/plans", { ...ok, dayKey: dayAfter(TODAY, day) })).status, 200);
      if (n % 5 === 0) day += 1;
    }
    await refused({ dayKey: dayAfter(TODAY, 40) }, 409, "planFull");
    assert.equal((await ctx.get("/api/plans")).body.limits.left, 0);

    for (const key of ["planPast", "planFull", "planDayFull", "planGone", "planLocked"]) assert.ok(ERRORS[key][1] && ERRORS[key][2], key);
  }));

test("the clock settles a plan: done once its moment has come, and then it cannot be edited", () =>
  withApp({}, async (ctx) => {
    await ctx.post("/api/pet", { name: "モチ" });
    const soon = (await ctx.post("/api/plans", { title: "おつかい", dayKey: TODAY, time: "10:00" })).body.plan;
    const later = (await ctx.post("/api/plans", { title: "ピアノ", dayKey: TODAY, time: "18:00" })).body.plan;
    const allDay = (await ctx.post("/api/plans", { title: "たんじょうび", dayKey: TODAY })).body.plan;
    assert.deepEqual([allDay.status, allDay.past], ["done", true], "an all-day plan of today has begun");

    ctx.advance(HOUR + 60_000);
    let today = (await ctx.get("/api/state")).body.plans.today;
    assert.deepEqual(today.map((p) => [p.title, p.status]), [["たんじょうび", "done"], ["おつかい", "done"], ["ピアノ", "planned"]]);
    let res = await ctx.post("/api/plans/edit", { id: soon.id, title: "x" });
    assert.deepEqual([res.status, code(res)], [409, "planLocked"]);
    assert.equal((await ctx.post("/api/plans/edit", { id: later.id, time: "19:00" })).status, 200);
    assert.equal((await ctx.post("/api/plans/delete", { id: soon.id })).status, 200, "a past plan can still be deleted");

    // Long after, old plans are forgotten when a day closes.
    ctx.advance((RULES.plans.keepDays + 2) * DAY);
    await ctx.get("/api/state");
    assert.deepEqual((await ctx.get(`/api/plans?from=${TODAY}&to=${dayAfter(TODAY, 3)}`)).body.plans, []);
  }));

test("the page has the calendar's words in both languages", () => {
  for (const lang of ["ja", "en"]) {
    for (const key of ["action.plans", "plans.title", "plans.add", "plans.empty", "plans.allDay", "plans.form.title", "plans.form.save", "plans.form.delete", "plans.remind.at"]) {
      assert.ok(dictionaries[lang][key], `${lang} ${key}`);
    }
  }
});

// ---------------------------------------------------------------- reminders (step 2)

function saveWithDevice() {
  const start = at(2026, 11, 28, 9);
  const state = createSave({ name: "モチ", realNow: start });
  addDevice(state, { endpoint: "https://fcm.googleapis.com/a", lang: "ja" });
  return { state, start, away: start + AWAY_MS + 1 };
}
const kinds = (state, realNow) => collectNotices(state, realNow).filter((n) => n.kind.startsWith("plan"));

test("a plan's reminder is pushed once, at its time or 30 minutes before, to a player who is away", () => {
  const { state, start, away } = saveWithDevice();
  addPlan(state, state.sim.t, { title: "はいしゃ", dayKey: TODAY, time: "15:00" });
  addPlan(state, state.sim.t, { title: "ピアノ", dayKey: TODAY, time: "18:00", remind: "before30" });
  addPlan(state, state.sim.t, { title: "ないしょ", dayKey: TODAY, time: "16:00", remind: "none" });
  assert.deepEqual(kinds(state, away), [], "nothing is due yet");

  state.sim.t = at(2026, 11, 28, 15, 1);
  assert.deepEqual(kinds(state, away), [{ kind: "planSoon", title: "はいしゃ", time: "15:00", early: false }]);
  assert.deepEqual(kinds(state, away), [], "said once");
  state.sim.t = at(2026, 11, 28, 16, 1);
  assert.deepEqual(kinds(state, away), [], "a plan with no reminder is not announced");
  state.sim.t = at(2026, 11, 28, 17, 31);
  assert.deepEqual(kinds(state, away), [{ kind: "planSoon", title: "ピアノ", time: "18:00", early: true }]);

  // In words, per language, with the sheet a tap opens.
  const ja = wordNotice({ kind: "planSoon", title: "ピアノ", time: "18:00", early: true }, state, "ja").message;
  assert.deepEqual([ja.title, ja.body, ja.tag, ja.open], ["モチより：もうすぐ よていだよ", "あと 30ぷんで「ピアノ」だよ。", "plan", "plans"]);
  assert.match(wordNotice({ kind: "planSoon", title: "Piano", time: "18:00", early: false }, state, "en").message.body, /time for “Piano”/);
  assert.equal(wordNotice({ kind: "hungry" }, state, "ja").message.open, undefined);

  // While the page is open nothing is pushed, and it is not saved up for later.
  const here = saveWithDevice();
  addPlan(here.state, here.state.sim.t, { title: "おつかい", dayKey: TODAY, time: "10:00" });
  here.state.sim.t = at(2026, 11, 28, 10, 1);
  assert.deepEqual(kinds(here.state, here.start + 1000), []);
  assert.deepEqual(kinds(here.state, here.away), []);

  // Too late is not sent at all; and the switch turns the calendar's notices off.
  const late = saveWithDevice();
  addPlan(late.state, late.state.sim.t, { title: "おつかい", dayKey: TODAY, time: "10:00" });
  late.state.sim.t = at(2026, 11, 28, 10, 0) + LATE_MS + 60_000;
  assert.deepEqual(kinds(late.state, late.away), []);
  const off = saveWithDevice();
  off.state.push.plans = false;
  addPlan(off.state, off.state.sim.t, { title: "おつかい", dayKey: TODAY, time: "10:00" });
  off.state.sim.t = at(2026, 11, 28, 10, 1);
  assert.deepEqual(kinds(off.state, off.away), []);
});

test("nothing is said at night: an early plan is announced the evening before, and the morning tells the day", () => {
  const { state, away } = saveWithDevice();
  const tomorrow = dayAfter(TODAY, 1);
  addPlan(state, state.sim.t, { title: "ラジオたいそう", dayKey: tomorrow, time: "06:30" });
  addPlan(state, state.sim.t, { title: "えんそく", dayKey: tomorrow });
  addPlan(state, state.sim.t, { title: "たんじょうび", dayKey: tomorrow, time: "12:00", remind: "morning" });
  state.sim.t = at(2026, 11, 28, 21, 29);
  assert.deepEqual(kinds(state, away), []);
  state.sim.t = at(2026, 11, 28, 21, 31);
  assert.deepEqual(kinds(state, away), [{ kind: "planNight", title: "ラジオたいそう", time: "06:30", early: false }]);
  assert.match(wordNotice({ kind: "planNight", title: "ラジオたいそう", time: "06:30" }, state, "ja").message.body, /^6:30に「ラジオたいそう」/);
  state.sim.t = at(2026, 11, 29, 6, 31);
  assert.deepEqual(kinds(state, away), [], "not in the night, and not twice");
  state.sim.t = at(2026, 11, 29, 7, 1);
  assert.deepEqual(kinds(state, away), [{ kind: "planMorning", title: "えんそく", count: 2 }]);
  assert.deepEqual(kinds(state, away), [], "once a morning");
  assert.equal(wordNotice({ kind: "planMorning", title: "えんそく", count: 2 }, state, "ja").message.body, "きょうは よていが 2つ あるよ。まずは「えんそく」。");
  assert.equal(wordNotice({ kind: "planMorning", title: "えんそく", count: 1 }, state, "ja").message.body, "きょうは「えんそく」の ひ！");
  state.sim.t = at(2026, 11, 30, 7, 1);
  assert.deepEqual(kinds(state, away), [], "a morning with nothing planned says nothing");
});

test("the page learns when to say a reminder itself, the switch is kept, and a tap opens the calendar", () =>
  withApp({}, async (ctx) => {
    await ctx.post("/api/pet", { name: "モチ" });
    const plan = (await ctx.post("/api/plans", { title: "ピアノ", dayKey: TODAY, time: "18:00", remind: "before30" })).body;
    assert.equal(plan.plan.remindAt, at(2026, 11, 28, 17, 30));
    assert.equal(plan.state.plans.push, true);
    assert.equal((await ctx.post("/api/push/plans", { on: false })).body.state.plans.push, false);
    assert.equal((await ctx.post("/api/push/plans", { on: true })).body.state.plans.push, true);
    const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
    assert.match(sw, /postMessage\(\{ open: sheet \}\)/);
    assert.match(sw, /openWindow\(sheet \? `\/#\$\{sheet\}` : "\/"\)/);
    for (const lang of ["ja", "en"]) for (const key of ["settings.planNotifyOn", "settings.planNotifyOff", "plans.soon.at", "plans.soon.before"]) assert.ok(dictionaries[lang][key], `${lang} ${key}`);
  }));

// ---------------------------------------------------------------- chat and diary (step 3)

test("the pet knows the calendar in chat: today's plans, the week ahead and the last days, and whose they are", () =>
  withApp({}, async (ctx) => {
    await ctx.post("/api/pet", { name: "モチ" });
    await ctx.post("/api/plans", { title: "はいしゃ", dayKey: TODAY, time: "15:00", note: "ほけんしょう" });
    await ctx.post("/api/plans", { title: "えんそく", dayKey: dayAfter(TODAY, 2) });
    await ctx.post("/api/plans", { title: "らいげつの こと", dayKey: dayAfter(TODAY, 30) });
    assert.equal((await ctx.post("/api/chat", { text: "きょうは なにが あるかな？" })).status, 200);
    const chats = () => ctx.llm.calls.filter((c) => c.text.includes("The player says"));
    const heard = chats().at(-1);
    const data = (text) => JSON.parse(text.slice(text.indexOf("{"), text.indexOf("\nThe player says")));
    const told = data(heard.text);
    assert.deepEqual(told.today.plans, [{ owner: "player", title: "はいしゃ", time: "15:00", note: "ほけんしょう", outcome: "still ahead" }]);
    assert.deepEqual(told.plansAhead, [{ owner: "player", title: "えんそく", time: "all day", inDays: 2 }]);
    assert.equal(told.plansLately, undefined);
    assert.match(heard.system, /plansAhead/);
    assert.match(heard.system, /never invent a plan/);

    // Two days on, the dentist is something that happened lately.
    ctx.advance(2 * DAY);
    await ctx.post("/api/chat", { text: "おはよう" });
    const next = chats().at(-1);
    const later = data(next.text);
    assert.deepEqual(later.plansLately, [{ owner: "player", title: "はいしゃ", time: "15:00", note: "ほけんしょう", daysAgo: 2 }]);
    assert.deepEqual(later.today.plans.map((p) => [p.title, p.outcome]), [["えんそく", "its time has come"]]);

    // The calendar keeps no cards among the memories.
    assert.deepEqual((await ctx.get("/api/journal")).body.activityKinds, ["games", "videos", "study"]);
  }));
