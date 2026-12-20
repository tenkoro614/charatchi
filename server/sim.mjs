// Save model + pure rules: advance, actions, status, views, migration.
import {
  RULES, HOUR, MINUTE, DEFAULT_NAME, GAMES, FIGHTERS, RACE_COURSES, ORIGINAL_FORM, DEFAULT_ROOM, FORM_CELLS, stageForAge, clamp,
} from "./rules.mjs";
import {
  newClock, gameTime, dayKey, hourOf, isAsleep, nextBoundary, nextChange, atHour, ageOn, tzOffsetMs, SERVER_TZ,
} from "./clock.mjs";
import { AppError } from "./errors.mjs";
import { ACTIVITIES, activityCards, playViews } from "./activities.mjs";
import { syncPlans, prunePlans, homePlans } from "./plans.mjs";

export { playViews, watchViews } from "./activities.mjs";
import { episodeOf } from "../public/shows/feed.js";
import { whatsNew } from "../public/news.js";
import { topicOf, mark } from "../public/study/topics.js";
import { badgeCounts } from "./badges.mjs";
import { syncOrders, pruneOrders, homeShop } from "./shop.mjs";
import { syncTrips, pruneTrips, mapView, awayAt, awayUntil, unreadTrips } from "./map.mjs";
import { FIRSTS, metOf } from "./firsts.mjs";
import { snsView } from "./sns.mjs";

export const SAVE_VERSION = 2;
/** How many games the Memories tab lists at most (the newest). */

// ---------------------------------------------------------------- creation

export function cleanName(name) {
  const text = String(name ?? "")
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, "")
    .trim();
  return [...text].slice(0, RULES.limits.name).join("") || DEFAULT_NAME;
}

/** The player's time zone (older saves have none and use the server's). */
export const tzOf = (state) => state.clock.tz;

/** The steps of the first minutes with a new pet, in order (see public/intro.js). */
export const INTRO_STEPS = Object.freeze(["pat", "feed", "play", "wait", "evolved", "save", "notify", "outing"]);

/**
 * intro: the pet walks its new player through the first minutes. It starts a little hungry, stays up for a while if
 * it is born at night, and its first photo makes it evolve within minutes instead of overnight.
 */
export function createSave({ name, realNow, tz, intro = false }) {
  const clock = newClock(realNow, tz);
  const t = gameTime(clock, realNow);
  const state = {
    version: SAVE_VERSION,
    seq: 0,
    createdAt: realNow,
    clock,
    sim: { t },
    pet: {
      name: cleanName(name),
      bornAt: t,
      bornKey: dayKey(t, clock.tz),
      fullness: intro ? RULES.intro.fullness : RULES.startStats.fullness,
      happiness: RULES.startStats.happiness,
      formId: 0,
      pendingFormId: null,
      gains: { hour: null, chat: 0, pat: 0 },
      lastPatReal: 0,
    },
    forms: [structuredClone(ORIGINAL_FORM)],
    days: {},
    memories: [],
    chat: [],
    jobs: [],
    events: [],
    met: {}, // nothing met yet (firsts.mjs)
  };
  if (intro) {
    state.intro = { step: INTRO_STEPS[0], done: false, first: null };
    if (isAsleep(t, clock.tz)) state.pet.awakeUntil = t + RULES.intro.awakeMs;
  }
  ensureDay(state, liveDayKey(state, t));
  return state;
}

/** Asleep by the clock, unless it is a newborn still up on its first night. */
export function asleepAt(state, t) {
  return isAsleep(t, tzOf(state)) && !(state.pet.awakeUntil > t);
}

/**
 * The day that things happening at t belong to. Normally the calendar day; what a newborn does while it is still up
 * after bedtime belongs to the next day, the first one that will end with a diary.
 */
export function liveDayKey(state, t) {
  const tz = tzOf(state);
  return hourOf(t, tz) >= RULES.sleepHour ? dayKey(t + (24 - RULES.sleepHour) * HOUR, tz) : dayKey(t, tz);
}

export function nextId(state, prefix) {
  state.seq += 1;
  return `${prefix}${state.seq}`;
}

export function ensureDay(state, key) {
  let day = state.days[key];
  if (!day) {
    day = {
      key,
      age: ageOn(state.pet.bornKey, key),
      events: [],
      care: { minutes: 0, fullness: 0, happiness: 0, hungry: 0, bored: 0, pats: 0 },
      closed: false,
      diaryStatus: "open",
      diary: null,
      evolution: null,
    };
    state.days[key] = day;
  }
  return day;
}

// ---------------------------------------------------------------- status

export function petStatus(pet, t, tz) {
  if (isAsleep(t, tz) && !(pet.awakeUntil > t)) return "asleep";
  const hungry = pet.fullness < RULES.low;
  const bored = pet.happiness < RULES.low;
  if (hungry && bored) return "both";
  if (hungry) return "hungry";
  if (bored) return "bored";
  if (pet.fullness >= RULES.high && pet.happiness >= RULES.high) return "happy";
  return "ok";
}

