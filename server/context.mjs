// Compact JSON "what the character knows" for prompts.
import { RULES, stageForAge } from "./rules.mjs";
import { hhmm } from "./clock.mjs";
import { currentForm, petAge, liveDayKey } from "./sim.mjs";
import { activitiesOfDay, activityRecall } from "./activities.mjs";
import { wishOf } from "./wish.mjs";

/** What the pet asks for while its ごきげん is low (wish.mjs), as the prompts say it. */
const WISH_WORDS = {
  photo: "a photo to eat", play: "a game together", watch: "a video to watch together", study: "a lesson to take together",
  talk: "a nice long chat", pat: "to be patted", box: "to open the box that has arrived together",
};

export { describeGame } from "./plays.mjs";

export const L = (value, lang) => (value && typeof value === "object" ? value[lang] ?? value.ja ?? value.en : value);

function lastDiary(state, beforeKey) {
  const days = Object.values(state.days)
    .filter((d) => d.diary && d.key < beforeKey)
    .sort((a, b) => (a.key < b.key ? 1 : -1));
  return days[0] ?? null;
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
      happiness: Math.round(pet.happiness),
      wantsToPlay: pet.happiness < RULES.low,
      ...(pet.happiness < RULES.low ? { wouldLike: WISH_WORDS[wishOf(state, t)] } : {}),
      time: hhmm(t, tz),
      dayOfLife: age,
    };
    context.today = {
      ateMemories: (today?.events ?? [])
        .filter((e) => e.type === "feed")
        .map((e) => L(memoriesById.get(e.memoryId)?.title, lang))
        .filter(Boolean),
      // Today's games, videos and study, each as its activity tells a day (activities.mjs).
      ...activitiesOfDay(state, today),
    };
  }
  context.memories = state.memories.slice(-8).map((m) => L(m.title, lang));
  // What the pet remembers of the games, videos and study of its life (activities.mjs): `recall` holds all of it
  // for the prompts, and each key is on the context itself too.
  context.recall = activityRecall(state, { key: dayKey ?? key, t });
  Object.assign(context, context.recall);
  const diaryDay = lastDiary(state, key);
  context.lastDiary = diaryDay ? { title: L(diaryDay.diary.title, lang), body: L(diaryDay.diary.body, lang) } : null;
  return context;
}
