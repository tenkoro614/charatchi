// おかいもの, the shop (docs/shop-spec.md; the rules are the server's, server/shop.mjs).
// The sheet: what is sold (public/shop/items.js, the same catalogue the server reads), an item's page, the order.
// On the home screen: the box that arrived, its banner at the top, the unboxing, the things put out in the room,
// what the pet wears, and at night the thing delivered last beside the bed.
// In おもいで: the もちもの tab (renderThings) and a thing's card.
import { api } from "./api.js";
import { t, local, pick } from "./i18n.js";
import { el } from "./fx.js";
import { icon } from "./icons.js";
import { play as sfx } from "./sound.js";
import { ITEMS, CATEGORIES, itemOf } from "./shop/items.js";
import { MOCHI } from "./shows/feed.js";

const $ = (id) => document.getElementById(id);
const NEW_DAYS = 3;
const DAY = 24 * 60 * 60 * 1000;
/** Where a thing that is worn sits on the pet, the same on every form: [left %, top %, width %]. */
const WEAR_AT = { hat: [50, -7, 40], neck: [50, 56, 54], face: [50, 30, 46], side: [70, 2, 24] };
const WEAR_OF = { "woolly-hat": "hat", "red-scarf": "neck", "round-glasses": "face", ribbon: "side" };

let host = null; // { state(), onState(state), say(text, ms), react(mood), hop(), bare(), busy() } from app.js
let shop = null; // GET /api/shop
let view = { page: "front", category: "all", item: null };
let confirming = null; // the item on the confirm sheet
let laterFor = null; // the box whose banner the player folded away for this visit
let opening = false;
let lastHanamaru = null;
let shownThing = null;

export const itemImage = (id) => `/assets/shop/${id}.svg`;
const keyOf = (ms) => new Date(ms).toISOString().slice(0, 10);
const daysFrom = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
const dayAfter = (key, days) => keyOf(Date.parse(key) + days * DAY);
/** "12月14日(月)" / "Mon, Dec 14". */
function dayText(key) {
  const date = new Date(`${key}T00:00:00Z`);
  const week = t("shop.weekdays").split(",")[date.getUTCDay()];
  return t("shop.day", { m: date.getUTCMonth() + 1, d: date.getUTCDate(), w: week });
}
const isNew = (item) => shop && daysFrom(item.released, shop.today) >= 0 && daysFrom(item.released, shop.today) < NEW_DAYS;
const hanamaru = () => host.state()?.shop?.hanamaru ?? 0;

function take(result) {
  if (result.shop) shop = result.shop;
  if (result.state) host.onState(result.state);
}

function picture(id, cls = "") {
  const img = el("img", cls);
  img.src = itemImage(id);
  img.alt = "";
  img.loading = "lazy";
  return img;
}

function price(n) {
  const node = el("span", "price");
  node.append(icon("hanamaru"), el("b", "", String(n)));
  return node;
}

/** A member of the cast's face, as a small round picture. */
function face(by, cls = "shop-face") {
  const img = el("img", cls);
  img.src = `/fighters/${by}/idle.webp`;
  img.alt = "";
  img.loading = "lazy";
  return img;
}

function stars(n) {
  const node = el("span", "shop-stars");
  node.setAttribute("role", "img");
  node.setAttribute("aria-label", t("shop.stars", { n: Math.round(n * 10) / 10 }));
  for (let i = 0; i < 5; i += 1) node.append(el("i", i < Math.round(n) ? "on" : ""));
  return node;
}

const averageOf = (item) => item.reviews.reduce((sum, r) => sum + r.stars, 0) / Math.max(1, item.reviews.length);
/** The stars of an item: the average of its reviews and how many there are. */
function rating(item) {
  const node = el("span", "shop-rating");
  node.append(stars(averageOf(item)), el("small", "", `${averageOf(item).toFixed(1)} (${item.reviews.length})`));
  return node;
}

/** An item's drawing on a soft tile in its category's colour. */
function tile(item, cls = "") {
  const node = el("span", `shop-tile ${item.category} ${cls}`);
  // Behind it, the item's own little scene (public/assets/shop/bg/<id>.svg); without one, the category's colour.
  const scene = el("img", "shop-scene");
  scene.src = `/assets/shop/bg/${item.id}.svg`;
  scene.alt = "";
  scene.loading = "lazy";
  scene.addEventListener("error", () => scene.remove());
  node.append(scene, picture(item.id, "shop-pic"));
  return node;
}

// ------------------------------------------------------------------ the sheet

