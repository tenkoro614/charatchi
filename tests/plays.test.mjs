// Games as memories: every play is kept, summarized in the pet's words, shown in the journal, and told to the AI.
import test from "node:test";
import assert from "node:assert/strict";
import { HOUR, GAMES, FIGHTERS, RACE_COURSES } from "../server/rules.mjs";
import { playMemory, playLine, playRecord, GAME_NAMES, MOCHI_NAMES, COURSE_NAMES } from "../server/plays.mjs";
import { playViews } from "../server/sim.mjs";
import { kitOf } from "../public/games/fight.js";
import { COURSES } from "../public/games/race.js";
import { dictionaries } from "../public/i18n.js";
import { startApp, settle } from "./helpers.mjs";

async function withApp(options, fn) {
  const ctx = await startApp(options);
  try {
    await fn(ctx);
  } finally {
    await ctx.app.flush();
    await ctx.close();
  }
}

const BASEBALL = { level: "hard", captain: "panda", rival: "pizza", runs: 4, petRuns: 0, hits: 6, homers: 1, won: true };
const FIGHT = { level: "normal", fighter: "mochi", rival: "rocket", rounds: 1, lost: 2, won: false };
const PUZZLE = { score: 1200, best: 128, moves: 90 };

test("every game makes a memory with a title and a result in both languages", () => {
  const samples = {
    acchimuite: { player: 3, pet: 1, won: true },
    starcatch: { score: 14, caught: 9 },
    watch2048: { score: 1200, best: 128 },
    nekojarashi: { level: "super", dodged: 5, won: true },
    mochifight: FIGHT,
    mochirace: { level: "easy", course: "night", rider: "panda", rival: "pizza", place: 2, petPlace: 1, time: 71.2 },
    mochibaseball: BASEBALL,
  };
  assert.deepEqual(Object.keys(samples).sort(), [...GAMES].sort());
  for (const [game, summary] of Object.entries(samples)) {
    const memory = playMemory({ type: "play", game, ...summary });
    assert.equal(memory.game, game);
    assert.deepEqual(memory.title, GAME_NAMES[game]);
    for (const part of [memory.title, memory.result, memory.detail, memory.level]) {
      if (part === null) continue;
      assert.ok(part.ja && part.en, `${game}: both languages`);
      assert.doesNotMatch(`${part.ja}${part.en}`, /undefined|NaN|\?/, game);
    }
    assert.ok(["player", "pet", "draw", "team", "solo"].includes(memory.outcome));
  }
});

test("the summary says who won, by how much, and who played whom, in the pet's words", () => {
  const won = playMemory({ game: "mochibaseball", ...BASEBALL });
  assert.equal(won.outcome, "player");
  assert.deepEqual(won.result, { ja: "4-0で きみの チームの かち！", en: "Your team won 4–0." });
  assert.deepEqual(won.detail, {
    ja: "きみは ホームラン 1本！ キャプテンは きみが パンダもち、ぼくが ピザもち。",
    en: "You hit 1 home run. Your captain was Panda Mochi; mine was Pizza Mochi.",
  });
  assert.deepEqual(won.level, { ja: "つよい", en: "Hard" });

  // The winner's score comes first.
  const lost = playMemory({ game: "mochibaseball", ...BASEBALL, runs: 1, petRuns: 3, homers: 0, won: false });
  assert.equal(lost.outcome, "pet");
  assert.equal(lost.result.en, "My team won 3–1.");
  assert.doesNotMatch(lost.detail.en, /home run/);
  assert.equal(playMemory({ game: "mochibaseball", ...BASEBALL, runs: 2, petRuns: 2, won: false }).outcome, "draw");

  const fight = playMemory({ game: "mochifight", ...FIGHT });
  assert.equal(fight.outcome, "pet");
  assert.equal(fight.result.ja, "2-1で ぼくの かち！");
  assert.equal(fight.detail.en, "You fought as Plain Mochi; I fought as Rocket Mochi.");
  assert.equal(playMemory({ game: "mochifight", ...FIGHT, rounds: 1, lost: 1 }).outcome, "draw");

  // A race has no winner between the two unless one came first: it remembers who finished ahead.
  const race = playMemory({ game: "mochirace", level: "normal", course: "dunes", rider: "balloon", rival: "cuckoo", place: 2, petPlace: 4, time: 80 });
  assert.equal(race.outcome, "player");
  assert.equal(race.result.en, "You finished 2nd and I finished 4th, out of four.");
  assert.match(race.detail.ja, /きなこ さばく.*ききゅうもち.*はとどけいもち/);

  const teaser = playMemory({ game: "nekojarashi", level: "easy", dodged: 1, won: false });
  assert.equal(teaser.outcome, "pet");
  assert.equal(teaser.detail.en, "You dodged me once before that.");
  assert.equal(playMemory({ game: "nekojarashi", level: "easy", dodged: 0, won: false }).detail, null);

  assert.equal(playMemory({ game: "watch2048", score: 900, best: 64 }).outcome, "team");
  assert.equal(playMemory({ game: "starcatch", score: 3, caught: 1 }).result.en, "You caught 1 star and scored 3.");
  assert.equal(playMemory({ game: "acchimuite", player: 1, pet: 3, won: false }).result.en, "I won 3–1.");
});

