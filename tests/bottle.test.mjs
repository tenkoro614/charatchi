// もちもちボトル: the bottle's shape, moving and turning a pair, landing, popping, chains, hard mochi and attacks,
// the pet at the controls, the end, and the server's check.
import test from "node:test";
import assert from "node:assert/strict";
import {
  BOTTLE, FLAVOURS, HARD, LEVELS, LEVEL_IDS, inside, look, squares, createBottle, pace, move, turn, fall, drop, shadow, landing, receive,
  places, choose, steer, resultOf,
} from "../public/games/bottle.js";
import { GAMES } from "../server/rules.mjs";
import { validatePlay } from "../server/sim.mjs";
import { describeGame } from "../server/context.mjs";
import { GAME_NAMES, playMemory, playLine } from "../server/plays.mjs";

const { cols, rows, neckRows, neck } = BOTTLE;
const FLOOR = rows - 1;

/** A game with these mochi already in the bottle: rows of text from the floor up, "." for nothing, 1…4 for a flavour, 5 for a hard one. */
function bottleOf(lines, piece) {
  const game = createBottle({ seed: 3 });
  lines.forEach((line, i) => [...line].forEach((mark, col) => mark !== "." && (game.grid[(FLOOR - i) * cols + col] = Number(mark))));
  if (piece) game.piece = { col: neck[0], row: 1, dir: 0, ...piece };
  return game;
}
const count = (game) => game.grid.filter(Boolean).length;
const kinds = (events) => events.map((e) => e.type);

test("the bottle has a wide body and a narrow neck", () => {
  assert.deepEqual([cols, rows, neckRows, neck], [6, 12, 2, [2, 3]]);
  assert.equal(FLAVOURS.length, 4);
  for (let col = 0; col < cols; col++) {
    assert.equal(inside(col, 0), neck.includes(col), `neck, column ${col}`);
    assert.ok(inside(col, neckRows) && inside(col, FLOOR));
  }
  assert.ok(!inside(-1, 5) && !inside(cols, 5) && !inside(2, rows) && !inside(2, -1) && !inside(2.5, 3));
  const game = createBottle();
  assert.equal(look(game, 0, 0), -1, "glass");
  assert.equal(look(game, 2, 0), 0, "nothing is in the bottle until a pair lands");
  assert.deepEqual(squares(game.piece).map(([col, row]) => [col, row]), [[2, 1], [2, 0]], "the pair starts in the neck, one on the other");
});

test("the same seed deals the same pairs, and every flavour is one of four", () => {
  const [a, b] = [createBottle({ seed: 7 }), createBottle({ seed: 7 })];
  const seen = new Set();
  for (let i = 0; i < 30 && !a.over; i++) {
    assert.deepEqual([a.piece.a, a.piece.b, a.next], [b.piece.a, b.piece.b, b.next]);
    [a.piece.a, a.piece.b].forEach((kind) => seen.add(kind));
    drop(a);
    drop(b);
  }
  assert.deepEqual([...seen].sort(), [1, 2, 3, 4]);
  assert.notDeepEqual(createBottle({ seed: 8 }).next.concat(createBottle({ seed: 8 }).piece.a), createBottle({ seed: 9 }).next.concat(createBottle({ seed: 9 }).piece.a));
});

test("a pair cannot leave the neck sideways, but slides freely in the body", () => {
  const game = createBottle();
  assert.equal(move(game, -1), false, "the glass of the neck");
  assert.equal(move(game, 1), true, "the neck is two wide");
  assert.equal(move(game, 1), false);
  for (let i = 0; i < 3; i++) fall(game); // its top is now out of the neck
  assert.equal(game.piece.row, 4);
  while (move(game, -1));
  assert.equal(game.piece.col, 0);
  while (move(game, 1));
  assert.equal(game.piece.col, cols - 1);
});

