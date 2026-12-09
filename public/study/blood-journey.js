// "Balloon Mochi's Body Class: blood's trip around the body". A one-minute lesson for the Study tab, made like an
// episode of Mochi TV (public/shows/): every frame is a pure function of the time. Balloon Mochi, who puffs in and out
// like a heart, teaches six things, one a scene, each with its part in the corner and a board at the bottom that
// gives the word, how to read it, and one line of what it means:
//   the heart: a pump the size of a fist, with 4 rooms · about 100,000 beats a day, the pulse at the wrist ·
//   arteries out, veins back, capillaries between · two loops: heart → lungs → heart → body → heart ·
//   blood's team: red cells (oxygen, red from the iron in hemoglobin), white cells (germs), platelets (small cuts) ·
//   100,000 km of vessels, 2.5 times round the Earth, and a trip round the body in about a minute.
// Then the latest news: in 2026 a Stanford team (Stem Cell Reports) grew tiny bundles of blood vessels from human
// cells, "vascular organoids", and put them as a patch on tired pig hearts, where they joined the heart's own tiny
// vessels and helped it pump better. Tried in pigs, not yet in people.
// It ends on the six and the news again, as a list, and sends the class to the exam (public/study/topics.js asks
// about exactly these things). Tempo: 120 BPM, 132 beats (66 s).
import { W, INK, lerp, seg, rnd, ease, pop, slam } from "../shows/stage.js";
import { frac, hop, bob, band, tone, shifted, makeShow } from "../shows/trip.js";
import { note } from "../sound.js";

const BPM = 120;
const HOST = "balloon";
const PAPER = "#fffdf6";
const PINK = "#ff8fa3";
const SOFT = "#a07c68";
const GOLD = "#ffd23f";
const RED = "#e8394d";
const BLUE = "#5b7fe0";
const HEART = "#ff6b7a";
const SKIN = "#ffd9b8";

const TEXT = {
  ja: {
    channel: "バルーンもちの からだ教室",
    series: "1ぷんで わかる！", title: "血（ち）の\n一しゅう たび", titleRead: "からだの しくみ", hello: "ドクン ドクン\nいくよ〜！", thump: "ドクン！",
    k1: "その1", r1: "しんぞう", t1: "心臓", l1: "げんこつ くらいの ポンプ。\n中に 4つの へやが あるよ", fist: "げんこつ くらい", atrium: "しんぼう", ventricle: "しんしつ", rooms: "4つの へや！",
    k2: "その2", r2: "ドクン ドクン", t2: "1日 10まん回", l2: "1ぷんに 70〜100回 くらい。\nてくびで「みゃく」が わかるよ", times: "回 / 1日", perMinute: "1ぷんに 70〜100回", wrist: "てくび",
    k3: "その3", r3: "どうみゃく と じょうみゃく", t3: "動脈と 静脈", l3: "でる 道が 動脈、もどる 道が 静脈。\nあいだを 毛細血管が つなぐ", artery: "動脈：でる 道", vein: "静脈：もどる 道", capillary: "毛細血管：ほそ〜い 道",
    k4: "その4", r4: "2つの わっか", t4: "はい と からだ", l4: "はいで さんそを もらい、にさんかたんそを\nおいてくる。そして からだ じゅうへ！", lungs: "はい", body: "からだ じゅう", oxygen: "さんそ", co2: "にさんかたんそ", loop1: "1 はいの わっか", loop2: "2 からだの わっか",
    k5: "その5", r5: "けつえきの なかま", t5: "血の チーム", l5: "赤血球が 赤いのは ヘモグロビンの\nおかげ。中に 鉄（てつ）が あるよ",
    rn1: "せっけっきゅう", n1: "赤血球", j1: "さんそを はこぶ", rn2: "はっけっきゅう", n2: "白血球", j2: "ばいきんと たたかう", rn3: "けっしょうばん", n3: "血小板", j3: "小さな きずを ふさぐ",
    k6: "その6", r6: "血かんを ぜんぶ つなぐと", t6: "10まん km", l6: "地球を 2しゅう はんも する ながさ！\nでも 血は 1ぷん くらいで 一しゅう", laps: "しゅう", minute: "1ぷん くらい か もっと はやい！",
    k7: "さいしん ニュース", year: "2026ねん", r7: "けっかんの オルガノイド", t7: "ミニ 血かん", l7: "ラボで そだてた 小さな 血かんを\nブタの しんぞうに はったら げんきに！", lab: "ラボで そだてた", pig: "ブタで ためしたよ", better: "げんきに ドクン！", someday: "いつか 人の しんぞうも？",
    recap: "まとめ", keys: ["4つの へやの ポンプ", "1日 10まん回 ドクン", "動脈で でて 静脈で もどる", "はい と からだの 2つの わっか", "赤血球が さんそを はこぶ", "ミニ血かんで ブタの しんぞう げんき"], exam: "つぎは\nテスト！", bye: "おぼえた かな？",
  },
  en: {
    channel: "Balloon Mochi's Body Class",
    series: "In one minute!", title: "Blood's Trip\nAround the Body", titleRead: "How your body works", hello: "Thump thump,\nlet's go!", thump: "THUMP!",
    k1: "Part 1", r1: "the heart", t1: "The Heart", l1: "A pump about the size of your fist.\nInside, it has 4 rooms", fist: "fist-sized", atrium: "atrium", ventricle: "ventricle", rooms: "4 rooms!",
    k2: "Part 2", r2: "thump, thump", t2: "100,000 a day", l2: "About 70 to 100 times a minute.\nFeel it at your wrist: your pulse!", times: "beats a day", perMinute: "70-100 a minute", wrist: "wrist",
    k3: "Part 3", r3: "the blood's roads", t3: "Arteries & Veins", l3: "Arteries go out, veins come back.\nTiny capillaries join them up", artery: "Artery: going out", vein: "Vein: coming back", capillary: "Capillaries: tiny tubes",
    k4: "Part 4", r4: "two loops", t4: "Lungs & Body", l4: "At the lungs, blood picks up oxygen and\ndrops carbon dioxide. Then: the whole body!", lungs: "Lungs", body: "Whole body", oxygen: "Oxygen", co2: "CO2", loop1: "1 Lung loop", loop2: "2 Body loop",
    k5: "Part 5", r5: "what's in blood", t5: "Blood's Team", l5: "Red cells are red thanks to hemoglobin,\nwhich has iron in it",
    rn1: "", n1: "Red cells", j1: "carry oxygen", rn2: "", n2: "White cells", j2: "fight germs", rn3: "", n3: "Platelets", j3: "patch small cuts",
    k6: "Part 6", r6: "all the vessels end to end", t6: "100,000 km", l6: "That's 2.5 times around the Earth!\nYet blood gets round you in about a minute", laps: "laps", minute: "About a minute, or less!",
    k7: "Latest news", year: "2026", r7: "vascular organoids", t7: "Mini Blood Vessels", l7: "Tiny vessels grown in a lab, put on tired\npig hearts, helped them pump better!", lab: "Grown in a lab", pig: "Tested in pigs", better: "Pumping better!", someday: "Someday, people too?",
    recap: "Recap", keys: ["A pump with 4 rooms", "100,000 beats a day", "Out by arteries, back by veins", "Two loops: lungs and body", "Red cells carry oxygen", "Mini vessels helped pig hearts"], exam: "Now,\nthe exam!", bye: "Got it all?",
  },
};
const SPOTS = [RED, "#ff8a5c", BLUE, "#4fb3a8", HEART, "#b07ad8"];

