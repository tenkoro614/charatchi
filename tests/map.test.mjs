// マップ (server/map.mjs, public/map/, docs/map-spec.md): the catalogue of spots, the roads, what a trip needs and
// gives, leaving and coming home, the plans it skips, the memory it makes.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { RULES, MINUTE, HOUR } from "../server/rules.mjs";
import { createSave, advance, publicState, applyPlay, applyPat, closeDay, settleTrips, journalView } from "../server/sim.mjs";
import { atDay, dayKey } from "../server/clock.mjs";
import { planAt, plansView, petPlanBrief, homePlans, plansOfDay } from "../server/plans.mjs";
import { walletOf } from "../server/shop.mjs";
import { addDevice, collectNotices, wordNotice, AWAY_MS } from "../server/notify.mjs";
import { ACTIVITIES, activityCards, activitiesOfDay, activityRecall } from "../server/activities.mjs";
import { canGo, startTrip, callBack, syncTrips, markTripSeen, mapView, tripNotice, awayAt, pruneTrips, unreadTrips, readTrips } from "../server/map.mjs";
import { SPOTS, CATEGORIES, AREAS, AREA_LABELS, spotOf, openOn, spotsOn } from "../public/map/spots.js";
import { WORLD, ROADS } from "../public/map/roads.js";
import { MAP_RULES as M, routeOf, lengthOf, walkMin, termsOf, paceOf, tripTimes, phaseOf, positionOf, plansInside, ratingOf } from "../public/map/trip.js";
import { metOf } from "../server/firsts.mjs";
import { CAST_IDS } from "../public/cast.js";
import { MOCHI } from "../public/shows/feed.js";
import { ERRORS } from "../server/errors.mjs";
import { startApp, settle } from "./helpers.mjs";

const TZ = "Asia/Tokyo";
const DAY1 = "2026-12-20";
const START = atDay(DAY1, 9, 0, TZ);
const codeOf = (fn) => { try { fn(); } catch (error) { return error.code; } return null; };
const read = (name) => readFileSync(new URL(`../public/${name}`, import.meta.url), "utf8");
const count = (text) => [...text].length;

/** A pet with its first, quick outing behind it (server/firsts.mjs), so a trip takes its usual time; `first`: not yet. */
function fresh({ hanamaru = 5, at = START, first = false } = {}) {
  const state = createSave({ name: "モチ", realNow: at, tz: TZ });
  walletOf(state).hanamaru = hanamaru;
  if (!first) state.met.outing = true;
  return state;
}
const now = (state) => state.sim.t;
/** Sends the pet to a spot and moves the clock until it is home. */
function visit(state, id) {
  const trip = startTrip(state, now(state), id);
  advance(state, trip.homeAt);
  return trip;
}
/** A plan of the pet's own, at a time today. */
function petPlan(state, time, type = "solo") {
  state.seq += 1;
  const plan = { id: `y${state.seq}`, owner: "pet", type, ref: null, title: { ja: "おひるね", en: "A nap" }, lines: { why: {}, invite: { ja: "ねるね", en: "Nap" }, done: { ja: "ねた", en: "Napped" }, missed: { ja: "…", en: "…" } }, dayKey: DAY1, time, createdAt: now(state), status: "planned", doneAt: null, stop: false, said: {} };
  (state.plans ??= []).push(plan);
  return plan;
}

// ---------------------------------------------------------------- the catalogue

const LIMITS = { name: 14, blurb: 30, about: 90, hours: 20, review: 50, leave: 40, did: 40, feel: 60, back: 40 };
const EMOJI = /\p{Extended_Pictographic}/u;

