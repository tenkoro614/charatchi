// "The Day We Went to Watch the Trains" (でんしゃを みに いく ひ), on Cuckoo's Fixed Camera. It is a child's train
// day, and who is who is plain to see: Cuckoo Mochi is the child (small, in a yellow hat: it reads timetables for
// pleasure and has not been late since 2019), and Koala Mochi is the grown-up who comes along and carries the bag
// (it sleeps 22 hours a day, and today it does not get to). Three fixed cameras and one day (public/cast.js):
//   1. CAM 1, the fence by the railway crossing. Cuckoo has them there at 7:42 for the 10:42 local ("Better than
//      late!"). Three hours go by in a few seconds: Cuckoo does not move, Koala dozes off on a fence post, a snail
//      overtakes them. The bell, the gate, and the mint-green train of the Mochi Line goes by in 4 seconds, which
//      the picture counts. Koala wakes up: "...Is it here?" Cuckoo: "It has gone! On time! ...Beautiful."
//   2. CAM 2, on the train. Cuckoo has never been so excited ("A ride! A ride!"), promises to watch all of it
//      and not to sleep, and is asleep before the doors have closed.
//   3. Cuckoo announces every stop in its sleep, correctly. Koala, for once the one awake, cannot move. At the
//      last stop Cuckoo wakes: "What a fast train." It took 42 minutes.
//   4. CAM 3, the room at home. Watching is not enough: Koala lays a toy train set (おもちゃの レール, wooden rails;
//      no brand is named or drawn) while Cuckoo asks for more, until it no longer fits in the shot.
//   5. CAM 3 on the floor: the train comes straight at the lens. "So close...!" Clickety, clack; Cuckoo times one
//      lap and is asleep again before the second.
//   6. Evening. The train still goes round Cuckoo, tucked in. Koala whispers "Next stop: Goodnight" and the day's
//      report: waited 3 hours, watched 4 seconds, rode 42 minutes (asleep). Then, at last, Koala may sleep too.
// Nobody is cross with anybody: there is no angry face in it.
// The same day is a spot on the map ("crossing-fence", public/map/spots.js), the lesson that follows is "Why do
// we get sleepy on a train?" (public/study/train-sleep.js), the crossing keeper, the timetable reader and the rail
// layer are badges at the フリマ, and the track they lay is the game レールつなぎ (public/games/mochirail.js).
// The card for the game comes after the episode, and the game's own phone stops before it (makeShow: `feature`).
// Its music is its own, at 120 BPM, and it is a comedy: a shuffle in G over wheels that go ga-tan, go-ton; a clock
// and a tiptoe for the wait, a polka for the boarding that stops when Cuckoo does, a slide whistle and a snore
// every time somebody drops off, rails that click up a scale, and the same tune on tiptoe at the end.
//   node scripts/make-show-video.mjs train-watching ja
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { hop, bob, within, frac, rec, shaken, jolt, ctaScene, band, shifted, makeShow } from "./trip.js";
import { note } from "../sound.js";
import { schoolHat } from "./second-grade.js";

const HOST = "cuckoo"; // the child: the day is its idea
const GROWNUP = "koala"; // the grown-up who comes along

const RED = "#e23d4b";
const MINT = "#9ee3c6"; // the train of the Mochi Line, and the toy one made after it
const CREAM = "#fff6dc";
const GLASS = "#bfe6ff";
const WOOD = "#eccb92"; // the toy rails are wood: butter, with cocoa lines
const GROOVE = "#c79a5c";
const PAPER = "#fffdf6";

const TEXT = {
  ja: {
    channel: "カッコーの ていてん カメラ",
    title1: "でんしゃを", title2: "みに いく ひ", title3: "ていてん カメラ 3だい",
    cam1: "カメラ1：ふみきりの フェンス", cam2: "カメラ2：でんしゃの なか", cam3: "カメラ3：へや", cam3low: "カメラ3：ゆかの たかさ",
    plan: "10じ 42ふんの\nでんしゃを みます！", early: "…いま 7じ 42ふん\nだよ？", better: "おくれるより\nいいです！",
    hour1: "（1じかんめ）", hour2: "（2じかんめ：コアラもち、ねた）", hour3: "（3じかんめ：カタツムリに ぬかれた）",
    bell: "カン カン カン", count: ["1", "2", "3", "4"], four: "（4びょう）",
    wake: "…きた？", gone: "いきました！\nていこく でした！", lovely: "…うつくしい。", tally: "（まった：3じかん　みた：4びょう）",
    nowRide: "（こんどは のります）", aboard: "のる！ のる！\nのります！", vow: "ぜんぶ みます。\nねません。", doors: "ドアが しまります",
    slept: "（ドアが しまる まえに ねた）", off: "…しゅっぱつ\nしんこう。",
    line: "もちもち せん", from: "もちもち", stops: ["きなこ", "あんこ", "だいふく"],
    next1: "つぎは きなこ…\nきなこ です…", sleepTalk: "（ねごと）", right: "…あってる。", next2: "つぎは あんこ…\nあんこ です…", stuck: "（コアラもち、うごけない）",
    last: "しゅうてん だよ。\nだいふく だよ。", already: "…もう ついた？\nはやい でんしゃ ですね。", took: "42ふん だったよ。",
    box: "おもちゃの レール", build: "みるだけでは\nたりません！", layer: "（しくのは コアラもち）", rails: "レール {n}ほん", long: "…ながくない？", longer: "ながい ほうが、\nながく みられます！",
    linked: "つながった！", depart: "しゅっぱつ\nしんこう！", noFit: "（カメラに はいりきらない）",
    close: "ちかい…！", tooClose: "ちかすぎるよ。", clack: ["ガタン", "ゴトン"], lap: "1しゅう 3びょう。\nていこく です。", again: "…また ねた。",
    hush: "つぎは おやすみ。\nおやすみ です。", report: "ほんじつの きろく", r1: "まった：3じかん", r2: "みた：4びょう", r3: "のった：42ふん（ねてた）", r4: "よい いちにち でした",
    eight: "20じ ちょうど\nです…（ねごと）", atLast: "…やっと\nねられる。",
    ctaLine: "でんしゃは 4びょう。ひるねは 42ふん", next: "つぎ：しゅうでんまで ノーカット",
  },
  en: {
    channel: "Cuckoo's Fixed Camera",
    title1: "The Day We Went", title2: "to Watch\nthe Trains", title3: "3 fixed cameras",
    cam1: "CAM 1: the crossing fence", cam2: "CAM 2: on the train", cam3: "CAM 3: the room", cam3low: "CAM 3: floor level",
    plan: "We are here for\nthe 10:42 train!", early: "...It is 7:42,\nyou know?", better: "Better than\nlate!",
    hour1: "(Hour 1)", hour2: "(Hour 2: Koala Mochi is asleep)", hour3: "(Hour 3: overtaken by a snail)",
    bell: "DING DING DING", count: ["1", "2", "3", "4"], four: "(4 seconds)",
    wake: "...Is it here?", gone: "It has gone!\nRight on time!", lovely: "...Beautiful.", tally: "(Waited: 3 hours. Watched: 4 seconds.)",
    nowRide: "(Now, we ride)", aboard: "A ride! A ride!\nWe're riding!", vow: "I will watch it all.\nI will not sleep.", doors: "Doors closing",
    slept: "(Asleep before the doors closed)", off: "...All\naboard.",
    line: "Mochi Line", from: "Mochimochi", stops: ["Kinako", "Anko", "Daifuku"],
    next1: "Next stop: Kinako...\nThis is Kinako...", sleepTalk: "(Talking in its sleep)", right: "...Correct.", next2: "Next stop: Anko...\nThis is Anko...", stuck: "(Koala Mochi cannot move)",
    last: "Last stop, little one.\nThis is Daifuku.", already: "...Here already?\nWhat a fast train.", took: "It took 42 minutes.",
    box: "TOY TRAIN SET", build: "Watching is\nnot enough!", layer: "(Koala Mochi does the laying)", rails: "{n} rails", long: "...Isn't that long?", longer: "A longer track means\nlonger watching!",
    linked: "It connects!", depart: "All\naboard!", noFit: "(Does not fit in the shot)",
    close: "So close...!", tooClose: "Too close, dear.", clack: ["clickety", "clack"], lap: "One lap: 3 seconds.\nOn time.", again: "...Asleep again.",
    hush: "Next stop: Goodnight.\nThis is Goodnight.", report: "TODAY'S REPORT", r1: "Waited: 3 hours", r2: "Watched: 4 seconds", r3: "Rode: 42 minutes (asleep)", r4: "A good day.",
    eight: "It is exactly\n8 o'clock... (asleep)", atLast: "...At last,\nI can sleep.",
    ctaLine: "The train: 4 seconds. The nap: 42 minutes", next: "Next: the last train. No cuts.",
  },
};

