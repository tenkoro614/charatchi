// マップ, the town map (docs/map-spec.md). The rules are the server's (server/map.mjs); what a trip needs and gives
// is worked out by public/map/trip.js, which the server reads too, so the card here and the check there agree.
//
// The screen: a picture map to drag and zoom. Every spot (public/map/spots.js) stands on it as a small building, with
// its friend beside it; clouds, a sailboat, gulls and butterflies move over it, and the ground answers a tap.
// A search bar and chips float on top; the sheet at the bottom has the list, a spot's card, the way there, the trip.
// On the home screen: the pet leaving (いってきます), the empty room with its signboard and note, and the pet
// coming home (ただいま) with a snapshot that flies into おもいで.
import { api } from "./api.js";
import { t, local, pick } from "./i18n.js";
import { el, wait, replay } from "./fx.js";
import { icon } from "./icons.js";
import { play as sfx } from "./sound.js";
import { formImage } from "./character.js";
import { SPOTS, CATEGORIES, AREAS, AREA_LABELS, spotOf, openOn } from "./map/spots.js";
import { WORLD, ROADS } from "./map/roads.js";
import { MAP_RULES as M, routeOf, termsOf, paceOf, tripTimes, phaseOf, positionOf, ratingOf } from "./map/trip.js";
import { MOCHI } from "./shows/feed.js";

const $ = (id) => document.getElementById(id);
const SVG = "http://www.w3.org/2000/svg";
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const ZOOM = [1, 3];
const CHIPS = ["all", "nature", "shop", "play", "friend", "new"];

let host = null; // { state(), now(), form(), bare(), busy(), say(text, ms), react(mood), hop(), toast(text), delta(kind, n), onState(state), stale() } from app.js
let view = { page: "list", spot: null, chip: "all", query: "", wide: false, via: "pin" }; // via: how the card was opened, from its "pin" or from the "list"
let cam = { x: WORLD.home[0], y: WORLD.home[1], z: 1.5 };
let shift = { x: 0, y: 0 }; // where the world is drawn: its top-left corner on the screen
let builtFor = null; // the day the pins on the map were made for
let moved = false; // the finger dragged the map: the tap that ends it is not a tap on a pin
let ticker = null;

let leaving = false; // the いってきます scene is playing: the room is not empty yet
let returning = false; // the ただいま scene is playing
let entered = false; // …and the pet has walked back in
let played = null; // the trip whose homecoming was shown

const state = () => host.state();
const mapOf = () => state()?.map ?? { out: null, back: null, spots: {}, plans: [], left: M.perDay, today: "", lastHomeAt: 0 };
const openSpots = () => SPOTS.filter((spot) => openOn(spot, mapOf().today));
const visitOf = (id) => mapOf().spots?.[id] ?? null;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const pad = (n) => String(n).padStart(2, "0");
/** "14:05" in the pet's time zone. */
function clock(ms) {
  const d = new Date(ms + (state()?.clock?.tzOffsetMin ?? 0) * MINUTE);
  return `${d.getUTCHours()}:${pad(d.getUTCMinutes())}`;
}
const still = () => document.documentElement.dataset.motion === "reduce";
const nameOf = (by) => local(MOCHI[by] ?? { ja: by, en: by });
const isNew = (spot) => {
  const days = Math.round((Date.parse(mapOf().today) - Date.parse(spot.since)) / DAY);
  return days >= 0 && days < M.newDays && !visitOf(spot.id);
};

/** A drawing of the map's own set (public/assets/map/icons.svg). */
function mapIcon(id, cls = "mi") {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("class", cls);
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(SVG, "use");
  use.setAttribute("href", `/assets/map/icons.svg#${id}`);
  svg.append(use);
  return svg;
}

/** A landmark: the small building that stands on the map for a spot (public/assets/map/landmarks.svg). */
function landmark(id, cls = "lm") {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("class", cls);
  svg.setAttribute("viewBox", "0 0 64 64");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(SVG, "use");
  use.setAttribute("href", `/assets/map/landmarks.svg#lm-${id}`);
  svg.append(use);
  return svg;
}

function nudge(id) {
  replay($(id), "attention-once");
}

function stars(n) {
  const node = el("span", "shop-stars");
  node.setAttribute("role", "img");
  node.setAttribute("aria-label", t("shop.stars", { n: Math.round(n * 10) / 10 }));
  for (let i = 0; i < 5; i += 1) node.append(el("i", i < Math.round(n) ? "on" : ""));
  return node;
}

/** The stars of a spot: the cast's reviews, and the pet's own once it has been there. */
function rating(spot) {
  const { stars: n, count } = ratingOf(spot, visitOf(spot.id)?.stars ?? null);
  const node = el("span", "shop-rating");
  node.append(el("b", "", n.toFixed(1)), stars(n), el("small", "", `(${count})`));
  return node;
}

/** A member of the cast, close up (as in the shop). */
function face(by, cls = "shop-face") {
  const node = el("span", cls);
  const img = el("img");
  img.src = `/fighters/${by}/idle.webp`;
  img.alt = "";
  img.loading = "lazy";
  node.append(img);
  return node;
}

/** The pet itself, small: on the map, on a snapshot. */
function petImage(form = host.form(), mood = "happy") {
  const img = el("img");
  img.src = formImage(form, mood, { still: true });
  img.alt = "";
  img.draggable = false;
  return img;
}

/**
 * The snapshot of an outing: the spot's picture with the pet standing in it (and what it found, in the corner).
 * The memory's card in おもいで, and the card that pops up when the pet comes home.
 */
export function snapshot({ photo, stand = [50, 76], found = null }, form) {
  const node = el("span", "snap");
  const back = el("img", "snap-photo");
  back.src = photo;
  back.alt = "";
  back.loading = "lazy";
  const pet = petImage(form);
  pet.className = "snap-pet";
  pet.style.left = `${stand[0]}%`;
  pet.style.top = `${stand[1]}%`;
  node.append(back, pet);
  if (found) node.append(mapIcon(`found-${found}`, "mi snap-found"));
  return node;
}

// ------------------------------------------------------------------ the map: drawing it

function line(a, b, cls) {
  const node = document.createElementNS(SVG, "line");
  node.setAttribute("x1", a[0]);
  node.setAttribute("y1", a[1]);
  node.setAttribute("x2", b[0]);
  node.setAttribute("y2", b[1]);
  node.setAttribute("class", cls);
  return node;
}

const pointsOf = (route) => route.map((p) => p.at.join(",")).join(" ");

/** The roads (public/map/roads.js: a tree from home), the lane to every spot, and above them the way being shown. */
function drawRoads(spots) {
  const svg = $("map-roads");
  const pieces = [];
  for (const road of Object.values(ROADS)) pieces.push([road.from === "home" ? WORLD.home : ROADS[road.from].at, road.at, road.by]);
  for (const spot of spots) pieces.push([spot.road === "home" ? WORLD.home : ROADS[spot.road].at, spot.at, "lane"]);
  const edge = document.createElementNS(SVG, "g");
  const top = document.createElementNS(SVG, "g");
  const stitch = document.createElementNS(SVG, "g");
  for (const [a, b, by] of pieces) {
    edge.append(line(a, b, `road-edge ${by}`));
    top.append(line(a, b, `road ${by}`));
    if (by === "walk") stitch.append(line(a, b, "road-stitch"));
  }
  const way = document.createElementNS(SVG, "polyline");
  way.setAttribute("id", "map-way");
  way.setAttribute("class", "way");
  const walked = document.createElementNS(SVG, "polyline");
  walked.setAttribute("id", "map-walked");
  walked.setAttribute("class", "way walked");
  svg.replaceChildren(edge, top, stitch, way, walked);
}

