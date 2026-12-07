// "Mochi Planet: The Sunday Panda": a nature documentary, told the way they are told. A grave narrator (Pyramid
// Mochi, unseen, slow and deep) watches the Panda Mochi through a Sunday at home: it wakes at 11:42, hunts the last
// slice of cake, migrates three metres from futon to sofa (and rests halfway), fetches the remote with a sock on a
// stick, plays dead when a friend rings, and at dusk senses its only predator, Monday. Nobody speaks but the
// narrator, in white subtitles under a letterboxed picture, until the camera pulls back at the end and finds the
// narrator on the same sofa, where it has sat for 4,000 years.
//   node scripts/make-show-video.mjs wild-sunday ja
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop } from "./stage.js";
import { frac, hop, within, shaken, jolt, phone, ctaScene, band, shifted, tone, makeShow } from "./trip.js";

const HOST = "pyramid"; // the narrator
const BEAST = "panda";
const CALLER = "rocket";

const TEXT = {
  ja: {
    channel: "もちもち だいしぜん", series: "MOCHI PLANET", title: "にちようびの パンダもち", sun: "日よう", sunPage: "日", mon: "月",
    o1: "よあけ。とある リビングにて。",
    w1: "11時42分。パンダもちが めざめる。", w2: "14時間 ねむった。", w3: "とても つかれている。",
    card: "ずかん", cName: "なまえ", cNameV: "パンダもち", cHome: "すみか", cHomeV: "ふとん", cDiet: "たべもの", cDietV: "はい",
    h1: "かりが はじまる。", h2: "えものは さいごの ケーキ。", h3: "ケーキに みを まもる すべは ない。", h4: "かりは 4びょうで おわった。", h5: "いまは やすまねば ならない。",
    prey: "えもの", pKind: "しゅるい", pKindV: "ケーキ", pLeft: "のこり", pLeftV: "1きれ", pGuard: "ぼうぎょ", pGuardV: "なし",
    m1: "だいいどうの きせつ。", m2: "ふとんから ソファへ。3メートルの たび。", m3: "たどりつけない ものも おおい。", m4: "3時間ご。", m5: "40センチ すすんだ。", m6: "さいごは ころがる。",
    m3m: "3 m", cm40: "40 cm", lapse: "▶▶ はやおくり",
    t1: "リモコンに てが とどかない。", t2: "たちあがる ことも できる。", t3: "たちあがらない。", t4: "どうぐを つかう。ぼうと くつした。", t5: "おどろくべき ちのう。\nうごかない ためだけの。",
    cm60: "60 cm", note: "かんさつメモ", nTool: "どうぐ", nToolV: "くつしたぼう", nMoved: "いどう", nMovedV: "0 cm",
    s1: "でんわだ。おなじ なかまから。", s2: "そとへ さそわれている。", s3: "きけんを かんじると…", s4: "…しんだ ふりを する。", s5: "きけんは さった。",
    caller: "ロケットもち", invite: "そと いこう！", hello: "…もしもし？", missed: "ふざいちゃくしん",
    d1: "ゆうぐれ。", d2: "ゆいいつの てんてきの けはい。", d3: "げつようび である。", d4: "みを まもる しゅだん。めざまし 7こ。", d5: "ひとつも きかない。",
    e1: "まさに しぜんかいで もっとも\nむだの ない いきもの。", e2: "…カット。",
    narr: "ナレーター", nKind: "なまえ", nKindV: "ピラミッドもち", nLast: "さいごに うごいた", nLastV: "4000年まえ",
    talk: "きみに いわれたく\nないよ", standby: "しばらく おまちください", credit: "さつえいで パンダは 1ぴきも うごいて いません",
    ctaLine: "そだてると たまに うごきます", next: "じかい：げつようの パンダ（けっせき）",
  },
  en: {
    channel: "Mochi Planet", series: "MOCHI PLANET", title: "The Sunday Panda", sun: "SUN", sunPage: "SUN", mon: "MON",
    o1: "Dawn. Somewhere, in a living room.",
    w1: "11:42. The Panda Mochi wakes.", w2: "It has slept for fourteen hours.", w3: "It is exhausted.",
    card: "FIELD GUIDE", cName: "Name", cNameV: "Panda Mochi", cHome: "Habitat", cHomeV: "Futon", cDiet: "Diet", cDietV: "Yes",
    h1: "The hunt begins.", h2: "Its prey: the last slice of cake.", h3: "The cake has no natural defences.", h4: "The hunt took four seconds.", h5: "It must now rest.",
    prey: "PREY", pKind: "Species", pKindV: "Cake", pLeft: "Remaining", pLeftV: "1 slice", pGuard: "Defences", pGuardV: "None",
    m1: "The great migration.", m2: "From futon to sofa: three metres.", m3: "Many do not make it.", m4: "Three hours later.", m5: "It has moved forty centimetres.", m6: "In the end, it rolls.",
    m3m: "3 m", cm40: "40 cm", lapse: "▶▶ TIME-LAPSE",
    t1: "The remote is out of reach.", t2: "It could stand up.", t3: "It does not.", t4: "Tool use: a sock, on a stick.", t5: "Remarkable intelligence,\nin the service of not moving.",
    cm60: "60 cm", note: "FIELD NOTE", nTool: "Tool", nToolV: "Sock stick", nMoved: "Moved", nMovedV: "0 cm",
    s1: "A call. One of its own kind.", s2: "It is being invited outside.", s3: "Faced with danger...", s4: "...it plays dead.", s5: "The danger passes.",
    caller: "Rocket Mochi", invite: "Let's go OUT!", hello: "...Hello?", missed: "Missed call",
    d1: "Dusk.", d2: "It senses its only predator.", d3: "Monday.", d4: "Its defence: seven alarms.", d5: "None of them will work.",
    e1: "Truly, nature's most\nefficient creature.", e2: "...Cut.",
    narr: "THE NARRATOR", nKind: "Name", nKindV: "Pyramid Mochi", nLast: "Last moved", nLastV: "4,000 years ago",
    talk: "You're one\nto talk.", standby: "PLEASE STAND BY", credit: "No pandas were moved in the making of this film",
    ctaLine: "Raise one. It may even move.", next: "Next: the Monday Panda (absent)",
  },
};

// ------------------------------------------------------------------ the film: bars, a camera, the light of the day

