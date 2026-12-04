// The rules of もちもちファイト (a one-on-one play-fight between two little mochi), with no drawing.
// Two fighters on a flat floor: walk, jump, crouch, guard by holding away, a quick pat, a longer kick, a sweep,
// two special moves and one super move each. Ten fighters, each a pet that evolved from one photo, each with
// its own moves and a country it comes from. The page draws this world; the tests (and the pet, who operates the rival) play it through
// the same inputs a player has: { x: -1|0|1, y: -1 (up) | 0 | 1 (down), p, k, s, u } held down or not.

export const ARENA = Object.freeze({ w: 360, wall: 24, sky: 230, time: 40, toWin: 2, rounds: 3 });
export const BODY = Object.freeze({ half: 25, tall: 68, low: 40 });
const STEP = 1 / 60;
const GRAVITY = 1500;
const BUTTONS = ["p", "k", "s", "u"];
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const N = (ja, en) => ({ ja, en });

// ------------------------------------------------------------------ the moves every fighter has

// reach: how far in front the hit lands; lo–hi: its height above the fighter's feet; lunge: the step forward.
const NORMALS = {
  p: { kind: "strike", startup: 0.07, active: 0.08, recover: 0.12, reach: 50, lo: 24, hi: 60, dmg: 5, stun: 0.26, push: 55, lunge: 16 },
  k: { kind: "strike", startup: 0.13, active: 0.1, recover: 0.22, reach: 68, lo: 12, hi: 52, dmg: 9, stun: 0.3, push: 120, lunge: 22 },
  sweep: { kind: "strike", startup: 0.15, active: 0.1, recover: 0.3, reach: 72, lo: 0, hi: 22, dmg: 8, launch: true, push: 90, lunge: 12, low: true },
  air: { kind: "strike", startup: 0.06, active: 9, recover: 0, reach: 46, lo: -12, hi: 44, dmg: 8, stun: 0.32, push: 90, lunge: 0, air: true },
};

// ------------------------------------------------------------------ the ten fighters
//
// s: special (the special button), d: second special (down + special), u: super (needs a full gauge).
// Four kinds of move:
//   shot  — throws things: `shots`, `volley` times, `every` seconds apart.
//   dash  — the fighter itself is the attack: it moves at vx (and leaps at vy) and hits `hits` times.
//   self  — something for itself: heal, wind (the next move is stronger), shield, float.
// `ai` tells the pet when a move is worth using: at what distance, and for what.
// country.map is where the country is on the world map of the select screen (public/fighters/world.webp),
// as fractions of its width and height.

