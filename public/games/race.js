// The rules of もちもちレース (four little mochi racing round a track on flying cushions), with no drawing.
// A cushion flies forward by itself. Its rider steers, and holds one button to brake and gather a charge (the
// cushion turns sharply meanwhile), then lets go to dash. The track has dash arrows, jump ramps and sticky mochi
// puddles; off the road a cushion is slow. Three laps; the first rider (the player) finishing ends the race.
// The page draws this world; the tests (and the pet, who rides a rival cushion) play it through the same inputs
// a player has: { x: -1..1 (steer), c: charge held or not }.
import { FIGHTERS } from "./fight.js";

export const RACE = Object.freeze({ laps: 3, riders: 4, half: 40, rough: 34, count: 3, limit: 240 });
const STEP = 1 / 60;
const DS = 8; // the track is a ring of points about this far apart
const TOP = 130; // a cushion's cruising speed, in track units a second
const ACCEL = 95;
const DRAG = 52; // how fast a dash fades back to cruising speed
const BRAKE = 170;
const CRAWL = 0.55; // charging slows a cushion to this share of its speed
const TURN = 1.3; // radians a second at full steer
const DRIFT = 1.9; // charging turns this much more sharply
const CHARGE_TIME = 0.8;
const DASH = 0.52; // a full charge dashes this far above cruising speed
const OFF = 0.55; // the share of speed kept off the road...
const STUCK = 0.5; // ...and in a sticky puddle
const GRAVITY = 420;
const BODY = 10; // a rider's radius
const SLACK = 3; // how much of a bend a pilot will dash into: the width of the road forgives a lot
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const N = (ja, en) => ({ ja, en });
/** An angle brought into -π..π. */
const wrap = (a) => a - Math.round(a / (2 * Math.PI)) * 2 * Math.PI;

// ------------------------------------------------------------------ the riders

// Each mochi rides differently: three marks out of five, nine in all.
const MARKS = {
  mochi: [3, 3, 3], rocket: [5, 1, 3], peacock: [2, 5, 2], pizza: [3, 2, 4], carnival: [2, 4, 3],
  panda: [4, 2, 3], cuckoo: [2, 2, 5], pinata: [3, 4, 2], pyramid: [4, 3, 2], balloon: [1, 5, 3],
};
/** How a mochi rides: { marks: { speed, turn, dash } out of five, and what they do to the cushion }. */
export function rideOf(id) {
  const [speed, turn, dash] = MARKS[id] ?? MARKS.mochi;
  return { marks: { speed, turn, dash }, top: 0.986 + 0.007 * (speed - 1), turn: 0.93 + 0.035 * (turn - 1), dash: 0.84 + 0.08 * (dash - 1) };
}

// ------------------------------------------------------------------ the courses