// ------------------------------------------------------------------ what the teacher wears

/** A doctor's head mirror. */
const mirror = (g, { mid, top }) => {
  g.rr(mid - 58, top + 22, 116, 12, 6, "#fff", INK, 3.5);
  g.oval(mid + 18, top + 18, 18, 18, "#dfe8f2", INK, 3.5);
  g.oval(mid + 14, top + 14, 6, 6, "#fff", null, 0);
};

// ------------------------------------------------------------------ props

/** The board at the bottom of every scene: how the word is read, the word, and what it means. */
function board(g, s, n) {
  const { b, T } = s;
  g.rr(-10, 700, W + 20, 280, 0, "#ffe8e8", INK, 4);
  g.at(0, lerp(300, 0, ease.out(seg(b, 0.2, 1))), {}, () => {
    g.rr(22, 676, W - 44, 232, 28, PAPER, INK, 5);
    g.text(T[`r${n}`], W / 2, 712, 22, { fill: SOFT, weight: 800, max: W - 90 });
    g.telop(T[`t${n}`], W / 2, 768, 58, { fill: PINK, scale: pop(b, 1, 0.5), max: W - 120 });
    if (b >= 2.6) g.text(T[`l${n}`], W / 2, 854, 24, { max: W - 84, weight: 800, leading: 1.42 });
  });
}

/** How hard the heart squeezes: a quick squeeze on every beat, then it fills again. */
const thump = (b) => (1 - frac(b)) ** 4;

function heartShape(g) {
  const c = g.c;
  c.beginPath();
  c.moveTo(0, 110);
  c.bezierCurveTo(-60, 70, -150, 10, -140, -50);
  c.bezierCurveTo(-130, -120, -40, -125, 0, -70);
  c.bezierCurveTo(40, -125, 130, -120, 140, -50);
  c.bezierCurveTo(150, 10, 60, 70, 0, 110);
  c.closePath();
}

/**
 * The heart, centred on (x, y), `k` its size (1 is 280 wide). `squeeze` 0…1. With `rooms` it is cut open into its
 * four rooms (the blue side brings blood back from the body, the red side sends it out); otherwise it has a face.
 */
function heart(g, x, y, k, squeeze, { rooms = false, lit = 4 } = {}) {
  const c = g.c;
  g.at(x, y, { sx: k * (1 - 0.07 * squeeze), sy: k * (1 + 0.04 * squeeze) }, () => {
    // the big pipes on top
    g.rr(-58, -128, 34, 80, 14, BLUE, INK, 4);
    c.beginPath();
    c.arc(30, -96, 34, Math.PI, Math.PI * 1.9);
    g.paint(null, INK, 30);
    c.beginPath();
    c.arc(30, -96, 34, Math.PI, Math.PI * 1.9);
    g.paint(null, RED, 22);
    heartShape(g);
    g.paint(HEART, null, 0);
    if (rooms) {
      c.save();
      heartShape(g);
      c.clip();
      g.rr(-160, -140, 160, 280, 0, "#9fb2f2", null, 0);
      g.rr(0, -140, 160, 280, 0, "#ff7a86", null, 0);
      // a room lights up as it is named
      [[-70, -50], [70, -50], [-60, 45], [60, 45]].forEach(([rx, ry], i) => i < lit && g.oval(rx, ry, 50, 34, "rgba(255,255,255,0.35)", null, 0));
      g.line(0, -80, 0, 120, INK, 7);
      g.line(-160, -5, 160, -5, INK, 6);
      c.restore();
    } else {
      for (const side of [-1, 1]) {
        g.oval(side * 44, 0, 9, 12, INK, null, 0);
        g.oval(side * 70, 26, 14, 9, "rgba(255,255,255,0.4)", null, 0);
        g.oval(side * 40, -6, 3, 4, "#fff", null, 0);
      }
      c.beginPath();
      c.arc(0, 18, 14, Math.PI * 0.15, Math.PI * 0.85);
      g.paint(null, INK, 4);
    }
    heartShape(g);
    g.paint(null, INK, 5);
    g.oval(-80, -60, 18, 10, "rgba(255,255,255,0.5)", null, 0);
  });
}

