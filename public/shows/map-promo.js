// The promotion of the マップ (the town map and the pet's outings): 44 seconds (106 beats at 144 BPM), drawn by code
// like every show, so every frame is a pure function of the time. It is a comedy told by the one who stays at home:
//   a hook ("My pet goes out more than I do." / "And it goes alone.") · the map (of everywhere it could go, the pet
//   picks the lighthouse on the far cliff: 50 minutes one way, when the square is 5) · the reviews (the spot's three,
//   by the cast; Cuckoo gives 3 stars because it says everything three times, and the pet reads that as a bargain) ·
//   go (the button, and the way drawn) · the walk (it does not look back) · the wait (meanwhile I watched an empty
//   room, for 140 minutes) · the lighthouse (which says everything three times, counts ships, and dreams of going
//   for a walk: it can't, so the pet tells it about its own, three times) · home ("I'm home. I'm home. I'm home."
//   It's catching; what the trip gave) · the memory (the card that goes into おもいで: the snapshot, 5 stars, and the
//   line the pet wrote; then the other memory of the same afternoon, mine: a room, 1 star, "nothing happened") ·
//   again (next, the desert; outing no. 2 today: "I'm the one house-sitting.") · the end card.
// The spot, its minutes and numbers, its reviews, the route, the signboard's words and the memory are the game's own
// (public/map/spots.js, trip.js, roads.js; the lighthouse as public/cast.js has it: 48,211 ships so far, and it would
// love to go for a walk). Nothing here is a screenshot: the map is the game's own ground and buildings, redrawn simply.
// Rendered by scripts/make-map-promo.mjs; plays in preview.html?show=map-promo.
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { BEAT as BAND_BEAT, frac, hop, bob, band, shifted, tone } from "./trip.js";
import { synth, renderSfx, speech, note } from "../sound.js";
import { WORLD, ROADS } from "../map/roads.js";
import { SPOTS, CATEGORIES, spotOf } from "../map/spots.js";
import { termsOf, routeOf } from "../map/trip.js";
import { MOCHI } from "./feed.js";

const BPM = 144;
const BEAT = 60 / BPM;
const PINK = "#ff8fa3";
const RED = "#e8545f";
const PAPER = "#fffdf6";
const SOFT = "#a07c68";
const GOLD = "#ffd23f";
const BUTTER = "#ffe08a";
const SEA = "#7cc7ea";

// ------------------------------------------------------------------ the trip, in the game's own numbers

export const SPOT = spotOf("lighthouse");
export const NEAR = spotOf("fountain"); // the place it could have gone to instead
export const TERMS = termsOf(SPOT);
export const TOTAL = TERMS.walkMin * 2 + TERMS.stayMin;
export const LEAVE = 13 * 60; // it sets off at 13:00
export const SHIPS = 48211; // how many ships the lighthouse has counted (public/cast.js); the pet spots one more
export const EVENT = SPOT.events.find((event) => event.id === "walk"); // what happens there, and what the pet writes about it
export const REVIEWS = SPOT.reviews; // the three on the spot's card; the last is the one that complains
const CRITIC = REVIEWS.at(-1);
const clockOf = (minutes) => `${Math.floor(minutes / 60)}:${String(Math.round(minutes) % 60).padStart(2, "0")}`;
const HOME_AT = clockOf(LEAVE + TOTAL);
const signed = (n) => (n < 0 ? `−${-n}` : `+${n}`);

export const TEXT = {
  ja: {
    hookTop: "うちの ペット、", hookBig: "わたしより\nでかける。", hookSub: "しかも ひとりで。",
    search: "ばしょを さがす", pick: "きょうの おでかけさき", home: "おうち",
    spot: SPOT.name.ja, blurb: SPOT.blurb.ja,
    walk: `かたみち ${TERMS.walkMin}ふん`, stay: `あそぶ ${TERMS.stayMin}ふん`, tummy: `おなか ${signed(TERMS.fullness)}`, mood: `ごきげん ${signed(TERMS.gives.happiness)}`,
    total: `ぜんぶで ${TOTAL}ふん · ${HOME_AT}ごろ かえるよ`, go: "しゅっぱつ！",
    want: "とうだいが いい！", far: `かたみち ${TERMS.walkMin}ふん。`, near: `ひろばなら ${termsOf(NEAR).walkMin}ふん。`,
    reviews: `クチコミ（${REVIEWS.length}けん）`, critic: CRITIC.ja, bargain: "3かいも きける！ おとく！", notBargain: "おとくでは ない。",
    bye: "いってきます！", noLook: "ふりかえらない。",
    signOut: "おでかけちゅう", signTime: `${HOME_AT}ごろ かえるね`,
    meanwhile: "そのころ わたしは", stare: "からっぽの へやを\nみていた。", stareLong: `${TOTAL}ふん。`, me: "わたし",
    welcome: "いらっしゃい。", ship: "ふね！", count: `${SHIPS + 1}そうめ`,
    dream: "とうだいの ゆめ：\nさんぽ。", cant: "あるけない。", tell: "さんぽの はなし、\nして あげる！", again: "もう 1かい。", told: "3かい はなした。",
    back: "ただいま。", caught: "うつってる。",
    newMemory: "おもいでが 1つ ふえたよ", memory: "おもいで", did: EVENT.did.ja, feel: EVENT.feel.ja,
    mine: "わたしの おもいで", myRoom: "うちの へや", myDid: "へやを みていた。", myFeel: `${TOTAL}ふん。なにも おきなかった。`,
    next: "つぎは さばく！", second: "きょう 2かいめ。", seeOff: "…いってらっしゃい。", punch: "るすばんは\nわたし。",
    newApp: "あたらしい アプリ「マップ」", name: "キャラっち", url: "charatchi.web.app", free: "無料・登録なしで すぐ遊べる",
  },
  en: {
    hookTop: "My pet", hookBig: "goes out more\nthan I do.", hookSub: "And it goes alone.",
    search: "Find a place", pick: "Today's outing", home: "Home",
    spot: SPOT.name.en, blurb: SPOT.blurb.en,
    walk: `One way ${TERMS.walkMin} min`, stay: `Play ${TERMS.stayMin} min`, tummy: `Tummy ${signed(TERMS.fullness)}`, mood: `Mood ${signed(TERMS.gives.happiness)}`,
    total: `${TOTAL} min in all · home around ${HOME_AT}`, go: "Off we go!",
    want: "The lighthouse!", far: `${TERMS.walkMin} min. One way.`, near: `The square is ${termsOf(NEAR).walkMin}.`,
    reviews: `Reviews (${REVIEWS.length})`, critic: CRITIC.en, bargain: "3 times? What a bargain!", notBargain: "It is not a bargain.",
    bye: "I'm off!", noLook: "It did not look back.",
    signOut: "Out for a walk", signTime: `Back around ${HOME_AT}`,
    meanwhile: "Meanwhile, I", stare: "watched\nan empty room.", stareLong: `For ${TOTAL} minutes.`, me: "Me",
    welcome: "Welcome.", ship: "A ship!", count: `No. ${(SHIPS + 1).toLocaleString("en-US")}`,
    dream: "Lighthouse's dream:\na walk.", cant: "It can't walk.", tell: "I'll tell you all\nabout my walk!", again: "Once more.", told: "Told it three times.",
    back: "I'm home.", caught: "It's catching.",
    newMemory: "One new memory", memory: "Memory", did: EVENT.did.en, feel: EVENT.feel.en,
    mine: "My memory", myRoom: "My room", myDid: "Watched a room.", myFeel: `${TOTAL} minutes. Nothing happened.`,
    next: "Next: the desert!", second: "Outing no. 2 today.", seeOff: "...Have fun.", punch: "I'm the one\nhouse-sitting.",
    newApp: "New app: the Map", name: "Charatchi", url: "charatchi.web.app", free: "Free, no sign-up, play now",
  },
};