function card(item) {
  const how = shop.items[item.id];
  const node = el("button", `shop-card ${how ?? ""}`);
  node.type = "button";
  node.dataset.item = item.id;
  // One of its reviews, with the face of the mochi who wrote it: always the same one for the same item.
  const review = item.reviews[item.id.length % item.reviews.length];
  const quote = el("span", "shop-quote");
  quote.append(face(review.by), el("span", "", local(review)));
  node.append(tile(item), el("strong", "", local(item.name)), rating(item), quote, price(item.price));
  if (how) node.append(el("span", "badge-tag shop-mark", t(`shop.mark.${how}`)));
  else if (isNew(item)) node.append(el("span", "badge-tag new-badge shop-mark", "NEW"));
  if (shop.wishes.some((wish) => wish.item === item.id)) {
    const heart = el("span", "shop-wish");
    heart.append(icon("heart"));
    node.append(heart);
  }
  node.addEventListener("click", () => show({ page: "item", item: item.id }));
  return node;
}

function grid(items) {
  const node = el("div", "shop-grid");
  for (const item of items) node.append(card(item));
  return node;
}

function front() {
  const sold = ITEMS.filter((item) => item.id in shop.items);
  const nodes = [];
  // The shop's front: an awning, and what the shop is for.
  const sign = el("div", "shop-sign");
  sign.append(el("span", "shop-awning"), el("p", "", t("shop.hello", { name: host.state().pet.name })));
  nodes.push(sign);
  // What is on the way, and what is at the door.
  if (shop.boxes.length || shop.onTheWay.length) {
    const row = el("div", "shop-orders");
    for (const box of shop.boxes) {
      const chip = el("button", "shop-order here");
      chip.type = "button";
      chip.append(icon("box"), el("span", "", t("shop.order.here", { item: local(itemOf(box.item).name) })));
      chip.addEventListener("click", () => {
        closeShop();
        openBox(box.order);
      });
      row.append(chip);
    }
    for (const order of shop.onTheWay) {
      const chip = el("button", "shop-order");
      chip.type = "button";
      chip.append(icon("box"), el("span", "", t("shop.order.coming", { item: local(itemOf(order.item).name), day: dayText(order.dayKey) })));
      chip.addEventListener("click", () => show({ page: "item", item: order.item }));
      row.append(chip);
    }
    nodes.push(el("h3", "shop-h", t("shop.coming")), row);
  }
  const fresh = sold.filter(isNew);
  if (fresh.length && fresh.length <= sold.length / 2) nodes.push(el("h3", "shop-h", t("shop.new")), grid(fresh));
  const wished = shop.wishes.map((wish) => itemOf(wish.item)).filter(Boolean);
  if (wished.length) nodes.push(el("h3", "shop-h", t("shop.wishes", { name: host.state().pet.name })), grid(wished));

  const tabs = el("div", "memory-filter shop-tabs");
  tabs.setAttribute("role", "group");
  for (const id of ["all", ...CATEGORIES]) {
    const button = el("button", "", t(`shop.cat.${id}`));
    button.type = "button";
    button.setAttribute("aria-pressed", String(view.category === id));
    button.addEventListener("click", () => show({ page: "front", category: id }));
    tabs.append(button);
  }
  nodes.push(tabs, grid(sold.filter((item) => view.category === "all" || item.category === view.category)));
  return nodes;
}

/** Why the item cannot be ordered now, or null. */
function blocked(item) {
  const how = shop.items[item.id];
  if (how === "owned") return t("shop.block.owned");
  if (how === "arrived") return t("shop.block.arrived");
  if (how === "onTheWay") return null; // its page shows the order instead
  if (shop.boxes.length + shop.onTheWay.length >= shop.limits.onTheWay) return t("shop.block.full");
  if (hanamaru() < item.price) return t("shop.block.short", { n: item.price - hanamaru() });
  return null;
}