/** A red blood cell with a face: bright red with oxygen on board, darker without. */
function redCell(g, x, y, r, { oxy = true, rot = 0, face = true } = {}) {
  g.at(x, y, { rot }, () => {
    g.oval(0, 0, r, r * 0.82, oxy ? RED : "#a2476e", INK, 3);
    g.oval(0, 0, r * 0.5, r * 0.38, oxy ? "#ff7c8a" : "#bd6e8e", null, 0);
    if (face && r >= 12) {
      for (const side of [-1, 1]) g.oval(side * r * 0.3, -r * 0.12, r * 0.09, r * 0.13, INK, null, 0);
      g.c.beginPath();
      g.c.arc(0, r * 0.12, r * 0.18, Math.PI * 0.15, Math.PI * 0.85);
      g.paint(null, INK, 2.5);
    }
  });
}

/** A bit of oxygen: a little blue ball. */
const o2 = (g, x, y, r = 8) => g.oval(x, y, r, r, "#8fd3ff", INK, 2.5);

/** A white blood cell: a brave, wobbly blob. */
function whiteCell(g, t, x, y, r) {
  const shape = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const d = r * (1 + 0.07 * Math.sin(i * 3 + t * 5));
    shape.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
  }
  g.path(shape);
  g.paint("#fbfbff", INK, 3.5);
  g.oval(x + r * 0.2, y + r * 0.25, r * 0.3, r * 0.24, "#d9dcf6", null, 0);
  for (const side of [-1, 1]) {
    g.oval(x + side * r * 0.3, y - r * 0.15, r * 0.08, r * 0.12, INK, null, 0);
    g.line(x + side * r * 0.44, y - r * 0.42, x + side * r * 0.14, y - r * 0.32, INK, 3);
  }
  g.c.beginPath();
  g.c.arc(x, y + r * 0.12, r * 0.16, Math.PI * 0.15, Math.PI * 0.85);
  g.paint(null, INK, 3);
}

/** A little germ, more silly than scary. */
function germ(g, x, y, r, scale = 1) {
  if (scale <= 0) return;
  g.at(x, y, { scale }, () => {
    g.burst(0, 0, r, { points: 9, fill: "#8fd07a", depth: 0.8 });
    for (const side of [-1, 1]) g.oval(side * r * 0.25, -r * 0.1, r * 0.12, r * 0.16, INK, null, 0);
    g.oval(0, r * 0.28, r * 0.14, r * 0.1, INK, null, 0);
  });
}

/** A platelet: a small yellow plate. */
function platelet(g, x, y, k = 1, rot = 0) {
  g.at(x, y, { scale: k, rot }, () => {
    g.rr(-15, -9, 30, 18, 8, "#ffd86b", INK, 3);
    for (const side of [-1, 1]) g.oval(side * 5, -1, 1.8, 2.6, INK, null, 0);
  });
}

/** The lungs, breathing: `breath` 0…1. */
function lungs(g, x, y, k, breath) {
  g.at(x, y, { scale: k }, () => {
    g.rr(-8, -96, 16, 66, 6, "#f6c3cc", INK, 4);
    for (const side of [-1, 1]) {
      g.line(0, -34, side * 30, -10, INK, 9);
      g.line(0, -34, side * 30, -10, "#f6c3cc", 4);
      g.at(side * 52, 8, { sx: 1 + 0.06 * breath, sy: 1 + 0.08 * breath }, () => {
        g.oval(0, 0, 44, 62, "#ffb3c1", INK, 4);
        for (let i = 0; i < 6; i++) g.oval(-18 + rnd(i + (side > 0 ? 9 : 0)) * 36, -36 + i * 14, 5, 5, "rgba(255,255,255,0.55)", null, 0);
      });
    }
  });
}

/** The point `p` (0…1) of the way along the polyline `points`. */
function along(points, p) {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  let left = Math.max(0, Math.min(1, p)) * total;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const l = Math.hypot(bx - ax, by - ay);
    if (left <= l && l > 0) return [lerp(ax, bx, left / l), lerp(ay, by, left / l)];
    left -= l;
  }
  return points[points.length - 1];
}

/** A pipe along `points`. */
function pipe(g, points, fill, lw = 24) {
  g.path(points, false);
  g.paint(null, INK, lw + 8);
  g.path(points, false);
  g.paint(null, fill, lw);
}

/** A little arrow on a pipe at (x, y), pointing at `dir` (radians). */
function arrow(g, x, y, dir) {
  g.at(x, y, { rot: dir }, () => {
    g.path([[-7, -8], [8, 0], [-7, 8]]);
    g.paint("#fff", null, 0);
  });
}

/** A closed fist, for size. */
function fist(g, x, y, k) {
  g.at(x, y, { scale: k }, () => {
    g.rr(-58, -40, 116, 92, 34, SKIN, INK, 4);
    for (let i = 0; i < 4; i++) g.oval(-39 + i * 26, -36, 15, 13, SKIN, INK, 3.5);
    g.rr(-62, 0, 60, 26, 13, SKIN, INK, 3.5);
    g.rr(-30, 52, 60, 40, 8, SKIN, INK, 4);
  });
}

