// "Pizza Mochi Speedruns: Making a pizza, any%": a speedrun of an everyday task, recorded the way runs of video games
// are. A timer that never stops ticking, a column of splits that turn green, red or gold, a ghost of the old personal
// best, a "PB pace" chip, a runner who talks in a flat voice in the caption bar, and everything sped up four times.
// Pizza Mochi gets up before the alarm, mashes the dough (sticky: bad luck), cannot open the sauce (skip), skips the
// cheese (saves three seconds), and clips the dough through the oven door on a one-frame window (the oven, skipped).
// The last split goes green: WORLD RECORD. Then the music stops and we look at the plate: a ball of dough.
// "It's still a pizza. Technically." The moderator moves the run to "Dough any%".
// Its tempo is the point: 200 BPM, sixteenths all the way, a cut every two to four beats, and one long still shot.
//   node scripts/make-show-video.mjs pizza-speedrun ja
import { W, H, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, bob, within, shaken, jolt, ctaScene, band, shifted, tone, makeShow } from "./trip.js";
import { seq } from "../sound.js";

const BPM = 200;
const B = 60 / BPM; // seconds in a beat
const RUNNER = "pizza";
const DARK = "#141327";
const PANEL = "#1d1c38";
const EDGE = "#4a4880";
const WHITE = "#fff";
const GREEN = "#5ee07a";
const RED = "#ff6b6b";
const GOLD = "#ffd23f";
const BLUE = "#2f4fa8";
const TOP = 148; // the game feed: the run itself, between TOP and BOT
const BOT = 624;

const TEXT = {
  ja: {
    channel: "ピザもちの スピードラン",
    game: "ピザづくり", cat: "any%", attempt: "1043かいめ", wr: "WR", runner: "ランナー", pace: "PBペース", behind: "おくれ", x4: "×4",
    splits: ["おきる", "こねる", "ソース", "チーズ", "やく", "もりつけ"],
    go: "スタート！", ghost: "PB",
    c0: "よし。 これが その かい です。", c1: "めざましより はやく おきた。 うんが いい。", c2: "ベッドスキップ。 きほん です。",
    c3: "こねるのは れんだ です。", mash: "れんだ", c4: "きじが ねばった。 うんが わるい。",
    c5: "ソースの ふたが あかない。", tries: "トライ", c6: "ソースは スキップ します。", skip: "スキップ", gold: "ベスト\nくかん",
    c7: "チーズも スキップ。 3びょう ちぢむ。", saved: "−3びょう",
    c8: "トレーは 37ど で もちます。", c9: "1フレームの すきま です。", frame: "フレーム", perfect: "1フレーム\nピッタリ", clip: "すりぬけ！", c10: "ぬけた。 オーブンも スキップ。",
    c11: "おさらまで ダッシュ。", key: "スプリット",
    c12: "……でた。", record: "せかい\nきろく", newpb: "じこベスト こうしん",
    c13: "まだ ピザ です。 りろんじょう。", pizzaQ: "ピザ？",
    list: ["こむぎこ", "みず", "ソース", "チーズ", "オーブン"], ok: "OK", no: "スキップ",
    board: "ランキング", me: "ピザもち", nobody: "（ほかに だれも はしってない）", mod: "モデレーター", moved: "カテゴリ いどう：\nきじ any%", c14: "……まあ、 そうですね。",
    ctaLine: "このゲームは スキップ なしで むりょう", next: "つぎ：おふろ any%",
  },
  en: {
    channel: "Pizza Mochi Speedruns",
    game: "MAKING A PIZZA", cat: "any%", attempt: "Attempt #1043", wr: "WR", runner: "RUNNER", pace: "PB pace", behind: "Behind", x4: "×4",
    splits: ["Wake up", "Knead", "Sauce", "Cheese", "Bake", "Plate"],
    go: "GO!", ghost: "PB",
    c0: "OK. This is the one.", c1: "Up before the alarm. RNG was KIND.", c2: "Bed skip. Standard.",
    c3: "Kneading is just mashing. MASH.", mash: "MASH", c4: "Sticky dough. Bad RNG.",
    c5: "The sauce lid won't open.", tries: "TRY", c6: "We skip the sauce.", skip: "SKIP", gold: "BEST\nSEGMENT",
    c7: "Skip the cheese. Saves 3 SECONDS.", saved: "-3.0 s",
    c8: "Hold the tray at EXACTLY 37°.", c9: "There's a one-frame window.", frame: "FRAME", perfect: "FRAME\nPERFECT", clip: "CLIP!", c10: "Clipped. Oven skipped.",
    c11: "Run to the plate.", key: "SPLIT",
    c12: "...It's done.", record: "WORLD\nRECORD", newpb: "NEW PERSONAL BEST",
    c13: "It's still a pizza. Technically.", pizzaQ: "PIZZA?",
    list: ["Flour", "Water", "Sauce", "Cheese", "Oven"], ok: "OK", no: "SKIP",
    board: "LEADERBOARD", me: "Pizza Mochi", nobody: "(nobody else runs this)", mod: "MODERATOR", moved: "Moved to:\nDOUGH any%", c14: "...Fair.",
    ctaLine: "THIS game needs no skips: FREE to play", next: "Next: Bath time any%",
  },
};

// ------------------------------------------------------------------ the clock of the run

const BEATS = { intro: 8, wake: 12, knead: 16, sauce: 12, cheese: 12, oven: 20, plate: 12, record: 20, reveal: 14, outro: 8 };
const ORDER = Object.keys(BEATS);
/** Seconds into the show when scene `id` begins. */
const start = (id) => ORDER.slice(0, ORDER.indexOf(id)).reduce((sum, k) => sum + BEATS[k], 0) * B;
const T0 = start("intro") + 6 * B; // GO
/** When each split is pressed, and how far ahead (−) or behind (+) the personal best the run then is. */
const SPLITS = [
  { at: start("wake") + 7 * B, delta: -0.4 },
  { at: start("knead") + 13 * B, delta: 2.1 },
  { at: start("sauce") + 9 * B, delta: 0.3, gold: true },
  { at: start("cheese") + 9 * B, delta: -2.7 },
  { at: start("oven") + 16 * B, delta: -8.8, gold: true },
  { at: start("record") + 0.5 * B, delta: -10.4 },
].map((split) => ({ ...split, run: split.at - T0, pb: split.at - T0 - split.delta }));
const FINAL = SPLITS[SPLITS.length - 1];

const clock = (sec) => {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  return `${m}:${(s - m * 60).toFixed(2).padStart(5, "0")}`;
};
const signed = (d) => `${d < 0 ? "−" : "+"}${Math.abs(d).toFixed(1)}`;
const deltaColour = (split) => (split.gold ? GOLD : split.delta < 0 ? GREEN : RED);

// ------------------------------------------------------------------ the furniture of a run

/** The runner's headset: a band over the head, a cup at each side, a microphone at the mouth. */
const headset = (g, { mid, head }) => {
  const c = g.c;
  c.beginPath();
  c.arc(mid, head.eyes + 6, head.wide * 0.66, Math.PI * 1.1, Math.PI * 1.9);
  g.paint(null, "#2e2a33", 9);
  for (const side of [-1, 1]) g.rr(mid + side * head.wide * 0.64 - 11, head.eyes - 20, 22, 40, 9, "#2e2a33", "#5a3a2c", 3);
  g.line(mid + head.wide * 0.64, head.eyes + 14, mid + 26, head.eyes + 44, "#2e2a33", 5);
  g.oval(mid + 22, head.eyes + 46, 8, 7, "#e8545f", "#5a3a2c", 3);
};

