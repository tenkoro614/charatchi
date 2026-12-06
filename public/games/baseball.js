// The rules of もちもちベースボール / Mochi Baseball (two teams of little mochi, three innings), with no drawing.
// A pitch is aimed at a spot in or around the strike zone and bends on its way there; the batter puts the bat's
// sweet spot where the ball will cross and swings as it arrives. Where the bat met the ball (under it: up in the
// air; over it: into the ground) and when (early: pulled; late: the other way) decide how the ball leaves the bat.
// A ball in play is then worked out in one go: where it flies and rolls, which fielder gets to it and when, the
// throws, and how far every runner gets. Nobody steals, bunts or makes an error.
// The page draws this; the tests (and the pet, who plays the other team) use the same calls a player's hands make:
// a pitch is { type, aim: { x, y }, timing: 0..1 } and a swing is { x, y, dt } (or null to let the ball go by).
import { FIGHTERS } from "./fight.js";

export const GAME = Object.freeze({ innings: 3, lineup: 5 });
export const LEVELS = Object.freeze(["easy", "normal", "hard"]);

const G = 9.8;
const RAD = Math.PI / 180;
const BASE = 27.43; // metres between bases
const LEAD = 3; // a runner's lead off the base
const THROW = 32; // metres a second
const SLOW = 5; // how fast a rolling ball loses speed, metres a second each second
const AIR = 8; // a ball leaving the bat lower than this (degrees) is on the ground from the start
const HIGH = 2.3; // a fielder reaches a ball no higher than this
const GLOVE = 1.1;
const SAFE = 0.25; // runners take another base only with this much time to spare
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const N = (ja, en) => ({ ja, en });
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let v = Math.imul(s ^ (s >>> 15), 1 | s);
    v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
}
/** A bell-shaped number around 0 (about two thirds of them within ±1). */
const bell = (rand) => Math.sqrt(-2 * Math.log(1 - rand() * 0.999999)) * Math.cos(2 * Math.PI * rand());

// ------------------------------------------------------------------ the players

// The pitches. `speed` is a share of the pitcher's fastball; `move` is how far the ball bends on its way, in
// strike-zone units (the zone runs from -1 to 1 both ways; +x is the first-base side, +y is up).
export const PITCHES = Object.freeze({
  fast: { name: N("ストレート", "Fastball"), speed: 1, move: [0, 0.1], arrow: "↑" },
  slider: { name: N("スライダー", "Slider"), speed: 0.88, move: [-0.75, -0.12], arrow: "←" },
  curve: { name: N("カーブ", "Curve"), speed: 0.76, move: [-0.42, -0.85], arrow: "↙" },
  fork: { name: N("フォーク", "Forkball"), speed: 0.87, move: [0, -1], arrow: "↓" },
  sinker: { name: N("シンカー", "Sinker"), speed: 0.84, move: [0.6, -0.6], arrow: "↘" },
  change: { name: N("チェンジアップ", "Changeup"), speed: 0.74, move: [0.1, -0.42], arrow: "⇣" },
});