// `points` is the middle of the road, joined into a smooth ring in this order. `pads` (dash arrows), `ramps`
// and `sticky` (puddles) sit at a share of the lap (`at`), `side` units left (-) or right (+) of the middle.
export const COURSES = Object.freeze([
  {
    id: "meadow",
    name: N("よもぎ はらっぱ", "Yomogi Meadow"),
    points: [[325, 125], [559, 104], [858, 195], [936, 442], [793, 624], [546, 559], [338, 624], [156, 507], [117, 299], [208, 143]],
    pads: [{ at: 0.03, side: 0 }, { at: 0.36, side: -12 }, { at: 0.52, side: 10 }, { at: 0.8, side: 0 }],
    ramps: [{ at: 0.13 }],
    sticky: [{ at: 0.26, side: 14 }, { at: 0.42, side: -12 }, { at: 0.6, side: 8 }, { at: 0.88, side: -14 }],
  },
  {
    id: "dunes",
    name: N("きなこ さばく", "Kinako Dunes"),
    points: [[264, 129], [460, 103], [782, 150], [862, 368], [793, 564], [650, 546], [581, 402], [460, 316], [339, 402], [270, 546], [138, 564], [69, 368], [138, 150]],
    pads: [{ at: 0.02, side: 0 }, { at: 0.25, side: 10 }, { at: 0.51, side: -10 }, { at: 0.87, side: 0 }],
    ramps: [{ at: 0.09 }, { at: 0.3 }],
    sticky: [{ at: 0.05, side: -14 }, { at: 0.16, side: 14 }, { at: 0.35, side: -12 }, { at: 0.64, side: 12 }, { at: 0.83, side: 10 }],
  },
  {
    id: "night",
    name: N("さくら ナイト", "Sakura Night"),
    points: [[357, 506], [242, 506], [144, 506], [98, 487], [79, 441], [79, 315], [79, 158], [98, 111], [144, 92], [190, 111], [209, 157], [209, 252], [228, 298], [274, 317], [320, 298], [339, 252], [339, 158], [358, 111], [404, 92], [546, 92], [682, 92], [734, 114], [756, 166], [756, 304], [756, 441], [737, 487], [691, 506], [645, 487], [626, 441], [626, 315], [607, 269], [561, 250], [515, 269], [496, 315], [496, 441], [477, 487], [430, 506]],
    pads: [{ at: 0.02, side: 0 }, { at: 0.13, side: -10 }, { at: 0.48, side: 10 }, { at: 0.62, side: 0 }, { at: 0.9, side: -10 }],
    ramps: [{ at: 0.15 }, { at: 0.64 }],
    sticky: [{ at: 0.05, side: 12 }, { at: 0.3, side: -12 }, { at: 0.41, side: 12 }, { at: 0.53, side: 10 }, { at: 0.79, side: -12 }, { at: 0.97, side: 10 }],
  },
]);
export const COURSE_IDS = Object.freeze(COURSES.map((course) => course.id));

