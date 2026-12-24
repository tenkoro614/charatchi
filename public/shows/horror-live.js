// 「今、一番 うわさの こわい ゲーム」 (The Scary Game Everyone's Talking About), on Sunflower Mochi's own channel. The
// influencer that follows whatever is brightest streams the sound novel "しわよせ" (Shiwayose), which has frightened
// everybody on もちグラム. It is all jokes: Sloth Mochi, on the call, answers three weeks late, so its scream for the
// creaking door comes long after the door. The game's voice recommends an umbrella; Sunflower refuses, and laughs.
// Then the light fails, the colour drains out, and the picture tears open on the novel's own scenes: the mother who
// became somebody else. Back in the dark room Sunflower asks if Sloth is there, and Sloth answers AT ONCE. "This is
// Sloth Mochi," says the voice. The title. And three weeks later, Sloth's real answer arrives.
// The change of tone is the video: a band in D, then nothing but a drone, a heart and a chime. The pictures of the novel
// are its own scenes (scripts/make-shiwayose-stills.mjs), and the lines in Mincho are quoted from it.
// 130 BPM, 114 beats (52.6 s), then the card. The scene's other pieces: the game `shiwayose`, the map spot `amari`, the
// lesson `why-scary-fun`, two badges and four posts on もちグラム.
//   node scripts/make-show-video.mjs horror-live ja
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, bob, within, shaken, jolt, sweat, band, tone, shifted, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "sunflower";
const LATE = "sloth"; // answers three weeks late, except once
const VOICE = "#8fe0cf"; // the colour of the voice, as in the novel
const NIGHT = "#070b16";
const MINCHO = "'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', serif";
const WATCHING = 8120; // how many are watching the stream, until nobody is

const TEXT = {
  ja: {
    channel: "ひまわりもちの 流行チェック", live: "LIVE", watching: "{n}人が 見てる",
    hello: "みんな〜！\n今日も まぶしい もの、\n追って いくよ！", title1: "今、一番 うわさの", title2: "こわい\nゲーム",
    buzz: "みんな、もう 遊んだ", quotes: ["3分で やめた。\n時間の むだ！（ふるえ声）", "こわくて 鏡が\n見られない…", "ねられない。\n…いつも だけど。", "せすじが こおった。\n元から だけど。"], nobody: "だれも ねてない！",
    sloth: "ナマケモノもち", ask: "いっしょに\nやろう！", dots: "……", later: "3週間 後", yes: "いい よ〜",
    creak: "ぎいい……", scream: "ぎゃーーっ！！", cover: "まだ 表紙 です", wow: "わあ〜。", lag: "↑ さっきの ドアの 分",
    recommend: "かさを 持って いく ことを、\nおすすめします。", rec: "おすすめ", take: "持って いく", leave: "置いて いく", sunny: "晴れてるのに？\nいらな〜い！", noted: "分かりました。", phew: "なーんだ、\nこわく ない じゃん！",
    light: "あれ？ 電気…", gone: "0人が 見てる",
    d1: "母が別の人になったのは、\n僕が七つのときだった。", d2: "お母様です。", d3: "僕は、流しのほうを、\n見ないようにした。", d4: "三日で、慣れた。",
    there: "…ナマケモノもち？\nいる？", here: "いるよ。", fast: "……返事、\n早く ない？", isSloth: "ナマケモノもちさん です。",
    real: "となりに いるのは、\n本物ですか。", name: "しわよせ",
    really: "うん、いるよ〜。\nなに〜？", who: "じゃあ、あの とき\n返事 したの\nだれ！？",
    ctaKind: "音つき ホラー ノベル", ctaWhere: "「キャラっち」の 中で 読めます", ctaFree: "むりょう・結末は 10こ", ctaAge: "少し こわい、大きい 子と 大人 向け",
  },
  en: {
    channel: "Sunflower's Trend Check", live: "LIVE", watching: "{n} watching",
    hello: "Hi everyone!\nFollowing whatever's\nbrightest, as always!", title1: "Everyone's talking about", title2: "THIS SCARY\nGAME",
    buzz: "Everybody has played it", quotes: ["Quit after 3 minutes.\nWaste of time! (shaking)", "I'm too scared\nto look in the mirror...", "I can't sleep.\n...I never do, though.", "It froze my spine.\nAlready frozen, though."], nobody: "NOBODY SLEPT!",
    sloth: "Sloth Mochi", ask: "Play it\nwith me!", dots: "......", later: "3 WEEKS LATER", yes: "Suuure.",
    creak: "Creeeak...", scream: "AAAAAAH!!", cover: "This is the title page", wow: "Eeek...", lag: "(that was for the door)",
    recommend: "I recommend that you\ntake an umbrella.", rec: "Recommended", take: "Take it", leave: "Leave it", sunny: "It's sunny!\nNo thaaanks!", noted: "Understood.", phew: "Pfft,\nnot scary at all!",
    light: "Huh? The light...", gone: "0 watching",
    d1: "My mother became someone else\nwhen I was seven.", d2: "This is your mother.", d3: "I stopped looking\ntoward the sink.", d4: "In three days\nI was used to it.",
    there: "...Sloth Mochi?\nAre you there?", here: "I'm here.", fast: "......You answered\nfast.", isSloth: "This is Sloth Mochi.",
    real: "Is the one beside you\nthe real one?", name: "Shiwayose",
    really: "Yeees, I'm here.\nWhat is iiit?", who: "Then WHO\nanswered me\nback then!?",
    ctaKind: "A horror sound novel", ctaWhere: "Read it inside Charatchi", ctaFree: "Free, with 10 endings", ctaAge: "A little scary: for older kids and adults",
  },
};

