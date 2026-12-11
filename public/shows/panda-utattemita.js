// 【歌ってみた】ささやま しぐれ: Panda Mochi sings the channel's own enka, very seriously, about eating bamboo alone
// in the rain. A dark stage, a gold folding screen, one spotlight, rain and falling bamboo leaves; the words are
// written downwards beside the singer and turn gold as they are sung, and the long notes wobble (kobushi). The last
// verse asks for a second helping. Slow: 84 BPM, A minor on the five notes of the old scale.
//   node scripts/make-show-video.mjs panda-utattemita ja
import { W, H, INK, seg, rnd, pop, hop, mic, lyric, tategaki, cover, credits } from "./sing.js";
import { frac } from "./trip.js";

const HOST = "panda";
const GOLD = "#ffd76a";

const TEXT = {
  ja: {
    channel: "パンダの えんか", tag: "【歌ってみた】", song: "ささやま しぐれ", by: "うた：パンダもち",
    lines: {
      a: ["ささの は ゆれる", "やまの ゆうぐれ", "あめが しとしと", "むねに しみるよ"],
      b: ["ああ ささやま しぐれ", "ひとり たべる ささ", "なみだの あじが", "ちょっと しょっぱい"],
      c: ["ああ ささやま しぐれ", "あしたは はれる", "おかわり ください", "ささ おおもりで"],
    },
    kobushi: "こぶし", credits: ["うた：パンダもち", "おんがく：パンダもち", "えいぞう：パンダもち"], thanks: "ごせいちょう ありがとう ございました",
    ctaLine: "ささを たべて そだつ：むりょうで あそぶ", next: "つぎ：たけのこ ぶるーす",
  },
  en: {
    channel: "Panda's Enka", tag: "[I TRIED SINGING]", song: "Rain on Bamboo Hill", by: "Vocals: Panda Mochi",
    lines: {
      a: ["Bamboo leaves are swaying", "Evening on the hill", "Rain is falling softly", "Deep into my heart"],
      b: ["Ah, rain on Bamboo Hill", "Eating leaves alone", "The taste of my tears", "Is a little salty"],
      c: ["Ah, rain on Bamboo Hill", "Tomorrow will be clear", "One more helping, please", "Extra large bamboo"],
    },
    kobushi: "(vibrato)", credits: ["Vocals: Panda Mochi", "Music: Panda Mochi", "Movie: Panda Mochi"], thanks: "Thank you for listening so kindly",
    ctaLine: "Eat bamboo and grow: play for FREE", next: "Next: the Bamboo Shoot Blues",
  },
};

function hall(g, s) {
  const { t } = s;
  g.sky("#141a3a", "#0a0c1c");
  // the folding screen
  for (let i = 0; i < 6; i++) {
    g.path([[30 + i * 80, 250 + (i % 2) * 14], [110 + i * 80, 250 + ((i + 1) % 2) * 14], [110 + i * 80, 640 + ((i + 1) % 2) * 14], [30 + i * 80, 640 + (i % 2) * 14]]);
    g.paint(i % 2 ? "#c9a24a" : "#dab85c", INK, 3);
  }
  for (let i = 0; i < 5; i++) { // bamboo painted on it
    const x = 70 + i * 100;
    g.line(x, 620, x + 14, 300, "rgba(60,110,60,0.55)", 9);
    for (let k = 0; k < 3; k++) g.line(x + 6 + k * 3, 380 + k * 80, x + 44, 360 + k * 80, "rgba(60,110,60,0.5)", 5);
  }
  g.rr(-10, 700, W + 20, 280, 0, "#2a1a14", null, 0);
  // the spotlight
  g.path([[230, 0], [310, 0], [450, 720], [90, 720]]);
  g.paint("rgba(255,240,190,0.16)", null, 0);
  g.oval(270, 716, 180, 26, "rgba(255,240,190,0.22)", null, 0);
  // rain, and leaves coming down
  for (let i = 0; i < 30; i++) {
    const x = rnd(i) * W;
    const y = frac(t * (0.5 + rnd(i + 5) * 0.3) + rnd(i + 9)) * H;
    g.line(x, y, x - 6, y + 26, "rgba(190,210,255,0.3)", 2);
  }
  for (let i = 0; i < 7; i++) {
    const p = frac(t * 0.07 + i / 7);
    g.at(40 + rnd(i) * 460 + Math.sin(t + i) * 30, p * (H + 60) - 30, { rot: t * 0.8 + i }, () => g.oval(0, 0, 22, 6, "#7fbf6a", INK, 2));
  }
}