export const KITS = Object.freeze([
  {
    id: "mochi", country: { code: "jp", map: [0.9375, 0.404], flag: "🇯🇵", name: N("にほん", "Japan") }, name: N("しろもち", "Plain Mochi"), style: N("おもちつきの くに。なんでも できる", "From the land of mochi pounding: a steady all-rounder"),
    walk: 105, jump: 520, power: 0.97, tough: 1.02, color: "#f59bb0",
    s: { name: N("もちなげ", "Mochi Toss"), kind: "shot", startup: 0.2, recover: 0.24, shots: [{ look: "blob", r: 11, from: [26, 36], vx: 250, dmg: 7, stun: 0.3, push: 70, slow: 1.4, life: 1.6 }], ai: { use: "far", range: [90, 330] } },
    d: { name: N("ぺったんプレス", "Pounder Press"), kind: "dash", startup: 0.14, vx: 135, vy: 440, g: 1, untilLand: true, around: true, reach: 26, lo: -10, hi: 40, dmg: 9, stun: 0.3, push: 90, land: { look: "shock", box: [100, 22], dmg: 6, launch: true, life: 0.12 }, recover: 0.26, ai: { use: "poke", range: [45, 135] } },
    u: { name: N("つきたてラッシュ", "Fresh-Pounded Rush"), kind: "dash", startup: 0.3, vx: 300, time: 0.6, ground: true, reach: 48, lo: 0, hi: 60, hits: 6, gap: 0.09, dmg: 4, stun: 0.3, push: 20, finish: { dmg: 9, launch: true }, recover: 0.3, ai: { range: [30, 150] } },
  },
  {
    id: "rocket", country: { code: "us", map: [0.182, 0.352], flag: "🇺🇸", name: N("アメリカ", "USA") }, name: N("ロケットもち", "Rocket Mochi"), style: N("うちゅうを めざす とっしんがた", "Bound for space: fast, all rush"),
    walk: 128, jump: 540, power: 1, tough: 1, color: "#ff9d5c",
    s: { name: N("ロケットずつき", "Rocket Headbutt"), kind: "dash", startup: 0.16, vx: 430, time: 0.32, g: 0, reach: 34, lo: 14, hi: 56, dmg: 10, launch: true, recover: 0.22, ai: { use: "poke", range: [60, 190] } },
    d: { name: N("うちあげ", "Lift-Off"), kind: "dash", startup: 0.08, invuln: 0.16, vx: 70, vy: 580, g: 1, time: 0.36, around: true, reach: 30, lo: 0, hi: 70, hits: 2, gap: 0.12, dmg: 6, launch: true, recover: 0.2, ai: { use: "anti", range: [0, 70] } },
    u: { name: N("スリー・ツー・ワン！", "Three, Two, One!"), kind: "dash", startup: 0.55, vx: 640, time: 0.5, g: 0, reach: 40, lo: 4, hi: 60, hits: 4, gap: 0.08, dmg: 6, stun: 0.3, push: 30, finish: { dmg: 8, launch: true }, recover: 0.35, ai: { range: [50, 300] } },
  },
  {
    id: "peacock", country: { code: "in", map: [0.736, 0.534], flag: "🇮🇳", name: N("インド", "India") }, name: N("くじゃくもち", "Peacock Mochi"), style: N("はねを ひろげて とおくから", "Spreads its feathers and fights from afar"),
    walk: 96, jump: 550, power: 0.97, tough: 1, color: "#2bb39a",
    s: { name: N("ふわりのはね", "Drifting Feather"), kind: "shot", startup: 0.22, recover: 0.2, shots: [{ look: "feather", r: 16, from: [28, 34], vx: 105, dmg: 8, stun: 0.34, push: 60, life: 3.2 }], ai: { use: "far", range: [70, 330] } },
    d: { name: N("はねおうぎガード", "Feather Fan Guard"), kind: "self", startup: 0.18, shield: 2.4, recover: 0.12, ai: { use: "self", range: [60, 330] } },
    u: { name: N("モンスーンのあめ", "Monsoon Rain"), kind: "shot", startup: 0.4, recover: 0.3, volley: 9, every: 0.11, shots: [{ look: "rain", r: 10, sky: true, at: "foe", spread: 70, vx: 0, vy: -320, dmg: 5, stun: 0.3, push: 20, life: 1.2 }], ai: { range: [0, 330] } },
  },
  {
    id: "pizza", country: { code: "it", map: [0.521, 0.365], flag: "🇮🇹", name: N("イタリア", "Italy") }, name: N("ピザもち", "Pizza Mochi"), style: N("かまどそだちの パワーがた", "Raised by the oven: heavy and strong"),
    walk: 88, jump: 500, power: 1.04, tough: 0.96, color: "#d9b77a",
    s: { name: N("ピザまわし", "Spinning Pizza"), kind: "shot", startup: 0.24, recover: 0.26, shots: [{ look: "pizza", r: 12, from: [26, 40], vx: 290, back: 0.5, hits: 2, gap: 0.35, dmg: 6, stun: 0.28, push: 50, life: 1.25 }], ai: { use: "far", range: [80, 220] } },
    d: { name: N("めんぼうスイング", "Rolling-Pin Swing"), kind: "dash", startup: 0.2, vx: 60, time: 0.2, ground: true, around: true, reach: 74, lo: 0, hi: 30, dmg: 10, launch: true, recover: 0.42, ai: { use: "poke", range: [0, 80] } },
    u: { name: N("かまどのほのお", "Oven Blaze"), kind: "shot", startup: 0.5, recover: 0.4, shots: [{ look: "flame", box: [46, 44], from: [30, 0], vx: 270, dmg: 15, launch: true, life: 1.5, strong: true }, { look: "flame", box: [46, 44], from: [-30, 0], vx: -270, dmg: 15, launch: true, life: 1.5, strong: true }], ai: { range: [0, 220] } },
  },
  {
    id: "carnival", country: { code: "br", map: [0.326, 0.69], flag: "🇧🇷", name: N("ブラジル", "Brazil") }, name: N("カーニバルもち", "Carnival Mochi"), style: N("おどって はずむ トリックがた", "Dances and bounces: tricky"),
    walk: 110, jump: 530, power: 1, tough: 1.06, color: "#8fd3f4",
    s: { name: N("はずむシュート", "Bouncing Shot"), kind: "shot", startup: 0.2, recover: 0.24, shots: [{ look: "soccer", r: 9, from: [22, 62], vx: 300, vy: -210, bounces: 3, mirror: true, dmg: 6, stun: 0.28, push: 60, life: 1.5 }], ai: { use: "far", range: [70, 330] } },
    d: { name: N("サンバスピン", "Samba Spin"), kind: "dash", startup: 0.12, vx: 150, time: 0.5, ground: true, around: true, reach: 42, lo: 4, hi: 58, hits: 4, gap: 0.11, dmg: 3, stun: 0.26, push: 25, finish: { dmg: 5, launch: true }, recover: 0.3, ai: { use: "poke", range: [0, 110] } },
    u: { name: N("カーニバル・フィーバー", "Carnival Fever"), kind: "shot", startup: 0.4, recover: 0.3, volley: 7, every: 0.1, fan: [330, 200, 90, -120, 260, -240, 150], shots: [{ look: "confetti", r: 8, from: [0, 110], vx: 0, vy: -300, bounces: 4, mirror: true, dmg: 5, stun: 0.3, push: 30, life: 1.7 }], ai: { range: [0, 330] } },
  },
  {
    id: "panda", country: { code: "cn", map: [0.827, 0.404], flag: "🇨🇳", name: N("ちゅうごく", "China") }, name: N("パンダもち", "Panda Mochi"), style: N("がんじょう。ささを たべて かいふく", "Sturdy, and it snacks on bamboo to heal"),
    walk: 92, jump: 500, power: 1.04, tough: 0.9, color: "#f5c453",
    s: { name: N("にくまんなげ", "Steamed Bun Toss"), kind: "shot", startup: 0.2, recover: 0.24, shots: [{ look: "bun", r: 10, from: [20, 54], vx: 175, vy: 330, g: 0.8, bounces: 2, dmg: 8, stun: 0.3, push: 60, life: 2.6 }], ai: { use: "far", range: [80, 330] } },
    d: { name: N("ささのはタイム", "Bamboo Snack"), kind: "self", startup: 0.2, time: 0.9, heal: 7, recover: 0.2, ai: { use: "heal", range: [140, 330] } },
    u: { name: N("のびのびたけのこ", "Rising Bamboo"), kind: "shot", startup: 0.3, recover: 0.5, shots: [{ look: "bamboo", box: [62, 210], at: "foe", wait: 0.55, vx: 0, dmg: 17, launch: true, life: 0.3, strong: true }], ai: { range: [0, 330] } },
  },
  {
    id: "cuckoo", country: { code: "de", map: [0.501, 0.273], flag: "🇩🇪", name: N("ドイツ", "Germany") }, name: N("はとどけいもち", "Cuckoo Mochi"), style: N("ねじを まくと パワーアップ", "A cuckoo clock: winds itself up for power"),
    walk: 102, jump: 500, power: 1.12, tough: 0.9, color: "#e2574c",
    s: { name: N("はとパンチ", "Cuckoo Punch"), kind: "dash", startup: 0.17, vx: 0, time: 0.2, ground: true, reach: 122, lo: 22, hi: 50, dmg: 9, stun: 0.3, push: 170, recover: 0.3, spring: true, ai: { use: "poke", range: [50, 125] } },
    d: { name: N("ねじまき", "Wind Up"), kind: "self", startup: 0.26, wind: true, recover: 0.16, ai: { use: "wind", range: [130, 330] } },
    u: { name: N("はとどけいラッシュ", "Cuckoo Clock Flurry"), kind: "dash", startup: 0.3, vx: 130, time: 0.9, ground: true, reach: 100, lo: 14, hi: 56, hits: 7, gap: 0.11, dmg: 3, stun: 0.3, push: 15, finish: { dmg: 8, launch: true }, recover: 0.36, spring: true, ai: { range: [30, 140] } },
  },
  {
    id: "pinata", country: { code: "mx", map: [0.153, 0.495], flag: "🇲🇽", name: N("メキシコ", "Mexico") }, name: N("ピニャータもち", "Piñata Mochi"), style: N("からくて あまい。あしもとを せめる", "Spicy and sweet: goes for the feet"),
    walk: 104, jump: 510, power: 1.06, tough: 0.97, color: "#c9772f",
    s: { name: N("サルサだま", "Salsa Ball"), kind: "shot", startup: 0.2, recover: 0.24, shots: [{ look: "pepper", r: 11, from: [20, 56], vx: 190, vy: 390, g: 1, dmg: 8, stun: 0.3, push: 60, life: 2, leaves: { look: "salsa", box: [46, 18], hits: 3, gap: 0.45, dmg: 3, stun: 0.2, push: 20, life: 1.5 } }], ai: { use: "far", range: [100, 175] } },
    d: { name: N("マラカスすべり", "Maraca Slide"), kind: "dash", startup: 0.12, vx: 330, time: 0.34, ground: true, low: true, reach: 40, lo: 0, hi: 22, dmg: 8, launch: true, recover: 0.22, ai: { use: "poke", range: [50, 160] } },
    u: { name: N("フィエスタ！", "Fiesta!"), kind: "shot", startup: 0.36, recover: 0.3, volley: 8, every: 0.1, fan: [110, 280, 170, 340, 140, 230, 310, 200], shots: [{ look: "candy", r: 11, from: [14, 60], vx: 0, vy: 420, g: 1, dmg: 5, stun: 0.3, push: 30, life: 2 }], ai: { range: [70, 330] } },
  },
  {
    id: "pyramid", country: { code: "eg", map: [0.579, 0.469], flag: "🇪🇬", name: N("エジプト", "Egypt") }, name: N("ピラミッドもち", "Pyramid Mochi"), style: N("すなの かぜで おしかえす", "Pushes you back with desert wind"),
    walk: 108, jump: 520, power: 1, tough: 1, color: "#62b6e8",
    s: { name: N("すなかぜ", "Sand Gust"), kind: "shot", startup: 0.14, recover: 0.2, shots: [{ look: "sand", r: 7, from: [26, 44], vx: 430, dmg: 4, stun: 0.2, push: 200, life: 1 }], ai: { use: "far", range: [60, 330] } },
    d: { name: N("すなやまダイブ", "Dune Dive"), kind: "dash", startup: 0.14, vx: 200, vy: 470, g: 1, untilLand: true, around: true, reach: 28, lo: -10, hi: 40, dmg: 9, stun: 0.3, push: 90, land: { look: "dust", box: [88, 26], dmg: 5, launch: true, life: 0.12 }, recover: 0.28, ai: { use: "poke", range: [80, 190] } },
    u: { name: N("おおすなあらし", "Great Sandstorm"), kind: "shot", startup: 0.45, recover: 0.4, shots: [{ look: "storm", box: [54, 66], from: [34, 0], vx: 250, dmg: 17, launch: true, life: 1.7, strong: true }], ai: { range: [40, 300] } },
  },
  {
    id: "balloon", country: { code: "tr", map: [0.6, 0.37], flag: "🇹🇷", name: N("トルコ", "Turkey") }, name: N("ききゅうもち", "Balloon Mochi"), style: N("そらに うかんで うえから", "Floats up and comes from above"),
    walk: 98, jump: 560, power: 1, tough: 0.98, color: "#ef8354",
    s: { name: N("すなぶくろ", "Sandbag"), kind: "shot", startup: 0.2, recover: 0.26, shots: [{ look: "bag", r: 12, sky: true, at: "foe", near: [60, 180], vx: 0, vy: -90, g: 1, dmg: 10, stun: 0.32, push: 50, life: 1.4 }], ai: { use: "far", range: [60, 190] } },
    d: { name: N("ふわりじょうしょう", "Float Up"), kind: "self", startup: 0.1, float: { vy: 430, time: 1.3 }, recover: 0, ai: { use: "float", range: [60, 200] } },
    u: { name: N("ねっぷうバースト", "Hot-Air Burst"), kind: "dash", startup: 0.25, invuln: 0.3, vx: 50, vy: 640, g: 1, time: 0.5, around: true, reach: 46, lo: -6, hi: 76, hits: 5, gap: 0.09, dmg: 4, stun: 0.3, push: 10, finish: { dmg: 8, launch: true }, recover: 0.2, after: { float: 0.9 }, ai: { range: [0, 70] } },
  },
]);

