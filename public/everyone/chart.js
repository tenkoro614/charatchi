// How the player's pet and the others feel, in みんな: one card for each two of them, never a web of lines. Everything
// on a card can be read at once; nothing is behind a switch. All the words are CIRCLES in public/cast.js.
//   core   the pet and each of the two nearest to it, face to face: what each says, and under it what each thinks
//   near   the ten or so who know one of the three: how, and what they have heard, which is mostly true
//   far    everybody else: they have only seen the pet with one of the two from far away, and got it all wrong
// What the others are to each other is not told here: everybody is seen from the pet and the two beside it.
// A tap on a face opens that mochi's page.
import { CIRCLES, PET } from "../cast.js";
import { formImage, posePlacement } from "../character.js";
import { t, local } from "../i18n.js";
import { el } from "../fx.js";
import { MOCHI } from "../shows/feed.js";

const LAYERS = ["core", "near", "far"];

let pet = null; // the player's pet: { name, form }
let layer = LAYERS[0]; // where the player is: kept while the app is open
/** The pet as it is now. The cards start from the first layer again. */
export function meet(me) {
  pet = me;
  layer = LAYERS[0];
}
export const nameOf = (id) => (id === PET ? pet.name : local(MOCHI[id]));
/** Words of the settings, with the pet's own name where they speak of it. */
export const words = (n) => local(n).replaceAll("{pet}", () => pet.name);

/** Somebody's picture in a round. The pet's is lined up as everywhere else: its poses are framed differently. */
export function portrait(id) {
  const round = el("span", "chart-pic");
  const img = el("img");
  img.alt = "";
  img.decoding = "async";
  if (id === PET) {
    const at = posePlacement(pet.form, "happy");
    img.src = formImage(pet.form, "happy", { still: true });
    img.style.left = `${at.x * 100}%`;
    img.style.top = `${at.y * 100}%`;
    img.style.width = `${at.scale * 100}%`;
  } else img.src = `/fighters/${id}/idle.webp`;
  round.append(img);
  return round;
}

/** How much of a rumour is true, as a bar. */
function truth(percent) {
  const node = el("div", `truth ${percent >= 50 ? "good" : "bad"}`);
  const bar = el("span", "bar");
  const filled = el("i");
  filled.style.width = `${percent}%`;
  bar.append(filled);
  node.append(el("small", "", t("chart.truth")), bar, el("b", "", `${percent}%`));
  return node;
}

/** A face with its name, which opens its page. */
function face(id, onOpen) {
  const node = el("button", "chart-face");
  node.type = "button";
  node.dataset.cast = id;
  node.setAttribute("aria-label", t("everyone.open", { name: nameOf(id) }));
  node.append(portrait(id), el("b", "", nameOf(id)));
  node.addEventListener("click", () => onOpen(id));
  return node;
}

/** One card for one of the lines of a layer (see CIRCLES). */
const CARDS = {
  core(pair, onOpen) {
    const card = el("section", "one-to-one");
    const side = (id, mind) => {
      const said = el("p", "said", words(mind.says));
      const thought = el("p", "thought", words(mind.thinks));
      said.prepend(el("small", "", t("chart.says")));
      thought.prepend(el("small", "", t("chart.thinks")));
      return [face(id, onOpen), said, thought];
    };
    const two = [side(PET, pair.pet), side(pair.with, pair.other)];
    if (pair.starts === pair.with) two.reverse(); // whoever speaks first stands on the left
    card.append(...two.flat(), el("p", "twist", words(pair.twist)));
    return card;
  },
  near(friend, onOpen) {
    const card = el("section", "heard near");
    const tie = el("div", "tie");
    tie.append(face(friend.id, onOpen), el("span", "how", words(friend.tie)), face(friend.to, onOpen));
    card.append(tie, el("p", "tale", words(friend.says)), truth(friend.truth));
    return card;
  },
  far(stranger, onOpen) {
    const card = el("section", "heard far");
    const heard = el("div");
    const really = el("p", "really");
    really.append(el("small", "", t("chart.really")), words(stranger.really));
    heard.append(el("p", "tale", words(stranger.says)), truth(stranger.truth), really);
    card.append(face(stranger.id, onOpen), heard);
    return card;
  },
};
const LINES = { core: (circle) => circle.pairs, near: (circle) => circle.near, far: (circle) => circle.far };

/** The two that the rumours under it are about. */
function about(other) {
  const node = el("h4", "about");
  node.append(portrait(PET), el("span", "", t("chart.about", { a: nameOf(PET), b: nameOf(other) })), portrait(other));
  return node;
}

/** The cards somebody is on, for its page. (The pet is on both of the first layer.) */
export const cardsOf = (id, onOpen) =>
  CIRCLES.flatMap((circle) => [
    ...circle.pairs.filter((pair) => id === PET || pair.with === id).map((pair) => CARDS.core(pair, onOpen)),
    ...circle.near.filter((one) => one.id === id).map((one) => CARDS.near(one, onOpen)),
    ...circle.far.filter((one) => one.id === id).map((one) => CARDS.far(one, onOpen)),
  ]);

function circleNode(circle, { onTurn, onOpen }) {
  const root = el("section", "chart");
  const tabs = el("div", "chart-layers");
  const note = el("p", "chart-note");
  const cards = el("div", "chart-cards");
  const buttons = LAYERS.map((key, i) => {
    const node = el("button");
    node.type = "button";
    node.append(el("i", "", String(i + 1)), el("span", "", t(`chart.layer.${key}`)));
    node.addEventListener("click", () => {
      if (layer === key) return;
      layer = key;
      draw();
      onTurn?.(key);
    });
    return node;
  });
  tabs.append(...buttons);
  function draw() {
    buttons.forEach((node, i) => node.setAttribute("aria-pressed", String(LAYERS[i] === layer)));
    note.textContent = t(`chart.note.${layer}`);
    const lines = LINES[layer](circle);
    if (layer !== "far") cards.replaceChildren(...lines.map((one) => CARDS[layer](one, onOpen)));
    // Which two a rumour gets wrong stands over all of those about them.
    else cards.replaceChildren(...circle.pairs.flatMap(({ with: other }) => [about(other), ...lines.filter((one) => one.about === other).map((one) => CARDS.far(one, onOpen))]));
  }
  root.append(tabs, note, cards);
  draw();
  return root;
}

/** Every circle's cards. `onTurn(layer)` hears where the player has just turned to, `onOpen(id)` is asked for a page. */
export function chartNode(hooks) {
  const node = document.createDocumentFragment();
  node.append(...CIRCLES.map((circle) => circleNode(circle, hooks)));
  return node;
}
