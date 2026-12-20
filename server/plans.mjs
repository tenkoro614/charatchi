// カレンダー: the calendar (docs/yotei-spec.md). Plans are kept in the save as state.plans, oldest first. A plan belongs
// to the player (they add, edit and delete it) or to the pet (it makes its own at diary time). Pure rules over the
// save, like sim.mjs and notify.mjs; app.mjs has the routes. All days and times are in the player's time zone, on
// the game clock.
//
//   Plan = { id, owner: "player" | "pet", dayKey: "YYYY-MM-DD", time: "HH:MM" | null (all day), createdAt,
//            status: "planned" | "done" | "missed" | "cancelled", doneAt, said: {} (the notices already sent),
//            player plans: title (text), note, remind: "none" | "at" | "before30" | "morning",
//            pet plans: type (PLAN_TYPES), ref (a game, a topic, or the player's plan it cheers), title { ja, en },
//                       lines { why, invite, done, missed } each { ja, en }, stop (the player asked it to stop) }
import { RULES, MINUTE, HOUR, GAMES } from "./rules.mjs";
import { GAME_ICONS } from "../public/icons.js";
import { topicOf } from "../public/study/topics.js";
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
/** A delivery of the shop (shop.mjs): on the calendar as the player's, but only the shop changes or settles it. */
const isDelivery = (plan) => plan.kind === "delivery";
/** An outing on the map (map.mjs): on the calendar as the pet's, but only the map makes, settles or removes it. */
const isOuting = (plan) => plan.kind === "outing";
/** One of the pet's own plans, made at diary time (not an outing). */
const petOwn = (plan) => plan.owner === "pet" && !isOuting(plan);
/** Whether the pet is out on the map at `t` (as map.mjs awayAt; kept here so the two modules do not import each other). */
const away = (state, t) => (state.trips ?? []).some((trip) => trip.status === "out" && t < trip.homeAt);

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
  const mine = plansOf(state).filter((p) => p.owner === "player" && !isDelivery(p) && p !== except);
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
  if (plan.owner !== "player" || isDelivery(plan) || plan.status !== "planned") throw new AppError("planLocked");
  const fields = readPlayerPlan(state, t, input ?? {}, plan);
  if (fields.dayKey !== plan.dayKey) assertRoom(state, t, fields, { except: plan });
  if (fields.dayKey !== plan.dayKey || fields.time !== plan.time || fields.remind !== plan.remind) plan.said = {};
  Object.assign(plan, fields);
  for (const cheer of plansOf(state)) {
    if (cheer.owner === "pet" && cheer.type === "cheer" && cheer.ref === plan.id && cheer.status === "planned") Object.assign(cheer, cheerWhen(plan), { said: {} });
  }
  syncPlans(state, t);
  return plan;
}

/** The player deletes one of their own plans: it is gone from the save. */
export function removePlan(state, id) {
  const plan = findPlan(state, id);
  if (plan.owner !== "player" || isDelivery(plan)) throw new AppError("planLocked");
  state.plans = plansOf(state).filter((p) => p !== plan);
  // The pet was going to cheer for it: that plan goes too.
  for (const cheer of state.plans) if (cheer.owner === "pet" && cheer.type === "cheer" && cheer.ref === plan.id && cheer.status === "planned") cheer.status = "cancelled";
}

/** Settles what the clock has passed: a player's plan is done once its moment has come. */
export function syncPlans(state, t) {
  for (const plan of plansOf(state)) {
    if (plan.status !== "planned" || isDelivery(plan) || isOuting(plan)) continue; // a delivery is done when its box is opened, an outing when the pet is home
    const at = planAt(state, plan);
    if (plan.owner === "player" || !INVITING.includes(plan.type)) {
      // The player's plans, and what the pet does by itself (or cheers for), are done once their moment has come.
      if (at <= t) Object.assign(plan, { status: "done", doneAt: at });
    } else if (bedtimeOf(state, plan) <= t) {
      plan.status = "missed"; // an invitation nobody took up before bedtime
    }
  }
}

