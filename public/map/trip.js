// マップ: the pure rules of a trip (docs/map-spec.md §3.3–3.4, §6). Shared by the page and the server, so the card
// the player reads and the check the server makes can never disagree. Nothing in here touches a save.
//
// A trip is FOUR TIMES, fixed when it starts: leaveAt, arriveAt, departAt, homeAt. Where the pet is, what the sign
// says and what is locked all follow from those and the clock (phaseOf, positionOf).
import { WORLD, ROADS } from "./roads.js";

const MINUTE = 60_000;

/** Every number of the map. Times are game minutes. */
export const MAP_RULES = Object.freeze({
  unitsPerMin: 15, // world units walked in one minute
  stay: Object.freeze({ nature: 20, play: 30, shop: 30, friend: 40 }), // minutes at the spot, by category
  // What a spot costs and gives when it says nothing of its own, by category.
  terms: Object.freeze({
    nature: Object.freeze({ fee: 0, happiness: 6, fullness: 0 }),
    play: Object.freeze({ fee: 0, happiness: 8, fullness: 0 }),
    friend: Object.freeze({ fee: 0, happiness: 10, fullness: 0 }),
    shop: Object.freeze({ fee: 1, happiness: 10, fullness: 0 }),
  }),
  hungerPer5: 1, // おなか used per 5 minutes walked
  farBonusPer: 10, // ごきげん +1 for every this many minutes of the walk one way
  feeMax: 3, // the most はなまる a spot may cost
  lastHome: Object.freeze([21, 0]), // the latest a trip may end: an hour before bed
  perDay: 3, // reached trips in one day
  // The pet's first outing ever: it is so excited that it runs, so the walk and the time there take a tenth of the
  // usual (a minute at least), and a new player sees it come home in the same sitting. What the trip costs and
  // gives is the same.
  firstFaster: 10,
  keep: 300, // finished trips kept in the save
  newDays: 7, // days a new spot wears its ribbon
});

const M = MAP_RULES;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/**
 * The way from home to a spot: [{ at: [x, y], by }], home first, the spot last. `by` is how the pet travels the
 * piece that ends at that point. Read backwards from the spot's road point by following `from` until "home".
 */
export function routeOf(spot) {
  const points = [{ at: spot.at, by: "walk" }];
  let id = spot.road;
  for (let guard = 0; id !== "home"; guard += 1) {
    const road = ROADS[id];
    if (!road || guard > 64) throw new Error(`map: the road "${id}" of ${spot.id} does not lead home`);
    points.push({ at: road.at, by: road.by });
    id = road.from;
  }
  points.push({ at: WORLD.home, by: "walk" });
  return points.reverse();
}

/** The length of a route in world units. */
export const lengthOf = (route) => route.slice(1).reduce((sum, point, i) => sum + dist(route[i].at, point.at), 0);

/** Minutes to walk to a spot, one way: a multiple of 5, at least 5. */
export function walkMin(spot) {
  return Math.max(5, Math.round(lengthOf(routeOf(spot)) / M.unitsPerMin / 5) * 5);
}

/**
 * What a trip to this spot needs and gives (§6.5), for the card, the server's check and the homecoming alike:
 *   walkMin, stayMin   the walk one way and the time there
 *   fee                はなまる paid at leaving
 *   uses               おなか the walk uses, both ways
 *   gives              { happiness, fullness }: what the visit gives (the far bonus is in `happiness`)
 *   fullness           what おなか comes home with: gives.fullness − uses
 *   need               おなか the pet must have to leave: exactly what the trip takes away, or 0 when it is fed more
 */
export function termsOf(spot) {
  const base = M.terms[spot.cat];
  const walk = walkMin(spot);
  const uses = Math.round(((walk * 2) / 5) * M.hungerPer5);
  const gives = {
    happiness: (spot.gives?.happiness ?? base.happiness) + Math.floor(walk / M.farBonusPer),
    fullness: spot.gives?.fullness ?? base.fullness,
  };
  const fullness = gives.fullness - uses;
  return { walkMin: walk, stayMin: M.stay[spot.cat], fee: spot.fee ?? base.fee, uses, gives, fullness, need: Math.max(0, -fullness) };
}