// Each mochi plays differently: at the plate (contact, power, speed) and on the mound (velocity, control, and
// the two pitches it throws besides its fastball). Marks are out of five.
const MARKS = {
  mochi: { bat: [3, 3, 3], arm: [3, 4], pitches: ["slider", "fork"] },
  rocket: { bat: [2, 5, 3], arm: [5, 2], pitches: ["fork", "slider"] },
  peacock: { bat: [4, 2, 3], arm: [2, 4], pitches: ["curve", "sinker"] },
  pizza: { bat: [2, 5, 1], arm: [4, 3], pitches: ["slider", "change"] },
  carnival: { bat: [4, 2, 5], arm: [3, 3], pitches: ["curve", "slider"] },
  panda: { bat: [3, 4, 2], arm: [4, 3], pitches: ["fork", "curve"] },
  cuckoo: { bat: [5, 1, 3], arm: [2, 5], pitches: ["change", "sinker"] },
  pinata: { bat: [3, 4, 3], arm: [3, 2], pitches: ["sinker", "fork"] },
  pyramid: { bat: [3, 3, 2], arm: [4, 4], pitches: ["slider", "curve"] },
  balloon: { bat: [4, 1, 5], arm: [1, 5], pitches: ["curve", "change"] },
};
/** How a mochi plays: its marks out of five, the pitches it throws, and what the marks do. */
export function playerOf(id) {
  const { bat: [contact, power, speed], arm: [velocity, control], pitches } = MARKS[id] ?? MARKS.mochi;
  return {
    marks: { contact, power, speed, velocity, control },
    pitches: ["fast", ...pitches],
    meet: { a: 0.34 + 0.05 * contact, b: 0.22 + 0.03 * contact }, // half the width and height of the bat's reach, in zone units
    exit: 27 + 3.5 * power, // metres a second off the bat, hit square
    run: 6.9 + 0.42 * speed, // metres a second
    fastball: 124 + 6.5 * velocity, // km/h
    wild: 0.62 - 0.085 * control, // how far a pitch can miss its spot
  };
}

/** What a level gives the player's own hands: a bigger bat, more time, slower pitches. */
const HANDS = {
  easy: { meet: 1.35, window: 0.125, flight: 1.14 },
  normal: { meet: 1.12, window: 0.095, flight: 0.94 },
  hard: { meet: 1, window: 0.076, flight: 0.8 },
};
/** How good the pet's team is at each level. */
const RIVAL = {
  easy: { skill: 0.72, fast: 0.65, edge: 0.55, off: 0.12, timing: [0.3, 0.4] },
  normal: { skill: 1, fast: 0.5, edge: 0.82, off: 0.26, timing: [0.5, 0.4] },
  hard: { skill: 1.4, fast: 0.42, edge: 0.96, off: 0.36, timing: [0.65, 0.35] },
};
const levelOf = (level) => (LEVELS.includes(level) ? level : "normal");

// ------------------------------------------------------------------ the field

const D = BASE / Math.SQRT2;
/** Home, first, second, third: metres from home plate, +x toward first base, +y toward centre field. */
export const BASES = Object.freeze([[0, 0], [D, D], [0, 2 * D], [-D, D]]);
/** How far the fence is in the direction `phi` (degrees; 0 is centre field, -45 the left-field line). */
export const fenceAt = (phi) => 88 + 17 * Math.cos(2 * phi * RAD);
/** The nine in the field, where they stand, and how quickly they get going. */
export const FIELDERS = Object.freeze([
  { id: "p", at: [0, 18.4], speed: 5, react: 0.55 },
  { id: "c", at: [0, -1.5], speed: 4.6, react: 0.6 },
  { id: "1b", at: [17.5, 24], speed: 6, react: 0.36 },
  { id: "2b", at: [9.5, 37], speed: 6.3, react: 0.36 },
  { id: "3b", at: [-17.5, 24], speed: 6, react: 0.36 },
  { id: "ss", at: [-9.5, 37], speed: 6.3, react: 0.36 },
  { id: "lf", at: [-33, 64], speed: 6.9, react: 0.45 },
  { id: "cf", at: [0, 76], speed: 7.1, react: 0.45 },
  { id: "rf", at: [33, 64], speed: 6.9, react: 0.45 },
]);

