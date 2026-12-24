// 【歌ってみた】よあけまえ ロケット: Rocket Mochi sings the channel's own fast rock song as a lyric video. No stage:
// a black screen, speed lines, and the words themselves, one huge word at a time, slammed down at an angle with a
// red and blue ghost; Rocket shakes in the corner. The last line admits he will be asleep by seven.
// 176 BPM, A minor.
//   node scripts/make-show-video.mjs rocket-utattemita ja
import { W, H, seg, rnd, pop, slam, hop, cover, titleCard, credits } from "./sing.js";
import { frac, shaken, jolt } from "./trip.js";

const HOST = "rocket";
const RED = "#ff3b5c";
const CYAN = "#38e8ff";
const FANS = ["cuckoo", "pizza", "carnival", "pyramid", "balloon"];

const TEXT = {
  ja: {
    channel: "ロケットの うたってみた", tag: "【歌ってみた】", song: "よあけまえ\nロケット", by: "うた：ロケットもち",
    lines: {
      a: ["めざましより はやく", "めが さめて しまった", "まだ くらい そらに", "ひとりで てを のばす"],
      b: ["とべ とべ ロケット", "ねむけを こえて", "よあけの むこうへ", "ぼくは いくんだ"],
      c: ["とべ とべ ロケット", "ころんでも いいさ", "7じには ねてる", "それでも いくんだ"],
    },
    credits: ["Vocal：ロケットもち", "Mix：ロケットもち", "Movie：ロケットもち"], thanks: "さいごまで ありがとう！",
    ctaLine: "よあけまえに そだてる：むりょうで あそぶ", next: "つぎ：3じ おきで うたう",
  },
  en: {
    channel: "Rocket Sings", tag: "[I TRIED SINGING]", song: "Rocket\nBefore Dawn", by: "Vocals: Rocket Mochi",
    lines: {
      a: ["Up before the alarm", "Eyes wide in the dark", "The sky is still asleep", "I reach for a spark"],
      b: ["Fly, fly, rocket", "Past the sleepy haze", "Beyond the break of dawn", "I am on my way"],
      c: ["Fly, fly, rocket", "Falling's fine with me", "Asleep by seven, though", "Still, I'm on my way"],
    },
    credits: ["Vocals: Rocket Mochi", "Mix: Rocket Mochi", "Movie: Rocket Mochi"], thanks: "Thanks for staying to the end!",
    ctaLine: "Raise one before dawn: play for FREE", next: "Next: singing at 3 AM",
  },
};

function dark(g, s, part) {
  const { t, b } = s;
  const hot = part === "b" || part === "c";
  g.fill(hot ? "#14060c" : "#05060f");
  // speed lines, streaming down
  for (let i = 0; i < 26; i++) {
    const x = rnd(i) * W;
    const y = frac(t * (1.2 + rnd(i + 30)) + rnd(i + 60)) * (H + 300) - 150;
    g.line(x, y, x, y + 90 + rnd(i) * 120, hot ? "rgba(255,59,92,0.35)" : "rgba(120,140,255,0.25)", 3);
  }
  if (hot) g.flash(0.25 * (1 - seg(b % 4, 0, 0.5)));
}

/** One word, huge, with a red and a blue ghost. */
function slamWord(g, word, x, y, size, rot, scale, fill) {
  if (scale <= 0) return;
  g.telop(word, x - 5, y + 4, size, { fill: CYAN, edge: "rgba(0,0,0,0)", rim: "rgba(0,0,0,0)", scale, rot, max: W - 30 });
  g.telop(word, x + 5, y - 4, size, { fill: RED, edge: "rgba(0,0,0,0)", rim: "rgba(0,0,0,0)", scale, rot, max: W - 30 });
  g.telop(word, x, y, size, { fill, edge: "#000", scale, rot, max: W - 30 });
}

