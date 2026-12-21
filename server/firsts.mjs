// What a player meets once (docs: README "The first minutes"). The first minutes' guide (public/coach.js) asks for
// a pat, a photo, a game and a word; everything that came after it is met later, a little at a time, and the save
// remembers which of it has been met:
//
//   state.met = { [name]: true }
//     map, watch, study, shop, plans, sns, everyone
//                                      the app has been opened once (until then its icon wears a NEW mark, and the
//                                      pet speaks of it on the home screen)
//     hanamaru                         the pet has said what はなまる is, the first time one was earned after the guide
//     outing                           the pet has come home from a spot once (its first outing is a quick one:
//                                      public/map/trip.js paceOf)
//
// Pure rules over the save, like shop.mjs and map.mjs.
import { AppError } from "./errors.mjs";

/** What the page is told about (publicState → firsts) and may mark as met (POST /api/met). */
export const FIRSTS = Object.freeze(["map", "watch", "study", "shop", "plans", "sns", "everyone", "hanamaru"]);

/**
 * What this player has met. A save from before this was kept has met everything but the map, and the map and the
 * first outing too if its pet has already been out. もちグラム and みんな came later than the rest: nobody has met them until
 * they open them, whatever their save says of the others.
 */
export function metOf(state) {
  if (state.met) return state.met;
  const outing = Object.keys(state.spots ?? {}).length > 0;
  return { watch: true, study: true, shop: true, plans: true, hanamaru: true, map: outing || Boolean(state.trips?.length), outing };
}

/** The player has met `what`: one of FIRSTS, or "outing" (map.mjs, when the pet is home from its first spot). */
export function markMet(state, what) {
  if (what !== "outing" && !FIRSTS.includes(what)) throw new AppError("invalid");
  state.met = { ...metOf(state), [what]: true };
}
