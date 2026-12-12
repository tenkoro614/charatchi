// よてい: the calendar (docs/yotei-spec.md). Plans are kept in the save as state.plans, oldest first. A plan belongs
// to the player (they add, edit and delete it) or to the pet (it makes its own at diary time). Pure rules over the
// save, like sim.mjs and notify.mjs; app.mjs has the routes. All days and times are in the player's time zone, on
// the game clock.
//
//   Plan = { id, owner: "player" | "pet", dayKey: "YYYY-MM-DD", time: "HH:MM" | null (all day), createdAt,
//            status: "planned" | "done" | "missed" | "cancelled", doneAt, said: {} (the notices already sent),
//            player plans: title (text), note, remind: "none" | "at" | "before30" | "morning" }
import { RULES, MINUTE, HOUR } from "./rules.mjs";
import { AppError } from "./errors.mjs";
import { SERVER_TZ, dayKey, daysBetween, atDay, hourOf, isAsleep } from "./clock.mjs";

const P = RULES.plans;
export const REMINDS = Object.freeze(["none", "at", "before30", "morning"]);

const tzOf = (state) => state.clock?.tz ?? SERVER_TZ;
const KEY = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME = /^([01]\d|2[0-3]):(00|30)$/;

/** Text the player typed, without control characters, trimmed and cut to `max` characters. */
function cleanText(value, max) {
  const text = String(value ?? "").replace(/[\u0000-\u001f\u007f-\u009f]/g, " ").replace(/\s+/g, " ").trim();
  return [...text].slice(0, max).join("");
}

/** A real calendar day as "YYYY-MM-DD", or null. */
function cleanDay(value) {
  const m = KEY.exec(String(value ?? ""));
  if (!m) return null;
  const date = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return date.getUTCFullYear() === +m[1] && date.getUTCMonth() === +m[2] - 1 && date.getUTCDate() === +m[3] ? m[0] : null;
}

/** The day `days` after the day `key`. */
export function dayAfter(key, days) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** The moment of a plan on the game clock: its time on its day; for an all-day plan, the hour the pet wakes. */
export function planAt(state, plan) {
  const [h, min] = plan.time ? plan.time.split(":").map(Number) : [RULES.wakeHour, 0];
  return atDay(plan.dayKey, h, min, tzOf(state));
}

const plansOf = (state) => state.plans ?? [];
const live = (plan) => plan.status !== "cancelled";

function nextPlanId(state) {
  state.seq += 1;
  return `y${state.seq}`;
}

/** The player's fields of a plan, checked: { title, dayKey, time, remind, note }. Throws what is wrong. */
function readPlayerPlan(state, t, input, old = null) {
  const today = dayKey(t, tzOf(state));
  const title = cleanText(input.title ?? old?.title, P.title);
  if (!title) throw new AppError("invalid");
  const day = cleanDay(input.dayKey ?? old?.dayKey);
  if (!day) throw new AppError("invalid");
  const ahead = daysBetween(today, day);
  if (ahead < 0) throw new AppError("planPast");
  if (ahead > P.aheadDays) throw new AppError("invalid");
  const rawTime = input.time === undefined ? old?.time ?? null : input.time;
  const time = rawTime == null || rawTime === "" ? null : String(rawTime);
  if (time != null && !TIME.test(time)) throw new AppError("invalid");
  let remind = String(input.remind ?? old?.remind ?? (time ? "at" : "morning"));
  if (!REMINDS.includes(remind)) throw new AppError("invalid");
  if (!time && (remind === "at" || remind === "before30")) remind = "morning"; // nothing to count from
  const plan = { title, dayKey: day, time, remind, note: cleanText(input.note ?? old?.note, P.note) };
  if (time && planAt(state, plan) <= t) throw new AppError("planPast");
  return plan;
}

function assertRoom(state, t, fields, { guest = false, except = null } = {}) {
  const mine = plansOf(state).filter((p) => p.owner === "player" && p !== except);
  if (mine.filter((p) => p.status === "planned").length >= (guest ? P.guestFuture : P.future)) throw new AppError("planFull");
  if (mine.filter((p) => p.dayKey === fields.dayKey).length >= P.perDay) throw new AppError("planDayFull");
}

