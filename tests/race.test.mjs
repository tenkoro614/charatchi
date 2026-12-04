// もちもちレース: the courses, riding a cushion, the riders at the controls, and the server's check.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { RACE, COURSES, COURSE_IDS, LEVELS, rideOf, trackOf, createWorld, createPilot, pilot, step, standings } from "../public/games/race.js";
import { FIGHTERS } from "../public/games/fight.js";
import { GAMES, RACE_COURSES } from "../server/rules.mjs";
import { validatePlay } from "../server/sim.mjs";
import { describeGame } from "../server/context.mjs";

const FRAME = 1 / 60;
const TOP = 130;
const none = {};

/** Runs the world for `seconds` with what rider 0 holds (or a function of the world), returning everything that happened. */
function run(world, seconds, held = none) {
  const events = [];
  for (let t = 0; t < seconds && !world.over; t += FRAME) events.push(...step(world, FRAME, [typeof held === "function" ? held(world) : held]));
  return events.filter((e) => e.who === undefined || e.who === 0); // the others ride on with nobody at the controls
}
/** A race past its count, the player's cushion up to speed on the first straight. */
function rolling(course = "meadow") {
  const world = createWorld({ course, riders: ["mochi", "rocket", "panda", "pizza"], seed: 4 });
  run(world, RACE.count + 0.02);
  assert.equal(world.phase, "race");
  const r = world.riders[0];
  r.v = TOP;
  return { world, r };
}
/** Puts a rider on point `i` of the ring, `side` units across, facing along the road. */
function put(world, r, i, side = 0) {
  const { track } = world;
  Object.assign(r, { x: track.x[i] - track.ty[i] * side, y: track.y[i] + track.tx[i] * side, a: track.angle[i], near: i, total: i, side });
}
/** Steering that keeps a cushion to the middle of the road. */
const along = (world, extra = {}, lane = -15) => {
  const { track, riders: [r] } = world;
  const turn = track.angle[(r.near + 4) % track.n] - r.a;
  return { x: Math.max(-1, Math.min(1, (turn - Math.round(turn / (2 * Math.PI)) * 2 * Math.PI) * 2 - (r.side - lane) * 0.02)), ...extra };
};
/** A whole race with a pilot on every cushion. */
function race(course, riders, levels, seed) {
  const world = createWorld({ course, riders, seed });
  const minds = levels.map((level, i) => createPilot(level, seed * 13 + i, { slower: i > 1 ? 0.03 : 0 }));
  const seen = [];
  for (let n = 0; !world.over; n++) {
    assert.ok(n < 60 * (RACE.limit + 10), `${course}: a race ends`);
    seen.push(...step(world, FRAME, minds.map((mind, i) => pilot(world, i, mind, FRAME))));
  }
  return { world, seen };
}

test("three courses, each a smooth ring with dash arrows, ramps and puddles on the road", () => {
  assert.equal(COURSES.length, 3);
  assert.deepEqual([...COURSE_IDS], COURSES.map((c) => c.id));
  for (const course of COURSES) {
    assert.ok(course.name.ja && course.name.en, course.id);
    const track = trackOf(course.id);
    assert.ok(track.length > 2000 && track.length < 3200, `${course.id} is ${track.length} long`);
    assert.ok(Math.abs(track.length / track.n - track.ds) < 1e-9 && track.ds > 7 && track.ds < 9);
    // Even steps round the ring, back to where it began, and no bend tighter than the road is wide.
    for (let i = 0; i < track.n; i++) {
      const j = (i + 1) % track.n;
      const gap = Math.hypot(track.x[j] - track.x[i], track.y[j] - track.y[i]);
      assert.ok(Math.abs(gap - track.ds) < 0.6, `${course.id}: points ${i} and ${j} are ${gap} apart`);
      assert.ok(Math.abs(track.bend[i]) < 1 / RACE.half, `${course.id}: the bend at ${i} has radius ${1 / Math.abs(track.bend[i])}`);
    }
    // Two stretches of the road never come close enough to drive from one to the other.
    for (let i = 0; i < track.n; i++) {
      for (let j = i + 30; j < track.n; j++) {
        if (track.n - j + i < 30) continue;
        assert.ok(Math.hypot(track.x[i] - track.x[j], track.y[i] - track.y[j]) > RACE.half * 2 + 20, `${course.id}: ${i} and ${j} are too close`);
      }
    }
    assert.ok(track.pads.length >= 3 && track.ramps.length >= 1 && track.sticky.length >= 3, course.id);
    for (const thing of [...track.pads, ...track.sticky]) assert.ok(Math.abs(thing.side) < RACE.half - 15, `${course.id}: on the road`);
    // The start is on a straight, and nothing lies on the grid.
    for (let i = -6; i <= 6; i++) assert.ok(Math.abs(track.bend[(i + track.n) % track.n]) < 1 / 120, `${course.id}: the start is on a straight`);
    for (const thing of [...track.pads, ...track.ramps, ...track.sticky]) assert.ok(thing.i > 3 && thing.i < track.n - 8, `${course.id}: the grid is clear`);
  }
  assert.equal(trackOf("nowhere").id, COURSE_IDS[0]);
});

