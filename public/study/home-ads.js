// "Owl Mochi's Small Print Class: how to read a home ad." A lesson for the Study tab, made like an episode of Mochi TV
// (public/shows/): every frame is a pure function of the time. It answers what the episode "mansion-poem" leaves
// everybody asking (an advertisement can be true to the letter and still leave out the lift, the leak and the wall). Owl Mochi
// teaches, who reads terms and conditions to the end for pleasure. The ads of two countries, two things from each:
//   Japan: in an ad 1 minute on foot is 80 metres of road, rounded up; hills and traffic lights are not counted ·
//   Japan: 1LDK is one room, and a Living, Dining and Kitchen room besides ·
//   America: "1.5 baths" is one bathroom, and one more with a toilet and a sink but no bath ·
//   America: old New York apartments really did have a bathtub in the kitchen, because the water was there ·
//   both: a word like "lovely" is different for everybody; a number is the same for whoever measures it.
// Each of the first four was checked against a source before it was written (the comment above the topic in topics.js).
// Tempo: 108 BPM, 80 beats (44.4 s).
import { W, INK, lerp, seg, rnd, ease, pop, slam } from "../shows/stage.js";
import { hop, bob, frac, shaken, jolt, band, shifted, makeShow } from "../shows/trip.js";
import { note } from "../sound.js";

const BPM = 108;
const HOST = "owl";
const PAPER = "#fffdf6";
const SOFT = "#7c7396";
const PLUM = "#6f5bb0"; // the lesson's colour
const RED = "#e2533d";
const DOTS = ["#6f5bb0", "#e8788f", "#4a9be8", "#3fae8c"];

const TEXT = {
  ja: {
    channel: "ふくろうもちの 細かい字 教室",
    hook: "家の 広告、\nどう 読むの？", hookNews: "「徒歩5分」は\n何メートル？",
    series: "1分で 分かる！", title: "家の 広告、\nどう 読むの？", titleRead: "日本と アメリカの 細かい 字", sub: "全部 読もう。", hello: "ポエムは いいから、\n下の ほうを 見よう。",
    r1: "日本：「徒歩1分」は 何メートル？", t1: "80メートル", l1: "広告では、歩いて 1分を 道の 長さ 80メートルと\n数える。あまりは 切り上げ。坂や 信号は 入らない",
    station: "駅", home: "家", five: "5分なら 400メートルまで", light: "赤信号は 入らない",
    r2: "日本：なぞの 暗号「1LDK」", t2: "1部屋 ＋ LDK", l2: "Lは リビング、Dは ダイニング、Kは キッチン。\n前の 数字は、それとは べつの 部屋の 数",
    living: "L くつろぐ", dining: "D 食べる", kitchen: "K 料理する", one: "1 ねる部屋",
    r3: "アメリカ：おふろが「1.5こ」？", t3: "ハーフ バス", l3: "0.5は、トイレと 手あらい だけで おふろが ない 部屋。\nおふろが 半分に 切れて いる わけでは ない",
    full: "1", half: "0.5", noTub: "おふろ なし", cut: "これでは ない",
    r4: "アメリカ：台所に おふろ、は 本当？", t4: "本当に あった", l4: "100年ほど 前の ニューヨークの 古い アパート。水道が\n台所に あったので、そこに おふろを 置いた",
    old: "100年ほど 前", lid: "ふたを すれば テーブル",
    r5: "どちらの 国でも、見る ところは 同じ", t5: "言葉より 数字", l5: "「すてき」は 人に よって ちがう。\n「80メートル」は、だれが はかっても 同じ",
    vague: ["すてき", "伝説", "いごこち"], facts: ["80メートル", "1部屋", "312だん"], feel: "気持ち", check: "たしかめられる",
    recap: "今日の まとめ",
    keys: ["徒歩1分は 80メートル", "1LDKは 1部屋と LDK", "0.5バスは おふろ なし", "言葉より 数字を 見る"],
    bye: "一番 下まで 読んだ 人、\n…えらい。しっ。", exam: "テストへ！",
  },
  en: {
    channel: "Owl Mochi's Small Print Class",
    hook: "How Do You Read\na Home Ad?", hookNews: "How far is\n\"5 minutes' walk\"?",
    series: "In one minute!", title: "How Do You Read\na Home Ad?", titleRead: "The small print of Japan and America", sub: "Let's read all of it.", hello: "Never mind the poem.\nLook further down.",
    r1: "Japan: how far is \"1 minute on foot\"?", t1: "80 metres", l1: "In an ad, 1 minute's walk is 80 metres of road, rounded\nup. Hills and traffic lights are not counted",
    station: "STATION", home: "HOME", five: "5 minutes: up to 400 metres", light: "Red lights don't count",
    r2: "Japan: the secret code \"1LDK\"", t2: "1 room + LDK", l2: "L is for living, D is for dining, K is for kitchen. The\nnumber in front counts the other rooms",
    living: "L relax", dining: "D eat", kitchen: "K cook", one: "1 sleep",
    r3: "America: how can a home have \"1.5 baths\"?", t3: "Half bath", l3: "The .5 is a room with a toilet and a sink, but no bath or\nshower. Nobody has cut a bathtub in half",
    full: "1", half: ".5", noTub: "No bathtub", cut: "Not this",
    r4: "America: a bathtub in the kitchen, really?", t4: "Yes, really", l4: "In old New York apartments, about 100 years ago. The\nwater pipes were in the kitchen, so the tub was too",
    old: "About 100 years ago", lid: "Lid on: a table",
    r5: "In both countries, look for the same thing", t5: "Numbers, not words", l5: "\"Lovely\" is different for everybody.\n80 metres is the same for whoever measures it",
    vague: ["lovely", "legend", "cozy"], facts: ["80 metres", "1 room", "312 stairs"], feel: "A feeling", check: "You can check it",
    recap: "Today's points",
    keys: ["1 minute's walk is 80 metres", "1LDK: 1 room and an LDK", "Half a bath has no bathtub", "Look for numbers, not words"],
    bye: "You read to the very end.\n...Well done. Shh.", exam: "Exam time!",
  },
};

