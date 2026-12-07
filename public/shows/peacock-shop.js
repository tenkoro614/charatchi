// "Peacock Shopping": a late-night TV shopping programme, played completely straight. Peacock Mochi, velvet-voiced
// and very pleased with himself, sells THE STONE, which is a rock: no charging, no updates, no Wi-Fi (it cannot
// connect), battery life four billion years. It holds down paper. It also works as a rock. A customer who owns
// 2.3 million of them is very satisfied. The price is slashed, a second stone (a pebble) is thrown in, and a bag
// (sold separately). Carnival Mochi, the assistant, gasps at every word and buys ten, and then sees that they
// are lying all over the ground outside. "That is our PREMIUM outdoor showroom. Shipping is 5,000." She takes it.
// The furniture of the genre runs through every scene: the phone number and the order counter along the bottom,
// the backs of the audience under it, glints on everything, a sting for every price.
//   node scripts/make-show-video.mjs peacock-shop ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, bob, within, shaken, jolt, sweat, ctaScene, band, shifted, tone, makeShow, BEAT } from "./trip.js";
import { seq, note } from "../sound.js";

const HOST = "peacock";
const AIDE = "carnival";
const FAN = "pyramid";
const BUYER = "mochi";
const CROWD = [["panda", 96], ["mochi", 270], ["rocket", 444]];

const TEXT = {
  ja: {
    channel: "くじゃく つうはん", logo1: "くじゃく", logo2: "つうはん", logoSub: "しんやの おかいもの", live: "なまほうそう",
    tonight: "こんやは じんせいが\nかわる しょうひん！", maybe: "…たぶん。",
    lReveal: "ほんじつの しょうひん", drum: "それでは\nごらん ください…", name: "ザ・ストーン", isRock: "（石です）", gasp: "えーっ！？", just: "ただの 石\nですよね？", itIs: "ザ・ストーン\nです。",
    lFeat: "ここが すごい", feats: ["じゅうでん いらず！", "アップデート なし！", "サブスク なし！", "Wi-Fi に つながらない！"], cannot: "ぜったい つながりません", battery: "でんちの もち\n40おく年", noBattery: "※でんちは はいって いません",
    lDemo: "じつえん", holds: "かみを おさえます", does: "（おさえてる）", also: "さらに…", asRock: "石としても\nつかえます", before: "石が ない じんせい", after: "石が ある じんせい", same: "※おなじ もちです",
    lVoice: "おきゃくさまの こえ", who: "ピラミッドもち さん（4000さい）", q1: "230まんこ\nもっています", q2: "とても まんぞく", personal: "※こじんの かんそうです",
    lPrice: "きになる おねだん", howMuch: "きになる\nおねだんは…", money: ["", "えん"], wait: "でも\nまって！", second: "いまなら もう1こ！", pebble: "（こいし）", bag: "さらに ふくろも！", bagFine: "※ふくろは べつうり",
    left: "のこり ちきゅうに\n4ちょうこ！ いそいで！", clock: "のこり じかん", fine: "※石は 石の ばあいが あります ※たべられません ※ペットでは ありません ※でんわでは ありません ※なげないで ください ※かえっても 石です ", what: "いま なんて？", nothing: "なんでも\nありません",
    call: "おでんわは 0120-MOCHI-MOCHI", orders: "ごちゅうもん",
    ten: "10こ ください！", sold: "おかいあげ〜！", hm: "…ん？", outside: "スタジオの そと", ground: "これ… じめんに\nおちてるけど？", premium: "そちらは プレミアム\nおくがい ショールーム", ship: "そうりょう", take: "…かいます",
    ctaLine: "こちらは ほんとうに 0えん", next: "じかいは「ただの えだ」",
  },
  en: {
    channel: "Peacock Shopping", logo1: "PEACOCK", logo2: "SHOPPING", logoSub: "Late-night deals", live: "LIVE",
    tonight: "Tonight: something that\nwill CHANGE your life!", maybe: "...Maybe.",
    lReveal: "Today's product", drum: "Ladies and\ngentlemen...", name: "THE STONE", isRock: "(it is a rock)", gasp: "NO WAY!?", just: "Isn't that\njust a rock?", itIs: "It is\nTHE STONE.",
    lFeat: "Why it's amazing", feats: ["No charging!", "No updates!", "No subscription!", "No Wi-Fi! At all!"], cannot: "It CANNOT connect", battery: "Battery life:\n4 BILLION years", noBattery: "*Contains no battery",
    lDemo: "Live demo", holds: "It holds down paper.", does: "(It does.)", also: "And there's MORE...", asRock: "It ALSO works\nas a rock.", before: "Life without a stone", after: "Life WITH a stone", same: "*Same mochi.",
    lVoice: "A happy customer", who: "Pyramid Mochi (age 4,000)", q1: "I own 2.3 MILLION\nof them.", q2: "Very satisfied.", personal: "*One customer's opinion",
    lPrice: "The price", howMuch: "And the price\nis...", money: ["¥", ""], wait: "But\nWAIT!", second: "PLUS a SECOND stone!", pebble: "(a pebble)", bag: "AND this bag!", bagFine: "*Bag sold separately",
    left: "Only 4 TRILLION left\non Earth! HURRY!", clock: "TIME LEFT", fine: "*The stone may be a stone. *Do not eat. *Not a pet. *Not a phone. *Please do not throw. *If returned, it is still a stone. ", what: "What did\nthat say?", nothing: "Nothing\nat all.",
    call: "CALL 0120-MOCHI-MOCHI", orders: "ORDERS",
    ten: "I'll take TEN!", sold: "SOLD!", hm: "...Hm?", outside: "Outside the studio", ground: "Wait. These are just...\non the GROUND?", premium: "That is our PREMIUM\noutdoor showroom.", ship: "Shipping", take: "...I'll take it.",
    ctaLine: "This one really IS free", next: "Next time: THE STICK",
  },
};

// The scenes, in beats, so the strip along the bottom knows when the telephones start.
const BEATS = { logo: 4, hello: 6, reveal: 14, features: 20, demo: 22, voice: 14, price: 32, twist: 28 };
const startOf = (id) => Object.entries(BEATS).slice(0, Object.keys(BEATS).indexOf(id)).reduce((sum, [, n]) => sum + n, 0) * BEAT;
const RUSH = startOf("price") + 18 * BEAT; // the telephones ring
const TEN = startOf("twist") + 2 * BEAT; // the assistant's ten
const STUDIO = ["hello", "reveal", "features", "price", "twist"];

const commas = (n) => String(Math.floor(n)).replace(/\B(?=(\d{3})+$)/g, ",");
const yen = (T, n) => `${T.money[0]}${commas(n)}${T.money[1]}`;

// ------------------------------------------------------------------ props

