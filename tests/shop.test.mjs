// フリマ (server/shop.mjs, docs/shop-spec.md): はなまる, orders as deliveries on the calendar, boxes, badges, the bedside.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { RULES, HOUR, DAY } from "../server/rules.mjs";
import { createSave, advance, publicState, closeDay } from "../server/sim.mjs";
import { dayKey, atDay } from "../server/clock.mjs";
import { addPlan, editPlan, removePlan, plansView } from "../server/plans.mjs";
import { collectNotices } from "../server/notify.mjs";
import { activityCards, activitiesOfDay, activityRecall } from "../server/activities.mjs";
import { earn, walletOf, placeOrder, cancelOrder, syncOrders, openOrder, setThing, bedside, homeShop, shopView, shopNotice, wishable, applyWish } from "../server/shop.mjs";
import { ITEMS, ITEM_IDS, CATEGORIES, itemOf, SALES, saleOn, priceOn } from "../public/shop/items.js";
import { MOCHI } from "../public/shows/feed.js";
import { dictionaries } from "../public/i18n.js";

const TZ = "Asia/Tokyo";
const START = atDay("2026-12-14", 9, 0, TZ);
const S = RULES.shop;
const codeOf = (fn) => { try { fn(); } catch (error) { return error.code; } return null; };
const later = (key, days) => new Date(Date.parse(`${key}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
const read = (name) => readFileSync(new URL(`../public/${name}`, import.meta.url), "utf8");

function fresh(hanamaru = 20) {
  const state = createSave({ name: "モチ", realNow: START, tz: TZ });
  walletOf(state).hanamaru = hanamaru;
  return state;
}
const now = (state) => state.sim.t;
/** Orders an item, waits for its box and opens it. */
function get(state, id) {
  const order = deliver(state, id);
  return openOrder(state, now(state), order.id);
}
/** Orders an item and moves the clock to the evening of its delivery day: the box is there. */
function deliver(state, id) {
  const { order } = placeOrder(state, now(state), id);
  advance(state, Math.max(now(state), atDay(order.dayKey, 18, 30, TZ)));
  return order;
}

test("the catalogue: every item is complete, drawn, and reviewed by members of the cast", () => {
  assert.equal(new Set(ITEM_IDS).size, ITEMS.length);
  assert.ok(ITEMS.length >= 20);
  for (const item of ITEMS) {
    assert.match(item.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(CATEGORIES.includes(item.category), item.id);
    for (const key of ["name", "blurb"]) assert.ok(item[key].ja && item[key].en, `${item.id}.${key}`);
    assert.ok(Number.isInteger(item.price) && item.price >= 1 && item.price <= 8, item.id);
    assert.ok([1, 2, 3].includes(item.days), item.id);
    assert.match(item.released, /^\d{4}-\d\d-\d\d$/);
    assert.ok(!("once" in item) && !("place" in item), `${item.id}: every item is a badge, owned once and worn`);
    assert.equal(item.icon, `shop/${item.id}`);
    assert.ok(item.feel.length >= 2 && item.feel.every((f) => f.ja && f.en), item.id);
    // Its own maker; nobody reviews what they made themselves.
    assert.ok(MOCHI[item.maker], `${item.id}.maker`);
    assert.ok(Number.isInteger(item.mood) && item.mood > 0 && !("snack" in item), `${item.id}.mood, and no fullness`);
    assert.ok(!("story" in item) && !("details" in item), `${item.id}: one text, the shop's comment (blurb)`);
    assert.ok(!item.reviews.some((r) => r.by === item.maker), `${item.id}: not reviewed by its maker`);
    assert.ok(item.reviews.length >= 2 && item.reviews.every((r) => MOCHI[r.by] && r.ja && r.en && r.stars >= 1 && r.stars <= 5), item.id);
    assert.equal(new Set(item.reviews.map((r) => r.by)).size, item.reviews.length, `${item.id}: one review each`);
    assert.ok(existsSync(new URL(`../public/assets/shop/${item.id}.svg`, import.meta.url)), `${item.id} is drawn as a badge`);
    assert.doesNotMatch(JSON.stringify(item), /\p{Extended_Pictographic}/u, `${item.id}: no emoji`);
  }
  assert.ok(existsSync(new URL("../public/assets/shop/box.svg", import.meta.url)));
  assert.equal(new Set(ITEMS.map((item) => item.maker)).size, ITEMS.length, "every item has a maker of its own");
  for (const pick of [(i) => i.blurb.ja, (i) => i.name.ja]) assert.equal(new Set(ITEMS.map(pick)).size, ITEMS.length);
  const all = ITEMS.flatMap((item) => item.reviews.map((r) => r.ja));
  assert.equal(new Set(all).size, all.length, "no review is used twice");
  const byReviewer = {};
  for (const item of ITEMS) for (const review of item.reviews) byReviewer[review.by] = (byReviewer[review.by] ?? 0) + 1;
  assert.deepEqual(Object.entries(byReviewer).filter(([, n]) => n > 3), [], "nobody reviews more than three");
  assert.equal(itemOf("nothing"), null);
});

