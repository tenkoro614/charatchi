import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { SIDES, LEVELS, LEVEL_IDS, createPuzzle, pieceAt, openings, through, turn, trace, solved, linked, hint, solve, resultOf } from "../public/games/rail.js";
import { PICTURE, boardOf } from "../public/games/mochirail.js";
import { validatePlay } from "../server/sim.mjs";
import { GAMES } from "../server/rules.mjs";
import { GAME_NAMES, playMemory, playLine, playRecord, describeGame } from "../server/plays.mjs";
import { dictionaries } from "../public/i18n.js";
import { GAME_RELEASED } from "../public/news.js";
import { GAME_ICONS } from "../public/icons.js";
import { SFX } from "../public/sound.js";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const SEEDS = Array.from({ length: 400 }, (_, i) => i * 7919 + 1);
const each = (fn) => {
  for (const level of LEVEL_IDS) for (const seed of SEEDS) fn(createPuzzle(level, seed), level, seed);
};
const key = (puzzle, square) => square.y * puzzle.cols + square.x;
const rails = (puzzle) => puzzle.cells.filter((piece) => piece && !piece.fixed);
/** Whether a piece lies the way the route it was laid for needs (a straight is the same after half a turn; a bridge always is). */
const inPlace = (puzzle, square) => {
  const piece = pieceAt(puzzle, square.x, square.y);
  const want = puzzle.solution[key(puzzle, square)];
  return piece.fixed || piece.kind === "bridge" || (piece.kind === "straight" ? piece.rot % 2 === want % 2 : piece.rot === want);
};

/** A puzzle laid by hand: rows of pieces written as "kind:rot" or "." for bare floor; `T` is the tunnel, `S` the station. */
function byHand(rows) {
  const cells = [];
  let start, station;
  rows.forEach((row, y) => row.split(" ").forEach((word, x) => {
    if (word === ".") return cells.push(null);
    const [kind, rot] = word.split(":");
    const name = { T: "tunnel", S: "station", I: "straight", L: "curve", X: "bridge" }[kind];
    if (name === "tunnel") start = { x, y };
    if (name === "station") station = { x, y };
    cells.push({ kind: name, rot: Number(rot), fixed: name === "tunnel" || name === "station" });
  }));
  return { level: "easy", cols: rows[0].split(" ").length, rows: rows.length, cells, start, station, route: [], solution: cells.map(() => null), turns: 0 };
}

test("three levels: a bigger grid, a longer route and more spare pieces each time, and a bridge only on the hardest", () => {
  assert.deepEqual(LEVEL_IDS, ["easy", "hard", "super"]);
  const stats = {};
  each((puzzle, level) => {
    const spec = LEVELS[level];
    assert.deepEqual([puzzle.level, puzzle.cols, puzzle.rows, puzzle.cells.length], [level, spec.cols, spec.rows, spec.cols * spec.rows]);
    const row = (stats[level] ??= { route: 0, spare: 0, bridges: 0, n: 0 });
    row.n += 1;
    row.route += puzzle.route.length;
    row.spare += puzzle.cells.filter(Boolean).length - new Set(puzzle.route.map((s) => key(puzzle, s))).size;
    row.bridges += puzzle.cells.filter((piece) => piece?.kind === "bridge").length;
  });
  const mean = (level, what) => stats[level][what] / stats[level].n;
  assert.ok(LEVELS.easy.cols * LEVELS.easy.rows < LEVELS.hard.cols * LEVELS.hard.rows && LEVELS.hard.cols * LEVELS.hard.rows < LEVELS.super.cols * LEVELS.super.rows);
  assert.ok(mean("easy", "route") + 3 < mean("hard", "route") && mean("hard", "route") + 3 < mean("super", "route"), "a longer route");
  assert.ok(mean("easy", "spare") + 3 < mean("hard", "spare") && mean("hard", "spare") + 2 < mean("super", "spare"), "more spare pieces");
  assert.deepEqual([mean("easy", "bridges"), mean("hard", "bridges")], [0, 0]);
  assert.ok(mean("super", "bridges") >= 1);
});