const TOP = 110; // the picture is what lies between the bars: y 110 to 730
const BOTTOM = 730;
const MID = (TOP + BOTTOM) / 2;
const FLOOR = 610; // where the wall meets the floor
const GROUND = 644; // where a mochi on the floor stands
const SEAT = 592; // …and one on the sofa
const NIGHT = "#1d2247";

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, p) => `rgb(${rgb(a).map((v, i) => Math.round(lerp(v, rgb(b)[i], clamp(p)))).join(",")})`;

const DAY = { wall: "#efe3cc", floor: "#c79b6c", top: "#8fd0ff", low: "#e9f7ff", dark: 0 };
const LIGHT = [
  [5, { wall: "#6f6389", floor: "#57496a", top: "#39386e", low: "#b9789a", dark: 0.34 }],
  [6.6, { wall: "#f0cdb2", floor: "#c0926c", top: "#ffb38a", low: "#ffe6c0", dark: 0 }],
  [9, DAY], [16, DAY],
  [18.6, { wall: "#e2ac88", floor: "#ad7a52", top: "#ff8a5c", low: "#ffd08a", dark: 0.06 }],
  [20.4, { wall: "#6a6088", floor: "#4f4466", top: "#1d2247", low: "#3a3a6e", dark: 0.3 }],
  [24, { wall: "#6a6088", floor: "#4f4466", top: "#1d2247", low: "#3a3a6e", dark: 0.3 }],
];
/** The colours of the room at an hour of the day. */
function lightAt(hour) {
  const k = clamp(LIGHT.findLastIndex(([at]) => hour >= at), 0, LIGHT.length - 2);
  const [from, a] = LIGHT[k];
  const [to, b] = LIGHT[k + 1];
  const p = seg(hour, from, to);
  return { wall: mix(a.wall, b.wall, p), floor: mix(a.floor, b.floor, p), top: mix(a.top, b.top, p), low: mix(a.low, b.low, p), dark: lerp(a.dark, b.dark, p) };
}

/** The camera: `draw` works in the room's own coordinates, with (view.x, view.y) in the middle of the picture. */
function cam(g, view, draw) {
  g.at(W / 2, MID, { scale: view.zoom }, () => g.at(-view.x, -view.y, {}, draw));
}
const onStage = (view, x, y) => [W / 2 + (x - view.x) * view.zoom, MID + (y - view.y) * view.zoom];

/** White letters with a soft shadow: titles, subtitles, the numbers of a measurement. */
function cine(g, str, x, y, size, { alpha = 1, weight = 700, fill = "#fff", align = "center", max = W - 60 } = {}) {
  if (alpha <= 0) return;
  g.at(0, 0, { alpha: clamp(alpha) }, () => {
    g.text(str, x + 2, y + 2, size, { fill: "rgba(0,0,0,0.55)", weight, align, max });
    g.text(str, x, y, size, { fill, weight, align, max });
  });
}

/** A page of the field guide. */
function card(g, x, y, scale, title, rows, head = "#3f5d4a", w = 236) {
  if (scale <= 0) return;
  const h = 52 + rows.length * 34;
  g.at(x, y, { scale }, () => {
    g.rr(-w / 2, 0, w, h, 8, "#f6f1e6", INK, 3);
    g.rr(-w / 2, 0, w, 40, 8, head, INK, 3);
    g.text(title, 0, 21, 20, { fill: "#fff", max: w - 20 });
    rows.forEach(([k, v], i) => {
      g.text(k, 14 - w / 2, 64 + i * 34, 16, { align: "left", weight: 700, fill: "#8a7a6a", max: w * 0.42 });
      g.text(v, w / 2 - 14, 64 + i * 34, 19, { align: "right", max: w * 0.48 });
    });
  });
}

/** A measurement, as a surveyor draws one: a dashed line between two ticks, and how far. */
function measure(g, x1, x2, y, label, alpha = 1) {
  if (alpha <= 0) return;
  const c = g.c;
  g.at(0, 0, { alpha: clamp(alpha) }, () => {
    c.save();
    c.setLineDash([10, 8]);
    g.line(x1, y, x2, y, "#fff", 3);
    c.restore();
    for (const x of [x1, x2]) g.line(x, y - 10, x, y + 10, "#fff", 3);
    cine(g, label, (x1 + x2) / 2, y - 22, 22, { weight: 900 });
  });
}

// ------------------------------------------------------------------ the habitat

function windowPane(g, hour, light) {
  const c = g.c;
  c.save();
  c.beginPath();
  c.rect(480, 220, 180, 180);
  c.clip();
  const sky = c.createLinearGradient(0, 220, 0, 400);
  sky.addColorStop(0, light.top);
  sky.addColorStop(1, light.low);
  c.fillStyle = sky;
  c.fillRect(480, 220, 180, 180);
  const p = (hour - 5.6) / (19.2 - 5.6);
  if (p > 0 && p < 1) g.oval(lerp(492, 648, p), 404 - Math.sin(p * Math.PI) * 150, 22, 22, "#ffd23f", "#e0902a", 3);
  else {
    g.oval(612, 268, 20, 20, "#fff6c9", null, 0);
    for (let i = 0; i < 7; i++) g.oval(490 + rnd(i + 3) * 160, 232 + rnd(i + 11) * 120, 2.5, 2.5, "#fff", null, 0);
  }
  for (const [x, y] of [[520, 372], [590, 384]]) g.puff(x + Math.sin(hour * 9 + x) * 14, y, 20, 0.85);
  c.restore();
  g.rr(480, 220, 180, 180, 4, null, INK, 5);
  g.line(570, 220, 570, 400, INK, 4);
  g.line(480, 310, 660, 310, INK, 4);
  g.rr(470, 400, 200, 12, 4, "#fffdf6", INK, 3.5);
}

