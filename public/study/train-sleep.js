// "Disco Mochi's Sleep Class: why does a train make you sleepy?" A lesson for the Study tab, made like an episode of
// Mochi TV (public/shows/): every frame is a pure function of the time. It answers the question the episode
// "train-watching" leaves open (Cuckoo Mochi, the child of that day, waits three hours at the crossing with Koala Mochi
// for the 10:42 local of the Mochi Line, and when they finally ride one it is asleep before the doors close); the
// fence they waited at is a spot on the map (public/map/spots.js). Disco Mochi teaches, whose parties end at 20:00
// sharp so that everyone gets enough sleep; in class the one who sleeps for science is Koala, its best pupil, and
// Cuckoo, awake this time, holds the stopwatch.
// Five things, one a scene, each with a board at the bottom that gives the word and one line of what it means, and
// each checked against its source before it was written (the comment above the topic in topics.js names them):
//   the "clickety-clack" is the wheels crossing the little gap where two rails meet, and standard rails are one
//   length (25 m in Japan), so the beat is even (Traffic News, 2018) ·
//   slow rocking gets you to sleep sooner: on a bed that swung once every 4 seconds (0.25 Hz), all twelve adults of
//   a Swiss experiment fell asleep sooner than on the same bed kept still (Bayer et al., Current Biology 2011) ·
//   the sleeping brain's slow waves fall in step with the rocking, and sleep gets deeper (the same paper, and
//   Perrault et al., Current Biology 2019) ·
//   the sway is felt deep in the ear: mice whose inner-ear balance organs do not work get nothing from being rocked
//   (Kompotis et al., Current Biology 2019) ·
//   a train rocks slowly too: a Tokyo university counted the sleeping passengers, and the trains with the most
//   sleepers swayed mostly slowly and gently (Kimura et al., Journal of Environment and Engineering 2010). That a
//   train is "one big cradle" is what this suggests, not something measured, so the lesson says "maybe".
// It ends on the main points again, as a list, over the scene's last picture (the toy train set laid out on the floor
// at home, Koala asleep beside the track), and sends the class to the exam (public/study/topics.js asks about
// exactly these things). Everything is drawn with the pen. Tempo: 100 BPM, 84 beats (50.4 s).
import { W, INK, lerp, seg, ease, pop, slam } from "../shows/stage.js";
import { hop, bob, frac, shaken, jolt, band, shifted, makeShow } from "../shows/trip.js";
import { note } from "../sound.js";

const BPM = 100;
const HOST = "dj";
const SLEEPER = "koala";
const TIMER = "cuckoo";
const TAU = Math.PI * 2;
const PAPER = "#fffdf6";
const SOFT = "#a07c68";
const MINT = "#9ee3c6"; // the local of the Mochi Line, the colour it has in the episode
const LEAF = "#3fae8c";
const CREAM = "#fff6dc";
const STEEL = "#a9b4c2";
const WOOD = "#c79a6b";
const BUTTER = "#eccb92"; // the toy train set's rails: wood, as in the episode, never another colour
const NIGHT = "#3b3a78";
const PINK = "#ff8fa3";
const RED = "#e23d3d";
const GOLD = "#ffd23f";
const DOTS = ["#3fae8c", "#4a9be8", "#9a6be0", "#ff8fa3"];
const mod = (a, n) => ((a % n) + n) % n;

