// Games as memories: every play is kept, summarized in the pet's words, shown in the journal, and told to the AI.
import test from "node:test";
import assert from "node:assert/strict";
import { HOUR, GAMES, FIGHTERS, RACE_COURSES } from "../server/rules.mjs";
import { playMemory, playLine, playRecord, playNames, GAME_NAMES, MOCHI_NAMES, COURSE_NAMES } from "../server/plays.mjs";
import { playViews } from "../server/sim.mjs";
import { kitOf } from "../public/games/fight.js";
import { COURSES } from "../public/games/race.js";
import { dictionaries } from "../public/i18n.js";
import { playSystem, playUser, readPlayNote, PLAY_SCHEMA } from "../server/prompts.mjs";
import { ORIGINAL_FORM, RULES } from "../server/rules.mjs";
import { AppError } from "../server/errors.mjs";
import fs from "node:fs/promises";
import path from "node:path";
import { startApp, settle, fakeLlm } from "./helpers.mjs";

/** The journal's memories of one kind of activity (server/activities.mjs). */
const ofKind = (journal, kind) => journal.activities.filter((a) => a.kind === kind);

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
    mochibottle: { level: "normal", won: true, score: 120, popped: 8, chain: 2 },
    mochirail: { level: "super", pieces: 17, turns: 26, time: 48 },
    shiwayose: { ending: "e7", refused: 5, followed: 6 },
  };
  assert.deepEqual(Object.keys(samples).sort(), [...GAMES].sort());
  for (const [game, summary] of Object.entries(samples)) {
    const memory = playMemory({ type: "play", game, ...summary });
    assert.equal(memory.game, game);
    assert.deepEqual(memory.title, GAME_NAMES[game]);
    assert.equal(memory.written, false, "nothing written by the pet yet: a stock line stands in");
    for (const part of [memory.title, memory.result, memory.detail, memory.level, memory.note]) {
      if (part === null) continue;
      assert.ok(part.ja && part.en, `${game}: both languages`);
      // A name this file doesn't know would come out as "?"; the feeling may well ask a question.
      assert.doesNotMatch(`${part.ja}${part.en}`, part === memory.note ? /undefined|NaN/ : /undefined|NaN|\?/, game);
    }
    assert.ok(["player", "pet", "draw", "team", "solo"].includes(memory.outcome));
  }
});

