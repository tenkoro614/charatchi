// 「きんきゅうで どうがを まわして います！」: the emergency video every YouTuber posts sooner or later, from
// Donut Mochi, who has just noticed that there is a HOLE in his belly. You can see the wallpaper through it.
// Toro Mochi peeks through it. A ball, a paper plane and a whole Cactus Mochi fly through it. Chef Mochi tries to
// mend it (tape: pops off; a dumpling: falls through; whipped cream: it works, and now nobody knows who he is).
// Then Moonlight Mochi holds up a card: a donut has a hole. He was born with it. A bow, and before it is over
// Toro Mochi starts an emergency of his own: there is a fish on his head. 120 BPM, 54 beats (27 s), then the card.
// The whole cast are mochi who grew from the newer photos (scripts/cast.mjs).
//   node scripts/make-show-video.mjs donut-kinkyu ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, bob, within, shaken, jolt, sweat, rec, ctaScene, band, tone, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "donut";
const RED = "#ff3b4e";
const FLOOR = 800;

const TEXT = {
  ja: {
    channel: "ドーナツもちの きんきゅう どうが", alert: "きんきゅう", tick: "きんきゅう　そくほう　きんきゅう　そくほう　",
    open: "きんきゅうで どうがを\nまわして います！", calm: "おちついて みて ください…",
    hole: "おなかに あなが\nあいて います！！", see: "むこうが みえる！", hi: "やっほー",
    pass: "とおった もの", ball: "ボール", plane: "かみひこうき", cactus: "サボテンもち", cool: "…ちょっと すずしい。",
    fix: "なおして もらいます！", tape: "テープ", dango: "おだんご", cream: "クリーム", ng: "しっぱい",
    fixed: "なおった！！", who: "…だれ？", tagOld: "ドーナツもち", tagNew: "ただの まるい パン",
    card: "ドーナツ", cardNote: "あなが ある おかし", moon: "ドーナツには…\nあなが あります。", ah: "…………あ。",
    born: "うまれつき でした！！", sorry: "おさわがせ しました。",
    next: "きんきゅう です！\nあたまに さかなが\nのって います！", too: "それも うまれつき！",
    ctaLine: "しゃしんで かたちが かわる もち：むりょうで あそぶ",
  },
  en: {
    channel: "Donut Mochi's Emergency Video", alert: "EMERGENCY", tick: "EMERGENCY   BREAKING   EMERGENCY   BREAKING   ",
    open: "I am rolling the camera!\nThis is an EMERGENCY!", calm: "Please stay calm and look...",
    hole: "There is a HOLE\nin my belly!!", see: "I can see through it!", hi: "Hiya",
    pass: "WENT THROUGH", ball: "a ball", plane: "a paper plane", cactus: "Cactus Mochi", cool: "...it is a bit breezy.",
    fix: "The chef will fix it!", tape: "TAPE", dango: "A DUMPLING", cream: "CREAM", ng: "FAILED",
    fixed: "FIXED!!", who: "...who are you?", tagOld: "Donut Mochi", tagNew: "Just A Round Bun",
    card: "DONUT", cardNote: "a sweet with a hole in it", moon: "A donut...\nhas a hole.", ah: "............oh.",
    born: "I was BORN with it!!", sorry: "Sorry for the fuss.",
    next: "EMERGENCY!\nThere is a FISH\non my head!", too: "Born with that too!",
    ctaLine: "A mochi shaped by your photos: play FREE",
  },
};

// ------------------------------------------------------------------ the room, the alarm, the hole

/** Where the hole in Donut Mochi is, when he stands `h` tall with his feet at (x, y): you really can see through it. */
const holeOf = (x, y, h) => ({ x, y: y - 0.375 * h, rx: 0.095 * h, ry: 0.055 * h });

