// "The Confetti Case": a hard-boiled detective film from the channel "Detective Carnival". Carnival Mochi, the
// brightest creature in the world, is a weary private eye, and tells all of it himself: his thoughts type themselves
// out along the bottom of the picture, and hardly anybody else speaks. The film is black and white under the rain;
// the only colour in it is the trail of confetti the culprit left from the fridge where the pudding was… a trail
// that goes across town, round the block, up his own stairs and into his own desk drawer. He arrests himself. He
// does not come quietly.
// Nothing here is the World Trip: no hook, no captions shouted in yellow, no double act. The picture sits between
// two black bars; makeShow's `finish` takes the colour out, then draws what stays in colour (a scene's `color`) and
// the monologue (a scene's `lines`).
//   node scripts/make-show-video.mjs confetti-noir ja
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { BEAT, frac, hop, bob, within, shaken, jolt, ctaScene, shifted, tone, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "carnival";
const CLIENT = "peacock";
const TOP = 150; // the picture lies between the bars: y = TOP … BOTTOM
const BOTTOM = 860;
const BAND = 728; // the monologue is typed below this line
const RATE = { ja: 0.1125, en: 0.075 }; // beats a letter takes to be typed

const TEXT = {
  ja: {
    lang: "ja", channel: "たんてい カーニバル",
    lCity: "あめの よる", lOffice: "たんてい じむしょ", lFridge: "はんこう げんば", lSus: "とりしらべ", lStreet: "ついせき", lDrawer: "しんじつ", lArrest: "たいほ", lFin: "よあけまえ",
    m1: "あめが ふっていた。\nまるで かみふぶきの ように。", m2: "かみふぶきは きらいだ。", m3: "おれは かみふぶきで\nできている。",
    title: "かみふぶき\nじけん", sub: "たんてい カーニバル じけんぼ",
    m4: "かようびだった。\nたいてい かようびだ。", door: "カーニバル\nたんてい", m5: "やっかいな しっぽの\nおんなだった。", m6: "めだまが 200こ。\nぜんぶ こっちを みていた。",
    c1: "わたしの プリンが\nきえたの。", when: "ごぜん 2じ ・ れいぞうこ", m7: "カスタード。\nいい やつだ。",
    m8: "はんこう げんば。\nひえていた。4どくらい。", shelf: "プリン（さいごの 1こ）", exhibit: "しょうこ A", m9: "はんにんは あとを\nのこしていった。", m10: "しろうとめ。",
    sus: "ようぎしゃ", names: ["パンダもち", "ロケットもち", "ピラミッドもち"], ask: "ごぜん 2じ、\nどこに いた？", askCut: "ごぜん 2じ、どこに…",
    m11: "アリバイ：ねていた。\nもくようびから。", m12: "はやすぎて みえない。\nはやすぎて あやしい。", work: "（しごとに いってた）",
    m13: "4000ねん\nうごいて いない。", m14: "こんな かたい アリバイは\nはじめてだ。", cleared: "シロ",
    m15: "あとは まちを\nよこぎっていた。", laundry: "クリーニング", m16: "それから かどを\nひとまわり。", again: "（さっきも みた）", m17: "そして おれの\nかいだんを のぼった。",
    m18: "あとは はじまりの ばしょで\nおわっていた。", empty: "プリン（から）", m19: "おれだ。", m20: "また ねながら\nたべて いたらしい。", night: "ごぜん 2じ",
    m21: "おれは おれを\nたいほした。", m22: "おとなしくは\nつかまらなかった。", c2: "あたらしいの\nかって きて。", m23: "…もっともだ。",
    m24: "プリンは 120えん。", tax: "（ぜいぬき）", shop: "コンビニ", open: "24じかん", m25: "この まちでは、\nそれが せいぎの ねだんだ。", fin: "おわり",
    ctaLine: "プリンは 120えん。キャラっちは むりょう", next: "つぎの じけん：きえた くつした",
  },
  en: {
    lang: "en", channel: "Detective Carnival",
    lCity: "A rainy night", lOffice: "The office", lFridge: "The crime scene", lSus: "Questioning", lStreet: "On the trail", lDrawer: "The truth", lArrest: "The arrest", lFin: "Before dawn",
    m1: "The rain fell on the city\nlike confetti.", m2: "I hate confetti.", m3: "I'm made of it.",
    title: "THE CONFETTI\nCASE", sub: "A Detective Carnival mystery",
    m4: "It was a Tuesday.\nIt usually is.", door: "CARNIVAL\nPRIVATE EYE", m5: "She had a tail\nthat said trouble.", m6: "All two hundred\neyes of it.",
    c1: "My pudding\nis GONE.", when: "2:00 AM · the fridge", m7: "Custard.\nThe good kind.",
    m8: "The scene of the crime.\nCold. About four degrees.", shelf: "PUDDING (the last one)", exhibit: "EXHIBIT A", m9: "Whoever did it\nleft a trail.", m10: "Amateur.",
    sus: "SUSPECT", names: ["Panda Mochi", "Rocket Mochi", "Pyramid Mochi"], ask: "Where were you\nat 2 AM?", askCut: "Where were y—",
    m11: "Alibi: asleep.\nSince Thursday.", m12: "Too fast to be seen.\nToo fast to be innocent.", work: "(He was at work.)",
    m13: "Hasn't moved\nin 4,000 years.", m14: "The most SOLID alibi\nI ever saw.", cleared: "CLEARED",
    m15: "The trail led\nacross town.", laundry: "LAUNDRY", m16: "Then round the block.", again: "(seen it before)", m17: "Then up\nmy own stairs.",
    m18: "The trail ended\nwhere it began.", empty: "PUDDING (empty)", m19: "With me.", m20: "I had been\nsleep-eating again.", night: "2:00 AM",
    m21: "I arrested myself.", m22: "I did not\ncome quietly.", c2: "Just buy me\nanother one.", m23: "...She had a point.",
    m24: "A pudding costs 120 yen.", tax: "(plus tax)", shop: "CORNER SHOP", open: "OPEN 24H", m25: "In this town, that's\nthe price of justice.", fin: "FIN",
    ctaLine: "A pudding: 120 yen. This game: free", next: "Next case: the missing sock",
  },
};

// ------------------------------------------------------------------ costumes and props

/** The hat of the trade, perched on top of the feathers. Drawn in the mochi's own box. */
function hat(g, x, y, rot = 0, scale = 1) {
  g.at(x, y, { rot, scale }, () => {
    g.path([[-34, 0], [-28, -40], [-8, -46], [0, -38], [10, -46], [28, -40], [34, 0]]);
    g.paint("#2e2a33", INK, 4);
    g.rr(-32, -15, 64, 11, 0, "#8a8496", null, 0);
    g.c.beginPath();
    g.c.ellipse(0, 0, 56, 11, 0, 0, Math.PI * 2);
    g.paint("#2e2a33", INK, 4);
  });
}
const fedora = (g, { mid, top }) => hat(g, mid + 4, top + 30, -0.14);
/** What he wears at 2 a.m. */
const nightcap = (g, { mid, top }) => {
  g.path([[mid - 40, top + 34], [mid + 40, top + 34], [mid + 62, top - 30]]);
  g.paint("#e9e9ee", INK, 4);
  g.oval(mid + 64, top - 30, 11, 11, "#fff", INK, 3.5);
};

function rain(g, t, { count = 54, alpha = 0.5, top = TOP, bottom = BOTTOM } = {}) {
  for (let i = 0; i < count; i++) {
    const x = rnd(i * 1.7 + 3) * (W + 60);
    const y = top + ((rnd(i * 2.3 + 11) * (bottom - top) + t * 1000 * (0.7 + rnd(i + 30))) % (bottom - top));
    g.line(x, y, x - 9, y + 30, `rgba(232,236,245,${alpha})`, 2.5);
  }
}

/** A row of the city at night, `shift` pixels along. */
function skyline(g, shift = 0, floor = 640) {
  const c = g.c;
  g.sky("#14141d", "#3b3b49", floor);
  for (let i = 0; i < 9; i++) {
    const w = 74 + rnd(i + 3) * 46;
    const x = ((((i * 88 - shift) % 792) + 792) % 792) - 130;
    const h = 170 + rnd(i * 2.7) * 250;
    g.rr(x, floor - h, w, h, 0, "#1c1c27", null, 0);
    for (let row = 0; row < Math.floor(h / 44); row++) {
      for (let col = 0; col < 3; col++) {
        if (rnd(i * 31 + row * 7 + col) > 0.62) g.rr(x + 12 + col * (w - 24) / 3, floor - h + 16 + row * 44, 13, 20, 0, "#cfd0c4", null, 0);
      }
    }
  }
  c.fillStyle = "#22222c";
  c.fillRect(0, floor, W, H - floor);
  g.line(0, floor, W, floor, "#0c0c12", 4);
  for (let i = 0; i < 10; i++) g.line(rnd(i + 50) * W, floor + 14 + i * 9, rnd(i + 50) * W + 40 + rnd(i) * 60, floor + 14 + i * 9, "rgba(255,255,255,0.1)", 3);
}

/** A street lamp with its cone of light in the fog; the foot of its pole is on (x, floor). */
function streetLamp(g, x, t, floor = 640) {
  const c = g.c;
  c.save();
  c.globalAlpha = 0.16;
  g.path([[x - 46, 318], [x - 14, 318], [x + 110, floor + 30], [x - 170, floor + 30]]);
  g.paint("#fff", null, 0);
  c.restore();
  g.line(x, floor, x, 300, "#0c0c12", 9);
  g.line(x, 300, x - 32, 300, "#0c0c12", 7);
  g.path([[x - 52, 318], [x - 12, 318], [x - 22, 296], [x - 42, 296]]);
  g.paint("#2a2a34", "#0c0c12", 4);
  g.oval(x - 32, 322, 14, 8, "#fff", null, 0);
  for (let i = 0; i < 3; i++) g.puff(x - 120 + ((t * 14 + i * 90) % 260), floor - 40 - i * 60, 34 + i * 6, 0.1);
}

/** His office: the window with its blind, the light it throws in stripes, and the door with his name on the glass. */
function office(g, s, { dark = false, open = 0 } = {}) {
  const c = g.c;
  g.fill(dark ? "#29272f" : "#4b4852");
  g.rr(40, 216, 190, 256, 4, dark ? "#6f7280" : "#c9ccd6", INK, 5);
  c.save();
  c.beginPath();
  c.rect(42, 218, 186, 252);
  c.clip();
  rain(g, s.t, { count: 26, alpha: 0.7, top: 216, bottom: 472 });
  c.restore();
  for (let y = 226; y < 466; y += 22) g.rr(36, y, 198, 10, 3, "#2c2a32", null, 0);
  g.line(236, 216, 236, 400, "#2c2a32", 3);
  c.save();
  c.globalAlpha = dark ? 0.05 : 0.13;
  for (let i = 0; i < 9; i++) {
    g.path([[236, 236 + i * 40], [W, 316 + i * 40], [W, 334 + i * 40], [236, 254 + i * 40]]);
    g.paint("#fff", null, 0);
  }
  c.restore();
  // the door
  g.rr(372, 250, 140, 392, 4, open ? "#dfe1e8" : "#3a3640", INK, 5);
  if (open) g.rr(496, 250, 26, 392, 4, "#3a3640", INK, 5);
  else {
    g.rr(388, 268, 108, 170, 4, "#9a9ca8", INK, 4);
    g.at(442, 353, { sx: -1, sy: 1 }, () => g.text(s.T.door, 0, 0, 20, { fill: "#2c2a32", max: 92 })); // read from inside
    g.oval(398, 470, 7, 7, "#c9ccd6", INK, 3);
  }
  c.fillStyle = dark ? "#1f1d24" : "#35323a";
  c.fillRect(0, 642, W, H - 642);
  g.line(0, 642, W, 642, INK, 4);
}

function desk(g, { lit = true, drawer = 0 } = {}) {
  const c = g.c;
  g.rr(-10, 566, 320, 200, 8, "#2c2a32", INK, 5);
  g.rr(190 + drawer * 18, 606 + drawer * 10, 104, 52, 4, "#3d3944", INK, 4);
  g.oval(242 + drawer * 18, 632 + drawer * 10, 6, 6, "#c9ccd6", INK, 3);
  g.rr(-10, 548, 336, 26, 6, "#57525e", INK, 4);
  g.rr(30, 532, 70, 16, 3, "#d9dbe2", INK, 3); // the files nobody reads
  // the lamp
  if (lit) {
    c.save();
    c.globalAlpha = 0.2;
    g.path([[226, 470], [272, 470], [330, 548], [150, 548]]);
    g.paint("#fff", null, 0);
    c.restore();
  }
  g.oval(284, 548, 22, 6, "#2c2a32", INK, 3.5);
  g.line(284, 546, 284, 474, INK, 5);
  g.line(284, 474, 256, 452, INK, 5);
  g.path([[222, 472], [276, 472], [262, 440], [236, 440]]);
  g.paint("#6b6674", INK, 4);
}

/** A pudding: still in its cup. */
function pudding(g, x, y, scale = 1) {
  g.at(x, y, { scale }, () => {
    g.path([[-24, 0], [24, 0], [17, -40], [-17, -40]]);
    g.paint("#e9e9ee", INK, 3.5);
    g.rr(-18, -44, 36, 12, 5, "#3a3640", INK, 3);
  });
}

function cuffs(g, x, y, scale = 1, rot = 0) {
  g.at(x, y, { scale, rot }, () => {
    g.line(-16, 0, 16, 0, "#d9dbe2", 5);
    for (const side of [-1, 1]) g.oval(side * 32, 0, 17, 17, null, "#d9dbe2", 7);
  });
}

// ------------------------------------------------------------------ the one thing in colour

const COLOURS = ["#ff4f6d", "#ffd23f", "#2fbf71", "#3c8cff", "#ff8a3b", "#c86bff"];

/** One piece of confetti. */
function bit(g, x, y, i, scale = 1, turn = 0) {
  if (scale <= 0) return;
  g.at(x, y, { rot: rnd(i * 3.3) * 6 + turn, scale }, () => {
    if (i % 3 === 0) g.oval(0, 0, 6, 6, COLOURS[i % 6], null, 0);
    else g.rr(-7, -4, 14, 8, 2, COLOURS[i % 6], null, 0);
  });
}
/** Confetti coming off somebody whose head is at (x, y): it is what he is made of. */
function shed(g, s, x, y, { n = 5, drop = 160, spread = 60, seed = 0 } = {}) {
  for (let i = 0; i < n; i++) {
    const p = frac(s.t * (0.3 + rnd(i + seed) * 0.2) + rnd(i * 7 + seed));
    bit(g, x + (rnd(i * 5 + seed) - 0.5) * 2 * spread + Math.sin(p * 9 + i) * 10, y + p * drop, i + seed, 1 - p * 0.35, p * 5);
  }
}

// ------------------------------------------------------------------ the monologue

/** The line he is thinking at this beat of the scene: [since, words] or null. `lines` is [[at, key, until?]]. */
function thought(scene, s) {
  const cur = (scene.lines ?? []).findLast(([at]) => s.b >= at);
  if (!cur || s.b >= (cur[2] ?? Infinity)) return null;
  return [cur[0], s.T[cur[1]]];
}

function monologue(g, s, scene) {
  const now = thought(scene, s);
  if (!now) return;
  const c = g.c;
  const [since, words] = now;
  const lines = words.split("\n");
  const size = g.fit(lines, 29, 452, 700);
  let left = Math.floor((s.b - since) / RATE[s.T.lang]);
  c.fillStyle = "rgba(10,9,12,0.78)";
  c.fillRect(0, BAND, W, BOTTOM - BAND);
  g.rr(26, BAND + 22, 5, BOTTOM - BAND - 44, 2, "#f4f1ea", null, 0);
  let cursor = null;
  lines.forEach((line, i) => {
    const letters = [...line];
    const y = (BAND + BOTTOM) / 2 + (i - (lines.length - 1) / 2) * size * 1.42;
    const shown = letters.slice(0, clamp(left, 0, letters.length)).join("");
    if (shown) g.text(shown, 48, y, size, { fill: "#f4f1ea", align: "left", weight: 700, max: 2000 });
    if (left >= 0 && (left <= letters.length || i === lines.length - 1) && !cursor) {
      g.font(size, 700);
      cursor = [48 + c.measureText(shown).width + 4, y];
    }
    left -= letters.length;
  });
  if (cursor && frac(s.t * 2.2) < 0.6) g.rr(cursor[0], cursor[1] - size * 0.5, size * 0.45, size, 0, "#f4f1ea", null, 0);
}

/** What makeShow draws over every scene: no colour, then the colour, the bars, the thought. The game's card is spared. */
function finish(g, s, scene) {
  if (scene.id === "cta") return;
  g.grade("mono");
  g.flash(0.14, "#000");
  scene.color?.(g, s);
  if (scene.from > 0) g.flash(1 - seg(s.b, 0, 0.6), "#000"); // every cut comes up out of the dark
  g.letterbox(TOP, H - BOTTOM);
  monologue(g, s, scene);
}

// ------------------------------------------------------------------ the scenes

const city = {
  id: "city", beats: 12, label: "lCity",
  lines: [[0.4, "m1", 5], [5.3, "m2", 7.5], [7.7, "m3"]],
  draw(g, s) {
    const { b, T } = s;
    shaken(g, jolt(b, 9.6, 14), Math.floor(s.t * 30), () => {
      skyline(g, b * 5);
      streetLamp(g, 404, s.t);
      g.mochi(HOST, b < 7.7 ? "back-idle" : "idle", 330, 706, 210, { sy: 1 + Math.sin(b * Math.PI * 0.5) * 0.012, wear: fedora });
      rain(g, s.t);
    });
    if (b >= 9.6) {
      g.flash(0.5 * (1 - seg(b, 9.6, 10.2)));
      g.at(W / 2, 300, { scale: slam(b, 9.6, 0.4), rot: -0.03 }, () => g.rr(-236, -96, 472, 192, 10, "rgba(12,12,18,0.82)", "#fff", 5));
      g.telop(T.title, W / 2, 300, 66, { fill: "#fff", rim: "#fff", edge: "#0c0c12", scale: slam(b, 9.6, 0.4), rot: -0.03 });
      g.chip(T.sub, W / 2, 420, { size: 19, align: "center", fill: "#0c0c12", color: "#fff", scale: pop(b, 10.4, 0.3) });
    }
  },
  color(g, s) {
    if (s.b >= 7.7) shed(g, s, 330, 520, { n: 6, drop: 180, spread: 70 });
  },
};

const EYES = Array.from({ length: 13 }, (_, i) => {
  const a = Math.PI * (1.04 + (i / 12) * 0.92);
  const r = 128 + (i % 2) * 34;
  return [410 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.86];
});

const officeScene = {
  id: "office", beats: 18, label: "lOffice",
  lines: [[0.4, "m4", 4.4], [5.2, "m5", 8.4], [8.6, "m6", 11.2], [14.4, "m7"]],
  draw(g, s) {
    const { b, T } = s;
    const opened = b >= 4.4;
    shaken(g, jolt(b, 4.4, 10), Math.floor(s.t * 30), () => {
      office(g, s, { open: opened ? 1 : 0 });
      if (opened) g.mochi(CLIENT, "idle", lerp(470, 414, ease.out(seg(b, 4.4, 5.6))), 664, 236, { ...bob(b, 0, 0.02) });
      // every eye of the tail, and every one of them on him
      if (within(b, 8.6, 11.2)) EYES.forEach(([x, y], i) => {
        const k = pop(b, 8.7 + i * 0.07, 0.2);
        if (k <= 0) return;
        const shut = frac(s.t * 0.9 + rnd(i)) > 0.93;
        g.oval(x, y, 13 * k, shut ? 2 : 10 * k, "#fff", INK, 3);
        if (!shut) g.oval(x - 5, y + 1, 5 * k, 5 * k, "#0c0c12", null, 0);
      });
      g.mochi(HOST, b >= 14.4 ? "hurt" : "idle", 142, 606, 250, { ...bob(b, 0.5, 0.02), wear: fedora });
      desk(g);
      g.bubble(T.c1, 414, 428, { size: 28, scale: within(b, 11.3, 14.2) ? pop(b, 11.3, 0.3) : 0, max: 230, side: -0.5 });
    });
    if (within(b, 8.6, 11.2)) g.chip("× 200", 414, 318, { size: 24, align: "center", scale: pop(b, 9.8, 0.25) });
    if (b >= 12.3) g.chip(T.when, W / 2, 196, { size: 22, align: "center", scale: pop(b, 12.3, 0.3) });
  },
};

const TRAIL = Array.from({ length: 16 }, (_, i) => [246 + i * 19, 676 + i * 2.2 + Math.sin(i * 1.3) * 7]);

const fridge = {
  id: "fridge", beats: 14, label: "lFridge",
  lines: [[0.4, "m8", 4.3], [5.6, "m9", 9.3], [9.6, "m10"]],
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    g.fill("#26252c");
    c.fillStyle = "#33313a";
    c.fillRect(0, 652, W, H - 652);
    g.line(0, 652, W, 652, INK, 4);
    // what the open door lets out: light, and the cold
    c.save();
    c.globalAlpha = 0.13;
    g.path([[138, 640], [402, 640], [530, 730], [10, 730]]);
    g.paint("#fff", null, 0);
    c.restore();
    g.path([[122, 178], [58, 204], [58, 676], [122, 652]]);
    g.paint("#7b7f88", INK, 5);
    for (const y of [330, 470]) g.line(66, y + 10, 116, y, INK, 4);
    g.rr(120, 176, 300, 476, 14, "#8f939c", INK, 5);
    g.rr(138, 194, 264, 440, 8, "#f1f3f6", INK, 4);
    for (const y of [304, 414, 524]) g.line(138, y, 402, y, INK, 4);
    // top shelf: milk, a jar, eggs
    g.rr(160, 240, 42, 64, 3, "#fff", INK, 3.5);
    g.path([[160, 240], [181, 220], [202, 240]]);
    g.paint("#c9ccd6", INK, 3.5);
    g.rr(226, 258, 44, 46, 8, "#b8bcc6", INK, 3.5);
    g.rr(230, 250, 36, 10, 3, "#57525e", INK, 3);
    for (let i = 0; i < 4; i++) g.oval(304 + i * 26, 290, 11, 14, "#fff", INK, 3);
    // the middle shelf: a cabbage, and the place where it was
    g.oval(186, 384, 34, 30, "#aeb3bd", INK, 3.5);
    g.line(170, 372, 198, 398, INK, 2.5);
    c.save();
    c.setLineDash([7, 7]);
    g.path([[300, 412], [348, 412], [339, 366], [309, 366]]);
    g.paint(null, "#57525e", 3.5);
    c.restore();
    g.oval(324, 412, 30, 5, "rgba(87,82,94,0.35)", null, 0);
    g.chip(T.shelf, 270, 336, { size: 16, align: "center", scale: pop(b, 1.4, 0.3) });
    // the bottom shelf
    g.rr(164, 452, 26, 72, 6, "#6b6674", INK, 3.5);
    g.rr(200, 466, 26, 58, 6, "#9a9ca8", INK, 3.5);
    g.path([[300, 524], [370, 524], [370, 484]]);
    g.paint("#d9dbe2", INK, 3.5);
    g.rr(150, 548, 240, 70, 8, "#dfe1e8", INK, 3.5);
    for (let i = 0; i < 3; i++) {
      const p = frac(s.t * 0.25 + i / 3);
      g.puff(170 + i * 90 + p * 30, 640 + p * 50, 30 + p * 18, 0.22 * (1 - p));
    }
    const turned = b >= 9.6;
    g.mochi(HOST, turned ? "win" : "back-idle", 458, 716, 196, { ...(turned ? bob(b, 0, 0.04) : {}), wear: fedora });
    if (b >= 4.4) g.chip(T.exhibit, 26, 700, { size: 20, scale: pop(b, 4.4, 0.3) });
  },
  color(g, s) {
    TRAIL.forEach(([x, y], i) => bit(g, x, y, i, pop(s.b, 4.6 + i * 0.2, 0.25)));
    if (s.b >= 9.6) shed(g, s, 458, 546, { n: 4, drop: 160, spread: 50, seed: 4 }); // nobody notices
  },
};

