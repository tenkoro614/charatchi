// What is new in the game. A game, a Mochi TV episode or a study topic wears a NEW mark for three days from the day it came out,
// until the player has tried it: played the game once, watched half of the episode, or studied the topic (its lesson or its exam). The server
// works out which are new for a player (publicState → whatsNew, for the marks on the Play, Watch and Study buttons);
// the page uses the same rule for the marks inside the Play sheet, the phone and the Study sheet.
import { FEED } from "./shows/feed.js";
import { TOPICS } from "./study/topics.js";

export const NEW_DAYS = 3;
const DAY = 24 * 60 * 60 * 1000;

/** The day each game came out (the day it was added to the game). A new game gets its line here. */
export const GAME_RELEASED = Object.freeze({
  watch2048: "2026-11-29",
  acchimuite: "2026-11-29",
  starcatch: "2026-11-29",
  nekojarashi: "2026-11-30",
  mochifight: "2026-12-03",
  mochirace: "2026-12-04",
  mochibaseball: "2026-12-05",
  mochibottle: "2026-12-12",
  mochirail: "2026-12-20",
  shiwayose: "2026-12-24",
});

/** Whether something released on `released` ("YYYY-MM-DD", UTC as for the likes in feed.js) is still new at `now`. */
export function isRecent(released, now) {
  const from = Date.parse(`${released}T00:00:00Z`);
  return Number.isFinite(from) && now < from + NEW_DAYS * DAY;
}

/**
 * The games, episodes and study topics that are new for a player at `now`: `played`, `watched` and `studied` are
 * what the player has tried
 * (anything with a truthy value under the id counts).
 */
export function whatsNew({ played = {}, watched = {}, studied = {} }, now) {
  return {
    games: Object.keys(GAME_RELEASED).filter((id) => isRecent(GAME_RELEASED[id], now) && !played[id]),
    shows: FEED.filter((e) => isRecent(e.released, now) && !watched[e.id]).map((e) => e.id),
    study: TOPICS.filter((topic) => isRecent(topic.released, now) && !studied[topic.id]).map((topic) => topic.id),
  };
}

/**
 * The same items with the new ones first, newest of them on top; the rest keep their order. `isNew(item)` says
 * whether one wears NEW for this player, `released(item)` the day it came out.
 */
export function newFirst(items, isNew, released) {
  const fresh = items.filter(isNew).sort((a, b) => released(b).localeCompare(released(a)));
  return [...fresh, ...items.filter((item) => !fresh.includes(item))];
}

/**
 * The same items, newest first by the day each came out. Of two that came out the same day the later one in
 * `items` counts as newer when `lastIsNewer` (a list that grows at its end), otherwise they keep their order.
 */
export function byNewest(items, released, lastIsNewer = false) {
  return items
    .map((item, at) => ({ item, at }))
    .sort((a, b) => released(b.item).localeCompare(released(a.item)) || (lastIsNewer ? b.at - a.at : a.at - b.at))
    .map((x) => x.item);
}