/** The living room, from the fridge on the left to the sofa on the right, in the light of `hour`. */
function room(g, hour, T, { open = false, wide = false } = {}) {
  const c = g.c;
  const light = lightAt(hour);
  c.fillStyle = light.wall;
  c.fillRect(-500, -400, 2200, FLOOR + 400);
  c.fillStyle = "rgba(90,58,44,0.06)";
  for (let x = -480; x < 1700; x += 64) c.fillRect(x, -400, 28, FLOOR + 400);
  c.fillStyle = light.floor;
  c.fillRect(-500, FLOOR, 2200, 800);
  g.line(-500, FLOOR, 1700, FLOOR, INK, 4);
  for (let i = 0; i < 14; i++) g.line(-300 + i * 150, FLOOR, -420 + i * 170, FLOOR + 400, "rgba(90,58,44,0.14)", 3);
  windowPane(g, hour, light);
  // a picture of bamboo, as some keep a picture of the sea
  g.rr(292, 252, 92, 116, 4, "#f6f1e6", INK, 4);
  for (const [x, lean] of [[318, -4], [338, 3], [360, -2]]) {
    g.line(x, 356, x + lean, 266, "#7cc58f", 7);
    g.line(x - 6, 312, x + 6 + lean, 312, "#4f9a66", 3);
  }
  // the fridge
  if (open) {
    g.rr(8, 424, 30, 214, 6, "#d5e0e6", INK, 4);
    g.rr(42, 300, 128, 342, 10, "#e6eef2", INK, 4);
    g.rr(52, 432, 108, 198, 6, "#fff6c9", INK, 3);
    for (const y of [496, 560]) g.line(52, y, 160, y, "rgba(90,58,44,0.35)", 3);
  } else {
    g.rr(42, 300, 128, 342, 10, "#e6eef2", INK, 4);
    g.line(42, 420, 170, 420, INK, 4);
    g.rr(150, 340, 8, 50, 4, "#9aa5b3", INK, 2.5);
    g.rr(150, 450, 8, 80, 4, "#9aa5b3", INK, 2.5);
  }
  // the futon: the nest
  g.rr(236, 624, 220, 30, 14, "#fffdf6", INK, 4);
  g.rr(242, 604, 62, 28, 13, "#ffd9d0", INK, 3.5);
  // a rug and a low table
  g.oval(600, 676, 130, 15, "#e9a7ad", INK, 3.5);
  for (const x of [588, 668]) g.line(x, 600, x, 652, INK, 5);
  g.rr(574, 592, 108, 12, 5, "#b9855a", INK, 4);
  // the sofa, and the calendar over it
  const right = wide ? 1120 : 1010;
  for (const x of [730, right - 30]) g.rr(x, 630, 16, 22, 4, "#5a3a2c", INK, 3);
  g.rr(716, 466, right - 716, 140, 32, "#7fae8c", INK, 4);
  g.rr(704, 576, right - 692, 58, 20, "#93c29f", INK, 4);
  g.rr(692, 536, 40, 104, 16, "#7fae8c", INK, 4);
  g.rr(right - 28, 536, 40, 104, 16, "#7fae8c", INK, 4);
  g.rr(746, 262, 84, 100, 6, "#fffdf6", INK, 4);
  g.rr(746, 262, 84, 26, 6, "#e8545f", INK, 4);
  g.text(T.sunPage, 788, 328, 34, { fill: "#e8545f", max: 70 });
}

/** The quilt the panda sleeps under, over a panda at x. */
function quilt(g, x, breath = 0) {
  g.rr(x - 20, 592 - breath * 4, 150, 54 + breath * 4, 24, "#8fb7e8", INK, 4);
  for (let i = 0; i < 4; i++) g.oval(x + 6 + i * 34, 620 - (i % 2) * 12, 6, 6, "#fff", null, 0);
}

function snore(g, s, x, y) {
  for (let i = 0; i < 3; i++) {
    const p = frac(s.t * 0.45 + i / 3);
    g.at(0, 0, { alpha: 1 - p }, () => g.text("z", x + p * 34 + i * 5, y - p * 70, 18 + i * 6, { fill: "#fff", max: 60 }));
  }
}

/** The panda lying down, its head to the left, the middle of it over x. */
function lying(g, s, x, y = GROUND, h = 156, fast = 0.6) {
  g.mochi(BEAST, "down", x + h / 2, y - h * 0.46, h, { rot: -Math.PI / 2, sx: 1 + hop(s.t * fast) * 0.04 });
}

/** The panda asleep in its futon. */
function sleeper(g, s, { stir = 0 } = {}) {
  lying(g, s, 336 + Math.sin(s.t * 40) * stir * 3, GROUND - 10, 150);
  quilt(g, 344, hop(s.t * 0.6));
  if (!stir) snore(g, s, 276, 548);
}

function crumbs(g, x, y, n = 7) {
  for (let i = 0; i < n; i++) g.oval(x + (rnd(i + 40) - 0.5) * 120, y + rnd(i + 50) * 14, 4, 3, "#f1d9a5", "#b9812a", 1.5);
}

/** The last slice of cake, standing on (x, y). */
function cake(g, x, y, scale = 1) {
  if (scale <= 0) return;
  g.at(x, y, { scale }, () => {
    g.oval(0, 0, 74, 12, "#fffdf6", INK, 3.5);
    g.path([[-56, -6], [56, -6], [56, -66], [-56, -34]]);
    g.paint("#f1d9a5", INK, 4);
    g.path([[-56, -34], [56, -66], [56, -78], [-56, -44]]);
    g.paint("#fffdf6", INK, 4);
    g.line(-52, -18, 54, -34, "#ff9bb0", 5);
    g.oval(34, -86, 13, 13, "#e8545f", INK, 3.5);
    g.line(34, -98, 38, -106, "#4f9a66", 3.5);
  });
}

/** Seen through a long lens: two round windows on the dark. */
function longLens(g, draw) {
  const c = g.c;
  c.fillStyle = "#0d0b0a";
  c.fillRect(0, TOP, W, BOTTOM - TOP);
  c.save();
  c.beginPath();
  c.arc(170, MID, 172, 0, Math.PI * 2);
  c.moveTo(370 + 172, MID);
  c.arc(370, MID, 172, 0, Math.PI * 2);
  c.clip();
  draw();
  c.restore();
  g.line(W / 2 - 16, MID, W / 2 + 16, MID, "rgba(255,255,255,0.7)", 2);
  g.line(W / 2, MID - 16, W / 2, MID + 16, "rgba(255,255,255,0.7)", 2);
}

/** A little alarm clock, standing on (x, y). */
function alarm(g, x, y, scale, { asleep = 0, time = "" } = {}) {
  if (scale <= 0) return;
  g.at(x, y, { scale, rot: asleep * 0.5 }, () => {
    for (const side of [-1, 1]) g.oval(side * 17, -50, 10, 8, asleep ? "#9aa5b3" : "#ffd23f", INK, 3);
    g.oval(0, -26, 25, 25, asleep ? "#c9ced6" : "#e8545f", INK, 3.5);
    g.oval(0, -26, 18, 18, "#fffdf6", INK, 2.5);
    g.line(0, -26, 0, -38, INK, 3);
    g.line(0, -26, 8, -22, INK, 3);
  });
  cine(g, time, x, y + 16, 17, { alpha: scale, weight: 900 });
}

