// "Pyramid Mochi's History Class: the Oldest Civilization". A one-minute lesson for the Study tab, made like an
// episode of Mochi TV (public/shows/): every frame is a pure function of the time. Pyramid Mochi, who has seen a lot
// of history, teaches seven things about Mesopotamia, one a scene, each with when it was in the corner and a board at
// the bottom that gives the word, how to read it, and one line of what it means:
//   the land between the Tigris and the Euphrates (today's Iraq), the oldest of the four great river civilizations ·
//   about 3500 BCE the Sumerians farm with river water and build the first cities, like Uruk · about 3200 BCE
//   cuneiform pressed into clay · about 3500 BCE the wheel, for carts and pots · about 2100 BCE the ziggurats ·
//   counting in sixties, still in every clock · about 1754 BCE the Code of Hammurabi of Babylon.
// Then the latest news (reported November 2026): at Larsa in southern Iraq a French-Iraqi team is digging up a brick
// bridge about 3,800 years old over a canal about 22 m wide, with King Sin-iddinam's name (he ruled about 1849-1843 BCE)
// on one brick; and a February 2026 study found Sumerian bitumen glue was mixed by careful recipes.
// It ends on the dates again, as a timeline, and sends the class to the exam (public/study/topics.js asks about
// exactly these things). Tempo: 120 BPM, 132 beats (66 s).
import { W, INK, lerp, seg, rnd, ease, pop, slam } from "../shows/stage.js";
import { hop, bob, within, shaken, jolt, band, makeShow } from "../shows/trip.js";
import { note } from "../sound.js";

const BPM = 120;
const HOST = "pyramid";
const PAPER = "#fffdf6";
const PINK = "#ff8fa3";
const SOFT = "#a07c68";
const GOLD = "#ffd23f";
const SEA = "#4fa8d8";
const RED = "#e23d4b";
const SAND = "#f0d49c";
const CLAY = "#d9b48a";
const MUD = "#c99a68";
const GREEN = "#a8d88a";

const TEXT = {
  ja: {
    channel: "ピラミッドもちの れきし教室",
    series: "1ぷんで わかる！", title: "古代 さいこの 文明", titleRead: "こだい さいこの ぶんめい", years: "5000ねん いじょう まえ", hello: "れきしの\nじかん だよ！",
    y1: "5000ねん いじょう まえ", r1: "「川の あいだの 土地」", t1: "メソポタミア", l1: "チグリス川と ユーフラテス川の あいだ。\nいまの イラクの あたりだよ",
    tigris: "チグリス川", euphrates: "ユーフラテス川", iraq: "いまの イラク", four: "四大文明（よんだい ぶんめい）", mesopotamia: "メソポタミア", egypt: "エジプト", indus: "インダス", yellow: "黄河（中国）", oldest: "いちばん 古い！",
    y2: "きげんぜん 3500ねんごろ", r2: "さいしょの まちを つくった 人たち", t2: "シュメール人", l2: "川の 水を 畑に ひいて、たべものが あまる。\nだから ウルクなどの まちが できた",
    canal: "川の 水を ひく", extra: "たべものが あまる！", uruk: "ウルク",
    y3: "きげんぜん 3200ねんごろ", r3: "くさびがた もじ", t3: "くさび形文字", l3: "ねんどの 板に、あしの ペンで おして かいた。\nせかいで いちばん 古い もじの ひとつ",
    clay: "ねんどの 板", reed: "あしの ペン", record: "むぎや ものの きろくを つけた",
    y4: "きげんぜん 3500ねんごろ", r4: "しゃりん", t4: "車輪", l4: "にもつを はこぶ 車や、\nつぼを つくる ろくろに つかった",
    cart: "車で はこぶ", easy: "らくちん！", potter: "ろくろで つぼ",
    y5: "きげんぜん 2100ねんごろ", r5: "かみさまを まつる 大きな とう", t5: "ジッグラト", l5: "どろの れんがを だんだんに つみあげた。\nてっぺんに しんでん",
    bricks: "どろの れんが", temple: "しんでん", cousin: "ぼくの しんせき？",
    y6: "いまも つかってる！", r6: "60で かぞえる", t6: "60しんほう", l6: "だから 1じかんは 60ぷん、\n1ぷんは 60びょう なんだ！",
    hour: "1じかん ＝ 60ぷん", minute: "1ぷん ＝ 60びょう", split: "60は いろいろに わけられる！",
    y7: "きげんぜん 1754ねんごろ", r7: "バビロンの ハンムラビ王", t7: "ハンムラビ法典", l7: "石に きざんだ 282の きまり。\n「目には 目を、歯には 歯を」",
    babylon: "バビロン", king: "ハンムラビ王", eye: "目には 目を！", laws: "282の きまり",
    y8: "2026ねん 11がつ", news: "さいしん ニュース", r8: "イラクの むかしの まち ラルサで", t8: "3800ねん まえの 橋", l8: "大きな 運河（うんが）に かかる れんがの 橋を、\nいま ほりだして いる ところ！",
    larsa: "ラルサ（いまの イラク）", team: "フランスと イラクの チーム", width: "はば 22m", brick: "王の なまえ入りの れんが", sin: "シン・イディナム王", reign: "前1849〜1843ねんごろの 王", glue: "アスファルトの のりの\nレシピも あったんだって！", glueWhen: "4000ねん いじょう まえ",
    recap: "まとめ", when: ["前3500", "前3200", "前2100", "前1849", "前1754", "いま"], keys: ["まちと 車輪", "くさび形文字", "ジッグラト", "ラルサの れんがの 橋", "ハンムラビ法典", "60ぷん・60びょう"], exam: "つぎは\nテスト！", bye: "おぼえた かな？",
  },
  en: {
    channel: "Pyramid Mochi's History Class",
    series: "In one minute!", title: "The Oldest Civilization", titleRead: "Mesopotamia", years: "5,000+ years ago", hello: "Time for\nhistory!",
    y1: "5,000+ years ago", r1: "the land between the rivers", t1: "Mesopotamia", l1: "Between the Tigris and the Euphrates,\nwhere Iraq is today",
    tigris: "Tigris", euphrates: "Euphrates", iraq: "Today's Iraq", four: "The four great river civilizations", mesopotamia: "Mesopotamia", egypt: "Egypt", indus: "Indus", yellow: "Yellow River", oldest: "The oldest!",
    y2: "About 3500 BCE", r2: "the people of the first cities", t2: "The Sumerians", l2: "River water for the fields made extra food,\nso cities like Uruk could grow",
    canal: "Bringing river water", extra: "Extra food!", uruk: "Uruk",
    y3: "About 3200 BCE", r3: "wedge-shaped writing", t3: "Cuneiform", l3: "Pressed into clay with a reed pen.\nSome of the oldest writing in the world",
    clay: "Clay tablet", reed: "Reed pen", record: "Records of grain and goods",
    y4: "About 3500 BCE", r4: "rolling along", t4: "The Wheel", l4: "For carts that carry loads,\nand for spinning clay pots",
    cart: "Carts carry loads", easy: "So easy!", potter: "A potter's wheel",
    y5: "About 2100 BCE", r5: "a stepped temple tower", t5: "Ziggurat", l5: "Mud bricks piled up in big steps,\nwith a temple on the top",
    bricks: "Mud bricks", temple: "Temple", cousin: "My cousin?",
    y6: "Still used today!", r6: "counting in sixties", t6: "Base 60", l6: "That's why an hour has 60 minutes,\nand a minute has 60 seconds!",
    hour: "1 hour = 60 minutes", minute: "1 minute = 60 seconds", split: "60 splits up in lots of ways!",
    y7: "About 1754 BCE", r7: "King Hammurabi of Babylon", t7: "Code of Hammurabi", l7: "282 laws carved in stone, like\n\"an eye for an eye\"",
    babylon: "Babylon", king: "King Hammurabi", eye: "An eye for an eye!", laws: "282 laws",
    y8: "November 2026", news: "Latest news", r8: "found at Larsa, an old city in Iraq", t8: "A 3,800-Year-Old Bridge", l8: "A brick bridge over a big canal\nis being dug up right now!",
    larsa: "Larsa, in today's Iraq", team: "A French-Iraqi team", width: "22 m wide", brick: "A brick with a king's name", sin: "King Sin-iddinam", reign: "King around 1849-1843 BCE", glue: "They even had recipes\nfor asphalt glue!", glueWhen: "Over 4,000 years ago",
    recap: "Recap", when: ["3500 BCE", "3200 BCE", "2100 BCE", "1849 BCE", "1754 BCE", "Today"], keys: ["Cities and the wheel", "Cuneiform", "Ziggurats", "The bridge at Larsa", "Hammurabi's laws", "60 minutes, 60 seconds"], exam: "Now,\nthe exam!", bye: "Got it all?",
  },
};