const TEXT = {
  ja: {
    channel: "ディスコもちの おやすみ教室",
    hook: "電車で\nねむく なる わけ", hookNews: "ゆれる ベッドだと\nみんな はやく ねむった！",
    series: "1ぷんで わかる！", title: "電車で\nねむく なる わけ", titleRead: "でんしゃで ねむく なるのは なぜ？", sub: "ガタン ゴトン… ぐう。", hello: "きょうの ビートは\nガタン ゴトン！",
    r1: "ガタン ゴトンは つなぎめの おと", t1: "レールの つなぎめ", l1: "しゃりんが つなぎめの すきまを こえる おと。\nレールの ながさが おなじ だから リズムも おなじ",
    gatan: "ガタン", goton: "ゴトン", len: "にほんの レールは ふつう 25メートル", gap: "すきま",
    r2: "ゆっくり ゆれると はやく ねむれる", t2: "ゆれる ベッド", l2: "スイスの じっけん。4びょうで 1おうふく ゆれる\nベッドだと、おとな 12人 みんな はやく ねむった",
    still: "ゆれない ひ", rock: "ゆれる ひ", four: "4びょうで 1おうふく", faster: "ゆれる ほうが はやい！",
    r3: "のうの なみが ゆれに そろう", t3: "脳波（のうは）", l3: "ねむると のうに ゆっくりの なみが でる。\nゆれが その なみを そろえて、ぐっすり ねむれる",
    sway: "ゆれ", brain: "のう", awake: "おきて いる", asleep: "ねむって いる", sync: "ゆれと ぴったり！",
    r4: "ゆれを かんじるのは みみの おく", t4: "耳（みみ）の おく", l4: "みみの おくに うごきを かんじる ところが ある。\nそこから のうへ「ゆれてるよ」と しらせる",
    feel: "ゆれを かんじる ところ", mice: "マウスの じっけんで わかった",
    r5: "でんしゃの ゆれも ゆっくり", t5: "でんしゃの ゆれ", l5: "東京（とうきょう）の だいがくの しらべ。\nねて いる 人が おおい でんしゃは ゆれが ゆっくり",
    next: "つぎは きなこ。\nきなこ です。", count: "ねて いる 人を かぞえた", doors: "ドアが しまる まえに ねた", cradle: "でんしゃは おおきな ゆりかご…かも",
    recap: "きょうの まとめ",
    keys: ["ガタン ゴトンは つなぎめの おと", "ゆっくり ゆれると はやく ねむれる", "のうの なみが ゆれに そろう", "ゆれは みみの おくで かんじる"],
    bye: "つぎの きょくで\nねよう。", exam: "テストへ！",
  },
  en: {
    channel: "Disco Mochi's Sleep Class",
    hook: "Why Trains Make\nYou Sleepy", hookNews: "On a rocking bed, everyone\nfell asleep sooner!",
    series: "In one minute!", title: "Why Trains Make\nYou Sleepy", titleRead: "Why do we nod off on a train?", sub: "Clickety-clack... zzz.", hello: "Today's beat:\nclickety-clack!",
    r1: "Clickety-clack is the sound of rail joints", t1: "Rail joints", l1: "The wheels hit a tiny gap where two rails meet.\nThe rails are all one length, so the beat stays even",
    gatan: "CLICKETY", goton: "CLACK", len: "In Japan a standard rail is 25 m", gap: "gap",
    r2: "Slow rocking gets you to sleep sooner", t2: "The rocking bed", l2: "A test in Switzerland: on a bed swinging once every\n4 seconds, all 12 grown-ups fell asleep sooner",
    still: "Bed kept still", rock: "Bed rocking", four: "One swing: 4 seconds", faster: "Rocking wins!",
    r3: "Brain waves fall in step with the rocking", t3: "Brain waves", l3: "A sleeping brain makes slow waves. Rocking lines\nthem up, and sleep gets deeper",
    sway: "Sway", brain: "Brain", awake: "Awake", asleep: "Asleep", sync: "In step with the rocking!",
    r4: "You feel the rocking deep inside your ears", t4: "The inner ear", l4: "Deep in each ear is a part that feels movement.\nIt tells your brain: we are rocking",
    feel: "This part feels the sway", mice: "Found in a study with mice",
    r5: "A train rocks you slowly too", t5: "A train's sway", l5: "A university in Tokyo checked: the trains with the\nmost sleepers swayed slowly and gently",
    next: "Next stop: Kinako.\nThis is Kinako.", count: "They counted the sleepers", doors: "Asleep before the doors closed", cradle: "A train: one big cradle... maybe",
    recap: "Today's points",
    keys: ["Clickety-clack = rail joints", "Slow rocking, sooner asleep", "Brain waves fall in step", "Your inner ear feels the sway"],
    bye: "After the next song,\nbedtime.", exam: "Exam time!",
  },
};

// ------------------------------------------------------------------ props

/** The board at the bottom of every scene: the point in a line, the word, and what it means. */
function board(g, s, n) {
  const { b, T } = s;
  g.rr(-10, 700, W + 20, 280, 0, "#dff3ea", INK, 4);
  g.at(0, lerp(300, 0, ease.out(seg(b, 0.2, 1))), {}, () => {
    g.rr(22, 676, W - 44, 232, 28, PAPER, INK, 5);
    g.text(T[`r${n}`], W / 2, 712, 22, { fill: SOFT, weight: 800, max: W - 90 });
    g.telop(T[`t${n}`], W / 2, 768, 54, { fill: LEAF, scale: pop(b, 1, 0.5), max: W - 120 });
    if (b >= 2.6) g.text(T[`l${n}`], W / 2, 854, 23, { max: W - 84, weight: 800, leading: 1.42 });
  });
}

/** The wall of the classroom behind a scene. */
function wall(g, s, a, dot) {
  g.fill(a);
  g.dots(dot, 44, 6, s.t * 10);
}

/** Closed eyes for Koala Mochi, drawn over its own in its 256 × 256 box (the "idle" drawing). */
function shut(g) {
  for (const x of [98, 164]) {
    g.oval(x, 111, 11.5, 10.5, "#fcf6ef", null, 0);
    g.c.beginPath();
    g.c.arc(x, 105, 9, Math.PI * 0.14, Math.PI * 0.86);
    g.paint(null, INK, 4.5);
  }
}

/** Koala Mochi asleep on its feet at (x, y), `h` tall, breathing slowly. */
function sleeper(g, x, y, h, t, opts = {}) {
  g.mochi(SLEEPER, "idle", x, y, h, { sy: 1 + 0.025 * Math.sin(t * 2.2), ...opts, wear: [shut] });
}

/** The z z z of somebody asleep, rising from (x, y). */
function zzz(g, x, y, t, k = 1) {
  for (let i = 0; i < 3; i++) {
    const p = frac(t * 0.5 + i / 3);
    g.text("z", x + p * 30 * k, y - p * 64 * k, (15 + p * 19) * k, { fill: `rgba(90,58,44,${(0.9 * (1 - p)).toFixed(3)})`, max: 60 });
  }
}

/**
 * One car of the mint-green local of the Mochi Line, side on: 196 long, its wheels standing on y, its middle at cx.
 * `nose` is the end the driver sits at (1 the right, -1 the left, 0 for a car in the middle of a train).
 */
