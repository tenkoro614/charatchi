// "The Day We Went to Watch the Trains" (でんしゃを みに いく ひ), on Cuckoo's Fixed Camera: Cuckoo Mochi, who reads
// train timetables for pleasure and has not been late since 2019, and Koala Mochi, who sleeps 22 hours a day
// (public/cast.js). Three fixed cameras and one day:
//   1. CAM 1, the fence by the railway crossing. They are there at 7:42 for the 10:42 local ("Better than late").
//      Three hours go by in a few seconds: Koala falls asleep on a fence post, a snail overtakes them. The bell,
//      the gate, and the mint-green train of the Mochi Line goes by in 4 seconds, which the picture counts. Koala
//      wakes up: "...Is it here?" Cuckoo: "It has gone. On time. ...Beautiful."
//   2. CAM 2, on the train. Koala has never been so awake ("A ride! A ride!"), gives the seat five stars, and is
//      asleep before the doors have closed.
//   3. Cuckoo announces every stop, gravely, to nobody. At the last stop Koala wakes: "What a fast train."
//      It took 42 minutes.
//   4. CAM 3, the room at home. Watching is not enough: they lay a toy train set (おもちゃの レール, wooden rails;
//      no brand is named or drawn) until it no longer fits in the shot, and the little train sets off.
//   5. CAM 3 on the floor: the train comes straight at the lens. "So close...!" Clickety, clack; Koala is asleep
//      again before the second lap.
//   6. Evening. The train still goes round Koala. Cuckoo whispers "Next stop: Goodnight", and reads the day's
//      report: waited 3 hours, watched 4 seconds, rode 42 minutes (asleep). A good day.
// The same day is a spot on the map ("crossing-fence", public/map/spots.js), the lesson that follows is "Why do
// we get sleepy on a train?" (public/study/train-sleep.js), the crossing keeper, the timetable reader and the rail
// layer are badges at the フリマ, and the track they lay is the game レールつなぎ (public/games/mochirail.js).
// The card for the game comes after the episode, and the game's own phone stops before it (makeShow: `feature`).
// Its music is its own, at 120 BPM: a tune of five notes in G over wheels that go ga-tan, go-ton; a slow pluck
// for the wait, a skip for the boarding that stops when Koala does, wooden claps for the rails, and the same tune
// as a lullaby at the end.
//   node scripts/make-show-video.mjs train-watching ja
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { hop, bob, within, frac, rec, shaken, jolt, ctaScene, band, shifted, tone, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "cuckoo";
const SLEEPER = "koala";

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
    plan: "10じ 42ふんの\nでんしゃを みます。", early: "…はやくない？", better: "おくれるより\nいいです。",
    hour1: "（1じかんめ）", hour2: "（2じかんめ：コアラもち、ねた）", hour3: "（3じかんめ：カタツムリに ぬかれた）",
    bell: "カン カン カン", count: ["1", "2", "3", "4"], four: "（4びょう）",
    wake: "…きた？", gone: "いきました。\nていこく でした。", lovely: "…うつくしい。", tally: "（まった：3じかん　みた：4びょう）",
    nowRide: "（こんどは のります）", aboard: "のる！ のる！\nのるよ！", seat: "この ざせき、\nほし 5つ。", doors: "ドアが しまります",
    slept: "（ドアが しまる まえに ねた）", off: "…しゅっぱつ\nしんこう。",
    line: "もちもち せん", from: "もちもち", stops: ["きなこ", "あんこ", "だいふく"],
    next1: "つぎは きなこ。\nきなこ です。", five: "あと 5ふん…", next2: "つぎは あんこ。\nあんこ です。", nobody: "（だれも きいて いない）",
    last: "しゅうてん、だいふく。\nだいふく です。", already: "…もう ついた？\nはやい でんしゃだね。", took: "42ふん でした。",
    box: "おもちゃの レール", build: "みるだけでは\nたりません。", rails: "レール {n}ほん", long: "…ながくない？", longer: "ながい ほうが、\nながく みられます。",
    linked: "つながった！", depart: "しゅっぱつ\nしんこう！", noFit: "（カメラに はいりきらない）",
    close: "ちかい…！", tooClose: "ちかすぎます。", clack: ["ガタン", "ゴトン"], lap: "1しゅう 3びょう。\nていこく です。", again: "（また ねた）",
    hush: "つぎは おやすみ。\nおやすみ です。", report: "ほんじつの きろく", r1: "まった：3じかん", r2: "みた：4びょう", r3: "のった：42ふん（ねてた）", r4: "よい いちにち でした",
    eight: "20じ ちょうど です…\n（こごえ）",
    ctaLine: "でんしゃは 4びょう。もちは ずっと", next: "つぎ：しゅうでんまで ノーカット",
  },
  en: {
    channel: "Cuckoo's Fixed Camera",
    title1: "The Day We Went", title2: "to Watch\nthe Trains", title3: "3 fixed cameras",
    cam1: "CAM 1: the crossing fence", cam2: "CAM 2: on the train", cam3: "CAM 3: the room", cam3low: "CAM 3: floor level",
    plan: "We are here for\nthe 10:42 train.", early: "...Isn't that early?", better: "Better than\nlate.",
    hour1: "(Hour 1)", hour2: "(Hour 2: Koala Mochi is asleep)", hour3: "(Hour 3: overtaken by a snail)",
    bell: "DING DING DING", count: ["1", "2", "3", "4"], four: "(4 seconds)",
    wake: "...Is it here?", gone: "It has gone.\nRight on time.", lovely: "...Beautiful.", tally: "(Waited: 3 hours. Watched: 4 seconds.)",
    nowRide: "(Now, we ride)", aboard: "A ride! A ride!\nWe're riding!", seat: "This seat:\nfive stars.", doors: "Doors closing",
    slept: "(Asleep before the doors closed)", off: "...All\naboard.",
    line: "Mochi Line", from: "Mochimochi", stops: ["Kinako", "Anko", "Daifuku"],
    next1: "Next stop: Kinako.\nThis is Kinako.", five: "Five more minutes...", next2: "Next stop: Anko.\nThis is Anko.", nobody: "(Nobody is listening)",
    last: "Last stop: Daifuku.\nThis is Daifuku.", already: "...Here already?\nWhat a fast train.", took: "It took 42 minutes.",
    box: "TOY TRAIN SET", build: "Watching is\nnot enough.", rails: "{n} rails", long: "...Isn't that long?", longer: "A longer track means\nlonger watching.",
    linked: "It connects!", depart: "All\naboard!", noFit: "(Does not fit in the shot)",
    close: "So close...!", tooClose: "Too close.", clack: ["clickety", "clack"], lap: "One lap: 3 seconds.\nOn time.", again: "(Asleep again)",
    hush: "Next stop: Goodnight.\nThis is Goodnight.", report: "TODAY'S REPORT", r1: "Waited: 3 hours", r2: "Watched: 4 seconds", r3: "Rode: 42 minutes (asleep)", r4: "A good day.",
    eight: "It is exactly 8 o'clock...\n(whispered)",
    ctaLine: "Trains pass. A mochi stays", next: "Next: the last train. No cuts.",
  },
};

