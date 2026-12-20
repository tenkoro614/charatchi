// もちグラム (Mochigram): the photo app where the mochi of the world show off (public/sns/posts.js has every post).
// The posts are the same for everybody and nobody's likes are shared, so the save keeps only what this player did:
//
//   state.sns = {
//     read    "YYYY-MM-DD": the day the app was last opened. Posts from later days are new: they are what the
//             number on the app's icon counts (badges.mjs)
//     liked   { [post id]: true }: the posts this player gave a heart
//   }
//
// Pure rules over the save, like shop.mjs and firsts.mjs.
import { AppError } from "./errors.mjs";
import { postOf, unread, dayKey } from "../public/sns/posts.js";

/** What the page is told (publicState → sns). */
export const snsView = (state) => ({ read: state.sns?.read ?? "", liked: Object.keys(state.sns?.liked ?? {}) });

/** The posts that came out since the app was last opened. */
export const unreadPosts = (state, realNow) => unread(state.sns?.read, realNow);

/** The app was opened: everything out today has been seen. */
export function readSns(state, realNow) {
  (state.sns ??= {}).read = dayKey(realNow);
}

/** A heart on a post, or off it again. */
export function likePost(state, post, on = true) {
  if (!postOf(post)) throw new AppError("invalid");
  const liked = ((state.sns ??= {}).liked ??= {});
  if (on) liked[post] = true;
  else delete liked[post];
}
