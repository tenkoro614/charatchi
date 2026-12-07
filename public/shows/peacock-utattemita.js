// "Peacock Sings (Tried It)": an "utattemita" cover upload, played completely straight. One still illustration of
// the singer, held for the whole song with a slow zoom: a ring light, a pop filter in the corner, an audio waveform
// along the bottom, karaoke lyrics that fill in colour on the beat, and credits in the corner (vocal, mix, illust,
// MV: all Peacock). The song is Peacock's own, about Peacock's own feathers, and the "voice" is the game's sound
// effects placed on the notes of the tune: nobody sings a word. The illustration is very flattering and gets more
// sparkly at every line (the SPARKLE chip climbs from 100% to 999%), auto-tune switches ON, the self-harmony splits
// the screen into four Peacocks who admire one another, and the high note maxes the waveform out and cracks the glass
// behind the singer (taped up afterwards: "glass repaired by: Peacock"). In the credits the illustration turns out to
// be a board standing in a closet lined with futons, and the real Peacock peeks out from behind it: exactly the same,
// but sweatier. Its tempo is a ballad's: 140 BPM, almost no cuts, one picture held for 45 seconds.
//   node scripts/make-show-video.mjs peacock-utattemita ja
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, within, shaken, jolt, sweat, ctaScene, band, shifted, makeShow } from "./trip.js";
import { note, SFX } from "../sound.js";

const BPM = 140;
const BT = 60 / BPM; // one beat, in seconds
const U = 0.4; // one beat in the band's own units: makeShow plays every music part and cue voice (written at 150) at BPM
const HOST = "peacock";
const TEAL = "#7ff0de";
const PINK = "#ff9fd0";
const GOLD = "#ffd23f";
const CREAM = "#fffdf6";
const FEATURE = 105; // beats of song before the card for the game
const AT = { intro: 0, verse: 8, harmony: 40, high: 64, outro: 84 };
const AUTO = AT.verse + 6; // auto-tune goes ON
const CRACK = AT.high + 12; // the high note breaks the glass
const TAPE = AT.high + 17; // …and it is mended
const REVEAL = AT.outro + 10; // the illustration turns out to be a board in a closet
const FLOOR = 770; // the closet's floor

const TEXT = {
  ja: {
    channel: "くじゃくの うたってみた", tag: "【うたってみた】", song: "はねの うた", singer: "うた：くじゃく",
    phones: "ヘッドホン すいしょう", mirror: "かがみも すいしょう",
    credits: ["vocal：くじゃく", "mix：くじゃく", "illust：くじゃく", "MV：くじゃく"],
    sparkle: "キラキラ", auto: "オートチューン ON", gaveUp: "オートチューン：おてあげ",
    intro: "♪（ぜんそう）", outro: "♪（かんそう）", breath: "（いきつぎ）",
    verse: ["わたしの はねを ひらいたら", "せかいが まぶしく なっちゃった", "かがみよ かがみ いちばんは だれ", "こたえは しってる（わたし）"],
    harm: ["わたしと わたしと わたしで ハモる", "だれの こえ？ ぜんぶ わたし", "はねの かずだけ わたしが いる"],
    high: ["そして いちばん たかい おと", "♪ 〜〜〜〜〜〜〜〜〜！"],
    touched: "（かきたし）", image: "※イメージです（ほんにん さく）",
    parts: ["メイン", "ハモリ1", "ハモリ2", "ハモリ3"], sep: "：", me: "くじゃく", allMe: "※ぜんパート ほんにん", admire: "（みつめあう）",
    last: "ラスサビ", clip: "おとわれ ちゅうい", crack: "ピシッ", glass: "※ガラスは ほんにんが なおしました",
    thanks: "ごせいちょう\nありがとう ございました",
    roll: ["うた：くじゃく", "ハモリ：くじゃく ×3", "mix：くじゃく", "illust：くじゃく", "MV：くじゃく", "ガラス しゅうり：くじゃく", "スペシャル サンクス：わたしの はね"],
    actual: "↓ ほんにん", pant: "ハァ… ハァ…", same: "（ほぼ おなじ）", sweaty: "※あせは かきたして いません",
    ctaLine: "オートチューン いらず。むりょうで あそべる", next: "つぎ：おどってみた（4にんとも わたし）",
  },
  en: {
    channel: "Peacock Sings (Tried It)", tag: "[I TRIED SINGING]", song: "Song of My Feathers", singer: "vocals: Peacock",
    phones: "Headphones recommended", mirror: "A mirror, ALSO recommended",
    credits: ["vocal: Peacock", "mix: Peacock", "illust: Peacock", "MV: Peacock"],
    sparkle: "SPARKLE", auto: "AUTO-TUNE: ON", gaveUp: "AUTO-TUNE: GAVE UP",
    intro: "♪ (intro)", outro: "♪ (outro)", breath: "(catching breath)",
    verse: ["When I open up my FEATHERS", "the whole world gets too BRIGHT", "Mirror, mirror, who's the FAIREST", "I already know (it's ME)"],
    harm: ["Me and me and ME in harmony", "Whose voice is that? ALL mine", "There's a me for every FEATHER"],
    high: ["And NOW the highest NOTE", "♪ Aaaaaaaaaaaah—!"],
    touched: "(touched up)", image: "*Artist's impression (by the artist)",
    parts: ["LEAD", "HARMONY 1", "HARMONY 2", "HARMONY 3"], sep: ": ", me: "Peacock", allMe: "*All parts: Peacock", admire: "(mutual admiration)",
    last: "FINAL CHORUS", clip: "CLIPPING", crack: "CRACK", glass: "*Glass repaired by: Peacock",
    thanks: "Thank you\nfor listening",
    roll: ["Vocals: Peacock", "Harmony: Peacock ×3", "Mix: Peacock", "Illust: Peacock", "MV: Peacock", "Glass repair: Peacock", "Special thanks: my feathers"],
    actual: "↓ the ACTUAL singer", pant: "*pant* *pant*", same: "(basically identical)", sweaty: "*Sweat NOT touched up",
    ctaLine: "No auto-tune needed. Free to play", next: "Next: I Tried Dancing (all 4 of me)",
  },
};