test("はなまる: a new pet starts with a few, an old save with a little for its exams, and the wallet has a cap", () => {
  const state = createSave({ name: "モチ", realNow: START, tz: TZ });
  assert.equal(walletOf(state).hanamaru, S.start);
  const old = createSave({ name: "モチ", realNow: START, tz: TZ });
  old.study = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`t${i}`, { passed: i < 11 }]));
  assert.equal(walletOf(old).hanamaru, S.oldSaveMax);
  assert.equal(earn(state, "plan", now(state)), 1);
  assert.equal(earn(state, "exam", now(state)), 2);
  assert.equal(earn(state, "nothing", now(state)), 0);
  walletOf(state).hanamaru = S.cap - 1;
  assert.equal(earn(state, "exam", now(state)), 1, "what is past the cap is dropped");
  assert.equal(walletOf(state).hanamaru, S.cap);
});

test("the diary's and the welcome stamp count once a day", () => {
  const state = fresh(0);
  assert.equal(earn(state, "welcome", now(state)), 1);
  assert.equal(earn(state, "welcome", now(state) + HOUR), 0);
  assert.equal(earn(state, "diary", now(state), { key: "2026-12-14" }), 1);
  assert.equal(earn(state, "diary", now(state), { key: "2026-12-14" }), 0);
  assert.equal(earn(state, "welcome", now(state) + DAY), 1);
  assert.equal(walletOf(state).hanamaru, 3);
});

test("an order takes the price and puts a delivery on the calendar, on the item's day", () => {
  const state = fresh(10);
  const item = itemOf("star-polisher");
  const { order, plan } = placeOrder(state, now(state), "star-polisher");
  assert.equal(walletOf(state).hanamaru, 10 - item.price);
  assert.equal(order.dayKey, later("2026-12-14", item.days));
  assert.ok(order.arriveAt >= atDay(order.dayKey, S.fromHour, 0, TZ) && order.arriveAt < atDay(order.dayKey, S.toHour, 0, TZ));
  assert.equal((order.arriveAt - atDay(order.dayKey, S.fromHour, 0, TZ)) % (15 * 60_000), 0, "on a quarter of an hour");
  const shown = plansView(state, now(state), "2026-12-01", "2026-12-31").plans.find((p) => p.id === plan.id);
  assert.deepEqual([shown.owner, shown.kind, shown.order, shown.icon, shown.dayKey, shown.status], ["player", "delivery", order.id, "box", order.dayKey, "planned"]);
  assert.match(shown.title.ja, /^おとどけ：/);
});

test("the delivery on the calendar is the shop's: it cannot be edited or deleted, and takes no room among the player's plans", () => {
  const state = fresh();
  const { plan, order } = placeOrder(state, now(state), "star-polisher");
  assert.equal(codeOf(() => editPlan(state, now(state), plan.id, { title: "x" })), "planLocked");
  assert.equal(codeOf(() => removePlan(state, plan.id)), "planLocked");
  for (let i = 0; i < RULES.plans.perDay; i += 1) addPlan(state, now(state), { title: `p${i}`, dayKey: order.dayKey });
  assert.equal(state.plans.filter((p) => p.dayKey === order.dayKey).length, RULES.plans.perDay + 1);
  advance(state, atDay(order.dayKey, 9, 0, TZ));
  assert.equal(state.plans.find((p) => p.id === plan.id).status, "planned", "its time passing does not make it done");
});