// ---------------------------------------------------------------- the pet's own plans

/** What the pet may plan. The first five invite the player to do something together; the last two do not. */
export const PLAN_TYPES = Object.freeze(["game", "study", "video", "snack", "talk", "solo", "cheer"]);
export const INVITING = Object.freeze(["game", "study", "video", "snack", "talk"]);
const TYPE_ICONS = { study: "book", video: "phone", snack: "memory", talk: "chat", solo: "star", cheer: "heart" };
const planIcon = (plan) => (plan.type === "game" ? GAME_ICONS[plan.ref] ?? "ball" : TYPE_ICONS[plan.type] ?? "star");

const N = (ja, en) => ({ ja, en });
/** What the pet says at each moment of a plan when its own words are missing (first person, like its diary). */
export const STOCK_LINES = Object.freeze({
  game: { why: N("もういっかい あそびたいな。", "I want to play again."), invite: N("いっしょに あそぼ！ まってたよ。", "Let's play! I've been waiting."), done: N("やった〜！ やくそく まもれたね。", "Yay! We kept our plan."), missed: N("きょうは あそべなかったな…", "We didn't get to play today…") },
  study: { why: N("もっと わかるように なりたいな。", "I want to understand more."), invite: N("べんきょうの じかんだよ。いっしょに やろう！", "It's study time. Let's do it together!"), done: N("いっしょに がんばれて うれしい！", "I'm glad we worked on it together!"), missed: N("きょうは べんきょう できなかったな…", "We didn't study today…") },
  video: { why: N("いっしょに みると たのしいから。", "It's more fun to watch together."), invite: N("どうがを みる じかん！ となりに きてね。", "Video time! Come sit with me."), done: N("いっしょに みられて たのしかった〜！", "Watching together was so fun!"), missed: N("ひとりで がまん したよ…", "I waited by myself…") },
  snack: { why: N("おやつが たのしみ なんだ〜。", "I'm looking forward to a snack."), invite: N("ぐぅ〜… おやつの じかんだよ！", "Grumble… it's snack time!"), done: N("おいしかった〜！ しあわせ。", "That was yummy! I'm so happy."), missed: N("おやつ、たべそこねちゃった…", "I missed my snack…") },
  talk: { why: N("きみに ききたい ことが あるんだ。", "There's something I want to ask you."), invite: N("ねえねえ、おはなし しよう？", "Hey, hey, can we talk?"), done: N("おはなし できて うれしかった！", "I'm happy we got to talk!"), missed: N("おはなし したかったな…", "I wanted to talk…") },
  solo: { why: N("たまには のんびり したいな。", "Sometimes I like to take it easy."), invite: N("いまから じぶんの じかん だよ。", "It's my own little time now."), done: N("のんびり できたよ。", "I had a nice quiet time."), missed: N("できなかったな…", "It didn't happen…") },
  cheer: { why: N("きみの だいじな 日だから。", "Because it's your big day."), invite: N("がんばってね！ ここで おうえん してるよ。", "Good luck! I'm cheering for you here."), done: N("おうえん、とどいたかな？", "I hope you heard me cheering."), missed: N("おうえん したかったな…", "I wanted to cheer…") },
});

/** 22:00 of a plan's day: an invitation is open until then. */
function bedtimeOf(state, plan) {
  return atDay(plan.dayKey, RULES.sleepHour, 0, tzOf(state));
}

/** A cheer happens with the plan it cheers for (in the morning, for one that lasts all day). */
const cheerWhen = (theirs) => ({ dayKey: theirs.dayKey, time: theirs.time ?? P.petFrom });

const URLISH = /https?:|www\.|\w\.(com|net|org|jp|io)\b/i;
/** Words in both languages, cleaned and cut to `max`; null when either is missing. */
function cleanBi(value, max) {
  const ja = cleanText(value?.ja, max);
  const en = cleanText(value?.en, max * 2);
  return ja && en ? { ja, en } : null;
}

