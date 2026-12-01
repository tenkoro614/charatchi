import test from "node:test";
import assert from "node:assert/strict";
import { FIELD, LEVELS, createWorld, step, difficulty, pawsOf } from "../public/games/teaser.js";
import { validatePlay } from "../server/sim.mjs";
import { describeGame } from "../server/context.mjs";
import { GAMES } from "../server/rules.mjs";

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Plays one game; `player(world, dt, events, random)` returns where the hand goes. Returns the world and every event. */
function playGame(player, seed = 1, level = "hard") {
  const random = rng(seed);
  const world = createWorld(level);
  const all = [];
  let events = [];
  while (!world.over) {
    events = step(world, 1 / 60, player(world, 1 / 60, events, random), random);
    for (const event of events) all.push({ ...event, at: world.time });
  }
  return { world, events: all };
}

const still = () => FIELD.w / 2;

const far = (world) => (world.pet.x < FIELD.w / 2 ? FIELD.w - FIELD.margin : FIELD.margin);

/** A plain player: `delay()` seconds after the warning they pull the teaser across to the far wall, and wait there. */
function dodger(delay) {
  let x = FIELD.w / 2;
  let goal = x;
  let due = null;
  return (world, dt, events, random) => {
    if (events.some((e) => e.type === "crouch")) due = world.time + delay(random);
    if (due !== null && world.time >= due) {
      goal = far(world);
      due = null;
    }
    x += Math.sign(goal - x) * Math.min(Math.abs(goal - x), 700 * dt);
    return x;
  };
}
const quick = () => dodger(() => 0.2);
const steady = () => dodger(() => 0.35);
const human = () => dodger((random) => 0.15 + 0.3 * random()); // sometimes early, sometimes late

/** A player who fakes: just before the jump they start one way, then whip back the other. */
function faker() {
  let x = FIELD.w / 2;
  let goal = x;
  let armed = false;
  let back = null;
  return (world, dt, events) => {
    if (events.some((e) => e.type === "crouch")) armed = true;
    if (armed && world.pet.state === "crouch" && world.pet.timer <= 0.3) {
      goal = far(world);
      back = { at: world.time + 0.25, goal: goal > FIELD.w / 2 ? FIELD.margin + 40 : FIELD.w - FIELD.margin - 40 };
      armed = false;
    }
    if (back && world.time >= back.at) {
      goal = back.goal;
      back = null;
    }
    x += Math.sign(goal - x) * Math.min(Math.abs(goal - x), 900 * dt);
    return x;
  };
}

const winRate = (make, level = "hard", games = 150) =>
  Array.from({ length: games }, (_, i) => playGame(make(), i + 1, level).world).filter((w) => !w.caught).length / games;

test("a teaser held still is caught at the first pounce, and the pet always warns before it jumps", () => {
  const { world, events } = playGame(still);
  assert.equal(world.caught, true);
  assert.equal(world.dodged, 0);
  assert.ok(world.time < 4, `caught after ${world.time} s`);
  assert.deepEqual(events.map((e) => e.type), ["crouch", "pounce", "caught"]);
  const warning = events[1].at - events[0].at;
  assert.ok(Math.abs(warning - difficulty(events[0].at / FIELD.duration).crouch) < 0.03, `it wiggled for ${warning} s`);
  assert.ok(warning > 0.6, "long enough to react to at the start");
  for (const level of LEVELS) {
    const game = playGame(still, 3, level);
    assert.equal(game.world.caught, true, level);
    assert.ok(game.world.time < 5, `${level}: caught after ${game.world.time} s`);
  }
});

test("the world keeps its shape: the tip stays on its stalk, everything stays in the room, and time stops at the end", () => {
  const wild = (world) => FIELD.w / 2 + Math.sin(world.time * 9) * 400; // far past both walls
  const random = rng(7);
  const world = createWorld();
  while (!world.over) {
    step(world, 1 / 30, wild(world), random);
    assert.ok(world.hand >= FIELD.margin && world.hand <= FIELD.w - FIELD.margin);
    assert.ok(Math.abs(Math.hypot(world.tip.x - world.hand, world.tip.y - FIELD.handY) - FIELD.stalk) < 1e-6);
    assert.ok(world.tip.x >= 14 - 1e-9 && world.tip.x <= FIELD.w - 14 + 1e-9, `the tip left the room at x = ${world.tip.x}`);
    assert.ok(world.tip.y > FIELD.handY, "the tip never swings above the hand's height at a wall or anywhere else");
    assert.ok(world.pet.x >= 36 && world.pet.x <= FIELD.w - 36 && world.pet.up >= 0);
    assert.ok(pawsOf(world).y > 60, "it never jumps through the ceiling");
  }
  assert.ok(world.time <= FIELD.duration + 1 / 60);
  assert.deepEqual(step(world, 1, 0, random), [], "nothing happens after the end");

  // The same players and the same luck give the same game.
  const a = playGame(human(), 5);
  const b = playGame(human(), 5);
  assert.deepEqual(a.events, b.events);
});

