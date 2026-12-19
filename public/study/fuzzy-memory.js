// "Pyramid Mochi's Memory Class: why are childhood memories fuzzy?" A lesson for the Study tab, made like an episode
// of Mochi TV (public/shows/): every frame is a pure function of the time. It answers the question the episode
// "somewhere-field" leaves open (Plain Mochi and Rocket Mochi cannot agree on a field they went to as second
// graders, and nobody can find it again), and the field is a spot on the map (public/map/spots.js).
// Pyramid Mochi, who "was there for everything" 4,500 years ago, teaches five things, one a scene, each with a
// board at the bottom that gives the word and one line of what it means:
//   a memory is not a recording: it is put together again every time it is recalled ·
//   each rebuild can change it (other people's words and other memories get mixed in), so two people can both be
//   sure and both differ, and being sure is not the same as being right ·
//   a place felt bigger because you were smaller: the body is the ruler ·
//   only what you paid attention to is kept (Mochi only followed, so the way is gone), and the hippocampus, which
//   stores places and events, is still growing in childhood: almost nothing from before the age of 3 or 4 lasts ·
//   what moved you is kept best: where it was fades, that it was fun stays.
// It ends on the main points again, as a list, and sends the class to the exam (public/study/topics.js asks about
// exactly these things). Everything is drawn with the pen. Tempo: 120 BPM, 96 beats (48 s).
import { W, INK, lerp, seg, rnd, ease, pop, slam } from "../shows/stage.js";
import { hop, bob, within, shaken, jolt, band, makeShow } from "../shows/trip.js";
import { note } from "../sound.js";
import { schoolHat } from "../shows/second-grade.js";

const BPM = 120;
const HOST = "pyramid";
const PAPER = "#fffdf6";
const SOFT = "#a07c68";
const VIOLET = "#9a6be0";
const PINK = "#ff8fa3";
const RED = "#e23d3d";
const DOTS = ["#9a6be0", "#4a9be8", "#59b36b", "#ff8fa3"];

const TEXT = {
  ja: {
    channel: "ピラミッドもちの きおく教室",
    series: "1ぷんで わかる！", title: "きおくの ふしぎ", titleRead: "こどもの ころの きおくは なぜ あいまい？", sub: "あの はらっぱは どこ？", hello: "わしが わかい\nころはな…",
    r1: "きおくは ろくが では ない", t1: "記憶（きおく）", l1: "おもいだす たびに、あたまの 中で\nもういちど くみたてて いるんだ",
    rec: "ろくが", build: "くみたて", again: "もう いちど おもいだすと…",
    r2: "くみたてる たびに すこし かわる", t2: "つくりなおし", l2: "人の はなしや ほかの きおくが まざる。\nじしんが あっても ちがう ことが ある",
    mine: "もちの きおく", yours: "ロケットの きおく", both: "どっちも じしん まんまん",
    r3: "からだが 小さいと せかいは 大きい", t3: "大きさの かんじかた", l3: "じぶんの からだを ものさしに するから、\n小さい ころの ばしょは ひろく おぼえる",
    then: "2ねんせい", now: "いま", same: "おなじ くさ",
    r4: "ちゅういした こと だけ のこる", t4: "海馬（かいば）", l4: "ばしょや できごとを おぼえる ところ。\nこどもの うちは まだ そだって いる",
    followed: "ついて いった だけ", noMap: "みちは のこらない", age: "3〜4さい より まえは ほとんど のこらない",
    r5: "きもちが うごくと わすれにくい", t5: "きもちの きおく", l5: "どこかは わすれても、\nたのしかった ことは ずっと のこる",
    fun: "たのしかった！", where: "どこ？",
    recap: "きょうの まとめ",
    keys: ["きおくは ろくが じゃない", "おもいだす たびに つくりなおす", "小さいと せかいは 大きく みえる", "きもちの きおくは のこる"],
    bye: "わしの きおくは\nかんぺき。…たぶん。", exam: "テストへ！",
  },
  en: {
    channel: "Pyramid Mochi's Memory Class",
    series: "In one minute!", title: "The Puzzle of Memory", titleRead: "Why are childhood memories so fuzzy?", sub: "Where WAS that field?", hello: "Now, when\nI was young...",
    r1: "A memory is not a recording", t1: "Memory", l1: "Each time you remember, your mind\nputs the memory together again",
    rec: "Recording", build: "Rebuilding", again: "Remember it once more...",
    r2: "Each rebuild changes it a little", t2: "Rebuilding", l2: "Other people's words and other memories mix in.\nYou can be sure and still be wrong",
    mine: "Mochi's memory", yours: "Rocket's memory", both: "Both completely sure",
    r3: "A small body makes a big world", t3: "Sense of size", l3: "Your own body is your ruler, so a place\nfrom when you were small is remembered big",
    then: "Second grade", now: "Now", same: "The same grass",
    r4: "Only what you noticed is kept", t4: "Hippocampus", l4: "The part that stores places and events.\nIn a child it is still growing",
    followed: "I only followed", noMap: "The way is not kept", age: "Almost nothing from before age 3-4 lasts",
    r5: "Strong feelings are hard to forget", t5: "Memory of feelings", l5: "You may forget where it was,\nbut that it was fun stays for good",
    fun: "That was FUN!", where: "Where?",
    recap: "Today's points",
    keys: ["A memory is not a recording", "Recalling it rebuilds it", "Small you, big world", "Feelings are what stay"],
    bye: "MY memory is\nperfect. ...Probably.", exam: "Exam time!",
  },
};