// ------------------------------------------------------------------ what the mochi wear

/** A king's golden crown. */
const crown = (g, { mid, head }) => {
  g.path([[mid - 40, head.brim + 4], [mid - 46, head.brim - 36], [mid - 22, head.brim - 14], [mid, head.brim - 46], [mid + 22, head.brim - 14], [mid + 46, head.brim - 36], [mid + 40, head.brim + 4]]);
  g.paint(GOLD, INK, 4);
  g.oval(mid, head.brim - 10, 7, 7, RED, INK, 2.5);
};
/** A farmer's headcloth. */
const headcloth = (g, { mid, head }) => {
  g.c.beginPath();
  g.c.ellipse(mid, head.brim + 4, head.wide * 0.52, 30, 0, Math.PI, 0);
  g.c.closePath();
  g.paint("#f4ecd8", INK, 4);
  g.rr(mid - head.wide * 0.54, head.brim - 2, head.wide * 1.08, 12, 6, "#c8564a", INK, 3);
};

// ------------------------------------------------------------------ props

/** The board at the bottom of every scene: how the word is read, the word, and what it means. */
function board(g, s, n) {
  const { b, T } = s;
  g.rr(-10, 700, W + 20, 280, 0, "#fff1dc", INK, 4);
  g.at(0, lerp(300, 0, ease.out(seg(b, 0.2, 1))), {}, () => {
    g.rr(22, 676, W - 44, 232, 28, PAPER, INK, 5);
    g.text(T[`r${n}`], W / 2, 712, 22, { fill: SOFT, weight: 800, max: W - 90 });
    g.telop(T[`t${n}`], W / 2, 768, 58, { fill: PINK, scale: pop(b, 1, 0.5), max: W - 120 });
    if (b >= 2.6) g.text(T[`l${n}`], W / 2, 854, 24, { max: W - 84, weight: 800, leading: 1.42 });
  });
}

/** The first part (`k` 0…1) of a line through `pts`. */
function reveal(pts, k) {
  const n = pts.length - 1;
  const f = Math.min(Math.max(k, 0), 1) * n;
  const i = Math.min(Math.floor(f), n);
  const out = pts.slice(0, i + 1);
  if (i < n) out.push([lerp(pts[i][0], pts[i + 1][0], f - i), lerp(pts[i][1], pts[i + 1][1], f - i)]);
  return out.length > 1 ? out : [pts[0], pts[0]];
}

/** A river, drawn as far as `k`. */
function river(g, pts, k, wide = 16) {
  const part = reveal(pts, k);
  g.path(part, false);
  g.paint(null, INK, wide + 8);
  g.path(part, false);
  g.paint(null, SEA, wide);
}

/** One wedge mark of cuneiform: a three-cornered head and a tail. */
function wedge(g, x, y, k, rot, fill = "#7a5236") {
  if (k <= 0) return;
  g.at(x, y, { scale: k, rot }, () => {
    g.path([[-9, -10], [6, 0], [-9, 10]]);
    g.paint(fill, null, 0);
    g.line(0, 0, 24, 0, fill, 3.5);
  });
}