// ------------------------------------------------------------------ the scenes
// A scene carries its narration (`subs`: [beat, line]) and the hour on the corner clock (`hour(b)`).

const dawn = (b) => lerp(5.2, 6.8, b / 10);

const open = {
  id: "open", beats: 10, subs: [[0.4, "o1"]], hour: dawn,
  draw(g, s) {
    const { b, T } = s;
    const view = { x: lerp(640, 420, ease.inOut(b / 10)), y: 470, zoom: 1.2 };
    cam(g, view, () => {
      room(g, dawn(b), T);
      sleeper(g, s);
    });
    g.flash(lightAt(dawn(b)).dark, NIGHT);
    const a = seg(b, 3.2, 4.4);
    g.line(120, 196, 420, 196, `rgba(255,255,255,${a.toFixed(2)})`, 2.5);
    g.line(120, 306, 420, 306, `rgba(255,255,255,${a.toFixed(2)})`, 2.5);
    cine(g, T.series, W / 2, 252, 58, { alpha: a, weight: 900, max: 440 });
    cine(g, T.title, W / 2, 346, 32, { alpha: seg(b, 5.4, 6.4), max: 440 });
  },
};

const wake = {
  id: "wake", beats: 14, subs: [[0.3, "w1"], [4.6, "w2"], [9.2, "w3"]], hour: () => 11.7,
  draw(g, s) {
    const { b, T } = s;
    const view = { x: 360, y: 520, zoom: lerp(1.25, 1.45, b / 14) };
    shaken(g, jolt(b, 9.3, 8), Math.floor(s.t * 30), () => cam(g, view, () => {
      room(g, 11.7, T);
      if (b < 4.5) sleeper(g, s, { stir: seg(b, 2.6, 4.5) });
      else if (b < 9.2) {
        // it sits up, yawns as wide as it is, and looks at the day
        const up = ease.back(seg(b, 4.5, 5.4));
        const yawn = Math.sin(seg(b, 6.2, 8.2) * Math.PI);
        g.mochi(BEAST, yawn > 0.3 ? "win" : "idle", 340, GROUND - 6, 170, { sy: lerp(0.4, 1, up) + yawn * 0.1, sx: 1 - yawn * 0.05 });
        quilt(g, 350, 0);
      } else {
        sleeper(g, s, { stir: b > 10.4 ? 0 : 0.01 });
        g.puff(250, 596, 26 * seg(b, 9.2, 9.6), 1 - seg(b, 9.4, 10.4));
        g.puff(450, 600, 22 * seg(b, 9.2, 9.6), 1 - seg(b, 9.4, 10.4));
      }
    }));
    card(g, 388, 176, within(b, 5.3, 9) ? pop(b, 5.3, 0.4) : 0, T.card, [[T.cName, T.cNameV], [T.cHome, T.cHomeV], [T.cDiet, T.cDietV]]);
  },
};

const STALK = [1, 2, 3, 4, 5]; // it moves on the beat, and freezes between

const hunt = {
  id: "hunt", beats: 18, subs: [[0.3, "h1"], [3, "h2"], [6.5, "h3"], [11.3, "h4"], [14.6, "h5"]], hour: () => 12.2,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    if (b < 6) {
      const x = 340 - 30 * STALK.reduce((sum, at) => sum + ease.out(seg(b, at, at + 0.3)), 0);
      const step = STALK.reduce((sum, at) => sum + Math.sin(seg(b, at, at + 0.3) * Math.PI), 0);
      const view = { x: x - 36, y: 540, zoom: 1.5 };
      longLens(g, () => cam(g, view, () => {
        room(g, 12.2, T);
        g.mochi(BEAST, "idle", x, GROUND - step * 10, 170, { sy: 0.8 + step * 0.08, sx: 1.12 - step * 0.06 });
      }));
      cine(g, "×8", 470, 690, 18, { alpha: 0.8 });
      return;
    }
    if (b < 10) {
      // inside the fridge: the prey, alone on its shelf
      const k = b - 6;
      c.fillStyle = "#dbeaf2";
      c.fillRect(0, TOP, W, BOTTOM - TOP);
      g.at(0, 0, { alpha: 0.5 + 0.1 * Math.sin(s.t * 5) }, () => g.oval(W / 2, 470, 230, 200, "#fff8d8", null, 0));
      for (const y of [300, 560]) {
        g.rr(-10, y, W + 20, 14, 0, "#b8ccd8", INK, 3.5);
        for (let x = 20; x < W; x += 40) g.line(x, y + 14, x, y + 26, "rgba(90,58,44,0.2)", 3);
      }
      g.rr(40, 208, 60, 92, 10, "#f2b632", INK, 4);
      g.rr(46, 196, 48, 16, 4, "#e8545f", INK, 3.5);
      g.rr(430, 232, 70, 68, 8, "#7cc58f", INK, 4);
      cake(g, W / 2 - 40, 560, lerp(1.25, 1.45, k / 4));
      // a shadow falls across it
      g.at(0, 0, { alpha: 0.5 * ease.in(seg(k, 2.6, 4)) }, () => g.oval(W / 2 - 40 + (1 - seg(k, 2.6, 4)) * 300, 480, 210, 250, "#2b2140", null, 0));
      card(g, 392, 150, pop(k, 1.1, 0.4), T.prey, [[T.pKind, T.pKindV], [T.pLeft, T.pLeftV], [T.pGuard, T.pGuardV]], "#a8482a");
      return;
    }
    const k = b - 10;
    const view = { x: 210, y: 520, zoom: 1.4 };
    const fed = k >= 0.4;
    const flop = k >= 4.6;
    shaken(g, jolt(k, 0.3, 16) + jolt(k, 4.7, 8), Math.floor(s.t * 30), () => cam(g, view, () => {
      room(g, 12.2, T, { open: true });
      if (!fed) cake(g, 108, 558, 0.5);
      const strike = ease.out(seg(k, 0, 0.3));
      if (flop) lying(g, s, 260);
      else g.mochi(BEAST, k < 0.9 ? "attack" : "win", lerp(250, 180, strike) + seg(k, 0.9, 1.6) * 50, GROUND, 170, { sy: 1 - 0.04 + 0.08 * hop(k * 2), sx: 1 + 0.04 - 0.08 * hop(k * 2), flip: k < 0.9 });
      if (fed) crumbs(g, 200, GROUND + 4);
      if (flop) g.puff(170, 606, 24 * seg(k, 4.6, 5), 1 - seg(k, 4.8, 5.8));
      if (flop && k > 5.6) snore(g, s, 200, 548);
    }));
    g.flash(0.8 * (1 - seg(k, 0.3, 0.7)) * (k >= 0.3 ? 1 : 0));
    // the stopwatch
    if (within(k, 1.1, 4.4)) {
      g.at(96, 196, { scale: pop(k, 1.1, 0.3) }, () => {
        g.rr(-70, -26, 140, 52, 10, "rgba(13,11,10,0.7)", "#fff", 2.5);
        cine(g, "00:04", 0, 2, 30, { weight: 900 });
      });
    }
  },
};