// ------------------------------------------------------------------ who is in it

const EYE = "#fcf6ef"; // the fur around Koala's eyes
/** Koala asleep: its eyes shut, drawn over the open ones (they are at ±30 of its middle, 112 down its box). */
const shut = (g, { mid }) => {
  for (const dx of [-30, 29]) {
    g.oval(mid + dx, 112, 12, 11, EYE, null, 0);
    g.c.beginPath();
    g.c.arc(mid + dx, 107, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    g.paint(null, INK, 3.5);
  }
};
/** Koala, awake or not. */
const koala = (g, asleep, pose, x, y, h, opts = {}) => g.mochi(SLEEPER, asleep ? "idle" : pose, x, y, h, { ...opts, wear: asleep ? [shut] : null });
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
  const left = ringing && frac(s.b * 2) < 0.5;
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
  g.mochi(HOST, cuckoo.pose, 286, 724 - (cuckoo.lift ?? 0), 212, { ...(cuckoo.opts ?? {}) });
  koala(g, koalaAsleep, koalaPose, 446, 724, 212, koalaAsleep ? { rot: 0.14, sy: 0.97 + 0.02 * Math.sin(s.t * 2) } : bob(s.b, 0.5, 0.03));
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
          pose: lovely ? "win" : within(b, BELL, AFTER) ? "attack" : "idle",
          lift: lovely ? hop(b * 2) * 8 : 0,
          opts: within(b, TALK, BELL) ? {} : bob(b, 0, 0.03), // for three hours it does not move
        },
        koalaAsleep: asleep,
        ringing: within(b, BELL, AFTER + 0.6),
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
    if (within(b, BELL, TRAIN)) g.telop(T.bell, W / 2, 330, 50, { fill: "#ff5a6e", scale: 1 + 0.06 * hop(b * 2), rot: Math.sin(b * Math.PI * 2) * 0.03 });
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
const NAP = 4.6; // …and Koala is asleep before they do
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
    g.mochi(HOST, "idle", 122, 734, 224, bob(b, 0, 0.03));
    koala(g, asleep, "win", 300, 734 - (asleep ? 0 : hop(b * 2) * 22), 224, asleep ? { rot: 0.1, sy: 0.97 + 0.02 * Math.sin(s.t * 2) } : {});
    if (asleep) zzz(g, 372, 540, s.t, 1.2);
    rec(g, s);
    stamp(g, 785 + seg(b, LEAVE, 10));
    aside(g, T.nowRide, 210, 204, b, 0.2, 2.4);
    say(g, T.aboard, 300, 486, b, 0.4, 2.4, { size: 28 });
    say(g, T.seat, 300, 500, b, 2.4, NAP);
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
        g.mochi(HOST, within(b, 12.5, 14) ? "win" : "idle", 122, 734 - rock, 224, bob(b, 0, 0.02));
        koala(g, !awake, "idle", 300, 734 - rock * 0.6, 224, awake ? bob(b, 0.5, 0.03) : { rot: 0.1 + sway * 3, sy: 0.97 + 0.02 * Math.sin(s.t * 2) });
        if (!awake) zzz(g, 372, 540, s.t, 1.2);
      });
    });
    rec(g, s);
    stamp(g, 786 + Math.min(41, (b / ARRIVE) * 41));
    say(g, T.next1, 122, 500, b, 0.3, 3, { side: -0.2 });
    say(g, T.five, 300, 500, b, 3, 4.6, { size: 22 });
    say(g, T.next2, 122, 500, b, 4.6, 7.4, { side: -0.2 });
    aside(g, T.nobody, 210, 204, b, 5.6, 8.2);
    say(g, T.last, 122, 500, b, 8.4, 10.8, { side: -0.2 });
    say(g, T.already, 300, 500, b, 10.8, 12.5);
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
        g.mochi(HOST, running ? "win" : busy ? "attack" : "idle", 452, 650 - (running ? hop(b * 2) * 8 : 0), 136, busy ? { flip: true, rot: Math.sin(b * Math.PI * 2) * 0.05 } : { flip: true });
        koala(g, false, b >= LINKED ? "win" : "idle", 270, 744 - (within(b, LINKED, DEPART) ? hop(b * 2) * 8 : 0), 126, bob(b, 0.5, 0.03));
      },
    });
    rec(g, s);
    stamp(g, 910 + seg(b, 0, 14) * 95);
    say(g, T.build, 452, 508, b, 0.3, 2.6, { side: 0.3 });
    if (b >= LAID[0]) g.chip(T.rails.replace("{n}", String(laid)), W / 2, 396, { size: 26, align: "center", fill: PAPER, scale: 1 + 0.05 * hop(b * 4) * (laid < PIECES ? 1 : 0) });
    say(g, T.long, 270, 612, b, 4.6, 6.6, { size: 23 });
    say(g, T.longer, 452, 508, b, 6.6, LINKED, { side: 0.3, size: 22 });
    if (within(b, LINKED, DEPART + 0.4)) g.telop(T.linked, W / 2, 300, 66, { fill: "#ffe14d", scale: slam(b, LINKED, 0.35) });
    say(g, T.depart, 452, 508, b, DEPART, 12, { side: 0.3, size: 28 });
    aside(g, T.noFit, W / 2, 300, b, 11.6, 14);
  },
};