/** The room for questions: one lamp on a wire, swinging. */
function lampRoom(g, s) {
  const c = g.c;
  g.fill("#111015");
  c.save();
  c.globalAlpha = 0.5;
  g.oval(W / 2, 700, 250, 40, "#2c2a32", null, 0);
  c.restore();
  g.at(W / 2, TOP, { rot: Math.sin(s.t * 2.4) * 0.2 }, () => {
    c.save();
    c.globalAlpha = 0.17;
    g.path([[-18, 92], [18, 92], [250, 640], [-250, 640]]);
    g.paint("#fff", null, 0);
    c.restore();
    g.line(0, 0, 0, 60, "#8a8496", 4);
    g.path([[-36, 90], [36, 90], [18, 58], [-18, 58]]);
    g.paint("#57525e", INK, 4);
    g.oval(0, 94, 12, 8, "#fff", null, 0);
  });
}
function table(g) {
  for (const x of [176, 444]) g.line(x, 620, x, 716, INK, 8);
  g.rr(150, 596, 320, 30, 6, "#57525e", INK, 5);
}
/** Whose turn it is, and the stamp that ends it at beat `at`. */
function caseFile(g, s, n, at) {
  const { b, T } = s;
  g.chip(`${T.sus} ${n} ・ ${T.names[n - 1]}`, W / 2, 196, { size: 21, align: "center", scale: pop(b, 0.15, 0.3) });
  if (b >= at) g.at(356, 408, { rot: -0.2, scale: slam(b, at, 0.3) }, () => {
    g.rr(-116, -42, 232, 84, 10, "rgba(17,16,21,0.55)", "#fff", 7);
    g.text(T.cleared, 0, 2, 46, { fill: "#fff", max: 204 });
  });
}
const me = (g, s) => g.mochi(HOST, "back-idle", 88, 756, 236, { sy: 1 + Math.sin(s.b * Math.PI * 0.5) * 0.012, wear: fedora });