/** The line the runner is saying in scene `id` at beat b (the script is [[beat, key], …]). */
const SAY = {
  intro: [[0.2, "c0"]], wake: [[0.2, "c1"], [4.2, "c2"]], knead: [[0.2, "c3"], [8.2, "c4"]], sauce: [[0.2, "c5"], [4.3, "c6"]],
  cheese: [[0.3, "c7"]], oven: [[0.2, "c8"], [4.2, "c9"], [12.2, "c10"]], plate: [[0.2, "c11"]], record: [[2, "c12"]], reveal: [[9, "c13"]], outro: [[5, "c14"]],
};
const lineAt = (script, b) => {
  const i = (script ?? []).findLastIndex(([at]) => b >= at);
  return i < 0 ? null : { key: script[i][1], since: b - script[i][0] };
};

/** The face cam in the corner: the runner, in a headset, looking the way the run is going. */
function runnerPose(id, b) {
  if (id === "knead" && b >= 8) return "hurt";
  if (id === "sauce" && b < 4) return "attack";
  if (id === "oven" && within(b, 4, 8)) return "attack";
  if (id === "record" || (id === "wake" && b >= 7.2) || (id === "oven" && b >= 16)) return "win";
  if (id === "outro" && b >= 3.6) return "hurt";
  return "idle";
}

/** Everything round the game feed: the category box, the runner's caption bar, the splits and the timer. */
function hud(g, s, scene) {
  const { T, t } = s;
  const c = g.c;
  const b = s.b;
  // the frame round the feed
  c.fillStyle = DARK;
  c.fillRect(0, 0, W, TOP);
  c.fillRect(0, BOT, W, H - BOT);
  c.fillStyle = "rgba(255,255,255,0.035)";
  for (let y = 0; y < H; y += 24) if (y < TOP || y > BOT) c.fillRect(0, y, W, 2);
  g.line(0, TOP, W, TOP, EDGE, 4);
  g.line(0, BOT, W, BOT, EDGE, 4);

  // the category, and the runner's face
  g.rr(350, 24, 178, 112, 12, PANEL, EDGE, 3);
  g.oval(382, 80, 27, 27, "#3c3a70", EDGE, 3);
  c.save();
  c.beginPath();
  c.arc(382, 80, 25, 0, Math.PI * 2);
  c.clip();
  const pose = runnerPose(scene.id, b);
  g.mochi(RUNNER, pose, 382 + Math.sin(t * 9) * (pose === "attack" ? 2 : 0), 116 + hop(b * 2) * (pose === "win" ? -4 : 0), 64, { wear: [headset] });
  c.restore();
  if (frac(t * 1.5) < 0.6) g.oval(359, 56, 4, 4, RED, null, 0);
  g.text(T.game, 466, 46, 15, { fill: "#cfd6ff", max: 112 });
  g.text(T.cat, 466, 72, 26, { fill: GOLD, max: 112 });
  g.text(T.attempt, 466, 98, 13, { fill: "#9a98c8", max: 112, weight: 700 });
  g.text(`${T.wr} ${clock(FINAL.pb)}`, 466, 120, 14, { fill: WHITE, max: 112 });

  // the runner's caption bar
  g.rr(14, 634, 438, 50, 10, "#0b0a18", EDGE, 3);
  g.rr(22, 645, 74, 28, 6, GOLD, null, 0);
  g.text(T.runner, 59, 660, 14, { fill: DARK, max: 66 });
  const said = lineAt(SAY[scene.id], b);
  if (said) {
    const line = [...T[said.key]];
    const shown = line.slice(0, Math.ceil(said.since * B * 50)).join("");
    if (shown) g.text(shown, 106, 660, 21, { fill: WHITE, align: "left", max: 336 });
  } else if (frac(t * 2) < 0.5) g.text("▌", 108, 660, 18, { fill: WHITE });

  // the splits: four rows, the one being run in the middle
  const done = SPLITS.filter((split) => t >= split.at).length;
  const first = clamp(done - 1, 0, SPLITS.length - 4);
  g.rr(14, 692, 438, 116, 10, PANEL, EDGE, 3);
  for (let row = 0; row < 4; row++) {
    const i = first + row;
    const split = SPLITS[i];
    const y = 707 + row * 28;
    const finished = t >= split.at;
    const flash = finished && t < split.at + 0.5 && frac(t * 8) < 0.5;
    if (i === done) g.rr(20, y - 13, 426, 26, 6, BLUE, null, 0);
    if (flash) g.rr(20, y - 13, 426, 26, 6, deltaColour(split), null, 0);
    g.text(T.splits[i], 30, y, 18, { fill: flash ? DARK : WHITE, align: "left", max: 170 });
    if (finished) g.text(signed(split.delta), 330, y, 18, { fill: flash ? DARK : deltaColour(split), align: "right", max: 90 });
    else if (i === done && t > T0) {
      const live = t - T0 - split.pb; // shown when it gets close, as the real ones do
      if (live > -2) g.text(signed(live), 330, y, 18, { fill: live < 0 ? GREEN : RED, align: "right", max: 90 });
    }
    g.text(clock(finished ? split.run : split.pb), 440, y, 18, { fill: flash ? DARK : finished ? WHITE : "#9a98c8", align: "right", max: 100 });
  }

  // the pace, and the timer
  const last = SPLITS[done - 1];
  const ahead = !last || last.delta < 0;
  const over = t >= FINAL.at;
  g.chip(done ? (ahead ? T.pace : T.behind) : T.pace, 20, 840, { size: 17, fill: !done ? "#c9c7e8" : ahead ? GREEN : RED, scale: done ? 1 + 0.12 * (1 - seg(t, last.at, last.at + 0.3)) : 1 });
  const run = t < T0 ? 0 : Math.min(t, FINAL.at) - T0;
  const colour = over ? (frac(t * 3) < 0.5 ? GOLD : WHITE) : t < T0 ? "#c9c7e8" : ahead ? GREEN : RED;
  g.telop(clock(run), 316, 838, 50, { fill: colour, rim: colour, edge: DARK, max: 270, scale: over ? 1 + 0.15 * (1 - seg(t, FINAL.at, FINAL.at + 0.4)) : 1 });

  // the number of each split flies from the middle of the picture into its row
  for (const [i, split] of SPLITS.entries()) {
    if (!within(t, split.at, split.at + 0.95)) continue;
    const fly = ease.in(seg(t, split.at + 0.55, split.at + 0.95));
    const rowY = 707 + clamp(i - clamp(done - 1, 0, SPLITS.length - 4), 0, 3) * 28;
    g.telop(signed(split.delta), lerp(270, 300, fly), lerp(390, rowY, fly), 92, {
      fill: deltaColour(split), rim: WHITE, edge: DARK, scale: pop(t, split.at, 0.12) * lerp(1, 0.25, fly), rot: lerp(-0.08, 0, fly), max: 330,
    });
  }
}