/** A bright room with loud wallpaper, so that anything seen through a hole is plainly the wall behind. */
function room(g, floor = FLOOR) {
  g.fill("#fff3d6");
  for (let i = 0; i < 9; i++) g.c.fillStyle = i % 2 ? "#ffd9a0" : "#ffe9c4", g.c.fillRect(i * 60, 0, 60, floor);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) g.star(30 + i * 60, 60 + j * 96, 9, "#ffb85c");
  g.c.fillStyle = "#c98b5a";
  g.c.fillRect(0, floor, W, H - floor);
  g.line(0, floor, W, floor, INK, 5);
  for (let i = 0; i < 5; i++) g.line(0, floor + 34 + i * 34, W, floor + 34 + i * 34, "rgba(90,50,20,0.25)", 3);
}
/** The red strip of an emergency broadcast, and the light that goes with it. */
function alarm(g, s, strength = 1) {
  const { t, T } = s;
  const on = frac(t * 2.2) < 0.5;
  g.c.fillStyle = `rgba(255,40,60,${(on ? 0.16 : 0.04) * strength})`;
  g.c.fillRect(0, 0, W, H);
  g.rr(0, 96, W, 40, 0, RED, null, 0);
  const str = T.tick + T.tick + T.tick;
  g.text(str, -frac(t * 0.35) * (s.lang === "ja" ? 400 : 440), 117, 22, { fill: "#fff", align: "left", max: 4000 });
  g.oval(W - 44, 172, 20, 20, on ? "#ff5a6e" : "#7a1f2b", INK, 4);
  if (on) g.rays(W - 44, 172, { count: 8, a: "rgba(255,90,110,0.35)", b: "rgba(255,90,110,0)", turn: t, r: 70 });
}
/** Something coming through the hole towards the camera: small and inside the ring first, then out and huge. */
function through(g, hole, k, draw) {
  if (k <= 0 || k >= 1) return;
  if (k < 0.5) {
    g.c.save();
    g.c.beginPath();
    g.c.ellipse(hole.x, hole.y, hole.rx, hole.ry, 0, 0, Math.PI * 2);
    g.c.clip();
    g.at(hole.x, hole.y, { scale: lerp(0.15, 0.6, k * 2) }, draw);
    g.c.restore();
  } else {
    const p = ease.in((k - 0.5) * 2);
    g.at(hole.x + p * 60, hole.y + p * 120, { scale: lerp(0.6, 5, p), rot: p * 0.6, alpha: 1 - p * p * 0.6 }, draw);
  }
}
const ball = (g) => { g.oval(0, 0, 40, 40, "#4db8ff", INK, 4); g.line(-34, -10, 34, -10, "#fff", 8); };
const plane = (g) => { g.path([[-46, 0], [46, -22], [10, 24], [0, 4]]); g.paint("#fff", INK, 4); };
/** The neighbours who came running when they heard the siren, watching from the front row. */
function crowd(g, s, pose = "idle") {
  [["dj", 150], ["flamingo", 270], ["croissant", 390]].forEach(([id, x], i) => g.mochi(id, pose, x, 1010 - hop(s.b, i * 0.3) * 10, 150, {}));
}
function sub(g, str, at, b, y = 250, size = 36) {
  if (b >= at) g.telop(str, W / 2, y, size, { fill: "#fff", edge: INK, scale: pop(b, at, 0.2), max: W - 40 });
}
function big(g, s, str, at, y = 250, fill = "#ffe14d") {
  if (s.b >= at) g.telop(str, W / 2, y, s.lang === "ja" ? 56 : 48, { fill, scale: slam(s.b, at), rot: -0.03, max: W - 30 });
}

// ------------------------------------------------------------------ the scenes

const cold = {
  id: "cold", beats: 6, chips: false,
  draw(g, s) {
    const { b, t, T } = s;
    if (b < 1) {
      g.fill(frac(t * 5) < 0.5 ? "#1a0508" : "#000");
      g.burst(W / 2, H / 2, 230, { fill: RED, scale: pop(b, 0.05, 0.3), rot: t });
      g.telop(T.alert, W / 2, H / 2, s.lang === "ja" ? 84 : 62, { fill: "#fff", scale: slam(b, 0.1), max: W - 60 });
      return;
    }
    shaken(g, 5, Math.floor(t * 20), () => {
      room(g);
      g.mochi(HOST, "hurt", W / 2 + Math.sin(t * 5) * 10, 1330, 820, { rot: Math.sin(t * 9) * 0.02 }); // far too close
    });
    sweat(g, 420, 620, b, 1.3);
    alarm(g, s);
    rec(g, s);
    big(g, s, T.open, 1.2, 270, "#fff");
  },
};