/** The Earth. */
function earth(g, x, y, r) {
  const c = g.c;
  g.oval(x, y, r, r, "#5fb3e8", INK, 4);
  c.save();
  c.beginPath();
  c.arc(x, y, r - 2, 0, Math.PI * 2);
  c.clip();
  for (const [dx, dy, rx, ry] of [[-0.4, -0.3, 0.38, 0.26], [0.35, 0.1, 0.3, 0.42], [-0.2, 0.5, 0.26, 0.16], [0.1, -0.75, 0.4, 0.14]]) g.oval(x + dx * r, y + dy * r, rx * r, ry * r, "#8fd07a", INK, 3);
  c.restore();
  g.oval(x - r * 0.4, y - r * 0.5, r * 0.18, r * 0.09, "rgba(255,255,255,0.5)", null, 0);
}

/** A stopwatch whose hand has gone `p` of the way round. */
function stopwatch(g, x, y, r, p) {
  g.rr(x - 14, y - r - 26, 28, 22, 6, "#c9ced8", INK, 4);
  g.oval(x, y, r, r, PAPER, INK, 5);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.line(x + Math.sin(a) * r * 0.78, y - Math.cos(a) * r * 0.78, x + Math.sin(a) * r * 0.9, y - Math.cos(a) * r * 0.9, INK, i % 3 ? 2.5 : 4);
  }
  const a = p * Math.PI * 2;
  g.line(x, y, x + Math.sin(a) * r * 0.72, y - Math.cos(a) * r * 0.72, RED, 5);
  g.oval(x, y, 6, 6, INK, null, 0);
}

// ------------------------------------------------------------------ the scenes

const title = {
  id: "title", beats: 8, chips: false,
  draw(g, s) {
    const { b, T, t } = s;
    g.rays(W / 2, 560, { turn: t * 0.4, a: "#ffe3ea", b: "#ffcbd6" });
    g.dots("rgba(255,255,255,0.3)", 44, 5, t * 20);
    // red cells run round the heart
    const k = pop(b, 0.4, 0.6);
    for (let i = 0; i < 7; i++) {
      const a = t * 1.6 + (i / 7) * Math.PI * 2;
      if (k > 0) redCell(g, 170 + Math.cos(a) * 150, 560 + Math.sin(a) * 104, 18 * k, { rot: a });
    }
    heart(g, 170, 560, 0.72 * k, b >= 2 ? thump(b) : 0);
    g.chip(T.series, W / 2, 150, { size: 26, fill: "#fff3c4", scale: pop(b, 0.6, 0.4), align: "center" });
    g.text(T.titleRead, W / 2, 210, 28, { fill: INK, weight: 900, max: W - 80 });
    g.telop(T.title, W / 2, 318, 74, { scale: slam(b, 2), max: W - 60 });
    g.telop(T.thump, 420, 470, 44, { fill: "#fff", scale: pop(b, 3, 0.3) * (1 - seg(b, 4.6, 5)), rot: 0.1, max: 200 });
    [["mochi", 70], ["panda", 170]].forEach(([id, x], i) => g.mochi(id, "win", x, lerp(1200, 930, ease.back(seg(b, 4 + i * 0.3, 5 + i * 0.3))), 130, { ...bob(b, i * 0.3) }));
    g.mochi(HOST, "win", 400, lerp(1300, 936, ease.back(seg(b, 3.4, 4.4))), 220, { ...bob(b, 0, 0.1), wear: [mirror] });
    g.bubble(T.hello, 400, 700, { size: 28, scale: pop(b, 5, 0.5), max: 280 });
  },
};

const ROOMS = [["atrium", -70, -50], ["atrium", 70, -50], ["ventricle", -60, 45], ["ventricle", 60, 45]];
const pump = {
  id: "pump", beats: 16, label: "k1",
  draw(g, s) {
    const { b, T } = s;
    g.fill("#fff0f0");
    g.dots("rgba(255,143,163,0.16)", 44, 6, s.t * 12);
    // the heart, opened up
    const k = 1.15;
    const cx = 310;
    const cy = 400;
    const lit = [3.6, 4.6, 5.6, 6.6].filter((at) => b >= at).length;
    heart(g, cx, cy, k * pop(b, 0.4, 0.6), thump(b), { rooms: true, lit });
    ROOMS.forEach(([name, rx, ry], i) => g.chip(T[name], cx + rx * k, cy + ry * k, { size: 19, scale: pop(b, 3.6 + i, 0.4), align: "center" }));
    g.chip(T.rooms, cx, 196, { size: 28, fill: "#fff3c4", scale: pop(b, 8, 0.5), align: "center" });
    // about the size of your fist
    const f = pop(b, 10, 0.5);
    if (f > 0) {
      fist(g, 96, 560, 0.8 * f);
      g.chip(T.fist, 96, 640, { size: 20, fill: "#fff3c4", scale: f, align: "center" });
    }
    g.mochi(HOST, "idle", 80, 400, 130, { ...bob(b, 0, 0.1), wear: [mirror] });
    board(g, s, 1);
  },
};