/** A glint: the four-pointed twinkle that everything on a shopping channel has. */
function glint(g, x, y, r, alpha = 1, fill = "#fff") {
  if (r <= 0.5 || alpha <= 0) return;
  const c = g.c;
  c.save();
  c.globalAlpha *= Math.min(1, alpha);
  g.path([[x, y - r], [x + r * 0.22, y - r * 0.22], [x + r, y], [x + r * 0.22, y + r * 0.22], [x, y + r], [x - r * 0.22, y + r * 0.22], [x - r, y], [x - r * 0.22, y - r * 0.22]]);
  g.paint(fill, null, 0);
  c.restore();
}
/** Glints that come and go around (x, y). */
function glints(g, t, x, y, spread, count = 5, seed = 0) {
  for (let i = 0; i < count; i++) {
    const p = frac(t * 0.9 + rnd(seed + i) * 3);
    glint(g, x + (rnd(seed + i + 11) - 0.5) * 2 * spread, y + (rnd(seed + i + 23) - 0.5) * spread, 18 * Math.sin(p * Math.PI), 0.95, i % 2 ? "#fff3a8" : "#fff");
  }
}

/** THE STONE, standing on (x, y). `turn` is how far round the turntable has taken it. */
function stone(g, x, y, scale = 1, turn = 0) {
  if (scale <= 0) return;
  g.at(x, y, { sx: scale * (1 - 0.1 * Math.abs(Math.sin(turn))), sy: scale }, () => {
    g.path([[-58, 0], [-67, -28], [-42, -62], [-4, -75], [38, -64], [65, -32], [58, 0]]);
    g.paint("#9a9590", INK, 4.5);
    g.path([[-40, -58], [-4, -70], [34, -60], [18, -46], [-24, -44]]);
    g.paint("#b9b4ae", null, 0);
    g.line(-34, -22, -14, -14, "rgba(90,58,44,0.35)", 3);
    for (const [dx, dy] of [[22, -26], [36, -14], [-6, -30], [8, -10]]) g.oval(dx, dy, 3.5, 2.5, "rgba(90,58,44,0.3)", null, 0);
  });
}

/** The presenter's tail, opened like a fan behind him for no reason. `open` is 0…1. */
function tail(g, x, y, open, t) {
  if (open <= 0.02) return;
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.31 * open + Math.sin(t * 3 + i) * 0.025;
    const r = 215 * open;
    const ex = x + Math.cos(a) * r;
    const ey = y + Math.sin(a) * r;
    g.line(x, y, ex, ey, "#2f8f6b", 7);
    g.oval(ex, ey, 22, 27, "#3fb58a", INK, 3.5);
    g.oval(ex, ey, 12, 16, "#3c5a9a", null, 0);
    g.oval(ex, ey + 2, 6, 8, "#ffd23f", null, 0);
  }
}

/** The studio: a curtain of an expensive purple, lights, a shiny floor, and (look closely) a few stones on it. */
function studio(g, s) {
  const c = g.c;
  g.sky("#4b2380", "#c2408f", 700);
  c.fillStyle = "rgba(255,255,255,0.07)";
  for (let x = 6; x < W; x += 54) c.fillRect(x, 0, 22, 700);
  for (let i = 0; i < 11; i++) {
    const on = frac(s.t * 2.5 + i / 11) < 0.5;
    g.oval(24 + i * 49.2, 150, 9, 9, on ? "#fff3a8" : "#d98ad0", INK, 2.5);
  }
  for (let i = 0; i < 12; i++) {
    const p = frac(s.t * 0.5 + rnd(i + 40));
    glint(g, 20 + rnd(i) * 500, 190 + rnd(i + 30) * 470, 15 * Math.sin(p * Math.PI), 0.8, i % 3 ? "#fff" : "#ffe14d");
  }
  c.fillStyle = "#3a1d5c";
  c.fillRect(0, 700, W, H - 700);
  g.line(0, 700, W, 700, INK, 4);
  for (let i = 0; i < 7; i++) g.line(i * 90, 700, i * 130 - 120, H, "rgba(255,255,255,0.1)", 3);
  for (const [x, y, k] of [[38, 742, 0.2], [214, 826, 0.17], [338, 728, 0.15], [500, 812, 0.22]]) stone(g, x, y, k);
}

/** The turntable the product stands on, its top at y. */
function plinth(g, x, y, t) {
  g.rr(x - 84, y, 168, 190, 10, "#f2b632", INK, 4);
  g.rr(x - 84, y + 46, 168, 18, 0, "#ffe14d", null, 0);
  g.oval(x, y, 98, 22, "#fff3c4", INK, 4);
  for (let i = 0; i < 8; i++) {
    const a = t * 1.6 + (i * Math.PI) / 4;
    if (Math.sin(a) > -0.2) g.oval(x + Math.cos(a) * 84, y + Math.sin(a) * 16, 4.5, 3.5, "#e8545f", null, 0);
  }
}

/** A board with a gold rim and lights that chase round it, to put a price or a list on. */
function board(g, x, y, w, h, t, fill = "#fffdf6") {
  g.rr(x - w / 2, y - h / 2, w, h, 20, "#f2b632", INK, 5);
  g.rr(x - w / 2 + 12, y - h / 2 + 12, w - 24, h - 24, 12, fill, INK, 3);
  const round = 2 * (w + h - 24);
  for (let i = 0; i < 18; i++) {
    let d = ((i / 18) * round + t * 60) % round;
    let bx, by;
    if (d < w - 12) [bx, by] = [x - w / 2 + 6 + d, y - h / 2 + 6];
    else if ((d -= w - 12) < h - 12) [bx, by] = [x + w / 2 - 6, y - h / 2 + 6 + d];
    else if ((d -= h - 12) < w - 12) [bx, by] = [x + w / 2 - 6 - d, y + h / 2 - 6];
    else [bx, by] = [x - w / 2 + 6, y + h / 2 - 6 - (d - (w - 12))];
    g.oval(bx, by, 3.5, 3.5, i % 2 ? "#fff" : "#e8545f", null, 0);
  }
}

/** A tick that draws itself: p runs 0…1. */
function tick(g, x, y, p) {
  if (p <= 0) return;
  const a = Math.min(1, p * 2.2);
  const b = Math.max(0, Math.min(1, (p - 0.45) / 0.55));
  g.path([[x - 13, y], [lerp(x - 13, x - 3, a), lerp(y, y + 11, a)], ...(b > 0 ? [[lerp(x - 3, x + 16, b), lerp(y + 11, y - 15, b)]] : [])], false);
  g.paint(null, "#2fa866", 7);
}

function sheet(g, x, y, rot = 0, lift = 0) {
  g.at(x, y, { rot }, () => {
    g.path([[-46, -4 - lift], [40, -10], [48, 4], [-38, 10]]);
    g.paint("#fffdf6", INK, 3);
    g.line(-24, -1 - lift * 0.5, 22, -5, "rgba(90,58,44,0.25)", 2.5);
    g.line(-20, 4 - lift * 0.3, 26, 0, "rgba(90,58,44,0.25)", 2.5);
  });
}

function bag(g, x, y, scale = 1) {
  if (scale <= 0) return;
  g.at(x, y, { scale }, () => {
    g.c.beginPath();
    g.c.arc(0, -84, 17, Math.PI, 0);
    g.paint(null, INK, 5);
    g.path([[-32, -84], [32, -84], [38, 0], [-38, 0]]);
    g.paint("#e0a85a", INK, 4);
    g.line(-34, -62, 35, -62, "rgba(90,58,44,0.3)", 3);
  });
}

