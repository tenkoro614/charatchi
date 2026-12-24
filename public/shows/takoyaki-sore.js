// 「ソーレ！ ちきゅうぎ」: Takoyaki Mochi, the festival barker, does stand-up between batches on the festival stage.
// The act is one bit over and over, fast: it spins a globe, shouts ソーレ！, stops it dead with one finger, reads out
// where the finger landed, makes a pun on the name, strikes a pose, and spins again. Chile (snow, and Snowman Mochi),
// Hungary (a hanger comes down with Pretzel Mochi on it), Norway (Whale Mochi's sea bus), Tonga (giant tongs), Cuba
// (it turns into a cube) and Nauru (Cuckoo Mochi announces that it is now now). Owl Mochi scores them 3, 2, 1, 1, 0, 0.
// The last spin, at full power, throws the globe off its stand and into the takoyaki pan, where it is turned with
// the rest and served to a customer in sunglasses (Toro Mochi, who calls takoyaki "street food" in public). The one
// bit that works is the accident: 100 points. 132 BPM, 66 beats (30 s), then the card.
//   node scripts/make-show-video.mjs takoyaki-sore ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam, clamp } from "./stage.js";
import { BEAT, frac, hop, bob, within, shaken, jolt, sweat, ctaScene, band, shifted, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "takoyaki";
const RED = "#e8414e";
const GOLD = "#e8a64a";
const FLOOR = 700;
const GLOBE = { x: 190, y: 520, r: 100 };
const SPOT = 400; // where Takoyaki Mochi stands
const TALL = 230;

const TEXT = {
  ja: {
    channel: "たこやきもちの ソーレ！ ちきゅうぎ", hi: "まいど〜！", title: "ソーレ！\nちきゅうぎ", rule: "ゆびが とまった ところで ダジャレ！",
    sore: "ソーレ！", sore2: "ソーレ！！！", pt: "{n}てん", here: "ここ！",
    chile: "チリ", chilePun: "チリも つもれば\nやまと なる！", called: "よんだ？",
    hungary: "ハンガリー", hungaryPun: "ハンガー かりー！", eatMe: "たべないで…",
    norway: "ノルウェー", norwayPun: "のるウェ〜イ！", busStop: "うみの\nバス", hopOn: "のってく？",
    tonga: "トンガ", tongaPun: "トンガで トング！",
    cuba: "キューバ", cubaPun: "キューブ だ！",
    nauru: "ナウル", nauruPun: "いま… なう！", now: "ただいま…\nなう です。", quiet: "シーン…",
    last: "さいごは ほんきで\nまわすで！", oops: "あっ",
    stall: "たこやき", huh: "…あれ？", flip: "くるっ", order: "ひとつ ください", earth: "これ、ちきゅう では？",
    serve: "ちきゅう いっちょう\nあがり！", funny: "おもしろい。\nおもしろい。\nおもしろい。", worked: "ウケた…！",
    ctaLine: "しゃしんで かたちが かわる もち：むりょうで あそぶ",
  },
  en: {
    channel: "Takoyaki Mochi's Spin the Globe", hi: "Hey hey hey!", title: "SPIN\nTHE GLOBE!", rule: "Where my finger stops: a pun!",
    sore: "OLÉ!", sore2: "OLÉ!!!", pt: "{n} pts", here: "HERE!",
    chile: "CHILE", chilePun: "It's CHILE\nin here!", called: "You called?",
    hungary: "HUNGARY", hungaryPun: "I'm so HUNGARY!", eatMe: "Don't eat me...",
    norway: "NORWAY", norwayPun: "NORWAY?\nNO WAY!", busStop: "SEA\nBUS", hopOn: "Hop on?",
    tonga: "TONGA", tongaPun: "TONGA?\n...TONGS!",
    cuba: "CUBA", cubaPun: "CUBE-A!",
    nauru: "NAURU", nauruPun: "It's\nNOW-ru!", now: "It is now...\nnow.", quiet: "(crickets)",
    last: "Last one.\nFULL POWER!", oops: "Oops.",
    stall: "TAKOYAKI", huh: "...huh?", flip: "flip", order: "One boat, please.", earth: "Isn't this...\nthe Earth?",
    serve: "One planet,\ncoming right up!", funny: "Funny.\nFunny.\nFunny.", worked: "They laughed...!",
    ctaLine: "A mochi shaped by your photos: play FREE",
  },
};

// ------------------------------------------------------------------ the stage, the globe, the act

/** A festival stage at night: paper lanterns on a string, the red and white curtain, the boards. */
function stage(g, s, lit = 1) {
  g.sky("#1d1b4a", "#4a2f6e", FLOOR);
  for (let i = 0; i < 18; i++) g.star(rnd(i) * W, 300 + rnd(i + 40) * 120, 3 + rnd(i + 7) * 3, "#fff6c2");
  for (let i = 0; i * 40 < W; i++) {
    g.c.fillStyle = i % 2 ? "#fff" : RED;
    g.c.fillRect(i * 40, 440, 40, FLOOR - 440);
  }
  g.line(0, 440, W, 440, INK, 5);
  g.c.fillStyle = "#d9a66b";
  g.c.fillRect(0, FLOOR, W, H - FLOOR);
  for (let i = 1; i < 6; i++) g.line(0, FLOOR + i * 52, W, FLOOR + i * 52, "rgba(110,60,20,0.3)", 3);
  g.line(0, FLOOR, W, FLOOR, INK, 5);
  const sag = (x) => 180 + 46 * Math.sin((x / W) * Math.PI);
  g.path(Array.from({ length: 28 }, (_, i) => [(i / 27) * W, sag((i / 27) * W)]), false);
  g.paint(null, INK, 3);
  for (let i = 0; i < 6; i++) {
    const x = 45 + i * 90, on = clamp(lit * 6 - i);
    const y = sag(x) + 34 + Math.sin(s.t * 2 + i) * 3;
    if (on > 0) g.oval(x, y, 46, 50, `rgba(255,200,90,${0.28 * on})`, null, 0);
    g.oval(x, y, 24, 30, on > 0 ? "#ff6a4d" : "#7a3a36", INK, 3.5);
    for (const dy of [-12, 0, 12]) g.line(x - 21, y + dy, x + 21, y + dy, "rgba(90,30,20,0.45)", 2);
    g.rr(x - 12, y - 36, 24, 8, 2, "#2b2b2b", INK, 2);
    g.rr(x - 12, y + 28, 24, 8, 2, "#2b2b2b", INK, 2);
  }
}

// Each land: [longitude, height on the globe (-1 top … 1 bottom), half width, half height], the last two as parts of r.
const LANDS = [
  [0.3, -0.3, 0.3, 0.24], [1.2, 0.25, 0.26, 0.34], [2.1, 0.45, 0.08, 0.34], [2.9, -0.62, 0.13, 0.2], [3.7, 0.1, 0.34, 0.28],
  [4.5, -0.28, 0.12, 0.1], [5.1, 0.5, 0.07, 0.07], [5.6, -0.05, 0.12, 0.08], [6.0, 0.25, 0.05, 0.05],
];
/** The turn of the globe at which land `i` faces us, a few whole turns on. */
const facing = (i) => -LANDS[i][0] + 10 * Math.PI;

/** The globe, turned by `turn`: blue sea, green lands, the land `pin` marked. `ball: false` draws the empty stand. */
function globe(g, x, y, r, turn, { glow = 0, pin = null, stand = true, ball = true, rot = 0 } = {}) {
  if (stand) {
    g.rr(GLOBE.x - 60, FLOOR - 18, 120, 22, 10, "#c99a3c", INK, 4);
    g.rr(GLOBE.x - 8, GLOBE.y + GLOBE.r + 6, 16, FLOOR - GLOBE.y - GLOBE.r - 20, 4, "#c99a3c", INK, 4);
  }
  if (ball) {
    g.at(x, y, { rot }, () => {
      const c = g.c;
      g.oval(0, 0, r, r, "#4fb0ff", INK, 5);
      c.save();
      c.beginPath();
      c.arc(0, 0, r - 2, 0, Math.PI * 2);
      c.clip();
      LANDS.forEach(([lon, lat, w, h], i) => {
        const a = lon + turn, z = Math.cos(a);
        if (z < 0) return;
        const px = r * Math.sin(a), py = lat * r, wide = Math.max(0.12, z);
        const fill = pin === i ? "#ffd84d" : "#7fd08a";
        g.oval(px, py, w * r * wide, h * r, fill, INK, 3);
        g.oval(px + w * r * 0.5 * wide, py - h * r * 0.45, w * r * 0.5 * wide, h * r * 0.5, fill, INK, 3);
      });
      g.line(-r, 0, r, 0, "rgba(255,255,255,0.35)", 2);
      if (glow > 0) {
        c.fillStyle = `rgba(255,70,30,${0.6 * glow})`;
        c.fillRect(-r, -r, 2 * r, 2 * r);
      }
      g.oval(-r * 0.38, -r * 0.42, r * 0.22, r * 0.12, "rgba(255,255,255,0.45)", null, 0);
      c.restore();
      if (pin !== null) {
        const py = LANDS[pin][1] * r;
        g.line(0, py, 0, py - 46, INK, 4);
        g.oval(0, py - 50, 11, 11, RED, INK, 3);
      }
    });
  }
  if (stand) {
    g.c.beginPath();
    g.c.arc(GLOBE.x, GLOBE.y, GLOBE.r + 12, Math.PI * 0.55, Math.PI * 1.45);
    g.paint(null, INK, 10);
    g.c.beginPath();
    g.c.arc(GLOBE.x, GLOBE.y, GLOBE.r + 12, Math.PI * 0.55, Math.PI * 1.45);
    g.paint(null, "#c99a3c", 5);
  }
}

/** Takoyaki Mochi's arm, stretched (it is a mochi) from its side to the point (tx, ty), ending in one finger. */
function arm(g, x, y, tx, ty) {
  const sx = x - 0.36 * TALL, sy = y - 0.45 * TALL;
  g.line(sx, sy, tx, ty, INK, 19);
  g.line(sx, sy, tx, ty, "#f4d9a0", 12);
  const a = Math.atan2(ty - sy, tx - sx);
  g.oval(tx - Math.cos(a) * 6, ty - Math.sin(a) * 6, 14, 14, "#f4d9a0", INK, 3.5);
  g.line(tx, ty, tx + Math.cos(a) * 16, ty + Math.sin(a) * 16, INK, 10);
  g.line(tx, ty, tx + Math.cos(a) * 16, ty + Math.sin(a) * 16, "#f4d9a0", 5);
}

/** The mochi of the audience, along the front of the stage: Taco, Owl (who holds up the scores) and Lighthouse. */
const CROWD = [["taco", 70], ["owl", 270], ["lighthouse", 470]];
function crowd(g, s, pose = "idle", { float = 0 } = {}) {
  CROWD.forEach(([id, x], i) => {
    const lift = float * (20 + Math.sin(s.t * 3 + i) * 10) + (pose === "win" ? hop(s.b * 2, i * 0.3) * 18 : 0);
    g.mochi(id, pose, x, 1000 - lift, 170, { flip: x > W / 2 });
  });
}
/** Owl Mochi's score card, held up from beat `at`. */
function score(g, s, at, label) {
  if (s.b < at) return;
  g.at(270, 812 - hop(s.b, 0.2) * 4, { scale: pop(s.b, at, 0.3) }, () => {
    g.line(0, 30, 0, 80, INK, 6);
    g.rr(-66, -38, 132, 76, 10, "#fff", INK, 4);
    g.text(label, 0, 0, 36, { fill: RED, max: 116 });
  });
}
const pts = (T, n) => T.pt.replace("{n}", n);

/** The shout as the finger stops the globe. */
function shout(g, s, at, str, until = at + 1.1) {
  if (!within(s.b, at, until)) return;
  g.burst(W / 2, 300, 130, { fill: "#ffd23f", scale: pop(s.b, at, 0.25), rot: s.t * 0.4 });
  g.telop(str, W / 2, 300, s.lang === "ja" ? 78 : 70, { fill: "#fff", scale: slam(s.b, at), rot: -0.05, max: W - 80 });
}
/** Where the finger landed, read out loud, on a card. */
function placeCard(g, s, at, name) {
  if (s.b < at) return;
  g.at(W / 2, 286, { scale: slam(s.b, at, 0.35), rot: 0.02 }, () => {
    g.rr(-150, -46, 300, 92, 18, "#fff", INK, 5);
    g.rr(-150, -46, 300, 18, 8, RED, null, 0);
    g.text(name, 0, 8, 46, { fill: INK, max: 270 });
  });
  g.chip(s.T.here, W / 2 - 150, 232, { size: 18, fill: "#ffe14d", scale: pop(s.b, at + 0.2, 0.3) });
}
function pun(g, s, at, str, y = 396) {
  if (s.b >= at) g.telop(str, W / 2, y, s.lang === "ja" ? 48 : 46, { fill: "#ffe14d", scale: slam(s.b, at), rot: -0.03, max: W - 50 });
}
/** Sparkles round a pose. */
function sparkle(g, s, at, x, y) {
  if (s.b < at) return;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + s.t;
    const k = pop(s.b, at + i * 0.04, 0.3);
    g.star(x + Math.cos(a) * 140, y + Math.sin(a) * 110, 12, i % 2 ? "#fff" : "#ffd23f", { rot: s.t * 3 + i, scale: k });
  }
}