const CUTS = [
  { card: "hook", beats: 6 },
  { card: "pick", beats: 11 },
  { card: "reviews", beats: 10 },
  { card: "go", beats: 4 },
  { card: "walk", beats: 6 },
  { card: "wait", beats: 10 },
  { card: "there", beats: 18 },
  { card: "back", beats: 7 },
  { card: "memory", beats: 16 },
  { card: "again", beats: 10 },
  { card: "end", beats: 8 },
];
let beatAt = 0;
for (const [i, c] of CUTS.entries()) {
  c.id = c.card;
  c.n = i;
  c.from = beatAt * BEAT;
  c.to = (beatAt += c.beats) * BEAT;
}
const DURATION = beatAt * BEAT;

// ------------------------------------------------------------------ props

/** A retort in a red box, slammed on at an angle: the one at home is the straight man of the video. */
function retort(g, str, x, y, k, { size = 30, rot = -0.05, wide = 380 } = {}) {
  if (k <= 0) return;
  const tall = str.split("\n").length * size * 1.3 + size * 0.9;
  g.at(x, y, { scale: k, rot }, () => g.rr(-wide / 2, -tall / 2, wide, tall, 16, RED, INK, 5));
  g.telop(str, x, y, size, { fill: "#fff", scale: k, rot, max: wide - 64 });
}

/** A tap: a ring that opens where the finger lands. */
function tap(g, x, y, k) {
  if (k <= 0 || k >= 1) return;
  g.oval(x, y, 18 + k * 46, 18 + k * 46, null, `rgba(90,58,44,${0.7 * (1 - k)})`, 7);
  g.oval(x, y, 14, 14, `rgba(255,255,255,${0.9 * (1 - k)})`, INK, 3);
}

/** The same words said up to three times, one line after another: the lighthouse's habit. */
const thrice = (str, b, at, gap = 0.6) => Array.from({ length: 1 + (b >= at + gap) + (b >= at + gap * 2) }, () => str).join("\n");

/** `str` broken at its spaces into lines no wider than `max` at `size`. */
function wrapped(g, str, size, max, weight = 800) {
  g.font(size, weight);
  const lines = [""];
  for (const word of str.split(" ")) {
    const next = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (g.c.measureText(next).width > max && lines.at(-1)) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines.join("\n");
}

/** One star of a score: gold when it is given (`k` is how far it has popped in), pale when it is not. */
function scoreStar(g, x, y, r, k = 1) {
  const shape = (size) => {
    g.c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const d = i % 2 ? size * 0.46 : size;
      g.c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    g.c.closePath();
  };
  shape(r);
  g.paint("#eadfd3", null, 0);
  if (k <= 0) return;
  shape(r * k);
  g.paint("#f5b62e", "#b9791a", 1.5);
}

/** The first `p` (0 to 1) of `lines`, letter by letter, as if it were being written. */
function written(lines, p) {
  let left = Math.round(lines.join("").length * clamp(p));
  return lines.map((line) => {
    const cut = line.slice(0, left);
    left -= cut.length;
    return cut;
  });
}

/**
 * A card of おもいで, drawn from the middle of its top edge: the snapshot (`picture` draws it, `tall` high), whose
 * memory it is, the place, its stars, what happened, and how it felt (written out as far as `shown`).
 */
function memoryCard(g, { label, name, did, feel, stars, picture, tall = 318, shown = 1, starAt = () => 1 }) {
  const lines = wrapped(g, feel, 22, 424).split("\n");
  const base = 24 + tall;
  g.rr(-236, 0, 472, base + 150 + lines.length * 33, 30, PAPER, INK, 5);
  g.c.save();
  g.c.beginPath();
  g.c.roundRect(-212, 24, 424, tall, 20);
  g.c.clip();
  picture();
  g.c.restore();
  g.rr(-212, 24, 424, tall, 20, null, INK, 4);
  g.chip(label, -198, 56, { size: 19, fill: "#f1eafc" });
  g.text(name, -212, base + 36, 29, { align: "left", max: 424 });
  for (let i = 0; i < 5; i++) scoreStar(g, -196 + i * 34, base + 76, 15, i < stars ? starAt(i) : 0);
  g.text(did, -212, base + 112, 19, { align: "left", fill: SOFT, weight: 800, max: 424 });
  written(lines, shown).forEach((line, i) => g.text(line, -212, base + 152 + i * 33, 22, { align: "left", weight: 800, max: 424 }));
}

/** The one who stays at home, peeking over the bottom of the screen: two eyes, and where they look. */
function me(g, T, { rise = 1, look = 0, glad = false, wide = false, blink = false } = {}) {
  if (rise <= 0) return;
  const y = lerp(H + 150, H - 112, ease.out(rise));
  g.at(W / 2, y, {}, () => {
    g.rr(-150, 0, 300, 220, 72, "#ffe9d6", INK, 5);
    for (const side of [-1, 1]) {
      if (glad || blink) {
        g.c.beginPath();
        g.c.arc(side * 58, glad ? 62 : 50, 20, glad ? Math.PI * 1.15 : Math.PI * 0.15, glad ? Math.PI * 1.85 : Math.PI * 0.85);
        g.paint(null, INK, 6);
      } else {
        g.oval(side * 58, 52, 26, wide ? 32 : 25, "#fff", INK, 4);
        g.oval(side * 58 + look * 13, 54, 10, 11, INK, null, 0);
      }
    }
  });
  g.chip(T.me, W / 2, y - 24, { size: 19, align: "center" });
}

/** The pet's room: a dotted wall, a window, the door it leaves by, the floor and its rug. */
function room(g, t, { ajar = 0 } = {}) {
  g.fill("#fdf3df");
  for (let y = 40; y < 640; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < W + 40; x += 64) g.oval(x, y, 6, 6, "rgba(244,190,160,0.35)", null, 0);
  // the window
  g.rr(40, 170, 180, 200, 18, "#9fd3f5", INK, 6);
  g.oval(176, 220, 22, 22, BUTTER, null, 0);
  const dx = Math.sin(t * 0.4) * 8;
  g.oval(100 + dx, 300, 34, 15, "#fff", null, 0);
  g.oval(122 + dx, 290, 22, 15, "#fff", null, 0);
  g.line(130, 170, 130, 370, INK, 5);
  g.line(40, 270, 220, 270, INK, 5);
  g.rr(30, 370, 200, 18, 8, "#f6c6d2", INK, 4);
  // the door
  g.rr(376, 296, 136, 350, 14, "#c99a6b", INK, 5);
  if (ajar > 0) g.rr(384, 304, 120 * ajar, 340, 8, "#cdeaf8", null, 0);
  g.rr(384 + 120 * ajar, 304, 120 * (1 - ajar), 340, 8, "#e9bf8f", INK, 4);
  if (ajar < 0.8) g.oval(402 + 120 * ajar, 480, 8, 8, GOLD, INK, 3);
  // the floor
  g.rr(-10, 640, W + 20, H - 620, 0, "#f4cfa6", INK, 5);
  g.oval(W / 2, 800, 240, 66, "#f9dbe4", INK, 4);
}

/** The signboard that stands in the room while the pet is out. */
function signboard(g, x, y, T, scale = 1, sway = 0) {
  if (scale <= 0) return;
  g.at(x, y, { scale, rot: sway }, () => {
    g.rr(-9, -130, 18, 130, 6, "#c99a6b", INK, 4);
    g.rr(-140, -250, 280, 128, 18, "#f6dcae", INK, 5);
    g.text(T.signOut, 0, -204, 33, { max: 250 });
    g.text(T.signTime, 0, -158, 20, { fill: SOFT, weight: 800, max: 250 });
  });
}

/** A wall clock showing `minutes` of the day. */
function wallClock(g, x, y, r, minutes, scale = 1) {
  if (scale <= 0) return;
  g.at(x, y, { scale }, () => {
    g.oval(0, 0, r, r, "#fff", INK, 5);
    for (let i = 0; i < 12; i++) g.line(Math.cos(i * 0.5236) * r * 0.8, Math.sin(i * 0.5236) * r * 0.8, Math.cos(i * 0.5236) * r * 0.9, Math.sin(i * 0.5236) * r * 0.9, INK, 3);
    const hour = (minutes / 720) * Math.PI * 2;
    const minute = (minutes / 60) * Math.PI * 2;
    g.line(0, 0, Math.sin(hour) * r * 0.45, -Math.cos(hour) * r * 0.45, INK, 6);
    g.line(0, 0, Math.sin(minute) * r * 0.7, -Math.cos(minute) * r * 0.7, INK, 4);
    g.oval(0, 0, 4, 4, INK, null, 0);
  });
}

/** A little ship out at sea. */
function ship(g, x, y, s = 1) {
  g.at(x, y, { scale: s }, () => {
    g.line(0, -6, 0, -62, INK, 4);
    g.path([[4, -60], [4, -14], [40, -14]]);
    g.paint("#fff", INK, 4);
    g.path([[-4, -52], [-4, -14], [-30, -14]]);
    g.paint("#ffe1ea", INK, 4);
    g.path([[-44, -6], [44, -6], [30, 14], [-30, 14]]);
    g.paint("#e8545f", INK, 4);
  });
}

// ------------------------------------------------------------------ the map

const VIEW = [W / 2, 500]; // where the camera's point lands on the stage
const onMap = (cam, [x, y]) => [VIEW[0] + (x - cam.x) * cam.k, VIEW[1] + (y - cam.y) * cam.k];
const between = (a, b, p) => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), k: lerp(a.k, b.k, p) });
const WHOLE = { x: 500, y: 520, k: 0.6 }; // the whole town
const CLOSE = { x: 790, y: 290, k: 1.25 }; // the far cliff, with room for the card below it
const TRIP = { x: 680, y: 365, k: 0.98 }; // home and the lighthouse both