// ------------------------------------------------------------------ who is in it

/** Eyes shut, drawn over the open ones: `dxs` from the middle of its box, `y` down it, on a face of `colour`. */
const shutEyes = (dxs, y, colour) => (g, { mid }) => {
  for (const dx of dxs) {
    g.oval(mid + dx, y, 12, 11, colour, null, 0);
    g.c.beginPath();
    g.c.arc(mid + dx, y - 5, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    g.paint(null, INK, 3.5);
  }
};
const SHUT = { [HOST]: shutEyes([-27, 30], 115, "#faf4ee"), [GROWNUP]: shutEyes([-30, 29], 112, "#fcf6ef") };
/** The grown-up's bag, over one shoulder: the flask, the snacks, a spare everything. */
const tote = (g, { mid }) => {
  g.line(mid - 44, 122, mid + 56, 176, INK, 9);
  g.line(mid - 44, 122, mid + 56, 176, "#5b8fd6", 5);
  g.rr(mid + 66, 150, 13, 24, 4, "#e8545f", INK, 3);
  g.rr(mid + 34, 168, 54, 42, 10, "#7fb7e6", INK, 4);
  g.line(mid + 40, 182, mid + 82, 182, INK, 2.5);
};
/** Cuckoo, the child: in its yellow hat, awake or not. It is drawn smaller than Koala wherever they stand together. */
const kid = (g, asleep, pose, x, y, h, opts = {}) => g.mochi(HOST, asleep ? "idle" : pose, x, y, h, { ...opts, wear: asleep ? [SHUT[HOST], schoolHat] : [schoolHat] });
/** Koala, the grown-up, with the bag; awake or not. */
const grownup = (g, asleep, pose, x, y, h, opts = {}) => g.mochi(GROWNUP, asleep ? "idle" : pose, x, y, h, { ...opts, wear: asleep ? [SHUT[GROWNUP], tote] : [tote] });
/** The z's that rise from somebody asleep. */
function zzz(g, x, y, t, k = 1) {
  for (let i = 0; i < 3; i++) {
    const p = frac(t * 0.45 + i / 3);
    g.text("z", x + (p * 44 + i * 5) * k, y - p * 64 * k, (15 + p * 20) * k, { fill: `rgba(90,58,44,${(0.85 * Math.sin(Math.PI * p)).toFixed(3)})` });
  }
}
/** A line somebody says between beats `from` and `to`; its tail points down at (x, y). */
const say = (g, str, x, y, b, from, to, opts = {}) => g.bubble(str, x, y, { size: 25, max: 270, ...opts, scale: within(b, from, to) ? pop(b, from, 0.3) : 0 });
/** A dry note from the camera between beats `from` and `to`. */
const aside = (g, str, x, y, b, from, to = Infinity, opts = {}) => within(b, from, to) && g.chip(str, x, y, { size: 21, align: "center", fill: "#fff3c4", ...opts, scale: pop(b, from, 0.35) });
const two = (n) => String(n).padStart(2, "0");
/** The camera's own clock, under the red light. `minutes` since midnight. */
const stamp = (g, minutes) => g.chip(`${two(Math.floor(minutes / 60))}:${two(Math.floor(minutes % 60))}`, W - 22, 222, { size: 22, align: "right", fill: "rgba(43,34,30,0.82)", color: "#fff" });

// ------------------------------------------------------------------ CAM 1: the crossing

const TALK = 4.4; // …then the three hours begin
const BELL = 13; // the bell
const TRAIN = 15.5; // the train's nose comes into the picture
const PASS = 8; // beats it takes to go by: 4 seconds at 120 BPM
const AFTER = TRAIN + PASS;
const CAR = 760; // a car's length
const POSTS = [196, 288, 380, 472, 564];

/** One car of the Mochi Line seen from the side, its left end at x and its wheels on the rail at y. */
function car(g, x, y, front) {
  g.at(x, y, {}, () => {
    g.rr(36, -70, CAR - 72, 40, 8, "#6b5d57", INK, 4);
    for (const wx of [112, 196, CAR - 196, CAR - 112]) {
      g.oval(wx, -28, 28, 28, "#aab4c2", INK, 5);
      g.oval(wx, -28, 9, 9, INK, null, 0);
    }
    g.rr(24, -398, CAR - 48, 40, 14, "#c9d2dd", INK, 5);
    g.rr(0, -376, CAR, 316, front ? 46 : 20, MINT, INK, 6);
    g.c.fillStyle = CREAM;
    g.c.fillRect(4, -176, CAR - 8, 34);
    g.line(4, -176, CAR - 4, -176, INK, 3);
    g.line(4, -142, CAR - 4, -142, INK, 3);
    for (const wx of [40, 262, 484]) g.rr(wx, -326, 92, 112, 12, GLASS, INK, 4);
    for (const dx of [150, 372, 594]) {
      g.rr(dx, -336, 96, 262, 8, "#b9ecd6", INK, 4);
      g.line(dx + 48, -336, dx + 48, -74, INK, 3);
      for (const k of [0, 1]) g.rr(dx + 9 + k * 44, -318, 34, 92, 6, GLASS, INK, 3);
    }
    if (front) {
      g.rr(CAR - 62, -326, 46, 112, 10, GLASS, INK, 4); // the driver's window
      g.oval(CAR - 22, -120, 12, 12, "#fff3c4", INK, 4);
    } else {
      g.oval(22, -120, 10, 10, "#e8545f", INK, 4);
    }
  });
}

/** The crossing's signal: a striped pole, its two boards, two red lamps, and the arm (`down` 0 up … 1 across the road). */
function signal(g, s, { ringing, down }) {
  const x = 124;
  for (let i = 0; i < 9; i++) g.rr(x - 7, 452 + i * 32, 14, 32, 0, i % 2 ? "#3a302c" : "#ffd23f", INK, 3);
  for (const rot of [0.6, -0.6]) {
    g.at(x, 470, { rot }, () => {
      g.rr(-60, -9, 120, 18, 4, "#ffd23f", INK, 3.5);
      for (const dx of [-38, -8, 22]) g.rr(dx, -9, 14, 18, 0, "#3a302c", null, 0);
    });
  }
  g.rr(x - 50, 536, 100, 34, 10, "#3a302c", INK, 3.5);
  const left = ringing && frac(s.b / 2) < 0.5; // a lamp a beat, in step with the bell
  [[-28, left], [28, ringing && !left]].forEach(([dx, on]) => {
    if (on) g.oval(x + dx, 553, 22, 22, "rgba(255,90,90,0.35)", null, 0);
    g.oval(x + dx, 553, 12, 12, on ? "#ff4b4b" : "#7a2f33", INK, 3);
  });
  g.at(x, 676, { rot: lerp(1.35, 0, ease.inOut(down)) }, () => {
    g.rr(-150, -7, 150, 14, 6, "#ffd23f", INK, 3.5);
    for (const dx of [-132, -92, -52]) g.rr(dx, -7, 20, 14, 0, "#3a302c", null, 0);
    g.oval(0, 0, 10, 10, "#aab4c2", INK, 3);
  });
}

/** What CAM 1 sees: the sky, the fence with the two of them behind it, the crossing, and the track in front. */
function crossing(g, s, { minutes, cuckoo, koalaAsleep, koalaPose = "idle", ringing = false, down = 0, wind = 0, snail = null }) {
  const c = g.c;
  const day = clamp((minutes - 462) / 180);
  g.sky(`rgb(${Math.round(lerp(154, 127, day))},${Math.round(lerp(212, 200, day))},255)`, "#e9f7ff", 600);
  g.oval(lerp(70, 440, day), 330 - Math.sin(Math.PI * day) * 120, 46, 46, "#fff3b0", null, 0);
  for (const [x, y, k, speed] of [[60, 250, 1, 46], [300, 330, 0.7, 30], [470, 210, 0.85, 38]]) {
    const cx = ((x + minutes * speed * 0.05 + 100) % (W + 200)) - 100;
    for (const [dx, dy, rx, ry] of [[-30, 6, 28, 16], [0, -6, 34, 22], [32, 6, 26, 15], [0, 10, 50, 12]]) g.oval(cx + dx * k, y + dy * k, rx * k, ry * k, "#fffdf8", null, 0);
  }
  g.oval(120, 600, 220, 90, "#bfe6a4", null, 0);
  g.oval(430, 606, 240, 76, "#b3dd9b", null, 0);
  c.fillStyle = "#a9dc8f";
  c.fillRect(0, 580, W, H - 580);
  // the road over the crossing
  g.path([[14, 600], [92, 600], [150, H], [-40, H]]);
  g.paint("#c9c2ba", null, 0);
  // the two of them, behind the fence
  kid(g, false, cuckoo.pose, 286, 724 - (cuckoo.lift ?? 0), 172, { ...(cuckoo.opts ?? {}) });
  grownup(g, koalaAsleep, koalaPose, 446, 724, 226, koalaAsleep ? { rot: 0.14, sy: 0.97 + 0.02 * Math.sin(s.t * 2) } : bob(s.b, 0.5, 0.03));
  if (koalaAsleep) zzz(g, 512, 540, s.t, 1.2);
  for (const y of [652, 696]) g.rr(180, y - 6, W, 12, 5, PAPER, INK, 3.5);
  for (const x of POSTS) g.rr(x - 8, 626, 16, 108, 6, PAPER, INK, 3.5);
  if (snail !== null) {
    g.at(lerp(560, 150, snail), 640, {}, () => {
      g.rr(-18, -3, 34, 9, 5, "#f2c9a0", INK, 2.5);
      g.line(-16, -2, -22, -12, INK, 2.5);
      g.oval(4, -9, 11, 10, "#e08e5b", INK, 3);
      g.oval(4, -9, 4.5, 4, null, INK, 2);
    });
  }
  signal(g, s, { ringing, down });
  // the track, in front of everything but the train
  c.fillStyle = "#cdbfae";
  c.fillRect(0, 744, W, 150);
  g.line(0, 744, W, 744, INK, 4);
  for (let i = 0; i < 40; i++) g.oval(rnd(i * 3.1) * W, 752 + rnd(i * 7.7) * 134, 4, 3, "rgba(90,58,44,0.2)", null, 0);
  for (let x = 10; x < W; x += 46) g.rr(x, 772, 18, 92, 3, "#9b7a62", INK, 3);
  for (const [y, lw] of [[786, 9], [850, 11]]) {
    g.line(-10, y, W + 10, y, INK, lw);
    g.line(-10, y, W + 10, y, "#d7dee8", lw - 5);
  }
  c.fillStyle = "#8fd07a";
  c.fillRect(0, 894, W, H - 894);
  g.line(0, 894, W, 894, INK, 4);
  for (let i = 0; i < 26; i++) {
    const x = i * 22 + 6;
    const lean = Math.sin(s.t * 2 + i) * 4 + wind * 22;
    g.path([[x - 7, 900], [x + lean, 868 - rnd(i) * 14], [x + 7, 900]]);
    g.paint("#63b860", null, 0);
  }
}

const open = {
  id: "open", beats: 4, label: "cam1",
  draw(g, s) {
    const { b, T } = s;
    crossing(g, s, { minutes: 462, cuckoo: { pose: "idle", opts: bob(b, 0, 0.03) }, koalaAsleep: false });
    rec(g, s);
    stamp(g, 462);
    g.telop(T.title1, W / 2, 290, s.lang === "ja" ? 72 : 54, { fill: "#fffdf6", scale: pop(b, 0.2, 0.4) });
    g.telop(T.title2, W / 2, s.lang === "ja" ? 384 : 394, s.lang === "ja" ? 92 : 62, { fill: "#ffe14d", scale: slam(b, 1, 0.4) });
    if (b >= 2.2) g.chip(T.title3, W / 2, s.lang === "ja" ? 478 : 514, { size: 23, align: "center", fill: "#fff3c4", scale: pop(b, 2.2, 0.35) });
  },
};

const wait = {
  id: "wait", beats: 30, label: "cam1",
  draw(g, s) {
    const { b, T } = s;
    const hours = ease.inOut(seg(b, TALK, BELL - 0.4)); // the three hours, in a few seconds
    const minutes = b < TRAIN ? lerp(462, 641, hours) + seg(b, BELL, TRAIN) : 642;
    const passing = within(b, TRAIN, AFTER);
    const lovely = b >= 27.6;
    const asleep = within(b, 7, AFTER + 0.4);
    const p = seg(b, TRAIN, AFTER);
    shaken(g, passing ? 3 : 0, Math.floor(b * 12), () => {
      crossing(g, s, {
        minutes,
        cuckoo: {
          pose: lovely || within(b, BELL, AFTER) ? "win" : "idle", // the bell: it cannot keep its feet on the ground
          lift: lovely ? hop(b * 2) * 8 : within(b, BELL, AFTER) ? hop(b) * 16 : 0,
          opts: within(b, TALK, BELL) ? {} : bob(b, 0, 0.03), // for three hours it does not move
        },
        koalaAsleep: asleep,
        ringing: within(b, BELL, AFTER),
        down: seg(b, BELL + 0.6, BELL + 1.8) - seg(b, AFTER + 0.4, AFTER + 1.4),
        wind: passing ? 1 : 0,
        snail: b > TALK ? seg(b, TALK, BELL + 6) : null,
      });
      if (passing) {
        const nose = lerp(-30, W + CAR * 2 + 60, p);
        car(g, nose - CAR, 852, true);
        car(g, nose - CAR * 2 - 14, 852, false);
        g.rr(nose - CAR - 16, 852 - 110, 18, 30, 6, "#6b5d57", INK, 4);
        g.streaks(Math.floor(b * 8), { count: 9, color: "rgba(255,255,255,0.55)", len: 260, top: 420, bottom: 880 });
      }
    });
    rec(g, s);
    stamp(g, minutes);
    say(g, T.plan, 286, 500, b, 0.3, 2.1, { side: -0.2 });
    say(g, T.early, 446, 500, b, 2.1, 3.2, { side: 0.2 });
    say(g, T.better, 286, 500, b, 3.2, TALK, { side: -0.2 });
    aside(g, T.hour1, W / 2, 330, b, TALK + 0.3, 7);
    aside(g, T.hour2, W / 2, 330, b, 7, 9.8);
    aside(g, T.hour3, W / 2, 330, b, 9.8, BELL - 0.2);
    if (within(b, BELL, TRAIN)) g.telop(T.bell, W / 2, 330, 50, { fill: "#ff5a6e", scale: 1 + 0.08 * (1 - frac(b)), rot: Math.sin(b * Math.PI) * 0.03 });
    if (passing) {
      const n = Math.min(3, Math.floor((b - TRAIN) / 2));
      g.telop(T.count[n], W / 2, 300, 170, { fill: "#ffe14d", scale: slam(b, TRAIN + n * 2, 0.3) });
    }
    aside(g, T.four, W / 2, 330, b, AFTER, 27.6, { size: 26 });
    say(g, T.wake, 446, 500, b, AFTER + 0.6, 25.6, { side: 0.2 });
    say(g, T.gone, 286, 500, b, 25.6, 27.6, { side: -0.2 });
    say(g, T.lovely, 286, 500, b, 27.6, 30, { side: -0.2, size: 30 });
    aside(g, T.tally, W / 2, 330, b, 28.2, 30, { size: 19 });
  },
};

// ------------------------------------------------------------------ CAM 2: on the train

const DOORS = 5.2; // the doors begin to close
const NAP = 4.6; // …and Cuckoo is asleep before they do
const LEAVE = 8; // the train moves
const ARRIVE = 10.4; // in `ride`: it has stopped at the last stop
const SIGNS = [[2.3, 0], [6.6, 1]]; // in `ride`: [the beat a station's sign goes by, which stop]

/** A station's name board. */
function nameBoard(g, x, y, name, line) {
  g.line(x - 62, y + 34, x - 62, y + 120, INK, 7);
  g.line(x + 62, y + 34, x + 62, y + 120, INK, 7);
  g.rr(x - 92, y - 38, 184, 76, 8, PAPER, INK, 4);
  g.c.fillStyle = MINT;
  g.c.fillRect(x - 90, y + 14, 180, 12);
  g.text(name, x, y - 8, 34, { max: 168 });
  g.text(line, x, y + 20, 11, { max: 168, weight: 700 });
}

/**
 * The inside of the car: a bench under a wide window, straps, and the doors on the right. `far` is how far the
 * train has gone (the world outside slides by), `closed` 0 … 1 the doors, `sway` its rocking, `board` a name board
 * standing outside as [x, name].
 */
function carriage(g, s, { far = 0, closed = 1, sway = 0, board = null, platform = false }) {
  const c = g.c;
  const T = s.T;
  g.fill("#fff3dc");
  const outside = (x, y, w, h) => {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    g.sky("#8fd0ff", "#e9f7ff", y + h);
    for (let i = 0; i < 4; i++) g.oval(((i * 230 - far * 0.35) % 920 + 920) % 920 - 150, y + h * 0.78, 170, 64, i % 2 ? "#b3dd9b" : "#bfe6a4", null, 0);
    c.fillStyle = "#a9dc8f";
    c.fillRect(x, y + h * 0.84, w, h);
    for (let i = 0; i < 3; i++) {
      const px = ((i * 300 - far * 1.6) % 900 + 900) % 900 - 100;
      g.line(px, y - 10, px, y + h, "#8e99a8", 7);
      g.line(px - 26, y + 34, px + 26, y + 34, "#8e99a8", 5);
    }
    if (platform) {
      c.fillStyle = "#e3dccf";
      c.fillRect(x, y + h * 0.7, w, h);
      g.line(x, y + h * 0.7, x + w, y + h * 0.7, INK, 3);
    }
    if (board) nameBoard(g, board[0], y + h * 0.42, board[1], T.line);
    c.restore();
  };
  // the doors, with the world outside between them
  outside(420, 290, 120, 540);
  c.save();
  c.beginPath();
  c.rect(420, 290, 120, 540);
  c.clip();
  for (const side of [-1, 1]) {
    const x = side < 0 ? 420 - 62 * (1 - closed) : 480 + 62 * (1 - closed);
    g.rr(x, 290, 60, 540, 4, "#b9ecd6", INK, 4);
    g.rr(x + 10, 330, 40, 170, 8, GLASS, INK, 3);
  }
  c.restore();
  g.rr(414, 284, 132, 552, 8, null, INK, 6);
  outside(34, 330, 352, 236);
  g.rr(34, 330, 352, 236, 16, null, INK, 6);
  g.line(210, 330, 210, 566, INK, 4);
  // the bar and its straps
  g.line(0, 262, W, 262, INK, 7);
  g.line(0, 262, W, 262, "#d7dee8", 3);
  for (const x of [70, 160, 250, 340]) {
    g.at(x, 262, { rot: sway * 1.6 }, () => {
      g.line(0, 0, 0, 32, INK, 5);
      g.oval(0, 47, 14, 16, null, INK, 5);
    });
  }
  // the bench
  g.rr(14, 586, 392, 130, 22, "#7cc58f", INK, 5);
  g.rr(4, 694, 412, 74, 24, "#63b860", INK, 5);
  g.rr(14, 764, 392, 66, 4, "#e9d3a4", INK, 4);
  c.fillStyle = "#cdbfae";
  c.fillRect(0, 830, W, H - 830);
  g.line(0, 830, W, 830, INK, 4);
}

const board = {
  id: "board", beats: 10, label: "cam2",
  draw(g, s) {
    const { b, T } = s;
    const asleep = b >= NAP;
    const closed = ease.inOut(seg(b, DOORS, DOORS + 1.3));
    const far = ease.in(seg(b, LEAVE, 10)) * 120;
    const sway = b >= LEAVE ? Math.sin(b * Math.PI) * 0.012 : 0;
    carriage(g, s, { far, closed, sway, platform: true, board: [250 - far * 2, T.from] });
    grownup(g, false, "idle", 122, 734, 232, bob(b, 0, 0.03));
    kid(g, asleep, "win", 292, 734 - (asleep ? 0 : hop(b * 2) * 22), 184, asleep ? { rot: -0.12, sy: 0.97 + 0.02 * Math.sin(s.t * 2) } : {}); // asleep, it leans on Koala
    if (asleep) zzz(g, 344, 566, s.t, 1.1);
    rec(g, s);
    stamp(g, 785 + seg(b, LEAVE, 10));
    aside(g, T.nowRide, 210, 204, b, 0.2, 2.4);
    say(g, T.aboard, 292, 506, b, 0.4, 2.4, { size: 28 });
    say(g, T.vow, 292, 530, b, 2.4, NAP);
    if (within(b, DOORS - 0.8, 7.4)) g.chip(T.doors, 532, 318, { size: 19, align: "right", fill: "#ffd9e2", scale: pop(b, DOORS - 0.8, 0.3) });
    aside(g, T.slept, 210, 204, b, 6.6, 10);
    say(g, T.off, 122, 500, b, 7.6, 10, { side: -0.2 });
  },
};

const ride = {
  id: "ride", beats: 14, label: "cam2",
  draw(g, s) {
    const { b, T } = s;
    const run = Math.min(b, 8.4) * 150 + ease.out(seg(b, 8.4, ARRIVE)) * 150; // it slows for the last stop
    const stopped = b >= ARRIVE;
    const sway = stopped ? 0 : Math.sin(b * Math.PI) * 0.014;
    const sign = SIGNS.find(([at]) => within(b, at, at + 1.6));
    const boardAt = stopped || b > 9.2 ? [lerp(520, 206, ease.out(seg(b, 9.2, ARRIVE))), T.stops[2]] : sign ? [lerp(470, -60, seg(b, sign[0], sign[0] + 1.6)), T.stops[sign[1]]] : null;
    const awake = b >= 10.8;
    g.at(W / 2, 830, { rot: sway }, () => {
      g.at(-W / 2, -830, {}, () => {
        carriage(g, s, { far: 120 + run, closed: 1 - ease.inOut(seg(b, ARRIVE + 0.1, ARRIVE + 1)), sway, board: boardAt, platform: b > 9.6 });
        const rock = stopped ? 0 : Math.abs(Math.sin(b * Math.PI)) * 5;
        grownup(g, false, "idle", 122, 734 - rock, 232, bob(b, 0, 0.02)); // awake the whole way: it dare not move
        kid(g, !awake, "idle", 292, 734 - rock * 0.6, 184, awake ? bob(b, 0.5, 0.03) : { rot: -0.12 + sway * 3, sy: 0.97 + 0.02 * Math.sin(s.t * 2) });
        if (!awake) zzz(g, 344, 566, s.t, 1.1);
      });
    });
    rec(g, s);
    stamp(g, 786 + Math.min(41, (b / ARRIVE) * 41));
    say(g, T.next1, 292, 530, b, 0.3, 3, { size: 22 });
    aside(g, T.sleepTalk, 210, 204, b, 0.8, 3);
    say(g, T.right, 122, 500, b, 3, 4.6, { side: -0.2 });
    say(g, T.next2, 292, 530, b, 4.6, 7.4, { size: 22 });
    aside(g, T.stuck, 210, 204, b, 5.6, 8.2);
    say(g, T.last, 122, 500, b, 8.4, 10.8, { side: -0.2, size: 22 });
    say(g, T.already, 292, 530, b, 10.8, 12.5);
    say(g, T.took, 122, 500, b, 12.5, 14, { side: -0.2 });
  },
};

// ------------------------------------------------------------------ CAM 3: the room

const OUTER = { cx: 270, cy: 706, rx: 332, ry: 178, pieces: 32 }; // wider than the picture: it leaves the shot on both sides
const INNER = { cx: 270, cy: 712, rx: 150, ry: 78, pieces: 16 };
const PIECES = OUTER.pieces + INNER.pieces;
const LAID = [1.6, 9]; // the beats over which the rails go down
const LINKED = 9;
const DEPART = 10;
const START = -0.35 * Math.PI; // where the outer loop begins, and where the train waits
const LAP = 6; // beats a lap of the outer loop takes: 3 seconds

/** `count` pieces of a loop of wooden rail, laid from angle `from` onwards. */
function rails(g, { cx, cy, rx, ry, pieces }, count, from = START) {
  if (count <= 0) return;
  const c = g.c;
  const to = from + (Math.min(count, pieces) / pieces) * Math.PI * 2;
  const arc = (grow, colour, lw) => {
    c.beginPath();
    c.ellipse(cx, cy, rx + grow, ry + grow * (ry / rx), 0, from, to);
    c.strokeStyle = colour;
    c.lineWidth = lw;
    c.lineCap = "butt";
    c.stroke();
  };
  arc(0, INK, 31);
  arc(0, WOOD, 23);
  arc(-5.5, GROOVE, 3);
  arc(5.5, GROOVE, 3);
  for (let i = 0; i <= Math.min(count, pieces); i++) {
    const a = from + (i / pieces) * Math.PI * 2;
    const [ux, uy] = [Math.cos(a), Math.sin(a)];
    g.line(cx + ux * (rx - 12), cy + uy * (ry - 12 * (ry / rx)), cx + ux * (rx + 12), cy + uy * (ry + 12 * (ry / rx)), INK, 2.5);
  }
}

/** The toy train on the outer loop, its engine at angle `a`: only the cars on the far side, or only those on the near side. */
function toyTrain(g, a, near) {
  const { cx, cy, rx, ry } = OUTER;
  [0, 1, 2].forEach((i) => {
    const at = a - i * 0.19;
    if (Math.sin(at) >= 0 !== near) return;
    const depth = 0.84 + 0.2 * (Math.sin(at) * 0.5 + 0.5);
    g.at(cx + Math.cos(at) * rx, cy + Math.sin(at) * ry - 8, { rot: Math.atan2(Math.cos(at) * ry, -Math.sin(at) * rx), scale: depth }, () => {
      for (const dx of [-13, 13]) g.oval(dx, 9, 7, 7, GROOVE, INK, 2.5);
      g.rr(-24, -22, 48, 30, 8, i ? CREAM : MINT, INK, 3.5);
      if (i) g.rr(-15, -15, 30, 12, 4, i === 1 ? "#ffc2d1" : "#ffe08a", INK, 2.5);
      else {
        g.rr(-16, -32, 22, 14, 5, MINT, INK, 3);
        g.oval(18, -8, 5, 5, "#fff3c4", INK, 2.5);
      }
    });
  });
}

/**
 * What CAM 3 sees from its shelf: the room, the toy box, the low table the track runs under, and the rails laid so
 * far. `dusk` 0 afternoon … 1 evening; `engine` the angle of the train on the outer loop, when it runs.
 */
function playroom(g, s, { laid, dusk = 0, engine = null, between }) {
  const c = g.c;
  const tint = (a, b2) => `rgb(${a.map((v, i) => Math.round(lerp(v, b2[i], dusk))).join(",")})`;
  g.fill(tint([255, 233, 210], [226, 196, 190]));
  // the window, and a timetable in a frame (it reads them for pleasure)
  g.rr(336, 196, 156, 176, 10, tint([159, 214, 255], [56, 62, 112]), INK, 5);
  if (dusk > 0.5) for (const [x, y] of [[366, 232], [452, 256], [410, 300], [470, 330]]) g.star(x, y, 6, "#ffe9a8");
  g.line(414, 196, 414, 372, INK, 4);
  g.line(336, 284, 492, 284, INK, 4);
  g.rr(54, 206, 124, 160, 6, PAPER, INK, 4);
  for (let i = 0; i < 7; i++) g.line(68, 232 + i * 18, 164, 232 + i * 18, i ? "rgba(90,58,44,0.35)" : MINT, i ? 2.5 : 7);
  c.fillStyle = tint([244, 223, 184], [214, 180, 150]);
  c.fillRect(0, 452, W, H - 452);
  g.line(0, 452, W, 452, INK, 4);
  for (let i = 1; i < 6; i++) g.line(0, 452 + i * i * 14 + 20, W, 452 + i * i * 14 + 20, "rgba(90,58,44,0.1)", 3);
  // the toy box
  g.path([[40, 478], [150, 478], [142, 548], [48, 548]]);
  g.paint("#d9a066", INK, 4);
  g.path([[40, 478], [22, 456], [58, 462]]);
  g.paint("#c98a4f", INK, 3.5);
  g.path([[150, 478], [170, 458], [132, 462]]);
  g.paint("#c98a4f", INK, 3.5);
  g.text(s.T.box, 95, 516, 13, { max: 84 });
  rails(g, OUTER, Math.min(laid, OUTER.pieces));
  rails(g, INNER, laid - OUTER.pieces, 0.5 * Math.PI);
  if (engine !== null) toyTrain(g, engine, false);
  // the low table: the far side of the loop goes under it, a tunnel
  for (const x of [196, 344]) g.rr(x - 7, 500, 14, 62, 4, "#c98a5a", INK, 3.5);
  g.rr(176, 486, 188, 26, 10, "#e0a877", INK, 4);
  g.path([[190, 512], [350, 512], [350, 548], [330, 540], [310, 548], [290, 540], [270, 548], [250, 540], [230, 548], [210, 540], [190, 548]]);
  g.paint("#ffc2d1", INK, 3.5);
  between?.();
  if (engine !== null) toyTrain(g, engine, true);
  if (dusk > 0) {
    c.save();
    c.globalAlpha = 0.22 * dusk;
    c.fillStyle = "#2b2550";
    c.fillRect(0, 0, W, H);
    c.globalAlpha = 0.3 * dusk;
    g.oval(270, 730, 200, 104, "#ffe9a8", null, 0); // a night light, left on
    c.restore();
  }
}

const engineAt = (beats) => START + (beats / LAP) * Math.PI * 2;

const build = {
  id: "build", beats: 14, label: "cam3",
  draw(g, s) {
    const { b, T } = s;
    const laid = Math.floor(PIECES * seg(b, ...LAID));
    const running = b >= DEPART;
    playroom(g, s, {
      laid,
      engine: b >= LINKED ? engineAt(running ? ease.in(seg(b, DEPART, DEPART + 1)) * 0.5 + Math.max(0, b - DEPART - 1) + 0.0 : 0) : null,
      between() {
        const busy = within(b, LAID[0], LAID[1]);
        // Koala lays every rail; Cuckoo is in charge of wanting more
        kid(g, false, running || busy ? "win" : "idle", 452, 650 - (running || busy ? hop(b * 2) * 8 : 0), 112, { flip: true });
        grownup(g, false, within(b, LINKED, DEPART) ? "win" : "idle", 270, 744, 146, busy ? { rot: Math.sin(b * Math.PI * 2) * 0.05 } : bob(b, 0.5, 0.03));
      },
    });
    rec(g, s);
    stamp(g, 910 + seg(b, 0, 14) * 95);
    say(g, T.build, 452, 524, b, 0.3, 2.6, { side: 0.3 });
    aside(g, T.layer, W / 2, 300, b, 2.6, LINKED);
    if (b >= LAID[0]) g.chip(T.rails.replace("{n}", String(laid)), W / 2, 396, { size: 26, align: "center", fill: PAPER, scale: 1 + 0.05 * hop(b * 4) * (laid < PIECES ? 1 : 0) });
    say(g, T.long, 270, 592, b, 4.6, 6.6, { size: 23 });
    say(g, T.longer, 452, 524, b, 6.6, LINKED, { side: 0.3, size: 22 });
    if (within(b, LINKED, DEPART + 0.4)) g.telop(T.linked, W / 2, 300, 66, { fill: "#ffe14d", scale: slam(b, LINKED, 0.35) });
    say(g, T.depart, 452, 524, b, DEPART, 12, { side: 0.3, size: 28 });
    aside(g, T.noFit, W / 2, 300, b, 11.6, 14);
  },
};

// ------------------------------------------------------------------ CAM 3, on the floor

const RUNS = [1, 7]; // the beats the train sets off towards the lens: a lap apart
const NEAR = 3; // beats it takes to arrive
const DOZE = 9; // Cuckoo's eyes shut
const VP = [270, 596]; // where the track comes from

/** The toy engine from the front, its wheels on y = 0, 132 wide. */
function engineFront(g) {
  for (const dx of [-52, 52]) g.rr(dx - 12, -18, 24, 20, 6, GROOVE, INK, 4);
  g.rr(-66, -34, 132, 22, 9, "#e8545f", INK, 4);
  g.rr(-58, -150, 116, 122, 26, MINT, INK, 5);
  g.c.fillStyle = CREAM;
  g.c.fillRect(-55, -84, 110, 20);
  g.rr(-40, -134, 80, 40, 10, GLASS, INK, 4);
  for (const dx of [-36, 36]) g.oval(dx, -54, 11, 11, "#fff3c4", INK, 3.5);
  g.rr(-17, -62, 34, 20, 5, PAPER, INK, 3);
  g.text("42", 0, -51, 15, { max: 30 });
  g.rr(-10, -168, 20, 20, 6, "#6b5d57", INK, 4);
}

const floor = {
  id: "floor", beats: 12, label: "cam3low",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const run = RUNS.findLast((at) => b >= at);
    const z = run === undefined ? -1 : (b - run) / NEAR; // 0 far … 1 at the lens
    const hit = RUNS.map((at) => jolt(b, at + NEAR, 14, 0.9)).reduce((a, v) => a + v, 0);
    const asleep = b >= DOZE;
    const train = () => {
      if (z < 0 || z > 1.12) return;
      const k = ease.in(clamp(z, 0, 1.12) / 1.12);
      g.at(VP[0], lerp(VP[1] + 6, 1010, k), { scale: lerp(0.08, 3.7, k) }, () => engineFront(g));
    };
    shaken(g, hit, Math.floor(b * 14), () => {
      g.fill("#ffe9d2");
      g.rr(300, 330, 190, 170, 10, "#9fd6ff", INK, 5);
      g.oval(90, 560, 70, 46, "#d9a066", INK, 4); // the toy box, far off and out of focus
      c.fillStyle = "#f4dfb8";
      c.fillRect(0, VP[1], W, H - VP[1]);
      g.line(0, VP[1], W, VP[1], INK, 4);
      // the track, straight at the lens
      g.path([[VP[0] - 7, VP[1]], [VP[0] + 7, VP[1]], [VP[0] + 176, H + 10], [VP[0] - 176, H + 10]]);
      g.paint(WOOD, INK, 5);
      for (const side of [-1, 1]) g.line(VP[0] + side * 2.5, VP[1] + 2, VP[0] + side * 76, H + 10, GROOVE, 5);
      for (const y of [612, 640, 694, 790]) {
        const half = lerp(7, 176, (y - VP[1]) / (H + 10 - VP[1]));
        g.line(VP[0] - half, y, VP[0] + half, y, INK, 3);
      }
      if (z < 0.74) train();
      const lean = (side) => ({ rot: side * (0.1 - 0.012 * hit), ...bob(b, side > 0 ? 0.5 : 0, 0.03) });
      kid(g, asleep, within(b, RUNS[0], RUNS[0] + NEAR) ? "win" : "idle", 88, 884, 204, asleep ? { rot: 0.16, sy: 0.97 + 0.02 * Math.sin(s.t * 2) } : lean(1));
      grownup(g, false, "idle", 452, 884, 266, { ...lean(-1), flip: true });
      if (asleep) zzz(g, 150, 690, s.t, 1.1);
      if (z >= 0.74) train();
    });
    if (z > 0.92 && z <= 1.3) g.flash(seg(z, 0.92, 1.1) * (1 - seg(z, 1.1, 1.3)), "#2b221e"); // it goes over the lens
    rec(g, s);
    stamp(g, 1050 + seg(b, 0, 12) * 6);
    say(g, T.close, 88, 664, b, 1.6, 3.8, { side: -0.3, size: 30 });
    say(g, T.tooClose, 452, 604, b, 4.3, 6.4, { side: 0.3 });
    T.clack.forEach((word, i) => {
      for (let n = 0; n < 2; n++) {
        const at = 5 + i * 0.9 + n * 2.1;
        const p = seg(b, at, at + 1.6);
        if (p > 0 && p < 1) g.telop(word, 214 + i * 112, 520 - p * 50 - i * 26, 30, { fill: "#fffdf6", alpha: Math.sin(Math.PI * p), rot: (i ? 1 : -1) * 0.06 });
      }
    });
    say(g, T.lap, 88, 664, b, 6.6, DOZE, { side: -0.3, size: 23 });
    say(g, T.again, 452, 604, b, 10.2, 12, { side: 0.3 });
  },
};

