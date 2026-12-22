// The relationship chart in みんな: every circle of the cast (CIRCLES and BONDS in public/cast.js hold all the words;
// nothing about a character is written here), in three pictures from the inside out:
//   core   the three it is about, and what each shows the others
//   near   the friends around them, and what every one of them is to the core and to each other
//   far    how one small thing became a rumour: it grows, in words and in the picture, with every one who tells it
// The first two have two views. The first is what anybody can see; the other is what they keep to themselves, what the friends
// know (and do not). A tap on some words or a face tells the whole of it under the picture.
// In the middle is the player's own pet, with the name and the look it has now (PET in public/cast.js).
import { CIRCLES, BONDS, PET, profileOf } from "../cast.js";
import { formImage, posePlacement } from "../character.js";
import { t, local } from "../i18n.js";
import { icon } from "../icons.js";
import { el, replay } from "../fx.js";
import { MOCHI } from "../shows/feed.js";

const W = 340; // every picture is laid out this wide
const SVG = "http://www.w3.org/2000/svg";

// core: the first two members side by side, the third below them
const CORE = { h: 330, members: [[62, 66], [278, 66], [170, 264]] };
/** By "<from><to>": the arrow's start, bend and end, and the middle of its words. */
const ARROWS = {
  "01": { path: [[108, 57], [170, 53], [232, 57]], chip: [170, 36] },
  10: { path: [[232, 75], [170, 79], [108, 75]], chip: [170, 96] },
  "02": { path: [[100, 108], [142, 150], [156, 216]], chip: [118, 142] },
  12: { path: [[240, 108], [198, 150], [184, 216]], chip: [224, 142] },
  20: { path: [[128, 240], [72, 204], [58, 126]], chip: [70, 194] },
  21: { path: [[212, 240], [268, 204], [282, 126]], chip: [270, 194] },
};
// near: the three close together (m0, m1, m2), and by each the friend who knows half (h0, h1, h2); s sees it all
const NEAR = { h: 424, m0: [158, 160], m1: [270, 160], m2: [226, 262], h0: [42, 160], h1: [292, 42], h2: [82, 290], s: [246, 376] };
/** A line runs straight, with its words in the middle; these bend round the others: the bend, the words. */
const BENDS = {
  "h0 m0": [[100, 158], [102, 118]],
  "h0 m1": [[150, 22], [146, 78]],
  "h0 m2": [[128, 216], [118, 204]],
  "h0 h2": [[52, 232], [46, 236]],
  "h1 m1": [[286, 100], [288, 104]],
  "h2 m2": [[154, 288], [154, 258]],
  "m2 s": [[236, 320], [276, 324]],
  "h0 s": [[-6, 430], [96, 382]],
};

let pet = null; // the player's pet: { name, form }
/** far: how big the one the rumour is about has become at each telling, in hundredths of the chart's width (the pet stays as it is). */
const GROWN = [12, 17, 25, 36];

let place = { layer: 0, inside: false }; // where the player is in the chart: kept while the app is open
/** The pet as it is now. The chart starts from the middle again. */
export function meet(me) {
  pet = me;
  place = { layer: 0, inside: false };
}
export const nameOf = (id) => (id === PET ? pet.name : local(MOCHI[id]));
/** Words of the settings, with the pet's own name where they speak of it. */
export const words = (n) => local(n).replaceAll("{pet}", () => pet.name);