/** The player adds a plan. */
export function addPlan(state, t, input, { guest = false } = {}) {
  const fields = readPlayerPlan(state, t, input ?? {});
  assertRoom(state, t, fields, { guest });
  const plan = { id: nextPlanId(state), owner: "player", ...fields, createdAt: t, status: "planned", doneAt: null, said: {} };
  (state.plans ??= []).push(plan);
  syncPlans(state, t);
  return plan;
}

function findPlan(state, id) {
  const plan = plansOf(state).find((p) => p.id === String(id) && live(p));
  if (!plan) throw new AppError("planGone");
  return plan;
}

/** The player changes one of their own plans that is still ahead. A new day or time is reminded of afresh. */
export function editPlan(state, t, id, input) {
  const plan = findPlan(state, id);
  if (plan.owner !== "player" || plan.status !== "planned") throw new AppError("planLocked");
  const fields = readPlayerPlan(state, t, input ?? {}, plan);
  if (fields.dayKey !== plan.dayKey) assertRoom(state, t, fields, { except: plan });
  if (fields.dayKey !== plan.dayKey || fields.time !== plan.time || fields.remind !== plan.remind) plan.said = {};
  Object.assign(plan, fields);
  syncPlans(state, t);
  return plan;
}

/** The player deletes one of their own plans: it is gone from the save. */
export function removePlan(state, id) {
  const plan = findPlan(state, id);
  if (plan.owner !== "player") throw new AppError("planLocked");
  state.plans = plansOf(state).filter((p) => p !== plan);
}

/** Settles what the clock has passed: a player's plan is done once its moment has come. */
export function syncPlans(state, t) {
  for (const plan of plansOf(state)) {
    if (plan.status !== "planned") continue;
    if (plan.owner === "player" && planAt(state, plan) <= t) {
      plan.status = "done";
      plan.doneAt = planAt(state, plan);
    }
  }
}

/** Forgets plans long past (called when a day closes). */
export function prunePlans(state, t) {
  if (!state.plans) return;
  const oldest = dayAfter(dayKey(t, tzOf(state)), -P.keepDays);
  state.plans = state.plans.filter((p) => p.dayKey >= oldest);
}

/** A plan as the page gets it. `past`: its moment has come. */
export function planView(state, plan, t) {
  return {
    id: plan.id, owner: plan.owner, dayKey: plan.dayKey, time: plan.time, status: plan.status, title: plan.title,
    ...(plan.owner === "player" ? { note: plan.note, remind: plan.remind } : {}),
    past: planAt(state, plan) <= t,
    remindAt: plan.owner === "player" ? remindAt(state, plan) : null, // the page says it then, if it is open
  };
}

const inOrder = (a, b) => (a.dayKey < b.dayKey ? -1 : a.dayKey > b.dayKey ? 1 : (a.time ?? "") < (b.time ?? "") ? -1 : (a.time ?? "") > (b.time ?? "") ? 1 : a.owner === b.owner ? 0 : a.owner === "player" ? -1 : 1);

/** The calendar from the day `from` to the day `to` (both "YYYY-MM-DD"; by default a month back and two ahead). */
export function plansView(state, t, from, to) {
  const today = dayKey(t, tzOf(state));
  const first = cleanDay(from) ?? dayAfter(today, -31);
  let last = cleanDay(to) ?? dayAfter(today, 62);
  if (daysBetween(first, last) > 100) last = dayAfter(first, 100);
  const plans = plansOf(state)
    .filter((p) => live(p) && p.dayKey >= first && p.dayKey <= last)
    .sort(inOrder)
    .map((p) => planView(state, p, t));
  const mine = plansOf(state).filter((p) => p.owner === "player" && p.status === "planned").length;
  return { plans, today, from: first, to: last, limits: { title: P.title, note: P.note, aheadDays: P.aheadDays, future: P.future, left: Math.max(0, P.future - mine) } };
}

/**
 * What the home screen needs of the calendar on every poll: today's plans, and the next one of the player's that
 * is one to three days ahead (the pet counts the days to it).
 */
export function homePlans(state, t) {
  const today = dayKey(t, tzOf(state));
  const all = plansOf(state).filter(live).sort(inOrder);
  const next = all.find((p) => p.owner === "player" && p.status === "planned" && p.dayKey > today && daysBetween(today, p.dayKey) <= 3);
  return {
    today: all.filter((p) => p.dayKey === today).map((p) => planView(state, p, t)),
    next: next ? { title: next.title, inDays: daysBetween(today, next.dayKey) } : null,
  };
}

// ---------------------------------------------------------------- reminders