/** The path of a ball off the bat: { v: metres a second, theta: degrees up, phi: degrees to the right of centre }. */
export function flightOf({ v, theta, phi }) {
  const up = theta * RAD;
  const dir = [Math.sin(phi * RAD), Math.cos(phi * RAD)];
  const wall = fenceAt(phi);
  if (theta < AIR) return { dir, wall, hang: 0, carry: 0, peak: 0, roll: 0.72 * v * Math.cos(up), homer: false };
  const hang = ((2 * v * Math.sin(up)) / G) * 0.88;
  const carry = (0.74 * v * v * Math.sin(2 * up)) / G; // the air takes about a quarter off
  const peak = ((v * Math.sin(up)) ** 2 / (2 * G)) * 0.8;
  return { dir, wall, hang, carry, peak, roll: v * Math.cos(up) * Math.max(0.12, 0.5 - theta / 90), homer: carry >= wall };
}
/** Where the ball is `t` seconds after the bat: { x, y, d: metres from home, h: metres up }. It stops at the fence. */
export function ballAt(flight, t) {
  let d, h = 0;
  if (t < flight.hang) {
    const u = t / flight.hang;
    d = flight.carry * u;
    h = 4 * flight.peak * u * (1 - u);
  } else {
    const rolled = Math.min(t - flight.hang, flight.roll / SLOW);
    d = flight.carry + flight.roll * rolled - 0.5 * SLOW * rolled * rolled;
  }
  if (!flight.homer) d = Math.min(d, flight.wall - 1);
  return { x: flight.dir[0] * d, y: flight.dir[1] * d, d, h };
}
/** How far a fielder has run `t` seconds after the bat: nothing while reacting, then up to speed over the first steps. */
const covered = (f, t) => {
  const going = Math.max(0, t - f.react);
  return f.speed * (going - 0.6 * (1 - Math.exp(-going / 0.6)));
};
/** Who gets to the ball first, where and when: { who, t, at, caught } (caught: before it touched the ground). */
function fieldIt(flight) {
  for (let t = 0.12; t < 14; t += 0.03) {
    const ball = ballAt(flight, t);
    if (ball.h > HIGH) continue;
    let best = null;
    for (const [who, f] of FIELDERS.entries()) {
      const need = dist([ball.x, ball.y], f.at) - GLOVE;
      if (need <= covered(f, t) && (!best || need < best.need)) best = { who, need };
    }
    if (best) return { who: best.who, t, at: [ball.x, ball.y], caught: t < flight.hang };
  }
  return { who: 7, t: 14, at: [0, 78], caught: false }; // never happens: a ball that has stopped is always reached
}

// ------------------------------------------------------------------ the game

/**
 * A new game. `teams` is two of { lineup: five mochi ids, pitcher: one of them }; the first bats first.
 * `human` is the team (0 or 1) a person plays, who gets the level's help; the other team plays at the level's skill.
 */
export function createGame({ teams, level = "normal", seed = 1, human = 0 } = {}) {
  const pick = (team, i) => {
    const lineup = (team?.lineup ?? FIGHTERS.slice(i * GAME.lineup, (i + 1) * GAME.lineup)).slice(0, GAME.lineup);
    return { lineup, pitcher: team?.pitcher ?? lineup[0] };
  };
  return {
    level: levelOf(level), human, rand: rng(seed), teams: [pick(teams?.[0], 0), pick(teams?.[1], 1)],
    inning: 1, half: 0, outs: 0, balls: 0, strikes: 0, bases: [null, null, null], up: [0, 0],
    score: [0, 0], line: [[0], []], hits: [0, 0], homers: [0, 0], last: null, over: false,
  };
}
/** Who is at bat: { team, slot, id }. */
export const batter = (game) => ({ team: game.half, slot: game.up[game.half], id: game.teams[game.half].lineup[game.up[game.half]] });
/** Who is pitching (a mochi id). */
export const pitcher = (game) => game.teams[1 - game.half].pitcher;
export const isStrike = (end) => Math.abs(end.x) <= 1.1 && Math.abs(end.y) <= 1.1;
/** The bat's reach and the timing a swing is allowed, for whoever is at bat. */
export function reachOf(game) {
  const player = playerOf(batter(game).id);
  const hands = game.half === game.human ? HANDS[game.level] : HANDS.hard;
  return { a: player.meet.a * hands.meet, b: player.meet.b * hands.meet, window: hands.window };
}