/** A white blink over the picture only: a cut inside a scene. */
const cut = (g, b, at) => {
  if (!within(b, at, at + 0.35)) return;
  g.c.save();
  g.c.globalAlpha = 0.55 * (1 - seg(b, at, at + 0.35));
  g.c.fillStyle = WHITE;
  g.c.fillRect(0, TOP, W, BOT - TOP);
  g.c.restore();
};

/** "▶▶ ×4" in the corner of the picture: this part is sped up. */
function fast(g, s) {
  g.rr(424, 162, 100, 40, 8, "rgba(10,10,24,0.72)", null, 0);
  g.text(`▶▶ ${s.T.x4}`, 474, 183, 22, { fill: frac(s.t * 4) < 0.6 ? WHITE : "#8f8db8", max: 90 });
}

/** The personal best, as a see-through runner with its tag. */
function ghost(g, s, x, y, h, pose = "attack") {
  g.mochi(RUNNER, pose, x, y - hop(s.b * 4) * 16, h, { alpha: 0.32, rot: 0.08 });
  g.chip(s.T.ghost, x, y - h - 26, { size: 16, fill: "rgba(160,200,255,0.8)", align: "center" });
}

/** A rubber stamp, slammed on at beat `at`. */
function stamp(g, str, x, y, b, at, { size = 74, fill = RED, rot = -0.18 } = {}) {
  if (b < at) return;
  const k = slam(b, at, 0.25);
  g.at(x, y, { scale: k, rot }, () => {
    g.font(size);
    const lines = String(str).split("\n");
    const w = Math.min(460, Math.max(...lines.map((l) => g.c.measureText(l).width)) + 50);
    const h = lines.length * size * 1.2 + 24;
    g.rr(-w / 2, -h / 2, w, h, 14, "rgba(255,255,255,0.85)", fill, 8);
    g.text(str, 0, 2, size, { fill, max: w - 36, leading: 1.1 });
  });
}

/** The run is sped up: everything streaks by. */
const rush = (g, s, { color = "rgba(255,255,255,0.75)", top = TOP, bottom = BOT, angle = Math.PI } = {}) =>
  g.streaks(Math.floor(s.t * 20), { count: 16, color, angle, len: 200, top, bottom, shift: s.t * 3000 });

// ------------------------------------------------------------------ props

function kitchen(g, s, slide = 0) {
  const c = g.c;
  g.fill("#ffe8c7");
  c.fillStyle = "#f6d7ab";
  for (let y = TOP; y < 520; y += 44) for (let x = -44; x < W + 44; x += 44) if (((x + y) / 44) % 2 === 0) c.fillRect(x - (slide % 88), y, 44, 44);
  // the window, and the morning in it
  g.rr(36 - (slide % 900), 190, 150, 130, 8, "#bfe3ff", "#5a3a2c", 5);
  g.oval(76 - (slide % 900), 236, 20, 20, GOLD, null, 0);
  g.line(111 - (slide % 900), 190, 111 - (slide % 900), 320, "#5a3a2c", 4);
  // a shelf of pans
  g.rr(300, 250, 200, 12, 4, "#b97a4a", "#5a3a2c", 4);
  for (const [x, r] of [[330, 22], [390, 28], [458, 18]]) g.oval(x, 230 - r * 0.2, r, r * 0.7, "#8f9bb0", "#5a3a2c", 4);
  c.fillStyle = "#c98b5a";
  c.fillRect(0, 530, W, BOT - 530);
  g.rr(-10, 516, W + 20, 22, 6, "#e9b886", "#5a3a2c", 4);
}

function dough(g, x, y, r, { sx = 1, sy = 1, rot = 0, scale = 1 } = {}) {
  if (scale <= 0) return;
  g.at(x, y, { sx: sx * scale, sy: sy * scale, rot }, () => {
    g.c.beginPath();
    g.c.ellipse(0, -r * 0.55, r, r * 0.6, 0, 0, Math.PI * 2);
    g.paint("#f7ead0", "#5a3a2c", 5);
    g.c.beginPath();
    g.c.ellipse(-r * 0.3, -r * 0.82, r * 0.34, r * 0.13, -0.3, 0, Math.PI * 2);
    g.paint("rgba(255,255,255,0.75)", null, 0);
    for (let i = 0; i < 6; i++) g.oval(-r * 0.6 + rnd(i + 3) * r * 1.2, -r * 0.5 + rnd(i + 9) * r * 0.3, 3, 2, "rgba(200,170,120,0.6)", null, 0);
  });
}

function jar(g, x, y, scale = 1, rot = 0) {
  g.at(x, y, { scale, rot }, () => {
    g.rr(-54, -150, 108, 150, 22, "#e0453c", "#5a3a2c", 5);
    g.rr(-38, -112, 76, 64, 10, "#fff6e6", "#5a3a2c", 4);
    g.oval(-10, -86, 12, 12, "#e0453c", null, 0);
    g.oval(14, -74, 8, 8, "#7cc58f", null, 0);
    g.rr(-60, -184, 120, 40, 10, "#f2b632", "#5a3a2c", 5);
    for (let i = -4; i <= 4; i++) g.line(i * 12, -180, i * 12, -148, "rgba(90,58,44,0.35)", 3);
  });
}

function cheese(g, x, y, scale = 1, rot = 0) {
  if (scale <= 0) return;
  g.at(x, y, { scale, rot }, () => {
    g.path([[-70, 30], [70, 30], [70, -10], [-70, -50]]);
    g.paint("#ffd84d", "#5a3a2c", 5);
    g.path([[-70, -50], [70, -10], [40, -36], [-90, -62]]);
    g.paint("#ffe98a", "#5a3a2c", 5);
    for (const [hx, hy, r] of [[-30, -6, 10], [20, 10, 8], [44, -2, 6], [-52, 14, 7]]) g.oval(hx, hy, r, r * 0.8, "#f0b82a", null, 0);
  });
}

function fridge(g, x, y, open) {
  g.rr(x - 120, y - 400, 240, 400, 16, "#e9f1f8", "#5a3a2c", 6);
  g.rr(x - 104, y - 384, 208, 368, 8, "#fff8d8", "#5a3a2c", 4);
  for (const sy of [-290, -190, -100]) g.line(x - 104, y + sy, x + 104, y + sy, "#c9d3dd", 5);
  g.oval(x + 70, y - 330, 14, 9, "#9fe3ff", "#5a3a2c", 3);
  g.oval(x - 60, y - 130, 18, 12, "#ff9bb0", "#5a3a2c", 3);
  // the door: wide open at 1, shut at 0
  const w = 236 * (1 - open);
  if (w > 2) g.rr(x - 118, y - 398, w, 396, 14, "#dbe6f0", "#5a3a2c", 5);
  if (open > 0.05) g.rr(x - 120 - 150 * open, y - 398, 150 * open, 396, 14, "#c9d6e2", "#5a3a2c", 5);
}