function handset(g, x, y, k) {
  g.at(x, y, { rot: -0.5 + Math.sin(k * 40) * 0.2 }, () => {
    g.rr(-30, -9, 60, 18, 9, "#fffdf6", INK, 3.5);
    g.oval(-26, 4, 13, 11, "#fffdf6", INK, 3.5);
    g.oval(26, 4, 13, 11, "#fffdf6", INK, 3.5);
  });
  for (const side of [-1, 1]) for (const r of [44, 58]) {
    g.c.beginPath();
    g.c.arc(x, y, r, side > 0 ? -0.5 : Math.PI - 0.5, side > 0 ? 0.5 : Math.PI + 0.5);
    g.paint(null, frac(k * 2) < 0.5 ? "#ffe14d" : "#fff", 4);
  }
}

/** The assistant's gasp, in a bubble over her at beat `at`. */
const gasp = (g, s, x, y, b, at, len = 1.5) => g.bubble(s.T.gasp, x, y, { size: 32, scale: within(b, at, at + len) ? pop(b, at, 0.2) : 0, side: -0.5, fill: "#fff3c4" });
/** How she stands: a jump on every gasp. */
const jumpy = (b, ats) => ats.reduce((sum, at) => sum + (within(b, at, at + 0.7) ? Math.sin(seg(b, at, at + 0.7) * Math.PI) : 0), 0);

/** What every scene of the programme has along the bottom: the number to call, the orders so far, the audience. */
function strip(g, s, scene) {
  if (scene.id === "cta" || scene.id === "logo") return;
  const { T } = s;
  const indoors = STUDIO.includes(scene.id) && !(scene.id === "twist" && within(s.b, 8, 13));
  if (indoors) CROWD.forEach(([id, x], i) => g.mochi(id, "back-idle", x, 1016 - hop(s.t / BEAT / 2, i * 0.3) * 8, 160, {}));
  const rush = Math.max(0, s.t - RUSH);
  const orders = 12 + Math.floor(s.t * 0.8) + Math.floor(rush * rush * 5400 + rush * 900) + (s.t >= TEN ? 10 : 0);
  g.rr(-10, 838, W + 20, 48, 0, "#e23d4b", INK, 4);
  g.text(T.call, 146, 863, 21, { fill: "#fff", max: 264 });
  g.rr(292, 845, 238, 34, 17, "#fff3c4", INK, 3);
  g.text(`${T.orders} ${commas(orders)}`, 411, 863, 18, { max: 216 });
}

// ------------------------------------------------------------------ the scenes

const logo = {
  id: "logo", beats: BEATS.logo, chips: false,
  draw(g, s) {
    const { b, T } = s;
    shaken(g, jolt(b, 0.2, 12) + jolt(b, 1, 12), Math.floor(s.t * 30), () => {
      g.rays(W / 2, 470, { a: "#d04a9c", b: "#b53a8a", turn: s.t * 0.5, count: 18 });
      g.dots("rgba(255,255,255,0.14)", 44, 5, s.t * 20);
      tail(g, W / 2, 800, ease.back(seg(b, 0.3, 1.6)), s.t);
      g.mochi(HOST, "win", W / 2, lerp(1300, 900, ease.back(seg(b, 0.1, 0.9))), 250, { ...bob(b, 0, 0.08) });
      g.telop(T.logo1, W / 2, 250, 92, { fill: "#ffe14d", scale: slam(b, 0.2, 0.4) });
      g.telop(T.logo2, W / 2, 366, 92, { fill: "#fff", scale: slam(b, 1, 0.4) });
      g.chip(T.logoSub, W / 2, 470, { size: 26, fill: "#fff3c4", align: "center", scale: pop(b, 1.9, 0.3) });
      glints(g, s.t, W / 2, 320, 250, 7, 3);
    });
  },
};

const hello = {
  id: "hello", beats: BEATS.hello, label: "live",
  draw(g, s) {
    const { b, T } = s;
    studio(g, s);
    plinth(g, 300, 650, s.t);
    const hx = lerp(-120, 150, ease.out(seg(b, 0, 1.1)));
    const spin = 1 - seg(b, 0, 1.1);
    tail(g, hx, 690, ease.back(seg(b, 1.1, 2)), s.t);
    g.mochi(HOST, b < 2.2 ? "win" : "idle", hx, 800 - Math.sin(seg(b, 0, 1.1) * Math.PI) * 60, 240, { ...bob(b, 0, 0.05), rot: spin * Math.PI * 2 });
    g.mochi(AIDE, "win", lerp(680, 446, ease.out(seg(b, 1.6, 2.5))), 800 - hop(b * 2) * 12, 200, { flip: true });
    g.bubble(T.tonight, 170, 536, { size: 26, scale: within(b, 2.2, 4.7) ? pop(b, 2.2, 0.3) : 0, max: 300, side: 0.3 });
    g.bubble(T.maybe, 170, 536, { size: 30, scale: pop(b, 4.7, 0.25), side: 0.3 });
    glints(g, s.t, hx, 620, 120, 4, 9);
  },
};

const reveal = {
  id: "reveal", beats: BEATS.reveal, label: "lReveal",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const off = seg(b, 6, 6.6); // the cloth goes up
    shaken(g, jolt(b, 6, 20) + (within(b, 2, 6) ? 1.5 : 0), Math.floor(s.t * 30), () => {
      studio(g, s);
      if (b >= 6) {
        c.save();
        c.globalAlpha = 0.5;
        g.path([[250, 150], [350, 150], [470, 650], [130, 650]]);
        g.paint("#fff6c9", null, 0);
        c.restore();
      }
      plinth(g, 300, 650, s.t);
      stone(g, 300, 646, 1.15, s.t * 1.6);
      if (b >= 6) glints(g, s.t, 300, 590, 110, 6, 5);
      // the cloth
      if (off < 1) g.at(300, 650 - ease.in(off) * 900, { rot: off * 0.5, sx: 1 - off * 0.3 }, () => {
        const sway = Math.sin(b * 3) * 3;
        g.path([[-96, 4], [-74, -66], [-34, -98 + sway], [22, -100 - sway], [70, -70], [98, 4], [66, -6], [30, 6], [-4, -6], [-40, 6], [-70, -6]]);
        g.paint("#e23d4b", INK, 4.5);
        g.line(-56, -60, -44, -14, "rgba(90,58,44,0.25)", 3);
        g.line(34, -70, 46, -18, "rgba(90,58,44,0.25)", 3);
      });
      const up = jumpy(b, [6.6, 9.6]);
      g.mochi(HOST, within(b, 5.6, 7.4) ? "attack" : b >= 11.5 ? "win" : "idle", 104, 800, 240, { ...bob(b, 0, 0.04) });
      g.mochi(AIDE, within(b, 6.6, 9) ? "hurt" : "idle", 452, 800 - up * 46, 200, { flip: true, ...(up ? {} : bob(b, 0.5, 0.05)) });
      g.bubble(T.drum, 120, 540, { size: 26, scale: within(b, 0.4, 5.6) ? pop(b, 0.4, 0.3) : 0, max: 260, side: 0.4 });
      gasp(g, s, 440, 570, b, 6.6, 2.2);
      g.bubble(T.just, 440, 580, { size: 26, scale: within(b, 9.6, 11.5) ? pop(b, 9.6, 0.25) : 0, max: 230, side: -0.5 });
      g.bubble(T.itIs, 120, 540, { size: 30, scale: pop(b, 11.5, 0.3), max: 260, side: 0.4 });
      g.burst(104, 416, 62, { scale: within(b, 8, 11.4) ? pop(b, 8, 0.4) : 0, rot: -0.2 + 0.05 * Math.sin(b * 6), fill: "#ff5a6e" });
      g.telop("NEW!", 104, 416, 36, { fill: "#fff", scale: within(b, 8, 11.4) ? pop(b, 8, 0.4) : 0, rot: -0.2, max: 96 });
    });
    if (b >= 6) {
      g.flash(0.9 * (1 - seg(b, 6, 6.5)));
      g.telop(T.name, W / 2, 232, 84, { scale: slam(b, 6, 0.4) });
      g.chip(T.isRock, W / 2, 322, { size: 26, fill: "#fff3c4", align: "center", scale: pop(b, 7.4, 0.3) });
    }
  },
};

