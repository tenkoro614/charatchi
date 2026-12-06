// もちもちベースボール: the count, the bat on the ball, balls in play, three innings, the pet's team, and the server's check.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  GAME, LEVELS, PITCHES, BASES, FIELDERS, fenceAt, playerOf, flightOf, ballAt, createGame, batter, pitcher, isStrike, reachOf,
  makePitch, markAt, contact, resolve, deliver, autoPitch, autoSwing,
} from "../public/games/baseball.js";
import { FIGHTERS } from "../public/games/fight.js";
import { GAMES } from "../server/rules.mjs";
import { validatePlay } from "../server/sim.mjs";
import { describeGame } from "../server/context.mjs";
import { dictionaries } from "../public/i18n.js";

const SLOW = { lineup: ["pizza", "pizza", "panda", "pyramid", "pizza"], pitcher: "pizza" };
const QUICK = { lineup: ["carnival", "balloon", "carnival", "balloon", "carnival"], pitcher: "balloon" };
/** A game in a given state (runners are slots of the batting order). */
const game = (extra = {}, options = {}) => Object.assign(createGame({ seed: 3, ...options }), extra);
/** A pitch that crosses exactly here, straight. */
const ball = (x = 0, y = 0, extra = {}) => ({ type: "fast", speed: 140, time: 0.5, end: { x, y }, from: { x, y }, move: [0, 0], nice: false, hung: false, ...extra });
const types = (events) => events.map((e) => e.type);
/** Three strikes looking. */
const fan = (g) => [deliver(g, ball()), deliver(g, ball()), deliver(g, ball())].flat();
/** Four wide ones. */
const walk = (g) => [1, 2, 3, 4].flatMap(() => deliver(g, ball(1.6, 0)));
const side = (g) => [fan(g), fan(g), fan(g)].flat();

test("ten mochi, each with its own bat and arm", () => {
  assert.deepEqual(GAME, { innings: 3, lineup: 5 });
  assert.deepEqual([...LEVELS], ["easy", "normal", "hard"]);
  const seen = new Set();
  for (const id of FIGHTERS) {
    const p = playerOf(id);
    for (const [mark, value] of Object.entries(p.marks)) assert.ok(Number.isInteger(value) && value >= 1 && value <= 5, `${id} ${mark}`);
    assert.equal(p.pitches.length, 3);
    assert.equal(p.pitches[0], "fast");
    assert.equal(new Set(p.pitches).size, 3, `${id} throws three different pitches`);
    for (const type of p.pitches) assert.ok(PITCHES[type].name.ja && PITCHES[type].name.en && PITCHES[type].arrow, type);
    seen.add(JSON.stringify(p.marks) + p.pitches);
  }
  assert.equal(seen.size, FIGHTERS.length, "no two mochi are the same player");
  // The marks mean something.
  assert.ok(playerOf("cuckoo").meet.a > playerOf("pizza").meet.a, "contact is a bigger bat");
  assert.ok(playerOf("rocket").exit > playerOf("balloon").exit, "power is a harder hit");
  assert.ok(playerOf("carnival").run > playerOf("pizza").run, "speed is quicker legs");
  assert.ok(playerOf("rocket").fastball > playerOf("balloon").fastball, "velocity is a faster ball");
  assert.ok(playerOf("balloon").wild < playerOf("rocket").wild, "control misses by less");
  assert.deepEqual(playerOf("nobody").marks, playerOf("mochi").marks);
  // Every pitch but the fastball is slower and bends.
  for (const [type, pitch] of Object.entries(PITCHES)) {
    if (type === "fast") continue;
    assert.ok(pitch.speed < 1 && Math.hypot(...pitch.move) > 0.4, type);
  }
});