/**
 * Throws a pitch: aimed at `aim`, released with `timing` (1 is perfect; a poor release misses its spot, and a
 * very poor one may hang over the middle). Gives { type, speed (km/h), time (seconds to the plate), end (where
 * it crosses), from (where it looked to be going), move, nice, hung }.
 */
export function makePitch(game, { type = "fast", aim = { x: 0, y: 0 }, timing = 0.5 } = {}) {
  const arm = playerOf(pitcher(game));
  const kind = PITCHES[arm.pitches.includes(type) ? type : "fast"];
  const name = arm.pitches.includes(type) ? type : "fast";
  const release = clamp(timing, 0, 1);
  const hung = release < 0.15 && game.rand() < 0.5;
  const bend = hung ? 0.4 : 0.85 + 0.15 * release;
  const miss = arm.wild * (1.5 - release);
  const turn = game.rand() * Math.PI * 2, far = Math.sqrt(game.rand()) * miss;
  let x = clamp(aim.x, -1.7, 1.7) + Math.cos(turn) * far;
  let y = clamp(aim.y, -1.7, 1.7) + Math.sin(turn) * far;
  if (hung) [x, y] = [x * 0.4, y * 0.4];
  const move = [kind.move[0] * bend, kind.move[1] * bend];
  const speed = Math.round(arm.fastball * kind.speed * (0.97 + 0.05 * release));
  const flight = game.half === game.human ? HANDS[game.level].flight : 0.9;
  return { type: name, speed, time: (flight * 140) / speed, end: { x, y }, from: { x: x - move[0], y: y - move[1] }, move, nice: release >= 0.85, hung };
}
/** Where the ball looks to be heading when it is the share `u` (0..1) of the way to the plate: it bends late. */
export function markAt(pitch, u) {
  const bent = clamp(u, 0, 1) ** 2.4;
  return { x: pitch.from.x + pitch.move[0] * bent, y: pitch.from.y + pitch.move[1] * bent };
}

/**
 * The bat meets the ball, or not. `swing` is where the middle of the bat was (x, y) and how far off the ball's
 * arrival the swing came (dt seconds; early is negative). Gives { type: "whiff" | "foul" | "inplay", ball, sweet }.
 */
export function contact(game, pitch, swing) {
  const who = playerOf(batter(game).id);
  const { a, b, window } = reachOf(game);
  const late = swing.dt / window;
  const ox = (pitch.end.x - swing.x) / a;
  const oy = (pitch.end.y - swing.y) / b;
  const off = Math.hypot(ox, oy);
  if (Math.abs(late) > 1.25 || off > 1.12) return { type: "whiff" };
  if (off > 1) return { type: "foul", tip: true };
  // Early pulls the ball (to left field: every mochi bats right-handed), late pushes it the other way.
  const phi = late * 50 + ox * 9 + bell(game.rand) * 2;
  // Under the ball lifts it, over it knocks it down. A little under is the hardest hit of all.
  const theta = 12 + oy * 36 + bell(game.rand) * 2;
  const square = 1 - Math.min(1, Math.hypot(ox, Math.max(0, Math.abs(oy - 0.2) - 0.3) / 0.8));
  const sweet = Math.abs(ox) < 0.25 && oy > -0.05 && oy < 0.5 && Math.abs(late) < 0.4;
  const v = who.exit * (0.68 + 0.32 * square ** 0.6) * (1 - 0.22 * Math.min(1, late * late)) * (0.94 + (0.06 * pitch.speed) / 140) * (sweet ? 1.06 : 1) + bell(game.rand) * 0.6;
  if (Math.abs(phi) > 45) return { type: "foul" };
  return { type: "inplay", ball: { v, theta, phi }, sweet };
}

