// おかいもの, the shop (docs/shop-spec.md; the rules are the server's, server/shop.mjs).
// The sheet: what is sold (public/shop/items.js, the same catalogue the server reads), an item's page, the order.
// Every item is a badge of a dream job (public/shop/items.js). On the home screen: the box that arrived, its banner
// at the top, the unboxing, the badge the pet wears on its chest, and at night the badge delivered last beside the bed.
// In おもいで: the バッジ tab (renderThings) and a badge's card.
import { api } from "./api.js";
import { t, local, pick } from "./i18n.js";
import { el } from "./fx.js";
import { icon } from "./icons.js";
import { play as sfx } from "./sound.js";
import { ITEMS, CATEGORIES, itemOf, priceOn } from "./shop/items.js";
import { MOCHI } from "./shows/feed.js";
import { castLink } from "./everyone.js";

const $ = (id) => document.getElementById(id);
const NEW_DAYS = 3;
const DAY = 24 * 60 * 60 * 1000;
/** Where the badge the pet wears is pinned, on its chest, the same on every form: [left %, top %, width %]. */
const BADGE_AT = [64, 50, 26];
// Asleep, the pet is in bed (the in-bed picture): the badge lies on the pillow beside its head, like a child's
// treasure put by the pillow for the night.
const PILLOW_AT = [80, 21, 17];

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

/** What an item costs today (less on a sale day). */
const cost = (item) => priceOn(item, shop.today);

/** An item's price as a card or its page shows it: on a sale day, the old price struck through beside the new one. */
function tag(item) {
  const now = cost(item);
  const node = price(now);
  if (now < item.price) {
    node.classList.add("sale");
    node.prepend(el("s", "", String(item.price)));
  }
  return node;
}

/** A member of the cast, close up: its face and shoulders cut from the standing picture, on a soft round. */
function face(by, cls = "shop-face") {
  const node = el("span", cls);
  const img = el("img");
  img.src = `/fighters/${by}/idle.webp`;
  img.alt = "";
  img.loading = "lazy";
  node.append(img);
  return node;
}

const nameOf = (by) => local(MOCHI[by] ?? { ja: by, en: by });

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

/** A badge on a soft cloth in its category's colour. */
function tile(item, cls = "") {
  const node = el("span", `shop-tile ${item.category} ${cls}`);
  node.append(picture(item.id, "shop-pic"));
  return node;
}

// ------------------------------------------------------------------ the sheet

