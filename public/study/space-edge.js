// "Rocket Mochi's Space Class: the edge of the universe". A one-minute lesson for the Study tab, made like an
// episode of Mochi TV (public/shows/): every frame is a pure function of the time. Rocket Mochi, who has flown
// further than anyone, teaches seven things, one a scene, each with a board at the bottom that gives the word,
// how to read it, and one line of what it means:
//   a light-year · looking far away is looking into the past · the Big Bang, about 13.8 billion years ago ·
//   the oldest light we can see (the cosmic microwave background) · the observable universe, 46.5 billion
//   light-years in radius · the expanding universe (Hubble, 1929) · is there an edge? nobody knows yet.
// Then a scene of the latest news: the James Webb Space Telescope (JWST) found MoM-z14, the farthest galaxy known
// so far, whose light left it about 280 million years after the Big Bang (redshift 14.44); seen in 2025, the paper
// came out in January 2026, and it still holds the record. We see closer and closer to the start, but no edge.
// It ends on the numbers again and sends the class to the exam (public/study/topics.js asks about what is shown
// here). Tempo: 120 BPM, 138 beats (69 s).
import { W, INK, lerp, seg, rnd, ease, pop, slam } from "../shows/stage.js";
import { frac, hop, bob, within, shaken, jolt, band, makeShow } from "../shows/trip.js";
import { note } from "../sound.js";

const BPM = 120;
const HOST = "rocket";
const PAPER = "#fffdf6";
const PINK = "#ff8fa3";
const SOFT = "#a07c68";
const GOLD = "#ffd23f";
const SEA = "#4fa8d8";
const NIGHT = "#141a3d";
const DUSK = "#2b3f6e";
const LIGHT = "#fff3a0";
const RED = "#e23d4b";

const TEXT = {
  ja: {
    channel: "ロケットもちの うちゅう教室",
    series: "1ぷんで わかる！", title: "宇宙の はしっこ", titleRead: "うちゅうの はしっこ", ask: "どこまで つづくの？", hello: "うちゅうの\nじかん だよ！",
    k1: "ひかりの たび", r1: "こうねん", t1: "光年", l1: "ひかりが 1ねんで すすむ きょり。\nやく 9ちょう 5000おく km！",
    lap: "1びょうで 地球（ちきゅう）を 7しゅうはん", year: "1ねん かけて すすむと…", ly: "＝ 1こうねん",
    k2: "とおく ＝ むかし", r2: "とおくを 見る ＝ むかしを 見る", t2: "とおく ＝ むかし", l2: "とおくの 星の ひかりは、ずっと まえに 出た。\nだから 見えるのは 星の むかしの すがた",
    sun: "たいよう ＝ 8ぷん まえの すがた", andromeda: "アンドロメダ ぎんが ＝ 250まんねん まえ",
    k3: "はじまり", r3: "うちゅうの はじまり", t3: "ビッグバン", l3: "うちゅうは やく 138おくねん まえ、とても\nあつくて ぎゅっと つまった すがたで はじまった",
    long: "むかし むかし…", bang: "ビッグバン！", ago: "やく 138おくねん まえ",
    k4: "いちばん むかしの ひかり", r4: "うちゅう マイクロは はいけい ほうしゃ", t4: "いちばん とおい ひかり", l4: "ビッグバンから やく 38まんねん あとの ひかり。\nこれより むこうは ひかりでは 見えない",
    here: "ここ", after: "ビッグバンから 38まんねん あと",
    k5: "見える うちゅう", r5: "かんそく できる うちゅう", t5: "見える うちゅう", l5: "はんけい やく 465おく こうねんの たま。\nひかりが とぶ あいだに 空間（くうかん）が のびた",
    radius: "はんけい 465おく こうねん", flew: "ひかりの たびは 138おくねん", stretch: "その あいだに 空間が のびた！",
    k6: "1929ねん", r6: "ぼうちょう する うちゅう", t6: "ふくらむ うちゅう", l6: "ぎんがは おたがいに はなれていく。\n1929ねん、ハッブルが たしかめた",
    hubble: "1929ねん ハッブルが はっけん",
    k7: "まだ なぞ", r7: "うちゅうの はしっこは ある？", t7: "まだ わからない！", l7: "どこまでも つづく？ ボールの おもての ように\nはしの ない かたち？ かがくでも まだ なぞ",
    walk: "あるいても あるいても はしに つかない", endless: "どこまでも？", noEdge: "はしの ない たま？", horizon: "さかいは かべ じゃなく 地平線",
    k8: "さいしん ニュース", r8: "ジェイムズ・ウェッブ うちゅう ぼうえんきょう", t8: "いちばん とおい ぎんが", l8: "なまえは MoM-z14。ビッグバンから やく\n2おく8000まんねん あとに 出た ひかりが 見えた",
    jwst: "JWST", dated: "2025ねんに 見つけ、2026ねんに はっぴょう", galaxyName: "MoM-z14", record: "いまも せかい きろく！", closer: "はじまりに ちかづく… でも はしは 見えない",
    recap: "まとめ", nums: ["1こうねん", "138おくねん", "38まんねん", "465おくこうねん", "？"],
    keys: ["ひかりの 1ねんの たび", "ビッグバンから いままで", "いちばん むかしの ひかり", "見える うちゅうの はんけい", "はしっこは まだ なぞ"],
    exam: "つぎは\nテスト！", bye: "おぼえた かな？",
  },
  en: {
    channel: "Rocket Mochi's Space Class",
    series: "In one minute!", title: "The Edge of\nthe Universe", titleRead: "Space", ask: "How far does it go?", hello: "Time for\nspace!",
    k1: "Light's journey", r1: "how far light goes", t1: "Light-year", l1: "The distance light travels in one year:\nabout 9.5 trillion km!",
    lap: "7.5 times round Earth in 1 second", year: "Travel for a whole year...", ly: "= 1 light-year",
    k2: "Far = long ago", r2: "looking far away", t2: "Far = long ago", l2: "Light from far stars left them long ago.\nWe see them as they were back then",
    sun: "The Sun: 8 minutes ago", andromeda: "Andromeda: 2.5 million years ago",
    k3: "The beginning", r3: "how the universe began", t3: "The Big Bang", l3: "About 13.8 billion years ago, the universe\nbegan very hot and squeezed tight",
    long: "Long, long ago...", bang: "Big Bang!", ago: "About 13.8 billion years ago",
    k4: "The oldest light", r4: "the cosmic microwave background", t4: "The oldest light", l4: "Light from 380,000 years after the Big Bang.\nBeyond it, light can't show us anything",
    here: "Us", after: "380,000 years after the Big Bang",
    k5: "What we can see", r5: "the observable universe", t5: "What we can see", l5: "A ball 46.5 billion light-years in radius:\nspace stretched while the light flew",
    radius: "Radius: 46.5 billion light-years", flew: "The light flew for 13.8 billion years", stretch: "...and space stretched meanwhile!",
    k6: "1929", r6: "the expanding universe", t6: "It's growing!", l6: "Galaxies are all moving apart.\nHubble showed it in 1929",
    hubble: "1929: Hubble finds it",
    k7: "Still a mystery", r7: "is there an edge?", t7: "Nobody knows yet!", l7: "Endless? Or like a ball's surface, with\nno edge at all? Science doesn't know yet",
    walk: "Walk and walk, and never reach an edge", endless: "Endless?", noEdge: "No-edge ball?", horizon: "A horizon, not a wall",
    k8: "Latest news", r8: "the James Webb Space Telescope (JWST)", t8: "The farthest galaxy", l8: "It's called MoM-z14. Its light left it about\n280 million years after the Big Bang",
    jwst: "JWST", dated: "Seen in 2025, reported in January 2026", galaxyName: "MoM-z14", record: "Still the record!", closer: "Closer to the start, but still no edge",
    recap: "Recap", nums: ["1 light-year", "13.8 bn years", "380,000 years", "46.5 bn ly", "?"],
    keys: ["light's trip in a year", "since the Big Bang", "the oldest light we see", "radius of what we see", "the edge: a mystery"],
    exam: "Now,\nthe exam!", bye: "Got it all?",
  },
};