// Where smoke or steam rises from a landmark, in % of its picture.
const PUFFS = { home: [70, 12], bakery: [70, 10], panda: [50, 30], ramen: [50, 18] };

/** A landmark with what moves on it: the windmill's sails, smoke and steam, the lighthouse's lamp, the friend who lives there. */
function art(id, friend = null) {
  const box = el("span", "pin-art");
  box.append(landmark(id));
  if (id === "windmill") box.append(landmark("windmill-blades", "lm lm-blades"));
  if (id === "lighthouse") box.append(el("span", "lm-beam"));
  const puff = PUFFS[id];
  for (let i = 0; puff && i < 3; i += 1) {
    const node = el("span", "lm-puff");
    node.style.left = `${puff[0]}%`;
    node.style.top = `${puff[1]}%`;
    node.style.animationDelay = `${i * -1.1}s`;
    box.append(node);
  }
  if (friend) {
    const img = el("img", "lm-friend");
    img.src = `/fighters/${friend}/idle.webp`;
    img.alt = "";
    img.draggable = false;
    box.append(img);
  }
  return box;
}

function pin(spot) {
  const node = el("button", "map-pin");
  node.type = "button";
  node.dataset.spot = spot.id;
  node.dataset.rank = String(spot.rank);
  node.style.left = `${spot.at[0] / 10}%`;
  node.style.top = `${spot.at[1] / 10}%`;
  node.style.setProperty("--c", CATEGORIES[spot.cat].color);
  const picture = art(spot.id, spot.friend);
  node.append(picture, el("span", "pin-name", local(spot.name)));
  node.addEventListener("click", () => {
    if (moved) return;
    replay(picture, "boing");
    show({ page: "spot", spot: spot.id, wide: false, via: "pin" });
  });
  return node;
}

/** Puts the world on the map: once a day's spots are known, and again when a new spot opens. */
function build() {
  const spots = openSpots();
  const key = `${mapOf().today}:${spots.length}:${document.documentElement.lang}`;
  if (builtFor === key) return;
  builtFor = key;
  drawRoads(spots);
  const areas = Object.entries(AREA_LABELS).map(([id, at]) => {
    const node = el("span", "map-area", local(AREAS[id]));
    node.style.left = `${at[0] / 10}%`;
    node.style.top = `${at[1] / 10}%`;
    return node;
  });
  $("map-areas").replaceChildren(...areas);
  const home = el("button", "map-home");
  home.type = "button";
  home.style.left = `${WORLD.home[0] / 10}%`;
  home.style.top = `${WORLD.home[1] / 10}%`;
  const house = art("home");
  home.append(house, el("span", "pin-name", t("map.home")));
  home.addEventListener("click", () => {
    if (moved) return;
    replay(house, "boing");
    sfx("pon");
    burst([WORLD.home[0], WORLD.home[1] - 34], "heart", 4);
  });
  const pet = el("span", "map-pet");
  pet.id = "map-pet";
  const body = el("span", "map-pet-body");
  body.append(petImage());
  pet.append(body);
  $("map-pins").replaceChildren(home, ...spots.map(pin), pet);
  buildLife();
}