/** How long the walk one way and the time there take: { walkMin, stayMin }. `first`: the pet's first outing, which it runs. */
export function paceOf(spot, { first = false } = {}) {
  const { walkMin: walk, stayMin } = termsOf(spot);
  if (!first) return { walkMin: walk, stayMin };
  return { walkMin: Math.max(1, Math.round(walk / M.firstFaster)), stayMin: Math.max(1, Math.round(stayMin / M.firstFaster)) };
}

/** The four times of a trip that leaves at `t`. `first`: the pet's first outing (paceOf). */
export function tripTimes(spot, t, { first = false } = {}) {
  const { walkMin: walk, stayMin } = paceOf(spot, { first });
  const arriveAt = t + walk * MINUTE;
  const departAt = arriveAt + stayMin * MINUTE;
  return { leaveAt: t, arriveAt, departAt, homeAt: departAt + walk * MINUTE };
}

/** "going" | "there" | "returning" | "home". */
export function phaseOf(trip, t) {
  if (t >= trip.homeAt) return "home";
  if (t >= trip.departAt) return "returning";
  if (t >= trip.arriveAt) return "there";
  return "going";
}

/** The point `part` (0…1) of the way along a route: { at, by, dir } (dir: -1 when it heads west). */
function along(route, part) {
  let left = lengthOf(route) * Math.min(1, Math.max(0, part));
  for (let i = 1; i < route.length; i += 1) {
    const a = route[i - 1].at;
    const b = route[i].at;
    const d = dist(a, b);
    if (left <= d || i === route.length - 1) {
      const k = d ? Math.min(1, left / d) : 1;
      return { at: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], by: route[i].by, dir: b[0] < a[0] ? -1 : 1 };
    }
    left -= d;
  }
  return { at: route[0].at, by: "walk", dir: 1 };
}

/** Where the pet is on the map at `t`: { phase, at: [x, y], by, dir, part (0…1 of the whole trip) }. */
export function positionOf(trip, spot, t) {
  const phase = phaseOf(trip, t);
  const route = routeOf(spot);
  const part = Math.min(1, Math.max(0, (t - trip.leaveAt) / Math.max(1, trip.homeAt - trip.leaveAt)));
  if (phase === "home") return { phase, at: WORLD.home, by: "walk", dir: 1, part: 1 };
  if (phase === "there") return { phase, at: spot.at, by: "walk", dir: 1, part };
  if (phase === "going") return { phase, part, ...along(route, (t - trip.leaveAt) / Math.max(1, trip.arriveAt - trip.leaveAt)) };
  const back = along(route, 1 - (t - trip.departAt) / Math.max(1, trip.homeAt - trip.departAt));
  return { phase, part, ...back, dir: -back.dir };
}

/** The pet's own plans that an outing makes it skip: the ones it would do at home (§8.2). */
const SKIPPED = Object.freeze(["game", "study", "video", "snack", "talk", "solo"]);

/**
 * The plans whose moment falls inside a trip: the pet's own, still planned, of a kind it does at home, with
 * leaveAt ≤ moment < homeAt. `atOf(plan)` gives a plan's moment. Not the player's plans, not a cheer (the pet cheers
 * from wherever it is), not a delivery, not the outing itself.
 */
export function plansInside(plans, leaveAt, homeAt, atOf) {
  return plans.filter((plan) => {
    if (plan.owner !== "pet" || plan.kind || plan.status !== "planned" || !SKIPPED.includes(plan.type)) return false;
    const at = atOf(plan);
    return at >= leaveAt && at < homeAt;
  });
}

/** The stars a spot shows: the average of the cast's reviews and the pet's own (`mine`, or null), to one decimal. */
export function ratingOf(spot, mine = null) {
  const stars = [...spot.reviews.map((review) => review.stars), ...(mine ? [mine] : [])];
  return { stars: Math.round((stars.reduce((sum, n) => sum + n, 0) / stars.length) * 10) / 10, count: stars.length };
}