test("a pair turns a quarter at a time, nudges off the glass, and swaps where it cannot lie flat", () => {
  const game = createBottle();
  for (let i = 0; i < 4; i++) fall(game);
  const dirs = [];
  for (let i = 0; i < 4; i++) {
    turn(game);
    dirs.push(game.piece.dir);
  }
  assert.deepEqual(dirs, [1, 2, 3, 0]);
  turn(game, -1);
  assert.equal(game.piece.dir, 3, "the other way");
  // against the right wall, upright: turning to the right pushes it one column left
  turn(game);
  while (move(game, 1));
  assert.deepEqual([game.piece.col, game.piece.dir], [cols - 1, 0]);
  assert.equal(turn(game), true);
  assert.deepEqual([game.piece.col, game.piece.dir], [cols - 2, 1]);
  // in a well one square wide it cannot lie flat: the two swap places
  const well = bottleOf(["11.111", "22.222", "33.333"], { a: 1, b: 2 });
  for (let i = 0; i < 8; i++) fall(well);
  assert.equal(well.piece.row, 9);
  assert.equal(turn(well), true);
  assert.deepEqual(squares(well.piece), [[2, 8, 1], [2, 9, 2]], "swapped, in the same two squares");
});

test("mochi are soft: when a pair lands flat on a step, the half over the gap falls on", () => {
  const game = bottleOf(["1....."], { a: 2, b: 3 });
  for (let i = 0; i < 3; i++) fall(game);
  turn(game, -1); // lying flat, its second mochi to the left
  while (move(game, -1));
  assert.deepEqual(squares(game.piece).map(([col]) => col), [1, 0]);
  const events = drop(game);
  assert.deepEqual(kinds(events), ["drop", "land", "fall", "next"]);
  assert.deepEqual(events[2].falls, [{ col: 1, from: FLOOR - 1, to: FLOOR, flavour: 2 }]);
  assert.equal(look(game, 0, FLOOR - 1), 3);
  assert.equal(look(game, 1, FLOOR), 2);
  assert.equal(game.placed, 1);
});

test("four of a flavour touching pop; three do not, and a corner is not touching", () => {
  const three = bottleOf(["11...."], { a: 1, b: 2 });
  while (move(three, 1));
  drop(three);
  assert.equal(count(three), 4, "nothing popped: the third 1 is not next to the others");
  const four = bottleOf(["11...."], { a: 1, b: 1 });
  for (let i = 0; i < 3; i++) fall(four);
  while (move(four, -1));
  const events = drop(four);
  assert.deepEqual(kinds(events), ["drop", "land", "pop", "empty", "attack", "next"]);
  assert.equal(events[2].groups[0].length, 4);
  assert.deepEqual([events[2].chain, events[2].gained], [1, 40]);
  assert.equal(count(four), 0);
  assert.deepEqual([four.score, four.popped, four.chain], [40 + BOTTLE.empty, 4, 1], "and an empty bottle is a bonus");
  // a bigger group pops whole
  const five = bottleOf(["111..."], { a: 1, b: 1 });
  for (let i = 0; i < 3; i++) fall(five);
  while (move(five, -1));
  assert.equal(drop(five).find((e) => e.type === "pop").gained, 50);
});

test("what rested on a pop falls, and a second pop from that is a chain worth double", () => {
  // Three 1s on the floor wait for a fourth. The 2s resting on them are three together, with one more 2 apart in
  // the corner: when the 1s pop, the 2s fall next to it and make four.
  const game = bottleOf(["2111..", "422...", ".2...."]);
  game.piece = { col: 4, row: 5, dir: 0, a: 1, b: 3 }; // upright over column 4, the 1 underneath
  const events = drop(game);
  assert.deepEqual(kinds(events), ["drop", "land", "pop", "fall", "pop", "fall", "attack", "next"]);
  const pops = events.filter((e) => e.type === "pop");
  assert.deepEqual(pops.map((e) => [e.chain, e.groups.flat().length, e.groups[0][0].flavour, e.gained]), [[1, 4, 1, 40], [2, 4, 2, 80]]);
  assert.deepEqual([game.score, game.popped, game.chain], [120, 8, 2]);
  assert.equal(count(game), 2, "the 4 and the pair's 3 are left, both on the floor now");
  assert.deepEqual([look(game, 0, FLOOR), look(game, 4, FLOOR)], [4, 3]);
});