const BASE_MOOD = { asleep: "in-bed", both: "hungry", hungry: "hungry", bored: "sad", happy: "happy", ok: "neutral" };

export function baseMood(status) {
  return BASE_MOOD[status] ?? "neutral";
}

export function petAge(state, t) {
  return ageOn(state.pet.bornKey, dayKey(t, tzOf(state)));
}

export function currentForm(state) {
  return state.forms.find((f) => f.id === state.pet.formId) ?? state.forms[0];
}

// ---------------------------------------------------------------- simulation

function clampMeters(pet) {
  pet.fullness = clamp(pet.fullness, 0, 100);
  pet.happiness = clamp(pet.happiness, 0, 100);
}

/**
 * Advance the simulation from state.sim.t to target in steps of ≤ 10 game minutes, split exactly at 22:00/07:00.
 * frozen: meters and care don't change (turbo skip), but bedtime/morning logic still runs.
 * Returns what happened: { closed: dayKeys, revealed: formId|null }.
 */
export function advance(state, target, { frozen = false } = {}) {
  const result = { closed: [], revealed: null };
  const pet = state.pet;
  state.diaryRead ??= diaryKeys(state).at(-1) ?? ""; // a save from before the diary counted what is unread: all read
  const tz = tzOf(state);
  while (state.sim.t < target) {
    const from = state.sim.t;
    // While the pet is out on the map (map.mjs) its meters stand still, and the step ends where its trip does.
    const homeAt = awayUntil(state, from);
    const to = Math.min(target, from + RULES.step, nextBoundary(from, tz), homeAt ?? Infinity);
    const minutes = (to - from) / MINUTE;
    if (!frozen && !isAsleep(from, tz) && homeAt == null) {
      const hours = minutes / 60;
      const day = ensureDay(state, dayKey(from, tz));
      // Care tracking uses the meters at the start of the step.
      day.care.minutes += minutes;
      day.care.fullness += pet.fullness * minutes;
      day.care.happiness += pet.happiness * minutes;
      if (pet.fullness < RULES.low) day.care.hungry += minutes;
      if (pet.happiness < RULES.low) day.care.bored += minutes;
      pet.fullness -= RULES.decay.fullness * hours;
      pet.happiness -= RULES.decay.happiness * hours;
      clampMeters(pet);
    }
    state.sim.t = to;
    if (homeAt != null) settleTrips(state, to);
    if (to === atHour(to, RULES.sleepHour, 0, tz)) {
      if (closeDay(state, dayKey(to, tz), to)) result.closed.push(dayKey(to, tz));
    } else if (to === atHour(to, RULES.wakeHour, 0, tz)) {
      const revealed = revealPending(state, to);
      if (revealed != null) result.revealed = revealed;
    }
  }
  settleTrips(state, state.sim.t); // the map: a trip whose time is up ends; before the calendar, which it changes (map.mjs)
  syncPlans(state, state.sim.t); // the calendar: what the clock has passed is settled (plans.mjs)
  syncOrders(state, state.sim.t); // the shop: an order whose moment has come is a box at home (shop.mjs)
  return result;
}

/**
 * The map (map.mjs): a trip whose time is up ends, and the day remembers the outing (so the diary is written that
 * night even if nothing else happened). Also called right after the player calls the pet back.
 */
export function settleTrips(state, t) {
  for (const trip of syncTrips(state, t)) ensureDay(state, trip.dayKey).events.push({ type: "trip", id: trip.id, at: trip.homeAt, to: trip.to });
}

function dayCounts(day) {
  const counts = { feeds: 0, plays: 0, chats: 0 };
  for (const e of day.events) {
    if (e.type === "feed") counts.feeds += 1;
    else if (e.type === "play") counts.plays += 1;
    else if (e.type === "chat") counts.chats += 1;
  }
  return counts;
}

/** Bedtime: close the day, queue diary (+ evolution if it ate photos). Returns true if a job was queued. */
export function closeDay(state, key, t) {
  const day = ensureDay(state, key);
  if (day.closed) return false;
  day.closed = true;
  day.closedAt = t;
  prunePlans(state, t);
  pruneOrders(state, t);
  pruneTrips(state);
  const active = day.care.pats > 0 || day.events.length > 0;
  if (!active) {
    day.diaryStatus = "none";
    day.evolution = { status: "none" };
    return false;
  }
  const early = firstMemoryIds(state);
  const evolve = day.events.some((e) => e.type === "feed" && !early.has(e.memoryId));
  day.diaryStatus = "queued";
  day.evolution = { status: evolve ? "queued" : "none" };
  state.jobs.push({
    id: nextId(state, "j"),
    dayKey: key,
    status: "queued",
    step: "diary",
    evolve,
    createdAt: t,
    attempts: 0,
    error: null,
  });
  return true;
}

/** The photos that already made the pet evolve on its first day: they don't count again at night. */
export function firstMemoryIds(state) {
  return new Set(state.forms.filter((f) => f.early).flatMap((f) => f.memoryIds ?? []));
}