const ROUTE = routeOf(SPOT).map((point) => point.at);
const LEGS = ROUTE.slice(1).map((p, i) => Math.hypot(p[0] - ROUTE[i][0], p[1] - ROUTE[i][1]));
const WAY = LEGS.reduce((sum, leg) => sum + leg, 0);
/** The point `p` (0 to 1) of the way from home to the spot. */
function along(p) {
  let left = clamp(p) * WAY;
  for (const [i, leg] of LEGS.entries()) {
    if (left <= leg) return [lerp(ROUTE[i][0], ROUTE[i + 1][0], left / leg), lerp(ROUTE[i][1], ROUTE[i + 1][1], left / leg)];
    left -= leg;
  }
  return ROUTE.at(-1);
}

const PLACES = [{ id: "home", at: WORLD.home, rank: 1, color: "#e0606e" }, ...SPOTS.map((spot) => ({ id: spot.id, at: spot.at, rank: spot.rank, color: CATEGORIES[spot.cat].color, friend: spot.friend, name: spot.name }))]
  .sort((a, b) => a.at[1] - b.at[1]);

/** The town map as the game draws it: the ground, the roads, a building at every spot with its nameplate. */
function townMap(g, cam, T, lang, { goal = null, boing = 0, route = 0, walker = null, b = 0 } = {}) {
  g.fill("#dcf0fb");
  const [mx, my] = onMap(cam, [500, 500]);
  g.image("world", mx, my, 1000 * cam.k);
  const road = (from, to, color, wide) => {
    const p = onMap(cam, from);
    const q = onMap(cam, to);
    g.line(p[0], p[1], q[0], q[1], color, wide * cam.k);
  };
  for (const [color, wide, lane] of [["#dcc9a4", 13, 8], ["#fffaf0", 9, 5]]) {
    for (const point of Object.values(ROADS)) road(point.from === "home" ? WORLD.home : ROADS[point.from].at, point.at, color, wide);
    for (const spot of SPOTS) road(spot.road === "home" ? WORLD.home : ROADS[spot.road].at, spot.at, color, lane);
  }
  // the way there: blue dots from home, as far as `route` of it
  for (let d = 0; d <= route * WAY; d += 17) {
    const [x, y] = onMap(cam, along(d / WAY));
    g.oval(x, y, 4.2 * cam.k, 4.2 * cam.k, "#4a9be8", "#fff", 1.5);
  }
  const size = clamp(52 + 34 * (cam.k - 0.6), 48, 84);
  for (const place of PLACES) {
    const [x, y] = onMap(cam, place.at);
    if (x < -80 || x > W + 80 || y < -40 || y > H + 80) continue;
    const on = place.id === goal;
    const s = size * (on ? 1.18 + 0.2 * boing : 1);
    g.image(`lm/${place.id}`, x, y - s * 0.406, s, on ? { sy: 1 + 0.12 * boing, sx: 1 - 0.08 * boing } : {});
    if (place.friend) g.mochi(place.friend, "idle", x + s * 0.5, y + s * 0.06, s * 0.62);
    if (!(place.rank === 1 || cam.k >= 1.15 || on)) continue;
    const name = place.id === "home" ? T.home : place.name[lang];
    const text = on ? 18 : 13;
    g.font(text);
    const w = g.c.measureText(name).width + text * 2.1;
    g.rr(x - w / 2, y + 7, w, text * 1.7, text, on ? BUTTER : "rgba(255,255,255,0.94)", INK, on ? 3 : 2);
    g.oval(x - w / 2 + text * 0.75, y + 7 + text * 0.85, text * 0.27, text * 0.27, place.color, null, 0);
    g.text(name, x + text * 0.35, y + 8 + text * 0.85, text, { max: w });
  }
  if (walker !== null) {
    const [x, y] = onMap(cam, along(walker));
    g.oval(x, y + 2, 15, 5, "rgba(90,58,44,0.2)", null, 0);
    g.image("pet/happy", x, y - 22 - hop(b * 2) * 7, 50);
  }
}