// ------------------------------------------------------------------ CAM 3, on the floor

const RUNS = [1, 7]; // the beats the train sets off towards the lens: a lap apart
const NEAR = 3; // beats it takes to arrive
const DOZE = 9; // Koala's eyes shut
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
      g.mochi(HOST, within(b, RUNS[0] + NEAR, 6) ? "hurt" : "idle", 84, 884, 252, lean(1));
      koala(g, asleep, within(b, RUNS[0], RUNS[0] + NEAR) ? "win" : "idle", 458, 884, 252, asleep ? { rot: -0.16, sy: 0.97 + 0.02 * Math.sin(s.t * 2) } : { ...lean(-1), flip: true });
      if (asleep) zzz(g, 408, 640, s.t, 1.2);
      if (z >= 0.74) train();
    });
    if (z > 0.92 && z <= 1.3) g.flash(seg(z, 0.92, 1.1) * (1 - seg(z, 1.1, 1.3)), "#2b221e"); // it goes over the lens
    rec(g, s);
    stamp(g, 1050 + seg(b, 0, 12) * 6);
    say(g, T.close, 458, 618, b, 1.6, 3.8, { side: 0.3, size: 30 });
    say(g, T.tooClose, 84, 618, b, 4.3, 6.4, { side: -0.3 });
    T.clack.forEach((word, i) => {
      for (let n = 0; n < 2; n++) {
        const at = 5 + i * 0.9 + n * 2.1;
        const p = seg(b, at, at + 1.6);
        if (p > 0 && p < 1) g.telop(word, 214 + i * 112, 520 - p * 50 - i * 26, 30, { fill: "#fffdf6", alpha: Math.sin(Math.PI * p), rot: (i ? 1 : -1) * 0.06 });
      }
    });
    say(g, T.lap, 84, 618, b, 10.2, 12, { side: -0.3, size: 23 });
    aside(g, T.again, 400, 520, b, 10.8, 12);
  },
};