test("the same seed lays the same puzzle, and another seed another", () => {
  for (const level of LEVEL_IDS) {
    assert.deepEqual(createPuzzle(level, 42), createPuzzle(level, 42));
    assert.notDeepEqual(createPuzzle(level, 42).cells, createPuzzle(level, 43).cells);
    const seen = new Set(SEEDS.slice(0, 60).map((seed) => JSON.stringify(createPuzzle(level, seed).route)));
    assert.ok(seen.size > 50, `${level}: ${seen.size} different routes in 60`);
  }
  assert.equal(createPuzzle("no-such-level", 1).level, "easy");
  assert.ok(createPuzzle("hard").cells.length === 25, "without a seed it rolls its own");
});

test("every puzzle is made from a real route: tunnel on the left, station on the right, one step at a time, crossing itself only by a bridge", () => {
  each((puzzle, level, seed) => {
    const spec = LEVELS[level];
    const where = `${level} #${seed}`;
    const { route, start, station } = puzzle;
    assert.deepEqual([route[0], route.at(-1)], [start, station], where);
    assert.equal(start.x, 0, where);
    assert.equal(station.x, spec.cols - 1, where);
    assert.ok(Math.abs(start.x - station.x) + Math.abs(start.y - station.y) >= spec.apart, where);
    assert.ok(route.length >= spec.route[0] && route.length <= spec.route[1], `${where}: a route of ${route.length}`);
    for (let i = 1; i < route.length; i++) {
      assert.equal(Math.abs(route[i].x - route[i - 1].x) + Math.abs(route[i].y - route[i - 1].y), 1, `${where}: step ${i}`);
    }
    // No square twice, but for a bridge, which is passed exactly twice and straight both times.
    const times = new Map();
    for (const square of route) times.set(key(puzzle, square), (times.get(key(puzzle, square)) ?? 0) + 1);
    let bridges = 0;
    for (const [index, n] of times) {
      const piece = puzzle.cells[index];
      assert.equal(n, piece.kind === "bridge" ? 2 : 1, `${where}: square ${index}`);
      if (piece.kind === "bridge") bridges += 1;
    }
    assert.ok(bridges >= spec.bridges[0] && bridges <= spec.bridges[1], `${where}: ${bridges} bridges`);
    assert.deepEqual([pieceAt(puzzle, start.x, start.y).kind, pieceAt(puzzle, station.x, station.y).kind], ["tunnel", "station"], where);
    assert.equal(puzzle.cells.filter((piece) => piece?.fixed).length, 2, `${where}: only the two ends are fixed`);
    for (const piece of puzzle.cells) if (piece) assert.ok(["tunnel", "station", "straight", "curve", "bridge"].includes(piece.kind) && [0, 1, 2, 3].includes(piece.rot), where);
  });
});

test("every puzzle at every level can be solved, and the solved route runs from the tunnel to the station over every square of the route", () => {
  each((puzzle, level, seed) => {
    const where = `${level} #${seed}`;
    solve(puzzle);
    const { visits, complete } = trace(puzzle);
    assert.equal(complete, true, where);
    assert.equal(solved(puzzle), true, where);
    assert.deepEqual(visits.map(({ x, y }) => ({ x, y })), puzzle.route, where);
    assert.deepEqual([visits[0].x, visits[0].y, visits[0].from], [puzzle.start.x, puzzle.start.y, -1], where);
    assert.deepEqual([visits.at(-1).x, visits.at(-1).y, visits.at(-1).to], [puzzle.station.x, puzzle.station.y, -1], where);
    // The train goes out of each square by the side it comes into the next one through.
    for (let i = 1; i < visits.length; i++) {
      const [dx, dy] = SIDES[visits[i - 1].to];
      assert.deepEqual([visits[i - 1].x + dx, visits[i - 1].y + dy], [visits[i].x, visits[i].y], where);
      assert.equal(visits[i].from, (visits[i - 1].to + 2) % 4, where);
    }
    assert.equal(linked(puzzle), new Set(puzzle.route.map((s) => key(puzzle, s))).size - 2, where);
  });
});