/** The search bar over the map. */
function searchBar(g, T, scale) {
  if (scale <= 0) return;
  g.at(W / 2, 58, { scale }, () => {
    g.rr(-250, -32, 500, 64, 32, "#fff", INK, 4);
    g.oval(-212, -2, 11, 11, null, SOFT, 4);
    g.line(-204, 6, -196, 15, SOFT, 4);
    g.text(T.search, -178, 1, 23, { align: "left", fill: SOFT, weight: 800, max: 380 });
  });
}

/** The spot's card as the map's sheet shows it: the picture, the name, what the trip costs and gives, and the button. */
function sheet(g, T, k, pressed = false) {
  if (k <= 0) return;
  const y = lerp(H + 30, 566, ease.out(k));
  g.rr(-8, y, W + 16, H - y + 60, 36, PAPER, INK, 5);
  g.rr(W / 2 - 30, y + 13, 60, 7, 4, "#e6d5c8", null, 0);
  g.c.save();
  g.c.beginPath();
  g.c.roundRect(26, y + 40, 148, 111, 18);
  g.c.clip();
  g.image("photo", 100, y + 95.5, 111);
  g.c.restore();
  g.rr(26, y + 40, 148, 111, 18, null, INK, 4);
  g.text(T.spot, 192, y + 72, 31, { align: "left", max: 322 });
  g.text(wrapped(g, T.blurb, 18, 322), 192, y + 120, 18, { align: "left", fill: SOFT, weight: 800, max: 322 });
  const chips = [[T.walk, "#f1e6dc"], [T.stay, "#f1e6dc"], [T.tummy, "#fde6ec"], [T.mood, "#e2f5ea"]];
  chips.forEach(([str, fill], i) => {
    const x = 26 + (i % 2) * 248;
    const cy = y + 186 + Math.floor(i / 2) * 50;
    g.rr(x, cy - 20, 240, 40, 20, fill, null, 0);
    g.text(str, x + 120, cy + 1, 21, { max: 216 });
  });
  g.text(T.total, W / 2, y + 286, 19, { fill: SOFT, weight: 800, max: W - 56 });
  g.at(W / 2, y + 344, { scale: pressed ? 0.93 : 1 }, () => {
    g.rr(-236, -36, 472, 72, 36, pressed ? "#e9b77a" : BUTTER, INK, 5);
    g.text(T.go, 0, 2, 32, { max: 420 });
  });
}

// ------------------------------------------------------------------ the cards

const GO_FROM = 10.6; // where the "go" card picks the choosing up again, once the reviews are read

/**
 * Choosing where to go, on the map. It is two cards with the reviews between them: "pick" (the town, the far cliff,
 * the spot's card and what the one at home thinks of its numbers) and, `going`, "go" (the button, and the way drawn).
 */
function choosing(g, b, T, lang, going) {
  // the whole town, then all the way out to the far cliff
  let cam = between(WHOLE, CLOSE, ease.inOut(seg(b, 1.6, 4.4)));
  if (b >= 11.6) cam = between(CLOSE, TRIP, ease.out(seg(b, 11.6, 12.6)));
  const chosen = b >= 4.8;
  townMap(g, cam, T, lang, { goal: chosen ? SPOT.id : null, boing: chosen ? Math.sin(seg(b, 4.8, 5.4) * Math.PI) : 0, route: seg(b, 12.4, 13.7), walker: b >= 12.4 ? 0 : null, b });
  searchBar(g, T, pop(b, 0.2, 0.4));
  g.telop(T.pick, W / 2, 158, 44, { fill: "#fff", scale: slam(b, 0.4) * (1 - seg(b, 4.2, 4.5)), max: W - 40 });
  const [lx, ly] = onMap(cam, SPOT.at);
  tap(g, lx, ly - 30, seg(b, 4.6, 5.3));
  // the card comes up, and the pet's mind is made up
  const up = seg(b, 5.4, 6.2) * (1 - seg(b, 11.5, 12.1));
  sheet(g, T, up, going && b >= 10.9 && b < 11.5);
  if (up > 0) {
    const peek = ease.back(seg(b, 6.2, 6.9)) * (1 - seg(b, 11.4, 11.7));
    g.image("pet/excited", 92, lerp(700, 486 - hop(b, 0) * 10, peek), 150);
    g.bubble(T.want, 118, 398, { size: 25, scale: pop(b, 6.9, 0.4) * (1 - seg(b, 9.4, 9.6)), side: 1, max: 250 });
  }
  if (going) return tap(g, W / 2 + 40, 566 + 350, seg(b, 10.9, 11.6));
  retort(g, T.far, 372, 190, slam(b, 8), { size: 31, wide: 310, rot: 0.05 });
  retort(g, T.near, 178, 268, slam(b, 9.6), { size: 29, wide: 300, rot: -0.05 });
}