function card(item) {
  const how = shop.items[item.id];
  const node = el("button", `shop-card ${how ?? ""}`);
  node.type = "button";
  node.dataset.item = item.id;
  // The badge, its name and stars, who lists it, and the price.
  const seller = el("span", "shop-card-seller");
  seller.append(face(item.maker), el("span", "", nameOf(item.maker)));
  node.append(tile(item), el("strong", "", local(item.name)), rating(item), seller, tag(item));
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
  // The shop's front has a sign only on a sale day: the sale's name, why the prices fell, how much and until when.
  if (shop.sale) {
    const sale = shop.sale;
    const sign = el("div", "shop-sign");
    const body = el("div", "shop-sign-body");
    body.append(
      el("strong", "shop-sale-name", local(sale.name)),
      el("span", "shop-sale-off", t("shop.sale.off", { n: sale.off })),
      el("p", "", local(sale.line)),
      el("small", "", sale.from === sale.to ? t("shop.sale.today") : t("shop.sale.until", { day: dayText(sale.to) })),
    );
    // The picture behind it: the sale's own scene at this time of day, and the weekday's bunting across the top
    // (public/assets/shop/sale/, scripts/make-sale-scenes.mjs).
    const time = { dawn: "morning", day: "day", evening: "evening", dusk: "evening", night: "night" }[$("stage").dataset.time] ?? "day";
    const weekday = new Date(`${shop.today}T00:00:00Z`).getUTCDay();
    body.style.backgroundImage = `url("/assets/shop/sale/bunting-${weekday}.svg"), url("/assets/shop/sale/${sale.id}-${time}.svg")`;
    body.dataset.time = time;
    sign.append(body);
    nodes.push(sign);
  }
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
  if (hanamaru() < cost(item)) return t("shop.block.short", { n: cost(item) - hanamaru() });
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
  seller.append(castLink(item.maker, face(item.maker)), el("small", "", t("shop.comment", { name: nameOf(item.maker) })));
  comment.append(seller, el("p", "", local(item.blurb)));
  top.append(hero, el("h3", "", local(item.name)), rating(item), comment);
  const facts = el("div", "shop-facts");
  facts.append(tag(item), el("span", "shop-lift", t("shop.lifts", { n: item.mood })), el("span", "shop-when", order ? t("shop.arrives", { day: dayText(order.dayKey) }) : t("shop.arrives", { day: dayText(dayAfter(shop.today, item.days)) })));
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
      head.append(el("strong", "", nameOf(review.by)), stars(review.stars));
      const words = el("div", "shop-review-body");
      words.append(head, el("p", "", local(review)));
      row.append(castLink(review.by, face(review.by)), words);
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
  $("shop-confirm-text").textContent = t("shop.confirm", { n: cost(item), day: dayText(dayAfter(shop.today, item.days)) });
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
    const from = $("shop-confirm-img").getBoundingClientRect();
    $("shop-confirm").close();
    closeShop();
    sfx("star");
    host.react("excited");
    host.hop();
    host.say(pick("shop.say.ordered", { day: dayText(result.order.dayKey) }), 4200);
    flyBox(item, from);
  } catch (problem) {
    $("shop-confirm-error").textContent = problem.message;
    $("shop-confirm-error").hidden = false;
    $("shop-confirm-yes").disabled = false;
  }
}