// ------------------------------------------------------------------ the tune
// A line of the song is "note:eighths" marks, two bars long; "-" rests. Times below are in beats.

const melody = (str) => {
  let at = 0;
  const notes = [];
  for (const mark of str.trim().split(/\s+/)) {
    const [n, len] = mark.split(":");
    if (n !== "-") notes.push({ n, at: at / 2, len: Number(len) / 2 });
    at += Number(len);
  }
  return notes;
};
const VERSE = [
  "E5:1 E5:1 G5:2 C6:2 B5:1 A5:1 G5:3 E5:1 E5:2 -:2",
  "F5:1 F5:1 A5:2 C6:2 A5:1 G5:1 G5:3 D5:1 D5:2 -:2",
  "E5:1 G5:1 C6:2 E6:2 D6:1 C6:1 A5:3 C6:1 C6:2 -:2",
  "F5:1 A5:1 C6:2 A5:2 G5:1 F5:1 E5:2 D5:2 G5:4",
].map(melody);
const HARM = [
  "C6:1 C6:1 B5:1 C6:1 E6:2 D6:2 C6:2 A5:2 G5:2 -:2",
  "A5:1 A5:1 G5:1 A5:1 C6:2 A5:2 G5:2 F5:2 D5:2 -:2",
  "E5:1 G5:1 C6:1 E6:1 D6:2 C6:2 B5:2 C6:2 A5:4",
].map(melody);
const HIGH = melody("F5:1 G5:1 A5:1 C6:1 D6:2 E6:2 F6:2 G6:6");
const HOLD = melody("G6:16");

/** Every line of lyrics, by the beat of the whole video it starts on. */
const LYRICS = [
  ...VERSE.map((notes, i) => ({ at: AT.verse + i * 8, key: "verse", i, notes })),
  ...HARM.map((notes, i) => ({ at: AT.harmony + i * 8, key: "harm", i, notes })),
  { at: AT.high, key: "high", i: 0, notes: HIGH },
  { at: AT.high + 8, key: "high", i: 1, notes: HOLD },
];

/** How much of a line has been sung `b` beats after it began, 0…1: a step per note. */
function sung(notes, b) {
  let k = -1;
  notes.forEach((o, i) => o.at <= b && (k = i));
  if (k < 0) return 0;
  return clamp((k + seg(b, notes[k].at, notes[k].at + notes[k].len)) / notes.length);
}

/** How sparkly the illustration is (in %), and the beat it last went up. */
const SPARKLE = [[0, 100], [AT.verse + 14, 150], [AT.verse + 20, 200], [AT.verse + 26, 300], [AT.harmony + 16, 500], [CRACK, 999]];
const sparkleAt = (gb) => SPARKLE.filter(([at]) => at <= gb).at(-1);
/** The slow zoom of the one picture. */
const zoomAt = (gb) => 1 + 0.09 * clamp(gb / FEATURE);

// ------------------------------------------------------------------ props

/** A four-pointed glint, with a soft glow and no dark outline. */
function twinkle(g, x, y, r, rot = 0, fill = "#fffbe0") {
  if (r <= 0.5) return;
  g.at(x, y, { rot }, () => {
    g.c.save();
    g.c.globalAlpha *= 0.35;
    g.oval(0, 0, r * 0.7, r * 0.7, fill, null, 0);
    g.c.restore();
    const shape = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const d = i % 2 ? r * 0.22 : r;
      shape.push([Math.cos(a) * d, Math.sin(a) * d]);
    }
    g.path(shape);
    g.paint(fill, "#e0a325", 1.5);
  });
}

function feather(g, x, y, a, len, scale = 1) {
  const c = g.c;
  g.at(x, y, { rot: a, scale }, () => {
    c.beginPath();
    c.ellipse(0, -len / 2, 24, len / 2, 0, 0, Math.PI * 2);
    g.paint("#2f9e8f", INK, 3);
    g.line(0, -16, 0, -len + 34, "#1f6f66", 3);
    g.oval(0, -len + 44, 21, 28, GOLD, INK, 3);
    g.oval(0, -len + 47, 14, 20, "#1fb5a8", null, 0);
    g.oval(0, -len + 50, 8, 11, "#2a4fb8", null, 0);
  });
}

/** The pop filter on its gooseneck, and the microphone behind it. */
function popFilter(g, x, y, scale = 1) {
  const c = g.c;
  g.at(x, y, { scale }, () => {
    g.rr(36, -40, 36, 76, 16, "#aab4c2", INK, 4);
    for (const dy of [-24, -10, 4]) g.line(40, dy, 68, dy, "rgba(90,58,44,0.4)", 2.5);
    c.beginPath();
    c.moveTo(-120, 110);
    c.quadraticCurveTo(-60, 100, -38, 40);
    g.paint(null, "#2e2a33", 7);
    g.oval(0, 0, 46, 54, "rgba(30,26,40,0.5)", "#2e2a33", 7);
    c.save();
    c.beginPath();
    c.ellipse(0, 0, 44, 52, 0, 0, Math.PI * 2);
    c.clip();
    for (let i = -6; i <= 6; i++) {
      g.line(i * 9, -60, i * 9, 60, "rgba(255,255,255,0.16)", 1.5);
      g.line(-60, i * 9, 60, i * 9, "rgba(255,255,255,0.16)", 1.5);
    }
    c.restore();
    c.beginPath();
    c.ellipse(-12, -18, 16, 26, 0.4, Math.PI * 1.1, Math.PI * 1.6);
    g.paint(null, "rgba(255,255,255,0.6)", 4);
  });
}