test("the field: four bases, nine fielders, a fence that is deepest in centre", () => {
  assert.equal(BASES.length, 4);
  for (const i of [0, 1, 2, 3]) assert.ok(Math.abs(Math.hypot(BASES[i][0] - BASES[(i + 1) % 4][0], BASES[i][1] - BASES[(i + 1) % 4][1]) - 27.43) < 0.01);
  assert.deepEqual(FIELDERS.map((f) => f.id), ["p", "c", "1b", "2b", "3b", "ss", "lf", "cf", "rf"]);
  assert.ok(fenceAt(0) > fenceAt(-45) && Math.abs(fenceAt(-45) - fenceAt(45)) < 1e-9);
  assert.ok(fenceAt(0) > 95 && fenceAt(45) > 80);

  // A fly ball goes up and comes down where it was going; a ball hit into the ground only rolls, and stops.
  const fly = flightOf({ v: 30, theta: 40, phi: 20 });
  assert.ok(fly.hang > 2.5 && fly.carry > 50 && !fly.homer);
  assert.ok(ballAt(fly, fly.hang / 2).h > 10 && ballAt(fly, fly.hang).h === 0);
  assert.ok(ballAt(fly, 1).x > 0, "to the right of centre");
  const roller = flightOf({ v: 30, theta: 0, phi: -20 });
  assert.equal(roller.hang, 0);
  assert.equal(ballAt(roller, 1).h, 0);
  assert.ok(ballAt(roller, 1).x < 0);
  assert.ok(ballAt(roller, 3).d > ballAt(roller, 1).d);
  assert.equal(ballAt(roller, 30).d, ballAt(roller, 20).d, "it stops");
  assert.ok(ballAt(flightOf({ v: 44, theta: 6, phi: 0 }), 60).d < fenceAt(0), "and never rolls through the fence");
  // Over the fence is a home run: down the line is nearer than straightaway centre.
  assert.equal(flightOf({ v: 40, theta: 30, phi: -40 }).homer, true);
  assert.equal(flightOf({ v: 40, theta: 30, phi: 0 }).homer, false);
  assert.equal(flightOf({ v: 44, theta: 30, phi: 0 }).homer, true);
});

test("the count: three strikes, four balls, and a foul never the third strike", () => {
  assert.ok(isStrike({ x: 0, y: 0 }) && isStrike({ x: 1.05, y: -1.05 }));
  assert.ok(!isStrike({ x: 1.2, y: 0 }) && !isStrike({ x: 0, y: -1.2 }));

  const g = game();
  assert.deepEqual(batter(g), { team: 0, slot: 0, id: g.teams[0].lineup[0] });
  assert.equal(pitcher(g), g.teams[1].pitcher);
  assert.deepEqual(deliver(g, ball()), [{ type: "strike", swung: false }]);
  assert.deepEqual(deliver(g, ball(1.6, 0)), [{ type: "ball" }]);
  assert.deepEqual([g.balls, g.strikes, g.outs], [1, 1, 0]);
  // A swing nowhere near the ball is a strike too, wherever the pitch was.
  assert.deepEqual(deliver(g, ball(1.6, 0), { x: -1, y: 0, dt: 0 }), [{ type: "strike", swung: true }]);
  // Two strikes: fouls keep the batter alive.
  const reach = reachOf(g);
  const foul = { x: 0, y: 0, dt: -reach.window }; // far too early: pulled outside third base
  for (let i = 0; i < 4; i++) assert.deepEqual(deliver(g, ball(), foul), [{ type: "foul" }]);
  assert.deepEqual([g.balls, g.strikes, g.outs], [1, 2, 0]);
  const out = deliver(g, ball());
  assert.deepEqual(out, [{ type: "strikeout", swung: false, batter: { team: 0, slot: 0, id: g.teams[0].lineup[0] } }]);
  assert.deepEqual([g.balls, g.strikes, g.outs, g.up[0]], [0, 0, 1, 1]);

  // A foul with no strikes is a strike.
  const h = game();
  deliver(h, ball(), { x: 0, y: 0, dt: -reachOf(h).window });
  assert.equal(h.strikes, 1);

  // Walks fill the bases one at a time, and the fourth one walks a run in.
  const w = game();
  assert.deepEqual(types(walk(w)), ["ball", "ball", "ball", "walk"]);
  assert.deepEqual(w.bases, [0, null, null]);
  walk(w);
  walk(w);
  assert.deepEqual(w.bases, [2, 1, 0]);
  assert.deepEqual(w.score, [0, 0]);
  const forced = walk(w).at(-1);
  assert.deepEqual(forced, { type: "walk", batter: { team: 0, slot: 3, id: w.teams[0].lineup[3] }, runs: 1, scored: [0] });
  assert.deepEqual(w.bases, [3, 2, 1]);
  assert.deepEqual(w.score, [1, 0]);
  assert.deepEqual(w.line, [[1], []]);
  assert.deepEqual(w.hits, [0, 0], "a walk is not a hit");
  // A walk with first base open moves nobody else.
  const open = game({ bases: [null, 4, null] });
  walk(open);
  assert.deepEqual(open.bases, [0, 4, null]);
});