// ------------------------------------------------------------------ props

/** The board at the bottom of every scene: the point in a line, the word, and what it means. */
function board(g, s, n) {
  const { b, T } = s;
  g.rr(-10, 700, W + 20, 280, 0, "#efe8fb", INK, 4);
  g.at(0, lerp(300, 0, ease.out(seg(b, 0.2, 1))), {}, () => {
    g.rr(22, 676, W - 44, 232, 28, PAPER, INK, 5);
    g.text(T[`r${n}`], W / 2, 712, 22, { fill: SOFT, weight: 800, max: W - 90 });
    g.telop(T[`t${n}`], W / 2, 768, 54, { fill: VIOLET, scale: pop(b, 1, 0.5), max: W - 120 });
    if (b >= 2.6) g.text(T[`l${n}`], W / 2, 854, 23, { max: W - 84, weight: 800, leading: 1.42 });
  });
}

/** The wall of the classroom behind a scene. */
function wall(g, s, a = "#f3edff", dot = "rgba(154,107,224,0.14)") {
  g.fill(a);
  g.dots(dot, 44, 6, s.t * 10);
}

/**
 * The field as somebody remembers it, in a box `w` × `h` with its middle at (0, 0): sky, grass, white clover.
 * `river` and `trees` are what that somebody adds (0…1 how far the river is drawn in; how many trees).
 */
function scene(g, w, h, { river = 0, trees = 0, fade = 0 } = {}) {
  const c = g.c;
  c.fillStyle = "#bfe6ff";
  c.fillRect(-w / 2, -h / 2, w, h);
  g.oval(w * 0.26, -h * 0.24, h * 0.11, h * 0.11, "#fff3a8", null, 0);
  c.fillStyle = "#9dd98a";
  c.fillRect(-w / 2, -h * 0.02, w, h * 0.52);
  for (let i = 0; i < 9; i++) g.oval(-w / 2 + (0.08 + rnd(i * 3) * 0.84) * w, h * (0.08 + rnd(i + 7) * 0.36), h * 0.022, h * 0.022, "#fffdf8", null, 0);
  if (river > 0) {
    c.save();
    c.beginPath();
    c.rect(-w / 2, -h / 2, w * river, h);
    c.clip();
    c.beginPath();
    c.moveTo(-w / 2, h * 0.3);
    c.bezierCurveTo(-w * 0.2, h * 0.12, w * 0.1, h * 0.46, w / 2, h * 0.24);
    g.paint(null, "#4a9be8", h * 0.1);
    c.restore();
  }
  for (let i = 0; i < trees; i++) {
    const x = (i - (trees - 1) / 2) * w * 0.17 - w * 0.12;
    g.line(x, h * 0.04, x, -h * 0.1, INK, h * 0.035);
    g.path([[x - h * 0.11, -h * 0.06], [x, -h * 0.36], [x + h * 0.11, -h * 0.06]]);
    g.paint("#59b36b", INK, 2.5);
  }
  if (fade > 0) {
    c.fillStyle = `rgba(255,253,246,${fade})`;
    c.fillRect(-w / 2, -h / 2, w, h);
  }
}