/** A crack in the glass, `p` of the way grown. */
function crack(g, x, y, p) {
  if (p <= 0) return;
  const rings = [];
  for (let i = 0; i < 9; i++) {
    let a = (i / 9) * Math.PI * 2 + (rnd(i) - 0.5) * 0.5;
    let r = 0;
    const pts = [[x, y]];
    for (let j = 0; j < 5; j++) {
      r += (16 + rnd(i * 7 + j) * 28) * p;
      a += (rnd(i * 3 + j * 5) - 0.5) * 0.5;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    rings.push(pts);
    g.path(pts, false);
    g.paint(null, "rgba(40,30,60,0.55)", 5);
    g.path(pts, false);
    g.paint(null, "#ffffff", 2.5);
  }
  for (const j of [1, 3]) {
    for (let i = 0; i < 9; i++) g.line(...rings[i][j], ...rings[(i + 1) % 9][j], "rgba(255,255,255,0.85)", 2);
  }
  twinkle(g, x, y, 14 * p, 0.3, "#ffffff");
}

/** Two strips of tape over the crack: "repaired". */
function tape(g, x, y, scale) {
  if (scale <= 0) return;
  for (const r of [0.6, -0.5]) g.at(x, y, { rot: r, scale }, () => g.rr(-70, -13, 140, 26, 3, "#f3e2b0", INK, 3));
}

/** A hand mirror. */
function handMirror(g, x, y, rot) {
  g.at(x, y, { rot }, () => {
    g.rr(-7, 20, 14, 56, 6, "#c98f1d", INK, 3.5);
    g.oval(0, 0, 30, 36, "#cfe8ff", INK, 4);
    g.oval(0, 0, 23, 29, null, GOLD, 4);
    g.line(-10, -14, 2, -22, "rgba(255,255,255,0.9)", 4);
  });
}

// What the illustration has added to him: twinkles at his eyes, a shine, a blush (drawn in his 256 × 256 box).
const glam = (lv, t) => (g, { mid }) => {
  const c = g.c;
  const tw = 0.6 + 0.4 * Math.sin(t * 6);
  for (const side of [-1, 1]) twinkle(g, mid + side * 52, 112, (8 + Math.min(lv, 4) * 2.5) * tw, t * 0.5);
  c.save();
  c.globalAlpha = 0.5;
  c.beginPath();
  c.ellipse(mid - 40, 176, 9, 18, 0.4, 0, Math.PI * 2);
  c.fillStyle = "#ffffff";
  c.fill();
  c.restore();
  if (lv >= 2) for (const side of [-1, 1]) g.oval(mid + side * 44, 148, 14, 8, "rgba(255,120,160,0.45)", null, 0);
  if (lv >= 3) g.heart(mid + 58, 182, 9, "#ff6b8b", 0.8 + 0.2 * tw);
};

const SKIES = [["#1d1b4f", "#7a4fa0"], ["#0f3a4a", "#2fa08f"], ["#4a173a", "#c0508a"], ["#46320f", "#c0903a"]];
const LIGHTS = ["#ffd98a", "#9ff0ff", "#ffb3e0"];

/**
 * The one illustration, on the whole 540 × 960 stage: a night window behind him, the ring light, his fan of feathers,
 * him, the sparkles the artist keeps adding, and the pop filter in the corner. `variant` colours the harmony windows.
 */
function illust(g, s, gb, { variant = 0, main = true, lean = 0, mirror = false, bobAt = 0 } = {}) {
  const c = g.c;
  const lv = sparkleAt(gb)[1] / 100;
  const t = s.t;
  g.sky(...SKIES[variant]);
  for (let i = 0; i < 16; i++) {
    c.save();
    c.globalAlpha = 0.2 + 0.12 * Math.sin(t * 1.5 + i);
    const r = 10 + rnd(i + 4) * 22;
    g.oval(rnd(i * 2.3) * W, 470 + rnd(i + 9) * 140, r, r, LIGHTS[i % 3], null, 0);
    c.restore();
  }
  // the studio glass behind him: a pane with a frame and two reflections
  c.save();
  c.globalAlpha = 0.1;
  g.path([[120, 150], [220, 150], [80, 640], [-20, 640]]);
  g.paint("#ffffff", null, 0);
  g.path([[420, 150], [460, 150], [320, 640], [280, 640]]);
  g.paint("#ffffff", null, 0);
  c.restore();
  g.rr(26, 150, 488, 490, 8, null, "#2b2350", 12);
  if (main) {
    crack(g, 360, 290, seg(gb, CRACK, CRACK + 0.35));
    tape(g, 360, 290, pop(gb, TAPE, 0.35));
  }
  // the ring light
  c.save();
  c.globalAlpha = 0.2 + 0.05 * Math.sin(t * 2);
  g.oval(270, 410, 205, 205, "#fffbe6", null, 0);
  c.restore();
  g.oval(270, 410, 180, 180, null, INK, 3);
  g.oval(270, 410, 172, 172, null, "#fffbe6", 13);
  // the fan of feathers: it opens wider the sparklier he gets
  const spread = 1.1 + 0.12 * Math.min(lv, 3) / 3;
  for (let i = 0; i < 11; i++) {
    const a = lerp(-spread, spread, i / 10) + 0.03 * Math.sin(gb * Math.PI * 0.5 + i);
    feather(g, 270, 600, a, 300 + 20 * Math.cos(i * 1.7));
  }
  // him: a still picture, but he breathes a little
  const breathe = 1 + 0.012 * Math.sin((gb + bobAt) * Math.PI * 0.5);
  g.mochi(HOST, "win", 270, 662, 380, { sy: breathe, sx: 2 - breathe, rot: lean, wear: glam(lv, t + bobAt) });
  if (mirror) handMirror(g, 410, 520, -0.5 + 0.08 * Math.sin(t * 3));
  // the sparkles the artist keeps adding
  const count = 6 + Math.floor(Math.min(lv, 10) * 4);
  for (let i = 0; i < count; i++) {
    const k = Math.abs(Math.sin(t * 2.6 + i * 1.3));
    twinkle(g, 34 + rnd(i * 1.7) * (W - 68), 180 + rnd(i * 3.1 + 2) * 500, (6 + rnd(i) * 12) * (0.3 + 0.7 * k), t + i, i % 4 ? "#fffbe0" : "#ffe14d");
  }
  if (lv >= 2) {
    for (let i = 0; i < 8; i++) {
      const p = frac(t * 0.09 + rnd(i + 40));
      g.at(40 + rnd(i + 50) * (W - 80) + Math.sin(t + i) * 20, lerp(140, 700, p), { rot: t * 2 + i, alpha: 1 - p * 0.6 }, () => g.oval(0, 0, 9, 5, "#ff8fb8", null, 0));
    }
  }
  popFilter(g, 92, 600);
}

/** The illustration on the whole stage, slowly zooming in. */
function fullIllust(g, s, gb, extra = 1) {
  g.at(270, 500, { scale: zoomAt(gb) * extra }, () => g.at(-270, -500, {}, () => illust(g, s, gb)));
}

// ------------------------------------------------------------------ what lies over the whole video

const fmt = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

/** A karaoke line: white, filling in from the left as it is sung. Left of the phone's buttons (x < 440). */
const LX = 230, LMAX = 400;
function karaoke(g, str, y, size, p) {
  const c = g.c;
  const s = g.fit([str], size, LMAX);
  g.font(s);
  const w = c.measureText(str).width;
  g.telop(str, LX, y, s, { fill: "#ffffff", edge: "#2a2350", max: LMAX });
  if (p <= 0) return;
  c.save();
  c.beginPath();
  c.rect(LX - w / 2 - 14, y - s, 14 + w * p, s * 2);
  c.clip();
  g.telop(str, LX, y, s, { fill: TEAL, edge: "#123a44", max: LMAX });
  c.restore();
}

/** The face in a circle, as the corner of a player shows it. */
function face(g, x, y, r) {
  g.oval(x, y, r + 2, r + 2, "#ffe9b8", INK, 3);
  g.c.save();
  g.c.beginPath();
  g.c.arc(x, y, r, 0, Math.PI * 2);
  g.c.clip();
  g.mochi(HOST, "idle", x, y + r * 1.45, r * 2.4, {});
  g.c.restore();
}

/** How loud the waveform is at beat `gb` of the video (1 is the top of the bar). */
function loudness(gb) {
  const onset = (1 - frac(gb * 2)) ** 2;
  if (gb < AT.verse) return 0.25 + 0.12 * onset;
  if (gb < AT.harmony) return 0.45 + 0.3 * onset;
  if (gb < AT.high) return 0.55 + 0.3 * onset;
  if (gb < AT.high + 8) return lerp(0.55, 0.95, seg(gb, AT.high, AT.high + 8)) + 0.1 * onset;
  if (gb < CRACK) return 1;
  if (gb < AT.high + 16) return 2;
  if (gb < AT.outro) return 0.12;
  return lerp(0.35, 0.12, seg(gb, AT.outro, FEATURE));
}

function waveform(g, s, gb) {
  const c = g.c;
  const amp = loudness(gb);
  const over = amp > 1.5;
  const frame = Math.floor(s.t * 14);
  for (let i = 0; i < 40; i++) {
    const shape = 0.55 + 0.45 * Math.sin((Math.PI * i) / 39);
    const jit = 0.35 + 0.65 * rnd(frame * 1.7 + i * 3.1);
    const up = over ? 30 + 330 * shape * jit : Math.min(30, 30 * amp * shape * jit);
    const down = Math.min(30, over ? 30 : up);
    c.fillStyle = amp >= 0.99 ? (i % 2 ? "#ff4b4b" : "#ff7a6b") : i % 2 ? TEAL : "#b8fff2";
    c.fillRect(30 + i * 12, 748 - up, 8, up + down);
    if (amp >= 0.99 && !over) {
      c.fillStyle = "#fff3a8";
      c.fillRect(30 + i * 12, 716, 8, 4);
    }
  }
}

/** Over every scene but the card: the credits, the chips, the waveform, the time, and the lyrics. */
function finish(g, s, scene) {
  if (scene.id === "cta") return;
  const { T } = s;
  const c = g.c;
  const gb = s.t / BT;
  // the dark strip the lyrics sit on
  const shade = c.createLinearGradient(0, 700, 0, H);
  shade.addColorStop(0, "rgba(14,10,34,0)");
  shade.addColorStop(0.35, "rgba(14,10,34,0.5)");
  shade.addColorStop(1, "rgba(14,10,34,0.7)");
  c.fillStyle = shade;
  c.fillRect(0, 700, W, H - 700);
  waveform(g, s, gb);
  // the player's row: his face, and the time
  face(g, 40, 784, 13);
  g.text(`${fmt(s.t)} / ${fmt(FEATURE * BT)}`, 62, 785, 15, { fill: "rgba(255,255,255,0.9)", align: "left", weight: 700, max: 200 });
  // the lyrics: the line being sung, and the next one under it
  let now = null;
  for (const line of LYRICS) if (line.at <= gb) now = line;
  const next = LYRICS.find((line) => line.at > gb);
  if (!now) karaoke(g, T.intro, 824, 30, 0);
  else if (gb >= REVEAL + 2) karaoke(g, T.breath, 824, 30, 0);
  else if (gb >= AT.outro) karaoke(g, T.outro, 824, 30, 0);
  else karaoke(g, T[now.key][now.i], 824, 32, sung(now.notes, gb - now.at));
  if (next && next.at - gb < 9) g.text(T[next.key][next.i], LX, 860, 19, { fill: "rgba(255,255,255,0.7)", weight: 700, max: LMAX });
  // the credits in the corner: one name, four jobs
  g.rr(354, 40, 176, 100, 16, "rgba(20,16,40,0.55)", null, 0);
  T.credits.forEach((line, i) => g.text(line, 368, 58 + i * 21, 15, { fill: i === 0 ? GOLD : "#ffffff", align: "left", weight: 700, max: 152 }));
  // the chips: how sparkly the picture is, and the auto-tune
  const [at, value] = sparkleAt(gb);
  g.chip(`${T.sparkle} ${value}%`, 20, 168, { size: 18, fill: value >= 999 ? "#ff8fa3" : GOLD, scale: at === 0 ? 1 : pop(gb, at, 0.4) });
  if (gb >= AUTO) {
    const gone = gb >= CRACK;
    g.chip(gone ? T.gaveUp : T.auto, 520, 168, { size: 18, fill: gone ? "#ff8a8a" : TEAL, align: "right", scale: gone ? pop(gb, CRACK, 0.4) : pop(gb, AUTO, 0.4) });
  }
}

// ------------------------------------------------------------------ the scenes (b: beats since the scene began)

/** The title over the picture, already there on the first frame: it is the thumbnail. */
const intro = {
  id: "intro", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    const gb = s.t / BT;
    fullIllust(g, s, gb);
    g.at(0, 0, { alpha: 1 - seg(b, 7, 7.9) }, () => {
      g.chip(T.tag, W / 2, 236, { size: 26, fill: GOLD, align: "center" });
      g.telop(T.song, W / 2, 310, 72, { fill: PINK, max: 470 });
      g.chip(T.singer, W / 2, 382, { size: 22, fill: CREAM, align: "center" });
      g.chip(T.phones, W / 2, 600, { size: 20, fill: CREAM, align: "center" });
      g.chip(T.mirror, W / 2, 648, { size: 20, fill: PINK, align: "center", scale: pop(b, 3.5, 0.4) });
    });
  },
};