// ------------------------------------------------------------------ the evening

const HUSH = 0.6;
const REPORT = [4.2, 5, 6, 7]; // the board, then its three lines
const SEAL = 8.4;
const SPENT = 11.2; // Koala's own eyes shut

const night = {
  id: "night", beats: 12, label: "cam3",
  draw(g, s) {
    const { b, T } = s;
    playroom(g, s, {
      laid: PIECES,
      dusk: 1,
      engine: engineAt(b + 2),
      between() {
        const spent = b >= SPENT; // …and then Koala may sleep too
        grownup(g, spent, "idle", 452, 650, 150, spent ? { flip: true, rot: -0.08, sy: 0.97 + 0.02 * Math.sin(s.t * 2) } : { flip: true, ...bob(b, 0, 0.02) });
        if (spent) zzz(g, 408, 520, s.t, 0.9);
        kid(g, true, "idle", 270, 748, 112, { sy: 0.97 + 0.02 * Math.sin(s.t * 2) });
        g.rr(222, 706, 96, 46, 16, "#ffc2d1", INK, 4); // a blanket, tucked in
        for (const [dx, dy] of [[-26, -6], [0, 6], [24, -5]]) g.oval(270 + dx, 730 + dy, 5, 5, PAPER, null, 0);
        zzz(g, 306, 664, s.t, 0.9);
      },
    });
    rec(g, s);
    stamp(g, b < 9.4 ? 1199 : 1200);
    say(g, T.hush, 452, 496, b, HUSH, 4, { side: 0.3, size: 23 });
    // the day's report, read out as on the news
    g.at(200, 334, { scale: pop(b, REPORT[0], 0.4) }, () => {
      g.rr(-176, -92, 352, 184, 18, "rgba(255,253,246,0.96)", INK, 5);
      g.rr(-176, -92, 352, 46, 18, RED, INK, 5);
      g.text(T.report, 0, -68, 22, { fill: "#fff", max: 320 });
      [T.r1, T.r2, T.r3].forEach((row, i) => b >= REPORT[i + 1] && g.text(row, 0, -18 + i * 38, 23, { max: 324 }));
    });
    g.at(170, 446, { rot: -0.08, scale: slam(b, SEAL, 0.3) }, () => {
      g.rr(-140, -28, 280, 56, 12, "rgba(255,253,246,0.96)", RED, 6);
      g.text(T.r4, 0, 2, 24, { fill: RED, max: 256 });
    });
    say(g, T.eight, 270, 632, b, 9.4, 10.6, { size: 20 });
    say(g, T.atLast, 452, 496, b, 10.6, 12, { side: 0.3, size: 21 });
  },
};