/** That picture in a white frame, like a photograph. */
function photo(g, x, y, w, h, opts = {}, { rot = 0, scale = 1 } = {}) {
  if (scale <= 0) return;
  g.at(x, y, { rot, scale }, () => {
    g.rr(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 6, PAPER, INK, 4);
    g.c.save();
    g.c.beginPath();
    g.c.rect(-w / 2, -h / 2, w, h);
    g.c.clip();
    scene(g, w, h, opts);
    g.c.restore();
    g.rr(-w / 2, -h / 2, w, h, 0, null, INK, 3);
  });
}

/** A video camera, about 120 wide, its middle at (x, y). */
function camera(g, x, y, k = 1) {
  g.at(x, y, { scale: k }, () => {
    g.path([[30, -12], [64, -30], [64, 30], [30, 12]]);
    g.paint("#8e99a8", INK, 4);
    g.rr(-56, -34, 90, 68, 12, "#c9d2dd", INK, 5);
    g.oval(-24, 0, 17, 17, "#fffdf6", INK, 4);
    g.oval(-24, 0, 7, 7, INK, null, 0);
    g.oval(16, -16, 6, 6, RED, INK, 2.5);
  });
}

/** A tuft of grass standing on (x, y), `h` tall. */
function tuft(g, x, y, h) {
  for (const [dx, k, fill] of [[-20, 0.78, "#59b36b"], [0, 1, "#6cc39b"], [20, 0.86, "#59b36b"]]) {
    g.path([[x + dx - 12, y], [x + dx + (dx ? dx * 0.2 : 0), y - h * k], [x + dx + 12, y]]);
    g.paint(fill, INK, 3.5);
  }
}

/** A little clover crown, the thing that IS remembered. */
function crown(g, x, y, k) {
  if (k <= 0) return;
  g.at(x, y, { scale: k }, () => {
    g.c.beginPath();
    g.c.ellipse(0, 0, 34, 14, 0, 0, Math.PI * 2);
    g.paint(null, INK, 8);
    g.c.beginPath();
    g.c.ellipse(0, 0, 34, 14, 0, 0, Math.PI * 2);
    g.paint(null, "#6cc39b", 4);
    for (let i = 0; i < 5; i++) {
      const a = Math.PI + (Math.PI * (i + 0.5)) / 5;
      g.oval(Math.cos(a) * 34, Math.sin(a) * 14 - 3, 7.5, 7.5, "#fffdf8", INK, 2.5);
    }
  });
}

/** A musical note, for the chime. */
function chimeNote(g, x, y, k) {
  if (k <= 0) return;
  g.at(x, y, { scale: k }, () => {
    g.line(9, 8, 9, -26, INK, 4);
    g.path([[9, -26], [26, -18], [26, -8], [9, -16]]);
    g.paint("#ffd23f", INK, 3);
    g.oval(0, 10, 11, 8, "#ffd23f", INK, 3.5);
  });
}

// ------------------------------------------------------------------ the scenes

const title = {
  id: "title", beats: 8, chips: false,
  draw(g, s) {
    const { b, T, t } = s;
    shaken(g, jolt(b, 2, 10) + jolt(b, 3.5, 8), Math.floor(t * 30), () => {
      g.rays(W / 2, 560, { turn: t * 0.3, a: "#ece2ff", b: "#dccbfb" });
      g.dots("rgba(255,255,255,0.3)", 44, 5, t * 20);
      g.chip(T.series, W / 2, 150, { size: 26, fill: "#fff3c4", scale: pop(b, 0.6, 0.4), align: "center" });
      g.text(T.titleRead, W / 2, 218, 25, { fill: INK, weight: 900, max: W - 60 });
      g.telop(T.title, W / 2, 296, 76, { fill: VIOLET, scale: slam(b, 2), max: W - 50 });
      g.telop(T.sub, W / 2, 400, 42, { fill: "#fff", scale: slam(b, 3.5), max: W - 80 });
      photo(g, 118, lerp(1200, 560, ease.back(seg(b, 3.6, 4.6))), 150, 110, {}, { rot: -0.08 });
      g.oval(118, lerp(1200, 560, ease.back(seg(b, 3.6, 4.6))), 34 * pop(b, 4.8, 0.4), 34 * pop(b, 4.8, 0.4), PAPER, INK, 4);
      if (b >= 4.8) g.text("?", 118, 563, 44 * pop(b, 4.8, 0.4), { fill: RED });
      g.mochi("mochi", "idle", 450, lerp(1200, 930, ease.back(seg(b, 4.2, 5.2))), 150, { ...bob(b, 0.3) });
      g.mochi(HOST, "win", 290, lerp(1300, 936, ease.back(seg(b, 3.4, 4.4))), 230, { ...bob(b, 0, 0.08) });
      g.bubble(T.hello, 290, 690, { size: 30, scale: pop(b, 5, 0.5), max: 300 });
    });
  },
};