test("a pitch goes where it is aimed, more or less, and bends late", () => {
  const g = game({}, { teams: [QUICK, { lineup: FIGHTERS.slice(0, 5), pitcher: "balloon" }] }); // the best control there is
  const near = [], far = [];
  for (let i = 0; i < 300; i++) {
    const good = makePitch(g, { type: "curve", aim: { x: 0.5, y: -0.5 }, timing: 1 });
    const poor = makePitch(g, { type: "curve", aim: { x: 0.5, y: -0.5 }, timing: 0.3 });
    near.push(Math.hypot(good.end.x - 0.5, good.end.y + 0.5));
    far.push(Math.hypot(poor.end.x - 0.5, poor.end.y + 0.5));
    assert.ok(good.nice && !poor.nice && !good.hung && !poor.hung);
    assert.equal(good.type, "curve");
    assert.ok(good.speed < playerOf("balloon").fastball, "a curve is slower than the fastball");
    assert.ok(good.time > 0.4 && good.time < 1.5, `${good.time}s to the plate`);
    // It starts off looking as if it will miss up and away, and ends where `end` says.
    assert.deepEqual(markAt(good, 0), good.from);
    assert.ok(Math.abs(markAt(good, 1).x - good.end.x) < 1e-9 && Math.abs(markAt(good, 1).y - good.end.y) < 1e-9);
    assert.ok(good.from.y > good.end.y + 0.7 && good.from.x > good.end.x + 0.3);
    const half = markAt(good, 0.5);
    assert.ok(Math.abs(half.y - good.from.y) < Math.abs(good.move[1]) * 0.25, "most of the bend comes late");
  }
  const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
  assert.ok(Math.max(...near) <= playerOf("balloon").wild * 0.5 + 1e-9);
  assert.ok(mean(far) > mean(near) * 1.8, "a poor release misses by more");
  // A pitcher only throws its own pitches; anything else comes out as a fastball.
  assert.equal(makePitch(g, { type: "fork" }).type, "fast");
  assert.equal(makePitch(g, { type: "nonsense" }).type, "fast");
  // A dreadful release sometimes hangs over the middle with little bend.
  let hung = 0;
  for (let i = 0; i < 200; i++) {
    const p = makePitch(g, { type: "curve", aim: { x: 1, y: -1 }, timing: 0 });
    if (!p.hung) continue;
    hung += 1;
    assert.ok(Math.hypot(p.end.x, p.end.y) < 1 && Math.hypot(...p.move) < 0.5);
  }
  assert.ok(hung > 60 && hung < 140, `${hung} of 200 hung`);
  // The player's level slows the ball down for the player's eyes only.
  const time = (level, human) => makePitch(game({ half: 0 }, { level, human }), { type: "fast", timing: 1 }).time;
  assert.ok(time("easy", 0) > time("normal", 0) && time("normal", 0) > time("hard", 0));
  assert.equal(time("easy", 1), time("hard", 1));
});

test("where and when the bat meets the ball decides where it goes", () => {
  const g = game();
  const { a, b, window } = reachOf(g);
  const many = (swing, pitch = ball()) => Array.from({ length: 60 }, () => contact(g, pitch, swing));
  // Nowhere near, or far too early or late: nothing but air.
  for (const swing of [{ x: a * 1.2, y: 0, dt: 0 }, { x: 0, y: -b * 1.2, dt: 0 }, { x: 0, y: 0, dt: window * 1.3 }, { x: 0, y: 0, dt: -window * 1.3 }]) {
    assert.deepEqual(contact(g, ball(), swing), { type: "whiff" });
  }
  // The very end of the bat only tips it.
  assert.equal(contact(g, ball(), { x: a * 1.05, y: 0, dt: 0 }).type, "foul");
  // On time and on the ball: fair, up the middle, on a line.
  for (const hit of many({ x: 0, y: 0, dt: 0 })) {
    assert.equal(hit.type, "inplay");
    assert.ok(Math.abs(hit.ball.phi) < 12 && hit.ball.theta > 2 && hit.ball.theta < 22 && hit.ball.v > 25);
  }
  // Early pulls it to left, late pushes it to right; much too early or late is foul.
  for (const hit of many({ x: 0, y: 0, dt: -window * 0.5 })) assert.ok(hit.type === "inplay" && hit.ball.phi < -12);
  for (const hit of many({ x: 0, y: 0, dt: window * 0.5 })) assert.ok(hit.type === "inplay" && hit.ball.phi > 12);
  for (const hit of many({ x: 0, y: 0, dt: -window * 1.1 })) assert.equal(hit.type, "foul");
  // Under the ball lifts it; over it beats it into the ground.
  for (const hit of many({ x: 0, y: -b * 0.6, dt: 0 })) assert.ok(hit.ball.theta > 25);
  for (const hit of many({ x: 0, y: b * 0.6, dt: 0 })) assert.ok(hit.ball.theta < 0);
  // The sweet spot is a little under the ball, on time, and is the hardest hit there is.
  const mean = (hits) => hits.reduce((sum, hit) => sum + hit.ball.v, 0) / hits.length;
  const sweet = many({ x: 0, y: -b * 0.2, dt: 0 });
  assert.ok(sweet.every((hit) => hit.sweet));
  assert.ok(many({ x: a * 0.7, y: 0, dt: 0 }).every((hit) => !hit.sweet));
  assert.ok(mean(sweet) > mean(many({ x: a * 0.7, y: 0, dt: 0 })) + 3, "off the end is softer");
  assert.ok(mean(sweet) > mean(many({ x: 0, y: -b * 0.2, dt: window * 0.7 })) + 3, "late is softer");
  // The player's level makes the bat bigger and the timing kinder; the pet's batters get neither.
  const reach = (level, human) => reachOf(game({}, { level, human }));
  assert.ok(reach("easy", 0).a > reach("normal", 0).a && reach("normal", 0).a > reach("hard", 0).a);
  assert.ok(reach("easy", 0).window > reach("normal", 0).window && reach("normal", 0).window > reach("hard", 0).window);
  assert.deepEqual(reach("easy", 1), reach("hard", 1));
});