test("what cannot be ordered: unknown, too dear, owned, on the way, too many at once", () => {
  const state = fresh(itemOf("moon-baker").price - 1);
  const purse = walletOf(state).hanamaru;
  assert.equal(codeOf(() => placeOrder(state, now(state), "nothing")), "shopGone");
  assert.equal(codeOf(() => placeOrder(state, now(state), "moon-baker")), "shopShort");
  assert.equal(walletOf(state).hanamaru, purse, "nothing is taken when the order is refused");
  walletOf(state).hanamaru = 40;
  placeOrder(state, now(state), "star-polisher");
  assert.equal(codeOf(() => placeOrder(state, now(state), "star-polisher")), "shopOnTheWay");
  placeOrder(state, now(state), "sock-detective");
  placeOrder(state, now(state), "cloud-shepherd");
  assert.equal(codeOf(() => placeOrder(state, now(state), "map-maker")), "shopFull");
  const owner = fresh(40);
  get(owner, "star-polisher");
  assert.equal(codeOf(() => placeOrder(owner, now(owner), "star-polisher")), "shopOwned", "every badge is owned once");
});

test("sales: on their days of every year everything costs less; the black cat's Friday follows the fourth Thursday", () => {
  assert.ok(SALES.length >= 3);
  for (const sale of SALES) {
    assert.ok(sale.off > 0 && sale.off < 100, sale.id);
    for (const lang of ["ja", "en"]) assert.ok(sale.name[lang] && sale.line[lang], sale.id);
  }
  assert.equal(saleOn("2026-12-14"), null);
  assert.equal(saleOn("not a day"), null);
  // The fourth Thursday of November and the days after it, in four years (2024: the 28th, a Friday on the 29th).
  for (const [year, friday, monday] of [[2024, "11-29", "12-02"], [2025, "11-28", "12-01"], [2026, "11-27", "11-30"], [2029, "11-23", "11-26"]]) {
    assert.equal(saleOn(`${year}-${friday}`).id, "black-cat-friday", `${year}`);
    assert.equal(saleOn(later(`${year}-${friday}`, 2)).id, "black-cat-friday", `${year} Sunday`);
    assert.equal(saleOn(`${year}-${monday}`).id, "beep-boop-monday", `${year}`);
    assert.equal(saleOn(later(`${year}-${monday}`, 1)), null, `${year} Tuesday`);
    assert.equal(saleOn(later(`${year}-${friday}`, -1)), null, `${year} Thursday`);
  }
  assert.equal(saleOn("2027-01-02").id, "new-year");
  // Every sale has its scene at every time of day, and every weekday its bunting.
  for (const sale of SALES) {
    for (const time of ["morning", "day", "evening", "night"]) assert.ok(existsSync(new URL(`../public/assets/shop/sale/${sale.id}-${time}.svg`, import.meta.url)), `${sale.id}-${time}`);
  }
  for (let day = 0; day < 7; day += 1) assert.ok(existsSync(new URL(`../public/assets/shop/sale/bunting-${day}.svg`, import.meta.url)), `bunting-${day}`);
  const item = itemOf("star-polisher");
  assert.equal(priceOn(item, "2026-12-14"), item.price);
  assert.ok(priceOn(item, "2026-11-30") < item.price);
  for (const thing of ITEMS) assert.ok(priceOn(thing, "2026-11-30") >= 1, thing.id);
});