/** A ziggurat standing on (x, y). `grow` is how far each tier and the temple have risen, 0…1. */
function ziggurat(g, x, y, k = 1, grow = [1, 1, 1, 1]) {
  const TIERS = [[400, 80], [300, 70], [200, 60]];
  g.at(x, y, { scale: k }, () => {
    let base = 0;
    TIERS.forEach(([w, h], i) => {
      const p = grow[i];
      if (p > 0) {
        g.at(0, base, { sy: p }, () => {
          g.rr(-w / 2, -h, w, h, 4, i % 2 ? CLAY : MUD, INK, 4);
          for (let r = 1; r < 3; r++) g.line(-w / 2 + 6, -h + r * (h / 3), w / 2 - 6, -h + r * (h / 3), "rgba(90,58,44,0.25)", 2.5);
        });
      }
      base -= h;
    });
    // the stairs up the front
    if (grow[2] > 0) {
      g.rr(-22, base, 44, -base, 3, "#e8c79a", INK, 3.5);
      for (let y = -12; y > base; y -= 16) g.line(-20, y, 20, y, "rgba(90,58,44,0.45)", 2.5);
    }
    // and the temple at the top
    const top = grow[3];
    if (top > 0) {
      g.at(0, base, { scale: top }, () => {
        g.rr(-56, -52, 112, 52, 6, PAPER, INK, 4);
        g.rr(-14, -34, 28, 34, 10, "#5b8fd6", INK, 3);
        g.rr(-64, -62, 128, 14, 5, "#5b8fd6", INK, 4);
      });
    }
  });
}

/** A solid wooden wheel of the first carts, turned by `rot`. */
function wheel(g, x, y, r, rot) {
  g.at(x, y, { rot }, () => {
    g.oval(0, 0, r, r, "#9a6440", INK, 4);
    g.line(-r * 0.9, -r * 0.3, r * 0.9, -r * 0.3, "#7a4a30", 3);
    g.line(-r * 0.9, r * 0.3, r * 0.9, r * 0.3, "#7a4a30", 3);
    g.oval(0, 0, r * 0.24, r * 0.24, "#7a4a30", INK, 3);
  });
}

/** A pie of gold cut into `n` slices. */
function pie(g, x, y, r, n, k) {
  if (k <= 0) return;
  g.at(x, y, { scale: k }, () => {
    g.oval(0, 0, r, r, GOLD, INK, 4);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      g.line(0, 0, Math.cos(a) * r, Math.sin(a) * r, INK, 3);
    }
  });
}

// ------------------------------------------------------------------ the scenes

const title = {
  id: "title", beats: 8, chips: false,
  draw(g, s) {
    const { b, T, t } = s;
    shaken(g, jolt(b, 2, 12) + jolt(b, 3.5, 10), Math.floor(t * 30), () => {
      g.rays(W / 2, 560, { turn: t * 0.4, a: "#ffe3b0", b: "#ffcf7a" });
      g.dots("rgba(255,255,255,0.3)", 44, 5, t * 20);
      ziggurat(g, W / 2, lerp(1260, 900, ease.out(seg(b, 0.4, 2))), 1.1);
      g.chip(T.series, W / 2, 150, { size: 26, fill: "#fff3c4", scale: pop(b, 0.6, 0.4), align: "center" });
      g.text(T.titleRead, W / 2, 218, 28, { fill: INK, weight: 900, max: W - 60 });
      g.telop(T.title, W / 2, 292, 80, { scale: slam(b, 2), max: W - 50 });
      g.telop(T.years, W / 2, 396, 46, { fill: "#fff", scale: slam(b, 3.5), max: W - 80 });
      [["mochi", 90], ["pizza", 200], ["panda", 450]].forEach(([id, x], i) => g.mochi(id, "win", x, lerp(1200, 930, ease.back(seg(b, 4 + i * 0.3, 5 + i * 0.3))), 150, { ...bob(b, i * 0.3) }));
      g.mochi(HOST, "win", 330, lerp(1300, 936, ease.back(seg(b, 3.4, 4.4))), 230, { ...bob(b, 0, 0.08) });
      g.bubble(T.hello, 330, 690, { size: 30, scale: pop(b, 5, 0.5), max: 300 });
    });
  },
};

const EUPHRATES = [[110, 290], [140, 370], [168, 450], [206, 530], [246, 610], [286, 700]];
const TIGRIS = [[430, 290], [408, 370], [386, 450], [352, 530], [322, 610], [300, 700]];
const CIVS = ["mesopotamia", "egypt", "indus", "yellow"];
const rivers = {
  id: "rivers", beats: 14, label: "y1",
  draw(g, s) {
    const { b, T, t } = s;
    g.sky("#9bd8ff", "#fff1d6", 290);
    g.oval(450, 200, 44, 44, "#ffb347", INK, 4);
    g.rr(-10, 280, W + 20, 440, 0, SAND, INK, 4);
    for (let i = 0; i < 14; i++) g.oval(rnd(i) * W, 300 + rnd(i + 20) * 380, 16, 5, "rgba(180,130,70,0.25)", null, 0);
    // the green land between the two rivers
    const green = ease.out(seg(b, 2.6, 4));
    if (green > 0) {
      g.path([...EUPHRATES, ...[...TIGRIS].reverse()]);
      g.c.save();
      g.c.globalAlpha *= green;
      g.paint(GREEN, null, 0);
      g.c.restore();
      for (let i = 0; i < 10; i++) {
        const y = 330 + i * 34;
        const p = (y - 290) / 410;
        const x = lerp(lerp(110, 286, p), lerp(430, 300, p), 0.2 + rnd(i) * 0.6);
        g.oval(x, y, 9 * green, 9 * green, "#6fb05a", INK, 2.5);
      }
    }
    river(g, EUPHRATES, ease.inOut(seg(b, 0.4, 2.4)));
    river(g, TIGRIS, ease.inOut(seg(b, 0.8, 2.8)));
    g.chip(T.euphrates, 104, 590, { size: 20, fill: "#dff1ff", scale: pop(b, 2.2, 0.4), align: "center" });
    g.chip(T.tigris, 450, 520, { size: 20, fill: "#dff1ff", scale: pop(b, 2.6, 0.4), align: "center" });
    g.chip(T.iraq, 300, 380, { size: 22, fill: "#fff3c4", scale: pop(b, 4.4, 0.4), align: "center" });
    g.mochi("panda", "idle", 268, 500 - hop(b) * 6, 80, { wear: [headcloth] });
    // the four great river civilizations, and which one is the oldest
    const panel = ease.back(seg(b, 6.6, 7.6));
    if (panel > 0) {
      g.at(W / 2, lerp(-200, 214, panel), {}, () => {
        g.rr(-250, -70, 500, 150, 22, PAPER, INK, 5);
        g.text(T.four, 0, -42, 22, { max: 460 });
        CIVS.forEach((name, i) => {
          const first = i === 0;
          g.chip(T[name], (i % 2 ? 1 : -1) * 120, -2 + Math.floor(i / 2) * 50, { size: 21, fill: first ? "#ffd9e1" : "#eef6ff", scale: pop(b, 7.6 + i * 0.5, 0.4), align: "center" });
        });
      });
      g.star(48, 212, 14, GOLD, { scale: pop(b, 10, 0.4), rot: t });
      // below the panel, so it covers none of the four names
      g.burst(140, 368, 62, { scale: pop(b, 10, 0.5), fill: "#ff5a6e", rot: 0.1, depth: 0.82 });
      g.telop(T.oldest, 140, 368, 23, { fill: "#fff", scale: pop(b, 10, 0.5), rot: 0.1, max: 108 });
    }
    g.mochi(HOST, "idle", 476, 690, 100, { ...bob(b, 0.5), flip: true });
    board(g, s, 1);
  },
};