const CROSS = 3.2; // the camera is crossed out
const BUILT = [5, 7.4]; // the picture's nine pieces come together: [from, to]
const REBUILT = [10.6, 13]; // …and once more, with one piece that was not there before

const notVideo = {
  id: "rebuild", beats: 16,
  draw(g, s) {
    const { b, T } = s;
    wall(g, s);
    camera(g, 130, 250, 1);
    g.chip(T.rec, 130, 330, { size: 22, align: "center", fill: "#fff3c4", scale: pop(b, 0.6, 0.3) });
    if (b >= CROSS) for (const d of [-1, 1]) g.line(130 - 70, 250 - 54 * d, 130 + 70, 250 + 54 * d, RED, 12 * Math.min(1, slam(b, CROSS, 0.3)));
    // nine pieces, flying in from wherever they were kept
    const again = b >= 9.4;
    const together = again ? ease.out(seg(b, REBUILT[0], REBUILT[1])) : ease.out(seg(b, BUILT[0], BUILT[1]));
    const river = again ? 1 : 0;
    const [cx, cy, w, h] = [350, 300, 240, 180];
    if (b >= BUILT[0] - 0.6) {
      for (let i = 0; i < 9; i++) {
        const [col, row] = [i % 3, Math.floor(i / 3)];
        const loose = 1 - together;
        const dx = (rnd(i * 4.1 + river) - 0.5) * 300 * loose;
        const dy = (rnd(i * 2.3 + 7 + river) - 0.5) * 330 * loose;
        g.at(cx + dx, cy + dy, { rot: (rnd(i + 3) - 0.5) * 1.4 * loose }, () => {
          g.c.save();
          g.c.beginPath();
          g.c.rect(-w / 2 + (col * w) / 3, -h / 2 + (row * h) / 3, w / 3, h / 3);
          g.c.clip();
          scene(g, w, h, { river: river && row === 2 ? 1 : 0 });
          g.c.restore();
          g.rr(-w / 2 + (col * w) / 3, -h / 2 + (row * h) / 3, w / 3, h / 3, 2, null, INK, 2.5);
        });
      }
    }
    if (within(b, BUILT[0], 9.4)) g.chip(T.build, cx, 440, { size: 22, align: "center", fill: "#dff5e3", scale: pop(b, BUILT[0], 0.3) });
    if (again) g.chip(T.again, cx, 440, { size: 20, align: "center", fill: "#ffd9e2", scale: pop(b, 9.4, 0.3) });
    g.mochi(HOST, b >= REBUILT[1] ? "win" : "idle", 96, 668, 170, bob(b, 0, 0.04));
    g.mochi("mochi", b >= REBUILT[1] ? "hurt" : "idle", 216, 668, 110, bob(b, 0.5, 0.04));
    board(g, s, 1);
  },
};

const DRAWN = [4, 6]; // Rocket's river draws itself in
const GROWN = 6.6; // the trees: three for Mochi, one for Rocket
const SURE = 9.4;