/** The verse: the picture, the lyrics filling in, auto-tune going ON, and the artist touching himself up. */
const verse = {
  id: "verse", beats: 32,
  draw(g, s) {
    const { b, T } = s;
    const gb = s.t / BT;
    fullIllust(g, s, gb);
    // the brush that touches up the picture, leaving sparkles behind it
    if (within(b, 19.4, 21.2)) {
      const p = ease.inOut(seg(b, 19.5, 20.8));
      for (let i = 0; i < 9; i++) {
        const q = p - i * 0.06;
        if (q > 0) twinkle(g, lerp(420, 140, q), 300 + Math.sin(q * Math.PI * 2) * 40, 12 + 6 * rnd(i), q * 4, GOLD);
      }
      const x = lerp(420, 140, p);
      const y = 300 + Math.sin(p * Math.PI * 2) * 40;
      g.at(x, y, { rot: -0.7 + p * 0.3 }, () => {
        g.rr(-7, -150, 14, 120, 6, "#c9935c", INK, 3.5);
        g.rr(-10, -34, 20, 18, 3, "#c9c9d9", INK, 3);
        g.path([[-10, -16], [10, -16], [4, 10], [0, 18], [-4, 10]]);
        g.paint(GOLD, INK, 3);
      });
    }
    if (within(b, 20.6, 27)) g.chip(T.touched, 300, 268, { size: 22, fill: CREAM, align: "center", scale: pop(b, 20.6, 0.3) });
    if (b >= 26) g.chip(T.image, W / 2, 220, { size: 19, fill: CREAM, align: "center", scale: pop(b, 26, 0.35) });
  },
};

