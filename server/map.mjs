// マップ, the town map (docs/map-spec.md): the player sends the pet to a spot; it is out for a while and comes home
// with a memory. Pure rules over the save, like shop.mjs and plans.mjs; app.mjs has the routes.
//
// What the map holds is the catalogue of public/map/spots.js, and what a trip needs and gives is worked out by
// public/map/trip.js (the page reads the same two files, so the card and this check agree).
//
//   state.trips = [ Trip ]          oldest first; at most one with status "out"
//   state.spots = { [spot id]: { n, event, stars, dayKey } }   per spot reached: how often, and the latest visit
//                                   (which is also the pet's own review of the spot). Never pruned
//   state.tripsRead                 the game time おもいで was last opened (for the number on its icon)
//
//   Trip = { id, to (spot id), cat, walkMin, fee, leaveAt, arriveAt, departAt, homeAt, dayKey,
//            status: "out" | "home", reached (false only when called back before arriving), calledBack,
//            leave (index of the note's line), event (id, set when it ends reached), stars, form (the pet's form that
//            day, for the snapshot), delta { happiness, fullness, hanamaru }, plan (its entry on the calendar),
//            seen (the ただいま scene was shown), said: { back } (the push was sent) }
//
// A trip is four times, fixed when it starts. While it is "out" the meters stand still (sim.mjs advance) and
// everything that needs the pet at home is refused (sim.mjs assertAwake). Everything it gives arrives when it ends.
import { RULES, MINUTE, HOUR } from "./rules.mjs";
import { AppError } from "./errors.mjs";
import { dayKey, atDay, hhmm, isAsleep, SERVER_TZ } from "./clock.mjs";
import { planAt } from "./plans.mjs";
import { walletOf, earn } from "./shop.mjs";
import { metOf, markMet } from "./firsts.mjs";
import { SPOTS, CATEGORIES, spotOf, openOn } from "../public/map/spots.js";
import { MAP_RULES as M, termsOf, tripTimes, phaseOf, plansInside } from "../public/map/trip.js";
import { MOCHI } from "../public/shows/feed.js";

const tzOf = (state) => state.clock?.tz ?? SERVER_TZ;
const N = (ja, en) => ({ ja, en });
const tripsOf = (state) => state.trips ?? [];
const visitsOf = (state, id) => state.spots?.[id]?.n ?? 0;

/** The trip the pet is on, or null. */
export const outTrip = (state) => tripsOf(state).find((trip) => trip.status === "out") ?? null;

/** Whether the pet is out at `t`. */
export const awayAt = (state, t) => tripsOf(state).some((trip) => trip.status === "out" && t < trip.homeAt);

/** The moment the pet's trip ends, if it is out (the simulation stops there so the homecoming is exact). */
export const awayUntil = (state, t) => tripsOf(state).find((trip) => trip.status === "out" && t < trip.homeAt)?.homeAt ?? null;

/**
 * The latest a trip may end on the day of `t`. A pet that is up past bedtime to meet its new player (sim.mjs
 * createSave) must be home before it falls asleep instead.
 */
const lastHomeAt = (state, t) => {
  const tz = tzOf(state);
  if (isAsleep(t, tz) && state.pet?.awakeUntil > t) return state.pet.awakeUntil;
  return atDay(dayKey(t, tz), M.lastHome[0], M.lastHome[1], tz);
};

/** Whether the pet has never come home from a spot: its first outing is a quick one (trip.js paceOf, firsts.mjs). */
export const firstOuting = (state) => !metOf(state).outing;

/** How many trips reached their spot on the day `key`. */
const reachedOn = (state, key) => tripsOf(state).filter((trip) => trip.dayKey === key && trip.reached && trip.status === "home").length;

/** A plan's moment (plans.mjs), for the rules of trip.js. */
const momentOf = (state) => (plan) => planAt(state, plan);

// ---------------------------------------------------------------- leaving

/**
 * Whether the pet can leave for a spot now. Throws why not (the page shows the same reasons before the button is
 * pressed); returns { spot, terms, times }.
 */