test("the catalogue: every spot has the same complete shape, in both languages, within its lengths", () => {
  assert.ok(SPOTS.length >= 20 && SPOTS.length <= 100);
  assert.equal(new Set(SPOTS.map((s) => s.id)).size, SPOTS.length);
  const symbols = new Set([...read("assets/map/icons.svg").matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]));
  const words = (spot, what, text, max) => {
    assert.ok(text?.ja && text?.en, `${spot.id}.${what}`);
    assert.ok(count(text.ja) <= max, `${spot.id}.${what} is ${count(text.ja)} characters (at most ${max}): ${text.ja}`);
    assert.ok(count(text.en) <= max * 2.2, `${spot.id}.${what} (en) is too long: ${text.en}`);
    assert.ok(!EMOJI.test(text.ja + text.en), `${spot.id}.${what} has an emoji`);
  };
  for (const spot of SPOTS) {
    assert.match(spot.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(CATEGORIES[spot.cat], `${spot.id}.cat`);
    assert.ok(AREAS[spot.area] && AREA_LABELS[spot.area], `${spot.id}.area`);
    assert.ok(spot.road === "home" || ROADS[spot.road], `${spot.id}.road`);
    assert.ok(spot.at.every((v) => v >= 20 && v <= WORLD.size - 20), `${spot.id}.at is inside the world`);
    assert.ok([1, 2, 3].includes(spot.rank), `${spot.id}.rank`);
    assert.match(spot.since, /^\d{4}-\d\d-\d\d$/);
    for (const key of ["name", "blurb", "about", "hours"]) words(spot, key, spot[key], LIMITS[key]);
    assert.equal(spot.photo, `/assets/map/spots/${spot.id}.svg`);
    assert.ok(existsSync(new URL(`../public${spot.photo}`, import.meta.url)), `${spot.id} has no picture`);
    assert.ok(spot.stand.every((v) => v >= 0 && v <= 100));
    // A friend's place belongs to one member of the cast, and nobody has two.
    assert.equal(spot.friend !== null, spot.cat === "friend", `${spot.id}.friend`);
    if (spot.friend) assert.ok(CAST_IDS.includes(spot.friend) && MOCHI[spot.friend], `${spot.id}.friend`);
    // Three reviews by three different members of the cast, never by whoever lives there.
    assert.equal(spot.reviews.length, 3, spot.id);
    assert.equal(new Set(spot.reviews.map((r) => r.by)).size, 3, `${spot.id}: one review each`);
    for (const review of spot.reviews) {
      assert.ok(CAST_IDS.includes(review.by) && MOCHI[review.by], `${spot.id}: ${review.by}`);
      assert.notEqual(review.by, spot.friend, `${spot.id}: nobody reviews its own place`);
      assert.ok(Number.isInteger(review.stars) && review.stars >= 2 && review.stars <= 5, `${spot.id}: stars`);
      words(spot, `review by ${review.by}`, review, LIMITS.review);
    }
    assert.ok(spot.leave.length >= 2, spot.id);
    for (const line of spot.leave) words(spot, "leave", line, LIMITS.leave);
    assert.ok(spot.events.length >= 3, spot.id);
    assert.equal(new Set(spot.events.map((e) => e.id)).size, spot.events.length, spot.id);
    for (const event of spot.events) {
      for (const key of ["did", "feel", "back"]) words(spot, `${event.id}.${key}`, event[key], LIMITS[key]);
      assert.ok([3, 4, 5].includes(event.stars), `${spot.id}.${event.id}.stars`);
      assert.ok(event.found === null || symbols.has(`found-${event.found}`), `${spot.id}: no drawing for "${event.found}"`);
    }
    // What it costs and gives stays within the map's bounds; a spot dearer than its category gives more than it.
    const base = M.terms[spot.cat];
    const terms = termsOf(spot);
    assert.ok(Number.isInteger(terms.fee) && terms.fee >= 0 && terms.fee <= M.feeMax, `${spot.id}.fee`);
    if (spot.gives) {
      assert.ok(spot.gives.happiness >= 4 && spot.gives.happiness <= 16, `${spot.id}.gives`);
      assert.deepEqual(Object.keys(spot.gives), ["happiness"], `${spot.id}: a visit gives ごきげん and nothing else`);
    }
    if (terms.fee > base.fee) assert.ok(spot.gives.happiness > base.happiness, `${spot.id}: a fee must buy something`);
    if (spot.cat === "nature") assert.equal(terms.fee, 0, `${spot.id}: scenery is free`);
  }
  assert.equal(new Set(SPOTS.filter((s) => s.friend).map((s) => s.friend)).size, SPOTS.filter((s) => s.friend).length);
  // Nobody writes more than nine reviews in the whole map.
  const written = {};
  for (const review of SPOTS.flatMap((s) => s.reviews)) written[review.by] = (written[review.by] ?? 0) + 1;
  for (const [by, n] of Object.entries(written)) assert.ok(n <= 9, `${by} wrote ${n} reviews`);
  // No two pins stand on top of each other, and none on home.
  for (const a of SPOTS) {
    assert.ok(Math.hypot(a.at[0] - WORLD.home[0], a.at[1] - WORLD.home[1]) >= 30, `${a.id} is on top of home`);
    for (const b of SPOTS) if (a.id < b.id) assert.ok(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) >= 30, `${a.id} and ${b.id} are too close`);
  }
  for (const cat of Object.values(CATEGORIES)) assert.ok(cat.name.ja && cat.name.en && symbols.has(`pin-${cat.icon}`));
  assert.ok(existsSync(new URL("../public/assets/map/world.svg", import.meta.url)), "the ground of the world");
});

test("a spot is on the map from the day it opens", () => {
  const later = { ...SPOTS[0], since: "2027-01-10" };
  assert.equal(openOn(later, "2027-01-09"), false);
  assert.equal(openOn(later, "2027-01-10"), true);
  assert.equal(spotsOn("2026-01-01").length, 0);
  assert.equal(spotsOn("2030-01-01").length, SPOTS.length);
  assert.equal(spotOf("park").id, "park");
  assert.equal(spotOf("nowhere"), null);
});

// ---------------------------------------------------------------- roads and the pure rules

test("the roads are a tree that grows from home: one way to every spot", () => {
  for (const [id, road] of Object.entries(ROADS)) {
    assert.ok(["walk", "swim", "climb"].includes(road.by), id);
    let at = id;
    for (let i = 0; at !== "home"; i += 1) {
      assert.ok(ROADS[at] && i < 40, `${id} does not lead home`);
      at = ROADS[at].from;
    }
  }
  for (const spot of SPOTS) {
    const route = routeOf(spot);
    assert.deepEqual(route[0].at, WORLD.home);
    assert.deepEqual(route.at(-1).at, spot.at);
    assert.ok(lengthOf(route) > 0);
    assert.ok(walkMin(spot) >= 5 && walkMin(spot) <= 60 && walkMin(spot) % 5 === 0, spot.id);
  }
  assert.equal(walkMin(spotOf("fountain")), 5, "the nearest");
  assert.ok(walkMin(spotOf("lighthouse")) > walkMin(spotOf("beach")), "farther along the same road is a longer walk");
  assert.throws(() => routeOf({ id: "lost", at: [1, 1], road: "nowhere" }));
});