function oven(g, x, y, { glow = 0.5, scale = 1 } = {}) {
  g.at(x, y, { scale }, () => {
    g.rr(-150, -300, 300, 300, 18, "#9aa5b3", "#5a3a2c", 6);
    g.rr(-150, -300, 300, 54, 18, "#7d8898", "#5a3a2c", 5);
    for (let i = 0; i < 4; i++) {
      g.oval(-96 + i * 64, -273, 13, 13, "#e9f1f8", "#5a3a2c", 4);
      g.line(-96 + i * 64, -273, -96 + i * 64 + 8, -282, "#5a3a2c", 4);
    }
    g.rr(-118, -226, 236, 186, 14, `rgba(255,${Math.round(150 + 60 * glow)},80,1)`, "#5a3a2c", 5);
    g.rr(-104, -212, 208, 158, 10, "rgba(40,20,20,0.35)", null, 0);
    for (let i = 0; i < 3; i++) g.line(-90, -170 + i * 40, 90, -170 + i * 40, "rgba(90,58,44,0.4)", 4);
    g.rr(-110, -250, 220, 14, 7, "#e9f1f8", "#5a3a2c", 4);
  });
}

function tray(g, x, y, rot, withDough = true) {
  g.at(x, y, { rot }, () => {
    g.rr(-90, -8, 180, 16, 6, "#c9d3dd", "#5a3a2c", 4);
    if (withDough) dough(g, 0, -6, 50);
  });
}

function plate(g, x, y, scale = 1) {
  g.at(x, y, { scale }, () => {
    g.oval(0, 6, 160, 44, "rgba(90,58,44,0.18)", null, 0);
    g.oval(0, 0, 150, 42, "#fffdf6", "#5a3a2c", 5);
    g.oval(0, -2, 106, 28, "#f2ece0", "#c9bfae", 3);
  });
}

/** A table seen close: wood, and the cloth on it. */
function table(g, s) {
  const c = g.c;
  g.sky("#ffd9a8", "#ffe9c9", BOT);
  c.fillStyle = "#b97a4a";
  c.fillRect(0, 470, W, BOT - 470);
  c.fillStyle = "rgba(90,58,44,0.18)";
  for (let i = 0; i < 6; i++) c.fillRect(0, 490 + i * 24, W, 4);
  g.line(0, 470, W, 470, "#5a3a2c", 5);
  c.fillStyle = "rgba(255,255,255,0.5)";
  for (let i = 0; i < 7; i++) c.fillRect(i * 80 + ((s.t * 4) % 80) - 80, 330, 40, 140);
}

// ------------------------------------------------------------------ the scenes

const intro = {
  id: "intro", beats: BEATS.intro,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    shaken(g, jolt(b, 3, 10) + jolt(b, 4, 12) + jolt(b, 5, 14) + jolt(b, 6, 20), Math.floor(s.t * 30), () => {
      g.sky("#232055", "#3f3a80", BOT);
      for (let i = 0; i < 18; i++) g.rr(rnd(i) * W, TOP + 20 + rnd(i + 9) * 200, 4, 4, 0, `rgba(255,255,255,${frac(s.t * 2 + rnd(i)) < 0.7 ? 0.6 : 0.15})`, null, 0);
      // the bed, and the runner in it, ready
      g.rr(60, 470, 420, 100, 20, "#8a5a3c", "#5a3a2c", 6);
      g.rr(60, 420, 60, 160, 14, "#a06a46", "#5a3a2c", 6);
      g.mochi(RUNNER, "idle", 270 + (b > 6 ? Math.sin(s.t * 60) * 3 : 0), 520 - hop(b) * 6, 200, { ...bob(b, 0, 0.05) });
      g.rr(110, 470, 360, 90, 26, "#7cb7ff", "#5a3a2c", 6);
      for (let i = 0; i < 5; i++) g.oval(150 + i * 70, 510, 12, 12, "#bfe3ff", null, 0);
      c.fillStyle = "#4a3f72";
      c.fillRect(0, 575, W, BOT - 575);
      if (b < 3) {
        g.telop(T.game, W / 2, 230, 60, { fill: WHITE, scale: slam(b, 0.2, 0.3) });
        g.telop(T.cat, W / 2, 312, 70, { fill: GOLD, scale: slam(b, 0.8, 0.3) });
        g.chip(T.attempt, W / 2, 380, { size: 20, fill: "#cfd6ff", scale: pop(b, 1.4, 0.3), align: "center" });
      } else {
        const n = Math.floor(b) - 3; // 3, 2, 1, GO on the beat
        const word = n < 3 ? String(3 - n) : T.go;
        g.burst(W / 2, 300, 110, { fill: n < 3 ? "#ff8a3b" : GREEN, scale: pop(b, Math.floor(b), 0.2), rot: s.t * 2, points: 16 });
        g.telop(word, W / 2, 300, n < 3 ? 140 : 76, { fill: WHITE, rim: WHITE, edge: DARK, scale: slam(b, Math.floor(b), 0.22), max: 300 });
      }
    });
    if (b >= 6) g.flash(0.5 * (1 - seg(b, 6, 6.5)), GREEN);
  },
};

const wake = {
  id: "wake", beats: BEATS.wake,
  draw(g, s) {
    const { b, T } = s;
    if (b < 4) {
      g.sky("#8fb8ff", "#c9d8ff", BOT);
      g.rr(380, 200, 120, 110, 6, "#ffe9a8", "#5a3a2c", 5);
      g.line(440, 200, 440, 310, "#5a3a2c", 4);
      // the clock that never got to ring
      g.rr(410, 400, 110, 70, 10, "#2e2a33", "#5a3a2c", 5);
      g.text("6:59", 465, 436, 34, { fill: GREEN, max: 96 });
      g.rr(400, 470, 130, 104, 4, "#c98b5a", "#5a3a2c", 5);
      g.rr(40, 470, 340, 100, 20, "#8a5a3c", "#5a3a2c", 6);
      const jump = seg(b, 1, 2.2);
      g.mochi(RUNNER, jump > 0 ? "win" : "idle", lerp(210, 640, ease.in(jump)), 520 - Math.sin(jump * Math.PI) * 300, 200, { rot: jump * 5, ...(jump ? {} : bob(b * 2, 0, 0.06)) });
      const fly = seg(b, 1, 2.6);
      g.at(210, 520 - Math.sin(fly * Math.PI) * 140, { rot: fly * 0.6 }, () => g.rr(-160, -50, 320, 90, 26, "#7cb7ff", "#5a3a2c", 6));
      if (jump > 0 && jump < 1) rush(g, s, { angle: Math.PI * 1.2 });
      if (b < 1) g.text("z", 290 + frac(s.t) * 30, 300 - frac(s.t) * 40, 30, { fill: "#5a3a2c" });
    } else if (b < 8) {
      // the hallway at four times the speed
      const slide = (b - 4) * B * 1600;
      g.fill("#e9d7ff");
      for (let i = 0; i < 6; i++) {
        const x = ((i * 220 - slide) % 1320 + 1320) % 1320 - 200;
        if (i % 2) g.rr(x, 260, 120, 280, 8, "#b97a4a", "#5a3a2c", 5);
        else g.rr(x + 20, 250, 100, 76, 4, "#fffdf6", "#5a3a2c", 5);
      }
      g.c.fillStyle = "#c9a273";
      g.c.fillRect(0, 540, W, BOT - 540);
      rush(g, s);
      ghost(g, s, 140, 590, 180);
      g.mochi(RUNNER, "attack", 320, 590 - hop(b * 4) * 20, 210, { rot: 0.12 });
      fast(g, s);
      cut(g, b, 4);
    } else {
      kitchen(g, s);
      const skid = ease.out(seg(b, 8, 9));
      g.mochi(RUNNER, b < 9.2 ? "attack" : "win", lerp(-120, 250, skid), 560 - (b >= 9.2 ? hop(b) * 18 : 0), 230, { rot: (1 - skid) * 0.3 });
      g.puff(lerp(-160, 190, skid), 556, 26 * (1 - seg(b, 9, 10.5)) + 1, 1 - seg(b, 9, 10.5));
      g.rr(330, 440, 120, 80, 10, "#fffdf6", "#5a3a2c", 5);
      g.text("FLOUR", 390, 480, 22, { max: 100 });
      cut(g, b, 8);
    }
  },
};

