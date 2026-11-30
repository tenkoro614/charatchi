// How Mochi thinks about 2048: a pure board model (no browser needed) and a move chooser.
// A board is cells[x][y] holding tile values or 0, as in the original game (x = column, y = row).
// Directions match the original game's numbering: 0 up, 1 right, 2 down, 3 left.

export const DIRECTIONS = [0, 1, 2, 3];
export const KEY_CODES = { 0: 38, 1: 39, 2: 40, 3: 37 };

/** One line of four values slid toward index 0, merging equal neighbours once. */
function slideLine(line) {
  const tiles = line.filter(Boolean);
  const out = [];
  let gained = 0;
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i] === tiles[i + 1]) {
      out.push(tiles[i] * 2);
      gained += tiles[i] * 2;
      i += 1;
    } else {
      out.push(tiles[i]);
    }
  }
  while (out.length < line.length) out.push(0);
  return { line: out, gained };
}

/** The board after a move (before the new random tile), whether anything moved, and the points gained. */
export function simulate(cells, direction) {
  const size = cells.length;
  const next = cells.map((column) => [...column]);
  let moved = false;
  let gained = 0;
  for (let i = 0; i < size; i++) {
    // Read one row or column in the order that puts the destination edge first.
    const read = (k) => {
      if (direction === 0) return [i, k];
      if (direction === 2) return [i, size - 1 - k];
      if (direction === 3) return [k, i];
      return [size - 1 - k, i];
    };
    const line = Array.from({ length: size }, (_, k) => {
      const [x, y] = read(k);
      return cells[x][y];
    });
    const result = slideLine(line);
    gained += result.gained;
    result.line.forEach((value, k) => {
      const [x, y] = read(k);
      if (next[x][y] !== value) moved = true;
      next[x][y] = value;
    });
  }
  return { cells: next, moved, gained };
}

export const validMoves = (cells) => DIRECTIONS.filter((d) => simulate(cells, d).moved);
export const maxTile = (cells) => Math.max(0, ...cells.flat());
export const emptyCount = (cells) => cells.flat().filter((v) => !v).length;

// Mochi likes its big tiles tucked into the bottom-left corner, in a snake.
const WEIGHTS = [
  [3, 4, 11, 12],
  [2, 5, 10, 13],
  [1, 6, 9, 14],
  [0, 7, 8, 15],
];

/** How good a board looks: room to move, big tiles in the corner, neighbours that can merge. */
export function evaluate(cells) {
  let score = emptyCount(cells) * 12;
  for (let x = 0; x < 4; x++) {
    for (let y = 0; y < 4; y++) {
      const value = cells[x][y];
      if (!value) continue;
      score += Math.log2(value) * WEIGHTS[x][y] * 0.6;
      if (x < 3 && cells[x + 1][y] === value) score += Math.log2(value) * 2;
      if (y < 3 && cells[x][y + 1] === value) score += Math.log2(value) * 2;
    }
  }
  return score;
}

/**
 * Mochi's next move, or null when the board is stuck. `skill` (0–1) is how often it picks the move it
 * judges best; the rest of the time it just presses something that works.
 */
export function chooseMove(cells, { skill = 0.8, random = Math.random } = {}) {
  const moves = validMoves(cells);
  if (!moves.length) return null;
  if (random() > skill) return moves[Math.floor(random() * moves.length)];
  let best = moves[0];
  let bestScore = -Infinity;
  for (const direction of moves) {
    const result = simulate(cells, direction);
    // Look one more step ahead at the best reply, ignoring where the new tile lands.
    const followUp = Math.max(...DIRECTIONS.map((d) => {
      const second = simulate(result.cells, d);
      return second.moved ? evaluate(second.cells) + second.gained * 0.5 : -50;
    }));
    const score = evaluate(result.cells) + result.gained + followUp * 0.5;
    if (score > bestScore) {
      bestScore = score;
      best = direction;
    }
  }
  return best;
}

/** Mochi plays better when it is happy and as it grows up. */
export function skillFor({ happiness = 60, stage = "baby" } = {}) {
  const grown = { baby: 0, child: 0.05, kid: 0.1, grown: 0.15 }[stage] ?? 0;
  return Math.min(0.97, 0.55 + Math.max(0, Math.min(100, happiness)) / 400 + grown);
}