const sus1 = {
  id: "sus1", beats: 9, label: "lSus",
  lines: [[3.2, "m11"]],
  draw(g, s) {
    const { b, T } = s;
    shaken(g, jolt(b, 7.2, 12), Math.floor(s.t * 30), () => {
      lampRoom(g, s);
      g.mochi("panda", "down", 316, 640, 250, { sy: 1 + Math.sin(s.t * 2.2) * 0.03, rot: 0.05 });
      table(g);
      for (let i = 0; i < 3; i++) {
        const p = frac(s.t * 0.5 + i / 3);
        g.text("Z", 398 + p * 50 + i * 6, 420 - p * 110, 22 + p * 22, { fill: `rgba(255,255,255,${(1 - p).toFixed(2)})` });
      }
      me(g, s);
      g.bubble(T.ask, 120, 512, { size: 25, scale: within(b, 0.5, 3) ? pop(b, 0.5, 0.3) : 0, max: 220, side: 0.5 });
      caseFile(g, s, 1, 7.2);
    });
  },
};

const sus2 = {
  id: "sus2", beats: 9, label: "lSus",
  lines: [[2.6, "m12", 6.3]],
  draw(g, s) {
    const { b, T } = s;
    const gone = ease.in(seg(b, 1.5, 1.9));
    shaken(g, jolt(b, 1.5, 16) + jolt(b, 7.5, 12), Math.floor(s.t * 30), () => {
      lampRoom(g, s);
      // the chair he was in is still turning
      const spin = b >= 1.5 ? Math.cos((b - 1.5) * 5) * Math.max(0, 1 - (b - 1.5) / 6) : 1;
      g.rr(316 - 46 * Math.abs(spin) - 4, 470, 92 * Math.abs(spin) + 8, 130, 10, "#3d3944", INK, 4);
      if (gone < 1) g.mochi("rocket", b < 1.5 ? "idle" : "attack", 316 + gone * 420, 640 - gone * 560, 250, { rot: gone * 0.7 });
      table(g);
      if (b >= 1.5) {
        g.puff(330, 560, 50 * (1 - seg(b, 1.5, 3.2)) + 10, 1 - seg(b, 1.5, 3.2));
        g.streaks(7, { count: 9, color: `rgba(255,255,255,${(0.6 * (1 - seg(b, 1.5, 2.8))).toFixed(2)})`, angle: -0.93, len: 240, shift: b * 300, top: 200, bottom: 600 });
      }
      me(g, s);
      g.bubble(T.askCut, 120, 512, { size: 25, scale: within(b, 0.4, 2.4) ? pop(b, 0.4, 0.25) : 0, max: 230, side: 0.5 });
      caseFile(g, s, 2, 7.5);
    });
    if (b >= 6.4) g.chip(T.work, 316, 548, { size: 22, align: "center", scale: pop(b, 6.4, 0.3) });
  },
};