// ------------------------------------------------------------------ props

/** The board at the bottom of every scene: how the word is read, the word, and what it means. */
function board(g, s, n) {
  const { b, T } = s;
  // The desk under the picture: the scenes paint down to here, and the board slides up over it.
  g.rr(-10, 700, W + 20, 280, 0, "#e9e4ff", INK, 4);
  g.at(0, lerp(300, 0, ease.out(seg(b, 0.2, 1))), {}, () => {
    g.rr(22, 676, W - 44, 232, 28, PAPER, INK, 5);
    g.text(T[`r${n}`], W / 2, 712, 22, { fill: SOFT, weight: 800, max: W - 90 });
    g.telop(T[`t${n}`], W / 2, 768, 58, { fill: PINK, scale: pop(b, 1, 0.5), max: W - 120 });
    if (b >= 2.6) g.text(T[`l${n}`], W / 2, 854, 24, { max: W - 84, weight: 800, leading: 1.42 });
  });
}

/** Night sky down to the desk, with twinkling stars. */
function space(g, t, { top = NIGHT, bottom = DUSK, to = 700, seed = 0, count = 70 } = {}) {
  g.sky(top, bottom, to);
  for (let i = 0; i < count; i++) {
    const x = rnd(seed + i * 3.3) * W;
    const y = rnd(seed + i * 7.1 + 50) * (to - 10);
    const shine = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (2 + rnd(i) * 3) + i));
    const r = 1.2 + rnd(seed + i * 1.9) * 2;
    g.oval(x, y, r, r, `rgba(255,255,240,${shine.toFixed(2)})`, null, 0);
  }
}

/** The Earth: a blue ball with two green lands. */
function earth(g, x, y, r) {
  g.oval(x, y, r, r, SEA, null, 0);
  g.oval(x - r * 0.3, y - r * 0.25, r * 0.34, r * 0.26, "#7cc96a", null, 0);
  g.oval(x + r * 0.36, y + r * 0.3, r * 0.26, r * 0.2, "#7cc96a", null, 0);
  g.oval(x - r * 0.1, y + r * 0.55, r * 0.22, r * 0.12, "#fff", null, 0);
  g.oval(x, y, r, r, null, INK, Math.max(2, r * 0.06));
}

/** The Sun: a ball of fire with a spiky glow. */
function sun(g, x, y, r, t, scale = 1) {
  if (scale <= 0) return;
  g.at(x, y, { scale }, () => {
    g.burst(0, 0, r * 1.35, { points: 12, fill: "#ffb347", rot: t * 0.5, depth: 0.78 });
    g.oval(0, 0, r, r, GOLD, INK, 4);
  });
}

/** A spiral galaxy: a glow, two arms and a bright middle. */
function galaxy(g, x, y, r, rot, arm = "#c9b8ff", scale = 1) {
  if (scale <= 0 || r <= 0) return;
  g.at(x, y, { rot, sy: 0.6, scale }, () => {
    g.oval(0, 0, r, r * 0.8, "rgba(201,184,255,0.28)", null, 0);
    for (const side of [0, Math.PI]) {
      const points = [];
      for (let k = 0; k <= 12; k++) {
        const a = side + k * 0.36;
        const d = r * (0.12 + k * 0.07);
        points.push([Math.cos(a) * d, Math.sin(a) * d]);
      }
      g.path(points, false);
      g.paint(null, arm, Math.max(1.5, r * 0.14));
    }
    g.oval(0, 0, r * 0.24, r * 0.2, "#fff3c4", null, 0);
  });
}

