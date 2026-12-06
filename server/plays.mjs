// What the pet remembers of the games it played. Every play is kept as an event of its day (sim.mjs applyPlay:
// which game, on what level, who won and by how much). This turns one of those into a memory: a title and a
// short summary in the pet's own words, in Japanese and English. The Memories tab and the diary show it to the
// player, and the same summary, with a win-loss record, goes to the AI so the pet can talk about older games.
// The words are made here from the stored result, with no call to the AI, so old plays get them too.

const N = (ja, en) => ({ ja, en });

export const GAME_NAMES = Object.freeze({
  acchimuite: N("あっちむいてホイ", "Look That Way!"),
  starcatch: N("ほしキャッチ", "Star Catch"),
  watch2048: N("いっしょに 2048", "2048 Together"),
  nekojarashi: N("ねこじゃらし", "Cat Teaser"),
  mochifight: N("もちもちファイト", "Mochi Fight"),
  mochirace: N("もちもちレース", "Mochi Race"),
  mochibaseball: N("もちもちベースボール", "Mochi Baseball"),
});

/** The ten mochi, named as in public/games/fight.js. */
export const MOCHI_NAMES = Object.freeze({
  mochi: N("しろもち", "Plain Mochi"), rocket: N("ロケットもち", "Rocket Mochi"), peacock: N("くじゃくもち", "Peacock Mochi"),
  pizza: N("ピザもち", "Pizza Mochi"), carnival: N("カーニバルもち", "Carnival Mochi"), panda: N("パンダもち", "Panda Mochi"),
  cuckoo: N("はとどけいもち", "Cuckoo Mochi"), pinata: N("ピニャータもち", "Piñata Mochi"), pyramid: N("ピラミッドもち", "Pyramid Mochi"),
  balloon: N("ききゅうもち", "Balloon Mochi"),
});

/** The race courses, named as in public/games/race.js. */
export const COURSE_NAMES = Object.freeze({
  meadow: N("よもぎ はらっぱ", "Yomogi Meadow"), dunes: N("きなこ さばく", "Kinako Dunes"), night: N("さくら ナイト", "Sakura Night"),
});

// The levels, worded as on the games' own buttons.
const TEASER_LEVELS = { easy: N("やさしい", "Easy"), hard: N("むずかしい", "Hard"), super: N("げきむず", "Super hard") };
const LEVELS = { easy: N("やさしい", "Easy"), normal: N("ふつう", "Normal"), hard: N("つよい", "Hard"), veryhard: N("げきつよ", "Very hard") };

// How the English names the player: "you" on the screen, "the player" for the AI (which is itself called "you").
const YOU = { S: "You", s: "you", P: "Your" };
const PLAYER = { S: "The player", s: "the player", P: "The player's" };

const mochi = (id) => MOCHI_NAMES[id] ?? N(String(id ?? "?"), String(id ?? "?"));
const nth = (n) => ({ 1: "1st", 2: "2nd", 3: "3rd", 4: "4th" })[n] ?? String(n);
const times = (n) => (n === 1 ? "once" : `${n} times`);
const num = (v) => (Number.isFinite(v) ? v : 0);

