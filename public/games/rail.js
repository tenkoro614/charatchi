// The rules of レールつなぎ (Link the Rails), with no drawing.
// The pieces of a toy train set (おもちゃの レール) lie on the floor of the room, one to a square of a grid:
// straights, curves, and on the hardest level a bridge where one rail goes over another. A tunnel is where the toy
// train waits and a station is where it wants to go; those two never move. Every other piece turns a quarter
// (clockwise) when it is tapped. When the rails join the tunnel to the station the puzzle is solved, and the train
// runs the whole way.
// Every puzzle can be solved, because it is made from a real route: a path is walked from the tunnel to the
// station, the pieces that fit it are laid, some of the other squares get spare pieces that lead nowhere, and
// then the pieces are turned at random (never into a puzzle that is already solved). Any way of joining the two
// ends counts, not only the route the puzzle was made from.
// The page (mochirail.js) draws this and the tests play it, through the same move a player has:
// turn(puzzle, x, y). trace(puzzle) is the track as it is joined so far, from the tunnel on.

/** The four sides of a square, clockwise from the top: [dx, dy] for up, right, down, left. */
export const SIDES = Object.freeze([[0, -1], [1, 0], [0, 1], [-1, 0]]);
const back = (side) => (side + 2) % 4;

export const LEVEL_IDS = Object.freeze(["easy", "hard", "super"]);

/**
 * The three levels. `route` is how many squares the train passes from the tunnel to the station, both counted
 * (a bridge is passed twice); `spare` is how many of the other squares get a piece that leads nowhere;
 * `bridges` is how many times the route crosses itself; `apart` is how far apart the two ends are at least.
 */
export const LEVELS = Object.freeze({
  easy: Object.freeze({ cols: 4, rows: 4, route: Object.freeze([6, 9]), spare: 0.35, bridges: Object.freeze([0, 0]), apart: 3 }),
  hard: Object.freeze({ cols: 5, rows: 5, route: Object.freeze([10, 14]), spare: 0.7, bridges: Object.freeze([0, 0]), apart: 4 }),
  super: Object.freeze({ cols: 5, rows: 6, route: Object.freeze([14, 20]), spare: 1, bridges: Object.freeze([1, 2]), apart: 4 }),
});

/** The sides a kind of piece is open to before it is turned. A bridge is open to all four, and goes straight over. */
const OPEN = Object.freeze({
  straight: Object.freeze([0, 2]),
  curve: Object.freeze([0, 1]),
  bridge: Object.freeze([0, 1, 2, 3]),
  tunnel: Object.freeze([0]),
  station: Object.freeze([0]),
});

/** The sides a piece is open to as it lies now. */
export const openings = (piece) => (piece ? OPEN[piece.kind].map((side) => (side + piece.rot) % 4) : []);

/** Where the track leaves a piece that was entered through `side`, or -1 if it cannot be entered there or ends here. */
export function through(piece, side) {
  const open = openings(piece);
  if (!open.includes(side)) return -1;
  if (piece.kind === "bridge") return back(side);
  return open.find((other) => other !== side) ?? -1;
}

/** Whether two ways a piece can lie join the same sides (a straight looks the same after half a turn). */
const sameWay = (kind, a, b) => (kind === "bridge" ? true : kind === "straight" ? a % 2 === b % 2 : a === b);