/** What the diary's AI is told about the calendar so that it can plan (prompts.mjs explains the rules). */
export function petPlanBrief(state, key) {
  const mine = plansOf(state).filter(petOwn);
  const planned = mine.filter((p) => p.status === "planned");
  const within = (p) => daysBetween(key, p.dayKey) >= 1 && daysBetween(key, p.dayKey) <= P.petAhead;
  return {
    myPlans: planned.map((p) => ({ id: p.id, type: p.type, ref: p.ref ?? "", title: p.title.en, inDays: daysBetween(key, p.dayKey), time: p.time })),
    missedToday: mine.filter((p) => p.status === "missed" && p.dayKey === key).map((p) => ({ id: p.id, type: p.type, title: p.title.en, movedBefore: p.moved === true, ...(p.skip ? { skippedBecause: "you were out on the map at that time" } : {}) })),
    asksToStop: planned.filter((p) => p.stop).map((p) => p.id),
    canAdd: Math.max(0, P.petFuture - planned.length),
    playerPlans: plansOf(state).filter((p) => p.owner === "player" && !isDelivery(p) && p.status === "planned" && within(p)).map((p) => ({ id: p.id, title: p.title, inDays: daysBetween(key, p.dayKey), time: p.time ?? "all day" })),
    games: [...GAMES],
    lessons: Object.keys(state.study ?? {}).length ? Object.values(state.study).map((p) => ({ id: p.topic, passed: p.passed === true })) : [],
  };
}

/**
 * The pet changes its own calendar, as its diary's AI asked (`answer`: the `plans` of DIARY_SCHEMA), for the diary
 * of the day `key`. Everything is checked here; an item that is not allowed is left out and the rest go on. A plan
 * the player asked to stop is cancelled whatever the AI answered. Returns what changed: [{ op, id, title }].
 */
export function applyPetPlans(state, key, answer, t) {
  const changes = [];
  const all = () => plansOf(state);
  const mine = (id) => all().find((p) => petOwn(p) && p.id === String(id ?? ""));
  const planned = () => all().filter((p) => petOwn(p) && p.status === "planned");
  const cancel = (plan) => {
    plan.status = "cancelled";
    changes.push({ op: "cancel", id: plan.id, title: plan.title });
  };
  const items = (Array.isArray(answer) ? answer : []).slice(0, P.petChanges);

  /** The checked fields of a plan to add or move to, or null. */
  const read = (item, old = null) => {
    const type = String(item?.type ?? old?.type ?? "");
    if (!PLAN_TYPES.includes(type)) return null;
    let ref = String(item?.ref ?? old?.ref ?? "") || null;
    let when;
    if (type === "cheer") {
      const theirs = all().find((p) => p.owner === "player" && !isDelivery(p) && p.id === ref && p.status === "planned");
      if (!theirs || daysBetween(key, theirs.dayKey) < 1 || daysBetween(key, theirs.dayKey) > P.petAhead) return null;
      when = cheerWhen(theirs);
    } else {
      if (type === "game" ? !GAMES.includes(ref) : type === "study" ? !topicOf(ref) : false) return null;
      if (type !== "game" && type !== "study") ref = null;
      const inDays = Number(item?.inDays);
      const time = String(item?.time ?? "");
      if (!Number.isInteger(inDays) || inDays < 1 || inDays > P.petAhead) return null;
      if (!TIME.test(time) || time < P.petFrom || time > P.petTo) return null;
      when = { dayKey: dayAfter(key, inDays), time };
    }
    const title = cleanBi(item?.title, P.title) ?? old?.title;
    if (!title || URLISH.test(title.ja) || URLISH.test(title.en)) return null;
    const lines = {};
    for (const moment of ["why", "invite", "done", "missed"]) {
      const said = cleanBi(item?.[moment], P.line);
      lines[moment] = said && !URLISH.test(said.ja + said.en) ? said : old?.lines?.[moment] ?? STOCK_LINES[type][moment];
    }
    return { type, ref, ...when, title, lines };
  };
  /** Room for one more on that day, and nothing of the same kind there already. */
  const fits = (fields, except = null) => {
    const others = planned().filter((p) => p !== except);
    if (others.length >= P.petFuture) return false;
    const sameDay = others.filter((p) => p.dayKey === fields.dayKey);
    return sameDay.length < P.petPerDay && !sameDay.some((p) => p.type === fields.type && (p.ref ?? null) === fields.ref);
  };
  const add = (fields, extra = {}) => {
    const plan = { id: nextPlanId(state), owner: "pet", ...fields, createdAt: t, status: "planned", doneAt: null, stop: false, said: {}, ...extra };
    (state.plans ??= []).push(plan);
    changes.push({ op: "add", id: plan.id, title: plan.title });
  };

  for (const item of items) {
    const op = String(item?.op ?? "");
    if (op === "add") {
      const fields = read(item);
      if (fields && fits(fields)) add(fields);
      continue;
    }
    const plan = mine(item?.id);
    const missedToday = plan?.status === "missed" && plan.dayKey === key;
    if (!plan || !(plan.status === "planned" || missedToday)) continue;
    if (op === "cancel") {
      if (plan.status === "planned") cancel(plan);
    } else if (op === "change" && !plan.stop) {
      const fields = read(item, plan);
      if (!fields) continue;
      if (missedToday) {
        // What was missed stays missed on its day; it is tried again as a new plan, once.
        if (!plan.moved && fits(fields)) {
          plan.moved = true;
          add(fields, { moved: true });
        }
      } else if (fits(fields, plan)) {
        Object.assign(plan, fields, { said: {} });
        changes.push({ op: "change", id: plan.id, title: plan.title });
      }
    }
  }
  // The player asked for these to stop: they stop, whatever the answer said.
  for (const plan of planned()) if (plan.stop) cancel(plan);
  return changes;
}