/** "100000" as "100,000". */
const grouped = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const beat = {
  id: "beat", beats: 16, label: "k2",
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#fff6ec");
    // a heartbeat line, one bump a beat
    const line = [];
    for (let x = 0; x <= W; x += 6) {
      const u = frac(x / 270 - b) - 0.5;
      line.push([x, 330 - 70 * Math.exp(-((u * 28) ** 2)) + 24 * Math.exp(-(((u - 0.06) * 28) ** 2))]);
    }
    g.rr(-10, 250, W + 20, 150, 0, "#24323a", INK, 4);
    g.path(line, false);
    g.paint(null, "#7dffb0", 5);
    // the count for one day
    const n = Math.round(100000 * ease.inOut(seg(b, 1, 7)));
    g.telop(grouped(n), W / 2, 176, 76, { fill: "#fff", max: W - 80, scale: pop(b, 0.6, 0.4) });
    g.text(T.times, W / 2, 228, 24, { fill: SOFT, max: W - 80 });
    if (b >= 7) g.star(450, 150, 22, GOLD, { scale: pop(b, 7, 0.4), rot: t });
    // feel it at the wrist
    const arm = ease.out(seg(b, 8, 9.4));
    if (arm > 0) {
      g.at(lerp(-400, 0, arm), 0, {}, () => {
        g.rr(-40, 520, 420, 96, 48, SKIN, INK, 4);
        g.oval(400, 568, 62, 54, SKIN, INK, 4);
        for (let i = 0; i < 3; i++) {
          const p = frac(b + i / 3);
          if (b >= 10) g.oval(270, 568, 14 + p * 60, 10 + p * 40, null, `rgba(232,57,77,${(1 - p).toFixed(2)})`, 4);
        }
        // two fingers resting on the wrist
        g.rr(220, 470 + hop(b) * 4, 34, 90, 16, "#ffcaa3", INK, 3.5);
        g.rr(262, 466 + hop(b) * 4, 34, 94, 16, "#ffcaa3", INK, 3.5);
        g.chip(T.wrist, 290, 654, { size: 20, align: "center" });
      });
    }
    g.chip(T.perMinute, W / 2, 440, { size: 28, fill: "#fff3c4", scale: pop(b, 10.4, 0.5), align: "center" });
    g.mochi(HOST, "win", 470, 520, 100, { ...bob(b, 0, 0.12), wear: [mirror] });
    board(g, s, 2);
  },
};

const ART_Y = 320;
const VEIN_Y = 520;
const roads = {
  id: "roads", beats: 16, label: "k3",
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#fff4f4");
    // the tiny capillaries between them
    const net = pop(b, 5.4, 0.6);
    for (let i = 0; i < 4; i++) {
      const x = 400 + i * 30;
      const wiggle = [];
      for (let y = ART_Y; y <= VEIN_Y; y += 10) wiggle.push([x + Math.sin(y / 18 + i) * 7 * net, y]);
      if (net > 0) {
        g.path(wiggle, false);
        g.paint(null, INK, 9);
        g.path(wiggle, false);
        g.paint(null, i % 2 ? "#c07aa8" : "#e37a96", 5);
      }
    }
    pipe(g, [[110, ART_Y], [500, ART_Y]], RED);
    pipe(g, [[500, VEIN_Y], [110, VEIN_Y]], BLUE);
    for (let i = 0; i < 4; i++) {
      arrow(g, 200 + i * 60, ART_Y, 0);
      arrow(g, 200 + i * 60, VEIN_Y, Math.PI);
    }
    // the cells go out, through the capillaries in single file, and back
    if (b >= 1) {
      for (let i = 0; i < 9; i++) {
        const x = 400 + (i % 4) * 30;
        const route = [[110, ART_Y], [x, ART_Y], [x, VEIN_Y], [110, VEIN_Y]];
        const p = frac(t * 0.16 + i / 9);
        const [px, py] = along(route, p);
        const out = py < (ART_Y + VEIN_Y) / 2;
        redCell(g, px, py, py > ART_Y + 4 && py < VEIN_Y - 4 ? 9 : 15, { oxy: out, rot: t + i });
      }
    }
    heart(g, 100, 420, 0.62, thump(b), { rooms: true });
    g.chip(T.artery, 300, ART_Y - 48, { size: 22, fill: "#ffd9de", scale: pop(b, 2, 0.4), align: "center" });
    g.chip(T.vein, 300, VEIN_Y - 48, { size: 22, fill: "#dbe4ff", scale: pop(b, 3.6, 0.4), align: "center" });
    g.chip(T.capillary, W / 2, 600, { size: 22, fill: "#fff3c4", scale: pop(b, 6, 0.4), align: "center" });
    g.mochi(HOST, "idle", 470, 210, 90, { ...bob(b, 0, 0.1), wear: [mirror], flip: true });
    board(g, s, 3);
  },
};

// The two loops, each cut in two at the lungs or the body: blood is blue on its way in, red on its way out.
const LUNG_IN = [[245, 395], [150, 395], [150, 230], [270, 230]];
const LUNG_OUT = [[270, 230], [390, 230], [390, 395], [295, 395]];
const BODY_OUT = [[290, 428], [450, 428], [450, 620], [270, 620]];
const BODY_IN = [[270, 620], [90, 620], [90, 428], [250, 428]];
const LOOP = [LUNG_IN, LUNG_OUT, BODY_OUT, BODY_IN];
const loops = {
  id: "loops", beats: 20, label: "k4",
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#f4f8ff");
    g.dots("rgba(91,127,224,0.1)", 44, 6, t * 10);
    LOOP.forEach((points, i) => pipe(g, points, i === 1 || i === 2 ? RED : BLUE, 20));
    for (let i = 0; i < 10; i++) {
      const q = frac(t * 0.2 + i / 10) * 4;
      const part = Math.floor(q);
      const [x, y] = along(LOOP[part], q - part);
      const oxy = part === 1 || part === 2;
      redCell(g, x, y, 15, { oxy, rot: t * 2 + i });
      if (oxy) o2(g, x + 10, y - 12, 6);
    }
    // breathe in oxygen, breathe out carbon dioxide
    for (let i = 0; i < 3; i++) {
      const p = frac(t * 0.5 + i / 3);
      if (b >= 2) {
        o2(g, lerp(80, 220, p), lerp(170, 200, p), 7 * (1 - p * 0.4));
        g.oval(lerp(320, 470, p), lerp(200, 170, p), 7, 7, "#c9c4cc", INK, 2.5);
      }
    }
    lungs(g, 270, 200, 0.9, hop(b / 4));
    g.chip(T.oxygen, 70, 150, { size: 19, fill: "#dff4ff", scale: pop(b, 2, 0.4), align: "center" });
    g.chip(T.co2, 470, 150, { size: 19, fill: "#eeeaf0", scale: pop(b, 2.6, 0.4), align: "center" });
    // the whole body, and who lives in it
    g.rr(176, 584, 188, 72, 22, "#ffe9d6", INK, 4);
    [["mochi", 220], ["pizza", 270], ["panda", 320]].forEach(([id, x], i) => g.mochi(id, "win", x, 650 - hop(b, i * 0.3) * 6, 58, {}));
    g.chip(T.body, 270, 572, { size: 18, scale: pop(b, 10, 0.4), align: "center" });
    heart(g, 270, 412, 0.5, thump(b), { rooms: true });
    g.chip(T.loop1, 270, 290, { size: 21, fill: "#fff3c4", scale: pop(b, 1.4, 0.4), align: "center" });
    g.chip(T.loop2, 270, 520, { size: 21, fill: "#fff3c4", scale: pop(b, 9.4, 0.4), align: "center" });
    board(g, s, 4);
  },
};