// ------------------------------------------------------------------ props

/** The board at the bottom of every scene: the point in a line, the words, and what they mean. */
function board(g, s, n) {
  const { b, T } = s;
  g.rr(-10, 700, W + 20, 280, 0, "#ddd4f3", INK, 4);
  g.at(0, lerp(300, 0, ease.out(seg(b, 0.2, 1))), {}, () => {
    g.rr(22, 676, W - 44, 232, 28, PAPER, INK, 5);
    g.text(T[`r${n}`], W / 2, 712, 22, { fill: SOFT, weight: 800, max: W - 90 });
    g.telop(T[`t${n}`], W / 2, 768, 50, { fill: "#b7a3f0", scale: pop(b, 1, 0.5), max: W - 120 });
    if (b >= 2.6) g.text(T[`l${n}`], W / 2, 854, 22, { max: W - 84, weight: 800, leading: 1.42 });
  });
}
/** The night library: shelves, lamplight, a floor. */
function library(g, wall = "#efe8fb", shelf = "rgba(111,91,176,0.16)") {
  g.fill(wall);
  for (let row = 0; row < 5; row++) {
    for (let i = 0; i < 15; i++) g.rr(4 + i * 37, 150 + row * 92 + rnd(row * 20 + i) * 14, 29, 74, 4, shelf, null, 0);
    g.c.fillStyle = shelf;
    g.c.fillRect(0, 226 + row * 92, W, 8);
  }
  g.rr(-10, 610, W + 20, 120, 0, "#b9a6d9", INK, 4);
}
const label = (g, str, x, y, b, at, fill = PAPER, size = 21) => g.chip(str, x, y, { size, fill, align: "center", scale: pop(b, at, 0.35) });
function cross(g, x, y, r, k) {
  if (k <= 0) return;
  g.at(x, y, { scale: k }, () => { for (const d of [-1, 1]) g.line(-r, -r * d, r, r * d, RED, 13); });
}
function house(g, x, y, k = 1) {
  g.at(x, y, { scale: k }, () => {
    g.rr(-42, -56, 84, 60, 6, PAPER, INK, 5);
    g.path([[-56, -52], [0, -102], [56, -52]]);
    g.paint("#ff9a8a", INK, 5);
    g.rr(-13, -34, 26, 38, 5, "#c79a6b", INK, 4);
  });
}
function tub(g, x, y, k = 1, cut = false) {
  g.at(x, y, { scale: k }, () => {
    const c = g.c;
    c.save();
    if (cut) { g.path([[-120, -110], [-6, -110], [10, -70], [-10, -40], [8, -10], [-4, 40], [-120, 40]]); c.clip(); }
    c.beginPath(); c.roundRect(-92, -72, 184, 78, [10, 10, 44, 44]); g.paint(PAPER, INK, 5);
    g.rr(-102, -84, 204, 20, 10, PAPER, INK, 5);
    for (let i = 0; i < 6; i++) g.oval(-70 + i * 28, -88 - (i % 2) * 10, 17, 15, "#e1f3ff", INK, 3);
    c.restore();
    if (cut) { g.path([[-6, -100], [10, -70], [-10, -40], [8, -10], [-2, 8]], false); g.paint(null, INK, 5); }
  });
}
function toilet(g, x, y, k = 1) {
  g.at(x, y, { scale: k }, () => {
    g.rr(-34, -96, 68, 44, 8, PAPER, INK, 4.5);
    g.path([[-26, -30], [26, -30], [18, 6], [-18, 6]]);
    g.paint(PAPER, INK, 4.5);
    g.oval(0, -40, 40, 17, PAPER, INK, 4.5);
    g.oval(0, -41, 24, 8, "#bfe6ff", INK, 3);
  });
}
function sink(g, x, y, k = 1) {
  g.at(x, y, { scale: k }, () => {
    g.rr(-9, -40, 18, 46, 4, PAPER, INK, 4.5);
    g.c.beginPath(); g.c.ellipse(0, -62, 42, 30, 0, 0, Math.PI); g.c.closePath(); g.paint(PAPER, INK, 4.5);
    g.line(0, -64, 0, -88, INK, 7);
    g.line(0, -88, 15, -84, INK, 7);
  });
}