const KIT = Object.fromEntries(KITS.map((kit) => [kit.id, kit]));
export const FIGHTERS = Object.freeze(KITS.map((kit) => kit.id));
export const kitOf = (id) => KIT[id] ?? KITS[0];
const moveOf = (kit, key) => NORMALS[key] ?? kit[key];

// ------------------------------------------------------------------ the world

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const blank = () => ({ x: 0, y: 0, p: false, k: false, s: false, u: false });

function stand(f) {
  Object.assign(f, {
    x: f.side ? ARENA.w - 104 : 104, y: 0, vx: 0, vy: 0, facing: f.side ? -1 : 1, hp: 100,
    state: "idle", t: 0, crouch: false, key: null, move: null, mt: 0, hitCount: 0, nextHit: 0, connected: false, fired: 0, done: null,
    boost: 1, inv: 0, slow: 0, shield: 0, bump: 0, floaty: 0, wound: false, soaks: 0, combo: 0, air: false, spent: false,
    held: blank(), was: blank(), buf: { p: 0, k: 0, s: 0, u: 0 },
  });
  return f;
}

/** A new match between two fighters (ids from FIGHTERS): the first is the player's, the second the pet's. */
export function createWorld({ fighters = ["mochi", "rocket"], seed = 1 } = {}) {
  return {
    time: 0, acc: 0, round: 1, timer: ARENA.time, phase: "ready", t: 1.3, wins: [0, 0], winner: null, roundWinner: null, over: false,
    fighters: fighters.map((id, side) => stand({ kit: kitOf(id).id, side, gauge: 0 })),
    shots: [], random: rng(seed),
  };
}

