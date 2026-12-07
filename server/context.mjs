// Compact JSON "what the character knows" for prompts.
import { RULES, stageForAge } from "./rules.mjs";
import { hhmm } from "./clock.mjs";
import { currentForm, petAge, liveDayKey } from "./sim.mjs";
import { playLine, playRecord, playFeeling } from "./plays.mjs";
import { episodeOf } from "../public/shows/feed.js";

/** How many games from earlier days the pet is reminded of. */
const EARLIER_GAMES = 6;

export const L = (value, lang) => (value && typeof value === "object" ? value[lang] ?? value.ja ?? value.en : value);

// The ten mochi of the fight, race and baseball games, as the diary names them.
const FIGHTER_NAMES = {
  mochi: "Plain Mochi (Japan)", rocket: "Rocket Mochi (USA)", peacock: "Peacock Mochi (India)", pizza: "Pizza Mochi (Italy)",
  carnival: "Carnival Mochi (Brazil)", panda: "Panda Mochi (China)", cuckoo: "Cuckoo Mochi (Germany)", pinata: "Piñata Mochi (Mexico)",
  pyramid: "Pyramid Mochi (Egypt)", balloon: "Balloon Mochi (Turkey)",
};

export function describeGame(event, lang = "en") {
  if (event.game === "acchimuite") {
    return {
      game: "Acchi Muite Hoi (look-that-way game)",
      winner: event.won ? "the player" : "me",
      score: `${event.player}-${event.pet}`,
    };
  }
  if (event.game === "watch2048") {
    return { game: "2048, the number puzzle: the player and I played as a team, taking turns to move the tiles", biggestTile: event.best, score: event.score };
  }
  if (event.game === "nekojarashi") {
    return {
      game: `Nekojarashi (the player swung a fluffy cat-teaser toy and I tried to pounce on it), on ${{ easy: "easy", super: "super hard" }[event.level] ?? "hard"}`,
      result: event.won ? "the player kept it away from me the whole time" : "I caught it",
      timesIMissed: event.dodged,
    };
  }
  if (event.game === "mochifight") {
    return {
      game: `Mochi Fight (a friendly play-fighting video game between little mochi from around the world; we each operated one), on ${{ easy: "easy", hard: "hard", veryhard: "very hard" }[event.level] ?? "normal"}`,
      playersFighter: FIGHTER_NAMES[event.fighter] ?? event.fighter,
      myFighter: FIGHTER_NAMES[event.rival] ?? event.rival,
      winner: event.won ? "the player" : event.lost > event.rounds ? "me" : "nobody (a draw)",
      roundsPlayerVsMe: `${event.rounds}-${event.lost}`,
    };
  }
  if (event.game === "mochirace") {
    const nth = (n) => ({ 1: "1st", 2: "2nd", 3: "3rd", 4: "4th" })[n] ?? String(n);
    return {
      game: `Mochi Race (a video game: four little mochi from around the world race three laps on flying cushions; the player rode one and I rode another), on ${{ easy: "easy", hard: "hard" }[event.level] ?? "normal"}`,
      course: { meadow: "Yomogi Meadow (green fields)", dunes: "Kinako Dunes (a sandy desert)", night: "Sakura Night (cherry blossom and lanterns)" }[event.course] ?? event.course,
      playersRider: FIGHTER_NAMES[event.rider] ?? event.rider,
      myRider: FIGHTER_NAMES[event.rival] ?? event.rival,
      playerFinished: `${nth(event.place)} of 4`,
      iFinished: `${nth(event.petPlace)} of 4`,
      aheadOfTheOther: event.place < event.petPlace ? "the player" : "me",
    };
  }
  if (event.game === "mochibaseball") {
    return {
      game: `Mochi Baseball (a video game: two teams of little mochi from around the world play three innings of baseball; the player batted and pitched for one team and I ran the other), on ${{ easy: "easy", hard: "hard" }[event.level] ?? "normal"}`,
      playersCaptain: FIGHTER_NAMES[event.captain] ?? event.captain,
      myCaptain: FIGHTER_NAMES[event.rival] ?? event.rival,
      scorePlayerVsMe: `${event.runs}-${event.petRuns}`,
      winner: event.won ? "the player" : event.petRuns > event.runs ? "me" : "nobody (a draw)",
      playersHomeRuns: event.homers,
    };
  }
  return { game: "Star Catch (catching falling stars)", score: event.score };
}