export function canGo(state, t, spotId) {
  const today = dayKey(t, tzOf(state));
  const spot = spotOf(spotId);
  if (!spot || !openOn(spot, today)) throw new AppError("mapNoSpot");
  if (isAsleep(t, tzOf(state)) && !(state.pet.awakeUntil > t)) throw new AppError("mapAsleep");
  if (outTrip(state)) throw new AppError("mapOut");
  // A new pet whose first photo is turning into its first evolution stays in to be seen changing (sim.mjs queueFirstEvolution).
  if (state.intro?.first === "queued") throw new AppError("mapTingly");
  const terms = termsOf(spot);
  const times = tripTimes(spot, t, { first: firstOuting(state) });
  const fullness = Math.round(state.pet.fullness);
  if (fullness < terms.need) throw new AppError("mapHungry", { extra: { short: terms.need - fullness } });
  const wallet = walletOf(state);
  if (wallet.hanamaru < terms.fee) throw new AppError("mapShort", { extra: { short: terms.fee - wallet.hanamaru } });
  if (times.homeAt > lastHomeAt(state, t)) throw new AppError("mapLate");
  if (reachedOn(state, today) >= M.perDay) throw new AppError("mapTired");
  return { spot, terms, times };
}

const outingTitle = (spot) => N(`おでかけ：${spot.name.ja}`, `Outing: ${spot.name.en}`);

/** The pet leaves for a spot: the fee is paid, the four times are fixed and the outing is put on the calendar. */
export function startTrip(state, t, spotId, { formId = state.pet.formId } = {}) {
  const { spot, terms, times } = canGo(state, t, spotId);
  walletOf(state).hanamaru -= terms.fee;
  const today = dayKey(t, tzOf(state));
  state.seq += 1;
  const trip = {
    id: `t${state.seq}`, to: spot.id, cat: spot.cat, walkMin: terms.walkMin, fee: terms.fee, ...times, dayKey: today,
    status: "out", reached: true, calledBack: false, leave: visitsOf(state, spot.id) % spot.leave.length,
    event: null, stars: null, form: formId, delta: null, plan: null, seen: false, said: {},
  };
  state.seq += 1;
  const plan = {
    id: `y${state.seq}`, owner: "pet", kind: "outing", trip: trip.id, title: outingTitle(spot), dayKey: today, time: hhmm(t, tzOf(state)),
    createdAt: t, status: "planned", doneAt: null, said: {},
  };
  trip.plan = plan.id;
  (state.plans ??= []).push(plan);
  (state.trips ??= []).push(trip);
  return trip;
}

// ---------------------------------------------------------------- coming home

const planOf = (state, trip) => (state.plans ?? []).find((plan) => plan.id === trip.plan);

/** A reached trip ends: the event of the visit is fixed, the meters change, a first visit earns its はなまる. */
function finish(state, trip, t) {
  const spot = spotOf(trip.to);
  const pet = state.pet;
  const before = { happiness: Math.round(pet.happiness), fullness: Math.round(pet.fullness) };
  let hanamaru = 0;
  if (spot) {
    const terms = termsOf(spot);
    const n = visitsOf(state, spot.id);
    const event = spot.events[n % spot.events.length];
    pet.happiness = Math.min(100, Math.max(0, pet.happiness + terms.gives.happiness));
    pet.fullness = Math.min(100, Math.max(0, pet.fullness + terms.fullness));
    if (n === 0) hanamaru = earn(state, "spot", t);
    if (firstOuting(state)) markMet(state, "outing");
    Object.assign(trip, { event: event.id, stars: event.stars });
    (state.spots ??= {})[spot.id] = { n: n + 1, event: event.id, stars: event.stars, dayKey: trip.dayKey };
  }
  trip.delta = { happiness: Math.round(pet.happiness) - before.happiness, fullness: Math.round(pet.fullness) - before.fullness, hanamaru };
  trip.status = "home";
  const plan = planOf(state, trip);
  if (plan) Object.assign(plan, { status: "done", doneAt: trip.homeAt });
}

/**
 * Settles what the clock has passed, at `t`:
 *  - a plan of the pet's own whose moment came while it was out is skipped (it is `missed`, with `skip`: the trip);
 *  - a trip whose homeAt has come ends, once.
 * Must run before plans.mjs syncPlans, which would otherwise count such a plan as done.
 * Returns the trips that ended here having reached their spot.
 */