const hole = {
  id: "hole", beats: 8, blink: 0,
  draw(g, s) {
    const { b, t, T } = s;
    const tilt = ease.inOut(seg(b, 0.6, 2.4)); // the camera goes down, to his belly
    const feet = lerp(1330, 1080, tilt);
    const at = holeOf(W / 2, feet, 820);
    shaken(g, 2 + jolt(b, 3, 16), Math.floor(t * 20), () => {
      room(g, 1200);
      // Toro Mochi comes round the back and looks through it
      if (b >= 5) g.mochi("sushi", "win", W / 2, at.y + 235 + (1 - ease.back(seg(b, 5, 5.6))) * 300, 400, {});
      g.mochi(HOST, "hurt", W / 2, feet, 820, {});
    });
    if (b >= 3) {
      const pulse = 1 + 0.08 * hop(b * 2);
      g.c.strokeStyle = RED, g.c.lineWidth = 8, g.c.setLineDash([18, 12]), g.c.lineDashOffset = -t * 60;
      g.c.beginPath(), g.c.ellipse(at.x, at.y, (at.rx + 26) * pulse, (at.ry + 22) * pulse, 0, 0, Math.PI * 2), g.c.stroke(), g.c.setLineDash([]);
      for (const side of [-1, 1]) g.at(at.x + side * (190 - hop(b * 2) * 20), at.y, { scale: side }, () => { g.path([[0, -22], [-56, 0], [0, 22], [0, 10], [50, 10], [50, -10], [0, -10]]); g.paint(RED, INK, 4); });
    }
    alarm(g, s, 0.6);
    rec(g, s);
    if (b < 3) sub(g, T.calm, 0.4, b, 260);
    else big(g, s, T.hole, 3, 290);
    if (b >= 5.6) g.bubble(T.hi, 400, at.y + 150, { size: 28, scale: pop(b, 5.6, 0.3), side: -1 });
    if (b >= 6.4) g.chip(T.see, W / 2, 470, { size: 26, fill: "#fff", scale: pop(b, 6.4, 0.3), align: "center" });
    if (b >= 3) g.flash(0.5 * (1 - seg(b, 3, 3.5)));
  },
};

const PASSES = [[0.6, ball, "ball"], [2.6, plane, "plane"], [4.6, null, "cactus"]];
const proof = {
  id: "proof", beats: 10,
  draw(g, s) {
    const { b, t, T } = s;
    const at = holeOf(W / 2, FLOOR, 430);
    const hit = PASSES.reduce((m, [when]) => Math.max(m, jolt(b, when + 0.7, 10)), 0);
    room(g);
    // the wind, which now goes straight through him
    if (b >= 7) for (let i = 0; i < 5; i++) { const p = frac(t * 1.2 + i / 5); g.line(lerp(-80, W, p), at.y - 14 + i * 7, lerp(-80, W, p) + 90, at.y - 14 + i * 7, "rgba(255,255,255,0.9)", 4); }
    shaken(g, hit, Math.floor(t * 30), () => g.mochi(HOST, b >= 7 ? "idle" : "hurt", W / 2, FLOOR, 430, { ...bob(b) }));
    g.mochi("sushi", "win", 80, FLOOR + 60, 200, { ...bob(b, 0.5) });
    g.mochi("astronaut", "idle", 462, FLOOR + 60, 200, { flip: true });
    PASSES.forEach(([when, draw], i) => through(g, at, (b - when) / 1.6, () => (draw ? draw(g) : g.mochi("cactus", "win", 0, 60, 120, {}))));
    crowd(g, s, hit > 1 ? "win" : "idle");
    alarm(g, s, 0.3);
    rec(g, s);
    // the tally
    const n = PASSES.filter(([when]) => b >= when + 0.8).length;
    g.rr(24, 160, 250, 50 + n * 36, 12, "#fff", INK, 4);
    g.text(`${T.pass}：${n}`, 40, 186, 22, { fill: RED, align: "left", weight: 900, max: 220 });
    PASSES.slice(0, n).forEach(([, , key], i) => g.text(`・${T[key]}`, 44, 224 + i * 36, 22, { fill: INK, align: "left", max: 210 }));
    if (b >= 7.4) g.bubble(T.cool, 380, 372, { size: 26, scale: pop(b, 7.4, 0.3), side: -1 });
  },
};