const ROW = [1, 4, 7, 10]; // when each feature comes up; it ticks itself 0.7 beats later

const features = {
  id: "features", beats: BEATS.features, label: "lFeat",
  draw(g, s) {
    const { b, T } = s;
    const big = b >= 13.5;
    const gasps = [...ROW.map((at) => at + 1.2), 14.2];
    shaken(g, ROW.reduce((sum, at) => sum + jolt(b, at + 0.7, 8, 0.4), 0) + jolt(b, 13.5, 20), Math.floor(s.t * 30), () => {
      studio(g, s);
      plinth(g, 292, 690, s.t);
      stone(g, 292, 686, 0.8, s.t * 1.6);
      glints(g, s.t, 292, 640, 80, 3, 2);
      const point = ROW.some((at) => within(b, at + 0.5, at + 1.3)) || within(b, 13.5, 14.6);
      g.mochi(HOST, point ? "attack" : "idle", 96, 800, 220, { ...bob(b, 0, 0.04) });
      const up = jumpy(b, gasps);
      g.mochi(AIDE, up ? "hurt" : "idle", 458, 800 - up * 40, 190, { flip: true, ...(up ? {} : bob(b, 0.5, 0.05)) });
      if (!big) {
        board(g, W / 2, 352, 470, 300, s.t);
        ROW.forEach((at, i) => {
          const y = 254 + i * 66;
          const last = i === 3;
          g.at(W / 2, y, { scale: pop(b, at, 0.3) * (last && b >= at + 0.7 ? 1 + 0.06 * hop(b * 2) : 1) }, () => {
            g.rr(-204, -22, 44, 44, 10, "#fff", INK, 4);
            tick(g, -182, 0, seg(b, at + 0.7, at + 1));
            g.text(T.feats[i], -144, 2, 27, { align: "left", max: 346, fill: last ? "#e23d4b" : INK });
          });
        });
        g.chip(T.cannot, 196, 540, { size: 23, fill: "#ffe14d", align: "center", scale: pop(b, 11.8, 0.3) });
      } else {
        // a battery, full, and it will stay full
        g.at(W / 2, 470, { scale: pop(b, 13.5, 0.4) }, () => {
          g.rr(-110, -44, 208, 88, 14, "#fffdf6", INK, 5);
          g.rr(98, -18, 16, 36, 5, "#fffdf6", INK, 5);
          for (let i = 0; i < 4; i++) g.rr(-98 + i * 47, -32, 40, 64, 6, "#4fd17a", INK, 3);
        });
        g.chip(T.noBattery, W / 2, 566, { size: 22, fill: "#fff3c4", align: "center", scale: pop(b, 16.4, 0.3) });
      }
      gasps.forEach((at, i) => gasp(g, s, 450, 596, b, at, i === 4 ? 2 : 1.3));
    });
    if (big) {
      g.flash(0.7 * (1 - seg(b, 13.5, 13.9)));
      g.telop(T.battery, W / 2, 262, 66, { scale: slam(b, 13.5, 0.4) });
    }
  },
};

const FLY = [2.4, 2.6, 2.8]; // the fan is on: the sheets that go

/** Before and after. `k` is beats since the cut. */
function beforeAfter(g, s, k) {
  const { T } = s;
  const c = g.c;
  const shown = k >= 3;
  // before: grey, and it is raining a little
  c.fillStyle = "#8d99a8";
  c.fillRect(0, 0, W / 2, H);
  c.fillStyle = "#6f7887";
  c.fillRect(0, 700, W / 2, H - 700);
  g.puff(136, 330, 60);
  for (let i = 0; i < 12; i++) g.line(60 + rnd(i) * 150, 380 + ((rnd(i + 9) * 300 + s.t * 500) % 300), 54 + rnd(i) * 150, 404 + ((rnd(i + 9) * 300 + s.t * 500) % 300), "#cfe0f5", 3);
  g.mochi(BUYER, "down", 136, 800, 210, { sy: 1 + Math.sin(k * 2) * 0.02 });
  c.save();
  c.beginPath();
  c.rect(0, 0, W / 2, H);
  c.clip();
  g.grade("mono");
  c.restore();
  // after: the same mochi, and a stone
  c.save();
  c.beginPath();
  c.rect(W / 2, 0, W / 2, H);
  c.clip();
  if (shown) {
    g.at(W / 2, 0, {}, () => g.rays(136, 520, { turn: s.t * 0.6, r: 900 }));
    c.fillStyle = "#ffd98a";
    c.fillRect(W / 2, 700, W / 2, H - 700);
    for (let i = 0; i < 5; i++) {
      const p = frac(s.t * 0.4 + i / 5);
      g.heart(300 + rnd(i + 3) * 210, 700 - p * 420, 13, i % 2 ? "#ff8fa3" : "#fff", Math.sin(p * Math.PI));
    }
    g.mochi(BUYER, "win", 386, 800 - hop(k) * 30, 210, { ...bob(k, 0, 0.08) });
    stone(g, 480, 806, 0.55);
    glints(g, s.t, 480, 770, 50, 3, 7);
  } else {
    c.fillStyle = "#2e2a33";
    c.fillRect(W / 2, 0, W / 2, H);
    g.text("?", 405, 520, 150, { fill: "rgba(255,255,255,0.25)" });
  }
  c.restore();
  g.line(W / 2, 0, W / 2, 838, INK, 6);
  g.chip("BEFORE", 136, 222, { size: 30, fill: "#2e2a33", color: "#fff", align: "center", scale: pop(k, 0.3, 0.3) });
  g.chip(T.before, 136, 286, { size: 19, align: "center", scale: pop(k, 0.9, 0.3) });
  g.chip("AFTER", 404, 222, { size: 30, fill: "#ffe14d", align: "center", scale: shown ? pop(k, 3, 0.3) : 0 });
  g.chip(T.after, 404, 286, { size: 19, align: "center", scale: shown ? pop(k, 3.6, 0.3) : 0 });
  g.chip(T.same, W / 2, 404, { size: 24, fill: "#fff3c4", align: "center", scale: pop(k, 6.6, 0.3) });
  g.chip(T.gasp, 404, 420, { size: 28, fill: "#fff3c4", align: "center", scale: within(k, 4.2, 6.4) ? pop(k, 4.2, 0.2) : 0 });
  if (shown) g.flash(0.8 * (1 - seg(k, 3, 3.4)));
}