const changing = {
  id: "change", beats: 16,
  draw(g, s) {
    const { b, T } = s;
    wall(g, s, "#eaf4ff", "rgba(74,155,232,0.14)");
    const sure = b >= SURE;
    const trees = b >= GROWN ? 1 : 0;
    photo(g, 142, 290, 200, 150, { trees: trees * 3 }, { rot: -0.04, scale: pop(b, 0.4, 0.4) });
    photo(g, 398, 290, 200, 150, { river: seg(b, DRAWN[0], DRAWN[1]), trees }, { rot: 0.04, scale: pop(b, 0.8, 0.4) });
    g.chip(T.mine, 142, 164, { size: 20, align: "center", fill: PAPER, scale: pop(b, 0.4, 0.4) });
    g.chip(T.yours, 398, 164, { size: 20, align: "center", fill: PAPER, scale: pop(b, 0.8, 0.4) });
    g.mochi("mochi", sure ? "win" : "idle", 142, 668 - (sure ? hop(b) * 10 : 0), 190, bob(b, 0, 0.04));
    g.mochi("rocket", sure ? "win" : "idle", 398, 668 - (sure ? hop(b, 0.5) * 10 : 0), 190, { ...bob(b, 0.5, 0.04), flip: true });
    if (sure) {
      g.chip(T.both, W / 2, 428, { size: 23, align: "center", fill: "#fff3c4", scale: pop(b, SURE, 0.3) });
      for (let i = 0; i < 3; i++) g.star(250 + i * 20, 540 + Math.sin(b * 6 + i * 2) * 14, 10, "#ffd23f", { rot: b + i, scale: pop(b, SURE + 0.4 + i * 0.2, 0.3) });
    }
    board(g, s, 2);
  },
};

const sizes = {
  id: "small", beats: 16,
  draw(g, s) {
    const { b, T } = s;
    wall(g, s, "#eef8e6", "rgba(89,179,107,0.14)");
    const c = g.c;
    c.fillStyle = "#cfeab8";
    c.fillRect(0, 610, W, 80);
    g.line(0, 610, W, 610, INK, 4);
    const tall = 250;
    const second = pop(b, 5, 0.4);
    // then: the grass is twice as tall as you
    tuft(g, 200, 612, tall * pop(b, 0.6, 0.5));
    g.mochi("mochi", "idle", 96, 612, 118, { ...bob(b, 0, 0.04), wear: [schoolHat] });
    g.chip(T.then, 140, 196, { size: 22, align: "center", fill: "#fff3c4", scale: pop(b, 0.6, 0.3) });
    // now: the same grass, and it comes up to your eyes
    if (second > 0) {
      tuft(g, 470, 612, tall * second);
      g.mochi("mochi", "idle", 360, 612, 236 * second, bob(b, 0.5, 0.03));
      g.chip(T.now, 400, 196, { size: 22, align: "center", fill: "#fff3c4", scale: second });
    }
    if (b >= 8) {
      const p = ease.out(seg(b, 8, 9));
      c.save();
      c.setLineDash([10, 8]);
      g.line(200, 612 - tall, lerp(200, 470, p), 612 - tall, RED, 4);
      c.restore();
      g.chip(T.same, 335, 612 - tall - 30, { size: 21, align: "center", fill: "#ffd9e2", scale: pop(b, 9, 0.3) });
    }
    board(g, s, 3);
  },
};

const WALK = [1, 7]; // the two of them go along the road
const FADE = [7.6, 10]; // …and then the road goes