// ------------------------------------------------------------------ the sound
// Its own music, at 120 BPM, and played for laughs: a shuffle in G that hops like a station jingle, over wheels that
// go ga-tan, go-ton in triplets. The wait tiptoes beside a clock, then runs through its three hours at double speed;
// the train is a horn, four pairs of wheels (each when its axles cross the middle of the picture) and a rumble, and
// what is left when it has gone is one small bell. Falling asleep is a slide whistle down and a snore out of a
// cartoon (a small one for Cuckoo). The toy train comes at the lens to two low notes that hurry, and the evening is the same tune on tiptoe.
// Everything below is written in beats of the show: `v` turns them into the band's own seconds.

const TUNE = ["D4", "E4", "F#4", "G4", "A4", "B4", "C5", "C#5", "D5", "E5", "F#5", "G5", "A5", "B5", "C6", "D6"]; // 0…f: G major, and a C# to lean on
const B = 0.4; // a beat of the band in its own seconds (makeShow plays it at the show's tempo)
const SHUFFLE = 1 / 3; // every second eighth waits for the third triplet, as the wheels do

/** One voice: `at` and `len` in beats. It decays unless `env` says "hold" or "soft". */
const v = (w, f, f2, at, len, vol, env) => ({ w, f, f2, t: at * B, d: len * B, v: vol, ...(env ? { env } : {}) });
/** The same voices `k` times as fast: three hours in a few seconds. */
const sped = (voices, k) => voices.map((x) => ({ ...x, t: x.t / k, d: x.d / k }));

