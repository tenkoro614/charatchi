// Compact JSON "what the character knows" for prompts.
import { RULES, stageForAge } from "./rules.mjs";
import { dayKey, hhmm } from "./clock.mjs";
import { currentForm, petAge } from "./sim.mjs";

export const L = (value, lang) => (value && typeof value === "object" ? value[lang] ?? value.ja ?? value.en : value);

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
    const names = {
      mochi: "Plain Mochi (Japan)", rocket: "Rocket Mochi (USA)", peacock: "Peacock Mochi (India)", pizza: "Pizza Mochi (Italy)",
      carnival: "Carnival Mochi (Brazil)", panda: "Panda Mochi (China)", cuckoo: "Cuckoo Mochi (Germany)", pinata: "Piñata Mochi (Mexico)",
      pyramid: "Pyramid Mochi (Egypt)", balloon: "Balloon Mochi (Turkey)",
    };
    return {
      game: `Mochi Fight (a friendly play-fighting video game between little mochi from around the world; we each operated one), on ${{ easy: "easy", hard: "hard", veryhard: "very hard" }[event.level] ?? "normal"}`,
      playersFighter: names[event.fighter] ?? event.fighter,
      myFighter: names[event.rival] ?? event.rival,
      winner: event.won ? "the player" : event.lost > event.rounds ? "me" : "nobody (a draw)",
      roundsPlayerVsMe: `${event.rounds}-${event.lost}`,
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

export function personaContext(state, t, lang, { includeToday = true, stage } = {}) {
  const form = currentForm(state);
  const age = petAge(state, t);
  const tz = state.clock.tz;
  const key = dayKey(t, tz);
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
  const diaryDay = lastDiary(state, key);
  context.lastDiary = diaryDay ? { title: L(diaryDay.diary.title, lang), body: L(diaryDay.diary.body, lang) } : null;
  return context;
}