// ------------------------------------------------------------------ the evening

const HUSH = 0.6;
const REPORT = [4.2, 5, 6, 7]; // the board, then its three lines
const SEAL = 8.4;

const night = {
  id: "night", beats: 12, label: "cam3",
  draw(g, s) {
    const { b, T } = s;
    playroom(g, s, {
      laid: PIECES,
      dusk: 1,
      engine: engineAt(b + 2),
      between() {
        g.mochi(HOST, "idle", 452, 650, 136, { flip: true, ...bob(b, 0, 0.02) });
        koala(g, true, "idle", 270, 748, 126, { sy: 0.97 + 0.02 * Math.sin(s.t * 2) });
        g.rr(216, 700, 108, 52, 18, "#ffc2d1", INK, 4); // a blanket, tucked in
        for (const [dx, dy] of [[-30, -8], [0, 6], [28, -6]]) g.oval(270 + dx, 728 + dy, 5, 5, PAPER, null, 0);
        zzz(g, 312, 640, s.t, 0.9);
      },
    });
    rec(g, s);
    stamp(g, b < 9.4 ? 1199 : 1200);
    say(g, T.hush, 452, 508, b, HUSH, 4, { side: 0.3, size: 23 });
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
    say(g, T.eight, 452, 508, b, 9.4, 12, { side: 0.3, size: 21 });
  },
};

// ------------------------------------------------------------------ the sound
// Its own music, at 120 BPM: a tune of five notes in G (G A B D E), first as the three notes a platform plays
// before a train, then one slow pluck an hour while they wait and nothing at all while the train goes by. It skips
// when Koala boards and stops when Koala does; on the ride the drums are the wheels (ga-tan, go-ton) and the tune
// sits on top; wooden claps lay the rails; and the evening has the ride's tune again, slowly, without the wheels.

const G_FIVE = ["D4", "E4", "G4", "A4", "B4", "D5", "E5", "G5", "A5", "B5", "D6"];
const WHEELS = "kk.hkk.h"; // ga-tan, go-ton
const B = 0.4; // a beat of the band in its own seconds (makeShow plays it at the show's tempo)

const kan = (at) => shifted([{ w: "tri", f: 698, t: 0, d: 0.13, v: 0.34 }, { w: "tri", f: 740, t: 0, d: 0.13, v: 0.3 }, { w: "p12", f: 1480, t: 0, d: 0.05, v: 0.06 }], at);
const clack = (at, v = 0.3) => shifted([...tone("noise", 900, 300, 0.04, v), ...shifted(tone("noise", 700, 240, 0.05, v * 0.8), 0.22)], at);
const CHIME = { voices: [{ w: "tri", f: note("D5"), t: 0, d: 0.22, v: 0.4, env: "soft" }, { w: "tri", f: note("B4"), t: 0.24, d: 0.34, v: 0.4, env: "soft" }] };
const HISS = { voices: tone("noise", 6400, 2400, 0.5, 0.16) };
const CLICK = { voices: [...tone("tri", 1300, 900, 0.03, 0.4), ...tone("noise", 3000, 1500, 0.02, 0.2)] };
const WHOOSH = { voices: [...tone("noise", 300, 2600, NEAR * B * 0.9, 0.2), ...shifted(tone("noise", 2600, 500, 0.3, 0.3), NEAR * 0.9)] };