test("a new puzzle is never solved already: most of its route is out of place", () => {
  each((puzzle, level, seed) => {
    const where = `${level} #${seed}`;
    assert.equal(solved(puzzle), false, where);
    assert.equal(puzzle.turns, 0, where);
    const loose = puzzle.route.filter((square) => !pieceAt(puzzle, square.x, square.y).fixed && pieceAt(puzzle, square.x, square.y).kind !== "bridge");
    const out = loose.filter((square) => !inPlace(puzzle, square)).length;
    assert.ok(out >= 2 && out * 3 >= new Set(loose.map((s) => key(puzzle, s))).size * 2, `${where}: ${out} of ${loose.length} out of place`);
  });
});

test("a tap turns a piece a quarter clockwise, four taps bring it back, and the tunnel, the station and bare floor do not turn", () => {
  each((puzzle, level, seed) => {
    if (seed > SEEDS[40]) return;
    const where = `${level} #${seed}`;
    let turns = 0;
    for (let y = -1; y <= puzzle.rows; y++) {
      for (let x = -1; x <= puzzle.cols; x++) {
        const piece = pieceAt(puzzle, x, y);
        const before = JSON.stringify(puzzle.cells);
        if (!piece || piece.fixed) {
          assert.equal(turn(puzzle, x, y), false, `${where}: ${x},${y}`);
          assert.equal(JSON.stringify(puzzle.cells), before);
          continue;
        }
        const was = piece.rot;
        const open = openings(piece);
        assert.equal(turn(puzzle, x, y), true);
        assert.equal(piece.rot, (was + 1) % 4);
        assert.deepEqual(openings(piece).sort(), open.map((side) => (side + 1) % 4).sort(), `${where}: every opening moves one side round`);
        for (let i = 0; i < 3; i++) turn(puzzle, x, y);
        assert.equal(JSON.stringify(puzzle.cells), before, `${where}: four quarters are a whole turn`);
        turns += 4;
      }
    }
    assert.equal(puzzle.turns, turns, `${where}: every turn is counted, and nothing else`);
  });
  assert.equal(turn(createPuzzle("easy", 1), 0.5, 0), false);
});

test("a piece joins the sides it is open to: a straight two opposite ones, a curve two neighbours, a bridge straight over", () => {
  const sides = (kind, rot) => openings({ kind, rot });
  assert.deepEqual([sides("straight", 0), sides("straight", 1), sides("straight", 2)], [[0, 2], [1, 3], [2, 0]]);
  assert.deepEqual([sides("curve", 0), sides("curve", 1), sides("curve", 2), sides("curve", 3)], [[0, 1], [1, 2], [2, 3], [3, 0]]);
  assert.deepEqual([sides("tunnel", 1), sides("station", 3), sides("bridge", 1).length, openings(null)], [[1], [3], 4, []]);
  assert.deepEqual([through({ kind: "straight", rot: 0 }, 0), through({ kind: "straight", rot: 0 }, 1)], [2, -1]);
  assert.deepEqual([through({ kind: "curve", rot: 0 }, 0), through({ kind: "curve", rot: 0 }, 1), through({ kind: "curve", rot: 0 }, 2)], [1, 0, -1]);
  for (const rot of [0, 1, 2, 3]) for (const side of [0, 1, 2, 3]) assert.equal(through({ kind: "bridge", rot }, side), (side + 2) % 4);
  assert.equal(through({ kind: "station", rot: 0 }, 0), -1, "the track ends in the station");
});

