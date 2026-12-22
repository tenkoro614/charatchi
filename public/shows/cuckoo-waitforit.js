// "Cuckoo's Fixed Camera": a WAIT FOR IT video. One locked-off shot of the town clock, no cuts, a caption that
// says wait for it and a bar that crawls towards noon. Nothing happens, slowly: a leaf, a passer-by, a pigeon on
// the wrong sill, a balloon that has nothing to do with it, Rocket Mochi who cannot wait. The ticking gets louder,
// the camera creeps in, the clock strikes twelve... and nothing. Two seconds of silence. Then Cuckoo Mochi, who has
// been whispering "any second now" the whole time, realises that HE is the cuckoo, scrambles up the tower and pops
// out of the little door eight seconds late: the music bursts in, and the caption says, deadpan, "(a little late)".
// So he does all twelve at once. Tempo: 100 BPM, one shot of 50 beats (30 s), then the card for the game.
//   node scripts/make-show-video.mjs cuckoo-waitforit ja
import { W, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, within, shaken, jolt, lunge, sweat, ctaScene, band, shifted, tone, makeShow } from "./trip.js";
import { note } from "../sound.js";

const BPM = 100;
const SEC = 60 / BPM; // seconds a beat
const HOST = "cuckoo";
const NOON = 36; // the beat the clock reaches twelve
const AHA = 40.4; // he realises
const RUN = 41.5; // he runs for the tower
const DROP = 44; // he comes out of the door
const CALLS = [DROP, ...Array.from({ length: 11 }, (_, i) => 45.4 + i * 0.3)]; // and catches up: twelve in all
const RED = "#e23d4b";
const GOLD = "#ffd23f";
const PAPER = "#fffdf6";

const TEXT = {
  ja: {
    channel: "カッコーの ていてん カメラ", wait: "さいごまで みてね", toNoon: "しょうご まで", noCut: "ノーカット",
    w1: "もうすぐ です…", w2: "くるよ… くるよ…", w3: "しーっ…", w4: "まだ だよ…", w5: "そろそろ…", count: ["3…", "2…", "1…"],
    leaf: "（はっぱ）", passer: "（とおりすがりの パンダもち）", pigeon: "（はと？）", wrongBird: "（ちがう はと）", balloon: "（ききゅうもち。かんけい ない）",
    rocketGone: "（ロケットもち、まてなかった）", pigeonGone: "（はと、かえった）", dots: "…", nothing: "（なにも おきない）", huh: "…？",
    realise: "…あ。\nカッコー、ぼく だった。", hurry: "（いそいで います）", ready: "（じゅんび ちゅう）",
    call: "カッコー！", late: "（ちょっと おくれました）", thanks: "おまたせ しました", tick: ["チク", "タク"],
    ctaLine: "またずに あそべる、むりょう", next: "つぎ：やかんが わくまで ノーカット",
  },
  en: {
    channel: "Cuckoo's Fixed Camera", wait: "WAIT FOR IT...", toNoon: "TO NOON", noCut: "NO CUTS",
    w1: "Any second now...", w2: "Here it comes...", w3: "Shh...", w4: "Wait for it...", w5: "Almost...", count: ["3...", "2...", "1..."],
    leaf: "(a leaf)", passer: "(a passer-by)", pigeon: "(a pigeon?)", wrongBird: "(wrong bird)", balloon: "(Balloon Mochi. Unrelated.)",
    rocketGone: "(Rocket Mochi could not wait)", pigeonGone: "(the pigeon has left)", dots: "...", nothing: "(nothing happens)", huh: "...?",
    realise: "...Oh.\nI'M the cuckoo.", hurry: "(hurrying)", ready: "(getting ready)",
    call: "CUCKOO!", late: "(a little late)", thanks: "Thanks for waiting.", tick: ["tick", "tock"],
    ctaLine: "Free to play. No waiting.", next: "Next: a kettle. Until it boils.",
  },
};

// ------------------------------------------------------------------ the camera and the clock