/** One wheel over one joint: the thud, the clack, and the ring of the rail. */
const thump = (at, f, vol) => [v("tri", f, f / 2, at, 0.16, vol), v("noise", 1300, 420, at, 0.12, vol * 0.7), v("tri", f * 3.5, f * 3, at, 0.06, vol * 0.35)];
/** Two wheels, `gap` beats apart: ga-tan, or (`low`) go-ton. */
const gatan = (at, vol = 0.5, low = false, gap = SHUFFLE) => [...thump(at, low ? 150 : 190, vol), ...thump(at + gap, low ? 125 : 160, vol * 0.8)];
/** The wheels under a tune: ga-tan, two beats, go-ton, two beats, with a tick on the last triplet of every beat. */
function wheels(beats, vol = 0.4) {
  const out = [];
  for (let b = 0; b < beats - 0.4; b += 2) out.push(...gatan(b, vol, (b / 2) % 2 === 1));
  for (let b = 0; b < beats - 0.7; b++) out.push(v("noise", 9000, 9000, b + 2 * SHUFFLE, 0.05, 0.09));
  return out;
}
/** A train's horn: two notes for `len` beats that sag at the end, as a horn does when it goes by. */
const horn = (at, len, vol = 0.15) => [["p25", "G4", 1], ["p25", "B4", 1], ["tri", "G3", 1.6]].flatMap(([w, name, k]) => [v(w, note(name), note(name), at, len * 0.6, vol * k, "hold"), v(w, note(name), note(name) * 0.84, at + len * 0.6, len * 0.4, vol * k)]);
/** The crossing's bell, once: two notes that do not agree. */
const kan = (at, vol = 1) => [v("tri", 698, 698, at, 0.5, 0.3 * vol), v("tri", 740, 740, at, 0.5, 0.26 * vol), v("p12", 1396, 1396, at, 0.12, 0.05 * vol)];
/** A noise that swells and dies away over `len` beats, as something big goes by. */
const swell = (at, len, low, high, vol, steps = 10) => Array.from({ length: steps }, (_, i) => {
  const f = (k) => lerp(low, high, Math.sin((Math.PI * k) / steps));
  return v("noise", f(i), f(i + 1), at + (len * i) / steps, len / steps, vol * (0.45 + 0.55 * Math.sin((Math.PI * (i + 0.5)) / steps)), "hold");
});
/** The 4 seconds, from the beat the nose comes into the picture: every pair of wheels sounds as it crosses the middle. */
const goingBy = () => [
  ...horn(-1.5, 0.35), ...horn(-0.9, 1.9),
  v("noise", 3000, 800, 0, 1, 0.14),
  ...swell(0.1, PASS - 0.2, 220, 520, 0.12), v("noise", 520, 180, PASS - 1.6, 1.6, 0.16), // …and the last of it, going away
  ...gatan(1.53, 0.8, false, 0.32), ...gatan(3.21, 0.8, true, 0.32), ...gatan(4.41, 0.8, false, 0.32), ...gatan(6.09, 0.8, true, 0.32),
];

