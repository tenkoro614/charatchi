// The rules of もちもちボトル (a falling-puzzle battle in two glass bottles), with no drawing.
// Little mochi of four flavours fall in pairs through a bottle's narrow neck into its wide body. A player slides a
// pair left and right, turns it, and lets it drop. Mochi are soft: when a pair lands, each half falls on by itself.
// Four or more of one flavour touching (side by side or one on another) stick together and pop; what was resting
// on them falls, and if that makes another four it is a chain, worth more each time. Emptying the bottle is a bonus.
// It is a battle: the player has one bottle and the pet another. Popping sends rock-hard mochi (かちかちもち) to
// the other bottle, more for a chain; they wait above it and fall in when its next pair lands without a pop. A
// pop of one's own first cancels the ones waiting. A hard mochi has no flavour: it goes only when something pops
// right beside it. The pairs fall faster as the game goes on, and a bottle is lost when a mochi is left stuck in
// its neck: whoever's bottle fills first loses.
// The page (mochibottle.js) draws this and the tests play it, through the same moves a player has:
// move(game, -1 | 1), turn(game), fall(game) (one row down, or landing), drop(game) (all the way down).
// Everything that happens comes back as a list of events, in order, for the page to act out. The pet plays its
// bottle through the same moves: choose(game, level) is where it would like its pair.

export const BOTTLE = Object.freeze({
  cols: 6,
  rows: 12, // the neck's rows, then the body's
  neckRows: 2,
  neck: Object.freeze([2, 3]), // the columns the neck is open over
  stick: 4, // how many of a flavour pop together
  perLevel: 8, // pairs placed before the next level
  levels: 9,
  empty: 100, // the bonus for an empty bottle
  attack: 40, // points of one pop that send one hard mochi
  emptyAttack: 3, // hard mochi an emptied bottle sends
  rain: 6, // the most hard mochi that fall in at once
});

/** A rock-hard mochi in the grid: no flavour, never part of a group. */
export const HARD = 5;

/** The flavours, by number 1…4 in the grid (0 is empty). */
export const FLAVOURS = Object.freeze(["sakura", "matcha", "kinako", "budou"]);

const TURNS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // where a pair's second mochi is from its first: up, right, down, left

/** Whether a square is inside the glass: the body is six wide, the neck only two. */
export const inside = (col, row) =>
  Number.isInteger(col) && Number.isInteger(row) && row >= 0 && row < BOTTLE.rows &&
  (row >= BOTTLE.neckRows ? col >= 0 && col < BOTTLE.cols : BOTTLE.neck.includes(col));

const at = (col, row) => row * BOTTLE.cols + col;

/** What is in a square: 0 for nothing, 1…4 for a mochi, 5 for a hard one, -1 for the glass. */
export const look = (game, col, row) => (inside(col, row) ? game.grid[at(col, row)] : -1);

// A small seeded generator, so a game can be played again move for move (the tests do).
// The pairs come from `seed` and where hard mochi fall from `luck`, so two bottles with one seed get the same pairs.
function roll(game, from = "seed") {
  game[from] = (game[from] + 0x6d2b79f5) | 0;
  let x = Math.imul(game[from] ^ (game[from] >>> 15), 1 | game[from]);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
}
const flavour = (game) => 1 + Math.floor(roll(game) * FLAVOURS.length);
const pair = (game) => [flavour(game), flavour(game)];

/** The two squares a pair is in: [[col, row, flavour], [col, row, flavour]], the first one the pair turns about. */
export function squares(piece) {
  const [dx, dy] = TURNS[piece.dir];
  return [[piece.col, piece.row, piece.a], [piece.col + dx, piece.row + dy, piece.b]];
}

const fits = (game, piece) => squares(piece).every(([col, row]) => look(game, col, row) === 0);

/** A pair at the mouth of the bottle, one mochi on the other. */
const fresh = ([a, b]) => ({ col: BOTTLE.neck[0], row: 1, dir: 0, a, b });

/**
 * A new bottle: { grid (rows × cols numbers), piece (the falling pair, or null once it is over), next (the pair
 * after it), score, popped (mochi popped), chain (the longest chain), placed (pairs landed), level, over,
 * incoming (hard mochi waiting to fall in), sent (hard mochi sent to the other bottle), hardened (hard mochi that
 * fell in) }.
 */