const demo = {
  id: "demo", beats: BEATS.demo, label: "lDemo",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    if (b >= 12) {
      shaken(g, jolt(b, 15, 16), Math.floor(s.t * 30), () => beforeAfter(g, s, b - 12));
      return;
    }
    const still = b >= 8; // "it also works as a rock"
    const wind = b >= 2.4 && !still;
    shaken(g, jolt(b, 1, 14) + jolt(b, 9.5, 16), Math.floor(s.t * 30), () => {
      studio(g, s);
      const up = jumpy(b, [5.8, 10.8]);
      g.mochi(HOST, within(b, 0.6, 1.4) || within(b, 9.5, 10.4) ? "attack" : "idle", 346, 752, 230, { ...bob(b, 0, 0.04) });
      g.mochi(AIDE, up ? "hurt" : "idle", 474, 752 - up * 40, 190, { flip: true, ...(up ? {} : bob(b, 0.5, 0.05)) });
      // the table, and on it an electric fan
      g.rr(-10, 714, W + 20, 140, 0, "#b9855a", INK, 5);
      g.rr(-10, 700, W + 20, 28, 6, "#d9a877", INK, 4);
      if (!still) {
        g.line(64, 704, 64, 654, INK, 7);
        g.rr(34, 694, 60, 14, 6, "#59606d", INK, 3.5);
        g.oval(64, 620, 44, 44, "#dfe8ef", INK, 4);
        for (let i = 0; i < 3; i++) {
          const a = (wind ? s.t * 30 : 0.4) + (i * Math.PI * 2) / 3;
          g.at(64, 620, { rot: a }, () => {
            c.beginPath();
            c.ellipse(0, -20, 10, 20, 0, 0, Math.PI * 2);
            g.paint("#7cb7ff", INK, 2.5);
          });
        }
        g.oval(64, 620, 7, 7, "#59606d", null, 0);
        if (wind) g.streaks(Math.floor(s.t * 12), { count: 9, len: 150, shift: s.t * 1400, top: 534, bottom: 704 });
        FLY.forEach((at, i) => {
          const p = Math.max(0, b - at);
          const x = 300 + i * 70 + p * p * 190;
          if (x < W + 80) sheet(g, x, 698 - p * p * 70 - Math.sin(p * 5) * 14, p * 2.4, 0);
        });
        sheet(g, 196, 700, 0, wind ? 6 + Math.sin(s.t * 40) * 5 : 0);
        const fall = ease.in(seg(b, 0.6, 1));
        stone(g, 196, lerp(120, 698, fall), 0.62);
        if (b >= 3.4) glints(g, s.t, 196, 664, 60, 3, 4);
      } else {
        stone(g, 216, 706, 1.5);
        if (b >= 9.5) glints(g, s.t, 216, 624, 130, 6, 6);
      }
      g.bubble(T.also, 346, 512, { size: 30, scale: within(b, 8, 9.5) ? pop(b, 8, 0.3) : 0, side: 0.2 });
      gasp(g, s, 464, 548, b, 5.8, 1.8);
      gasp(g, s, 464, 548, b, 10.8, 1.2);
    });
    if (within(b, 3.4, 8)) g.telop(T.holds, W / 2, 236, 52, { scale: slam(b, 3.4, 0.4) });
    if (within(b, 4.8, 8)) g.chip(T.does, W / 2, 316, { size: 26, fill: "#fff3c4", align: "center", scale: pop(b, 4.8, 0.3) });
    if (b >= 9.5) g.telop(T.asRock, W / 2, 252, 60, { scale: slam(b, 9.5, 0.4) });
  },
};

const STARS = [8, 8.4, 8.8, 9.2, 9.6];

const voice = {
  id: "voice", beats: BEATS.voice, label: "lVoice",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    shaken(g, jolt(b, 2, 12) + jolt(b, 6, 10), Math.floor(s.t * 30), () => {
      g.sky("#f6d9ef", "#ffeecf", H);
      g.dots("rgba(255,255,255,0.5)", 40, 5, s.t * 10);
      // the customer, at home, in a gold frame
      g.rr(64, 176, 412, 408, 22, "#f2b632", INK, 5);
      c.save();
      c.beginPath();
      c.roundRect(82, 194, 376, 372, 12);
      c.clip();
      g.sky("#8fd0ff", "#ffe9c9", 566);
      g.oval(400, 250, 30, 30, "#ffd23f", INK, 4);
      c.fillStyle = "#e9c98a";
      c.fillRect(82, 480, 376, 100);
      // his stones, in the shape he likes
      for (let row = 0; row < 7; row++) for (let i = 0; i <= row; i++) stone(g, 366 + (i - row / 2) * 30, 330 + row * 26, 0.21);
      for (let row = 0; row < 4; row++) for (let i = 0; i <= row; i++) stone(g, 128 + (i - row / 2) * 26, 416 + row * 22, 0.18);
      g.mochi(FAN, "idle", 236, 590, 290, { ...bob(b, 0, 0.02) });
      c.restore();
      g.rr(82, 194, 376, 372, 12, null, INK, 3.5);
      g.chip(T.who, W / 2, 602, { size: 21, align: "center", scale: pop(b, 0.5, 0.3) });
      g.at(W / 2, 706, { scale: within(b, 2, 6) ? pop(b, 2, 0.3) : 0 }, () => {
        g.rr(-150, -52, 300, 104, 18, "#fffdf6", INK, 4);
        g.text(T.q1, 0, 2, 30, { max: 270 });
      });
      g.at(W / 2, 706, { scale: pop(b, 6, 0.3) }, () => {
        g.rr(-150, -52, 300, 104, 18, "#fffdf6", INK, 4);
        g.text(T.q2, 0, -18, 30, { max: 270 });
        STARS.forEach((at, i) => g.star(-88 + i * 44, 24, 17, "#ffd23f", { scale: pop(b, at, 0.3) }));
      });
      const up = jumpy(b, [3, 10.2]);
      g.mochi(HOST, "idle", 58, 836, 130, { ...bob(b, 0, 0.05) });
      g.mochi(AIDE, up ? "hurt" : "idle", 484, 836 - up * 30, 124, { flip: true });
      g.chip(T.gasp, 470, 650, { size: 22, fill: "#fff3c4", align: "center", scale: within(b, 3, 4.8) || within(b, 10.2, 11.6) ? pop(b, b < 6 ? 3 : 10.2, 0.2) : 0 });
      g.chip(T.personal, W / 2, 790, { size: 20, fill: "#fff3c4", align: "center", scale: pop(b, 11.4, 0.3) });
    });
  },
};