// ------------------------------------------------------------------ the scenes

const title = {
  id: "title", beats: 8, chips: false,
  draw(g, s) {
    const { b, T, t } = s;
    shaken(g, jolt(b, 2, 10) + jolt(b, 3.5, 8), Math.floor(t * 30), () => {
      g.rays(W / 2, 560, { turn: t * 0.3, a: "#efe8fb", b: "#d9c8f5" });
      g.dots("rgba(255,255,255,0.45)", 44, 5, t * 20);
      g.chip(T.series, W / 2, 150, { size: 26, fill: "#fff3c4", scale: pop(b, 0.6, 0.4), align: "center" });
      g.text(T.titleRead, W / 2, 208, 25, { max: W - 60 });
      g.telop(T.title, W / 2, 306, 60, { scale: slam(b, 2), max: W - 60 });
      g.telop(T.sub, W / 2, 426, 36, { fill: "#fff", scale: slam(b, 3.5), max: W - 80 });
      // a brochure: three gold lines, and a great deal underneath
      g.at(408, lerp(1300, 780, ease.back(seg(b, 4, 5))), { rot: 0.07 }, () => {
        g.rr(-92, -140, 184, 280, 8, "#1d1a2c", INK, 5);
        for (let i = 0; i < 3; i++) g.rr(-54, -106 + i * 26, 108 - i * 22, 9, 4, "#f3d27a", null, 0);
        for (let i = 0; i < 14; i++) g.rr(-74, -8 + i * 10, 60 + rnd(i) * 88, 3.5, 1.5, "rgba(255,255,255,0.6)", null, 0);
      });
      g.mochi(HOST, "win", 162, lerp(1300, 936, ease.back(seg(b, 3.4, 4.4))), 260, { ...bob(b, 0, 0.08) });
      g.bubble(T.hello, 180, 656, { size: 26, scale: pop(b, 5, 0.5), max: 320 });
    });
  },
};