const kana = (text) => text.toLowerCase().replace(/[ァ-ヶ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
/** Whether a spot is among what the chips and the search ask for. */
function wanted(spot) {
  if (view.chip === "new" ? visitOf(spot.id) : view.chip !== "all" && spot.cat !== view.chip) return false;
  const query = kana(view.query.trim());
  if (!query) return true;
  const words = [spot.name.ja, spot.name.en, spot.blurb.ja, spot.blurb.en, CATEGORIES[spot.cat].name.ja, AREAS[spot.area].ja, AREAS[spot.area].en];
  if (spot.friend) words.push(MOCHI[spot.friend]?.ja ?? "", MOCHI[spot.friend]?.en ?? "");
  return words.some((word) => kana(word).includes(query));
}

/** The pins as they stand now: which are asked for, which the pet has been to, which is chosen. */
function markPins() {
  const out = mapOf().out;
  for (const node of $("map-pins").querySelectorAll(".map-pin")) {
    const spot = spotOf(node.dataset.spot);
    node.classList.toggle("dim", !wanted(spot));
    node.classList.toggle("been", Boolean(visitOf(spot.id)));
    node.classList.toggle("new", isNew(spot));
    node.classList.toggle("on", view.spot === spot.id && view.page !== "list");
    node.classList.toggle("goal", out?.to === spot.id);
    node.setAttribute("aria-label", `${local(spot.name)} ${local(CATEGORIES[spot.cat].name)}`);
  }
}

/** The way that is shown: to the spot of the trip under way, or of the card that is open. */
function markWay() {
  const out = mapOf().out;
  const spot = spotOf(out?.to ?? (view.page === "route" || view.page === "spot" ? view.spot : null));
  $("map-way").setAttribute("points", spot ? pointsOf(routeOf(spot)) : "");
  $("map-way").classList.toggle("going", Boolean(out));
  placePet();
}

/** The pet on the map: at home, or wherever its trip has brought it by now. */
function placePet() {
  const marker = $("map-pet");
  if (!marker) return;
  const out = mapOf().out;
  const spot = out && spotOf(out.to);
  const where = spot ? positionOf(out, spot, host.now()) : { at: WORLD.home, by: "walk", dir: 1, phase: "home" };
  marker.style.left = `${where.at[0] / 10}%`;
  marker.style.top = `${where.at[1] / 10}%`;
  marker.dataset.by = where.by;
  marker.dataset.phase = where.phase;
  marker.classList.toggle("west", where.dir < 0);
  marker.hidden = Boolean(state()?.pet?.asleep) && !out;
}

// ------------------------------------------------------------------ the map: moving it

function frame() {
  // The sizes are the layout's own (not what is on the screen), so they hold while the map is still zooming open.
  const surface = $("map-view");
  const box = surface.getBoundingClientRect();
  const w = surface.offsetWidth;
  const h = surface.offsetHeight;
  const top = $("map-top").offsetHeight + 6;
  const bottom = Math.min($("map-sheet").offsetHeight, h * 0.66);
  return { w, h, base: Math.max(w, h) / WORLD.size, top, bottom, left: box.left, y0: box.top };
}

/** Draws the world where the camera says, kept inside the screen: one transform, and the pins keep their size. */
function place({ glide = false } = {}) {
  const { w, h, base, top, bottom } = frame();
  if (!w) return;
  cam.z = clamp(cam.z, ZOOM[0], ZOOM[1]);
  const k = base * cam.z;
  const size = WORLD.size * k;
  const middle = top + (h - top - bottom) / 2; // the middle of what the bar and the sheet leave free
  shift.x = clamp(w / 2 - cam.x * k, w - size, 0);
  shift.y = clamp(middle - cam.y * k, h - bottom - size, top);
  cam.x = (w / 2 - shift.x) / k;
  cam.y = (middle - shift.y) / k;
  const world = $("map-world");
  world.classList.toggle("glide", glide && !still());
  world.style.transform = `translate(${shift.x}px, ${shift.y}px) scale(${k})`;
  // Names keep their size; the buildings grow a little as the map comes closer, so that far away they do not crowd.
  const grow = 0.8 + 0.36 * (cam.z - 1);
  world.style.setProperty("--inv", String(1 / k));
  world.style.setProperty("--lm", String(grow / k));
  world.style.setProperty("--name", String(1 / grow));
  world.dataset.zoom = cam.z >= 2.4 ? "3" : cam.z >= 1.6 ? "2" : "1";
}

/** Zooms to `z`, keeping the point of the screen at (px, py) where it is. */
function zoomAt(px, py, z, options) {
  const { w, h, base, top, bottom } = frame();
  const k = base * cam.z;
  const at = [(px - shift.x) / k, (py - shift.y) / k];
  cam.z = clamp(z, ZOOM[0], ZOOM[1]);
  const k2 = base * cam.z;
  cam.x = (w / 2 - (px - at[0] * k2)) / k2;
  cam.y = (top + (h - top - bottom) / 2 - (py - at[1] * k2)) / k2;
  place(options);
}

function zoomBy(factor) {
  const { w, h, top, bottom } = frame();
  zoomAt(w / 2, top + (h - top - bottom) / 2, cam.z * factor, { glide: true });
}

/** Brings a place of the world to the middle. */
function flyTo(at, z = cam.z) {
  cam = { x: at[0], y: at[1], z };
  place({ glide: true });
}

/** The pet's place right now, in the middle (げんざいち). */
function flyToPet() {
  const out = mapOf().out;
  const spot = out && spotOf(out.to);
  flyTo(spot ? positionOf(out, spot, host.now()).at : WORLD.home, Math.max(cam.z, 1.8));
}

function bindMap() {
  const surface = $("map-view");
  const fingers = new Map();
  let from = null; // where a drag or a pinch began
  const start = () => {
    const pts = [...fingers.values()];
    from = { cam: { ...cam }, shift: { ...shift }, pts: pts.map((p) => ({ ...p })), gap: pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0 };
  };
  surface.addEventListener("pointerdown", (event) => {
    if (event.button > 0) return;
    if (!fingers.size) moved = false;
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    $("map-world").classList.remove("glide");
    start();
  });
  window.addEventListener("pointermove", (event) => {
    if (!fingers.has(event.pointerId) || !from) return;
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const pts = [...fingers.values()];
    const { base, left, y0 } = frame();
    if (pts.length === 1) {
      const dx = pts[0].x - from.pts[0].x;
      const dy = pts[0].y - from.pts[0].y;
      if (!moved && Math.hypot(dx, dy) > 6) {
        moved = true;
        // The map is being moved: a spot's card gets out of the way (the way to a spot stays, to be looked along).
        if (view.page === "spot") {
          dismiss();
          start();
          return;
        }
      }
      if (!moved) return;
      const k = base * cam.z;
      cam.x = from.cam.x - dx / k;
      cam.y = from.cam.y - dy / k;
      place();
    } else if (from.gap > 0) {
      moved = true;
      const gap = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      cam = { ...from.cam };
      shift = { ...from.shift };
      zoomAt((from.pts[0].x + from.pts[1].x) / 2 - left, (from.pts[0].y + from.pts[1].y) / 2 - y0, from.cam.z * (gap / from.gap));
    }
  });
  const lift = (event) => {
    if (!fingers.delete(event.pointerId)) return;
    if (fingers.size) start();
    else from = null;
  };
  window.addEventListener("pointerup", lift);
  window.addEventListener("pointercancel", lift);
  surface.addEventListener("wheel", (event) => {
    event.preventDefault();
    const { left, y0 } = frame();
    zoomAt(event.clientX - left, event.clientY - y0, cam.z * (event.deltaY < 0 ? 1.15 : 1 / 1.15));
  }, { passive: false });
  surface.addEventListener("click", (event) => {
    if (moved || event.target.closest(".map-pin, .map-home, .life-tap")) return;
    if (carded()) return dismiss(); // a tap on the map puts the card away
    poke(worldAt(event.clientX, event.clientY));
  });
  surface.addEventListener("dblclick", (event) => {
    if (event.target.closest(".map-pin, .map-home, .life-tap")) return;
    const { left, y0 } = frame();
    zoomAt(event.clientX - left, event.clientY - y0, cam.z * 1.6, { glide: true });
  });
  // The keys: arrows move the map, + and − zoom it.
  surface.addEventListener("keydown", (event) => {
    const step = 90 / (frame().base * cam.z);
    const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    if (move) {
      cam.x += move[0];
      cam.y += move[1];
      place({ glide: true });
    } else if (event.key === "+" || event.key === "=") zoomBy(1.4);
    else if (event.key === "-") zoomBy(1 / 1.4);
    else return;
    event.preventDefault();
  });
  $("map-zoom-in").addEventListener("click", () => zoomBy(1.5));
  $("map-zoom-out").addEventListener("click", () => zoomBy(1 / 1.5));
  $("map-here").addEventListener("click", flyToPet);
  window.addEventListener("resize", () => $("map-dialog").open && place());
}

// ------------------------------------------------------------------ the map: what lives on it

const PETALS = ["#f59bb0", "#ffe08a", "#fffdf8", "#d8cdf4", "#f2994a"];
const LEAVES = ["#6cc39b", "#59b36b", "#f2994a", "#ffe08a"];
const any = (list) => list[Math.floor(Math.random() * list.length)];
const between = (a, b) => a + Math.random() * (b - a);
const beyond = (x, y, at, r) => Math.hypot(x - at[0], y - at[1]) > r;

/** The place of the world under a point of the screen. */
function worldAt(px, py) {
  const { base, left, y0 } = frame();
  const k = base * cam.z;
  return [(px - left - shift.x) / k, (py - y0 - shift.y) / k];
}

/** What kind of ground a place is (as public/assets/map/world.svg draws it). */
function groundAt(x, y) {
  if (!beyond(x, y, [560, 615], 24)) return "pond";
  if (x > 872 && beyond(x, y, [860, 150], 70) && beyond(x, y, [900, 480], 30)) return "sea";
  if (!beyond(x, y, [170, 170], 115)) return "snow";
  if (x < 300 && y > 290 && y < 700) return "forest";
  return "land";
}

/** One thing of the life layer: a drawing at a place of the world, sized in the world's units. */
function thing(kind, cls, at, size, { tap = null, layer = "map-life" } = {}) {
  const node = el(tap ? "button" : "span", `life ${cls}`);
  if (tap) {
    node.type = "button";
    node.tabIndex = -1;
    node.classList.add("life-tap");
    node.addEventListener("click", () => !moved && tap(node));
  }
  node.style.left = `${at[0]}px`;
  node.style.top = `${at[1]}px`;
  node.style.width = `${size}px`;
  const body = el("span", "life-body");
  if (kind) body.append(mapIcon(`life-${kind}`));
  node.append(body);
  $(layer).append(node);
  return node;
}

/** A thing that is there for a moment (a splash, a leaf, a heart) and takes itself away. */
function passing(kind, cls, at, size, ms) {
  const node = thing(kind, cls, at, size);
  setTimeout(() => node.remove(), still() ? 600 : ms);
  return node;
}

function ripple(at) {
  passing(null, "life-ripple", at, 30, 900);
}

/** A fish jumps out of the water and back. */
function jump(at) {
  passing("fish", "life-fish", at, 22, 1000);
  setTimeout(() => ripple(at), 700);
}

/** Small things fly out from a place: leaves, snowflakes, hearts. */
function burst(at, kind, n, colours = null) {
  for (let i = 0; i < n; i += 1) {
    const node = passing(kind, "life-bit", at, kind === "heart" ? 13 : 10, 900);
    const angle = (Math.PI * 2 * i) / n + between(-0.4, 0.4);
    node.style.setProperty("--dx", `${Math.cos(angle) * between(16, 30)}px`);
    node.style.setProperty("--dy", `${Math.sin(angle) * between(10, 22) - 16}px`);
    if (colours) node.style.color = any(colours);
  }
}

/** A flower comes up where the ground was tapped, and stays a while (twelve at most). */
function sprout(at) {
  const node = passing("flower", "life-flower", at, 18, 9000);
  node.style.color = any(PETALS);
  const flowers = $("map-life").querySelectorAll(".life-flower");
  if (flowers.length > 12) flowers[0].remove();
}

/** The ground answers a tap: a splash and sometimes a fish, snowflakes, falling leaves, a flower. */
function poke([x, y]) {
  const ground = groundAt(x, y);
  if (ground === "sea" || ground === "pond") {
    ripple([x, y]);
    if (ground === "sea" && Math.random() < 0.45) jump([x + 14, y - 4]);
    sfx("plop");
  } else if (ground === "snow") {
    burst([x, y], "flake", 6);
    sfx("slip");
  } else if (ground === "forest" && Math.random() < 0.5) {
    burst([x, y], "leaf", 5, LEAVES);
    sfx("swish");
  } else {
    sprout([x, y]);
    sfx("pon");
  }
}

/** A cloud that is tapped rains, and a flower grows where the rain fell. */
function rain(cloud) {
  const box = cloud.getBoundingClientRect();
  const [x, y] = worldAt(box.left + box.width / 2, box.bottom);
  replay(cloud.firstChild, "squish");
  sfx("cloud");
  for (let i = 0; i < 6; i += 1) {
    const drop = passing("drop", "life-drop", [x + between(-34, 34), y - 8], 7, 1300);
    drop.style.animationDelay = `${i * 0.09}s`;
  }
  if (groundAt(x, y + 46) === "land") setTimeout(() => sprout([x + between(-16, 16), y + 46]), 800);
}

/** What moves on the map, made once: clouds, a sailboat, gulls, a balloon, butterflies by day, fireflies by night. */
function buildLife() {
  if ($("map-life").childElementCount) return;
  for (const [y, size, seconds, delay] of [[86, 120, 150, -20], [255, 90, 115, -70], [505, 105, 135, -100], [760, 84, 100, -45], [905, 110, 160, -130]]) {
    const cloud = thing("cloud", "life-cloud", [0, y], size, { tap: rain });
    cloud.style.animationDuration = `${seconds}s`;
    cloud.style.animationDelay = `${delay}s`;
  }
  thing("boat", "life-boat", [938, 250], 44, {
    tap: (boat) => {
      const box = boat.getBoundingClientRect();
      const [x, y] = worldAt(box.left + box.width / 2, box.top + box.height / 2);
      replay(boat.firstChild, "hop");
      jump([x - 30, y + 12]);
      sfx("plop");
    },
  });
  thing("balloon", "life-balloon", [366, 132], 38, {
    tap: (balloon) => {
      replay(balloon.firstChild, "lift");
      sfx("hoi");
    },
  });
  const loop = (node, rx, ry, seconds, delay) => {
    node.style.setProperty("--rx", `${rx}px`);
    node.style.setProperty("--ry", `${ry}px`);
    node.style.animationDuration = `${seconds}s`;
    node.style.animationDelay = `${delay}s`;
    return node;
  };
  for (const [at, rx, ry, seconds, delay] of [[[800, 330], 70, 34, 17, 0], [[840, 690], 54, 40, 21, -8], [[905, 120], 46, 22, 14, -3]]) {
    loop(thing("gull", "life-gull life-loop", at, 30), rx, ry, seconds, delay);
  }
  for (const [at, rx, ry, seconds, delay, colour] of [[[318, 715], 26, 14, 9, 0, "#f59bb0"], [[228, 852], 30, 16, 11, -4, "#ffe08a"], [[452, 430], 20, 12, 8, -2, "#d8cdf4"], [[590, 640], 22, 12, 10, -6, "#fffdf8"], [[590, 300], 24, 14, 12, -9, "#f2994a"]]) {
    loop(thing("butterfly", "life-butterfly life-loop life-day", at, 16), rx, ry, seconds, delay).style.color = colour;
  }
  for (const [x, y, delay] of [[95, 370, 0], [150, 430, -3], [205, 505, -5], [120, 560, -1], [245, 600, -4], [170, 660, -6], [70, 500, -2], [230, 360, -7], [300, 760, -3], [560, 640, -5]]) {
    const fly = thing(null, "life-fly life-loop", [x, y], 5, { layer: "map-glow" });
    loop(fly, between(10, 22), between(8, 16), between(7, 12), delay);
  }
}

/** The light on the map follows the pet's clock: dawn, day, evening, dusk, night. */
function daylight() {
  const hour = new Date(host.now() + (state()?.clock?.tzOffsetMin ?? 0) * MINUTE).getUTCHours();
  const time = hour >= 5 && hour < 7 ? "dawn" : hour >= 7 && hour < 16 ? "day" : hour >= 16 && hour < 19 ? "evening" : hour >= 19 && hour < 21 ? "dusk" : "night";
  if ($("map-dialog").dataset.time !== time) $("map-dialog").dataset.time = time;
}

let nextFish = 0;
/** Now and then a fish jumps somewhere out at sea. */
function seaLife() {
  if (still() || Date.now() < nextFish) return;
  nextFish = Date.now() + between(4000, 9000);
  const at = [between(890, 985), between(240, 930)];
  if (groundAt(...at) === "sea") jump(at);
}

// ------------------------------------------------------------------ the sheet: the list

function chips() {
  const nodes = CHIPS.map((id) => {
    const button = el("button", "map-chip", id === "all" ? t("map.chip.all") : id === "new" ? t("map.chip.new") : local(CATEGORIES[id].name));
    button.type = "button";
    button.setAttribute("aria-pressed", String(view.chip === id));
    if (CATEGORIES[id]) button.style.setProperty("--c", CATEGORIES[id].color);
    button.addEventListener("click", () => show({ page: "list", chip: id, wide: true }));
    return button;
  });
  $("map-chips").replaceChildren(...nodes);
}

/** What a trip changes, as small marks: the walk, おなか, ごきげん, はなまる. */
function termMarks(spot, { full = false, pace = null } = {}) {
  const terms = { ...termsOf(spot), ...pace }; // `pace`: the times of this very trip, when they are not the usual ones
  const node = el("div", "map-terms");
  const mark = (cls, label, value) => {
    const one = el("span", `map-term ${cls}`);
    one.append(el("small", "", label), el("b", "", value));
    node.append(one);
  };
  const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "±0");
  mark("walk", t("map.term.walk"), t("map.min", { n: terms.walkMin }));
  if (full) mark("stay", t("map.term.stay"), t("map.min", { n: terms.stayMin }));
  mark(terms.fullness < 0 ? "minus" : "plus", t("stat.fullness"), signed(terms.fullness));
  mark("plus", t("stat.happiness"), signed(terms.gives.happiness));
  const fee = el("span", `map-term ${terms.fee ? "minus" : "free"}`);
  fee.append(icon("hanamaru"), el("b", "", terms.fee ? `−${terms.fee}` : t("map.free")));
  node.append(fee);
  return node;
}

function row(spot) {
  const node = el("button", "map-row");
  node.type = "button";
  const thumb = el("img", "map-thumb");
  thumb.src = spot.photo;
  thumb.alt = "";
  thumb.loading = "lazy";
  const text = el("span", "map-row-text");
  const kind = el("small", "map-kind");
  kind.style.setProperty("--c", CATEGORIES[spot.cat].color);
  kind.append(el("i"), `${local(CATEGORIES[spot.cat].name)} · ${t("map.walk", { n: termsOf(spot).walkMin })}`);
  text.append(el("strong", "", local(spot.name)), rating(spot), kind);
  node.append(thumb, text);
  const visit = visitOf(spot.id);
  if (visit) node.append(el("span", "badge-tag map-been", t("map.been", { n: visit.n })));
  else if (isNew(spot)) node.append(el("span", "badge-tag new-badge", "NEW"));
  node.addEventListener("click", () => show({ page: "spot", spot: spot.id, wide: false, via: "list" }));
  return node;
}

function listPage() {
  const spots = openSpots().filter(wanted).sort((a, b) => termsOf(a).walkMin - termsOf(b).walkMin || a.id.localeCompare(b.id));
  const head = el("button", "map-list-head");
  head.type = "button";
  head.setAttribute("aria-expanded", String(view.wide));
  head.append(el("strong", "", t("map.list.count", { n: spots.length })), el("small", "", t(view.wide ? "map.list.close" : "map.list.open")));
  head.addEventListener("click", () => show({ wide: !view.wide }));
  // Until the pet has been anywhere, the sheet says what the map is for.
  const hint = mapOf().first && !mapOf().out ? [el("p", "map-hint", t("map.first.hint"))] : [];
  if (!view.wide) return [head, ...hint];
  if (!spots.length) return [head, ...hint, el("p", "empty", t("map.list.none"))];
  const list = el("div", "map-list");
  for (const spot of spots) list.append(row(spot));
  return [head, ...hint, list];
}

// ------------------------------------------------------------------ the sheet: a spot's card

function backButton(to) {
  const button = el("button", "icon-btn small map-back");
  button.type = "button";
  button.setAttribute("aria-label", t("shop.back"));
  button.append(icon("arrow-left"));
  button.addEventListener("click", () => show(to));
  return button;
}

/** The × on a card: back to the map, with the list folded. */
function closeButton() {
  const button = el("button", "icon-btn small map-x");
  button.type = "button";
  button.setAttribute("aria-label", t("common.close"));
  button.append(icon("close"));
  button.addEventListener("click", dismiss);
  return button;
}

const carded = () => view.page === "spot" || view.page === "route";
/** Puts the card away. The map stays where it is. */
function dismiss() {
  if (!carded()) return;
  const before = { ...shift };
  show({ page: "list", spot: null, wide: false }, { stay: true });
  // The sheet is lower now, so the middle of the free part moved: the camera is told, and the picture does not jump.
  const { w, h, base, top, bottom } = frame();
  const k = base * cam.z;
  cam.x = (w / 2 - before.x) / k;
  cam.y = (top + (h - top - bottom) / 2 - before.y) / k;
  place();
}

function review(who, n, words, mine = false) {
  const node = el("div", `shop-review${mine ? " mine" : ""}`);
  const head = el("div", "shop-review-head");
  head.append(el("strong", "", who.name), stars(n));
  const body = el("div", "shop-review-body");
  body.append(head, el("p", "", words));
  node.append(who.face, body);
  return node;
}

function spotPage(spot) {
  const out = mapOf().out;
  const visit = visitOf(spot.id);
  const head = el("div", "map-card-head");
  const title = el("div", "map-card-title");
  const kind = el("small", "map-kind");
  kind.style.setProperty("--c", CATEGORIES[spot.cat].color);
  kind.append(el("i"), `${local(CATEGORIES[spot.cat].name)} · ${local(AREAS[spot.area])}`);
  title.append(el("h3", "", local(spot.name)), rating(spot), kind);
  // A card opened from the list goes back to the list; one opened from its place on the map only closes.
  if (view.via === "list") head.append(backButton({ page: "list", wide: true }));
  head.append(title, closeButton());

  const photo = el("div", "map-photo");
  const img = el("img");
  img.src = spot.photo;
  img.alt = "";
  photo.append(img);
  if (visit) photo.append(el("span", "badge-tag map-been", t("map.been", { n: visit.n })));
  else if (isNew(spot)) photo.append(el("span", "badge-tag new-badge", "NEW"));

  const nodes = [head, photo];
  const going = out?.to === spot.id;
  const go = el("button", "primary-btn wide", t(going ? "map.going" : "map.go"));
  go.type = "button";
  go.disabled = Boolean(out) && !going;
  go.addEventListener("click", () => show({ page: going ? "trip" : "route", spot: spot.id }));
  // Before its first outing the pet runs: the card says the times of that trip, as the route after it does.
  nodes.push(go, termMarks(spot, { pace: mapOf().first && !out ? paceOf(spot, { first: true }) : null }));

  nodes.push(el("p", "map-about", local(spot.about)));
  const hours = el("p", "map-hours");
  hours.append(el("b", "", t("map.hours")), local(spot.hours));
  nodes.push(hours);
  if (spot.friend) {
    const line = el("p", "map-friend");
    line.append(face(spot.friend), el("span", "", t("map.friend", { name: nameOf(spot.friend) })));
    nodes.push(line);
  }

  // クチコミ: the pet's own first, once it has been (how it felt the last time), then the cast's three.
  const list = el("div", "shop-reviews");
  const event = visit && spot.events.find((one) => one.id === visit.event);
  if (event) {
    const me = el("span", "shop-face me");
    me.append(petImage());
    list.append(review({ name: state().pet.name, face: me }, visit.stars ?? event.stars, local(event.feel), true));
  }
  for (const one of spot.reviews) list.append(review({ name: nameOf(one.by), face: face(one.by) }, one.stars, local(one)));
  nodes.push(el("h3", "shop-h", t("map.reviews", { n: list.children.length })), list);
  return nodes;
}

// ------------------------------------------------------------------ the sheet: the way there

/** Why the pet cannot leave for a spot now, in its own words, or null (the same checks as server/map.mjs canGo). */
function whyNot(spot, now) {
  const s = state();
  const terms = termsOf(spot);
  const map = mapOf();
  if (s.pet.asleep) return t("map.no.asleep");
  if (map.out) return t("map.no.out");
  if (s.intro?.first === "queued") return t("map.no.tingly");
  if (s.pet.fullness < terms.need) return t("map.no.hungry", { n: terms.need - s.pet.fullness });
  if ((s.shop?.hanamaru ?? 0) < terms.fee) return t("map.no.short", { n: terms.fee - (s.shop?.hanamaru ?? 0) });
  if (tripTimes(spot, now, { first: Boolean(map.first) }).homeAt > map.lastHomeAt) return t("map.no.late");
  if (map.left <= 0) return t("map.no.tired");
  return null;
}

function stop(time, label, cls = "") {
  const node = el("li", `map-stop ${cls}`);
  node.append(el("time", "", time), el("span", "", label));
  return node;
}

function routePage(spot) {
  const now = host.now();
  const map = mapOf();
  const first = Boolean(map.first); // the pet's first outing: it runs (trip.js paceOf)
  const terms = { ...termsOf(spot), ...paceOf(spot, { first }) };
  const times = tripTimes(spot, now, { first });
  const head = el("div", "map-card-head");
  const title = el("div", "map-card-title");
  title.append(el("h3", "", t("map.route.title", { spot: local(spot.name) })), el("small", "", t("map.route.total", { n: terms.walkMin * 2 + terms.stayMin, time: clock(times.homeAt) })));
  head.append(backButton({ page: "spot" }), title, closeButton());

  const steps = el("ol", "map-stops");
  steps.append(
    stop(clock(times.leaveAt), t("map.route.leave"), "home"),
    stop("", t("map.route.walk", { n: terms.walkMin }), "leg"),
    stop(clock(times.arriveAt), t("map.route.stay", { spot: local(spot.name), n: terms.stayMin }), "there"),
    stop("", t("map.route.walk", { n: terms.walkMin }), "leg"),
    stop(clock(times.homeAt), t("map.route.home"), "home"),
  );
  const nodes = [head, steps, termMarks(spot, { full: true, pace: paceOf(spot, { first }) })];

  const why = whyNot(spot, now);
  // Before its first outing the pet says what is about to happen: it will run, the room will be empty, it can be called.
  if (first && !why) {
    const line = el("p", "map-why first");
    const me = el("span", "shop-face me");
    me.append(petImage(host.form(), "happy"));
    line.append(me, el("span", "", t("map.first.run")));
    nodes.push(line);
  }
  // The pet's own plans that fall inside the trip: it will skip them (the same ones the server skips).
  const skipped = (map.plans ?? []).filter((plan) => plan.at >= times.leaveAt && plan.at < times.homeAt);
  if (skipped.length && !why) {
    const note = el("div", "map-skips");
    note.append(el("b", "", t("map.route.skips")));
    for (const plan of skipped) note.append(el("span", "", `${clock(plan.at)} ${local(plan.title)}`));
    nodes.push(note);
  }
  // In the evening the card says until when a trip can still leave.
  const last = map.lastHomeAt - (times.homeAt - times.leaveAt);
  if (!why && now >= map.lastHomeAt - 4 * 60 * MINUTE) nodes.push(el("p", "fineprint", t("map.route.last", { time: clock(last) })));

  const error = el("p", "error");
  error.hidden = true;
  error.setAttribute("role", "alert");
  const go = el("button", "primary-btn wide map-start", t("map.start"));
  go.type = "button";
  go.disabled = Boolean(why);
  go.addEventListener("click", async () => {
    go.disabled = true;
    try {
      await leave(spot);
    } catch (problem) {
      error.textContent = problem.message;
      error.hidden = false;
      go.disabled = false;
    }
  });
  nodes.push(go);
  if (why) {
    const line = el("p", "map-why");
    const me = el("span", "shop-face me");
    me.append(petImage(host.form(), "sad"));
    line.append(me, el("span", "", why));
    nodes.push(line);
  } else nodes.push(el("p", "fineprint", t("map.route.left", { n: map.left })));
  nodes.push(error);
  return nodes;
}

// ------------------------------------------------------------------ the sheet: the trip under way

/** "こうえんまで あと 8ふん", by where the trip stands. */
function tripLine(out, now) {
  const spot = local(spotOf(out.to)?.name ?? "");
  const left = (until) => Math.max(1, Math.ceil((until - now) / MINUTE));
  const phase = phaseOf(out, now);
  if (phase === "going") return t("map.trip.going", { spot, n: left(out.arriveAt) });
  if (phase === "there") return t("map.trip.there", { spot, n: left(out.departAt) });
  if (phase === "returning") return t("map.trip.returning", { n: left(out.homeAt) });
  return t("map.trip.home");
}

function tripPage(out) {
  const spot = spotOf(out.to);
  const now = host.now();
  const head = el("div", "map-card-head");
  const thumb = el("img", "map-thumb");
  thumb.src = spot.photo;
  thumb.alt = "";
  const title = el("div", "map-card-title");
  const lineNode = el("h3", "", tripLine(out, now));
  lineNode.id = "map-trip-line";
  title.append(lineNode, el("small", "", t("map.trip.homeAt", { time: clock(out.homeAt) })));
  head.append(thumb, title);
  const bar = el("div", "map-progress");
  const fill = el("i");
  fill.id = "map-trip-bar";
  fill.style.width = `${Math.round(positionOf(out, spot, now).part * 100)}%`;
  bar.append(fill);
  const error = el("p", "error");
  error.hidden = true;
  error.setAttribute("role", "alert");
  const call = el("button", "pill-btn wide", t("map.callBack"));
  call.type = "button";
  call.id = "map-call";
  call.addEventListener("click", async () => {
    call.disabled = true;
    try {
      await callBack();
    } catch (problem) {
      error.textContent = problem.message;
      error.hidden = false;
      call.disabled = false;
    }
  });
  const see = el("button", "pill-btn wide", t("map.seeSpot"));
  see.type = "button";
  see.addEventListener("click", () => show({ page: "spot", spot: spot.id }));
  const buttons = el("div", "map-trip-buttons");
  buttons.append(see, call);
  return [head, bar, el("p", "fineprint", t(phaseOf(out, now) === "going" && !mapOf().first ? "map.callBack.before" : "map.callBack.after")), buttons, error];
}

// ------------------------------------------------------------------ the sheet: which view

const EASE = "cubic-bezier(0.2, 0.9, 0.3, 1)";

/** The sheet as it stands, just before what it shows changes: its height, and a picture of it to slide away. */
function sheetBefore() {
  const sheet = $("map-sheet");
  if (still() || !sheet.offsetHeight) return null;
  const ghost = sheet.cloneNode(true);
  ghost.removeAttribute("id");
  for (const node of ghost.querySelectorAll("[id]")) node.removeAttribute("id");
  ghost.classList.add("ghost");
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  ghost.querySelector(".map-sheet-body").scrollTop = 0;
  return { height: sheet.offsetHeight, ghost, scroll: $("map-sheet-body").scrollTop };
}

/**
 * The sheet moves to what it shows now. Taller (a card opens, the list unfolds): it slides up from where its top was.
 * Lower (a card closes): the old one slides down and away, and the new one is there under it. The same height: the new one fades up.
 */
function sheetMoves(was) {
  const sheet = $("map-sheet");
  const now = sheet.offsetHeight;
  for (const old of sheet.parentNode.querySelectorAll(".map-sheet.ghost")) old.remove();
  for (const running of sheet.getAnimations()) running.cancel();
  if (now > was.height + 8) {
    sheet.animate([{ transform: `translateY(${now - was.height}px)` }, { transform: "none" }], { duration: 340, easing: EASE });
  } else if (now < was.height - 8) {
    sheet.after(was.ghost);
    was.ghost.querySelector(".map-sheet-body").scrollTop = was.scroll;
    const gone = was.ghost.animate([{ transform: "none" }, { transform: `translateY(${was.height + 16}px)` }], { duration: 320, easing: "cubic-bezier(0.45, 0, 0.75, 0.3)" });
    gone.finished.catch(() => {}).then(() => was.ghost.remove());
  } else {
    $("map-sheet-body").animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: EASE });
  }
}

