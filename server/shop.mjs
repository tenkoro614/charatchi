// フリマ, the shop (docs/shop-spec.md): the player orders badges of dream jobs for the pet and pays with はなまる.
// An order is a delivery on the calendar (a plan of kind "delivery", plans.mjs); it arrives on its day as a box,
// is opened together with the pet, which pins the badge on at once; every badge lives in state.things (the バッジ
// tab of おもいで) and the pet wears one at a time. At night the badge delivered last stands beside the bed.
//
// What the shop sells is the catalogue of public/shop/items.js, added to by releases. Nothing in here, and nothing
// the pet does, adds an item or changes one: the pet's wish (applyWish) only points at an item that exists.
//
//   state.wallet = { hanamaru, earned: { [dayKey]: { welcome, diary } } }
//   state.orders = [ { id, item, price, at, dayKey, arriveAt, status: "ordered" | "arrived" | "opened" | "cancelled",
//                      plan (the id of its delivery on the calendar), openedAt, said } ]
//   state.things = [ { item, order, at, worn } ]                the badges, in the order they were opened
//   state.wishes = [ { item, at, line: { ja, en } } ]           newest first, three at most
import { RULES, MINUTE } from "./rules.mjs";
import { AppError } from "./errors.mjs";
import { dayKey, atDay, SERVER_TZ } from "./clock.mjs";
import { ITEMS, itemOf, saleOn, priceOn } from "../public/shop/items.js";

const S = RULES.shop;
const tzOf = (state) => state.clock?.tz ?? SERVER_TZ;
const N = (ja, en) => ({ ja, en });
const hash = (text) => [...String(text)].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) >>> 0, 7);
const dayAfter = (key, days) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
};

const ordersOf = (state) => state.orders ?? [];
const thingsOf = (state) => state.things ?? [];
/** On the way or at the door: not opened and not cancelled. */
const pending = (order) => order.status === "ordered" || order.status === "arrived";
/** Whether the shop still sells it on the day `today` (a seasonal item leaves after `until`). */
const sold = (item, today) => !item.until || today <= item.until;

// ---------------------------------------------------------------- はなまる

/** The wallet, made on first use. A save from before the shop starts with a little for every exam it has passed. */
export function walletOf(state) {
  if (!state.wallet) {
    const passed = Object.values(state.study ?? {}).filter((p) => p.passed).length;
    state.wallet = { hanamaru: Math.min(S.oldSaveMax, S.start + passed * S.earn.exam), earned: {} };
  }
  return state.wallet;
}

/**
 * The player earned はなまる: `reason` is "plan" (kept one of the pet's plans), "exam" (passed a topic for the first
 * time: the caller knows it is the first), "diary" (the diary of the day `key` came out) or "welcome" (opened the game
 * on the day `key`). The last two count once per day. Returns how many were added (0 at the cap, or said already).
 */
export function earn(state, reason, t, { key = dayKey(t, tzOf(state)) } = {}) {
  const amount = S.earn[reason];
  if (!amount) return 0;
  const wallet = walletOf(state);
  if (reason === "diary" || reason === "welcome") {
    const flags = (wallet.earned[key] ??= {});
    if (flags[reason]) return 0;
    flags[reason] = true;
  }
  const added = Math.max(0, Math.min(amount, S.cap - wallet.hanamaru));
  wallet.hanamaru += added;
  return added;
}

// ---------------------------------------------------------------- orders

const deliveryTitle = (item) => N(`おとどけ：${item.name.ja}`, `Delivery: ${item.name.en}`);

/** The moment a box arrives on its day: a whole quarter of an hour from 10:00 to 17:45, always the same for one order. */
function arrivalOf(state, order) {
  const quarters = (S.toHour - S.fromHour) * 4;
  const slot = hash(`${state.createdAt}-${order.id}`) % quarters;
  return atDay(order.dayKey, S.fromHour, 0, tzOf(state)) + slot * 15 * MINUTE;
}

/** How one item stands for this player: "owned" | "arrived" | "onTheWay" | null. */
function standing(state, id) {
  const order = ordersOf(state).find((o) => o.item === id && pending(o));
  if (order) return order.status === "arrived" ? "arrived" : "onTheWay";
  return thingsOf(state).some((thing) => thing.item === id) ? "owned" : null;
}

