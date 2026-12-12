// よてい, the calendar (docs/yotei-spec.md, server/plans.mjs): the player's own plans — adding, editing and deleting
// them, what is refused, and how the clock settles them.
import test from "node:test";
import assert from "node:assert/strict";
import { HOUR, DAY, RULES } from "../server/rules.mjs";
import { dayKey, atDay, SERVER_TZ } from "../server/clock.mjs";
import { dayAfter, planAt } from "../server/plans.mjs";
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