/**
 * A new pet's first photo starts its first evolution right away (the "first" job). Returns the job, or null when
 * this pet is not being introduced or has already had its turn.
 */
export function queueFirstEvolution(state, t, memoryId) {
  const intro = state.intro;
  if (!intro || intro.first || state.forms.length > 1) return null;
  const job = {
    id: nextId(state, "j"),
    kind: "first",
    dayKey: liveDayKey(state, t),
    memoryId,
    status: "queued",
    step: "plan",
    evolve: true,
    createdAt: t,
    attempts: 0,
    error: null,
  };
  state.jobs.push(job);
  intro.first = "queued";
  return job;
}

export function pushEvent(state, event) {
  const full = { id: nextId(state, "e"), ...event };
  state.events.push(full);
  if (state.events.length > RULES.limits.events) state.events.splice(0, state.events.length - RULES.limits.events);
  return full;
}

/** The pet shows its new form; only now does the diary of the day that caused it become readable. */
function revealForm(state, form, t) {
  const from = state.pet.formId;
  state.pet.formId = form.id;
  state.pet.pendingFormId = null;
  pushEvent(state, { type: "evolved", at: t, from, to: form.id });
  if (form.dayKey && state.days[form.dayKey]?.diary) pushEvent(state, { type: "diary", at: t, dayKey: form.dayKey });
}

function revealPending(state, t) {
  const pending = state.pet.pendingFormId;
  if (pending == null) return null;
  const form = state.forms.find((f) => f.id === pending);
  if (!form) {
    state.pet.pendingFormId = null;
    return null;
  }
  revealForm(state, form, t);
  return pending;
}

/** A new form is ready: pending until 07:00 if asleep, otherwise revealed immediately. */
export function addForm(state, form, t) {
  state.forms.push(form);
  if (asleepAt(state, t)) state.pet.pendingFormId = form.id;
  else revealForm(state, form, t);
}

// ---------------------------------------------------------------- actions

/** Everything the player does with the pet needs it awake, and at home: not out on the map (map.mjs). */
export function assertAwake(state, t) {
  if (asleepAt(state, t)) throw new AppError("sleeping");
  if (awayAt(state, t)) throw new AppError("away");
}

function rollGainWindow(pet, t) {
  const hour = Math.floor(t / HOUR);
  if (pet.gains.hour !== hour) pet.gains = { hour, chat: 0, pat: 0, watch: 0, study: 0 };
}

export function assertCanFeed(state, t) {
  assertAwake(state, t);
  if (state.pet.fullness >= RULES.fullAt) throw new AppError("full");
}

export function clampNutrition(n) {
  const value = Math.round(Number(n));
  if (!Number.isFinite(value)) return RULES.feed.defaultNutrition;
  return clamp(value, RULES.feed.minNutrition, RULES.feed.maxNutrition);
}

/** taste = { title, taste, flavor, nutrition, mood, motif } from the AI. */
export function applyFeed(state, t, { memoryId, caption, taste }) {
  assertCanFeed(state, t);
  const pet = state.pet;
  const nutrition = clampNutrition(taste.nutrition);
  const before = { fullness: pet.fullness, happiness: pet.happiness };
  pet.fullness += nutrition;
  clampMeters(pet);
  const key = liveDayKey(state, t);
  const memory = {
    id: memoryId,
    at: t,
    dayKey: key,
    caption: caption ?? "",
    title: taste.title,
    taste: taste.taste,
    flavor: taste.flavor,
    nutrition,
    mood: taste.mood,
    motif: taste.motif,
  };
  state.memories.push(memory);
  ensureDay(state, key).events.push({ type: "feed", at: t, memoryId });
  return { memory, delta: deltaOf(before, pet) };
}

function deltaOf(before, pet) {
  return {
    fullness: Math.round(pet.fullness) - Math.round(before.fullness),
    happiness: Math.round(pet.happiness) - Math.round(before.happiness),
  };
}

const isInt = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