test("balls in play: home runs, fly balls, ground balls and hits", () => {
  // Over the fence: everybody scores.
  const homer = resolve(game({ bases: [1, null, 2] }), { v: 40, theta: 30, phi: -40 });
  assert.deepEqual([homer.kind, homer.hit, homer.runs, homer.outs], ["homer", 4, 3, 0]);
  assert.deepEqual(homer.scored, [2, 1, 0]);
  assert.deepEqual(homer.bases, [null, null, null]);
  assert.equal(homer.moves.length, 3);

  // A fly ball to centre is caught; runners stay.
  const fly = resolve(game({ bases: [1, null, null] }), { v: 30, theta: 40, phi: 0 });
  assert.deepEqual([fly.kind, fly.outs, fly.hit, fly.runs], ["fly", 1, 0, 0]);
  assert.equal(FIELDERS[fly.fielder.who].id, "cf");
  assert.ok(fly.fielder.caught);
  assert.deepEqual(fly.bases, [1, null, null]);
  // A deep one lets the runner on third tag up, but not with two out.
  const sac = resolve(game({ bases: [null, null, 1] }), { v: 32, theta: 38, phi: 0 });
  assert.deepEqual([sac.kind, sac.outs, sac.runs], ["sacfly", 1, 1]);
  assert.deepEqual(sac.bases, [null, null, null]);
  assert.ok(sac.moves[0].t0 >= sac.fielder.t, "the runner leaves when the ball is caught");
  const late = resolve(game({ bases: [null, null, 1], outs: 2 }), { v: 32, theta: 38, phi: 0 });
  assert.deepEqual([late.kind, late.runs], ["fly", 0]);

  // A grounder to short: thrown out at first.
  const ground = resolve(game(), { v: 30, theta: 0, phi: -14 });
  assert.deepEqual([ground.kind, ground.outs, ground.hit], ["ground", 1, 0]);
  assert.equal(FIELDERS[ground.fielder.who].id, "ss");
  assert.deepEqual(ground.throws.map((t) => t.to), [1]);
  assert.ok(ground.throws[0].t1 < ground.moves[0].t1 && ground.moves[0].out, "the throw beats the batter");
  // With a runner on first the play goes to second: a hard-hit one turns two, a softer one gets only the lead runner.
  const slow = { teams: [SLOW, SLOW] };
  const two = resolve(game({ bases: [1, null, null] }, slow), { v: 36, theta: 0, phi: -14 });
  assert.deepEqual([two.kind, two.outs], ["dp", 2]);
  assert.deepEqual(two.throws.map((t) => t.to), [2, 1]);
  assert.deepEqual(two.bases, [null, null, null]);
  const one = resolve(game({ bases: [1, null, null] }, slow), { v: 30, theta: 0, phi: -14 });
  assert.deepEqual([one.kind, one.outs], ["choice", 1]);
  assert.deepEqual(one.bases, [0, null, null], "the batter is on first in the runner's place");
  // Bases loaded, nobody out: two outs, and the runner from third scores.
  const loaded = resolve(game({ bases: [1, 2, 3] }, slow), { v: 36, theta: 0, phi: -14 });
  assert.deepEqual([loaded.kind, loaded.outs, loaded.runs], ["dp", 2, 1]);
  assert.deepEqual(loaded.bases, [null, null, 2]);
  // But no run scores on the play that makes the third out.
  const third = resolve(game({ bases: [1, 2, 3], outs: 2 }, slow), { v: 36, theta: 0, phi: -14 });
  assert.deepEqual([third.outs, third.runs, third.scored], [1, 0, []]);
  assert.deepEqual(third.bases, [null, null, null]);
  // A runner on second moves up on a ball hit behind it, and holds on one hit in front of it.
  assert.deepEqual(resolve(game({ bases: [null, 3, null] }, slow), { v: 30, theta: 0, phi: 14 }).bases, [null, null, 3]);
  assert.deepEqual(resolve(game({ bases: [null, 3, null] }, slow), { v: 30, theta: 0, phi: -36 }).bases, [null, 3, null]);

  // A line drive into the outfield is a single; the runner on first goes to second.
  for (const phi of [-30, -5, 5, 30]) {
    const single = resolve(game({ bases: [1, null, null] }), { v: 36, theta: 12, phi });
    assert.deepEqual([single.kind, single.hit, single.outs], ["single", 1, 0], `phi ${phi}`);
    assert.ok(single.fielder.who >= 6 && !single.fielder.caught);
    assert.deepEqual(single.bases, [0, 1, null]);
  }
  // Off the fence, or into the corner, is two bases for a quick runner, and scores a runner from second.
  const quick = { teams: [QUICK, QUICK] };
  for (const [theta, phi] of [[22, -14], [22, 14], [18, 40], [18, -42]]) {
    const double = resolve(game({ bases: [null, 4, null] }, quick), { v: 40, theta, phi });
    assert.deepEqual([double.kind, double.hit, double.runs], ["double", 2, 1], `${theta}° up, ${phi}° across`);
    assert.deepEqual(double.bases, [null, 0, null]);
    assert.deepEqual(double.scored, [4]);
  }
  // Resolving changes nothing.
  const g = game({ bases: [1, null, 2] });
  const before = JSON.stringify({ ...g, rand: null });
  resolve(g, { v: 36, theta: 12, phi: 5 });
  assert.equal(JSON.stringify({ ...g, rand: null }), before);
});