test("what a trip needs and gives: ごきげん to set out, a category's terms, a spot's own, the far bonus", () => {
  const park = termsOf(spotOf("park"));
  assert.equal(park.need, (park.walkMin * 2) / 5, "1 ごきげん needed for every 5 minutes walked, both ways");
  assert.deepEqual(Object.keys(park).sort(), ["fee", "gives", "need", "stayMin", "walkMin"], "no おなか anywhere in a trip's terms");
  assert.deepEqual([park.fee, Object.keys(park.gives)], [0, ["happiness"]]);
  assert.equal(park.gives.happiness, M.terms.play.happiness + Math.floor(park.walkMin / 10));
  assert.equal(park.stayMin, M.stay.play);
  // A place with food is a place like any other: it needs the ごきげん for its walk too.
  const bakery = termsOf(spotOf("bakery"));
  assert.deepEqual([bakery.fee, bakery.need], [1, Math.round((bakery.walkMin * 2) / 5)]);
  // A spot's own fee and gifts win over its category's.
  const mall = termsOf(spotOf("mall"));
  assert.equal(mall.fee, 2);
  assert.equal(mall.gives.happiness, 14 + Math.floor(mall.walkMin / 10));
  // A plain shop takes the category's.
  assert.deepEqual(termsOf({ id: "x", cat: "shop", at: [520, 470], road: "center" }).fee, M.terms.shop.fee);
  // The farthest walk asks for a fifth of the meter at most, and no visit ever leaves the pet less cheerful.
  for (const spot of SPOTS) {
    const terms = termsOf(spot);
    assert.ok(terms.need >= 1 && terms.need <= 20 && terms.gives.happiness > 0, spot.id);
  }
});

test("a trip is four times; the phase and the place on the map follow from them", () => {
  const spot = spotOf("beach");
  const trip = tripTimes(spot, START);
  const walk = walkMin(spot) * MINUTE;
  assert.deepEqual([trip.arriveAt - START, trip.departAt - trip.arriveAt, trip.homeAt - trip.departAt], [walk, M.stay.nature * MINUTE, walk]);
  assert.equal(phaseOf(trip, START), "going");
  assert.equal(phaseOf(trip, trip.arriveAt), "there");
  assert.equal(phaseOf(trip, trip.departAt), "returning");
  assert.equal(phaseOf(trip, trip.homeAt), "home");
  assert.deepEqual(positionOf(trip, spot, START).at, [...WORLD.home]);
  assert.deepEqual(positionOf(trip, spot, trip.arriveAt + 1).at, spot.at);
  const half = positionOf(trip, spot, START + walk / 2);
  assert.ok(half.at[0] > WORLD.home[0] && half.at[0] < spot.at[0], "half-way there, heading east");
  assert.equal(half.dir, 1);
  assert.equal(positionOf(trip, spot, trip.departAt + walk / 2).dir, -1, "and west on the way back");
  assert.deepEqual(positionOf(trip, spot, trip.homeAt + 5).at, [...WORLD.home]);
});

test("the stars of a spot are the cast's three reviews, and the pet's own once it has been", () => {
  const spot = { reviews: [{ stars: 2 }, { stars: 5 }, { stars: 4 }] };
  assert.deepEqual(ratingOf(spot), { stars: 3.7, count: 3 });
  assert.deepEqual(ratingOf(spot, 5), { stars: 4, count: 4 });
});

// ---------------------------------------------------------------- leaving

test("the pet leaves: the fee is paid, the four times are fixed, the outing is on the calendar", () => {
  const state = fresh({ hanamaru: 5 });
  const trip = startTrip(state, now(state), "mall");
  assert.equal(walletOf(state).hanamaru, 3, "the mall costs 2");
  assert.deepEqual([trip.status, trip.reached, trip.to, trip.cat, trip.fee], ["out", true, "mall", "shop", 2]);
  assert.equal(trip.homeAt, tripTimes(spotOf("mall"), START).homeAt);
  const plan = state.plans.find((p) => p.id === trip.plan);
  assert.deepEqual([plan.owner, plan.kind, plan.trip, plan.dayKey, plan.time, plan.status], ["pet", "outing", trip.id, DAY1, "09:00", "planned"]);
  assert.match(plan.title.ja, /^おでかけ：もちもちモール$/);
  const view = publicState(state, START, {});
  assert.deepEqual([view.pet.status, view.pet.away, view.pet.asleep], ["away", true, false]);
  assert.equal(view.map.out.to, "mall");
  assert.equal(view.map.out.event, null, "what happens there is a surprise until it is home");
  assert.ok(view.map.out.note.ja);
  assert.equal(view.map.back, null);
  // On the calendar it is an outing with a footprint, and the calendar's number does not count it.
  const row = plansView(state, now(state)).plans.find((p) => p.id === plan.id);
  assert.deepEqual([row.kind, row.icon, row.trip], ["outing", "footprint", trip.id]);
  assert.equal(view.badges.plans, 0);
});