/**
 * The invitation that is open now: the pet's earliest plan to do something together whose time has come, until
 * bedtime, while the pet is awake. One at a time; the next waits until this one is done or the day is over.
 */
export function openInvitation(state, t) {
  if (isAsleep(t, tzOf(state)) || away(state, t)) return null; // nobody is home to invite anyone
  return plansOf(state)
    .filter((p) => p.owner === "pet" && p.status === "planned" && INVITING.includes(p.type) && planAt(state, p) <= t && t < bedtimeOf(state, p))
    .sort(inOrder)[0] ?? null;
}

/** The player said "later" to an invitation: its ticket folds away and does not slide in again. */
export function markLater(state, t, id) {
  const plan = findPlan(state, id);
  if (plan !== openInvitation(state, t)) throw new AppError("planLocked");
  plan.invited = true;
  return plan;
}

/** The player asks the pet to stop one of its plans: it decides tonight, in its diary (and will let it go). */
export function askStop(state, t, id) {
  const plan = findPlan(state, id);
  if (!petOwn(plan) || plan.status !== "planned" || planAt(state, plan) <= t) throw new AppError("planLocked");
  plan.stop = true;
  return plan;
}

/**
 * Something the pet and the player just did together (`action`: { type: one of INVITING, ref: the game or the
 * topic }). If the pet had planned exactly that for today and its time has come, the plan is done. Returns it.
 */