test("a swing that puts the ball in play moves the game on", () => {
  // The same ball off the same bat, found by trying: one that lands in for a hit.
  const g = game();
  let seen = null;
  for (let i = 0; i < 400 && !seen; i++) {
    const tryOne = game({}, { seed: 100 + i });
    const events = deliver(tryOne, ball(), { x: 0, y: -reachOf(tryOne).b * 0.2, dt: 0 });
    assert.equal(events[0].type, "play");
    const { play } = events[0];
    assert.deepEqual(play.batter, { team: 0, slot: 0, id: tryOne.teams[0].lineup[0] });
    assert.equal(tryOne.up[0], 1, "the next mochi comes up");
    assert.equal(tryOne.outs, play.outs);
    assert.deepEqual(tryOne.bases, play.bases);
    assert.equal(tryOne.hits[0], play.hit ? 1 : 0);
    assert.equal(tryOne.homers[0], play.hit === 4 ? 1 : 0);
    assert.equal(tryOne.score[0], play.runs);
    assert.deepEqual(tryOne.last, { type: "fast", speed: 140 });
    if (play.hit) seen = play;
  }
  assert.ok(seen, "a ball hit on the sweet spot is sometimes a hit");
  assert.equal(g.over, false);
});

test("three innings: sides change on three outs, and the game knows when it is over", () => {
  const g = game();
  assert.deepEqual([g.inning, g.half, g.over], [1, 0, false]);
  const first = side(g);
  assert.deepEqual(types(first), ["strike", "strike", "strikeout", "strike", "strike", "strikeout", "strike", "strike", "strikeout", "side"]);
  assert.deepEqual(first.at(-1), { type: "side", inning: 1, half: 1 });
  assert.deepEqual([g.inning, g.half, g.outs, g.balls, g.strikes], [1, 1, 0, 0, 0]);
  assert.equal(batter(g).team, 1);
  assert.equal(pitcher(g), g.teams[0].pitcher);
  assert.deepEqual(side(g).at(-1), { type: "side", inning: 2, half: 0 });
  assert.equal(batter(g).slot, 3, "the order picks up where it left off");
  // Runners are left on when the side is out.
  walk(g);
  assert.deepEqual(g.bases, [3, null, null]);
  side(g);
  assert.deepEqual(g.bases, [null, null, null]);
  side(g);
  side(g);
  assert.deepEqual([g.inning, g.half, g.over], [3, 1, false]);
  // Nothing to nothing after three: a draw.
  const end = side(g);
  assert.deepEqual(end.at(-1), { type: "over", score: [0, 0], winner: null });
  assert.equal(g.over, true);
  assert.deepEqual(g.line, [[0, 0, 0], [0, 0, 0]]);
  assert.deepEqual(deliver(g, ball()), [], "nothing happens after the game");

  // The team batting first wins by being ahead after three full innings.
  const away = game();
  for (let i = 0; i < 4; i++) walk(away);
  assert.deepEqual(away.score, [1, 0]);
  for (let i = 0; i < 5; i++) side(away);
  assert.equal(away.over, false);
  assert.deepEqual(side(away).at(-1), { type: "over", score: [1, 0], winner: 0 });
  assert.deepEqual(away.line, [[1, 0, 0], [0, 0, 0]]);

  // The home team, ahead after the top of the third, does not bat again.
  const home = game();
  side(home);
  for (let i = 0; i < 4; i++) walk(home);
  for (let i = 0; i < 3; i++) side(home);
  assert.deepEqual([home.inning, home.half, home.over], [3, 0, false]);
  assert.deepEqual(types(side(home)).slice(-1), ["over"]);
  assert.deepEqual(home.score, [0, 1]);
  assert.deepEqual(home.line, [[0, 0, 0], [1, 0]]);

  // Behind or level in the bottom of the third, the home team wins the moment it goes ahead.
  const walkOff = game();
  for (let i = 0; i < 5; i++) side(walkOff);
  assert.deepEqual([walkOff.inning, walkOff.half], [3, 1]);
  for (let i = 0; i < 3; i++) walk(walkOff);
  assert.equal(walkOff.over, false);
  const last = walk(walkOff);
  assert.deepEqual(types(last), ["ball", "ball", "ball", "walk", "over"]);
  assert.deepEqual(last.at(-1), { type: "over", score: [0, 1], winner: 1 });
  assert.equal(walkOff.outs, 0);
});

