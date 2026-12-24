// What the pet tells a player who is not looking: it evolved, it wrote its diary, it is bored.
// Pure rules over the save; app.mjs does the sending.
import { RULES } from "./rules.mjs";
import { isAsleep } from "./clock.mjs";
import { planNotice } from "./plans.mjs";
import { shopNotice } from "./shop.mjs";
import { tripNotice, awayAt } from "./map.mjs";
import { wishOf } from "./wish.mjs";

/** The page asks the server every 15 s while it is on screen; longer than this without a visit means "away". */
export const AWAY_MS = 45_000;
/** After a "bored" notice, the meter must climb this far above the low line before another is sent. */
export const REARM = 10;
export const MAX_DEVICES = 5;

const eventNumber = (id) => Number(String(id).replace(/\D/g, "")) || 0;

/** The player's notification record in the save: their devices, and what has already been said. */
export function pushState(state) {
  state.push ??= { subs: [], event: state.seq, low: { happiness: false } };
  return state.push;
}

/** Remember a device (replacing an older record of the same one). Returns true if it is new. */
export function addDevice(state, subscription) {
  const push = pushState(state);
  const known = push.subs.findIndex((s) => s.endpoint === subscription.endpoint);
  if (known >= 0) {
    push.subs[known] = subscription;
    return false;
  }
  if (!push.subs.length) {
    // Starting fresh: nothing that happened before now is news.
    push.event = state.seq;
    push.low = { happiness: false };
  }
  push.subs.push(subscription);
  if (push.subs.length > MAX_DEVICES) push.subs.splice(0, push.subs.length - MAX_DEVICES);
  return true;
}

export function removeDevice(state, endpoint) {
  if (!state?.push) return false;
  const before = state.push.subs.length;
  state.push.subs = state.push.subs.filter((s) => s.endpoint !== endpoint);
  return state.push.subs.length !== before;
}

/**
 * The notices that are due now, each said once: { kind: "evolved" | "diary" | "bored" (with its `wish`, wish.mjs) },
 * and one from the calendar: { kind: "planSoon" | "planNight" | "planMorning", title, … } (plans.mjs).
 * Nothing is sent while the player has the page open (they can see it), and that news is not saved up for later.
 * A bored pet waits until the player has gone before it calls.
 */
export function collectNotices(state, realNow) {
  const push = state?.push;
  if (!push?.subs.length) return [];
  const away = realNow - state.clock.seen > AWAY_MS;
  const notices = [];

  // カレンダー: a reminder from the calendar (plans.mjs). Said once whether or not the player is here to be told.
  const plan = planNotice(state, state.sim.t, { send: away });
  if (plan) notices.push(plan);
  // おかいもの: a box arrived (shop.mjs). Said once.
  const box = shopNotice(state, state.sim.t, { send: away });
  if (box) notices.push(box);
  // マップ: the pet came home from an outing (map.mjs). Said once.
  const trip = tripNotice(state, state.sim.t, { send: away });
  if (trip) notices.push(trip);

  const fresh = state.events.filter((e) => eventNumber(e.id) > push.event);
  push.event = Math.max(push.event, state.seq);
  if (away) {
    const evolved = fresh.findLast((e) => e.type === "evolved");
    const diary = fresh.findLast((e) => e.type === "diary");
    // An evolution brings its diary with it: one notice covers both.
    if (evolved) notices.push({ kind: "evolved", formId: evolved.to });
    else if (diary) notices.push({ kind: "diary", dayKey: diary.dayKey });
  }

  const pet = state.pet;
  if (pet.happiness >= RULES.low + REARM) push.low.happiness = false;
  if (away && !isAsleep(state.sim.t, state.clock.tz) && !awayAt(state, state.sim.t)) {
    if (pet.happiness < RULES.low && !push.low.happiness) {
      push.low.happiness = true;
      notices.push({ kind: "bored", wish: wishOf(state, state.sim.t) });
    }
  }
  return notices;
}