/** The player orders an item: the price is taken and a delivery is put on the calendar. Returns { order, plan }. */
export function placeOrder(state, t, itemId) {
  const today = dayKey(t, tzOf(state));
  const item = itemOf(String(itemId));
  if (!item || !sold(item, today)) throw new AppError("shopGone");
  const how = standing(state, item.id);
  if (how === "owned") throw new AppError("shopOwned");
  if (how) throw new AppError("shopOnTheWay");
  const mine = ordersOf(state);
  if (mine.filter(pending).length >= S.onTheWay) throw new AppError("shopFull");
  if (mine.filter((o) => o.status !== "cancelled" && dayKey(o.at, tzOf(state)) === today).length >= S.perDay) throw new AppError("shopFull");
  const wallet = walletOf(state);
  const price = priceOn(item, today); // less on a sale day; a cancelled order gives back what was paid
  if (wallet.hanamaru < price) throw new AppError("shopShort", { short: price - wallet.hanamaru });
  wallet.hanamaru -= price;
  state.seq += 1;
  const order = { id: `o${state.seq}`, item: item.id, price, at: t, dayKey: dayAfter(today, item.days), arriveAt: 0, status: "ordered", plan: null, openedAt: null, said: false };
  order.arriveAt = arrivalOf(state, order);
  state.seq += 1;
  const plan = { id: `y${state.seq}`, owner: "player", kind: "delivery", order: order.id, title: deliveryTitle(item), dayKey: order.dayKey, time: null, remind: "none", note: "", createdAt: t, status: "planned", doneAt: null, said: {} };
  order.plan = plan.id;
  (state.plans ??= []).push(plan);
  (state.orders ??= []).push(order);
  state.wishes = (state.wishes ?? []).filter((wish) => wish.item !== item.id); // the wish is on its way
  return { order, plan };
}

function findOrder(state, id) {
  const order = ordersOf(state).find((o) => o.id === String(id));
  if (!order || order.status === "cancelled") throw new AppError("shopGone");
  return order;
}

const dropPlan = (state, order) => { state.plans = (state.plans ?? []).filter((plan) => plan.id !== order.plan); };

function refund(state, order) {
  const wallet = walletOf(state);
  wallet.hanamaru = Math.min(S.cap, wallet.hanamaru + order.price);
  order.status = "cancelled";
  dropPlan(state, order);
}

/** The player cancels an order before its delivery day: the whole price comes back and the delivery leaves the calendar. */
export function cancelOrder(state, t, id) {
  const order = findOrder(state, id);
  if (order.status !== "ordered" || dayKey(t, tzOf(state)) >= order.dayKey) throw new AppError("shopTooLate");
  refund(state, order);
  return order;
}

/** Settles what the clock has passed: an order whose moment has come is a box at home. */
export function syncOrders(state, t) {
  for (const order of ordersOf(state)) {
    if (order.status !== "ordered") continue;
    if (!itemOf(order.item)) refund(state, order); // an item that is no longer in the catalogue: the price comes back
    else if (order.arriveAt <= t) order.status = "arrived";
  }
}

/** How the pet feels about a badge: one of the item's own lines, always the same one for the same order. */
const feelOf = (item, order) => item.feel[hash(order) % item.feel.length];

/**
 * The player opens a box that has arrived: the pet pins the badge on (taking off the one it wore) and keeps it.
 * Opening it lifts ごきげん by the item's `mood` (badges cheer the pet up; they do not feed it).
 * Returns { item, feel, delta: { happiness } }.
 */
export function openOrder(state, t, id) {
  const order = findOrder(state, id);
  if (order.status !== "arrived") throw new AppError(order.status === "ordered" ? "shopNotHere" : "shopGone");
  const item = itemOf(order.item);
  if (!item) throw new AppError("shopGone");
  const before = Math.round(state.pet.happiness);
  for (const other of thingsOf(state)) other.worn = false;
  (state.things ??= []).push({ item: item.id, order: order.id, at: t, worn: true });
  state.pet.happiness = Math.min(100, state.pet.happiness + (item.mood ?? 0));
  Object.assign(order, { status: "opened", openedAt: t });
  const plan = (state.plans ?? []).find((p) => p.id === order.plan);
  if (plan) Object.assign(plan, { status: "done", doneAt: t });
  return { item: item.id, feel: feelOf(item, order.id), delta: { happiness: Math.round(state.pet.happiness) - before } };
}