test("the pairs fall faster level by level, to a limit", () => {
  const game = createBottle();
  const first = pace(game);
  assert.equal(first, 0.8);
  game.level = 5;
  assert.ok(pace(game) < first);
  game.level = 99;
  assert.equal(pace(game), 0.16);
  const fresh = createBottle({ seed: 5 });
  let levelled = false;
  for (let i = 0; i < BOTTLE.perLevel && !fresh.over; i++) {
    while (move(fresh, i % 2 ? 1 : -1));
    levelled = drop(fresh).some((e) => e.type === "level" && e.level === 2) || levelled;
  }
  assert.ok(fresh.over || (levelled && fresh.level === 2));
});

test("it is over when a mochi is left in the neck, and nothing moves after that", () => {
  const game = createBottle({ seed: 11 });
  let events = [];
  for (let i = 0; i < 40 && !game.over; i++) events = drop(game); // straight down the neck's column, never moved
  assert.ok(game.over);
  assert.equal(events.at(-1).type, "over");
  assert.equal(game.piece, null);
  assert.ok(neck.some((col) => look(game, col, 0) > 0 || look(game, col, 1) > 0));
  assert.deepEqual([move(game, 1), turn(game), fall(game), drop(game), shadow(game)], [false, false, [], [], null]);
});

test("the shadow shows where the pair would rest, without moving it", () => {
  const game = bottleOf(["..1..."]);
  const before = { ...game.piece };
  assert.deepEqual([shadow(game).col, shadow(game).row], [2, FLOOR - 1]);
  assert.deepEqual(game.piece, before);
});

test("the landing marks show where each half will end up, as a drop then puts them", () => {
  const game = bottleOf(["1.....", "1....."], { a: 2, b: 3 });
  for (let i = 0; i < 3; i++) fall(game);
  turn(game, -1);
  while (move(game, -1));
  assert.deepEqual(landing(game).sort(), [[0, FLOOR - 2, 3], [1, FLOOR, 2]], "one on the step, the other past it to the floor");
  const marks = landing(game);
  drop(game);
  for (const [col, row, kind] of marks) assert.equal(look(game, col, row), kind);
  // upright, the two stay one on the other
  const upright = bottleOf([]);
  assert.deepEqual(landing(upright), [[2, FLOOR, upright.piece.a], [2, FLOOR - 1, upright.piece.b]]);
  assert.deepEqual(landing({ ...upright, piece: null }), []);
});

test("popping sends hard mochi to the other bottle: one for four, more for a chain or an empty bottle", () => {
  // four popped: 40 points, one hard mochi
  const one = bottleOf(["111...", "2....."], { a: 1, b: 3 });
  one.piece = { col: 3, row: 5, dir: 0, a: 1, b: 3 };
  assert.deepEqual(drop(one).find((e) => e.type === "attack"), { type: "attack", sent: 1, cancelled: 0 });
  assert.equal(one.sent, 1);
  // a chain of two: 40 + 80 points, one and two
  const chain = bottleOf(["2111..", "422...", ".2...."]);
  chain.piece = { col: 4, row: 5, dir: 0, a: 1, b: 3 };
  assert.deepEqual(drop(chain).find((e) => e.type === "attack"), { type: "attack", sent: 3, cancelled: 0 });
  // emptying the bottle: three more
  const empty = bottleOf(["11...."], { a: 1, b: 1 });
  for (let i = 0; i < 3; i++) fall(empty);
  while (move(empty, -1));
  assert.equal(drop(empty).find((e) => e.type === "attack").sent, 1 + BOTTLE.emptyAttack);
  // a landing with no pop sends nothing
  assert.equal(drop(createBottle()).some((e) => e.type === "attack"), false);
});