const TRIES = [[0.4, "tape"], [3.8, "dango"], [7.2, "cream"]];
const fix = {
  id: "fix", beats: 12,
  draw(g, s) {
    const { b, t, T } = s;
    const at = holeOf(W / 2, FLOOR, 430);
    const done = b >= 9.2, lost = b >= 10.4;
    room(g);
    // the dumpling that fell out the back rolls away
    if (b >= 6.2) g.oval(lerp(at.x, -60, seg(b, 6.2, 8.5)), FLOOR + 30, 22, 22, "#fff", INK, 4);
    if (within(b, 4.4, 5.4)) g.oval(at.x, lerp(-40, at.y, ease.in(seg(b, 4.4, 5.2))), 30, 30, "#fff", INK, 4);
    g.mochi(HOST, lost ? "hurt" : done ? "win" : "idle", W / 2, FLOOR - (done && !lost ? hop(b) * 22 : 0), 430, { ...bob(b) });
    g.mochi("chef", within(b, 7.6, 9.2) ? "attack" : lost ? "idle" : "win", 448, FLOOR + 70 - hop(b, 0.5) * 8, 230, { flip: true });
    g.mochi("sushi", "idle", 74, FLOOR + 70, 190, {});
    // 1: tape, which pops off
    if (within(b, 1, 3.6)) {
      const off = ease.in(seg(b, 2.4, 3.2));
      g.at(at.x + off * 260, at.y - off * 360, { rot: off * 5, scale: pop(b, 1, 0.2) }, () => { for (const r of [0.6, -0.6]) g.at(0, 0, { rot: r }, () => g.rr(-70, -13, 140, 26, 4, "#f3e3b5", INK, 3)); });
    }
    // 2: a dumpling, which sits for a moment and falls through
    if (within(b, 5.2, 6.2)) g.oval(at.x, at.y, 34 * (1 - 0.4 * seg(b, 5.8, 6.2)), 30 * (1 - 0.4 * seg(b, 5.8, 6.2)), "#fff", INK, 4);
    // 3: whipped cream, piled high, with a cherry
    if (b >= 8) {
      const k = ease.out(seg(b, 8, 9.2));
      for (let i = 0; i < 4; i++) if (k > i / 4) g.oval(at.x, at.y + 8 - i * 20, (52 - i * 11) * Math.min(1, (k - i / 4) * 4), 20, "#fffdf6", INK, 4);
      if (k >= 1) g.oval(at.x, at.y - 76, 12, 12, RED, INK, 3.5);
    }
    if (!lost) crowd(g, s, done ? "win" : "idle");
    rec(g, s);
    TRIES.forEach(([when, key], i) => {
      if (b < when) return;
      const failed = i < 2 && b >= when + 2.2;
      g.chip(`${i + 1}. ${T[key]}${failed ? `：${T.ng}` : ""}`, 24, 170 + i * 50, { size: 22, fill: failed ? "#ffd0d6" : "#fff", scale: pop(b, when, 0.25) });
    });
    if (within(b, 0, 1)) sub(g, T.fix, 0, b, 330);
    if (within(b, 9.2, 10.4)) big(g, s, T.fixed, 9.2, 330);
    if (lost) {
      // the name under him is crossed out and written again
      g.chip(T.tagOld, W / 2, FLOOR + 60, { size: 24, fill: "#ddd", align: "center" });
      g.line(W / 2 - 100, FLOOR + 60, W / 2 + 100, FLOOR + 60, RED, 5);
      g.chip(T.tagNew, W / 2, FLOOR + 112, { size: 28, fill: "#ffe14d", align: "center", scale: slam(b, 10.8) });
      g.bubble(T.who, 400, 500, { size: 30, scale: pop(b, 10.6, 0.3), side: 1 });
      sweat(g, 340, 420, b, 1);
    }
  },
};