const FULL = [0, 0, W, H];
const PANES = [[16, 196, 254, 260], [270, 196, 254, 260], [16, 456, 254, 260], [270, 456, 254, 260]];
const SMALL = 0.6;

/** One window of the self-harmony: the illustration again, cut down to `rect` and scaled by `sc` about him. */
function pane(g, s, gb, rect, sc, i, { scale = 1, lean = 0, mirror = false, label = "" } = {}) {
  if (scale <= 0) return;
  const c = g.c;
  const [x, y, w, h] = rect;
  g.at(x + w / 2, y + h / 2, { scale }, () => {
    c.save();
    c.beginPath();
    c.rect(-w / 2, -h / 2, w, h);
    c.clip();
    g.at(0, (1 - sc) * 30, { scale: sc }, () => g.at(-270, -500, {}, () => illust(g, s, gb, { variant: i, main: i === 0, lean, mirror, bobAt: i * 0.5 })));
    c.restore();
    g.rr(-w / 2, -h / 2, w, h, 0, null, "#ffffff", 6);
    g.rr(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 0, null, INK, 2);
    if (label) g.chip(label, -w / 2 + 10, h / 2 - 22, { size: 14, fill: i ? TEAL : GOLD });
  });
}

/** The self-harmony: the picture shrinks into one of four windows, and three more Peacocks pop into the others. */
const harmony = {
  id: "harmony", beats: 24,
  draw(g, s) {
    const { b, T } = s;
    const gb = s.t / BT;
    const into = ease.inOut(seg(b, 0, 1));
    const back = ease.inOut(seg(b, 22, 24));
    const k = into * (1 - back);
    g.fill("#151229");
    g.dots("rgba(127,240,222,0.12)", 40, 4, s.t * 12);
    const look = within(b, 16, 22) ? 1 : 0; // they all turn to admire each other
    const centre = [270, 456];
    const leanOf = (i) => look * (i % 2 ? -0.16 : 0.16) * ease.out(seg(b, 16, 16.6));
    const label = (i) => `${T.parts[i]}${T.sep}${T.me}`;
    for (let i = 1; i < 4; i++) {
      pane(g, s, gb, PANES[i], SMALL, i, { scale: pop(b, i * 2, 0.4) * (1 - back), lean: leanOf(i), mirror: i === 3 && b < 16, label: label(i) });
    }
    const rect = FULL.map((v, j) => lerp(v, PANES[0][j], k));
    pane(g, s, gb, rect, lerp(zoomAt(gb), SMALL, k), 0, { lean: leanOf(0), label: k > 0.9 ? label(0) : "" });
    // hearts from every window to the middle
    if (look) {
      for (let i = 0; i < 8; i++) {
        const p = frac((b - 16) * 0.5 + i / 8);
        const [px, py] = [PANES[i % 4][0] + 127, PANES[i % 4][1] + 130];
        g.heart(lerp(px, centre[0], p), lerp(py, centre[1], p) - Math.sin(p * Math.PI) * 30, 13, i % 2 ? "#ff6b8b" : PINK, (1 - p) * pop(b, 16, 0.3));
      }
    }
    if (within(b, 6, 16)) g.chip(T.allMe, centre[0], centre[1], { size: 20, fill: CREAM, align: "center", scale: pop(b, 6, 0.35) });
    if (within(b, 16, 22)) g.chip(T.admire, centre[0], centre[1], { size: 20, fill: PINK, align: "center", scale: pop(b, 16.4, 0.35) });
  },
};