function show(next = {}, { stay = false } = {}) {
  const before = view;
  view = { ...view, ...next };
  if (!$("map-dialog").open) return;
  const out = mapOf().out;
  let spot = spotOf(view.spot);
  if ((view.page === "spot" || view.page === "route") && (!spot || !openOn(spot, mapOf().today))) view.page = "list";
  if (view.page === "route" && out) view.page = out.to === view.spot ? "trip" : "spot";
  if (view.page === "trip" && !out) view.page = mapOf().back ? "home" : "list";
  spot = spotOf(view.spot);
  build();
  chips();
  const body = $("map-sheet-body");
  const nodes = view.page === "spot" ? spotPage(spot) : view.page === "route" ? routePage(spot) : view.page === "trip" ? tripPage(out) : view.page === "home" ? homePage() : listPage();
  const turned = before.page !== view.page || before.spot !== view.spot || before.wide !== view.wide;
  const was = turned ? sheetBefore() : null;
  body.replaceChildren(...nodes);
  if (before.page !== view.page || before.spot !== view.spot) body.scrollTop = 0;
  $("map-sheet").dataset.page = view.page;
  if (was) sheetMoves(was);
  // The line on top while the pet is out, whatever the sheet shows.
  const banner = $("map-banner");
  banner.hidden = !out || view.page === "trip";
  if (out) banner.textContent = tripLine(out, host.now());
  markPins();
  markWay();
  // A spot that was just chosen comes to the middle of what the sheet leaves free.
  if (spot && (view.page === "spot" || view.page === "route") && (before.page !== view.page || before.spot !== view.spot)) {
    const far = view.page === "route";
    const route = routeOf(spot);
    const mid = [(WORLD.home[0] + spot.at[0]) / 2, (WORLD.home[1] + spot.at[1]) / 2];
    const span = Math.max(Math.abs(WORLD.home[0] - spot.at[0]), Math.abs(WORLD.home[1] - spot.at[1]), ...route.map((p) => Math.abs(p.at[1] - mid[1]) * 2));
    requestAnimationFrame(() => flyTo(far ? mid : spot.at, far ? clamp(420 / Math.max(120, span), 1, 2.4) : Math.max(cam.z, 1.8)));
  } else if (!stay) requestAnimationFrame(() => place({ glide: true }));
}