/** { outcome, level, result, detail } for one play; `who` is how the English names the player. */
function tell(e, who) {
  const { S, s, P } = who;
  switch (e.game) {
    case "acchimuite": {
      const [a, b] = [num(e.player), num(e.pet)];
      return e.won
        ? { outcome: "player", result: N(`${a}-${b}で きみの かち！`, `${S} won ${a}–${b}.`) }
        : { outcome: "pet", result: N(`${b}-${a}で ぼくの かち！`, `I won ${b}–${a}.`) };
    }
    case "watch2048":
      return {
        outcome: "team",
        result: N(`いっしょに ${num(e.best)}まで いけたよ！`, `We made the ${num(e.best)} tile together.`),
        detail: N(`スコアは ${num(e.score)}てん。`, `Our score was ${num(e.score)}.`),
      };
    case "nekojarashi": {
      const n = num(e.dodged);
      const level = TEASER_LEVELS[e.level] ?? null;
      if (e.won) {
        return {
          outcome: "player", level,
          result: N("ねこじゃらしを まもりきって きみの かち！", `${S} kept the teaser away from me to the end.`),
          detail: n > 0 ? N(`ぼくは ${n}かい とびついたのに、ぜんぶ よけられちゃった。`, `I pounced ${times(n)} and missed every time.`) : null,
        };
      }
      return {
        outcome: "pet", level,
        result: N("ぼくが ねこじゃらしを つかまえた！", "I caught the teaser!"),
        detail: n > 0 ? N(`その まえに ${n}かい よけられたよ。`, `${S} dodged me ${times(n)} before that.`) : null,
      };
    }
    case "mochifight": {
      const [a, b] = [num(e.rounds), num(e.lost)];
      const mine = mochi(e.rival);
      const theirs = mochi(e.fighter);
      const detail = N(`きみは ${theirs.ja}、ぼくは ${mine.ja}を そうさしたよ。`, `${S} fought as ${theirs.en}; I fought as ${mine.en}.`);
      const level = LEVELS[e.level] ?? null;
      if (e.won) return { outcome: "player", level, detail, result: N(`${a}-${b}で きみの かち！`, `${S} won ${a}–${b}.`) };
      if (b > a) return { outcome: "pet", level, detail, result: N(`${b}-${a}で ぼくの かち！`, `I won ${b}–${a}.`) };
      return { outcome: "draw", level, detail, result: N(`${a}-${b}で ひきわけ！`, `A draw, ${a}–${b}.`) };
    }
    case "mochirace": {
      const [a, b] = [num(e.place), num(e.petPlace)];
      const course = COURSE_NAMES[e.course] ?? N(String(e.course ?? "?"), String(e.course ?? "?"));
      const mine = mochi(e.rival);
      const theirs = mochi(e.rider);
      return {
        outcome: a < b ? "player" : "pet",
        level: LEVELS[e.level] ?? null,
        result: N(`きみは ${a}い、ぼくは ${b}い！`, `${S} finished ${nth(a)} and I finished ${nth(b)}, out of four.`),
        detail: N(
          `${course.ja}を はしったよ。きみは ${theirs.ja}、ぼくは ${mine.ja}に のった。`,
          `We raced on ${course.en}: ${s} rode ${theirs.en}; I rode ${mine.en}.`,
        ),
      };
    }
    case "mochibaseball": {
      const [a, b] = [num(e.runs), num(e.petRuns)];
      const h = num(e.homers);
      const mine = mochi(e.rival);
      const theirs = mochi(e.captain);
      const detail = N(
        `${h > 0 ? `きみは ホームラン ${h}本！ ` : ""}キャプテンは きみが ${theirs.ja}、ぼくが ${mine.ja}。`,
        `${h > 0 ? `${S} hit ${h} home run${h === 1 ? "" : "s"}. ` : ""}${P} captain was ${theirs.en}; mine was ${mine.en}.`,
      );
      const level = LEVELS[e.level] ?? null;
      if (e.won) return { outcome: "player", level, detail, result: N(`${a}-${b}で きみの チームの かち！`, `${P} team won ${a}–${b}.`) };
      if (b > a) return { outcome: "pet", level, detail, result: N(`${b}-${a}で ぼくの チームの かち！`, `My team won ${b}–${a}.`) };
      return { outcome: "draw", level, detail, result: N(`${a}-${b}で ひきわけ！`, `A draw, ${a}–${b}.`) };
    }
    default: {
      // Star Catch, and anything older this file doesn't know: the score is all there is.
      const n = num(e.caught);
      return {
        outcome: "solo",
        result: Number.isFinite(e.caught)
          ? N(`ほしを ${n}こ キャッチして ${num(e.score)}てん！`, `${S} caught ${n} star${n === 1 ? "" : "s"} and scored ${num(e.score)}.`)
          : N(`${num(e.score)}てん！`, `${S} scored ${num(e.score)}.`),
      };
    }
  }
}

const titleOf = (e) => GAME_NAMES[e.game] ?? GAME_NAMES.starcatch;

/**
 * A play as a memory, for the player to read:
 * { game, outcome ("player" | "pet" | "draw" | "team" | "solo"), title, level (or null), result, detail (or null) },
 * the words as { ja, en }.
 */
export function playMemory(event) {
  const { outcome, level = null, result, detail = null } = tell(event, YOU);
  return { game: event.game, outcome, title: titleOf(event), level, result, detail };
}

/** The same memory as one English line for the AI, e.g. "Mochi Baseball (hard): The player's team won 4–0. …". */
export function playLine(event) {
  const { level, result, detail } = tell(event, PLAYER);
  return `${titleOf(event).en}${level ? ` (${level.en.toLowerCase()})` : ""}: ${result.en}${detail ? ` ${detail.en}` : ""}`;
}

/**
 * How the games have gone so far, for the AI: one line per game that was played, most played first.
 * Games against each other count who beat whom (in a race: who finished ahead); the others keep the best result.
 */
export function playRecord(events) {
  const byGame = new Map();
  for (const e of events) {
    const { outcome } = tell(e, PLAYER);
    const name = titleOf(e).en;
    const row = byGame.get(name) ?? { game: name, played: 0 };
    row.played += 1;
    if (outcome === "player") row.playerBeatMe = (row.playerBeatMe ?? 0) + 1;
    else if (outcome === "pet") row.iBeatThePlayer = (row.iBeatThePlayer ?? 0) + 1;
    else if (outcome === "draw") row.draws = (row.draws ?? 0) + 1;
    else if (outcome === "team") row.bestTile = Math.max(row.bestTile ?? 0, num(e.best));
    else row.bestScore = Math.max(row.bestScore ?? 0, num(e.score));
    byGame.set(name, row);
  }
  return [...byGame.values()].sort((a, b) => b.played - a.played);
}