/** A ball in play, from the bat to the last runner stopping. Changes nothing: `deliver` applies it. */
export function resolve(game, ball) {
  const flight = flightOf(ball);
  const lineup = game.teams[game.half].lineup;
  const up = batter(game).slot;
  const speedOf = (slot) => playerOf(lineup[slot]).run;
  const on = game.bases;
  const play = { ball, flight, fielder: null, throws: [], moves: [], outs: 0, runs: 0, scored: [], hit: 0, kind: "", bases: [null, null, null] };
  // A runner (a slot of the batting order) goes from one base to another (0 is the batter's box, 4 is home again).
  const go = (slot, from, to, t0, t1, out = false) => {
    play.moves.push({ slot, from, to, t0, t1, out });
    if (out) return;
    if (to >= 4) {
      play.runs += 1;
      play.scored.push(slot);
    } else play.bases[to - 1] = slot;
  };
  const stay = (base) => (play.bases[base - 1] = on[base - 1]);

  if (flight.homer) {
    for (const base of [3, 2, 1]) if (on[base - 1] !== null) go(on[base - 1], base, 4, 0, ((4 - base) * BASE) / 6.5);
    go(up, 0, 4, 0, (4 * BASE) / 6.5);
    return Object.assign(play, { kind: "homer", hit: 4 });
  }

  const got = fieldIt(flight);
  play.fielder = got;
  if (got.caught) {
    play.outs = 1;
    play.kind = ball.theta < 16 ? "liner" : "fly";
    for (const base of [1, 2, 3]) if (on[base - 1] !== null) stay(base);
    // A deep fly with a runner on third and fewer than two out: the runner tags up and comes home.
    if (game.outs < 2 && on[2] !== null && got.who >= 6 && Math.hypot(...got.at) >= 58) {
      play.bases[2] = null;
      go(on[2], 3, 4, got.t, got.t + BASE / speedOf(on[2]));
      play.throws.push({ from: got.at, to: 0, t0: got.t + 0.9, t1: got.t + 0.9 + dist(got.at, BASES[0]) / THROW });
      play.kind = "sacfly";
    }
    return play;
  }

  const ready = got.t + (got.who >= 6 ? 1.2 : 0.65); // the ball is in the fielder's hand, ready to throw
  const reach = (base) => ready + dist(got.at, BASES[base % 4]) / THROW;
  const vb = speedOf(up);
  const tb = (n) => 0.3 + (n * BASE) / vb + 0.12 * (n - 1); // the batter reaching the nth base
  const tr = (slot, n) => 0.15 + (n * BASE - LEAD) / speedOf(slot) + 0.12 * (n - 1); // a runner, n bases on

  if (reach(1) < tb(1)) {
    // The throw beats the batter. With a runner on first and fewer than two out, the fielder looks to second first.
    const first = on[0];
    let made = 0;
    if (first !== null && game.outs < 2 && reach(2) < tr(first, 1)) {
      play.throws.push({ from: got.at, to: 2, t0: ready, t1: reach(2) });
      go(first, 1, 2, 0, tr(first, 1), true);
      made = 1;
      const relay = reach(2) + 0.5 + BASE / THROW;
      if (relay < tb(1)) {
        play.throws.push({ from: BASES[2], to: 1, t0: reach(2) + 0.5, t1: relay });
        go(up, 0, 1, 0, tb(1), true);
        made = 2;
        play.kind = "dp";
      } else {
        go(up, 0, 1, 0, tb(1));
        play.kind = "choice";
      }
      if (game.outs + made < 3) {
        if (on[2] !== null) go(on[2], 3, 4, 0, tr(on[2], 1));
        if (on[1] !== null) go(on[1], 2, 3, 0, tr(on[1], 1));
      }
    } else {
      play.throws.push({ from: got.at, to: 1, t0: ready, t1: reach(1) });
      go(up, 0, 1, 0, tb(1), true);
      made = 1;
      play.kind = "ground";
      if (game.outs + 1 < 3) {
        // Forced runners move up; the others go only when the ball was hit behind them.
        const middle = got.who === 3 || got.who === 5 || got.who >= 6;
        if (on[2] !== null) {
          if ((on[0] !== null && on[1] !== null) || middle) go(on[2], 3, 4, 0, tr(on[2], 1));
          else stay(3);
        }
        if (on[1] !== null) {
          if (on[0] !== null || (got.at[0] > 0 && play.bases[2] === null)) go(on[1], 2, 3, 0, tr(on[1], 1));
          else stay(2);
        }
        if (first !== null) go(first, 1, 2, 0, tr(first, 1));
      }
    }
    play.outs = made;
    if (game.outs + made >= 3) Object.assign(play, { runs: 0, scored: [], bases: [null, null, null] });
    return play;
  }

  // A hit. The batter takes every base there is time for; runners ahead do the same, and one more if they can.
  let bases = 1;
  while (bases < 4 && tb(bases + 1) + SAFE < reach(bases + 1)) bases += 1;
  let ahead = 5;
  for (const base of [3, 2, 1]) {
    const slot = on[base - 1];
    if (slot === null) continue;
    let to = Math.min(4, base + bases);
    if (to < 4 && (ahead >= 4 || to + 1 < ahead) && tr(slot, to + 1 - base) + SAFE < reach(to + 1)) to += 1;
    go(slot, base, to, 0, tr(slot, to - base));
    ahead = to;
  }
  go(up, 0, bases, 0, tb(bases));
  if (bases < 4) play.throws.push({ from: got.at, to: (bases + 1) % 4, t0: ready, t1: reach(bases + 1) });
  return Object.assign(play, { kind: ["single", "double", "triple", "inside"][bases - 1], hit: bases });
}