test("the track is followed from the tunnel as far as it is joined, and any way of joining the two ends counts", () => {
  // Tunnel → straight → station, in a row: joined only when the straight lies along the row.
  const row = byHand(["T:1 I:0 S:3"]);
  assert.deepEqual(trace(row), { visits: [{ x: 0, y: 0, from: -1, to: 1 }], complete: false });
  assert.equal(linked(row), 0);
  turn(row, 1, 0);
  assert.deepEqual(trace(row).visits, [{ x: 0, y: 0, from: -1, to: 1 }, { x: 1, y: 0, from: 3, to: 1 }, { x: 2, y: 0, from: 3, to: -1 }]);
  assert.deepEqual([solved(row), linked(row), row.turns], [true, 1, 1]);
  turn(row, 1, 0);
  assert.equal(solved(row), false);
  turn(row, 1, 0);
  assert.equal(solved(row), true, "a straight is the same after half a turn");

  // Round a corner: the curve must join the side it is entered by to the side the station is on.
  const corner = byHand(["T:1 L:0", ". S:0"]);
  const seen = [];
  for (let i = 0; i < 4; i++) {
    seen.push(solved(corner));
    turn(corner, 1, 0);
  }
  assert.deepEqual(seen, [false, false, true, false], "one way in four");

  // A joined rail that points at bare floor, at the wall, or at the side of a piece is where the train would stop.
  const gap = byHand(["T:1 I:1 I:1 .", ". . . S:0"]);
  assert.deepEqual([trace(gap).visits.length, trace(gap).complete, linked(gap)], [3, false, 2]);
  const wall = byHand(["T:1 L:3 .", ". . S:0"]);
  assert.deepEqual([trace(wall).visits.length, trace(wall).complete], [2, false]);
  const side = byHand(["T:1 I:1 I:0 S:3"]);
  assert.deepEqual([trace(side).visits.length, trace(side).complete], [2, false]);
  // The station counts only from the side it is open to.
  assert.equal(solved(byHand(["T:1 I:1 S:0"])), false);
  // A tunnel that opens onto the wall has nothing joined to it.
  assert.deepEqual(trace(byHand(["T:3 I:1 S:3"])), { visits: [{ x: 0, y: 0, from: -1, to: 3 }], complete: false });

  // Under a bridge, round a loop and back over it: the route passes the bridge's square twice, straight both times.
  const loop = byHand([
    ". L:1 L:2 .",
    "T:1 X:0 L:3 .",
    ". I:0 . .",
    ". L:0 I:1 S:3",
  ]);
  const { visits, complete } = trace(loop);
  assert.equal(complete, true);
  assert.equal(visits.filter((v) => v.x === 1 && v.y === 1).length, 2);
  assert.deepEqual(visits.filter((v) => v.x === 1 && v.y === 1).map((v) => [v.from, v.to]), [[3, 1], [0, 2]]);
  assert.equal(visits.length, 10);
  assert.equal(linked(loop), 7, "a bridge is one piece, however often it is passed");
  turn(loop, 1, 1);
  assert.equal(solved(loop), true, "and it joins the same sides whichever way it is turned");
  // A ring of rails with no way in is never followed, and never hangs the trace.
  const ring = byHand(["T:1 I:0 . .", ". L:1 L:2 S:3", ". L:0 L:3 ."]);
  assert.deepEqual([trace(ring).visits.length, trace(ring).complete], [1, false]);

  // Solved is about the rails as they lie: any joined track counts, whatever spare pieces lie about it.
  const two = byHand(["T:1 L:2 . .", ". L:0 L:2 .", "I:0 . L:0 S:3", "L:0 I:1 I:1 L:3"]);
  assert.equal(solved(two), true);
});