export function plansAfter(state, t, action) {
  const today = dayKey(t, tzOf(state));
  const plan = plansOf(state)
    .filter((p) => p.owner === "pet" && p.status === "planned" && p.type === action.type && p.dayKey === today && planAt(state, p) <= t)
    .filter((p) => (p.type === "game" || p.type === "study" ? p.ref === action.ref : true))
    .sort(inOrder)[0];
  if (!plan) return null;
  Object.assign(plan, { status: "done", doneAt: t });
  return plan;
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
    ...(isDelivery(plan) ? { kind: "delivery", order: plan.order, icon: "box" } : {}),
    ...(plan.skip ? { skipped: true } : {}), // the pet was out on the map when its moment came (map.mjs)
    ...(plan.owner === "player"
      ? { note: plan.note, remind: plan.remind, reaction: plan.reaction ?? null }
      : isOuting(plan)
      ? { kind: "outing", trip: plan.trip, icon: "footprint", now: null, why: null, line: null, stop: false }
      : { type: plan.type, ref: plan.ref ?? null, icon: planIcon(plan), now: INVITING.includes(plan.type) ? null : plan.lines.invite, why: plan.lines.why, line: plan.lines[plan.status === "done" ? "done" : plan.status === "missed" ? "missed" : "invite"], stop: plan.stop === true }),
    past: planAt(state, plan) <= t,
    // When the page says it itself, if it is open: a reminder, or what the pet does by itself (`now`).
    remindAt: plan.owner === "player" ? remindAt(state, plan) : isOuting(plan) || INVITING.includes(plan.type) ? null : planAt(state, plan),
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
  const mine = plansOf(state).filter((p) => p.owner === "player" && !isDelivery(p) && p.status === "planned").length;
  return { plans, today, from: first, to: last, limits: { title: P.title, note: P.note, aheadDays: P.aheadDays, future: P.future, left: Math.max(0, P.future - mine) } };
}

/**
 * What the home screen needs of the calendar on every poll: today's plans, and the next one of the player's that
 * is one to three days ahead (the pet counts the days to it), and the pet's invitation if one is open.
 */
export function homePlans(state, t) {
  const today = dayKey(t, tzOf(state));
  const all = plansOf(state).filter(live).sort(inOrder);
  const next = all.find((p) => p.owner === "player" && !isDelivery(p) && p.status === "planned" && p.dayKey > today && daysBetween(today, p.dayKey) <= 3);
  const invite = openInvitation(state, t);
  const said = state.planSaid ?? {};
  const awake = !isAsleep(t, tzOf(state));
  const ahead = all.filter((p) => p.dayKey === today && p.status === "planned" && !isOuting(p));
  const ask = awake ? askAbout(state, t) : null;
  return {
    // The first time the home screen shows on a day with plans still ahead, the pet says so (POST /api/plans/seen).
    greet: awake && ahead.length && said.greeted !== today ? { count: ahead.length, title: ahead[0].title } : null,
    // A plan of the player's that is over, which the pet would like to hear about.
    ask: ask ? { id: ask.id, title: ask.title } : null,
    today: all.filter((p) => p.dayKey === today).map((p) => planView(state, p, t)),
    next: next ? { title: next.title, inDays: daysBetween(today, next.dayKey) } : null,
    // The pet's invitation that is open now (the ticket on the home screen); `answered`: the player said "later".
    invitation: invite ? { id: invite.id, type: invite.type, ref: invite.ref ?? null, title: invite.title, line: invite.lines.invite, icon: planIcon(invite), answered: invite.invited === true } : null,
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
 *   { kind: "planInvite", title, line }         the pet's invitation, when its time has come (first of all)
 *   { kind: "planCheer", title, line }          the pet cheers when the player's plan begins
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
    const plans = plansOf(state).filter((p) => live(p) && p.dayKey === today && (petOwn(p) || p.remind === "morning")).sort(inOrder);
    if (plans.length && t - woke <= LATE_MS) due.push({ at: woke, notice: { kind: "planMorning", title: plans[0].title, count: plans.length } });
  }
  // The pet invites the player when the time of something it planned to do together has come.
  const invite = openInvitation(state, t);
  if (invite && !invite.said?.at) {
    (invite.said ??= {}).at = true;
    if (t - planAt(state, invite) <= LATE_MS) due.push({ at: planAt(state, invite) - 1, notice: { kind: "planInvite", title: invite.title, line: invite.lines.invite } });
  }
  // The pet cheers the player on when the plan it cheers for begins.
  for (const plan of plansOf(state)) {
    if (!petOwn(plan) || plan.type !== "cheer" || plan.status === "cancelled" || plan.said?.at) continue;
    const at = planAt(state, plan);
    if (at > t || isAsleep(at, tz)) continue;
    (plan.said ??= {}).at = true;
    if (t - at <= LATE_MS) due.push({ at, notice: { kind: "planCheer", title: plan.title, line: plan.lines.invite } });
  }
  if (!send || off || !due.length) return null;
  due.sort((a, b) => a.at - b.at);
  return due[0].notice;
}

