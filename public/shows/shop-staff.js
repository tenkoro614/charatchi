// "Shop staff: Japan vs the USA", on Peacock Shopping (see peacock-shop.js): Peacock Mochi, who loves mirrors and
// cannot bear being ignored (public/cast.js), goes out as a customer and buys one hand mirror in each country. The
// one difference is how the staff treat a customer.
//   Japan: every member of staff shouts "Welcome!" while stocking the shelves with their backs to it (nobody looks,
//   even when it opens its tail), one mirror gets four questions (a bag? a point card? shall I heat it up?) and five
//   layers of wrapping, so it cannot see itself, and the send-off bow does not stop: three minutes, thirty minutes,
//   three hours later, with a bird nesting on the clerk.
//   The USA: the clerk LOVES its feathers and is its best friend in seconds (three facts, a hug), throws the mirror
//   over with no bag, and then "NEXT!!": the same best-friend routine, word for word, for Panda Mochi behind it.
// That night it unwraps the mirror (five layers) and finds the one who always looks at it: itself. And in the
// mirror, behind it, the Japanese clerk, who followed it home, still bowing.
// The staff are locals: Yomogi in Japan and Rocket Mochi in the USA, in shop aprons. Panda Mochi says nothing, as ever.
// Its music is its own, at 168 BPM: a quick tune in D for Japan, a country two-step in G for the USA, and a card that ends on G.
//   node scripts/make-show-video.mjs shop-staff ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { hop, bob, within, shaken, jolt, sweat, hotelRoom, ctaScene, band, shifted, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "peacock";
const JP = "mochi";
const US = "rocket";
const NEXT = "panda";
const CAP = "ballcap";


/** A shop apron with a name tag; `big` is the name written on a large tag with a heart, the American way. */
const apron = (fill, big = "") => (g, { mid, back, head }) => {
  const top = head.eyes + 60; // under the mouth
  if (back) {
    g.rr(mid - 16, top + 20, 32, 14, 6, fill, INK, 3);
    return;
  }
  // a narrow bib, and a wide skirt to the feet with a pocket
  g.path([[mid - 26, top], [mid + 26, top], [mid + 30, top + 22], [mid + 58, top + 26], [mid + 54, 224], [mid - 54, 224], [mid - 58, top + 26], [mid - 30, top + 22]]);
  g.paint(fill, INK, 3.5);
  g.line(mid - 58, top + 26, mid + 58, top + 26, INK, 3);
  g.rr(mid - 20, top + 36, 40, 18, 5, "rgba(255,255,255,0.35)", INK, 2.5);
  if (big) {
    g.rr(mid - 22, top + 2, 44, 17, 5, "#fff", INK, 2.5);
    g.text(big, mid, top + 11, 8.5, { max: 38 });
    g.heart(mid - 22, top + 3, 6, "#ff6b8b", 1);
  } else g.rr(mid - 6, top + 4, 22, 12, 3, "#fff", INK, 2.5);
};
const APRON_J = apron("#7cc58f");
const APRON_U = apron("#e8545f", "HI!");

/** A nest with a little bird in it, on top of a head (it bows with the head). */
const nest = (g, { mid, head }) => {
  g.oval(mid + 8, head.brim - 4, 34, 12, "#b07a48", INK, 3.5);
  for (const dx of [-20, -4, 14]) g.line(mid + dx, head.brim - 10, mid + dx + 16, head.brim + 2, "rgba(90,58,44,0.6)", 2);
  g.oval(mid + 12, head.brim - 22, 15, 12, "#ffd23f", INK, 3);
  g.path([[mid + 25, head.brim - 25], [mid + 36, head.brim - 21], [mid + 25, head.brim - 18]]);
  g.paint("#ff9a3d", INK, 2);
  g.oval(mid + 16, head.brim - 25, 2.5, 2.5, INK, null, 0);
};