test("on a sale day an order takes the sale price, a cancel gives back what was paid, and the shop shows the sale", () => {
  const state = createSave({ name: "モチ", realNow: atDay("2026-11-30", 9, 0, TZ), tz: TZ });
  walletOf(state).hanamaru = 20;
  const item = itemOf("star-polisher");
  const pay = priceOn(item, "2026-11-30");
  assert.ok(pay < item.price);
  const view = shopView(state, now(state));
  assert.equal(view.sale.id, "beep-boop-monday");
  assert.equal(view.sale.to, "2026-11-30");
  assert.deepEqual(homeShop(state, now(state)).sale, { off: view.sale.off });
  const { order } = placeOrder(state, now(state), item.id);
  assert.equal(order.price, pay);
  assert.equal(walletOf(state).hanamaru, 20 - pay);
  cancelOrder(state, now(state), order.id);
  assert.equal(walletOf(state).hanamaru, 20);
  assert.match(activityRecall(state, { key: "2026-11-30", t: now(state) }).saleToday, /Beep-Boop Monday.*% off until 2026-11-30/);
  // An ordinary day: no sale, no sign.
  assert.equal(shopView(fresh(), START).sale, null);
  assert.equal(homeShop(fresh(), START).sale, null);
});

test("cancelling before the day gives everything back and clears the calendar; on the day it is too late", () => {
  const state = fresh(10);
  const { order, plan } = placeOrder(state, now(state), "star-polisher");
  cancelOrder(state, now(state), order.id);
  assert.equal(walletOf(state).hanamaru, 10);
  assert.ok(!state.plans.some((p) => p.id === plan.id));
  assert.equal(homeShop(state, now(state)).onTheWay.length, 0);
  const late = placeOrder(state, now(state), "star-polisher").order;
  advance(state, atDay(late.dayKey, 8, 0, TZ));
  assert.equal(codeOf(() => cancelOrder(state, now(state), late.id)), "shopTooLate");
});

test("a box arrives at its moment, waits, and the badge counts it only while the pet is awake", () => {
  const state = fresh();
  const { order } = placeOrder(state, now(state), "star-polisher");
  advance(state, order.arriveAt - 60_000);
  assert.equal(order.status, "ordered");
  assert.equal(codeOf(() => openOrder(state, now(state), order.id)), "shopNotHere");
  advance(state, order.arriveAt);
  assert.equal(order.status, "arrived");
  assert.equal(publicState(state, now(state), {}).badges.shop, 1);
  assert.deepEqual(publicState(state, now(state), {}).shop.boxes.map((b) => b.item), ["star-polisher"]);
  advance(state, atDay(order.dayKey, 23, 0, TZ));
  const asleep = publicState(state, now(state), {});
  assert.equal(asleep.badges.shop, 0);
  assert.deepEqual(asleep.shop.bedside, { box: true }, "the box that was not opened stands beside the bed");
});

test("opening: the badge is pinned on at once and kept, the delivery is done, the mood lifts, and no はなまる is earned", () => {
  const state = fresh(40);
  const order = deliver(state, "star-polisher");
  const before = walletOf(state).hanamaru;
  const opened = openOrder(state, now(state), order.id);
  assert.equal(opened.item, "star-polisher");
  assert.ok(opened.feel.ja && opened.feel.en);
  assert.deepEqual(state.things.map((thing) => [thing.item, thing.worn]), [["star-polisher", true]]);
  assert.equal(state.plans.find((p) => p.id === order.plan).status, "done");
  assert.equal(walletOf(state).hanamaru, before);
  assert.equal(codeOf(() => openOrder(state, now(state), order.id)), "shopGone");
  const next = deliver(state, "map-maker");
  state.pet.happiness = 90;
  const hungry = state.pet.fullness;
  const second = openOrder(state, now(state), next.id);
  assert.equal(second.delta.happiness, 10);
  assert.equal(state.pet.happiness, 100, "it lifts the mood, never past the top");
  assert.equal(state.pet.fullness, hungry, "a badge does not feed");
  assert.equal(homeShop(state, now(state)).worn, "map-maker", "the new badge replaces the one worn");
  assert.equal(state.things.length, 2);
});