/** A ball of light speeding along, with a fading tail behind it: `back` is where it came from. */
function photon(g, x, y, r, back = [0, 0]) {
  for (let i = 4; i >= 1; i--) g.oval(x - back[0] * i * 0.22, y - back[1] * i * 0.22, r * (1 - i * 0.16), r * (1 - i * 0.16), `rgba(255,243,160,${(0.6 - i * 0.12).toFixed(2)})`, null, 0);
  g.oval(x, y, r, r, LIGHT, INK, 3);
}

/** An arrow from (x1, y1) to (x2, y2). */
function arrow(g, x1, y1, x2, y2, color = PAPER, lw = 5) {
  if (Math.hypot(x2 - x1, y2 - y1) < 2) return;
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.line(x1, y1, x2, y2, color, lw);
  g.path([[x2, y2], [x2 - Math.cos(a - 0.5) * 18, y2 - Math.sin(a - 0.5) * 18], [x2 - Math.cos(a + 0.5) * 18, y2 - Math.sin(a + 0.5) * 18]]);
  g.paint(color, INK, 2.5);
}

/** A dashed circle. */
function dashed(g, x, y, r, color, lw = 4, turn = 0) {
  const c = g.c;
  for (let i = 0; i < 36; i++) {
    const a = turn + (i / 36) * Math.PI * 2;
    c.beginPath();
    c.arc(x, y, r, a, a + Math.PI / 36);
    g.paint(null, color, lw);
  }
}

/** A planet with a ring, for the title. */
function ringed(g, x, y, r, fill, t) {
  g.at(x, y, { rot: -0.3 + Math.sin(t * 0.8) * 0.04 }, () => {
    g.c.beginPath();
    g.c.ellipse(0, 0, r * 1.8, r * 0.5, 0, Math.PI, Math.PI * 2);
    g.paint(null, "#ffe9a8", 7);
    g.oval(0, 0, r, r, fill, INK, 4);
    g.line(-r * 0.8, -r * 0.3, r * 0.8, -r * 0.3, "rgba(255,255,255,0.5)", 5);
    g.c.beginPath();
    g.c.ellipse(0, 0, r * 1.8, r * 0.5, 0, 0, Math.PI);
    g.paint(null, "#ffe9a8", 7);
  });
}

/** A six-sided tile, pointy at the top. */
function hex(g, x, y, r, fill, lw = 2.5) {
  const points = [];
  for (let k = 0; k < 6; k++) points.push([x + Math.cos(Math.PI / 6 + (k * Math.PI) / 3) * r, y + Math.sin(Math.PI / 6 + (k * Math.PI) / 3) * r]);
  g.path(points);
  g.paint(fill, INK, lw);
}

/** The James Webb Space Telescope: a gold mirror of 18 six-sided tiles on top of a layered sunshield. */
function webb(g, x, y, s, scale = 1) {
  if (scale <= 0) return;
  g.at(x, y, { scale }, () => {
    for (let i = 2; i >= 0; i--) {
      g.path([[-96 + i * 8, 84 + i * 9], [0, 52 + i * 9], [96 - i * 8, 84 + i * 9], [0, 116 + i * 9]]);
      g.paint(["#c9b8ff", "#e0d4ff", "#f3eeff"][i], INK, 3);
    }
    g.line(0, 70, 0, 40, INK, 6);
    // the mirror: two rings of tiles round a hole in the middle
    for (let q = -2; q <= 2; q++) {
      for (let r = -2; r <= 2; r++) {
        const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
        if (d === 0 || d > 2) continue;
        hex(g, s * Math.sqrt(3) * (q + r / 2), s * 1.5 * r, s * 0.96, (q + r) % 2 ? GOLD : "#ffc21a");
      }
    }
    hex(g, 0, 0, s * 0.9, "#3a3352");
    // three legs hold the small mirror out in front
    for (const a of [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6]) g.line(Math.cos(a) * s * 3.4, Math.sin(a) * s * 3.4, 0, 0, "#5a5470", 3);
    g.oval(0, 0, s * 0.32, s * 0.32, "#d8d0e8", INK, 2.5);
  });
}

// ------------------------------------------------------------------ the scenes

const title = {
  id: "title", beats: 8, chips: false,
  draw(g, s) {
    const { b, T, t } = s;
    shaken(g, jolt(b, 2, 12) + jolt(b, 3.5, 10), Math.floor(t * 30), () => {
      g.fill(NIGHT);
      space(g, t, { to: 960, count: 110, seed: 3 });
      ringed(g, 430, 520, 50, "#ff9f5a", t);
      galaxy(g, 110, 560, 56, t * 0.3);
      earth(g, 90, 230, 34);
      g.chip(T.series, W / 2, 150, { size: 26, fill: "#fff3c4", scale: pop(b, 0.6, 0.4), align: "center" });
      g.text(T.titleRead, W / 2, 200, 28, { fill: "#fff", weight: 900 });
      g.telop(T.title, W / 2, 310, 92, { scale: slam(b, 2), max: W - 60 });
      g.telop(T.ask, W / 2, 432, 40, { fill: "#fff", scale: slam(b, 3.5), max: W - 60 });
      [["mochi", 90], ["pizza", 200], ["panda", 450]].forEach(([id, x], i) => g.mochi(id, "win", x, lerp(1200, 930, ease.back(seg(b, 4 + i * 0.3, 5 + i * 0.3))), 150, { ...bob(b, i * 0.3) }));
      // the teacher flies in from below, trailing smoke
      const up = ease.back(seg(b, 3.4, 4.4));
      for (let i = 0; i < 4; i++) {
        const p = frac(t * 1.2 + i / 4);
        if (b > 3.4) g.puff(330 + Math.sin(i * 2 + t) * 12, lerp(1300, 936, up) + 10 + p * 60, 14 + p * 18, 0.7 * (1 - p));
      }
      g.mochi(HOST, "win", 330, lerp(1300, 936, up), 230, { ...bob(b, 0, 0.08) });
      g.bubble(T.hello, 330, 690, { size: 30, scale: pop(b, 5, 0.4), max: 300 });
    });
  },
};