function car(g, cx, y, { nose = 0, panto = false } = {}) {
  g.at(cx, y, { sx: nose < 0 ? -1 : 1 }, () => {
    if (panto) {
      g.path([[-34, -112], [-12, -134], [10, -112]], false);
      g.paint(null, INK, 3.5);
      g.line(-30, -136, 8, -136, INK, 4.5);
    }
    for (const x of [-56, 56]) g.rr(x - 30, -24, 60, 10, 4, "#8e99a8", INK, 3);
    for (const x of [-70, -42, 42, 70]) g.oval(x, -11, 11, 11, "#6b7684", INK, 3.5);
    g.rr(-98, -112, 196, 92, 20, MINT, INK, 4);
    g.c.fillStyle = CREAM;
    g.c.fillRect(-96, -54, 192, 11);
    for (const x of [-82, -36]) g.rr(x, -98, 38, 34, 7, "#e6f6ff", INK, 3);
    g.rr(10, -100, 24, 76, 4, "#b9ecd9", INK, 3);
    g.rr(42, -98, 40, 34, 7, "#e6f6ff", INK, 3);
    if (nose) g.oval(88, -34, 5, 5, "#fff3a8", INK, 2.5);
  });
}

/** A wheel seen close: its tyre on (x, y + r), `turn` how far round it has gone. */
function wheel(g, x, y, r, turn) {
  g.oval(x, y, r, r, "#6b7684", INK, 5);
  g.oval(x, y, r * 0.72, r * 0.72, "#c9d2dd", INK, 3.5);
  for (let i = 0; i < 4; i++) g.line(x, y, x + Math.cos(turn + (i * TAU) / 4) * r * 0.66, y + Math.sin(turn + (i * TAU) / 4) * r * 0.66, INK, 3.5);
  g.oval(x, y, r * 0.2, r * 0.2, "#6b7684", INK, 3);
}

/** A bed to nap on: the top of its mattress is 10 above y. */
function bed(g, x, y) {
  g.rr(x - 60, y - 10, 120, 20, 9, PAPER, INK, 4);
  g.rr(x - 64, y + 8, 128, 12, 5, WOOD, INK, 4);
}

/** A brain, about 130 wide, its middle at (x, y). */
function brain(g, x, y, k = 1) {
  const lobes = [[-36, 8, 27], [-12, -14, 31], [24, -10, 30], [40, 12, 23], [4, 16, 29]];
  g.at(x, y, { scale: k }, () => {
    for (const [dx, dy, r] of lobes) g.oval(dx, dy, r, r * 0.86, "#ffc2d1", INK, 8);
    for (const [dx, dy, r] of lobes) g.oval(dx, dy, r, r * 0.86, "#ffc2d1", null, 0);
    g.c.beginPath();
    g.c.moveTo(-46, 10);
    g.c.bezierCurveTo(-30, -6, -18, 22, -2, 6);
    g.c.bezierCurveTo(10, -6, 24, 18, 44, 8);
    g.paint(null, "#e8788f", 3.5);
    for (const [dx, dy, from] of [[-16, -22, 0.1], [24, -18, 0.9]]) {
      g.c.beginPath();
      g.c.arc(dx, dy, 11, Math.PI * from, Math.PI * (from + 0.9));
      g.paint(null, "#e8788f", 3.5);
    }
  });
}

/** A glint of light off a mirror ball: a star of four points, `r` long. */
function glint(g, x, y, r) {
  g.path([[0, -r], [r * 0.28, -r * 0.28], [r, 0], [r * 0.28, r * 0.28], [0, r], [-r * 0.28, r * 0.28], [-r, 0], [-r * 0.28, -r * 0.28]].map(([dx, dy]) => [x + dx, y + dy]));
  g.paint(GOLD, INK, 2.5);
}

/** A laboratory mouse, about 60 long, sitting on (x, y). */
function mouse(g, x, y, k) {
  if (k <= 0) return;
  g.at(x, y, { scale: k }, () => {
    g.c.beginPath();
    g.c.moveTo(-26, -8);
    g.c.bezierCurveTo(-52, -6, -50, -34, -36, -30);
    g.paint(null, INK, 3.5);
    g.oval(-4, -16, 26, 17, PAPER, INK, 4);
    for (const dx of [10, 24]) g.oval(dx, -34, 9, 9, "#ffc2d1", INK, 3.5);
    g.oval(18, -18, 15, 13, PAPER, INK, 4);
    g.oval(20, -20, 2.4, 2.4, INK, null, 0);
    g.oval(33, -15, 3, 3, PINK, INK, 2);
  });
}

// ------------------------------------------------------------------ the scenes

const title = {
  id: "title", beats: 8, chips: false,
  draw(g, s) {
    const { b, T, t } = s;
    shaken(g, jolt(b, 2, 10) + jolt(b, 3.5, 8), Math.floor(t * 30), () => {
      g.rays(W / 2, 560, { turn: t * 0.3, a: "#e2f6ec", b: "#c9eedd" });
      g.dots("rgba(255,255,255,0.4)", 44, 5, t * 20);
      g.chip(T.series, W / 2, 150, { size: 26, fill: "#fff3c4", scale: pop(b, 0.6, 0.4), align: "center" });
      g.text(T.titleRead, W / 2, 208, 25, { fill: INK, weight: 900, max: W - 60 });
      g.telop(T.title, W / 2, 306, 60, { scale: slam(b, 2), max: W - 70 });
      g.telop(T.sub, W / 2, 404, 38, { fill: "#fff", scale: slam(b, 3.5), max: W - 80 });
      // the 10:42 comes in from the right, and is gone again
      g.line(-10, 588, W + 10, 588, INK, 5);
      const x = lerp(900, 200, ease.out(seg(b, 3.6, 5.4)));
      car(g, x, 586, { nose: -1 });
      car(g, x + 202, 586, { panto: true });
      sleeper(g, 440, lerp(1200, 930, ease.back(seg(b, 4.4, 5.4))), 150, t);
      if (b >= 5.4) zzz(g, 480, 790, t, 1.2);
      g.mochi(HOST, "win", 210, lerp(1300, 936, ease.back(seg(b, 3.4, 4.4))), 230, { ...bob(b, 0, 0.08) });
      g.bubble(T.hello, 210, 700, { size: 28, scale: pop(b, 5, 0.5), max: 300 });
    });
  },
};