export function syncTrips(state, t) {
  const ended = [];
  for (const trip of tripsOf(state)) {
    if (trip.status !== "out") continue;
    for (const plan of plansInside(state.plans ?? [], trip.leaveAt, Math.min(trip.homeAt, t + 1), momentOf(state))) {
      Object.assign(plan, { status: "missed", skip: trip.id });
    }
    if (t >= trip.homeAt) {
      finish(state, trip, t);
      ended.push(trip);
    }
  }
  return ended;
}

/**
 * The player calls the pet back (よびもどす). Before it arrived: it runs home at once and the trip did not happen
 * (no memory, the fee comes back, the outing leaves the calendar). After: it comes home at once as from any trip.
 * Its first outing always counts, even called back before it arrived.
 * Returns the trip; the caller settles it (sim.mjs settleTrips) when it was reached.
 */
export function callBack(state, t) {
  const trip = outTrip(state);
  if (!trip) throw new AppError("mapHome");
  trip.calledBack = true;
  if (phaseOf(trip, t) === "going" && firstOuting(state)) {
    // Its first outing, which the guide tells the player to call back from: it ran so fast that it was there
    // and back already. The outing counts whenever the call comes, so nobody has to wait for a first memory.
    Object.assign(trip, { arriveAt: t, departAt: t, homeAt: t });
  } else if (phaseOf(trip, t) === "going") {
    const wallet = walletOf(state);
    wallet.hanamaru = Math.min(RULES.shop.cap, wallet.hanamaru + trip.fee);
    Object.assign(trip, { reached: false, status: "home", homeAt: t, arriveAt: t, departAt: t, delta: { happiness: 0, fullness: 0, hanamaru: 0 } });
    state.plans = (state.plans ?? []).filter((plan) => plan.id !== trip.plan);
  } else {
    Object.assign(trip, { homeAt: t, departAt: Math.min(trip.departAt, t) });
  }
  return trip;
}

/** The page showed the ただいま scene of a trip: it, and any older one still waiting, is not shown again. */
export function markTripSeen(state, id) {
  const trip = tripsOf(state).find((one) => one.id === String(id));
  if (!trip) throw new AppError("invalid");
  for (const one of tripsOf(state)) if (one.status === "home" && one.homeAt <= trip.homeAt) one.seen = true;
}

/** The player opened おもいで: every outing so far has been seen there. */
export function readTrips(state, t) {
  state.tripsRead = t;
}

/** How many outings came home since おもいで was last opened (for the number on its icon). */
export const unreadTrips = (state) => tripsOf(state).filter((trip) => trip.status === "home" && trip.reached && trip.homeAt > (state.tripsRead ?? 0)).length;

/** Forgets the oldest finished trips beyond `keep` (called when a day closes). What was visited is never forgotten. */
export function pruneTrips(state) {
  if (!state.trips || state.trips.length <= M.keep) return;
  const out = state.trips.filter((trip) => trip.status === "out");
  state.trips = [...state.trips.filter((trip) => trip.status !== "out").slice(-M.keep), ...out];
}

// ---------------------------------------------------------------- what the page gets

const eventOf = (trip) => spotOf(trip.to)?.events.find((event) => event.id === trip.event) ?? null;

/** A trip as the page gets it. What happened is a surprise until the pet is home. */
function tripView(state, trip) {
  const spot = spotOf(trip.to);
  const event = trip.status === "home" ? eventOf(trip) : null;
  const skipped = (state.plans ?? []).filter((plan) => plan.skip === trip.id);
  const coming = trip.status === "out" ? plansInside(state.plans ?? [], trip.leaveAt, trip.homeAt, momentOf(state)) : [];
  return {
    id: trip.id, to: trip.to, cat: trip.cat, walkMin: trip.walkMin, fee: trip.fee,
    leaveAt: trip.leaveAt, arriveAt: trip.arriveAt, departAt: trip.departAt, homeAt: trip.homeAt,
    note: spot?.leave[trip.leave % spot.leave.length] ?? null,
    skips: [...skipped, ...coming].map((plan) => plan.title),
    reached: trip.reached, calledBack: trip.calledBack, form: trip.form,
    event: event ? { did: event.did, feel: event.feel, back: event.back, stars: event.stars, found: event.found } : null,
    delta: trip.status === "home" ? trip.delta : null,
  };
}