const look = {
  blink: 0,
  back: hall,
  singer(g, s, part) {
    const { b, t, T } = s;
    mic(g, 190, 470, 1);
    // two listeners in the dark, moved
    g.mochi("cuckoo", "hurt", 60, 1000, 130, { alpha: 0.7, rot: Math.sin(t * 1.1) * 0.05 });
    g.mochi("pyramid", "hurt", 480, 1000, 130, { alpha: 0.7, flip: true, rot: -Math.sin(t * 1.1) * 0.05 });
    const sway = Math.sin(t * 1.1) * 0.06;
    g.mochi(HOST, part === "a" ? "idle" : "hurt", 300, 720, 300, { rot: sway, sy: 1 + 0.02 * hop(b * 0.5) });
    // the long last note of every line
    const inBar = b % 4;
    if (inBar >= 2.6 && inBar < 3.8) g.chip(T.kobushi, 110, 330, { size: 22, fill: GOLD, scale: pop(inBar, 2.6, 0.3), align: "center" });
  },
  words(g, s, line, p) {
    if (s.lang === "ja") {
      g.rr(388, 206, 128, 470, 14, "rgba(10,12,28,0.82)", GOLD, 2.5); // a dark slip of paper, so the gold shows on the gold screen
      tategaki(g, line, p, 478, 250, { size: 40, hot: GOLD });
    }
    else lyric(g, line, p, 800, { size: 30, hot: GOLD });
  },
  title(g, s) {
    const { b, T } = s;
    g.mochi(HOST, "idle", 300, 720, 300, {});
    g.chip(T.tag, W / 2, 130, { size: 26, fill: GOLD, scale: pop(b, 0.2, 0.3), align: "center" });
    if (s.lang === "ja") {
      g.rr(22, 190, 136, 420, 14, "rgba(10,12,28,0.82)", GOLD, 2.5);
      tategaki(g, T.song, seg(b, 0.6, 2.4), 124, 240, { size: 54, cold: "rgba(255,255,255,0.25)", hot: "#fff" });
    }
    else g.telop(T.song, W / 2, 210, 44, { fill: "#fff", scale: pop(b, 0.6, 0.4), max: W - 40 });
    if (b >= 2.4) g.chip(T.by, W / 2, 820, { size: 24, fill: "#fff", scale: pop(b, 2.4, 0.3), align: "center" });
  },
  bow(g, s) {
    g.mochi(HOST, "win", 300, 720, 300, { rot: 0.35 * seg(s.b, 0.2, 1.4) }); // a deep bow
    credits(g, s, 330, GOLD);
  },
};

// A B C E F: the five notes, an octave and a bit
const SCALE = ["A4", "B4", "C5", "E5", "F5", "A5", "B5", "C6", "E6"];
/** Kobushi: every long sung note wobbles a little above itself before it settles. */
const kobushi = (voices) => voices.flatMap((v) => {
  if (v.w !== "soft" || v.d < 0.5 || v.v < 0.3) return [v];
  const third = v.d / 3;
  return [{ ...v, d: third }, { ...v, t: v.t + third, d: third, f: v.f * 1.06, f2: v.f }, { ...v, t: v.t + 2 * third, d: third }];
});

export const show = cover({
  id: "panda-utattemita", host: HOST, bpm: 84, text: TEXT, cast: ["cuckoo", "pyramid"], look, bar: GOLD, tune: kobushi,
  song: {
    scale: SCALE, wave: "soft", intro: 4, outro: 5, count: "c...c...",
    sections: [
      { id: "a", chords: ["Am", "Dm", "E", "Am"], drums: "k...c...", bass: 0.4, bassStyle: "root", arp: 0.07, arpStyle: "pluck", melody: ["3-3-2-3_", "4-3-2_0_", "2-2-3-4-", "3_2_0___"] },
      { id: "b", chords: ["Dm", "Am", "E", "Am"], drums: "k..kc...", bass: 0.45, bassStyle: "root", arp: 0.07, arpStyle: "pluck", melody: ["5___4-3-", "4-3-2_3_", "5-5-4-3-", "4_3_2___"] },
      { id: "c", chords: ["Dm", "Am", "E7", "Am"], drums: "k..kc.c.", bass: 0.45, bassStyle: "root", arp: 0.07, arpStyle: "pluck", melody: ["5___4-3-", "7-5-4_5_", "5-5-4-3-", "3_2_0___"] },
    ],
  },
  cues: {
    title: () => [[0, "block", 0.4], [3, "block", 0.5]],
    a: () => [[0, "cloud", 0.35]],
    b: () => [[0, "shh", 0.3], [14, "bad", 0.3]],
    c: () => [[8, "huh", 0.4], [12, "yum", 0.4]],
    bow: () => [[0.2, "block", 0.5], [1.4, "win", 0.4]],
  },
});