const light = {
  id: "light", beats: 16, label: "k1",
  draw(g, s) {
    const { b, T, t } = s;
    space(g, t, { seed: 1 });
    // light runs round the Earth: seven and a half laps in a second
    const ex = W / 2;
    const ey = 330;
    earth(g, ex, ey, 62 * pop(b, 0.4, 0.5));
    if (within(b, 1, 6.4)) {
      const a = -Math.PI / 2 + seg(b, 1, 6) * 7.5 * Math.PI * 2;
      const r = 100;
      g.c.beginPath();
      g.c.arc(ex, ey, r, 0, Math.PI * 2);
      g.paint(null, "rgba(255,243,160,0.25)", 3);
      photon(g, ex + Math.cos(a) * r, ey + Math.sin(a) * r, 12, [-Math.sin(a) * 40, Math.cos(a) * 40]);
    }
    const lapChip = pop(b, 1.6, 0.4) * (1 - seg(b, 6.4, 6.8));
    g.chip(T.lap, W / 2, 180, { size: 22, fill: "#fff3c4", scale: lapChip, align: "center" });
    // then for a whole year, along a track
    const track = seg(b, 6.6, 7.4);
    if (track > 0) {
      const y = 500;
      g.line(70, y, lerp(70, 470, track), y, "rgba(255,255,255,0.55)", 4);
      for (let i = 0; i <= 12; i++) {
        const x = 70 + i * (400 / 12);
        const lit = seg(b, 7.6, 12.6) * 12 >= i;
        if (x <= lerp(70, 470, track)) g.oval(x, y, 5, 5, lit ? LIGHT : "#5a6a9a", INK, 2);
      }
      earth(g, 70, y, 20);
      g.star(470, y, 18, GOLD, { rot: t, scale: track });
      const p = seg(b, 7.6, 12.6);
      if (b >= 7.6 && p < 1) photon(g, lerp(70, 470, p), y, 11, [36, 0]);
      g.chip(T.year, W / 2, 440, { size: 22, fill: PAPER, scale: pop(b, 7.4, 0.4), align: "center" });
      const done = pop(b, 12.8, 0.5);
      if (done > 0) {
        g.line(70, 548, 470, 548, LIGHT, 4);
        g.line(70, 532, 70, 564, LIGHT, 4);
        g.line(470, 532, 470, 564, LIGHT, 4);
      }
      g.telop(T.ly, W / 2, 604, 44, { scale: slam(b, 12.8), max: 380 });
    }
    g.mochi(HOST, "idle", 480, 668, 110, { ...bob(b, 0.5), flip: true });
    board(g, s, 1);
  },
};

const SWITCH = 7;
const past = {
  id: "past", beats: 14, label: "k2",
  draw(g, s) {
    const { b, T, t } = s;
    space(g, t, { seed: 2 });
    // first the Sun, then a galaxy far, far away
    const go = ease.inOut(seg(b, SWITCH - 0.6, SWITCH + 0.4));
    sun(g, lerp(400, 640, go), 250, 52, t, pop(b, 0.4, 0.5));
    galaxy(g, lerp(-120, 400, go), 330, 80, t * 0.2, "#c9b8ff", go);
    const tx = 400;
    const ty = lerp(250, 330, go);
    // the telescope and who looks through it
    const eye = [150, 560];
    const aim = Math.atan2(ty - eye[1], tx - eye[0]);
    g.line(eye[0] + 20, eye[1] + 10, eye[0] + 50, 668, "#9a6440", 6);
    g.line(eye[0] + 20, eye[1] + 10, eye[0] - 10, 668, "#9a6440", 6);
    g.at(eye[0], eye[1], { rot: aim }, () => {
      g.rr(-10, -16, 120, 32, 10, "#8fa0c8", INK, 4);
      g.rr(96, -22, 30, 44, 8, "#5a6a9a", INK, 4);
    });
    g.mochi("mochi", "idle", 90, 668, 140, { ...bob(b, 0) });
    // the light that left long ago, just arriving
    const tip = [eye[0] + Math.cos(aim) * 126, eye[1] + Math.sin(aim) * 126];
    for (let i = 0; i < 4; i++) {
      const p = frac(b * 0.35 + i / 4);
      if ((b > 1 && go < 0.05) || go > 0.95) {
        photon(g, lerp(tx, tip[0], p), lerp(ty, tip[1], p), 8, [(tip[0] - tx) * 0.08, (tip[1] - ty) * 0.08]);
      }
    }
    g.chip(T.sun, W / 2, 170, { size: 22, fill: "#fff3c4", scale: pop(b, 1.4, 0.4) * (1 - seg(b, SWITCH - 0.6, SWITCH - 0.2)), align: "center" });
    g.chip(T.andromeda, W / 2, 170, { size: 21, fill: "#fff3c4", scale: pop(b, SWITCH + 0.6, 0.4), align: "center" });
    g.mochi(HOST, "idle", 480, 668, 110, { ...bob(b, 0.5), flip: true });
    board(g, s, 2);
  },
};

