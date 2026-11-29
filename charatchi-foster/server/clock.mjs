// Game clock, calendar day keys, and sleep-window helpers. All hours are server-local time.
import { RULES, DAY } from "./rules.mjs";

export function newClock(realNow) {
  return { anchorReal: realNow, anchorGame: realNow, speed: 1, seen: realNow };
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

export function pad2(n) {
  return String(n).padStart(2, "0");
}

export function dayKey(t) {
  const d = new Date(t);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function hourOf(t) {
  return new Date(t).getHours();
}

export function isAsleep(t) {
  const h = hourOf(t);
  return h >= RULES.sleepHour || h < RULES.wakeHour;
}

/** Local timestamp for the given day (offset from t's day) at hour:00. */
export function atHour(t, hour, dayOffset = 0) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, 0, 0, 0);
  return d.getTime();
}

/** The next 22:00 or 07:00 strictly after t. */
export function nextBoundary(t) {
  const candidates = [
    atHour(t, RULES.wakeHour, 0),
    atHour(t, RULES.sleepHour, 0),
    atHour(t, RULES.wakeHour, 1),
    atHour(t, RULES.sleepHour, 1),
  ].filter((c) => c > t);
  return Math.min(...candidates);
}

/** The next change the player cares about: 07:00 if asleep, else 22:00. */
export function nextChange(t) {
  if (isAsleep(t)) {
    const wakeToday = atHour(t, RULES.wakeHour, 0);
    return wakeToday > t ? wakeToday : atHour(t, RULES.wakeHour, 1);
  }
  const bed = atHour(t, RULES.sleepHour, 0);
  return bed > t ? bed : atHour(t, RULES.sleepHour, 1);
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

export function hhmm(t) {
  const d = new Date(t);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