/** Where a fighter can be hit: a box from its feet up. */
export const hurtbox = (f) => ({ x0: f.x - BODY.half, x1: f.x + BODY.half, y0: f.y, y1: f.y + (f.crouch ? BODY.low : BODY.tall) });

/** The box a fighter's current move hits right now, or null. */
export function hitbox(f) {
  const m = f.move;
  if (f.state !== "attack" || !m || m.kind === "shot" || m.kind === "self") return null;
  const since = f.mt - m.startup;
  if (since < 0) return null;
  if (m.kind === "strike" && since >= m.active) return null;
  if (m.kind === "dash" && (m.untilLand ? f.done !== null : since >= m.time)) return null;
  // A spring-loaded arm reaches further the longer it has been out.
  const reach = m.spring && m.vx === 0 ? m.reach * clamp(since / (m.time * 0.6), 0.3, 1) : m.reach;
  const x0 = m.around ? f.x - reach : f.x - f.facing * 8;
  const x1 = m.around ? f.x + reach : f.x + f.facing * reach;
  return { x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: f.y + m.lo, y1: f.y + m.hi };
}

const overlap = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

const shotBox = (s) => (s.box ? { x0: s.x - s.box[0] / 2, x1: s.x + s.box[0] / 2, y0: s.y, y1: s.y + s.box[1] } : { x0: s.x - s.r, x1: s.x + s.r, y0: s.y - s.r, y1: s.y + s.r });

function idle(f) {
  f.state = "idle";
  f.move = null;
  f.key = null;
  f.vx = 0;
  f.combo = 0;
}

// ------------------------------------------------------------------ hitting

/** `by` hits the other fighter with `spec` at a point. Returns "hit", "guard", or null (it could not be hit). */
function hit(world, by, spec, at, events) {
  const a = world.fighters[by];
  const d = world.fighters[1 - by];
  if (world.phase !== "fight" || d.inv > 0 || ["fall", "down", "rise", "ko", "win", "sulk"].includes(d.state)) return null;
  const away = Math.sign(d.x - a.x) || a.facing;
  const power = spec.dmg * kitOf(a.kit).power * (spec.boost ?? 1);
  // Guarding: on the ground, free to act, and holding away from the rival (and it keeps guarding a string of hits).
  if (d.y <= 0 && (d.state === "guard" || (d.state === "idle" && d.held.x === away))) {
    d.hp = Math.max(1, d.hp - power * (spec.chip ?? 0));
    d.state = "guard";
    d.t = 0.16 + (spec.stun ?? 0.3) * 0.4;
    d.vx = away * (spec.push ?? 60) * 1.1;
    d.crouch = false;
    a.gauge = Math.min(100, a.gauge + power * 0.3);
    d.gauge = Math.min(100, d.gauge + power * 0.4);
    events.push({ type: "guard", who: 1 - by, x: at.x, y: at.y });
    return "guard";
  }
  const dmg = power * Math.max(0.45, 1 - 0.12 * d.combo) * kitOf(d.kit).tough;
  d.hp = Math.max(0, d.hp - dmg);
  d.combo += 1;
  a.gauge = Math.min(100, a.gauge + power * 0.9);
  d.gauge = Math.min(100, d.gauge + power * 0.7);
  Object.assign(d, { move: null, key: null, crouch: false, floaty: 0, shield: 0, spent: false, air: false });
  if (spec.slow) d.slow = spec.slow;
  const ko = d.hp <= 0;
  if (ko || spec.launch || d.y > 0) {
    d.state = ko ? "ko" : "fall";
    d.vy = ko || spec.launch ? 340 : 230;
    d.vx = away * (ko ? 170 : spec.launch ? 150 : 110);
    d.y = Math.max(d.y, 0.01);
  } else {
    d.state = "hurt";
    d.t = spec.stun ?? 0.28;
    d.vx = away * (spec.push ?? 60);
  }
  events.push({ type: "hit", who: 1 - by, x: at.x, y: at.y, dmg, heavy: Boolean(ko || spec.launch || power >= 9), ko });
  return "hit";
}

function strike(world, i, events) {
  const f = world.fighters[i];
  const foe = world.fighters[1 - i];
  const m = f.move;
  const box = hitbox(f);
  if (!box || !overlap(box, hurtbox(foe))) return;
  const count = m.hits ?? 1;
  const since = f.mt - m.startup;
  if (f.hitCount >= count || since < f.nextHit) return;
  const last = f.hitCount === count - 1;
  const spec = { ...m, ...(last ? m.finish : null), boost: f.boost, chip: m.kind === "strike" ? 0 : 0.25, launch: last ? (m.finish?.launch ?? m.launch) : count > 1 ? false : m.launch };
  const at = { x: clamp(foe.x - f.facing * 10, box.x0, box.x1), y: clamp(foe.y + 38, box.y0, box.y1) };
  const result = hit(world, i, spec, at, events);
  if (!result) return;
  f.hitCount += 1;
  f.nextHit = since + (m.gap ?? 0.1);
  f.connected = true;
}

// ------------------------------------------------------------------ what a fighter does

function wanted(f) {
  const down = f.held.y > 0;
  if (f.buf.u > 0 && f.gauge >= 100) return "u";
  if (f.buf.s > 0) return down ? "d" : "s";
  if (f.buf.k > 0) return down ? "sweep" : "k";
  if (f.buf.p > 0) return "p";
  return null;
}

const CANCELS = { p: ["k", "sweep", "s", "d", "u"], k: ["s", "d", "u"], sweep: ["u"] };