/** The trip ended while the map was open: the pet is at the door. */
function homePage() {
  const title = el("div", "map-card-title");
  title.append(el("h3", "", t("map.trip.home")), el("small", "", t("map.trip.homeNote")));
  const head = el("div", "map-card-head");
  head.append(title);
  const button = el("button", "primary-btn wide", t("map.seeHome"));
  button.type = "button";
  button.addEventListener("click", closeMap);
  return [head, button];
}

/** Twice a second while the map is open: the pet walks, the minutes count down. */
function tick() {
  if (!$("map-dialog").open) return;
  const out = mapOf().out;
  placePet();
  daylight();
  seaLife();
  if (!out) return;
  const now = host.now();
  const text = tripLine(out, now);
  if (!$("map-banner").hidden) $("map-banner").textContent = text;
  const lineNode = $("map-trip-line");
  if (lineNode && lineNode.textContent !== text) lineNode.textContent = text;
  const bar = $("map-trip-bar");
  if (bar) bar.style.width = `${Math.round(positionOf(out, spotOf(out.to), now).part * 100)}%`;
}

// ------------------------------------------------------------------ leaving, calling back

async function leave(spot) {
  if (host.busy()) return;
  leaving = true; // the room is not empty until the pet has walked out of it
  let result;
  try {
    result = await api("/api/map/go", { to: spot.id });
  } catch (problem) {
    leaving = false;
    throw problem;
  }
  await closeMap();
  host.onState(result.state);
  await leaveScene(spot);
}