/** A slide whistle from one note to another. */
const whistle = (at, from, to, len = 0.8, vol = 0.22) => [v("soft", from, to, at, len, vol, "hold")];
/** Somebody asleep, as in a cartoon: a rattle in and a whistle out. Two beats; `k` is how small they are. */
const snore = (at, vol = 1, k = 1) => [v("noise", 70 * k, 115 * k, at, 0.8, 0.24 * vol, "hold"), v("tri", 98 * k, 123 * k, at, 0.8, 0.3 * vol, "hold"), v("p12", 196 * k, 246 * k, at, 0.8, 0.04 * vol, "hold"), v("soft", 1250 * k, 760 * k, at + 1, 0.8, 0.2 * vol, "soft")];
/** The same from somebody small. */
const peep = (at, vol = 1) => snore(at, vol, 1.5);
/** A spring let go. */
const SPRING = [300, 520, 330, 470, 350, 430, 380];
const boing = (at, vol = 0.4) => SPRING.slice(1).map((f, i) => v("tri", SPRING[i], f, at + i * 0.09, 0.09, vol * (1 - i / 8), "hold"));
/** A clock: a tick, then a tock, `every` beats apart. */
const ticktock = (from, to, every = 1, vol = 0.16) => Array.from({ length: Math.floor((to - from) / every + 1e-6) }, (_, i) => v("tri", i % 2 ? 880 : 1175, i % 2 ? 880 : 1175, from + i * every, 0.08, vol));
/** On tiptoe: one plucked low note a beat. */
const tiptoe = (from, to, names, vol = 0.4) => Array.from({ length: Math.floor(to - from + 1e-6) }, (_, i) => v("tri", note(names[i % names.length]), note(names[i % names.length]), from + i, 0.3, vol));
/** A chord struck once: its lowest note on the bass, the rest on the squares. */
const chord = (at, names, len, vol) => names.map((name, i) => v(i ? "p25" : "tri", note(name), note(name), at, len, i ? vol : vol * 2.4));
/** The toy train's whistle: pi, po. */
const toot = (at, vol = 0.2) => [["D6", 0, 0.2], ["B5", 0.3, 0.4]].flatMap(([name, dt, len]) => [v("tri", note(name), note(name), at + dt, len, vol, "hold"), v("p12", note(name) / 2, note(name) / 2, at + dt, len, vol * 0.25, "hold")]);
/** How near the toy train is in `floor` at beat b: 1 at the lens, almost nothing on the far side of the loop. */
const nearness = (b) => Math.max(0.16, ...RUNS.map((at) => { const z = (b - at) / NEAR; return z < 0 ? 0 : z <= 1 ? z * z : Math.max(0, 0.5 - (z - 1) * 0.8); }));
/** The toy train on its wooden rails: kata, koto, four to the beat, as loud as `loud(b)` says it is near. */
const rattle = (beats, loud) => Array.from({ length: Math.floor(beats * 4) }, (_, i) => {
  const f = [620, 520, 440, 520][i % 4];
  return [v("tri", f, f * 0.7, i / 4, 0.06, 0.34 * loud(i / 4)), v("noise", 2400, 1200, i / 4, 0.03, 0.12 * loud(i / 4))];
}).flat();
/** Two low notes a step apart that hurry: something is coming. For NEAR beats. */
function stalk(at) {
  const out = [];
  for (let b = 0, gap = 0.5, i = 0; b < NEAR - 0.1; b += gap, gap = Math.max(0.14, gap * 0.9), i++) {
    const name = i % 2 ? "F3" : "E3";
    out.push(v("tri", note(name), note(name), at + b, gap * 0.8, 0.3 + 0.25 * (b / NEAR)), v("p12", note(name) * 2, note(name) * 2, at + b, gap * 0.6, 0.03 + 0.04 * (b / NEAR)));
  }
  return out;
}