const hourOfMigration = (b) => (b < 9 ? lerp(13.2, 13.5, b / 9) : lerp(13.5, 16.8, ease.inOut(seg(b, 9, 16))) + seg(b, 16, 20) * 0.2);

const migrate = {
  id: "migrate", beats: 20, subs: [[0.3, "m1"], [3, "m2"], [6.6, "m3"], [9.3, "m4"], [12.8, "m5"], [16.3, "m6"]], hour: hourOfMigration,
  draw(g, s) {
    const { b, T } = s;
    const hour = hourOfMigration(b);
    const view = { x: 590, y: 470, zoom: lerp(0.62, 0.68, b / 20) };
    const roll = ease.inOut(seg(b, 16, 18.2));
    shaken(g, jolt(b, 7, 10) + jolt(b, 18.2, 12), Math.floor(s.t * 30), () => cam(g, view, () => {
      room(g, hour, T);
      if (b < 7) {
        const p = seg(b, 1.4, 7);
        g.mochi(BEAST, "idle", lerp(340, 520, p), GROUND - hop(b, 0) * 8 * (p > 0 && p < 1 ? 1 : 0), 170, { sy: 0.94 + 0.06 * hop(b), rot: Math.sin(b * Math.PI) * 0.05 });
        if (p > 0.3) g.at(0, 0, {}, () => { for (let i = 0; i < 3; i++) g.oval(lerp(340, 520, p) - 60 - i * 26, GROUND + 6, 5 - i, 3, "rgba(255,255,255,0.6)", null, 0); });
      } else if (b < 16) {
        // it has stopped to rest; the day has not
        const x = 520 + 40 * seg(b, 9, 15.6) + Math.sin(b * 9) * (within(b, 9, 16) ? 1.5 : 0);
        lying(g, s, x, GROUND, 160, b > 9 ? 3 : 0.6);
        g.puff(x - 90, 620, 26 * seg(b, 7, 7.4), 1 - seg(b, 7.2, 8.2));
        g.puff(x + 90, 622, 22 * seg(b, 7, 7.4), 1 - seg(b, 7.2, 8.2));
      } else {
        const x = lerp(560, 820, roll);
        const y = lerp(GROUND, SEAT, ease.in(seg(b, 17.2, 18.2))) - Math.sin(seg(b, 17.2, 18.2) * Math.PI) * 90;
        g.mochi(BEAST, "down", x, y - 60 * Math.sin(roll * Math.PI), 160, { rot: roll * Math.PI * 4 });
        g.puff(820, 560, 30 * seg(b, 18.2, 18.6), 1 - seg(b, 18.4, 19.4));
      }
    }));
    g.flash(lightAt(hour).dark, NIGHT);
    measure(g, onStage(view, 340, 0)[0], onStage(view, 820, 0)[0], onStage(view, 0, 748)[1], T.m3m, seg(b, 3, 3.6) * (1 - seg(b, 8.6, 9)));
    if (b >= 13.2) measure(g, onStage(view, 520, 0)[0], onStage(view, 560, 0)[0], onStage(view, 0, 462)[1], T.cm40, seg(b, 13.2, 13.6) * (1 - seg(b, 15.8, 16.1)));
    if (within(b, 9, 16) && frac(b) < 0.7) {
      g.rr(22, 150, 190, 40, 8, "rgba(13,11,10,0.7)", "#fff", 2.5);
      cine(g, T.lapse, 117, 171, 20, { weight: 900, max: 170 });
    }
  },
};

const tool = {
  id: "tool", beats: 16, subs: [[0.3, "t1"], [3.2, "t2"], [5.6, "t3"], [8, "t4"], [11.8, "t5"]], hour: () => 17.1,
  draw(g, s) {
    const { b, T } = s;
    const view = { x: 730, y: 510, zoom: lerp(1.1, 1.2, b / 16) };
    const reach = ease.inOut(seg(b, 7, 10.2));
    const back = ease.inOut(seg(b, 10.8, 13));
    const tip = lerp(lerp(800, 640, reach), 786, back) + Math.sin(b * 7) * 4 * reach * (1 - back);
    const tipY = lerp(lerp(540, 580, reach), 548, back) + Math.cos(b * 9) * 3 * reach * (1 - back);
    const got = b >= 10.5;
    const tv = b >= 13.4;
    shaken(g, jolt(b, 13.4, 8), Math.floor(s.t * 30), () => cam(g, view, () => {
      room(g, 17.1, T);
      // what it could do, and will not
      const ghost = seg(b, 3.3, 3.8) * (1 - seg(b, 5.5, 5.9));
      if (ghost > 0) {
        g.mochi(BEAST, "idle", 720, GROUND + 4, 170, { alpha: ghost * 0.35 });
        g.at(0, 0, { alpha: ghost }, () => g.text("?", 720, 444, 34, { fill: "#fff", max: 40 }));
      }
      g.mochi(BEAST, tv ? "win" : "down", 850, SEAT, 160, { sy: 1 + hop(s.t * 0.7) * 0.03 });
      measure(g, 640, 790, 520, T.cm60, seg(b, 0.6, 1.2) * (1 - seg(b, 6.4, 6.9)));
      // the remote, on the table or on the end of a sock
      const rx = got ? tip - 4 : 636;
      const ry = got ? tipY + 14 : 586;
      g.at(rx, ry, { rot: got ? 0.5 : 0 }, () => {
        g.rr(-20, -7, 40, 14, 4, "#2e2a33", INK, 3);
        g.oval(-10, 0, 3, 3, "#e8545f", null, 0);
        for (const x of [0, 9]) g.oval(x, 0, 2.5, 2.5, "#9aa5b3", null, 0);
      });
      if (reach > 0 && b < 13.2) {
        g.line(800, 548, tip, tipY, "#b9855a", 6);
        g.at(tip, tipY, { rot: -0.5 }, () => {
          g.rr(-26, -10, 34, 20, 8, "#fffdf6", INK, 3);
          g.rr(-26, -6, 16, 26, 8, "#fffdf6", INK, 3);
          g.line(-4, -9, -4, 9, "#e8545f", 3.5);
        });
      }
    }));
    g.flash(lightAt(17.1).dark, NIGHT);
    if (tv) g.flash(0.1 + 0.05 * Math.sin(s.t * 23), "#9fd0ff");
    card(g, 150, 170, within(b, 8.2, 13.2) ? pop(b, 8.2, 0.4) : 0, T.note, [[T.nTool, T.nToolV], [T.nMoved, T.nMovedV]]);
  },
};