export function validatePlay(game, result) {
  if (!GAMES.includes(game) || !result || typeof result !== "object") throw new AppError("invalid");
  if (game === "acchimuite") {
    const { player, pet } = result;
    if (!isInt(player, 0, 3) || !isInt(pet, 0, 3) || Math.max(player, pet) !== 3 || player === pet) {
      throw new AppError("invalid");
    }
    return { gain: 20 + 4 * player, summary: { player, pet, won: player === 3 } };
  }
  if (game === "watch2048") {
    // The player and the pet played 2048 as a team, taking turns: `best` is the biggest tile they made.
    const { score, best, moves } = result;
    const power = Math.log2(best);
    if (!isInt(score, 0, 200_000) || !isInt(moves, 0, 500) || !isInt(best, 2, 131_072) || !Number.isInteger(power)) {
      throw new AppError("invalid");
    }
    return { gain: clamp(8 + 2 * power, 10, 28), summary: { score, best } };
  }
  if (game === "nekojarashi") {
    // The player swung a cat teaser for up to 30 s; `dodged` pounces missed, and `caught` ends it (the pet wins).
    // Getting away is worth more on a harder level.
    const { level, dodged, caught, time } = result;
    const prize = { easy: 4, hard: 8, super: 14 }[level];
    if (prize === undefined || !isInt(dodged, 0, 99) || !isInt(time, 0, 30) || typeof caught !== "boolean" || (!caught && time !== 30)) {
      throw new AppError("invalid");
    }
    return { gain: clamp(12 + dodged + (caught ? 0 : prize), 12, 35), summary: { level, dodged, won: !caught } };
  }
  if (game === "mochifight") {
    // A play-fight between two little fighters, best of three rounds: the player operated `fighter`, and the pet
    // operated `rival`. `rounds` is how many rounds the player won, `lost` how many the pet won.
    const { level, fighter, rival, won, rounds, lost } = result;
    const prize = { easy: 3, normal: 6, hard: 10, veryhard: 14 }[level];
    if (
      prize === undefined || !FIGHTERS.includes(fighter) || !FIGHTERS.includes(rival) || fighter === rival ||
      !isInt(rounds, 0, 2) || !isInt(lost, 0, 2) || rounds + lost > 3 || won !== rounds > lost
    ) {
      throw new AppError("invalid");
    }
    return { gain: clamp(12 + 4 * rounds + (won ? prize : 0), 12, 35), summary: { level, fighter, rival, rounds, lost, won } };
  }
  if (game === "mochirace") {
    // A race of four on flying cushions, three laps: the player rode `rider` and the pet rode `rival`.
    // `place` is where the player finished, `petPlace` where the pet did, `time` the player's race in seconds.
    const { level, course, rider, rival, place, petPlace, time } = result;
    const prize = { easy: 3, normal: 8, hard: 14 }[level];
    if (
      prize === undefined || !RACE_COURSES.includes(course) || !FIGHTERS.includes(rider) || !FIGHTERS.includes(rival) || rider === rival ||
      !isInt(place, 1, 4) || !isInt(petPlace, 1, 4) || place === petPlace || typeof time !== "number" || !(time >= 25 && time <= 300)
    ) {
      throw new AppError("invalid");
    }
    return { gain: clamp(12 + 2 * (5 - place) + (place === 1 ? prize : 0), 12, 35), summary: { level, course, rider, rival, place, petPlace, time: Math.round(time * 10) / 10 } };
  }
  if (game === "mochibaseball") {
    // Three innings of baseball between two teams of five: the player's team was led by `captain`, the pet's by
    // `rival`. `runs` and `petRuns` are the score; `hits` and `homers` are the player's team's.
    const { level, captain, rival, runs, petRuns, hits, homers, won } = result;
    const prize = { easy: 3, normal: 7, hard: 12 }[level];
    if (
      prize === undefined || !FIGHTERS.includes(captain) || !FIGHTERS.includes(rival) || captain === rival ||
      !isInt(runs, 0, 99) || !isInt(petRuns, 0, 99) || !isInt(hits, 0, 99) || !isInt(homers, 0, Math.min(runs, hits)) || won !== runs > petRuns
    ) {
      throw new AppError("invalid");
    }
    return { gain: clamp(12 + 2 * Math.min(runs, 5) + (won ? prize : runs === petRuns ? 2 : 0), 12, 35), summary: { level, captain, rival, runs, petRuns, hits, homers, won } };
  }
  if (game === "mochibottle") {
    // A falling-puzzle battle, the player's bottle against the pet's: `won` if the pet's filled first. The player
    // popped `popped` mochi in groups of four or more, each worth ten points times the chain it popped in
    // (`chain` is the longest); an emptied bottle is a bonus of 100.
    const { level, won, score, popped, chain } = result;
    const prize = { easy: 3, normal: 7, hard: 12 }[level];
    if (
      prize === undefined || typeof won !== "boolean" ||
      !isInt(score, 0, 99_990) || !isInt(popped, 0, 9999) || !isInt(chain, 0, 18) || score % 10 !== 0 ||
      (popped === 0) !== (chain === 0) || (popped > 0 && popped < 4) ||
      score < 10 * popped || score > 10 * popped * chain + 100 * Math.floor(popped / 4)
    ) {
      throw new AppError("invalid");
    }
    return { gain: clamp(12 + Math.min(8, Math.floor(popped / 4)) + 2 * Math.max(0, chain - 1) + (won ? prize : 0), 12, 35), summary: { level, won, score, popped, chain } };
  }
  if (game === "mochirail") {
    // A puzzle the player solved while the pet watched: the pieces of a toy train set, turned until the rails
    // joined the tunnel to the station (public/games/rail.js). `pieces` is how many rails the toy train then ran
    // over (the grid is 4 x 4, 5 x 5 or 5 x 6 squares, two of them the tunnel and the station), `turns` how many
    // quarter turns it took and `time` how many seconds. It cannot be lost; a longer course on a harder level is
    // worth more.
    const { level, pieces, turns, time } = result;
    const prize = { easy: 3, hard: 7, super: 12 }[level];
    const most = { easy: 14, hard: 23, super: 28 }[level];
    if (prize === undefined || !isInt(pieces, 2, most) || !isInt(turns, 1, 999) || !isInt(time, 1, 3599)) throw new AppError("invalid");
    return { gain: clamp(12 + prize + Math.floor(pieces / 4), 12, 35), summary: { level, pieces, turns, time } };
  }
  const { score, caught, missed } = result;
  if (!isInt(score, 0, 999) || !isInt(caught, 0, 999) || !isInt(missed, 0, 999)) throw new AppError("invalid");
  return { gain: clamp(12 + Math.floor(score / 2), 12, 35), summary: { score, caught } };
}