async function callBack() {
  const result = await api("/api/map/back", {});
  sfx("hoi");
  closeMap();
  host.onState(result.state); // the homecoming plays from renderMapHome
}

// ------------------------------------------------------------------ the home screen

/**
 * いってきます: the pet picks up what it takes along, checks its little map (upside-down, then the right way up),
 * says goodbye and walks out of the room. Then the room is empty and the signboard comes down.
 */
async function leaveScene(spot) {
  const character = $("character");
  const prop = $("trip-prop");
  const paper = $("trip-map");
  try {
    prop.replaceChildren(mapIcon(`prop-${spot.cat}`));
    prop.hidden = false;
    replay(prop, "pop");
    sfx("open");
    host.react("excited");
    host.hop();
    await wait(700);
    paper.replaceChildren(mapIcon("tinymap"));
    paper.classList.add("upside");
    paper.hidden = false;
    replay(paper, "pop");
    host.react("curious");
    host.say(t("map.say.where"), 1800);
    await wait(1500);
    paper.classList.remove("upside");
    sfx("select");
    host.react("surprised");
    host.say(t("map.say.flip"), 1600);
    await wait(1400);
    paper.hidden = true;
    host.react("happy");
    host.hop();
    sfx("star");
    host.say(pick("map.say.bye"), 2200);
    await wait(1100);
    character.classList.add("walk-out");
    sfx("steps");
    await wait(1500);
  } finally {
    leaving = false;
    character.classList.remove("walk-out");
    prop.hidden = true;
    paper.hidden = true;
    renderMapHome();
  }
}