// ------------------------------------------------------------------ the pen for the dark half

/** Words in the novel's Mincho, appearing letter by letter: `p` 0…1 of them. */
function novelText(g, str, x, y, size, p, { fill = "#f2ece0", max = W - 70 } = {}) {
  const c = g.c;
  const lines = str.split("\n");
  c.save();
  c.font = `600 ${size}px ${MINCHO}`;
  const widest = Math.max(...lines.map((l) => c.measureText(l).width));
  const s = widest > max ? (size * max) / widest : size;
  c.font = `600 ${s}px ${MINCHO}`;
  c.textBaseline = "middle";
  c.textAlign = "left";
  c.shadowColor = "#000";
  c.shadowBlur = 16;
  c.fillStyle = fill;
  let left = Math.floor(str.replace(/\n/g, "").length * clamp(p));
  lines.forEach((l, i) => {
    const shown = l.slice(0, Math.max(0, left));
    left -= l.length;
    const at = x - c.measureText(l).width / 2;
    for (let k = 0; k < 2; k++) c.fillText(shown, at, y + (i - (lines.length - 1) / 2) * s * 1.7);
  });
  c.restore();
}
/** What the voice says: round letters in its own green, with its little lamp in front. */
function voiceText(g, str, x, y, size, p, { max = W - 90 } = {}) {
  if (p <= 0) return;
  const c = g.c;
  const lines = str.split("\n");
  c.save();
  c.globalAlpha *= clamp(p);
  c.shadowColor = "#000";
  c.shadowBlur = 14;
  const s = g.fit(lines, size, max, 700);
  g.text(str, x + 12, y, s, { fill: VOICE, weight: 700, max, leading: 1.6 });
  const wide = Math.max(...lines.map((l) => c.measureText(l).width));
  c.shadowColor = VOICE;
  g.oval(x + 12 - wide / 2 - 20, y - ((lines.length - 1) / 2) * s * 1.6, 7, 7, VOICE, null, 0);
  c.restore();
}
/** A scene of the novel over the whole stage, creeping closer. */
function scenery(g, name, k, { from = 1, to = 1.12, x = 0, y = 0, alpha = 1 } = {}) {
  g.image(`novel/${name}`, W / 2 + x, H / 2 + y, H * lerp(from, to, k), { alpha });
}
/** Black at the edges; `k` 0…1 how far it has closed in. */
function vignette(g, k = 1) {
  const c = g.c;
  const grad = c.createRadialGradient(W / 2, H * 0.45, lerp(520, 170, k), W / 2, H * 0.45, 720);
  grad.addColorStop(0, "rgba(3,5,11,0)");
  grad.addColorStop(1, `rgba(3,5,11,${0.55 + 0.4 * k})`);
  c.fillStyle = grad;
  c.fillRect(0, 0, W, H);
}
/** Somebody standing there: a head and a long coat, with its feet at (x, y). */
function figure(g, x, y, h, alpha) {
  if (alpha <= 0) return;
  g.at(x, y, { scale: h / 300, alpha }, () => {
    g.oval(0, -262, 30, 35, "#000", null, 0);
    g.path([[-34, -218], [-20, -230], [20, -230], [34, -218], [52, 0], [-52, 0]]);
    g.paint("#000", "#000", 14);
  });
}
/** The dark, torn along the title's slant: `k` 0 closed … 1 gone. */
function tear(g, k) {
  if (k >= 1) return;
  const d = ease.inOut(k) * 760;
  g.path([[-300, -200 - d], [W + 300, -200 - d], [W + 300, H * 0.36 - d], [-300, H * 0.72 - d]]);
  g.paint("#03050b", null, 0);
  g.path([[-300, H * 0.715 + d], [W + 300, H * 0.355 + d], [W + 300, H + 200 + d], [-300, H + 200 + d]]);
  g.paint("#03050b", null, 0);
}

// ------------------------------------------------------------------ the stream