const STEP = 5;
const walk = {
  id: "walk", beats: 12,
  draw(g, s) {
    const { b, T } = s;
    g.sky("#cdeaff", "#f2fbff", 700);
    g.c.fillStyle = "#b9e6a8";
    g.c.fillRect(0, 470, W, 240);
    g.rr(-10, 520, W + 20, 84, 0, "#cfc6bb", INK, 4);
    house(g, 60, 516, 0.95);
    g.rr(436, 424, 96, 90, 8, "#4a9be8", INK, 5);
    g.text(T.station, 484, 468, s.lang === "ja" ? 42 : 20, { fill: "#fff", max: 84 });
    // five lengths of road, 80 metres each
    for (let i = 0; i < 5; i++) {
      const k = pop(b, 2 + i * 0.6, 0.35);
      if (k <= 0) continue;
      const x = 62 + i * 84;
      g.rr(x, 548, 84 * Math.min(1, k), 28, 5, i % 2 ? "#ffe08a" : "#fff6d8", INK, 3.5);
      g.text("80m", x + 42, 563, 18, { max: 70 });
      g.oval(x + 42, 634, 19, 19, DOTS[i % 4], INK, 3.5);
      g.text(String(i + 1), x + 42, 635, 20, { fill: "#fff" });
    }
    if (b >= STEP + 1) label(g, T.five, W / 2, 226, b, STEP + 1, "#ffd23f", 27);
    // a hill and a red light, which the ad does not know about
    g.line(286, 516, 286, 380, INK, 7);
    g.rr(266, 326, 40, 66, 12, "#59606d", INK, 4);
    g.oval(286, 344, 11, 11, "#ff5a5a", INK, 2.5);
    g.oval(286, 373, 11, 11, "#3d5a48", INK, 2.5);
    label(g, T.light, 286, 292, b, 8, PAPER, 20);
    const go = seg(b, 1.6, 6);
    g.mochi(HOST, b >= 8 ? "hurt" : "idle", lerp(120, 214, go), 516 - hop(b * 2) * 8 * (go < 1 ? 1 : 0), 120, bob(b, 0, 0.06));
    board(g, s, 1);
  },
};

const code = {
  id: "code", beats: 12,
  draw(g, s) {
    const { b, T } = s;
    library(g);
    g.telop("1LDK", W / 2, 206, 92, { scale: slam(b, 0.4) });
    // the plan of a home, from above
    const rooms = [["living", 40, 290, 176, 150, "#fff3c4", 1.6], ["dining", 216, 290, 130, 150, "#ffe0d0", 2.4], ["kitchen", 216, 440, 130, 120, "#dcf3e6", 3.2], ["one", 372, 290, 134, 270, "#dcebff", 5]];
    for (const [key, x, y, w, h, fill, at] of rooms) {
      const k = pop(b, at, 0.35);
      if (k <= 0) continue;
      g.at(x + w / 2, y + h / 2, { scale: k }, () => { g.rr(-w / 2, -h / 2, w, h, 4, fill, INK, 6); const up = key === "one" ? -72 : key === "kitchen" ? -26 : -14; g.text(T[key].split(" ")[0], 0, up, key === "kitchen" ? 46 : 54, { fill: PLUM }); g.text(T[key].split(" ").slice(1).join(" "), 0, up + (key === "kitchen" ? 38 : 48), 20, { max: w - 16 }); });
    }
    g.rr(40, 440, 176, 120, 4, "#fff3c4", INK, 6 * (b >= 1.6 ? 1 : 0));
    if (b >= 3.2) { g.oval(128, 500, 44, 27, "#f2b8a8", INK, 4); g.rr(236, 538, 90, 15, 6, "#aab4c2", INK, 3); }
    if (b >= 5) { g.rr(396, 466, 86, 78, 12, "#ffb9c4", INK, 4); g.rr(404, 458, 70, 24, 10, PAPER, INK, 3.5); }
    g.mochi(HOST, b >= 6 ? "win" : "idle", 482, 674, 128, { ...bob(b, 0, 0.06), flip: true });
    board(g, s, 2);
  },
};

