// みんな (Everyone): the forty mochi the world is made of. First the chart of who feels what about whom
// (public/everyone/chart.js), then all of them; a tap on one opens its page: its picture, what it always says, who
// it is, and what it and everybody it knows are to each other. They are the same mochi in every app, so a face in another app (a post, a review, a comment) opens its page
// here too (castLink), over that app, which is still there when the page is closed.
// Every word about a character comes from public/cast.js, fetched when the app is first opened. It does not need the
// pet: while the pet is asleep or out, the corner where it sits is simply not there.
import { t, pick, local } from "./i18n.js";
import { CharacterView } from "./character.js";
import { icon } from "./icons.js";
import { el } from "./fx.js";
import { MOCHI } from "./shows/feed.js";

const $ = (id) => document.getElementById(id);

let host = null; // { name(), form(), here(), onOpen() } from app.js
let pet = null; // the pet at the bottom of the sheet
let open = false;
let bubbleTimer = null;
let visiting = false; // a page opened from another app: its way back is that app
let listScroll = 0; // where the list was when a page was opened from it
let trail = []; // the pages open one from another, the last one in view
let onClosed = null;

const nameOf = (id) => local(MOCHI[id]);

function say(text, face = null, ms = 4200) {
  if (!host.here()) return;
  const node = $("everyone-bubble");
  clearTimeout(bubbleTimer);
  if (face) pet?.react(face, ms);
  node.textContent = text;
  node.hidden = false;
  node.classList.remove("pop");
  void node.offsetWidth;
  node.classList.add("pop");
  bubbleTimer = setTimeout(() => (node.hidden = true), ms);
}

function picture(id, pose) {
  const img = el("img");
  img.src = `/fighters/${id}/${pose}.webp`;
  img.alt = "";
  img.decoding = "async";
  return img;
}

/** Show these nodes in the sheet; `back` says whether there is a way back from them. */
function show(nodes, back) {
  $("everyone-back").hidden = !back;
  $("everyone-body").replaceChildren(...nodes);
  $("everyone-body").scrollTop = 0;
}

/** The chart, and everybody under it. */
async function showAll() {
  const [{ chartNode }, { CAST_IDS }] = await Promise.all([import("./everyone/chart.js"), import("./cast.js")]);
  if (!open) return;
  trail = [];
  const grid = el("div", "everyone-grid");
  for (const id of CAST_IDS) {
    const one = el("button", "everyone-one");
    one.type = "button";
    one.dataset.cast = id;
    const face = picture(id, "win");
    face.loading = "lazy";
    one.append(face, el("span", "", nameOf(id)));
    one.addEventListener("click", () => fromList(id));
    grid.append(one);
  }
  const chart = chartNode({
    onTurn: (layer, inside) => say(t(layer === "core" ? `chart.pet.${inside ? "inside" : "outside"}` : `chart.pet.${layer}`), layer === "core" && inside ? "surprised" : "curious"),
    onOpen: fromList,
  });
  show([el("h3", "everyone-h", t("chart.title")), chart, el("h3", "everyone-h", t("everyone.all", { n: CAST_IDS.length })), grid], false);
}

function fromList(id) {
  listScroll = $("everyone-body").scrollTop;
  showOne(id).catch(() => {});
}

/** Somebody's page: the picture, what it always says, who it is, and everybody it knows, told from both sides. */
async function showOne(id) {
  const [{ profileOf, bondsOf, PET }, { nameOf: named, words, portrait, says }] = await Promise.all([import("./cast.js"), import("./everyone/chart.js")]);
  const who = profileOf(id); // the player's pet has no settings of ours
  if (!open || (!who && id !== PET)) return;
  trail.push(id);
  const page = el("article", "everyone-page");
  page.dataset.cast = id;
  const bonds = bondsOf(id);
  if (who) page.append(picture(id, "win"), el("h3", "", named(id)), el("p", "everyone-catch", local(who.catch)), el("p", "", local(who.brief)));
  else page.append(portrait(id), el("h3", "", named(id)), el("p", "", t("chart.you")));
  const list = el("div", "everyone-bonds");
  for (const bond of bonds) {
    const card = el("section", "everyone-bond");
    const head = el("button", "head");
    head.type = "button";
    head.setAttribute("aria-label", t("everyone.open", { name: named(bond.id) }));
    head.append(portrait(bond.id), el("b", "", named(bond.id)), el("span", "kind", words(bond.kind)), icon("point-right"));
    head.addEventListener("click", () => showOne(bond.id).catch(() => {}));
    const back = says(bond.id, bond.seen);
    back.classList.add("right");
    card.append(head, says(id, bond.sees), back);
    list.append(card);
  }
  page.append(el("h4", "", t("everyone.bonds", { n: bonds.length })), list);
  show([page], true);
  $("everyone-back").focus({ preventScroll: true });
  const near = id === PET || bondsOf(PET).some((bond) => bond.id === id); // it knows this one already
  say(pick(id === PET ? "everyone.pet.me" : near ? "everyone.pet.friend" : "everyone.pet.one"), near ? "happy" : "curious");
}

/** Back along the pages opened one from another, then to the list (or to the app the first was opened from). */
async function back() {
  const from = trail.pop();
  if (trail.length) return showOne(trail.pop());
  if (visiting) return close();
  await showAll();
  $("everyone-body").scrollTo({ top: listScroll, behavior: "instant" });
  $("everyone-body").querySelector(`.everyone-one[data-cast="${from}"]`)?.focus({ preventScroll: true });
}

function close() {
  if (!open) return;
  open = false;
  clearTimeout(bubbleTimer);
  if ($("everyone-dialog").open) $("everyone-dialog").close();
  $("everyone-body").replaceChildren();
  onClosed?.();
  onClosed = null;
}

export function initEveryone(options) {
  host = options;
  $("everyone-dialog").addEventListener("close", close);
  $("everyone-close").addEventListener("click", close);
  $("everyone-back").addEventListener("click", () => back().catch(() => {}));
}

/** Open the app, or straight away the page of one of them. `closed` is called when the sheet goes away. */
export function openEveryone(id = null, closed = null) {
  if (open || !host) return;
  open = true;
  onClosed = closed;
  visiting = Boolean(id);
  listScroll = 0;
  trail = [];
  const here = host.here();
  $("everyone-pet").hidden = !here;
  $("everyone-bubble").hidden = true;
  $("everyone-back").hidden = true;
  $("everyone-body").replaceChildren();
  $("everyone-dialog").showModal();
  if (here) {
    pet ??= new CharacterView($("everyone-char"));
    pet.setForm(host.form());
    pet.setMood("curious");
  }
  host.onOpen();
  if (!id) say(t("chart.hint"), "curious");
  import("./everyone/chart.js")
    .then(({ meet }) => {
      meet({ name: host.name(), form: host.form() });
      return id ? showOne(id) : showAll();
    })
    .catch(() => $("everyone-body").replaceChildren(el("p", "everyone-h", t("error.network"))));
}

/** A face of the cast in another app, as a button that opens its page. `opened` and `closed`: what that app does meanwhile. */
export function castLink(id, face, { opened, closed } = {}) {
  const button = el("button", "cast-link");
  button.type = "button";
  button.setAttribute("aria-label", t("everyone.open", { name: nameOf(id) }));
  button.append(face);
  button.addEventListener("click", () => {
    opened?.();
    openEveryone(id, closed);
  });
  return button;
}