export function createBottle({ seed = 1, luck = seed + 1 } = {}) {
  const game = {
    grid: new Array(BOTTLE.rows * BOTTLE.cols).fill(0), seed: seed | 0, luck: luck | 0, piece: null, next: null,
    score: 0, popped: 0, chain: 0, placed: 0, level: 1, over: false, incoming: 0, sent: 0, hardened: 0,
  };
  game.piece = fresh(pair(game));
  game.next = pair(game);
  return game;
}

/** Seconds a pair takes to fall one row at the game's level. */
export const pace = (game) => Math.max(0.16, 0.8 - 0.08 * (game.level - 1));

/** Slides the pair one column; false if the glass or a mochi is in the way. */
export function move(game, dx) {
  if (game.over || !game.piece) return false;
  const moved = { ...game.piece, col: game.piece.col + Math.sign(dx) };
  if (!fits(game, moved)) return false;
  game.piece = moved;
  return true;
}

/**
 * Turns the pair a quarter (clockwise, or the other way with -1). Against the glass or a mochi it nudges away
 * from what is in its way; where there is no room to lie flat at all, the two swap places.
 */
export function turn(game, way = 1) {
  if (game.over || !game.piece) return false;
  const piece = game.piece;
  const dir = (piece.dir + (way < 0 ? 3 : 1)) % 4;
  const [dx, dy] = TURNS[dir];
  const tries = [
    { ...piece, dir },
    { ...piece, dir, col: piece.col - dx, row: piece.row - dy },
    { ...piece, dir: (piece.dir + 2) % 4, col: piece.col + TURNS[piece.dir][0], row: piece.row + TURNS[piece.dir][1] },
  ];
  const turned = tries.find((candidate) => fits(game, candidate));
  if (!turned) return false;
  game.piece = turned;
  return true;
}

/** Lets every mochi fall as far as it can; returns the falls as [{ col, from, to, flavour }]. */
function settle(game) {
  const falls = [];
  for (let col = 0; col < BOTTLE.cols; col++) {
    let floor = BOTTLE.rows - 1;
    for (let row = BOTTLE.rows - 1; row >= 0; row--) {
      if (!inside(col, row)) continue;
      const kind = game.grid[at(col, row)];
      if (!kind) continue;
      if (row !== floor) {
        game.grid[at(col, floor)] = kind;
        game.grid[at(col, row)] = 0;
        falls.push({ col, from: row, to: floor, flavour: kind });
      }
      floor -= 1;
    }
  }
  return falls;
}

/** Every group of `stick` or more of one flavour touching: [[{ col, row, flavour }, …], …]. */
function groups(game) {
  const seen = new Set();
  const found = [];
  for (let row = 0; row < BOTTLE.rows; row++) {
    for (let col = 0; col < BOTTLE.cols; col++) {
      const kind = look(game, col, row);
      if (kind <= 0 || kind === HARD || seen.has(at(col, row))) continue;
      const group = [];
      const todo = [[col, row]];
      seen.add(at(col, row));
      while (todo.length) {
        const [c, r] = todo.pop();
        group.push({ col: c, row: r, flavour: kind });
        for (const [dx, dy] of TURNS) {
          const [nc, nr] = [c + dx, r + dy];
          if (look(game, nc, nr) === kind && !seen.has(at(nc, nr))) {
            seen.add(at(nc, nr));
            todo.push([nc, nr]);
          }
        }
      }
      if (group.length >= BOTTLE.stick) found.push(group);
    }
  }
  return found;
}

/** The hard mochi waiting over the bottle fall in, one to a column, six at most at once: [{ col, row }] where each came to rest. */
function rain(game) {
  const count = Math.min(game.incoming, BOTTLE.rain);
  game.incoming -= count;
  const columns = Array.from({ length: BOTTLE.cols }, (_, col) => col);
  for (let i = columns.length - 1; i > 0; i--) {
    const j = Math.floor(roll(game, "luck") * (i + 1));
    [columns[i], columns[j]] = [columns[j], columns[i]];
  }
  const cells = [];
  for (const col of columns.slice(0, count)) {
    let row = BOTTLE.rows - 1;
    while (row >= BOTTLE.neckRows && game.grid[at(col, row)]) row -= 1;
    if (row < BOTTLE.neckRows) continue; // that column is full to the shoulder: this one bounces off
    game.grid[at(col, row)] = HARD;
    game.hardened += 1;
    cells.push({ col, row });
  }
  return cells;
}