test("the summary says who won, by how much, and who played whom, in the pet's words", () => {
  const won = playMemory({ game: "mochibaseball", ...BASEBALL });
  assert.equal(won.outcome, "player");
  assert.deepEqual(won.result, { ja: "4-0で きみの チームの 勝ち！", en: "Your team won 4–0." });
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
  assert.equal(fight.result.ja, "2-1で ぼくの 勝ち！");
  assert.equal(fight.detail.en, "You fought as Yomogi Mochi; I fought as Rocket Mochi.");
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

test("the note is how the game felt to the pet, in the first person: its own words when it wrote some", () => {
  // Without a note of its own, a stock line by game and by how it ended for the pet.
  const lost = playMemory({ game: "mochibaseball", ...BASEBALL });
  assert.match(lost.note.ja, /くやしい/);
  assert.match(lost.note.en, /\bI\b|\bWe\b/);
  const won = playMemory({ game: "mochibaseball", ...BASEBALL, runs: 0, petRuns: 2, won: false });
  assert.match(won.note.ja, /うれしく/);
  assert.notDeepEqual(won.note, lost.note);
  const lines = new Set();
  for (const [game, outcomes] of [
    ["acchimuite", [{ player: 3, pet: 0, won: true }, { player: 0, pet: 3, won: false }]],
    ["nekojarashi", [{ dodged: 3, won: true }, { dodged: 3, won: false }]],
    ["mochifight", [{ ...FIGHT, rounds: 2, lost: 0, won: true }, FIGHT, { ...FIGHT, rounds: 1, lost: 1 }]],
    ["mochirace", [{ place: 1, petPlace: 2 }, { place: 3, petPlace: 2 }]],
    ["mochibaseball", [BASEBALL, { ...BASEBALL, runs: 0, petRuns: 1, won: false }, { ...BASEBALL, runs: 1, petRuns: 1, won: false }]],
    ["watch2048", [{ score: 10, best: 16 }]],
    ["starcatch", [{ score: 3, caught: 2 }]],
  ]) {
    for (const result of outcomes) {
      const { note } = playMemory({ game, ...result });
      assert.match(note.ja, /ぼく|きみ|くやしい|うれし|たのし|わくわく|どきどき/, `${game}: a feeling, not a score`);
      assert.doesNotMatch(note.ja + note.en, /\d/, `${game}: no scoreboard in the feeling`);
      lines.add(note.ja);
    }
  }
  assert.equal(lines.size, 14, "each game and ending has its own line");

  // What the pet wrote itself replaces the stock line.
  const note = { ja: "4-0で まけた… くやしくて ねむれないよ。", en: "Lost 4–0… I'm too sore about it to sleep." };
  const own = playMemory({ game: "mochibaseball", ...BASEBALL, note, mood: "sad" });
  assert.deepEqual(own.note, note);
  assert.equal(own.written, true);
  assert.equal(own.mood, "sad");
  assert.equal(own.result.en, "Your team won 4–0.", "the facts stay beside it");
  assert.equal(playMemory({ game: "mochibaseball", ...BASEBALL, note: { ja: "", en: "half" } }).written, false);
});

test("the pet is asked for a diary-like line about the game, in its own voice, from the result alone", () => {
  const system = playSystem({ name: "モチ", form: ORIGINAL_FORM, stage: "child" });
  assert.match(system, /first person/);
  assert.match(system, /how it FELT/);
  assert.match(system, /Start from the feeling, not from the result/);
  assert.match(system, /Never invent/);
  assert.match(system, /nothing about the player's face/);
  assert.match(system, /A toddler/, "the voice of its age");
  // It gets the names as the games show them, in both languages, so it doesn't make up its own.
  const names = playNames({ game: "mochirace", course: "night", rider: "balloon", rival: "cuckoo" });
  assert.deepEqual(names, {
    game: GAME_NAMES.mochirace, playersMochi: MOCHI_NAMES.balloon, myMochi: MOCHI_NAMES.cuckoo, course: COURSE_NAMES.night,
  });
  assert.deepEqual(playNames({ game: "watch2048", score: 1, best: 2 }), { game: GAME_NAMES.watch2048 });
  const user = playUser({
    game: { game: "Mochi Baseball", winner: "the player" }, names: playNames({ game: "mochibaseball", ...BASEBALL }),
    record: { game: "Mochi Baseball", played: 3, playerBeatMe: 3 }, recentNotes: ["I sulked."], status: { wantsToPlay: false },
  });
  assert.match(user, /"playerBeatMe":3/);
  assert.match(user, /"myMochi":\{"ja":"ピザもち","en":"Pizza Mochi"\}/);
  assert.match(user, /not to be repeated \(data\): \["I sulked\."\]/);
  assert.doesNotMatch(user, /undefined/);
  assert.deepEqual(Object.keys(PLAY_SCHEMA.properties), ["note", "mood"]);
  assert.deepEqual(readPlayNote({ note: { ja: " かった！ ", en: "I won!" }, mood: "nope" }), { note: { ja: "かった！", en: "I won!" }, mood: "happy" });
  assert.throws(() => readPlayNote({ note: { ja: "かった！", en: "" }, mood: "happy" }), AppError);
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
    for (const key of ["memories.none.games", "memories.filter.all", "memories.filter.photos", "memories.filter.games", "diary.moreGames"]) {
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

const NOTE = "Losing stung! But it was fun."; // what the stand-in AI of the tests writes about every game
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
    assert.deepEqual(ofKind(journal, "games").map((p) => p.game), ["watch2048", "mochibaseball"], "newest first");
    assert.equal(ofKind(journal, "games")[1].result.en, "Your team won 4–0.");
    assert.equal(new Set(ofKind(journal, "games").map((p) => p.id)).size, 2);
    // The pet wrote about each game a moment after it ended, from the result and how that game has gone so far.
    assert.deepEqual(ofKind(journal, "games").map((p) => [p.written, p.note.en, p.mood]), [[true, NOTE, "proud"], [true, NOTE, "proud"]]);
    const asked = ctx.llm.calls.filter((c) => c.text.startsWith("The game you just played"));
    assert.equal(asked.length, 2);
    assert.match(asked[0].system, /for your diary/);
    assert.match(asked[0].text, /Mochi Baseball/);
    assert.match(asked[0].text, /"scorePlayerVsMe":"4-0"/);
    assert.match(asked[0].text, /"played":1,"playerBeatMe":1/);
    assert.match(asked[0].text, /"playersMochi":\{"ja":"パンダもち","en":"Panda Mochi"\}/);
    assert.match(asked[0].text, /not to be repeated \(data\): \[\]/);
    assert.ok(asked[1].text.includes(`not to be repeated (data): ${JSON.stringify([NOTE])}`), "it is shown what it wrote last, so as not to say it again");

    // Talking the same day: today's games are told in full, so they are not "earlier" ones.
    assert.equal((await ctx.post("/api/chat", { text: "やきゅう たのしかったね", lang: "ja" })).status, 200);
    let context = chatContext(ctx.llm.calls.at(-1));
    assert.equal(context.today.games.length, 2);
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
      { dayOfLife: 1, summary: playLine({ game: "mochibaseball", ...BASEBALL }), howIFelt: NOTE },
      { dayOfLife: 1, summary: "2048 Together: We made the 128 tile together. Our score was 1200.", howIFelt: NOTE },
    ]);
    assert.equal(context.today.games.length, 1);
    assert.deepEqual(context.gameRecord.find((r) => r.game === "Mochi Fight"), { game: "Mochi Fight", played: 1, iBeatThePlayer: 1 });
    assert.match(ctx.llm.calls.at(-1).system, /games you two played/);

    journal = (await ctx.get("/api/journal")).body;
    assert.deepEqual(ofKind(journal, "games").map((p) => p.game), ["mochifight", "watch2048", "mochibaseball"]);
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

test("without the AI, or when it fails, a play keeps its stock line; and the pet writes only so many notes a day", async () => {
  const noAi = { configured: false, calls: [], async json() { throw new Error("not reached"); } };
  await withApp({ llm: noAi }, async (ctx) => {
    await ctx.post("/api/pet", { name: "モチ" });
    assert.equal((await ctx.post("/api/play", { game: "mochifight", result: FIGHT })).status, 200);
    const [play] = ofKind((await ctx.get("/api/journal")).body, "games");
    assert.equal(play.written, false);
    assert.match(play.note.ja, /うれしい/);
  });

  await withApp({ llm: fakeLlm({ fail: () => new AppError("busy") }) }, async (ctx) => {
    await ctx.post("/api/pet", { name: "モチ" });
    assert.equal((await ctx.post("/api/play", { game: "mochifight", result: FIGHT })).status, 200, "the game still counts");
    await ctx.app.idle();
    assert.equal(ofKind((await ctx.get("/api/journal")).body, "games")[0].written, false);
  });

  await withApp({}, async (ctx) => {
    await ctx.post("/api/pet", { name: "モチ" });
    const many = RULES.limits.dayPlayNotes + 3;
    for (let i = 0; i < many; i++) {
      await ctx.post("/api/play", { game: "starcatch", result: { score: 1, caught: 1, missed: 0 } });
      await ctx.app.idle();
    }
    const plays = ofKind((await ctx.get("/api/journal")).body, "games");
    assert.equal(plays.length, many);
    assert.equal(plays.filter((p) => p.written).length, RULES.limits.dayPlayNotes);
    assert.equal(ctx.llm.calls.length, RULES.limits.dayPlayNotes);
  });
});

test("the page's wait request stays open until the pet's note is written and saved", () => {
  // An AI that takes a while, as the real one does.
  const slow = fakeLlm();
  const answer = slow.json.bind(slow);
  slow.json = async (input) => {
    await new Promise((r) => setTimeout(r, 120));
    return answer(input);
  };
  return withApp({ llm: slow }, async (ctx) => {
    await ctx.post("/api/pet", { name: "モチ" });
    const saved = async () => JSON.parse(await fs.readFile(path.join(ctx.dataDir, "save.json"), "utf8"));
    const playsOf = (save) => Object.values(save.days).flatMap((d) => d.events).filter((e) => e.type === "play");

    const started = Date.now();
    assert.equal((await ctx.post("/api/play", { game: "mochifight", result: FIGHT })).status, 200);
    assert.ok(Date.now() - started < 100, "the game is answered at once");
    assert.equal(playsOf(await saved())[0].note, undefined, "the note is still being written");

    const res = await ctx.get("/api/wait");
    assert.equal(res.status, 200);
    assert.ok(Date.now() - started >= 110, "the wait was held until the note came");
    assert.equal(playsOf(await saved())[0].note.en, NOTE, "and it is on disk when the wait is answered");
    assert.equal(ofKind((await ctx.get("/api/journal")).body, "games")[0].written, true);

    // With nothing being written, the wait answers straight away.
    const again = Date.now();
    await ctx.get("/api/wait");
    assert.ok(Date.now() - again < 100);
  });
});