/** The map's part of the state every page gets. */
export function mapView(state, t) {
  const today = dayKey(t, tzOf(state));
  const out = outTrip(state);
  const back = tripsOf(state).findLast((trip) => trip.status === "home" && !trip.seen) ?? null;
  const last = lastHomeAt(state, t);
  return {
    out: out ? tripView(state, out) : null,
    back: back ? tripView(state, back) : null,
    spots: state.spots ?? {},
    today,
    left: Math.max(0, M.perDay - reachedOn(state, today)),
    lastHomeAt: last,
    first: firstOuting(state), // nothing reached yet: the next outing is the quick first one
    // The pet's own plans still ahead today that an outing would make it skip, for the route card (§8.2).
    plans: plansInside(state.plans ?? [], t, last, momentOf(state)).map((plan) => ({ id: plan.id, title: plan.title, at: planAt(state, plan) })),
  };
}

// ---------------------------------------------------------------- the notification

/** A trip that just came home is announced once: { kind: "tripBack", title } or null (not an hour late, not after a call back). */
export function tripNotice(state, t, { send = true } = {}) {
  let notice = null;
  for (const trip of tripsOf(state)) {
    if (trip.status !== "home" || trip.said?.back) continue;
    (trip.said ??= {}).back = true;
    const spot = spotOf(trip.to);
    if (spot && trip.reached && !trip.calledBack && t - trip.homeAt <= HOUR) notice = { kind: "tripBack", title: spot.name };
  }
  return send && state.push?.plans !== false ? notice : null;
}

// ---------------------------------------------------------------- for the AI and the memories (activities.mjs)

const reachedTrips = (state) => tripsOf(state).filter((trip) => trip.status === "home" && trip.reached && spotOf(trip.to) && eventOf(trip));
const stars = (n) => "★".repeat(n);

/** Every outing that reached its spot as a memory card, newest first. */
export function tripCards(state) {
  return reachedTrips(state)
    .map((trip) => {
      const spot = spotOf(trip.to);
      const event = eventOf(trip);
      return {
        id: `o-${trip.id}`, kind: "outings", at: trip.homeAt, dayKey: trip.dayKey, icon: "map", image: spot.photo, tone: "outing",
        title: spot.name, meta: spot.friend ? MOCHI[spot.friend] ?? null : CATEGORIES[spot.cat].name, note: event.feel,
        facts: N(`${event.did.ja} ${stars(event.stars)} あるいて ${trip.walkMin}ふん。`, `${event.did.en} ${stars(event.stars)} A ${trip.walkMin}-minute walk.`),
        spot: spot.id, found: event.found, friend: spot.friend, stars: event.stars, form: trip.form, stand: spot.stand,
      };
    })
    .sort((a, b) => b.at - a.at);
}

/** The outings of the day `key`, for the AI. */
export function tripsOfDay(state, key) {
  const outings = tripsOf(state)
    .filter((trip) => trip.dayKey === key && trip.status === "home" && spotOf(trip.to))
    .map((trip) => {
      const spot = spotOf(trip.to);
      const event = eventOf(trip);
      if (!trip.reached || !event) return { spot: spot.name.en, calledBack: "the player called you home before you got there" };
      return {
        spot: spot.name.en, category: CATEGORIES[spot.cat].name.en, ...(spot.friend ? { withFriend: MOCHI[spot.friend]?.en ?? spot.friend } : {}),
        whatHappened: event.did.en, howIFelt: event.feel.en, starsIGave: event.stars,
      };
    });
  return outings.length ? { outings } : {};
}

/** What the pet knows of the map up to `t`: where it has been, how often, how it felt, and the spots it could go to. */
export function tripRecall(state, { t }) {
  const today = dayKey(t, tzOf(state));
  const been = Object.entries(state.spots ?? {})
    .map(([id, visit]) => ({ spot: spotOf(id), visit }))
    .filter(({ spot }) => spot)
    .map(({ spot, visit }) => ({ spot: spot.name.en, times: visit.n, lastFelt: spot.events.find((event) => event.id === visit.event)?.feel.en ?? "" }));
  if (!been.length && !tripsOf(state).length) return {};
  return {
    ...(been.length ? { placesIveBeen: been.slice(-12) } : {}),
    knownSpots: SPOTS.filter((spot) => openOn(spot, today)).map((spot) => spot.name.en),
  };
}