/** One card of blood's team: a picture on the left, its name and its job on the right. */
function card(g, s, i, picture) {
  const { b, T } = s;
  const k = pop(b, [0.8, 4.5, 9][i], 0.5);
  if (k <= 0) return;
  const y = 240 + i * 158;
  g.at(W / 2, y, { scale: k }, () => {
    g.rr(-240, -70, 480, 140, 24, PAPER, INK, 4);
    g.text(T[`rn${i + 1}`], 70, -40, 17, { fill: SOFT, weight: 800, max: 270 });
    g.text(T[`n${i + 1}`], 70, -8, 36, { fill: [RED, "#6a72b8", "#d49a1a"][i], max: 270 });
    g.text(T[`j${i + 1}`], 70, 36, 24, { max: 270, weight: 800 });
  });
  g.at(130, y, { scale: k }, picture);
}

const team = {
  id: "team", beats: 16, label: "k5",
  draw(g, s) {
    const { b, t } = s;
    g.fill("#fff3f5");
    g.dots("rgba(232,57,77,0.1)", 44, 6, t * 12);
    card(g, s, 0, () => {
      redCell(g, 0, 8 - hop(b) * 6, 40, { rot: Math.sin(t * 2) * 0.1 });
      o2(g, 26, -36 - hop(b) * 6, 13);
    });
    card(g, s, 1, () => {
      const away = seg(b, 7.4, 8.4);
      whiteCell(g, t, -24 + away * 20, 0, 40);
      germ(g, 50 + away * 40, -10 - away * 30 + Math.sin(t * 20) * 3, 20, 1 - away);
      if (away > 0) g.star(70, -40, 14, GOLD, { scale: pop(b, 8, 0.4) * (1 - seg(b, 9.6, 10)), rot: t * 3 });
    });
    card(g, s, 2, () => {
      // a tiny scratch in a pipe, and the platelets patching it
      g.rr(-70, -18, 140, 36, 18, "#ff9aa6", INK, 4);
      g.path([[-12, -18], [0, 0], [12, -18]]);
      g.paint(PAPER, INK, 3);
      for (let i = 0; i < 3; i++) {
        const p = ease.out(seg(b, 10.4 + i * 0.4, 11.2 + i * 0.4));
        platelet(g, lerp(-50 + i * 50, -10 + i * 10, p), lerp(-50, -16 + (i % 2) * 4, p), 0.9, (i - 1) * 0.3);
      }
      g.star(30, -40, 12, GOLD, { scale: pop(b, 12.4, 0.4), rot: t * 3 });
    });
    board(g, s, 5);
  },
};

const LAPS = 2.5;
const far = {
  id: "far", beats: 16, label: "k6",
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#1f2a4a");
    for (let i = 0; i < 30; i++) g.oval(rnd(i) * W, 130 + rnd(i + 40) * 560, 2 + rnd(i + 7) * 2, 2 + rnd(i + 7) * 2, `rgba(255,255,255,${(0.4 + 0.5 * hop(t, i * 0.3)).toFixed(2)})`, null, 0);
    // the blood vessels, wound round the Earth two and a half times
    const ex = 200;
    const ey = 340;
    earth(g, ex, ey, 100);
    const turns = LAPS * ease.inOut(seg(b, 1, 7));
    const spiral = [];
    for (let a = 0; a <= turns * Math.PI * 2; a += 0.12) spiral.push([ex + Math.sin(a) * (116 + a * 2.6), ey - Math.cos(a) * (116 + a * 2.6)]);
    if (spiral.length > 1) {
      g.path(spiral, false);
      g.paint(null, INK, 11);
      g.path(spiral, false);
      g.paint(null, RED, 6);
      const [hx, hy] = spiral[spiral.length - 1];
      redCell(g, hx, hy, 14, { rot: t * 3 });
    }
    g.telop(`${Math.round(turns * 10) / 10} ${T.laps}`, ex, 548, 44, { fill: "#fff", max: 260, scale: pop(b, 1, 0.4) });
    // …and one whole trip round the body takes about a minute
    const k = pop(b, 8.6, 0.5);
    if (k > 0) {
      g.at(430, 520, { scale: k }, () => {
        const p = seg(b, 9.2, 14.6);
        stopwatch(g, 0, 0, 72, p);
        const a = p * Math.PI * 2;
        redCell(g, Math.sin(a) * 86, -Math.cos(a) * 86, 13, { rot: a });
      });
    }
    g.chip(T.minute, W / 2, 646, { size: 22, fill: "#fff3c4", scale: pop(b, 12, 0.5), align: "center" });
    g.mochi(HOST, "win", 460, 300, 110, { ...bob(b, 0, 0.1), wear: [mirror], flip: true });
    board(g, s, 6);
  },
};