/** What the pet's face does in each of the cast's poses. */
const MOODS = { idle: "happy", hurt: "sad" };
/** Somebody's picture in a round. The pet's is lined up as everywhere else: its poses are framed differently. */
export function portrait(id, pose = "idle") {
  const round = el("span", "chart-pic");
  const img = el("img");
  img.alt = "";
  if (id === PET) {
    const at = posePlacement(pet.form, MOODS[pose]);
    img.src = formImage(pet.form, MOODS[pose], { still: true });
    img.style.left = `${at.x * 100}%`;
    img.style.top = `${at.y * 100}%`;
    img.style.width = `${at.scale * 100}%`;
  } else img.src = `/fighters/${id}/${pose}.webp`;
  round.append(img);
  return round;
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

/** The onion: three rings, the one for this layer filled. */
function rings(layer) {
  const svg = shape("svg", "chart-rings", { viewBox: "0 0 28 28", "aria-hidden": "true" });
  [12.5, 8.5, 4].forEach((r, i) => svg.append(shape("circle", 2 - i === layer ? "on" : "", { cx: 14, cy: 14, r })));
  return svg;
}

function button(cls, onTap, ...nodes) {
  const node = el("button", cls);
  node.type = "button";
  node.append(...nodes);
  node.addEventListener("click", onTap);
  return node;
}

function line(kind, text) {
  const node = el("p", `line ${kind}`);
  node.append(el("b", "", t(`chart.${kind}`)), el("span", "", words(text)));
  return node;
}

/** What one says, beside its face. */
export function says(id, text) {
  const node = el("div", "chart-says");
  node.append(portrait(id), el("p", "", words(text)));
  return node;
}

/** A picture of `h` high: what is drawn goes in `lines`, faces and words stand on it by their middle. */
function stageOf(h, cls) {
  const node = el("div", `chart-stage ${cls}`);
  node.style.aspectRatio = `${W} / ${h}`;
  const lines = shape("svg", "chart-lines", { viewBox: `0 0 ${W} ${h}`, "aria-hidden": "true" });
  node.append(lines);
  const put = (one, [x, y]) => {
    one.style.left = `${(x / W) * 100}%`;
    one.style.top = `${(y / h) * 100}%`;
    node.append(one);
    return one;
  };
  return { node, lines, put };
}

function circleNode(circle, { onTurn, onOpen }) {
  const root = el("section", "chart");
  const card = el("div", "chart-card");
  card.setAttribute("aria-live", "polite");
  const inside = () => root.classList.contains("inside");

  /** Open some words under the picture, and leave only the lines they are about in full colour. */
  const show = (nodes, about) => {
    card.replaceChildren(...nodes);
    card.hidden = !about;
    const stage = root.querySelector(".chart-stage");
    stage?.classList.toggle("picked", Boolean(about));
    for (const node of root.querySelectorAll("[data-from]")) node.classList.toggle("on", Boolean(about?.(node.dataset)));
    if (about) card.scrollIntoView({ block: "nearest" });
  };
  const pair = (a, b, between) => {
    const who = el("p", "who");
    who.append(nameOf(a), between, nameOf(b));
    return who;
  };
  /** Who somebody is, and the way to its page, where everybody it knows is. */
  const person = (id, about, more = []) => {
    const page = button("chart-page", () => onOpen(id), t("chart.page"), icon("point-right"));
    show([el("p", "who", nameOf(id)), el("p", "", id === PET ? t("chart.you") : words(profileOf(id).brief)), ...more, page], about);
  };
  const face = (id, cls, note, onTap) => {
    const node = button(`chart-face ${cls}`, onTap, portrait(id), el("b", "", nameOf(id)));
    if (note) node.append(el("small", "", note));
    return node;
  };
  /** Words on a line, changed with the view. */
  const chipOf = (cls, from, to, onTap) => {
    const node = button(`chart-chip ${cls}`, onTap);
    Object.assign(node.dataset, { from, to });
    return node;
  };
  const write = (chip, text) => {
    chip.textContent = text;
    chip.setAttribute("aria-label", t("chart.arrow", { from: nameOf(chip.dataset.from), to: nameOf(chip.dataset.to), words: text }));
    replay(chip, "pop");
  };

  // ---------------------------------------------------------------- the three
  function core() {
    const { node, lines, put } = stageOf(CORE.h, "core");
    lines.append(shape("rect", "friends", { x: 6, y: 12, width: 328, height: 112, rx: 40 }));
    put(el("span", "chart-friends", t("chart.friends")), [170, 13]);
    circle.members.forEach((id, i) => put(face(id, `by-${i}`, "", () => person(id, (d) => d.from === id)), CORE.members[i]));
    for (const heart of circle.hearts.filter((h) => h.chip)) {
      const [from, to] = [heart.from, heart.to].map((id) => circle.members.indexOf(id));
      const { path, chip: at } = ARROWS[`${from}${to}`];
      const stroke = arrow(path, `arrow by-${from}`);
      Object.assign(stroke.dataset, { from: heart.from, to: heart.to });
      lines.append(stroke);
      const chip = put(chipOf(`by-${from}`, heart.from, heart.to, () => {
        const moments = circle.hearts.filter((h) => h.from === heart.from && h.to === heart.to);
        show(
          [pair(heart.from, heart.to, icon("arrow-right")), ...moments.flatMap((h) => [h.when && el("p", "when", words(h.when)), inside() ? line("hides", h.hides) : line("shows", h.shows)].filter(Boolean))],
          (d) => d.from === heart.from && d.to === heart.to,
        );
      }), at);
      write(chip, words(inside() ? heart.chip.hides : heart.chip.shows));
    }
    return node;
  }

  // ---------------------------------------------------------------- the friends around them
  function near() {
    const { node, lines, put } = stageOf(NEAR.h, "near");
    lines.append(shape("rect", "friends", { x: 118, y: 112, width: 196, height: 194, rx: 44 }));
    put(el("span", "chart-friends", t("chart.layer.core")), [214, 113]);
    const slot = new Map(circle.members.map((id, i) => [id, `m${i}`]));
    for (const half of circle.half) slot.set(half.id, `h${circle.members.indexOf(half.via)}`);
    slot.set(circle.sees.id, "s");
    const knowers = [...circle.half, circle.sees];
    for (const [a, b, aSees, bSees, kind] of BONDS) {
      if (!slot.has(a) || !slot.has(b) || (circle.members.includes(a) && circle.members.includes(b))) continue;
      const key = [slot.get(a), slot.get(b)].sort().join(" ");
      const [p, q] = key.split(" ").map((one) => NEAR[one]);
      const middle = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const [bend, at] = BENDS[key] ?? [middle, middle];
      const knower = knowers.find((k) => (k.id === a && k.via === b) || (k.id === b && k.via === a));
      const stroke = shape("path", `tie${knower ? " knows" : ""}`, { d: `M${p.join(" ")}Q${bend.join(" ")} ${q.join(" ")}` });
      Object.assign(stroke.dataset, { from: a, to: b });
      lines.append(stroke);
      const chip = put(chipOf(`tie${knower ? " knows" : ""}`, a, b, () => {
        const told = inside() && knower
          ? [knower.how ? el("p", "", words(knower.how)) : line("knows", knower.knows), ...(knower.misses ? [line("misses", knower.misses)] : [])]
          : [says(a, aSees), says(b, bSees)];
        // Whose knowledge it is comes first.
        const [one, other] = knower?.id === b ? [b, a] : [a, b];
        show([pair(one, other, el("span", "kind", words(kind))), ...told], (d) => d.from === a && d.to === b);
      }), at);
      write(chip, words(inside() && knower ? knower.chip : kind));
    }
    const about = (id) => (d) => d.from === id || d.to === id;
    circle.members.forEach((id, i) => put(face(id, `small by-${i}`, "", () => person(id, about(id))), NEAR[`m${i}`]));
    for (const half of circle.half) put(face(half.id, "small", t("chart.half"), () => person(half.id, about(half.id))), NEAR[slot.get(half.id)]);
    put(face(circle.sees.id, "small", t("chart.sees"), () => person(circle.sees.id, about(circle.sees.id))), NEAR.s);
    return node;
  }

  // ---------------------------------------------------------------- the rumour, bigger with every telling
  function far() {
    const node = el("ol", "chart-far");
    const about = circle.ending.by; // the one it is about, who hears of it last
    /** The two of them as this telling has it: the pet, and the other as big as it has become. */
    const scene = (step, count) => {
      const picture = el("div", `scene s${step}`);
      const [small, big] = [portrait(PET, step ? "hurt" : "idle"), portrait(about, step > 1 ? "attack" : "idle")];
      big.style.width = big.style.height = `${GROWN[step]}cqw`;
      picture.append(small, el("b", "", count), big);
      return picture;
    };
    const seed = el("li", "seed");
    seed.append(el("small", "", t("chart.seed")), el("p", "", words(circle.seed)), scene(0, t("chart.poke")));
    node.append(seed);
    circle.rumours.forEach((rumour, i) => {
      const row = el("li", i % 2 ? "told right" : "told");
      const tale = el("div", "tale");
      tale.append(el("p", `said s${i + 1}`, words(rumour.says)), scene(i + 1, words(rumour.count)), el("p", "how", words(rumour.how)));
      row.append(face(rumour.by, "flat", "", () => person(rumour.by, () => true)), tale);
      node.append(row);
    });
    const end = el("li", "ending");
    end.append(portrait(about, "hurt"), el("p", "said", words(circle.ending.says)), el("p", "how", words(circle.ending.how)));
    node.append(end);
    return node;
  }

  const LAYERS = [{ key: "core", draw: core }, { key: "near", draw: near }, { key: "far", draw: far }];
  const box = el("div", "chart-box");
  const note = el("p", "chart-note");
  const idea = el("p", "chart-idea", words(circle.idea));
  const tabs = el("div", "chart-layers");
  const layerTabs = LAYERS.map(({ key }, i) => button("", () => i !== place.layer && turn({ layer: i }), rings(i), el("span", "", t(`chart.layer.${key}`))));
  tabs.append(...layerTabs);
  const flip = el("div", "chart-flip");
  const sides = [false, true].map((side) => button("", () => side !== place.inside && turn({ inside: side })));
  flip.append(...sides);

  function draw() {
    const { key, draw: picture } = LAYERS[place.layer];
    root.classList.toggle("inside", place.inside && key !== "far");
    layerTabs.forEach((tab, i) => tab.setAttribute("aria-pressed", String(i === place.layer)));
    sides.forEach((side, i) => {
      side.textContent = t(`chart.${i ? "inside" : "outside"}${key === "near" ? ".near" : ""}`);
      side.setAttribute("aria-pressed", String(Boolean(i) === place.inside));
    });
    flip.hidden = key === "far"; // it is read once, from top to bottom
    note.textContent = t(`chart.note.${key}`);
    idea.hidden = !(place.inside && key === "core");
    box.replaceChildren(picture());
    show([], null);
  }
  function turn(to) {
    place = { ...place, ...to };
    draw();
    onTurn?.(LAYERS[place.layer].key, place.inside);
  }
  root.append(tabs, note, flip, box, card, idea);
  draw();
  return root;
}

/**
 * Every circle's chart, one under the other. `onTurn(layer, inside)` hears where the player has just turned to,
 * `onOpen(id)` is asked for somebody's page.
 */
export function chartNode(hooks) {
  const node = document.createDocumentFragment();
  node.append(...CIRCLES.map((circle) => circleNode(circle, hooks)));
  return node;
}