test("ten riders, each with nine marks shared between speed, turning and dash", () => {
  for (const id of FIGHTERS) {
    const { marks, top, turn, dash } = rideOf(id);
    assert.equal(marks.speed + marks.turn + marks.dash, 9, id);
    for (const n of Object.values(marks)) assert.ok(Number.isInteger(n) && n >= 1 && n <= 5, id);
    for (const factor of [top, turn, dash]) assert.ok(factor > 0.8 && factor < 1.2, id);
    // The race is seen from behind: every rider has a back view of each pose.
    for (const pose of ["idle", "attack", "hurt", "win"]) assert.ok(fs.existsSync(new URL(`../public/fighters/${id}/back-${pose}.webp`, import.meta.url)), `${id} back-${pose}`);
  }
  assert.deepEqual(rideOf("mochi").marks, { speed: 3, turn: 3, dash: 3 });
  assert.ok(rideOf("rocket").top > rideOf("balloon").top && rideOf("balloon").turn > rideOf("rocket").turn);
});

test("the count: nobody moves until GO, and a charge held through it is a flying start", () => {
  const world = createWorld({ course: "meadow", riders: ["mochi", "rocket", "panda", "pizza"], seed: 1 });
  assert.equal(world.riders.length, RACE.riders);
  const [me, pet] = world.riders;
  assert.ok(me.progress < 0 && Math.abs(me.progress - pet.progress) < 1e-9, "the player and the pet start level, behind the line");
  const from = world.riders.map((r) => [r.x, r.y]);
  const counted = run(world, RACE.count - 0.05, { c: true });
  assert.deepEqual(counted.map((e) => [e.type, e.n]), [["count", 3], ["count", 2], ["count", 1]]);
  assert.deepEqual(world.riders.map((r) => [r.x, r.y]), from);
  assert.equal(world.time, 0);
  assert.equal(me.charge, 1);
  assert.equal(run(world, 0.1, { c: true }).at(-1).type, "go");
  const off = run(world, 0.05);
  assert.deepEqual(off.map((e) => e.type), ["dash"]);
  assert.ok(me.v > TOP * 1.4, `a flying start at ${me.v}`);
  // Without it, a cushion picks up speed by itself.
  assert.ok(pet.v > 0 && pet.v < 20);
  run(world, 1.6);
  assert.ok(Math.abs(pet.v - TOP * rideOf("rocket").top) < 1, `cruising at ${pet.v}`);
});

test("charging brakes and turns sharply; letting go dashes", () => {
  const { world, r } = rolling();
  const turned = (held) => {
    const again = rolling();
    const before = again.r.a;
    run(again.world, 0.5, held);
    return Math.abs(again.r.a - before);
  };
  assert.ok(turned({ x: 1, c: true }) > turned({ x: 1 }) * 1.5, "a charging cushion turns more sharply");
  assert.ok(turned({ x: 1 }) > 0.4 && turned({ x: -1 }) > 0.4 && turned({}) < 1e-9);
  put(world, r, Math.round(world.track.n * 0.14), -15); // a stretch with nothing on this side of the road
  run(world, 0.4, (w) => along(w, { c: true }));
  assert.ok(r.charging && r.charge > 0.4 && r.charge < 0.6 && r.v < TOP * 0.75, `half a charge at ${r.v}`);
  run(world, 0.6, (w) => along(w, { c: true }));
  assert.equal(r.charge, 1);
  assert.ok(Math.abs(r.v - TOP * 0.55) < 1, `crawling at ${r.v}`);
  const freed = run(world, 0.05);
  assert.deepEqual(freed.map((e) => [e.type, e.who, e.power]), [["dash", 0, 1]]);
  assert.ok(r.v > TOP * 1.45 && r.dash > 1 && r.charge === 0);
  run(world, 2, along);
  assert.ok(Math.abs(r.v - TOP) < 1 && r.dash === 0, `a dash fades back to cruising speed: ${r.v}`);
  // A touch of the button is not a charge.
  run(world, 0.1, { c: true });
  assert.deepEqual(run(world, 0.05).map((e) => e.type), []);
});