const BANG = 4;
const bigbang = {
  id: "bigbang", beats: 14, label: "k3",
  draw(g, s) {
    const { b, T, t } = s;
    const cx = W / 2;
    const cy = 400;
    shaken(g, jolt(b, BANG, 20), Math.floor(t * 30), () => {
      if (b < BANG) {
        g.fill("#07081a");
        const r = 5 + hop(b * 2) * 4;
        g.oval(cx, cy, r * 3, r * 3, "rgba(255,243,160,0.25)", null, 0);
        g.oval(cx, cy, r, r, LIGHT, null, 0);
        g.chip(T.long, W / 2, 170, { size: 24, fill: PAPER, scale: pop(b, 0.6, 0.4), align: "center" });
      } else {
        const hot = 1 - seg(b, BANG + 0.5, BANG + 4);
        if (hot > 0) g.rays(cx, cy, { turn: t * 0.6, a: "#ffe9a8", b: "#ff9f5a" });
        g.flash(1 - hot, NIGHT);
        if (hot < 1) space(g, t, { seed: 5, count: Math.round(70 * (1 - hot)) });
        // everything streams outward and, as it cools, gathers into galaxies
        const spread = ease.out(seg(b, BANG, BANG + 6));
        for (let i = 0; i < 26; i++) {
          const a = rnd(i * 2.7) * Math.PI * 2;
          const d = spread * (40 + rnd(i * 5.3) * 250);
          const x = cx + Math.cos(a) * d;
          const y = cy + Math.sin(a) * d * 0.95;
          const formed = seg(b, BANG + 5, BANG + 7);
          if (formed > 0) galaxy(g, x, y, 10 + rnd(i) * 12, a + t * 0.2, i % 3 ? "#c9b8ff" : "#ffd3e0", formed);
          if (formed < 1) g.oval(x, y, 7 * (1 - formed), 7 * (1 - formed), i % 2 ? "#fff" : "#ffb347", null, 0);
        }
        g.burst(cx, cy, 70 + seg(b, BANG, BANG + 1) * 50, { fill: GOLD, scale: 1 - seg(b, BANG + 0.6, BANG + 1.6), rot: t });
        g.telop(T.bang, W / 2, 260, 70, { scale: slam(b, BANG) * (1 - seg(b, BANG + 3, BANG + 3.5)), rot: -0.06, max: W - 80 });
        g.chip(T.ago, W / 2, 170, { size: 24, fill: "#fff3c4", scale: pop(b, BANG + 3.6, 0.5), align: "center" });
      }
    });
    g.flash(0.8 * (1 - seg(b, BANG, BANG + 0.5)) * (b >= BANG ? 1 : 0));
    g.mochi(HOST, within(b, BANG, BANG + 3) ? "hurt" : b >= BANG ? "win" : "idle", 480, 668, 110, { ...bob(b, 0.5), flip: true });
    board(g, s, 3);
  },
};

const cmb = {
  id: "cmb", beats: 14, label: "k4",
  draw(g, s) {
    const { b, T, t } = s;
    const cx = W / 2;
    const cy = 440;
    // beyond the oldest light: a fog nobody can see through
    g.fill("#3e3a4e");
    g.dots("rgba(255,255,255,0.08)", 30, 6, t * 6);
    const shell = pop(b, 0.4, 0.6);
    g.at(cx, cy, { scale: shell }, () => {
      g.oval(0, 0, 238, 238, "#ff9f5a", INK, 4);
      for (let i = 0; i < 70; i++) {
        const a = rnd(i * 4.1) * Math.PI * 2;
        const d = 214 + rnd(i * 2.3) * 22;
        g.oval(Math.cos(a) * d, Math.sin(a) * d, 6 + rnd(i) * 7, 5 + rnd(i + 9) * 5, i % 3 ? "#ffb347" : "#ff7a6b", null, 0);
      }
      g.oval(0, 0, 210, 210, NIGHT, INK, 4);
    });
    if (shell > 0.5) {
      g.c.save();
      g.c.beginPath();
      g.c.arc(cx, cy, 208, 0, Math.PI * 2);
      g.c.clip();
      for (let i = 0; i < 40; i++) g.oval(cx - 210 + rnd(i * 3.7) * 420, cy - 210 + rnd(i * 5.1) * 420, 1.6, 1.6, "rgba(255,255,240,0.7)", null, 0);
      // nearer galaxies are grown up; the far ones are young and small
      for (let i = 0; i < 12; i++) {
        const a = rnd(i * 6.1) * Math.PI * 2;
        const d = 60 + rnd(i * 8.3) * 130;
        galaxy(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, lerp(22, 8, d / 190), a, d > 130 ? "#ffd3e0" : "#c9b8ff", pop(b, 1 + i * 0.12, 0.4));
      }
      g.c.restore();
      earth(g, cx, cy, 22);
      g.chip(T.here, cx, cy + 44, { size: 18, fill: PAPER, scale: pop(b, 1.4, 0.4), align: "center" });
    }
    // the oldest light, coming in from every side
    if (b > 4) {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        const p = frac(b * 0.3 + rnd(i));
        const d = lerp(220, 34, p);
        photon(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 7, [-Math.cos(a) * 30, -Math.sin(a) * 30]);
      }
    }
    g.chip(T.after, W / 2, 168, { size: 22, fill: "#fff3c4", scale: pop(b, 4.6, 0.5), align: "center" });
    board(g, s, 4);
  },
};