/** Sunflower's room: yellow, with a sun on the wall, and flowers all turned the same way. */
function studio(g, t) {
  g.sky("#fff3b8", "#ffe07a");
  g.dots("rgba(255,255,255,0.4)", 46, 6, t * 12);
  g.at(446, 660, { rot: t * 0.25 }, () => { for (let i = 0; i < 12; i++) g.at(0, 0, { rot: (i / 12) * Math.PI * 2 }, () => g.rr(46, -8, 26, 16, 8, "#ffb52e", INK, 3)); });
  g.oval(446, 660, 38, 38, "#ffcf3f", INK, 4);
  g.c.fillStyle = "#f2b766";
  g.c.fillRect(0, 850, W, H - 850);
  g.line(0, 850, W, 850, INK, 4);
}
/** The top of a live stream: a red mark and how many are watching. */
function live(g, s, n) {
  g.rr(22, 102, 74, 32, 9, n ? "#ff4b4b" : "#444", INK, 3.5);
  g.text(s.T.live, 59, 119, 19, { fill: "#fff" });
  g.chip(n ? s.T.watching.replace("{n}", n.toLocaleString("en-US")) : s.T.gone, 106, 118, { size: 19, fill: n ? "#fffdf6" : "#777" });
}
/** The monitor the game is on. `inside` draws it, clipped, in its own 460 × 330. */
function monitor(g, x, y, inside) {
  const c = g.c;
  g.rr(x - 242, y - 177, 484, 354, 20, "#4a3a34", INK, 5);
  g.rr(x - 40, y + 177, 80, 26, 0, "#4a3a34", INK, 5);
  c.save();
  c.beginPath();
  c.roundRect(x - 230, y - 165, 460, 330, 10);
  c.clip();
  g.at(x, y, {}, inside);
  c.restore();
}
/** The call in the corner, with Sloth hanging about in it. */
function call(g, s, x, y, k, pose = "idle", { rot = 0, dim = 0, big = 1 } = {}) {
  if (k <= 0) return;
  const c = g.c;
  g.at(x, y, { scale: k }, () => {
    g.rr(-84, -96, 168, 192, 22, dim ? "#26352f" : "#c8ecd0", INK, 5);
    c.save();
    c.beginPath();
    c.roundRect(-82, -94, 164, 188, 20);
    c.clip();
    if (!dim) g.rr(-90, -92, 180, 22, 8, "#9a6b45", INK, 4); // the branch
    g.mochi(LATE, pose, 0, 92 + (big - 1) * 60, 150 * big, { rot });
    if (dim) { c.fillStyle = `rgba(7,11,22,${dim})`; c.fillRect(-90, -100, 180, 200); }
    c.restore();
    g.rr(-78, 66, 156, 26, 9, "rgba(40,30,30,0.72)", null, 0);
    g.text(s.T.sloth, 0, 80, 17, { fill: "#fff", max: 146 });
  });
}
/** The novel's cover, small enough for the monitor. */
function coverInside(g, s) {
  g.image("novel/cover", 0, 60, 820);
  g.c.fillStyle = "rgba(5,7,14,0.25)";
  g.c.fillRect(-230, -165, 460, 330);
  novelText(g, s.T.name, 0, -20, s.lang === "ja" ? 92 : 78, 1, { max: 400 });
}
const say = (g, str, x, y, b, from, to, opts = {}) => within(b, from, to) && g.bubble(str, x, y, { size: 30, max: 320, ...opts, scale: pop(b, from, 0.3) });

// ------------------------------------------------------------------ the bright half

const open = {
  id: "open", beats: 8,
  draw(g, s) {
    const { b, t, T } = s;
    if (b < 4) {
      studio(g, t);
      live(g, s, Math.floor(lerp(5200, WATCHING, ease.out(seg(b, 0, 4)))));
      g.mochi(HOST, "win", W / 2, lerp(1090, 940, ease.back(seg(b, 0, 0.8))), 430, { ...bob(b, 0, 0.08), rot: 0.04 * Math.sin(b * Math.PI) });
      say(g, T.hello, W / 2, 478, b, 0.6, 4, { size: 38, max: 440 });
      return;
    }
    shaken(g, jolt(b, 4, 14) + jolt(b, 5.5, 18), Math.floor(t * 30), () => {
      g.rays(W / 2, 600, { turn: t * 0.6, a: "#8d7fd6", b: "#7768c4" });
      g.mochi(HOST, "hurt", W / 2, 930, 370, { ...bob(b, 0, 0.08) });
      g.telop(T.title1, W / 2, 210, s.lang === "ja" ? 52 : 42, { fill: "#fff", scale: slam(b, 4) });
      g.telop(T.title2, W / 2, 374, s.lang === "ja" ? 118 : 84, { fill: "#8fe0cf", scale: slam(b, 5.5), rot: -0.04 });
    });
  },
};

const QUOTED = ["rocket", "peacock", "owl", "snowman"];
const buzz = {
  id: "buzz", beats: 10, label: "buzz",
  draw(g, s) {
    const { b, t, T } = s;
    g.fill("#ffe9f0");
    g.dots("rgba(255,143,163,0.18)", 44, 6, t * 20);
    QUOTED.forEach((id, i) => {
      const at = i * 2;
      const k = pop(b, at, 0.35);
      if (k <= 0) return;
      const y = 236 + i * 166, left = i % 2 === 0;
      const tremble = Math.sin(t * 46 + i) * 2.4; // every one of them is shaking
      g.at(W / 2, y, { scale: k, rot: (left ? -1 : 1) * 0.015 }, () => {
        g.rr(-242, -72, 470, 142, 24, "#fffdf6", INK, 5);
        const px = left ? -176 : 160;
        g.oval(px, 0, 56, 56, ["#ffd1d9", "#cfe8ff", "#e2d8fa", "#d8f3f0"][i], INK, 4);
        g.c.save();
        g.c.beginPath();
        g.c.arc(px, 0, 54, 0, Math.PI * 2);
        g.c.clip();
        g.mochi(id, "hurt", px + tremble, 62, 112, {});
        g.c.restore();
        g.text(T.quotes[i], left ? 50 : -68, 0, 25, { max: 306, leading: 1.45 });
      });
    });
    if (b >= 8) g.flash(0.62, "#ffe9f0");
    if (b >= 8) shaken(g, jolt(b, 8, 16), Math.floor(t * 30), () => g.telop(T.nobody, W / 2, 480, s.lang === "ja" ? 70 : 64, { fill: "#ffe14d", scale: slam(b, 8), rot: -0.06 }));
  },
};