// ------------------------------------------------------------------ the bits

const STOP = 1.6; // every bit: spun from beat 0.2, stopped dead by the finger on 1.6
const NAMED = STOP + 0.4, PUN = STOP + 1, POSE = 4.2, SCORE = 5;

/** The globe's turn in a bit: still, then spun hard, then stopped dead facing land `land`. */
function spun(b, land) {
  const end = facing(land);
  return end - 18 * (1 - seg(b, 0.2, STOP)) - (b < 0.2 ? 0 : 0);
}

/**
 * One bit of the act, `beats` long. `props.back` draws behind Takoyaki Mochi, `props.front` in front of it, and
 * `props.host` may draw it instead (as a cube, say). `lift` raises it.
 */
const bit = ({ id, n, land, name, line, points, back, front, host, lift, crowdFloat }) => ({
  id, beats: 6, blink: 0.4,
  draw(g, s) {
    const { b, t, T } = s;
    const stopped = b >= STOP;
    const posed = b >= POSE;
    shaken(g, jolt(b, STOP, 10), Math.floor(t * 30), () => {
      stage(g, s);
      globe(g, GLOBE.x, GLOBE.y, GLOBE.r, spun(b, land), { pin: stopped ? land : null });
      back?.(g, s);
      const up = lift?.(b) ?? 0;
      const y = FLOOR - up - (posed ? hop(b * 2) * 8 : 0);
      if (!host?.(g, s, y)) {
        const pose = b < STOP ? "attack" : "win";
        g.mochi(HOST, pose, SPOT, y, TALL, { rot: posed ? -0.14 : 0, ...bob(b) });
      }
      // the finger: on the globe's edge while it spins, then on the land it stopped at
      if (within(b, 0.1, PUN)) {
        const tx = stopped ? GLOBE.x + 4 : GLOBE.x + GLOBE.r - 4;
        const ty = stopped ? GLOBE.y + LANDS[land][1] * GLOBE.r : GLOBE.y + Math.sin(t * 40) * 26;
        arm(g, SPOT, y, tx, ty);
      }
      if (posed) sparkle(g, s, POSE, SPOT, y - TALL / 2);
      front?.(g, s);
      crowd(g, s, b >= SCORE && points === 0 ? "hurt" : "idle", { float: crowdFloat?.(b) ?? 0 });
    });
    if (b < STOP) g.streaks(Math.floor(t * 12), { count: 6, color: "rgba(255,255,255,0.6)", angle: Math.PI, len: 90, top: GLOBE.y - 90, bottom: GLOBE.y + 90 });
    g.chip(`${n} / 6`, W - 24, 120, { size: 20, fill: "#fff3c4", align: "right" });
    shout(g, s, STOP, T.sore);
    placeCard(g, s, NAMED, T[name]);
    pun(g, s, PUN, T[line]);
    score(g, s, SCORE, pts(T, points));
  },
});