const cities = {
  id: "cities", beats: 16, label: "y2",
  draw(g, s) {
    const { b, T, t } = s;
    g.sky("#9bd8ff", "#fff1d6", 470);
    for (let i = 0; i < 3; i++) g.puff(((rnd(i) * 700 + t * (8 + i * 4)) % 700) - 80, 200 + i * 50, 26 + i * 6, 0.9);
    // the city of Uruk rises at the back
    const city = seg(b, 9, 12);
    for (let i = 0; i < 9; i++) {
      const p = ease.back(seg(city, i / 12, i / 12 + 0.4));
      if (p <= 0) continue;
      const x = 20 + i * 62;
      const h = 40 + rnd(i + 3) * 50;
      g.at(x, 470, { sy: p }, () => {
        g.rr(-26, -h, 52, h, 3, i % 2 ? CLAY : MUD, INK, 3.5);
        g.rr(-8, -h + 14, 16, 14, 2, "#7a4a30", null, 0);
      });
    }
    if (city > 0.4) ziggurat(g, W / 2, 470, 0.32, [1, 1, 1, 1].map((_, i) => ease.out(seg(city, 0.4 + i * 0.12, 0.6 + i * 0.12))));
    g.chip(T.uruk, W / 2, 260, { size: 26, fill: "#fff3c4", scale: pop(b, 12.4, 0.5), align: "center" });
    // the fields, and the river below them
    g.rr(-10, 470, W + 20, 140, 0, "#c9e3a0", INK, 4);
    g.rr(-10, 600, W + 20, 120, 0, SEA, INK, 4);
    for (let i = 0; i < 6; i++) {
      const x = ((rnd(i) * 700 + t * 18) % 700) - 80;
      g.c.beginPath();
      g.c.arc(x, 630 + (i % 3) * 26, 14, Math.PI * 1.15, Math.PI * 1.85);
      g.paint(null, "rgba(255,255,255,0.6)", 3);
    }
    // a canal brings the river's water up into the fields
    const canal = ease.out(seg(b, 1, 2.6));
    const reach = ease.out(seg(b, 2.2, 3.4));
    g.rr(W / 2 - 14, lerp(606, 500, canal), 28, lerp(0, 106, canal), 4, SEA, INK, 3);
    if (reach > 0) g.rr(W / 2 - 230 * reach, 500, 460 * reach, 20, 6, SEA, INK, 3);
    g.chip(T.canal, W / 2, 440, { size: 22, fill: "#dff1ff", scale: pop(b, 1.4, 0.4) * (1 - seg(b, 8, 8.6)), align: "center" });
    // the wheat grows
    const grow = ease.out(seg(b, 3, 6));
    for (let i = 0; i < 16; i++) {
      if (Math.abs(i - 7.5) < 1) continue;
      const x = 20 + i * 33;
      const h = grow * (40 + rnd(i) * 14);
      if (h <= 0) continue;
      const sway = Math.sin(t * 2 + i) * 4;
      g.line(x, 590, x + sway, 590 - h, "#8a9a3a", 3);
      g.oval(x + sway, 590 - h - 8, 6, 11, GOLD, INK, 2.5);
    }
    // so much food that some is left over
    for (let i = 0; i < 4; i++) {
      const k = pop(b, 6.6 + i * 0.3, 0.4);
      if (k > 0) g.at(70 + i * 40 - (i > 2 ? 60 : 0), 596 - (i > 2 ? 40 : 0), { scale: k }, () => {
        g.rr(-20, -40, 40, 40, 12, "#e6c27a", INK, 3);
        g.line(-10, -38, 10, -38, INK, 3);
      });
    }
    g.chip(T.extra, 140, 470, { size: 22, fill: "#fff3c4", scale: pop(b, 7.2, 0.4) * (1 - seg(b, 11, 11.6)), align: "center" });
    g.mochi("cuckoo", b > 6 ? "win" : "idle", 440, 600 - hop(b, 0.3) * 6, 92, { wear: [headcloth], flip: true });
    board(g, s, 2);
  },
};