const sus3 = {
  id: "sus3", beats: 9, label: "lSus",
  lines: [[0.6, "m13", 4.2], [4.4, "m14"]],
  draw(g, s) {
    const { b } = s;
    shaken(g, jolt(b, 7.6, 12), Math.floor(s.t * 30), () => {
      lampRoom(g, s);
      g.mochi("pyramid", "idle", 316, 640, 256, {});
      // nothing has moved here for some time
      for (const [x1, y1, x2, y2] of [[230, 430], [392, 420]].map(([x, y]) => [x, y, x < 300 ? 156 : 468, 598])) {
        g.line(x1, y1, x2, y2, "rgba(255,255,255,0.5)", 2);
        g.line(lerp(x1, x2, 0.5), lerp(y1, y2, 0.5), x1, 598, "rgba(255,255,255,0.35)", 2);
        g.line(lerp(x1, x2, 0.25), lerp(y1, y2, 0.25), lerp(x1, x2, 0.75), 598, "rgba(255,255,255,0.3)", 2);
      }
      const dangle = 250 + Math.sin(s.t * 1.6) * 24;
      g.line(430, TOP + 100, 430, dangle, "rgba(255,255,255,0.5)", 2);
      g.oval(430, dangle + 8, 8, 9, "#2c2a32", "#fff", 2);
      for (let i = 0; i < 9; i++) {
        const p = frac(s.t * 0.12 + rnd(i));
        g.oval(200 + rnd(i + 9) * 240, 300 + p * 280, 3, 3, `rgba(255,255,255,${(0.5 * Math.sin(p * Math.PI)).toFixed(2)})`, null, 0);
      }
      table(g);
      me(g, s);
      g.bubble("…", 316, 388, { size: 34, scale: within(b, 2.4, 4.2) ? pop(b, 2.4, 0.3) : 0 });
      caseFile(g, s, 3, 7.6);
    });
  },
};