// ---------------------------------------------------------------- for the AI (activities.mjs)

const forAi = (plan) => ({ owner: plan.owner === "pet" ? "you" : "player", ...(plan.owner === "pet" ? { type: isOuting(plan) ? "outing" : plan.type } : {}), title: typeof plan.title === "string" ? plan.title : plan.title.en, time: plan.time ?? "all day", ...(plan.note ? { note: plan.note } : {}), ...(plan.asked ? { youAskedHowItWent: true } : {}) });

/** How a plan stands at `t`, for the AI. A plan skipped for an outing is not something the pet failed at. */
function outcomeOf(state, plan, t) {
  if (isOuting(plan)) return plan.status === "done" ? "you went and came home" : "you are out now";
  if (plan.skip) return "skipped: you were out on the map";
  if (plan.owner === "pet" && plan.status !== "planned") return plan.status === "done" ? "done together" : "missed";
  return planAt(state, plan) <= t ? "its time has come" : "still ahead";
}

/** The plans of the day `key`, with how each stands at `t`: "still ahead" or "its time has come". */
export function plansOfDay(state, key, t = state.sim?.t ?? 0) {
  return plansOf(state)
    .filter((p) => live(p) && p.dayKey === key)
    .sort(inOrder)
    .map((p) => ({ ...forAi(p), outcome: outcomeOf(state, p, t) }));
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

// ---------------------------------------------------------------- the pet's reactions

/** How soon after a plan the pet asks how it went, and until when. */
const ASK_AFTER = 30 * MINUTE;
const ASK_UNTIL = 36 * HOUR;

/**
 * The plan the pet would ask about now: one of the player's that is over (half an hour ago at least, a day and a
 * half at most; for one that lasted all day, from 18:00), not asked about yet. The latest first, twice a day at most.
 */
function askAbout(state, t) {
  const today = dayKey(t, tzOf(state));
  const asks = state.planSaid?.asks;
  if (asks?.day === today && asks.n >= P.dayAsks) return null;
  const over = (p) => (p.time ? planAt(state, p) : atDay(p.dayKey, 18, 0, tzOf(state)));
  return plansOf(state)
    .filter((p) => p.owner === "player" && !isDelivery(p) && p.status === "done" && !p.asked && t - over(p) >= ASK_AFTER && t - over(p) <= ASK_UNTIL)
    .sort((a, b) => over(b) - over(a))[0] ?? null;
}

/** The page showed the day's greeting (`greet`) or asked about a plan (`ask`: its id): neither is said again. */
export function markSeen(state, t, { greet = false, ask = null } = {}) {
  const today = dayKey(t, tzOf(state));
  const said = (state.planSaid ??= {});
  if (greet) said.greeted = today;
  if (ask != null) {
    const plan = plansOf(state).find((p) => p.id === String(ask) && p.owner === "player");
    if (plan && !plan.asked) {
      plan.asked = true;
      said.asks = { day: today, n: (said.asks?.day === today ? said.asks.n : 0) + 1 };
    }
  }
}

/** Whether the pet may answer one more new plan in its own words today (RULES.plans.dayReactions); counts it. */
export function mayReact(state, t) {
  const today = dayKey(t, tzOf(state));
  const said = (state.planSaid ??= {});
  const n = said.reacts?.day === today ? said.reacts.n : 0;
  if (n >= P.dayReactions) return false;
  said.reacts = { day: today, n: n + 1 };
  return true;
}

/** "today", "tomorrow" or "in N days", for the AI. */
export function whenFrom(state, t, plan) {
  const days = daysBetween(dayKey(t, tzOf(state)), plan.dayKey);
  return days <= 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`;
}