/** Hard mochi from the other bottle arrive: they wait over this one until its next pair lands without a pop. */
export function receive(game, count) {
  if (!game.over && count > 0) game.incoming += count;
}

/** The pair has landed: it goes into the grid, everything falls and pops until nothing more does, and the next pair comes. */
function land(game) {
  const events = [];
  const placed = squares(game.piece);
  for (const [col, row, kind] of placed) game.grid[at(col, row)] = kind;
  game.piece = null;
  game.placed += 1;
  events.push({ type: "land", cells: placed.map(([col, row, kind]) => ({ col, row, flavour: kind })) });
  let chain = 0;
  let attack = 0;
  for (;;) {
    const falls = settle(game);
    if (falls.length) events.push({ type: "fall", falls });
    const found = groups(game);
    if (!found.length) break;
    chain += 1;
    const cells = found.flat();
    for (const cell of cells) game.grid[at(cell.col, cell.row)] = 0;
    // The hard mochi right beside a pop crack and go with it.
    const cracked = [];
    for (const cell of cells) {
      for (const [dx, dy] of TURNS) {
        const [col, row] = [cell.col + dx, cell.row + dy];
        if (look(game, col, row) !== HARD) continue;
        game.grid[at(col, row)] = 0;
        cracked.push({ col, row });
      }
    }
    const gained = 10 * cells.length * chain;
    game.score += gained;
    game.popped += cells.length;
    game.chain = Math.max(game.chain, chain);
    attack += Math.floor(gained / BOTTLE.attack);
    events.push({ type: "pop", chain, groups: found, gained, cracked });
  }
  if (chain && game.grid.every((kind) => !kind)) {
    game.score += BOTTLE.empty;
    attack += BOTTLE.emptyAttack;
    events.push({ type: "empty", gained: BOTTLE.empty });
  }
  if (attack) {
    // A pop first cancels the hard mochi waiting over this bottle; the rest go to the other one.
    const cancelled = Math.min(game.incoming, attack);
    game.incoming -= cancelled;
    game.sent += attack - cancelled;
    events.push({ type: "attack", sent: attack - cancelled, cancelled });
  } else if (game.incoming) {
    events.push({ type: "rain", cells: rain(game) });
  }
  const level = Math.min(BOTTLE.levels, 1 + Math.floor(game.placed / BOTTLE.perLevel));
  if (level !== game.level) {
    game.level = level;
    events.push({ type: "level", level });
  }
  const stuck = BOTTLE.neck.some((col) => Array.from({ length: BOTTLE.neckRows }, (_, row) => look(game, col, row)).some((kind) => kind > 0));
  const coming = fresh(game.next);
  if (stuck || !fits(game, coming)) {
    game.over = true;
    events.push({ type: "over" });
    return events;
  }
  game.piece = coming;
  game.next = pair(game);
  events.push({ type: "next" });
  return events;
}

/** One row down; or, if the pair is resting on something, it lands. Returns what happened. */
export function fall(game) {
  if (game.over || !game.piece) return [];
  const lower = { ...game.piece, row: game.piece.row + 1 };
  if (fits(game, lower)) {
    game.piece = lower;
    return [{ type: "down" }];
  }
  return land(game);
}

/** Where the pair would come to rest if it were dropped now (the same shape, lower). */
export function shadow(game) {
  if (!game.piece) return null;
  let piece = game.piece;
  for (;;) {
    const lower = { ...piece, row: piece.row + 1 };
    if (!fits(game, lower)) return piece;
    piece = lower;
  }
}

/** Where each mochi of the pair would end up if it were dropped now, each half falling on by itself: [[col, row, flavour], …]. */
export function landing(game) {
  const low = shadow(game);
  if (!low) return [];
  const taken = new Set();
  return squares(low)
    .sort((p, q) => q[1] - p[1]) // the lower one first
    .map(([col, row, kind]) => {
      let to = row;
      while (look(game, col, to + 1) === 0 && !taken.has(at(col, to + 1))) to += 1;
      taken.add(at(col, to));
      return [col, to, kind];
    });
}

/** All the way down, and it lands at once. */
export function drop(game) {
  if (game.over || !game.piece) return [];
  const from = game.piece.row;
  game.piece = shadow(game);
  return [{ type: "drop", rows: game.piece.row - from }, ...land(game)];
}