const BLOCK = 385; // the block he walks round, in pixels: the street repeats
const PACE = 70; // pixels a beat

/** The street beside him, `scroll` pixels along. Returns where the laundry's sign is. */
function street(g, s, scroll) {
  const c = g.c;
  skyline(g, scroll * 0.25, 644);
  let sign = -999;
  for (let k = -1; k < 3; k++) {
    const x = k * BLOCK - (scroll % BLOCK);
    g.rr(x + 10, 352, 250, 292, 0, "#2b2a34", INK, 4);
    g.rr(x + 34, 470, 92, 110, 4, "#b8bcc6", INK, 4);
    g.rr(x + 160, 490, 70, 154, 4, "#1c1c27", INK, 4);
    g.rr(x + 24, 392, 216, 46, 6, "#dfe1e8", INK, 4);
    g.text(s.T.laundry, x + 132, 416, 24, { fill: "#1c1c27", max: 196 });
    if (x + 132 > 150 && x + 132 < W + 100) sign = x + 132;
    streetLamp(g, x + 340, s.t, 644);
  }
  c.fillStyle = "rgba(255,255,255,0.05)";
  c.fillRect(0, 690, W, 36);
  return sign;
}

const streets = {
  id: "streets", beats: 17, label: "lStreet",
  lines: [[0.4, "m15", 5], [5.4, "m16", 10.6], [11.4, "m17"]],
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    if (b < 11) {
      const sign = street(g, s, b * PACE);
      g.mochi(HOST, "idle", 190, 708 - hop(b) * 8, 204, { rot: Math.sin(b * Math.PI) * 0.03, wear: fedora });
      // the glass, held over the trail
      g.line(266, 640, 286, 606, INK, 7);
      g.oval(296, 590, 21, 21, "rgba(255,255,255,0.18)", "#dfe1e8", 5);
      rain(g, s.t);
      if (within(b, 6.4, 10.4) && sign > 0) g.chip(T.again, clamp(sign, 130, 410), 330, { size: 21, align: "center", scale: pop(b, 6.4, 0.3) });
      return;
    }
    const k = b - 11;
    g.fill("#201f26");
    g.rr(424, 180, 108, 200, 4, "#3a3640", INK, 5);
    g.rr(438, 196, 80, 96, 4, "#9a9ca8", INK, 4);
    g.text(T.door, 478, 244, 16, { fill: "#2c2a32", max: 70 });
    g.oval(446, 318, 6, 6, "#c9ccd6", INK, 3);
    for (let i = 0; i < 8; i++) g.rr(40 + i * 52, 716 - i * 48, W, H, 0, i % 2 ? "#3a3640" : "#34313a", INK, 4);
    c.fillStyle = "#201f26";
    c.fillRect(0, TOP, 40, BOTTOM - TOP);
    const f = seg(k, 0.4, 5) * 6.6;
    g.mochi(HOST, "idle", 66 + f * 52, 716 - Math.floor(f) * 48 - Math.sin(frac(f) * Math.PI) * 20, 176, { rot: 0.05, wear: fedora });
  },
  color(g, s) {
    const { b } = s;
    if (b < 11) {
      // more of it with every step: he is getting warm
      const scroll = b * PACE;
      for (let i = 0; i < 150; i++) {
        const at = i * 13 + rnd(i) * 10;
        const x = at - scroll + 150;
        if (x < -10 || x > W + 10 || rnd(i + 200) > 0.3 + at / 900) continue;
        bit(g, x, 668 + rnd(i + 90) * 48, i);
      }
      shed(g, s, 190, 540, { n: 3 + Math.floor(b / 3), drop: 150, spread: 60, seed: 2 });
      return;
    }
    for (let i = 0; i < 8; i++) for (let j = 0; j < 3 + i; j++) bit(g, 46 + i * 52 + rnd(i * 9 + j) * 44, 712 - i * 48 - rnd(j + i) * 6, i * 9 + j);
    for (let j = 0; j < 9; j++) bit(g, 430 + rnd(j + 3) * 96, 376 - rnd(j) * 8, j + 2);
  },
};