/** A tiny ring of blood vessel, the kind grown in the lab dish. */
function vesselLoop(g, x, y, r, rot = 0) {
  const ring = [];
  for (let i = 0; i <= 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const d = r * (1 + 0.12 * Math.sin(a * 3 + rot));
    ring.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8]);
  }
  g.path(ring);
  g.paint(null, INK, 8);
  g.path(ring);
  g.paint(null, "#e37a96", 4);
}

/** A lab dish, seen from the side and a little above, with mini blood vessels growing in it (`grow` 0…1). */
function dish(g, x, y, grow, t) {
  g.oval(x, y + 14, 112, 34, "#d6ecf5", INK, 4);
  g.rr(x - 112, y - 6, 224, 20, 0, "#d6ecf5", null, 0);
  g.line(x - 112, y - 6, x - 112, y + 14, INK, 4);
  g.line(x + 112, y - 6, x + 112, y + 14, INK, 4);
  g.oval(x, y - 6, 112, 34, "#eef8fc", INK, 4);
  g.oval(x, y - 6, 96, 26, "#ffe6ea", null, 0);
  [[-60, -8], [-20, -16], [24, -4], [62, -12], [0, 8], [-40, 8], [44, 10]].forEach(([dx, dy], i) => {
    const k = ease.back(seg(grow, i / 9, i / 9 + 0.3));
    if (k > 0) vesselLoop(g, x + dx, y + dy - 6, 13 * k, t * 2 + i);
  });
}

/** A small patch, like a bandage, made of the mini vessels. */
function patch(g, x, y, k, rot = -0.25) {
  if (k <= 0) return;
  g.at(x, y, { scale: k, rot }, () => {
    g.rr(-40, -24, 80, 48, 16, "#ffe0c2", INK, 4);
    g.rr(-18, -14, 36, 28, 8, "#ffd0d8", INK, 2.5);
    for (const dx of [-8, 8]) vesselLoop(g, dx, 0, 6, dx);
  });
}

/** A round pink pig friend, drawn like a mochi. */
function pig(g, x, y, k, b) {
  if (k <= 0) return;
  g.at(x, y - hop(b) * 6, { scale: k }, () => {
    for (const side of [-1, 1]) {
      g.path([[side * 22, -40], [side * 44, -58], [side * 42, -26]]);
      g.paint("#ffb6c8", INK, 4);
    }
    g.oval(0, 0, 56, 46, "#ffc4d2", INK, 4);
    for (const side of [-1, 1]) {
      g.oval(side * 20, -10, 4.5, 6, INK, null, 0);
      g.oval(side * 36, 12, 9, 6, "rgba(255,120,150,0.45)", null, 0);
    }
    g.oval(0, 10, 18, 12, "#ff9fb6", INK, 3.5);
    for (const side of [-1, 1]) g.oval(side * 6, 10, 3, 4, INK, null, 0);
  });
}

const news = {
  id: "news", beats: 12, label: "k7",
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#f2fbff");
    g.dots("rgba(91,127,224,0.1)", 44, 6, t * 10);
    g.chip(T.year, W - 96, 116, { size: 21, fill: "#dff4ff", scale: pop(b, 0.3, 0.4), align: "center" });
    // mini blood vessels grow in the lab dish
    dish(g, 150, 300, seg(b, 0.6, 2.6), t);
    g.chip(T.lab, 150, 220, { size: 20, fill: "#fff3c4", scale: pop(b, 1, 0.4), align: "center" });
    // a patch of them flies over to a tired heart and sticks on like a bandage
    const fly = ease.inOut(seg(b, 3, 4.6));
    const on = b >= 4.6;
    heart(g, 390, 400, 0.58, on ? thump(b) : 0.4 * thump(b / 2));
    if (b >= 3) {
      if (!on) g.line(220, 280, 330, 330, "rgba(90,58,44,0.25)", 4);
      patch(g, lerp(150, 430, fly), lerp(280, 390, fly) - Math.sin(fly * Math.PI) * 80, lerp(0.8, 0.9, fly));
    }
    if (on) {
      for (let i = 0; i < 3; i++) g.star(390 + [-110, 110, 90][i], 400 + [-70, -60, 70][i], 14, GOLD, { scale: pop(b, 4.8 + i * 0.3, 0.4), rot: t * 2 + i });
    }
    g.chip(T.better, 390, 520, { size: 22, fill: "#ffd9de", scale: pop(b, 5.2, 0.5), align: "center" });
    // tried in pigs; people, someday
    pig(g, 110, 560, pop(b, 6.4, 0.5), b);
    g.chip(T.pig, 122, 636, { size: 20, fill: "#ffe3ea", scale: pop(b, 6.6, 0.4), align: "center" });
    g.chip(T.someday, 380, 610, { size: 22, fill: "#fff3c4", scale: pop(b, 8.4, 0.5), align: "center" });
    g.mochi(HOST, "win", 470, 230, 100, { ...bob(b, 0, 0.1), wear: [mirror], flip: true });
    board(g, s, 7);
  },
};

const recap = {
  id: "recap", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#fff0f0");
    g.dots("rgba(255,143,163,0.2)", 44, 6, t * 14);
    g.telop(T.recap, W / 2, 156, 54, { fill: PINK, scale: slam(b, 0.2, 0.4) });
    g.line(70, 228, 70, lerp(228, 608, ease.out(seg(b, 0.4, 5.4))), INK, 6);
    T.keys.forEach((key, i) => {
      const k = pop(b, 0.8 + i * 0.9, 0.45);
      const y = 228 + i * 76;
      g.heart(70, y, 20, SPOTS[i], k);
      g.at(104, y, { scale: k }, () => {
        g.rr(0, -30, 412, 60, 18, PAPER, INK, 4);
        g.text(key, 206, 2, 25, { max: 380, weight: 800 });
      });
    });
    heart(g, 410, 830, 0.42, thump(b));
    g.mochi(HOST, "win", 130, lerp(1200, 930, ease.back(seg(b, 6, 7))), 200, { ...bob(b, 0, 0.1), wear: [mirror] });
    g.bubble(T.bye, 130, 722, { size: 26, scale: pop(b, 7, 0.4) * (1 - seg(b, 9, 9.4)), max: 240, side: 1 });
    g.burst(380, 800, 112, { scale: pop(b, 8.6, 0.5), rot: 0.1 + Math.sin(b * Math.PI) * 0.04, fill: "#ff5a6e" });
    g.telop(T.exam, 380, 800, 50, { fill: "#fff", scale: pop(b, 8.6, 0.5), rot: 0.1, max: 170 });
  },
};