/** Pins a badge on or takes it off (`worn`): the pet wears one at a time. */
export function setThing(state, itemId, { worn } = {}) {
  const thing = thingsOf(state).findLast((th) => th.item === String(itemId));
  if (!thing || !itemOf(thing.item)) throw new AppError("shopGone");
  if (typeof worn !== "boolean") throw new AppError("invalid");
  if (worn) for (const other of thingsOf(state)) other.worn = false; // one at a time
  thing.worn = worn;
  return thing;
}

/** Forgets orders long opened or cancelled, and the once-a-day flags of days long past (called when a day closes). */
export function pruneOrders(state, t) {
  const oldest = dayAfter(dayKey(t, tzOf(state)), -S.keepDays);
  if (state.orders) state.orders = state.orders.filter((o) => pending(o) || o.dayKey >= oldest);
  if (state.wallet) state.wallet.earned = Object.fromEntries(Object.entries(state.wallet.earned).filter(([key]) => key >= oldest));
}

// ---------------------------------------------------------------- what the page gets

/**
 * What stands beside the bed while the pet sleeps: the badge delivered last. A box that arrived and was not opened
 * wins (as a box); otherwise the badge opened last, worn or not. → { box: true } | { item } | null
 */
export function bedside(state) {
  if (ordersOf(state).some((o) => o.status === "arrived")) return { box: true };
  const last = thingsOf(state).filter((thing) => itemOf(thing.item)).at(-1);
  return last ? { item: last.item } : null;
}

const orderView = (order) => ({ order: order.id, item: order.item, dayKey: order.dayKey, price: order.price });

/** The shop's part of the state every page gets. */
export function homeShop(state, t) {
  const things = thingsOf(state).filter((thing) => itemOf(thing.item));
  const today = dayKey(t, tzOf(state));
  return {
    hanamaru: walletOf(state).hanamaru,
    // Arrived and not opened, oldest first.
    boxes: ordersOf(state).filter((o) => o.status === "arrived").sort((a, b) => a.arriveAt - b.arriveAt).map(orderView),
    onTheWay: ordersOf(state).filter((o) => o.status === "ordered").map((o) => ({ ...orderView(o), cancel: today < o.dayKey })),
    worn: things.find((thing) => thing.worn)?.item ?? null,
    bedside: bedside(state),
    sale: saleOn(today) ? { off: saleOn(today).off } : null, // a tag on the フリマ's icon
  };
}

/** The badges, newest first, with how the pet feels about each: the バッジ tab. */
export function thingsView(state) {
  return thingsOf(state)
    .filter((thing) => itemOf(thing.item))
    .map((thing) => ({ item: thing.item, at: thing.at, dayKey: dayKey(thing.at, tzOf(state)), worn: thing.worn, note: thing.note ?? feelOf(itemOf(thing.item), thing.order) }))
    .reverse();
}

/** The sale on `today`, as the shop's sign and the pet show it, or null. */
function saleView(today) {
  const sale = saleOn(today);
  return sale && { id: sale.id, name: sale.name, line: sale.line, off: sale.off, from: sale.from, to: sale.to };
}

/** The shop as its sheet shows it: what is sold today, how each item stands for this player, the wishes. */
export function shopView(state, t) {
  const today = dayKey(t, tzOf(state));
  return {
    ...homeShop(state, t),
    today,
    sale: saleView(today),
    items: Object.fromEntries(ITEMS.filter((item) => sold(item, today)).map((item) => [item.id, standing(state, item.id)])),
    wishes: (state.wishes ?? []).filter((wish) => itemOf(wish.item) && sold(itemOf(wish.item), today) && !standing(state, wish.item)),
    things: thingsView(state),
    limits: { onTheWay: S.onTheWay },
  };
}

// ---------------------------------------------------------------- the notification

/** A box that just arrived is announced once: { kind: "shopArrived", title } or null (not sent an hour late). */
export function shopNotice(state, t, { send = true } = {}) {
  let notice = null;
  for (const order of ordersOf(state)) {
    if (order.status !== "arrived" || order.said) continue;
    order.said = true;
    const item = itemOf(order.item);
    if (item && t - order.arriveAt <= 60 * MINUTE) notice = { kind: "shopArrived", title: item.name };
  }
  return send && state.push?.plans !== false ? notice : null;
}