const SPEED = 320; // how far the track goes by, in pixels a beat
const JOINT = 2; // beats from one joint to the next
const AXLES = [350, 190]; // the two wheels of the bogie: the front one meets a joint first, the other half a beat later

const joints = {
  id: "beat", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    const c = g.c;
    wall(g, s, "#e6f6ee", "rgba(63,174,140,0.14)");
    // close to the wheels of the local, which is going to the right
    const [px, py, pw, ph] = [24, 138, 492, 392];
    g.rr(px, py, pw, ph, 26, "#d6efff", INK, 5);
    c.save();
    c.beginPath();
    c.roundRect(px, py, pw, ph, 26);
    c.clip();
    g.streaks(5, { count: 7, color: "rgba(255,255,255,0.9)", len: 150, shift: (40 - b) * SPEED, top: 350, bottom: 450 });
    c.fillStyle = "#d9cdbb";
    c.fillRect(px, 484, pw, 60);
    for (let i = 0; i < 8; i++) g.rr(px + mod(i * 80 - b * SPEED, 640) - 60, 474, 44, 18, 4, WOOD, INK, 3);
    // the rails: one from each joint to the next, with a gap between them
    const first = Math.floor(b / JOINT) - 2;
    for (let k = first; k < first + 5; k++) g.rr(AXLES[0] + (k * JOINT - b) * SPEED + 6, 460, JOINT * SPEED - 12, 15, 4, STEEL, INK, 3.5);
    // the car above them, with the two of them at its windows
    g.rr(px - 20, py - 20, pw + 40, 216, 0, MINT, INK, 4);
    c.fillStyle = CREAM;
    c.fillRect(px, 284, pw, 14);
    for (const [x, who] of [[64, SLEEPER], [306, TIMER]]) {
      g.rr(x, 162, 170, 100, 14, "#eaf7ff", INK, 4);
      c.save();
      c.beginPath();
      c.roundRect(x, 162, 170, 100, 14);
      c.clip();
      if (who === SLEEPER) sleeper(g, x + 85, 336, 170, t, { rot: 0.06 * Math.sin(b * Math.PI) });
      else g.mochi(who, "idle", x + 85, 336, 170, {});
      c.restore();
      g.rr(x, 162, 170, 100, 14, null, INK, 4);
    }
    for (const [x, w] of [[56, 104], [406, 84]]) g.rr(x, 334, w, 32, 6, "#7d8794", INK, 4);
    g.rr(246, 334, 48, 56, 6, "#8e99a8", INK, 4);
    g.rr(150, 384, 240, 22, 8, "#8e99a8", INK, 4);
    // each wheel bumps as it crosses, and says so
    const age = (i) => mod(b - i * 0.5, JOINT); // beats since wheel i last crossed a joint
    AXLES.forEach((x, i) => wheel(g, x, 416 - 7 * (1 - seg(age(i), 0, 0.4)) ** 2, 44, (b * SPEED) / 44));
    AXLES.forEach((x, i) => {
      const k = age(i);
      if (b < i * 0.5) return;
      if (k < 0.4) for (let n = 0; n < 5; n++) {
        const a = Math.PI * (1.12 + n * 0.19);
        const r = 16 + k * 70;
        g.line(x + Math.cos(a) * r, 462 + Math.sin(a) * r, x + Math.cos(a) * (r + 14), 462 + Math.sin(a) * (r + 14), GOLD, 5);
      }
      if (k < 1.1) g.telop(i ? T.goton : T.gatan, x + (i ? -8 : 8), (i ? 344 : 306) - k * 14, 40, { scale: pop(k, 0, 0.3), alpha: 1 - seg(k, 0.75, 1.1), rot: i ? -0.07 : 0.07, max: 210 });
    });
    c.restore();
    g.rr(px, py, pw, ph, 26, null, INK, 5);
    // under the picture: one rail, and how long it is
    g.mochi(HOST, "idle", 92, 668, 124, bob(b, 0, 0.07));
    const k = pop(b, 6.5, 0.4);
    if (k > 0) {
      g.chip(T.len, 338, 572, { size: 19, align: "center", fill: "#fff3c4", scale: k });
      for (const [x, w] of [[176, 30], [214, 250], [472, 30]]) g.rr(x, 608, w, 13, 3, STEEL, INK, 3.5);
      for (const x of [210, 468]) {
        g.path([[x - 8, 642], [x, 628], [x + 8, 642]]);
        g.paint(RED, INK, 2.5);
        g.text(T.gap, x, 656, 15, { fill: RED, max: 70 });
      }
    }
    board(g, s, 1);
  },
};

const SWING = 4; // seconds: the bed of the experiment went over and back once in four (0.25 Hz)
const NOD = [6, 12]; // the beat at which Koala is asleep: on the bed that rocks, and on the one kept still