const observable = {
  id: "observable", beats: 16, label: "k5",
  draw(g, s) {
    const { b, T, t } = s;
    space(g, t, { seed: 6, top: "#0a0c1e", bottom: NIGHT });
    const cx = W / 2;
    const cy = 450;
    const R = 200 * pop(b, 0.6, 0.7);
    if (R > 0) {
      g.oval(cx, cy, R, R, "rgba(120,140,220,0.22)", null, 0);
      dashed(g, cx, cy, R, "#8fd3ff", 5, t * 0.2);
      for (let i = 0; i < 10; i++) {
        const a = rnd(i * 2.9) * Math.PI * 2;
        const d = (0.3 + rnd(i * 4.4) * 0.6) * R;
        galaxy(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 14, a, "#c9b8ff", R / 200);
      }
      earth(g, cx, cy, 18);
    }
    // the radius
    const reach = ease.out(seg(b, 3, 4.6));
    if (reach > 0) {
      arrow(g, cx, cy, cx + 200 * reach, cy, LIGHT, 5);
      // a ruler on the radius whose marks draw apart: space stretches
      const gap = lerp(16, 50, ease.inOut(seg(b, 10.4, 13)));
      for (let x = gap; x < 196 * reach; x += gap) g.line(cx + x, cy - 10, cx + x, cy + 10, LIGHT, 3);
    }
    g.chip(T.radius, W / 2, cy - 60, { size: 22, fill: "#fff3c4", scale: pop(b, 4.6, 0.5), align: "center" });
    g.chip(T.flew, W / 2, 168, { size: 22, fill: PAPER, scale: pop(b, 8, 0.5), align: "center" });
    g.chip(T.stretch, W / 2, cy + 120, { size: 22, fill: "#ffd3e0", scale: pop(b, 11, 0.5), align: "center" });
    g.mochi(HOST, b > 11 ? "win" : "idle", 482, 668, 100, { ...bob(b, 0.5), flip: true });
    board(g, s, 5);
  },
};

const SPOTS = [[-0.5, -0.3], [0.35, -0.5], [0.1, 0.05], [-0.25, 0.45], [0.55, 0.3], [-0.65, 0.15], [0.25, 0.62]];
const expand = {
  id: "expand", beats: 14, label: "k6",
  draw(g, s) {
    const { b, T, t } = s;
    space(g, t, { seed: 7 });
    // the universe as a balloon: the galaxies drawn on it draw apart as it fills
    const cx = W / 2;
    const cy = 400;
    const R = lerp(80, 180, ease.inOut(seg(b, 1, 12)));
    g.c.beginPath();
    g.c.moveTo(cx, cy + R + 14);
    g.c.quadraticCurveTo(cx - 20 + Math.sin(t * 2) * 10, cy + R + 90, cx, 680);
    g.paint(null, "#e9e4ff", 3);
    g.path([[cx - 10, cy + R + 16], [cx + 10, cy + R + 16], [cx, cy + R - 4]]);
    g.paint("#d9647a", INK, 3);
    g.oval(cx, cy, R * 0.96, R, "#ff8fa3", INK, 5);
    g.oval(cx - R * 0.45, cy - R * 0.5, R * 0.14, R * 0.22, "rgba(255,255,255,0.55)", null, 0);
    const at = SPOTS.map(([x, y]) => [cx + x * R * 0.85, cy + y * R * 0.85]);
    at.forEach(([x, y], i) => galaxy(g, x, y, 10 + R * 0.06, i + t * 0.2, "#fff3c4"));
    // two of them, and how far apart they are
    if (b > 2) {
      const [[x1, y1], [x2, y2]] = [at[2], at[4]];
      g.line(x1, y1, x2, y2, "#fff", 3);
      g.oval(x1, y1, 5, 5, "#fff", INK, 2);
      g.oval(x2, y2, 5, 5, "#fff", INK, 2);
    }
    g.chip(T.hubble, W / 2, 168, { size: 23, fill: "#fff3c4", scale: pop(b, 7, 0.5), align: "center" });
    // Balloon Mochi does the blowing
    g.mochi("balloon", "attack", 80, 668, 120, { ...bob(b * 2, 0, 0.1) });
    for (let i = 0; i < 3; i++) {
      const p = frac(b * 0.8 + i / 3);
      if (b < 12) g.puff(lerp(130, cx - 30, p), lerp(600, cy + R + 40, p), 8 + p * 6, 0.6 * (1 - p));
    }
    g.mochi(HOST, "idle", 480, 668, 110, { ...bob(b, 0.5), flip: true });
    board(g, s, 6);
  },
};