const TEXT = {
  ja: {
    channel: "くじゃく つうはん", make: "おきゃくさまの\nおなりよ〜！",
    title1: "みせの ひと", title2: "にほん vs\nアメリカ", title3: "くらべてみた！", wild: "ちがいすぎ",
    lJapan: "にほんの みせ", sign: "みせ", bagText: "ありがとう", pose: "わたくしよ〜！",
    hello: "いらっしゃいませ〜！", helloCount: "いらっしゃいませ ×", nobody: "だれも こっちを\nみてない",
    lPay: "おかいけい", one: "この かがみ ください", q: ["ふくろ\nおつけしますか？", "ポイントカードは？", "あたためますか？", "レシートは？"], heat: "かがみを！？",
    wrapped: "ほうそう ×", cantSee: "じぶんが\nみえない…",
    lBye: "おみおくり", thanks: "ありがとう\nございました〜", later: ["3ぷんご", "30ぷんご", "3じかんご"], still: "まだ おじぎ\nしてる！", peko: "ぺこ", forever: "おじぎが\nおわらない",
    lUsa: "アメリカの みせ", hey: "HEY BUDDY!\nその はね さいこう！", noticed: "まあ！\nわかる！？", story: ["バディって よんで！", "いぬが 3びき！", "とり だいすき！"],
    meter: "なかよしど", hug: "ハグ！", best: "もう しんゆう\nだね！", seen: "こんなに\nみてくれるなんて…！",
    lTill: "アメリカの レジ", toss: "ほい！", noBag: "ふくろ なし", great: "いい いちにちを、\nバディ！", nextCall: "NEXT!!",
    heyPanda: "HEY BUDDY!\nその みみ さいこう！", nod: "……（うなずく）", thirty: "しんゆうって\n30びょう…？",
    lNight: "そのよる", board: ["にほん：かおは みないけど\nおじぎは おわらない", "アメリカ：じっと みてくれるけど\nすぐ NEXT!"],
    look: "ずっと わたくしを\nみてくれるのは…", me: "わたくしだけ！", followed: "ついて\nきてたの！？",
    ctaLine: "ふくろも チップも いりません", next: "つぎは どの おみせ？",
  },
  en: {
    channel: "Peacock Shopping", make: "Make way!\nA CUSTOMER is here!",
    title1: "Shop staff", title2: "JAPAN\nvs USA", title3: "(SO different)", wild: "WOW",
    lJapan: "A shop in JAPAN", sign: "SHOP", bagText: "THANK YOU", pose: "It is I!",
    hello: "Irasshaimase!", helloCount: "\"Welcome!\" ×", nobody: "Nobody even\nlooked at me",
    lPay: "At the till", one: "This mirror, please", q: ["Would you\nlike a bag?", "Point card?", "Shall I heat\nit up?", "Receipt?"], heat: "It's a MIRROR!?",
    wrapped: "Wrapped ×", cantSee: "Now I can't\nsee myself...",
    lBye: "The send-off", thanks: "Thank you\nvery much!", later: ["3 minutes later", "30 minutes later", "3 hours later"], still: "STILL\nbowing!", peko: "bow", forever: "The bowing\nnever ends",
    lUsa: "A shop in the USA", hey: "HEY BUDDY!\nLOVE the feathers!!", noticed: "Oh! You\nNOTICED!?", story: ["Call me BUDDY!", "I have 3 dogs!", "I LOVE birds!"],
    meter: "Friendship", hug: "HUG!", best: "We're BEST\nFRIENDS now!", seen: "Finally, someone\nSEES me...!",
    lTill: "At the till", toss: "Here ya go!", noBag: "No bag", great: "Have a GREAT\nday, buddy!", nextCall: "NEXT!!",
    heyPanda: "HEY BUDDY!\nLOVE the ears!!", nod: "... (nods)", thirty: "Best friends...\nfor 30 seconds?",
    lNight: "That night", board: ["JAPAN: never looks at you,\nnever stops bowing", "USA: looks right at you,\nthen NEXT!"],
    look: "The only one who\nalways looks at me...", me: "...is ME!", followed: "You FOLLOWED\nme home!?",
    ctaLine: "No bag, no tip. Free to play", next: "Which shop next?",
  },
};

// ------------------------------------------------------------------ props


/** A shelf of goods, `w` wide, standing on (x, y); `kind` picks the colours. */
function shelf(g, x, y, w, kind = 0) {
  g.rr(x, y - 330, w, 330, 8, "#e9dccb", INK, 4);
  for (let row = 0; row < 3; row++) {
    const top = y - 310 + row * 104;
    g.line(x + 6, top + 92, x + w - 6, top + 92, INK, 4);
    for (let i = 0; i * 34 + 14 < w - 20; i++) {
      const colours = ["#ffd23f", "#8fd3ff", "#ff9a8a", "#9fe0a8", "#c9b6ff", "#fffdf6"];
      const fill = colours[Math.floor(rnd(kind * 50 + row * 13 + i) * colours.length)];
      const h = 44 + rnd(kind * 70 + row * 7 + i) * 40;
      g.rr(x + 14 + i * 34, top + 92 - h, 28, h, 5, fill, INK, 3);
    }
  }
}

/** The inside of a shop: shelves along the wall and the floor. `us` makes it the American one, with bunting. */
function shopInside(g, { us = false, shift = 0 } = {}) {
  const c = g.c;
  g.fill(us ? "#fff1d9" : "#f4fbff");
  c.fillStyle = us ? "#d9c3a5" : "#dfe8ef";
  c.fillRect(0, 700, W, H - 700);
  g.line(0, 700, W, 700, INK, 4);
  for (let i = -1; i < 4; i++) shelf(g, ((((i * 210 - shift) % 840) + 840) % 840) - 210, 700, 190, i + (us ? 5 : 0) + Math.floor((i * 210 - shift) / 840) * 4);
  if (us) {
    for (let i = 0; i < 9; i++) {
      const x = i * 68 - 10;
      g.path([[x, 196], [x + 68, 196], [x + 34, 240]]);
      g.paint(["#e8545f", "#fffdf6", "#3c5a9a"][i % 3], INK, 3);
      if (i % 3 === 2) g.star(x + 34, 210, 8, "#fff");
    }
  } else {
    // the lights in rows on the ceiling, as bright as an operating theatre
    for (let i = 0; i < 4; i++) g.rr(30 + i * 130, 196, 100, 16, 8, "#fffdf6", INK, 3);
  }
}

/** The counter and its till, the top edge at height y. */
function counter(g, x, y, w) {
  g.rr(x, y, w, H - y + 20, 10, "#c98a5a", INK, 5);
  g.rr(x, y, w, 26, 8, "#e0a874", INK, 4);
  g.rr(x + w - 130, y - 76, 96, 70, 10, "#59606d", INK, 4);
  g.rr(x + w - 120, y - 66, 76, 30, 5, "#bdf0c4", INK, 3);
}

/** A bar that fills up with how close the two are, 0…100. */
function meter(g, x, y, value, label) {
  g.chip(label, x - 160, y - 46, { size: 20, fill: "#fff3c4" });
  g.rr(x - 160, y - 20, 320, 40, 20, "#fffdf6", INK, 4);
  if (value > 1) g.rr(x - 156, y - 16, (312 * value) / 100, 32, 16, "#ff6b8b", null, 0);
  g.text(`${Math.round(value)}%`, x, y + 2, 24, { max: 120 });
  g.heart(x + 182, y, 22, "#ff6b8b", 1);
}

