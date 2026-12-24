// みんな (Everyone): the forty mochi the world is made of, seen from the player's pet, in three layers
// (public/everyone/chart.js): the two beside it, the ten who know one of the three, and all the rest. A tap on a face
// opens its page: its picture, what it always says, who it is, and its card. They are the same mochi in every app, so
// a face in another app (a post, a review, a comment) opens its page here too (castLink), over that app, which is
// still there when the page is closed. Every word about a character comes from public/cast.js, fetched when the app
// is first opened. It does not need the pet: while the pet is asleep or out, the corner where it sits is not there.
import { t, pick, local } from "./i18n.js";
import { CharacterView } from "./character.js";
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

/** The three layers: everybody is in one of them. */
async function showAll() {
  const { chartNode } = await import("./everyone/chart.js");
  if (!open) return;
  trail = [];
  const cards = chartNode({
    onTurn: (layer) => say(t(`chart.pet.${layer}`), layer === "near" ? "curious" : "surprised"),
    onOpen: fromList,
  });
  show([el("h3", "everyone-h", t("chart.title")), cards], false);
}

function fromList(id) {
  listScroll = $("everyone-body").scrollTop;
  showOne(id).catch(() => {});
}

/** Somebody's page: the picture, what it always says, who it is, and its card. */
async function showOne(id) {
  const [{ profileOf, circlesOf, PET }, { nameOf: named, portrait, cardsOf }] = await Promise.all([import("./cast.js"), import("./everyone/chart.js")]);
  const who = profileOf(id); // the player's pet has no settings of ours
  if (!open || (!who && id !== PET)) return;
  trail.push(id);
  const page = el("article", "everyone-page");
  page.dataset.cast = id;
  if (who) page.append(picture(id, "win"), el("h3", "", named(id)), el("p", "everyone-catch", local(who.catch)), el("p", "", local(who.brief)));
  else page.append(portrait(id), el("h3", "", named(id)), el("p", "", t("chart.you")));
  const cards = el("div", "chart-cards");
  cards.append(...cardsOf(id, (other) => other !== id && showOne(other).catch(() => {})));
  page.append(cards);
  show([page], true);
  $("everyone-back").focus({ preventScroll: true });
  const near = id === PET || circlesOf(id).length > 0; // it knows this one already
  say(pick(id === PET ? "everyone.pet.me" : near ? "everyone.pet.friend" : "everyone.pet.one"), near ? "happy" : "curious");
}

/** Back along the pages opened one from another, then to the list (or to the app the first was opened from). */
async function back() {
  const from = trail.pop();
  if (trail.length) return showOne(trail.pop());
  if (visiting) return close();
  await showAll();
  $("everyone-body").scrollTo({ top: listScroll, behavior: "instant" });
  $("everyone-body").querySelector(`.chart-face[data-cast="${from}"]`)?.focus({ preventScroll: true });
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