function begin(world, i, key, events) {
  const f = world.fighters[i];
  const kit = kitOf(f.kit);
  const m = moveOf(kit, key);
  Object.assign(f, { state: "attack", key, move: m, mt: 0, hitCount: 0, nextHit: 0, connected: false, fired: 0, done: null, boost: 1, crouch: Boolean(m.low) });
  f.buf = { p: 0, k: 0, s: 0, u: 0 };
  if (m.kind === "strike") {
    events.push({ type: "swing", who: i, key });
    return;
  }
  if (f.wound && m.kind !== "self") {
    f.boost = 1.6;
    f.wound = false;
  }
  if (m.invuln) f.inv = Math.max(f.inv, m.startup + m.invuln);
  if (key === "u") {
    f.gauge = 0;
    f.inv = Math.max(f.inv, m.startup + 0.1);
    events.push({ type: "super", who: i, name: m.name });
  } else {
    f.gauge = Math.min(100, f.gauge + 5);
    events.push({ type: "special", who: i, key, name: m.name });
  }
}

function spawn(world, i, m, nth, events) {
  const f = world.fighters[i];
  const foe = world.fighters[1 - i];
  for (const spec of m.shots) {
    const s = {
      owner: i, look: spec.look, r: spec.r ?? 0, box: spec.box ?? null, t: 0, cool: 0, turned: false,
      vx: (m.fan ? m.fan[nth % m.fan.length] : spec.vx) * f.facing, vy: spec.vy ?? 0, g: (spec.g ?? 0) * GRAVITY,
      dmg: spec.dmg, stun: spec.stun, push: spec.push, launch: spec.launch, slow: spec.slow, boost: f.boost, chip: 0.25,
      hits: spec.hits ?? 1, gap: spec.gap ?? 0.3, life: spec.life, wait: spec.wait ?? 0, bounces: spec.bounces ?? 0,
      mirror: spec.mirror, back: spec.back, strong: Boolean(spec.strong), leaves: spec.leaves ?? null,
    };
    if (spec.at === "foe") {
      const gap = Math.abs(foe.x - f.x);
      const far = spec.near ? clamp(gap, spec.near[0], spec.near[1]) : gap;
      s.x = f.x + (Math.sign(foe.x - f.x) || f.facing) * far + (spec.spread ?? 0) * (world.random() * 2 - 1);
    } else {
      s.x = f.x + f.facing * (spec.from?.[0] ?? 0);
    }
    s.x = clamp(s.x, 8, ARENA.w - 8);
    s.y = spec.sky ? ARENA.sky : f.y + (spec.from?.[1] ?? 0);
    world.shots.push(s);
    events.push({ type: "shot", who: i, look: s.look, x: s.x, y: s.y });
  }
}

function attack(world, i, events) {
  const f = world.fighters[i];
  const m = f.move;
  f.mt += STEP;
  const t = f.mt;
  const grounded = f.y <= 0;
  if (m.kind === "strike") {
    if (grounded) f.vx = t < m.startup ? (f.facing * m.lunge) / m.startup : 0;
    if (f.connected && CANCELS[f.key]) {
      const next = wanted(f);
      if (next && CANCELS[f.key].includes(next)) return begin(world, i, next, events);
    }
    if (!m.air && t >= m.startup + m.active + m.recover) idle(f);
    return;
  }
  if (t < m.startup) {
    if (grounded) f.vx = 0;
    return;
  }
  const since = t - m.startup;
  if (m.kind === "shot") {
    f.vx = 0;
    const volley = m.volley ?? 1;
    while (f.fired < volley && since >= f.fired * (m.every ?? 0)) spawn(world, i, m, f.fired++, events);
    if (since >= (volley - 1) * (m.every ?? 0) + m.recover) idle(f);
    return;
  }
  if (m.kind === "self") {
    if (!f.fired) {
      f.fired = 1;
      if (m.wind) f.wound = true;
      if (m.shield) f.shield = m.shield;
      if (m.heal) {
        // Each soak in a round does less.
        f.healing = Math.max(3, m.heal - 3 * f.soaks);
        f.soaks += 1;
      }
      events.push({ type: "self", who: i, what: m.wind ? "wind" : m.shield ? "shield" : m.heal ? "heal" : "float" });
      if (m.float) {
        Object.assign(f, { state: "jump", move: null, key: null, vy: m.float.vy, y: 0.01, floaty: m.float.time, air: false, spent: false });
        return;
      }
    }
    if (m.heal && since < m.time) f.hp = Math.min(100, f.hp + (f.healing / m.time) * STEP);
    if (since >= (m.time ?? 0) + m.recover) idle(f);
    return;
  }
  // dash
  if (!f.fired) {
    f.fired = 1;
    if (m.vy) {
      f.vy = m.vy;
      f.y = Math.max(f.y, 0.01);
    }
    events.push({ type: "dash", who: i, key: f.key });
  }
  const going = m.untilLand ? f.done === null : since < m.time;
  if (going) {
    f.vx = f.facing * m.vx;
    return;
  }
  if (f.y > 0) {
    // Out of steam in mid-air: it drops (or drifts, for a balloon) with nothing more to do until it lands.
    Object.assign(f, { state: "jump", move: null, key: null, vx: f.vx * 0.4, spent: !m.after?.float, floaty: m.after?.float ?? 0, air: false });
    return;
  }
  f.vx = 0;
  if (since >= (m.untilLand ? f.done : m.time) + m.recover) idle(f);
}