/** The street outside the Japanese shop, at `time` 0 (day) … 1 (dusk) … 2 (night), with `sign` over its door. */
function street(g, time, sign) {
  const c = g.c;
  const sky = time < 1 ? ["#8fd0ff", "#e9f7ff"] : time < 2 ? ["#ff9a6a", "#ffe0a8"] : ["#2b2a5a", "#6a548f"];
  g.sky(sky[0], sky[1], 720);
  if (time >= 2) for (let i = 0; i < 16; i++) g.star(30 + rnd(i) * (W - 60), 160 + rnd(i + 30) * 300, 4 + rnd(i + 9) * 4, "#fff6c9");
  for (let i = 0; i < 3; i++) g.rr(250 + i * 110, 440 - rnd(i) * 90, 96, 300, 6, time >= 2 ? "#4a3f72" : "#d9e2ea", INK, 4);
  c.fillStyle = time >= 2 ? "#5a5470" : "#d9d3c8";
  c.fillRect(0, 740, W, H - 740);
  g.line(0, 740, W, 740, INK, 4);
  // the shop front: a sign, a glass door, light from inside
  g.rr(-20, 330, 250, 420, 8, "#fffdf6", INK, 5);
  g.rr(-20, 330, 250, 70, 8, "#7cc58f", INK, 5);
  g.text(sign, 105, 366, 38, { fill: "#fff", max: 220 });
  g.rr(14, 430, 180, 310, 6, time >= 2 ? "#fff3b0" : "#dff1ff", INK, 4);
  g.line(104, 430, 104, 740, INK, 4);
}

// ------------------------------------------------------------------ the scenes

/** A hand mirror with its handle down, the bottom of the handle at (x, y). `inside` draws what it shows. */
function mirror(g, x, y, scale = 1, rot = 0, inside = null) {
  const c = g.c;
  g.at(x, y, { scale, rot }, () => {
    g.rr(-9, -70, 18, 70, 8, "#c98a5a", INK, 3.5);
    g.oval(0, -116, 46, 52, "#f2b632", INK, 4);
    g.oval(0, -116, 36, 42, "#dff1ff", INK, 3);
    if (inside) {
      c.save();
      c.beginPath();
      c.ellipse(0, -116, 34, 40, 0, 0, Math.PI * 2);
      c.clip();
      inside();
      c.restore();
    }
    g.line(-20, -136, -8, -148, "rgba(255,255,255,0.9)", 5);
  });
}

/** The mirror after `k` layers of wrapping: paper, a box, a ribbon, a bag (with `words` on it), and a rain cover. */
function parcel(g, x, y, k, scale = 1, words = "") {
  g.at(x, y, { scale }, () => {
    if (k < 1) return mirror(g, 0, 0, 0.7);
    if (k < 2) return g.rr(-46, -120, 92, 120, 10, "#ffc2d1", INK, 3.5);
    if (k < 4) {
      g.rr(-62, -130, 124, 130, 6, "#d8a46f", INK, 4);
      if (k >= 3) {
        g.rr(-8, -130, 16, 130, 0, "#e8545f", INK, 3);
        g.oval(-12, -134, 14, 9, "#e8545f", INK, 3);
        g.oval(12, -134, 14, 9, "#e8545f", INK, 3);
      }
      return;
    }
    for (const side of [-1, 1]) {
      g.c.beginPath();
      g.c.arc(side * 30, -170, 20, Math.PI, 0);
      g.paint(null, INK, 4);
    }
    g.path([[-80, -170], [80, -170], [72, 0], [-72, 0]]);
    g.paint("#fffdf6", INK, 4);
    g.text(words, 0, -84, 18, { max: 130 });
    if (k >= 5) {
      g.rr(-96, -206, 192, 214, 22, "rgba(190,226,255,0.45)", INK, 3.5);
      for (let i = 0; i < 4; i++) g.line(-70 + i * 46, -190, -82 + i * 46, -160, "rgba(255,255,255,0.8)", 4);
    }
  });
}

/** Twinkles round somebody who is very pleased with itself. */
function sparkle(g, x, y, b, r = 120) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + b * 0.8;
    g.star(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7, 10 + 6 * Math.abs(Math.sin(b * 3 + i)), "#ffe14d");
  }
}

const clampX = (x) => Math.max(110, Math.min(W - 110, x));

// ------------------------------------------------------------------ the scenes

const open = {
  id: "open", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    shaken(g, jolt(b, 3, 14) + jolt(b, 4, 14) + jolt(b, 5, 14), Math.floor(s.t * 30), () => {
      g.rays(W / 2, 600, { turn: s.t * 0.6, a: "#c9b6ff", b: "#b39cff" });
      g.dots("rgba(255,255,255,0.28)", 44, 5, s.t * 24);
      if (b < 3) {
        const up = ease.back(seg(b, 0, 0.9));
        g.mochi(HOST, "win", W / 2, lerp(1500, 930, up), 500, { ...bob(b, 0, 0.08) });
        sparkle(g, W / 2, 640, b, 230);
        g.bubble(T.make, 270, 360, { size: 40, scale: pop(b, 0.7), max: 440 });
      } else {
        g.mochi(JP, "win", 78, lerp(1200, 905, ease.back(seg(b, 5.2, 6))), 190, { ...bob(b), wear: APRON_J });
        g.mochi(US, "win", 196, lerp(1200, 905, ease.back(seg(b, 5.5, 6.3))), 190, { ...bob(b, 0.5), wear: [CAP, APRON_U] });
        g.mochi(HOST, "win", 410, 900, 250, { ...bob(b, 0, 0.1) });
        g.telop(T.title1, W / 2, 262, 62, { fill: "#fff", scale: slam(b, 3) });
        g.telop(T.title2, W / 2, 408, s.lang === "ja" ? 100 : 84, { scale: slam(b, 4) });
        g.telop(T.title3, W / 2, 556, 66, { fill: "#fff", scale: slam(b, 5) });
        g.burst(432, 168, 74, { scale: pop(b, 6, 0.5), rot: 0.2 + 0.05 * Math.sin(b * 6) });
        g.telop(T.wild, 432, 168, 40, { fill: "#fff", scale: pop(b, 6, 0.5), rot: 0.2, max: 112 });
      }
    });
    if (b >= 3) g.flash(0.9 * (1 - seg(b, 3, 3.5)));
  },
};