const CHIME = { voices: [{ w: "tri", f: note("D5"), t: 0, d: 0.22, v: 0.4, env: "soft" }, { w: "tri", f: note("B4"), t: 0.24, d: 0.34, v: 0.4, env: "soft" }] }; // a cuckoo, as it happens
const HISS = { voices: [v("noise", 6400, 2400, 0, 1.25, 0.16)] };
const CHIIN = { voices: [v("soft", 1976, 1976, 0, 3.2, 0.26, "soft"), v("soft", 3990, 3990, 0, 1.2, 0.06, "soft"), v("tri", 1976, 1976, 0, 0.05, 0.16)] }; // the small bell after a joke falls flat
const TADA = { voices: [...chord(0, ["G3", "B4", "D5"], 0.22, 0.14), ...chord(0.3, ["G3", "D5", "G5", "B5"], 1, 0.15)] };
const CHANCHAN = { voices: [...chord(0, ["D3", "F#4", "A4", "D5"], 0.3, 0.15), ...chord(0.5, ["G3", "G4", "B4", "G5"], 0.8, 0.16)] }; // chan-chan: and that was that
const WAHWAH = { voices: [v("p25", note("B3"), note("A#3"), 0, 0.45, 0.18, "hold"), v("tri", note("B2"), note("A#2"), 0, 0.45, 0.4, "hold"), v("p25", note("A3"), note("G3"), 0.5, 1, 0.18), v("tri", note("A2"), note("G2"), 0.5, 1, 0.4)] };
const BONK = { voices: [v("tri", 220, 80, 0, 0.3, 0.7), v("noise", 1600, 400, 0, 0.16, 0.4), ...boing(0.15, 0.36)] };
const STAMP = { voices: [v("tri", 150, 70, 0, 0.4, 0.6), v("noise", 1400, 500, 0, 0.2, 0.35)] };
const DEPARTURE = { voices: [v("soft", 147, 392, 0, 2, 0.16, "hold"), v("p12", 294, 784, 0, 2, 0.03, "hold"), ...gatan(0.5, 0.42, false, 0.5), ...gatan(1.4, 0.44, true, 0.38)] }; // the motor climbs, the wheels find their step
const BRAKE = { voices: [v("p12", 2250, 2420, 0, 0.9, 0.035, "hold"), v("p12", 2420, 2380, 0.9, 0.3, 0.035)] };
/** A rail clicks into the next one, each a note higher than the last. */
const click = (i) => ({ voices: [v("tri", note(TUNE[3 + i]) * 2, note(TUNE[3 + i]) * 1.5, 0, 0.08, 0.4), v("noise", 3000, 1500, 0, 0.05, 0.2)] });

const THEME = ["3-58b-8-", "9-869-b-", "c-a8a-c-", "b-878-b-"]; // over G, C, D7, G