test("the hint is a piece of the route that is out of place, and following the hints solves any puzzle", () => {
  let most = 0;
  each((puzzle, level, seed) => {
    const where = `${level} #${seed}`;
    const loose = new Set(puzzle.route.filter((s) => !pieceAt(puzzle, s.x, s.y).fixed).map((s) => key(puzzle, s))).size;
    for (let h = hint(puzzle); h; h = hint(puzzle)) {
      assert.ok(puzzle.route.some((s) => s.x === h.x && s.y === h.y) && !inPlace(puzzle, h), where);
      assert.equal(turn(puzzle, h.x, h.y), true, where);
      assert.ok(puzzle.turns <= loose * 3, `${where}: no piece needs more than three turns`);
    }
    assert.equal(solved(puzzle), true, where);
    assert.ok(puzzle.turns >= 2, where);
    most = Math.max(most, puzzle.turns);
    assert.equal(hint(puzzle), null);
  });
  assert.ok(most <= 45, `the longest puzzle takes ${most} turns: about a minute for a child`);
});

test("the grid fits the picture on a phone: centred, clear of the pet's strip of floor, and every square big enough for a finger", () => {
  // The Play sheet on a 375 px wide phone: 3 px of border and 16 px of padding each side, then the canvas's own 3 px border.
  const drawn = 375 - 2 * (3 + 16) - 2 * 3;
  assert.equal(PICTURE.width / PICTURE.height, 3 / 4, "the canvas is shown 3 : 4 (.star-canvas)");
  for (const level of LEVEL_IDS) {
    const { cols, rows } = LEVELS[level];
    const { x, y, cell } = boardOf(level);
    const { area } = PICTURE;
    assert.ok(x >= area.x && y >= area.y && x + cols * cell <= area.x + area.w && y + rows * cell <= area.y + area.h, `${level}: inside the rug's part of the picture`);
    assert.ok(x - 7 >= 0 && x + cols * cell + 7 <= PICTURE.width && y - 7 >= 0 && area.y + area.h + 11 <= PICTURE.height - 70, `${level}: the rug is all in the picture, with room under it for the pet`);
    assert.equal(x, (PICTURE.width - cols * cell) / 2, `${level}: centred`);
    assert.ok(Math.abs(cols * cell - rows * cell) <= cell, `${level}: square or nearly`);
    assert.ok((cell * drawn) / PICTURE.width >= 44, `${level}: a square is ${((cell * drawn) / PICTURE.width).toFixed(1)} px`);
    assert.ok((cell * (320 - 2 * (3 + 16) - 2 * 3)) / PICTURE.width >= 44, `${level}: and still 44 px on a 320 px phone`);
  }
});