test("the road: slow off it, turned back at the edge, dash arrows, ramps and sticky puddles", () => {
  const off = rolling();
  put(off.world, off.r, 40, RACE.half + 12);
  run(off.world, 1);
  assert.ok(off.r.off && off.r.v < TOP * 0.56, `off the road at ${off.r.v}`);
  const edge = rolling();
  put(edge.world, edge.r, 40, RACE.half + RACE.rough + 30);
  run(edge.world, 0.05);
  assert.ok(Math.abs(edge.r.side) <= RACE.half + RACE.rough + 0.01, "the edge turns a cushion back");

  const pad = rolling();
  const arrow = pad.world.track.pads[1];
  put(pad.world, pad.r, arrow.i - 3, arrow.side);
  const dashed = run(pad.world, 0.3);
  assert.deepEqual(dashed.map((e) => e.type), ["pad"]);
  assert.ok(pad.r.v > TOP * 1.25, `over a dash arrow at ${pad.r.v}`);

  const jump = rolling();
  const ramp = jump.world.track.ramps[0];
  put(jump.world, jump.r, ramp.i - 2, 6);
  const flown = run(jump.world, 1.2);
  assert.deepEqual(flown.map((e) => e.type), ["jump", "land"]);
  const still = rolling();
  put(still.world, still.r, ramp.i - 2, 6);
  run(still.world, 0.4);
  assert.ok(still.r.z > 20, `in the air at ${still.r.z}`);
  run(still.world, 0.4, { c: true });
  assert.ok(!still.r.charging, "no charging in the air");

  const stuck = rolling();
  const blob = stuck.world.track.sticky[0];
  put(stuck.world, stuck.r, blob.i - 2, blob.side);
  const caught = run(stuck.world, 0.3);
  assert.deepEqual(caught.map((e) => e.type), ["sticky"]);
  assert.ok(stuck.r.stuck > 0 && stuck.r.v < TOP * 0.7);
  // In the air, a cushion passes over a puddle.
  const over = rolling();
  put(over.world, over.r, blob.i - 2, blob.side);
  Object.assign(over.r, { z: 30, vz: 60 });
  assert.deepEqual(run(over.world, 0.3).map((e) => e.type), []);
});

test("cushions bump off each other", () => {
  const { world } = rolling();
  const [a, b] = world.riders;
  put(world, a, 30, -4);
  put(world, b, 30, 4);
  b.v = TOP;
  const events = run(world, 0.2);
  assert.ok(events.some((e) => e.type === "bump" && e.who === 0 && e.other === 1));
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 19.9, "pushed apart");
});

test("three laps, then the line: the race ends when the player finishes, and everyone has a place", () => {
  for (const [n, course] of COURSE_IDS.entries()) {
    const { world, seen } = race(course, ["mochi", "rocket", "panda", "pizza"], ["hard", "hard", "hard", "hard"], 9 + n);
    const mine = seen.filter((e) => e.who === 0 && (e.type === "lap" || e.type === "finish"));
    assert.deepEqual(mine.map((e) => [e.type, e.lap ?? e.place, e.last ?? null]), [["lap", 2, false], ["lap", 3, true], ["finish", world.riders[0].place, null]]);
    assert.equal(seen.at(-1).type, "over");
    assert.ok(world.over && world.phase === "over" && world.riders[0].done);
    assert.deepEqual(world.riders.map((r) => r.place).sort(), [1, 2, 3, 4]);
    assert.deepEqual(standings(world), [...world.riders].sort((a, b) => a.place - b.place).map((r) => r.who));
    assert.ok(world.time > 45 && world.time < 90, `${course} took ${world.time} s`);
    for (const type of ["dash", "pad", "jump", "land", "sticky"]) assert.ok(seen.some((e) => e.type === type), `${course}: no ${type}`);
    // Skilled riders keep to the road.
    assert.deepEqual(step(world, 1, []), [], "nothing moves after the end");
  }
  // A player who never arrives: the race is called off, and placed as it stands.
  const world = createWorld({ course: "meadow", riders: ["mochi", "rocket", "panda", "pizza"], seed: 2 });
  const minds = [null, createPilot("easy", 1), createPilot("easy", 2), createPilot("easy", 3)];
  while (!world.over) {
    step(world, FRAME, [{ c: true }, ...[1, 2, 3].map((i) => pilot(world, i, minds[i], FRAME))]);
    world.riders[0].v = 0; // (a bump from a passing rider may push it onto a dash arrow: it still goes nowhere)
  }
  assert.ok(Math.abs(world.time - RACE.limit) < 0.1);
  assert.equal(world.riders[0].place, 4);
  assert.equal(world.riders[0].time, null);
});