test("when the pet cannot leave, it says why", () => {
  const go = (state, id = "park") => codeOf(() => canGo(state, now(state), id));
  assert.equal(go(fresh(), "nowhere"), "mapNoSpot");
  assert.equal(go(fresh({ at: atDay("2026-12-01", 9, 0, TZ) })), "mapNoSpot", "a spot that has not opened yet");
  assert.equal(go(fresh({ at: atDay(DAY1, 23, 0, TZ) })), "mapAsleep");
  assert.equal(go(fresh({ at: atDay(DAY1, 6, 30, TZ) })), "mapAsleep");
  // Not in the mood: ごきげん one under what the walk asks for. Exactly at it, it goes, and the walk takes none away.
  const glum = fresh();
  const far = termsOf(spotOf("lighthouse"));
  glum.pet.happiness = far.need - 1;
  assert.equal(go(glum, "lighthouse"), "mapGlum");
  try {
    canGo(glum, now(glum), "lighthouse");
  } catch (error) {
    assert.equal(error.extra.short, 1, "it says how much is missing");
  }
  glum.pet.happiness = far.need;
  assert.equal(go(glum, "lighthouse"), null);
  visit(glum, "lighthouse");
  assert.equal(Math.round(glum.pet.happiness), far.need + far.gives.happiness);
  // With none at all it goes nowhere, not even to where there is food.
  const flat = fresh();
  flat.pet.happiness = 0;
  assert.equal(go(flat, "bakery"), "mapGlum");
  assert.equal(go(flat, "fountain"), "mapGlum");
  // One はなまる short.
  assert.equal(go(fresh({ hanamaru: 1 }), "mall"), "mapShort");
  assert.equal(go(fresh({ hanamaru: 2 }), "mall"), null);
  // An old save's おなか is never a reason to stay home.
  const old = fresh();
  old.pet.fullness = 0;
  assert.equal(go(old, "lighthouse"), null);
  // Already out.
  const out = fresh();
  startTrip(out, now(out), "park");
  assert.equal(go(out, "fountain"), "mapOut");
  for (const code of ["mapNoSpot", "mapAsleep", "mapOut", "mapHome", "mapGlum", "mapShort", "mapLate", "mapTired", "away"]) assert.ok(ERRORS[code][1] && ERRORS[code][2], code);
});

test("bedtime: a trip must be home by 21:00, so a near spot stays possible later than a far one", () => {
  const at = (h, m) => fresh({ at: atDay(DAY1, h, m, TZ) });
  const takes = (id) => tripTimes(spotOf(id), 0).homeAt / MINUTE;
  assert.equal(takes("fountain"), 40);
  // Leaving so that it is home at exactly 21:00 is allowed; a minute later is not.
  const last = at(20, 20);
  assert.equal(codeOf(() => canGo(last, now(last), "fountain")), null);
  const late = fresh({ at: atDay(DAY1, 20, 21, TZ) });
  assert.equal(codeOf(() => canGo(late, now(late), "fountain")), "mapLate");
  const evening = at(19, 0);
  assert.equal(codeOf(() => canGo(evening, now(evening), "fountain")), null);
  assert.equal(codeOf(() => canGo(evening, now(evening), "lighthouse")), "mapLate");
  assert.equal(mapView(evening, now(evening)).lastHomeAt, atDay(DAY1, 21, 0, TZ));
  // A newborn kept up on its first night must be home before it falls asleep: its quick first outing fits, a
  // long one late in its 40 minutes does not.
  const born = atDay(DAY1, 23, 0, TZ);
  const newborn = createSave({ name: "モチ", realNow: born, tz: TZ, intro: true });
  assert.equal(mapView(newborn, born).lastHomeAt, born + RULES.intro.awakeMs);
  assert.equal(codeOf(() => canGo(newborn, born, "fountain")), null);
  assert.equal(codeOf(() => canGo(newborn, born + 30 * MINUTE, "lighthouse")), "mapLate");
  assert.equal(codeOf(() => canGo(newborn, born + 41 * MINUTE, "fountain")), "mapAsleep");
});

test("the first outing is a quick one: the pet runs, at the same price, and the next takes its usual time", () => {
  const takes = (id, first) => tripTimes(spotOf(id), 0, { first }).homeAt / MINUTE;
  assert.deepEqual(paceOf(spotOf("fountain"), { first: true }), { walkMin: 1, stayMin: 3 });
  assert.deepEqual([takes("fountain", true), takes("park", true), takes("lighthouse", true)], [5, 7, 14]);
  assert.ok(SPOTS.every((spot) => takes(spot.id, true) <= 15 && takes(spot.id, true) < takes(spot.id, false)));
  assert.deepEqual(paceOf(spotOf("park")), { walkMin: termsOf(spotOf("park")).walkMin, stayMin: termsOf(spotOf("park")).stayMin });

  const state = fresh({ first: true });
  assert.equal(mapView(state, START).first, true);
  const before = { hanamaru: walletOf(state).hanamaru };
  const trip = startTrip(state, now(state), "park");
  assert.equal(trip.homeAt - trip.leaveAt, 7 * MINUTE);
  assert.equal(trip.walkMin, termsOf(spotOf("park")).walkMin, "the memory still says how far the park is");
  advance(state, trip.homeAt);
  // What it took and gave is what the park always takes and gives.
  assert.equal(trip.delta.happiness, Math.min(termsOf(spotOf("park")).gives.happiness, 100 - 80));
  assert.ok(!("fullness" in trip.delta));
  assert.equal(walletOf(state).hanamaru, before.hanamaru + RULES.shop.earn.spot);
  assert.equal(metOf(state).outing, true);
  assert.equal(mapView(state, now(state)).first, false);
  const next = startTrip(state, now(state), "fountain");
  assert.equal(next.homeAt - next.leaveAt, 40 * MINUTE);

  // A save from before the first outing was kept: quick if the pet has never been anywhere, usual if it has.
  const old = fresh({ first: true });
  delete old.met;
  assert.equal(mapView(old, START).first, true);
  old.spots = { pond: { n: 1, event: "frog", stars: 4, dayKey: DAY1 } };
  assert.equal(mapView(old, START).first, false);
});

