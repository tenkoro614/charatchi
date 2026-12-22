// What the pet asks for while its ごきげん is low. Everything that lifts the meter is a wish, one at a time, and every
// place that speaks of it speaks of the same one: the pet's words and the icon that hops (public/app.js), the number
// on しんか (badges.mjs), the notification (notify.mjs) and the chat (context.mjs).
//
//   photo  a photo to eat        play   a game               watch  a video of Mochi TV
//   study  a lesson or an exam   talk   a chat               pat    a pat
//   box    a box of the shop that has arrived and is waiting to be opened
//
// What cannot lift the meter now is left out: some only do so much in an hour (RULES), and there may be no box. (An
// outing is no wish: the farther ones need a better mood to start with.) The wish moves on with every hour, and as
// soon as something was done together.
import { createHash } from "node:crypto";
import { RULES } from "./rules.mjs";
import { homeShop } from "./shop.mjs";

const HOUR = 3_600_000;
export const WISHES = Object.freeze(["photo", "play", "watch", "study", "talk", "pat", "box"]);

/** The wishes that would lift the meter at the game time `t`. */
export function possibleWishes(state, t) {
  const gains = state.pet.gains?.hour === Math.floor(t / HOUR) ? state.pet.gains : {};
  const room = (what, cap) => (gains[what] ?? 0) < cap.capPerHour;
  const can = {
    photo: true, play: true,
    watch: room("watch", RULES.watch), study: room("study", RULES.study), talk: room("chat", RULES.chat), pat: room("pat", RULES.pat),
    box: (homeShop(state, t).boxes?.length ?? 0) > 0,
  };
  return WISHES.filter((wish) => can[wish]);
}

/** What the pet would like now, or null while its ごきげん is not low. Whether it is awake and at home is up to the caller. */
export function wishOf(state, t) {
  if (state.pet.happiness >= RULES.low) return null;
  // Every pet has its own order, and goes through it: one step an hour, one for each thing done together.
  const place = (wish) => createHash("sha256").update(`${state.createdAt}-${wish}`).digest("hex");
  const possible = possibleWishes(state, t);
  // What is only used up for this hour keeps its place and is stepped over, so that the order does not shift under it.
  const order = WISHES.filter((wish) => wish !== "box" || possible.includes(wish)).sort((a, b) => (place(a) < place(b) ? -1 : 1));
  const done = Object.values(state.days ?? {}).reduce((sum, day) => sum + (day.events?.length ?? 0) + Math.floor((day.care?.pats ?? 0) / 5), 0);
  const from = (Math.floor(t / HOUR) + done) % order.length;
  return [...order.slice(from), ...order.slice(0, from)].find((wish) => possible.includes(wish));
}