const POPS = [
  { at: 3, x: 70, y: 560, h: 150, from: "shelf" },
  { at: 4, x: 470, y: 520, h: 140, from: "door" },
  { at: 5, x: 290, y: 760, h: 120, from: "box" },
  { at: 6, x: 190, y: 330, h: 120, from: "ceiling" },
  { at: 7, x: 400, y: 800, h: 130, from: "floor" },
];

const jEnter = {
  id: "jEnter", beats: 12, label: "lJapan",
  draw(g, s) {
    const { b, T } = s;
    shaken(g, jolt(b, 9.5, 14), Math.floor(s.t * 30), () => {
      shopInside(g);
      // the clerk at the counter, stocking a shelf behind it, back to us
      g.mochi(JP, within(b, 1.5, 2.3) ? "back-attack" : "back-idle", 400, 640, 220, { ...bob(b), wear: APRON_J });
      counter(g, 250, 600, 310);
      POPS.forEach((p) => {
        const up = ease.back(seg(b, p.at, p.at + 0.4));
        if (up <= 0) return;
        const y = p.from === "ceiling" ? lerp(140, p.y, up) : p.y + (1 - up) * p.h;
        if (p.from === "box") g.rr(p.x - 70, p.y - 40, 140, 100, 6, "#d8a46f", INK, 4);
        g.mochi(JP, within(b, p.at, p.at + 0.8) ? "back-attack" : "back-idle", p.x, y, p.h, { wear: APRON_J, rot: p.from === "ceiling" ? Math.PI : 0 });
        if (p.from === "box") g.rr(p.x - 70, p.y + 20, 140, 60, 6, "#d8a46f", INK, 4);
        if (p.from === "ceiling") g.rr(p.x - 76, 186, 152, 24, 4, "#e2ecf2", INK, 4);
        if (within(b, p.at + 0.1, p.at + 1.4)) g.chip(T.hello, clampX(p.x), p.from === "ceiling" ? 470 : p.y - p.h - 30, { size: 20, align: "center", fill: "#fff3c4", scale: pop(b, p.at + 0.1, 0.25) });
      });
      // the customer through the door, and its best pose, for nobody
      const walk = ease.out(seg(b, 0, 1.4));
      const posing = within(b, 8, 9.5);
      g.mochi(HOST, b < 8 ? "idle" : posing ? "win" : "down", lerp(-120, 150, walk), 900 - hop(b * 2) * (walk < 1 ? 10 : 0), 240, { ...bob(b, 0.5), sy: b >= 9.5 ? 0.9 : 1 });
      if (posing) sparkle(g, 150, 780, b, 150);
      if (posing) g.bubble(T.pose, 160, 630, { size: 28, scale: pop(b, 8, 0.3), side: 0.3 });
      if (b >= 9.5) sweat(g, 200, 700, b);
      if (within(b, 1.5, 3)) g.bubble(T.hello, 400, 380, { size: 26, scale: pop(b, 1.5, 0.3), max: 300, side: 0.3 });
    });
    if (b >= 1.5 && b < 9.5) {
      const n = 1 + POPS.filter((p) => b >= p.at + 0.1).length;
      const last = [1.5, ...POPS.map((p) => p.at + 0.1)].findLast((at) => b >= at);
      g.telop(`${T.helloCount}${n}`, W / 2, 290, 46, { scale: 1 + 0.25 * (1 - seg(b, last, last + 0.4)) });
    }
    if (b >= 9.5) g.telop(T.nobody, W / 2, 300, 56, { fill: "#fff", scale: slam(b, 9.5, 0.4) });
  },
};

const ASKS = [2, 3.5, 5, 7.5];
const WRAPS = [8.5, 9.3, 10, 10.7, 11.4];