export function applyPlay(state, t, game, result) {
  assertAwake(state, t);
  const { gain, summary } = validatePlay(game, result);
  const pet = state.pet;
  const before = { fullness: pet.fullness, happiness: pet.happiness };
  pet.happiness += gain;
  clampMeters(pet);
  // The play is kept with its day: the diary reads it that night, and it stays as a memory (plays.mjs).
  state.played ??= playedGames(state); // before this play joins the day, or an older save would count it twice
  state.played[game] = (state.played[game] ?? 0) + 1;
  const event = { type: "play", id: nextId(state, "p"), at: t, game, ...summary };
  ensureDay(state, liveDayKey(state, t)).events.push(event);
  return { delta: deltaOf(before, pet), event };
}

export function applyChat(state, t, { text, reply, mood }) {
  assertAwake(state, t);
  const pet = state.pet;
  rollGainWindow(pet, t);
  const before = { fullness: pet.fullness, happiness: pet.happiness };
  const gain = Math.min(RULES.chat.gain, RULES.chat.capPerHour - pet.gains.chat);
  if (gain > 0) {
    pet.gains.chat += gain;
    pet.happiness += gain;
    clampMeters(pet);
  }
  const day = ensureDay(state, liveDayKey(state, t));
  const chatsToday = day.events.filter((e) => e.type === "chat").length;
  const event = { type: "chat", at: t };
  if (chatsToday < RULES.limits.dayChats) {
    event.text = [...text].slice(0, 80).join("");
    event.reply = [...reply].slice(0, 80).join("");
  }
  day.events.push(event);
  state.chat.push({ role: "user", text, at: t }, { role: "pet", text: reply, mood, at: t });
  if (state.chat.length > RULES.limits.chatLog) state.chat.splice(0, state.chat.length - RULES.limits.chatLog);
  return { delta: deltaOf(before, pet) };
}

export function applyPat(state, t, realNow) {
  assertAwake(state, t);
  const pet = state.pet;
  if (realNow - pet.lastPatReal < RULES.pat.cooldownMs) throw new AppError("cooldown");
  pet.lastPatReal = realNow;
  rollGainWindow(pet, t);
  const before = { fullness: pet.fullness, happiness: pet.happiness };
  const gain = Math.min(RULES.pat.gain, RULES.pat.capPerHour - pet.gains.pat);
  if (gain > 0) {
    pet.gains.pat += gain;
    pet.happiness += gain;
    clampMeters(pet);
  }
  ensureDay(state, liveDayKey(state, t)).care.pats += 1;
  return { delta: deltaOf(before, pet) };
}

/**
 * The pet watched an episode of Mochi TV (public/shows/) with the player. It cheers the pet up, up to a cap per
 * hour. The first time it sees an episode that becomes a memory, kept in state.watched and as an event of the day
 * (for the diary); seeing it again only counts up, so one episode is never two memories.
 */
/** A video started playing: for the number on the どうが icon it is seen from now on (badges.mjs). */
export function openWatch(state, show) {
  if (!episodeOf(show)) throw new AppError("invalid");
  (state.opened ??= {})[show] = true;
}

export function applyWatch(state, t, show) {
  assertAwake(state, t);
  if (!episodeOf(show)) throw new AppError("invalid");
  const pet = state.pet;
  rollGainWindow(pet, t);
  const before = { fullness: pet.fullness, happiness: pet.happiness };
  const gain = Math.max(0, Math.min(RULES.watch.gain, RULES.watch.capPerHour - (pet.gains.watch ?? 0)));
  if (gain > 0) {
    pet.gains.watch = (pet.gains.watch ?? 0) + gain;
    pet.happiness += gain;
    clampMeters(pet);
  }
  state.watched ??= {};
  const first = !state.watched[show];
  const key = liveDayKey(state, t);
  const seen = (state.watched[show] ??= { show, at: t, dayKey: key, count: 0, last: t, note: null, mood: null });
  seen.count += 1;
  seen.last = t;
  if (first) ensureDay(state, key).events.push({ type: "watch", id: nextId(state, "w"), at: t, show });
  return { delta: deltaOf(before, pet), first, enough: gain < RULES.watch.gain, seen };
}

