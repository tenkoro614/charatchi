// もちもちファイト: the rules of the fight, the ten fighters, the pet at the controls, and the server's check.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { ARENA, KITS, FIGHTERS, LEVELS, kitOf, createWorld, createPilot, pilot, step, hitbox } from "../public/games/fight.js";
import { GAMES, FIGHTERS as SERVER_FIGHTERS } from "../server/rules.mjs";
import { validatePlay } from "../server/sim.mjs";
import { describeGame } from "../server/context.mjs";

const FRAME = 1 / 60;
const none = {};

/** Runs the world for `seconds` with fixed inputs (or functions of the world), returning everything that happened. */
function run(world, seconds, a = none, b = none) {
  const events = [];
  for (let t = 0; t < seconds && !world.over; t += FRAME) {
    events.push(...step(world, FRAME, [typeof a === "function" ? a(world) : a, typeof b === "function" ? b(world) : b]));
  }
  return events;
}
/** A world past its opening count, with the two fighters `gap` apart. */
function ready(fighters = ["mochi", "rocket"], gap = 60) {
  const world = createWorld({ fighters, seed: 5 });
  run(world, 1.5);
  assert.equal(world.phase, "fight");
  world.fighters[0].x = ARENA.w / 2 - gap / 2;
  world.fighters[1].x = ARENA.w / 2 + gap / 2;
  return world;
}
/** Press `keys` for a moment, then let go. */
function tap(world, keys, side = 0) {
  run(world, 0.05, side ? none : keys, side ? keys : none);
}

function match(a, b, levelA, levelB, seed) {
  const world = createWorld({ fighters: [a, b], seed });
  const minds = [createPilot(levelA, seed * 31 + 1), createPilot(levelB, seed * 57 + 2)];
  const seen = { special: 0, super: 0, guard: 0 };
  for (let n = 0; !world.over; n++) {
    assert.ok(n < 60 * 300, `${a} v ${b}: a match ends`);
    for (const event of step(world, FRAME, [pilot(world, 0, minds[0], FRAME), pilot(world, 1, minds[1], FRAME)])) {
      if (event.type in seen) seen[event.type] += 1;
    }
    for (const f of world.fighters) {
      assert.ok(f.x >= ARENA.wall && f.x <= ARENA.w - ARENA.wall && f.y >= 0 && f.y < ARENA.sky + 40, `${f.kit} stays in the arena`);
      assert.ok(f.hp >= 0 && f.hp <= 100 && f.gauge >= 0 && f.gauge <= 100);
    }
  }
  return { world, seen };
}

test("ten fighters, each from its own country, each with two specials and a super that have names in both languages", () => {
  assert.equal(KITS.length, 10);
  assert.deepEqual(FIGHTERS, KITS.map((kit) => kit.id));
  assert.equal(new Set(FIGHTERS).size, 10);
  assert.equal(new Set(KITS.map((kit) => kit.country.code)).size, 10, "ten different countries");
  const names = new Set();
  for (const kit of KITS) {
    assert.ok(kit.name.ja && kit.name.en && kit.style.ja && kit.style.en && kit.country.flag && kit.country.name.ja && kit.country.name.en, kit.id);
    for (const key of ["s", "d", "u"]) {
      const move = kit[key];
      assert.ok(move.name.ja && move.name.en, `${kit.id}.${key} has a name`);
      assert.ok(["shot", "dash", "self"].includes(move.kind), `${kit.id}.${key}`);
      assert.ok(move.ai.range[0] <= move.ai.range[1]);
      names.add(move.name.en);
    }
    assert.notEqual(kit.u.kind, "self", "a super is an attack");
    const [x, y] = kit.country.map;
    assert.ok(x > 0 && x < 1 && y > 0 && y < 1, `${kit.id} has a place on the world map`);
    // Every fighter has its pictures and its home stage.
    for (const file of ["idle", "attack", "hurt", "win", "down", "stage"]) assert.ok(fs.existsSync(new URL(`../public/fighters/${kit.id}/${file}.webp`, import.meta.url)), `${kit.id}/${file}.webp`);
  }
  assert.equal(names.size, 30, "no two moves share a name");
  assert.ok(fs.existsSync(new URL("../public/fighters/world.webp", import.meta.url)), "the world map of the select screen");
  assert.equal(new Set(KITS.map((kit) => kit.country.map.join())).size, 10, "no two countries share a place on it");
  const placed = JSON.parse(fs.readFileSync(new URL("../public/fighters/fighters.json", import.meta.url), "utf8"));
  assert.deepEqual(Object.keys(placed).sort(), [...FIGHTERS].sort());
  assert.equal(kitOf("nobody").id, "mochi");
});