/** Snow, falling on everything. */
function snow(g, s, k) {
  for (let i = 0; i < 34; i++) {
    const x = rnd(i) * W + Math.sin(s.t * 2 + i) * 14;
    const y = frac(rnd(i + 9) + s.t * (0.25 + 0.2 * rnd(i + 3))) * (H + 40) - 20;
    g.at(x, y, { alpha: k }, () => g.oval(0, 0, 6, 6, "#fff", INK, 2));
  }
}
/** A wooden clothes hanger, hook up, its bar at (x, y). */
function hanger(g, x, y) {
  g.c.beginPath();
  g.c.arc(x, y - 66, 13, Math.PI, Math.PI * 2.4);
  g.paint(null, INK, 5);
  g.line(x, y - 54, x, y - 44, INK, 5);
  g.path([[x, y - 44], [x - 84, y], [x + 84, y]]);
  g.paint("#c98b5a", INK, 5);
  g.c.fillStyle = "#3a2b55";
  g.path([[x, y - 30], [x - 52, y - 8], [x + 52, y - 8]]);
  g.c.fill();
}
/** Giant tongs, their hinge at (hx, y) off to the right, their tips closing on a ball `r` across at (x, y). */
function tongs(g, x, y, hx, r, shut) {
  const gap = r * lerp(1.5, 1, shut);
  for (const side of [-1, 1]) {
    const tip = [x - 30, y + side * gap];
    g.path([[hx, y + side * 10], [x + 60, y + side * (gap + 26)], tip], false);
    g.paint(null, INK, 17);
    g.path([[hx, y + side * 10], [x + 60, y + side * (gap + 26)], tip], false);
    g.paint(null, "#c7ccd6", 10);
    g.oval(tip[0], tip[1], 14, 9, "#9aa1ad", INK, 3.5);
  }
  g.oval(hx, y, 18, 18, "#9aa1ad", INK, 4);
}
/** Takoyaki Mochi as a cube, golden, with its face on the front and bonito flakes on top. */
function cube(g, s, x, y, size) {
  const k = size, d = size * 0.42;
  g.at(x, y, { rot: s.b >= POSE ? -0.1 : 0 }, () => {
    g.path([[-k / 2, -k], [k / 2, -k], [k / 2 + d, -k - d * 0.6], [-k / 2 + d, -k - d * 0.6]]);
    g.paint("#f2bf68", INK, 5);
    g.path([[k / 2, 0], [k / 2, -k], [k / 2 + d, -k - d * 0.6], [k / 2 + d, -d * 0.6]]);
    g.paint("#c8812e", INK, 5);
    g.rr(-k / 2, -k, k, k, 6, GOLD, INK, 5);
    g.path([[-k / 2 + 10, -k + 22], [-10, -k + 6], [12, -k + 24], [k / 2 - 10, -k + 8]], false);
    g.paint(null, "#6b3518", 9);
    g.oval(-k * 0.2, -k * 0.55, 8, 10, INK, null, 0);
    g.oval(k * 0.2, -k * 0.55, 8, 10, INK, null, 0);
    g.oval(-k * 0.32, -k * 0.4, 14, 8, "#ff9aa8", null, 0);
    g.oval(k * 0.32, -k * 0.4, 14, 8, "#ff9aa8", null, 0);
    g.c.beginPath();
    g.c.arc(0, -k * 0.45, 12, 0.15 * Math.PI, 0.85 * Math.PI);
    g.paint(null, INK, 4);
    for (let i = 0; i < 4; i++) {
      g.at(-k * 0.25 + i * k * 0.2 + d * 0.5, -k - d * 0.35, { rot: Math.sin(s.t * 6 + i) * 0.5 }, () => g.oval(0, -8, 10, 14, "#f3c9a6", INK, 2.5));
    }
  });
}
/** A cuckoo clock's house, its little door open by `open`. */
function cuckooClock(g, x, y, open) {
  g.path([[x - 70, y - 30], [x, y - 100], [x + 70, y - 30]]);
  g.paint("#7a4a2a", INK, 5);
  g.rr(x - 58, y - 34, 116, 130, 10, "#b5733f", INK, 5);
  g.oval(x, y + 50, 34, 34, "#fffdf6", INK, 4);
  g.line(x, y + 50, x, y + 28, INK, 4);
  g.line(x, y + 50, x + 16, y + 50, INK, 4);
  g.rr(x - 22, y - 26, 44, 40, 6, open > 0 ? "#3a2416" : "#8c552d", INK, 4);
}