/** The drawer, from above, as he found it. `k` is beats since it came open. */
function drawerView(g, s, k) {
  g.at(W / 2, 366, { scale: pop(k, 0, 0.4) * (1 - seg(k, 7.6, 7.9)) }, () => {
    g.rr(-206, -156, 412, 312, 16, "#57525e", INK, 6);
    g.rr(-176, -126, 352, 252, 8, "#24222a", INK, 5);
    g.at(-56, 6, { rot: -0.6 }, () => {
      g.path([[-48, -56], [48, -56], [32, 56], [-32, 56]]);
      g.paint("#e9e9ee", INK, 4);
      g.oval(0, -56, 48, 12, "#cfd0d6", INK, 4);
      g.oval(-8, -52, 20, 5, "#6b6674", null, 0);
    });
    g.at(84, 30, { rot: 0.5 }, () => {
      g.line(0, -10, 0, 78, "#dfe1e8", 9);
      g.oval(0, -34, 20, 28, "#dfe1e8", INK, 4);
      g.oval(-4, -38, 8, 12, "#6b6674", null, 0);
    });
    g.oval(110, -76, 32, 26, "#b8bcc6", INK, 4); // the lid
    g.chip(s.T.empty, 0, -160, { size: 22, align: "center", scale: pop(k, 0.8, 0.3) });
  });
}

const DRAWER = [[-120, -70], [-20, -92], [40, -30], [130, 70], [-130, 80], [-10, 96], [150, -10], [60, 100], [-150, 6], [10, 20], [96, -96], [-84, 96]];

const drawer = {
  id: "drawer", beats: 22, label: "lDrawer",
  lines: [[7, "m18", 11.4], [11.6, "m19", 15.2], [15.4, "m20"]],
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    if (b < 11.6) {
      const hx = lerp(430, 150, ease.inOut(seg(b, 0, 2.6)));
      office(g, s, { dark: true });
      g.mochi(HOST, b < 2.6 ? "idle" : "back-idle", hx, 664 - (b < 2.6 ? hop(b * 1.5) * 6 : 0), 246, { wear: fedora });
      desk(g, { drawer: ease.out(seg(b, 2.8, 3.4)) });
      if (b >= 3.5) drawerView(g, s, b - 3.5);
      if (within(b, 4.6, 7)) g.text("…".repeat(1 + Math.floor((b - 4.6) / 0.8) % 3), W / 2, 590, 44, { fill: "#fff" });
      return;
    }
    const k = b - 11.6;
    shaken(g, jolt(k, 0, 20), Math.floor(s.t * 30), () => {
      office(g, s, { dark: true });
      g.mochi(HOST, "hurt", 250, 760, 400, { sy: 1 + Math.sin(k * Math.PI * 0.5) * 0.012, wear: fedora });
      // what he does at 2 a.m., as he now remembers it
      if (k >= 4.1) g.at(404, 318, { scale: pop(k, 4.1, 0.4) }, () => {
        c.save();
        c.beginPath();
        c.arc(0, 0, 112, 0, Math.PI * 2);
        c.clip();
        g.rr(-120, -120, 240, 240, 0, "#3b3a46", null, 0);
        g.rr(30, -90, 120, 190, 8, "#f1f3f6", INK, 4);
        g.rr(-120, 70, 240, 60, 0, "#24222a", null, 0);
        const step = Math.sin(k * Math.PI * 1.5);
        g.mochi(HOST, "idle", -36 + step * 6, 96, 170, { rot: step * 0.12, wear: nightcap });
        pudding(g, 24 + step * 6, 62, 0.8);
        g.text("z z", -70, -70 - frac(k * 0.6) * 16, 24, { fill: "#fff" });
        for (let y = -110; y < 112; y += 9) g.line(-120, y, 120, y, "rgba(255,255,255,0.06)", 2);
        c.restore();
        g.oval(0, 0, 112, 112, null, "#fff", 6);
        g.chip(T.night, 0, 128, { size: 20, align: "center" });
      });
    });
    g.flash(0.9 * (1 - seg(k, 0, 0.5)));
  },
  color(g, s) {
    const { b } = s;
    if (b < 11.6) {
      for (let i = 0; i < 14; i++) bit(g, 500 - i * 20 + rnd(i) * 12, 668 + rnd(i + 5) * 44, i);
      const k = b - 3.5;
      if (k >= 0 && k < 7.9) DRAWER.forEach(([x, y], i) => bit(g, W / 2 + x, 366 + y, i + 1, 1.4 * pop(k, 0.5 + i * 0.08, 0.2) * (1 - seg(k, 7.6, 7.9))));
      return;
    }
    shed(g, s, 250, 420, { n: 12, drop: 300, spread: 130, seed: 6 });
  },
};

const arrest = {
  id: "arrest", beats: 17, label: "lArrest",
  lines: [[0.4, "m21", 3.2], [3.4, "m22", 8.6], [13.8, "m23"]],
  draw(g, s) {
    const { b, T } = s;
    const fight = within(b, 3.4, 8.6);
    const over = b >= 8.6;
    shaken(g, (fight ? 5 : 0) + jolt(b, 3.4, 16) + jolt(b, 8.6, 18), Math.floor(s.t * 30), () => {
      office(g, s, { dark: true, open: over ? 1 : 0 });
      desk(g, { drawer: 1 });
      if (over) g.mochi(CLIENT, "idle", lerp(480, 440, ease.out(seg(b, 8.8, 9.8))), 664, 226, {});
      if (!fight) {
        g.mochi(HOST, over ? "down" : "idle", 236, 716, 230, { ...(over ? { rot: -0.08 } : bob(b, 0, 0.03)), wear: over ? null : fedora });
        if (over) {
          cuffs(g, 236, 640, 1.1);
          hat(g, lerp(236, 120, ease.out(seg(b, 8.6, 9.4))), 716 - Math.sin(seg(b, 8.6, 9.4) * Math.PI) * 120, seg(b, 8.6, 9.4) * 5.9, 0.9);
        } else cuffs(g, 340, 560 - hop(b) * 10, 1.2 * pop(b, 0.8, 0.3), Math.sin(b * 3) * 0.2);
      } else {
        // one detective, and the dust of two
        const f = Math.floor(s.t * 10);
        g.mochi(HOST, f % 2 ? "attack" : "hurt", 236 + Math.sin(b * 7) * 60, 716 - hop(b * 2) * 40, 220, { rot: Math.sin(b * 11) * 0.6 });
        for (let i = 0; i < 7; i++) g.puff(236 + (rnd(f + i * 3) - 0.5) * 230, 600 + (rnd(f + i * 5) - 0.5) * 190, 46 + rnd(f + i) * 34);
        for (let i = 0; i < 4; i++) g.star(236 + (rnd(f * 2 + i) - 0.5) * 320, 560 + (rnd(f * 3 + i) - 0.5) * 260, 20, "#fff", { rot: b * 3 + i });
        hat(g, 236 + Math.sin(b * 2.3) * 150, 380 + Math.cos(b * 3.1) * 80, b * 4, 0.9);
        cuffs(g, 236 + Math.cos(b * 2.9) * 140, 520 + Math.sin(b * 3.7) * 110, 1, b * 5);
      }
      g.bubble(T.c2, 440, 436, { size: 28, scale: within(b, 10.2, 13.6) ? pop(b, 10.2, 0.3) : 0, max: 240, side: -0.6 });
    });
  },
  color(g, s) {
    const { b } = s;
    for (let i = 0; i < 14; i++) bit(g, 500 - i * 20 + rnd(i) * 12, 668 + rnd(i + 5) * 44, i);
    if (within(b, 3.4, 8.6)) for (let i = 0; i < 16; i++) {
      const p = frac(b * 0.5 + rnd(i));
      const a = rnd(i + 40) * Math.PI * 2;
      bit(g, 236 + Math.cos(a) * p * 240, 600 + Math.sin(a) * p * 200 + p * p * 90, i, 1.2 * (1 - p), b * 4);
    }
    else shed(g, s, 236, 540, { n: 3, drop: 130, spread: 50, seed: 8 });
  },
};