const truth = {
  id: "truth", beats: 10, blink: 0,
  draw(g, s) {
    const { b, t, T } = s;
    const at = holeOf(W / 2, FLOOR, 430);
    const got = b >= 4.6, free = b >= 6.2;
    room(g);
    if (free) g.rays(W / 2, 560, { turn: t * 0.4, a: "rgba(255,255,255,0.5)", b: "rgba(255,255,255,0)" });
    g.mochi(HOST, free ? "win" : "hurt", W / 2, FLOOR - (free ? hop(b) * 30 : 0), 430, { ...bob(b, 0, free ? 0.08 : 0.02) });
    if (!free) { for (let i = 0; i < 4; i++) g.oval(at.x, at.y + 8 - i * 20, 52 - i * 11, 20, "#fffdf6", INK, 4); g.oval(at.x, at.y - 76, 12, 12, RED, INK, 3.5); }
    else { const p = seg(b, 6.2, 7.4); g.at(at.x + p * 200, at.y - 60 - Math.sin(p * Math.PI) * 300 + p * 500, { rot: p * 6 }, () => { g.oval(0, 0, 44, 26, "#fffdf6", INK, 4); g.oval(0, -30, 12, 12, RED, INK, 3.5); }); }
    g.mochi("chef", free ? "win" : "idle", 458, FLOOR + 70, 210, { flip: true });
    g.mochi("sushi", free ? "win" : "idle", 70, FLOOR + 70, 190, {});
    // Moonlight Mochi comes down, glowing, with a card
    const down = ease.out(seg(b, 0.2, 1.4));
    g.oval(110, lerp(-200, 330, down) - 110, 130, 130, "rgba(255,250,200,0.35)", null, 0);
    g.mochi("astronaut", "idle", 110, lerp(-200, 330, down) + Math.sin(t * 2) * 8, 200, {});
    if (b >= 1.2 && !free) {
      g.at(350, 250, { scale: pop(b, 1.2, 0.3), rot: 0.03 }, () => {
        g.rr(-160, -110, 320, 220, 16, "#fff", INK, 5);
        g.text(T.card, -60, -56, 40, { fill: INK, weight: 900, max: 180 });
        g.oval(90, -40, 50, 50, "#f6a96b", INK, 4); g.oval(90, -40, 16, 16, "#fff", INK, 4);
        g.path([[90, -40], [30, 40]], false); g.paint(null, RED, 5);
        g.text(T.cardNote, 0, 62, 24, { fill: RED, weight: 900, max: 290 });
      });
    }
    rec(g, s);
    if (within(b, 1.6, 4.6)) sub(g, T.moon, 1.6, b, 890, 38);
    if (got && !free) g.telop(T.ah, W / 2, 890, 60, { fill: "#fff", edge: INK, scale: slam(b, 4.6) });
    if (free) {
      big(g, s, T.born, 6.4, 890);
      for (let i = 0; i < 14; i++) g.star(rnd(i) * W, frac(rnd(i + 5) + (b - 6.2) * 0.12 * (1 + rnd(i))) * H, 14, ["#ff5a6e", "#ffd23f", "#4db8ff"][i % 3], { rot: t * 3 + i });
      g.flash(0.6 * (1 - seg(b, 6.2, 6.8)));
    }
  },
};

const sorry = {
  id: "sorry", beats: 8, blink: 0,
  draw(g, s) {
    const { b, t, T } = s;
    if (b >= 7.5) return g.fill("#000");
    const push = ease.out(seg(b, 3.2, 3.8)); // Toro Mochi shoves in
    const bow = ease.inOut(seg(b, 0.4, 1.2)) * (1 - seg(b, 2.4, 3));
    shaken(g, push ? 4 : 1.5, Math.floor(t * 20), () => {
      room(g, 1200);
      g.mochi(HOST, push ? "attack" : "idle", lerp(W / 2, 120, push), lerp(1180, 1040, push) + bow * 120, lerp(700, 420, push), { rot: bow * 0.3 - push * 0.12 });
      if (push) g.mochi("sushi", "hurt", lerp(900, 330, push), 1260, 760, { rot: Math.sin(t * 9) * 0.02 });
      if (b >= 5.6) [["chef", 60], ["astronaut", 200], ["cactus", 470]].forEach(([id, x], i) => g.mochi(id, "attack", x, 1010 - hop(b * 2, i * 0.3) * 20, 170, { flip: x > 270 }));
    });
    if (push) alarm(g, s);
    rec(g, s);
    if (b < 3) sub(g, T.sorry, 0.6, b, 280, 40);
    else if (b < 5.6) big(g, s, T.next, 3.6, 300, "#fff");
    else [[130, 330, -0.1], [390, 280, 0.08], [270, 440, -0.03]].forEach(([x, y, rot], i) => { const at = 5.6 + i * 0.35; if (b >= at) g.telop(T.too, x, y, 34, { fill: "#ffe14d", scale: slam(b, at), rot, max: 300 }); });
  },
};

// ------------------------------------------------------------------ the sound