export const CARDS = {
  hook(g, b, t, T) {
    g.rays(W / 2, 470, { turn: t * 0.4, a: "#dff3ff", b: "#c9e8fb" });
    g.dots("rgba(255,255,255,0.4)", 44, 5, t * 20);
    g.telop(T.hookTop, W / 2, 140, 48, { fill: "#fff", scale: slam(b, 0.2), max: W - 60 });
    g.telop(T.hookBig, W / 2, 292, 84, { scale: slam(b, 1), max: W - 50 });
    // its house, and the pet already on its way
    g.image("lm/home", 128, lerp(1250, 790, ease.back(seg(b, 0.5, 1.4))), 250);
    const go = seg(b, 1.6, 6);
    const x = lerp(250, 452, go);
    if (b >= 1.6) {
      for (let i = 0; i < 3; i++) {
        const p = frac(b * 1.5 + i / 3);
        g.puff(x - 76 - p * 44, 902 - p * 16, 9 + p * 13, 0.75 * (1 - p));
      }
      g.oval(x, 908, 62, 12, "rgba(90,58,44,0.18)", null, 0);
      g.image("pet/excited", x, 820 - hop(b * 2) * 18, 180);
    }
    retort(g, T.hookSub, W / 2, 520, pop(b, 2.8, 0.5), { size: 34, wide: 400, rot: -0.04 });
  },

  pick: (g, b, t, T, lang) => choosing(g, b, T, lang, false),

  reviews(g, b, t, T, lang) {
    g.fill("#cfe6f3");
    g.dots("rgba(255,255,255,0.45)", 44, 5, t * 14);
    // the spot's card, pulled up to what everybody says about it
    const top = lerp(566, 70, ease.out(seg(b, 0, 0.6)));
    g.rr(-8, top, W + 16, H, 36, PAPER, INK, 5);
    g.rr(W / 2 - 30, top + 13, 60, 7, 4, "#e6d5c8", null, 0);
    g.c.save();
    g.c.beginPath();
    g.c.roundRect(26, top + 36, 96, 72, 14);
    g.c.clip();
    g.image("photo", 74, top + 72, 72);
    g.c.restore();
    g.rr(26, top + 36, 96, 72, 14, null, INK, 4);
    g.text(T.spot, 138, top + 56, 27, { align: "left", max: 376 });
    g.text(T.reviews, 138, top + 92, 19, { align: "left", fill: SOFT, weight: 800, max: 376 });
    REVIEWS.forEach((review, i) => {
      const k = pop(b, 0.8 + i * 1.6, 0.4);
      if (k <= 0) return;
      const marked = review === CRITIC && b >= 5.4; // the one the pet is reading
      g.at(W / 2, top + 218 + i * 196, { scale: k * (marked ? 1 + 0.03 * Math.sin(seg(b, 5.4, 6) * Math.PI) : 1) }, () => {
        g.rr(-248, -90, 496, 180, 26, marked ? "#fff3c4" : "#fff", INK, marked ? 5 : 4);
        g.oval(-192, 4, 46, 46, "#f1e6dc", null, 0);
        g.mochi(review.by, "idle", -192, 52, 96);
        g.text(MOCHI[review.by][lang], -132, -58, 22, { align: "left", max: 210 });
        for (let j = 0; j < 5; j++) scoreStar(g, 104 + j * 30, -58, 13, j < review.stars ? 1 : 0);
        g.text(wrapped(g, review[lang], 25, 360), -132, 18, 25, { align: "left", weight: 800, max: 360, leading: 1.4 });
      });
    });
    // the pet reads the complaint its own way
    g.image("pet/curious", 92, lerp(1100, 896, ease.back(seg(b, 0.4, 1.2))) - hop(b * 0.5, 0) * 5, 140);
    g.bubble(T.bargain, 118, 836, { size: 25, scale: pop(b, 6.2, 0.4), side: 1, max: 400 });
    retort(g, T.notBargain, 366, 902, slam(b, 7.8), { size: 29, wide: 320, rot: 0.04 });
  },

  go: (g, b, t, T, lang) => choosing(g, b + GO_FROM, T, lang, true),


  walk(g, b, t, T, lang) {
    const p = seg(b, 0, 6) * 0.62;
    townMap(g, TRIP, T, lang, { goal: SPOT.id, route: 1, walker: p, b });
    searchBar(g, T, 1);
    g.chip(clockOf(LEAVE + p * TERMS.walkMin), W - 26, 132, { size: 26, align: "right" });
    const [x, y] = onMap(TRIP, along(p));
    g.bubble(T.bye, x, y - 54, { size: 26, scale: pop(b, 0.5, 0.4) * (1 - seg(b, 2.6, 2.8)), side: 1, max: 260 });
    retort(g, T.noLook, W / 2, 808, slam(b, 3), { size: 36, wide: 420, rot: -0.04 });
  },

  wait(g, b, t, T) {
    room(g, t);
    signboard(g, 176, 842, T, pop(b, 0.3, 0.5), Math.sin(t * 1.6) * 0.012);
    // the clock goes round, from the minute it left to the minute it is back
    const minutes = lerp(LEAVE, LEAVE + TOTAL, seg(b, 1, 9));
    wallClock(g, 444, 208, 50, minutes, pop(b, 0.5, 0.4));
    g.chip(clockOf(minutes), 444, 274, { size: 21, align: "center", scale: pop(b, 0.7, 0.4) });
    g.telop(T.meanwhile, W / 2, 92, 46, { fill: "#fff", scale: slam(b, 0.6), max: W - 40 });
    me(g, T, { rise: seg(b, 1.2, 2), look: Math.sin(t * 2.3), blink: frac(b / 3.1) > 0.94 });
    retort(g, T.stare, 246, 458, slam(b, 3.4), { size: 38, wide: 420, rot: -0.04 });
    g.telop(T.stareLong, 372, 580, 58, { scale: slam(b, 6.2), rot: 0.05, max: 300 });
  },

  there(g, b, t, T) {
    // the cliff at the far end of the map: sky, sea, grass
    g.sky("#bfe6fa", "#eef9ff", 470);
    g.oval(92, 112, 40, 40, BUTTER, "#fff3c4", 10);
    for (let i = 0; i < 3; i++) {
      const x = frac(rnd(i) + t * 0.006 * (i + 1)) * (W + 200) - 100;
      g.oval(x, 150 + i * 62, 46, 18, "#fff", null, 0);
      g.oval(x + 30, 138 + i * 62, 30, 18, "#fff", null, 0);
    }
    g.rr(-10, 440, W + 20, 300, 0, SEA, INK, 5);
    for (let i = 0; i < 16; i++) {
      const x = frac(rnd(i + 3) + t * 0.02) * (W + 80) - 40;
      const y = 470 + rnd(i + 30) * 200;
      g.line(x, y, x + 26, y, "rgba(255,255,255,0.75)", 4);
    }
    // a ship goes by, and it is counted
    const sail = seg(b, 3.4, 10);
    if (sail > 0 && sail < 1) ship(g, lerp(W + 70, -70, sail), 546 + Math.sin(t * 3) * 4, 0.9);
    g.oval(W / 2, 1010, 500, 330, "#a9dc8f", INK, 5);
    for (let i = 0; i < 9; i++) g.star(40 + rnd(i + 11) * 460, 760 + rnd(i + 21) * 170, 6, ["#fff", "#ffd1e0", BUTTER][i % 3], { rot: i });
    g.chip(T.spot, 22, 46, { size: 22, fill: BUTTER });
    g.chip(clockOf(LEAVE + TERMS.walkMin + seg(b, 0, 18) * TERMS.stayMin), W - 22, 46, { size: 22, align: "right" });
    // the lighthouse, and its visitor
    const proud = b >= 12;
    g.mochi("lighthouse", proud ? "win" : "idle", 388, 900, 470, { ...bob(b * 0.5, 0, proud ? 0.05 : 0.025) });
    const hopping = (b >= 4.4 && b < 6) || (b >= 10.4 && b < 12);
    const mood = hopping ? "excited" : b >= 7.2 && b < 10.4 ? "curious" : "happy";
    g.image(`pet/${mood}`, lerp(-120, 128, ease.out(seg(b, 0, 0.8))), 792 - (hopping ? hop(b, 0) * 16 : hop(b * 0.5, 0) * 4), 190);
    if (b >= 0.8 && b < 3.8) g.bubble(thrice(T.welcome, b, 0.8), 330, 426, { size: 25, scale: pop(b, 0.8, 0.3), side: -1, max: 250 });
    g.bubble(T.ship, 150, 686, { size: 27, scale: pop(b, 4.4, 0.4) * (1 - seg(b, 6.2, 6.4)), side: 1, max: 200 });
    const counted = pop(b, 5, 0.4) * (1 - seg(b, 6.9, 7.1));
    if (counted > 0) {
      g.at(W / 2, 250, { scale: counted, rot: -0.03 }, () => {
        g.rr(-190, -48, 380, 96, 26, "#fff", INK, 5);
        g.text(T.count, 0, 3, 44, { max: 340 });
      });
      for (let i = 0; i < 6; i++) g.star(W / 2 + Math.cos(i * 1.05) * 216, 250 + Math.sin(i * 1.05) * 78, 10, GOLD, { scale: counted, rot: t * 2 + i });
    }
    // what it dreams of, on a cliff it has never left
    g.telop(T.dream, W / 2, 200, 44, { fill: "#fff", scale: slam(b, 7.2) * (1 - seg(b, 13.9, 14.2)), max: W - 40 });
    retort(g, T.cant, 150, 356, slam(b, 9) * (1 - seg(b, 11.8, 12)), { size: 32, wide: 270, rot: -0.05 });
    g.bubble(T.tell, 150, 686, { size: 24, scale: pop(b, 10.4, 0.4) * (1 - seg(b, 11.9, 12.1)), side: 1, max: 270 });
    if (b >= 12 && b < 16.6) g.bubble(thrice(T.again, b, 12), 330, 426, { size: 25, scale: pop(b, 12, 0.3), side: -1, max: 250 });
    retort(g, T.told, W / 2, 236, slam(b, 14.4), { size: 36, wide: 430, rot: 0.04 });
  },

  back(g, b, t, T) {
    room(g, t, { ajar: 1 - seg(b, 1.4, 2) });
    g.chip(HOME_AT, 26, 120, { size: 24 });
    const x = lerp(560, 300, ease.out(seg(b, 0.2, 1.2)));
    g.oval(x, 838, 70, 13, "rgba(90,58,44,0.16)", null, 0);
    g.image(b >= 5 ? "pet/proud" : "pet/happy", x, 735 - hop(b, 0) * (b < 4 ? 12 : 5), 210);
    if (b >= 1 && b < 4.2) g.bubble(thrice(T.back, b, 1, 0.5), 296, 618, { size: 26, scale: pop(b, 1, 0.3), side: -1, max: 250 });
    retort(g, T.caught, 158, 240, slam(b, 3) * (1 - seg(b, 4.2, 4.4)), { size: 34, wide: 290, rot: -0.05 });
    // what the trip gave
    g.chip(T.mood, W / 2 - 8, 496, { size: 23, fill: "#e2f5ea", align: "right", scale: pop(b, 4.6, 0.4) });
    g.chip(T.tummy, W / 2 + 8, 496, { size: 23, fill: "#fde6ec", scale: pop(b, 5, 0.4) });
    me(g, T, { look: 0.3, glad: b >= 1.2 && b < 3, wide: b >= 3 && b < 4.4 });
  },

  memory(g, b, t, T) {
    g.fill("#efe6fb");
    g.dots("rgba(255,255,255,0.55)", 44, 5, t * 16);
    g.telop(T.newMemory, W / 2, 76, 40, { fill: "#fff", scale: slam(b, 0.2) * (1 - seg(b, 9.8, 10.1)), max: W - 40 });
    // the pet, proud of what it wrote; it is off again before the other card lands
    g.image("pet/proud", 440, lerp(1100, 858, ease.back(seg(b, 1.2, 2))) - hop(b, 0) * 6 + ease.in(seg(b, 10, 10.8)) * 280, 170);
    // its memory of the day, as it goes into おもいで: the snapshot, the stars it gave, and its line, being written.
    // Then it is put aside, small, for the other memory of the same afternoon.
    const aside = ease.inOut(seg(b, 10, 10.7));
    g.at(lerp(W / 2, 128, aside), lerp(lerp(-700, 130, ease.back(seg(b, 0.5, 1.4))), 56, aside), { scale: lerp(1, 0.44, aside), rot: -0.05 * aside }, () =>
      memoryCard(g, {
        label: T.memory, name: T.spot, did: T.did, feel: T.feel, stars: EVENT.stars, shown: seg(b, 2.6, 6), starAt: (i) => pop(b, 1.8 + i * 0.14, 0.3),
        picture: () => {
          g.image("photo", 0, 24 + 159, 318);
          g.image("pet/happy", 0, 24 + 318 * (SPOT.stand[1] / 100) - 62, 124);
        },
      }));
    // mine: a room, and one star
    const mine = slam(b, 10.8);
    if (mine > 0) {
      g.at(300, 286, { scale: mine * 0.96, rot: 0.03 }, () =>
        memoryCard(g, {
          label: T.mine, name: T.myRoom, did: T.myDid, feel: T.myFeel, stars: 1, tall: 250, starAt: () => pop(b, 11.8, 0.3),
          picture: () => {
            g.rr(-212, 24, 424, 250, 0, "#fdf3df", null, 0);
            for (let y = 44; y < 220; y += 44) for (let x = (y / 44) % 2 ? -190 : -212; x < 220; x += 44) g.oval(x, y, 4, 4, "rgba(244,190,160,0.4)", null, 0);
            g.rr(-180, 54, 88, 98, 12, "#9fd3f5", INK, 4);
            g.line(-136, 54, -136, 152, INK, 3);
            g.line(-180, 103, -92, 103, INK, 3);
            g.rr(-216, 216, 432, 62, 0, "#f4cfa6", INK, 4);
            g.oval(64, 252, 124, 16, "#f9dbe4", INK, 3);
            signboard(g, 64, 262, T, 0.74);
          },
        }));
    }
    me(g, T, { rise: seg(b, 11.2, 12), look: -0.2, blink: frac(b / 2.3) > 0.9 });
  },

  again(g, b, t, T) {
    const leaving = ease.in(seg(b, 4, 5.2));
    room(g, t, { ajar: seg(b, 4.2, 4.8) });
    g.telop(T.second, W / 2, 110, 46, { fill: "#fff", scale: slam(b, 3), max: W - 40 });
    signboard(g, 176, 842, T, pop(b, 5.6, 0.4), b >= 5.6 ? Math.sin(t * 9) * 0.05 * (1 - seg(b, 5.6, 7)) : 0);
    if (b >= 5.6 && b < 6.2) g.puff(176, 842, 40, 1 - seg(b, 5.6, 6.2));
    if (leaving < 1) {
      const x = lerp(300, 620, leaving);
      g.oval(x, 838, 70, 13, "rgba(90,58,44,0.16)", null, 0);
      g.image("pet/excited", x, 735 - hop(b * (b >= 4 ? 2 : 1), 0) * 16, 210);
      g.bubble(T.next, 296, 610, { size: 28, scale: pop(b, 0.6, 0.4) * (1 - seg(b, 3.8, 4)), side: -1, max: 280 });
    }
    me(g, T, { look: b < 4 ? 0.2 : lerp(0.2, 1, leaving), wide: b >= 7, blink: b >= 8.6 && b < 8.9 });
    g.bubble(T.seeOff, W / 2 + 30, 800, { size: 25, scale: pop(b, 4.8, 0.4) * (1 - seg(b, 6.8, 7)), side: 1, max: 300 });
    retort(g, T.punch, W / 2, 400, slam(b, 7), { size: 58, wide: 470, rot: -0.04 });
  },

  end(g, b, t, T) {
    g.rays(W / 2, 420, { turn: t * 0.3, a: "#e3f6ea", b: "#c9edd8" });
    g.dots("rgba(255,255,255,0.4)", 44, 5, t * 20);
    g.chip(T.newApp, W / 2, 150, { size: 25, fill: BUTTER, align: "center", scale: pop(b, 1.5, 0.4) });
    g.telop(T.name, W / 2, 280, 96, { fill: PINK, scale: slam(b, 0.2), max: W - 60 });
    const url = pop(b, 0.8, 0.4);
    if (url > 0) {
      g.at(W / 2, 394, { scale: url }, () => {
        g.rr(-190, -34, 380, 68, 34, "#fff", INK, 4);
        g.text(T.url, 0, 2, 32, { max: 350 });
      });
    }
    g.at(W / 2, 480, { scale: pop(b, 1.2, 0.4) }, () => {
      g.rr(-236, -32, 472, 64, 18, "#2f3b52", INK, 4);
      g.text(T.free, 0, 2, 28, { fill: "#fff", max: 440 });
    });
    // places to go, in a row
    ["park", "windmill", "pyramid", "snowman", "owl"].forEach((id, i) => {
      const k = pop(b, 1.8 + i * 0.18, 0.4);
      if (k > 0) g.image(`lm/${id}`, 62 + i * 104, 596 - hop(b, i * 0.2) * 8, 100 * k);
    });
    g.mochi("lighthouse", "win", 392, lerp(1300, 936, ease.back(seg(b, 0.4, 1.4))), 290, { ...bob(b, 0, 0.06) });
    g.image("pet/happy", 150, lerp(1250, 830, ease.back(seg(b, 0.7, 1.7))) - hop(b, 0.5) * 10, 200);
  },
};