const jPay = {
  id: "jPay", beats: 14, label: "lPay",
  draw(g, s) {
    const { b, T } = s;
    const heat = within(b, 6, 7.5);
    shaken(g, jolt(b, 6, 18) + jolt(b, 11.4, 12), Math.floor(s.t * 30), () => {
      shopInside(g);
      const asking = ASKS.findLast((at) => b >= at);
      const wrapping = b >= 8.5 && b < 12;
      g.mochi(JP, wrapping ? "attack" : asking !== undefined && b < asking + 0.6 ? "win" : "idle", 400, 640, 230, { ...bob(b), wear: APRON_J, rot: Math.sin(b * Math.PI * 4) * (wrapping ? 0.05 : 0) });
      counter(g, 220, 600, 340);
      const k = WRAPS.filter((at) => b >= at).length;
      parcel(g, 330, 612, k, k >= 4 ? 0.8 : 1, T.bagText);
      g.mochi(HOST, heat ? "hurt" : b >= 12.5 ? "down" : "idle", 120, 900, 260, { ...bob(b, 0.5) });
      if (heat) sweat(g, 170, 660, b);
      g.bubble(T.one, 150, 600, { size: 26, scale: within(b, 0.3, 2) ? pop(b, 0.3, 0.3) : 0, max: 260, side: 0.3 });
      ASKS.forEach((at, i) => {
        const until = ASKS[i + 1] ?? 8.5;
        if (within(b, at, until)) g.bubble(T.q[i], 390, 360, { size: 28, scale: pop(b, at, 0.25), max: 290, side: 0.3 });
      });
      if (heat) g.bubble(T.heat, 150, 600, { size: 30, scale: pop(b, 6, 0.25), max: 260, side: 0.3 });
      if (within(b, 8.5, 12.5)) for (let i = 0; i < 6; i++) g.line(330 + Math.cos(i + b * 9) * 130, 520 + Math.sin(i + b * 9) * 70, 330 + Math.cos(i + b * 9) * 160, 520 + Math.sin(i + b * 9) * 90, "#fff", 5);
      g.bubble(T.cantSee, 150, 600, { size: 28, scale: pop(b, 12.5, 0.3), max: 260, side: 0.3 });
    });
    if (heat) g.flash(0.6 * (1 - seg(b, 6, 6.4)));
    if (b >= 8.5) {
      const k = WRAPS.filter((at) => b >= at).length;
      const last = WRAPS.findLast((at) => b >= at);
      g.telop(`${T.wrapped}${k}`, W / 2, 250, 58, { scale: 1 + 0.3 * (1 - seg(b, last, last + 0.4)) });
    }
  },
};

const LATER = [2.5, 5, 7.5];

const jBow = {
  id: "jBow", beats: 12, label: "lBye",
  draw(g, s) {
    const { b, T } = s;
    const stage = LATER.filter((at) => b >= at).length; // 0 now, 1…3 later
    const time = stage <= 1 ? 0 : stage === 2 ? 1 : 2;
    const both = b >= 9.5;
    const beat = Math.floor((b - 9.5) * 2) % 2;
    shaken(g, jolt(b, 7.5, 12), Math.floor(s.t * 30), () => {
      street(g, time, T.sign);
      const down = stage === 0 ? ease.out(seg(b, 0.2, 0.8)) : 1;
      const bow = both ? (beat ? 1.15 : 0.9) : down;
      g.mochi(JP, "idle", 120, 790, 220, { rot: 0.55 * bow, sy: 1 - 0.08 * bow, wear: stage >= 3 ? [APRON_J, nest] : APRON_J });
      if (stage === 0) {
        const away = ease.inOut(seg(b, 0.8, 2.4));
        g.mochi(HOST, b < 1.6 ? "idle" : "win", lerp(270, 470, away), 900 - hop(b * 2) * 12, lerp(250, 180, away), {});
        g.bubble(T.thanks, 160, 440, { size: 26, scale: pop(b, 0.2, 0.3), max: 260, side: -0.3 });
      } else {
        // it peeps back in from the edge, each time a little more worried
        const peep = ease.out(seg(b, LATER[stage - 1], LATER[stage - 1] + 0.5));
        g.mochi(HOST, both ? "idle" : "hurt", lerp(W + 140, 430, peep), 900, 210, { rot: both ? (beat ? -0.45 : -0.3) : -0.12, sy: both ? 0.94 : 1 });
        if (!both) g.chip(T.later[stage - 1], W / 2, 170, { size: 26, align: "center", fill: "#fff3c4", scale: pop(b, LATER[stage - 1], 0.3) });
        if (!both) sweat(g, 440, 700, b);
      }
      if (both) {
        g.chip(T.peko, 120, 520, { size: 22, align: "center", scale: beat ? 1 : 0 });
        g.chip(T.peko, 430, 640, { size: 22, align: "center", scale: beat ? 0 : 1 });
      }
    });
    if (within(b, 8, 9.5)) g.telop(T.still, W / 2, 330, 70, { scale: slam(b, 8, 0.4), rot: -0.04 });
    if (b >= 10.4) g.telop(T.forever, W / 2, 280, 62, { fill: "#fff", scale: slam(b, 10.4, 0.4) });
  },
};

const STORY = [[4, 110, 330], [4.8, 400, 300], [5.6, 270, 440]];
const FILLS = ["#fff3c4", "#dff1ff", "#ffd9d0"];

const uEnter = {
  id: "uEnter", beats: 12, label: "lUsa",
  draw(g, s) {
    const { b, T } = s;
    const rush = ease.back(seg(b, 0.6, 1.1));
    const hug = within(b, 7.4, 9);
    const glow = within(b, 2.6, 4) || b >= 9;
    shaken(g, jolt(b, 1, 20) + jolt(b, 7.4, 14), Math.floor(s.t * 30), () => {
      shopInside(g, { us: true });
      counter(g, 330, 640, 230);
      const walk = ease.out(seg(b, 0, 0.8));
      const close = hug ? 70 : 0;
      g.mochi(HOST, glow || hug ? "win" : b > 1 ? "hurt" : "idle", lerp(-120, 150, walk) + close * 0.3, 900, 250, { ...bob(b, 0.5) });
      if (glow) sparkle(g, 150, 780, b, 150);
      g.mochi(US, b > 1 ? "win" : "idle", lerp(450, 340, rush) - close, 900 - hop(b * 2) * 14, 250, { ...bob(b), wear: [CAP, APRON_U], rot: hug ? -0.2 : 0 });
      if (hug) for (let i = 0; i < 5; i++) g.heart(160 + i * 50, 600 - ((b * 120 + i * 40) % 160), 14, "#ff6b8b", 1);
      g.bubble(T.hey, 370, 540, { size: 28, scale: within(b, 1, 2.6) ? pop(b, 1, 0.25) : 0, max: 330, side: -0.3 });
      g.bubble(T.noticed, 160, 610, { size: 28, scale: within(b, 2.6, 4) ? pop(b, 2.6, 0.25) : 0, max: 260, side: 0.3 });
      STORY.forEach(([at, x, y], i) => {
        if (within(b, at, 7.4)) g.chip(T.story[i], x, y, { size: 22, align: "center", fill: FILLS[i], scale: pop(b, at, 0.25) });
      });
      g.bubble(T.best, 370, 540, { size: 30, scale: within(b, 9, 10.5) ? pop(b, 9, 0.25) : 0, max: 300, side: -0.3 });
      g.bubble(T.seen, 170, 600, { size: 26, scale: pop(b, 10.5, 0.3), max: 300, side: 0.3 });
      meter(g, W / 2, 230, 100 * ease.out(seg(b, 1, 9)), T.meter);
    });
    if (hug) g.telop(T.hug, W / 2, 400, 70, { fill: "#ff8fa3", scale: slam(b, 7.4, 0.35) });
  },
};