/** The order, packed in its box with the badge peeking out, hops up and flies into カレンダー, which wiggles as it lands. */
function flyBox(item, from) {
  const target = $("plans-btn");
  const to = (target.querySelector(".action-icon") || target).getBoundingClientRect();
  if (still() || !from.width || !to.width || !document.body.animate) return nudge("plans-btn");
  const flyer = el("div", "fly-box");
  const badge = el("img", "fly-box-badge");
  badge.src = itemImage(item.id);
  badge.alt = "";
  const box = el("img", "fly-box-box");
  box.src = "/assets/shop/box.svg";
  box.alt = "";
  flyer.append(badge, box);
  document.body.append(flyer);
  const [sx, sy] = [from.left + from.width / 2, from.top + from.height / 2];
  const [ex, ey] = [to.left + to.width / 2, to.top + to.height / 2];
  const top = Math.min(sy, ey) - Math.max(60, Math.abs(ey - sy) * 0.35);
  const at = (x, y, scale, turn) => ({ transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${turn}deg)` });
  const flight = flyer.animate(
    [
      { ...at(sx, sy, 0.4, 0), offset: 0 },
      { ...at(sx, sy - 24, 1.1, -8), offset: 0.22, easing: "ease-out" },
      { ...at(sx + (ex - sx) * 0.55, top, 0.85, 6), offset: 0.6, easing: "ease-in" },
      { ...at(ex, ey, 0.4, 14), offset: 1 },
    ],
    { duration: 1100, easing: "linear", fill: "forwards" },
  );
  flight.finished.then(() => {
    flyer.remove();
    sfx("pon");
    nudge("plans-btn");
  }, () => flyer.remove());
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
  // On the home screen, beside the day: the wallet, which hops when it grows.
  const wallet = $("home-hanamaru-n");
  if (wallet.textContent !== String(mine.hanamaru)) {
    const grew = Number(wallet.textContent) < mine.hanamaru && wallet.dataset.ready;
    wallet.textContent = String(mine.hanamaru);
    wallet.dataset.ready = "1";
    if (grew) {
      const pill = $("home-hanamaru");
      pill.classList.remove("bump");
      void pill.offsetWidth;
      pill.classList.add("bump");
    }
  }

  $("shop-sale-tag").hidden = !mine.sale;

  // The box that arrived, beside the pet.
  const boxes = asleep ? [] : mine.boxes;
  $("stage-box").hidden = !boxes.length || opening;
  $("stage-box-count").hidden = boxes.length < 2;
  $("stage-box-count").textContent = `×${boxes.length}`;

  // By day: the badge it wears. By night: the badge delivered last, beside the bed.
  const worn = $("stage-worn");
  // By day the badge worn on the chest; at night the one delivered last, on the pillow.
  const pillow = asleep && mine.bedside?.item ? mine.bedside.item : null;
  const wornId = asleep ? pillow : mine.worn;
  worn.hidden = !wornId;
  const shown = wornId && `${wornId}:${asleep ? "pillow" : "chest"}`;
  if (wornId && worn.dataset.item !== shown) {
    worn.dataset.item = shown;
    worn.src = itemImage(wornId);
    worn.classList.toggle("on-pillow", Boolean(asleep));
    place(worn, asleep ? PILLOW_AT : BADGE_AT);
  }
  // An unopened box waits on the floor beside the bed.
  const bed = $("stage-bedside");
  bed.hidden = !(asleep && mine.bedside?.box);
  if (!bed.hidden && !bed.src.endsWith(itemImage("box"))) bed.src = itemImage("box");
  renderParcel();
}

/** The banner at the top: a box is waiting. It never shows together with the pet's invitation. */
function renderParcel() {
  const state = host.state();
  const box = state?.pet && !state.pet.asleep && !state.pet.away ? state.shop?.boxes?.[0] : null; // a box waits for the pet to be home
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

/** Opens a box with the pet: it hops over and shakes it, the badge pops out, the pet pins it on and says how it feels. */
export async function openBox(orderId = host.state()?.shop?.boxes?.[0]?.order) {
  const state = host.state();
  if (!orderId || opening || state?.pet?.asleep || state?.pet?.away || host.busy()) return;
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
    host.react("excited");
    // It cheers the pet up (it does not feed it): the mood meter jumps.
    const meter = $("meter-happiness");
    if (meter && result.opened.delta?.happiness > 0) {
      meter.classList.remove("bump");
      void meter.offsetWidth;
      meter.classList.add("bump");
    }
    host.say(local(result.opened.feel), 5200);
    await pause(still() ? 1600 : 2600);
    scene.hidden = true;
    opening = false;
    take(result);
    nudge("diary-btn");
  } catch (problem) {
    box.classList.remove("shake");
    opening = false;
    host.say(problem.message, 3200);
    renderShopHome();
  }
}

// ------------------------------------------------------------------ バッジ (a tab of おもいで)

/** The tab's content: every badge delivered, newest first. Tapping one opens its card. */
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
    if (thing.worn) node.append(el("span", "badge-tag shop-mark", t("things.worn")));
    node.addEventListener("click", () => openThing(thing, root));
    list.append(node);
  }
  root.replaceChildren(list);
}

function openThing(thing, root) {
  shownThing = { thing, root };
  const item = itemOf(thing.item);
  $("thing-title").textContent = local(item.name);
  $("thing-img").src = itemImage(item.id);
  $("thing-day").textContent = t("things.came", { day: dayText(thing.dayKey) });
  $("thing-note").textContent = local(thing.note);
  $("thing-error").hidden = true;
  const use = $("thing-use");
  use.textContent = t(thing.worn ? "things.takeOff" : "things.putOn");
  use.disabled = Boolean(host.state()?.pet?.asleep);
  $("thing-dialog").showModal();
}

async function useThing() {
  if (!shownThing) return;
  const { thing, root } = shownThing;
  $("thing-use").disabled = true;
  try {
    take(await api("/api/shop/thing", { item: thing.item, worn: !thing.worn }));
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
  $("home-hanamaru").addEventListener("click", () => openShop());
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