function act(world, i, events) {
  const f = world.fighters[i];
  const foe = world.fighters[1 - i];
  const kit = kitOf(f.kit);
  const held = f.held;
  for (const key of BUTTONS) f.buf[key] = held[key] && !f.was[key] ? 0.18 : Math.max(0, f.buf[key] - STEP);
  f.was = { ...held };
  for (const timer of ["inv", "slow", "shield", "bump"]) f[timer] = Math.max(0, f[timer] - STEP);

  if (f.state === "idle") {
    f.facing = Math.sign(foe.x - f.x) || f.facing;
    const key = wanted(f);
    if (key) return begin(world, i, key, events);
    if (held.y < 0) {
      Object.assign(f, { state: "jump", crouch: false, vy: kit.jump * (f.slow > 0 ? 0.85 : 1), vx: held.x * kit.walk * 1.05, y: 0.01, air: false, spent: false });
      events.push({ type: "jump", who: i });
      return;
    }
    f.crouch = held.y > 0;
    const speed = kit.walk * (f.slow > 0 ? 0.5 : 1) * (held.x === -f.facing ? 0.8 : 1);
    f.vx = f.crouch ? 0 : held.x * speed;
  } else if (f.state === "jump") {
    if (f.floaty > 0) f.vx = held.x * kit.walk * 0.9;
    if (!f.spent && !f.air && (f.buf.p > 0 || f.buf.k > 0)) {
      f.air = true;
      f.floaty = 0;
      Object.assign(f, { state: "attack", key: "air", move: NORMALS.air, mt: 0, hitCount: 0, nextHit: 0, connected: false, fired: 0, done: null, boost: 1 });
      f.buf = { p: 0, k: 0, s: 0, u: 0 };
      events.push({ type: "swing", who: i, key: "air" });
    }
  } else if (f.state === "attack") {
    attack(world, i, events);
  } else if (f.state === "hurt" || f.state === "guard") {
    f.t -= STEP;
    if (f.t <= 0) idle(f);
  } else if (f.state === "down") {
    f.t -= STEP;
    if (f.t <= 0) Object.assign(f, { state: "rise", t: 0.26, inv: 0.4 });
  } else if (f.state === "rise") {
    f.t -= STEP;
    if (f.t <= 0) idle(f);
  }
}

function land(world, i, events) {
  const f = world.fighters[i];
  f.y = 0;
  f.vy = 0;
  f.floaty = 0;
  if (f.state === "jump") {
    idle(f);
  } else if (f.state === "fall") {
    Object.assign(f, { state: "down", t: 0.55, vx: 0, combo: 0 });
    events.push({ type: "thud", who: i, x: f.x });
  } else if (f.state === "ko") {
    f.vx = 0;
    if (!f.flat) events.push({ type: "thud", who: i, x: f.x });
    f.flat = true;
  } else if (f.state === "attack") {
    const m = f.move;
    if (m.air) {
      idle(f);
    } else if (m.untilLand && f.fired && f.done === null) {
      f.done = f.mt - m.startup;
      f.vx = 0;
      if (m.land) {
        world.shots.push({
          owner: i, look: m.land.look, r: 0, box: m.land.box, x: f.x, y: 0, t: 0, cool: 0, turned: false, vx: 0, vy: 0, g: 0,
          dmg: m.land.dmg, launch: m.land.launch, boost: f.boost, chip: 0.25, hits: 1, gap: 1, life: m.land.life, wait: 0, bounces: 0, strong: false, leaves: null,
        });
        events.push({ type: "shot", who: i, look: m.land.look, x: f.x, y: 0 });
      }
    }
  }
}

function physics(world, i, events) {
  const f = world.fighters[i];
  const m = f.state === "attack" ? f.move : null;
  if (f.y > 0) {
    const hover = m?.kind === "dash" && m.g === 0 && f.fired && f.mt - m.startup < m.time;
    if (hover) {
      f.vy = 0;
    } else {
      f.vy -= GRAVITY * (f.floaty > 0 && f.vy < 0 ? 0.16 : 1) * STEP;
      f.y += f.vy * STEP;
    }
    f.floaty = Math.max(0, f.floaty - STEP);
    if (f.y <= 0) land(world, i, events);
  } else if (f.state === "hurt" || f.state === "guard" || f.state === "down" || f.state === "ko") {
    f.vx *= 0.86;
  }
  f.x = clamp(f.x + f.vx * STEP, ARENA.wall, ARENA.w - ARENA.wall);
}

/** Two fighters cannot stand in the same place: they push each other apart (one can still jump over the other). */
function separate(world) {
  const [a, b] = world.fighters;
  if (a.state === "ko" || b.state === "ko" || Math.abs(a.y - b.y) > 46) return;
  const gap = b.x - a.x;
  const room = BODY.half * 2 - 4;
  if (Math.abs(gap) >= room) return;
  const push = (room - Math.abs(gap)) / 2;
  const side = Math.sign(gap) || (a.side ? 1 : -1);
  a.x = clamp(a.x - side * push, ARENA.wall, ARENA.w - ARENA.wall);
  b.x = clamp(b.x + side * push, ARENA.wall, ARENA.w - ARENA.wall);
  // Against a wall, the one with room takes all of the push.
  const still = room - Math.abs(b.x - a.x);
  if (still > 0.01) {
    if (a.x <= ARENA.wall || a.x >= ARENA.w - ARENA.wall) b.x = clamp(b.x + side * still, ARENA.wall, ARENA.w - ARENA.wall);
    else a.x = clamp(a.x - side * still, ARENA.wall, ARENA.w - ARENA.wall);
  }
}