test("a new pet whose first photo is turning into its first evolution stays in", () => {
  const state = createSave({ name: "モチ", realNow: START, tz: TZ, intro: true });
  state.intro.first = "queued";
  assert.equal(codeOf(() => canGo(state, START, "fountain")), "mapTingly");
  state.intro.first = "done";
  assert.equal(codeOf(() => canGo(state, START, "fountain")), null);
  assert.ok(ERRORS.mapTingly);
});

test("three trips a day, and a fresh three the next morning", () => {
  const state = fresh();
  for (const id of ["fountain", "bakery", "fountain"]) visit(state, id);
  assert.equal(mapView(state, now(state)).left, 0);
  assert.equal(codeOf(() => canGo(state, now(state), "fountain")), "mapTired");
  advance(state, atDay("2026-12-21", 9, 0, TZ));
  assert.equal(mapView(state, now(state)).left, 3);
  assert.equal(codeOf(() => canGo(state, now(state), "fountain")), null);
});

// ---------------------------------------------------------------- while it is out

test("while the pet is out its meters do not move, and everything that needs it at home is refused", () => {
  const state = fresh();
  const before = { happiness: state.pet.happiness, hanamaru: walletOf(state).hanamaru };
  const trip = startTrip(state, now(state), "beach");
  advance(state, trip.homeAt - MINUTE);
  assert.deepEqual({ happiness: state.pet.happiness, hanamaru: walletOf(state).hanamaru }, before);
  assert.equal(awayAt(state, now(state)), true);
  assert.equal(codeOf(() => applyPlay(state, now(state), "starcatch", { score: 3, caught: 3, missed: 0 })), "away");
  assert.equal(codeOf(() => applyPat(state, now(state), START + HOUR)), "away");
  // The care of the day is not counted while it is away either.
  const minutes = state.days[DAY1].care.minutes;
  assert.equal(minutes, 0);
  // Home: the same step that ends the trip does not let the meters slip first.
  advance(state, trip.homeAt);
  assert.equal(awayAt(state, now(state)), false);
  const terms = termsOf(spotOf("beach"));
  const home = Math.min(100, before.happiness + terms.gives.happiness);
  assert.equal(state.pet.happiness, home);
  // And from then on they fall again as on any day.
  advance(state, trip.homeAt + HOUR);
  assert.equal(Math.round(state.pet.happiness * 100) / 100, home - RULES.decay.happiness);
});

test("a pet whose ごきげん is low does not call the player while it is out", () => {
  const state = fresh();
  state.pet.happiness = 26; // under the low line, and enough for the walk
  addDevice(state, { endpoint: "https://push.test/1", keys: {}, lang: "ja" });
  const trip = startTrip(state, now(state), "fountain");
  advance(state, trip.arriveAt);
  assert.deepEqual(collectNotices(state, state.clock.seen + AWAY_MS + 1).map((n) => n.kind), []);
});

// ---------------------------------------------------------------- coming home

test("coming home: the event of the visit, the meters, the first-visit はなまる, the calendar, the day", () => {
  const state = fresh({ hanamaru: 5 });
  state.pet.happiness = 50;
  const trip = visit(state, "park");
  const spot = spotOf("park");
  const terms = termsOf(spot);
  assert.deepEqual([trip.status, trip.reached, trip.event, trip.stars], ["home", true, spot.events[0].id, spot.events[0].stars]);
  assert.deepEqual(trip.delta, { happiness: terms.gives.happiness, hanamaru: 1 });
  assert.equal(walletOf(state).hanamaru, 6, "the first time at a spot earns one");
  assert.deepEqual(state.spots.park, { n: 1, event: spot.events[0].id, stars: spot.events[0].stars, dayKey: DAY1 });
  assert.equal(state.plans.find((p) => p.id === trip.plan).status, "done");
  assert.deepEqual(state.days[DAY1].events.filter((e) => e.type === "trip").map((e) => e.to), ["park"]);
  // The page hears it once, with what happened; then it is seen.
  const view = publicState(state, trip.homeAt, {});
  assert.equal(view.pet.status === "away", false);
  assert.equal(view.map.out, null);
  assert.deepEqual(view.map.back.event.back, spot.events[0].back);
  assert.deepEqual(view.map.back.delta, trip.delta);
  assert.equal(view.badges.diary, 1, "the おもいで icon counts the outing");
  markTripSeen(state, trip.id);
  assert.equal(mapView(state, now(state)).back, null);
  readTrips(state, now(state));
  assert.equal(unreadTrips(state), 0);
  // Settling again changes nothing.
  const again = JSON.stringify(state);
  settleTrips(state, now(state));
  advance(state, now(state) + HOUR);
  assert.equal(walletOf(state).hanamaru, 6);
  assert.equal(JSON.parse(again).spots.park.n, state.spots.park.n);
  // A day with nothing but an outing still gets its diary.
  assert.equal(closeDay(state, DAY1, atDay(DAY1, 22, 0, TZ)), true);
});

test("the events of a spot come in order, one per visit, then round again; the first-visit はなまる comes once", () => {
  const state = fresh({ hanamaru: 0 });
  const spot = spotOf("fountain");
  const seen = [];
  for (let day = 0; day < 2; day += 1) {
    for (let i = 0; i < 2; i += 1) {
      seen.push(visit(state, "fountain").event);
    }
    advance(state, atDay(`2026-12-${21 + day}`, 9, 0, TZ));
  }
  assert.deepEqual(seen, [spot.events[0].id, spot.events[1].id, spot.events[2].id, spot.events[0].id]);
  assert.equal(state.spots.fountain.n, 4);
  assert.equal(state.trips.reduce((sum, trip) => sum + trip.delta.hanamaru, 0), 1);
  // The note it leaves changes from visit to visit too.
  assert.notEqual(state.trips[0].leave, state.trips[1].leave);
});