/** What a bottle did in a finished battle, for the server: { score, popped, chain }. */
export const resultOf = (game) => ({ score: Math.min(99990, game.score), popped: Math.min(9999, game.popped), chain: Math.min(18, game.chain) });

// ------------------------------------------------------------------ the pet at the controls

/**
 * How the pet plays on each level: `slip` is how often it just puts a pair anywhere, `ahead` whether it looks a
 * pair ahead, `step` the seconds between its touches of the controls, and `hurry` the seconds a row once its pair
 * is where it wants it (0: it drops it at once). Left alone, a pet that never slipped would never lose.
 */
export const LEVELS = Object.freeze({
  easy: Object.freeze({ slip: 0.9, ahead: false, step: 0.55, hurry: 0.3 }),
  normal: Object.freeze({ slip: 0.7, ahead: false, step: 0.34, hurry: 0.14 }),
  hard: Object.freeze({ slip: 0.4, ahead: true, step: 0.2, hurry: 0 }),
});
export const LEVEL_IDS = Object.freeze(Object.keys(LEVELS));

const copy = (game) => ({ ...game, grid: game.grid.slice(), next: game.next?.slice() ?? null });

/**
 * Every way the pair could be put down from the top of the body: [{ dir, col, after }], `after` the bottle as it
 * would be. A place it cannot slide to (something is in the way) is left out.
 */
export function places(game) {
  if (game.over || !game.piece) return [];
  const row = Math.max(game.piece.row, BOTTLE.neckRows + 1);
  const found = [];
  for (let dir = 0; dir < 4; dir++) {
    // Under the neck first (either of its columns), then as far as it slides each way.
    const under = BOTTLE.neck.map((col) => ({ ...game.piece, row, dir, col })).find((piece) => fits(game, piece));
    if (!under) continue;
    for (const way of [-1, 1]) {
      for (let col = under.col + (way > 0 ? 1 : 0); ; col += way) {
        const piece = { ...under, col };
        if (!fits(game, piece)) break;
        const after = copy(game);
        after.piece = piece;
        drop(after);
        found.push({ dir, col, after });
      }
    }
  }
  return found;
}

/** How good a bottle looks to the pet: points, mochi of a flavour side by side, a low pile, a clear neck. */
function worth(game) {
  if (game.over) return -1e6;
  let touching = 0;
  let top = BOTTLE.rows;
  let hard = 0;
  for (let row = 0; row < BOTTLE.rows; row++) {
    for (let col = 0; col < BOTTLE.cols; col++) {
      const kind = look(game, col, row);
      if (kind <= 0) continue;
      top = Math.min(top, row);
      if (kind === HARD) hard += 1;
      else touching += (look(game, col + 1, row) === kind) + (look(game, col, row + 1) === kind);
    }
  }
  const height = BOTTLE.rows - top;
  const mouth = BOTTLE.neck.reduce((sum, col) => sum + [2, 3, 4].filter((row) => look(game, col, row) > 0).length, 0);
  return game.score + 10 * game.sent + 4 * touching - 0.7 * height * height - 14 * mouth - 2 * hard;
}

/**
 * Where the pet would like its pair: { dir, col }, or null if there is nowhere. `chance` is a number from 0 to 1
 * (the page rolls one per pair): under the level's `slip` the pet just puts the pair anywhere.
 */
export function choose(game, level = "normal", chance = 1) {
  const all = places(game);
  if (!all.length) return null;
  const how = LEVELS[level] ?? LEVELS.normal;
  if (chance < how.slip) {
    const any = all[Math.floor((chance / how.slip) * all.length) % all.length];
    return { dir: any.dir, col: any.col };
  }
  let best = null;
  let most = -Infinity;
  for (const place of all) {
    let value = worth(place.after);
    // Looking a pair ahead: the best that could follow, with a little extra for what is certain now.
    if (how.ahead && !place.after.over) value = Math.max(value, ...places(place.after).map((then) => worth(then.after))) + 0.3 * (place.after.score - game.score);
    if (value > most) [most, best] = [value, place];
  }
  return { dir: best.dir, col: best.col };
}

/** One touch of the controls toward where the pet wants its pair: "turn", "left", "right", or "ready" once it is there. */
export function steer(game, want) {
  if (!game.piece || !want) return "ready";
  if (game.piece.dir !== want.dir) return "turn";
  if (game.piece.col !== want.col) return game.piece.col > want.col ? "left" : "right";
  return "ready";
}