function itemPage(item) {
  const order = shop.onTheWay.find((o) => o.item === item.id);
  const nodes = [];
  const top = el("div", "shop-item");
  const hero = tile(item, "hero");
  for (let i = 0; i < 3; i += 1) hero.append(el("i", `shop-twinkle n${i}`));
  // Kept plain: the name and its stars, then the listing in the seller's own words (フリマ: the cast sell to each other).
  const comment = el("div", "shop-comment");
  const seller = el("div", "shop-seller");
  seller.append(face(item.maker, "shop-face"), el("small", "", t("shop.comment", { name: local(MOCHI[item.maker] ?? { ja: "", en: "" }) })));
  comment.append(seller, el("p", "", local(item.blurb)));
  top.append(hero, el("h3", "", local(item.name)), rating(item), comment);
  const facts = el("div", "shop-facts");
  facts.append(price(item.price), el("span", "shop-lift", t("shop.lifts", { n: item.mood })), el("span", "", order ? t("shop.arrives", { day: dayText(order.dayKey) }) : t("shop.arrives", { day: dayText(dayAfter(shop.today, item.days)) })));
  top.append(facts);
  const wish = shop.wishes.find((w) => w.item === item.id);
  if (wish) {
    const line = el("p", "shop-wish-line");
    line.append(icon("heart"), el("span", "", `${host.state().pet.name}：${local(wish.line)}`));
    top.append(line);
  }
  nodes.push(top);

  const error = el("p", "error");
  error.hidden = true;
  error.setAttribute("role", "alert");
  if (order) {
    nodes.push(el("p", "shop-note", t("shop.onTheWay", { day: dayText(order.dayKey) })));
    if (order.cancel) {
      const cancel = el("button", "pill-btn wide", t("shop.cancel"));
      cancel.type = "button";
      cancel.addEventListener("click", async () => {
        cancel.disabled = true;
        try {
          take(await api("/api/shop/cancel", { order: order.order }));
          host.say(pick("shop.say.cancelled"), 3200);
          show({ page: "item", item: item.id });
        } catch (problem) {
          error.textContent = problem.message;
          error.hidden = false;
          cancel.disabled = false;
        }
      });
      nodes.push(cancel);
    } else nodes.push(el("p", "fineprint", t("shop.tooLate")));
  } else {
    const why = blocked(item);
    const button = el("button", "primary-btn wide", t("shop.order"));
    button.type = "button";
    button.disabled = Boolean(why);
    button.addEventListener("click", () => confirmOrder(item));
    nodes.push(button);
    if (why) nodes.push(el("p", "fineprint", why));
  }
  nodes.push(error);

  if (item.reviews?.length) {
    const list = el("div", "shop-reviews");
    for (const review of item.reviews) {
      const row = el("div", "shop-review");
      const head = el("div", "shop-review-head");
      head.append(el("strong", "", local(MOCHI[review.by] ?? { ja: review.by, en: review.by })), stars(review.stars));
      const words = el("div", "shop-review-body");
      words.append(head, el("p", "", local(review)));
      row.append(face(review.by, "shop-face big"), words);
      list.append(row);
    }
    nodes.push(el("h3", "shop-h", t("shop.reviews", { n: item.reviews.length })), list);
  }
  return nodes;
}

function show(next = {}) {
  view = { ...view, ...next };
  if (!shop) return;
  const item = view.page === "item" ? itemOf(view.item) : null;
  if (view.page === "item" && !item) view.page = "front";
  $("shop-back").hidden = view.page !== "item";
  $("shop-hanamaru").textContent = String(hanamaru());
  const body = $("shop-body");
  body.replaceChildren(...(view.page === "item" ? itemPage(item) : front()));
  body.scrollTop = 0;
}

function confirmOrder(item) {
  confirming = item;
  $("shop-confirm-img").src = itemImage(item.id);
  $("shop-confirm-title").textContent = local(item.name);
  $("shop-confirm-text").textContent = t("shop.confirm", { n: item.price, day: dayText(dayAfter(shop.today, item.days)) });
  $("shop-confirm-error").hidden = true;
  $("shop-confirm-yes").disabled = false;
  $("shop-confirm").showModal();
}

async function order() {
  const item = confirming;
  if (!item) return;
  $("shop-confirm-yes").disabled = true;
  try {
    const result = await api("/api/shop/order", { item: item.id });
    take(result);
    $("shop-confirm").close();
    closeShop();
    sfx("star");
    host.react("excited");
    host.hop();
    host.say(pick("shop.say.ordered", { day: dayText(result.order.dayKey) }), 4200);
    nudge("plans-btn");
  } catch (problem) {
    $("shop-confirm-error").textContent = problem.message;
    $("shop-confirm-error").hidden = false;
    $("shop-confirm-yes").disabled = false;
  }
}

function nudge(id) {
  const button = $(id);
  button.classList.remove("attention-once");
  void button.offsetWidth;
  button.classList.add("attention-once");
}