test("the meters stay within 0–100 and はなまる within its cap", () => {
  const state = fresh({ hanamaru: RULES.shop.cap });
  state.pet.happiness = 98;
  const trip = visit(state, "bakery");
  assert.deepEqual([state.pet.happiness, walletOf(state).hanamaru], [100, RULES.shop.cap]);
  assert.deepEqual(trip.delta, { happiness: 2, hanamaru: 1 }, "the fee went out, the first visit came back in");
});

test("the app can be closed for the whole trip: it still ends once, at its own time", () => {
  const state = fresh();
  const trip = startTrip(state, now(state), "park");
  const terms = termsOf(spotOf("park"));
  advance(state, trip.homeAt + 3 * HOUR);
  assert.equal(trip.status, "home");
  // Three hours of an ordinary day passed after it came home, not before.
  assert.equal(Math.round(state.pet.happiness * 100) / 100, Math.min(100, 80 + terms.gives.happiness) - 3 * RULES.decay.happiness);
  assert.equal(state.days[DAY1].events.filter((e) => e.type === "trip").length, 1);
});

// ---------------------------------------------------------------- calling it back

test("its first outing counts even when it is called back before it arrives: nobody waits for a first memory", () => {
  const state = fresh({ first: true, hanamaru: 5 });
  const trip = startTrip(state, now(state), "park");
  advance(state, now(state) + 20_000); // the guide points at よびもどす as soon as the pet is out
  assert.equal(mapView(state, now(state)).first, true, "still its first outing while it is out");
  callBack(state, now(state));
  settleTrips(state, now(state));
  assert.deepEqual([trip.status, trip.reached, trip.calledBack, trip.homeAt], ["home", true, true, now(state)]);
  assert.ok(trip.event, "it was there: the visit has its event");
  assert.equal(state.spots.park.n, 1);
  assert.equal(activityCards(state).length, 1, "and its memory");
  assert.equal(walletOf(state).hanamaru, 5 - trip.fee + RULES.shop.earn.spot);
  assert.deepEqual([metOf(state).outing, mapView(state, now(state)).first], [true, false]);
  // The next outing is like any other: called back before it arrives, it did not happen.
  const next = startTrip(state, now(state), "fountain");
  advance(state, next.arriveAt - MINUTE);
  callBack(state, now(state));
  settleTrips(state, now(state));
  assert.deepEqual([next.reached, state.spots.fountain], [false, undefined]);
});

test("called back before it arrives: nothing happened, and the fee comes back", () => {
  const state = fresh({ hanamaru: 5 });
  const before = { happiness: state.pet.happiness };
  const trip = startTrip(state, now(state), "mall");
  advance(state, trip.arriveAt - MINUTE);
  callBack(state, now(state));
  settleTrips(state, now(state));
  assert.deepEqual([trip.status, trip.reached, trip.calledBack, trip.event], ["home", false, true, null]);
  assert.equal(walletOf(state).hanamaru, 5);
  assert.deepEqual({ happiness: state.pet.happiness }, before);
  assert.equal(state.plans.some((p) => p.kind === "outing"), false, "the outing leaves the calendar");
  assert.equal(state.spots, undefined);
  assert.deepEqual(activityCards(state), []);
  const view = mapView(state, now(state));
  assert.deepEqual([view.left, view.back.reached, view.back.event], [M.perDay, false, null]);
  assert.equal(codeOf(() => callBack(state, now(state))), "mapHome");
  // It may leave again at once.
  assert.equal(codeOf(() => canGo(state, now(state), "mall")), null);
});

test("called back after it arrived: it is home at once, memory and all", () => {
  const state = fresh();
  const trip = startTrip(state, now(state), "park");
  const planned = trip.homeAt;
  advance(state, trip.arriveAt); // "the same second it arrives" counts as arrived
  callBack(state, now(state));
  settleTrips(state, now(state));
  assert.deepEqual([trip.status, trip.reached, trip.calledBack, trip.homeAt < planned], ["home", true, true, true]);
  assert.equal(state.spots.park.n, 1);
  assert.equal(activityCards(state).length, 1);
  assert.equal(mapView(state, now(state)).left, M.perDay - 1);
});

// ---------------------------------------------------------------- the calendar: plans skipped

test("a plan of the pet's own whose time comes while it is out is skipped", () => {
  const state = fresh();
  const inside = petPlan(state, "09:30");
  const invite = petPlan(state, "10:00", "game");
  const after = petPlan(state, "15:00");
  const cheer = petPlan(state, "09:30", "cheer");
  state.seq += 1;
  const mine = { id: `y${state.seq}`, owner: "player", title: "はいしゃ", note: "", remind: "none", dayKey: DAY1, time: "09:30", createdAt: START, status: "planned", doneAt: null, said: {} };
  state.plans.push(mine);
  const trip = startTrip(state, now(state), "lighthouse"); // 9:00 to 11:20
  assert.ok(trip.homeAt > planAt(state, invite));
  // Told beforehand, on the route card and on the note: the same plans the clock will skip.
  assert.deepEqual(plansInside(state.plans, trip.leaveAt, trip.homeAt, (p) => planAt(state, p)).map((p) => p.id), [inside.id, invite.id]);
  assert.deepEqual(mapView(state, now(state)).out.skips.length, 2);
  advance(state, trip.homeAt);
  assert.deepEqual([inside.status, inside.skip], ["missed", trip.id]);
  assert.deepEqual([invite.status, invite.skip], ["missed", trip.id]);
  assert.deepEqual([after.status, after.skip], ["planned", undefined]);
  assert.equal(cheer.status, "done", "it cheers from wherever it is");
  assert.equal(mine.status, "done", "the player's own plans are never touched");
  // On the calendar it is marked as skipped; the diary hears why and may move it.
  assert.equal(plansView(state, now(state)).plans.find((p) => p.id === inside.id).skipped, true);
  assert.match(plansOfDay(state, DAY1).find((p) => p.title === "A nap").outcome, /skipped/);
  assert.ok(petPlanBrief(state, DAY1).missedToday.every((p) => p.skippedBecause));
  assert.equal(petPlanBrief(state, DAY1).myPlans.some((p) => p.title.startsWith("Outing")), false, "an outing is not one of its diary plans");
});