/** The last chorus and the high note: the zoom pushes in, the waveform maxes out, the glass cracks, it is taped up. */
const high = {
  id: "high", beats: 20,
  draw(g, s) {
    const { b, T } = s;
    const gb = s.t / BT;
    const extra = 1 + 0.28 * ease.inOut(seg(b, 0, 12)) - 0.22 * ease.inOut(seg(b, 16, 19));
    const quake = seg(b, 8, 12) * 6 + jolt(b, 12, 34, 1.2) + (within(b, 12, 16) ? 4 : 0);
    shaken(g, quake, Math.floor(s.t * 30), () => fullIllust(g, s, gb, extra));
    const z = zoomAt(gb) * extra;
    const cx = 270 + (360 - 270) * z;
    const cy = 500 + (290 - 500) * z;
    // the glass falling out of the crack
    for (let i = 0; i < 16; i++) {
      const p = seg(b, 12 + rnd(i) * 0.3, 14.6 + rnd(i) * 0.6);
      if (p <= 0 || p >= 1) continue;
      const x = cx + (rnd(i + 3) - 0.5) * 220 * p;
      const y = cy + p * p * 520 - Math.sin(p * Math.PI) * 40;
      g.at(x, y, { rot: p * 8 + i }, () => {
        g.path([[0, -12], [9, 8], [-8, 6]]);
        g.paint("rgba(220,245,255,0.85)", "#ffffff", 2);
      });
    }
    if (b < 8) g.chip(T.last, W / 2, 222, { size: 22, fill: GOLD, align: "center", scale: pop(b, 0.2, 0.35) });
    else if (b < 16 && frac(gb * 2) < 0.6) g.chip(T.clip, W / 2, 222, { size: 22, fill: "#ff4b4b", color: "#fff", align: "center" });
    if (within(b, 12, 15.5)) g.telop(T.crack, Math.min(cx, 360), Math.max(cy + 90, 300), 68, { fill: "#ffffff", rim: "#ffffff", scale: slam(b, 12, 0.3), rot: -0.12 });
    if (b >= 17.3) g.chip(T.glass, 196, 222, { size: 18, fill: CREAM, align: "center", scale: pop(b, 17.3, 0.35) }); // beside the tape, not over it
    // a single feather comes down after it
    if (b >= 16) {
      const p = seg(b, 16, 20);
      feather(g, 150 + Math.sin(p * 9) * 40, lerp(160, 560, p), 0.6 + Math.sin(p * 7) * 0.5, 120, 0.7);
    }
    g.flash(0.85 * (1 - seg(b, 12, 12.4)) * (b >= 12 ? 1 : 0));
  },
};

/** The closet the song was really recorded in: foam on the walls, futons, one bulb. */
function closet(g, s) {
  const c = g.c;
  g.fill("#6f7f96");
  for (let y = 150; y < FLOOR + 20; y += 30) {
    for (let x = (y / 30) % 2 ? 15 : 0; x < W + 30; x += 30) g.oval(x, y, 11, 11, "#5f6e84", null, 0);
  }
  // futons hung up for the sound
  for (const [x, w, fill] of [[0, 92, "#f2b8c6"], [452, 88, "#b8d8f2"]]) {
    g.rr(x, 140, w, FLOOR - 140, 26, fill, INK, 4);
    for (let y = 190; y < FLOOR - 20; y += 70) g.oval(x + w / 2, y, 14, 14, "rgba(255,255,255,0.6)", null, 0);
  }
  c.fillStyle = "#d9c08a";
  c.fillRect(0, FLOOR, W, H - FLOOR);
  g.line(0, FLOOR, W, FLOOR, INK, 4);
  for (let x = -60; x < W; x += 120) g.line(x, FLOOR, x + 40, H, "rgba(90,58,44,0.25)", 3);
  // the bulb, swinging a little
  const a = 0.08 * Math.sin(s.t * 1.8);
  g.at(270, 0, { rot: a }, () => {
    g.line(0, 0, 0, 150, INK, 3);
    c.save();
    c.globalAlpha = 0.25;
    g.oval(0, 172, 70, 70, "#fff3c4", null, 0);
    c.restore();
    g.oval(0, 172, 20, 24, "#fff3c4", INK, 3);
  });
}