test("a pat hurts, guarding stops it, and pat → kick is a combo", () => {
  let world = ready();
  const [me, foe] = world.fighters;
  tap(world, { p: true });
  const events = run(world, 0.3);
  assert.ok(events.some((e) => e.type === "hit" && e.who === 1));
  assert.ok(foe.hp < 100 && foe.hp > 90);
  assert.ok(me.gauge > 0 && foe.gauge > 0, "both gauges fill");

  // Holding away from the rival guards: no damage from a pat.
  world = ready();
  tap(world, { p: true }, 0);
  const guarded = run(world, 0.4, none, { x: 1 });
  assert.ok(guarded.some((e) => e.type === "guard" && e.who === 1));
  assert.equal(world.fighters[1].hp, 100);

  // A pat that lands can be followed at once by a kick, before the rival can move.
  world = ready();
  tap(world, { p: true });
  run(world, 0.06);
  tap(world, { k: true });
  const combo = run(world, 0.5, none, { x: 1 });
  assert.equal(combo.filter((e) => e.type === "hit").length + 1 >= 2, true);
  assert.ok(world.fighters[1].hp < 90, "both hits landed even though the rival tried to guard after the first");
});

test("walking, jumping, crouching, and not walking through each other", () => {
  const world = ready(["mochi", "panda"], 200);
  const [me, foe] = world.fighters;
  const x0 = me.x;
  run(world, 0.5, { x: 1 });
  assert.ok(me.x > x0 + 30);
  run(world, 0.1, { y: -1 });
  assert.equal(me.state, "jump");
  assert.ok(me.y > 10);
  run(world, 1);
  assert.equal(me.y, 0);
  assert.equal(me.state, "idle");
  run(world, 0.1, { y: 1 });
  assert.ok(me.crouch);
  run(world, 3, { x: 1 }, { x: -1 });
  assert.ok(foe.x - me.x >= 30, "they push against each other instead of overlapping");
});

test("every special and every super comes out, and every fighter's moves can hit", () => {
  for (const kit of KITS) {
    for (const key of ["s", "d", "u"]) {
      const move = kit[key];
      const [low, high] = move.ai.range;
      const world = ready([kit.id, kit.id === "mochi" ? "rocket" : "mochi"], clamp((low + high) / 2, 40, 220));
      const [me, foe] = world.fighters;
      if (key === "u") me.gauge = 100;
      const keys = key === "u" ? { u: true } : key === "d" ? { y: 1, s: true } : { s: true };
      const events = [...run(world, 0.06, keys), ...run(world, 3.5)];
      assert.ok(events.some((e) => e.type === (key === "u" ? "super" : "special") && e.who === 0), `${kit.id}.${key} starts`);
      if (key === "u") assert.equal(me.gauge < 100, true, "a super spends the gauge");
      if (move.kind === "self") {
        assert.ok(events.some((e) => e.type === "self"), `${kit.id}.${key} does its thing`);
      } else {
        assert.ok(events.some((e) => e.type === "hit" && e.who === 1), `${kit.id}.${key} hits a rival standing in its range`);
        assert.ok(foe.hp < 100);
      }
      assert.ok(["idle", "jump"].includes(me.state), `${kit.id}.${key} ends (${me.state})`);
    }
  }
  // A super needs a full gauge.
  const world = ready();
  const events = [...run(world, 0.06, { u: true }), ...run(world, 0.5)];
  assert.ok(!events.some((e) => e.type === "super"));
});
function clamp(value, low, high) {
  return Math.min(high, Math.max(low, value));
}