// ---------------------------------------------------------------- the pet's wish (written with the diary)

/** The items the pet may wish for on the day `today`: sold, not owned, not on the way. For the diary's prompt. */
export function wishable(state, t) {
  const today = dayKey(t, tzOf(state));
  return ITEMS.filter((item) => sold(item, today) && !standing(state, item.id) && !(state.wishes ?? []).some((w) => w.item === item.id))
    .map((item) => ({ id: item.id, name: item.name.en, what: item.blurb.en }));
}

const cleanLine = (value) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, S.wishLine) : "");

/**
 * The diary's answer may name one item the pet wishes for: { item, line: { ja, en } }. Anything that is not an item
 * it could wish for is dropped. The wish is a heart on that item's card; it changes nothing about the item.
 */
export function applyWish(state, answer, t) {
  const id = typeof answer?.item === "string" ? answer.item : null;
  if (!id || !wishable(state, t).some((item) => item.id === id)) return null;
  const line = N(cleanLine(answer.line?.ja), cleanLine(answer.line?.en));
  if (!line.ja || !line.en) return null;
  const wish = { item: id, at: t, line };
  state.wishes = [wish, ...(state.wishes ?? [])].slice(0, S.wishes);
  return wish;
}

// ---------------------------------------------------------------- for the AI and the memories (activities.mjs)

const nameOf = (id) => itemOf(id)?.name.en ?? id;

/** What the shop did on the day `key`: { ordered: [names], delivered: [names] }. */
export function shopOfDay(state, key) {
  const tz = tzOf(state);
  const ordered = ordersOf(state).filter((o) => o.status !== "cancelled" && dayKey(o.at, tz) === key).map((o) => nameOf(o.item));
  const delivered = ordersOf(state).filter((o) => o.status === "opened" && dayKey(o.openedAt, tz) === key).map((o) => nameOf(o.item));
  return { ...(ordered.length ? { ordered } : {}), ...(delivered.length ? { delivered } : {}) };
}

/** What the pet knows of its badges up to `t`: what it owns (the newest ten), which it wears, what is on the way, what is beside its bed. */
export function shopRecall(state, { t }) {
  const all = thingsView(state).filter((thing) => thing.at <= t);
  const mine = all.slice(0, 10).map((thing) => ({ badge: nameOf(thing.item), howIFelt: thing.note.en }));
  const wearing = all.find((thing) => thing.worn);
  const coming = ordersOf(state).filter((o) => pending(o) && o.at <= t).map((o) => ({ badge: nameOf(o.item), arrives: o.dayKey, ...(o.status === "arrived" ? { waiting: "the box is here, not opened yet" } : {}) }));
  const bed = bedside(state);
  const sale = saleOn(dayKey(t, tzOf(state)));
  return {
    ...(sale ? { saleToday: `${sale.name.en}: everything at the flea market is ${sale.off}% off until ${sale.to}. ${sale.line.en}` } : {}),
    ...(mine.length ? { myBadges: mine } : {}),
    ...(wearing ? { wearingBadge: nameOf(wearing.item) } : {}),
    ...(coming.length ? { onTheWay: coming } : {}),
    ...(bed?.item ? { besideMyBed: nameOf(bed.item) } : {}),
  };
}

/** Every opened delivery as a memory card, newest first. */
export function shopCards(state) {
  const tz = tzOf(state);
  return ordersOf(state)
    .filter((o) => o.status === "opened" && itemOf(o.item))
    .map((o) => {
      const item = itemOf(o.item);
      const day = dayKey(o.openedAt, tz);
      const [, m, d] = day.split("-").map(Number);
      return {
        id: `t-${o.id}`, kind: "things", at: o.openedAt, dayKey: day, icon: "box", image: `/assets/${item.icon}.svg`, tone: "gift",
        title: item.name, meta: null, note: thingsOf(state).find((thing) => thing.order === o.id)?.note ?? feelOf(item, o.id),
        facts: N(`${m}月${d}日に とどいた`, `Delivered on ${m}/${d}`),
        item: item.id,
      };
    })
    .sort((a, b) => b.at - a.at);
}