test("hard mochi wait over a bottle and fall in when a pair lands without a pop, one to a column, six at most", () => {
  const game = createBottle({ seed: 2 });
  receive(game, 2);
  assert.equal(game.incoming, 2);
  assert.equal(count(game), 0, "still waiting");
  let events = drop(game);
  assert.deepEqual(kinds(events), ["drop", "land", "rain", "next"]);
  const cells = events[2].cells;
  assert.equal(cells.length, 2);
  assert.notEqual(cells[0].col, cells[1].col);
  for (const { col, row } of cells) assert.equal(look(game, col, row), HARD);
  assert.deepEqual([game.incoming, game.hardened, count(game)], [0, 2, 4]);
  // more than six: six now, the rest next time
  receive(game, 9);
  events = drop(game);
  const first = events.find((e) => e.type === "rain").cells;
  assert.deepEqual(first.map((c) => c.col).sort(), [0, 1, 2, 3, 4, 5]);
  assert.equal(game.incoming, 3);
  assert.equal(drop(game).find((e) => e.type === "rain").cells.length, 3);
  assert.equal(game.incoming, 0);
  // they never land in the neck: a column full to the shoulder is passed over
  const full = bottleOf(Array.from({ length: BOTTLE.rows - BOTTLE.neckRows }, (_, i) => (i % 2 ? "12..34" : "34..12")));
  receive(full, 6);
  full.piece = { col: 2, row: 3, dir: 1, a: 1, b: 2 };
  const fell = drop(full).find((e) => e.type === "rain").cells;
  assert.deepEqual(fell.map((c) => c.col).sort(), [2, 3], "only the two columns with room");
  for (const col of [2, 3]) assert.equal(look(full, col, 0) + look(full, col, 1), 0);
  assert.equal(full.incoming, 0, "the others bounced off");
  // a finished bottle takes no more
  const over = createBottle();
  over.over = true;
  receive(over, 4);
  assert.equal(over.incoming, 0);
});

test("a hard mochi has no flavour: it never pops by itself, but cracks when something pops beside it", () => {
  const hard = bottleOf(["5555..", "5555.."]);
  drop(hard);
  assert.equal(hard.popped, 0, "eight hard mochi together do nothing");
  // the 1s pop; the hard mochi beside them go too, the one a square away stays
  const game = bottleOf(["1115.5", "5....."]);
  game.piece = { col: 1, row: 5, dir: 0, a: 1, b: 3 }; // upright over the middle 1, its own 1 underneath
  const events = drop(game);
  const pop = events.find((e) => e.type === "pop");
  assert.equal(pop.groups.flat().length, 4);
  assert.deepEqual(pop.cracked.map((c) => [c.col, c.row]).sort(), [[0, FLOOR - 1], [3, FLOOR]]);
  assert.deepEqual([pop.gained, game.popped, game.score], [40, 4, 40], "hard mochi score nothing");
  assert.equal(look(game, 5, FLOOR), HARD);
  assert.equal(count(game), 2, "the far hard mochi and the pair's other half");
});

test("a pop of one's own first cancels the hard mochi waiting, and only the rest are sent", () => {
  const game = bottleOf(["2111..", "422...", ".2...."]);
  receive(game, 2);
  game.piece = { col: 4, row: 5, dir: 0, a: 1, b: 3 };
  const events = drop(game);
  assert.deepEqual(events.find((e) => e.type === "attack"), { type: "attack", sent: 1, cancelled: 2 });
  assert.equal(events.some((e) => e.type === "rain"), false, "nothing falls in on a turn with a pop");
  assert.deepEqual([game.incoming, game.sent, game.hardened], [0, 1, 0]);
  const small = bottleOf(["111...", "2....."]);
  receive(small, 5);
  small.piece = { col: 3, row: 5, dir: 0, a: 1, b: 3 };
  assert.deepEqual(drop(small).find((e) => e.type === "attack"), { type: "attack", sent: 0, cancelled: 1 });
  assert.equal(small.incoming, 4, "the rest still wait");
});

test("two bottles from one seed get the same pairs, whatever falls into them", () => {
  const [a, b] = [createBottle({ seed: 21, luck: 1 }), createBottle({ seed: 21, luck: 2 })];
  receive(a, 4);
  const pairs = (game) => {
    const seen = [];
    for (let i = 0; i < 8 && !game.over; i++) {
      seen.push([game.piece.a, game.piece.b]);
      while (move(game, i % 2 ? 1 : -1));
      drop(game);
    }
    return seen;
  };
  assert.deepEqual(pairs(a), pairs(b));
});