test("the names in the summaries are the ones the games show", () => {
  for (const id of FIGHTERS) assert.deepEqual(MOCHI_NAMES[id], kitOf(id).name, id);
  for (const id of RACE_COURSES) assert.deepEqual(COURSE_NAMES[id], COURSES.find((c) => c.id === id).name, id);
  for (const lang of ["ja", "en"]) {
    const words = dictionaries[lang];
    for (const game of GAMES.filter((g) => g !== "watch2048")) assert.equal(GAME_NAMES[game][lang], words[`play.${game}`], game);
    for (const level of ["easy", "normal", "hard", "veryhard"]) {
      assert.equal(playMemory({ game: "mochifight", ...FIGHT, level }).level[lang], words[`fight.level.${level}`]);
    }
    for (const level of ["easy", "hard", "super"]) {
      assert.equal(playMemory({ game: "nekojarashi", level, dodged: 1, won: true }).level[lang], words[`teaser.level.${level}`]);
    }
    for (const key of ["memories.noGames", "memories.filter.all", "memories.filter.photos", "memories.filter.games", "diary.moreGames"]) {
      assert.ok(words[key], `${lang}: ${key}`);
    }
  }
});

test("for the AI the summary is one line that calls the player the player", () => {
  assert.equal(
    playLine({ game: "mochibaseball", ...BASEBALL }),
    "Mochi Baseball (hard): The player's team won 4–0. The player hit 1 home run. The player's captain was Panda Mochi; mine was Pizza Mochi.",
  );
  assert.equal(playLine({ game: "watch2048", score: 1200, best: 128 }), "2048 Together: We made the 128 tile together. Our score was 1200.");
  for (const line of [
    playLine({ game: "mochifight", ...FIGHT }),
    playLine({ game: "mochirace", level: "easy", course: "night", rider: "panda", rival: "pizza", place: 1, petPlace: 3 }),
    playLine({ game: "nekojarashi", level: "hard", dodged: 4, won: true }),
    playLine({ game: "starcatch", score: 9, caught: 6 }),
    playLine({ game: "acchimuite", player: 3, pet: 2, won: true }),
  ]) {
    assert.doesNotMatch(line, /\byou\b|\byour\b/i, line);
  }
});

test("the record counts who beat whom in each game, and the best of the games played together", () => {
  const record = playRecord([
    { game: "mochibaseball", ...BASEBALL },
    { game: "mochibaseball", ...BASEBALL, runs: 0, petRuns: 2, won: false },
    { game: "mochibaseball", ...BASEBALL, runs: 1, petRuns: 1, won: false },
    { game: "watch2048", score: 500, best: 64 },
    { game: "watch2048", score: 2400, best: 256 },
    { game: "starcatch", score: 12, caught: 8 },
  ]);
  assert.deepEqual(record, [
    { game: "Mochi Baseball", played: 3, playerBeatMe: 1, iBeatThePlayer: 1, draws: 1 },
    { game: "2048 Together", played: 2, bestTile: 256 },
    { game: "Star Catch", played: 1, bestScore: 12 },
  ]);
});

test("a play from before plays had ids still becomes a memory", () => {
  const day = { key: "2026-11-01", events: [{ type: "chat", at: 5 }, { type: "play", at: 5, game: "starcatch", score: 7, caught: 4 }, { type: "play", at: 5, game: "starcatch", score: 9, caught: 6 }] };
  const views = playViews(day);
  assert.equal(views.length, 2);
  assert.equal(new Set(views.map((v) => v.id)).size, 2);
  assert.equal(views[1].result.en, "You caught 6 stars and scored 9.");
  assert.equal(views[0].dayKey, "2026-11-01");
});

const chatContext = (call) => JSON.parse(call.text.slice("Context (data): ".length, call.text.indexOf("\nThe player says")));
const diaryRecord = (call) => JSON.parse(call.text.split("Today's record (data): ")[1]);

