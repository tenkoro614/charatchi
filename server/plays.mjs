// What the pet remembers of the games it played. Every play is kept as an event of its day (sim.mjs applyPlay:
// which game, on what level, who won and by how much). This turns one of those into a memory, in Japanese and
// English: a title, what happened (the result, and who played whom), and a note of how it felt to the pet, in
// the first person, like a line of its diary. The pet writes that note itself a moment after the game (app.mjs
// asks the AI and keeps the answer on the event); until it has, or where there is no AI, a stock line stands in,
// so old plays have one too. The Memories tab and the diary show the memory to the player, and the facts, the
// note and a win-loss record go to the AI so the pet can talk about older games.

const N = (ja, en) => ({ ja, en });

export const GAME_NAMES = Object.freeze({
  acchimuite: N("あっちむいてホイ", "Look That Way!"),
  starcatch: N("ほしキャッチ", "Star Catch"),
  watch2048: N("いっしょに 2048", "2048 Together"),
  nekojarashi: N("ねこじゃらし", "Cat Teaser"),
  mochifight: N("もちもちファイト", "Mochi Fight"),
  mochirace: N("もちもちレース", "Mochi Race"),
  mochibaseball: N("もちもちベースボール", "Mochi Baseball"),
  mochibottle: N("もちもちボトル", "Mochi Bottle"),
  mochirail: N("レールつなぎ", "Link the Rails"),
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
    case "mochibottle": {
      const [n, c] = [num(e.popped), num(e.chain)];
      const detail = n > 0
        ? N(`きみは もちを ${n}こ けしたよ${c >= 2 ? `。さいだい ${c}れんさ` : ""}。`, `${S} popped ${n} mochi${c >= 2 ? `, with a best chain of ${c}` : ""}.`)
        : null;
      const level = LEVELS[e.level] ?? null;
      return e.won
        ? { outcome: "player", level, detail, result: N("きみの かち！ ぼくの びんが さきに いっぱいに なっちゃった。", `${S} won: my bottle filled up first.`) }
        : { outcome: "pet", level, detail, result: N("ぼくの かち！ きみの びんが さきに いっぱいに なったよ。", `I won: ${P.toLowerCase()} bottle filled up first.`) };
    }
    case "mochirail": {
      // A puzzle nobody loses: the player joined the toy rails, and the pet watched the train run.
      const [n, k, sec] = [num(e.pieces), num(e.turns), num(e.time)];
      return {
        outcome: "team",
        level: TEASER_LEVELS[e.level] ?? null,
        result: N(`レールが ${n}こ つながって、でんしゃが えきまで はしったよ！`, `${S} linked ${n} rails and the train ran all the way to the station.`),
        detail: N(
          `きみが ${k}かい まわして、${sec}びょうで できた。ぼくは ゆかに ねそべって みてたよ。`,
          `It took ${s} ${k} turn${k === 1 ? "" : "s"} and ${sec} second${sec === 1 ? "" : "s"}. I lay on the floor to watch it go by.`,
        ),
      };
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

// How a game felt, when the pet hasn't written its own note: by game and by how it ended for the pet.
const FEELINGS = {
  acchimuite: {
    pet: N("やった、ぼくの かち！ きみが つられて むいた しゅんかん、にやにや しちゃった。", "I won! The moment you looked the way I pointed, I couldn't stop grinning."),
    player: N("つられちゃって くやしい〜！ でも わらいすぎて おなかが いたいよ。", "You got me, and it stung! But I laughed so hard my tummy hurts."),
  },
  starcatch: {
    solo: N("きみが ほしを つぎつぎ とるのを みて、わくわく したよ。きらきらで きれいだったなあ。", "Watching you catch star after star made my heart race. They sparkled so prettily."),
  },
  watch2048: {
    team: N("きみと ちからを あわせるの、だいすき。おおきな かずが できたとき、むねが ぽかぽか したよ。", "I love working things out with you. When the big number appeared, I felt warm and proud inside."),
  },
  nekojarashi: {
    pet: N("つかまえた しゅんかん、うれしくて ぴょんと はねちゃった。ふわふわで きもちよかった〜。", "The moment I caught it I hopped for joy. It was so soft and fluffy."),
    player: N("ぜんぜん つかまえられなくて くやしい〜！ でも むちゅうで とびついて、すごく たのしかった。", "I couldn't catch it at all, and that stung! But pouncing after it was the most fun."),
  },
  mochifight: {
    pet: N("かてて うれしい！ ぼくの そうさ、なかなか でしょ。えっへん。", "I won and I'm so happy! I'm pretty good at this, aren't I? Ta-da."),
    player: N("まけちゃって くやしい〜！ きみ、ほんとに つよいなあ。つぎは ぜったい かつぞ。", "I lost, and it stung! You really are strong. Next time I'm going to win."),
    draw: N("ひきわけで どきどき した！ さいごまで わからなくて たのしかったなあ。", "A draw, and my heart was pounding! Not knowing who'd win until the end was the fun part."),
  },
  mochirace: {
    pet: N("きみより さきに ゴールできて、うれしくて さけんじゃった。かぜに なった きぶん！", "I crossed the line ahead of you and shouted for joy. I felt like the wind!"),
    player: N("きみが はやくて おいつけなかった、くやしい〜！ でも かぜが きもちよかったよ。", "You were so fast I couldn't catch up, and that stung! But the wind felt lovely."),
  },
  mochibaseball: {
    pet: N("ぼくの チームが かって、うれしくて とびはねたよ。もう いっかい やりたいなあ。", "My team won and I jumped for joy. I want to play again already."),
    player: N("まけちゃって くやしい〜！ きみの チーム、よく うつなあ。つぎは ぜったい おさえるぞ。", "We lost, and it stung! Your team can really hit. Next time I'll shut you down."),
    draw: N("ひきわけ！ さいごまで どきどきで、てに あせ にぎっちゃった。つぎで きめよう。", "A draw! I was on edge to the very last out. Let's settle it next time."),
  },
  mochibottle: {
    pet: N("かてた！ かちかちもちを どさっと おくるの、ちょっと わるい かおに なっちゃった。えへへ。", "I won! Sending you a pile of rock-hard mochi made me grin a slightly wicked grin. Hee hee."),
    player: N("ぼくの びんが ぎゅうぎゅうで くやしい〜！ もちなのに もちに まけるなんて。つぎは れんさで かえすぞ。", "My bottle got packed tight, and it stung! A mochi, beaten by mochi. Next time I'll answer with a chain."),
  },
  mochirail: {
    team: N("レールが かちっと つながる たびに、むねが わくわく したよ。ゆかに ほっぺを つけて みる でんしゃ、ほんものみたいだったなあ。", "Every time a rail clicked into place, my heart skipped. With my cheek on the floor, the little train looked like a real one."),
  },
};
const feelingOf = (e, outcome) => (FEELINGS[e.game] ?? FEELINGS.starcatch)[outcome] ?? FEELINGS.starcatch.solo;
const hasNote = (e) => Boolean(e.note?.ja && e.note?.en);

/**
 * A play as a memory, for the player to read:
 * { game, outcome ("player" | "pet" | "draw" | "team" | "solo"), title, level (or null), result, detail (or null),
 *   note (how it felt to the pet), written (the pet wrote the note itself), mood (its face then, or null) },
 * the words as { ja, en }.
 */
export function playMemory(event) {
  const { outcome, level = null, result, detail = null } = tell(event, YOU);
  const written = hasNote(event);
  return {
    game: event.game, outcome, title: titleOf(event), level, result, detail,
    note: written ? event.note : feelingOf(event, outcome),
    written,
    mood: written ? event.mood ?? null : null,
  };
}

/** The names in a play, in both languages, for the AI to use when it writes about it: the game, and the mochi and course if any. */
export function playNames(event) {
  const mine = event.rival;
  const theirs = event.fighter ?? event.rider ?? event.captain;
  return {
    game: titleOf(event),
    ...(theirs ? { playersMochi: mochi(theirs) } : {}),
    ...(mine ? { myMochi: mochi(mine) } : {}),
    ...(event.course ? { course: COURSE_NAMES[event.course] ?? null } : {}),
  };
}

/** What the pet itself wrote about a play, in English, or null if it wrote nothing. */
export const playFeeling = (event) => (hasNote(event) ? event.note.en : null);

/** What happened in a play as one English line for the AI, e.g. "Mochi Baseball (hard): The player's team won 4–0. …". */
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
    else if (e.game === "mochirail") row.longestCourse = Math.max(row.longestCourse ?? 0, num(e.pieces));
    else if (outcome === "team") row.bestTile = Math.max(row.bestTile ?? 0, num(e.best));
    else row.bestScore = Math.max(row.bestScore ?? 0, num(e.score));
    byGame.set(name, row);
  }
  return [...byGame.values()].sort((a, b) => b.played - a.played);
}

// ---------------------------------------------------------------- a play, told to the AI in full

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
  if (event.game === "mochibottle") {
    return {
      game: `Mochi Bottle (a falling-puzzle battle video game: the player and I each had a glass bottle that pairs of little coloured mochi dropped into; four of one colour touching pop, and popping sends rock-hard mochi into the other's bottle; whoever's bottle fills up first loses), on ${{ easy: "easy", hard: "hard" }[event.level] ?? "normal"}`,
      winner: event.won ? "the player" : "me",
      playersScore: event.score,
      playersMochiPopped: event.popped,
      playersLongestChain: event.chain,
    };
  }
  if (event.game === "mochirail") {
    return {
      game: `Link the Rails (a puzzle with a toy train set: wooden rail pieces lay on the floor of the room, and the player turned them one by one until the track joined the tunnel to the station; then the toy train ran the whole way while I lay on the floor to watch it go by), on ${{ easy: "easy", super: "super hard" }[event.level] ?? "hard"}`,
      railsLinked: event.pieces,
      turnsItTook: event.turns,
      seconds: event.time,
    };
  }
  return { game: "Star Catch (catching falling stars)", score: event.score };
}
