// 【歌ってみた】ふわふわ フライト: Balloon Mochi sings the channel's own idol-pop song on a pink stage. A sea of
// penlights sways at the bottom, hearts rise, the crowd calls "HAI! HAI!" on the off-beats of the chorus, and the
// words light up pink across the bottom as they are sung. 140 BPM, C major pentatonic.
//   node scripts/make-show-video.mjs balloon-utattemita ja
import { W, H, lerp, seg, rnd, ease, pop, hop, bob, mic, lyric, cover, titleCard, credits } from "./sing.js";
import { frac } from "./trip.js";

const HOST = "balloon";
const PINK = "#ff6b9a";
const CROWD = ["pinata", "peacock", "carnival", "pizza", "cuckoo"];

const TEXT = {
  ja: {
    channel: "バルーンの うたってみた", tag: "【歌ってみた】", song: "ふわふわ フライト", by: "うた：バルーンもち",
    lines: {
      a: ["あさの ひかりで", "ふくらむ きもち", "ごはんは しゃしん", "たべたら ねむい"],
      b: ["ふわふわ フライト", "そらまで とどけ", "ねている あいだに", "しんか するんだ"],
      c: ["ふわふわ フライト", "きみと いっしょに", "あしたも たべて", "おおきく なるよ"],
    },
    call: "ハイ！", credits: ["Vocal：バルーンもち", "Mix：バルーンもち", "Movie：バルーンもち"], thanks: "きいて くれて ありがとう！",
    ctaLine: "ふわふわ そだてる：むりょうで あそぶ", next: "つぎ：リクエスト ぼしゅうちゅう",
  },
  en: {
    channel: "Balloon Sings", tag: "[I TRIED SINGING]", song: "Fluffy Flight", by: "Vocals: Balloon Mochi",
    lines: {
      a: ["Morning light comes in", "My heart begins to rise", "Photos are my lunch", "Then I close my eyes"],
      b: ["Fluffy, fluffy flight", "Up into the sky", "While I'm fast asleep", "I evolve tonight"],
      c: ["Fluffy, fluffy flight", "Come along with me", "Eat again tomorrow", "See who I will be"],
    },
    call: "HEY!", credits: ["Vocals: Balloon Mochi", "Mix: Balloon Mochi", "Movie: Balloon Mochi"], thanks: "Thank you for listening!",
    ctaLine: "Raise a fluffy one: play for FREE", next: "Next: taking requests",
  },
};

function stage(g, s, part) {
  const { t, b } = s;
  const hot = part === "b" || part === "c";
  g.sky(hot ? "#ff8fc0" : "#8f7bff", hot ? "#ffd9a8" : "#ffb3d9");
  g.rays(W / 2, 250, { turn: t * (hot ? 0.9 : 0.3), a: "rgba(255,255,255,0.28)", b: "rgba(255,255,255,0)" });
  for (let i = 0; i < 9; i++) {
    const p = frac(t * 0.16 + i / 9);
    g.heart(30 + rnd(i) * (W - 60), H - p * (H + 60), 12 + (i % 3) * 4, i % 2 ? "#fff" : "#ffd1e3", 1);
  }
  // the stage floor, and the sea of penlights in front of it
  g.rr(-10, 700, W + 20, 300, 0, "#5b3a8a", null, 0);
  g.rr(-10, 700, W + 20, 14, 0, "#ffd76a", null, 0);
  CROWD.forEach((id, i) => {
    const x = 54 + i * 108;
    const sway = Math.sin(b * Math.PI * (hot ? 1 : 0.5) + i * 0.6) * 0.5;
    g.mochi(id, "win", x, 1010 - hop(b, i * 0.2) * (hot ? 18 : 6), 150, {});
    g.at(x + 30, 860, { rot: sway }, () => {
      g.line(0, 0, 0, -70, ["#7cf0ff", "#fff27a", "#ff9ad0"][i % 3], 9);
      g.oval(0, -70, 9, 9, "#fff", null, 0);
    });
  });
}

const look = {
  blink: 0.4,
  back: stage,
  singer(g, s, part) {
    const { b, T } = s;
    const hot = part !== "a";
    mic(g, 150, 440, 1);
    g.mochi(HOST, hot ? "win" : "idle", 290, 700 - hop(b, 0) * (hot ? 26 : 8), 330, { ...bob(b, 0, hot ? 0.12 : 0.06), rot: 0.05 * Math.sin(b * Math.PI) });
    if (hot) for (const k of [1, 3]) {
      const at = Math.floor(b / 4) * 4 + k + 0.5; // the crowd answers on the off-beat
      if (b >= at && b < at + 0.5 && Math.floor(b / 4) % 2 === 1) g.chip(T.call, k === 1 ? 110 : 430, 300, { size: 30, fill: "#fff27a", scale: pop(b, at, 0.2), align: "center" });
    }
  },
  words(g, s, line, p, part, next) {
    lyric(g, line, p, 230, { size: s.lang === "ja" ? 38 : 32, hot: PINK });
    g.chip(s.T.song, 24, 150, { size: 18, fill: "#fff" }); // what is playing, as on a music show
    g.text(s.T.by, W - 24, 152, 16, { fill: "#fff", align: "right", max: 230 });
    if (next) g.text(next, 34, 300, 22, { fill: "rgba(255,255,255,0.75)", align: "left", max: W - 68 }); // the line that comes next
  },
  title(g, s) {
    g.mochi(HOST, "win", W / 2, 700 - hop(s.b) * 10, 300, { ...bob(s.b, 0, 0.08) });
    titleCard(g, s, { tag: PINK, y: 250 });
  },
  bow(g, s) {
    g.mochi(HOST, "win", W / 2, 700, 320, { ...bob(s.b, 0, 0.05), rot: 0.2 * ease.out(seg(s.b, 0.2, 1)) });
    for (let i = 0; i < 10; i++) g.star(40 + rnd(i) * 460, 120 + rnd(i + 10) * 420, 12, "#fff27a", { rot: s.t * 3 + i, scale: pop(s.b, i * 0.1, 0.3) });
    credits(g, s, 250, "#fff");
  },
};

const SCALE = ["C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6"];
export const show = cover({
  id: "balloon-utattemita", host: HOST, bpm: 140, text: TEXT, cast: CROWD, look, bar: PINK,
  song: {
    scale: SCALE, wave: "p50", intro: 8, outro: 6, count: "h.h.h.h.",
    sections: [
      { id: "a", chords: ["C", "Am", "F", "G"], drums: "k.h.s.h.", bass: 0.4, arp: 0.08, melody: ["2-2-3-2-", "1-2-3_2_", "4-4-3-2-", "2-1-0___"] },
      { id: "b", chords: ["F", "G", "Em", "Am"], drums: "k.hsk.hs", bass: 0.5, arp: 0.1, melody: ["5-5-4-3-", "3-4-5_6_", "5-5-4-3-", "4-3-4___"] },
      { id: "c", chords: ["F", "G", "C", "C"], drums: "kkhskkhs", bass: 0.5, arp: 0.1, melody: ["5-5-4-3-", "3-4-5_6_", "7-6-5-4-", "5-6-5___"] },
    ],
  },
  cues: {
    b: () => [[0, "star", 0.5], ...[1.5, 3.5, 9.5, 11.5].map((at) => [at + 4, "select", 0.35])],
    c: () => [[0, "bighit", 0.5], [12, "star", 0.5]],
  },
});