const rocking = {
  id: "rock", beats: 16,
  draw(g, s) {
    const { b, T, t } = s;
    const c = g.c;
    wall(g, s, "#eef0ff", "rgba(91,99,184,0.12)");
    c.fillStyle = "#dcdcf5";
    c.fillRect(0, 612, W, 90);
    g.line(0, 612, W, 612, INK, 4);
    const secs = (b * 60) / BPM;
    const a = 0.11 * Math.sin((secs / SWING) * TAU);
    const napper = (x, y, at) => {
      if (b >= at) {
        sleeper(g, x, y, 116, t);
        zzz(g, x + 36, y - 104, t);
      } else g.mochi(SLEEPER, "idle", x, y, 116, bob(b, 0, 0.03));
    };
    // the nap on the bed that is kept still…
    g.chip(T.still, 128, 262, { size: 21, align: "center", fill: PAPER, scale: pop(b, 0.4, 0.4) });
    for (const x of [74, 182]) g.line(x, 482, x, 612, INK, 6);
    bed(g, 128, 468);
    napper(128, 458, NOD[1]);
    // …and the nap on the same bed, rocking: over and back once every four seconds
    g.chip(T.rock, 392, 146, { size: 21, align: "center", fill: PAPER, scale: pop(b, 0.8, 0.4) });
    g.line(282, 612, 298, 178, INK, 8);
    g.line(502, 612, 486, 178, INK, 8);
    g.line(286, 178, 498, 178, INK, 9);
    g.at(392, 178, { rot: a }, () => {
      for (const d of [-1, 1]) g.line(d * 46, 0, d * 56, 284, INK, 3.5);
      bed(g, 0, 292);
      napper(0, 282, NOD[0]);
    });
    const tick = Math.floor(secs) % SWING;
    for (let i = 0; i < SWING; i++) g.oval(356 + i * 24, 546, 8, 8, i <= tick ? GOLD : PAPER, INK, 3);
    g.chip(T.four, 392, 582, { size: 19, align: "center", fill: PAPER, scale: pop(b, 2, 0.3) });
    // Cuckoo Mochi times both naps
    g.mochi(TIMER, "idle", 212, 668, 108, bob(b, 0.5, 0.03));
    g.rr(249, 604, 10, 10, 2, GOLD, INK, 3);
    g.oval(254, 632, 20, 20, PAPER, INK, 4);
    g.line(254, 632, 254 + Math.cos((secs / SWING) * TAU - Math.PI / 2) * 14, 632 + Math.sin((secs / SWING) * TAU - Math.PI / 2) * 14, RED, 3.5);
    if (b >= 12.8) g.chip(T.faster, 150, 200, { size: 20, align: "center", fill: "#fff3c4", scale: pop(b, 12.8, 0.3) });
    board(g, s, 2);
  },
};

const DOZE = 5; // the beat at which the brain on the screen falls asleep
const STEP = 8.6; // …and the one at which its waves are in step with the rocking

const waves = {
  id: "waves", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    const c = g.c;
    wall(g, s, "#f1eaff", "rgba(154,107,224,0.13)");
    // one of the 80 mirror balls
    g.line(446, 0, 446, 150, INK, 3.5);
    g.oval(446, 180, 32, 32, "#dfe6f2", INK, 4);
    for (const ry of [32, 14]) {
      c.beginPath();
      c.ellipse(446, 180, ry, 32, 0, 0, TAU);
      g.paint(null, "rgba(90,58,44,0.3)", 2);
    }
    g.line(414, 180, 478, 180, "rgba(90,58,44,0.3)", 2);
    for (let i = 0; i < 4; i++) glint(g, 446 + Math.cos(t * 1.1 + i * 1.6) * 58, 180 + Math.sin(t * 1.1 + i * 1.6) * 46, 9 + 3 * Math.sin(t * 5 + i));
    // the screen: the rocking above, the brain below, on the same line of time (the newest at the right)
    const [sx, sy, sw, sh] = [36, 236, 468, 216];
    g.rr(sx, sy, sw, sh, 22, NIGHT, INK, 5);
    g.line(sx + 14, sy + sh / 2, sx + sw - 14, sy + sh / 2, "rgba(255,255,255,0.14)", 2);
    g.text(T.sway, sx + 46, 292, 19, { fill: MINT, max: 66 });
    g.text(T.brain, sx + 46, 396, 19, { fill: "#ffc2d1", max: 66 });
    const [x0, x1, wide] = [sx + 88, sx + sw - 20, 58]; // `wide` pixels a beat
    const when = (x) => b - (x1 - x) / wide;
    const rockAt = (at) => 292 - 24 * Math.sin((at / 4) * TAU);
    const brainAt = (at) => {
      const deep = ease.inOut(seg(at, DOZE, DOZE + 2));
      return 396 - 30 * deep * Math.sin((at / 4) * TAU) + (1 - deep) * (7 * Math.sin(at * 23) + 5 * Math.sin(at * 37 + 1)) + deep * 3 * Math.sin(at * 19);
    };
    for (const [curve, colour] of [[rockAt, MINT], [brainAt, "#ffc2d1"]]) {
      c.beginPath();
      for (let x = x0; x <= x1; x += 3) c.lineTo(x, curve(when(x)));
      g.paint(null, colour, 5);
    }
    // once asleep, the two go up and down together
    for (let at = DOZE + 2; at <= b; at += 2) {
      const x = x1 - (b - at) * wide;
      if (x < x0) continue;
      c.save();
      c.setLineDash([6, 7]);
      g.line(x, rockAt(at), x, brainAt(at), GOLD, 3.5);
      c.restore();
      for (const y of [rockAt(at), brainAt(at)]) g.oval(x, y, 6, 6, GOLD, INK, 2.5);
    }
    g.chip(b < DOZE ? T.awake : T.asleep, sx + 4, sy - 28, { size: 19, fill: b < DOZE ? "#fff3c4" : "#cfd5ff", scale: b < DOZE ? pop(b, 0.5, 0.3) : pop(b, DOZE, 0.3) });
    // Koala Mochi, wired to the screen and rocked; Disco Mochi at the deck
    const kx = 112 + 16 * Math.sin((b / 4) * TAU);
    c.beginPath();
    c.moveTo(kx, 530);
    c.bezierCurveTo(kx, 486, 70, 500, 70, 452);
    g.paint(null, INK, 3);
    if (b >= DOZE) sleeper(g, kx, 668, 146, t, { rot: 0.05 * Math.sin((b / 4) * TAU) });
    else g.mochi(SLEEPER, "idle", kx, 668, 146, { rot: 0.05 * Math.sin((b / 4) * TAU) });
    g.oval(kx, 530, 8, 5, PAPER, INK, 2.5);
    if (b >= DOZE) zzz(g, kx + 52, 548, t);
    g.mochi(HOST, b >= STEP ? "win" : "idle", 424, 652, 150, { ...bob(b, 0, 0.07), flip: true });
    g.rr(330, 622, 188, 50, 10, "#4b4a8a", INK, 4);
    for (const x of [374, 474]) {
      g.oval(x, 646, 30, 12, "#2b2a4a", INK, 3);
      g.line(x, 646, x + Math.cos(t * 3) * 26, 646 + Math.sin(t * 3) * 10, "rgba(255,255,255,0.5)", 2);
      g.oval(x, 646, 8, 3.5, GOLD, null, 0);
    }
    if (b >= STEP) g.chip(T.sync, W / 2, 486, { size: 21, align: "center", fill: "#fff3c4", scale: pop(b, STEP, 0.3) });
    board(g, s, 3);
  },
};