const SPLIT = 6;
const bath = {
  id: "bath", beats: 12,
  draw(g, s) {
    const { b, T } = s;
    g.fill("#e9f6ff");
    for (let x = 0; x <= W; x += 54) g.line(x, 0, x, 610, "rgba(74,155,232,0.14)", 3);
    for (let y = 0; y <= 610; y += 54) g.line(0, y, W, y, "rgba(74,155,232,0.14)", 3);
    g.rr(-10, 610, W + 20, 120, 0, "#bcd9ee", INK, 4);
    for (const [x, name, at] of [[142, T.full, 0.8], [398, T.half, 2.4]]) {
      g.rr(x - 122, 262, 244, 316, 22, PAPER, INK, 5);
      g.at(x, 262, { scale: pop(b, at, 0.35) }, () => { g.oval(0, 0, 44, 44, "#ffd23f", INK, 5); g.text(name, 0, 2, 38); });
    }
    if (b >= 1.2) { tub(g, 142, 560, 0.92 * pop(b, 1.2, 0.35)); toilet(g, 86, 430, 0.95 * pop(b, 1.5, 0.35)); sink(g, 200, 430, 0.95 * pop(b, 1.8, 0.35)); }
    if (b >= 2.8) { toilet(g, 342, 430, 0.95 * pop(b, 2.8, 0.35)); sink(g, 456, 430, 0.95 * pop(b, 3.1, 0.35)); label(g, T.noTub, 398, 520, b, 4, "#ffe0e6", 24); }
    if (b >= SPLIT) {
      // what everybody imagines
      const k = pop(b, SPLIT, 0.4);
      g.at(W / 2, 152, { scale: k }, () => { g.rr(-150, -56, 300, 112, 24, "#fff3c4", INK, 5); tub(g, -44, 40, 0.74, true); g.text(T.cut, 66, 0, 25, { max: 140 }); });
      cross(g, 194, 156, 36, pop(b, SPLIT + 1, 0.3));
    }
    g.mochi(HOST, b >= SPLIT && b < SPLIT + 2 ? "hurt" : "idle", 486, 676, 120, { ...bob(b, 0, 0.06), flip: true });
    board(g, s, 3);
  },
};

const LID = 6;
const kitchen = {
  id: "kitchen", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#fbeedd");
    for (let i = 0; i < 9; i++) g.rr(i * 64, 0, 30, 610, 0, "#f3dfc3", null, 0);
    // the fire escapes outside the window
    g.rr(330, 230, 170, 190, 8, "#a9c4dc", INK, 6);
    for (const y of [290, 350, 410]) { g.line(336, y, 494, y, "#59606d", 5); g.line(y % 100 ? 350 : 470, y, y % 100 ? 440 : 390, y - 58, "#59606d", 4); }
    g.rr(-10, 610, W + 20, 120, 0, "#c79a6b", INK, 4);
    label(g, T.old, 160, 230, b, 0.8, "#ffd23f", 24);
    // the cooker, the pipe, and the tub beside it
    g.rr(24, 470, 116, 142, 10, "#59606d", INK, 5);
    g.rr(42, 520, 80, 62, 8, "#3a3f4a", INK, 4);
    g.rr(48, 428, 68, 42, 10, "#ff9a8a", INK, 4);
    for (let i = 0; i < 2; i++) g.puff(68 + i * 28, 410 - frac(t * 0.7 + i / 2) * 70, 13, 0.8 * (1 - frac(t * 0.7 + i / 2)));
    const pipe = ease.out(seg(b, 1.6, 3));
    g.line(166, 610, 166, lerp(610, 400, pipe), "#7fa8c9", 13);
    if (pipe >= 1) { g.line(166, 400, 214, 400, "#7fa8c9", 13); g.line(214, 400, 214, 436, "#7fa8c9", 13); }
    tub(g, 320, 604, 1.25 * pop(b, 3, 0.4));
    if (b >= 3.6 && b < LID) for (let i = 0; i < 3; i++) g.oval(214, 448 + frac(t * 2 + i / 3) * 40, 5, 9, "#8fd3ff", INK, 2.5);
    if (b >= LID) {
      g.at(0, lerp(-160, 0, ease.bounce(seg(b, LID, LID + 0.8) * 0.5)), {}, () => {
        g.rr(178, 470, 284, 26, 8, "#b98a5e", INK, 5);
        g.oval(260, 462, 44, 12, PAPER, INK, 4);
        g.oval(260, 452, 24, 13, "#e2a458", INK, 4);
        g.rr(348, 432, 32, 38, 6, "#8fd19e", INK, 4);
      });
      label(g, T.lid, 320, 640, b, LID + 1, "#fff3c4", 22);
    }
    g.mochi(HOST, b >= LID ? "win" : "idle", 486, 676, 120, { ...bob(b, 0, 0.06), flip: true });
    board(g, s, 4);
  },
};