const social = {
  id: "social", beats: 16, subs: [[0.3, "s1"], [3.6, "s2"], [7, "s3"], [9.6, "s4"], [13.2, "s5"]], hour: () => 18.3,
  draw(g, s) {
    const { b, T } = s;
    const view = { x: 800, y: 510, zoom: 1.18 };
    const rings = b < 9.4 && frac(b / 2) < 0.6;
    const dead = within(b, 9.5, 14.6);
    shaken(g, jolt(b, 9.5, 12), Math.floor(s.t * 30), () => cam(g, view, () => {
      room(g, 18.3, T);
      if (dead) {
        // on its back, feet in the air, very still
        g.mochi(BEAST, "hurt", 850, SEAT - 132, 160, { rot: Math.PI });
        g.puff(770, 560, 20 * seg(b, 9.5, 9.9), 1 - seg(b, 9.7, 10.7));
      } else g.mochi(BEAST, b < 0.6 ? "win" : b < 9.5 ? "hurt" : "idle", 850, SEAT, 160, { sy: 1 + hop(s.t * 0.7) * 0.03, rot: rings ? Math.sin(s.t * 50) * 0.02 : 0 });
      // its telephone, on the arm of the sofa
      g.at(735, 536, { rot: rings ? Math.sin(s.t * 70) * 0.2 : 0.1 }, () => {
        g.rr(-13, -24, 26, 46, 6, "#3a2a22", INK, 3);
        g.rr(-9, -19, 18, 32, 3, b < 13 ? "#ffe9a8" : "#59606d", null, 0);
      });
      if (rings) for (const side of [-1, 1]) g.line(735 + side * 26, 510, 735 + side * 36, 500, "#fff", 3.5);
    }));
    g.flash(lightAt(18.3).dark, NIGHT);
    g.flash(0.08 + 0.04 * Math.sin(s.t * 23), "#9fd0ff");
    // who is calling
    const shown = b < 14.4 ? pop(b, 0.8, 0.4) : 1 - seg(b, 14.4, 14.8);
    const over = b >= 13;
    phone(g, 150, 380, { scale: 0.82 * shown, rot: rings ? Math.sin(s.t * 60) * 0.05 : 0, name: T.caller, screen: over ? "#59606d" : "#ffe1c4" }, () => {
      if (over) {
        g.text(T.missed, 0, 0, 20, { fill: "#fff", max: 146 });
        return;
      }
      g.mochi(CALLER, b < 11.4 ? "win" : "hurt", 0, 96, 170, b < 11.4 ? { sy: 0.96 + 0.08 * hop(b), sx: 1.04 - 0.08 * hop(b) } : {});
      const line = b < 3.4 ? "" : b < 11.4 ? T.invite : T.hello;
      if (line) {
        g.rr(-74, 80, 148, 40, 12, "#fffdf8", INK, 3);
        g.text(line, 0, 101, 20, { max: 134 });
      }
    });
  },
};

const ALARMS = [9.3, 10.05, 10.8, 11.55, 12.3, 13.05, 13.8];
const dusk = (b) => lerp(19, 20.4, b / 20);

const monday = {
  id: "monday", beats: 20, subs: [[0.3, "d1"], [2.2, "d2"], [5.4, "d3"], [9, "d4"], [15.4, "d5"]], hour: dusk,
  draw(g, s) {
    const { b, T } = s;
    const view = { x: 810, y: 450, zoom: lerp(1, 1.1, b / 20) };
    const looms = ease.inOut(seg(b, 2.2, 5.2));
    const afraid = within(b, 5.2, 9);
    const asleep = b >= 16;
    shaken(g, jolt(b, 5.2, 18) + (afraid ? 1.5 : 0), Math.floor(s.t * 30), () => cam(g, view, () => {
      room(g, dusk(b), T);
      // the shadow of tomorrow's page climbs the wall
      if (looms > 0) {
        g.at(788, 362, { scale: lerp(0.2, 1, looms), alpha: 0.5 * looms * (1 - seg(b, 8.6, 9.4)) }, () => {
          g.rr(-190, -250, 380, 470, 14, "#2b2140", null, 0);
          g.rr(-190, -250, 380, 96, 14, "#1a1330", null, 0);
          g.text(T.mon, 0, -30, 190, { fill: "#1a1330", max: 340 });
        });
      }
      const x = 850 + (afraid ? Math.sin(s.t * 70) * 3 : 0);
      if (asleep) {
        g.mochi(BEAST, "down", 850, SEAT, 160, { sy: 1 + hop(s.t * 0.6) * 0.04 });
        if (b > 16.6) snore(g, s, 830, 520);
      } else g.mochi(BEAST, afraid ? "hurt" : within(b, 9, 14.4) ? "attack" : "idle", x, SEAT - ALARMS.reduce((sum, at) => sum + Math.sin(seg(b, at, at + 0.3) * Math.PI), 0) * 8, 160, {});
      g.puff(770, 560, 20 * seg(b, 16, 16.4), 1 - seg(b, 16.2, 17.2));
    }));
    g.flash(lightAt(dusk(b)).dark, NIGHT);
    if (afraid) g.flash(0.16 * (1 - seg(b, 5.2, 9)) + 0.5 * (1 - seg(b, 5.2, 5.6)), "#2b2140");
    ALARMS.forEach((at, i) => alarm(g, 54 + i * 72, 196, pop(b, at, 0.3), { asleep: ease.out(seg(b, 15.4 + i * 0.1, 15.8 + i * 0.1)), time: `6:${String(i * 5).padStart(2, "0")}` }));
  },
};