const knead = {
  id: "knead", beats: BEATS.knead,
  draw(g, s) {
    const { b, T } = s;
    const hit = frac(b * 2); // a slap every eighth of a bar
    const squash = 1 - 0.25 * (1 - ease.out(clamp(hit * 3)));
    if (b < 4 || b >= 12) {
      kitchen(g, s, b * 40);
      const sad = b >= 13;
      g.mochi(RUNNER, sad ? "down" : hit < 0.5 ? "attack" : "idle", 270, 540 - (sad ? 0 : hop(b * 2) * 18), 230, sad ? {} : { sy: 1.04 - 0.08 * (1 - hit), sx: 0.98 + 0.06 * (1 - hit) });
      dough(g, 270, 528, sad ? 56 : 70, { sy: sad ? 0.7 : squash, sx: sad ? 1.2 : 2 - squash });
      if (!sad) for (let i = 0; i < 4; i++) g.puff(200 + i * 46, 500 - frac(b * 2 + i * 0.25) * 70, 14, 1 - frac(b * 2 + i * 0.25));
      if (!sad) fast(g, s);
      if (b >= 12) {
        // the old best goes by
        const pass = seg(b, 13.2, 15.2);
        if (within(pass, 0.001, 0.999)) ghost(g, s, lerp(-100, 640, pass), 600, 190);
        cut(g, b, 12);
      }
    } else if (b < 8) {
      g.rays(270, 430, { a: "#ffe9c9", b: "#ffd9a8", turn: s.t * 0.4, count: 18 });
      shaken(g, jolt(frac(b * 2) * 2, 0, 10, 0.6), Math.floor(s.t * 30), () => {
        dough(g, 270, 560, 170, { sy: squash, sx: 2 - squash });
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI * (0.15 + i * 0.14);
          const r = 200 + hit * 40;
          if (hit < 0.4) g.line(270 + Math.cos(a) * r, 420 + Math.sin(a) * r * 0.6, 270 + Math.cos(a) * (r + 40), 420 + Math.sin(a) * (r + 40) * 0.6, "#5a3a2c", 6);
        }
      });
      g.telop(`${T.mash} ×${Math.floor((b - 4) * 2) * 16 + 16}`, W / 2, 232, 54, { fill: GOLD, scale: 1 + 0.12 * (1 - hit) });
      fast(g, s);
      cut(g, b, 4);
    } else {
      kitchen(g, s);
      const pull = 0.5 + 0.5 * Math.sin((b - 8) * Math.PI);
      const hand = [372, 330 - pull * 60];
      g.mochi(RUNNER, "hurt", 300, 540, 230, { rot: -0.1 - pull * 0.08 });
      // the dough will not let go
      g.c.beginPath();
      g.c.moveTo(220, 520);
      g.c.quadraticCurveTo(300 + pull * 30, 430, hand[0] - 14, hand[1]);
      g.c.lineTo(hand[0] + 14, hand[1]);
      g.c.quadraticCurveTo(320 + pull * 30, 450, 300, 520);
      g.paint("#f7ead0", "#5a3a2c", 5);
      dough(g, 250, 528, 70, { sy: 1 + pull * 0.2, sx: 1 - pull * 0.1 });
      g.oval(hand[0], hand[1], 22, 16, "#f7ead0", "#5a3a2c", 5);
      for (let i = 0; i < 3; i++) {
        const p = frac(s.t * 1.5 + i / 3);
        g.oval(370 + (i - 1) * 30, 290 - p * 50, 7, 10, "#8fd3ff", "#5a3a2c", 2.5);
      }
      cut(g, b, 8);
    }
  },
};

const sauce = {
  id: "sauce", beats: BEATS.sauce,
  draw(g, s) {
    const { b, T } = s;
    kitchen(g, s);
    if (b < 4) {
      const twist = Math.sin(b * Math.PI * 4) * 0.22;
      g.mochi(RUNNER, "attack", 140, 560, 220, { rot: twist * 0.4 });
      jar(g, 330, 520, 1.25, twist);
      for (let i = 0; i < 3; i++) {
        const p = frac(s.t * 2 + i / 3);
        g.oval(110 + i * 30, 330 - p * 40, 6, 9, "#8fd3ff", "#5a3a2c", 2.5);
      }
      g.telop(`${T.tries} ${Math.floor(b * 2) + 1}`, 250, 236, 50, { fill: WHITE, scale: 1 + 0.1 * (1 - frac(b * 2)) });
      fast(g, s);
    } else if (b < 8) {
      const away = ease.in(seg(b, 6.2, 7.6));
      g.mochi(RUNNER, "idle", 140, 560, 220, bob(b, 0, 0.04));
      jar(g, lerp(330, 720, away), 520, 1.25, away * 0.4);
      if (away > 0) rush(g, s, { top: 380, bottom: 540 });
      stamp(g, T.skip, lerp(330, 720, away), 420, b, 5);
      cut(g, b, 4);
    } else {
      g.rays(270, 420, { a: "#fff3b0", b: "#ffe066", turn: s.t * 0.5 });
      g.mochi(RUNNER, b >= 9 ? "win" : "idle", 270, 590 - (b >= 9 ? hop(b) * 18 : 0), 240, {});
      dough(g, 430, 590, 50);
      if (b >= 9.6) g.telop(T.gold, 270, 236, 54, { fill: GOLD, scale: slam(b, 9.6, 0.3), rot: -0.05 });
      for (let i = 0; i < 6; i++) if (b >= 9) g.star(60 + rnd(i) * 420, 280 + rnd(i + 4) * 200, 14, GOLD, { rot: s.t * 3 + i, scale: hop(b, i * 0.3) });
      cut(g, b, 8);
    }
  },
};