/** The 4 seconds: the train itself, and its wheels over the joints. */
function goingBy() {
  const out = [...tone("noise", 500, 1500, 1 * B, 0.3), ...shifted(tone("noise", 1500, 1300, (PASS - 2) * B, 0.34), 1), ...shifted(tone("noise", 1300, 400, 1.4 * B, 0.3), PASS - 1)];
  out.push({ w: "tri", f: 70, t: 0, d: PASS * B, v: 0.3, env: "soft" });
  for (let i = 0; i < 7; i++) out.push(...clack(0.6 + i * 1.05, 0.34));
  return out;
}

const MUSIC = {
  open: () => band(4, { chords: ["G"], drums: "........", bass: 0.3, bassStyle: "root", arp: 0, scale: G_FIVE, melody: ["2-4-7___"], wave: "tri", lead: 0.36 }),
  wait: () => [
    // nothing under the talk; then a pluck an hour, the bell, the train, and one long note for "beautiful"
    ...shifted(band(8, { chords: ["G", "Em"], drums: "........", bass: 0.22, bassStyle: "root", arp: 0.06, arpStyle: "pad", scale: G_FIVE, melody: ["2---4---", "5---4---"], wave: "tri", lead: 0.3 }), TALK),
    ...Array.from({ length: Math.round((AFTER + 0.6 - BELL) * 2) }, (_, i) => kan(BELL + i * 0.5)).flat(),
    ...shifted(goingBy(), TRAIN),
    ...shifted(band(2.4, { chords: ["G"], drums: "........", bass: 0.3, bassStyle: "root", arp: 0.1, arpStyle: "pad", scale: G_FIVE, melody: ["7___"], wave: "soft", lead: 0.34 }), 27.6),
  ],
  board: () => band(NAP, { chords: ["G", "C", "D"], drums: "k.h.k.hh", bass: 0.4, bassStyle: "octave", arp: 0.07, arpStyle: "strum", scale: G_FIVE, melody: ["5-7-9-7-", "6-5-4-5-", "7-"], wave: "p25", lead: 0.22 }),
  ride: () => band(ARRIVE, { chords: ["G", "Em", "C", "D"], drums: WHEELS, bass: 0.34, bassStyle: "walk", arp: 0.06, arpStyle: "pluck", scale: G_FIVE, melody: ["4-5-7_5-", "4-2-4___", "5-6-7-9-", "7_5_4___"], wave: "tri", lead: 0.3 }),
  build: (beats) => band(beats, { chords: ["C", "G", "D", "G"], drums: "c.c.c.cc", bass: 0.36, bassStyle: "pulse", arp: 0.07, arpStyle: "pluck", scale: G_FIVE, melody: ["2-4-5-4-", "5-7-5-4-", "6-5-4-2-", "4_5_7___"], wave: "p25", lead: 0.2 }),
  floor: (beats) => band(beats, { chords: ["Em", "C"], drums: WHEELS, bass: 0.3, bassStyle: "root", arp: 0.05, arpStyle: "pluck", scale: G_FIVE, melody: ["--------"], wave: "tri", lead: 0 }),
  night: (beats) => band(beats, { chords: ["G", "C", "G"], drums: "........", bass: 0.24, bassStyle: "root", arp: 0.08, arpStyle: "pad", scale: G_FIVE, melody: ["4___5___", "7___5___", "4___2___"], wave: "soft", lead: 0.34 }),
  cta: (beats) => [
    ...band(beats - 1, { chords: ["G", "Em", "C", "D"], drums: WHEELS, bass: 0.4, bassStyle: "walk", arp: 0.07, arpStyle: "strum", scale: G_FIVE, melody: ["4-5-7_5-", "4-2-4___", "5-6-7-9-", "a_9_"], wave: "p50", lead: 0.24 }),
    ...shifted([{ w: "p50", f: note("G5"), t: 0, d: 0.8, v: 0.24 }, { w: "p25", f: note("B4"), t: 0, d: 0.8, v: 0.2 }, { w: "tri", f: note("G2"), t: 0, d: 0.9, v: 0.6 }], beats - 1),
  ],
};