test("the pet sees every place a pair can go, and takes the one that pops", () => {
  const empty = createBottle({ seed: 4 });
  const all = places(empty);
  // upright or upside down in six columns, lying either way in five
  assert.equal(all.length, 6 + 6 + 5 + 5);
  assert.equal(new Set(all.map((p) => `${p.dir}:${p.col}`)).size, all.length);
  assert.equal(count(empty), 0, "looking does not touch the bottle");
  for (const place of all) assert.equal(count(place.after), 2);
  // a wall of mochi to the top of the body shuts the far columns off
  const walled = bottleOf(Array.from({ length: BOTTLE.rows - BOTTLE.neckRows }, () => ".3..3."));
  assert.deepEqual(places(walled).map((p) => `${p.dir}:${p.col}`).sort(), ["0:2", "0:3", "1:2", "2:2", "2:3", "3:3"], "nothing past the walls");
  // three 1s wait on the floor at the left: the pair's 1 belongs beside them
  const game = bottleOf(["111..."], { a: 1, b: 3 });
  for (const level of LEVEL_IDS) {
    const want = choose(game, level, 1);
    const after = places(game).find((p) => p.dir === want.dir && p.col === want.col).after;
    assert.equal(after.popped, 4, level);
  }
  assert.equal(choose({ ...game, piece: null }, "hard"), null);
  assert.equal(choose({ ...game, over: true }, "hard"), null);
});

test("the pet slips more on an easier level, and looks a pair ahead only on the hardest", () => {
  assert.deepEqual(LEVEL_IDS, ["easy", "normal", "hard"]);
  assert.ok(LEVELS.easy.slip > LEVELS.normal.slip && LEVELS.normal.slip > LEVELS.hard.slip);
  assert.ok(LEVELS.hard.slip > 0, "even the best pet slips: one that never did would never lose");
  assert.ok(LEVELS.easy.step > LEVELS.normal.step && LEVELS.normal.step > LEVELS.hard.step);
  assert.deepEqual(LEVEL_IDS.map((id) => LEVELS[id].ahead), [false, false, true]);
  // a slip puts the pair anywhere: over many rolls, in many places
  const game = bottleOf(["111..."], { a: 1, b: 3 });
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    const want = choose(game, "easy", (i / 40) * LEVELS.easy.slip);
    seen.add(`${want.dir}:${want.col}`);
  }
  assert.ok(seen.size > 10, `${seen.size} places`);
});

test("the pet steers its pair one touch at a time to where it wants it", () => {
  const game = createBottle({ seed: 6 });
  const want = { dir: 1, col: 4 };
  const touches = [];
  for (let i = 0; i < 40 && game.piece.row < 6; i++) {
    const touch = steer(game, want);
    touches.push(touch);
    if (touch === "turn") turn(game);
    else if (touch === "ready") break;
    else if (!move(game, touch === "left" ? -1 : 1)) fall(game); // still in the neck: wait for it to fall
  }
  assert.equal(touches.at(-1), "ready");
  assert.deepEqual([game.piece.dir, game.piece.col], [1, 4]);
  assert.equal(touches[0], "turn");
  assert.equal(steer({ piece: null }, want), "ready");
  assert.equal(steer(game, null), "ready");
});

