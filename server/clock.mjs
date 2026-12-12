// Game clock, calendar day keys, and sleep-window helpers. Hours are in the player's time zone (clock.tz).
import { RULES, DAY } from "./rules.mjs";

export function newClock(realNow, tz) {
  return { anchorReal: realNow, anchorGame: realNow, speed: 1, seen: realNow, tz: cleanTz(tz) ?? SERVER_TZ };
}

export function gameTime(clock, realNow) {
  return clock.anchorGame + (realNow - clock.anchorReal) * clock.speed;
}

/** Re-anchor at the current game time with a new speed (no jump). */
export function setSpeed(clock, speed, realNow) {
  const now = gameTime(clock, realNow);
  clock.anchorGame = now;
  clock.anchorReal = realNow;
  clock.speed = speed;
  return clock;
}

/**
 * Turbo safety: if turbo is on and no page has visited for turboIdleMs, behave as if the clock switched
 * back to ×1 exactly at seen + turboIdleMs. Returns true when it changed the clock.
 */
export function settleTurbo(clock, realNow) {
  if (clock.speed <= 1) return false;
  const stopAt = clock.seen + RULES.turboIdleMs;
  if (realNow <= stopAt) return false;
  const gameAtStop = gameTime(clock, Math.max(stopAt, clock.anchorReal));
  clock.anchorGame = gameAtStop;
  clock.anchorReal = Math.max(stopAt, clock.anchorReal);
  clock.speed = 1;
  return true;
}

/**
 * Back at ×1 after turbo, the game clock is usually hours ahead of the real one, and at ×1 it would stay ahead for
 * good: a pet put to bed by turbo at noon would sleep on until the game's 07:00, the real evening. The game cannot go
 * back in time, so it goes forward to the next moment that reads the same hour as the real clock (less than a day
 * on). Returns that moment, or null when the game is not ahead.
 */
export function catchUpTarget(clock, realNow) {
  const game = gameTime(clock, realNow);
  if (game <= realNow) return null;
  return realNow + Math.ceil((game - realNow) / DAY) * DAY;
}

export function pad2(n) {
  return String(n).padStart(2, "0");
}

// ---------------------------------------------------------------- time zones
// Every player lives in their own IANA time zone (state.clock.tz). A missing zone means the server's own zone.

export const SERVER_TZ = new Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

const formatters = new Map();
const offsets = new Map();
const QUARTER = 15 * 60_000; // zone offsets only ever change on a quarter-hour of UTC

/** A valid IANA zone name, or null. */
export function cleanTz(tz) {
  if (typeof tz !== "string" || !tz || tz.length > 64) return null;
  try {
    return new Intl.DateTimeFormat("en-US", { timeZone: tz }).resolvedOptions().timeZone;
  } catch {
    return null;
  }
}

function formatterFor(tz) {
  let f = formatters.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric",
      hour: "numeric", minute: "numeric", second: "numeric",
    });
    formatters.set(tz, f);
  }
  return f;
}

/** Milliseconds to add to a UTC timestamp to get the wall clock in tz. */
export function tzOffsetMs(t, tz = SERVER_TZ) {
  const bucket = Math.floor(t / QUARTER);
  const key = `${tz}|${bucket}`;
  let offset = offsets.get(key);
  if (offset === undefined) {
    const at = bucket * QUARTER;
    const p = {};
    for (const part of formatterFor(tz).formatToParts(at)) p[part.type] = Number(part.value);
    offset = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - at;
    if (offsets.size > 20_000) offsets.clear();
    offsets.set(key, offset);
  }
  return offset;
}

/** A Date whose UTC fields read as the wall clock in tz. */
function wall(t, tz) {
  return new Date(t + tzOffsetMs(t, tz));
}

export function dayKey(t, tz) {
  const d = wall(t, tz);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

export function hourOf(t, tz) {
  return wall(t, tz).getUTCHours();
}

export function isAsleep(t, tz) {
  const h = hourOf(t, tz);
  return h >= RULES.sleepHour || h < RULES.wakeHour;
}

/** Timestamp of hour:00 on t's day in tz (offset by dayOffset days). */
export function atHour(t, hour, dayOffset = 0, tz = SERVER_TZ) {
  const d = wall(t, tz);
  const target = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + dayOffset, hour);
  const guess = target - tzOffsetMs(t, tz);
  return target - tzOffsetMs(guess, tz);
}

/** Timestamp of hour:minute on the calendar day `key` ("YYYY-MM-DD") in tz. */
export function atDay(key, hour = 0, minute = 0, tz = SERVER_TZ) {
  const [y, m, d] = key.split("-").map(Number);
  const target = Date.UTC(y, m - 1, d, hour, minute);
  const guess = target - tzOffsetMs(target, tz);
  return target - tzOffsetMs(guess, tz);
}

/** The next 22:00 or 07:00 strictly after t. */
export function nextBoundary(t, tz) {
  const candidates = [
    atHour(t, RULES.wakeHour, 0, tz),
    atHour(t, RULES.sleepHour, 0, tz),
    atHour(t, RULES.wakeHour, 1, tz),
    atHour(t, RULES.sleepHour, 1, tz),
  ].filter((c) => c > t);
  return Math.min(...candidates);
}

/** The next change the player cares about: 07:00 if asleep, else 22:00. */
export function nextChange(t, tz) {
  if (isAsleep(t, tz)) {
    const wakeToday = atHour(t, RULES.wakeHour, 0, tz);
    return wakeToday > t ? wakeToday : atHour(t, RULES.wakeHour, 1, tz);
  }
  const bed = atHour(t, RULES.sleepHour, 0, tz);
  return bed > t ? bed : atHour(t, RULES.sleepHour, 1, tz);
}

/** Whole calendar days between two day keys (b − a). */
export function daysBetween(keyA, keyB) {
  const [ya, ma, da] = keyA.split("-").map(Number);
  const [yb, mb, db] = keyB.split("-").map(Number);
  const a = Date.UTC(ya, ma - 1, da);
  const b = Date.UTC(yb, mb - 1, db);
  return Math.round((b - a) / DAY);
}

export function ageOn(bornKey, key) {
  return daysBetween(bornKey, key) + 1;
}

export function hhmm(t, tz) {
  const d = wall(t, tz);
  return `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
}