const price = {
  id: "price", beats: BEATS.price, label: "lPrice",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const cut = b >= 6.5; // the first price is struck out
    const ring = b >= 18;
    const gasps = [2.7, 7.3, 11.4, 15];
    shaken(g, jolt(b, 2, 18) + jolt(b, 5, 14) + jolt(b, 6.5, 20) + jolt(b, 10, 12) + jolt(b, 14, 12) + jolt(b, 21, 16) + (ring ? 1.5 : 0), Math.floor(s.t * 30), () => {
      studio(g, s);
      plinth(g, 292, 690, s.t);
      stone(g, 276, 686, 0.8, s.t * 1.6);
      if (b >= 10) stone(g, 344, lerp(300, 684, ease.in(seg(b, 9.7, 10))), 0.2); // the second stone
      if (b >= 14) bag(g, 204, lerp(200, 832, ease.in(seg(b, 13.7, 14))), 0.9);
      glints(g, s.t, 292, 640, 90, 3, 2);
      const up = jumpy(b, gasps);
      const sell = [2, 6.5, 10, 14, 21].some((at) => within(b, at - 0.2, at + 0.9));
      g.mochi(HOST, sell ? "attack" : b >= 30 ? "win" : "idle", 96, 800, 220, { ...bob(b, 0, ring ? 0.08 : 0.04) });
      g.mochi(AIDE, up || within(b, 28.4, 30) ? "hurt" : "idle", 458, 800 - up * 44, 190, { flip: true, ...(up ? {} : bob(b, 0.5, 0.05)) });
      // the board
      board(g, W / 2, 262, 440, 190, s.t * (ring ? 3 : 1));
      if (b < 2) g.text("???", W / 2, 264, 84, { fill: "rgba(90,58,44,0.3)" });
      else if (!cut) {
        g.at(W / 2, 266, { scale: slam(b, 2, 0.4) }, () => g.text(yen(T, 99800), 0, 0, 78, { max: 380, fill: "#e23d4b" }));
        if (b >= 6) g.line(W / 2 - 190 , 290, lerp(W / 2 - 190, W / 2 + 190, seg(b, 6, 6.3)), 240, INK, 9);
      } else {
        g.text(yen(T, 99800), W / 2, 208, 26, { max: 380, fill: "rgba(90,58,44,0.55)" });
        g.line(W / 2 - 66, 214, W / 2 + 66, 202, "#e23d4b", 4);
        g.at(W / 2, 282, { scale: slam(b, 6.5, 0.4) }, () => g.text(yen(T, 9980), 0, 0, 86, { max: 380, fill: "#e23d4b" }));
      }
      // the clock: it has been one minute to go all night
      const left = 59 - Math.floor(frac(s.t / 6) * 6);
      g.chip(`${T.clock} 0:${String(left).padStart(2, "0")}`, W / 2, 392, { size: 20, fill: frac(s.t * 2) < 0.5 ? "#ffe14d" : "#fff3c4", align: "center", scale: pop(b, 1, 0.3) });
      g.bubble(T.howMuch, 120, 566, { size: 26, scale: b < 1.9 ? pop(b, 0.3, 0.3) : 0, max: 230, side: 0.4 });
      g.chip(T.pebble, 372, 614, { size: 21, align: "center", scale: within(b, 11, 13.6) ? pop(b, 11, 0.25) : 0 });
      g.chip(T.bagFine, 196, 722, { size: 16, fill: "#fff3c4", align: "center", scale: within(b, 15.6, 21) ? pop(b, 15.6, 0.25) : 0 });
      gasps.forEach((at) => gasp(g, s, 450, 596, b, at, 1.3));
      if (ring) [[62, 448], [478, 440], [270, 436]].forEach(([x, y], i) => {
        if (b >= 18 + i * 0.4 && b < 25) g.at(x, y + Math.sin(b * 3 + i) * 5, { scale: pop(b, 18 + i * 0.4, 0.25) }, () => handset(g, 0, 0, s.t + i * 0.13));
      });
      g.bubble(T.what, 440, 592, { size: 24, scale: within(b, 28.4, 30) ? pop(b, 28.4, 0.25) : 0, max: 200, side: -0.5 });
      g.bubble(T.nothing, 120, 566, { size: 26, scale: pop(b, 30, 0.25), max: 230, side: 0.4 });
      // the small print, at a sporting speed
      if (b >= 25) {
        const run = T.fine.repeat(3);
        g.rr(-10, 802, W + 20, 30, 0, "rgba(29,22,34,0.82)", null, 0);
        g.font(15, 700);
        c.textAlign = "left";
        c.textBaseline = "middle";
        c.fillStyle = "#fff";
        c.fillText(run, W - (b - 25) * 700, 818);
      }
    });
    g.burst(W / 2, 520, 120, { scale: within(b, 5, 6.5) ? pop(b, 5, 0.3) : 0, fill: "#ffe14d", rot: 0.1 * Math.sin(b * 8) });
    g.telop(T.wait, W / 2, 520, 62, { fill: "#e23d4b", rim: "#e23d4b", scale: within(b, 5, 6.5) ? slam(b, 5, 0.3) : 0, max: 180 });
    if (within(b, 2, 2.6) || within(b, 6.5, 7.1)) g.flash(0.7 * (1 - seg(b, b < 5 ? 2 : 6.5, (b < 5 ? 2 : 6.5) + 0.4)));
    if (within(b, 10, 14)) g.telop(T.second, W / 2, 500, 46, { scale: slam(b, 10, 0.4) });
    if (within(b, 14, 18)) g.telop(T.bag, W / 2, 500, 50, { scale: slam(b, 14, 0.4) });
    if (within(b, 21, 28.2)) g.telop(T.left, W / 2, 560, 48, { fill: "#fff", scale: slam(b, 21, 0.4) * (1 + 0.03 * hop(b * 2)) });
  },
};

// The showroom: where the stones are, sorted so the near ones are drawn last.
const FIELD = Array.from({ length: 64 }, (_, i) => ({ x: rnd(i * 1.3 + 2), far: rnd(i * 2.1 + 5) })).sort((a, b) => a.far - b.far);

/** Outside the studio. `k` is beats since the cut. */
function showroom(g, s, k) {
  const { T } = s;
  const c = g.c;
  g.sky("#8fd0ff", "#e9f7ff", 520);
  g.puff(110, 250, 44, 0.9);
  g.puff(410, 330, 34, 0.9);
  c.beginPath();
  c.ellipse(300, 520, 500, 90, 0, Math.PI, 0);
  g.paint("#a9cf86", INK, 4);
  c.fillStyle = "#c8cfa0";
  c.fillRect(0, 516, W, H - 516);
  // the studio, with its aerial
  g.rr(388, 420, 130, 110, 6, "#c2408f", INK, 4);
  g.rr(410, 448, 34, 30, 4, "#ffe9a8", INK, 3);
  g.line(486, 420, 486, 372, INK, 4);
  g.line(472, 384, 500, 384, INK, 4);
  for (const { x, far } of FIELD) stone(g, -20 + x * (W + 40) - k * 5 * far, lerp(540, 846, far ** 1.4), lerp(0.14, 0.62, far));
  g.mochi(AIDE, "hurt", 120, 1000, 300, { rot: Math.sin(k * 1.5) * 0.02 });
  stone(g, 226, 800 - Math.sin(k * 2) * 6, 0.5);
  g.bubble(T.ground, 190, 656, { size: 27, scale: pop(k, 0.9, 0.3), max: 320, side: 0.3 });
  g.chip(T.outside, 22, 116, { size: 21, fill: "#fff3c4", scale: pop(k, 0.1, 0.3) });
}