// ------------------------------------------------------------------ drawing

const cutAt = (t) => CUTS.find((c) => t < c.to) ?? CUTS[CUTS.length - 1];

function draw(g, t, lang = "ja") {
  const at = clamp(t, 0, DURATION - 1e-6);
  const c = cutAt(at);
  const b = (at - c.from) / BEAT;
  const T = TEXT[lang] ?? TEXT.ja;
  const ctx = g.c;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  CARDS[c.card](g, b, at, T, TEXT[lang] ? lang : "ja");
  if (c.n > 0 && c.card !== "walk") g.flash(0.55 * (1 - seg(b, 0, 0.3))); // a blink at every cut (the walk goes on from the map)
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.fillRect(0, H - 7, W, 7);
  ctx.fillStyle = "#4a9be8";
  ctx.fillRect(0, H - 7, W * clamp(at / DURATION), 7);
  ctx.restore();
}

// ------------------------------------------------------------------ sound

const stretch = BEAT / BAND_BEAT; // the band is written at 150 BPM; this runs at 144
const atTempo = (voices) => voices.map((v) => ({ ...v, t: v.t * stretch, d: v.d * stretch }));
// Its own tune, shared with no other video: "the outing hornpipe", a walking tune in D major whose four bars climb
// like a road out of town. It marches for the walk, thins to two lonely held notes in B minor while the room is
// empty (a wood block for the clock), turns into a sea waltz in G at the lighthouse (three beats a bar, on a thin
// reed), comes home in D, hurries when the pet is off again, and ends on a held D with a ship's horn under it.
const MELODY = ["D4", "E4", "F#4", "G4", "A4", "B4", "C#5", "D5", "E5", "F#5", "G5", "A5"]; // 0…9, a, b
const WALTZ = ["G4", "A4", "B4", "C5", "D5", "E5", "F#5", "G5", "A5", "B5"];
const MOTIF = ["0-2-4-7-", "5-4-2-4_", "5-7-9-7-", "8_7_4___"];
const lastChord = (beats, tones, v = 0.16) => tones.map((name) => ({ w: "soft", f: note(name), t: beats * BAND_BEAT, d: BAND_BEAT * 1.6, v, env: "soft" }));
const horn = (beats) => shifted(tone("tri", note("D2"), note("D2"), BAND_BEAT * 1.5, 0.3, { env: "soft" }), beats);
const CARD_MUSIC = {
  hook: (beats) => band(beats, { chords: ["D", "G"], drums: "k.c.k.cc", bassStyle: "octave", bass: 0.42, arp: 0.08, arpStyle: "pluck", scale: MELODY, melody: ["7-7-9-b-", "a_9_7___"], wave: "p25", lead: 0.22 }),
  pick: (beats) => band(beats, { chords: ["D", "Bm", "G", "A7"], drums: "k.hsk.hs", bassStyle: "octave", bass: 0.42, arp: 0.07, scale: MELODY, melody: MOTIF, wave: "p25", lead: 0.22 }),
  reviews: (beats) => band(beats, { chords: ["Em", "A7", "D"], drums: "c..c.c..", bassStyle: "walk", bass: 0.36, arp: 0.09, arpStyle: "pluck", scale: MELODY, melody: ["1-4-2-5-", "4-6-5-8-", "7___9___"], wave: "tri", lead: 0.24 }),
  go: (beats) => band(beats, { chords: ["A7"], drums: "kkhskkss", bassStyle: "octave", bass: 0.45, arp: 0.08, scale: MELODY, melody: ["4-5-6-8-"], wave: "p25", lead: 0.22 }),
  walk: (beats) => band(beats, { chords: ["G", "A7"], drums: "k.s.k.ss", bass: 0.45, arp: 0.09, arpStyle: "strum", scale: MELODY, melody: ["4-5-7-5-", "7-8-9___"], wave: "p50", lead: 0.2 }),
  wait: (beats) => band(beats, { chords: ["Bm", "G"], drums: "c...c...", bassStyle: "root", bass: 0.32, arp: 0.09, arpStyle: "pad", scale: MELODY, melody: ["9___7___", "5___4___"], wave: "soft", lead: 0.22 }),
  there: (beats) => band(beats, { chords: ["G", "Em", "C", "D7", "G", "D7"], meter: 6, drums: "k.h.h.", bassStyle: "root", bass: 0.4, arp: 0.1, arpStyle: "waltz", scale: WALTZ, melody: ["0_2_4_", "4_2_1_", "3_5_7_", "6___4_", "7_5_4_", "2___0_"], wave: "p12", lead: 0.22 }),
  back: (beats) => band(beats, { chords: ["D", "G", "A7", "D"], drums: "k.hsk.hs", bassStyle: "octave", bass: 0.42, arp: 0.1, arpStyle: "strum", scale: MELODY, melody: ["0-2-4-7-", "9_8_7___", "5-7-9-b-", "a_9_7___"], wave: "p50", lead: 0.22 }),
  memory: (beats) => band(beats, { chords: ["D", "G", "A7", "Bm"], drums: "........", bassStyle: "root", bass: 0.3, arp: 0.11, arpStyle: "pluck", scale: MELODY, melody: ["7_4_2_0_", "5_7_9___", "8_6_4___", "2_______"], wave: "soft", lead: 0.26 }),
  again: (beats) => band(beats, { chords: ["Bm", "A7", "G", "A7"], drums: "kkhskkhs", bassStyle: "octave", bass: 0.45, arp: 0.08, scale: MELODY, melody: ["4-4-5-7-", "6-4-2___", "3-5-7-5-", "6_8_9___"], wave: "p25", lead: 0.22 }),
  end: (beats) => [...band(beats - 1, { chords: ["G", "A7"], drums: "k.c.k.cc", bassStyle: "octave", bass: 0.42, arp: 0.08, arpStyle: "pluck", scale: MELODY, melody: ["5-7-9-7-", "8_6_7___"], wave: "p25", lead: 0.22 }), ...lastChord(beats - 1, ["D3", "F#3", "A3", "D4"]), ...horn(beats - 1)],
};
const said = (str, pitch = note("A4"), step = 0.06) => ({ say: str, pitch, step });
const LOW = note("C4"); // the one at home says its retorts low and flat
const TOWER = note("D4"); // and the lighthouse speaks slowly, from high up
const NEWS = note("F#3"); // Cuckoo reads its review as it reads the news
const CARD_CUES = {
  hook: (T) => [[0.2, "bighit", 0.7], [1, "bighit", 0.7], [1.1, said(T.hookBig, LOW), 0.5], [1.6, "steps", 0.5], [2.8, "bighit", 0.5], [2.9, said(T.hookSub, LOW), 0.45]],
  pick: (T) => [[0.2, "open", 0.5], [0.4, "bighit", 0.5], [1.6, "swish", 0.4], [4.6, "select", 0.6], [4.8, "pon", 0.6], [5.4, "swish", 0.4], [6.9, said(T.want), 0.5], [8, "bighit", 0.6], [8.1, said(T.far, LOW), 0.45], [9.6, "bighit", 0.6], [9.7, said(T.near, LOW), 0.45]],
  reviews: (T) => [[0.1, "swish", 0.4], [0.8, "pon", 0.45], [2.4, "pon", 0.45], [4, "pon", 0.5], [4.2, said(T.critic, NEWS, 0.035), 0.4], [6.2, said(T.bargain), 0.5], [7.8, "bighit", 0.6], [7.9, said(T.notBargain, LOW), 0.45]],
  go: () => [[10.9 - GO_FROM, "select", 0.6], [11.3 - GO_FROM, "go", 0.5], [12.4 - GO_FROM, "star", 0.4]],
  walk: (T) => [[0.5, said(T.bye), 0.5], [0.4, "steps", 0.5], [2, "steps", 0.4], [3, "bighit", 0.6], [3.1, said(T.noLook, LOW), 0.45], [4.4, "steps", 0.35]],
  wait: (T) => [[0.3, "thud", 0.5], [0.6, "bighit", 0.5], ...[0, 1, 2, 3, 4].map((i) => [1.5 + i * 1.5, "count", 0.22]), [3.4, "bighit", 0.6], [3.5, said(T.stare, LOW), 0.45], [6.2, "bighit", 0.8], [6.3, said(T.stareLong, LOW), 0.5]],
  there: (T) => [...[0, 1, 2].map((i) => [0.8 + i * 0.6, said(T.welcome, TOWER), 0.42]), [0.8, "hello", 0.4], [4.4, said(T.ship), 0.5], [5, "count", 0.5], [5.1, "star", 0.5], [7.2, "bighit", 0.5], [9, "bighit", 0.6], [9.1, said(T.cant, LOW), 0.45], [10.4, said(T.tell), 0.45], ...[0, 1, 2].map((i) => [12 + i * 0.6, said(T.again, TOWER), 0.42]), [14.4, "bighit", 0.7], [14.5, said(T.told, LOW), 0.45]],
  back: (T) => [[0.2, "knock", 0.5], ...[0, 1, 2].map((i) => [1 + i * 0.5, said(T.back), 0.45]), [3, "bighit", 0.6], [3.1, said(T.caught, LOW), 0.5], [4.6, "good", 0.5], [5, "pat", 0.4]],
  memory: (T) => [[0.2, "bighit", 0.5], [0.5, "swish", 0.45], [1.3, "pon", 0.5], [1.8, "star", 0.5], [2.6, said(T.feel, note("A4"), 0.028), 0.36], [10, "swish", 0.4], [10.8, "bighit", 0.7], [10.9, said(`${T.myDid} ${T.myFeel}`, LOW), 0.45], [11.8, "count", 0.5]],
  again: (T) => [[0.6, said(T.next), 0.5], [0.6, "good", 0.4], [3, "bighit", 0.5], [4, "steps", 0.6], [4.8, said(T.seeOff, LOW), 0.45], [5.6, "thud", 0.6], [7, "bighit", 0.9], [7.1, said(T.punch, LOW), 0.55]],
  end: () => [[0.2, "bighit", 0.6], [0.8, "pon", 0.5], [1.5, "hello", 0.5]],
};