/** Two pets play a whole battle, turn about; returns the two bottles. */
function battle(seed, levels) {
  const sides = [createBottle({ seed, luck: seed + 1 }), createBottle({ seed, luck: seed + 2 })];
  let n = seed * 7919;
  const chance = () => ((n = (n * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const tally = sides.map(() => ({ cracked: 0 }));
  for (let turnNo = 0; turnNo < 3000 && !sides[0].over && !sides[1].over; turnNo++) {
    const me = turnNo % 2;
    const game = sides[me];
    const want = choose(game, levels[me], chance());
    for (let i = 0; i < 30 && want; i++) {
      const touch = steer(game, want);
      if (touch === "ready") break;
      if (touch === "turn") turn(game);
      else if (!move(game, touch === "left" ? -1 : 1)) fall(game);
      if (!game.piece) break;
    }
    const events = game.piece ? drop(game) : [];
    for (const e of events) {
      if (e.type === "attack") receive(sides[1 - me], e.sent);
      if (e.type === "pop") tally[me].cracked += e.cracked.length;
    }
  }
  return { sides, tally };
}

test("a whole battle between two pets ends with one bottle full, and both results pass the server's check", () => {
  let hardWins = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const { sides, tally } = battle(seed, ["hard", "easy"]);
    assert.ok(sides[0].over !== sides[1].over, `seed ${seed}: one loser`);
    if (sides[1].over) hardWins += 1;
    sides.forEach((game, i) => {
      assert.equal(count(game), game.placed * 2 - game.popped + game.hardened - tally[i].cracked, `seed ${seed}: every mochi is in the bottle, popped or cracked`);
      const result = { level: "hard", won: !game.over, ...resultOf(game) };
      const { gain, summary } = validatePlay("mochibottle", result);
      assert.ok(gain >= 12 && gain <= 35);
      assert.deepEqual(summary, result);
    });
    assert.ok(sides[0].sent + sides[1].sent > 0, `seed ${seed}: somebody attacked`);
  }
  assert.ok(hardWins >= 5, `the hard pet beat the easy one ${hardWins} times in 6`);
});

test("the server knows the game: its name, what counts as a result, and how the pet remembers it", () => {
  assert.ok(GAMES.includes("mochibottle"));
  assert.deepEqual(GAME_NAMES.mochibottle, { ja: "もちもちボトル", en: "Mochi Bottle" });
  const base = { level: "normal", won: false, score: 0, popped: 0, chain: 0 };
  assert.equal(validatePlay("mochibottle", base).gain, 12);
  assert.equal(validatePlay("mochibottle", { ...base, score: 40, popped: 4, chain: 1 }).gain, 13);
  assert.equal(validatePlay("mochibottle", { ...base, score: 120, popped: 8, chain: 2 }).gain, 16, "a chain is worth more");
  assert.equal(validatePlay("mochibottle", { ...base, level: "easy", won: true }).gain, 15, "a win is a prize...");
  assert.equal(validatePlay("mochibottle", { ...base, level: "hard", won: true }).gain, 24, "...a bigger one on a harder level");
  assert.equal(validatePlay("mochibottle", { ...base, won: true, score: 9000, popped: 400, chain: 5 }).gain, 35, "capped");
  for (const bad of [
    { score: 40, popped: 0, chain: 0 }, // points without a pop
    { score: 0, popped: 4, chain: 1 }, // a pop without points
    { score: 45, popped: 4, chain: 1 }, // not a multiple of ten
    { score: 40, popped: 3, chain: 1 }, // fewer than four cannot pop
    { score: 40, popped: 4, chain: 0 },
    { score: 5000, popped: 4, chain: 1 }, // more than four mochi can earn
    { score: 40, popped: 4, chain: 19 },
    { score: -10, popped: 4, chain: 1 },
    { score: 40, popped: 4, chain: undefined },
    { level: "veryhard" },
    { level: undefined },
    { won: "yes" },
    { won: undefined },
  ]) assert.throws(() => validatePlay("mochibottle", { ...base, ...bad }), { code: "invalid" }, JSON.stringify(bad));

  const won = playMemory({ game: "mochibottle", level: "hard", won: true, score: 120, popped: 8, chain: 2 });
  assert.equal(won.outcome, "player");
  assert.deepEqual(won.level, { ja: "つよい", en: "Hard" });
  assert.equal(won.result.en, "You won: my bottle filled up first.");
  assert.equal(won.result.ja, "きみの かち！ ぼくの びんが さきに いっぱいに なっちゃった。");
  assert.equal(won.detail.en, "You popped 8 mochi, with a best chain of 2.");
  const lost = playMemory({ game: "mochibottle", level: "easy", won: false, score: 40, popped: 4, chain: 1 });
  assert.equal(lost.outcome, "pet");
  assert.equal(lost.result.en, "I won: your bottle filled up first.");
  assert.equal(lost.detail.en, "You popped 4 mochi.");
  assert.equal(playMemory({ game: "mochibottle", level: "easy", won: false, score: 0, popped: 0, chain: 0 }).detail, null);
  assert.notDeepEqual(won.note, lost.note, "winning and losing feel different");
  assert.match(playLine({ game: "mochibottle", level: "hard", won: true, score: 120, popped: 8, chain: 2 }), /^Mochi Bottle \(hard\): The player won: my bottle filled up first\. The player popped 8 mochi/);
  const told = describeGame({ game: "mochibottle", level: "hard", won: true, score: 120, popped: 8, chain: 2 });
  assert.match(told.game, /^Mochi Bottle \(.*\), on hard$/);
  assert.deepEqual([told.winner, told.playersScore, told.playersMochiPopped, told.playersLongestChain], ["the player", 120, 8, 2]);
  assert.equal(describeGame({ game: "mochibottle", level: "easy", won: false, score: 0, popped: 0, chain: 0 }).winner, "me");
});