const twist = {
  id: "twist", beats: BEATS.twist,
  draw(g, s) {
    const { b, T } = s;
    if (within(b, 8, 13)) {
      showroom(g, s, b - 8);
      return;
    }
    const held = b >= 6.4; // she has one in her hand
    const sold = b >= 24.6;
    shaken(g, jolt(b, 2, 18) + jolt(b, 14.2, 18) + jolt(b, 18, 18) + jolt(b, 24.6, 20), Math.floor(s.t * 30), () => {
      studio(g, s);
      plinth(g, 292, 690, s.t);
      stone(g, 292, 686, 0.8, s.t * 1.6);
      if (b < 6.4) stone(g, 404, 812, 0.3); // the one by her foot
      if (within(b, 5, 6.4)) {
        g.oval(404, 800, 40 + hop(b * 2) * 6, 22, null, "#ffe14d", 5);
        g.line(404, 740 - hop(b * 2) * 8, 404, 768 - hop(b * 2) * 8, "#ffe14d", 6);
      }
      const proud = within(b, 2, 5) || sold;
      tail(g, 96, 690, sold ? ease.back(seg(b, 24.6, 25.4)) : within(b, 14.2, 21) ? ease.back(seg(b, 14.2, 15)) : 0, s.t);
      g.mochi(HOST, proud ? "win" : within(b, 14.2, 15.2) || within(b, 18, 19) ? "attack" : "idle", 96, 800, 220, { ...bob(b, 0, proud ? 0.08 : 0.03) });
      const up = b < 2 ? hop(b * 2) * 0.5 : jumpy(b, [24.6]);
      const pose = b < 4.6 ? "win" : within(b, 4.6, 8) ? "idle" : sold ? "win" : within(b, 21, 24.6) ? "down" : "hurt";
      g.mochi(AIDE, pose, 448, 800 - up * 44, 200, { flip: true, rot: within(b, 4.8, 6.4) ? -0.16 : 0, ...(b < 4.6 || sold ? bob(b, 0.5, 0.06) : {}) });
      if (held && !sold) stone(g, 372, 716 - Math.sin(seg(b, 6.4, 6.9) * Math.PI) * 20, 0.34);
      if (within(b, 13, 14.2) || within(b, 21, 23.5)) sweat(g, 448, 606, b, 0.8);
      g.bubble(T.ten, 440, 576, { size: 30, scale: b < 2 ? pop(b, 0.3, 0.25) : 0, max: 230, side: -0.5 });
      g.bubble(T.hm, 440, 576, { size: 32, scale: within(b, 4.8, 8) ? pop(b, 4.8, 0.25) : 0, side: -0.5 });
      g.bubble(T.take, 440, 576, { size: 30, scale: within(b, 23.4, 24.6) ? pop(b, 23.4, 0.25) : 0, max: 230, side: -0.5 });
      // the postage
      if (b >= 18 && !sold) {
        board(g, 206, 446, 320, 150, s.t);
        g.text(T.ship, 206, 408, 24, { max: 270 });
        g.at(206, 464, { scale: slam(b, 18, 0.4) }, () => g.text(yen(T, 5000), 0, 0, 60, { max: 270, fill: "#e23d4b" }));
      }
      if (proud) glints(g, s.t, W / 2, 420, 240, 8, 12);
    });
    for (const at of [2, 24.6]) {
      if (!within(b, at, at === 2 ? 5 : 28)) continue;
      g.flash(0.8 * (1 - seg(b, at, at + 0.4)));
      g.burst(W / 2, 280, 150, { scale: pop(b, at, 0.3), fill: "#ff5a6e", rot: 0.06 * Math.sin(b * 6) });
      g.telop(T.sold, W / 2, 280, 60, { fill: "#fff", scale: slam(b, at, 0.3), max: 230 });
    }
    if (within(b, 21.2, 23.4)) [21.2, 21.9, 22.6].forEach((at, i) => g.chip("…", 400 + i * 34, 566 - i * 14, { size: 22, align: "center", scale: pop(b, at, 0.2) }));
    if (within(b, 14.2, 24.6)) {
      g.telop(T.premium, W / 2, 250, 46, { scale: slam(b, 14.2, 0.4) });
      g.burst(452, 372, 58, { scale: within(b, 15, 18) ? pop(b, 15, 0.3) : 0, fill: "#f2b632", rot: 0.2 });
      g.telop("WOW!", 452, 372, 32, { fill: "#fff", scale: within(b, 15, 18) ? pop(b, 15, 0.3) : 0, rot: 0.2, max: 92 });
    }
  },
};

// ------------------------------------------------------------------ the sound

const GROOVE = { drums: "k.hsk.hs", arp: 0.1, wave: "p25", lead: 0.26 };
/** The noise for a price: up a chord, quickly. */
const sting = { voices: [...seq("p50", ["G5", "C6", "E6", "G6."], { step: 0.06, v: 0.4 }), { w: "tri", f: note("C3"), t: 0, d: 0.3, v: 0.6 }] };
/** The audience, from a tin: "ooh!" */
const ooh = { voices: [262, 330, 392, 523].map((f, i) => ({ w: "soft", f, f2: f * 1.5, t: i * 0.012, d: 0.42, v: 0.3, env: "soft" })) };
const roll = (beats) => ({ voices: Array.from({ length: Math.round(beats * 4) }, (_, i) => ({ w: "noise", f: 2600, f2: 1500, t: (i * BEAT) / 4, d: 0.04, v: 0.12 + (0.2 * i) / (beats * 4) })) });
const bell = (at) => [at, { voices: [0, 0.07, 0.14, 0.21].map((t) => ({ w: "p50", f: 1320, t, d: 0.05, v: 0.35 })) }, 0.7];
const wow = (at, T) => [[at, { say: T.gasp, who: "aide" }, 0.9], [at, "huh", 0.4]];

const MUSIC = {
  logo: () => [...band(4, { chords: ["C"], drums: "k.s.k.sk", arp: 0.12 }), ...seq("p50", ["C5", "E5", "G5", "C6", "E6.", "G5", "C6."], { t: 0.08, step: 0.16, v: 0.34 })],
  hello: () => band(6, { ...GROOVE, chords: ["Cmaj7", "Am7"], riff: ["0-2-4-2-", "0-2-3-2-"] }),
  reveal: () => [
    ...band(2, { chords: ["G7"], drums: "k...k...", arp: 0.06, bass: 0.4 }),
    ...shifted(band(8, { ...GROOVE, chords: ["C", "F", "C", "G7"], riff: ["0-2-4-2-", "0-2-4-3-"], wave: "p50" }), 6),
  ],
  features: () => band(20, { ...GROOVE, chords: ["Dm7", "G7", "Cmaj7", "Am7"], riff: ["0-2-3-2-", "4-2-0-2-", "0-2-4-2-", "3-2-1-2-"] }),
  demo: () => [
    ...band(8, { ...GROOVE, chords: ["Fmaj7", "G7"], riff: ["0-2-3-2-", "0-2-4-2-"] }),
    ...shifted(band(1.5, { chords: ["Am7"], drums: "........", bass: 0.3, arp: 0.05 }), 8),
    ...shifted(band(2.5, { chords: ["Am7"], drums: "..h...h.", bass: 0.2, arp: 0 }), 9.5),
    ...shifted(band(3, { chords: ["Am"], drums: "k...s...", arp: 0.05, bass: 0.35, riff: ["4___3___"], wave: "tri", lead: 0.4 }), 12),
    ...shifted(band(7, { ...GROOVE, chords: ["C", "F", "G7", "C"], riff: ["0-2-4-2-", "0-2-3-2-"], wave: "p50" }), 15),
  ],
  voice: () => band(14, { chords: ["Fmaj7", "Em7", "Dm7", "G7"], drums: "k...s...", arp: 0.07, bass: 0.4, riff: ["0___2___", "1___3___"], wave: "soft", lead: 0.42 }),
  price: () => [
    ...band(2, { chords: ["Am7"], drums: "khkhkhkh", arp: 0.1, bass: 0.4 }),
    ...shifted(band(16, { ...GROOVE, chords: ["Dm7", "G7", "Cmaj7", "Am7"], riff: ["0-2-3-2-", "4-2-0-2-"] }), 2),
    ...shifted(band(14, { chords: ["Dm7", "G7", "C", "A7"], drums: "khshkhsh", arp: 0.14, riff: ["01234321", "02343234"], wave: "p25", lead: 0.24 }), 18),
  ],
  twist: () => [
    ...band(4.6, { ...GROOVE, chords: ["C", "F"], riff: ["0-2-4-2-", "0-2-3-2-"], wave: "p50" }),
    ...shifted(band(3, { chords: ["Am7"], drums: "..h...h.", bass: 0.25, arp: 0.04 }), 5),
    ...shifted(band(6.8, { ...GROOVE, chords: ["Dm7", "G7"], riff: ["0-2-3-2-", "0-2-4-2-"] }), 14.2),
    ...shifted(band(3.4, { ...GROOVE, chords: ["C", "G7"], riff: ["0-2-4-2-", "01234-4-"], wave: "p50" }), 24.6),
  ],
};