const MARKS = 24;
const markAt = (i) => [W / 2 - 112 + (i % 6) * 44, 324 + Math.floor(i / 6) * 50];
const markRot = (i) => [0, Math.PI / 2, 0, Math.PI / 4, Math.PI / 2, 0][Math.floor(rnd(i + 9) * 6)];
const writing = {
  id: "writing", beats: 16, label: "y3",
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#f6e4c4");
    g.dots("rgba(160,124,104,0.16)", 40, 5, t * 10);
    // the clay tablet
    const tab = ease.back(seg(b, 0.2, 1));
    g.at(W / 2, 400, { scale: tab, rot: -0.03 }, () => {
      g.rr(-160, -130, 320, 250, 40, CLAY, INK, 5);
      g.rr(-146, -116, 292, 222, 32, null, "rgba(90,58,44,0.25)", 3);
    });
    // wedge by wedge, pressed in with a reed
    const done = Math.floor(seg(b, 1.4, 9) * MARKS);
    for (let i = 0; i < done; i++) {
      const [x, y] = markAt(i);
      wedge(g, x, y, pop(b, 1.4 + (i / MARKS) * 7.6, 0.3), markRot(i));
    }
    if (within(b, 1.4, 9.4)) {
      const [x, y] = markAt(Math.min(done, MARKS - 1));
      const press = hop(b * 3) * 10;
      g.at(x + 14, y - 14 - press, { rot: 0.7 }, () => {
        g.rr(-6, -120, 12, 120, 5, "#9bbf5a", INK, 3);
        g.line(-6, -60, 6, -60, "#6f8f3a", 3);
      });
    }
    g.chip(T.clay, W / 2, 556, { size: 22, scale: pop(b, 1, 0.4), align: "center" });
    g.chip(T.reed, 430, 214, { size: 22, fill: "#e6f4d0", scale: pop(b, 2, 0.4) * (1 - seg(b, 9.4, 10)), align: "center" });
    g.chip(T.record, W / 2, 200, { size: 24, fill: "#fff3c4", scale: pop(b, 10, 0.5), align: "center" });
    g.mochi("mochi", within(b, 1.4, 9.4) ? "attack" : "win", 80, 680, 130, { ...bob(b, 0, 0.06), wear: [headcloth] });
    g.mochi(HOST, "idle", 470, 680, 110, { ...bob(b, 0.5), flip: true });
    board(g, s, 3);
  },
};

const wheels = {
  id: "wheels", beats: 14, label: "y4",
  draw(g, s) {
    const { b, T, t } = s;
    g.sky("#ffd9a0", "#fff4dc", 600);
    g.oval(90, 230, 46, 46, "#ffb347", INK, 4);
    g.rr(-10, 600, W + 20, 120, 0, "#e8cf9a", INK, 4);
    // a cart rolls by, pulled by a friend
    const x = lerp(-260, 760, seg(b, 0.4, 7));
    if (b < 7.2) {
      g.mochi("panda", "idle", x + 150, 610 - hop(b * 2) * 10, 100, { wear: [headcloth] });
      g.line(x + 90, 556, x + 130, 570, "#7a4a30", 6);
      g.at(x, 600, {}, () => {
        g.rr(-96, -118, 192, 70, 8, "#b9824a", INK, 4);
        for (let i = 0; i < 3; i++) g.oval(-50 + i * 50, -126, 26, 18, i === 1 ? "#e6c27a" : "#c8a060", INK, 3);
      });
      for (const dx of [-54, 54]) wheel(g, x + dx, 568, 32, x / 32);
    }
    g.chip(T.cart, W / 2, 210, { size: 24, fill: "#fff3c4", scale: pop(b, 1.4, 0.4) * (1 - seg(b, 7, 7.4)), align: "center" });
    if (within(b, 3, 6.6)) g.bubble(T.easy, x + 150, 500, { size: 24, scale: pop(b, 3, 0.4), max: 200 });
    // then a potter's wheel, spinning
    const potter = ease.back(seg(b, 7.2, 8));
    if (potter > 0) {
      g.at(W / 2, 600, { scale: potter }, () => {
        g.rr(-20, -110, 40, 110, 4, "#7a4a30", INK, 4);
        g.oval(0, -116, 110, 24, "#9a6440", INK, 4);
        const a = t * 9;
        g.oval(Math.cos(a) * 84, -116 + Math.sin(a) * 18, 8, 4, "#7a4a30", null, 0);
        const h = 40 + ease.out(seg(b, 8, 12)) * 70;
        g.c.beginPath();
        g.c.moveTo(-34, -124);
        g.c.bezierCurveTo(-74, -124 - h * 0.4, -24, -124 - h * 0.8, -22, -124 - h);
        g.c.lineTo(22, -124 - h);
        g.c.bezierCurveTo(24, -124 - h * 0.8, 74, -124 - h * 0.4, 34, -124);
        g.c.closePath();
        g.paint(MUD, INK, 4);
        for (let i = 0; i < 3; i++) {
          const w = Math.sin(a + i * 2) * 30;
          g.line(w - 6, -134 - i * h * 0.25, w + 6, -134 - i * h * 0.25, "rgba(90,58,44,0.35)", 3);
        }
      });
      g.mochi("pizza", "attack", 100, 680, 130, { ...bob(b, 0.2) });
    }
    g.chip(T.potter, W / 2, 210, { size: 24, fill: "#fff3c4", scale: pop(b, 8.4, 0.4), align: "center" });
    g.mochi(HOST, "idle", 470, 680, 110, { ...bob(b, 0.5), flip: true });
    board(g, s, 4);
  },
};