test("lasting the whole time wins, and every miss counts as a dodge", () => {
  const won = Array.from({ length: 40 }, (_, i) => playGame(steady(), i + 1)).find((game) => !game.world.caught);
  assert.ok(won, "a careful player can win");
  assert.equal(won.events.at(-1).type, "timeup");
  assert.equal(won.world.dodged, won.events.filter((e) => e.type === "miss").length);
  assert.ok(won.world.dodged >= 5);
  assert.ok(!won.events.some((e) => e.type === "caught"));
});

test("three levels: easy forgives, hard wants good timing, super hard is only beaten by a fake", () => {
  assert.deepEqual(LEVELS, ["easy", "hard", "super"]);
  // Easy: anyone who pulls the teaser away after the warning gets away, however early or late.
  for (const player of [quick, steady, human]) assert.ok(winRate(player, "easy") > 0.9);
  // Hard: it re-aims as it jumps, so pulling away too early and waiting is punished; good timing still wins.
  const hard = { quick: winRate(quick, "hard"), steady: winRate(steady, "hard"), human: winRate(human, "hard") };
  assert.ok(hard.quick < 0.2, `too early wins ${hard.quick} on hard`);
  assert.ok(hard.steady > 0.8, `well timed wins ${hard.steady} on hard`);
  assert.ok(hard.human > 0.02 && hard.human < 0.9, `an ordinary player wins ${hard.human} on hard`);
  // Super hard: plain dodging never works; a fake one way and back sometimes does.
  const top = { steady: winRate(steady, "super"), human: winRate(human, "super"), faker: winRate(faker, "super") };
  assert.ok(top.steady < 0.1 && top.human < 0.1, `plain dodging wins ${top.steady} / ${top.human} on super hard`);
  assert.ok(top.faker > 0.15 && top.faker < 0.8, `a fake wins ${top.faker} on super hard`);
  assert.equal(winRate(() => still, "easy", 20), 0, "holding still loses on every level");

  // Each level gets harder as the time runs down, and each is harder than the one before.
  for (const level of LEVELS) {
    const early = difficulty(0, level);
    const late = difficulty(1, level);
    assert.ok(late.crouch < early.crouch && late.crouch >= 0.35, `${level}: the warning shortens but never vanishes`);
    assert.ok(late.walk > early.walk && late.rest < early.rest && late.lead > early.lead && late.reach > early.reach, level);
  }
  for (const [easier, harder] of [["easy", "hard"], ["hard", "super"]]) {
    const a = difficulty(0.5, easier);
    const b = difficulty(0.5, harder);
    assert.ok(b.crouch < a.crouch && b.walk > a.walk && b.rest < a.rest && b.track > a.track && b.grab > a.grab && b.first < a.first, `${harder} is harder than ${easier}`);
  }
  assert.deepEqual(difficulty(0.3, "nonsense"), difficulty(0.3, "hard"));
  assert.equal(createWorld("nonsense").level, "hard");
});

test("the result is checked by the server and told to the diary", () => {
  assert.ok(GAMES.includes("nekojarashi"));
  assert.deepEqual(validatePlay("nekojarashi", { level: "hard", dodged: 0, caught: true, time: 2 }), { gain: 12, summary: { level: "hard", dodged: 0, won: false } });
  // Getting away is worth more the harder the level; being caught is worth the same on all of them.
  const win = (level) => validatePlay("nekojarashi", { level, dodged: 9, caught: false, time: 30 }).gain;
  assert.deepEqual([win("easy"), win("hard"), win("super")], [25, 29, 35]);
  for (const level of ["easy", "hard", "super"]) assert.equal(validatePlay("nekojarashi", { level, dodged: 5, caught: true, time: 14 }).gain, 17);
  assert.equal(validatePlay("nekojarashi", { level: "easy", dodged: 40, caught: false, time: 30 }).gain, 35, "capped");
  for (const bad of [
    { dodged: 3, caught: true, time: 3 }, // no level
    { level: "impossible", dodged: 3, caught: true, time: 3 },
    { level: "hard", dodged: -1, caught: true, time: 3 },
    { level: "hard", dodged: 100, caught: true, time: 3 },
    { level: "hard", dodged: 3, caught: "no", time: 30 },
    { level: "hard", dodged: 3, caught: false, time: 12 }, // not caught means it lasted the whole time
    { level: "hard", dodged: 3, caught: true, time: 31 },
    { level: "hard", dodged: 1.5, caught: true, time: 3 },
    {},
  ]) assert.throws(() => validatePlay("nekojarashi", bad), { code: "invalid" }, JSON.stringify(bad));
  assert.match(describeGame({ game: "nekojarashi", level: "super", won: false, dodged: 4 }).game, /on super hard$/);
  assert.match(describeGame({ game: "nekojarashi", won: false, dodged: 4 }).result, /I caught it/);
  assert.equal(describeGame({ game: "nekojarashi", won: true, dodged: 11 }).timesIMissed, 11);
});