test("what makes some fighters different: a heal, a wind-up, a shield, a slowing shot", () => {
  // The panda's snack gives health back, less each time.
  let world = ready(["panda", "mochi"], 300);
  world.fighters[0].hp = 50;
  run(world, 0.06, { y: 1, s: true });
  run(world, 2);
  const first = world.fighters[0].hp - 50;
  assert.ok(first > 5 && first < 9);
  run(world, 0.06, { y: 1, s: true });
  run(world, 2);
  assert.ok(world.fighters[0].hp - 50 - first < first, "the second snack heals less");

  // The cuckoo's wind-up makes its next move hit harder.
  const punch = (wind) => {
    const w = ready(["cuckoo", "mochi"], 90);
    if (wind) {
      run(w, 0.06, { y: 1, s: true });
      run(w, 1);
      assert.ok(w.fighters[0].wound);
    }
    run(w, 0.06, { s: true });
    run(w, 1);
    return 100 - w.fighters[1].hp;
  };
  assert.ok(punch(true) > punch(false) * 1.4);

  // The peacock's fan swallows a shot.
  world = ready(["mochi", "peacock"], 200);
  run(world, 0.06, none, { y: 1, s: true });
  run(world, 0.3);
  assert.ok(world.fighters[1].shield > 0);
  run(world, 0.06, { s: true });
  const events = run(world, 1.2);
  assert.ok(events.some((e) => e.type === "pop"));
  assert.equal(world.fighters[1].hp, 100);

  // The plain mochi's sticky toss slows whoever it hits.
  world = ready(["mochi", "rocket"], 150);
  run(world, 0.06, { s: true });
  run(world, 1);
  assert.ok(world.fighters[1].slow > 0);
});

test("a round ends by knock-out or by the clock, and a match is the best of three", () => {
  // Knock-out: the loser's health runs out.
  let world = ready();
  world.fighters[1].hp = 3;
  tap(world, { k: true });
  let events = run(world, 0.6);
  assert.ok(events.some((e) => e.type === "ko" && e.who === 1));
  assert.deepEqual(world.wins, [1, 0]);
  events = run(world, 4);
  assert.ok(events.some((e) => e.type === "round" && e.round === 2));
  assert.equal(world.fighters[1].hp, 100, "both start the next round fresh");
  // The clock: whoever has more health takes the round.
  run(world, 1.5);
  world.fighters[0].hp = 40;
  world.timer = 0.05;
  events = run(world, 0.2);
  assert.ok(events.some((e) => e.type === "timeup"));
  assert.deepEqual(world.wins, [1, 1]);
  // Round three decides it.
  run(world, 4.2);
  world.fighters[0].x = 150;
  world.fighters[1].x = 210;
  world.fighters[1].hp = 2;
  tap(world, { k: true });
  events = run(world, 5);
  assert.ok(world.over);
  assert.equal(world.winner, 0);
  assert.deepEqual(world.wins, [2, 1]);
  assert.ok(events.some((e) => e.type === "over" && e.winner === 0));
  assert.deepEqual(step(world, 1, []), [], "nothing more happens after the match");

  // Equal health when the clock runs out is a drawn round; three of those is a drawn match.
  world = createWorld({ fighters: ["panda", "pizza"], seed: 2 });
  for (let n = 0; n < 3; n++) {
    run(world, 1.5);
    world.timer = 0.02;
    run(world, 3);
  }
  assert.ok(world.over);
  assert.equal(world.winner, null);
});