const BITS = [
  bit({
    id: "chile", n: 1, land: 2, name: "chile", line: "chilePun", points: 3,
    front(g, s) {
      if (s.b < PUN) return;
      snow(g, s, clamp((s.b - PUN) * 2));
      const k = ease.out(seg(s.b, PUN, PUN + 2.2)); // a cap of snow grows on its head
      g.oval(SPOT, FLOOR - TALL + 14 - k * 26, 70 * k + 1, 26 * k + 1, "#fbfdff", INK, 4);
      // the snow that piled up at its feet stands up, and it is Snowman Mochi
      const up = ease.back(seg(s.b, PUN + 0.8, PUN + 1.3));
      g.path([[380, FLOOR + 4], [470, FLOOR - 40 + up * 10], [560, FLOOR + 4]]);
      g.paint("#fbfdff", INK, 4);
      if (up > 0) g.mochi("snowman", "win", 480, FLOOR + 10 - up * 10, 150 * up, { flip: true });
      if (s.b >= PUN + 1.2) g.bubble(s.T.called, 450, 540, { size: 24, scale: pop(s.b, PUN + 1.2, 0.3), side: -1 });
    },
  }),
  bit({
    id: "hungary", n: 2, land: 4, name: "hungary", line: "hungaryPun", points: 2,
    front(g, s) {
      if (s.b < PUN) return;
      const down = ease.out(seg(s.b, PUN, PUN + 0.7));
      const bar = lerp(-160, 410, down);
      const sway = Math.sin(s.t * 2.4) * 0.08;
      g.line(300, 0, 300, bar - 78, INK, 3);
      g.at(300, bar - 78, { rot: sway }, () => {
        hanger(g, 0, 78);
        g.mochi("pretzel", "hurt", 0, 78 + 132, 124, {});
      });
      if (s.b >= PUN + 1.2) g.chip(s.T.eatMe, 300, bar + 236, { size: 22, fill: "#fff", align: "center", scale: pop(s.b, PUN + 1.2, 0.3) });
    },
  }),
  bit({
    id: "norway", n: 3, land: 3, name: "norway", line: "norwayPun", points: 1,
    crowdFloat: (b) => ease.inOut(seg(b, PUN, PUN + 0.6)),
    front(g, s) {
      if (s.b < PUN) return;
      const sea = ease.inOut(seg(s.b, PUN, PUN + 0.6));
      const level = lerp(H + 30, 770, sea);
      const up = ease.back(seg(s.b, PUN + 0.4, PUN + 1.1));
      g.mochi("whale", "idle", 470, lerp(1130, 880, up) + Math.sin(s.t * 2) * 5, 230, { flip: true });
      if (up > 0.5) {
        g.line(90, level + 10, 90, 600, INK, 7);
        g.oval(90, 590, 44, 44, "#fff", RED, 7);
        g.text(s.T.busStop, 90, 590, 18, { fill: INK, max: 70 });
      }
      g.c.fillStyle = "rgba(60,150,230,0.85)";
      g.path([[0, H], ...Array.from({ length: 19 }, (_, i) => [(i / 18) * W, level + Math.sin(s.t * 4 + i) * 8]), [W, H]]);
      g.paint("rgba(60,150,230,0.85)", INK, 4);
      if (s.b >= PUN + 1.4) g.bubble(s.T.hopOn, 430, 640, { size: 24, scale: pop(s.b, PUN + 1.4, 0.3), side: -1 });
    },
  }),
  bit({
    id: "tonga", n: 4, land: 6, name: "tonga", line: "tongaPun", points: 1,
    lift: (b) => ease.out(seg(b, PUN + 0.6, PUN + 1.4)) * 70,
    front(g, s) {
      if (s.b < PUN) return;
      const come = ease.out(seg(s.b, PUN, PUN + 0.5));
      const up = ease.out(seg(s.b, PUN + 0.6, PUN + 1.4)) * 70;
      const y = FLOOR - TALL * 0.48 - up;
      tongs(g, SPOT + 10, y, lerp(W + 420, W - 16, come), TALL * 0.46, seg(s.b, PUN + 0.4, PUN + 0.6));
      if (s.b >= PUN + 0.6) sweat(g, SPOT - 60, FLOOR - TALL - up + 10, s.b, 1);
    },
  }),
  bit({
    id: "cuba", n: 5, land: 7, name: "cuba", line: "cubaPun", points: 0,
    host(g, s, y) {
      if (s.b < PUN + 0.2) return false;
      cube(g, s, SPOT, y, 170);
      return true;
    },
    front(g, s) {
      if (within(s.b, PUN, PUN + 0.7)) g.puff(SPOT, FLOOR - TALL / 2, 90 * pop(s.b, PUN, 0.3), 1 - seg(s.b, PUN + 0.3, PUN + 0.7));
    },
  }),
  bit({
    id: "nauru", n: 6, land: 8, name: "nauru", line: "nauruPun", points: 0,
    back(g, s) {
      if (s.b < PUN) return;
      const open = seg(s.b, PUN + 0.5, PUN + 0.7);
      const at = { x: 462, y: 330 };
      g.at(0, 0, { alpha: seg(s.b, PUN, PUN + 0.3) }, () => cuckooClock(g, at.x, at.y, open));
      if (open > 0) g.mochi("cuckoo", "win", at.x, at.y + 6 - ease.back(seg(s.b, PUN + 0.5, PUN + 0.9)) * 40, 90, {});
      if (s.b >= PUN + 1) g.chip(s.T.now.replace("\n", " "), at.x - 40, at.y + 124, { size: 21, fill: "#fff", align: "center", scale: pop(s.b, PUN + 1, 0.3) });
    },
    front(g, s) {
      if (s.b < 4.6) return;
      g.flash(0.35 * seg(s.b, 4.6, 4.9), "#0a0a2a");
      g.telop(s.T.quiet, W / 2, 470, 56, { fill: "#fff", edge: INK, scale: pop(s.b, 4.6, 0.4) });
    },
  }),
];