const WORDS = {
  ja: {
    evolved: (n, form) => [`${n}が しんかしたよ！`, form ? `新しい 姿は「${form}」。にっきも 読んでみてね。` : "新しい 姿を 見に来てね。"],
    diary: (n) => [`${n}が にっきを 書いたよ`, "今日の 出来事を 読んでみてね。"],
    bored: (n, _f, p) => [`${n}が 呼んでいるよ`, {
      photo: "写真を 食べたいんだって。", play: "いっしょに ゲームを したいんだって。", watch: "いっしょに どうがを 見たいんだって。", study: "いっしょに べんきょう したいんだって。",
      talk: "きみと お話 したいんだって。", pat: "なでて ほしいんだって。", box: "届いた 荷物を、いっしょに 開けたいんだって。",
    }[p.wish] ?? "いっしょに 遊んで あげよう。"],
    hello: (n) => ["通知を オンにしたよ", `${n}が しんかしたり、さびしく なったら お知らせするね。`],
    planSoon: (n, _f, p) => [`${n}より：もうすぐ 予定だよ`, p.early ? `あと 30分で「${p.title}」だよ。` : `「${p.title}」の 時間。いってらっしゃい！`],
    planNight: (n, _f, p) => [`${n}より：予定の お知らせ`, `${p.time.replace(/^0/, "")}に「${p.title}」が あるよ。忘れないでね。`],
    planCheer: (n, _f, p) => [`${n}が おうえんしてるよ`, p.line],
    planInvite: (n, _f, p) => [`${n}から おさそい`, p.line],
    shopArrived: (n, _f, p) => [`${n}より：荷物が 届いたよ！`, `「${p.title}」が 届いたよ。いっしょに 開けよう！`],
    tripBack: (n, _f, p) => [`${n}が 帰ってきたよ`, `ただいま！ ${p.title}の おもいでが できたよ。`],
    planMorning: (n, _f, p) => ["今日の 予定", p.count > 1 ? `今日は 予定が ${p.count}つ あるよ。まずは「${p.title}」。` : `今日は「${p.title}」の 日！`],
  },
  en: {
    evolved: (n, form) => [`${n} evolved!`, form ? `Meet ${form}. Its diary is ready to read, too.` : "Come and see its new form."],
    diary: (n) => [`${n} wrote in its diary`, "Read what today was like."],
    bored: (n, _f, p) => [`${n} is calling you`, {
      photo: "It would love a photo to eat.", play: "It wants to play a game with you.", watch: "It wants to watch a video with you.", study: "It wants to study with you.",
      talk: "It wants to talk with you.", pat: "It would like to be patted.", box: "A box has arrived, and it wants to open it with you.",
    }[p.wish] ?? "Come and play together."],
    hello: (n) => ["Notifications are on", `${n} will tell you when it evolves, writes its diary, or needs you.`],
    planSoon: (n, _f, p) => [`${n}: almost time`, p.early ? `“${p.title}” is in 30 minutes.` : `It's time for “${p.title}”. Have fun!`],
    planNight: (n, _f, p) => [`${n}: a reminder`, `“${p.title}” is at ${p.time}. Don't forget!`],
    planCheer: (n, _f, p) => [`${n} is cheering for you`, p.line],
    planInvite: (n, _f, p) => [`${n} invites you`, p.line],
    shopArrived: (n, _f, p) => [`${n}: a parcel is here!`, `“${p.title}” has arrived. Let's open it together!`],
    tripBack: (n, _f, p) => [`${n} is home`, `I'm back! I made a memory at ${p.title}.`],
    planMorning: (n, _f, p) => ["Today's plans", p.count > 1 ? `You have ${p.count} plans today. First: “${p.title}”.` : `Today is “${p.title}” day!`],
  },
};

// How long a push service keeps trying a device that is offline, and which notices replace each other while it waits.
const DELIVERY = {
  evolved: { ttl: 12 * 3600, topic: "news" },
  diary: { ttl: 12 * 3600, topic: "news" },
  bored: { ttl: 3 * 3600, topic: "care" },
  hello: { ttl: 120 },
  planSoon: { ttl: 2 * 3600, topic: "plan" },
  planNight: { ttl: 6 * 3600, topic: "plan" },
  planMorning: { ttl: 6 * 3600, topic: "plan" },
  planCheer: { ttl: 2 * 3600, topic: "plan" },
  shopArrived: { ttl: 6 * 3600, topic: "shop" },
  tripBack: { ttl: 3 * 3600, topic: "map" },
  planInvite: { ttl: 2 * 3600, topic: "plan" },
};
// Where tapping a notice takes the player (public/sw.js; the page opens that sheet).
const OPENS = { planSoon: "plans", planNight: "plans", planMorning: "plans", planCheer: "plans", planInvite: "invite" };

/** A notice in words, in the device's language: { message: { title, body, tag }, options: { ttl, topic } }. */
export function wordNotice(notice, state, lang) {
  const words = WORDS[lang === "en" ? "en" : "ja"];
  const form = notice.formId == null ? null : state.forms.find((f) => f.id === notice.formId);
  const formName = form?.name?.[lang === "en" ? "en" : "ja"] ?? form?.name?.ja ?? null;
  // A plan of the pet's own has its title and its line in both languages: the device's is used.
  const own = (v) => (v && typeof v === "object" ? v[lang === "en" ? "en" : "ja"] ?? v.ja : v);
  const [title, body] = words[notice.kind](state.pet.name, formName, { ...notice, title: own(notice.title), line: own(notice.line) });
  const open = OPENS[notice.kind];
  return { message: { title, body, tag: DELIVERY[notice.kind].topic ?? notice.kind, ...(open ? { open } : {}) }, options: DELIVERY[notice.kind] };
}