/** A whole game with nobody at the controls (or only the pet's team played by the rules' own hands). */
function play(options) {
  const g = createGame(options);
  const seen = [];
  for (let n = 0; !g.over; n++) {
    assert.ok(n < 2000, "a game ends");
    const pitch = makePitch(g, autoPitch(g));
    seen.push(...deliver(g, pitch, autoSwing(g, pitch)));
  }
  return { g, seen };
}

test("teams left to themselves play whole games with scores like baseball", () => {
  const total = { games: 0, runs: 0, hits: 0, homers: 0, strikeouts: 0, walks: 0, outs: 0, draws: 0, kinds: {} };
  for (let k = 0; k < 300; k++) {
    const order = FIGHTERS.map((id, i) => FIGHTERS[(i * 3 + k) % 10]);
    const teams = [{ lineup: order.slice(0, 5), pitcher: order[2] }, { lineup: order.slice(5), pitcher: order[7] }];
    const { g, seen } = play({ teams, level: LEVELS[k % 3], seed: 500 + k, human: null });
    total.games += 1;
    total.runs += g.score[0] + g.score[1];
    total.hits += g.hits[0] + g.hits[1];
    total.homers += g.homers[0] + g.homers[1];
    if (g.score[0] === g.score[1]) total.draws += 1;
    // The line score adds up, and the game ended as the rules say.
    for (const team of [0, 1]) assert.equal(g.line[team].reduce((a, b) => a + b, 0), g.score[team]);
    assert.equal(g.line[0].length, 3);
    assert.ok(g.line[1].length === 3 || (g.line[1].length === 2 && g.score[1] > g.score[0]));
    const over = seen.at(-1);
    assert.equal(over.type, "over");
    assert.deepEqual(over.score, g.score);
    assert.equal(seen.filter((e) => e.type === "side").length, g.line[0].length + g.line[1].length - 1);
    let outs = 0;
    for (const e of seen) {
      if (e.type === "strikeout") {
        total.strikeouts += 1;
        outs += 1;
      } else if (e.type === "walk") total.walks += 1;
      else if (e.type === "play") {
        outs += e.play.outs;
        total.kinds[e.play.kind] = (total.kinds[e.play.kind] ?? 0) + 1;
        assert.ok(e.play.outs >= 0 && e.play.outs <= 2 && e.play.runs >= 0 && e.play.runs <= 4);
        assert.equal(e.play.scored.length, e.play.runs);
        // Nobody is on two bases, and nobody shares one.
        const on = e.play.bases.filter((slot) => slot !== null);
        assert.equal(new Set(on).size, on.length);
        for (const move of e.play.moves) assert.ok(move.t1 > move.t0 && move.to > move.from);
        for (const toss of e.play.throws) assert.ok(toss.t1 > toss.t0);
      }
    }
    total.outs += outs;
    const walkedOff = g.half === 1 && g.score[1] > g.score[0] && g.line[1].length === 3;
    if (!walkedOff) assert.equal(outs, 3 * (g.line[0].length + g.line[1].length));
  }
  const perTeam = total.runs / total.games / 2;
  assert.ok(perTeam > 0.6 && perTeam < 2.5, `${perTeam.toFixed(2)} runs a team a game`);
  const average = total.hits / (total.hits + total.outs);
  assert.ok(average > 0.22 && average < 0.38, `hits ${average.toFixed(3)} of the time`);
  assert.ok(total.strikeouts / total.outs > 0.05 && total.strikeouts / total.outs < 0.4, `${total.strikeouts} strikeouts in ${total.outs} outs`);
  assert.ok(total.homers > total.games * 0.05 && total.homers < total.games * 1.2, `${total.homers} home runs in ${total.games} games`);
  assert.ok(total.draws < total.games * 0.45, `${total.draws} draws in ${total.games} games`);
  // Every kind of play turns up.
  for (const kind of ["homer", "liner", "fly", "ground", "single", "double", "dp", "choice"]) assert.ok(total.kinds[kind] > 0, `${kind}: ${total.kinds[kind]}`);
});