test("beside the bed stands the badge delivered last", () => {
  const state = fresh(60);
  assert.equal(bedside(state), null);
  get(state, "star-polisher");
  assert.deepEqual(bedside(state), { item: "star-polisher" });
  // Two more: the one opened last.
  const kite = placeOrder(state, now(state), "cloud-shepherd").order;
  const top = placeOrder(state, now(state), "bubble-maker").order;
  advance(state, Math.max(now(state), atDay(kite.dayKey > top.dayKey ? kite.dayKey : top.dayKey, 18, 30, TZ)));
  openOrder(state, now(state), top.id);
  openOrder(state, now(state), kite.id);
  assert.deepEqual(bedside(state), { item: "cloud-shepherd" });
  // Which one is worn does not matter.
  setThing(state, "star-polisher", { worn: true });
  assert.deepEqual(bedside(state), { item: "cloud-shepherd" });
  // A box not opened wins, as a box.
  deliver(state, "map-maker");
  assert.deepEqual(bedside(state), { box: true });
});

test("badges: one worn at a time, and only one the pet owns", () => {
  const state = fresh(99);
  for (const id of ["star-polisher", "cloud-shepherd", "map-maker"]) get(state, id);
  assert.equal(homeShop(state, now(state)).worn, "map-maker", "the one opened last is on");
  setThing(state, "star-polisher", { worn: true });
  assert.equal(homeShop(state, now(state)).worn, "star-polisher");
  assert.equal(state.things.filter((thing) => thing.worn).length, 1);
  setThing(state, "star-polisher", { worn: false });
  assert.equal(homeShop(state, now(state)).worn, null);
  assert.equal(codeOf(() => setThing(state, "star-polisher", {})), "invalid");
  assert.equal(codeOf(() => setThing(state, "star-polisher", { placed: true })), "invalid");
  assert.equal(codeOf(() => setThing(state, "moon-baker", { worn: true })), "shopGone");
  assert.ok(!("placed" in homeShop(state, now(state))));
});

test("the shop's view: how each item stands, and things with the pet's feeling", () => {
  const state = fresh(40);
  get(state, "star-polisher");
  placeOrder(state, now(state), "cloud-shepherd");
  const view = shopView(state, now(state));
  assert.equal(view.items["star-polisher"], "owned");
  assert.equal(view.items["cloud-shepherd"], "onTheWay");
  assert.equal(view.items["sock-detective"], null);
  assert.equal(Object.keys(view.items).length, ITEMS.length);
  assert.equal(view.things[0].item, "star-polisher");
  assert.ok(view.things[0].note.ja);
  assert.equal(view.onTheWay[0].cancel, true);
});

test("the arrival is announced once, and not an hour late", () => {
  const state = fresh();
  const { order } = placeOrder(state, now(state), "star-polisher");
  advance(state, order.arriveAt + 60_000);
  assert.deepEqual(shopNotice(state, now(state)), { kind: "shopArrived", title: itemOf("star-polisher").name });
  assert.equal(shopNotice(state, now(state)), null);
  const late = placeOrder(state, now(state), "cloud-shepherd").order;
  advance(state, late.arriveAt + 2 * HOUR);
  assert.equal(shopNotice(state, now(state)), null);
  // Through the notices of the game, to a player who is away.
  const away = fresh();
  away.push = { subs: [{ endpoint: "x" }], event: away.seq, low: { fullness: false, happiness: false } };
  const third = placeOrder(away, now(away), "cloud-shepherd").order;
  advance(away, third.arriveAt + 60_000);
  away.clock.seen = 0;
  assert.ok(collectNotices(away, Date.now()).some((n) => n.kind === "shopArrived"));
});