// ------------------------------------------------------------------ the opening, the last spin, the pan, the bow

const open = {
  id: "open", beats: 6, blink: 0,
  draw(g, s) {
    const { b, t, T } = s;
    stage(g, s, seg(b, 0.1, 1.2));
    globe(g, GLOBE.x, GLOBE.y, GLOBE.r, t * 0.6);
    // it rolls on: rolling is what it does when nobody asks it to
    const roll = 1 - ease.out(seg(b, 0.8, 2.2));
    g.at(SPOT + roll * 320, FLOOR - TALL / 2, { rot: -roll * 9 }, () => g.mochi(HOST, b >= 2.2 ? "win" : "idle", 0, TALL / 2 - (b >= 2.2 ? hop(b) * 12 : 0), TALL, {}));
    crowd(g, s, b >= 2.2 ? "win" : "idle");
    g.flash(0.75 * (1 - seg(b, 0.1, 1.2)), "#000");
    if (within(b, 2.2, 4.2)) g.bubble(T.hi, 420, 450, { size: 30, scale: pop(b, 2.2, 0.3) });
    if (b >= 3) {
      g.burst(W / 2, 300, 150, { fill: RED, scale: pop(b, 3, 0.4), rot: t * 0.3 });
      g.telop(T.title, W / 2, 300, s.lang === "ja" ? 64 : 56, { scale: slam(b, 3), rot: -0.04, max: W - 70 });
    }
    if (b >= 4.2) g.chip(T.rule, W / 2, 430, { size: 22, fill: "#fff", align: "center", scale: pop(b, 4.2, 0.3) });
  },
};

const fly = {
  id: "fly", beats: 8, blink: 0.4,
  draw(g, s) {
    const { b, t, T } = s;
    const k = seg(b, 1, 4.6);
    const turn = 40 * k * k * k + t * 0.2;
    const glow = seg(b, 2.4, 4.6);
    const gone = b >= 4.6;
    const away = seg(b, 4.6, 6.2);
    const y = FLOOR;
    shaken(g, gone ? jolt(b, 4.6, 16) : glow * 6, Math.floor(t * 30), () => {
      stage(g, s);
      globe(g, GLOBE.x, GLOBE.y, GLOBE.r, turn, { glow, ball: !gone });
      if (!gone && k > 0) {
        for (let i = 0; i < 4; i++) {
          g.c.beginPath();
          g.c.arc(GLOBE.x, GLOBE.y, GLOBE.r + 18 + i * 9, t * 22 + i, t * 22 + i + 1.2);
          g.paint(null, i % 2 ? "#fff" : "#ffd23f", 4);
        }
      }
      g.mochi(HOST, b >= 6.2 ? "hurt" : "attack", SPOT, y, TALL, { ...bob(b) });
      if (within(b, 0.8, 4.8)) arm(g, SPOT, y, GLOBE.x + GLOBE.r - 4, GLOBE.y + Math.sin(t * 50) * 30);
      if (gone && away < 1) globe(g, lerp(GLOBE.x, 660, away), GLOBE.y - Math.sin(away * Math.PI * 0.85) * 380 - away * 120, lerp(GLOBE.r, 70, away), turn, { stand: false, glow: 1 - away, rot: away * 14 });
      crowd(g, s, b >= 6.2 ? "hurt" : "idle");
    });
    if (within(b, 0.2, 2.6)) g.bubble(T.last, 410, 450, { size: 26, scale: pop(b, 0.2, 0.3) });
    shout(g, s, 4.6, T.sore2, 6.4);
    if (gone) g.flash(0.8 * (1 - seg(b, 4.6, 5)));
    if (b >= 6.4) g.bubble(T.oops, 420, 450, { size: 34, scale: pop(b, 6.4, 0.3) });
    score(g, s, 7.2, "?");
  },
};