test("the pet rides through the same controls, better on each level, and every mochi can win", () => {
  assert.deepEqual([...LEVELS], ["easy", "normal", "hard"]);
  const tally = (mine, theirs) => {
    let first = 0, ahead = 0, races = 0;
    for (const course of COURSE_IDS) {
      for (let k = 0; k < 6; k++) {
        const { world } = race(course, [0, 1, 2, 3].map((d) => FIGHTERS[(k + d * 3) % 10]), [mine, theirs, theirs, theirs], 50 + k);
        if (world.riders[0].place === 1) first += 1;
        if (world.riders[0].place < world.riders[1].place) ahead += 1;
        races += 1;
      }
    }
    return { first, ahead, races };
  };
  // A rider as good as the next level up wins every race against this one; one as good as the level below never passes the pet.
  const up = tally("normal", "easy");
  assert.equal(up.first, up.races, `normal beats easy in ${up.first} of ${up.races}`);
  const down = tally("easy", "normal");
  assert.equal(down.ahead, 0, `easy passes a normal pet in ${down.ahead} of ${down.races}`);
  const top = tally("hard", "normal");
  assert.ok(top.ahead > top.races * 0.6, `hard is ahead of a normal pet in ${top.ahead} of ${top.races}`);
  const under = tally("normal", "hard");
  assert.ok(under.ahead < under.races * 0.45, `normal is ahead of a hard pet in ${under.ahead} of ${under.races}`);
  const even = tally("hard", "hard");
  assert.ok(even.ahead > even.races * 0.25 && even.ahead < even.races * 0.75, `evenly matched: ahead in ${even.ahead} of ${even.races}`);

  // Every mochi, among others as good: nobody always wins, nobody never does.
  const won = Object.fromEntries(FIGHTERS.map((id) => [id, { first: 0, races: 0 }]));
  for (const course of COURSE_IDS) {
    for (let k = 0; k < 40; k++) {
      const riders = [0, 1, 2, 3].map((d) => FIGHTERS[(k * 3 + d * (1 + (k % 3) * 2) + (k % 7)) % 10]);
      if (new Set(riders).size < 4) continue;
      const { world } = race(course, riders, ["hard", "hard", "hard", "hard"], 200 + k);
      for (const r of world.riders) {
        won[r.kit].races += 1;
        if (r.place === 1) won[r.kit].first += 1;
      }
    }
  }
  for (const [id, { first, races }] of Object.entries(won)) assert.ok(first >= 1 && first < races * 0.6, `${id} won ${first} of ${races}`);
  assert.equal(createPilot("nonsense").level, "normal");
});

test("the result is checked by the server and told to the diary", () => {
  assert.ok(GAMES.includes("mochirace"));
  assert.deepEqual([...RACE_COURSES], [...COURSE_IDS], "the server knows the same courses");
  const play = (extra) => ({ level: "normal", course: "dunes", rider: "panda", rival: "pizza", place: 2, petPlace: 3, time: 61.23, ...extra });
  assert.deepEqual(validatePlay("mochirace", play()), { gain: 18, summary: { level: "normal", course: "dunes", rider: "panda", rival: "pizza", place: 2, petPlace: 3, time: 61.2 } });
  // A better place is worth more, and winning more still on a harder level.
  const gain = (extra) => validatePlay("mochirace", play(extra)).gain;
  assert.deepEqual([4, 3, 2].map((place) => gain({ place, petPlace: 1 })), [14, 16, 18]);
  assert.deepEqual(LEVELS.map((level) => gain({ level, place: 1 })), [23, 28, 34]);
  for (const course of COURSE_IDS) assert.equal(gain({ course }), 18);
  for (const bad of [
    play({ level: "veryhard" }),
    play({ course: "moon" }),
    play({ rider: "dragon" }),
    play({ rival: "panda" }), // the pet never picks the player's rider
    play({ place: 0 }),
    play({ place: 5 }),
    play({ petPlace: 2 }), // two riders cannot share a place
    play({ place: 1.5 }),
    play({ time: 3 }), // nobody laps that fast
    play({ time: "fast" }),
    play({ time: NaN }),
    {},
  ]) assert.throws(() => validatePlay("mochirace", bad), { code: "invalid" }, JSON.stringify(bad));
  const told = describeGame({ game: "mochirace", level: "hard", course: "night", rider: "panda", rival: "pizza", place: 3, petPlace: 1, time: 70 });
  assert.match(told.game, /flying cushions.* on hard$/);
  assert.match(told.course, /^Sakura Night/);
  assert.equal(told.playersRider, "Panda Mochi (China)");
  assert.equal(told.myRider, "Pizza Mochi (Italy)");
  assert.equal(told.playerFinished, "3rd of 4");
  assert.equal(told.iFinished, "1st of 4");
  assert.equal(told.aheadOfTheOther, "me");
  assert.equal(describeGame({ game: "mochirace", level: "normal", course: "meadow", rider: "mochi", rival: "rocket", place: 1, petPlace: 2 }).aheadOfTheOther, "the player");
});