const CUES = {
  logo: () => [[0.2, "bighit", 0.7], [1, "bighit", 0.7], [1.9, "star", 0.6], [0.3, "special", 0.4]],
  hello: (T) => [[0, "turbo", 0.4], [1.1, "pon", 0.6], [1.2, "special", 0.4], [2.2, { say: T.tonight, who: "host" }, 0.9], [4.7, { say: T.maybe, who: "host", slow: true }, 0.9], [4.7, "bad", 0.35]],
  reveal: (T) => [
    [0.4, { say: T.drum, who: "host", slow: true }, 0.9], [2, roll(4), 0.9], [6, "bighit", 0.9], [6, sting, 0.8], [6, "swish", 0.8], [6.3, ooh, 0.8], ...wow(6.6, T),
    [8, "star", 0.6], [9.6, { say: T.just, who: "aide" }, 0.9], [11.5, { say: T.itIs, who: "host", slow: true }, 0.9], [11.5, "good", 0.4],
  ],
  features: (T) => [
    ...ROW.flatMap((at, i) => [[at, "select", 0.6], [at + 0.1, { say: T.feats[i], who: "host" }, 0.8], [at + 0.7, "pon", 0.7], [at + 0.8, "good", 0.4], ...wow(at + 1.2, T)]),
    [11.8, "star", 0.5], [13.5, "bighit", 0.9], [13.5, sting, 0.8], [13.8, ooh, 0.8], ...wow(14.2, T), [16.4, "pon", 0.5],
  ],
  demo: (T) => [
    [1, "hit", 0.9], [1, "bighit", 0.5], [2.4, { voices: tone("noise", 1200, 3200, 1.6, 0.25) }, 0.7], ...FLY.map((at) => [at, "swish", 0.7]), [3.4, "bighit", 0.7], [3.5, { say: T.holds, who: "host" }, 0.9], [4.8, "pon", 0.5], ...wow(5.8, T),
    [8, { say: T.also, who: "host", slow: true }, 0.9], [9.5, "bighit", 0.8], [9.6, { say: T.asRock, who: "host", slow: true }, 0.9], ...wow(10.8, T),
    [12.3, "bad", 0.5], [15, "bighit", 0.9], [15, sting, 0.8], [15.3, ooh, 0.8], ...wow(16.2, T), [18.6, "pon", 0.5],
  ],
  voice: (T) => [
    [0.5, "open", 0.5], [2, "bighit", 0.5], [2, { say: T.q1, who: "fan", slow: true }, 1], ...wow(3, T), [6, { say: T.q2, who: "fan", slow: true }, 1], ...STARS.map((at) => [at, "star", 0.5]), [10.2, { say: T.gasp, who: "aide" }, 0.8], [11.4, "pon", 0.5],
  ],
  price: (T) => [
    [0.3, { say: T.howMuch, who: "host", slow: true }, 0.9], [1, roll(1), 0.8], [2, "bighit", 0.9], [2, sting, 0.7], ...wow(2.7, T), [5, "bighit", 0.8], [5, { say: T.wait, who: "host" }, 1], [6, "swish", 0.8],
    [6.5, "bighit", 0.9], [6.5, sting, 0.8], [6.8, ooh, 0.8], ...wow(7.3, T), [10, "hit", 0.7], [10, sting, 0.7], [10.1, { say: T.second, who: "host" }, 0.9], [11, "pon", 0.4], ...wow(11.4, T),
    [14, "hit", 0.8], [14, sting, 0.7], [14.1, { say: T.bag, who: "host" }, 0.9], ...wow(15, T), [15.6, "pon", 0.4],
    ...[18, 19.2, 20.4, 22.8, 24].map(bell), [21, "bighit", 0.9], [21.1, { say: T.left, who: "host" }, 1], [21.3, ooh, 0.7],
    [25, { say: T.fine, who: "host" }, 0.55], [28.4, { say: T.what, who: "aide" }, 0.9], [30, { say: T.nothing, who: "host", slow: true }, 0.9], [30, "pon", 0.5],
  ],
  twist: (T) => [
    [0.3, { say: T.ten, who: "aide" }, 0.9], [2, "bighit", 0.9], [2, "win", 0.5], [2.1, { say: T.sold, who: "host" }, 0.9], [2.3, ooh, 0.8], [4.8, { say: T.hm, who: "aide", slow: true }, 0.9], [5, "huh", 0.6], [6.4, "pon", 0.6],
    [8, { voices: tone("noise", 900, 1400, 2, 0.14) }, 0.6], [8.3, { voices: seq("p12", ["E6", "-", "E6", "-", "-", "-", "E6", "-", "E6"], { step: 0.12, v: 0.12 }) }, 0.7], [8.9, { say: T.ground, who: "aide", slow: true }, 0.9],
    [13, "error", 0.5], [14.2, "bighit", 0.9], [14.2, sting, 0.7], [14.3, { say: T.premium, who: "host" }, 1], [15, "star", 0.6], [18, "bighit", 0.9], [18, "hit", 0.7], [18.1, { say: T.ship, who: "host" }, 0.9],
    ...[21.2, 21.9, 22.6].map((at) => [at, "count", 0.4]), [23.4, { say: T.take, who: "aide", slow: true }, 0.9], [24.6, "bighit", 0.9], [24.6, "win", 0.5], [24.7, { say: T.sold, who: "host" }, 0.9], [24.9, ooh, 0.8],
  ],
};

export const show = makeShow({
  id: "peacock-shop",
  host: HOST,
  text: TEXT,
  cast: [AIDE, FAN, BUYER, "panda", "rocket"],
  scenes: [logo, hello, reveal, features, demo, voice, price, twist, ctaScene(10)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("G4"), aide: note("B5"), fan: note("G3") },
  finish: strip,
  bar: "#ffe14d",
});