const FELT = 3; // the part that feels the sway lights up
const TOLD = 4.5; // …and tells the brain

const ear = {
  id: "ear", beats: 12,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    wall(g, s, "#fff3e6", "rgba(242,153,74,0.13)");
    const told = b >= TOLD;
    // the ear, cut open, rocked over and back: the outside of it, the way in, and what lies deep inside
    g.at(12 * Math.sin((b / 4) * TAU), 0, {}, () => {
      g.oval(124, 372, 82, 124, "#ffd9c2", INK, 5);
      g.oval(138, 378, 46, 80, "#ffc4a8", INK, 4);
      g.rr(150, 380, 168, 30, 15, "#ffe9dc", INK, 4);
      g.oval(160, 395, 13, 15, "#9a6a52", null, 0);
      g.line(312, 378, 312, 412, INK, 6);
      // the three loops and the little chamber under them are what feels movement; the snail beside them hears
      const glow = b >= FELT ? 0.5 + 0.5 * Math.sin(b * TAU) : 0;
      const lit = b >= FELT ? `rgb(${Math.round(lerp(185, 255, glow))},${Math.round(lerp(156, 214, glow))},${Math.round(lerp(240, 96, glow))})` : "#b99cf0";
      for (const [x, y, rx, ry, rot] of [[352, 318, 27, 40, -0.5], [396, 300, 23, 40, 0.12], [432, 334, 38, 21, 0.25]]) {
        for (const [colour, lw] of [[INK, 15], [lit, 8]]) {
          c.beginPath();
          c.ellipse(x, y, rx, ry, rot, 0, TAU);
          g.paint(null, colour, lw);
        }
      }
      g.oval(388, 376, 36, 28, lit, INK, 4);
      g.oval(436, 424, 34, 30, "#8fd3ff", INK, 4);
      g.oval(441, 426, 20, 18, "#bfe6ff", INK, 3.5);
      g.oval(445, 428, 8, 7, "#8fd3ff", INK, 3);
      if (b >= FELT) for (let i = 0; i < 2; i++) {
        const p = frac(b * 0.5 + i / 2);
        c.save();
        c.globalAlpha *= 1 - p;
        g.oval(388, 350, 60 + p * 50, 70 + p * 50, null, GOLD, 4);
        c.restore();
      }
    });
    // the news goes up to the brain
    brain(g, 420, 176, 1 + (told ? 0.05 * hop(b * 2) : 0));
    if (told) for (let i = 0; i < 4; i++) {
      const p = frac(b * 0.8 + i / 4);
      g.oval(lerp(392, 416, p), lerp(262, 222, p), 6, 6, GOLD, INK, 2.5);
    }
    g.chip(T.brain, 322, 172, { size: 20, align: "right", fill: PAPER, scale: pop(b, TOLD, 0.3) });
    if (b >= FELT) {
      g.line(380, 474, 388, 410, INK, 3.5);
      g.chip(T.feel, 300, 492, { size: 20, align: "center", fill: "#fff3c4", scale: pop(b, FELT, 0.3) });
    }
    mouse(g, 92, 606, pop(b, 9, 0.4));
    if (b >= 9) g.chip(T.mice, 170, 638, { size: 18, align: "center", fill: PAPER, scale: pop(b, 9.3, 0.3) });
    g.mochi(HOST, told ? "win" : "idle", 462, 668, 128, { ...bob(b, 0, 0.05), flip: true });
    board(g, s, 4);
  },
};

const CALLED = [1.5, 6]; // Cuckoo Mochi announces the next station: [from, to]
const DOORS = 6.6; // the label says when Koala Mochi fell asleep (it is asleep from the first frame of the ride)