test("the pet's team is weaker on easy and stronger on hard", () => {
  // The pet's batters against the same automatic pitching (the player's side is the same in each).
  const petRuns = (level) => {
    let runs = 0, hits = 0, outs = 0;
    for (let k = 0; k < 250; k++) {
      const { g, seen } = play({ level, seed: 900 + k, human: 0 });
      runs += g.score[1];
      hits += g.hits[1];
      for (const e of seen) {
        if (e.type === "strikeout" && e.batter.team === 1) outs += 1;
        if (e.type === "play" && e.play.batter.team === 1) outs += e.play.outs;
      }
    }
    return { runs, average: hits / (hits + outs) };
  };
  const easy = petRuns("easy"), normal = petRuns("normal"), hard = petRuns("hard");
  assert.ok(easy.average < normal.average && normal.average < hard.average, `${easy.average.toFixed(3)} < ${normal.average.toFixed(3)} < ${hard.average.toFixed(3)}`);
  assert.ok(easy.runs < hard.runs);
  assert.ok(easy.average > 0.12 && hard.average < 0.45);
  assert.equal(createGame({ level: "nonsense" }).level, "normal");
  // Left alone, a team throws its own pitches around the zone and swings at what looks hittable.
  const g = createGame({ seed: 5 });
  let swings = 0, takes = 0, wide = 0;
  for (let i = 0; i < 400; i++) {
    const call = autoPitch(g);
    assert.ok(playerOf(pitcher(g)).pitches.includes(call.type));
    assert.ok(call.timing >= 0 && call.timing <= 1 && Math.abs(call.aim.x) <= 1.5 && Math.abs(call.aim.y) <= 1.5);
    const pitch = makePitch(g, call);
    if (!isStrike(pitch.end)) wide += 1;
    const swing = autoSwing(g, pitch);
    if (!swing) takes += 1;
    else {
      swings += 1;
      assert.ok(Number.isFinite(swing.x) && Number.isFinite(swing.y) && Number.isFinite(swing.dt));
    }
  }
  assert.ok(swings > 150 && takes > 40 && wide > 60, `${swings} swings, ${takes} takes, ${wide} out of the zone`);
});