const WEEKS = 3.6, YES = 6.4;
const invite = {
  id: "invite", beats: 10,
  draw(g, s) {
    const { b, t, T } = s;
    studio(g, t);
    live(g, s, WATCHING);
    const waited = within(b, WEEKS, YES);
    g.mochi(HOST, waited ? "idle" : "win", 372, 940, 300, { ...bob(b), flip: true, rot: waited ? 0.06 : 0 });
    call(g, s, 138, 560, 1.36 * pop(b, 0.2, 0.4), b >= YES ? "win" : "idle", { rot: Math.sin(t * 1.1) * 0.03 });
    say(g, T.ask, 372, 620, b, 0.6, 2.2, { size: 36 });
    say(g, T.dots, 138, 416, b, 2.2, YES, { size: 34 });
    if (waited) {
      // the days fall off a calendar
      for (let i = 0; i < 9; i++) { const p = seg(b, WEEKS + i * 0.26, WEEKS + i * 0.26 + 0.9); if (p > 0 && p < 1) g.at(372 + (rnd(i) - 0.5) * 240 * p, 300 + p * p * 460, { rot: (rnd(i + 4) - 0.5) * 3 * p }, () => { g.rr(-40, -44, 80, 88, 10, "#fffdf6", INK, 4); g.rr(-40, -44, 80, 24, 8, "#ff8fa3", INK, 4); g.text(String(3 + i * 2), 0, 12, 34, {}); }); }
      g.telop(T.later, W / 2, 258, s.lang === "ja" ? 88 : 66, { fill: "#fff", scale: slam(b, WEEKS) });
    }
    say(g, T.yes, 138, 416, b, YES, 10, { size: 40 });
    if (b >= YES + 0.8) for (let i = 0; i < 6; i++) g.heart(300 + rnd(i) * 170, 640 - frac(t * 0.6 + i / 6) * 160, 14, "#ff8fa3", 1);
  },
};

const CREAK = 1.4, SCREAM = 2.6, COVER = 5, LAG = 8;
const play = {
  id: "play", beats: 12,
  draw(g, s) {
    const { b, t, T } = s;
    const scared = within(b, SCREAM, COVER + 2.4);
    shaken(g, jolt(b, SCREAM, 26, 2), Math.floor(t * 30), () => {
      studio(g, t);
      monitor(g, W / 2, 322, () => coverInside(g, s));
      live(g, s, WATCHING);
      const up = scared && b < COVER ? hop(b * 2) * 46 : 0;
      g.mochi(HOST, scared ? "hurt" : "idle", 366, 944 - up, 330, { ...bob(b, 0, scared ? 0.02 : 0.06), rot: scared && b < COVER ? Math.sin(t * 40) * 0.035 : 0 });
      call(g, s, 118, 700, 1, b >= LAG ? "hurt" : "idle", { rot: Math.sin(t * 1.1) * 0.03 });
      if (scared) sweat(g, 460, 660, b, 1.2);
    });
    if (within(b, CREAK, SCREAM)) g.telop(T.creak, W / 2, 428, 54, { fill: "#d8cdf4", scale: 1, rot: 0.03 * Math.sin(b * 9), alpha: seg(b, CREAK, CREAK + 0.4) });
    if (within(b, SCREAM, COVER)) g.telop(T.scream, W / 2, 330, s.lang === "ja" ? 82 : 92, { fill: "#ff5a6e", scale: slam(b, SCREAM) * (1 + 0.04 * Math.sin(t * 50)), rot: -0.06 });
    if (within(b, COVER, LAG)) g.chip(T.cover, W / 2, 540, { size: 38, fill: "#ffe14d", align: "center", scale: pop(b, COVER, 0.3) });
    say(g, T.wow, 118, 602, b, LAG, 12, { size: 36, side: -1 });
    if (b >= LAG + 1) g.chip(T.lag, 28, 822, { size: 24, fill: "#fffdf6", scale: pop(b, LAG + 1, 0.3) });
  },
};