const SPLIT = 8;
const edge = {
  id: "edge", beats: 18, label: "k7",
  draw(g, s) {
    const { b, T, t } = s;
    space(g, t, { seed: 8 });
    // a ball you can walk round for ever, and never reach an edge
    const away = ease.inOut(seg(b, SPLIT, SPLIT + 1.5));
    const cx = lerp(W / 2, 400, away);
    const cy = lerp(440, 470, away);
    const R = lerp(140, 80, away);
    g.oval(cx, cy, R, R, "#7cc96a", INK, 5);
    g.oval(cx - R * 0.3, cy + R * 0.2, R * 0.3, R * 0.2, "#5fae55", null, 0);
    g.oval(cx + R * 0.35, cy - R * 0.3, R * 0.22, R * 0.16, "#5fae55", null, 0);
    g.oval(cx, cy, R, R, null, INK, 5);
    const a = -Math.PI / 2 + b * 0.75;
    for (let i = 1; i <= 6; i++) {
      const f = a - i * 0.22;
      g.oval(cx + Math.cos(f) * (R + 2), cy + Math.sin(f) * (R + 2), 3.5, 3.5, "rgba(255,255,255,0.6)", null, 0);
    }
    g.mochi("mochi", "idle", cx + Math.cos(a) * R, cy + Math.sin(a) * R, lerp(80, 50, away), { rot: a + Math.PI / 2, ...bob(b * 2, 0, 0.08) });
    g.chip(T.walk, W / 2, 168, { size: 21, fill: PAPER, scale: pop(b, 1, 0.4) * (1 - seg(b, SPLIT - 0.4, SPLIT)), align: "center" });
    if (b >= SPLIT) {
      // or does it go on and on?
      for (let i = 0; i < 9; i++) {
        const x = 40 + rnd(i * 3.1) * 200;
        const y = 380 + rnd(i * 4.7) * 180;
        galaxy(g, x, y, 8 + rnd(i) * 10, i + t * 0.2, "#c9b8ff", pop(b, SPLIT + 0.4 + i * 0.1, 0.4));
      }
      arrow(g, 140, 470, lerp(140, 16, seg(b, SPLIT + 1, SPLIT + 2)), 470, LIGHT, 4);
      g.chip(T.endless, 140, 360, { size: 22, fill: "#fff3c4", scale: pop(b, SPLIT + 1, 0.4), align: "center" });
      g.chip(T.noEdge, 400, 360, { size: 22, fill: "#fff3c4", scale: pop(b, SPLIT + 1.6, 0.4), align: "center" });
      // nobody knows: question marks all over
      for (let i = 0; i < 5; i++) {
        const k = pop(b, SPLIT + 2.4 + i * 0.25, 0.4);
        g.telop("?", 60 + i * 105, 270 + Math.sin(t * 2 + i) * 10 + (i % 2) * 30, 44, { fill: i % 2 ? PINK : LIGHT, scale: k, rot: (i - 2) * 0.12 });
      }
      g.chip(T.horizon, W / 2, 168, { size: 22, fill: "#ffd3e0", scale: pop(b, 12, 0.5), align: "center" });
    }
    g.mochi(HOST, b > 12 ? "win" : "idle", 486, 668, 96, { ...bob(b, 0.5), flip: true });
    board(g, s, 7);
  },
};

const news = {
  id: "news", beats: 12, label: "k8",
  draw(g, s) {
    const { b, T, t } = s;
    space(g, t, { seed: 9, top: "#0a0c1e", bottom: NIGHT });
    // far, far away: a tiny young galaxy, glowing red
    const gx = 420;
    const gy = 280;
    const seen = pop(b, 2, 0.5);
    if (seen > 0) {
      const glow = 1 + Math.sin(t * 3) * 0.12;
      g.oval(gx, gy, 30 * glow * seen, 30 * glow * seen, "rgba(255,140,120,0.22)", null, 0);
      g.oval(gx, gy, 16 * glow * seen, 16 * glow * seen, "rgba(255,180,150,0.35)", null, 0);
      galaxy(g, gx, gy, 9, t * 0.3, "#ffb3a0", seen);
      dashed(g, gx, gy, 44 * pop(b, 3, 0.5), "#ffd3e0", 3, t * 0.4);
    }
    g.chip(T.galaxyName, gx, gy + 66, { size: 22, fill: "#ffd3e0", scale: pop(b, 3.4, 0.4), align: "center" });
    // its light, on a very long trip to the telescope
    const wx = 150;
    const wy = 400;
    if (b > 2.5) {
      for (let i = 0; i < 3; i++) {
        const p = frac(b * 0.3 + i / 3);
        photon(g, lerp(gx, wx + 20, p), lerp(gy, wy - 10, p), 6, [(wx - gx) * 0.06, (wy - gy) * 0.06]);
      }
    }
    webb(g, wx, wy, 17, pop(b, 0.4, 0.6));
    g.chip(T.jwst, wx, 560, { size: 20, fill: "#fff3c4", scale: pop(b, 1.4, 0.4), align: "center" });
    // when it was seen, that it still holds the record, and what it means
    g.chip(T.dated, W / 2, 168, { size: 20, fill: "#fff3c4", scale: pop(b, 1.6, 0.4) * (1 - seg(b, 5.2, 5.6)), align: "center" });
    g.telop(T.record, W / 2, 172, 40, { fill: LIGHT, scale: slam(b, 5.8) * (1 - seg(b, 8.4, 8.8)), max: W - 80 });
    g.chip(T.closer, W / 2, 168, { size: 20, fill: "#ffd3e0", scale: pop(b, 9, 0.4), align: "center" });
    g.mochi(HOST, within(b, 5.8, 8.4) ? "win" : "idle", 482, 668, 100, { ...bob(b, 0.5), flip: true });
    board(g, s, 8);
  },
};

const recap = {
  id: "recap", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#efeaff");
    g.dots("rgba(140,120,220,0.16)", 44, 6, t * 14);
    g.telop(T.recap, W / 2, 168, 54, { fill: PINK, scale: slam(b, 0.2, 0.4) });
    g.line(96, 248, 96, lerp(248, 640, ease.out(seg(b, 0.4, 5.4))), INK, 6);
    T.nums.forEach((num, i) => {
      const k = pop(b, 0.8 + i, 0.45);
      const y = 248 + i * 98;
      g.oval(96, y, 15 * k, 15 * k, [GOLD, "#ffb347", "#ff7a6b", SEA, "#c9b8ff"][i], INK, 4);
      g.at(120, y, { scale: k }, () => {
        g.rr(0, -34, 400, 68, 18, PAPER, INK, 4);
        g.text(num, 88, 2, 26, { fill: RED, max: 156 });
        g.text(T.keys[i], 286, 2, 22, { max: 216, weight: 800 });
      });
    });
    g.mochi(HOST, "win", 130, lerp(1200, 930, ease.back(seg(b, 6, 7))), 200, { ...bob(b, 0, 0.08) });
    g.bubble(T.bye, 130, 722, { size: 26, scale: pop(b, 7, 0.4) * (1 - seg(b, 9, 9.4)), max: 240, side: 1 });
    g.burst(380, 800, 112, { scale: pop(b, 8.6, 0.5), rot: 0.1 + Math.sin(b * Math.PI) * 0.04, fill: "#ff5a6e" });
    g.telop(T.exam, 380, 800, 50, { fill: "#fff", scale: pop(b, 8.6, 0.5), rot: 0.1, max: 170 });
  },
};