const cheeseScene = {
  id: "cheese", beats: BEATS.cheese,
  draw(g, s) {
    const { b, T } = s;
    if (b < 8) {
      g.fill("#cfe3f4");
      g.c.fillStyle = "#b8cde0";
      g.c.fillRect(0, 560, W, BOT - 560);
      const shut = seg(b, 5.4, 5.8);
      fridge(g, 300, 590, 1 - shut);
      const thrown = seg(b, 4.4, 5.4);
      if (b < 4.4) {
        g.c.save();
        g.c.globalAlpha = 0.35 + 0.2 * Math.sin(s.t * 8);
        g.burst(300, 390, 120, { fill: "#fff6b0", rot: s.t, points: 18, depth: 0.6 });
        g.c.restore();
        cheese(g, 300, 400, 1 + 0.05 * Math.sin(s.t * 10));
      } else if (thrown < 1) cheese(g, lerp(160, 330, thrown), 360 - Math.sin(thrown * Math.PI) * 160, 0.6, thrown * 8);
      g.mochi(RUNNER, b < 4 ? "back-idle" : within(b, 4, 5) ? "back-attack" : "back-win", 150, 620, 260, bob(b, 0, 0.05));
      if (b >= 5.5) stamp(g, T.skip, 300, 330, b, 5.5);
      if (within(b, 6, 8)) g.telop(T.saved, 270, 470 - seg(b, 6, 8) * 60, 56, { fill: GREEN, rim: WHITE, edge: DARK, scale: pop(b, 6, 0.25) });
      cut(g, b, 4);
    } else {
      kitchen(g, s, (b - 8) * 600);
      rush(g, s);
      g.mochi(RUNNER, "attack", 250, 600 - hop(b * 4) * 22, 220, { rot: 0.15 });
      tray(g, 330, 420 - hop(b * 4) * 22, -0.1);
      ghost(g, s, 90, 600, 170);
      fast(g, s);
      cut(g, b, 8);
    }
  },
};

/** The oven shot: the runner holds the tray up to the door; `inch` is how far the tray has gone in. */
function ovenShot(g, s, inch, angle) {
  kitchen(g, s);
  oven(g, 380, 590, { glow: 0.5 + 0.2 * Math.sin(s.t * 6) });
  g.mochi(RUNNER, "attack", 110 + inch * 30, 600, 210, {});
  tray(g, 210 + inch * 60, 430, -angle);
}

const ovenScene = {
  id: "oven", beats: BEATS.oven,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    if (b < 4) {
      const angle = 0.65 * ease.out(seg(b, 0.6, 2.4));
      ovenShot(g, s, 0, angle);
      // the protractor
      c.save();
      c.globalAlpha = pop(b, 1, 0.3) > 0 ? 0.9 : 0;
      c.beginPath();
      c.arc(210, 430, 110, -angle, 0);
      g.paint(null, "#2f9bff", 5);
      c.restore();
      if (b >= 1) {
        g.line(210, 430, 330, 430, "#2f9bff", 4);
        g.chip("37°", 330, 386, { size: 30, fill: "#2f9bff", color: WHITE, scale: pop(b, 2.4, 0.3), align: "center" });
      }
    } else if (b < 8) {
      // one frame at a time
      const step = Math.floor((b - 4) * 4); // a frame every sixteenth
      ovenShot(g, s, step / 16, 0.65);
      g.fill("rgba(10,10,30,0.25)");
      g.rr(20, 166, 250, 48, 8, "rgba(10,10,24,0.8)", null, 0);
      g.text(`${T.frame} ${2141 + step}`, 145, 191, 26, { fill: WHITE, max: 230 });
      g.rr(380, 166, 140, 48, 8, "rgba(10,10,24,0.8)", null, 0);
      for (let k = 0; k < 4; k++) g.rr(392 + k * 31, 176, 26, 28, 5, k === 3 && frac(b * 4) < 0.5 ? GOLD : "#3c3a70", WHITE, 2);
      g.text("▶", 485, 190, 16, { fill: DARK });
      if (b >= 7.2) g.telop(T.perfect, 270, 330, 62, { fill: GOLD, scale: slam(b, 7.2, 0.3), rot: -0.05 });
      cut(g, b, 4);
    } else if (b < 12) {
      // the glitch: the picture comes apart in bands, and the dough goes through the door
      const mess = 1 - seg(b, 10.8, 12);
      for (let i = 0; i < 9; i++) {
        const y0 = TOP + ((BOT - TOP) / 9) * i;
        c.save();
        c.beginPath();
        c.rect(0, y0, W, (BOT - TOP) / 9 + 1);
        c.clip();
        g.at((rnd(i + Math.floor(s.t * 24)) - 0.5) * 70 * mess, 0, {}, () => ovenShot(g, s, 1 + seg(b, 8, 9) * 1.6, 0.65));
        c.restore();
      }
      c.save();
      c.globalAlpha = 0.35 * mess;
      for (let i = 0; i < 5; i++) {
        c.fillStyle = ["#ff2bd6", "#2bf3ff", "#a6ff2b", "#ff2b2b", "#2b5bff"][i];
        c.fillRect(0, TOP + rnd(i + Math.floor(s.t * 16)) * (BOT - TOP), W, 8 + rnd(i * 3 + Math.floor(s.t * 16)) * 26);
      }
      c.restore();
      g.telop(T.clip, 270 + (rnd(Math.floor(s.t * 20)) - 0.5) * 16 * mess, 250, 88, { fill: "#2bf3ff", rim: WHITE, edge: DARK, scale: slam(b, 8.3, 0.25), rot: -0.08 });
      cut(g, b, 8);
    } else {
      // behind the oven: the dough comes out of the back wall, and keeps going
      g.fill("#f6d7ab");
      c.fillStyle = "#c98b5a";
      c.fillRect(0, 560, W, BOT - 560);
      oven(g, 130, 600, {});
      const out = seg(b, 12.3, 15.6);
      rush(g, s, { top: 300, bottom: 480 });
      dough(g, lerp(200, 600, out), 420 - Math.sin(out * Math.PI) * 80, 50, { rot: out * 6 });
      g.mochi(RUNNER, b < 16 ? "idle" : "win", 360, 600 - (b >= 16 ? hop(b) * 18 : 0), 190, {});
      if (b >= 16) g.telop(T.gold, 340, 260, 52, { fill: GOLD, scale: slam(b, 16.3, 0.3), rot: 0.05 });
      fast(g, s);
      cut(g, b, 12);
      cut(g, b, 16);
    }
  },
};

const plateScene = {
  id: "plate", beats: BEATS.plate,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    if (b < 4) {
      // from behind, into the picture: the table is far off, and the runner hides the plate
      table(g, s);
      plate(g, 270, 520, 0.7 + seg(b, 0, 4) * 0.4);
      g.streaks(Math.floor(s.t * 20), { count: 18, color: "rgba(255,255,255,0.8)", angle: Math.PI / 2, len: 160, top: TOP, bottom: BOT, shift: s.t * 3000 });
      g.mochi(RUNNER, "back-attack", 270 + Math.sin(b * Math.PI * 2) * 14, 640 - hop(b * 4) * 20, lerp(260, 330, seg(b, 0, 4)), {});
      fast(g, s);
    } else {
      // the button, and the time, closer every beat
      const close = Math.floor(b) % 2;
      g.fill(close ? "#211f45" : "#2b2958");
      const beat = 1 - frac(b);
      if (close) {
        g.telop(clock(s.t - T0), 270, 390, 120 + beat * 10, { fill: GREEN, rim: GREEN, edge: DARK, max: 500 });
        g.text(signed(s.t - T0 - FINAL.pb), 270, 500, 44, { fill: GREEN, max: 300 });
      } else {
        g.mochi(RUNNER, "attack", 270, 380, 190 + (b - 4) * 10, { rot: Math.sin(s.t * 20) * 0.03 });
        g.at(270, 520, { scale: 1 + beat * 0.06 }, () => {
          g.rr(-130, -50, 260, 92, 18, "#59606d", DARK, 5);
          g.rr(-120, -60, 240, 86, 16, "#e9f1f8", DARK, 5);
          g.text(T.key, 0, -16, 38, { fill: DARK, max: 210 });
        });
      }
      cut(g, b, Math.floor(b));
    }
  },
};

