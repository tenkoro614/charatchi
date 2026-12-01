// The rules of ねこじゃらし (the cat-teaser game), with no drawing: a hand that slides along the top, a fluffy tip
// swinging under it on a springy stalk, and a pet on the floor that stalks the tip, crouches, and pounces.
// If the pet's paws reach the tip, the player loses; lasting the whole time wins. The page draws this world and
// the tests play it with pretend players, so the difficulty is tuned by numbers rather than by feel alone.

export const FIELD = Object.freeze({
  w: 360,
  h: 480,
  ground: 440, // where the pet's feet are
  handY: 58, // the hand only moves sideways
  stalk: 158, // length from hand to tip
  margin: 34, // how close the hand may come to the walls
  paws: 76, // how far above its feet the pet catches
  duration: 30,
});

const GRAVITY = 2300; // on the tip: a swing takes about 1.6 s
const STEP = 1 / 120;
const WALL = 14; // how close the tip may come to the side walls
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

// Three ways to play. Each number pair is [at the start, change by the end of the time].
// easy: move the teaser away any time after the warning and it misses.
// hard: it re-aims as it leaves the floor, so moving too early (and then waiting) gets you caught.
// super: it jumps for where the tip is heading, further and twice in a row: only a fake one way and back beats it.
const LEVEL = {
  easy: { walk: [100, 60], crouch: [1.0, -0.25], rest: [1.25, -0.35], lead: [0, 0.2], track: 0.2, reach: [200, 20], grab: 22, first: 2.2, leap: 420, again: 0 },
  hard: { walk: [120, 110], crouch: [0.85, -0.3], rest: [1.0, -0.4], lead: [0.05, 0.4], track: 0.65, reach: [205, 25], grab: 25, first: 1.8, leap: 480, again: 0 },
  super: { walk: [150, 130], crouch: [0.62, -0.24], rest: [0.6, -0.3], lead: [0.3, 0.55], track: 1, reach: [215, 25], grab: 28, first: 1.4, leap: 620, again: 0.55 },
};
export const LEVELS = Object.freeze(Object.keys(LEVEL));

/** How hard the pet plays at `p` (0 at the start, 1 at the end of the time) on a level. */
export function difficulty(p, level = "hard") {
  const set = LEVEL[level] ?? LEVEL.hard;
  const at = ([from, change]) => from + change * p;
  return {
    walk: at(set.walk), // px/s while stalking
    crouch: at(set.crouch), // seconds of wiggling before a pounce: the player's warning
    rest: at(set.rest), // seconds between landing and the next crouch
    lead: at(set.lead), // how much it aims at where the tip is going rather than where it is
    track: set.track, // 0: it jumps for where the tip was when it began to wiggle; 1: for where the tip is as it leaves the floor
    reach: at(set.reach), // how high its paws can get
    grab: set.grab, // how near its paws must come to the tip
    leap: set.leap, // its fastest sideways speed in the air, px/s
    again: set.again, // how often a miss is followed at once by a second, quicker pounce
    first: set.first, // seconds before the very first crouch, so a new player sees what the pet is up to
  };
}

export function createWorld(level = "hard") {
  const x = FIELD.w / 2;
  return {
    level: LEVEL[level] ? level : "hard",
    time: 0,
    hand: x,
    tip: { x, y: FIELD.handY + FIELD.stalk, px: x, py: FIELD.handY + FIELD.stalk },
    // The pet: x on the floor, `up` above it; state is stalk → crouch → pounce → land → stalk.
    pet: { x, up: 0, vx: 0, vy: 0, pull: 0, mark: null, state: "stalk", timer: difficulty(0, level).first, facing: 1 },
    dodged: 0,
    caught: false,
    over: false,
  };
}

/** Where the pet's paws are. */
export const pawsOf = (world) => ({ x: world.pet.x, y: FIELD.ground - world.pet.up - FIELD.paws });

/** The tip's speed in px/s. */
export const tipSpeed = (world, dt = STEP) => ({ x: (world.tip.x - world.tip.px) / dt, y: (world.tip.y - world.tip.py) / dt });