// ------------------------------------------------------------------ sound

const dreamy = (chords, riff) => (beats) => band(beats, { chords, drums: "k...s...", bass: 0.4, arp: 0.1, riff, wave: "soft", lead: 0.3 });
const MUSIC = {
  title: (beats) => band(beats, { chords: ["C", "G"], drums: "k.h.s.hk", theme: [0, 3] }),
  light: dreamy(["Cmaj7", "Am7", "Fmaj7", "G"], ["0_2_4_2_", "0_2_4_2_", "0_2_3_2_", "1_2_4___"]),
  past: dreamy(["Am7", "Fmaj7", "C", "Em7"], ["0___2___", "0___1___", "2___1___", "0_______"]),
  bigbang: (beats) => band(beats, { chords: ["Dm", "Dm", "C", "C"], drums: "k.k.s.kk", bass: 0.55, arp: 0.08, riff: ["0___0___", "0___2___", "4_______", "2_______"], wave: "p25", lead: 0.2, octave: 0 }),
  cmb: dreamy(["Fmaj7", "Em7", "Dm7", "Cmaj7"], ["4___2___", "2___1___", "1___0___", "0_______"]),
  observable: dreamy(["C", "Em", "F", "G"], ["0_2_4___", "0_2_4___", "0_2_3___", "4_______"]),
  expand: (beats) => band(beats, { chords: ["C", "F", "G", "C"], drums: "k.h.s.hk", arp: 0.1, riff: ["0-2-4-2-", "0-2-3-2-", "1-2-4-2-", "4-2-0___"], wave: "p25", lead: 0.22 }),
  edge: dreamy(["Am", "F", "Dm", "E"], ["0___2___", "1___0___", "2___1___", "2_______"]),
  news: dreamy(["F", "G", "Em", "Am"], ["0_2_4___", "2_4_2___", "4___2___", "0_______"]),
  recap: (beats) => band(beats, { chords: ["C", "Am", "F"], drums: "k.h.s.hk", theme: [0, 1, 2] }),
};

const said = (line) => ({ say: line, who: "host", slow: true });
const CUES = {
  title: (T) => [[0.4, "swish", 0.4], [2, "bighit", 0.7], [3.5, "bighit", 0.6], [3.4, "turbo", 0.4], [5, "hello", 0.5], [5.2, said(T.hello), 0.6]],
  light: (T) => [[0.4, "pon", 0.4], [1, "special", 0.4], [1.2, said(T.r1), 0.6], [1.6, "pon", 0.4], [7.4, "pon", 0.4], [7.6, "swish", 0.4], [12.8, "bighit", 0.6], [13, "star", 0.5]],
  past: (T) => [[0.4, "pon", 0.4], [1.2, said(T.r2), 0.6], [1.4, "select", 0.4], [SWITCH - 0.6, "swish", 0.4], [SWITCH + 0.6, "select", 0.4]],
  bigbang: (T) => [[0.6, "select", 0.4], [1.2, said(T.r3), 0.5], [BANG - 1, "charge", 0.4], [BANG, "bighit", 0.9], [BANG + 0.2, "superfx", 0.4], [BANG + 3.6, "pon", 0.5], [BANG + 5.4, "star", 0.4]],
  cmb: (T) => [[0.4, "open", 0.5], [1.2, said(T.r4), 0.6], [4.6, "pon", 0.5], ...[5, 7, 9, 11].map((at) => [at, "candy", 0.25])],
  observable: (T) => [[0.6, "pon", 0.5], [1.2, said(T.r5), 0.6], [3, "swish", 0.4], [4.6, "pon", 0.5], [8, "select", 0.4], [11, "good", 0.4]],
  expand: (T) => [[1.2, said(T.r6), 0.6], ...[1.5, 3.5, 5.5, 8.5, 10.5].map((at) => [at, "shh", 0.3]), [7, "pon", 0.5]],
  edge: (T) => [[1, "pon", 0.4], [1.2, said(T.r7), 0.6], [SPLIT, "swish", 0.4], [SPLIT + 2.4, "huh", 0.5], [12, "pon", 0.5]],
  news: (T) => [[0.4, "pon", 0.4], [1.2, said(T.r8), 0.6], [2, "star", 0.4], [3.4, "select", 0.4], [5.8, "bighit", 0.6], [9, "huh", 0.4]],
  recap: (T) => [...T.nums.map((_, i) => [0.8 + i, "select", 0.4]), [7, said(T.bye), 0.6], [8.6, "bighit", 0.7], [8.8, "win", 0.4]],
};

export const show = makeShow({
  id: "space-edge",
  host: HOST,
  text: TEXT,
  cast: ["mochi", "pizza", "panda", "balloon"],
  scenes: [title, light, past, bigbang, cmb, observable, expand, edge, news, recap],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("E4") },
  blink: 0.5,
  bar: "#8f7cff",
  bpm: BPM,
});
