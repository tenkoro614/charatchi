// Every game constant and enum (single source of truth). All rates are per GAME hour.

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

export const RULES = Object.freeze({
  step: 10 * MINUTE,
  sleepHour: 22,
  wakeHour: 7,
  decay: Object.freeze({ happiness: 3 }),
  low: 30,
  high: 70,
  startStats: Object.freeze({ happiness: 80 }),
  // A photo the pet eats lifts its ごきげん by its "nutrition": how much there was in the picture to enjoy.
  feed: Object.freeze({ minNutrition: 15, maxNutrition: 40, defaultNutrition: 20 }),
  chat: Object.freeze({ gain: 2, capPerHour: 10 }),
  pat: Object.freeze({ gain: 2, capPerHour: 10, cooldownMs: 1200 }),
  // Watching an episode of Mochi TV to the end cheers the pet up, but only so much in one hour.
  watch: Object.freeze({ gain: 12, capPerHour: 24 }),
  // Study (public/study/): a lesson watched to the end, an exam passed, or an exam only tried. Capped per hour too.
  study: Object.freeze({ lesson: 8, pass: 15, tried: 4, capPerHour: 30 }),
  // A pet that walks its new player through the first minutes: not quite cheerful yet, so that its first photo shows,
  // and up for a while if born at night.
  intro: Object.freeze({ happiness: 45, awakeMs: 40 * MINUTE }),
  // Without an account: how much one guest may talk in a day (each line is a call to the AI).
  guest: Object.freeze({ chatsPerDay: 40, keepDays: 60 }),
  // カレンダー, the calendar (server/plans.mjs): how long a plan's words may be, how far ahead and how many.
  plans: Object.freeze({
    title: 30, note: 60, aheadDays: 366, future: 50, perDay: 8, guestFuture: 10, keepDays: 60,
    // The pet's own plans, made when it writes its diary: how many, how far ahead, between which hours.
    // How many of the player's new plans a day the pet answers in its own words (each is a call to the AI), and
    // how many times a day it asks how a plan went.
    dayReactions: 5, dayAsks: 2,
    line: 60, petFuture: 5, petPerDay: 2, petChanges: 2, petAhead: 7, petFrom: "07:30", petTo: "21:30",
  }),
  // おかいもの, the shop (server/shop.mjs): はなまる to start with and at most, what earns them, how many orders at
  // once and a day, how many things stand in the room, between which hours a box arrives.
  shop: Object.freeze({
    start: 3, cap: 99, oldSaveMax: 20, earn: Object.freeze({ plan: 1, exam: 2, diary: 1, welcome: 1, spot: 1 }), // `spot`: the first visit to a spot of the map (map.mjs)
    onTheWay: 3, perDay: 3, keepDays: 60, fromHour: 10, toHour: 18, wishes: 3, wishLine: 60,
  }),
  speeds: Object.freeze([1, 60, 360, 1440]),
  turboIdleMs: 20_000,
  limits: Object.freeze({
    name: 12,
    caption: 80,
    message: 200,
    chatLog: 200,
    events: 60,
    dayChats: 12,
    dayPlayNotes: 20, // how many games a day the pet writes about in its own words (each is a call to the AI)
    artMemories: 3,
    uploadBytes: 8 * 1024 * 1024,
  }),
});

export const DEFAULT_NAME = "モチ";

export const MOODS = Object.freeze([
  "neutral", "happy", "excited", "proud", "confident", "surprised", "curious", "calm",
  "embarrassed", "sad", "worried", "bored", "angry", "sleepy", "hungry",
]);

export const FLAVORS = Object.freeze([
  "sweet", "salty", "sour", "bitter", "spicy", "savory", "fluffy", "crunchy", "warm", "cool",
]);

export const FORM_CELLS = Object.freeze([
  "happy", "sad", "sick",
  "sleepy", "in-bed", "hungry",
  "playing", "angry", "neutral",
]);

export const GAMES = Object.freeze(["acchimuite", "starcatch", "watch2048", "nekojarashi", "mochifight", "mochirace", "mochibaseball", "mochibottle", "mochirail", "shiwayose"]);
/** The ten endings of the sound novel (the same list as in public/games/shiwayose.js), and the ones that end well. */
export const NOVEL_ENDINGS = Object.freeze(["e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "e10"]);
export const NOVEL_GOOD = Object.freeze(["e4", "e7", "e8", "e9"]);
/** The ten fighters of the mochifight game (the same list as in public/games/fight.js); they are the riders of mochirace and the players of mochibaseball too. */
export const FIGHTERS = Object.freeze(["mochi", "rocket", "peacock", "pizza", "carnival", "panda", "cuckoo", "pinata", "pyramid", "balloon"]);

/** The courses of the mochirace game (the same list as in public/games/race.js). */
export const RACE_COURSES = Object.freeze(["meadow", "dunes", "night"]);

export const TAP_FACES = Object.freeze(["happy", "playing", "sad", "angry", "sleepy", "hungry", "neutral"]);

export const ORIGINAL_FORM = Object.freeze({
  id: 0,
  kind: "original",
  name: { ja: "もちもちモチ", en: "Mochi" },
  description: {
    ja: "真っ白で もちもちの、始まりの姿。",
    en: "The very first form: soft, round, and white as fresh mochi.",
  },
  personality: null,
  voice: null,
});

/** The room the original form lives in (public/assets/room.svg). Every evolution redraws the room. */
export const DEFAULT_ROOM = Object.freeze({
  description: {
    ja: "クリーム色の かべの 小さな 部屋。ピンクの カーテンの 窓、ハートの 絵、はちうえと 本の たな、ピンクの 丸い ラグ、緑の クッション、黄色の ボールが あるよ。",
    en: "A small cream-walled room with a pink-curtained window, a heart picture, a shelf with a potted plant and books, a round pink rug, a green cushion, and a yellow ball.",
  },
  visual:
    "Cozy small room: cream polka-dot wallpaper, window with pink curtains on the left wall, framed heart picture and a wooden shelf with a potted plant and three books on the right, light wooden plank floor, round pink rug in the centre, mint cushion at left, yellow toy ball at right.",
  imageFormId: null,
});

export function stageForAge(age) {
  if (age <= 1) return "baby";
  if (age <= 3) return "child";
  if (age <= 6) return "kid";
  return "grown";
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