const ride = {
  id: "train", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    const c = g.c;
    const lean = Math.sin(b * Math.PI); // the car goes over and back once every two beats
    g.fill(CREAM);
    g.at(lean * 6, 0, {}, () => {
      c.fillStyle = "#e3f4ec";
      c.fillRect(-20, 120, W + 40, 500);
      g.line(-20, 120, W + 20, 120, INK, 4);
      g.line(-20, 150, W + 20, 150, INK, 5);
      for (const x of [90, 210, 330, 450]) {
        const a = -lean * 0.22;
        const [ex, ey] = [x + Math.sin(a) * 44, 150 + Math.cos(a) * 44];
        g.line(x, 150, ex, ey, INK, 4);
        g.oval(ex + Math.sin(a) * 12, ey + Math.cos(a) * 12, 11, 12, PAPER, INK, 4);
      }
      // the window, and the town going by
      g.rr(50, 204, 440, 186, 18, "#bfe6ff", INK, 4);
      c.save();
      c.beginPath();
      c.roundRect(50, 204, 440, 186, 18);
      c.clip();
      g.oval(420, 250, 22, 22, "#fff3a8", null, 0);
      for (let i = 0; i < 4; i++) g.oval(mod(i * 230 - b * 90, 920) - 180, 396, 140, 64, "#9dd98a", null, 0);
      for (let i = 0; i < 3; i++) g.line(mod(i * 310 - b * 420, 930) - 100, 204, mod(i * 310 - b * 420, 930) - 100, 390, "#8e99a8", 7);
      c.restore();
      g.rr(50, 204, 440, 186, 18, null, INK, 4);
      g.line(270, 204, 270, 390, INK, 4);
      // the long seat
      g.rr(28, 408, 484, 90, 22, "#6cc39b", INK, 4);
      g.rr(18, 484, 504, 50, 18, "#59b36b", INK, 4);
      g.rr(30, 534, 480, 62, 0, "#cfd8e2", INK, 4);
      c.fillStyle = "#d8cfc4";
      c.fillRect(-20, 596, W + 40, 110);
      g.line(-20, 596, W + 20, 596, INK, 4);
      sleeper(g, 150, 500, 140, t, { rot: 0.07 * lean });
      zzz(g, 200, 372, t, 1.1);
      g.mochi(TIMER, "idle", 408, 606, 150, { flip: true, rot: 0.015 * lean });
    });
    g.bubble(T.next, 408, 446, { size: 21, scale: pop(b, CALLED[0], 0.4) * (1 - seg(b, CALLED[1], CALLED[1] + 0.4)), max: 200 });
    if (b >= DOORS) g.chip(T.doors, 190, 240, { size: 19, align: "center", fill: "#ffd9e2", scale: pop(b, DOORS, 0.3) });
    if (b >= 3 && b < 9) g.chip(T.count, W / 2, 638, { size: 20, align: "center", fill: PAPER, scale: pop(b, 3, 0.3) });
    if (b >= 9) g.chip(T.cradle, W / 2, 638, { size: 20, align: "center", fill: "#fff3c4", scale: pop(b, 9, 0.3) });
    board(g, s, 5);
  },
};

const recap = {
  id: "recap", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    const c = g.c;
    g.fill("#e6f6ee");
    g.dots("rgba(63,174,140,0.16)", 44, 6, t * 14);
    g.telop(T.recap, W / 2, 168, 54, { fill: PINK, scale: slam(b, 0.2, 0.4) });
    g.line(80, 250, 80, lerp(250, 490, ease.out(seg(b, 0.4, 4.4))), INK, 6);
    T.keys.forEach((key, i) => {
      const k = pop(b, 0.8 + i * 0.9, 0.45);
      const y = 250 + i * 80;
      if (k <= 0) return;
      g.oval(80, y, 22 * k, 22 * k, DOTS[i], INK, 4);
      g.text(String(i + 1), 80, y + 1, 22 * k, { fill: "#fff", max: 30 });
      g.at(114, y, { scale: k }, () => {
        g.rr(0, -30, 400, 60, 18, PAPER, INK, 4);
        g.text(key, 200, 2, 25, { max: 370, weight: 800 });
      });
    });
    // the day's last picture: the toy train set on the floor at home, its little train going round, and Koala Mochi
    // asleep beside the track
    const laid = ease.out(seg(b, 1, 3));
    if (laid > 0) {
      const [cx, cy, rx, ry] = [286, 922, 150, 26];
      for (const [colour, lw] of [[INK, 17], [BUTTER, 10]]) {
        c.beginPath();
        c.ellipse(cx, cy, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + TAU * laid);
        g.paint(null, colour, lw);
      }
      if (laid >= 1) {
        const a = t * 1.3;
        const far = Math.sin(a) < 0;
        const toy = () => g.at(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, { scale: 0.86 + 0.14 * Math.sin(a), sx: (Math.sin(a) > 0 ? -1 : 1) * (0.86 + 0.14 * Math.sin(a)) }, () => {
          for (const x of [-12, 12]) g.oval(x, -5, 5, 5, "#6b7684", INK, 2.5);
          g.rr(-22, -30, 44, 24, 7, MINT, INK, 3);
          g.rr(4, -26, 12, 10, 3, "#e6f6ff", INK, 2);
        });
        if (far) toy();
        if (!far) toy();
      }
      sleeper(g, 480, 934, 104, t);
      zzz(g, 500, 836, t, 0.9);
    }
    g.mochi(HOST, "win", 120, lerp(1200, 930, ease.back(seg(b, 5, 6))), 200, { ...bob(b, 0, 0.08) });
    g.bubble(T.bye, 120, 722, { size: 26, scale: pop(b, 6, 0.4) * (1 - seg(b, 8.2, 8.6)), max: 250, side: 1 });
    g.burst(392, 674, 108, { scale: pop(b, 8.6, 0.5), rot: 0.1 + Math.sin(b * Math.PI) * 0.04, fill: "#ff5a6e" });
    g.telop(T.exam, 392, 674, 50, { fill: "#fff", scale: pop(b, 8.6, 0.5), rot: 0.1, max: 166 });
  },
};