const temple = {
  id: "temple", beats: 12, label: "y5",
  draw(g, s) {
    const { b, T, t } = s;
    g.sky("#ffcf8a", "#fff0d0", 640);
    g.oval(110, 220, 44, 44, "#fff3c4", INK, 4);
    g.rr(-10, 630, W + 20, 90, 0, SAND, INK, 4);
    const grow = [0, 1, 2, 3].map((i) => ease.out(seg(b, 0.8 + i * 1.1, 1.6 + i * 1.1)));
    ziggurat(g, 250, 640, 0.95, grow);
    // a friend climbs the stairs to the temple
    const climb = ease.inOut(seg(b, 5.6, 9.4));
    if (b >= 5.6) g.mochi("rocket", climb >= 1 ? "win" : "idle", 250, lerp(640, 444, climb) - hop(b * 2) * 6, 60, {});
    g.chip(T.bricks, 110, 560, { size: 21, fill: "#fff3c4", scale: pop(b, 2, 0.4), align: "center" });
    g.chip(T.temple, 250, 300, { size: 22, fill: "#dff1ff", scale: pop(b, 5, 0.4), align: "center" });
    g.mochi(HOST, "idle", 470, 690, 120, { ...bob(b, 0.5), flip: true });
    if (within(b, 7.4, 11.4)) g.bubble(T.cousin, 470, 560, { size: 22, scale: pop(b, 7.4, 0.4), max: 200, side: -1 });
    board(g, s, 5);
  },
};

const sixty = {
  id: "sixty", beats: 14, label: "y6",
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#e8f4ff");
    g.dots("rgba(79,168,216,0.16)", 44, 6, t * 14);
    // a clock: sixty little marks round its face
    const k = ease.back(seg(b, 0.2, 1));
    g.at(150, 330, { scale: k }, () => {
      g.oval(0, 0, 116, 116, PAPER, INK, 6);
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2;
        const long = i % 5 === 0;
        g.line(Math.cos(a) * (long ? 92 : 100), Math.sin(a) * (long ? 92 : 100), Math.cos(a) * 108, Math.sin(a) * 108, INK, long ? 4 : 2);
      }
      const m = b * 0.8;
      g.line(0, 0, Math.cos(m - Math.PI / 2) * 84, Math.sin(m - Math.PI / 2) * 84, INK, 6);
      g.line(0, 0, Math.cos(m / 12 - Math.PI / 3) * 56, Math.sin(m / 12 - Math.PI / 3) * 56, INK, 8);
      const sec = Math.floor(t) * (Math.PI / 30);
      g.line(0, 0, Math.cos(sec - Math.PI / 2) * 96, Math.sin(sec - Math.PI / 2) * 96, RED, 3);
      g.oval(0, 0, 8, 8, RED, INK, 3);
    });
    g.telop("60", 400, 230, 96, { scale: slam(b, 1.4), fill: GOLD });
    g.chip(T.hour, 390, 340, { size: 22, fill: "#fff3c4", scale: pop(b, 3, 0.4), align: "center" });
    g.chip(T.minute, 390, 400, { size: 22, fill: "#fff3c4", scale: pop(b, 4.6, 0.4), align: "center" });
    // sixty shares out evenly in many ways
    g.chip(T.split, W / 2, 500, { size: 22, fill: "#ffd9e1", scale: pop(b, 7, 0.5), align: "center" });
    [2, 3, 4, 5, 6].forEach((n, i) => {
      const at = 7.6 + i * 0.7;
      pie(g, 70 + i * 100, 580, 36, n, pop(b, at, 0.4));
      if (b >= at + 0.2) g.text(`${n}×${60 / n}`, 70 + i * 100, 640, 22, { max: 90 });
    });
    board(g, s, 6);
  },
};

const LAW = 7;
const hammurabi = {
  id: "hammurabi", beats: 14, label: "y7",
  draw(g, s) {
    const { b, T, t } = s;
    shaken(g, jolt(b, 1.6, 10), Math.floor(t * 30), () => {
      g.sky("#f2c27a", "#fbe8c8", 640);
      for (let i = 0; i < 5; i++) g.rr(20 + i * 110, 380, 40, 260, 6, "#e8d2a8", INK, 3);
      g.rr(-10, 630, W + 20, 90, 0, "#d8b98a", INK, 4);
      // the stone of the laws
      const up = ease.out(seg(b, 0.6, 1.6));
      g.at(340, lerp(1100, 640, up), {}, () => {
        g.c.beginPath();
        g.c.moveTo(-90, 0);
        g.c.lineTo(-90, -360);
        g.c.arc(0, -360, 90, Math.PI, 0);
        g.c.lineTo(90, 0);
        g.c.closePath();
        g.paint("#3e3a46", INK, 5);
        // at the top, the king before the god of justice
        g.oval(-30, -380, 18, 18, "#6a6476", null, 0);
        g.rr(-44, -362, 28, 60, 8, "#6a6476", null, 0);
        g.oval(34, -394, 20, 20, "#6a6476", null, 0);
        g.rr(18, -374, 34, 72, 8, "#6a6476", null, 0);
        // and below, the laws in wedges
        for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) wedge(g, -64 + c * 26, -270 + r * 36, pop(b, 2 + (r * 6 + c) * 0.08, 0.3) * 0.6, rnd(r * 6 + c) > 0.5 ? 0 : Math.PI / 2, "#a9a2b6");
      });
      g.chip(T.babylon, W / 2, 180, { size: 26, fill: "#fff3c4", scale: pop(b, 1.4, 0.4), align: "center" });
      g.chip(T.laws, 340, 250, { size: 22, scale: pop(b, 10.4, 0.4), align: "center" });
      g.mochi("mochi", b >= 3 ? "win" : "idle", 120, 690, 200, { ...bob(b, 0, 0.06), wear: [crown] });
      g.chip(T.king, 120, 350, { size: 22, fill: "#ffd9e1", scale: pop(b, 3.4, 0.4), align: "center" });
      if (within(b, LAW, 10.2)) g.bubble(T.eye, 130, 470, { size: 26, scale: pop(b, LAW, 0.4), max: 260, side: 1 });
    });
    board(g, s, 7);
  },
};