const walkTo = (b) => lerp(60, 292, ease.inOut(seg(b, 0, 9.4)));

const fin = {
  id: "fin", beats: 15, label: "lFin",
  lines: [[0.4, "m24", 4.8], [5.1, "m25", 10.4]],
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const x = walkTo(b);
    skyline(g, 40);
    streetLamp(g, 150, s.t);
    // the shop on the corner: the only light in town
    c.save();
    c.globalAlpha = 0.14;
    g.path([[350, 470], [540, 470], [540, 730], [230, 730]]);
    g.paint("#fff", null, 0);
    c.restore();
    g.rr(344, 330, 220, 312, 0, "#2b2a34", INK, 5);
    g.rr(366, 452, 104, 150, 4, "#f1f3f6", INK, 4);
    g.rr(482, 452, 70, 190, 4, "#dfe1e8", INK, 4);
    for (let i = 0; i < 3; i++) g.rr(374 + i * 32, 560, 24, 34, 3, "#b8bcc6", INK, 2.5);
    g.rr(350, 360, 200, 48, 6, "#f1f3f6", INK, 4);
    g.text(T.shop, 450, 385, 23, { fill: "#1c1c27", max: 182 });
    g.rr(366, 420, 104, 24, 4, "#1c1c27", INK, 3);
    g.text(T.open, 418, 433, 15, { fill: "#fff", max: 94 });
    g.mochi(HOST, b < 9.4 ? "idle" : "back-idle", x, 708 - (b < 9.4 ? hop(b) * 8 : 0), 204, { rot: b < 9.4 ? Math.sin(b * Math.PI) * 0.03 : 0, wear: fedora });
    rain(g, s.t, { count: 30, alpha: 0.4 });
    if (within(b, 2.6, 4.8)) g.chip(T.tax, W / 2, 690, { size: 21, align: "center", scale: pop(b, 2.6, 0.3) });
    if (b >= 10.6) {
      // the picture closes on him, as these pictures do
      const r = lerp(760, 150, ease.inOut(seg(b, 10.6, 12.4)));
      c.fillStyle = "#0d0b0a";
      c.beginPath();
      c.rect(0, 0, W, H);
      c.arc(x, 600, r, 0, Math.PI * 2, true);
      c.fill();
      g.telop(T.fin, W / 2, 316, 92, { fill: "#fff", rim: "#fff", edge: "#0d0b0a", scale: pop(b, 11.6, 0.5) });
    }
  },
  color(g, s) {
    const x = walkTo(s.b);
    for (let i = 0; i < 26; i++) {
      const at = i * 12 + rnd(i) * 8;
      if (at < x - 30) bit(g, at, 676 + rnd(i + 70) * 40, i); // …and a fresh trail behind him
    }
    shed(g, s, x, 540, { n: 4, drop: 150, spread: 56, seed: 3 });
  },
};

// ------------------------------------------------------------------ the sound
// A slow, smoky trio on the game's channels: a walking triangle bass, brushes on the noise channel (swung), and a
// lazy saxophone on the soft wave that scoops up into every note.

const WALK = {
  Am: ["A2", "C3", "E3", "G3"], Dm: ["D3", "F3", "A3", "C3"], E7: ["E2", "G#2", "B2", "D3"], F: ["F2", "A2", "C3", "D3"],
  Bm: ["B2", "D3", "F3", "A3"], Am2: ["A2", "G2", "F2", "E2"],
};
/** `sax` is [[beat, note, beats long, volume?]]. */
function smoky(beats, chords, { sax = [], brush = 0.1, bass = 0.55 } = {}) {
  const voices = [];
  for (let q = 0; q < Math.floor(beats); q++) {
    const tones = WALK[chords[Math.floor(q / 4) % chords.length]];
    if (bass) voices.push({ w: "tri", f: note(tones[q % 4]), t: q * BEAT, d: BEAT * 0.86, v: bass });
    if (brush) {
      voices.push({ w: "noise", f: 7000, f2: 4500, t: q * BEAT, d: 0.1, v: brush * 0.8 });
      voices.push({ w: "noise", f: 9000, f2: 9000, t: (q + 0.66) * BEAT, d: 0.03, v: brush });
    }
  }
  for (const [at, name, len, v = 0.36] of sax) {
    voices.push({ w: "soft", f: note(name) * 0.92, f2: note(name), t: at * BEAT, d: len * BEAT, v, env: "soft" });
    voices.push({ w: "soft", f: note(name) * 0.46, f2: note(name) / 2, t: at * BEAT, d: len * BEAT, v: v * 0.3, env: "soft" });
  }
  return voices;
}
/** The chord a truth lands on: a minor chord with the wrong seventh. */
const sting = (v = 0.4) => [
  ...["A3", "C4", "E4", "G#4"].map((name, i) => ({ w: i % 2 ? "p25" : "p50", f: note(name), t: 0, d: 1.3, v })),
  { w: "tri", f: note("A2"), t: 0, d: 1.4, v: 0.8 }, { w: "noise", f: 1800, f2: 200, t: 0, d: 0.3, v: 0.5 },
];
const rainOn = (beats, v = 0.07) => [0, { voices: tone("noise", 5400, 5000, beats * BEAT, v, { env: "hold" }) }, 0.6];
const thunder = (at) => [at, { voices: [{ w: "noise", f: 700, f2: 90, t: 0, d: 1.1, v: 0.7 }, { w: "tri", f: 80, f2: 45, t: 0, d: 1.1, v: 0.7 }] }, 0.9];
const tick = (at, f = 880) => [at, { voices: [{ w: "p25", f, t: 0, d: 0.05, v: 0.3 }] }, 0.6];
const stamp = (at) => [[at, "hit", 0.8], [at, "pon", 0.6]];

/** The thinking aloud: the keys of a typewriter, and his voice low under them. */
const thinks = (T, scene) => scene.lines.flatMap(([at, key]) => {
  const letters = [...T[key].replace(/\n/g, "")].length;
  const per = RATE[T.lang] * BEAT;
  const keys = Array.from({ length: Math.ceil(letters / 2) }, (_, i) => ({ w: "noise", f: 3600 + (i % 3) * 500, f2: 2400, t: i * 2 * per, d: 0.014, v: 0.32 }));
  return [[at, { voices: keys }, 0.45], [at, { say: T[key], who: "detective" }, 0.75]];
});

