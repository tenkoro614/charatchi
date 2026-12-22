// The relationship chart in みんな: who feels what about whom, for every circle of the cast (CIRCLES in
// public/cast.js holds all the words; nothing about a character is written here). Two views of the same picture:
// from outside, each arrow carries what one shows the other; the other view swaps the words for what it keeps to
// itself. Around the three stand the friends who know half, and the one who sees everything. Below are the rumours,
// which turn out wrong. One of the members is the player's own pet, with the name and the look it has now
// (PET in public/cast.js). A tap on some words or a face opens the whole sentence under the picture:
// what is shown in the first view, what is kept back only in the second.
import { CIRCLES, PET, profileOf } from "../cast.js";
import { formImage, posePlacement } from "../character.js";
import { t, local } from "../i18n.js";
import { icon } from "../icons.js";
import { el, replay } from "../fx.js";
import { MOCHI } from "../shows/feed.js";

// The picture is laid out on 340 × 416. The first two members stand side by side, the third below them.
const W = 340;
const H = 416;
const SVG = "http://www.w3.org/2000/svg";
const MEMBERS = [[62, 146], [278, 146], [170, 344]];
const HALVES = [[48, 40], [292, 40], [292, 364]]; // a friend who knows half stands by the member it knows
const SEES = [170, 40];
const NAME = 36; // how far below the middle of a small face its words reach
/** By "<from><to>": the arrow's start, bend and end, and the middle of its words. */
const ARROWS = {
  "01": { path: [[108, 137], [170, 133], [232, 137]], chip: [170, 116] },
  10: { path: [[232, 155], [170, 159], [108, 155]], chip: [170, 176] },
  "02": { path: [[100, 188], [142, 230], [156, 296]], chip: [118, 222] },
  12: { path: [[240, 188], [198, 230], [184, 296]], chip: [224, 222] },
  20: { path: [[128, 320], [72, 284], [58, 206]], chip: [70, 274] },
  21: { path: [[212, 320], [268, 284], [282, 206]], chip: [270, 274] },
};

let pet = null; // the player's pet: { name, form }
const nameOf = (id) => (id === PET ? pet.name : local(MOCHI[id]));
/** Words of the settings, with the pet's own name where they speak of it. */
const words = (n) => local(n).replaceAll("{pet}", () => pet.name);