const uNext = {
  id: "uNext", beats: 12, label: "lTill",
  draw(g, s) {
    const { b, T } = s;
    const nexted = b >= 3.5;
    const shove = ease.out(seg(b, 3.5, 4.1));
    const drop = ease.in(seg(b, 3.6, 4.4));
    const fly = seg(b, 0.5, 1.2);
    shaken(g, jolt(b, 3.5, 26), Math.floor(s.t * 30), () => {
      shopInside(g, { us: true });
      counter(g, 330, 640, 230);
      // the next customer steps up, and gets the very same welcome
      if (nexted) g.mochi(NEXT, "idle", lerp(W + 140, 450, ease.out(seg(b, 3.6, 4.4))), 900, 220, { sy: within(b, 8.8, 10) ? 1 - 0.06 * hop(b * 2) : 1 });
      g.mochi(US, b < 1.2 ? "attack" : "win", nexted ? lerp(380, 300, shove) : 380, 900 - hop(b * 2) * 12, 250, { ...bob(b), wear: [CAP, APRON_U], flip: nexted });
      g.mochi(HOST, !nexted ? "win" : b < 9.5 ? "hurt" : "down", lerp(150, 80, shove), 900, 250, { ...bob(b, 0.5), rot: -0.15 * shove, sy: b >= 9.5 ? 0.9 : 1 });
      if (fly < 1) mirror(g, lerp(380, 190, fly), lerp(640, 700, fly) - Math.sin(fly * Math.PI) * 220, 0.6, fly * 8);
      else mirror(g, nexted ? lerp(190, 120, shove) : 190, 720, 0.6, nexted ? -0.3 : 0.2);
      if (within(b, 1.2, 3.5)) g.chip(T.noBag, W / 2, 330, { size: 28, align: "center", fill: "#ffd9d0", scale: pop(b, 1.2, 0.3) });
      g.bubble(T.toss, 380, 540, { size: 30, scale: within(b, 0.5, 2) ? pop(b, 0.5, 0.25) : 0, side: -0.3 });
      g.bubble(T.great, 380, 540, { size: 28, scale: within(b, 2, 3.5) ? pop(b, 2, 0.25) : 0, max: 300, side: -0.3 });
      g.bubble(T.heyPanda, 330, 540, { size: 28, scale: within(b, 5, 6.3) ? pop(b, 5, 0.25) : 0, max: 330, side: 0.3 });
      STORY.forEach(([at, x, y], i) => {
        if (within(b, at + 2.3, 10)) g.chip(T.story[i], x, y + 50, { size: 22, align: "center", fill: FILLS[i], scale: pop(b, at + 2.3, 0.25) });
      });
      g.bubble(T.best, 330, 540, { size: 28, scale: within(b, 8, 9.5) ? pop(b, 8, 0.25) : 0, max: 300, side: 0.3 });
      if (within(b, 8.8, 10)) g.chip(T.nod, 450, 640, { size: 22, align: "center", scale: pop(b, 8.8, 0.25) });
      g.bubble(T.thirty, 170, 600, { size: 26, scale: pop(b, 9.8, 0.3), max: 300, side: 0.3 });
      meter(g, W / 2, 230, 100 * (1 - drop), T.meter);
    });
    if (within(b, 3.5, 5)) {
      g.flash(0.8 * (1 - seg(b, 3.5, 3.9)));
      g.telop(T.nextCall, W / 2, 400, 120, { fill: "#ff6b6b", scale: slam(b, 3.5, 0.35), rot: -0.05 });
    }
  },
};

const UNWRAP = [3.8, 4.3, 4.8, 5.3, 5.8];