test("the result is checked by the server and told to the diary", () => {
  assert.ok(GAMES.includes("mochibaseball"));
  const result = (extra) => ({ level: "normal", captain: "panda", rival: "pizza", runs: 3, petRuns: 1, hits: 5, homers: 1, won: true, ...extra });
  assert.deepEqual(validatePlay("mochibaseball", result()), { gain: 25, summary: { level: "normal", captain: "panda", rival: "pizza", runs: 3, petRuns: 1, hits: 5, homers: 1, won: true } });
  const gain = (extra) => validatePlay("mochibaseball", result(extra)).gain;
  // Runs are worth a little, a draw a little more, and winning more still on a harder level.
  assert.deepEqual([0, 1, 2].map((runs) => gain({ runs, petRuns: 4, hits: 3, homers: 0, won: false })), [12, 14, 16]);
  assert.equal(gain({ runs: 2, petRuns: 2, won: false }), 18);
  assert.deepEqual(LEVELS.map((level) => gain({ level })), [21, 25, 30]);
  assert.equal(gain({ level: "hard", runs: 30, hits: 40, homers: 9 }), 34, "a rout is worth no more than a good win");
  for (const bad of [
    result({ level: "veryhard" }),
    result({ captain: "dragon" }),
    result({ rival: "panda" }), // the pet never picks the player's captain
    result({ runs: -1 }),
    result({ runs: 2.5 }),
    result({ petRuns: 100 }),
    result({ hits: "many" }),
    result({ homers: 4 }), // more home runs than runs
    result({ runs: 9, hits: 2, homers: 3 }), // more home runs than hits
    result({ won: false }), // ahead is won
    result({ runs: 1, petRuns: 1 }), // level is not
    result({ won: "yes" }),
    {},
  ]) assert.throws(() => validatePlay("mochibaseball", bad), { code: "invalid" }, JSON.stringify(bad));

  const told = describeGame({ game: "mochibaseball", level: "hard", captain: "panda", rival: "pizza", runs: 1, petRuns: 4, hits: 3, homers: 1, won: false });
  assert.match(told.game, /^Mochi Baseball .*three innings.* on hard$/);
  assert.equal(told.playersCaptain, "Panda Mochi (China)");
  assert.equal(told.myCaptain, "Pizza Mochi (Italy)");
  assert.equal(told.scorePlayerVsMe, "1-4");
  assert.equal(told.winner, "me");
  assert.equal(told.playersHomeRuns, 1);
  assert.equal(describeGame({ game: "mochibaseball", level: "easy", captain: "mochi", rival: "rocket", runs: 2, petRuns: 0, homers: 0, won: true }).winner, "the player");
  assert.equal(describeGame({ game: "mochibaseball", level: "normal", captain: "mochi", rival: "rocket", runs: 2, petRuns: 2, homers: 0, won: false }).winner, "nobody (a draw)");
});

test("the game is on the play menu, with every line it says in both languages", () => {
  const read = (file) => fs.readFileSync(new URL(`../public/${file}`, import.meta.url), "utf8");
  assert.match(read("index.html"), /data-game="mochibaseball"/);
  assert.match(read("app.js"), /mochibaseball: startMochibaseball/);
  assert.match(read("sound.js"), /^ {2}mochibaseball: tune\(/m);
  const source = read("games/mochibaseball.js");
  const keys = new Set([...source.matchAll(/"((?:ball|fight|star|play|race)\.[A-Za-z0-9.]+)"/g)].map((m) => m[1]));
  for (const tail of ["strike", "ball", "foul", "strikeout", "walk", "out", "single", "double", "triple", "inside", "homer", "dp", "sacfly", "change", "nice", "sweet", "walkoff"]) keys.add(`ball.call.${tail}`);
  for (const mark of ["contact", "power", "speed", "velocity", "control"]) keys.add(`ball.mark.${mark}`);
  for (const key of ["play.mochibaseball", "play.mochibaseball.desc", "react.mochibaseball.win", "react.mochibaseball.lose", "react.mochibaseball.draw"]) keys.add(key);
  assert.ok(keys.size > 40, `${keys.size} lines`);
  for (const key of keys) {
    if (key.endsWith(".")) continue; // the start of a key that is put together
    for (const [language, dictionary] of Object.entries(dictionaries)) assert.equal(typeof dictionary[key], "string", `${language}: ${key}`);
  }
  // And nothing in the dictionary that the game never says.
  for (const key of Object.keys(dictionaries.en)) {
    if (!key.startsWith("ball.")) continue;
    assert.ok(dictionaries.ja[key], `ja: ${key}`);
    const stem = key.split(".").slice(0, 2).join(".");
    assert.ok(source.includes(`"${key}"`) || source.includes(`"${stem}.`) || source.includes(`\`${stem}.`), `${key} is used`);
  }
});