/** Thank you for listening, the credits (all one name), and then the picture is a board in a closet, and he is
 *  behind it: the same, but sweatier. */
const outro = {
  id: "outro", beats: 21,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const gb = s.t / BT;
    const r = ease.inOut(seg(b, 10, 12));
    if (r > 0) {
      closet(g, s);
      // the real one, behind the board
      const peek = ease.back(seg(b, 12, 13));
      if (b >= 12) {
        const x = lerp(230, 362, peek);
        const pant = 1 + 0.03 * Math.sin(s.t * 16);
        g.mochi(HOST, "win", x, FLOOR, 300, { rot: 0.14 * peek, sy: pant, sx: 2 - pant });
        // the sweat: drops running down him, and more flying off
        for (let i = 0; i < 6; i++) {
          const p = frac(s.t * 0.7 + i / 6);
          g.at(x - 70 + i * 28 + p * 4, 560 + rnd(i) * 70 + p * 90, { alpha: 1 - p * 0.7 }, () => {
            g.path([[0, -10], [7, 4], [0, 9], [-7, 4]]);
            g.paint("#8fd3ff", INK, 2.5);
          });
        }
        sweat(g, x + 50, 500, s.t, 1.3);
        sweat(g, x - 50, 520, s.t + 0.3, 1);
      }
      // the stand the board is on
      g.line(lerp(270, 110, r), 690, 80, FLOOR, "#8a6a4a", 8);
      g.line(lerp(270, 230, r), 690, 260, FLOOR, "#8a6a4a", 8);
    }
    const bx = lerp(270, 170, r);
    const by = lerp(500, 456, r);
    const sc = lerp(zoomAt(gb), 0.5, r);
    const fade = 1 - seg(b, 9.4, 10.4);
    g.at(bx, by, { scale: sc, rot: -0.04 * r }, () => {
      c.save();
      c.beginPath();
      c.rect(-270, -500, W, H);
      c.clip();
      g.at(-270, -500, {}, () => {
        illust(g, s, gb);
        if (fade > 0) {
          g.flash(0.5 * fade * seg(b, 0, 0.6), "#120e2a");
          g.at(0, 0, { alpha: fade }, () => {
            g.telop(T.thanks, W / 2, 262, 44, { fill: "#ffffff", rim: "#ffffff", max: 460 });
            g.rr(60, 340, 420, 330, 20, "rgba(20,16,40,0.6)", null, 0);
            // the lines arrive one a beat
            T.roll.forEach((line, i) => b >= 1 + i && g.text(line, W / 2 + 30 * (1 - ease.out(seg(b, 1 + i, 1.5 + i))), 372 + i * 44, 23, { fill: i === 6 ? GOLD : "#ffffff", weight: 700, max: 390 }));
          });
        }
      });
      c.restore();
      if (r > 0) g.rr(-270, -500, W, H, 0, null, CREAM, 14 / Math.max(sc, 0.3) * r);
    });
    if (b >= 12) {
      const x = lerp(230, 362, ease.back(seg(b, 12, 13)));
      g.chip(T.actual, x, 372, { size: 21, fill: GOLD, align: "center", scale: pop(b, 12.8, 0.35) });
      g.bubble(T.pant, Math.min(x + 10, 400), 462, { size: 20, max: 200, scale: pop(b, 15, 0.3) });
      g.telop(T.same, W / 2, 228, 42, { fill: "#ffffff", rim: "#ffffff", scale: pop(b, 14, 0.35) });
      g.chip(T.sweaty, W / 2, 290, { size: 18, fill: CREAM, align: "center", scale: pop(b, 16.5, 0.35) });
    }
  },
};

// ------------------------------------------------------------------ the sound (times in the band's units: U a beat)
// The "voice" is the game's own effects, each moved to the pitch of its note, with a little tone held under it.

const PALETTES = {
  verse: [["select", "pon", "star", "pon"], ["pon", "hoi", "pon", "star"], ["star", "select", "pat", "pon"], ["pon", "select", "hoi", "good"]],
  harm: [["star", "pon", "select"], ["pon", "star", "hoi"], ["select", "pon", "star"]],
  high: ["select", "star", "hoi", "pon"],
};

/** One sound effect, moved so that its first note is `f`. */
function effectAt(name, f, t, v = 0.75) {
  const fx = SFX[name];
  const ref = fx.find((x) => x.w !== "noise").f;
  const r = f / ref;
  return fx.map((x) => ({ ...x, f: x.f * r, f2: (x.f2 ?? x.f) * r, t: t + x.t, v: x.v * v }));
}

/** A line of the song, "sung" by sound effects. */
const sing = (notes, palette) =>
  notes.flatMap((o, i) => {
    const f = note(o.n) / 2;
    const t = o.at * U;
    const d = o.len * U;
    return [...effectAt(palette[i % palette.length], f, t), { w: "tri", f, t: t + 0.05, d: Math.max(0.06, d * 0.92 - 0.05), v: 0.42 }, { w: "p12", f, t: t + 0.05, d: Math.max(0.05, d * 0.6), v: 0.07 }];
  });