const ZX = 270;
const ZY = 360; // the camera creeps in on the little door
const zoomAt = (b) => 1 + 0.1 * ease.in(seg(b, 0, NOON));
/** Where a point of the town is on the screen. */
const cam = (b, x, y) => {
  const z = zoomAt(b);
  return [ZX + (x - ZX) * z, ZY + (y - ZY) * z];
};

const TWELVE = 12 * 3600;
const two = (n) => String(n).padStart(2, "0");
/** The clock's time in seconds: one tick a beat, landing on 12:00:00 at NOON. */
const secondsAt = (b) => TWELVE + Math.floor(b) + ease.out(seg(frac(b), 0, 0.12)) - NOON;
const stamp = (sec) => {
  const s = Math.floor(sec);
  return `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
};

function clockFace(g, x, y, r, sec, digits, lit) {
  g.oval(x, y, r + 16, r + 16, "#c8564a", INK, 5);
  g.oval(x, y, r, r, PAPER, INK, 5);
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const k = i % 5 ? 0.93 : 0.88;
    g.line(x + Math.sin(a) * r * k, y - Math.cos(a) * r * k, x + Math.sin(a) * r * 0.97, y - Math.cos(a) * r * 0.97, INK, i % 5 ? 1.5 : 3.5);
  }
  // the time in lights, in a window of the face, for those at the back
  g.rr(x - 58, y + 26, 116, 34, 8, "#2e2a33", INK, 3.5);
  g.text(stamp(digits), x, y + 44, 24, { fill: lit, max: 104 });
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.text(String(i), x + Math.sin(a) * r * 0.72, y - Math.cos(a) * r * 0.72 + 1, i === 12 ? 30 : 24, { fill: i === 12 ? RED : INK });
  }
  const hand = (turns, len, colour, width) => {
    const a = turns * Math.PI * 2;
    g.line(x - Math.sin(a) * r * 0.12, y + Math.cos(a) * r * 0.12, x + Math.sin(a) * r * len, y - Math.cos(a) * r * len, colour, width);
  };
  hand(((sec / 3600) % 12) / 12, 0.48, INK, 10);
  hand(((sec / 60) % 60) / 60, 0.74, INK, 6);
  hand((sec % 60) / 60, 0.86, RED, 3);
  g.oval(x, y, 9, 9, RED, INK, 3);
}

/** The town clock. `door` 0…1 is how far the little door is open, `rattle` shakes it. */
function tower(g, b, { door = 0, rattle = 0 } = {}) {
  const c = g.c;
  g.rr(130, 360, 280, 560, 0, "#e9c79a", INK, 5);
  for (let r = 0; r < 13; r++) {
    for (let k = 0; k < 5; k++) {
      if (rnd(r * 7 + k) < 0.45) g.rr(142 + k * 54 + (r % 2) * 22, 390 + r * 40, 40, 16, 3, "rgba(200,140,90,0.35)", null, 0);
    }
  }
  // the gable, with the cuckoo's door in it
  g.path([[108, 374], [270, 250], [432, 374]]);
  g.paint("#c8564a", INK, 5);
  g.path([[152, 366], [270, 276], [388, 366]]);
  g.paint("#f4dcb5", INK, 4);
  g.rr(234, 290, 72, 78, 10, "#3a2a22", INK, 4);
  g.at(238 + (rnd(Math.floor(b * 24)) - 0.5) * rattle * 8, 294, { sx: lerp(1, -0.75, door) }, () => {
    g.rr(0, 0, 64, 70, 8, "#9a6440", INK, 4);
    g.heart(32, 30, 12, "#ffd9a0", 1);
    g.oval(54, 40, 4, 4, GOLD, INK, 2);
  });
  g.rr(118, 366, 304, 18, 4, "#b9463c", INK, 4);
  g.rr(244, 362, 52, 10, 4, "#7a4a30", INK, 3); // the sill
  const lit = b < NOON ? "#9ff0b0" : b >= DROP && frac(b) < 0.5 ? GOLD : "#ff6b6b";
  clockFace(g, 270, 530, 118, secondsAt(b), TWELVE + Math.floor(b) - NOON, lit);
  // the way in at the bottom
  c.beginPath();
  c.moveTo(226, 880);
  c.lineTo(226, 812);
  c.arc(270, 812, 44, Math.PI, 0);
  c.lineTo(314, 880);
  c.closePath();
  g.paint("#7a4a30", INK, 4);
  g.line(270, 772, 270, 880, INK, 3);
}

function town(g, b, t) {
  const c = g.c;
  if (b >= DROP) g.rays(ZX, 330, { turn: t * 0.5, a: "#ffe9a8", b: "#ffd35c" });
  else g.sky("#8fd0ff", "#fff1d6", 880);
  // clouds, in no hurry
  for (let i = 0; i < 4; i++) {
    const x = ((rnd(i) * 760 + t * (5 + i * 3)) % 780) - 120;
    g.puff(x, [200, 300, 460, 590][i], 30 + i * 6, b >= DROP ? 0.7 : 0.95);
  }
  // the houses on either side
  for (const [x, top, w, fill] of [[-30, 620, 140, "#c9785a"], [430, 650, 150, "#bcd0c0"]]) {
    g.path([[x - 10, top], [x + w / 2, top - 70], [x + w + 10, top]]);
    g.paint("#8a97a8", INK, 4);
    g.rr(x, top, w, 280, 0, fill, INK, 4);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) g.rr(x + 22 + k * 58, top + 30 + r * 80, 38, 48, 4, "#dff1ff", INK, 3);
  }
  c.fillStyle = "#d9c7a8";
  c.fillRect(-60, 870, W + 120, 200);
  g.line(-60, 870, W + 60, 870, INK, 4);
  for (let i = 0; i < 9; i++) g.oval(30 + i * 62 + (i % 2) * 20, 905 + (i % 3) * 22, 18, 6, "rgba(90,58,44,0.18)", null, 0);
}

// ------------------------------------------------------------------ the little happenings

function pigeon(g, x, y, flap, flip = true) {
  g.at(x, y, { sx: flip ? -1 : 1 }, () => {
    g.line(-4, -6, -4, 0, INK, 2.5);
    g.line(4, -6, 4, 0, INK, 2.5);
    g.oval(0, -16, 18, 12, "#9aa3b5", INK, 3);
    g.oval(12, -30, 9, 9, "#9aa3b5", INK, 3);
    g.oval(15, -32, 2, 2, INK, null, 0);
    g.path([[20, -31], [28, -28], [20, -26]]);
    g.paint("#f2b632", INK, 2);
    g.path([[-8, -18], [-24, -18 - flap * 22], [6, -22]]);
    g.paint("#c5ccd8", INK, 3);
  });
}

/** Where the pigeon is at beat b, in the town: [x, y, flapping, there]. */
function pigeonAt(b) {
  if (b < 12.5 || b >= 34.6) return [0, 0, 0, false];
  if (b < 14) {
    const p = ease.out(seg(b, 12.5, 14));
    return [lerp(620, 396, p), lerp(170, 366, p) - Math.sin(p * Math.PI) * 40, Math.abs(Math.sin(b * 18)), true];
  }
  if (b < 20) return [396, 366 - (frac(b * 0.7) < 0.15 ? 4 : 0), 0, true];
  if (b < 20.8) {
    const p = seg(b, 20, 20.8);
    return [lerp(396, 270, ease.inOut(p)), 364 - Math.sin(p * Math.PI) * 50, Math.abs(Math.sin(b * 14)), true];
  }
  if (b < 33) return [270, 364, 0, true];
  const p = ease.in(seg(b, 33, 34.6));
  return [lerp(270, -80, p), lerp(364, 120, p), Math.abs(Math.sin(b * 18)), true];
}

function leaf(g, x, y, rot) {
  g.at(x, y, { rot }, () => {
    g.path([[0, -16], [10, 0], [0, 16], [-10, 0]]);
    g.paint("#e08e5b", INK, 3);
    g.line(0, -13, 0, 13, INK, 2);
  });
}

/** The ones who came to watch: [who, x, feet, height, pose, extra, in front of the host?]. */
function crowd(b) {
  const people = [];
  const turned = (i) => b >= 38.6 + i * 0.35;
  const cheer = b >= DROP + 0.15;
  const face = (i, back) => (cheer ? "win" : turned(i) ? "idle" : back);
  const party = (i) => (cheer ? { sy: 1 + 0.06 * hop(b * 2, i * 0.3), sx: 1 - 0.03 * hop(b * 2, i * 0.3) } : {});
  const lift = (i) => (cheer ? hop(b * 2, i * 0.3) * 22 : 0);
  // Peacock Mochi has been here since dawn, for the light
  people.push(["peacock", 482, 948 - lift(2), 140, face(2, "back-idle"), { rot: cheer ? 0 : Math.sin(b * 0.7) * 0.03, ...party(2) }]);
  // Rocket Mochi is here, then very much not
  if (b < 26.6) {
    const fidget = Math.sin(b * 30) * seg(b, 12, 26) * 6;
    const x = b < 26 ? 384 + fidget : lerp(384, 760, ease.in(seg(b, 26, 26.5)));
    people.push(["rocket", x, 940, 132, "back-idle", b >= 26 ? { sx: 1.25, sy: 0.88 } : { sy: 1 + 0.03 * Math.sin(b * 9) * seg(b, 12, 26) }]);
  }
  // a passer-by, who stops
  if (b >= 5) {
    const walking = b < 9.5;
    const x = lerp(-80, 248, seg(b, 5, 9.5));
    people.push(["panda", x, 954 - (walking ? hop(b * 2) * 10 : lift(0)), 126, walking ? "idle" : face(0, "back-idle"), walking ? { rot: Math.sin(b * Math.PI * 2) * 0.05 } : party(0), true]);
  }
  // and Yomogi Mochi takes the place that came free
  if (b >= 27.2) {
    const walking = b < 30;
    const x = lerp(640, 380, seg(b, 27.2, 30));
    people.push(["mochi", x, 944 - (walking ? hop(b * 2) * 10 : lift(1)), 118, walking ? "idle" : face(1, "back-idle"), walking ? { rot: Math.sin(b * Math.PI * 2) * 0.05 } : party(1)]);
  }
  return people;
}

/** How far the spring has pushed the perch out of the door. */
const reachOf = (b) => 22 * pop(b, DROP, 0.3) + Math.sin((b - DROP) * 12) * Math.exp(-(b - DROP) * 2.2) * 12;

/** Cuckoo Mochi: [x, y, height, pose, extra], or null while he is inside the clock. */
function host(b) {
  if (b < RUN) {
    const pose = within(b, 33, NOON) ? "attack" : b >= AHA ? "hurt" : "idle";
    const shiver = b >= AHA ? Math.sin(b * 60) * 2 : 0;
    return [84 + shiver, 932, 176, pose, { sy: 1 + 0.015 * Math.sin(b * Math.PI * 0.5), rot: within(b, 2, 33) ? 0.03 * Math.sin(b * 0.9) : 0 }];
  }
  if (b < 42.1) {
    const p = ease.inOut(seg(b, RUN, 42.1));
    return [lerp(84, 270, p), lerp(932, 884, p) - hop(b * 4) * 12, lerp(176, 140, p), "attack", { sx: 1.15, sy: 0.92, rot: 0.15 }];
  }
  if (b < 43.1) {
    const p = ease.inOut(seg(b, 42.1, 42.9));
    return [270 + Math.sin(b * 40) * 5, lerp(884, 368, p), lerp(140, 64, p) * (1 - seg(b, 42.9, 43.1)), "back-attack", { sx: 0.9 + 0.1 * Math.sin(b * 40), sy: 1.08 }];
  }
  if (b < DROP) return null;
  // out on his perch at last, bouncing on the spring, and lunging out at every call
  const out = CALLS.reduce((sum, at) => sum + lunge(b, at), 0);
  return [270, 362 + reachOf(b), 150 * pop(b, DROP, 0.35) * (1 + out * 0.12), "win", { sy: 1 + out * 0.08, sx: 1 - out * 0.04 }];
}

// ------------------------------------------------------------------ the shot

/** One of the small captions a nature film puts under what you are looking at. */
const label = (g, str, x, y, scale) => g.chip(str, x, y, { size: 21, fill: "#fff3c4", align: "center", scale });

const take = {
  id: "take", beats: 50,
  draw(g, s) {
    const { b, T, t } = s;
    const z = zoomAt(b);
    const shake = jolt(b, DROP, 18) + CALLS.slice(1).reduce((sum, at) => sum + jolt(b, at, 5, 0.3), 0) + jolt(b, 43.1, 6, 0.3);
    const [px, py, flap, perched] = pigeonAt(b);
    const leafP = seg(b, 0.8, 8);
    const me = host(b);
    shaken(g, shake, Math.floor(t * 30), () => {
      g.at(ZX, ZY, { scale: z }, () => {
        g.at(-ZX, -ZY, {}, () => {
          town(g, b, t);
          // Balloon Mochi goes by behind the tower, about some other business
          if (within(b, 16, 30)) g.mochi("balloon", "idle", lerp(600, -80, seg(b, 16, 30)), 330 + Math.sin(b * 1.4) * 10, 92, { rot: Math.sin(b) * 0.05 });
          tower(g, b, { door: b >= DROP ? ease.out(seg(b, DROP, DROP + 0.2)) : within(b, 42.8, 43.1) ? 1 - seg(b, 42.95, 43.1) : 0, rattle: within(b, 43.1, DROP) ? 1 : 0 });
          if (b >= DROP) {
            // the perch on its spring
            const reach = reachOf(b);
            for (let i = 0; i < 4; i++) g.line(270 + (i % 2 ? 10 : -10), 362 + (i * reach) / 4, 270 + (i % 2 ? -10 : 10), 362 + ((i + 1) * reach) / 4, "#9aa3b5", 4);
            g.rr(226, 362 + reach - 4, 88, 12, 5, "#9a6440", INK, 3.5);
          }
          if (perched) pigeon(g, px, py, flap, b < 20.8 || b >= 33);
          if (leafP > 0 && leafP < 1) leaf(g, lerp(470, 300, leafP) + Math.sin(leafP * 9) * 46, lerp(150, 900, leafP), Math.sin(leafP * 9) * 0.9);
          const people = crowd(b);
          for (const [who, x, y, h, pose, how, front] of people) if (!front) g.mochi(who, pose, x, y, h, how);
          if (within(b, 26, 27)) g.puff(384, 900, 50 * seg(b, 26, 26.4), 1 - seg(b, 26.4, 27));
          if (me) {
            const [hx, hy, hh, pose, how] = me;
            if (b >= DROP && b < DROP + 0.3) g.puff(270, 330, 70 * seg(b, DROP, DROP + 0.3), 1 - seg(b, DROP, DROP + 0.3));
            g.mochi(HOST, pose, hx, hy, hh, how);
            if (within(b, AHA, RUN)) sweat(g, hx, hy - hh - 6, b, 0.9);
            if (within(b, 42.1, 42.9)) g.streaks(Math.floor(t * 30), { count: 6, angle: Math.PI / 2, len: 160, top: hy - 260, bottom: hy - 40, color: "rgba(255,255,255,0.8)", shift: 0 });
          }
          for (const [who, x, y, h, pose, how, front] of people) if (front) g.mochi(who, pose, x, y, h, how);
          if (within(b, RUN, 42.1)) g.streaks(Math.floor(t * 30), { count: 7, top: 780, bottom: 900, len: 200, shift: t * 1400, color: "rgba(255,255,255,0.75)" });
        });
      });
      // the noise of a clock in a quiet square
      if (b < RUN) {
        const k = frac(b);
        const loud = b < NOON ? seg(b, 0, NOON) : 0;
        const side = Math.floor(b) % 2;
        g.text(T.tick[side], side ? 448 : 92, 452, 18 + 26 * loud, { fill: `rgba(90,58,44,${(b < NOON ? 0.35 + 0.5 * loud : 0.18) * (1 - k)})` });
      }
      // confetti, for the long-awaited moment
      if (b >= DROP) {
        for (let i = 0; i < 44; i++) {
          const y = -30 - rnd(i + 40) * 520 + (b - DROP) * SEC * 340 * (0.7 + rnd(i) * 0.6);
          if (y > 980) continue;
          g.at(rnd(i + 7) * W + Math.sin(b * 3 + i) * 16, y, { rot: b * 4 + i }, () => g.rr(-8, -5, 16, 10, 2, ["#ff6b8b", GOLD, "#7cb7ff", "#7cc58f"][i % 4], INK, 2));
        }
      }
    });

    // ---------------- what is written over the shot
    // the caption and the bar every one of these videos has
    if (b < NOON) g.telop(T.wait, W / 2, 168, 50, { fill: "#fff", scale: pop(b, 0.2, 0.4) * (1 + 0.035 * (1 - frac(b)) * seg(b, 10, NOON)) });
    else if (b < DROP) g.telop(T.dots, W / 2, 164, 60, { fill: "#fff", scale: pop(b, NOON + 0.6, 0.3) });
    else g.telop(T.thanks, W / 2, 148, 40, { fill: "#fff", scale: pop(b, DROP + 0.8, 0.4) });
    if (b < DROP) {
      const full = b >= NOON;
      const p = full ? 1 : b < 34 ? 0.99 * (b / 34) : 0.99;
      g.rr(60, 204, 420, 32, 16, "rgba(255,255,255,0.85)", INK, 3.5);
      g.rr(64, 208, Math.max(24, 412 * p), 24, 12, full ? "#7cc58f" : RED, null, 0);
      g.text(`${T.toNoon}  ${Math.floor(p * 100)}%`, W / 2, 221, 18, { fill: INK, max: 380 });
    }
    // and the proof that nothing was cut
    g.rr(W - 196, 48, 176, 38, 19, "rgba(30,25,30,0.72)", INK, 3);
    if (frac(t * 1.2) < 0.6) g.oval(W - 176, 67, 7, 7, RED, null, 0);
    g.text(`${T.noCut} ${Math.floor(t / 60)}:${two(Math.floor(t) % 60)}`, W - 100, 68, 19, { fill: "#fff", max: 136 });

    // the little things, named
    if (within(b, 2, 6.5)) {
      const [lx, ly] = cam(b, lerp(470, 300, leafP) + Math.sin(leafP * 9) * 46, lerp(150, 900, leafP));
      label(g, T.leaf, Math.min(400, lx + 70), ly - 6, pop(b, 2, 0.3));
    }
    if (within(b, 6.2, 11)) label(g, T.passer, 250, 770, pop(b, 6.2, 0.3));
    if (within(b, 14.2, 19)) label(g, T.pigeon, 400, 318, pop(b, 14.2, 0.3));
    if (within(b, 17.2, 20.6)) {
      const [bx, by] = cam(b, lerp(600, -80, seg(b, 16, 30)), 330);
      label(g, T.balloon, Math.max(170, Math.min(355, bx)), by + 52, pop(b, 17.2, 0.3));
    }
    if (within(b, 21, 26)) label(g, T.wrongBird, 398, 338, pop(b, 21, 0.3));
    if (within(b, 26.3, 30)) label(g, T.rocketGone, 300, 770, pop(b, 26.3, 0.3));
    if (within(b, 33.2, NOON)) label(g, T.pigeonGone, W / 2, 268, pop(b, 33.2, 0.3));
    if (within(b, 37.4, RUN)) label(g, T.nothing, W / 2, 268, pop(b, 37.4, 0.3));
    if (within(b, RUN + 0.1, 43.1)) label(g, T.hurry, W / 2, 268, pop(b, RUN + 0.1, 0.3));
    if (within(b, 43.1, DROP)) label(g, T.ready, W / 2, 268, pop(b, 43.1, 0.3));

    // what he whispers, from the corner of the square
    if (b < RUN) {
      const [hx, hy] = cam(b, 84, 932 - 176);
      const say = (str, from, to, size = 26) => within(b, from, to) && g.bubble(str, hx, hy - 4, { size, scale: pop(b, from, 0.3), max: 300, side: 0.7 });
      say(T.w1, 2.6, 7.5);
      say(T.w2, 9.6, 14);
      say(T.w3, 16.6, 20.5, 30);
      say(T.w4, 23.4, 26.2);
      say(T.w5, 30, 33);
      T.count.forEach((n, i) => say(n, 33 + i, 34 + i, 34 + i * 6));
      say(T.huh, 39.4, AHA, 30);
      say(T.realise, AHA, RUN);
      if (within(b, AHA, RUN)) {
        g.burst(hx + 92, hy + 34, 30, { fill: RED, scale: pop(b, AHA, 0.25), rot: 0.2 });
        g.telop("!", hx + 92, hy + 36, 40, { fill: "#fff", rim: "#fff", scale: pop(b, AHA, 0.25) });
      }
    }

    // the moment
    if (b >= DROP) {
      const n = CALLS.filter((at) => b >= at).length;
      const last = CALLS[n - 1];
      g.telop(T.call, W / 2, 742, 84, { max: 400, scale: slam(b, DROP, 0.35) * (1 + 0.12 * (1 - seg(b, last, last + 0.3))), rot: -0.06 });
      if (b >= CALLS[1]) {
        g.burst(436, 292, 50, { fill: RED, scale: pop(b, CALLS[1], 0.25) * (1 + 0.15 * (1 - seg(b, last, last + 0.25))), rot: 0.1 + 0.05 * Math.sin(b * 6) });
        g.telop(`×${n}`, 436, 294, 40, { fill: "#fff", rim: "#fff", scale: pop(b, CALLS[1], 0.25), max: 84 });
      }
      g.chip(T.late, W / 2, 826, { size: 25, fill: "#fff3c4", align: "center", scale: pop(b, 45, 0.3) });
    }
  },
};

// ------------------------------------------------------------------ the sound

// The parts below are written in the band's own beats (see band() in trip.js); makeShow plays them at 100 BPM.
const at = (voices, beat) => shifted(voices, beat);
const click = (high, v) => [
  { w: "noise", f: high ? 9000 : 6000, f2: high ? 7000 : 4200, t: 0, d: 0.02, v },
  { w: "tri", f: high ? 1900 : 1400, t: 0, d: 0.016, v: v * 0.7 },
];
const BAND_BEAT = 0.4; // a beat of the band, in its own seconds
const held = (w, f, beats, v, extra = {}) => [{ w, f, t: 0, d: beats * BAND_BEAT, v, env: "hold", ...extra }];

function waiting() {
  const out = [];
  // the clock, louder and louder; after twelve it goes on, very small, into the silence
  for (let i = 0; i < 41; i++) out.push(...at(click(i % 2 === 0, i < NOON ? 0.12 + 0.5 * (i / NOON) ** 2 : 0.05), i));
  // a hum you hardly notice, until it stops
  out.push(...held("soft", note("A2"), 18, 0.07), ...at(held("soft", note("F2"), 18, 0.08), 18));
  // a heart, from the middle on
  for (let i = 22; i < NOON; i++) {
    const v = 0.15 + 0.35 * seg(i, 22, NOON);
    out.push(...at([{ w: "tri", f: note("D2"), t: 0, d: 0.08, v }, { w: "tri", f: note("D2"), t: 0.12, d: 0.08, v: v * 0.7 }], i));
  }
  // and something rising, for the last six
  out.push(...at([{ w: "noise", f: 300, f2: 5000, t: 0, d: 6 * BAND_BEAT, v: 0.1 }, { w: "p25", f: note("A3"), f2: note("A5"), t: 0, d: 6 * BAND_BEAT, v: 0.05 }], 30));
  // a cricket, in the silence
  out.push(...at([0, 0.05, 0.1, 0.35, 0.4, 0.45].map((t) => ({ w: "p12", f: 4200, t, d: 0.03, v: 0.06 })), 37.6));
  // his feet on the cobbles, then the stairs
  for (let i = 0; i < 12; i++) out.push(...at([{ w: "noise", f: 1400, f2: 600, t: 0, d: 0.03, v: 0.25 }], RUN + i * 0.12));
  // a roll on the snare, getting ready
  for (let i = 0; i < 8; i++) out.push(...at([{ w: "noise", f: 2600, f2: 1300, t: 0, d: 0.05, v: 0.1 + i * 0.03 }], 43 + i * 0.125));
  // and at last, the band
  out.push(...at(band(6, { chords: ["C", "G"], drums: "k.hsk.hs", riff: ["21-21-4-", "21-21-0_"], arp: 0.1, lead: 0.3 }), DROP));
  out.push(...at([{ w: "noise", f: 7000, f2: 2000, t: 0, d: 0.5, v: 0.3 }, { w: "tri", f: note("C2"), t: 0, d: 0.4, v: 0.6 }], DROP));
  return out;
}

const cuckooCall = { voices: [{ w: "tri", f: note("G5"), t: 0, d: 0.12, v: 0.7 }, { w: "p25", f: note("G5"), t: 0, d: 0.12, v: 0.2 }, { w: "tri", f: note("E5"), t: 0.16, d: 0.2, v: 0.7 }, { w: "p25", f: note("E5"), t: 0.16, d: 0.2, v: 0.2 }] };
const quickCall = { voices: [{ w: "tri", f: note("G5"), t: 0, d: 0.05, v: 0.6 }, { w: "tri", f: note("E5"), t: 0.06, d: 0.07, v: 0.6 }] };
const rattle = { voices: [0, 0.07, 0.14].map((t) => ({ w: "noise", f: 900, f2: 300, t, d: 0.04, v: 0.3 })) };

const MUSIC = { take: waiting };

const CUES = {
  take: (T) => [
    [0.2, "shh", 0.25],
    [2.6, { say: T.w1, who: "host", slow: true }, 0.3], [9.6, { say: T.w2, who: "host", slow: true }, 0.3], [16.6, { say: T.w3, who: "host", slow: true }, 0.3],
    [23.4, { say: T.w4, who: "host", slow: true }, 0.3], [30, { say: T.w5, who: "host", slow: true }, 0.32],
    [2, "swish", 0.12], [6.2, "pat", 0.15], [7.2, "pat", 0.15], [8.2, "pat", 0.15], [9.5, "pat", 0.15],
    [12.5, { voices: tone("noise", 800, 2000, 0.25, 0.15) }, 0.5], [14, "pon", 0.25], [20.2, "hoi", 0.2], [17.2, "cloud", 0.2],
    [26, "turbo", 0.45], [27.6, "pat", 0.12], [28.6, "pat", 0.12],
    [33, "count", 0.35], [34, "count", 0.45], [35, "count", 0.55], [33, { voices: tone("noise", 1200, 3000, 0.3, 0.15) }, 0.5],
    ...[0, 1, 2].map((i) => [38.6 + i * 0.35, "select", 0.18]),
    [39.4, { say: T.huh, who: "host", slow: true }, 0.4], [AHA, "huh", 0.6], [AHA + 0.2, { say: T.realise, who: "host" }, 0.6],
    [RUN, "turbo", 0.6], [42.1, "swish", 0.5], [42.8, "open", 0.4], [43.1, "block", 0.6], [43.3, rattle, 0.6], [43.6, rattle, 0.6],
    [DROP, cuckooCall, 1], [DROP, "bighit", 0.8], [DROP, "superfx", 0.4], [DROP + 0.3, "star", 0.5], [45, "pon", 0.4],
    ...CALLS.slice(1).map((beat) => [beat, quickCall, 0.8]), [49, "win", 0.35],
  ],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, cuckooCall, 0.7]],
};

export const show = makeShow({
  id: "cuckoo-waitforit",
  host: HOST,
  text: TEXT,
  cast: ["peacock", "rocket", "panda", "mochi", "balloon"],
  scenes: [take, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("G4") },
  blink: 0.8,
  bar: RED,
  bpm: BPM,
});