test("the pet plays through the same controls, better on each level, and every fighter can win", () => {
  assert.deepEqual(LEVELS, ["easy", "normal", "hard", "veryhard"]);
  // The same fighter on both sides: the better level wins most matches.
  for (const [better, worse] of [["normal", "easy"], ["hard", "normal"], ["veryhard", "hard"]]) {
    let wins = 0;
    const games = FIGHTERS.map((id, n) => match(id, id, better, worse, n + 3));
    for (const { world } of games) if (world.winner === 0) wins += 1;
    assert.ok(wins >= 8, `${better} beats ${worse} in ${wins} of 10`);
  }
  // Every fighter against the next one, both ways: matches use specials, supers and guards, and nobody always loses.
  const won = Object.fromEntries(FIGHTERS.map((id) => [id, 0]));
  let specials = 0, supers = 0, guards = 0, games = 0;
  for (const [n, a] of FIGHTERS.entries()) {
    for (const step of [1, 3, 7]) {
      const b = FIGHTERS[(n + step) % FIGHTERS.length];
      for (const seed of [11, 12]) {
        const { world, seen } = match(a, b, "normal", "normal", seed + n * 5 + step);
        if (world.winner !== null) won[world.winner ? b : a] += 1;
        specials += seen.special;
        supers += seen.super;
        guards += seen.guard;
        games += 1;
      }
    }
  }
  assert.ok(specials / games > 8 && supers / games > 1 && guards / games > 5, `per match: ${specials / games} specials, ${supers / games} supers, ${guards / games} guards`);
  for (const [id, count] of Object.entries(won)) assert.ok(count >= 2 && count <= 10, `${id} won ${count} of 12`);
  assert.equal(createPilot("nonsense").level, "normal");
});

test("a move's reach is where the drawing puts it", () => {
  const world = ready(["cuckoo", "mochi"], 300);
  run(world, 0.06, { s: true });
  run(world, 0.17);
  const short = hitbox(world.fighters[0]);
  run(world, 0.1);
  const long = hitbox(world.fighters[0]);
  assert.ok(short && long && long.x1 - long.x0 > short.x1 - short.x0, "the cuckoo's spring stretches out");
  run(world, 1);
  assert.equal(hitbox(world.fighters[0]), null);
});

test("the result is checked by the server and told to the diary", () => {
  assert.ok(GAMES.includes("mochifight"));
  assert.deepEqual([...SERVER_FIGHTERS], [...FIGHTERS], "the server knows the same ten fighters");
  const play = (extra) => ({ level: "normal", fighter: "panda", rival: "pizza", won: true, rounds: 2, lost: 1, ...extra });
  assert.deepEqual(validatePlay("mochifight", play()), { gain: 26, summary: { level: "normal", fighter: "panda", rival: "pizza", rounds: 2, lost: 1, won: true } });
  // Winning is worth more on a harder level; losing is worth the same on all of them, plus a little per round taken.
  const win = (level) => validatePlay("mochifight", play({ level })).gain;
  assert.deepEqual([win("easy"), win("normal"), win("hard"), win("veryhard")], [23, 26, 30, 34]);
  for (const level of ["easy", "normal", "hard", "veryhard"]) assert.equal(validatePlay("mochifight", play({ level, won: false, rounds: 1, lost: 2 })).gain, 16);
  assert.equal(validatePlay("mochifight", play({ won: false, rounds: 0, lost: 0 })).gain, 12, "three drawn rounds");
  for (const bad of [
    play({ level: "impossible" }),
    play({ fighter: "dragon" }),
    play({ rival: "panda" }), // the pet never picks the player's fighter
    play({ rounds: 3 }),
    play({ rounds: 2, lost: 2 }),
    play({ won: false }), // 2-1 is a win
    play({ won: true, rounds: 1, lost: 2 }),
    play({ rounds: 1.5 }),
    play({ won: "yes" }),
    {},
  ]) assert.throws(() => validatePlay("mochifight", bad), { code: "invalid" }, JSON.stringify(bad));
  const told = describeGame({ game: "mochifight", level: "hard", fighter: "panda", rival: "pizza", rounds: 1, lost: 2, won: false });
  assert.match(told.game, /on hard$/);
  assert.match(describeGame({ game: "mochifight", level: "veryhard", fighter: "panda", rival: "pizza", rounds: 0, lost: 2, won: false }).game, /on very hard$/);
  assert.equal(told.playersFighter, "Panda Mochi (China)");
  assert.equal(told.myFighter, "Pizza Mochi (Italy)");
  assert.equal(told.winner, "me");
  assert.equal(describeGame({ game: "mochifight", fighter: "mochi", rival: "rocket", rounds: 1, lost: 1, won: false }).winner, "nobody (a draw)");
});
