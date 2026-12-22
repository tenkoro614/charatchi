// How the player's pet and the others feel, in みんな: one card for each two of them, never a web of lines. Everything
// on a card can be read at once; nothing is behind a switch. All the words are CIRCLES in public/cast.js.
//   core   the pet and each of the two nearest to it, face to face: what each says, and under it what each thinks
//   near   the friends who know one of the three: how they know them, who else they know, and what they have heard,
//          which is mostly true
//   far    those who have never met the three, and what they have heard, which is not
// A tap on a face opens that mochi's page.
import { CIRCLES, PET, bondsOf } from "../cast.js";
import { formImage, posePlacement } from "../character.js";
import { t, local } from "../i18n.js";
import { el } from "../fx.js";
import { MOCHI } from "../shows/feed.js";

const LAYERS = ["core", "near", "far"];
const OTHERS = 4; // how many of a friend's other friends have room on its card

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

/** What one says, beside its face. */
export function says(id, text) {
  const node = el("div", "chart-says");
  node.append(portrait(id), el("p", "", words(text)));
  return node;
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

function circleNode(circle, { onTurn, onOpen }) {
  const face = (id, cls = "") => {
    const node = el("button", `chart-face ${cls}`);
    node.type = "button";
    node.setAttribute("aria-label", t("everyone.open", { name: nameOf(id) }));
    node.append(portrait(id), el("b", "", nameOf(id)));
    node.addEventListener("click", () => onOpen(id));
    return node;
  };

  const DRAW = {
    core: () =>
      circle.pairs.map((pair) => {
        const card = el("section", "one-to-one");
        const side = (id, mind) => {
          const said = el("p", "said", words(mind.says));
          const thought = el("p", "thought", words(mind.thinks));
          said.prepend(el("small", "", t("chart.says")));
          thought.prepend(el("small", "", t("chart.thinks")));
          return [face(id), said, thought];
        };
        const two = [side(PET, pair.pet), side(pair.with, pair.other)];
        if (pair.starts === pair.with) two.reverse(); // whoever speaks first stands on the left
        card.append(...two.flat(), el("p", "twist", words(pair.twist)));
        return card;
      }),
    near: () =>
      circle.near.map((friend) => {
        const card = el("section", "heard");
        const tie = el("div", "tie");
        tie.append(face(friend.id), el("span", "how", words(friend.tie)), face(friend.to));
        const tale = el("p", "tale", words(friend.says));
        const others = el("div", "others");
        const known = bondsOf(friend.id).filter((bond) => bond.id !== friend.to);
        others.append(el("small", "", t("chart.others")), ...known.slice(0, OTHERS).map((bond) => face(bond.id, "tiny")));
        if (known.length > OTHERS) others.append(el("small", "", `+${known.length - OTHERS}`));
        card.append(tie, tale, truth(friend.truth), others);
        return card;
      }),
    far: () =>
      circle.far.map((stranger) => {
        const card = el("section", "heard far");
        const who = el("div", "tie");
        who.append(face(stranger.id), el("span", "how none", t("chart.stranger")));
        const really = el("p", "really");
        really.append(el("small", "", t("chart.really")), words(stranger.really));
        card.append(who, el("p", "tale", words(stranger.says)), truth(stranger.truth), really);
        return card;
      }),
  };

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
    cards.replaceChildren(...DRAW[layer]());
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