test("the server knows the game: its name, what counts as a result, and how the pet remembers it", () => {
  assert.ok(GAMES.includes("mochirail"));
  assert.deepEqual(GAME_NAMES.mochirail, { ja: "レールつなぎ", en: "Link the Rails" });
  // Every puzzle, solved, reports a result the server accepts.
  const gains = {};
  each((puzzle, level, seed) => {
    for (let h = hint(puzzle); h; h = hint(puzzle)) turn(puzzle, h.x, h.y);
    const result = resultOf(puzzle, 12.4 + (seed % 50));
    assert.deepEqual(Object.keys(result), ["level", "pieces", "turns", "time"]);
    assert.deepEqual([result.level, result.pieces, result.turns], [level, linked(puzzle), puzzle.turns]);
    const { gain, summary } = validatePlay("mochirail", result);
    assert.ok(gain >= 12 && gain <= 35, `${level} #${seed}: ${gain}`);
    assert.deepEqual(summary, result);
    (gains[level] ??= []).push(gain);
  });
  assert.ok(Math.max(...gains.easy) < Math.min(...gains.hard) && Math.max(...gains.hard) < Math.min(...gains.super), "a harder level is worth more");
  assert.deepEqual(resultOf({ ...createPuzzle("easy", 1), turns: 5000 }, 99999).time, 3599);
  assert.deepEqual(resultOf(solve(createPuzzle("easy", 1)), 0.2), { level: "easy", pieces: linked(solve(createPuzzle("easy", 1))), turns: 1, time: 1 });

  const base = { level: "hard", pieces: 12, turns: 20, time: 41 };
  assert.equal(validatePlay("mochirail", base).gain, 22);
  assert.equal(validatePlay("mochirail", { ...base, level: "easy", pieces: 6 }).gain, 16);
  assert.equal(validatePlay("mochirail", { ...base, level: "super", pieces: 18 }).gain, 28);
  for (const bad of [
    { level: "normal" }, { level: undefined },
    { pieces: 1 }, { pieces: 24 }, { pieces: 6.5 }, { pieces: "12" }, { pieces: undefined },
    { level: "easy", pieces: 15 }, { level: "super", pieces: 29 },
    { turns: 0 }, { turns: 1000 }, { turns: undefined },
    { time: 0 }, { time: 3600 }, { time: 4.5 }, { time: undefined },
  ]) assert.throws(() => validatePlay("mochirail", { ...base, ...bad }), { code: "invalid" }, JSON.stringify(bad));

  // Nobody loses a puzzle: the memory is of something done together, and the pet's part was to watch.
  const memory = playMemory({ game: "mochirail", ...base });
  assert.equal(memory.outcome, "team");
  assert.deepEqual(memory.title, GAME_NAMES.mochirail);
  assert.equal(memory.result.ja, "レールが 12こ つながって、でんしゃが えきまで はしったよ！");
  assert.equal(memory.result.en, "You linked 12 rails and the train ran all the way to the station.");
  assert.equal(memory.detail.en, "It took you 20 turns and 41 seconds. I lay on the floor to watch it go by.");
  assert.equal(playMemory({ game: "mochirail", ...base, turns: 1, time: 1 }).detail.en, "It took you 1 turn and 1 second. I lay on the floor to watch it go by.");
  assert.match(memory.note.ja, /わくわく/);
  assert.match(memory.note.en, /\bmy\b/);
  assert.doesNotMatch(memory.note.ja + memory.note.en, /\d/, "a feeling, not a score");
  for (const lang of ["ja", "en"]) {
    for (const level of LEVEL_IDS) assert.equal(playMemory({ game: "mochirail", ...base, level }).level[lang], dictionaries[lang][`rail.level.${level}`]);
  }
  assert.equal(playLine({ game: "mochirail", ...base }), "Link the Rails (hard): The player linked 12 rails and the train ran all the way to the station. It took the player 20 turns and 41 seconds. I lay on the floor to watch it go by.");
  const told = describeGame({ game: "mochirail", ...base, level: "super" });
  assert.match(told.game, /^Link the Rails \(.*toy train set.*\), on super hard$/);
  assert.deepEqual([told.railsLinked, told.turnsItTook, told.seconds], [12, 20, 41]);
  assert.deepEqual(playRecord([{ game: "mochirail", ...base }, { game: "mochirail", ...base, pieces: 17 }, { game: "mochirail", ...base, pieces: 9 }]), [{ game: "Link the Rails", played: 3, longestCourse: 17 }]);
});