/** Opens the shop, on an item's page when one is named (a delivery tapped in the calendar). */
export async function openShop({ item = null } = {}) {
  view = { page: item ? "item" : "front", category: "all", item };
  $("shop-body").replaceChildren();
  $("shop-hanamaru").textContent = String(hanamaru());
  $("shop-dialog").showModal();
  try {
    shop = await api("/api/shop");
    show();
  } catch (problem) {
    $("shop-body").replaceChildren(el("p", "error", problem.message));
  }
}

export function closeShop() {
  if ($("shop-confirm").open) $("shop-confirm").close();
  if ($("shop-dialog").open) $("shop-dialog").close();
}

// ------------------------------------------------------------------ the home screen

function place(img, [left, top, width]) {
  Object.assign(img.style, { left: `${left}%`, top: `${top}%`, width: `${width}%` });
}

/** Called whenever the home screen is drawn. */
export function renderShopHome() {
  if (!host) return;
  const state = host.state();
  const mine = state?.shop;
  if (!state?.pet || !mine) return;
  const asleep = state.pet.asleep;

  // はなまる earned since the last look: a "+1" hops off the shop's icon.
  if (lastHanamaru != null && mine.hanamaru > lastHanamaru) earned(mine.hanamaru - lastHanamaru);
  lastHanamaru = mine.hanamaru;
  if ($("shop-dialog").open) $("shop-hanamaru").textContent = String(mine.hanamaru);

  // The box that arrived, beside the pet.
  const boxes = asleep ? [] : mine.boxes;
  $("stage-box").hidden = !boxes.length || opening;
  $("stage-box-count").hidden = boxes.length < 2;
  $("stage-box-count").textContent = `×${boxes.length}`;

  // By day: what is put out, and what is worn. By night: the thing delivered last, beside the bed.
  const out = $("stage-things");
  const wanted = asleep ? "" : mine.placed.join(",");
  if (out.dataset.items !== wanted) {
    out.dataset.items = wanted;
    out.replaceChildren(...(asleep ? [] : mine.placed).map((id, i) => {
      const img = picture(id, `stage-thing spot-${i}`);
      img.loading = "eager";
      return img;
    }));
  }
  const worn = $("stage-worn");
  const wornId = asleep ? null : mine.worn;
  worn.hidden = !wornId;
  if (wornId && worn.dataset.item !== wornId) {
    worn.dataset.item = wornId;
    worn.src = itemImage(wornId);
    place(worn, WEAR_AT[WEAR_OF[wornId] ?? "hat"]);
  }
  const bed = $("stage-bedside");
  const beside = asleep ? mine.bedside : null;
  bed.hidden = !beside;
  if (beside) {
    const src = beside.box ? itemImage("box") : itemImage(beside.item);
    if (!bed.src.endsWith(src)) bed.src = src;
  }
  renderParcel();
}

/** The banner at the top: a box is waiting. It never shows together with the pet's invitation. */
function renderParcel() {
  const state = host.state();
  const box = state?.pet && !state.pet.asleep ? state.shop?.boxes?.[0] : null;
  const item = box && itemOf(box.item);
  const wanted = item && !opening && laterFor !== box.order && host.bare() && (!state.plans?.invitation || state.plans.invitation.answered) && $("ticket").hidden;
  const banner = $("parcel");
  if (!wanted) {
    banner.hidden = true;
    banner.classList.remove("arrive");
    return;
  }
  $("parcel-title").textContent = local(item.name);
  if (banner.hidden) {
    banner.hidden = false;
    if (banner.dataset.order !== box.order) {
      banner.dataset.order = box.order;
      banner.classList.add("arrive");
      host.react("excited");
      host.hop();
      host.say(pick("shop.say.arrived"), 5000);
      sfx("open");
    }
  }
}