const home = {
  id: "home", beats: 14, label: "lNight",
  draw(g, s) {
    const { b, T } = s;
    const left = 5 - UNWRAP.filter((at) => b >= at).length;
    const held = ease.back(seg(b, 6.2, 6.8));
    const clerk = ease.out(seg(b, 10, 10.8));
    const caught = b >= 11.4;
    shaken(g, jolt(b, 8, 12) + jolt(b, 11.4, 20), Math.floor(s.t * 30), () => {
      hotelRoom(g);
      g.mochi(HOST, caught ? "hurt" : b >= 6.2 ? "win" : b >= 3.5 ? "attack" : "idle", 150, 960, 320, { ...bob(b) });
      if (b < 6.2 && b >= 3.5) {
        parcel(g, 360, 900, left, 1, T.bagText);
        UNWRAP.forEach((at) => g.puff(360 + Math.sin(at * 9) * 60, 760, 46 * ease.out(seg(b, at, at + 0.4)), 1 - seg(b, at + 0.2, at + 0.8)));
      }
      if (held > 0) {
        mirror(g, 330, 880, 2 * held, -0.06, () => {
          // what the mirror shows: the customer, and later who is standing behind it
          if (b >= 9.4) g.mochi(JP, "idle", 22, -72, 56, { rot: 0.55, wear: [APRON_J, nest] });
          g.mochi(HOST, caught ? "hurt" : "win", -6, -60, 84, { flip: true });
        });
        if (within(b, 8, 11.4)) sparkle(g, 330, 650, b, 140);
      }
      // and here it is for real, come in from the right, bowing all the way
      if (clerk > 0) g.mochi(JP, "idle", lerp(W + 160, 465, clerk), 960, 220, { rot: -0.55, sy: 0.92, flip: true, wear: [APRON_J, nest] });
      if (within(b, 0.3, 3.5)) {
        g.at(W / 2, 400, { scale: pop(b, 0.3, 0.4) }, () => {
          g.rr(-250, -130, 500, 260, 22, "#fffdf6", INK, 5);
          g.text(T.board[0], 0, -62, 25, { max: 460 });
          if (b >= 1.6) g.text(T.board[1], 0, 62, 25, { max: 460, fill: "#c8323c" });
          g.line(-220, 0, 220, 0, "rgba(90,58,44,0.3)", 3);
        });
      }
      g.bubble(T.look, 200, 520, { size: 26, scale: within(b, 6.6, 8) ? pop(b, 6.6, 0.3) : 0, max: 320, side: 0.3 });
      if (within(b, 10.4, 11.4)) g.chip(T.thanks.replace("\n", ""), 400, 760, { size: 20, align: "center", fill: "#fff3c4", scale: pop(b, 10.4, 0.25) });
    });
    if (within(b, 3.5, 6.2)) g.telop(`${T.wrapped}${left}`, W / 2, 250, 58, { scale: 1 + 0.3 * (1 - seg(b, UNWRAP.findLast((at) => b >= at) ?? 3.5, (UNWRAP.findLast((at) => b >= at) ?? 3.5) + 0.4)) });
    if (within(b, 8, 10.4)) g.telop(T.me, W / 2, 270, 80, { scale: slam(b, 8, 0.4), rot: -0.04 });
    if (caught) {
      g.flash(0.7 * (1 - seg(b, 11.4, 11.8)));
      g.telop(T.followed, W / 2, 260, 66, { fill: "#ff6b6b", scale: slam(b, 11.4, 0.35), rot: -0.04 });
    }
  },
};

// ------------------------------------------------------------------ the sound
// Its own music, at 168 BPM. Japan: a busy little tune in D on the five notes, quick broken chords and wooden claps.
// The USA: a fast country two-step in G, a bouncing octave bass and strummed chords. The card ends on G.

const J_SCALE = ["D4", "E4", "F#4", "A4", "B4", "D5", "E5", "F#5", "A5", "B5", "D6"];
const U_SCALE = ["D4", "E4", "G4", "A4", "B4", "D5", "E5", "G5", "A5", "B5", "D6"];
const japan = (beats, extra = {}) =>
  band(beats, { chords: ["D", "Bm", "G", "A"], drums: "kcskkcsckcskkcsc", bass: 0.45, bassStyle: "pulse", arp: 0.09, arpStyle: "updown", scale: J_SCALE, melody: ["57875457", "53452320", "34575787", "8-7-5-7-"], wave: "p25", lead: 0.26, ...extra });
const usa = (beats, extra = {}) =>
  band(beats, { chords: ["G", "C", "D", "G"], drums: "k.hsk.hskhhsk.hs", bass: 0.5, bassStyle: "octave", arp: 0.08, arpStyle: "strum", scale: U_SCALE, melody: ["24542454", "57545754", "45654565", "4-2-0-2-"], wave: "p50", lead: 0.28, swing: 0.1, ...extra });
const CHIME = { voices: [{ w: "tri", f: note("F#5"), t: 0, d: 0.35, v: 0.4 }, { w: "tri", f: note("D5"), t: 0.3, d: 0.5, v: 0.4 }] };
const BELL = { voices: [{ w: "p25", f: note("G5"), t: 0, d: 0.12, v: 0.35 }, { w: "p25", f: note("D6"), t: 0.1, d: 0.25, v: 0.3 }] };
const DROP = { voices: [{ w: "tri", f: 900, f2: 120, t: 0, d: 0.7, v: 0.5 }] };
const RIP = { voices: [{ w: "noise", f: 4000, f2: 1500, t: 0, d: 0.16, v: 0.4 }] };