test("the game is in the Play sheet: its card and picture, its name and words in both languages, its day, its icon, and the pet's own lines", () => {
  const html = read("public/index.html");
  const card = /<button[^>]*class="game-card"[^>]*data-game="mochirail"[^>]*>([\s\S]*?)<\/button>/.exec(html);
  assert.ok(card, "a card in the Play sheet");
  assert.ok(card[1].includes('src="/assets/games/mochirail.svg"') && card[1].includes('data-i18n="play.mochirail"') && card[1].includes('data-i18n="play.mochirail.desc"'));
  assert.ok(existsSync(new URL("../public/assets/games/mochirail.svg", import.meta.url)));
  const picture = read("public/assets/games/mochirail.svg");
  assert.match(picture, /^<svg [^>]*viewBox="0 0 320 180"/, "the same size as the other cards' pictures");
  assert.ok(picture.includes("#5a3a2c") && picture.includes("#f2c078"), "cocoa outlines, and rails of wood");
  assert.equal(GAME_RELEASED.mochirail, "2026-12-20");
  assert.equal(GAME_ICONS.mochirail, "rail");
  assert.ok(read("public/assets/icons.svg").includes('<symbol id="rail"'));
  assert.match(read("public/styles.css"), /\.game-card\[data-game="mochirail"\]/);

  const { ja, en } = dictionaries;
  const mine = Object.keys(ja).filter((k) => k.startsWith("rail.") || k.startsWith("play.mochirail") || k.startsWith("react.mochirail."));
  assert.deepEqual(mine, Object.keys(en).filter((k) => k.startsWith("rail.") || k.startsWith("play.mochirail") || k.startsWith("react.mochirail.")), "the same words in both languages");
  assert.ok(mine.length >= 19);
  assert.deepEqual([ja["play.mochirail"], en["play.mochirail"]], ["レールつなぎ", "Link the Rails"]);
  assert.ok(ja["play.mochirail.desc"].includes("おもちゃの レール") && en["play.mochirail.desc"].includes("toy train set"), "the toy is named plainly");
  for (const k of mine) {
    assert.ok(ja[k] && en[k], k);
    assert.deepEqual((ja[k].match(/\{\w+\}/g) ?? []).sort(), (en[k].match(/\{\w+\}/g) ?? []).sort(), `${k}: the same blanks`);
    assert.doesNotMatch(ja[k] + en[k], /\p{Extended_Pictographic}/u, `${k}: no emoji`);
    assert.doesNotMatch(ja[k], /\p{Script=Han}/u, `${k}: kana for small readers`);
    assert.doesNotMatch(ja[k].replace(/\{\w+\}/g, ""), /[a-zA-Z]{2,}/, `${k}: no English left in the Japanese`);
  }
  for (const k of mine.filter((k) => /[ぁ-ん]{9,}/.test(ja[k]))) assert.fail(`${k}: a space between words (${ja[k]})`);

  // The page starts the game and has the pet say one of its own lines about it afterwards.
  const app = read("public/app.js");
  assert.match(app, /import \{ startMochirail \} from "\.\/games\/mochirail\.js";/);
  assert.match(app, /const GAME_STARTERS = \{[^}]*mochirail: startMochirail[^}]*\}/);
  const said = [...app.matchAll(/"(react\.mochirail\.\w+)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(said, mine.filter((k) => k.startsWith("react.")).sort(), "every line is said, and every line said exists");
  for (const k of said) {
    assert.match(ja[k], /ぼく|みて いたい|どきどき/, `${k}: the pet's own feeling`);
    assert.match(en[k], /\bI\b|\bmy\b/, `${k}: in the first person`);
  }

  // The screen uses only words and sounds that exist, and draws its icons instead of typing them.
  for (const file of ["public/games/mochirail.js", "public/games/rail.js"]) {
    const source = read(file);
    assert.doesNotMatch(source, /\p{Extended_Pictographic}/u, `${file}: no emoji`);
    for (const [, k] of source.matchAll(/\bt\("([a-z0-9.]+)"/gi)) assert.ok(ja[k] && en[k], `${file}: ${k}`);
    for (const [, name] of source.matchAll(/play\("([a-z0-9]+)"/g)) assert.ok(SFX[name], `${file}: ${name}`);
  }
  const screen = read("public/games/mochirail.js");
  for (const k of mine.filter((k) => k.startsWith("rail.") && !k.startsWith("rail.level."))) assert.ok(screen.includes(`"${k}"`), `${k} is shown somewhere`);
  assert.ok(screen.includes("`rail.level.${level}`"));
  assert.doesNotMatch(read("public/games/rail.js"), /document|window|canvas\b/, "the rules know nothing of the page");
});