// The takoyaki pan: three rows of four.
const HOLES = Array.from({ length: 12 }, (_, i) => ({ x: 108 + (i % 4) * 108, y: 586 + Math.floor(i / 4) * 66 }));
const IN = 5; // the hole the globe lands in
const FLIP = (i) => 1.8 + i * 0.27; // when the pick turns ball i
const BOAT = Array.from({ length: 8 }, (_, i) => ({ x: 236 + (i % 4) * 62, y: 838 + Math.floor(i / 4) * 40 }));

/** A ball of takoyaki: pale batter until it is turned, golden after. `squash` is how far through its turn. */
function ball(g, x, y, done, squash = 1) {
  g.at(x, y, { sy: Math.max(0.08, squash) }, () => {
    g.oval(0, -6, 32, 30, done ? GOLD : "#f6e3b0", INK, 4);
    if (done) g.oval(-9, -16, 9, 6, "rgba(255,255,255,0.45)", null, 0);
  });
}
function stall(g, s) {
  g.fill("#2a2350");
  g.c.fillStyle = "#b97a46";
  g.c.fillRect(0, 240, W, 300);
  for (let i = 0; i * 54 < W; i++) {
    g.c.fillStyle = i % 2 ? "#fff" : RED;
    g.c.fillRect(i * 54, 150, 54, 90);
    g.oval(i * 54 + 27, 240, 27, 18, i % 2 ? "#fff" : RED, INK, 3);
  }
  g.line(0, 150, W, 150, INK, 5);
  g.rr(150, 272, 240, 62, 12, "#fff3d6", INK, 4);
  g.text(s.T.stall, W / 2, 304, 34, { fill: RED, max: 210 });
}

const pan = {
  id: "pan", beats: 10, blink: 0.6,
  draw(g, s) {
    const { b, t, T } = s;
    stall(g, s);
    // Takoyaki Mochi, behind its pan
    g.mochi(HOST, b >= 8.4 ? "win" : b >= 1.1 && b < 1.8 ? "hurt" : "idle", 400, 700 - (b >= 8.4 ? hop(b) * 14 : 0), 300, {});
    g.rr(36, 530, 468, 228, 22, "#3a3a42", INK, 5);
    const served = (i) => i < 8 && b >= 5.2 + i * 0.1;
    HOLES.forEach((h, i) => {
      g.oval(h.x, h.y, 44, 26, "#1e1e24", INK, 3);
      if (served(i)) return;
      const f = seg(b, FLIP(i), FLIP(i) + 0.25);
      const squash = Math.abs(Math.cos(f * Math.PI));
      if (i === IN) {
        if (b < 0.2) return;
        const drop = ease.in(seg(b, 0.2, 0.8));
        const bounce = b < 0.8 ? 0 : Math.abs(Math.sin(seg(b, 0.8, 1.2) * Math.PI)) * 20 * (1 - seg(b, 0.8, 1.2));
        g.at(0, 0, { sy: 1 }, () => globe(g, h.x, lerp(-120, h.y - 10, drop) - bounce, 30, t * 0.3 + (f > 0.5 ? Math.PI : 0), { stand: false, rot: f * Math.PI }));
      } else ball(g, h.x, h.y, f > 0.5, squash);
    });
    // the pick, on whichever ball it is turning
    const now = HOLES.findIndex((_, i) => within(b, FLIP(i) - 0.05, FLIP(i) + 0.27));
    if (now >= 0) g.line(470, 470, HOLES[now].x + 8, HOLES[now].y - 12, "#e9c98d", 6);
    if (within(b, FLIP(IN), FLIP(IN) + 1)) g.chip(T.flip, HOLES[IN].x + 30, HOLES[IN].y - 56, { size: 22, fill: "#ffe14d", scale: pop(b, FLIP(IN), 0.25) });
    // the counter, and the boat of eight
    g.rr(-10, 760, W + 20, 220, 0, "#c98b5a", INK, 5);
    if (b >= 5) {
      g.path([[196, 818], [480, 818], [460, 900], [216, 900]]);
      g.paint("#f7ecd5", INK, 4);
    }
    BOAT.forEach((to, i) => {
      if (!served(i)) return;
      const k = ease.out(seg(b, 5.2 + i * 0.1, 5.6 + i * 0.1));
      const from = HOLES[i];
      const x = lerp(from.x, to.x, k), y = lerp(from.y, to.y, k) - Math.sin(k * Math.PI) * 120;
      if (i === IN) globe(g, x, y - 8, 28, t * 0.2, { stand: false });
      else ball(g, x, y, true);
    });
    if (b >= 6.2) {
      const k = seg(b, 6.2, 6.6);
      g.path(Array.from({ length: 9 }, (_, i) => [214 + i * 32 * k, 826 + (i % 2) * 34]), false);
      g.paint(null, "#6b3518", 9);
      g.path(Array.from({ length: 9 }, (_, i) => [220 + i * 31 * k, 840 + ((i + 1) % 2) * 26]), false);
      g.paint(null, "#fffdf6", 4);
      for (let i = 0; i < 6; i++) g.at(234 + i * 46, 828 + (i % 2) * 22, { rot: Math.sin(t * 6 + i) * 0.6, scale: seg(b, 6.4 + i * 0.05, 6.6 + i * 0.05) }, () => g.oval(0, -8, 9, 13, "#f3c9a6", INK, 2.5));
    }
    // a customer in sunglasses and a cap, who in public calls this street food
    if (b >= 6.6) g.mochi("sushi", "idle", lerp(-120, 90, ease.out(seg(b, 6.6, 7.2))), 1010, 250, { wear: ["shades", "ballcap"] });
    if (b >= 1.1 && b < 1.8 + 0.8) g.bubble(T.huh, 420, 390, { size: 28, scale: pop(b, 1.1, 0.3) });
    if (within(b, 6.9, 7.6)) g.bubble(T.order, 140, 740, { size: 24, scale: pop(b, 6.9, 0.3), side: 1 });
    if (within(b, 7.6, 10)) g.bubble(T.earth, 150, 740, { size: 24, scale: pop(b, 7.6, 0.3), side: 1 });
    if (b >= 8.4) g.telop(T.serve, W / 2, 440, s.lang === "ja" ? 50 : 46, { scale: slam(b, 8.4), rot: -0.04, max: W - 50 });
    if (b >= 8.4) g.flash(0.5 * (1 - seg(b, 8.4, 8.8)));
  },
};