const numbers = {
  id: "numbers", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    library(g, "#eef8ef", "rgba(63,174,140,0.14)");
    // words float; numbers stand on the ground
    T.vague.forEach((word, i) => {
      const k = pop(b, 0.8 + i * 0.6, 0.4);
      if (k <= 0) return;
      const x = 120 + Math.sin(t * 1.2 + i * 2) * 16, y = 268 + i * 92 + Math.sin(t * 1.7 + i) * 9;
      g.at(x, y, { scale: k }, () => { for (const [dx, r] of [[-48, 30], [0, 40], [48, 30]]) g.oval(dx, 0, r, r * 0.8, null, INK, 8); for (const [dx, r] of [[-48, 30], [0, 40], [48, 30]]) g.oval(dx, 0, r, r * 0.8, "#ffe0ec", null, 0); g.text(word, 0, 2, 25, { max: 120 }); });
    });
    T.facts.forEach((fact, i) => {
      const at = 3.4 + i * 0.7;
      const y = lerp(80, 578 - i * 84, ease.in(seg(b, at, at + 0.4)));
      if (b >= at) { g.rr(306, y - 40, 206, 78, 8, ["#ffd23f", "#8fd3ff", "#a9dfc4"][i], INK, 5); g.text(fact, 409, y, 29, { max: 186 }); }
    });
    label(g, T.feel, 120, 552, b, 6, "#ffe0ec", 24);
    label(g, T.check, 409, 646, b, 6.6, "#fff3c4", 24);
    g.mochi(HOST, b >= 6 ? "win" : "idle", 236, 676, 140, bob(b, 0, 0.06));
    board(g, s, 5);
  },
};

const recap = {
  id: "recap", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#f4effc");
    g.dots("rgba(111,91,176,0.13)", 44, 6, t * 14);
    g.telop(T.recap, W / 2, 168, 54, { fill: "#b7a3f0", scale: slam(b, 0.2, 0.4) });
    g.line(80, 250, 80, lerp(250, 490, ease.out(seg(b, 0.4, 4.4))), INK, 6);
    T.keys.forEach((key, i) => {
      const k = pop(b, 0.8 + i * 0.9, 0.45);
      const y = 250 + i * 80;
      if (k <= 0) return;
      g.oval(80, y, 22 * k, 22 * k, DOTS[i], INK, 4);
      g.text(String(i + 1), 80, y + 1, 22 * k, { fill: "#fff", max: 30 });
      g.at(114, y, { scale: k }, () => { g.rr(0, -30, 400, 60, 18, PAPER, INK, 4); g.text(key, 200, 2, 24, { max: 370, weight: 800 }); });
    });
    g.mochi(HOST, b >= 6 ? "idle" : "win", 128, lerp(1200, 930, ease.back(seg(b, 5, 6))), 220, { ...bob(b, 0, 0.08) });
    g.bubble(T.bye, 158, 700, { size: 24, scale: pop(b, 6, 0.4) * (1 - seg(b, 8.6, 9)), max: 290, side: 1 });
    g.burst(392, 700, 108, { scale: pop(b, 9, 0.5), rot: 0.1 + Math.sin(b * Math.PI) * 0.04, fill: RED });
    g.telop(T.exam, 392, 700, 50, { fill: "#fff", scale: pop(b, 9, 0.5), rot: 0.1, max: 166 });
  },
};