/**
 * ただいま: a knock, the signboard turns over, the pet walks in and says what happened; the snapshot of the outing
 * pops up and flies into おもいで, and what the trip changed floats up. Called back before it got there, it just
 * runs in. Then the server is told the scene was shown.
 */
async function homeScene(back) {
  returning = true;
  const spot = spotOf(back.to);
  const told = back.reached && spot && back.event;
  const character = $("character");
  try {
    $("away-buttons").hidden = true;
    if (told) {
      const sign = $("away-sign");
      sfx("knock");
      replay(sign, "knock");
      await wait(800);
      $("away-title").textContent = t("map.sign.back");
      $("away-time").textContent = "";
      replay(sign, "flip");
      sfx("open");
      await wait(900);
    }
    entered = true;
    renderMapHome();
    character.classList.add("walk-in");
    sfx("steps");
    await wait(told ? 1000 : 600);
    character.classList.remove("walk-in");
    host.hop();
    host.react("excited");
    if (!told) {
      host.say(pick("map.say.calledBack"), 4200);
      return;
    }
    sfx("star");
    host.say(local(back.event.back), 5200);
    await wait(1400);
    // The snapshot: it pops up, then flies into おもいで.
    const card = $("trip-snap");
    const form = host.form();
    card.replaceChildren(snapshot({ photo: spot.photo, stand: spot.stand, found: back.event.found }, form), el("strong", "", local(spot.name)));
    card.style.transform = "";
    card.hidden = false;
    replay(card, "pop");
    sfx("good");
    await wait(2100);
    const a = card.getBoundingClientRect();
    const b = $("diary-btn").getBoundingClientRect();
    card.classList.remove("pop");
    card.classList.add("fly");
    card.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(0.12)`;
    await wait(650);
    card.hidden = true;
    card.classList.remove("fly");
    nudge("diary-btn");
    host.toast(t("map.toast.memory"));
    const delta = back.delta ?? {};
    host.delta("happiness", delta.happiness);
    await wait(450);
    host.delta("fullness", delta.fullness);
    if (delta.hanamaru > 0) {
      await wait(450);
      host.delta("hanamaru", delta.hanamaru);
    }
    await wait(2600);
    if ((state()?.pet?.fullness ?? 100) < (state()?.rules?.low ?? 30)) host.say(t("map.say.hungry"), 4200);
    else host.say(t("map.say.review", { spot: local(spot.name) }), 4200);
  } finally {
    character.classList.remove("walk-in");
    played = back.id;
    returning = false;
    entered = false;
    host.stale();
    try {
      host.onState((await api("/api/map/seen", { trip: back.id })).state);
    } catch {
      renderMapHome();
    }
  }
}

let quiet = null; // a homecoming nobody watched (the pet is asleep): told to the server once
/** The home screen as the map leaves it: the empty room while the pet is out, and the homecoming when it is back. */
export function renderMapHome() {
  if (!host) return;
  const s = state();
  if (!s?.pet) return;
  const { out, back } = mapOf();
  // It came home and went to bed before anybody looked: no scene in the night; the memory is in おもいで.
  if (back && s.pet.asleep && !returning && quiet !== back.id) {
    quiet = back.id;
    api("/api/map/seen", { trip: back.id }).then((result) => host.onState(result.state)).catch(() => {});
  }
  const waiting = Boolean(back) && !s.pet.asleep && played !== back.id; // home, and its homecoming is still to be shown
  const empty = (Boolean(out) && !leaving) || (waiting && !entered);
  const stage = $("stage");
  const was = stage.classList.contains("pet-out");
  stage.classList.toggle("pet-out", empty);
  $("away").hidden = !empty;
  const trip = out ?? (waiting ? back : null);
  if (empty && trip && !returning) {
    const spot = spotOf(trip.to);
    $("away-title").textContent = t("map.sign.out");
    $("away-spot").textContent = local(spot?.name ?? "");
    $("away-time").textContent = t("map.sign.time", { time: clock(trip.homeAt) });
    $("away-note-1").textContent = local(trip.note ?? "");
    const second = $("away-note-2");
    second.hidden = !trip.skips?.length;
    if (trip.skips?.length) second.textContent = t("map.note.skips", { titles: trip.skips.map(local).join("、") });
    $("away-buttons").hidden = !out;
    if (!was) {
      replay($("away-sign"), "drop");
      replay($("away-note"), "flutter");
      sfx("plop");
    }
  }
  if (waiting && !returning && host.bare()) homeScene(back);
  if ($("map-dialog").open) show();
}

// ------------------------------------------------------------------ opening and closing

/** Where the map opens from and closes back to: the button that was pressed, if it is on the screen. */
function doorway(dialog) {
  const box = dialog.getBoundingClientRect();
  let from = [window.innerWidth / 2, window.innerHeight * 0.82];
  for (const button of [document.activeElement, $("away-map"), $("map-btn")]) {
    const b = button?.id === "away-map" || button?.id === "map-btn" ? button.getBoundingClientRect() : null;
    if (!b?.width || b.left < 0 || b.right > window.innerWidth) continue;
    from = [b.left + b.width / 2, b.top + b.height / 2];
    break;
  }
  return `translate(${from[0] - (box.left + box.width / 2)}px, ${from[1] - (box.top + box.height / 2)}px) scale(0.06)`;
}

let door = "none"; // the way the map came in: it goes out the same way
let closing = 0; // the map is on its way out (the number of that closing)

/** The map grows out of its button; then the search bar comes down and the sheet comes up. */
function comeIn(dialog) {
  for (const running of dialog.getAnimations()) running.cancel();
  if (still()) return;
  dialog.animate([{ transform: door, opacity: 0, borderRadius: "140px" }, { opacity: 1, offset: 0.45 }, { transform: "none", opacity: 1, borderRadius: "0px" }], { duration: 420, easing: EASE });
  const late = { duration: 320, delay: 230, easing: EASE, fill: "backwards" };
  $("map-top").animate([{ transform: "translateY(-40px)", opacity: 0 }, { transform: "none", opacity: 1 }], late);
  $("map-sheet").animate([{ transform: "translateY(100%)" }, { transform: "none" }], late);
  for (const tools of dialog.querySelectorAll(".map-tools")) tools.animate([{ transform: "translateX(40px)", opacity: 0 }, { transform: "none", opacity: 1 }], late);
}

export function openMap({ spot = null } = {}) {
  const dialog = $("map-dialog");
  const out = mapOf().out;
  view = { ...view, page: out ? "trip" : spot ? "spot" : "list", spot: out?.to ?? spot, query: "", wide: false };
  $("map-search").value = "";
  const fresh = !dialog.open || closing;
  closing = 0;
  if (!dialog.open) dialog.showModal();
  sfx("open");
  const at = out ? positionOf(out, spotOf(out.to), host.now()).at : WORLD.home;
  cam = { x: at[0], y: at[1], z: 1.5 };
  show();
  place();
  daylight();
  if (fresh) {
    door = doorway(dialog);
    comeIn(dialog);
  }
  clearInterval(ticker);
  ticker = setInterval(tick, 500);
}

/** The map shrinks back into its button. Answers once it is gone. */
export function closeMap() {
  const dialog = $("map-dialog");
  clearInterval(ticker);
  if (!dialog.open) return Promise.resolve();
  if (still()) {
    dialog.close();
    return Promise.resolve();
  }
  if (closing) return new Promise((done) => dialog.addEventListener("close", done, { once: true }));
  const mine = (closing = Date.now());
  const out = dialog.animate([{ transform: "none", opacity: 1, borderRadius: "0px" }, { opacity: 1, offset: 0.6 }, { transform: door, opacity: 0, borderRadius: "140px" }], { duration: 300, easing: "cubic-bezier(0.5, 0, 0.75, 0.2)", fill: "forwards" });
  return out.finished.catch(() => {}).then(() => {
    if (closing !== mine) return; // it was opened again meanwhile
    closing = 0;
    dialog.close();
    out.cancel();
  });
}

export function initMap(options) {
  host = options;
  bindMap();
  $("map-close").addEventListener("click", closeMap);
  $("map-dialog").addEventListener("close", () => clearInterval(ticker));
  // Esc closes the map the same way its button does.
  $("map-dialog").addEventListener("cancel", (event) => {
    event.preventDefault();
    closeMap();
  });
  const search = $("map-search");
  search.addEventListener("input", () => show({ page: "list", query: search.value, wide: true }));
  $("map-clear").addEventListener("click", () => {
    search.value = "";
    show({ page: "list", query: "", wide: false });
  });
  $("away-map").addEventListener("click", () => openMap());
  $("away-back").addEventListener("click", async () => {
    $("away-back").disabled = true;
    try {
      await callBack();
    } catch (problem) {
      host.toast(problem.message);
    }
    $("away-back").disabled = false;
  });
  // The signboard swings when it is tapped, and spins on the third quick tap.
  let taps = [];
  $("away-sign").addEventListener("click", () => {
    const now = Date.now();
    taps = [...taps.filter((at) => now - at < 700), now];
    sfx(taps.length >= 3 ? "twirl" : "slip");
    replay($("away-sign"), taps.length >= 3 ? "spin" : "swing");
    if (taps.length >= 3) taps = [];
  });
  // The home screen becomes bare again without being drawn (a sheet closes): the homecoming waits for that.
  setInterval(() => mapOf().back && !returning && renderMapHome(), 700);
}