const route = {
  id: "route", beats: 16,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    wall(g, s, "#fff5e2", "rgba(242,153,74,0.14)");
    // home at the bottom left, the field at the top right, and a road with three turns between them
    const road = [[70, 600], [200, 560], [130, 450], [300, 400], [240, 300], [400, 250]];
    const at = (p) => {
      const k = Math.min(road.length - 1.001, p * (road.length - 1));
      const i = Math.floor(k);
      return [lerp(road[i][0], road[i + 1][0], k - i), lerp(road[i][1], road[i + 1][1], k - i)];
    };
    const gone = seg(b, FADE[0], FADE[1]);
    c.save();
    c.globalAlpha = 1 - 0.88 * gone;
    c.setLineDash([2, 18]);
    g.path(road, false);
    g.paint(null, INK, 9);
    c.restore();
    g.rr(36, 566, 60, 50, 4, "#fff3c4", INK, 4);
    g.path([[28, 570], [66, 536], [104, 570]]);
    g.paint("#e8545f", INK, 4);
    photo(g, 436, 222, 130, 96, {}, { rot: 0.05 });
    const p = ease.inOut(seg(b, WALK[0], WALK[1]));
    const [rx, ry] = at(Math.min(1, p + 0.12));
    const [mx, my] = at(p);
    if (b < FADE[1]) {
      g.mochi("rocket", "idle", rx, ry + 16 - hop(b * 2) * 6, 64, { wear: [schoolHat], alpha: 1 - gone });
      g.mochi("mochi", "idle", mx, my + 16 - hop(b * 2, 0.5) * 6, 70, { wear: [schoolHat], alpha: 1 - gone });
    }
    if (within(b, 1.4, FADE[0])) g.chip(T.followed, 150, 190, { size: 22, align: "center", fill: PAPER, scale: pop(b, 1.4, 0.3) });
    if (b >= FADE[0] + 0.6) g.chip(T.noMap, 150, 190, { size: 22, align: "center", fill: "#ffd9e2", scale: pop(b, FADE[0] + 0.6, 0.3) });
    // what is kept instead: the crown and the chime
    crown(g, 372, 330, pop(b, 10.2, 0.4));
    chimeNote(g, 480, 322, pop(b, 10.8, 0.4));
    if (b >= 12) g.chip(T.age, W / 2, 630, { size: 19, align: "center", fill: "#fff3c4", scale: pop(b, 12, 0.3) });
    g.mochi(HOST, "idle", 470, 610, 130, { ...bob(b, 0, 0.04), flip: true });
    board(g, s, 4);
  },
};

const feeling = {
  id: "feeling", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    wall(g, s, "#fff0f4", "rgba(255,143,163,0.16)");
    photo(g, W / 2, 300, 300, 220, { fade: 0.72 * seg(b, 0.6, 3) }, { rot: -0.02 });
    if (b >= 2.4) g.chip(T.where, W / 2, 300, { size: 30, align: "center", fill: PAPER, scale: pop(b, 2.4, 0.3) * (1 - seg(b, 5, 5.4)) });
    // …and out of the fog come the things that were felt
    const out = (at) => pop(b, at, 0.4);
    g.heart(W / 2, 290 - hop(b) * 8, 54, PINK, out(5.4));
    crown(g, 170, 330 - hop(b, 0.3) * 8, out(6) * 1.3);
    chimeNote(g, 380, 320 - hop(b, 0.6) * 8, out(6.6) * 1.4);
    for (let i = 0; i < 6; i++) g.star(90 + rnd(i) * 360, 190 + rnd(i + 4) * 230, 9, "#ffd23f", { rot: t * 2 + i, scale: out(7 + i * 0.2) });
    if (b >= 7.4) g.chip(T.fun, W / 2, 470, { size: 28, align: "center", fill: "#fff3c4", scale: pop(b, 7.4, 0.35) });
    g.mochi("mochi", b >= 5.4 ? "win" : "idle", 150, 668 - (b >= 5.4 ? hop(b) * 10 : 0), 170, bob(b, 0, 0.04));
    g.mochi("rocket", b >= 5.4 ? "win" : "idle", 390, 668 - (b >= 5.4 ? hop(b, 0.5) * 10 : 0), 170, { ...bob(b, 0.5, 0.04), flip: true });
    board(g, s, 5);
  },
};

const recap = {
  id: "recap", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#f3edff");
    g.dots("rgba(154,107,224,0.16)", 44, 6, t * 14);
    g.telop(T.recap, W / 2, 168, 54, { fill: PINK, scale: slam(b, 0.2, 0.4) });
    g.line(80, 250, 80, lerp(250, 490, ease.out(seg(b, 0.4, 4.4))), INK, 6);
    T.keys.forEach((key, i) => {
      const k = pop(b, 0.8 + i * 0.9, 0.45);
      const y = 250 + i * 80;
      g.oval(80, y, 22 * k, 22 * k, DOTS[i], INK, 4);
      if (k > 0) g.text(String(i + 1), 80, y + 1, 22 * k, { fill: "#fff", max: 30 });
      g.at(114, y, { scale: k }, () => {
        g.rr(0, -30, 400, 60, 18, PAPER, INK, 4);
        g.text(key, 200, 2, 25, { max: 370, weight: 800 });
      });
    });
    g.mochi(HOST, "win", 120, lerp(1200, 930, ease.back(seg(b, 5, 6))), 200, { ...bob(b, 0, 0.08) });
    g.bubble(T.bye, 120, 722, { size: 26, scale: pop(b, 6, 0.4) * (1 - seg(b, 9, 9.4)), max: 250, side: 1 });
    g.burst(380, 800, 112, { scale: pop(b, 8.6, 0.5), rot: 0.1 + Math.sin(b * Math.PI) * 0.04, fill: "#ff5a6e" });
    g.telop(T.exam, 380, 800, 50, { fill: "#fff", scale: pop(b, 8.6, 0.5), rot: 0.1, max: 170 });
  },
};