test("the pet's wish points at an item the shop sells, and changes nothing about it", () => {
  const state = fresh(40);
  get(state, "star-polisher");
  const list = wishable(state, now(state)).map((item) => item.id);
  assert.ok(!list.includes("star-polisher") && list.includes("moon-baker"));
  const before = JSON.stringify(ITEMS);
  assert.equal(applyWish(state, { item: "golden-castle", line: { ja: "ほしい", en: "I want it" } }, now(state)), null);
  assert.equal(applyWish(state, { item: "star-polisher", line: { ja: "ほしい", en: "I want it" } }, now(state)), null, "it has one");
  assert.equal(applyWish(state, { item: "moon-baker", line: { ja: "", en: "" } }, now(state)), null);
  assert.ok(applyWish(state, { item: "moon-baker", line: { ja: "よるも あかるいと うれしいな", en: "A light at night would be nice" } }, now(state)));
  for (const id of ["cloud-shepherd", "map-maker", "sock-detective"]) applyWish(state, { item: id, line: { ja: "ほしいな", en: "I'd like it" } }, now(state));
  assert.deepEqual(state.wishes.map((w) => w.item), ["sock-detective", "map-maker", "cloud-shepherd"], "three at most, the newest first");
  assert.equal(JSON.stringify(ITEMS), before);
  placeOrder(state, now(state), "cloud-shepherd");
  assert.ok(!shopView(state, now(state)).wishes.some((w) => w.item === "cloud-shepherd"), "ordered: no longer a wish");
});

test("deliveries are memories, and the pet knows its badges and which one it wears", () => {
  const state = fresh(40);
  const order = deliver(state, "star-polisher");
  openOrder(state, now(state), order.id);
  get(state, "sock-detective");
  placeOrder(state, now(state), "cloud-shepherd");
  const cards = activityCards(state).filter((card) => card.kind === "things");
  assert.deepEqual(cards.map((card) => card.item), ["sock-detective", "star-polisher"]);
  for (const card of cards) assert.ok(card.title.ja && card.note.ja && card.facts.ja && card.icon === "box" && card.image.endsWith(".svg"));
  const day = { key: dayKey(now(state), TZ), events: [] };
  assert.deepEqual(activitiesOfDay(state, day).delivered, [itemOf("sock-detective").name.en]);
  const recall = activityRecall(state, { key: day.key, t: now(state) });
  assert.deepEqual(recall.myBadges.map((thing) => thing.badge), [itemOf("sock-detective").name.en, itemOf("star-polisher").name.en]);
  assert.equal(recall.wearingBadge, itemOf("sock-detective").name.en);
  assert.equal(recall.onTheWay[0].badge, itemOf("cloud-shepherd").name.en);
  assert.equal(recall.besideMyBed, itemOf("sock-detective").name.en);
});

test("old orders are forgotten when a day closes; badges are kept", () => {
  const state = fresh(40);
  get(state, "star-polisher");
  advance(state, now(state) + (S.keepDays + 3) * DAY);
  closeDay(state, dayKey(now(state), TZ), now(state));
  assert.equal(state.orders.length, 0);
  assert.equal(state.things.length, 1);
});

test("the page: the icons in their order on two pages, おもいで with its バッジ tab, and every word in both languages", () => {
  const html = read("index.html");
  const page = (n) => [...html.split(`id="actions-page-${n}"`)[1].split("</div>")[0].matchAll(/id="([a-z]+)-btn"/g)].map((m) => m[1]);
  assert.deepEqual(page(1), ["talk", "feed", "plans", "diary", "watch", "play", "shop", "study"]);
  assert.deepEqual(page(2), ["map", "settings"]); // マップ comes first on the second page (public/map.js)
  assert.match(html, /id="badge-shop"/);
  assert.match(html, /data-tab="things"/);
  assert.equal(dictionaries.ja["action.diary"], "おもいで");
  const used = new Set([...(read("shop.js") + html).matchAll(/"((?:shop|things|pages)\.[A-Za-z.]+)"/g)].map((m) => m[1]));
  for (const key of [...used, "action.shop", "diary.tab.things", "memories.filter.things", "memories.none.things", ...CATEGORIES.map((c) => `shop.cat.${c}`), "shop.mark.owned", "shop.mark.onTheWay", "shop.mark.arrived"]) {
    if (key.endsWith(".")) continue;
    for (const lang of ["ja", "en"]) assert.ok(dictionaries[lang][key], `${lang} ${key}`);
  }
  assert.doesNotMatch(read("shop.js"), /\p{Extended_Pictographic}/u);
});