test("called back before a plan's time: that plan is not skipped; nobody is invited while the pet is out", () => {
  const state = fresh();
  const nap = petPlan(state, "10:30");
  const game = petPlan(state, "08:30", "game"); // open since before it left
  assert.equal(homePlans(state, now(state)).invitation.id, game.id);
  const trip = startTrip(state, now(state), "lighthouse");
  advance(state, trip.arriveAt + MINUTE);
  assert.equal(homePlans(state, now(state)).invitation, null);
  callBack(state, now(state));
  settleTrips(state, now(state));
  assert.equal(nap.status, "planned");
  assert.equal(game.status, "planned", "an invitation from before the trip is still open afterwards");
  assert.equal(homePlans(state, now(state)).invitation.id, game.id);
});

// ---------------------------------------------------------------- the memory, the AI, the notification

test("an outing is a memory like any other: a card, a day for the diary, and what the pet recalls", () => {
  assert.ok(ACTIVITIES.some((a) => a.id === "outings"));
  const state = fresh();
  visit(state, "owl");
  const [card] = activityCards(state);
  const spot = spotOf("owl");
  assert.deepEqual([card.kind, card.icon, card.tone, card.image, card.spot, card.friend], ["outings", "map", "outing", spot.photo, "owl", "owl"]);
  assert.deepEqual(card.title, spot.name);
  assert.deepEqual(card.meta, MOCHI.owl);
  assert.deepEqual(card.note, spot.events[0].feel, "how it felt, in the pet's own words");
  assert.ok(card.facts.ja.includes(spot.events[0].did.ja) && card.facts.ja.includes("★"));
  assert.equal(card.dayKey, DAY1);
  assert.deepEqual(journalView(state).activityKinds.includes("outings"), true);
  const day = activitiesOfDay(state, state.days[DAY1]);
  assert.deepEqual(day.outings, [{ spot: spot.name.en, category: "Friends", withFriend: MOCHI.owl.en, whatHappened: spot.events[0].did.en, howIFelt: spot.events[0].feel.en, starsIGave: spot.events[0].stars }]);
  const recall = activityRecall(state, { key: "2026-12-21", t: now(state) });
  assert.deepEqual(recall.placesIveBeen, [{ spot: spot.name.en, times: 1, lastFelt: spot.events[0].feel.en }]);
  assert.equal(recall.knownSpots.length, SPOTS.filter((s) => openOn(s, DAY1)).length, "the spots that are open that day");
});

test("the player is told once that the pet is home, and not after calling it back", () => {
  const state = fresh();
  addDevice(state, { endpoint: "https://push.test/1", keys: {}, lang: "ja" });
  const trip = visit(state, "park");
  const notices = collectNotices(state, state.clock.seen + AWAY_MS + 1);
  assert.deepEqual(notices.map((n) => n.kind), ["tripBack"]);
  const { message } = wordNotice(notices[0], state, "ja");
  assert.match(message.title, /モチが かえってきたよ/);
  assert.match(message.body, /ぶらぶら こうえん/);
  assert.match(wordNotice(notices[0], state, "en").message.body, /Dilly-Dally Park/);
  assert.deepEqual(collectNotices(state, state.clock.seen + AWAY_MS + 2), []);
  assert.equal(trip.said.back, true);
  // Called back: the player is there.
  const second = startTrip(state, now(state), "park");
  advance(state, second.arriveAt + MINUTE);
  callBack(state, now(state));
  settleTrips(state, now(state));
  assert.equal(tripNotice(state, now(state)), null);
  // With the calendar's notices switched off, this one is off too.
  state.push.plans = false;
  visit(state, "fountain");
  assert.equal(tripNotice(state, now(state)), null);
});

test("old saves have no trips; pruning forgets old trips but never where the pet has been", () => {
  const old = fresh();
  delete old.trips;
  delete old.spots;
  advance(old, START + HOUR);
  const view = publicState(old, START + HOUR, {});
  assert.deepEqual([view.map.out, view.map.back, view.map.spots, view.map.left], [null, null, {}, M.perDay]);
  assert.equal(view.pet.away, false);
  const state = fresh();
  visit(state, "park");
  state.trips = Array.from({ length: M.keep + 50 }, (_, i) => ({ ...state.trips[0], id: `t${i}` }));
  pruneTrips(state);
  assert.equal(state.trips.length, M.keep);
  assert.equal(state.trips.at(-1).id, `t${M.keep + 49}`);
  assert.equal(state.spots.park.n, 1);
});

// ---------------------------------------------------------------- the routes