// ------------------------------------------------------------------ sound

// One song under the whole lesson, its own: a thoughtful music box in A minor that keeps turning the same four
// chords over, the way a memory is turned over. A plucked chord, a soft triangle lead on five notes, a low root
// and one wooden tick a bar. The answer in the last two bars is never quite the same as the question.
const A_FIVE = ["A3", "C4", "D4", "E4", "G4", "A4", "C5", "D5", "E5", "G5", "A5"];
const TURN = ["Am7", "Fmaj7", "Cmaj7", "G"];
const score = (beats) => [
  ...band(beats, { chords: TURN, drums: "........", bass: 0, arp: 0.05, arpStyle: "pad" }),
  ...band(beats, {
    chords: TURN, drums: "h...c...", bass: 0.34, bassStyle: "root", arp: 0.06, arpStyle: "pluck",
    scale: A_FIVE, melody: ["5___7_8_", "9___8___", "7___5_4_", "5_______", "8___9_a_", "9___7___", "5_7_4___", "--------"], wave: "tri", lead: 0.28,
  }),
];

const said = (line) => ({ say: line, who: "host", slow: true });
const CUES = {
  title: (T) => [[0.4, "swish", 0.4], [2, "bighit", 0.6], [3.5, "bighit", 0.5], [4.8, "huh", 0.4], [5.2, said(T.hello), 0.6]],
  rebuild: (T) => [
    [0.6, "pon", 0.4], [1.2, said(T.r1), 0.6], [CROSS, "error", 0.5], ...[0, 1, 2, 3].map((i) => [BUILT[0] + i * 0.6, "block", 0.3]), [BUILT[1], "good", 0.4],
    [9.4, "swish", 0.4], ...[0, 1, 2, 3].map((i) => [REBUILT[0] + i * 0.6, "block", 0.3]), [REBUILT[1], "huh", 0.5],
  ],
  change: (T) => [[0.4, "pon", 0.4], [0.8, "pon", 0.4], [1.2, said(T.r2), 0.6], [DRAWN[0], "slip", 0.4], [GROWN, "pop1", 0.5], [GROWN + 0.2, "pop2", 0.5], [SURE, "star", 0.5]],
  small: (T) => [[0.6, "pon", 0.4], [1.2, said(T.r3), 0.6], [5, "pon", 0.5], [8, "slip", 0.4], [9, "select", 0.5]],
  route: (T) => [[1.2, said(T.r4), 0.6], ...[2, 3, 4, 5, 6].map((at) => [at, "steps", 0.25]), [FADE[0], "shh", 0.5], [10.2, "pon", 0.5], [10.8, "candy", 0.4], [12, "select", 0.4]],
  feeling: (T) => [[1.2, said(T.r5), 0.6], [2.4, "huh", 0.4], [5.4, "star", 0.5], [6, "pon", 0.4], [6.6, "candy", 0.4], [7.4, "good", 0.5]],
  recap: (T) => [...T.keys.map((_, i) => [0.8 + i * 0.9, "select", 0.4]), [6, said(T.bye), 0.6], [8.6, "bighit", 0.7], [8.8, "win", 0.4]],
};

export const show = makeShow({
  id: "fuzzy-memory",
  host: HOST,
  text: TEXT,
  cast: ["mochi", "rocket"],
  scenes: [title, notVideo, changing, sizes, route, feeling, recap],
  score,
  cues: CUES,
  voices: { host: note("D4") },
  blink: 0.5,
  bar: VIOLET,
  bpm: BPM,
});