const recordScene = {
  id: "record", beats: BEATS.record,
  draw(g, s) {
    const { b, T } = s;
    shaken(g, jolt(b, 0.5, 26, 1.2), Math.floor(s.t * 30), () => {
      if (b < 12) g.rays(270, 420, { a: "#ffe066", b: "#ffbe3d", turn: s.t * 1.2, count: 20 });
      else g.sky("#3a2f8f", "#7a4fd1", BOT);
      if (b < 6 || b >= 12) {
        g.mochi(RUNNER, b < 0.5 ? "attack" : "win", 270, 610 - hop(b) * 40, 250, b < 0.5 ? {} : bob(b, 0, 0.1));
        g.telop(T.record, 270, 300, 88, { fill: GOLD, rim: WHITE, edge: DARK, scale: slam(b, 0.6, 0.35), rot: -0.05 + 0.02 * Math.sin(b * Math.PI) });
      } else {
        g.telop(clock(FINAL.run), 270, 330, 112, { fill: GOLD, rim: WHITE, edge: DARK, scale: slam(b, 6, 0.3), max: 500 });
        g.telop(signed(FINAL.delta), 270, 460, 80, { fill: GREEN, rim: WHITE, edge: DARK, scale: slam(b, 6.8, 0.3) });
        g.chip(T.newpb, 270, 540, { size: 24, fill: GOLD, scale: pop(b, 7.6, 0.3), align: "center" });
      }
      // fireworks on the beat
      for (let k = 0; k < 4; k++) {
        const at = 1 + k * 4 + (k % 2) * 2;
        if (!within(b, at, at + 2)) continue;
        const p = seg(b, at, at + 2);
        const fx = 90 + rnd(k) * 360;
        const fy = 220 + rnd(k + 5) * 160;
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          g.oval(fx + Math.cos(a) * p * 110, fy + Math.sin(a) * p * 110 + p * p * 30, 6 * (1 - p) + 1, 6 * (1 - p) + 1, [GOLD, GREEN, "#ff9bb0"][(i + k) % 3], null, 0);
        }
      }
      // confetti, and the green numbers of the run raining down
      for (let i = 0; i < 26; i++) {
        const p = frac(s.t * (0.5 + rnd(i) * 0.4) + rnd(i + 3));
        const x = rnd(i + 7) * W + Math.sin(s.t * 3 + i) * 20;
        const y = TOP + p * (BOT - TOP + 40) - 20;
        if (i % 3) g.at(x, y, { rot: s.t * 4 + i }, () => g.rr(-8, -4, 16, 8, 2, ["#ff6b8b", GREEN, "#7cb7ff", GOLD][i % 4], null, 0));
        else g.text(signed(SPLITS[i % 6].delta), x, y, 20, { fill: GREEN, max: 80 });
      }
    });
    if (within(b, 0.5, 1.5)) g.flash(0.9 * (1 - seg(b, 0.5, 1.4)), GOLD);
    cut(g, b, 6);
    cut(g, b, 12);
  },
};

const REVEAL_LIST = [4, 5, 6, 7, 8]; // the beat each line of the list comes up

const reveal = {
  id: "reveal", beats: BEATS.reveal, blink: 0.9,
  draw(g, s) {
    const { b, T } = s;
    // one still shot, held: the only one in the video
    const push = 1 + ease.inOut(seg(b, 0, 14)) * 0.3;
    g.at(310, 500, { scale: push }, () => {
      g.at(-310, -500, {}, () => {
        table(g, s);
        plate(g, 310, 520, 1.05);
        const wob = 1 + 0.03 * Math.sin(s.t * 5);
        dough(g, 310, 520, 84, { sy: 0.8 * wob, sx: 1.15 / wob });
      });
    });
    g.mochi(RUNNER, "idle", 96, 640, 200, { alpha: 0.95 });
    if (b >= 2) g.chip(T.pizzaQ, 400, 300, { size: 30, scale: pop(b, 2, 0.4), align: "center" });
    if (b >= 3.6) g.at(30, 180, { scale: pop(b, 3.6, 0.3) }, () => {
      g.rr(0, 0, 210, 196, 12, "rgba(255,253,246,0.94)", DARK, 4);
      T.list.forEach((item, i) => {
        if (b < REVEAL_LIST[i]) return;
        const ok = i < 2;
        g.text(item, 16, 30 + i * 34, 21, { fill: DARK, align: "left", max: 104 });
        g.chip(ok ? T.ok : T.no, 196, 30 + i * 34, { size: 15, fill: ok ? GREEN : RED, color: ok ? DARK : WHITE, align: "right", scale: pop(b, REVEAL_LIST[i], 0.3) });
      });
    });
  },
};

const outro = {
  id: "outro", beats: BEATS.outro,
  draw(g, s) {
    const { b, T } = s;
    g.fill("#1b1a3a");
    g.dots("rgba(255,255,255,0.05)", 30, 3, s.t * 30);
    g.telop(T.board, 270, 196, 44, { fill: WHITE, rim: WHITE, edge: DARK });
    g.text(`${T.game}  ${b < 3.6 ? T.cat : ""}`, 270, 244, 20, { fill: "#cfd6ff", max: 460 });
    g.rr(24, 276, 492, 76, 12, "#2b2958", GOLD, 4);
    g.star(64, 314, 22, GOLD, { rot: s.t });
    g.mochi(RUNNER, b >= 3.6 ? "hurt" : "win", 120, 344, 64, {});
    g.text(T.me, 160, 314, 24, { fill: WHITE, align: "left", max: 170 });
    g.text(clock(FINAL.run), 500, 314, 26, { fill: GOLD, align: "right", max: 140 });
    g.rr(24, 364, 492, 60, 12, "#24234a", EDGE, 3);
    g.text(T.nobody, 270, 394, 19, { fill: "#9a98c8", max: 460, weight: 700 });
    if (b >= 3.6) {
      g.chip(T.mod, 270, 470, { size: 18, fill: "#7cb7ff", scale: pop(b, 3.6, 0.3), align: "center" });
      stamp(g, T.moved, 270, 548, b, 3.8, { size: 40, fill: "#ff8a3b", rot: -0.08 });
    }
  },
};

// ------------------------------------------------------------------ the sound
// A chip-tune at 200: sixteenths in the arpeggio all the way, and a stop, once, for the plate.

const RUN = { chords: ["Am", "F", "C", "G"], drums: "k.skk.sh", arp: 0.13, bass: 0.55, riff: ["0-2-34-3", "4-3-2-0-", "0-2-3-4-", "3-2-1-0-"], wave: "p25", lead: 0.24 };
const lapTone = (notes) => ({ voices: seq("p50", notes, { step: 0.06, v: 0.4 }) });
const splitCue = (at, split) => [[at, split.gold ? "star" : split.delta < 0 ? "lap" : "bad", 0.8], [at, "pon", 0.4], ...(split.gold ? [[at + 0.3, lapTone(["E6", "G6", "C7."]), 0.7]] : [])];
const ticks = (from, to, every, what = "count", v = 0.3) => Array.from({ length: Math.round((to - from) / every) }, (_, i) => [from + i * every, what, v]);
const hum = (T, at, key, v = 0.5) => [at, { say: T[key], who: "host" }, v];