/** A course made ready to race on: the ring of points, each with its direction, bend, and what lies on it. */
function build(course) {
  // A smooth ring through the points (a Catmull-Rom curve), then points an even distance apart along it.
  const fine = [];
  const count = course.points.length;
  for (let i = 0; i < count; i++) {
    const [p0, p1, p2, p3] = [-1, 0, 1, 2].map((d) => course.points[(i + d + count) % count]);
    for (let k = 0; k < 48; k++) {
      const t = k / 48;
      const at = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      fine.push([at(p0[0], p1[0], p2[0], p3[0]), at(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  const far = [0];
  for (let i = 0; i < fine.length; i++) {
    const [a, b] = [fine[i], fine[(i + 1) % fine.length]];
    far.push(far[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const length = far[fine.length];
  const n = Math.round(length / DS);
  const ds = length / n;
  const x = new Float64Array(n), y = new Float64Array(n), tx = new Float64Array(n), ty = new Float64Array(n), angle = new Float64Array(n), bend = new Float64Array(n);
  for (let i = 0, j = 0; i < n; i++) {
    const want = i * ds;
    while (far[j + 1] < want) j += 1;
    const share = (want - far[j]) / (far[j + 1] - far[j]);
    const [a, b] = [fine[j], fine[(j + 1) % fine.length]];
    x[i] = a[0] + (b[0] - a[0]) * share;
    y[i] = a[1] + (b[1] - a[1]) * share;
  }
  for (let i = 0; i < n; i++) {
    const [before, after] = [(i - 1 + n) % n, (i + 1) % n];
    const dx = x[after] - x[before], dy = y[after] - y[before];
    const d = Math.hypot(dx, dy);
    tx[i] = dx / d;
    ty[i] = dy / d;
    angle[i] = Math.atan2(dy, dx);
  }
  // The bend at a point: how much the road turns per unit travelled (+ is a turn to the right of the screen's y-down plane).
  for (let i = 0; i < n; i++) bend[i] = wrap(angle[(i + 1) % n] - angle[(i - 1 + n) % n]) / (2 * ds);
  const spot = ({ at, side = 0 }) => {
    const i = Math.round(at * n) % n;
    return { i, side, x: x[i] - ty[i] * side, y: y[i] + tx[i] * side };
  };
  return {
    id: course.id, name: course.name, n, ds, length, x, y, tx, ty, angle, bend,
    pads: course.pads.map(spot), ramps: course.ramps.map(spot), sticky: course.sticky.map(spot),
  };
}
const built = new Map();
/** The track of a course, by its id (the first course if there is no such one). */
export function trackOf(id) {
  const course = COURSES.find((c) => c.id === id) ?? COURSES[0];
  if (!built.has(course.id)) built.set(course.id, build(course));
  return built.get(course.id);
}

// ------------------------------------------------------------------ the world

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The start: two rows of two behind the line. The player (0) and the pet (1) share the back row, with a clear
// road ahead of them between the two in front.
const GRID = [[-40, -11], [-40, 11], [-16, -28], [-16, 28]];

/** A race about to start. `riders` are fighter ids: the player's first, then the pet's, then the rest of the pack. */
export function createWorld({ course = COURSE_IDS[0], riders = FIGHTERS.slice(0, RACE.riders), seed = 1 } = {}) {
  const track = trackOf(course);
  const world = {
    course: track.id, track, phase: "ready", clock: 0, time: 0, over: false, finished: 0, acc: 0, random: rng(seed), bumped: 0,
    riders: riders.slice(0, RACE.riders).map((kit, who) => {
      const [back, side] = GRID[who];
      const steps = Math.round(back / track.ds);
      const i = (steps + track.n) % track.n;
      return {
        who, kit, ride: rideOf(kit), x: track.x[i] - track.ty[i] * side, y: track.y[i] + track.tx[i] * side, a: track.angle[i], v: 0, z: 0, vz: 0,
        steer: 0, charge: 0, charging: false, dash: 0, off: false, stuck: 0, padWait: 0, bx: 0, by: 0,
        near: i, total: steps, side, progress: steps / track.n, lap: 0, done: false, time: null, place: null,
      };
    }),
  };
  return world;
}

/** The riders in race order: those who finished first, then whoever is furthest round. */
export function standings(world) {
  return [...world.riders].sort((a, b) => (a.done || b.done ? (a.place ?? 9) - (b.place ?? 9) : b.progress - a.progress)).map((r) => r.who);
}

/** Where a rider is on the track: the nearest point of the ring (looked for near the last one), and how far round. */
function locate(track, r) {
  const { n } = track;
  let best = r.near, least = Infinity;
  for (let d = -4; d <= 10; d++) {
    const i = (r.near + d + n) % n;
    const dist = (r.x - track.x[i]) ** 2 + (r.y - track.y[i]) ** 2;
    if (dist < least) {
      least = dist;
      best = i;
    }
  }
  r.total += ((best - r.near + n + (n >> 1)) % n) - (n >> 1);
  r.near = best;
  const dx = r.x - track.x[best], dy = r.y - track.y[best];
  r.side = -dx * track.ty[best] + dy * track.tx[best];
  r.progress = (r.total + (dx * track.tx[best] + dy * track.ty[best]) / track.ds) / n;
}

function drive(world, r, held, events) {
  const { track } = world;
  const ride = r.ride;
  const air = r.z > 0;
  const racing = world.phase === "race";
  r.steer += (clamp(Number(held.x) || 0, -1, 1) - r.steer) * 0.2;

  // The charge: held on the ground it brakes and builds; let go, it dashes.
  if (held.c && !air && !r.done) {
    r.charging = true;
    r.charge = Math.min(1, r.charge + (STEP / CHARGE_TIME) * ride.dash);
  } else if (r.charging) {
    r.charging = false;
    if (r.charge >= 0.3 && racing) {
      r.v = Math.max(r.v, TOP * ride.top * (1 + DASH * r.charge * ride.dash));
      r.dash = 0.4 + 0.8 * r.charge;
      events.push({ type: "dash", who: r.who, power: r.charge });
    }
    r.charge = 0;
  }
  if (!racing) return;

  let top = TOP * ride.top * clamp(held.pace ?? 1, 0.8, 1.04);
  if (!air && r.off) top *= OFF;
  if (!air && r.stuck > 0) top *= STUCK;
  if (r.done) top *= 0.6; // past the line, a cushion eases off
  if (r.charging) r.v = Math.max(Math.min(r.v, top * CRAWL), r.v - BRAKE * STEP);
  else if (r.v < top) r.v = Math.min(top, r.v + ACCEL * STEP);
  else r.v = Math.max(top, r.v - DRAG * STEP * (air ? 0.4 : r.off || r.stuck > 0 ? 4 : 1));

  const fast = Math.max(0, r.v / (TOP * ride.top) - 1);
  r.a = wrap(r.a + r.steer * TURN * ride.turn * (r.charging ? DRIFT : 1) * (air ? 0.4 : 1) / (1 + fast * 0.8) * STEP);
  r.x += (Math.cos(r.a) * r.v + r.bx) * STEP;
  r.y += (Math.sin(r.a) * r.v + r.by) * STEP;
  r.bx *= 0.9;
  r.by *= 0.9;
  if (air) {
    r.z += r.vz * STEP;
    r.vz -= GRAVITY * STEP;
    if (r.z <= 0) {
      r.z = 0;
      r.vz = 0;
      events.push({ type: "land", who: r.who });
    }
  }
  r.dash = Math.max(0, r.dash - STEP);
  r.stuck = Math.max(0, r.stuck - STEP);
  r.padWait = Math.max(0, r.padWait - STEP);

  const before = r.total;
  locate(track, r);
  // The edge of the world: a little way off the road, a cushion is turned back.
  const limit = RACE.half + RACE.rough;
  if (Math.abs(r.side) > limit) {
    const over = Math.abs(r.side) - limit;
    const way = Math.sign(r.side);
    r.x += track.ty[r.near] * over * way;
    r.y -= track.tx[r.near] * over * way;
    r.side = limit * way;
    r.a = wrap(r.a + clamp(wrap(track.angle[r.near] - r.a), -0.06, 0.06));
    r.v = Math.min(r.v, TOP * 0.7);
  }
  r.off = Math.abs(r.side) > RACE.half;

  if (r.z === 0) {
    for (const pad of track.pads) {
      if (r.padWait <= 0 && (r.x - pad.x) ** 2 + (r.y - pad.y) ** 2 < 17 ** 2) {
        r.v = Math.max(r.v, TOP * ride.top * 1.42);
        r.dash = Math.max(r.dash, 0.9);
        r.padWait = 0.7;
        events.push({ type: "pad", who: r.who });
      }
    }
    for (const ramp of track.ramps) {
      // A ramp lies right across the road: riding over its line throws a cushion into the air.
      const gone = ((r.total - ramp.i) % track.n + track.n) % track.n;
      if (gone < r.total - before && gone >= 0 && !r.off) {
        r.z = 0.01;
        r.vz = 150;
        r.v = Math.max(r.v, TOP * ride.top * 1.12);
        events.push({ type: "jump", who: r.who });
      }
    }
    for (const blob of track.sticky) {
      if (r.stuck <= 0 && r.z === 0 && (r.x - blob.x) ** 2 + (r.y - blob.y) ** 2 < 16 ** 2) {
        r.stuck = 0.8;
        r.v *= 0.6;
        events.push({ type: "sticky", who: r.who });
      }
    }
  }

  const lap = Math.floor(r.progress);
  if (lap > r.lap && !r.done) {
    r.lap = lap;
    if (lap >= RACE.laps) {
      r.done = true;
      r.time = world.time;
      r.place = ++world.finished;
      events.push({ type: "finish", who: r.who, place: r.place, time: r.time });
    } else events.push({ type: "lap", who: r.who, lap: lap + 1, last: lap + 1 === RACE.laps });
  }
}

function tick(world, inputs, events) {
  world.clock += STEP;
  if (world.phase === "ready") {
    const left = RACE.count - world.clock;
    const was = left + STEP;
    if (Math.ceil(left) !== Math.ceil(was) && left > 0) events.push({ type: "count", n: Math.ceil(left) });
    if (world.clock === STEP) events.push({ type: "count", n: RACE.count });
    if (left <= 0) {
      world.phase = "race";
      events.push({ type: "go" });
    }
  } else world.time += STEP;
  for (const r of world.riders) drive(world, r, inputs[r.who] ?? {}, events);
  if (world.phase !== "race") return;

  // Cushions bump off each other.
  world.bumped = Math.max(0, world.bumped - STEP);
  for (const a of world.riders) {
    for (const b of world.riders) {
      if (b.who <= a.who || Math.abs(a.z - b.z) > 12) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d >= BODY * 2) continue;
      const push = (BODY * 2 - d) / 2;
      const [nx, ny] = [dx / d, dy / d];
      a.x -= nx * push;
      a.y -= ny * push;
      b.x += nx * push;
      b.y += ny * push;
      a.bx -= nx * 26;
      a.by -= ny * 26;
      b.bx += nx * 26;
      b.by += ny * 26;
      if (world.bumped <= 0) {
        world.bumped = 0.35;
        events.push({ type: "bump", who: a.who, other: b.who });
      }
    }
  }

  // The race ends when the player crosses the line (the rest are placed as they stand), or takes far too long.
  if (world.riders[0].done || world.time >= RACE.limit) {
    for (const who of standings(world)) {
      const r = world.riders[who];
      if (!r.done) r.place = ++world.finished;
    }
    world.phase = "over";
    world.over = true;
    events.push({ type: "over" });
  }
}

/** Moves the world on by `dt` seconds with what each rider holds. Returns what happened, in order. */
export function step(world, dt, inputs = []) {
  const events = [];
  if (world.over) return events;
  world.acc += Math.min(dt, 0.25);
  while (world.acc >= STEP && !world.over) {
    world.acc -= STEP;
    tick(world, inputs, events);
  }
  return events;
}

// ------------------------------------------------------------------ a rider at the controls
//
// The pet (and the rest of the pack) ride through the same inputs as the player. How well depends on the level:
// how hard it pushes its cushion, whether it charges through sharp bends, how well it aims for dash arrows and
// round sticky puddles, how much it wobbles, and whether it has a charge ready at the start.

const SKILL = {
  easy: { pace: 0.85, band: 0.05, drift: 0, aim: 0.2, avoid: 0.25, wobble: 0.3, line: 0, start: 0 },
  normal: { pace: 0.96, band: 0.04, drift: 0.9, aim: 0.85, avoid: 0.85, wobble: 0.08, line: 0.7, start: 0.85 },
  hard: { pace: 1, band: 0.03, drift: 1, aim: 1, avoid: 1, wobble: 0.03, line: 1, start: 1 },
};
export const LEVELS = Object.freeze(Object.keys(SKILL));

/** What a pilot remembers between moments. `slower` takes a little off its pace (the pack rides behind the pet). */
export function createPilot(level = "normal", seed = 7, { slower = 0 } = {}) {
  const random = rng(seed);
  return { level: SKILL[level] ? level : "normal", random, slower, lane: (random() - 0.5) * 24, laneUntil: 0, hold: false, rest: 0, seen: new Map(), wobble: 0, wobbleUntil: 0, launch: random() };
}

/** What the pilot holds this moment for rider `i`. Call it once per step of the world. */
export function pilot(world, i, mind, dt) {
  const { track } = world;
  const { n, ds } = track;
  const me = world.riders[i];
  const skill = SKILL[mind.level];
  const r = mind.random;
  const out = { x: 0, c: false, pace: skill.pace - mind.slower };
  // Once per thing on the road, the pilot decides whether it has noticed it.
  const notices = (key, chance) => {
    if (!mind.seen.has(key)) mind.seen.set(key, r() < chance);
    return mind.seen.get(key);
  };
  const ahead = (thing) => ((thing.i - me.near) % n + n) % n; // points of the ring until a thing comes up

  if (world.phase === "ready") {
    // A charge held through the last of the count is a flying start.
    out.c = mind.launch < skill.start && world.clock > RACE.count - 1.1;
    return out;
  }
  if (world.phase !== "race") return out;
  if (me.done) {
    out.x = clamp(wrap(track.angle[(me.near + 4) % n] - me.a) * 2, -1, 1);
    return out;
  }
  // Riders behind the player push a little harder, and those ahead ease off: the race stays a race.
  if (i !== 0) out.pace += skill.band * clamp(((world.riders[0].progress - me.progress) * track.length) / 260, -1, 1);

  // Where on the road to ride: its own lane, the inside of a bend, over a dash arrow, round a puddle.
  const lap = Math.floor(me.total / n);
  if (world.time >= mind.laneUntil) {
    mind.lane = (r() - 0.5) * 30;
    mind.laneUntil = world.time + 1.5 + r() * 2.5;
  }
  let lane = mind.lane;
  const reach = Math.round((30 + me.v * 0.32) / ds);
  let sharp = 0;
  for (let k = 1; k <= Math.round((me.v * 0.55) / ds) + 2; k++) {
    const bend = track.bend[(me.near + k) % n];
    if (Math.abs(bend) > Math.abs(sharp)) sharp = bend;
  }
  lane += Math.sign(sharp) * Math.min(1, Math.abs(sharp) * 90) * skill.line * 22;
  for (const pad of track.pads) {
    const gap = ahead(pad);
    if (gap < 26 && notices(`p${pad.i}:${lap}`, skill.aim)) lane = pad.side;
  }
  for (const blob of track.sticky) {
    const gap = ahead(blob);
    if (gap < 22 && Math.abs(blob.side - lane) < 24 && notices(`s${blob.i}:${lap}`, skill.avoid)) lane = blob.side + (blob.side > lane || (blob.side === lane && blob.side <= 0) ? -27 : 27);
  }
  lane = clamp(lane, -RACE.half + 9, RACE.half - 9);
  const j = (me.near + reach) % n;
  const aimX = track.x[j] - track.ty[j] * lane, aimY = track.y[j] + track.tx[j] * lane;
  const turn = wrap(Math.atan2(aimY - me.y, aimX - me.x) - me.a);
  if (world.time >= mind.wobbleUntil) {
    mind.wobble = (r() - 0.5) * 2 * skill.wobble;
    mind.wobbleUntil = world.time + 0.25 + r() * 0.5;
  }
  out.x = clamp(turn * 2.4 + mind.wobble, -1, 1);

  // A bend too sharp for this speed: charge through it, and dash out once the road ahead can take the dash.
  mind.rest = Math.max(0, mind.rest - dt);
  const can = TURN * me.ride.turn;
  const need = Math.abs(sharp) * me.v; // the turning the road asks for, radians a second
  if (!mind.hold && mind.rest <= 0 && me.z === 0 && need > can * 0.92) {
    if (notices(`c${Math.floor(me.near / 12)}:${lap}`, skill.drift)) mind.hold = { goal: clamp((need / can - 0.9) * 2.2, 0.45, 1) };
    else mind.rest = 0.6;
  }
  if (mind.hold) {
    out.c = true;
    const dash = TOP * me.ride.top * (1 + DASH * me.charge * me.ride.dash);
    let bend = 0;
    for (let k = 1; k <= Math.round((dash * 0.6) / ds); k++) bend = Math.max(bend, Math.abs(track.bend[(me.near + k) % n]));
    const fits = bend * dash < (can / (1 + (dash / (TOP * me.ride.top) - 1) * 0.8)) * SLACK;
    if (me.charge >= mind.hold.goal && Math.abs(turn) < 0.5 && fits) {
      out.c = false;
      mind.hold = false;
      mind.rest = 0.5;
    }
  } else if (me.charging) out.c = world.time < 0.05 + mind.launch * 0.2; // the flying start: let go just after the count
  if (mind.seen.size > 80) for (const key of [...mind.seen.keys()].slice(0, 40)) mind.seen.delete(key);
  return out;
}