// A small seeded generator, so a puzzle can be made again piece for piece (the tests do).
function generator(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
const below = (roll, n) => Math.floor(roll() * n);
function shuffled(roll, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = below(roll, i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const inside = (puzzle, x, y) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < puzzle.cols && y < puzzle.rows;
const at = (puzzle, x, y) => y * puzzle.cols + x;

/** The piece in a square, or null for bare floor (and for anywhere off the grid). */
export const pieceAt = (puzzle, x, y) => (inside(puzzle, x, y) ? puzzle.cells[at(puzzle, x, y)] : null);

/**
 * One try at walking a route from `start` to `station`: a list of squares, each a step from the one before, that
 * visits no square twice except to cross straight over a straight stretch of itself (a bridge). Null if this
 * walk found none of the wanted length within its budget.
 */
function walk(spec, roll, start, station) {
  const [shortest, longest] = spec.route;
  const [fewest, most] = spec.bridges;
  const grid = { cols: spec.cols, rows: spec.rows };
  const key = (x, y) => y * spec.cols + x;
  const far = (x, y) => Math.abs(x - station.x) + Math.abs(y - station.y);
  const squares = [start]; // the route so far
  const steps = []; // the side each square was left through
  const seen = new Map([[key(start.x, start.y), 0]]); // square → where in the route it first is
  let bridges = 0;
  let budget = 4000;

  const isStation = (x, y) => x === station.x && y === station.y;
  /** Whether the route may cross over the square it already passed at (x, y), heading through `side`. */
  function crossable(x, y, side) {
    const i = seen.get(key(x, y));
    if (i === undefined || i === 0 || i >= squares.length - 1) return false;
    if (squares.filter((s) => s.x === x && s.y === y).length > 1) return false;
    return steps[i - 1] === steps[i] && steps[i] % 2 !== side % 2;
  }

  function extend() {
    if (budget-- <= 0) return false;
    const here = squares.at(-1);
    const sides = shuffled(roll, [0, 1, 2, 3]);
    // A route that still owes a bridge tries the crossings first.
    if (bridges < fewest) sides.sort((a, b) => Number(crossable(here.x + SIDES[b][0], here.y + SIDES[b][1], b)) - Number(crossable(here.x + SIDES[a][0], here.y + SIDES[a][1], a)));
    for (const side of sides) {
      const [dx, dy] = SIDES[side];
      const x = here.x + dx;
      const y = here.y + dy;
      if (!inside(grid, x, y)) continue;
      if (isStation(x, y)) {
        const length = squares.length + 1;
        if (length < shortest || length > longest || bridges < fewest) continue;
        squares.push({ x, y });
        steps.push(side);
        return true;
      }
      if (!seen.has(key(x, y))) {
        if (squares.length + 1 + far(x, y) > longest) continue;
        seen.set(key(x, y), squares.length);
        squares.push({ x, y });
        steps.push(side);
        if (extend()) return true;
        squares.pop();
        steps.pop();
        seen.delete(key(x, y));
        continue;
      }
      // Already part of the route: over it by a bridge, and on to the square beyond, which must be free.
      const fx = x + dx;
      const fy = y + dy;
      if (bridges >= most || !crossable(x, y, side) || !inside(grid, fx, fy) || isStation(fx, fy) || seen.has(key(fx, fy))) continue;
      if (squares.length + 2 + far(fx, fy) > longest) continue;
      bridges += 1;
      seen.set(key(fx, fy), squares.length + 1);
      squares.push({ x, y }, { x: fx, y: fy });
      steps.push(side, side);
      if (extend()) return true;
      squares.length -= 2;
      steps.length -= 2;
      seen.delete(key(fx, fy));
      bridges -= 1;
    }
    return false;
  }
  return extend() ? squares : null;
}

/** The plainest route there is, along the tunnel's row and then to the station: only ever used if every walk fails. */
function plain(spec, start, station) {
  const squares = [{ ...start }];
  const turnAt = station.x - 1;
  let { x, y } = start;
  while (x < turnAt) squares.push({ x: (x += 1), y });
  while (y !== station.y) squares.push({ x, y: (y += Math.sign(station.y - y)) });
  squares.push({ ...station });
  return squares;
}

/** A route for a level: the tunnel on the left edge, the station on the right, and a winding way between. */
function layRoute(spec, roll) {
  for (let tries = 0; tries < 200; tries++) {
    const start = { x: 0, y: below(roll, spec.rows) };
    const station = { x: spec.cols - 1, y: below(roll, spec.rows) };
    if (Math.abs(start.x - station.x) + Math.abs(start.y - station.y) < spec.apart) continue;
    const squares = walk(spec, roll, start, station);
    if (squares) return squares;
  }
  return plain(spec, { x: 0, y: 0 }, { x: spec.cols - 1, y: spec.rows - 1 });
}

/** The pieces that make a route, each lying the way the route needs it: an array over the grid, null where there is none. */
function lay(spec, squares) {
  const cells = Array(spec.cols * spec.rows).fill(null);
  const sideTo = (a, b) => SIDES.findIndex(([dx, dy]) => a.x + dx === b.x && a.y + dy === b.y);
  squares.forEach((square, i) => {
    const index = square.y * spec.cols + square.x;
    const out = i < squares.length - 1 ? sideTo(square, squares[i + 1]) : -1;
    const from = i > 0 ? sideTo(square, squares[i - 1]) : -1;
    if (i === 0) cells[index] = { kind: "tunnel", rot: out, fixed: true };
    else if (out < 0) cells[index] = { kind: "station", rot: from, fixed: true };
    else if (cells[index]) cells[index] = { kind: "bridge", rot: cells[index].rot, fixed: false };
    else if (from % 2 === out % 2) cells[index] = { kind: "straight", rot: out % 2, fixed: false };
    else cells[index] = { kind: "curve", rot: [0, 1, 2, 3].find((rot) => [rot, (rot + 1) % 4].includes(from) && [rot, (rot + 1) % 4].includes(out)), fixed: false };
  });
  return cells;
}

/**
 * A new puzzle for a level, the same one every time for the same seed:
 * { level, cols, rows, cells (a piece { kind, rot, fixed } or null per square, row by row), start, station,
 *   route (the squares of the route it was made from), solution (how each of those pieces lay), turns }.
 */
export function createPuzzle(level = "easy", seed = Math.floor(Math.random() * 4294967296)) {
  const id = LEVELS[level] ? level : "easy";
  const spec = LEVELS[id];
  const roll = generator(seed);
  const route = layRoute(spec, roll);
  const cells = lay(spec, route);
  const solution = cells.map((piece) => (piece ? piece.rot : null));
  const puzzle = { level: id, cols: spec.cols, rows: spec.rows, cells, start: route[0], station: route.at(-1), route, solution, turns: 0 };

  // Spare pieces on some of the bare squares: they lead nowhere, and are there to be looked past.
  const spares = [];
  cells.forEach((piece, index) => {
    if (piece || roll() >= spec.spare) return;
    cells[index] = { kind: roll() < 0.5 ? "straight" : "curve", rot: below(roll, 4), fixed: false };
    spares.push(cells[index]);
  });

  // Turn the route's pieces at random, most of them away from where they belong.
  const loose = cells.map((piece, index) => ({ piece, index })).filter(({ piece, index }) => piece && !piece.fixed && solution[index] !== null && piece.kind !== "bridge");
  const scramble = () => {
    for (const { piece, index } of loose) {
      const wrong = [0, 1, 2, 3].filter((rot) => !sameWay(piece.kind, rot, solution[index]));
      piece.rot = roll() < 0.85 ? wrong[below(roll, wrong.length)] : below(roll, 4);
    }
    for (const piece of cells) if (piece?.kind === "bridge") piece.rot = below(roll, 4);
    // At least two in three are out of place, however the dice fell.
    const need = Math.max(1, Math.ceil((loose.length * 2) / 3));
    const right = shuffled(roll, loose.filter(({ piece, index }) => sameWay(piece.kind, piece.rot, solution[index])));
    while (loose.length - right.length < need && right.length) {
      const { piece } = right.pop();
      piece.rot = (piece.rot + 1) % 4;
    }
  };
  scramble();
  // The spare pieces must not happen to finish a route of their own.
  for (let tries = 0; tries < 50 && trace(puzzle).complete; tries++) {
    for (const piece of spares) piece.rot = below(roll, 4);
    scramble();
  }
  return puzzle;
}

/**
 * Turns the piece in a square a quarter clockwise. Returns false (and changes nothing) where there is nothing to
 * turn: bare floor, the tunnel, the station, or off the grid.
 */
export function turn(puzzle, x, y) {
  const piece = pieceAt(puzzle, x, y);
  if (!piece || piece.fixed) return false;
  piece.rot = (piece.rot + 1) % 4;
  puzzle.turns += 1;
  return true;
}

/**
 * The track as it is joined now, followed from the tunnel: { visits, complete }. Each visit is a square the
 * train would pass, in order: { x, y, from, to }, the sides it comes in and goes out by (-1 for the inside of the
 * tunnel and of the station). `complete` when it reaches the station; then the visits are the train's whole route.
 */
export function trace(puzzle) {
  const { start, station } = puzzle;
  const first = pieceAt(puzzle, start.x, start.y);
  const visits = [{ x: start.x, y: start.y, from: -1, to: openings(first)[0] }];
  const limit = puzzle.cols * puzzle.rows * 2 + 2; // no joined track is longer: a bridge is passed twice at most
  while (visits.length < limit) {
    const last = visits.at(-1);
    const x = last.x + SIDES[last.to][0];
    const y = last.y + SIDES[last.to][1];
    const piece = pieceAt(puzzle, x, y);
    const from = back(last.to);
    if (!piece || !openings(piece).includes(from)) break;
    if (x === station.x && y === station.y) {
      visits.push({ x, y, from, to: -1 });
      return { visits, complete: true };
    }
    if (piece.kind === "tunnel") break;
    visits.push({ x, y, from, to: through(piece, from) });
  }
  // The last piece joined may point at nothing: the train would stop on it.
  return { visits, complete: false };
}

export const solved = (puzzle) => trace(puzzle).complete;

/** How many rail pieces are joined to the tunnel now, not counting the tunnel and the station themselves. */
export function linked(puzzle) {
  const { visits } = trace(puzzle);
  const ends = (v) => (v.x === puzzle.start.x && v.y === puzzle.start.y) || (v.x === puzzle.station.x && v.y === puzzle.station.y);
  return new Set(visits.filter((v) => !ends(v)).map((v) => at(puzzle, v.x, v.y))).size;
}

/**
 * A piece worth turning next: the first square along the route the puzzle was made from whose piece does not lie
 * the way that route needs, as { x, y }, or null if they all do.
 */
export function hint(puzzle) {
  for (const { x, y } of puzzle.route) {
    const index = at(puzzle, x, y);
    const piece = puzzle.cells[index];
    if (!piece.fixed && !sameWay(piece.kind, piece.rot, puzzle.solution[index])) return { x, y };
  }
  return null;
}

/** Lays every piece of the route the way it was made (the tests use it; the player does it a turn at a time). */
export function solve(puzzle) {
  for (const { x, y } of puzzle.route) {
    const index = at(puzzle, x, y);
    if (!puzzle.cells[index].fixed) puzzle.cells[index].rot = puzzle.solution[index];
  }
  return puzzle;
}

/** What a finished puzzle reports (see validatePlay in server/sim.mjs): the level, the rails joined, the turns it took, the seconds. */
export const resultOf = (puzzle, seconds) => ({
  level: puzzle.level,
  pieces: linked(puzzle),
  turns: Math.min(999, Math.max(1, puzzle.turns)),
  time: Math.min(3599, Math.max(1, Math.round(seconds))),
});