function earned(n) {
  const mark = $("shop-earned");
  mark.textContent = `+${n}`;
  mark.hidden = false;
  mark.classList.remove("pop");
  void mark.offsetWidth;
  mark.classList.add("pop");
  setTimeout(() => (mark.hidden = true), 1600);
}

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Opens a box with the pet: it hops over and shakes it, the thing pops out, and the pet says how it feels. */
export async function openBox(orderId = host.state()?.shop?.boxes?.[0]?.order) {
  const state = host.state();
  if (!orderId || opening || state?.pet?.asleep || host.busy()) return;
  opening = true;
  $("parcel").hidden = true;
  const box = $("stage-box");
  box.hidden = false;
  try {
    box.classList.add("shake");
    host.hop();
    sfx("open");
    const [result] = await Promise.all([api("/api/shop/open", { order: orderId }), pause(still() ? 200 : 900)]);
    box.classList.remove("shake");
    box.hidden = true;
    const item = itemOf(result.opened.item);
    $("unbox-item").src = itemImage(item.id);
    $("unbox-name").textContent = local(item.name);
    const scene = $("unbox");
    scene.hidden = false;
    scene.classList.remove("pop");
    void scene.offsetWidth;
    scene.classList.add("pop");
    sfx("star");
    host.react(result.opened.kept ? "excited" : "happy");
    // It cheers the pet up (it does not feed it): the mood meter jumps.
    const meter = $("meter-happiness");
    if (meter && result.opened.delta?.happiness > 0) {
      meter.classList.remove("bump");
      void meter.offsetWidth;
      meter.classList.add("bump");
    }
    host.say(result.opened.kept ? local(result.opened.feel) : `${local(result.opened.feel)}`, 5200);
    await pause(still() ? 1600 : 2600);
    scene.hidden = true;
    opening = false;
    take(result);
    if (result.opened.kept) nudge("diary-btn");
  } catch (problem) {
    box.classList.remove("shake");
    opening = false;
    host.say(problem.message, 3200);
    renderShopHome();
  }
}

// ------------------------------------------------------------------ もちもの (a tab of おもいで)

/** The tab's content: everything delivered and kept, newest first. Tapping one opens its card. */
export async function renderThings(root) {
  try {
    shop = await api("/api/shop");
  } catch (problem) {
    root.replaceChildren(el("p", "error", problem.message));
    return;
  }
  if (!shop.things.length) {
    root.replaceChildren(el("p", "empty", t("things.empty")));
    return;
  }
  const list = el("div", "shop-grid things-grid");
  for (const thing of shop.things) {
    const item = itemOf(thing.item);
    const node = el("button", "shop-card");
    node.type = "button";
    node.append(picture(item.id), el("strong", "", local(item.name)), el("small", "", dayText(thing.dayKey)));
    if (thing.worn || thing.placed) node.append(el("span", "badge-tag shop-mark", t(thing.worn ? "things.worn" : "things.placed")));
    node.addEventListener("click", () => openThing(thing, root));
    list.append(node);
  }
  root.replaceChildren(list);
}

function openThing(thing, root) {
  shownThing = { thing, root };
  const item = itemOf(thing.item);
  const wear = item.category === "wear";
  const on = wear ? thing.worn : thing.placed;
  $("thing-title").textContent = local(item.name);
  $("thing-img").src = itemImage(item.id);
  $("thing-day").textContent = t("things.came", { day: dayText(thing.dayKey) });
  $("thing-note").textContent = local(thing.note);
  $("thing-error").hidden = true;
  const use = $("thing-use");
  use.textContent = t(wear ? (on ? "things.takeOff" : "things.putOn") : on ? "things.putAway" : "things.putOut");
  use.disabled = Boolean(host.state()?.pet?.asleep);
  $("thing-dialog").showModal();
}

async function useThing() {
  if (!shownThing) return;
  const { thing, root } = shownThing;
  const wear = itemOf(thing.item).category === "wear";
  $("thing-use").disabled = true;
  try {
    take(await api("/api/shop/thing", { item: thing.item, ...(wear ? { worn: !thing.worn } : { placed: !thing.placed }) }));
    $("thing-dialog").close();
    renderThings(root);
  } catch (problem) {
    $("thing-error").textContent = problem.message;
    $("thing-error").hidden = false;
    $("thing-use").disabled = false;
  }
}

// ------------------------------------------------------------------ start

export function initShop(options) {
  host = options;
  $("shop-close").addEventListener("click", closeShop);
  $("shop-back").addEventListener("click", () => show({ page: "front" }));
  $("shop-confirm-yes").addEventListener("click", order);
  $("shop-confirm-no").addEventListener("click", () => $("shop-confirm").close());
  $("stage-box").addEventListener("click", () => openBox());
  $("parcel-open").addEventListener("click", () => openBox());
  $("parcel-later").addEventListener("click", () => {
    laterFor = host.state()?.shop?.boxes?.[0]?.order ?? null;
    $("parcel").hidden = true;
    host.say(pick("shop.say.waiting"), 3200);
  });
  $("thing-close").addEventListener("click", () => $("thing-dialog").close());
  $("thing-use").addEventListener("click", useThing);
  // The home screen becomes bare again without being drawn (a sheet closes): look again now and then.
  setInterval(() => host.state()?.shop?.boxes?.length && renderParcel(), 700);
}