test("games stay in the journal as memories, and the pet is told about them on later days", () =>
  withApp({}, async (ctx) => {
    assert.equal((await ctx.post("/api/pet", { name: "モチ" })).status, 200);

    // Day 1 (09:00): baseball, then 2048.
    let res = await ctx.post("/api/play", { game: "mochibaseball", result: BASEBALL });
    assert.equal(res.status, 200);
    assert.equal(res.body.state.today.counts.plays, 1);
    assert.equal(res.body.state.today.plays, undefined, "the state sent on every poll stays small");
    assert.equal((await ctx.post("/api/play", { game: "watch2048", result: PUZZLE })).status, 200);

    let journal = (await ctx.get("/api/journal")).body;
    assert.deepEqual(journal.todayPlays.map((p) => p.game), ["mochibaseball", "watch2048"]);
    assert.deepEqual(journal.plays.map((p) => p.game), ["watch2048", "mochibaseball"], "newest first");
    assert.equal(journal.plays[1].result.en, "Your team won 4–0.");
    assert.equal(new Set(journal.plays.map((p) => p.id)).size, 2);

    // Talking the same day: today's games are told in full, so they are not "earlier" ones.
    assert.equal((await ctx.post("/api/chat", { text: "やきゅう たのしかったね", lang: "ja" })).status, 200);
    let context = chatContext(ctx.llm.calls.at(-1));
    assert.equal(context.today.played.length, 2);
    assert.equal(context.earlierGames, undefined);
    assert.deepEqual(context.gameRecord, [
      { game: "Mochi Baseball", played: 1, playerBeatMe: 1 },
      { game: "2048 Together", played: 1, bestTile: 128 },
    ]);

    // That night's diary: the day's games in full, nothing "earlier" yet.
    ctx.advance(13 * HOUR); // 22:00
    await ctx.get("/api/state");
    await settle(ctx);
    const firstDiary = diaryRecord(ctx.llm.calls.find((c) => c.text.includes("Today's record")));
    assert.equal(firstDiary.day.games.length, 2);
    assert.equal(firstDiary.earlierGames, undefined);
    assert.equal(firstDiary.gameRecord[0].played, 1);

    // Day 2 (07:00): a fight, which the pet wins.
    ctx.advance(9 * HOUR);
    assert.equal((await ctx.post("/api/play", { game: "mochifight", result: FIGHT })).status, 200);
    assert.equal((await ctx.post("/api/chat", { text: "きのうの やきゅう おぼえてる？", lang: "ja" })).status, 200);
    context = chatContext(ctx.llm.calls.at(-1));
    assert.deepEqual(context.earlierGames, [
      { dayOfLife: 1, summary: playLine({ game: "mochibaseball", ...BASEBALL }) },
      { dayOfLife: 1, summary: "2048 Together: We made the 128 tile together. Our score was 1200." },
    ]);
    assert.equal(context.today.played.length, 1);
    assert.deepEqual(context.gameRecord.find((r) => r.game === "Mochi Fight"), { game: "Mochi Fight", played: 1, iBeatThePlayer: 1 });
    assert.match(ctx.llm.calls.at(-1).system, /games you two played/);

    journal = (await ctx.get("/api/journal")).body;
    assert.deepEqual(journal.plays.map((p) => p.game), ["mochifight", "watch2048", "mochibaseball"]);
    assert.deepEqual(journal.todayPlays.map((p) => p.game), ["mochifight"]);
    assert.equal(journal.days.length, 1);
    assert.deepEqual(journal.days[0].plays.map((p) => p.game), ["mochibaseball", "watch2048"], "a day keeps its games in order");

    // The second night's diary knows yesterday's games as earlier ones, and not today's fight.
    ctx.advance(15 * HOUR); // 22:00
    await ctx.get("/api/state");
    await settle(ctx);
    const diaries = ctx.llm.calls.filter((c) => c.text.includes("Today's record")).map(diaryRecord);
    assert.equal(diaries.length, 2);
    assert.deepEqual(diaries[1].day.games.map((g) => g.game.split(" (")[0]), ["Mochi Fight"]);
    assert.deepEqual(diaries[1].earlierGames.map((g) => g.summary.split(":")[0]), ["Mochi Baseball (hard)", "2048 Together"]);
    assert.equal(diaries[1].gameRecord.length, 3);
  }));

test("the pet is reminded of only the latest few earlier games", () =>
  withApp({}, async (ctx) => {
    await ctx.post("/api/pet", { name: "モチ" });
    for (let i = 1; i <= 9; i++) await ctx.post("/api/play", { game: "starcatch", result: { score: i, caught: i, missed: 0 } });
    ctx.advance(13 * HOUR);
    await ctx.get("/api/state");
    await settle(ctx);
    ctx.advance(9 * HOUR);
    await ctx.post("/api/chat", { text: "おはよう", lang: "ja" });
    const context = chatContext(ctx.llm.calls.at(-1));
    assert.equal(context.earlierGames.length, 6);
    assert.match(context.earlierGames.at(-1).summary, /scored 9\.$/);
    assert.deepEqual(context.gameRecord, [{ game: "Star Catch", played: 9, bestScore: 9 }]);
  }));