function shots(world, events) {
  const next = [];
  for (const s of world.shots) {
    s.t += STEP;
    if (s.wait > 0) {
      s.wait -= STEP;
      next.push(s);
      continue;
    }
    s.life -= STEP;
    s.cool -= STEP;
    s.vy -= s.g * STEP;
    s.x += s.vx * STEP;
    s.y += s.vy * STEP;
    if (s.back && !s.turned && s.t >= s.back) {
      s.turned = true;
      s.vx = -s.vx;
    }
    let alive = s.life > 0;
    if (!s.box) {
      if (s.y - s.r <= 0 && s.vy < 0) {
        if (s.bounces > 0) {
          s.bounces -= 1;
          s.y = s.r;
          s.vy = -s.vy * (s.mirror ? 1 : 0.72);
          events.push({ type: "bounce", look: s.look, x: s.x, y: 0 });
        } else {
          alive = false;
          events.push({ type: "splat", look: s.look, x: s.x, y: 0 });
          if (s.leaves) {
            world.shots.push({ ...s, ...s.leaves, r: 0, x: s.x, y: 0, vx: 0, vy: 0, g: 0, t: 0, cool: 0, wait: 0, bounces: 0, leaves: null, back: null });
          }
        }
      }
      if (s.mirror && s.bounces > 0) {
        if ((s.x < 6 && s.vx < 0) || (s.x > ARENA.w - 6 && s.vx > 0)) {
          s.vx = -s.vx;
          s.bounces -= 1;
        }
        if (s.y > ARENA.sky - 10 && s.vy > 0) s.vy = -s.vy;
      }
    }
    if (s.x < -30 || s.x > ARENA.w + 30) alive = false;
    // A fluffy shield swallows ordinary shots.
    const target = world.fighters[1 - s.owner];
    if (alive && s.cool <= 0 && overlap(shotBox(s), hurtbox(target))) {
      if (target.shield > 0 && !s.strong) {
        alive = false;
        events.push({ type: "pop", x: s.x, y: s.y });
      } else {
        const result = hit(world, s.owner, s, { x: clamp(s.x, target.x - 16, target.x + 16), y: clamp(s.y, target.y + 8, target.y + 60) }, events);
        if (result) {
          s.hits -= 1;
          s.cool = s.gap;
          if (s.hits <= 0) alive = false;
        }
      }
    }
    if (alive) next.push(s);
  }
  // Shots from the two sides knock each other out of the air (a super's shot goes through).
  for (const a of next) {
    for (const b of next) {
      if (a.owner >= b.owner || a.gone || b.gone || a.wait > 0 || b.wait > 0 || !overlap(shotBox(a), shotBox(b))) continue;
      if (!a.strong) a.gone = true;
      if (!b.strong) b.gone = true;
      if (a.gone || b.gone) events.push({ type: "pop", x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    }
  }
  world.shots = next.filter((s) => !s.gone);
}

function endRound(world, winner, events) {
  world.phase = "ko";
  world.t = 2.4;
  world.roundWinner = winner;
  if (winner !== null) world.wins[winner] += 1;
  events.push({ type: "roundEnd", winner, round: world.round });
}

function nextRound(world, events) {
  const [a, b] = world.wins;
  if (a >= ARENA.toWin || b >= ARENA.toWin || world.round >= ARENA.rounds) {
    world.phase = "over";
    world.over = true;
    world.winner = a > b ? 0 : b > a ? 1 : null;
    events.push({ type: "over", winner: world.winner });
    return;
  }
  world.round += 1;
  world.timer = ARENA.time;
  world.phase = "ready";
  world.t = 1.3;
  world.shots = [];
  world.roundWinner = null;
  for (const f of world.fighters) {
    f.flat = false;
    stand(f);
  }
  events.push({ type: "round", round: world.round });
}

function tick(world, inputs, events) {
  world.time += STEP;
  const live = world.phase === "fight";
  world.fighters.forEach((f, i) => {
    f.held = live ? { ...blank(), ...inputs[i] } : blank();
  });
  if (world.phase === "ready") {
    world.t -= STEP;
    if (world.t <= 0) {
      world.phase = "fight";
      events.push({ type: "fight" });
    }
    return;
  }
  for (const i of [0, 1]) act(world, i, events);
  for (const i of [0, 1]) physics(world, i, events);
  separate(world);
  for (const i of [0, 1]) {
    const f = world.fighters[i];
    if (f.state === "attack") strike(world, i, events);
    // Bumping into a fluffy shield.
    const foe = world.fighters[1 - i];
    if (f.shield > 0 && f.bump <= 0 && Math.abs(foe.x - f.x) < 44 && Math.abs(foe.y - f.y) < 50) {
      if (hit(world, i, { dmg: 4, stun: 0.22, push: 170, chip: 0 }, { x: (f.x + foe.x) / 2, y: f.y + 36 }, events)) f.bump = 0.7;
    }
  }
  shots(world, events);

  if (live) {
    world.timer = Math.max(0, world.timer - STEP);
    const [a, b] = world.fighters;
    const out = [a.state === "ko", b.state === "ko"];
    if (out[0] || out[1]) {
      events.push({ type: "ko", who: out[0] ? 0 : 1 });
      endRound(world, out[0] && out[1] ? null : out[0] ? 1 : 0, events);
    } else if (world.timer <= 0) {
      const lead = Math.abs(a.hp - b.hp) < 0.5 ? null : a.hp > b.hp ? 0 : 1;
      events.push({ type: "timeup" });
      endRound(world, lead, events);
    }
  } else if (world.phase === "ko") {
    // The round is decided: the winner cheers once it is back on its feet, the other sulks.
    world.fighters.forEach((f, i) => {
      if (f.state !== "idle" || f.y > 0) return;
      if (world.roundWinner === i) f.state = "win";
      else if (world.roundWinner !== null) f.state = "sulk";
      f.vx = 0;
    });
    world.t -= STEP;
    if (world.t <= 0) nextRound(world, events);
  }
}

/**
 * Moves the world on by `dt` seconds. `inputs` holds what each side is holding down right now.
 * Returns what happened: { type: "fight" | "swing" | "special" | "super" | "dash" | "shot" | "self" | "hit" | "guard" |
 * "jump" | "thud" | "bounce" | "splat" | "pop" | "ko" | "timeup" | "roundEnd" | "round" | "over", ... }.
 */
export function step(world, dt, inputs = []) {
  const events = [];
  world.acc = Math.min(world.acc + dt, 0.25);
  while (world.acc >= STEP - 1e-9 && !world.over) {
    world.acc -= STEP;
    tick(world, inputs, events);
  }
  return events;
}

// ------------------------------------------------------------------ the pet at the controls
//
// The pet plays through the same inputs as the player. How well depends on the level: how quickly it notices
// things, how often it guards, how often it reaches for a special move, and (from hard up) whether it notices a
// rival's missed swing and hits back before the rival has recovered.

const SKILL = {
  easy: { think: 0.42, guard: 0.22, attack: 0.5, special: 0.1, anti: 0.15, idle: 0.36, super: 0.3, punish: 0 },
  normal: { think: 0.22, guard: 0.56, attack: 0.75, special: 0.22, anti: 0.55, idle: 0.11, super: 0.8, punish: 0 },
  hard: { think: 0.13, guard: 0.8, attack: 0.88, special: 0.28, anti: 0.85, idle: 0.03, super: 1, punish: 0.55 },
  veryhard: { think: 0.075, guard: 0.92, attack: 1, special: 0.32, anti: 0.96, idle: 0, super: 1, punish: 0.92 },
};
export const LEVELS = Object.freeze(Object.keys(SKILL));

/** What a pilot remembers between moments: its level, its dice, and what it has decided to do next. */
export function createPilot(level = "normal", seed = 7) {
  return { level: SKILL[level] ? level : "normal", random: rng(seed), queue: [], next: 0 };
}

function decide(world, i, mind) {
  const me = world.fighters[i];
  const foe = world.fighters[1 - i];
  const kit = kitOf(me.kit);
  const skill = SKILL[mind.level];
  const r = mind.random;
  const gap = Math.abs(foe.x - me.x);
  const q = mind.queue;
  // Directions here are "toward the rival" (+1) and "away" (-1); they are turned into left and right when used.
  const hold = (keys, time) => q.push({ keys, time });
  const tap = (keys) => {
    hold(keys, 0.05);
    hold({ y: keys.y ?? 0 }, 0.05);
  };
  const within = (move) => gap >= move.ai.range[0] && gap <= move.ai.range[1];

  if (me.state === "jump") {
    if (gap < 70 && !me.air && r() < skill.attack) tap({ k: true });
    else hold({ x: me.floaty > 0 ? 1 : 0 }, 0.08);
    return;
  }
  if (me.state !== "idle") return hold({}, 0.05);

  // Danger: something flying this way, or the rival swinging close by.
  const shot = world.shots.find((s) => s.owner !== i && s.wait <= 0 && Math.abs(s.x - me.x) < 120 && (s.vx === 0 || Math.sign(s.vx) === Math.sign(me.x - s.x)));
  // A rival still recovering from a swing that missed is open: hit it before it can guard.
  const m = foe.move;
  const missed = foe.state === "attack" && m?.kind === "strike" && !m.air && !foe.connected && foe.mt > m.startup + m.active;
  if (missed && gap < 100 && r() < skill.punish) {
    tap({ p: true });
    hold({}, 0.03);
    return tap(gap < 64 ? { k: true } : { y: 1, k: true });
  }
  const swing = foe.state === "attack" && gap < 115 && m?.kind !== "self" && !missed;
  if ((shot || swing) && r() < skill.guard) {
    if (shot && !shot.box && r() < 0.3) {
      hold({ x: 1, y: -1 }, 0.06);
      hold({ x: 1 }, 0.3);
    } else hold({ x: -1 }, 0.26 + r() * 0.16);
    return;
  }
  // The rival is in the air and coming down on it.
  if (foe.y > 30 && gap < 115 && r() < skill.anti) {
    const anti = ["d", "s"].find((key) => kit[key].ai.use === "anti");
    if (anti) tap(anti === "d" ? { y: 1, s: true } : { s: true });
    else tap({ k: true });
    return;
  }
  if (me.gauge >= 100 && within(kit.u) && r() < skill.super) return tap({ u: true });
  if (r() < skill.idle) return hold({}, 0.25 + r() * 0.3);

  const special = (use) => ["s", "d"].find((key) => kit[key].ai.use === use && within(kit[key]));
  const press = (key) => tap(key === "d" ? { y: 1, s: true } : { s: true });
  const choices = [];
  const add = (weight, run) => weight > 0 && choices.push([weight, run]);
  const far = special("far");
  const poke = special("poke");
  const want = skill.special * 10;
  add(far ? want * (gap > 140 ? 1.4 : 0.7) : 0, () => press(far));
  add(poke ? want * 1.1 : 0, () => press(poke));
  add(special("heal") && me.hp < 72 && me.soaks < 3 ? want * 1.6 : 0, () => press("d"));
  add(special("wind") && !me.wound ? want * 1.2 : 0, () => press("d"));
  add(special("self") && me.shield <= 0 ? want * 0.8 : 0, () => press("d"));
  add(special("float") ? want * 0.8 : 0, () => {
    press("d");
    hold({ x: 1 }, 0.45);
  });
  if (gap > 150) {
    add(4, () => hold({ x: 1 }, 0.3 + r() * 0.25));
    add(1.2, () => {
      hold({ x: 1, y: -1 }, 0.06);
      hold({ x: 1 }, 0.25);
    });
    add(0.8, () => hold({}, 0.25));
  } else if (gap > 76) {
    add(3.2, () => hold({ x: 1 }, 0.16 + r() * 0.18));
    add(gap < 96 ? 3 * skill.attack : 0, () => tap({ k: true }));
    add(1.6, () => {
      hold({ x: 1, y: -1 }, 0.06);
      hold({ x: 1 }, 0.22);
    });
    add(0.8, () => hold({ x: -1 }, 0.22));
  } else {
    add(4.5 * skill.attack, () => {
      tap({ p: true });
      hold({}, 0.03);
      tap({ k: true });
      if (r() < skill.special * 2.2) {
        hold({}, 0.04);
        tap(r() < 0.5 ? { s: true } : { y: 1, s: true });
      }
    });
    add(2.2 * skill.attack, () => tap({ k: true }));
    add(1.6 * skill.attack, () => tap({ y: 1, k: true }));
    add(1.2, () => hold({ x: -1 }, 0.25 + r() * 0.2));
    add(0.5, () => {
      hold({ x: -1, y: -1 }, 0.06);
      hold({ x: -1 }, 0.25);
    });
  }
  let roll = r() * choices.reduce((sum, [weight]) => sum + weight, 0);
  for (const [weight, run] of choices) {
    roll -= weight;
    if (roll <= 0) return run();
  }
}

/** What the pilot holds down this moment for fighter `i`. Call it once per step of the world. */
export function pilot(world, i, mind, dt) {
  const me = world.fighters[i];
  const foe = world.fighters[1 - i];
  if (world.phase !== "fight") {
    mind.queue.length = 0;
    return blank();
  }
  if (!mind.queue.length && world.time >= mind.next) {
    decide(world, i, mind);
    mind.next = world.time + SKILL[mind.level].think * (0.7 + 0.6 * mind.random());
  }
  const now = mind.queue[0];
  if (!now) return blank();
  now.time -= dt;
  if (now.time <= 0) mind.queue.shift();
  const toward = Math.sign(foe.x - me.x) || me.facing;
  return { ...blank(), ...now.keys, x: (now.keys.x ?? 0) * toward };
}