const PAD = { C: ["C4", "E4", "G4"], Am: ["A3", "C4", "E4"], F: ["F3", "A3", "C4"], G: ["G3", "B3", "D4"] };
const HARM_CHORDS = ["C", "Am", "F", "G", "C", "Am"];
/** Harmony `i` (1…3): one note of each chord, held, from beat 2i to beat 22, with a small scoop on each bar. */
function pads(i) {
  const voices = [];
  for (let bar = 0; bar < 6; bar++) {
    const from = Math.max(bar * 4, i * 2);
    const to = Math.min(bar * 4 + 4, 22);
    if (to <= from) continue;
    const f = note(PAD[HARM_CHORDS[bar]][i - 1]);
    voices.push({ w: "p12", f: f * 0.94, f2: f, t: from * U, d: 0.06, v: 0.16 });
    voices.push({ w: "tri", f, t: from * U + 0.04, d: (to - from) * U - 0.06, v: 0.15, env: "hold" });
  }
  return voices;
}

/** The high note: up from G to C with a vibrato, then held, wider and wider. */
function highNote() {
  const voices = [];
  const n = Math.round((8 * U) / 0.06);
  for (let i = 0; i < n; i++) {
    const p = i / n;
    const base = p < 0.5 ? lerp(784, 1047, p / 0.5) : 1047;
    const f = base * (1 + (p < 0.5 ? 0.012 : 0.035) * Math.sin(i * 1.3));
    voices.push({ w: "p25", f, t: i * 0.06, d: 0.066, v: 0.13, env: "hold" }, { w: "tri", f: f / 2, t: i * 0.06, d: 0.066, v: 0.3, env: "hold" });
  }
  return voices;
}
const glass = () => ["E7", "C7", "G7", "D7", "A6", "F7", "B6", "E7", "C7", "G6"].map((n, i) => ({ w: "p12", f: note(n), t: i * 0.045, d: 0.08, v: 0.12 }));
const breath = (v = 0.18) => [{ w: "noise", f: 1400, f2: 700, t: 0, d: 0.14, v }];

const MUSIC = {
  intro: () => band(8, { chords: ["C", "Am"], drums: "k.......", bass: 0.3, arp: 0.09, riff: ["4___3___", "2___1___"], wave: "soft", lead: 0.22 }),
  verse: () => band(32, { chords: ["C", "Am", "F", "G"], drums: "k.h.s.h.", bass: 0.45, arp: 0.08 }),
  harmony: () => band(24, { chords: HARM_CHORDS, drums: "k.hks.h.", bass: 0.5, arp: 0.1 }),
  high: () => [
    ...band(8, { chords: ["F", "G"], drums: "k.k.s.ss", bass: 0.5, arp: 0.1 }),
    ...shifted(band(4, { chords: ["G"], drums: "ssssssss", bass: 0.55, arp: 0.14 }), 8),
    ...shifted(band(4, { chords: ["C"], drums: "k.......", bass: 0.5, arp: 0.12 }), 12),
    ...shifted(band(4, { chords: ["Am"], drums: "........", bass: 0, arp: 0.05 }), 16),
  ],
  outro: () => [
    ...band(20, { chords: ["F", "G", "Em", "Am", "F"], drums: "k...s...", bass: 0.35, arp: 0.07, riff: ["4___2___", "3___1___", "2___0___", "2___4___", "0_______"], wave: "soft", lead: 0.2 }),
    { w: "p50", f: note("C5"), t: 20 * U, d: 0.5, v: 0.22 }, { w: "tri", f: note("C3"), t: 20 * U, d: 0.5, v: 0.5 },
  ],
};

const CUES = {
  intro: () => [[0, "diary", 0.5], [0.3, "star", 0.35], [3.5, "select", 0.4], [7.4, "open", 0.4]],
  verse: () => [
    ...VERSE.map((notes, i) => [i * 8, { voices: sing(notes, PALETTES.verse[i]) }, 0.6]),
    [6, "select", 0.45], [14, "star", 0.45], [19.5, "swish", 0.5], [20.2, "pat", 0.4], [20.5, "candy", 0.35], [26, "star", 0.45],
  ],
  harmony: () => [
    ...HARM.map((notes, i) => [i * 8, { voices: sing(notes, PALETTES.harm[i]) }, 0.55]),
    ...[1, 2, 3].flatMap((i) => [[i * 2, "pon", 0.45], [0, { voices: pads(i) }, 0.6]]),
    [16, "star", 0.4], [16.4, "pat", 0.35], [22, "swish", 0.5],
  ],
  high: () => [
    [0, { voices: sing(HIGH, PALETTES.high) }, 0.6], [0.2, "special", 0.35],
    [8, { voices: highNote() }, 0.5], [12, "bighit", 0.9], [12, "block", 0.8], [12.05, { voices: glass() }, 0.5],
    [16, { voices: breath(0.25) }, 0.5], [17, "block", 0.6], [17, "pat", 0.35], [17.3, "good", 0.3],
  ],
  outro: () => [
    [0, "diary", 0.4], ...[0, 1, 2, 3, 4, 5, 6].map((i) => [1 + i, "select", 0.22]),
    [10, "swish", 0.6], [12.2, "huh", 0.45], ...[15, 15.6, 16.2, 16.8, 17.4].map((at) => [at, { voices: breath() }, 0.6]), [19, "star", 0.4],
  ],
};

export const show = makeShow({
  id: "peacock-utattemita",
  host: HOST,
  text: TEXT,
  cast: [],
  scenes: [intro, verse, harmony, high, outro, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  blink: 0,
  finish,
  bar: TEAL,
  bpm: BPM,
});