const CHOICES = 3.4, REFUSED = 6, NOTED = 8, PHEW = 10;
const umbrella = {
  id: "umbrella", beats: 14,
  draw(g, s) {
    const { b, t, T } = s;
    studio(g, t);
    monitor(g, W / 2, 322, () => {
      g.image("novel/red", 0, b >= NOTED ? -60 : 40, b >= NOTED ? 860 : 700);
      g.c.fillStyle = `rgba(5,7,14,${b >= NOTED ? 0.12 : 0.66})`;
      g.c.fillRect(-230, -165, 460, 330);
      if (b < NOTED) voiceText(g, T.recommend, 0, -92, 27, seg(b, 0.2, 0.9), { max: 380 });
      else voiceText(g, T.noted, 0, -118, 30, seg(b, NOTED, NOTED + 0.4), { max: 380 });
      if (within(b, CHOICES, NOTED)) [[T.take, true], [T.leave, false]].forEach(([str, rec], i) => {
        const y = 8 + i * 84, picked = !rec && b >= REFUSED;
        g.at(0, y, { scale: pop(b, CHOICES + i * 0.3, 0.3) }, () => {
          g.rr(-196, -32, 392, 66, 10, picked ? "#f2ece0" : "rgba(12,18,34,0.92)", rec ? VOICE : "rgba(242,236,224,0.5)", 3);
          g.text(str, rec ? -70 : 0, 2, 28, { fill: picked ? "#0b1020" : "#f2ece0", max: rec ? 190 : 360 });
          if (rec) { g.rr(52, -18, 132, 36, 18, VOICE, null, 0); g.text(T.rec, 118, 1, 19, { fill: "#06231d", max: 118 }); }
        });
      });
    });
    live(g, s, WATCHING);
    g.mochi(HOST, b >= REFUSED ? "win" : "idle", 366, 944, 330, { ...bob(b), rot: within(b, REFUSED, NOTED) ? 0.05 * Math.sin(b * Math.PI * 2) : 0 });
    call(g, s, 118, 700, 1, "idle", { rot: Math.sin(t * 1.1) * 0.03 });
    say(g, T.sunny, 366, 590, b, REFUSED, NOTED, { size: 36 });
    say(g, T.phew, 366, 590, b, PHEW, 14, { size: 38 });
  },
};

// ------------------------------------------------------------------ the light fails

const DRAIN = 2.6, STAND = 4.4;
/** How bright the room is while the light goes: two slow failures, never a flash. */
const lamp = (b) => (b < 0.5 ? 1 : b < 0.9 ? 0.4 : b < 1.4 ? 0.95 : b < 2.1 ? 0.3 : b < DRAIN ? 0.75 : lerp(0.75, 0.42, seg(b, DRAIN, 6)));
const shift = {
  id: "shift", beats: 10, chips: false, blink: 0,
  draw(g, s) {
    const { b, t, T } = s;
    const near = 1 + 0.14 * ease.in(seg(b, DRAIN, 8));
    const slow = b < DRAIN ? t : 0;
    g.at(W / 2, H * 0.62, { scale: near }, () => g.at(-W / 2, -H * 0.62, {}, () => {
      studio(g, slow);
      monitor(g, W / 2, 322, () => { g.fill(NIGHT); g.c.fillStyle = NIGHT; g.c.fillRect(-230, -165, 460, 330); });
      live(g, s, b < DRAIN ? Math.floor(WATCHING * (1 - ease.in(seg(b, 0.4, DRAIN)))) : 0);
      figure(g, 196, 900, 430, 0.92 * ease.out(seg(b, STAND, STAND + 1.6)));
      g.mochi(HOST, b < DRAIN ? "idle" : "hurt", 366, 944, 330, { rot: b < DRAIN ? 0 : 0.03 });
      if (b < STAND) call(g, s, 118, 700, 1, "idle", {});
    }));
    g.grade("mono", ease.inOut(seg(b, 1.6, DRAIN + 1.6)));
    g.flash(1 - lamp(b), "#03050b");
    if (b >= DRAIN) vignette(g, seg(b, DRAIN, 7));
    say(g, T.light, 366, 590, b, 0.9, STAND, { size: 36, fill: b < DRAIN ? "#fffdf8" : "#b9b6b0" });
    g.flash(ease.in(seg(b, 7, 8.4)), "#03050b");
  },
};

const MOTHER = 5.4, SINK = 9.4, USED = 13;
const dark = {
  id: "dark", beats: 17, chips: false, blink: 0,
  draw(g, s) {
    const { b, T } = s;
    g.fill(NIGHT);
    if (b < MOTHER) {
      scenery(g, "supper", b / 6, { from: 1.02, to: 1.12 });
      vignette(g, 0.5);
      novelText(g, T.d1, W / 2, 236, 38, seg(b, 1, 4));
      tear(g, seg(b, 0, 1.3));
      return;
    }
    if (b < SINK) {
      const k = seg(b, MOTHER, SINK);
      scenery(g, "ghost", k, { from: 1.27, to: 1.4, x: lerp(-68, -100, k) }); // towards the one standing behind
      vignette(g, 0.35);
      voiceText(g, T.d2, W / 2, 236, 44, seg(b, MOTHER + 0.5, MOTHER + 1.3));
      return;
    }
    scenery(g, "kitchen", seg(b, SINK, 17), { from: 1, to: 1.5, y: lerp(0, 60, seg(b, SINK, 17)) });
    vignette(g, 0.4 + 0.6 * seg(b, SINK, 17));
    if (b < USED) novelText(g, T.d3, W / 2, 210, 38, seg(b, SINK + 0.4, SINK + 2.4));
    else novelText(g, T.d4, W / 2, 210, 44, seg(b, USED, USED + 1.2));
    g.flash(ease.in(seg(b, 16, 17)), "#03050b");
  },
};