const look = {
  blink: 0.7,
  back: dark,
  singer(g, s, part) {
    const { b, t } = s;
    const hot = part !== "a";
    // the front row, heads down, banging along
    FANS.forEach((id, i) => g.mochi(id, "idle", 40 + i * 70, 1030 - hop(b * (hot ? 2 : 1), i * 0.3) * (hot ? 26 : 8), 130, { alpha: 0.55 }));
    shaken(g, hot ? 5 : 1.5, Math.floor(t * 30), () => {
      g.mochi(HOST, hot ? "attack" : "idle", 400, 1000 - hop(b) * (hot ? 22 : 6), 300, { rot: hot ? 0.12 * Math.sin(b * Math.PI) : 0 });
    });
  },
  words(g, s, line, p, part, next, bar4) {
    const { b } = s;
    const words = line.split(" ");
    const start = bar4 * 4;
    const each = 3.2 / words.length;
    const seed = bar4 + (part === "a" ? 0 : part === "b" ? 4 : 8);
    shaken(g, jolt(b, start, 12), Math.floor(s.t * 30), () => {
      words.forEach((word, i) => {
        const at = start + i * each;
        if (b < at) return;
        const y = 250 + i * Math.min(190, 390 / Math.max(1, words.length - 1)) + (rnd(seed + i) - 0.5) * 30;
        const x = W / 2 + (rnd(seed + i + 9) - 0.5) * 30 - (i === words.length - 1 ? 30 : 0);
        const size = Math.min(110, (s.lang === "ja" ? 450 : 760) / Math.max(3, [...word].length));
        slamWord(g, word, x, y, size, (rnd(seed + i + 3) - 0.5) * 0.24, slam(b, at, 0.25), i % 2 || part === "a" ? "#fff" : "#ffe14d");
      });
    });
  },
  title(g, s) {
    g.mochi(HOST, "win", W / 2, 960, 300, { rot: 0.04 * Math.sin(s.t * 12) });
    titleCard(g, s, { tag: RED, y: 300 });
  },
  bow(g, s) {
    g.mochi(HOST, "hurt", W / 2, 940, 300, { rot: 0.5 * seg(s.b, 0.3, 1.2) }); // out cold: it is seven
    g.text("Z", 360 + Math.sin(s.t * 2) * 6, 640 - frac(s.t * 0.5) * 50, 44, { fill: "#fff" });
    credits(g, s, 250, "#fff");
  },
};

const SCALE = ["A4", "C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6"];
export const show = cover({
  id: "rocket-utattemita", host: HOST, bpm: 176, text: TEXT, cast: FANS, look, bar: RED,
  song: {
    scale: SCALE, wave: "p25", intro: 8, outro: 8, count: "h.h.hhhh",
    sections: [
      { id: "a", chords: ["Am", "F", "C", "G"], drums: "k.h.s.hk", bass: 0.5, bassStyle: "octave", arp: 0.06, melody: ["3-3-3-2-", "3-4-3_2_", "1-1-2-3-", "3-2-1-0_"] },
      { id: "b", chords: ["F", "G", "Am", "Am"], drums: "k.sk.ks.", bass: 0.55, bassStyle: "octave", arp: 0.08, arpStyle: "strum", melody: ["5-5-4-5_", "5-4-3-4_", "6-6-5-4-", "5-4-5___"] },
      { id: "c", chords: ["F", "G", "Am", "E"], drums: "kksk.ksk", bass: 0.55, bassStyle: "octave", arp: 0.08, arpStyle: "strum", melody: ["5-5-4-5_", "7-6-5-4_", "5-5-4-3-", "5-6-8___"] },
    ],
  },
  cues: {
    a: () => [[0, "swish", 0.4], [4, "swish", 0.3], [8, "swish", 0.3], [12, "swish", 0.3]],
    b: () => [0, 4, 8, 12].map((at) => [at, "bighit", 0.55]),
    c: () => [...[0, 4, 12].map((at) => [at, "bighit", 0.55]), [8, "huh", 0.4]],
    bow: () => [[0.3, "ko", 0.5], [1.4, "shh", 0.3]],
  },
});