const CUT = 19.5; // "...Cut." and the picture goes

/** What a broadcast shows when it has nothing to show. */
function testCard(g, s, k) {
  const { T } = s;
  const c = g.c;
  c.fillStyle = "#1c1a1f";
  c.fillRect(0, TOP, W, BOTTOM - TOP);
  ["#f4f4f4", "#ffe14d", "#7fe0e0", "#7cc58f", "#e58fd0", "#e8545f", "#5a78d8"].forEach((fill, i) => {
    c.fillStyle = fill;
    c.fillRect((i * W) / 7, TOP, W / 7 + 1, 290);
  });
  g.oval(W / 2, 560, 96, 96, "#2b2830", "#f4f4f4", 4);
  g.mochi(HOST, "idle", W / 2, 632, 130, {});
  cobweb(g, W / 2 - 34, 520, 0.7);
  cine(g, T.standby, W / 2, 448, 30, { weight: 900, alpha: frac(k / 2) < 0.75 ? 1 : 0.4 });
  cine(g, T.credit, W / 2, 696, 17, { max: 500 });
}

function cobweb(g, x, y, scale = 1, side = 1) {
  g.at(x, y, { sx: scale * side, sy: scale }, () => {
    for (const [dx, dy] of [[-70, -10], [-56, -50], [-18, -72]]) g.line(0, 0, dx, dy, "rgba(255,255,255,0.8)", 2);
    for (const r of [26, 48]) {
      g.c.beginPath();
      g.c.arc(0, 0, r, Math.PI * 1.03, Math.PI * 1.44);
      g.paint(null, "rgba(255,255,255,0.8)", 2);
    }
  });
}

const ending = {
  id: "ending", beats: 26, subs: [[0.5, "e1", 7], [17, "e2", CUT]], hour: (b) => (b < CUT ? 21 : null),
  draw(g, s) {
    const { b, T } = s;
    if (b >= CUT) {
      testCard(g, s, b - CUT);
      g.flash(1 - seg(b, CUT, CUT + 0.4));
      return;
    }
    const back = ease.inOut(seg(b, 6, 9));
    const view = { x: lerp(790, 905, back), y: lerp(520, 480, back), zoom: lerp(1.7, 1.0, back) };
    const awake = b >= 12;
    cam(g, view, () => {
      room(g, 21, T, { wide: true });
      g.mochi(BEAST, awake ? "idle" : "down", 840, SEAT, 160, { sy: 1 + hop(s.t * 0.6) * (awake ? 0.01 : 0.04) });
      if (!awake) snore(g, s, 820, 520);
      // the narrator: here all along, and for some time before that
      g.mochi(HOST, "idle", 1040, SEAT, 170, {});
      for (let i = 0; i < 16; i++) g.oval(985 + rnd(i + 7) * 110, 440 + rnd(i + 19) * 140, 3, 2, "rgba(255,255,255,0.55)", null, 0);
      cobweb(g, 1082, 452, 1, -1);
      cobweb(g, 1012, 462, 0.5);
      g.line(972, 640, 972, 548, INK, 5);
      g.rr(960, 508, 24, 44, 10, "#aab4c2", INK, 3.5);
      g.oval(972, 644, 26, 7, "#59606d", INK, 3.5);
    });
    g.flash(lightAt(21).dark, NIGHT);
    card(g, 384, 116, within(b, 9.3, 17) ? pop(b, 9.3, 0.4) : 0, T.narr, [[T.nKind, T.nKindV], [T.nLast, T.nLastV]], "#8a6a2a", 290);
    // the one thing the panda says all day
    const [px, py] = onStage(view, 840, SEAT - 176);
    g.bubble(T.talk, px, py, { size: 26, scale: within(b, 12.8, CUT) ? pop(b, 12.8, 0.3) : 0, max: 260, side: -1.2 });
    if (within(b, 14.6, 17)) g.text("…", onStage(view, 1040, 0)[0], onStage(view, 0, SEAT - 196)[1], 40, { fill: "#fff", max: 80 });
  },
};

// ------------------------------------------------------------------ over every scene: the bars, the clock, the words

function finish(g, s, scene) {
  if (scene.id === "cta") return;
  g.letterbox(TOP, H - BOTTOM);
  const hour = scene.hour?.(s.b);
  if (hour != null) {
    const minutes = Math.floor(hour * 60 + 0.5);
    cine(g, `${s.T.sun} ${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`, W - 22, 66, 22, { align: "right", weight: 900, max: 200 });
    g.mochi(HOST, "idle", W - 34, BOTTOM - 8, 38, { alpha: 0.5 }); // the channel's mark, in the corner of the picture
  }
  const subs = scene.subs ?? [];
  const k = subs.findLastIndex(([at]) => s.b >= at);
  if (k < 0) return;
  const [at, key, until = Infinity] = subs[k];
  // the words keep to the left of where the phone's like and comment buttons sit over the picture
  if (s.b < until) cine(g, s.T[key], 236, 798, 27, { alpha: seg(s.b, at, at + 0.35), max: 420 });
}

// ------------------------------------------------------------------ the sound

const strings = (beats, chords, riff, extra = {}) => band(beats, { chords, drums: "........", bass: 0.32, arp: 0.045, riff, wave: "soft", lead: 0.42, ...extra });