const HERE = 3.6, FAST = 6.6, TOLD = 11;
const swap = {
  id: "swap", beats: 17, chips: false, blink: 0,
  draw(g, s) {
    const { b, t, T } = s;
    // the stream again, with no light in it but the monitor's
    g.sky("#1b2036", "#0b0f1d");
    g.c.fillStyle = "#0a0d18";
    g.c.fillRect(0, 850, W, H - 850);
    const close = ease.inOut(seg(b, FAST, FAST + 3.4));
    const c = g.c;
    c.save();
    const glow = c.createRadialGradient(W / 2, 900, 40, W / 2, 900, 520);
    glow.addColorStop(0, "rgba(143,224,207,0.2)");
    glow.addColorStop(1, "rgba(143,224,207,0)");
    c.fillStyle = glow;
    c.fillRect(0, 0, W, H);
    c.restore();
    // Sloth's picture comes nearer; nothing in it moves but its head, very slowly over to one side
    const pose = b >= HERE ? "win" : "idle";
    call(g, s, W / 2, lerp(424, 430, close), lerp(1.45, 1.95, close), pose, { dim: b >= HERE ? 0.3 : 0.5, rot: b >= FAST ? 0.42 * ease.inOut(seg(b, FAST + 0.6, 15)) : 0, big: 1 });
    g.mochi(HOST, "hurt", W / 2, 966, 230, { rot: Math.sin(t * 38) * 0.012 });
    g.flash(0.26, "#03050b");
    if (b < HERE) g.bubble(T.there, W / 2, 716, { size: 32, max: 330, scale: pop(b, 0.4, 0.3), fill: "#c9c7c2" });
    if (within(b, HERE, FAST)) g.bubble(T.here, W / 2, 282, { size: 40, scale: b < HERE + 0.05 ? 0 : 1, fill: "#d9e8df" }); // no pop: it is simply there
    if (within(b, FAST, TOLD)) g.bubble(T.fast, W / 2, 748, { size: 29, max: 330, scale: pop(b, FAST, 0.3), fill: "#c9c7c2" });
    if (b >= TOLD) voiceText(g, T.isSloth, W / 2, 172, 38, seg(b, TOLD, TOLD + 0.8));
    vignette(g, 0.5 + 0.5 * seg(b, TOLD, 16));
    g.flash(b < 1 ? 1 - seg(b, 0, 1) : b >= 15.6 ? 1 : 0, "#03050b");
  },
};

const NAMED = 5.4;
const name = {
  id: "name", beats: 10, chips: false, blink: 0,
  draw(g, s) {
    const { b, T } = s;
    g.fill("#03050b");
    if (b < NAMED) return voiceText(g, T.real, W / 2, 400, 42, seg(b, 0.6, 1.4) * (1 - seg(b, 4.6, 5.2)));
    scenery(g, "cover", seg(b, NAMED, 10), { from: 1.04, to: 1.1 });
    vignette(g, 0.2);
    novelText(g, T.name, W / 2, 400, s.lang === "ja" ? 128 : 100, 1);
    tear(g, seg(b, NAMED, NAMED + 1.2));
  },
};

const WHO = 5;
const later = {
  id: "later", beats: 10, blink: 0.5,
  draw(g, s) {
    const { b, t, T } = s;
    shaken(g, jolt(b, WHO, 22, 1.6), Math.floor(t * 30), () => {
      studio(g, t);
      live(g, s, WATCHING);
      g.mochi(HOST, b >= WHO ? "hurt" : "idle", 372, 940, 300, { ...bob(b), flip: true, rot: b >= WHO ? Math.sin(t * 40) * 0.03 : 0 });
      call(g, s, 138, 560, 1.36, "win", { rot: Math.sin(t * 1.1) * 0.03 });
    });
    if (b < WHO) g.telop(T.later, W / 2, 226, s.lang === "ja" ? 78 : 60, { fill: "#fff", scale: slam(b, 0) });
    say(g, T.really, 150, 416, b, 1.6, WHO, { size: 36 });
    if (b >= WHO) { g.telop(T.who, W / 2, 290, s.lang === "ja" ? 74 : 66, { fill: "#ff5a6e", scale: slam(b, WHO), rot: -0.04 }); sweat(g, 460, 660, b, 1.2); }
  },
};

const cta = {
  id: "cta", beats: 9, chips: false, blink: 0,
  draw(g, s) {
    const { b, T } = s;
    g.fill(NIGHT);
    scenery(g, "cover", seg(b, 0, 9), { from: 1.02, to: 1.06, y: -40 });
    vignette(g, 0.25);
    g.text(T.ctaKind, W / 2, 132, 27, { fill: VOICE, weight: 700 });
    novelText(g, T.name, W / 2, 268, s.lang === "ja" ? 128 : 100, 1);
    g.at(W / 2, 470, { scale: pop(b, 0.8, 0.4) }, () => { g.rr(-236, -44, 472, 88, 44, "#fffdf6", INK, 5); g.text(T.ctaWhere, 0, 2, 30, { max: 420 }); });
    g.chip(T.ctaFree, W / 2, 560, { size: 27, fill: "#ffe14d", align: "center", scale: pop(b, 1.6, 0.4) });
    if (b >= 2) g.text(T.url, W / 2, 628, 34, { fill: "#fff" });
    g.image("pet/happy", W / 2, 768 - hop(b) * 10, 190, {});
    g.text(T.ctaAge, W / 2, 900, 21, { fill: "#cfcbc2", weight: 700 });
    g.flash(1 - seg(b, 0, 0.8), "#03050b");
  },
};

// ------------------------------------------------------------------ the sound
// The bright half has its own tune in D, a quick two-step that climbs after the sun; the dark half has no band at all:
// a low drone that beats against itself, a heart, a drip, and the two notes the voice rings before it speaks.