const MUSIC = {
  intro: () => [...band(3, { chords: ["Am"], drums: "h.h.h.h.", arp: 0.1, bass: 0.3 }), ...shifted(band(3, { chords: ["E"], drums: "k.k.k.k.", arp: 0.12, bass: 0.4 }), 3), ...shifted(band(2, { ...RUN, riff: ["4_______"] }), 6)],
  wake: () => band(12, RUN),
  knead: () => [...band(12, { ...RUN, chords: ["Am", "Am", "F", "G"], drums: "kskskskh", riff: ["00000000", "00000000", "22222222", "33333333"], wave: "p12", lead: 0.18 }), ...shifted(band(4, { chords: ["Dm", "E"], drums: "k...s...", arp: 0.08, riff: ["4_3_2_1_"], wave: "tri", lead: 0.3 }), 12)],
  sauce: () => [...band(8, { ...RUN, chords: ["Dm", "Am", "Dm", "E"] }), ...shifted(band(4, { ...RUN, chords: ["C", "G"], riff: ["0-2-4-24", "4_______"] }), 8)],
  cheese: () => band(12, { ...RUN, chords: ["F", "G", "Em", "Am"], riff: ["2-1-0-1-", "2-3-4-3-", "2-1-0-1-", "0-0-4___"] }),
  oven: () => [
    ...band(8, { chords: ["E", "E", "Am", "E"], drums: "k...k...", arp: 0.09, bass: 0.45, riff: ["0___1___", "0___2___"], wave: "p12", lead: 0.2 }),
    ...shifted(band(4, { chords: ["Bdim", "Bdim"], drums: "khkhkhkh", arp: 0.16, bass: 0.6, riff: ["43434343"], wave: "p25", lead: 0.2 }), 8),
    ...shifted(band(8, { ...RUN, chords: ["C", "G", "Am", "F"] }), 12),
  ],
  plate: () => [...band(4, { ...RUN, drums: "kkskkksk" }), ...shifted(band(8, { chords: ["E", "E", "E", "E"], drums: "k..sk..s", arp: 0.14, bass: 0.6, riff: ["0-0-0-0-", "1-1-1-1-", "2-2-2-2-", "3-3-4-4-"], wave: "p50", lead: 0.2 }), 4)],
  record: () => band(20, { chords: ["C", "Am", "F", "G"], drums: "k.skk.sk", arp: 0.12, bass: 0.6, theme: [0, 1, 2, 3, 0], wave: "p50", lead: 0.3 }),
  reveal: () => band(14, { chords: ["Am", "Am", "Fmaj7", "Fmaj7"], drums: "........", bass: 0, arp: 0, riff: ["0_______", "________", "2_______", "________"], wave: "soft", lead: 0.22 }),
  outro: () => band(8, { chords: ["F", "G", "Am", "Am"], drums: "k.h.s.h.", arp: 0.08, bass: 0.4, riff: ["2___1___", "0___4___"], wave: "tri", lead: 0.36 }),
};

const CUES = {
  intro: (T) => [[0.2, "bighit", 0.6], [0.8, "star", 0.5], hum(T, 1.2, "c0"), [3, "count", 0.7], [4, "count", 0.7], [5, "count", 0.7], [6, "go", 0.8]],
  wake: (T) => [hum(T, 0.2, "c1"), [1, "toss", 0.8], [1, "swish", 0.9], [4, "turbo", 0.6], hum(T, 4.4, "c2"), ...ticks(4, 8, 0.5, "swish", 0.3), ...splitCue(7, SPLITS[0]), [8, "swish", 0.8], [9, "block", 0.7]],
  knead: (T) => [hum(T, 0.2, "c3"), ...ticks(0, 8, 0.5, "hit", 0.35), [8, "sticky", 0.8], hum(T, 8.4, "c4"), [10, "sticky", 0.6], ...splitCue(13, SPLITS[1]), [13.2, "turbo", 0.5]],
  sauce: (T) => [hum(T, 0.2, "c5"), ...ticks(0, 4, 0.5, "block", 0.4), [4, "error", 0.5], hum(T, 4.4, "c6"), [5, "bighit", 0.8], [6.2, "swish", 0.9], ...splitCue(9, SPLITS[2]), [9.6, "evolved", 0.4]],
  cheese: (T) => [[0.2, "candy", 0.6], hum(T, 0.4, "c7"), [4.4, "toss", 0.8], [5.4, "hit", 0.8], [5.5, "bighit", 0.7], [6, "good", 0.5], [8, "turbo", 0.6], ...splitCue(9, SPLITS[3])],
  oven: (T) => [
    hum(T, 0.2, "c8"), [0.6, "charge", 0.4], [2.4, "select", 0.6], hum(T, 4.3, "c9"), ...ticks(4, 7.2, 0.25, "select", 0.25), [7.2, "special", 0.7],
    ...ticks(8, 11, 0.25, "shake", 0.5), [8.3, "superfx", 0.6], [8.3, "bighit", 0.7], [12.3, "turbo", 0.8], hum(T, 12.4, "c10"), ...splitCue(16, SPLITS[4]),
  ],
  plate: (T) => [hum(T, 0.2, "c11"), [0.3, "turbo", 0.6], ...ticks(4, 12, 1, "count", 0.45), ...ticks(4.5, 12, 1, "tie", 0.25)],
  record: (T) => [[0.5, "bighit", 1], [0.5, "finish", 0.8], [0.6, "win", 0.7], hum(T, 2, "c12"), [1, "star", 0.5], [3, "star", 0.5], [6, "bighit", 0.6], [6.8, "lap", 0.6], [7.6, "good", 0.6], [9, "star", 0.5], [13, "star", 0.5], [15, "candy", 0.5], [17, "star", 0.5]],
  reveal: (T) => [[0.1, "shh", 0.5], [2, "huh", 0.6], ...[4, 5].map((at) => [at, "good", 0.35]), ...[6, 7, 8].map((at) => [at, "error", 0.4]), hum(T, 9, "c13", 0.55), [12.5, "pon", 0.3]],
  outro: (T) => [[0.2, "open", 0.6], [3.6, "huh", 0.5], [3.8, "bighit", 0.7], [3.8, { voices: tone("p25", 660, 220, 0.4, 0.3) }, 0.6], hum(T, 5, "c14")],
};

export const show = makeShow({
  id: "pizza-speedrun",
  host: RUNNER,
  text: TEXT,
  cast: [],
  scenes: [intro, wake, knead, sauce, cheeseScene, ovenScene, plateScene, recordScene, reveal, outro, ctaScene(10)],
  music: MUSIC,
  cues: CUES,
  bpm: BPM,
  blink: 0.25,
  bar: GREEN,
  finish: (g, s, scene) => {
    if (scene.id !== "cta") hud(g, s, scene);
  },
});