/**
 * The pet studied a topic (public/study/topics.js) with the player: it watched the lesson to the end
 * (`{ lesson: true }`) or sat the exam (`{ answers }`, one choice per question). Either cheers it up, an exam
 * passed the most, up to a cap per hour. What it knows is kept per topic in state.study, and the day keeps one
 * event per topic for the diary, however often the exam is tried.
 */
export function applyStudy(state, t, id, { lesson = false, answers = null } = {}) {
  assertAwake(state, t);
  const topic = topicOf(id);
  if (!topic) throw new AppError("invalid");
  const exam = !lesson;
  if (exam && !(Array.isArray(answers) && answers.length === topic.exam.length && answers.every((a, i) => isInt(a, 0, topic.exam[i].choices.length - 1)))) {
    throw new AppError("invalid");
  }
  const result = exam ? mark(topic, answers) : null;
  const pet = state.pet;
  rollGainWindow(pet, t);
  const before = { fullness: pet.fullness, happiness: pet.happiness };
  const wanted = exam ? (result.passed ? RULES.study.pass : RULES.study.tried) : RULES.study.lesson;
  const gain = Math.max(0, Math.min(wanted, RULES.study.capPerHour - (pet.gains.study ?? 0)));
  if (gain > 0) {
    pet.gains.study = (pet.gains.study ?? 0) + gain;
    pet.happiness += gain;
    clampMeters(pet);
  }
  const key = liveDayKey(state, t);
  state.study ??= {};
  const progress = (state.study[id] ??= { topic: id, at: t, dayKey: key, lessons: 0, tries: 0, best: null, passed: false, last: t });
  progress.last = t;
  const day = ensureDay(state, key);
  let event = day.events.find((e) => e.type === "study" && e.topic === id);
  if (!event) day.events.push((event = { type: "study", id: nextId(state, "s"), at: t, topic: id, lesson: false, tries: 0, score: null, total: topic.exam.length, passed: false }));
  if (exam) {
    progress.tries += 1;
    progress.best = Math.max(progress.best ?? 0, result.score);
    progress.passed ||= result.passed;
    event.tries += 1;
    event.score = Math.max(event.score ?? 0, result.score);
    event.passed ||= result.passed;
  } else {
    progress.lessons += 1;
    event.lesson = true;
  }
  return { delta: deltaOf(before, pet), result, progress, enough: gain < wanted };
}

// ---------------------------------------------------------------- care summary

export function careSummary(day) {
  const c = day.care;
  const minutes = c.minutes || 0;
  return {
    averageFullness: minutes ? Math.round(c.fullness / minutes) : null,
    averageHappiness: minutes ? Math.round(c.happiness / minutes) : null,
    hungryHours: Math.round((c.hungry / 60) * 10) / 10,
    boredHours: Math.round((c.bored / 60) * 10) / 10,
    pats: c.pats,
  };
}

// ---------------------------------------------------------------- views

/**
 * Pictures are cached by the browser for good, and every save numbers its forms from 1: the address also
 * says which pet it is, so that a browser that has seen one pet never shows its pictures for another
 * (after starting over, or when a guest signs in to an account with a pet of its own).
 */
export const mediaTag = (state) => `?v=${Number(state.createdAt).toString(36)}`;

export function formCells(state, form) {
  if (form.kind !== "evolved") return null;
  const v = mediaTag(state);
  return Object.fromEntries(FORM_CELLS.map((cell) => [cell, `/media/forms/${form.id}/${cell}.png${v}`]));
}

/** The room a form lives in. Forms saved before rooms existed, and the original form, use the first room. */
export function roomOf(form) {
  return form?.room?.description ? form.room : DEFAULT_ROOM;
}

export function formView(state, form) {
  const room = roomOf(form);
  return {
    id: form.id,
    kind: form.kind,
    name: form.name,
    description: form.description,
    personality: form.personality ?? null,
    voice: form.voice ?? null,
    dayKey: form.kind === "original" ? state.pet.bornKey : form.dayKey ?? null,
    early: form.early === true,
    cells: formCells(state, form),
    sheet: form.kind === "evolved" ? `/media/forms/${form.id}/sheet.png${mediaTag(state)}` : null,
    room: {
      description: room.description,
      image: room.imageFormId != null ? `/media/forms/${room.imageFormId}/room.jpg${mediaTag(state)}` : "/assets/room.svg",
    },
  };
}

export function memoryView(state, memory) {
  const v = mediaTag(state);
  return {
    id: memory.id,
    dayKey: memory.dayKey,
    at: memory.at,
    title: memory.title,
    taste: memory.taste,
    flavor: memory.flavor,
    nutrition: memory.nutrition,
    caption: memory.caption,
    image: `/media/memories/${memory.id}.jpg${v}`,
    thumb: `/media/memories/${memory.id}_t.jpg${v}`,
  };
}