/** The whole soundtrack as mono samples in [-1, 1]. */
function soundtrack(lang = "ja", rate = 44100) {
  const T = TEXT[lang] ?? TEXT.ja;
  const out = new Float32Array(Math.round(DURATION * rate));
  const mix = (samples, at, gain) => {
    const start = Math.round(at * rate);
    for (let i = 0; i < samples.length && start + i < out.length; i++) if (start + i >= 0) out[start + i] += samples[i] * gain;
  };
  for (const c of CUTS) {
    mix(synth(atTempo(CARD_MUSIC[c.card](c.beats)), rate), c.from, 0.8);
    for (const [when, what, volume] of CARD_CUES[c.card](T)) {
      const at = c.from + when * BEAT;
      if (typeof what === "string") mix(renderSfx(what, rate), at, volume);
      else mix(synth(speech(what.say.replace(/\n/g, " "), { pitch: what.pitch, step: what.step }), rate), at, volume);
    }
  }
  const end = Math.round(0.6 * rate);
  for (let i = 0; i < end; i++) out[out.length - 1 - i] *= i / end;
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * 1.05) * 0.95;
  return out;
}

// ------------------------------------------------------------------ the show

const IMAGES = {
  ...Object.fromEntries(["happy", "excited", "curious", "proud"].map((mood) => [`pet/${mood}`, `assets/${mood}.png`])),
  world: "assets/map/world.svg",
  photo: SPOT.photo.slice(1),
  ...Object.fromEntries(PLACES.map((place) => [`lm/${place.id}`, `assets/map/lm/${place.id}.svg`])),
  ...Object.fromEntries(PLACES.filter((place) => place.friend).map((place) => [`${place.friend}/idle`, `fighters/${place.friend}/idle.webp`])),
  "lighthouse/win": "fighters/lighthouse/win.webp",
  ...Object.fromEntries(REVIEWS.map((review) => [`${review.by}/idle`, `fighters/${review.by}/idle.webp`])),
};
const tidy = (seconds) => Math.round(seconds * 1000) / 1000;

export const show = {
  id: "map-promo",
  host: "lighthouse",
  langs: Object.keys(TEXT),
  fps: 30,
  beat: BEAT,
  bpm: BPM,
  duration: tidy(DURATION),
  feature: tidy(CUTS.at(-1).from),
  scenes: CUTS.map((c) => ({ id: c.id, from: tidy(c.from), to: tidy(c.to) })),
  images: IMAGES,
  sprites: "fighters/sprites.json",
  text: TEXT,
  draw,
  soundtrack,
};