const bow = {
  id: "bow", beats: 6, blink: 0.5,
  draw(g, s) {
    const { b, t, T } = s;
    if (b >= 5.6) return g.fill("#000");
    const cheer = b >= 3.6;
    stage(g, s);
    globe(g, GLOBE.x, GLOBE.y, GLOBE.r, 0, { ball: false });
    const y = FLOOR - (cheer ? hop(b * 2) * 26 : hop(b) * 8);
    g.mochi(HOST, "win", SPOT - 40, y, TALL, { rot: cheer ? -0.12 : 0 });
    // it holds up the boat, the planet on top
    g.at(SPOT - 40, y - TALL - 40, {}, () => {
      g.path([[-80, -10], [80, -10], [66, 26], [-66, 26]]);
      g.paint("#f7ecd5", INK, 4);
      for (let i = 0; i < 3; i++) ball(g, -52 + i * 40, -8, true);
      globe(g, 50, -24, 26, t * 0.4, { stand: false });
    });
    crowd(g, s, "win");
    if (b >= 0.3) g.bubble(T.funny, 470, 830, { size: 22, scale: pop(b, 0.3, 0.3), side: -1 });
    score(g, s, 1.3, "100");
    if (b >= 1.3) for (let i = 0; i < 16; i++) g.star(rnd(i) * W, frac(rnd(i + 5) + (b - 1.3) * 0.14 * (1 + rnd(i))) * H, 13, ["#ff5a6e", "#ffd23f", "#4db8ff"][i % 3], { rot: t * 3 + i });
    if (within(b, 2.4, 3.6)) g.bubble(T.worked, 360, 400, { size: 28, scale: pop(b, 2.4, 0.3) });
    if (cheer) {
      sparkle(g, s, 3.6, SPOT - 40, y - TALL / 2);
      shout(g, s, 3.6, T.sore, 5.6);
    }
  },
};

// ------------------------------------------------------------------ the sound
// The act's own music: a festival tune in D on the five notes of a matsuri flute, over taiko and a wooden clap.

const SCALE = ["A3", "B3", "D4", "E4", "F#4", "A4", "B4", "D5", "E5", "F#5", "A5", "B5", "D6"];
const TUNE = ["7-9-a_9-", "b_a-9-7-", "9-a-b-c_", "a-9-7___"];
const TAIKO = "t..ct.c.t..ctcc.";
const turned = (bars, by) => bars.map((_, i) => bars[(i + by) % bars.length]);
const matsuri = (beats, extra = {}) =>
  band(beats, { chords: ["D", "Bm", "G", "A"], drums: TAIKO, bass: 0.45, bassStyle: "root", arp: 0.08, arpStyle: "pluck", scale: SCALE, melody: TUNE, wave: "p25", lead: 0.24, ...extra });
/** A snare roll, `beats` long, louder to the end: the globe spinning. */
const roll = (beats) => {
  const hits = Math.round(beats * 8);
  return { voices: Array.from({ length: hits }, (_, i) => ({ w: "noise", f: 2600, f2: 1800, t: (i * BEAT) / 8, d: 0.03, v: 0.1 + (0.2 * i) / hits })) };
};
const CLACK = { voices: [{ w: "noise", f: 1800, f2: 600, t: 0, d: 0.06, v: 0.45 }, { w: "tri", f: note("D5"), t: 0, d: 0.12, v: 0.4, env: "decay" }] };
const SNOW = { voices: [0, 1, 2, 3].map((i) => ({ w: "tri", f: note(["D6", "A5", "F#5", "D6"][i]), t: i * 0.1, d: 0.3, v: 0.25, env: "decay" })) };
const SPLASH = { voices: [{ w: "noise", f: 900, f2: 300, t: 0, d: 0.6, v: 0.3 }] };
const CLINK = { voices: [{ w: "tri", f: note("A6"), t: 0, d: 0.2, v: 0.3, env: "decay" }, { w: "tri", f: note("E6"), t: 0.05, d: 0.2, v: 0.25, env: "decay" }] };
const CRICKET = { voices: Array.from({ length: 6 }, (_, i) => ({ w: "p12", f: 4200, t: Math.floor(i / 3) * 0.5 + (i % 3) * 0.06, d: 0.04, v: 0.12 })) };
const SIZZLE = { voices: [{ w: "noise", f: 7000, f2: 5000, t: 0, d: 1.6, v: 0.08 }] };
const ACT = ["chile", "hungary", "norway", "tonga", "cuba", "nauru"];