/** The brick bridge at Larsa: a deck over one arch, its feet in the canal. `k` is how much is dug out, 0…1. */
function bridge(g, k = 1) {
  const c = g.c;
  const outline = () => {
    c.beginPath();
    c.moveTo(80, 660);
    c.lineTo(80, 440);
    c.lineTo(400, 440);
    c.lineTo(400, 660);
    c.lineTo(340, 660);
    c.arc(240, 660, 100, 0, Math.PI, true);
    c.closePath();
  };
  outline();
  g.paint(CLAY, null, 0);
  c.save();
  outline();
  c.clip();
  for (let r = 0; r < 11; r++) {
    const y = 440 + r * 20;
    g.line(80, y, 400, y, "rgba(90,58,44,0.4)", 2.5);
    for (let x = 80 + (r % 2 ? 20 : 0); x < 400; x += 40) g.line(x, y, x, y + 20, "rgba(90,58,44,0.4)", 2.5);
  }
  // what is not dug out yet is still under the earth, dug away from the top down
  if (k < 1) {
    const top = lerp(430, 670, k);
    g.rr(70, top, 340, 670 - top, 0, "#a5784e", null, 0);
    for (let i = 0; i < 12; i++) g.oval(90 + rnd(i + 40) * 300, top + 12 + rnd(i + 60) * 200, 8, 4, "rgba(70,44,28,0.35)", null, 0);
  }
  c.restore();
  outline();
  g.paint(null, INK, 4);
}

/** One brick seen up close, with the king's name pressed into it in wedges. */
function nameBrick(g, x, y, k) {
  if (k <= 0) return;
  g.at(x, y, { scale: k, rot: -0.05 }, () => {
    g.rr(-110, -56, 220, 112, 10, MUD, INK, 5);
    g.rr(-96, -42, 192, 84, 6, null, "rgba(90,58,44,0.3)", 3);
    for (let i = 0; i < 12; i++) wedge(g, -78 + (i % 6) * 30, -16 + Math.floor(i / 6) * 34, 0.8, markRot(i + 3));
  });
}

const news = {
  id: "news", beats: 12, label: "y8",
  draw(g, s) {
    const { b, T, t } = s;
    g.sky("#9bd8ff", "#fff1d6", 330);
    g.oval(470, 236, 36, 36, "#ffb347", INK, 4);
    g.rr(-10, 330, W + 20, 190, 0, SAND, INK, 4);
    // the big canal, and the bridge being dug out over it
    g.rr(-10, 510, W + 20, 170, 0, SEA, INK, 4);
    for (let i = 0; i < 6; i++) {
      const x = ((rnd(i) * 700 + t * 16) % 700) - 80;
      g.c.beginPath();
      g.c.arc(x, 540 + (i % 3) * 40, 14, Math.PI * 1.15, Math.PI * 1.85);
      g.paint(null, "rgba(255,255,255,0.6)", 3);
    }
    bridge(g, ease.inOut(seg(b, 0.4, 4.4)));
    g.chip(T.width, 240, 636, { size: 19, fill: "#dff1ff", scale: pop(b, 3, 0.4), align: "center" });
    // a friend digging on the bank
    const dig = within(b, 0.6, 4.4);
    g.mochi("panda", dig ? "attack" : "win", 470, 500 - hop(dig ? b * 2 : b) * 8, 84, { wear: [headcloth], flip: true });
    g.chip(T.news, W / 2, 178, { size: 26, fill: "#ffd9e1", scale: pop(b, 0.2, 0.5), align: "center" });
    const where = 1 - seg(b, 4.6, 5);
    g.chip(T.larsa, 150, 250, { size: 21, fill: "#fff3c4", scale: pop(b, 0.8, 0.4) * where, align: "center" });
    g.chip(T.team, 150, 300, { size: 20, scale: pop(b, 1.6, 0.4) * where, align: "center" });
    // one brick of it, up close: the king's name in wedges
    const gone = 1 - seg(b, 8.2, 8.6);
    const close = pop(b, 5, 0.5) * gone;
    if (close > 0) g.line(320, 450, 360, 376, INK, 3);
    nameBrick(g, 360, 320, close);
    g.chip(T.sin, 360, 236, { size: 22, fill: "#ffd9e1", scale: pop(b, 5.6, 0.4) * gone, align: "center" });
    g.chip(T.reign, 360, 404, { size: 18, scale: pop(b, 6.2, 0.4) * gone, align: "center" });
    g.chip(T.brick, 124, 300, { size: 17, fill: "#fff3c4", scale: pop(b, 6.8, 0.4) * gone, align: "center" });
    // and one more finding: glue of black asphalt, mixed by recipe
    const pot = pop(b, 8.6, 0.4);
    if (pot > 0) {
      g.at(370, 440, { scale: pot }, () => {
        g.rr(-30, -46, 60, 50, 16, "#9a6440", INK, 4);
        g.oval(0, -44, 26, 9, "#2a2630", INK, 3);
      });
    }
    g.chip(T.glueWhen, 370, 360, { size: 18, fill: "#fff3c4", scale: pop(b, 9, 0.4), align: "center" });
    g.mochi(HOST, b >= 4 ? "win" : "idle", 160, 442 - hop(b) * 6, 84, { ...bob(b, 0.5) });
    if (b >= 8.8) g.bubble(T.glue, 160, 350, { size: 22, scale: pop(b, 8.8, 0.4), max: 260, side: 1 });
    board(g, s, 8);
  },
};

const recap = {
  id: "recap", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#fff6e6");
    g.dots("rgba(255,170,120,0.2)", 44, 6, t * 14);
    g.telop(T.recap, W / 2, 168, 54, { fill: PINK, scale: slam(b, 0.2, 0.4) });
    g.line(96, 248, 96, lerp(248, 598, ease.out(seg(b, 0.4, 5.6))), INK, 6);
    T.when.forEach((when, i) => {
      const k = pop(b, 0.8 + i * 0.9, 0.45);
      const y = 248 + i * 70;
      g.oval(96, y, 15 * k, 15 * k, [GOLD, "#ffb347", MUD, CLAY, "#4a4452", SEA][i], INK, 4);
      g.at(126, y, { scale: k }, () => {
        g.rr(0, -30, 380, 60, 18, PAPER, INK, 4);
        g.text(when, 60, 2, 26, { fill: RED, max: 104 });
        g.text(T.keys[i], 244, 2, 24, { max: 240, weight: 800 });
      });
    });
    g.mochi(HOST, "win", 130, lerp(1200, 930, ease.back(seg(b, 6, 7))), 200, { ...bob(b, 0, 0.08) });
    g.bubble(T.bye, 130, 722, { size: 26, scale: pop(b, 7, 0.4) * (1 - seg(b, 9, 9.4)), max: 240, side: 1 });
    g.burst(380, 800, 112, { scale: pop(b, 8.6, 0.5), rot: 0.1 + Math.sin(b * Math.PI) * 0.04, fill: "#ff5a6e" });
    g.telop(T.exam, 380, 800, 50, { fill: "#fff", scale: pop(b, 8.6, 0.5), rot: 0.1, max: 170 });
  },
};