const MUSIC = {
  open: () => strings(10, ["C", "Am", "F"], ["0___2___", "1___3___", "2___4___"]),
  wake: () => [
    ...strings(9, ["C", "F", "C"], ["0_______", "2___1___", "0___2___"]),
    ...shifted(strings(5, ["Am", "F"], ["2___1___", "0_______"], { bass: 0.25 }), 9),
  ],
  hunt: () => [
    ...band(6, { chords: ["Dm", "Am"], drums: "k.......", bass: 0.45, arp: 0, riff: ["0_-_0_-_", "0_-_1_-_"], wave: "tri", lead: 0.45, octave: 0 }),
    ...shifted(band(4, { chords: ["Am"], drums: "k.k.k.kk", bass: 0.5, arp: 0.1, riff: ["0_1_2_3_"], wave: "p25", lead: 0.22 }), 6),
    ...shifted(strings(8, ["F", "C"], ["2___0___", "1___0___"]), 10),
  ],
  migrate: () => [
    ...band(9, { chords: ["C", "G", "Am"], drums: "k...k...", bass: 0.5, arp: 0.1, riff: ["0_2_4___", "0_2_3___", "4_3_2___"], wave: "soft", lead: 0.5 }),
    ...shifted(band(7, { chords: ["F", "G"], drums: "hhhhhhhh", bass: 0.3, arp: 0.14 }), 9),
    ...shifted(band(4, { chords: ["C"], drums: "k.s.k.sk", arp: 0.1, riff: ["01234321"] }), 16),
  ],
  tool: () => band(16, { chords: ["Am", "Dm", "Am", "E"], drums: "..h...h.", bass: 0.35, arp: 0.06, riff: ["0-2-1-2-", "0-2-3-2-", "4-3-2-1-", "0___2___"], wave: "tri", lead: 0.36 }),
  social: () => [
    ...band(9.4, { chords: ["Dm", "A7"], drums: "k.k.k.k.", bass: 0.45, arp: 0.1, riff: ["0-0-2-2-", "0-0-3-3-"], wave: "p25", lead: 0.2 }),
    ...shifted(band(3.4, { chords: ["Am"], drums: "........", bass: 0.2, arp: 0.03 }), 9.6),
    ...shifted(strings(3, ["C"], ["0___2___"]), 13),
  ],
  monday: () => [
    ...band(5, { chords: ["Cm", "Ab"], drums: "........", bass: 0.5, arp: 0.04, riff: ["0_______", "0_______"], wave: "tri", lead: 0.45, octave: 0 }),
    ...shifted(band(4, { chords: ["Cm"], drums: "k.k.k.k.", bass: 0.55, arp: 0.1, riff: ["0-0-1-0-"], wave: "p25", lead: 0.22 }), 5.2),
    ...shifted(band(6.2, { chords: ["F", "G"], drums: "..h...h.", bass: 0.35, arp: 0.08 }), 9.2),
    ...shifted(strings(4.5, ["C", "Am"], ["4___2___", "0_______"], { bass: 0.25 }), 15.5),
  ],
  // it swells, as these things do, and stops dead when the camera finds the narrator
  ending: () => band(6, { chords: ["C", "F"], drums: "k...s...", bass: 0.55, arp: 0.13, riff: ["0_2_4_3_", "2_3_4_4_"], wave: "p50", lead: 0.3 }),
};

const chirp = (at, volume = 0.5) => [at, { voices: [0, 0.09].map((t) => ({ w: "p12", f: 2600, f2: 3400, t, d: 0.06, v: 0.3 })) }, volume];
const cricket = (at) => [at, { voices: [0, 0.07, 0.14].map((t) => ({ w: "p12", f: 4300, t, d: 0.035, v: 0.22 })) }, 0.5];
const ring = (at) => [at, { voices: [0, 0.07, 0.14, 0.21].map((t) => ({ w: "p50", f: 1320, t, d: 0.05, v: 0.4 })) }, 0.7];
const drone = (len, from = 70, to = 55) => ({ voices: tone("tri", from, to, len, 0.7) });

const NOISES = {
  open: () => [chirp(0.6), chirp(2.2, 0.4), chirp(4.8), chirp(7.4, 0.4), [3.3, "open", 0.4]],
  wake: () => [[4.5, "toss", 0.4], [6.3, { voices: tone("soft", 300, 520, 0.7, 0.4, { env: "soft" }) }, 0.7], [5.3, "select", 0.5], [9.2, "pon", 0.7], [9.3, "cloud", 0.4]],
  hunt: () => [
    ...STALK.map((at) => [at, "count", 0.35]), [6, "open", 0.6], [7.1, "select", 0.5], [8.6, drone(0.6, 90, 60), 0.6],
    [10, "swish", 0.9], [10.3, "bighit", 0.8], [10.4, "munch", 0.9], [10.7, "munch", 0.7], [11.1, "select", 0.5], [12, "yum", 0.5], [14.6, "pon", 0.7],
  ],
  migrate: () => [
    [3, "select", 0.5], [7, "pon", 0.8], [7.1, "cloud", 0.4], [9, "turbo", 0.5], [13.2, "select", 0.6], [16, "toss", 0.6], [17.2, "hoi", 0.6], [18.2, "pon", 0.8], [18.2, "bighit", 0.4],
  ],
  tool: () => [[0.6, "select", 0.5], [3.4, "open", 0.4], [5.6, "error", 0.4], [7, "toss", 0.5], [8.2, "select", 0.5], [10.5, "pat", 0.6], [13, "pon", 0.5], [13.4, "good", 0.6]],
  social: () => [ring(0.6), ring(2.6), ring(4.6), ring(6.6), ring(8.6), [3.5, "hello", 0.5], [9.5, "bighit", 0.7], [9.6, "ko", 0.4], [11.4, "huh", 0.5], [13, "error", 0.4], [14.6, "pon", 0.5]],
  monday: () => [
    [2.2, drone(1.4), 0.7], [5.2, "bighit", 0.9], [5.2, drone(1.2, 60, 45), 0.9], [5.3, "shake", 0.6],
    ...ALARMS.map((at) => [at, "select", 0.6]), [15.4, "bad", 0.6], [16, "pon", 0.6], [17, "night", 0.4],
  ],
  ending: () => [
    [6, { voices: tone("p25", 900, 180, 0.3, 0.4) }, 0.7], [9.3, "select", 0.5], cricket(10.4), cricket(11.4), [12, "open", 0.4],
    cricket(14.8), cricket(15.8), [CUT, "error", 0.5], [CUT + 0.2, { voices: tone("p50", 1000, 1000, 2.2, 0.1, { env: "hold" }) }, 0.5],
  ],
};

/** A scene's noises, with the narrator humming every one of its subtitles: slowly when the line is short. */
const CUES = Object.fromEntries([open, wake, hunt, migrate, tool, social, monday, ending].map((scene) => [scene.id, (T) => [
  ...NOISES[scene.id](T),
  ...scene.subs.map(([at, key]) => [at, { say: T[key], who: "narrator", slow: [...T[key]].length <= 22 }, 0.75]),
  ...(scene.id === "ending" ? [[12.8, { say: T.talk, who: "beast" }, 0.9]] : []),
]]));

export const show = makeShow({
  id: "wild-sunday",
  host: HOST,
  text: TEXT,
  cast: [BEAST, CALLER],
  scenes: [open, wake, hunt, migrate, tool, social, monday, ending, ctaScene(10)],
  music: MUSIC,
  cues: CUES,
  voices: { beast: 392 },
  blink: 0.25,
  finish,
  bar: "#7fae8c",
});