/** `plays`: with the day's games as memories (the journal wants them; the state sent on every poll does not). */
export function dayView(state, day, { plays = false } = {}) {
  const ids = new Set(day.events.filter((e) => e.type === "feed").map((e) => e.memoryId));
  // Photos that will still count tonight: not the one the first evolution used, or is using right now.
  const used = firstMemoryIds(state);
  for (const job of state.jobs) if (job.kind === "first") used.add(job.memoryId);
  return {
    key: day.key,
    fresh: [...ids].filter((id) => !used.has(id)).length,
    age: day.age,
    closed: day.closed,
    diaryStatus: day.diaryStatus,
    diary: day.diary,
    evolution: day.evolution
      ? { status: day.evolution.status, formId: day.evolution.formId ?? null, error: day.evolution.error ?? null }
      : null,
    care: careSummary(day),
    counts: dayCounts(day),
    // What the pet changed on its own calendar that night (plans.mjs): [{ op: "add" | "change" | "cancel", title }].
    planChanges: (day.planChanges ?? []).map((c) => ({ op: c.op, title: c.title })),
    memories: state.memories.filter((m) => ids.has(m.id)).map((m) => memoryView(state, m)),
    ...(plays ? { plays: playViews(day) } : {}),
  };
}

/** How many times the player has played each game: kept as state.played, worked out from the days for older saves. */
function playedGames(state) {
  if (state.played) return state.played;
  const played = {};
  for (const day of Object.values(state.days ?? {})) for (const e of day.events ?? []) if (e.type === "play") played[e.game] = (played[e.game] ?? 0) + 1;
  return played;
}

export function publicState(state, realNow, providers) {
  const t = gameTime(state.clock, realNow);
  const now = Math.max(t, state.sim.t);
  const pet = state.pet;
  const tz = tzOf(state);
  const away = awayAt(state, now); // out on the map (map.mjs): never while asleep, a trip is home by 21:00
  const status = away ? "away" : petStatus(pet, now, tz);
  const age = petAge(state, now);
  const today = ensureDay(state, liveDayKey(state, now));
  const upLate = pet.awakeUntil > now && isAsleep(now, tz);
  const evolutionWaiting =
    pet.pendingFormId != null ||
    Object.values(state.days).some((d) => d.evolution && ["queued", "drawing"].includes(d.evolution.status));
  const plans = homePlans(state, now);
  const shop = homeShop(state, now);
  return {
    realNow,
    gameNow: now,
    clock: {
      speed: state.clock.speed,
      speeds: [...RULES.speeds],
      nextChangeAt: upLate ? pet.awakeUntil : nextChange(now, tz),
      // The game runs in the player's time zone; the page shows clock times in that same zone.
      tz: tz ?? SERVER_TZ,
      tzOffsetMin: Math.round(tzOffsetMs(now, tz) / 60_000),
    },
    providers,
    // The games and episodes that came out in the last few days and the player has not tried yet (public/news.js).
    whatsNew: whatsNew({ played: playedGames(state), watched: state.watched ?? {}, studied: state.study ?? {} }, realNow),
    pet: {
      id: state.createdAt,
      name: pet.name,
      age,
      stage: stageForAge(age),
      fullness: Math.round(pet.fullness),
      happiness: Math.round(pet.happiness),
      asleep: status === "asleep",
      away,
      status,
      mood: baseMood(status),
      full: pet.fullness >= RULES.fullAt,
      // Pats lift the mood only so far in one hour; after that the page has the pet say it has had plenty.
      pattedEnough: pet.gains?.hour === Math.floor(now / HOUR) && pet.gains.pat >= RULES.pat.capPerHour,
      watchedEnough: pet.gains?.hour === Math.floor(now / HOUR) && (pet.gains.watch ?? 0) >= RULES.watch.capPerHour,
      evolutionWaiting,
      upLate,
    },
    intro: state.intro ? { step: state.intro.step, done: state.intro.done, first: state.intro.first ?? null } : null,
    // What this player has not met yet: an app never opened wears a NEW mark, and the pet speaks of it (firsts.mjs).
    firsts: FIRSTS.filter((what) => !metOf(state)[what]),
    form: formView(state, currentForm(state)),
    today: dayView(state, today),
    jobs: state.jobs
      .filter((j) => j.status !== "done")
      .map((j) => ({ id: j.id, kind: j.kind ?? "night", dayKey: j.dayKey, status: j.status, step: j.step, error: j.error ?? null })),
    events: state.events.slice(-20),
    chat: state.chat.slice(-40),
    // カレンダー: today's plans and the next one coming up (plans.mjs); the calendar sheet asks /api/plans for the rest.
    plans: { ...plans, push: state.push?.plans !== false },
    // おかいもの: the wallet, the boxes waiting, what is on the way, what is worn, out, and beside the bed (shop.mjs).
    shop,
    // マップ: the trip the pet is on, the one it just came home from, where it has been (map.mjs).
    map: mapView(state, now),
    // もちグラム: the day it was last opened and the posts the player gave a heart (sns.mjs).
    sns: snsView(state),
    // The number each app's icon wears (badges.mjs).
    // The games this player has never played: their cards wear a red dot (public/app.js renderGameCards).
    unplayed: GAMES.filter((game) => !playedGames(state)[game]),
    badges: badgeCounts(state, { played: playedGames(state), diaryKeys: diaryKeys(state), plansToday: plans.today, boxes: shop.boxes, trips: unreadTrips(state), now: realNow }, { asleep: status === "asleep" || away }),
    rules: {
      low: RULES.low,
      high: RULES.high,
      fullAt: RULES.fullAt,
      decay: { ...RULES.decay },
      sleepHour: RULES.sleepHour,
      wakeHour: RULES.wakeHour,
    },
  };
}