function nextHalf(game, events) {
  const last = game.inning >= GAME.innings;
  if (game.half === 0) {
    // The home team does not bat in the last inning when it is already ahead.
    if (last && game.score[1] > game.score[0]) return finish(game, events);
    game.half = 1;
  } else {
    if (last) return finish(game, events);
    game.half = 0;
    game.inning += 1;
  }
  Object.assign(game, { outs: 0, balls: 0, strikes: 0, bases: [null, null, null], last: null });
  game.line[game.half].push(0);
  events.push({ type: "side", inning: game.inning, half: game.half });
}
function finish(game, events) {
  game.over = true;
  events.push({ type: "over", score: [...game.score], winner: game.score[0] === game.score[1] ? null : game.score[0] > game.score[1] ? 0 : 1 });
}
function score(game, runs) {
  if (!runs) return;
  game.score[game.half] += runs;
  game.line[game.half][game.line[game.half].length - 1] += runs;
}
/** The plate appearance is over: the next mochi comes up, the side changes on three outs, the game may end. */
function done(game, events) {
  game.up[game.half] = (game.up[game.half] + 1) % game.teams[game.half].lineup.length;
  game.balls = 0;
  game.strikes = 0;
  // The home team going ahead in the last inning ends the game there and then.
  if (game.half === 1 && game.inning >= GAME.innings && game.score[1] > game.score[0]) return finish(game, events);
  if (game.outs >= 3) nextHalf(game, events);
}

/**
 * One pitch, and what the batter did with it (`swing`: { x, y, dt }, or null to take it). Changes the game and
 * gives what happened, in order: { type: "ball" | "strike" | "foul" | "strikeout" | "walk" | "play" | "side" | "over" }.
 */