function lastDiary(state, beforeKey) {
  const days = Object.values(state.days)
    .filter((d) => d.diary && d.key < beforeKey)
    .sort((a, b) => (a.key < b.key ? 1 : -1));
  return days[0] ?? null;
}

/**
 * The games the pet remembers: the latest few from before the day `key`, each as one line of what happened and,
 * where the pet wrote one, its own note of how it felt (that day's own games are told in full elsewhere), and how
 * every game has gone up to `t`. Null when nothing was ever played.
 */
function gamesContext(state, key, t) {
  const days = Object.values(state.days).sort((a, b) => (a.key < b.key ? -1 : 1));
  const all = [];
  const earlier = [];
  for (const day of days) {
    for (const e of day.events) {
      if (e.type !== "play" || e.at > t) continue;
      all.push(e);
      if (day.key < key) {
        const felt = playFeeling(e);
        earlier.push({ dayOfLife: day.age, summary: playLine(e), ...(felt ? { howIFelt: felt } : {}) });
      }
    }
  }
  if (!all.length) return null;
  return { earlier: earlier.slice(-EARLIER_GAMES), record: playRecord(all) };
}

/** `dayKey`: the day being told about, when that isn't the day `t` falls in (the diary is written after bedtime). */
export function personaContext(state, t, lang, { includeToday = true, stage, dayKey } = {}) {
  const form = currentForm(state);
  const age = petAge(state, t);
  const tz = state.clock.tz;
  const key = liveDayKey(state, t);
  const pet = state.pet;
  const memoriesById = new Map(state.memories.map((m) => [m.id, m]));
  const context = {
    name: pet.name,
    age,
    stage: stage ?? stageForAge(age),
    form: { name: L(form.name, lang), description: L(form.description, lang), personality: L(form.personality, lang) ?? null },
    olderTraits: state.forms
      .filter((f) => f.id !== form.id && f.personality)
      .slice(-4)
      .map((f) => L(f.personality, lang)),
  };
  if (includeToday) {
    const today = state.days[key];
    context.status = {
      fullness: Math.round(pet.fullness),
      happiness: Math.round(pet.happiness),
      hungry: pet.fullness < RULES.low,
      wantsToPlay: pet.happiness < RULES.low,
      time: hhmm(t, tz),
      dayOfLife: age,
    };
    context.today = {
      ateMemories: (today?.events ?? [])
        .filter((e) => e.type === "feed")
        .map((e) => L(memoriesById.get(e.memoryId)?.title, lang))
        .filter(Boolean),
      played: (today?.events ?? []).filter((e) => e.type === "play").map((e) => describeGame(e, lang)),
    };
  }
  context.memories = state.memories.slice(-8).map((m) => L(m.title, lang));
  // The episodes of Mochi TV the pet has watched, so it can talk about them: what happens, and how it felt.
  const videos = Object.values(state.watched ?? {})
    .filter((seen) => seen.at <= t && episodeOf(seen.show))
    .map((seen) => {
      const episode = episodeOf(seen.show);
      return { title: episode.title.en, kind: episode.about, whatHappens: episode.facts.slice(1, 6), timesWatched: seen.count, ...(seen.note?.en ? { howIFelt: seen.note.en } : {}) };
    });
  if (videos.length) context.watchedVideos = videos;
  const games = gamesContext(state, dayKey ?? key, t);
  if (games?.earlier.length) context.earlierGames = games.earlier;
  if (games) context.gameRecord = games.record;
  const diaryDay = lastDiary(state, key);
  context.lastDiary = diaryDay ? { title: L(diaryDay.diary.title, lang), body: L(diaryDay.diary.body, lang) } : null;
  return context;
}
