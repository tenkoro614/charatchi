import test from "node:test";
import assert from "node:assert/strict";
import { simulate, validMoves, chooseMove, evaluate, maxTile, emptyCount, skillFor, KEY_CODES } from "../public/games/bot2048.js";

// Boards are written as rows for readability and turned into the game's cells[x][y].
const board = (rows) => [0, 1, 2, 3].map((x) => rows.map((row) => row[x]));
const rowsOf = (cells) => [0, 1, 2, 3].map((y) => cells.map((column) => column[y]));

test("a move slides and merges like the real game", () => {
  const start = board([
    [2, 2, 4, 0],
    [0, 0, 0, 0],
    [4, 0, 4, 4],
    [2, 4, 8, 16],
  ]);
  const left = simulate(start, 3);
  assert.deepEqual(rowsOf(left.cells), [
    [4, 4, 0, 0],
    [0, 0, 0, 0],
    [8, 4, 0, 0], // only one merge per pair
    [2, 4, 8, 16],
  ]);
  assert.equal(left.gained, 12);
  assert.equal(left.moved, true);
  const up = simulate(start, 0);
  assert.deepEqual(rowsOf(up.cells)[0], [2, 2, 8, 4]);
  assert.equal(simulate(start, 2).moved, true);
  assert.deepEqual(start, board([[2, 2, 4, 0], [0, 0, 0, 0], [4, 0, 4, 4], [2, 4, 8, 16]]), "the input board is untouched");
});

test("a stuck board has no move, and Mochi says so", () => {
  const stuck = board([
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 2],
  ]);
  assert.deepEqual(validMoves(stuck), []);
  assert.equal(chooseMove(stuck), null);
  assert.equal(maxTile(stuck), 4);
  assert.equal(emptyCount(stuck), 0);
});

test("Mochi only ever presses a key that does something", () => {
  const wall = board([
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [2, 4, 8, 16],
  ]);
  for (let i = 0; i < 50; i++) {
    const move = chooseMove(wall, { skill: i % 2 ? 0 : 1 });
    assert.ok(validMoves(wall).includes(move));
    assert.ok(KEY_CODES[move] >= 37 && KEY_CODES[move] <= 40);
  }
});

test("a careful Mochi gets further than a careless one", () => {
  const playOut = (skill, seed) => {
    let s = seed;
    const random = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
    let cells = board([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [2, 0, 0, 2]]);
    for (let i = 0; i < 400; i++) {
      const move = chooseMove(cells, { skill, random });
      if (move === null) break;
      cells = simulate(cells, move).cells;
      const empty = [];
      cells.forEach((column, x) => column.forEach((v, y) => v || empty.push([x, y])));
      const [x, y] = empty[Math.floor(random() * empty.length)];
      cells[x][y] = random() < 0.9 ? 2 : 4;
    }
    return maxTile(cells);
  };
  const total = (skill) => [1, 2, 3, 4, 5, 6].reduce((sum, seed) => sum + playOut(skill, seed), 0);
  assert.ok(total(1) > total(0), `careful ${total(1)} vs careless ${total(0)}`);
  assert.ok(evaluate(board([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [64, 0, 0, 0]])) > evaluate(board([[0, 0, 0, 64], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]])));
});

test("skill rises with mood and age but never reaches perfect", () => {
  assert.ok(skillFor({ happiness: 90, stage: "grown" }) > skillFor({ happiness: 20, stage: "baby" }));
  assert.ok(skillFor({ happiness: 1000, stage: "grown" }) <= 0.97);
  assert.ok(skillFor({}) > 0.5);
});