const MUSIC = {
  open: () => [
    ...japan(3, { drums: "k.c.k.c.", melody: ["57875787"] }),
    ...shifted(usa(5, { drums: "kkhskkhs", melody: ["77577578", "8-8-8___"] }), 3),
  ],
  jEnter: (beats) => japan(beats),
  jPay: (beats) => japan(beats, { drums: "kcscksckkcscksss", melody: ["54545454", "32323232", "57878787", "5-5-8-5-"] }),
  jBow: (beats) => [
    ...japan(9.5, { drums: "k.c.kcc.k.c.kccc", melody: ["7-5-7-5-", "5-4-5-4-", "6-5-6-7-"] }),
    ...shifted(japan(beats - 9.5, { drums: "kckckckc", melody: ["57575757", "8-8-8___"] }), 9.5),
  ],
  uEnter: (beats) => usa(beats),
  // the same cheerful tune before and after "NEXT!": the welcome does not change, only who gets it
  uNext: (beats) => [
    ...usa(3.5),
    ...shifted(usa(beats - 3.5, { melody: ["--2-2454", "57545754", "45654565"] }), 3.5),
  ],
  home: (beats) => [
    ...band(3.5, { chords: ["Em", "C"], drums: "k.h.s.h.", bass: 0.35, bassStyle: "pulse", arp: 0.07, arpStyle: "updown", scale: U_SCALE, melody: ["4-2-4-2-"], wave: "soft", lead: 0.24 }),
    ...shifted(usa(4.5, { drums: "khkhkhkh", swing: 0, melody: ["01234567", "8-8-8-8-"] }), 3.5),
    ...shifted(usa(2, { melody: ["789a789a"] }), 8),
    ...shifted(japan(beats - 10, { drums: "kcskkcsc", melody: ["7-5-7-5-", "45787___"] }), 10),
  ],
  cta: (beats) => [
    ...usa(beats - 1, { chords: ["C", "D", "Em", "G"], melody: ["45787578", "75457545", "45797579", "a-a-a___"] }),
    ...shifted([{ w: "tri", f: note("G4"), t: 0, d: 0.8, v: 0.3 }, { w: "tri", f: note("B4"), t: 0, d: 0.8, v: 0.25 }, { w: "tri", f: note("G2"), t: 0, d: 0.8, v: 0.6 }], beats - 1),
  ],
};

const CUES = {
  open: (T) => [[0, "hello", 0.6], [0.7, { say: T.make, who: "host" }, 0.8], [1, "star", 0.5], [3, "bighit", 0.7], [4, "bighit", 0.7], [5, "bighit", 0.7], [6, "star", 0.7]],
  jEnter: (T) => [
    [0.1, CHIME, 0.7], [0.4, "swish", 0.5], [1.5, { say: T.hello, who: "staff" }, 0.8],
    ...POPS.flatMap((p, i) => [[p.at, "pon", 0.5], [p.at + 0.1, { say: T.hello, who: ["high", "deep", "staff", "high", "deep"][i] }, 0.6]]),
    [8, "star", 0.6], [8, { say: T.pose, who: "host" }, 0.8], [9.5, "bighit", 0.7], [9.5, "bad", 0.5],
  ],
  jPay: (T) => [
    [0.3, { say: T.one, who: "host" }, 0.7], [0.6, "pat", 0.4],
    ...ASKS.map((at, i) => [at, { say: T.q[i], who: "staff" }, 0.7]), ...ASKS.map((at) => [at, "select", 0.4]),
    [6, "bighit", 0.9], [6.1, { say: T.heat, who: "host" }, 0.9],
    ...WRAPS.flatMap((at) => [[at, "shake", 0.5], [at + 0.1, "pon", 0.5]]), [11.4, "star", 0.6],
    [12.5, { say: T.cantSee, who: "host", slow: true }, 0.8], [12.5, "bad", 0.4],
  ],
  jBow: (T) => [
    [0.2, { say: T.thanks, who: "staff" }, 0.8], [1.6, "swish", 0.4],
    ...LATER.flatMap((at) => [[at, "huh", 0.5], [at + 0.2, "swish", 0.4]]), [7.6, "hello", 0.4], [8, "bighit", 0.8],
    ...[9.5, 10, 10.5, 11, 11.5].map((at) => [at, "pat", 0.4]), [10.4, "bighit", 0.6],
  ],
  uEnter: (T) => [
    [0.1, BELL, 0.7], [0.9, "turbo", 0.6], [1, { say: T.hey, who: "local" }, 0.9], [2.6, "star", 0.6], [2.6, { say: T.noticed, who: "host" }, 0.8],
    ...STORY.flatMap(([at], i) => [[at, "pon", 0.5], [at, { say: T.story[i], who: "local" }, 0.7]]),
    [7.4, "bighit", 0.7], [7.4, "good", 0.6], [9, { say: T.best, who: "local" }, 0.9], [9, "star", 0.5], [10.5, { say: T.seen, who: "host", slow: true }, 0.8],
  ],
  uNext: (T) => [
    [0.5, "toss", 0.7], [0.5, { say: T.toss, who: "local" }, 0.8], [1.2, "plop", 0.6], [2, { say: T.great, who: "local" }, 0.8],
    [3.5, "bighit", 0.9], [3.5, { say: T.nextCall, who: "local" }, 1], [3.6, DROP, 0.6], [4, "error", 0.6], [3.7, BELL, 0.5],
    [5, { say: T.heyPanda, who: "local" }, 0.9], ...STORY.map(([at], i) => [at + 2.3, { say: T.story[i], who: "local" }, 0.6]),
    [8, { say: T.best, who: "local" }, 0.8], [8.8, "pat", 0.4], [9.8, { say: T.thirty, who: "host", slow: true }, 0.8], [9.8, "bad", 0.4],
  ],
  home: (T) => [
    [0.3, "pon", 0.6], [1.6, "pon", 0.6], ...UNWRAP.map((at) => [at, RIP, 0.8]), [6.2, "candy", 0.7], [6.6, { say: T.look, who: "host", slow: true }, 0.7],
    [8, "bighit", 0.7], [8, { say: T.me, who: "host" }, 0.9], [9.4, "huh", 0.5], [10, "swish", 0.6], [10.4, { say: T.thanks, who: "staff", slow: true }, 0.7],
    [11.4, "bighit", 0.9], [11.5, { say: T.followed, who: "host" }, 0.9],
  ],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, "hello", 0.5]],
};

export const show = makeShow({
  id: "shop-staff",
  host: HOST,
  text: TEXT,
  cast: [JP, US, NEXT],
  scenes: [open, jEnter, jPay, jBow, uEnter, uNext, home, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("G4") },
  bpm: 168,
});