const MUSIC = {
  open: (beats) => matsuri(beats, { drums: "t...t...t.t.tttt", melody: null }),
  ...Object.fromEntries(ACT.map((id, i) => [id, (beats) => matsuri(beats, { melody: turned(TUNE, i), wave: i % 2 ? "tri" : "p25", lead: i % 2 ? 0.32 : 0.24, ...(id === "nauru" ? { drums: "t...............", arp: 0 } : {}) })])),
  fly: (beats) => [...matsuri(4.6, { drums: "tctctctctctctctc", melody: ["7979a9a9", "abab9a9a", "bcbcabab", "cccccccc"] }), ...shifted(matsuri(beats - 4.6, { drums: "t.......", melody: null, arp: 0 }), 4.6)],
  pan: (beats) => matsuri(beats, { chords: ["D", "G", "D", "A"], melody: ["9-7-9-a-", "b-a-9-7-", "9-a-9-7-", "5_7_____"], swing: 0.3, drums: "t.c.t.c.t.c.tcc." }),
  bow: (beats) => matsuri(beats, { chords: ["G", "A", "D", "D"], melody: ["a-b-c_b-", "a-9-a-b-", "c_______", "--------"], drums: "t.t.tctct.t.tccc" }),
  cta: (beats) => [
    ...band(beats - 1, { chords: ["G", "A", "Bm", "D"], drums: "t..ct.c.", bass: 0.4, bassStyle: "walk", arp: 0.07, arpStyle: "updown", scale: SCALE, melody: ["c_b-a-9-", "a-9-7-9_", "b-a-9-a-", "7_______"], wave: "p25", lead: 0.24 }),
    ...shifted([{ w: "p50", f: note("D5"), t: 0, d: 0.6, v: 0.3 }, { w: "p25", f: note("F#4"), t: 0, d: 0.6, v: 0.2 }, { w: "tri", f: note("D3"), t: 0, d: 0.6, v: 0.6 }], beats - 1),
  ],
};
/** Every bit sounds the same way: the roll, the clack of the finger, the shout, the place, the pun, the pose. */
const bitCues = (T, i, extra) => [
  [0.2, roll(STOP - 0.2), 0.7], [0.2, "swish", 0.3], [STOP, CLACK, 0.8], [STOP, "bighit", 0.5],
  [STOP + 0.05, { say: T.sore, who: "host" }, 0.5], [NAMED, "select", 0.4], [NAMED + 0.1, { say: T[ACT[i]], who: "host", slow: true }, 0.4],
  [PUN, { say: T[`${ACT[i]}Pun`], who: "host" }, 0.5], [POSE, "star", 0.5], [SCORE, "pon", 0.4], ...extra,
];
const CUES = {
  open: (T) => [[0.1, "hello", 0.4], [0.8, "twirl", 0.5], [2.2, { say: T.hi, who: "host" }, 0.55], [3, "bighit", 0.7], [4.2, "select", 0.4]],
  chile: (T) => bitCues(T, 0, [[PUN, SNOW, 0.6], [PUN + 0.8, "pon", 0.5], [PUN + 1.2, { say: T.called, who: "snow" }, 0.45]]),
  hungary: (T) => bitCues(T, 1, [[PUN, "swish", 0.4], [PUN + 0.7, "block", 0.4], [PUN + 1.2, { say: T.eatMe, who: "pretzel", slow: true }, 0.45]]),
  norway: (T) => bitCues(T, 2, [[PUN, SPLASH, 0.7], [PUN + 0.5, "plop", 0.6], [PUN + 1.4, { say: T.hopOn, who: "whale", slow: true }, 0.5]]),
  tonga: (T) => bitCues(T, 3, [[PUN + 0.4, CLINK, 0.7], [PUN + 0.6, "huh", 0.5], [PUN + 0.7, "turbo", 0.3]]),
  cuba: (T) => bitCues(T, 4, [[PUN, "pon", 0.7], [PUN + 0.1, "cloud", 0.5], [SCORE, "bad", 0.4]]),
  nauru: (T) => bitCues(T, 5, [[PUN + 0.5, "count", 0.4], [PUN + 0.6, "hello", 0.4], [PUN + 1, { say: T.now, who: "cuckoo" }, 0.45], [4.6, CRICKET, 0.7], [5.4, CRICKET, 0.6]]),
  fly: (T) => [[0.2, { say: T.last, who: "host" }, 0.5], [1, roll(3.6), 0.8], [2.4, "charge", 0.4], [4.6, CLACK, 0.9], [4.6, "bighit", 0.9], [4.65, { say: T.sore2, who: "host" }, 0.6], [4.8, "swish", 0.6], [6.4, { say: T.oops, who: "host", slow: true }, 0.5], [7.2, "huh", 0.4]],
  pan: (T) => [[0.2, "swish", 0.4], [0.8, "plop", 0.7], [1.1, { say: T.huh, who: "host", slow: true }, 0.45], [1.6, SIZZLE, 0.6], ...Array.from({ length: 12 }, (_, i) => [FLIP(i), "pat", 0.25]), [FLIP(IN), "twirl", 0.5], [5.2, "pon", 0.4], [6.2, "shake", 0.3], [6.9, { say: T.order, who: "toro" }, 0.45], [7.6, { say: T.earth, who: "toro", slow: true }, 0.45], [8.4, "bighit", 0.7], [8.45, { say: T.serve, who: "host" }, 0.55]],
  bow: (T) => [[0.3, { say: T.funny, who: "light" }, 0.45], [1.3, "win", 0.6], [1.3, "star", 0.5], [2.4, { say: T.worked, who: "host", slow: true }, 0.45], [3.6, "bighit", 0.8], [3.65, { say: T.sore, who: "host" }, 0.55], [3.7, "evolved", 0.5]],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, "hello", 0.5]],
};

export const show = makeShow({
  id: "takoyaki-sore",
  host: HOST,
  text: TEXT,
  cast: ["snowman", "pretzel", "whale", "cuckoo", "sushi", "taco", "owl", "lighthouse"],
  scenes: [open, ...BITS, fly, pan, bow, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("E5"), snow: note("A4"), pretzel: note("B4"), whale: note("E3"), cuckoo: note("D5"), toro: note("G4"), light: note("C5") },
  blink: 0.4,
  bar: RED,
  bpm: 132,
});