/** How late a reminder may still be sent; older than this (the server slept, the game jumped ahead) it is dropped. */
export const LATE_MS = HOUR;

/** When the pet reminds the player of a plan ("at" its time or 30 minutes before), or null. */
function remindAt(state, plan) {
  if (!plan.time || (plan.remind !== "at" && plan.remind !== "before30")) return null;
  return planAt(state, plan) - (plan.remind === "before30" ? 30 * MINUTE : 0);
}

/**
 * When a reminder is really said. The pet says nothing at night: a reminder that falls between bedtime and
 * waking is said at 21:30 the evening before instead. Returns { at, night }.
 */
function sayAt(state, due) {
  const tz = tzOf(state);
  if (!isAsleep(due, tz)) return { at: due, night: false };
  const evening = hourOf(due, tz) >= RULES.sleepHour ? dayKey(due, tz) : dayAfter(dayKey(due, tz), -1);
  return { at: atDay(evening, RULES.sleepHour - 1, 30, tz), night: true };
}

/**
 * The calendar's notice that is due now, if any — at most one, and each is said once:
 *   { kind: "planSoon", title, time, early }   a plan's reminder (early: 30 minutes before)
 *   { kind: "planNight", title, time }          said the evening before, for a reminder that falls in the night
 *   { kind: "planMorning", title, count }       at waking, for the day's plans that asked for the morning
 * What is due is marked as said whether or not it is sent: `send` is false while the player is looking (the page
 * shows it), and a reminder more than an hour late is dropped. With several due, the earliest is the one sent.
 */
export function planNotice(state, t, { send = true } = {}) {
  const tz = tzOf(state);
  const off = state.push?.plans === false;
  const due = [];
  for (const plan of plansOf(state)) {
    if (plan.owner !== "player" || plan.status === "cancelled" || plan.said?.at) continue;
    const remind = remindAt(state, plan);
    if (remind == null) continue;
    const when = sayAt(state, remind);
    if (when.at > t) continue;
    (plan.said ??= {}).at = true;
    if (t - when.at <= LATE_MS && planAt(state, plan) > t - LATE_MS) {
      due.push({ at: when.at, notice: { kind: when.night ? "planNight" : "planSoon", title: plan.title, time: plan.time, early: plan.remind === "before30" } });
    }
  }
  const today = dayKey(t, tz);
  const woke = atDay(today, RULES.wakeHour, 0, tz);
  const calendar = (state.planSaid ??= {});
  if (t >= woke && !isAsleep(t, tz) && calendar.morning !== today) {
    calendar.morning = today;
    const plans = plansOf(state).filter((p) => p.owner === "player" && live(p) && p.dayKey === today && p.remind === "morning").sort(inOrder);
    if (plans.length && t - woke <= LATE_MS) due.push({ at: woke, notice: { kind: "planMorning", title: plans[0].title, count: plans.length } });
  }
  if (!send || off || !due.length) return null;
  due.sort((a, b) => a.at - b.at);
  return due[0].notice;
}

// ---------------------------------------------------------------- for the AI (activities.mjs)

const forAi = (plan) => ({ owner: plan.owner === "pet" ? "you" : "player", title: typeof plan.title === "string" ? plan.title : plan.title.en, time: plan.time ?? "all day", ...(plan.note ? { note: plan.note } : {}) });

/** The plans of the day `key`, with how each stands at `t`: "still ahead" or "its time has come". */
export function plansOfDay(state, key, t = state.sim?.t ?? 0) {
  return plansOf(state)
    .filter((p) => live(p) && p.dayKey === key)
    .sort(inOrder)
    .map((p) => ({ ...forAi(p), outcome: planAt(state, p) <= t ? "its time has come" : "still ahead" }));
}

/** What is on the calendar around the day `key`: the next week (`ahead`) and the last three days (`lately`). */
export function plansAround(state, key) {
  const near = (p, from, to) => live(p) && daysBetween(key, p.dayKey) >= from && daysBetween(key, p.dayKey) <= to;
  const all = [...plansOf(state)].sort(inOrder);
  return {
    ahead: all.filter((p) => near(p, 1, 7)).map((p) => ({ ...forAi(p), inDays: daysBetween(key, p.dayKey) })),
    lately: all.filter((p) => near(p, -3, -1)).map((p) => ({ ...forAi(p), daysAgo: -daysBetween(key, p.dayKey) })),
  };
}