function swing(world, hand) {
  const tip = world.tip;
  // A pendulum by position: keep going, fall, then stay one stalk-length from the hand.
  const nx = tip.x + (tip.x - tip.px) * 0.994;
  const ny = tip.y + (tip.y - tip.py) * 0.994 + GRAVITY * STEP * STEP;
  tip.px = tip.x;
  tip.py = tip.y;
  const dx = nx - hand;
  const dy = ny - FIELD.handY;
  const far = Math.hypot(dx, dy) || 1;
  tip.x = hand + (dx / far) * FIELD.stalk;
  tip.y = FIELD.handY + (dy / far) * FIELD.stalk;
  // The walls: the tip stops against them (still one stalk-length from the hand) and drops back.
  const wall = clamp(tip.x, WALL, FIELD.w - WALL);
  if (wall !== tip.x) {
    tip.x = wall;
    tip.y = FIELD.handY + Math.sqrt(Math.max(0, FIELD.stalk ** 2 - (wall - hand) ** 2));
    tip.px = tip.x;
    tip.py = tip.y;
  }
}

function think(world, level, random, events) {
  const { pet, tip } = world;
  const need = FIELD.ground - FIELD.paws - tip.y; // how high the paws must go to touch the tip now
  pet.timer -= STEP;
  if (pet.state === "stalk") {
    const gap = tip.x - pet.x;
    if (Math.abs(gap) > 6) {
      pet.facing = Math.sign(gap);
      pet.x = clamp(pet.x + pet.facing * Math.min(Math.abs(gap), level.walk * STEP), 36, FIELD.w - 36);
    }
    if (pet.timer <= 0 && Math.abs(gap) < 78 && need < level.reach) {
      pet.state = "crouch";
      pet.timer = level.crouch;
      pet.mark = { x: tip.x, y: tip.y };
      events.push({ type: "crouch" });
    }
  } else if (pet.state === "crouch") {
    pet.facing = Math.sign(tip.x - pet.x) || pet.facing;
    if (pet.timer <= 0) {
      // Jump for where the tip will be when the paws get there.
      const flight = 0.3;
      const speed = tipSpeed(world);
      const aim = level.lead * (0.75 + 0.5 * random());
      const tx = clamp(pet.mark.x + (tip.x + speed.x * flight * aim - pet.mark.x) * level.track, 20, FIELD.w - 20);
      const ty = pet.mark.y + (tip.y + speed.y * flight * aim - pet.mark.y) * level.track;
      const height = clamp(FIELD.ground - FIELD.paws - ty, 40, level.reach);
      pet.pull = (2 * height) / flight ** 2;
      pet.vy = (2 * height) / flight;
      pet.vx = clamp((tx - pet.x) / flight, -level.leap, level.leap);
      pet.state = "pounce";
      events.push({ type: "pounce" });
    }
  } else if (pet.state === "pounce") {
    pet.vy -= pet.pull * STEP;
    pet.up += pet.vy * STEP;
    pet.x = clamp(pet.x + pet.vx * STEP, 36, FIELD.w - 36);
    if (pet.vx) pet.facing = Math.sign(pet.vx);
    const paws = pawsOf(world);
    if (Math.hypot(paws.x - tip.x, paws.y - tip.y) < level.grab) {
      world.caught = true;
      world.over = true;
      events.push({ type: "caught" });
    } else if (pet.up <= 0) {
      pet.up = 0;
      pet.vx = 0;
      pet.state = "land";
      pet.timer = 0.32;
      world.dodged += 1;
      events.push({ type: "miss" });
    }
  } else if (pet.timer <= 0) {
    if (random() < level.again) {
      // No rest: straight back down for a second, quicker try.
      pet.state = "crouch";
      pet.timer = level.crouch * 0.55;
      pet.mark = { x: tip.x, y: tip.y };
      events.push({ type: "crouch" });
    } else {
      pet.state = "stalk";
      pet.timer = level.rest * (0.8 + 0.4 * random());
    }
  }
}

/**
 * Moves the world on by `dt` seconds with the hand at `handX`. Returns what happened:
 * { type: "crouch" | "pounce" | "miss" | "caught" | "timeup" }.
 */
export function step(world, dt, handX, random = Math.random) {
  const events = [];
  for (let left = dt; left > 1e-9 && !world.over; left -= STEP) {
    world.hand = clamp(handX, FIELD.margin, FIELD.w - FIELD.margin);
    swing(world, world.hand);
    think(world, difficulty(Math.min(1, world.time / FIELD.duration), world.level), random, events);
    world.time += STEP;
    if (!world.over && world.time >= FIELD.duration) {
      world.over = true;
      events.push({ type: "timeup" });
    }
  }
  return events;
}