const SIREN = { voices: [0, 1, 2, 3].map((i) => ({ w: "p50", f: i % 2 ? 660 : 880, t: i * 0.22, d: 0.2, v: 0.35, env: "hold" })) };
const POP = { voices: [...tone("tri", 300, 900, 0.12, 0.6), { w: "noise", f: 2000, f2: 400, t: 0, d: 0.08, v: 0.3 }] };
const FALL = { voices: tone("tri", 900, 160, 0.5, 0.5) };
const DING = { voices: [{ w: "tri", f: note("E5"), t: 0, d: 0.8, v: 0.5, env: "decay" }, { w: "tri", f: note("B5"), t: 0.12, d: 0.9, v: 0.4, env: "decay" }] };
const panic = (beats, drums = "k.h.k.hs") => band(beats, { chords: ["Dm", "Dm", "A", "A"], drums, bass: 0.5, bassStyle: "octave", arp: 0.12, arpStyle: "updown" });
const MUSIC = {
  cold: (beats) => panic(beats, "k.k.k.k."),
  hole: (beats) => panic(beats),
  proof: (beats) => band(beats, { chords: ["Dm", "Gm", "Dm", "A"], drums: "k.hsk.hs", bass: 0.5, bassStyle: "walk", arp: 0.1, arpStyle: "pluck" }),
  fix: (beats) => band(beats, { chords: ["F", "Bb", "C", "F"], drums: "k.h.s.h.", bass: 0.45, bassStyle: "pulse", arp: 0.12, arpStyle: "strum" }),
  truth: (beats) => band(beats, { chords: ["Am", "Am", "C", "F"], drums: "........", bass: 0.2, bassStyle: "root", arp: 0.06, arpStyle: "pad" }),
  sorry: (beats) => panic(beats, "k.hsk.hs"),
};
const CUES = {
  cold: (T) => [[0, SIREN, 0.8], [0.1, "bighit", 0.7], [1.2, { say: T.open, who: "host" }, 0.5], [3, SIREN, 0.4]],
  hole: (T) => [[0.4, { say: T.calm, who: "host", slow: true }, 0.4], [0.6, "swish", 0.4], [3, "bighit", 0.9], [3, SIREN, 0.6], [3.1, { say: T.hole, who: "host" }, 0.5], [5, "swish", 0.4], [5.6, "hello", 0.5], [6.4, "huh", 0.5]],
  proof: (T) => [...PASSES.flatMap(([when]) => [[when, "swish", 0.4], [when + 0.8, POP, 0.7], [when + 0.9, "pon", 0.4]]), [5.5, "hello", 0.4], [7, "cloud", 0.5], [7.4, { say: T.cool, who: "host", slow: true }, 0.4]],
  fix: (T) => [[0, { say: T.fix, who: "host" }, 0.45], [1, "block", 0.6], [2.4, POP, 0.7], [2.6, "bad", 0.4], [4.4, "swish", 0.4], [5.2, "pat", 0.6], [5.8, FALL, 0.6], [6.2, "bad", 0.4], [7.6, "turbo", 0.4], [8, "shake", 0.5], [9.2, "win", 0.6], [9.3, { say: T.fixed, who: "host" }, 0.5], [10.6, "huh", 0.6], [10.8, "bighit", 0.6]],
  truth: (T) => [[0.2, DING, 0.7], [1.2, "select", 0.4], [1.6, { say: T.moon, who: "moon", slow: true }, 0.5], [4.6, "huh", 0.6], [6.2, POP, 0.9], [6.3, "evolved", 0.6], [6.5, { say: T.born, who: "host" }, 0.5], [8, "star", 0.5]],
  sorry: (T) => [[0.6, { say: T.sorry, who: "host", slow: true }, 0.45], [3.2, "bighit", 0.8], [3.3, SIREN, 0.7], [3.6, { say: T.next, who: "toro" }, 0.5], [5.6, "block", 0.6], [5.95, "block", 0.6], [6.3, "block", 0.6], [7.5, "select", 0.5]],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, "hello", 0.5]],
};

export const show = makeShow({
  id: "donut-kinkyu",
  host: HOST,
  text: TEXT,
  cast: ["sushi", "chef", "astronaut", "cactus", "dj", "flamingo", "croissant"],
  scenes: [cold, hole, proof, fix, truth, sorry, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("G5"), moon: note("C4"), toro: note("D5") },
  blink: 0.2,
  bar: RED,
  bpm: 120,
});