// ------------------------------------------------------------------ sound

const calm = (chords, riff, wave = "soft") => (beats) => band(beats, { chords, drums: "k..hs..h", bass: 0.4, arp: 0.08, riff, wave, lead: 0.3 });
const MUSIC = {
  title: (beats) => band(beats, { chords: ["C", "G"], drums: "k.h.s.hk", theme: [0, 3] }),
  rivers: calm(["Am", "Dm", "E", "Am"], ["0___2___", "0_2_1___", "0_1_2___", "0_______"]),
  cities: calm(["C", "Am", "F", "G"], ["0_2_4_2_", "0_2_4_2_", "0_2_3_2_", "1_2_4___"]),
  writing: (beats) => band(beats, { chords: ["Am", "E", "Am", "Dm"], drums: "k.h.k.h.", bass: 0.4, arp: 0.08, riff: ["0-0-2-1-", "0-0-2-1-", "0-2-4-2-", "0_______"], wave: "p25", lead: 0.2 }),
  wheels: (beats) => band(beats, { chords: ["F", "C", "G", "C"], drums: "k.s.k.s.", bass: 0.45, arp: 0.08, riff: ["0-2-4-2-", "0-2-4-2-", "1-2-4-2-", "0_______"], wave: "p25", lead: 0.2 }),
  temple: calm(["Dm", "Am", "E", "Am"], ["0___2___", "4___2___", "0_1_2___", "0_______"]),
  sixty: (beats) => band(beats, { chords: ["C", "F", "G", "C"], drums: "k.h.s.hk", arp: 0.1, riff: ["0-2-4-2-", "0-2-3-2-", "1-2-4-2-", "4-2-0___"], wave: "p25", lead: 0.22 }),
  hammurabi: (beats) => band(beats, { chords: ["Am", "Dm", "E", "Am"], drums: "k.k.s.kk", bass: 0.55, arp: 0.06, riff: ["0___0___", "0___0___", "2___1___", "0_______"], wave: "p50", lead: 0.18, octave: 0 }),
  news: calm(["F", "C", "Dm", "G"], ["0_2_4___", "2_1_0___", "0_2_4_2_", "1_______"]),
  recap: (beats) => band(beats, { chords: ["C", "Am", "F"], drums: "k.h.s.hk", theme: [0, 1, 2] }),
};

const said = (line) => ({ say: line, who: "host", slow: true });
const CUES = {
  title: (T) => [[0.4, "swish", 0.4], [2, "bighit", 0.7], [3.5, "bighit", 0.6], [5, "hello", 0.5], [5.2, said(T.hello), 0.6]],
  rivers: (T) => [[0.4, "swish", 0.4], [1.2, said(T.r1), 0.6], [2.6, "good", 0.4], [6.6, "swish", 0.4], ...[0, 1, 2, 3].map((i) => [7.6 + i * 0.5, "pon", 0.4]), [10, "star", 0.6]],
  cities: (T) => [[1, "swish", 0.4], [1.2, said(T.r2), 0.6], [3, "good", 0.35], ...[0, 1, 2, 3].map((i) => [6.6 + i * 0.3, "candy", 0.3]), [9, "pon", 0.4], [12.4, "star", 0.5]],
  writing: (T) => [[0.2, "pon", 0.5], [1.2, said(T.r3), 0.6], ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [1.6 + i * 0.9, "select", 0.25]), [10, "star", 0.5]],
  wheels: (T) => [[0.6, "swish", 0.4], [1.2, said(T.r4), 0.6], [3, "hello", 0.4], [7.2, "pon", 0.5], [8.4, "select", 0.4], [12, "good", 0.35]],
  temple: (T) => [[1.2, said(T.r5), 0.6], ...[0, 1, 2, 3].map((i) => [0.8 + i * 1.1, "block", 0.4]), [9.4, "star", 0.5], [7.4, "huh", 0.4]],
  sixty: (T) => [[0.2, "pon", 0.4], [1.2, said(T.r6), 0.6], [1.4, "bighit", 0.6], [3, "select", 0.4], [4.6, "select", 0.4], ...[0, 1, 2, 3, 4].map((i) => [7.6 + i * 0.7, "candy", 0.3])],
  hammurabi: (T) => [[0.6, "swish", 0.4], [1.2, said(T.r7), 0.5], [1.6, "bighit", 0.7], [3.4, "evolved", 0.4], [LAW, "bad", 0.4], [10.4, "pon", 0.5]],
  news: (T) => [[0.2, "bighit", 0.6], [1.2, said(T.r8), 0.6], ...[0, 1, 2].map((i) => [1 + i * 1.1, "block", 0.35]), [5, "pon", 0.5], [5.6, "star", 0.5], [8.6, "pon", 0.4], [8.8, said(T.glue), 0.5]],
  recap: (T) => [...T.when.map((_, i) => [0.8 + i * 0.9, "select", 0.4]), [7, said(T.bye), 0.6], [8.6, "bighit", 0.7], [8.8, "win", 0.4]],
};

export const show = makeShow({
  id: "oldest-civilization",
  host: HOST,
  text: TEXT,
  cast: ["mochi", "pizza", "panda", "rocket", "cuckoo"],
  scenes: [title, rivers, cities, writing, wheels, temple, sixty, hammurabi, news, recap],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("D4") },
  blink: 0.5,
  bar: PINK,
  bpm: BPM,
});