const CUES = {
  open: () => [[1, "pon", 0.4], [2.2, "select", 0.3]],
  wait: (T) => [
    [0.3, { say: T.plan, who: "host" }, 0.8], [2.1, { say: T.early, who: "local", slow: true }, 0.7], [3.2, { say: T.better, who: "host" }, 0.8],
    [TALK + 0.3, "select", 0.3], [7, "night", 0.3], [9.8, "plop", 0.4],
    ...T.count.map((_, i) => [TRAIN + i * 2, "count", 0.5]),
    [AFTER + 0.6, { say: T.wake, who: "local", slow: true }, 0.7], [25.6, { say: T.gone, who: "host" }, 0.8], [27.6, { say: T.lovely, who: "host", slow: true }, 0.8], [28.2, "star", 0.3],
  ],
  board: (T) => [
    [0.4, { say: T.aboard, who: "local" }, 0.9], [0, "hoi", 0.4], [1, "hoi", 0.4], [2.4, { say: T.seat, who: "local" }, 0.8], [3.4, "star", 0.4],
    [NAP - 0.2, CHIME, 0.9], [NAP, "night", 0.35], [DOORS, HISS, 0.9], [DOORS + 1.3, "thud", 0.5], [6.6, "huh", 0.4],
    [7.6, { say: T.off, who: "host", slow: true }, 0.6], [LEAVE, { voices: clack(0, 0.3) }, 0.8], [LEAVE + 1, { voices: clack(0, 0.34) }, 0.8],
  ],
  ride: (T) => [
    [0.1, CHIME, 0.6], [0.3, { say: T.next1, who: "host" }, 0.8], [3, { say: T.five, who: "local", slow: true }, 0.6],
    [4.4, CHIME, 0.6], [4.6, { say: T.next2, who: "host" }, 0.8], [5.6, "huh", 0.3],
    [8.2, CHIME, 0.6], [8.4, { say: T.last, who: "host" }, 0.8], [ARRIVE, HISS, 0.8], [ARRIVE + 0.1, "open", 0.4],
    [10.8, { say: T.already, who: "local", slow: true }, 0.8], [12.5, { say: T.took, who: "host" }, 0.8], [12.5, "pon", 0.3],
  ],
  build: (T) => [
    [0.3, { say: T.build, who: "host" }, 0.8], ...Array.from({ length: 12 }, (_, i) => [LAID[0] + i * 0.62, CLICK, 0.6]),
    [4.6, { say: T.long, who: "local", slow: true }, 0.7], [6.6, { say: T.longer, who: "host" }, 0.8],
    [LINKED, "star", 0.6], [LINKED, "good", 0.5], [DEPART, { say: T.depart, who: "host" }, 0.9], [DEPART, "go", 0.5], [11.6, "huh", 0.3],
  ],
  floor: (T) => [
    ...RUNS.map((at) => [at, WHOOSH, 0.9]), ...RUNS.map((at) => [at + NEAR, "swish", 0.6]),
    [1.6, { say: T.close, who: "local" }, 0.9], [4.3, { say: T.tooClose, who: "host" }, 0.8], [DOZE, "night", 0.35],
    [10.2, { say: T.lap, who: "host" }, 0.8], [10.8, "plop", 0.3],
  ],
  night: (T) => [
    [HUSH, { say: T.hush, who: "host", slow: true }, 0.5], [REPORT[0], "open", 0.3], ...REPORT.slice(1).map((at) => [at, "select", 0.35]),
    [SEAL, { voices: [...tone("tri", 150, 70, 0.16, 0.6), ...tone("noise", 1400, 500, 0.08, 0.35)] }, 0.9], [9.4, { say: T.eight, who: "host", slow: true }, 0.45],
  ],
  cta: () => [[0.1, "evolved", 0.4], [1.3, "pon", 0.5], [2.4, CHIME, 0.7]],
};

export const show = makeShow({
  id: "train-watching",
  host: HOST,
  text: TEXT,
  cast: [SLEEPER],
  scenes: [open, wait, board, ride, build, floor, night, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("G4"), local: note("D4") },
  blink: 0.5,
  bar: RED,
  bpm: 120,
});

export { TEXT, PASS, PIECES };
