// Badges: the number an app's icon wears on the home screen, as on a phone. It counts what is waiting for the player
// in that app, and the icon wears nothing when it is 0.
// Every app tells its number through ONE interface, so a new one is added here and nowhere else:
//
//   {
//     app       the icon it sits on: "feed" | "play" | "watch" | "study" | "diary" | "plans" | "shop" | "sns" (public/app.js BADGE_APPS
//               says which button that is)
//     awake     true: the number is hidden while the pet sleeps, as the app itself is locked then
//     count     (state, facts) → a whole number, 0 or more. `facts` is what the game already worked out for this
//               moment (server/sim.mjs badgeFacts): { played: { game: times }, diaryKeys: [the days whose diary can be
//               read], plansToday: [today's plans, as the calendar shows them], boxes: [the shop's boxes waiting],
//               now: the real time (ms), wish: what the pet asks for while its ごきげん is low, or null }
//   }
//
// What each one counts:
//   feed    1 while ごきげん is low and a photo is what the pet asks for (wish.mjs), else 0
//   play    the games the player has never played
//   watch   the videos of Mochi TV that have never started playing (state.opened, POST /api/watch/start: a video
//           counts as seen for the number the moment it starts, though the memory of it comes only at its half)
//   study   the topics whose exam has not been passed yet
//   diary   the days whose diary came out and has not been opened: one per day, not one per memory. Opening the
//           diary reads them all (POST /api/diary/read keeps the last day read as state.diaryRead). Plus the outings
//           that came home since it was last opened (map.mjs unreadTrips)
//   plans   today's plans that are still ahead, the player's and the pet's alike; it falls as each one's time passes
//           or it is kept, and is 0 again by bedtime
//   shop    the boxes that have arrived and are waiting to be opened (shop.mjs)
//   sns     the posts of もちグラム that came out since the app was last opened (sns.mjs)
import { GAMES } from "./rules.mjs";
import { SHOW_IDS } from "../public/shows/feed.js";
import { TOPIC_IDS } from "../public/study/topics.js";
import { unreadPosts } from "./sns.mjs";

export const BADGES = Object.freeze([
  { app: "feed", awake: true, count: (state, { wish }) => (wish === "photo" ? 1 : 0) },
  { app: "play", awake: true, count: (state, { played }) => GAMES.filter((game) => !played[game]).length },
  { app: "watch", awake: true, count: (state) => SHOW_IDS.filter((id) => !state.watched?.[id] && !state.opened?.[id]).length },
  { app: "study", awake: true, count: (state) => TOPIC_IDS.filter((id) => !state.study?.[id]?.passed).length },
  { app: "diary", awake: false, count: (state, { diaryKeys, trips }) => diaryKeys.filter((key) => key > (state.diaryRead ?? "")).length + (trips ?? 0) },
  { app: "plans", awake: false, count: (state, { plansToday }) => plansToday.filter((plan) => plan.status === "planned" && plan.kind !== "outing").length },
  { app: "shop", awake: true, count: (state, { boxes }) => boxes?.length ?? 0 },
  { app: "sns", awake: true, count: (state, { now }) => unreadPosts(state, now) },
]);

/** Every app's number: { feed, play, watch, study, diary, plans, shop, sns }. */
export function badgeCounts(state, facts, { asleep = false } = {}) {
  return Object.fromEntries(BADGES.map((b) => [b.app, asleep && b.awake ? 0 : Math.max(0, Math.floor(b.count(state, facts)) || 0)]));
}