/** A member's picture in its round. The pet's is lined up as everywhere else: its poses are framed differently. */
function portrait(id) {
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

function place(node, [x, y]) {
  node.style.left = `${(x / W) * 100}%`;
  node.style.top = `${(y / H) * 100}%`;
  return node;
}

function shape(tag, cls, attributes) {
  const node = document.createElementNS(SVG, tag);
  node.setAttribute("class", cls);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}

/** A curved arrow, its head turned the way the curve arrives. */
function arrow([start, bend, end], cls) {
  const turn = Math.atan2(end[1] - bend[1], end[0] - bend[0]);
  const wing = (by) => `${end[0] - 11 * Math.cos(turn + by)} ${end[1] - 11 * Math.sin(turn + by)}`;
  return shape("path", cls, { d: `M${start.join(" ")}Q${bend.join(" ")} ${end.join(" ")}M${wing(0.55)}L${end.join(" ")}L${wing(-0.55)}` });
}

function face(id, at, cls, note) {
  const node = place(el("button", `chart-face ${cls}`), at);
  node.type = "button";
  node.append(portrait(id), el("b", "", nameOf(id)));
  if (note) node.append(el("small", "", note));
  return node;
}

function line(kind, text) {
  const node = el("p", `line ${kind}`);
  node.append(el("b", "", t(`chart.${kind}`)), el("span", "", words(text)));
  return node;
}

function circleNode(circle, onFlip) {
  const root = el("section", "chart");
  const stage = el("div", "chart-stage");
  const card = el("div", "chart-card");
  card.setAttribute("aria-live", "polite");
  const lines = shape("svg", "chart-lines", { viewBox: `0 0 ${W} ${H}`, "aria-hidden": "true" });
  lines.append(shape("rect", "friends", { x: 6, y: 92, width: 328, height: 112, rx: 40 }));
  stage.append(lines);

  /** Open some words under the picture, and leave only the arrows they are about in full colour. */
  const show = (nodes, about) => {
    card.replaceChildren(...nodes);
    card.hidden = !about;
    stage.classList.toggle("picked", Boolean(about));
    if (about) card.scrollIntoView({ block: "nearest" });
    for (const node of stage.querySelectorAll("[data-from]")) node.classList.toggle("on", Boolean(about?.(node.dataset)));
  };

  const chips = [];
  for (const heart of circle.hearts.filter((h) => h.chip)) {
    const from = circle.members.indexOf(heart.from);
    const to = circle.members.indexOf(heart.to);
    const { path, chip: at } = ARROWS[`${from}${to}`];
    const stroke = arrow(path, `arrow by-${from}`);
    const chip = place(el("button", `chart-chip by-${from}`), at);
    chip.type = "button";
    for (const node of [stroke, chip]) Object.assign(node.dataset, { from: heart.from, to: heart.to });
    chip.addEventListener("click", () => {
      const who = el("p", "who");
      who.append(nameOf(heart.from), icon("arrow-right"), nameOf(heart.to));
      const moments = circle.hearts.filter((h) => h.from === heart.from && h.to === heart.to);
      show(
        [who, ...moments.flatMap((h) => [h.when && el("p", "when", words(h.when)), root.classList.contains("inside") ? line("hides", h.hides) : line("shows", h.shows)].filter(Boolean))],
        (d) => d.from === heart.from && d.to === heart.to,
      );
    });
    lines.append(stroke);
    chips.push({ chip, heart });
  }

  const people = circle.members.map((id, i) => {
    const node = face(id, MEMBERS[i], `by-${i}`);
    node.addEventListener("click", () => show([el("p", "who", nameOf(id)), el("p", "", id === PET ? t("chart.you") : local(profileOf(id).brief))], (d) => d.from === id));
    return node;
  });
  for (const half of circle.half) {
    const i = circle.members.indexOf(half.via);
    const [[x1, y1], [x2, y2]] = [HALVES[i], MEMBERS[i]];
    lines.append(shape("path", "tie", { d: `M${x1} ${y1 < y2 ? y1 + NAME : y1}L${x2} ${y2}` }));
    const node = face(half.id, HALVES[i], "small", t("chart.half"));
    node.addEventListener("click", () => {
      // What it has noticed is somebody's secret: from outside it is only who it is.
      const told = root.classList.contains("inside") ? [half.knows, half.misses] : [profileOf(half.id).brief];
      show([el("p", "who", nameOf(half.id)), ...told.map((n) => el("p", "", words(n)))], (d) => d.from === half.via);
    });
    people.push(node);
  }
  const seer = face(circle.sees.id, SEES, "small", t("chart.sees"));
  seer.addEventListener("click", () => show([el("p", "who", nameOf(circle.sees.id)), el("p", "", words(circle.sees.how))], () => true));
  stage.append(place(el("span", "chart-friends", t("chart.friends")), [170, 93]), seer, ...people, ...chips.map((c) => c.chip));

  const rumours = el("ul", "chart-rumours");
  for (const rumour of circle.rumours) {
    const row = el("li");
    const wrong = el("b", "", t("chart.wrong"));
    row.append(el("span", "", words(rumour)), wrong);
    rumours.append(row);
  }
  const idea = el("p", "chart-idea", words(circle.idea));

  const flip = el("div", "chart-flip");
  const sides = [false, true].map((inside) => {
    const button = el("button", "", t(inside ? "chart.inside" : "chart.outside"));
    button.type = "button";
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-pressed") === "true") return;
      turn(inside);
      onFlip?.(inside);
    });
    flip.append(button);
    return button;
  });
  function turn(inside) {
    root.classList.toggle("inside", inside);
    sides.forEach((button, i) => button.setAttribute("aria-pressed", String(Boolean(i) === inside)));
    for (const { chip, heart } of chips) {
      const said = words(inside ? heart.chip.hides : heart.chip.shows);
      chip.textContent = said;
      chip.setAttribute("aria-label", t("chart.arrow", { from: nameOf(heart.from), to: nameOf(heart.to), words: said }));
      replay(chip, "pop");
    }
    for (const wrong of rumours.querySelectorAll("b")) wrong.hidden = !inside;
    idea.hidden = !inside;
    show([], null);
  }

  const box = el("div", "chart-box");
  box.append(stage);
  root.append(flip, box, card, idea, el("h4", "", t("chart.rumours")), rumours);
  turn(false);
  return root;
}

/**
 * Every circle's chart, one under the other. `me` is the player's pet, { name, form }; `onFlip(inside)` hears which
 * side the player has just turned to.
 */
export function chartNode(me, onFlip) {
  pet = me;
  const node = document.createDocumentFragment();
  node.append(...CIRCLES.map((circle) => circleNode(circle, onFlip)));
  return node;
}