const MUSIC = {
  open: () => [
    ...band(4, { chords: ["G"], drums: "k..hk.kh", bass: 0.4, bassStyle: "octave", arp: 0.07, arpStyle: "strum", scale: TUNE, melody: ["3-58b-db"], wave: "p25", lead: 0.22, swing: SHUFFLE }),
    ...horn(2.6, 0.35, 0.1), ...horn(3.1, 0.8, 0.1),
  ],
  wait: () => [
    // on tiptoe beside a clock while they talk; then the three hours at double speed, and nothing at all before the bell
    ...tiptoe(0, 4, ["G3", "D3", "G3", "D3"]), ...ticktock(0.5, 4.4),
    ...ticktock(TALK + 0.1, BELL - 0.5, 0.25, 0.12),
    ...shifted(sped(band(16, { chords: ["G", "C", "D7", "G"], drums: "........", bass: 0.36, bassStyle: "octave", arp: 0, scale: TUNE, melody: THEME, wave: "p25", lead: 0.2 }), 2), TALK + 0.1),
    ...Array.from({ length: Math.floor(AFTER - BELL) + 1 }, (_, i) => kan(BELL + i, BELL + i < TRAIN ? 1 : 0.55)).flat(),
    ...shifted(goingBy(), TRAIN),
  ],
  board: () => band(4, { chords: ["G"], drums: "k.s.k.ss", bass: 0.4, bassStyle: "octave", arp: 0.07, arpStyle: "strum", scale: TUNE, melody: ["8bdb8bd-"], wave: "p50", lead: 0.2 }),
  ride: () => [
    ...band(ARRIVE - 2, { chords: ["G", "C", "D7", "G"], drums: "........", bass: 0.36, bassStyle: "octave", arp: 0.06, arpStyle: "strum", scale: TUNE, melody: THEME, wave: "p25", lead: 0.22, swing: SHUFFLE }),
    ...wheels(ARRIVE - 2), ...gatan(ARRIVE - 1.3, 0.3, true, 0.5), // …and it slows for the last stop
  ],
  build: (beats) => band(beats, { chords: ["G", "A7", "D7", "G"], drums: "c.cck.c.", bass: 0.36, bassStyle: "octave", arp: 0.06, arpStyle: "updown", scale: TUNE, melody: ["35354646", "47479b9b", "c-a8a-c-", "b-db"], wave: "p25", lead: 0.18 }),
  floor: (beats) => [...rattle(beats, nearness), ...RUNS.flatMap((at) => stalk(at)), ...tiptoe(0, 1, ["G3"], 0.34), ...tiptoe(4, 7, ["G3", "D3", "E3"], 0.34), ...gatan(5, 0.3, false), ...gatan(5.9, 0.3, true), ...gatan(7.1, 0.3, false), ...gatan(8, 0.3, true)],
  night: (beats) => [
    ...band(beats, { chords: ["G", "Em", "G"], drums: "........", bass: 0, arp: 0, scale: TUNE, melody: ["3-5-678-", "--8-a-8-", "8-765-3-"], wave: "tri", lead: 0.26, swing: SHUFFLE }),
    ...tiptoe(0, beats, ["G3", "D3", "E3", "B2"], 0.36), ...rattle(beats, () => 0.22),
  ],
  cta: (beats) => [
    ...band(beats - 1, { chords: ["G", "D7"], drums: "........", bass: 0.4, bassStyle: "octave", arp: 0.07, arpStyle: "strum", scale: TUNE, melody: ["3-58b-8-", "c-a8a-"], wave: "p50", lead: 0.22, swing: SHUFFLE }),
    ...wheels(beats - 1), ...horn(beats - 2.2, 0.35, 0.09),
    ...shifted([{ w: "p50", f: note("G5"), t: 0, d: 0.8, v: 0.24 }, { w: "p25", f: note("B4"), t: 0, d: 0.8, v: 0.2 }, { w: "tri", f: note("G2"), t: 0, d: 0.9, v: 0.6 }], beats - 1),
    ...toot(beats - 0.6, 0.12),
  ],
};

const CUES = {
  open: () => [[1, "pon", 0.4], [2.2, "select", 0.3]],
  wait: (T) => [
    [0.3, { say: T.plan, who: "host" }, 0.8], [2.1, { say: T.early, who: "local", slow: true }, 0.7], [3.2, { say: T.better, who: "host" }, 0.8],
    [TALK + 0.3, "select", 0.3], [7, { voices: whistle(0, 1300, 380) }, 0.9], [8.2, { voices: snore(0) }, 0.8], [9.8, { voices: boing(0) }, 0.7], [10.8, { voices: snore(0) }, 0.8],
    ...T.count.map((_, i) => [TRAIN + i * 2, "count", 0.5]),
    [AFTER + 0.1, CHIIN, 0.9], [AFTER + 0.6, { say: T.wake, who: "local", slow: true }, 0.7], [25.6, { say: T.gone, who: "host" }, 0.8],
    [27.6, { say: T.lovely, who: "host", slow: true }, 0.8], [27.6, TADA, 0.8], [28.2, "star", 0.3], [28.9, CHANCHAN, 0.9],
  ],
  board: (T) => [
    [0.4, { say: T.aboard, who: "host" }, 0.9], [0, "hoi", 0.4], [1, "hoi", 0.4], [2.4, { say: T.vow, who: "host" }, 0.8],
    [4.3, CHIME, 0.9], [NAP, { voices: whistle(0, 1500, 300, 0.9) }, 0.9], [DOORS, HISS, 0.9], [6, { voices: peep(0) }, 0.8], [DOORS + 1.3, "thud", 0.5], [6.6, "huh", 0.4],
    [7.6, { say: T.off, who: "local", slow: true }, 0.6], [LEAVE, DEPARTURE, 0.9], [8.4, { voices: peep(0) }, 0.6],
  ],
  ride: (T) => [
    [0.1, CHIME, 0.6], [0.3, { say: T.next1, who: "host", slow: true }, 0.7], [2, { voices: peep(0) }, 0.6], [3, { say: T.right, who: "local", slow: true }, 0.7],
    [4.4, CHIME, 0.6], [4.6, { say: T.next2, who: "host", slow: true }, 0.7], [5.6, "huh", 0.3], [6.4, { voices: peep(0) }, 0.6],
    [8.2, CHIME, 0.6], [8.4, { say: T.last, who: "local", slow: true }, 0.7], [ARRIVE - 1.2, BRAKE, 0.9], [ARRIVE, HISS, 0.8], [ARRIVE + 0.1, "open", 0.4],
    [10.8, { say: T.already, who: "host" }, 0.8], [12.5, { say: T.took, who: "local" }, 0.8], [13, WAHWAH, 0.8],
  ],
  build: (T) => [
    [0.3, { say: T.build, who: "host" }, 0.8], ...Array.from({ length: 12 }, (_, i) => [LAID[0] + i * 0.62, click(i), 0.6]),
    [4.6, { say: T.long, who: "local", slow: true }, 0.7], [6.6, { say: T.longer, who: "host" }, 0.8],
    [LINKED, "star", 0.6], [LINKED, "good", 0.5], [DEPART, { say: T.depart, who: "host" }, 0.9], [DEPART + 0.1, { voices: toot(0) }, 0.9], [11.6, "huh", 0.3],
  ],
  floor: (T) => [
    ...RUNS.map((at) => [at, { voices: toot(0) }, 0.7]), ...RUNS.map((at, i) => [at + NEAR, BONK, i ? 0.6 : 0.9]),
    [1.6, { say: T.close, who: "host" }, 0.9], [4.3, { say: T.tooClose, who: "local" }, 0.8], [6.6, { say: T.lap, who: "host" }, 0.8],
    [DOZE, { voices: [...whistle(0, 1300, 380), ...peep(0.9)] }, 0.8], [10.2, { say: T.again, who: "local", slow: true }, 0.7], [11, CHANCHAN, 0.8],
  ],
  night: (T) => [
    [HUSH, { say: T.hush, who: "local", slow: true }, 0.5], [2.6, { voices: peep(0) }, 0.6], [REPORT[0], "open", 0.3], ...REPORT.slice(1).map((at) => [at, "select", 0.35]),
    [SEAL, STAMP, 0.9], [9.4, CHIME, 0.35], [9.4, { say: T.eight, who: "host", slow: true }, 0.45], [10.6, { say: T.atLast, who: "local", slow: true }, 0.5],
    [SPENT - 0.3, { voices: whistle(0, 1100, 320, 0.6, 0.14) }, 0.8], [SPENT, { voices: snore(0) }, 0.6],
  ],
  cta: () => [[0.1, "evolved", 0.4], [1.3, "pon", 0.5]],
};

export const show = makeShow({
  id: "train-watching",
  host: HOST,
  text: TEXT,
  cast: [GROWNUP],
  scenes: [open, wait, board, ride, build, floor, night, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("B4"), local: note("C4") }, // the child pipes, the grown-up hums
  blink: 0.5,
  bar: RED,
  bpm: 120,
});

export { TEXT, PASS, PIECES };