// ------------------------------------------------------------------ sound

// One song under the whole lesson, its own: Disco Mochi's set, in A major at 100 BPM. A kick on every beat with a hat
// between, a bass that jumps the octave as a disco bass does, the chords going up (A, C sharp minor, D, E7), and a
// soft lead that swings up and down within each bar like something being rocked. And since the last track is always
// a lullaby remix, the last bars are a music box: no drums, half the notes, ending on a held A. The wheels' ga-tan,
// go-ton is not in the band: it is a noise of the two scenes with a train in them (CLACK, below).
const A_MAJOR = ["A3", "B3", "C#4", "D4", "E4", "F#4", "G#4", "A4", "B4", "C#5", "D5", "E5", "F#5", "G#5", "A5"];
const SET = ["A", ["C#4", "E4", "G#4"], "D", "E7"];
const LULLABY = 12; // beats, at least
const score = (beats) => {
  const set = Math.max(0, Math.floor((beats - LULLABY) / 4) * 4);
  const rest = beats - set;
  const at = (rest - 1) * 0.4; // the last beat, in the band's own seconds
  return [
    ...band(set, {
      chords: SET, drums: "khkhkhkhkhkhkhkc", bass: 0.3, bassStyle: "octave", arp: 0.06, arpStyle: "strum",
      scale: A_MAJOR, melody: ["9_b_9_7_", "8_b_8_6_", "a_c_a_9_", "8___b___", "9_b_e_b_", "d_b_9_8_", "a_9_8_a_", "8_6_8___"], wave: "soft", lead: 0.3,
    }),
    ...shifted([
      ...band(rest - 1, {
        chords: ["A", "D", "E7", "A"], drums: "........", bass: 0.26, bassStyle: "root", arp: 0.07, arpStyle: "pluck",
        scale: A_MAJOR, melody: ["9___b___", "a___c___", "b___8___", "9_______"], wave: "tri", lead: 0.26,
      }),
      ...["A2", "E4", "A4", "C#5"].map((name, i) => ({ w: i ? "soft" : "tri", f: note(name), t: at + i * 0.03, d: 0.9, v: i ? 0.16 : 0.3, env: "soft" })),
    ], set),
  ];
};

// A wheel over a joint, and the next wheel after it: half a beat apart, as in the picture.
const CLACK = {
  voices: [0, 0.2].flatMap((t, i) => [
    { w: "tri", f: i ? 150 : 190, f2: i ? 70 : 90, t, d: 0.08, v: 0.7 },
    { w: "noise", f: i ? 1400 : 1800, f2: 450, t, d: 0.04, v: 0.3 },
  ]),
};
const said = (line) => ({ say: line, who: "host", slow: true });
const CUES = {
  title: (T) => [[0.4, "swish", 0.4], [2, "bighit", 0.6], [3.5, "bighit", 0.5], [4, CLACK, 0.5], [5, "hello", 0.4], [5.2, said(T.hello), 0.6]],
  beat: (T) => [[1.2, said(T.r1), 0.6], ...[0, 2, 4, 6, 8, 10].map((at) => [at, CLACK, 0.55]), [6.5, "select", 0.4]],
  rock: (T) => [
    [0.4, "pon", 0.4], [0.8, "pon", 0.4], [1.2, said(T.r2), 0.6], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((sec) => [(sec * BPM) / 60, "slip", 0.22]),
    [NOD[0], "night", 0.4], [NOD[1], "night", 0.3], [12.8, "good", 0.4],
  ],
  waves: (T) => [[0.5, "pon", 0.4], [1.2, said(T.r3), 0.6], [DOZE, "night", 0.4], [DOZE + 2, "select", 0.3], [STEP, "star", 0.5]],
  ear: (T) => [[1.2, said(T.r4), 0.6], [FELT, "pon", 0.5], [TOLD, "candy", 0.35], [9, "pop1", 0.4]],
  train: (T) => [[1.2, said(T.r5), 0.5], ...[0, 2, 4, 6, 8, 10].map((at) => [at, CLACK, 0.28]), [CALLED[0], "open", 0.5], [3, "select", 0.35], [0.4, "night", 0.4], [DOORS, "pon", 0.4], [9, "good", 0.4]],
  recap: (T) => [...T.keys.map((_, i) => [0.8 + i * 0.9, "select", 0.35]), [6, said(T.bye), 0.6], [8.6, "pon", 0.5], [8.8, "good", 0.4]],
};

export const show = makeShow({
  id: "train-sleep",
  host: HOST,
  text: TEXT,
  cast: [SLEEPER, TIMER],
  scenes: [title, joints, rocking, waves, ear, ride, recap],
  score,
  cues: CUES,
  voices: { host: note("A4") },
  blink: 0.5,
  bar: LEAF,
  bpm: BPM,
});