/**
 * A day that ends in an evolution keeps its diary to itself until the new form has been revealed.
 * Failed days stay visible, because the retry button lives in the diary.
 */
function diaryHeldBack(state, day) {
  if (day.diaryStatus === "failed") return false;
  const evo = day.evolution;
  if (!evo) return false;
  if (evo.status === "queued" || evo.status === "drawing") return true;
  return evo.status === "done" && evo.formId != null && evo.formId === state.pet.pendingFormId;
}

/** The days whose diary the player can read, oldest first. */
function diaryKeys(state) {
  return Object.values(state.days)
    .filter((d) => d.closed && d.diaryStatus !== "none" && d.diary && !diaryHeldBack(state, d))
    .map((d) => d.key)
    .sort();
}

/** The player opened the diary: everything that is out has been read. */
export function readDiary(state) {
  state.diaryRead = diaryKeys(state).at(-1) ?? state.diaryRead ?? "";
}

export function journalView(state) {
  const days = Object.values(state.days)
    .filter((d) => d.closed && d.diaryStatus !== "none" && !diaryHeldBack(state, d))
    .sort((a, b) => (a.key < b.key ? 1 : -1))
    .map((d) => dayView(state, d, { plays: true }));
  const forms = [...state.forms]
    .filter((f) => f.id !== state.pet.pendingFormId)
    .sort((a, b) => b.id - a.id)
    .map((f) => formView(state, f));
  const memories = [...state.memories].sort((a, b) => b.at - a.at).map((m) => memoryView(state, m));
  const today = state.days[liveDayKey(state, state.sim.t)];
  // `activities`: the games, videos and study it remembers, as cards (activities.mjs); `activityKinds` names the kinds.
  return {
    days, forms, memories, activities: activityCards(state), activityKinds: ACTIVITIES.filter((a) => a.memories !== false).map((a) => a.id),
    todayPlays: today ? playViews(today) : [], currentFormId: state.pet.formId,
  };
}

// ---------------------------------------------------------------- migration

/** Migrate an older save (version < 2: sickness, 21:00 day boundary) to the current rule set. */
export function migrate(save, realNow) {
  if (save?.version === SAVE_VERSION) return { state: save, migrated: false };
  const fresh = createSave({ name: save?.pet?.name, realNow, tz: save?.clock?.tz });
  const forms = Array.isArray(save?.forms) && save.forms.length ? save.forms : fresh.forms;
  fresh.forms = forms.map((f, i) => ({
    ...f,
    id: Number.isInteger(f.id) ? f.id : i,
    kind: f.kind ?? (i === 0 ? "original" : "evolved"),
    voice: f.voice ?? null,
    personality: f.personality ?? null,
  }));
  if (!fresh.forms.some((f) => f.id === 0)) fresh.forms.unshift(structuredClone(ORIGINAL_FORM));
  const wanted = save?.pet?.pendingFormId ?? save?.pet?.formId ?? 0;
  fresh.pet.formId = fresh.forms.some((f) => f.id === wanted) ? wanted : 0;
  fresh.chat = Array.isArray(save?.chat) ? save.chat.slice(-RULES.limits.chatLog) : [];
  const now = fresh.sim.t;
  fresh.memories = (Array.isArray(save?.memories) ? save.memories : []).map((m) => {
    const at = Math.min(Number(m.at) || now, now);
    return { ...m, at, dayKey: m.dayKey ?? dayKey(at, tzOf(fresh)) };
  });
  // Keep finished diaries.
  for (const [key, day] of Object.entries(save?.days ?? {})) {
    if (!day?.diary) continue;
    if (key > fresh.pet.bornKey) continue;
    fresh.days[key] = {
      key,
      age: 1,
      events: [],
      care: { minutes: 0, fullness: 0, happiness: 0, hungry: 0, bored: 0, pats: 0 },
      closed: true,
      closedAt: day.closedAt ?? now,
      diaryStatus: "done",
      diary: day.diary,
      evolution: day.evolution?.formId != null ? { status: "done", formId: day.evolution.formId } : { status: "none" },
    };
  }
  if (Number.isInteger(save?.seq) && save.seq > fresh.seq) fresh.seq = save.seq;
  if (save?.createdAt) fresh.createdAt = save.createdAt;
  return { state: fresh, migrated: true };
}