// ------------------------------------------------------------------ sound

// One song under the whole lesson, its own: a tiptoe through a library at night, in E minor. A plucked bass walks between
// the shelves, a tick of wood turns the pages, and the tune looks up, stops, and reads the line again. It ends on "shh".
const NIGHT = ["B3", "D4", "E4", "F#4", "G4", "A4", "B4", "D5", "E5", "F#5", "G5", "A5", "B5"];
const CLOSE = 8;
const score = (beats) => {
  const set = Math.max(0, Math.floor((beats - CLOSE) / 4) * 4);
  const rest = beats - set;
  const at = (rest - 1) * 0.4;
  return [
    ...band(set, {
      chords: ["Em", "Am", "D", "G", "C", "Am", "B7", "Em"], drums: "k.c.h.c.k.cch.c.", bass: 0.28, bassStyle: "walk", arp: 0.07, arpStyle: "pluck",
      scale: NIGHT, melody: ["2-4-6--4", "5-5-8---", "7-5-3--5", "4-6-4---", "4-6-8--a", "8-5-8---", "7-6-3-6-", "4_2_----"], wave: "tri", lead: 0.27, swing: 0.16,
    }),
    ...shifted([
      ...band(rest - 1, { chords: ["C", "D", "Em", "Em"], drums: "........", bass: 0.24, bassStyle: "root", arp: 0.07, arpStyle: "pad", scale: NIGHT, melody: ["8___6___", "7___5___", "4___2___", "2_______"], wave: "tri", lead: 0.26 }),
      ...["E2", "B3", "E4", "G4"].map((name, i) => ({ w: i ? "soft" : "tri", f: note(name), t: at + i * 0.05, d: 0.9, v: i ? 0.16 : 0.3, env: "soft" })),
      { w: "noise", f: 6200, f2: 4200, t: at + 0.3, d: 0.4, v: 0.08 },
    ], set),
  ];
};

const said = (line) => ({ say: line, who: "host", slow: true });
const CUES = {
  title: (T) => [[0.4, "swish", 0.4], [2, "bighit", 0.6], [3.5, "bighit", 0.5], [5.2, said(T.hello), 0.6]],
  walk: (T) => [[1.2, said(T.r1), 0.6], ...[0, 1, 2, 3, 4].map((i) => [2 + i * 0.6, "select", 0.35]), [STEP + 1, "good", 0.4], [8, "huh", 0.35]],
  code: (T) => [[0.4, "bighit", 0.4], [1.2, said(T.r2), 0.6], [1.6, "select", 0.35], [2.4, "select", 0.35], [3.2, "select", 0.35], [5, "pon", 0.45], [6, "good", 0.4]],
  bath: (T) => [[0.8, "pon", 0.4], [1.2, said(T.r3), 0.6], [2.4, "pon", 0.4], [4, "select", 0.35], [SPLIT, "huh", 0.4], [SPLIT + 1, "bad", 0.35]],
  kitchen: (T) => [[1.2, said(T.r4), 0.6], [1.6, "swish", 0.35], [3, "pon", 0.45], [3.6, "candy", 0.3], [LID, "thud", 0.5], [LID + 1, "good", 0.4]],
  numbers: (T) => [[1, said(T.r5), 0.6], ...[0, 1, 2].map((i) => [3.8 + i * 0.7, "thud", 0.5]), [6, "pon", 0.4], [6.6, "good", 0.4]],
  recap: (T) => [...T.keys.map((_, i) => [0.8 + i * 0.9, "select", 0.35]), [6, said(T.bye), 0.6], [8.2, "shh", 0.4], [9, "pon", 0.5], [9.2, "good", 0.4]],
};

export const show = makeShow({
  id: "home-ads",
  host: HOST,
  text: TEXT,
  cast: [],
  scenes: [title, walk, code, bath, kitchen, numbers, recap],
  score,
  cues: CUES,
  voices: { host: note("A4") },
  blink: 0.5,
  bar: PLUM,
  bpm: BPM,
});