const MUSIC = {
  city: () => smoky(12, ["Am", "Dm", "E7"], { brush: 0.08, sax: [[1, "E5", 2.6], [4, "D5", 1], [5, "C5", 2.4], [8, "A4", 1.6]] }),
  office: () => smoky(18, ["Am", "F", "Dm", "E7", "Am"], { sax: [[0.5, "A4", 1.4], [2, "C5", 2], [5.2, "E5", 1], [6.2, "D#5", 0.8], [7, "D5", 2.4], [10, "C5", 1], [14.4, "A4", 3]] }),
  fridge: () => smoky(14, ["Dm", "Am", "E7", "Am"], { brush: 0.07, sax: [[0.5, "F5", 2], [3, "E5", 1.4], [9.6, "A5", 0.5], [10.2, "E5", 2.4]] }),
  sus1: () => smoky(9, ["Am", "Dm", "E7"], { sax: [[0, "C5", 1.6], [3.2, "B4", 0.8], [4, "A4", 2.6]] }),
  sus2: () => smoky(9, ["Dm", "E7", "Am"], { sax: [[0, "D5", 1.2], [2.6, "F5", 0.8], [3.4, "E5", 2.6]] }),
  sus3: () => smoky(9, ["F", "E7", "Am"], { sax: [[0.6, "A4", 3], [4.4, "C5", 1], [5.4, "B4", 2]] }),
  streets: () => [
    ...smoky(11, ["Am", "Am2", "Dm", "E7"], { brush: 0.12, sax: [[0.4, "E5", 1], [1.4, "G5", 1], [2.4, "A5", 2], [5.4, "E5", 1], [6.4, "D5", 1], [7.4, "C5", 2.4]] }),
    ...shifted(smoky(6, ["E7", "E7"], { brush: 0.12, bass: 0.6, sax: [[0.4, "G#4", 1.4], [2, "B4", 1.4], [3.6, "D5", 2.2]] }), 11),
  ],
  drawer: () => [
    ...smoky(3, ["Am"], { brush: 0.06, bass: 0.4 }),
    ...shifted(smoky(4, ["Am"], { brush: 0, bass: 0.22, sax: [[0.2, "A4", 3.4, 0.2]] }), 7),
    ...shifted(smoky(10, ["Am", "Dm", "E7"], { sax: [[1.2, "E5", 2], [4, "D5", 1], [5, "C5", 1], [6, "B4", 1], [7, "A4", 2.6]] }), 12),
  ],
  arrest: () => [
    ...smoky(3, ["Am"], { sax: [[0.4, "A4", 2.4]] }),
    ...shifted(smoky(5, ["E7", "Am"], { brush: 0.2, bass: 0.7, sax: [[0, "E5", 0.5], [0.5, "G5", 0.5], [1, "A5", 0.5], [1.5, "G5", 0.5], [2, "E5", 0.5], [2.5, "G5", 0.5], [3, "A5", 0.5], [3.5, "C6", 1.2]] }), 3.4),
    ...shifted(smoky(7, ["Dm", "E7"], { brush: 0.06, bass: 0.4, sax: [[4.8, "A4", 2.2, 0.3]] }), 10),
  ],
  fin: () => smoky(15, ["Am", "F", "Dm", "E7"], { sax: [[0.4, "A4", 2], [3, "C5", 1.4], [5.1, "E5", 2], [7.4, "D5", 1], [8.4, "C5", 1], [9.4, "B4", 1], [11.6, "A4", 3.2, 0.42]] }),
};

const CUES = {
  city: (T) => [rainOn(12), ...thinks(T, city), thunder(9.6), [9.6, { voices: sting() }, 0.8]],
  office: (T) => [
    rainOn(18, 0.05), ...thinks(T, officeScene), [4.4, "open", 0.7], [4.4, "hit", 0.5], ...EYES.map((_, i) => tick(8.7 + i * 0.07, 900 + i * 60)),
    [11.3, { say: T.c1, who: "client", slow: true }, 0.9], [12.3, "select", 0.6], [14.4, "bad", 0.4],
  ],
  fridge: (T) => [
    [0, { voices: tone("tri", 110, 110, 14 * BEAT, 0.12, { env: "hold" }) }, 0.5], ...thinks(T, fridge), [1.4, "select", 0.5], [4.4, "pon", 0.6],
    ...TRAIL.map((_, i) => tick(4.6 + i * 0.2, 700 + i * 70)), [9.6, "good", 0.5],
  ],
  sus1: (T) => [
    [0.5, { say: T.ask, who: "detective" }, 0.9], ...[1.2, 3.4, 5.6].map((at) => [at, { voices: tone("soft", 190, 120, 0.7, 0.5, { env: "soft" }) }, 0.8]), ...thinks(T, sus1), ...stamp(7.2),
  ],
  sus2: (T) => [
    [0.4, { say: T.askCut, who: "detective" }, 0.9], [1.5, "turbo", 0.9], [1.5, "bighit", 0.6], [1.9, "swish", 0.7], ...thinks(T, sus2), [6.4, "select", 0.6], ...stamp(7.5),
  ],
  sus3: (T) => [[0, { voices: tone("tri", 70, 70, 3, 0.2, { env: "hold" }) }, 0.5], ...thinks(T, sus3), [2.4, "shh", 0.6], ...stamp(7.6)],
  streets: (T) => [
    rainOn(11), ...thinks(T, streets), ...Array.from({ length: 11 }, (_, i) => [i, "block", 0.35]), [6.4, "huh", 0.5],
    ...Array.from({ length: 6 }, (_, i) => [11.5 + i * 0.75, "hit", 0.35]),
  ],
  drawer: (T) => [
    rainOn(22, 0.05), ...[0.4, 1.1, 1.8].map((at) => [at, "block", 0.4]), [2.8, { voices: tone("p12", 180, 320, 0.5, 0.3) }, 0.7], [3.5, "pon", 0.7], [4.3, "select", 0.5],
    ...thinks(T, drawer), thunder(11.6), [11.6, { voices: sting(0.5) }, 0.9], [11.6, "bighit", 0.7], [15.7, "open", 0.6], [16.4, "munch", 0.6], [17.2, "munch", 0.6],
  ],
  arrest: (T) => [
    rainOn(17, 0.04), ...thinks(T, arrest), [0.8, "shake", 0.7], [3.4, "bighit", 0.8],
    ...Array.from({ length: 10 }, (_, i) => [3.6 + i * 0.5, i % 3 === 2 ? "bighit" : "hit", 0.55]), ...[4.2, 5.7, 7.2].map((at) => [at, "huh", 0.4]),
    [8.6, "ko", 0.6], [8.6, "shake", 0.7], [8.8, "open", 0.6], [10.2, { say: T.c2, who: "client", slow: true }, 0.9], [13.8, "bad", 0.4],
  ],
  fin: (T) => [rainOn(15), ...thinks(T, fin), [2.6, "select", 0.6], ...Array.from({ length: 9 }, (_, i) => [i + 0.2, "block", 0.3]), [9.6, "open", 0.5], [11.6, { voices: sting(0.3) }, 0.7]],
};

export const show = makeShow({
  id: "confetti-noir",
  host: HOST,
  text: TEXT,
  cast: [CLIENT, "panda", "rocket", "pyramid"],
  scenes: [city, officeScene, fridge, sus1, sus2, sus3, streets, drawer, arrest, fin, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { detective: note("A3"), client: note("D5") },
  blink: 0,
  finish,
  bar: "#f4f1ea",
});