export function deliver(game, pitch, swing = null) {
  if (game.over) return [];
  const events = [];
  const at = batter(game);
  const met = swing ? contact(game, pitch, swing) : null;
  game.last = { type: pitch.type, speed: pitch.speed };
  if (met?.type === "inplay") {
    const play = resolve(game, met.ball);
    play.batter = at;
    play.sweet = met.sweet;
    game.outs += play.outs;
    game.bases = play.bases;
    score(game, play.runs);
    if (play.hit) game.hits[game.half] += 1;
    if (play.hit === 4) game.homers[game.half] += 1;
    events.push({ type: "play", play });
    done(game, events);
    return events;
  }
  if (met?.type === "foul") {
    if (game.strikes < 2) game.strikes += 1;
    events.push({ type: "foul" });
    return events;
  }
  if (met || isStrike(pitch.end)) {
    game.strikes += 1;
    if (game.strikes < 3) {
      events.push({ type: "strike", swung: Boolean(met) });
      return events;
    }
    game.outs += 1;
    events.push({ type: "strikeout", swung: Boolean(met), batter: at });
    done(game, events);
    return events;
  }
  game.balls += 1;
  if (game.balls < 4) {
    events.push({ type: "ball" });
    return events;
  }
  // A walk: the batter takes first, and everyone who has to makes room.
  const bases = [...game.bases];
  const scored = [];
  let moving = at.slot;
  for (let base = 0; base < 3 && moving !== null; base++) [bases[base], moving] = [moving, bases[base]];
  if (moving !== null) scored.push(moving);
  game.bases = bases;
  score(game, scored.length);
  events.push({ type: "walk", batter: at, runs: scored.length, scored });
  done(game, events);
  return events;
}

// ------------------------------------------------------------------ the pet's team (and anyone else nobody is playing)

/** The pitch a team throws when nobody is at its controls: { type, aim, timing }. */
export function autoPitch(game) {
  const rand = game.rand;
  const skill = RIVAL[game.human === null ? "normal" : game.level];
  const arm = playerOf(pitcher(game));
  const type = rand() < skill.fast ? "fast" : arm.pitches[1 + Math.floor(rand() * (arm.pitches.length - 1))];
  const careful = game.balls === 3; // nobody wants to walk the batter
  const edge = careful ? skill.edge * 0.7 : skill.edge;
  const aim = { x: (rand() * 2 - 1) * edge, y: (rand() * 2 - 1) * edge };
  // Now and then a pitch meant to be chased: just off the plate, where this pitch ends up when it bends.
  if (!careful && rand() < skill.off * (game.strikes === 2 ? 1.5 : 1)) {
    const [mx, my] = PITCHES[type].move;
    if (my < -0.3) aim.y = -(1.2 + rand() * 0.3);
    else if (Math.abs(mx) > 0.3) aim.x = Math.sign(mx) * (1.2 + rand() * 0.3);
    else aim[rand() < 0.5 ? "x" : "y"] = (rand() < 0.5 ? -1 : 1) * (1.2 + rand() * 0.25);
  }
  return { type, aim, timing: skill.timing[0] + rand() * skill.timing[1] };
}
/** What a batter does with a pitch when nobody is at its controls: a swing { x, y, dt }, or null. */
export function autoSwing(game, pitch) {
  const rand = game.rand;
  const skill = RIVAL[game.human === null ? "normal" : game.level].skill;
  const who = playerOf(batter(game).id);
  const { window } = reachOf(game);
  // The batter reads where the ball will cross, not quite rightly: worse for a ball that bends a lot.
  const blur = ((0.4 - 0.032 * who.marks.contact) / skill) * (0.8 + 0.5 * Math.hypot(...pitch.move)) * (pitch.nice ? 1.12 : 1) * (pitch.hung ? 0.7 : 1);
  const seen = { x: pitch.end.x + bell(rand) * blur, y: pitch.end.y + bell(rand) * blur };
  const reach = game.strikes === 2 ? 1.3 : 1.05; // with two strikes anything close gets a swing
  if (Math.abs(seen.x) > reach || Math.abs(seen.y) > reach) return null;
  if (game.balls === 3 && game.strikes === 0 && rand() < 0.7) return null;
  // Timing is thrown off by a change of speed, and helped by seeing the same pitch twice.
  const changed = game.last ? Math.abs(pitch.speed - game.last.speed) / game.last.speed : 0;
  const rhythm = changed > 0.1 ? 1.3 : game.last?.type === pitch.type ? 0.88 : 1;
  const dt = bell(rand) * window * ((0.6 - 0.05 * who.marks.contact) / skill) * rhythm;
  return { x: seen.x, y: seen.y, dt };
}