const KEY = ["D4", "E4", "F#4", "G4", "A4", "B4", "C#5", "D5", "E5", "F#5", "G5", "A5", "B5"];
const CLIMB = ["4-5-7-9-", "8-7-5-78", "5-7-9-b-", "a-9-8---"]; // over D, Bm, G, A
const SWAY = ["9-7-9-75", "7-5-7-54", "3-5-7-8-", "8-6-4---"];
const sunny = (beats, extra = {}) => band(beats, { chords: ["D", "Bm", "G", "A"], drums: "khshkksh", bass: 0.42, bassStyle: "octave", arp: 0.08, arpStyle: "strum", scale: KEY, melody: CLIMB, wave: "p25", lead: 0.23, ...extra });

const BEAT_LEN = 0.4; // the band's own beat (makeShow stretches it to the tempo)
/** A drone for `beats` beats: two low notes a hair apart, so they beat slowly, and a colder one above. */
const drone = (beats, { low = "D2", v = 0.34, cold = 0 } = {}) => {
  const f = note(low), d = beats * BEAT_LEN;
  return [{ w: "tri", f, t: 0, d, v, env: "soft" }, { w: "tri", f: f * 1.012, t: 0, d, v: v * 0.8, env: "soft" }, { w: "soft", f: f * 2.97, f2: f * 3.03, t: 0, d, v: 0.07, env: "soft" }, ...(cold ? [{ w: "soft", f: note("G#4"), f2: note("G4"), t: 0, d, v: cold, env: "soft" }] : [])];
};
/** A heart: two soft thumps, every `every` beats. */
const heart = (beats, every = 2, v = 0.5) => Array.from({ length: Math.floor(beats / every) }, (_, i) => [0, 0.42].map((k, j) => ({ w: "tri", f: 74 - j * 8, f2: 40, t: (i * every + k) * BEAT_LEN, d: 0.16, v: v * (j ? 0.7 : 1) }))).flat();
const CHIME = { voices: [{ w: "soft", f: note("G5"), t: 0, d: 0.7, v: 0.42, env: "decay" }, { w: "soft", f: note("B5"), t: 0.13, d: 1.2, v: 0.42, env: "decay" }] };
const HINGE = { voices: Array.from({ length: 9 }, (_, i) => ({ w: "p12", f: 150 + rnd(i) * 90, f2: 190 + rnd(i + 3) * 120, t: i * 0.05, d: 0.06, v: 0.16 })) };
const SHRIEK = { voices: [...tone("p25", 620, 1180, 0.22, 0.34), ...shifted(tone("p25", 1180, 760, 0.6, 0.3), 0.5), { w: "noise", f: 3200, f2: 1400, t: 0, d: 0.3, v: 0.2 }] };
const CLUNK = { voices: [{ w: "noise", f: 900, f2: 120, t: 0, d: 0.14, v: 0.6 }, { w: "tri", f: 92, f2: 44, t: 0, d: 0.4, v: 0.6 }] };
const POWER = { voices: [...tone("tri", 240, 46, 1.6, 0.4), { w: "noise", f: 500, f2: 90, t: 0, d: 0.7, v: 0.16 }] };
const RIP = { voices: [{ w: "noise", f: 700, f2: 5200, t: 0, d: 0.36, v: 0.34 }, { w: "tri", f: 58, f2: 34, t: 0.1, d: 0.9, v: 0.6 }] };
const DRIP = { voices: [{ w: "soft", f: 1250, f2: 760, t: 0, d: 0.09, v: 0.34, env: "decay" }] };