test("the routes: go, the locks while it is out, back, seen", async () => {
  const ctx = await startApp({ now: atDay(DAY1, 10, 0, "Asia/Tokyo") });
  try {
    await ctx.post("/api/pet", { name: "モチ", tz: TZ });
    const refused = await ctx.post("/api/map/go", { to: "nowhere" });
    assert.deepEqual([refused.status, refused.body.error], [404, "mapNoSpot"]);
    const gone = await ctx.post("/api/map/go", { to: "park" });
    assert.equal(gone.status, 200);
    assert.deepEqual([gone.body.state.pet.status, gone.body.state.map.out.to], ["away", "park"]);
    const play = await ctx.post("/api/play", { game: "starcatch", result: { score: 3, caught: 3, missed: 0 } });
    assert.deepEqual([play.status, play.body.error], [409, "away"]);
    assert.equal((await ctx.post("/api/pat")).body.error, "away");
    assert.equal((await ctx.post("/api/shop/order", { item: "moon-baker" })).body.error, "away");
    assert.equal((await ctx.get("/api/plans")).status, 200, "the calendar stays open");
    assert.equal((await ctx.get("/api/journal")).status, 200, "and the memories");
    // An hour later it is home by itself.
    ctx.advance(HOUR + 5 * MINUTE);
    const home = (await ctx.get("/api/state")).body;
    assert.deepEqual([home.pet.away, home.map.out, home.map.back.to, home.map.back.reached], [false, null, "park", true]);
    const seen = await ctx.post("/api/map/seen", { trip: home.map.back.id });
    assert.equal(seen.body.state.map.back, null);
    assert.equal((await ctx.get("/api/journal")).body.activities.filter((c) => c.kind === "outings").length, 1);
    // Out again and called back at once.
    await ctx.post("/api/map/go", { to: "fountain" });
    const back = await ctx.post("/api/map/back");
    assert.deepEqual([back.body.reached, back.body.state.pet.away, back.body.state.map.back.reached], [false, false, false]);
    assert.equal((await ctx.post("/api/map/back")).body.error, "mapHome");
  } finally {
    await settle(ctx);
    await ctx.app.flush();
    await ctx.close();
  }
});

test("the page: the map's icon, its screen, its words in both languages, and every drawing it names", async () => {
  const { dictionaries } = await import("../public/i18n.js");
  const html = read("index.html");
  for (const id of ["map-btn", "map-dialog", "map-view", "map-world", "map-roads", "map-life", "map-pins", "map-glow", "map-search", "map-chips", "map-sheet-body", "away", "away-sign", "away-note-1", "away-back", "trip-snap", "trip-prop"]) {
    assert.ok(html.includes(`id="${id}"`), `#${id}`);
  }
  const source = read("map.js");
  const keys = new Set([...source.matchAll(/(?:t|pick)\("([a-z]+\.[A-Za-z.]+)"/g), ...html.matchAll(/(?:data-i18n="|:)(map\.[A-Za-z.]+)/g)].map((m) => m[1]));
  assert.ok(keys.size > 40);
  for (const key of [...keys, "action.map", "hint.away", "chat.away", "delta.hanamaru", "plans.state.skipped", "plans.pet.skipped", "memories.filter.outings", "memories.none.outings"]) {
    for (const lang of ["ja", "en"]) assert.ok(dictionaries[lang][key], `${lang} ${key}`);
  }
  for (const key of Object.keys(dictionaries.ja).filter((k) => k.startsWith("map."))) {
    assert.ok(!EMOJI.test(JSON.stringify([dictionaries.ja[key], dictionaries.en[key]])), `${key} has an emoji`);
  }
  // Every drawing the code asks for is in a sprite.
  const own = new Set([...read("assets/map/icons.svg").matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]));
  const app = new Set([...read("assets/icons.svg").matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]));
  for (const id of ["home", "tinymap", ...Object.keys(CATEGORIES).map((cat) => `prop-${cat}`)]) assert.ok(own.has(id), `map icon ${id}`);
  for (const id of ["map", "footprint", "arrow-left", "hanamaru"]) assert.ok(app.has(id), `icon ${id}`);
  // What moves on the map, and what a tap leaves behind.
  const life = [...source.matchAll(/(?:thing|passing)\("([a-z]+)"/g)].map((m) => m[1]);
  assert.ok(life.length >= 6);
  for (const kind of [...life, "heart", "leaf", "flake"]) assert.ok(own.has(`life-${kind}`), `map icon life-${kind}`);
  // Every spot stands on the map as its own small building; none of them is drawn with letters, pictures from outside, or styles.
  const sprite = read("assets/map/landmarks.svg");
  const buildings = new Set([...sprite.matchAll(/<symbol id="lm-([^"]+)" viewBox="0 0 64 64"/g)].map((m) => m[1]));
  for (const id of ["home", "windmill-blades", ...SPOTS.map((spot) => spot.id)]) assert.ok(buildings.has(id), `landmark ${id}`);
  assert.ok(!/<(text|image|style|script|use|linearGradient|radialGradient|filter|clipPath|mask|pattern)\b/.test(sprite), "landmarks are plain shapes");
  assert.ok(!EMOJI.test(sprite));
  // The friend who stands beside a friend's place has a picture.
  for (const spot of SPOTS.filter((s) => s.friend)) assert.ok(existsSync(new URL(`../public/fighters/${spot.friend}/idle.webp`, import.meta.url)), `friend ${spot.friend}`);
  const { SFX } = await import("../public/sound.js");
  for (const name of [...source.matchAll(/sfx\((?:[^"()]*\? )?"([a-z0-9]+)"(?: : "([a-z0-9]+)")?/g)].flatMap((m) => [m[1], m[2]].filter(Boolean))) assert.ok(SFX[name], `sound ${name}`);
});