// ------------------------------------------------------------------ sound

const calm = (chords, riff) => (beats) => band(beats, { chords, drums: "k..hs..h", bass: 0.4, arp: 0.08, riff, wave: "soft", lead: 0.3 });
const MUSIC = {
  title: (beats) => band(beats, { chords: ["C", "G"], drums: "k.h.s.hk", theme: [0, 3] }),
  pump: calm(["C", "Am", "F", "G"], ["0_2_4_2_", "0_2_4_2_", "0_2_3_2_", "1_2_4___"]),
  beat: (beats) => band(beats, { chords: ["F", "C", "G", "C"], drums: "k...k...", bass: 0.45, arp: 0.08, riff: ["0-0-2-2-", "0-0-2-2-", "1-1-2-2-", "0_______"], wave: "p25", lead: 0.2 }),
  roads: calm(["Am", "F", "C", "G"], ["0_2_4___", "0_2_3___", "2___1___", "0_______"]),
  loops: (beats) => band(beats, { chords: ["C", "F", "G", "C", "Am"], drums: "k.h.s.hk", arp: 0.1, riff: ["0-2-4-2-", "0-2-3-2-", "1-2-4-2-", "4-2-0___", "0-2-4-2-"], wave: "p25", lead: 0.22 }),
  team: (beats) => band(beats, { chords: ["F", "G", "Em", "Am"], drums: "k.h.s.hk", bass: 0.45, arp: 0.08, riff: ["0-2-4___", "0-2-4___", "4-2-0___", "0_______"], wave: "p50", lead: 0.2 }),
  far: calm(["F", "G", "C", "C"], ["0_2_4_2_", "0_2_4_2_", "0_2_4_3_", "4___4___"]),
  news: (beats) => band(beats, { chords: ["C", "F", "G"], drums: "k.h.s.hk", arp: 0.1, riff: ["0-2-4-2-", "1-2-4___", "4-2-0___"], wave: "p25", lead: 0.2 }),
  recap: (beats) => band(beats, { chords: ["C", "Am", "F"], drums: "k.h.s.hk", theme: [0, 1, 2] }),
};

// a heartbeat: lub-dub
const lubdub = { voices: [...tone("tri", 120, 45, 0.12, 0.9), ...shifted(tone("tri", 105, 45, 0.1, 0.7), 0.4)] };
const said = (line) => ({ say: line, who: "host", slow: true });
const CUES = {
  title: (T) => [[0.4, "swish", 0.4], [2, "bighit", 0.7], [3, lubdub, 0.6], [4, lubdub, 0.6], [5, "hello", 0.5], [5.2, said(T.hello), 0.6]],
  pump: (T) => [[0.4, "swish", 0.4], [1.2, said(T.r1), 0.6], ...[3.6, 4.6, 5.6, 6.6].map((at) => [at, "pon", 0.45]), [8, "star", 0.5], [10, "pon", 0.5], ...[1, 2, 12, 13, 14].map((at) => [at, lubdub, 0.4])],
  beat: (T) => [[1.2, said(T.r2), 0.6], ...[1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14].map((at) => [at, lubdub, 0.45]), [7, "star", 0.6], [10.4, "pon", 0.5]],
  roads: (T) => [[1.2, said(T.r3), 0.6], [2, "pon", 0.5], [3.6, "pon", 0.5], [5.4, "swish", 0.4], [6, "select", 0.5]],
  loops: (T) => [[1.2, said(T.r4), 0.6], [1.4, "pon", 0.5], [2, "good", 0.35], [2.6, "select", 0.4], [9.4, "pon", 0.5], [10, "hello", 0.4]],
  team: (T) => [[1.2, said(T.r5), 0.5], [0.8, "pon", 0.5], [4.5, "pon", 0.5], [7.4, "block", 0.5], [8, "star", 0.5], [9, "pon", 0.5], [11.4, "good", 0.4], [12.4, "star", 0.5]],
  far: (T) => [[1.2, said(T.r6), 0.6], [1, "swish", 0.4], [7, "bighit", 0.6], [8.6, "pon", 0.5], [12, "evolved", 0.5]],
  news: (T) => [[0.3, "bighit", 0.5], [1.2, said(T.r7), 0.6], [1, "pon", 0.45], [3, "swish", 0.4], [4.6, "pon", 0.5], [4.8, "star", 0.5], [5, lubdub, 0.5], [6, lubdub, 0.5], [6.4, "pon", 0.45], [8.4, "good", 0.4]],
  recap: (T) => [...T.keys.map((_, i) => [0.8 + i * 0.9, "select", 0.4]), [7, said(T.bye), 0.6], [8.6, "bighit", 0.7], [8.8, "win", 0.4]],
};

export const show = makeShow({
  id: "blood-journey",
  host: HOST,
  text: TEXT,
  cast: ["mochi", "pizza", "panda"],
  scenes: [title, pump, beat, roads, loops, team, far, news, recap],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("A4") },
  blink: 0.5,
  bar: RED,
  bpm: BPM,
});