const MUSIC = {
  open: (beats) => sunny(beats),
  buzz: (beats) => sunny(beats, { chords: ["Bm", "G", "Em", "A"], melody: SWAY, wave: "p50", lead: 0.2 }),
  invite: (beats) => [...sunny(WEEKS), ...shifted(band(YES - WEEKS, { chords: ["G"], drums: "c.c.c.c.", bass: 0, arp: 0, scale: KEY, melody: ["2-1-0---"], wave: "tri", lead: 0.2 }), WEEKS), ...shifted(sunny(beats - YES), YES)],
  play: (beats) => [...sunny(CREAK, { drums: "k.h.k.h." }), ...shifted(sunny(beats - COVER, { melody: SWAY, wave: "p50", lead: 0.19 }), COVER)],
  umbrella: (beats) => sunny(beats, { bass: 0.36, lead: 0.2 }),
  // the tune gets as far as the light does
  shift: () => [...sunny(1.5), ...shifted(drone(8, { v: 0.3 }), 2), ...shifted(heart(5, 2, 0.4), 4)],
  dark: (beats) => [...drone(beats, { v: 0.36 }), ...shifted(drone(beats - MOTHER, { low: "D#2", v: 0.22, cold: 0.06 }), MOTHER), ...shifted(heart(beats - SINK, 2, 0.46), SINK)],
  swap: (beats) => [...drone(HERE - 0.4, { low: "C#2", v: 0.24 }), ...shifted(drone(beats - FAST, { low: "C#2", v: 0.36, cold: 0.08 }), FAST), ...shifted(heart(beats - FAST - 1.6, 1.5, 0.55), FAST)],
  name: (beats) => shifted(drone(beats - NAMED, { low: "D2", v: 0.42, cold: 0.05 }), NAMED),
  later: (beats) => [...sunny(WHO, { drums: "k.h.s.h." }), ...shifted(band(beats - WHO, { chords: ["Bm", "G"], drums: "k.k.k.k.", bass: 0.4, bassStyle: "pulse", arp: 0.08, scale: KEY, melody: ["9-9-9-9-", "8-7-6-5-"], wave: "p50", lead: 0.2 }), WHO)],
  cta: (beats) => [
    ...drone(beats, { v: 0.26 }),
    // the bright tune again, slowly, on a music box
    ...band(beats - 1, { chords: ["Bm", "G"], drums: "........", bass: 0, arp: 0, scale: KEY, melody: ["4-5-7-9-", "8---7---"], wave: "soft", lead: 0.4 }),
    ...shifted([{ w: "soft", f: note("F#5"), t: 0, d: 0.9, v: 0.3, env: "decay" }, { w: "soft", f: note("B4"), t: 0.05, d: 0.9, v: 0.3, env: "decay" }], beats - 1.6),
  ],
};
const CUES = {
  open: (T) => [[0, "swish", 0.4], [0.6, { say: T.hello, who: "host" }, 0.55], [4, "bighit", 0.7], [5.5, "bighit", 0.8], [5.7, { say: T.title2, who: "host", slow: true }, 0.4]],
  buzz: (T) => [...T.quotes.flatMap((q, i) => [[i * 2, "pon", 0.5], [i * 2 + 0.15, { say: q, who: QUOTED[i] }, 0.45]]), [8, "bighit", 0.8], [8.1, { say: T.nobody, who: "host" }, 0.5]],
  invite: (T) => [[0.2, "pon", 0.4], [0.6, { say: T.ask, who: "host" }, 0.55], [2.4, "huh", 0.3], [WEEKS, "bighit", 0.6], ...Array.from({ length: 9 }, (_, i) => [WEEKS + 0.2 + i * 0.26, "swish", 0.25]), [YES, { say: T.yes, who: "sloth", slow: true }, 0.6], [YES + 0.8, "candy", 0.4]],
  play: (T) => [[CREAK, HINGE, 0.9], [CREAK + 0.7, HINGE, 0.7], [SCREAM, SHRIEK, 0.8], [SCREAM + 0.9, { say: T.scream, who: "host" }, 0.5], [COVER, "pon", 0.6], [LAG, { say: T.wow, who: "sloth", slow: true }, 0.6], [LAG + 1, "good", 0.35]],
  umbrella: (T) => [[0, CHIME, 0.7], [0.5, { say: T.recommend, who: "guide" }, 0.5], [CHOICES, "select", 0.4], [CHOICES + 0.3, "select", 0.4], [REFUSED, "pon", 0.5], [REFUSED + 0.1, { say: T.sunny, who: "host" }, 0.55], [NOTED, CHIME, 0.7], [NOTED + 0.4, { say: T.noted, who: "guide" }, 0.5], [PHEW, { say: T.phew, who: "host" }, 0.55]],
  shift: (T) => [[0.5, CLUNK, 0.5], [1.4, CLUNK, 0.7], [1.5, POWER, 0.8], [1.5, { say: T.light, who: "host", slow: true }, 0.4], [STAND + 0.4, DRIP, 0.6], [6.6, DRIP, 0.5]],
  dark: (T) => [[0, RIP, 0.8], [MOTHER, CHIME, 0.9], [MOTHER + 0.6, { say: T.d2, who: "guide" }, 0.55], [SINK, DRIP, 0.7], [SINK + 1.6, DRIP, 0.6], [SINK + 3.2, DRIP, 0.6], [USED + 1.2, DRIP, 0.5]],
  swap: (T) => [[0.5, { say: T.there, who: "host", slow: true }, 0.45], [HERE, { say: T.here, who: "sloth" }, 0.75], [FAST, { say: T.fast, who: "host", slow: true }, 0.4], [TOLD, CHIME, 0.9], [TOLD + 0.5, { say: T.isSloth, who: "guide" }, 0.6], [15.6, CLUNK, 0.9]],
  name: (T) => [[0.4, CHIME, 0.7], [0.8, { say: T.real, who: "guide" }, 0.55], [NAMED, RIP, 1]],
  later: (T) => [[0, "bighit", 0.6], [1.6, { say: T.really, who: "sloth", slow: true }, 0.6], [WHO, SHRIEK, 0.7], [WHO + 0.2, "bighit", 0.7], [WHO + 0.6, { say: T.who, who: "host" }, 0.55]],
  cta: () => [[0.8, "pon", 0.4], [1.6, "pon", 0.35], [6.6, CHIME, 0.5]],
};

export const show = makeShow({
  id: "horror-live",
  host: HOST,
  text: TEXT,
  cast: [LATE, "rocket", "peacock", "owl", "snowman"],
  scenes: [open, buzz, invite, play, umbrella, shift, dark, swap, name, later, cta],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("G5"), sloth: note("C4"), guide: note("E4"), rocket: note("A4"), peacock: note("C5"), owl: note("E4"), snowman: note("D5") },
  blink: 0.3,
  bar: "#ffb52e",
  bpm: 130,
  pictures: Object.fromEntries(["cover", "supper", "ghost", "kitchen", "red"].map((id) => [`novel/${id}`, `assets/shiwayose/${id}.webp`])),
});

export { TEXT, HOST, LATE };
