// "I tried one day in the UK": an episode of Pizza Mochi's World Trip (see trip.js). Everybody is terribly polite:
// four seasons before breakfast, a queue nobody knows the reason for (which leads to another queue), "Sorry" from
// the one who got bumped (and to a lamp post), tea as the answer to everything and milk-first as the only real
// fight, a hurricane that is "a bit breezy", the guard who never moves (only the tea disappears), chips that are
// fries and crisps that are chips, and the Tube where nobody speaks. Then the punchline: the host comes back saying
// "Not bad." in a bowler hat, and the double act cannot leave the stage: "After you." "No, after YOU."
// The locals are the plain white mochi in bowler hats; the guard wears a bearskin.
//   node scripts/make-show-video.mjs uk-day ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { HOST, frac, hop, bob, within, shaken, jolt, lunge, rec, room, clock, sweat, hotelRoom, phone, manzaiStage, slapMark, hookScene, ctaScene, band, shifted, tone, makeShow } from "./trip.js";

const LOCAL = "mochi";
const HAT = "bowler";
const GENT = [HAT, "monocle"];
const GUARD = "bearskin";
const SAYS = ["Not bad.", "Quite good.", "Interesting.", "With respect..."];

const TEXT = {
  ja: {
    title1: "イギリスを", title2: "1日 たいけん", title3: "してみた！", wild: "Sorry",
    lWeather: "AM 8:00 てんき", nice: "いい てんき！", am: "AM 8:0#", skies: ["はれ！", "あめ", "はれ！", "ゆき", "ぼうふう", "あめ"], seasons: "5分で 四季 ぜんぶ", lovely: "Lovely day!", pouring: "どしゃぶり\nだけど！？",
    lQueue: "AM 9:00 ぎょうれつ", q1: "なぞの れつを はっけん", q2: "これ なんの\nれつ？", q3: "しらない。でも\nれつだから ならぶ", q4: "とりあえず ならぶ", later: ["1時間ご", "3時間ご"], nextQueue: "つぎの れつ →",
    q5: "れつの さきは\nまた れつ", q6: "まだ\nならぶの…", peek: "ちょっと まえを\nみてくる", jump: "わりこみ（うっかり）", rage: "これが さいだいの いかり",
    lSorry: "AM 11:00 まちかど", s2: "ぶつかられた ほうが\nあやまる", s3: "ぶつかったの\nぼくだよ！？", s4: "でんちゅうにも\nあやまる", s5: "それ\nでんちゅう！",
    lTea: "PM 1:00 おちゃ", woes: ["つかれた…", "みちに まよった…", "さいふ おとした…"], fire: "いえが もえてる！！", kettle: "まず おゆを\nわかそうか", always: "こたえは ぜんぶ おちゃ",
    milkFirst: "ミルクが さき！", teaFirst: "こうちゃが さき！", fight: "ゆいいつの\nガチげんか", either: "どっちでも\nよくない？", gasp: "…は？",
    lMild: "PM 3:00 おさんぽ", wind: "ふうそく 40メートル", breezy: "きょうは すこし\nかぜが あるね", under: "なんでも ひかえめに いう", dict: "イギリスご じてん", says: SAYS,
    means: ["さいこう！", "がっかり", "ひどい", "きみは まちがい"], opposite: "ぜんぶ ぎゃく\nじゃん！",
    lGuard: "PM 4:00 きゅうでん", g1: "ぜったい うごかない\nえいへいさん", tries: ["へんがお", "こちょこちょ", "ダンス"], fail: "しっぱい", leave: "おちゃ ここに\nおいとくね", g3: "おちゃだけ きえた！", saw: "いま のんだ\nよね！？",
    lPub: "PM 6:00 パブ", orderChips: "チップス ください", chips: "CHIPS ＝ フライドポテト", thenCrisps: "じゃあ\nポテチは？", crisps: "ポテチ ＝ CRISPS", meals: ["あさ", "ひる", "よる"], beans: "3しょく\nまめ on トースト",
    cheersMeans: ["かんぱい", "ありがとう", "バイバイ"], allCheers: "ぜんぶ Cheers", cheersQ: "…Cheers？",
    lTube: "PM 9:00 ちかてつ", gap: "すきま（たに）", echo: "ヤッホー…", silent: "しゃないは\nしーん…", noTalk: "はなしかけては\nいけない", learned: "まなんだ",
    lHotel: "PM 11:00 ホテル", h1: "つかれた…\nみんな れいぎ ただしすぎ…", mammaName: "マンマ", mamma: "げんきに\nしてる？", notBad: "Not bad.", notBadMeans: "（＝ さいこう）", raining: "へやに あめ\nふってるよ！？", changed: "かんぜんに そまった",
    o1: "たたかれた ほうが\nあやまるな！", o2: "あやまって\nSorry.", after1: "After you.", after2: "No, after YOU.", after3: "No, no. After YOU.", o3: "うしろに れつ\nできてる！",
    ctaLine: "れつに ならばず あそべます",
  },
  en: {
    title1: "I tried", title2: "ONE DAY\nin the UK", title3: "(sorry in advance)", wild: "SORRY",
    lWeather: "8:00 AM The weather", nice: "What a lovely\nmorning!", am: "8:0# AM", skies: ["SUNNY!", "RAIN", "SUNNY!", "SNOW", "A GALE", "RAIN"], seasons: "FOUR SEASONS\nin five minutes", lovely: "Lovely day!", pouring: "It is POURING,\nthough!?",
    lQueue: "9:00 AM The queue", q1: "A mysterious queue", q2: "What's this\nqueue for?", q3: "No idea. But\nit's a QUEUE.", q4: "See a queue? JOIN it", later: ["1 hour later", "3 hours later"], nextQueue: "NEXT QUEUE →",
    q5: "The queue leads to\nANOTHER QUEUE", q6: "We queue\nAGAIN...?", peek: "I'll just take\na look up front", jump: "Queue-jumping (by accident)", rage: "This is MAXIMUM fury",
    lSorry: "11:00 AM The street", s2: "The one who GOT bumped\nsays sorry", s3: "But I bumped\ninto YOU!?", s4: "He said sorry\nto a LAMP POST", s5: "That's a\nlamp post!",
    lTea: "1:00 PM Tea", woes: ["I'm tired...", "I'm lost...", "I lost my wallet..."], fire: "The house is ON FIRE!!", kettle: "I'll put\nthe kettle on.", always: "The answer is ALWAYS tea",
    milkFirst: "MILK first!", teaFirst: "TEA first!", fight: "The ONE thing\nthey fight about", either: "Does it really\nmatter?", gasp: "...pardon?",
    lMild: "3:00 PM A walk", wind: "Wind: 90 mph", breezy: "A bit breezy\ntoday.", under: "Land of UNDERSTATEMENT", dict: "British → English", says: SAYS,
    means: ["AMAZING!", "Disappointing", "Terrible", "You are WRONG"], opposite: "It all means\nthe OPPOSITE!?",
    lGuard: "4:00 PM The palace", g1: "The guard who\nNEVER moves", tries: ["Funny face", "Tickle", "Dance"], fail: "FAIL", leave: "I'll just leave\nthis tea here", g3: "Only the TEA is gone!", saw: "You DRANK it,\ndidn't you!?",
    lPub: "6:00 PM The pub", orderChips: "Chips, please!", chips: "CHIPS = fries", thenCrisps: "So what are\nchips, then?", crisps: "Chips = CRISPS", meals: ["Breakfast", "Lunch", "Dinner"], beans: "Beans on toast.\nALL DAY.",
    cheersMeans: ["a toast", "thank you", "goodbye"], allCheers: "It's ALL \"Cheers\"", cheersQ: "...Cheers?",
    lTube: "9:00 PM The Tube", gap: "The GAP\n(it's a canyon)", echo: "helloooo...", silent: "On the Tube:\ntotal silence", noTalk: "You do NOT talk\non the Tube", learned: "Lesson learned",
    lHotel: "11:00 PM Hotel", h1: "I'm worn out...\nEveryone is SO polite...", mammaName: "MAMMA", mamma: "Are you\ndoing OK?", notBad: "Not bad.", notBadMeans: "(= AMAZING)", raining: "It's RAINING\nin your room!?", changed: "Fully British now",
    o1: "Don't say sorry\nwhen I hit YOU!", o2: "Sorry for\nsaying sorry.", after1: "After you.", after2: "No, after YOU.", after3: "No, no. After YOU.", o3: "There's a QUEUE\nbehind us!",
    ctaLine: "No queue. Free to play",
  },
};

// ------------------------------------------------------------------ props

const SKY = { sun: ["#8fd0ff", "#e9f7ff"], rain: ["#7f8ea3", "#c3ccd6"], snow: ["#b9c6d6", "#eef3f8"], wind: ["#a3b3c4", "#dfe8ef"], dusk: ["#ffb38a", "#ffe9c9"], night: ["#2b2a5a", "#6a548f"] };

/** A street of brick houses with a clock tower behind them, under whatever the sky is doing. */
function terrace(g, sky = "sun", { box = true } = {}) {
  const c = g.c;
  g.sky(SKY[sky][0], SKY[sky][1], 700);
  g.rr(420, 236, 64, 240, 4, "#d9c49a", INK, 4);
  g.path([[412, 240], [452, 150], [492, 240]]);
  g.paint("#8a97a8", INK, 4);
  g.oval(452, 292, 23, 23, "#fffdf6", INK, 3.5);
  g.line(452, 292, 452, 277, INK, 3);
  g.line(452, 292, 463, 297, INK, 3);
  for (let i = 0; i < 3; i++) {
    const x = -24 + i * 196;
    g.rr(x + 22, 396, 34, 60, 3, "#a85f47", INK, 4);
    g.rr(x, 440, 196, 224, 0, "#c9785a", INK, 4);
    for (let row = 0; row < 5; row++) g.line(x + 6, 470 + row * 40, x + 190, 470 + row * 40, "rgba(90,58,44,0.16)", 2.5);
    for (const wx of [24, 122]) g.rr(x + wx, 476, 50, 62, 4, sky === "night" ? "#ffe9a8" : "#dff1ff", INK, 3.5);
    g.rr(x + 72, 566, 52, 98, 4, ["#3c5a9a", "#2f6b4f", "#e8545f"][i], INK, 3.5);
    g.oval(x + 114, 618, 3.5, 3.5, "#ffd23f", null, 0);
  }
  c.fillStyle = "#cfc8bd";
  c.fillRect(0, 662, W, H - 662);
  g.line(0, 662, W, 662, INK, 4);
  for (let i = 0; i < 4; i++) g.line(i * 180 + 60, 662, i * 220 - 20, H, "rgba(90,58,44,0.14)", 3);
  if (box) {
    // a red pillar box
    g.rr(482, 588, 50, 118, 8, "#e23d4b", INK, 4);
    g.rr(476, 574, 62, 22, 11, "#e23d4b", INK, 4);
    g.rr(492, 618, 30, 8, 3, "#3a2a22", null, 0);
  }
}

function lampPost(g, x) {
  g.line(x, 372, x, 890, "#2e2a33", 12);
  g.rr(x - 20, 880, 40, 24, 6, "#2e2a33", INK, 4);
  g.path([[x - 26, 372], [x + 26, 372], [x + 18, 312], [x - 18, 312]]);
  g.paint("#fff6c9", INK, 4);
  g.path([[x - 30, 312], [x, 286], [x + 30, 312]]);
  g.paint("#2e2a33", INK, 4);
}

/** An umbrella, rolled up, its tip on (x, y). It stays rolled up. */
function brolly(g, x, y, rot = 0) {
  g.at(x, y, { rot }, () => {
    g.line(0, 0, 0, -150, INK, 5);
    g.path([[-11, -34], [11, -34], [3, -138], [-3, -138]]);
    g.paint("#2e2a33", INK, 3.5);
    g.c.beginPath();
    g.c.arc(-10, -150, 10, 0, Math.PI, true);
    g.paint(null, "#8a5a3c", 6);
  });
}

function sun(g, x, y, t) {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + t * 0.6;
    g.line(x + Math.cos(a) * 70, y + Math.sin(a) * 70, x + Math.cos(a) * 94, y + Math.sin(a) * 94, "#ffb347", 7);
  }
  g.oval(x, y, 54, 54, "#ffd23f", INK, 5);
}
function rain(g, t, { count = 46, left = 0, right = W, top = 0, bottom = H } = {}) {
  for (let i = 0; i < count; i++) {
    const x = lerp(left, right, rnd(i * 1.7 + 3));
    const y = top + ((rnd(i * 2.3 + 11) * (bottom - top) + t * 1100 * (0.7 + rnd(i + 30))) % (bottom - top));
    g.line(x, y, x - 7, y + 30, "rgba(110,160,225,0.85)", 3.5);
  }
}
function snow(g, t) {
  for (let i = 0; i < 34; i++) {
    const r = 5 + rnd(i + 60) * 5;
    g.oval(rnd(i) * W + Math.sin(t * 2 + i) * 20, (rnd(i + 20) * H + t * 260 * (0.6 + rnd(i + 40))) % H, r, r, "#fff", "rgba(90,58,44,0.3)", 2);
  }
}
function gale(g, t) {
  for (let i = 0; i < 18; i++) {
    const l = 120 + rnd(i + 5) * 200;
    const x = W + l - ((rnd(i) * (W + l * 2) + t * 2400 * (0.6 + rnd(i + 9))) % (W + l * 2));
    const y = 160 + rnd(i * 3.1) * 760;
    g.line(x, y, x + l, y, "rgba(255,255,255,0.8)", 2 + rnd(i) * 4);
  }
}

/** A cup of tea on its saucer, standing on (x, y). `steam` is a time, or -1 for none. */
function teacup(g, x, y, scale = 1, { full = true, steam = -1, rot = 0 } = {}) {
  if (scale <= 0) return;
  const c = g.c;
  g.at(x, y, { scale, rot }, () => {
    g.oval(0, 0, 44, 9, "#fffdf6", INK, 3.5);
    c.beginPath();
    c.arc(29, -28, 13, -Math.PI / 2, Math.PI / 2);
    g.paint(null, INK, 5);
    g.path([[-30, -50], [30, -50], [22, -5], [-22, -5]]);
    g.paint("#fffdf6", INK, 3.5);
    g.rr(-26, -36, 52, 7, 0, "#7cb7ff", null, 0);
    g.oval(0, -50, 30, 8, full ? "#c98a5a" : "#efe9df", INK, 3.5);
    if (full && steam >= 0) for (const [dx, k] of [[-10, 0], [10, 0.5]]) {
      const p = frac(steam * 0.8 + k);
      g.puff(dx + Math.sin(p * 6) * 5, -70 - p * 34, 9 * (1 - p * 0.3), 1 - p);
    }
  });
}

function flame(g, x, y, h) {
  for (const [k, fill] of [[1, "#ff8a3b"], [0.55, "#ffd23f"]]) {
    g.path([[x - h * 0.3 * k, y], [x - h * 0.2 * k, y - h * 0.5 * k], [x, y - h * k], [x + h * 0.2 * k, y - h * 0.45 * k], [x + h * 0.3 * k, y]]);
    g.paint(fill, k === 1 ? INK : null, 4);
  }
}

/** The mark over somebody who is cross and will not say so. */
function vexed(g, x, y, scale) {
  if (scale <= 0) return;
  const c = g.c;
  g.at(x, y, { scale }, () => {
    [[1, 1, 1], [-1, 1, 1.5], [-1, -1, 0], [1, -1, 0.5]].forEach(([dx, dy, from]) => {
      c.beginPath();
      c.arc(dx * 13, dy * 13, 9, from * Math.PI, (from + 0.5) * Math.PI);
      g.paint(null, "#e23d4b", 5);
    });
  });
}

/** A newspaper held up, its top edge at (x, y). */
function paper(g, x, y, scale = 1) {
  if (scale <= 0) return;
  g.at(x, y, { scale }, () => {
    g.rr(-56, 0, 112, 126, 4, "#f6f1e6", INK, 4);
    g.rr(-46, 10, 92, 16, 0, "#2e2a33", null, 0);
    g.line(0, 32, 0, 118, "rgba(90,58,44,0.3)", 2.5);
    for (let i = 0; i < 5; i++) {
      g.line(-46, 42 + i * 16, -8, 42 + i * 16, "rgba(90,58,44,0.35)", 3);
      g.line(8, 42 + i * 16, 46, 42 + i * 16, "rgba(90,58,44,0.35)", 3);
    }
  });
}

// ------------------------------------------------------------------ the scenes

const WEATHER = [[0, "sun"], [2, "rain"], [3.4, "sun"], [4.4, "snow"], [5.4, "wind"], [6.4, "rain"]];

const weather = {
  id: "weather", beats: 12, label: "lWeather",
  draw(g, s) {
    const { b, T } = s;
    const k = WEATHER.findLastIndex(([at]) => b >= at);
    const [since, now] = WEATHER[k];
    shaken(g, WEATHER.slice(1).reduce((sum, [at]) => sum + jolt(b, at, 12, 0.5), 0) + jolt(b, 7, 12), Math.floor(s.t * 30), () => {
      terrace(g, now);
      if (now === "sun") sun(g, 110, 262, s.t);
      else for (const [x, y, r] of [[92, 346, 46], [410, 398, 36]]) g.puff(x, y, r, 0.9);
      // the local: out in all of it, the umbrella never opened
      brolly(g, 44, 904, -0.14);
      g.mochi(LOCAL, "idle", 146, 900, 220, { ...bob(b, 0, 0.03), wear: HAT });
      const blown = now === "wind" ? 1 : 0;
      const pose = now === "sun" ? (b < 2 ? "win" : "idle") : blown ? "down" : "hurt";
      g.mochi(HOST, pose, 400 - blown * 26 + (now === "snow" ? Math.sin(s.t * 60) * 3 : 0), 900, 220, { ...(now === "sun" ? bob(b, 0.5) : {}), rot: blown * (-0.36 + Math.sin(b * 9) * 0.06) });
      if (now === "rain") rain(g, s.t);
      if (now === "snow") snow(g, s.t);
      if (blown) gale(g, s.t);
      g.bubble(T.nice, 400, 672, { size: 28, scale: within(b, 0.3, 2) ? pop(b, 0.3, 0.3) : 0, max: 250, side: -0.4 });
      g.bubble(T.lovely, 146, 652, { size: 32, scale: within(b, 8.4, 10.2) ? pop(b, 8.4, 0.3) : 0, side: 0.4 });
      g.bubble(T.pouring, 400, 672, { size: 28, scale: pop(b, 10.2, 0.3), max: 250, side: -0.4 });
    });
    if (k > 0) g.flash(0.5 * (1 - seg(b, since, since + 0.3)));
    if (b < 7) {
      g.telop(T.skies[k], W / 2, 226, 84, { fill: now === "sun" ? "#ffe14d" : "#bfe6ff", scale: k ? slam(b, since, 0.35) : pop(b, 0.2, 0.4) });
      g.chip(T.am.replace("#", k), W / 2, 330, { size: 24, fill: "#fff3c4", align: "center", scale: pop(b, since + 0.15, 0.25) });
    } else g.telop(T.seasons, W / 2, 232, 54, { scale: slam(b, 7, 0.4) });
  },
};

const QUEUE = [170, 256, 342, 428, 514];

/** The front of the queue, where there is a sign, and another queue going over the hill. `k` is beats since the cut. */
function beyond(g, s, k) {
  const { T } = s;
  const c = g.c;
  g.sky(SKY.dusk[0], SKY.dusk[1], 520);
  c.beginPath();
  c.ellipse(270, 520, 480, 96, 0, Math.PI, 0);
  g.paint("#9ad183", INK, 4);
  c.fillStyle = "#9ad183";
  c.fillRect(0, 518, W, H - 518);
  for (let i = 17; i >= 0; i--) {
    const far = (i / 17) ** 0.7;
    g.mochi(LOCAL, "back-idle", 290 + Math.sin(i * 1.15) * lerp(150, 24, far), lerp(800, 452, far) - hop(k * 2, i * 0.21) * 4, lerp(128, 30, far), { wear: HAT });
  }
  g.line(84, 800, 84, 940, INK, 8);
  g.at(100, 760, { rot: -0.04, scale: pop(k, 0.2, 0.4) }, () => {
    g.rr(-92, -44, 184, 88, 10, "#ffe14d", INK, 5);
    g.text(T.nextQueue, 0, 2, 26, { max: 164 });
  });
  g.mochi(HOST, k < 1.8 ? "hurt" : "down", 446, 940, 196, { ...bob(k, 0, 0.03) });
  g.bubble(T.q6, 446, 736, { size: 28, scale: pop(k, 1.8, 0.3), max: 200, side: -0.5 });
  g.telop(T.q5, W / 2, 236, 54, { scale: slam(k, 0.3, 0.4) });
}

const queue = {
  id: "queue", beats: 16, label: "lQueue",
  draw(g, s) {
    const { b, T } = s;
    if (within(b, 8.5, 11.5)) {
      shaken(g, jolt(b, 8.8, 16), Math.floor(s.t * 30), () => beyond(g, s, b - 8.5));
      return;
    }
    const k = b - 11.5; // the host goes to have a look at the front
    const light = b < 5 ? "sun" : b < 6.75 ? "dusk" : b < 8.5 ? "night" : "dusk";
    const out = ease.inOut(seg(k, 0.2, 1.2)) - ease.inOut(seg(k, 3.4, 4.1));
    const cross = k >= 1.2 && k < 3.6;
    shaken(g, jolt(b, 3.6, 14) + jolt(k, 2.8, 16), Math.floor(s.t * 30), () => {
      terrace(g, light, { box: false });
      if (within(b, 5, 8.5)) clock(g, W / 2, 290, 66, 9 + (b - 5) * 1.2);
      QUEUE.forEach((x, i) => {
        const step = within(b, 5, 8.5) ? hop(b * 2, i * 0.2) * 6 : 0;
        g.mochi(LOCAL, "idle", x + (cross ? Math.sin(s.t * 70 + i) * 2.5 : 0), 890 - step, 168, { ...(cross ? {} : bob(b, i * 0.25, 0.03)), wear: i === 2 ? GENT : HAT });
        vexed(g, x + 40, 706, cross ? pop(k, 1.3 + i * 0.15, 0.25) : 0);
        if (within(k, 2 + i * 0.15, 3.6)) g.chip("tut.", x - 10, 646 - (i % 2) * 46, { size: 22, align: "center", scale: pop(k, 2 + i * 0.15, 0.2) });
      });
      const hx = lerp(70, 300, out);
      const hy = 900 + out * 44;
      g.mochi(HOST, b < 3.6 ? "idle" : k < 0 ? "win" : k < 1.2 ? "idle" : "hurt", hx, hy, 180, { ...bob(b, 0.5) });
      if (cross) sweat(g, hx, hy - 190, b, 0.8);
      g.bubble(T.q2, 76, 706, { size: 26, scale: within(b, 1, 2.4) ? pop(b, 1, 0.3) : 0, max: 220, side: 0.6 });
      g.bubble(T.q3, 170, 690, { size: 26, scale: within(b, 2.4, 4.8) ? pop(b, 2.4, 0.3) : 0, max: 280, side: 0.2 });
      g.bubble(T.peek, hx, hy - 196, { size: 26, scale: within(k, 0.1, 1.3) ? pop(k, 0.1, 0.3) : 0, max: 250, side: 0.3 });
      g.bubble("Sorry!!", hx, hy - 196, { size: 34, scale: k >= 3.4 ? pop(k, 3.4, 0.25) : 0, side: 0.4 });
    });
    if (b < 3.6) g.telop(T.q1, W / 2, 214, 46, { fill: "#fff", scale: pop(b, 0.2) });
    else if (b < 5) g.telop(T.q4, W / 2, 226, 60, { scale: slam(b, 3.6, 0.4) });
    else if (b < 8.5) g.chip(T.later[b < 6.75 ? 0 : 1], W / 2, 396, { size: 28, fill: "#fff3c4", align: "center", scale: pop(b, b < 6.75 ? 5 : 6.75, 0.25) });
    if (within(k, 1.2, 2.8)) g.chip(T.jump, W / 2, 236, { size: 24, fill: "#ffe14d", align: "center", scale: pop(k, 1.2, 0.25) });
    if (k >= 2.8) g.telop(T.rage, W / 2, 232, 52, { scale: slam(k, 2.8, 0.4) });
  },
};

const SAID = [4.2, 5, 5.6, 6.1, 6.6, 7, 7.4, 7.7, 8, 8.3, 8.6, 8.9]; // "Sorry!" "Sorry!", faster and faster

const sorry = {
  id: "sorry", beats: 14, label: "lSorry",
  draw(g, s) {
    const { b, T } = s;
    const said = SAID.filter((at) => b >= at).length;
    const nod = (who) => SAID.reduce((sum, at, i) => sum + (i % 2 === who && b >= at ? 1 - seg(b, at, at + 0.4) : 0), 0);
    const toPost = (ease.out(seg(b, 10.1, 10.4)) - ease.inOut(seg(b, 11.4, 11.8))) * 0.34;
    shaken(g, jolt(b, 1.5, 18) + jolt(b, 9.9, 14), Math.floor(s.t * 30), () => {
      terrace(g, "sun", { box: false });
      lampPost(g, 500);
      const hx = b < 1.5 ? lerp(-70, 214, seg(b, 0, 1.5)) : lerp(170, 190, seg(b, 1.5, 2.2));
      const lx = lerp(340, 428, ease.in(seg(b, 9.3, 9.9))) + (within(b, 1.5, 2.2) ? 16 * (1 - seg(b, 1.5, 2.2)) : 0);
      g.mochi(HOST, b < 1.5 ? "win" : b < 3.3 ? "hurt" : b < 9.9 ? "idle" : "hurt", hx, 900 - (b < 1.5 ? hop(b * 2) * 10 : 0), 220, { rot: nod(0) * 0.4 });
      g.mochi(LOCAL, within(b, 1.5, 2) || within(b, 9.9, 10.1) ? "hurt" : "idle", lx, 900, 220, { rot: -nod(1) * 0.4 + toPost, wear: HAT });
      slapMark(g, 276, 780, seg(b, 1.5, 2.1));
      slapMark(g, 478, 760, seg(b, 9.9, 10.5));
      g.bubble("Sorry!", 340, 664, { size: 38, scale: within(b, 1.7, 3.2) ? pop(b, 1.7, 0.25) : 0, side: -0.2 });
      g.bubble(T.s3, 190, 672, { size: 26, scale: within(b, 3.3, 4.2) ? pop(b, 3.3, 0.25) : 0, max: 250, side: 0.2 });
      SAID.forEach((at, i) => {
        if (within(b, at, at + 0.55)) g.chip("Sorry!", i % 2 ? 360 : 170, 626 - (i % 3) * 42, { size: 26, align: "center", fill: i % 2 ? "#fff" : "#fff3c4", scale: pop(b, at, 0.15) });
      });
      g.bubble("Oh! Sorry!", 420, 652, { size: 32, scale: within(b, 10.2, 12.1) ? pop(b, 10.2, 0.25) : 0, side: -0.5 });
      g.bubble(T.s5, 190, 680, { size: 28, scale: pop(b, 12.2, 0.3), max: 240, side: 0.2 });
    });
    if (within(b, 1.5, 2.5)) g.flash(0.6 * (1 - seg(b, 1.5, 1.8)));
    if (within(b, 2.5, 4.2)) g.telop(T.s2, W / 2, 236, 50, { scale: slam(b, 2.5, 0.4) });
    else if (within(b, 4.2, 10.4)) g.telop(`Sorry ×${said + 1 + (b >= 10.2 ? 1 : 0)}`, W / 2, 232, 70, { scale: 1 + 0.25 * (1 - seg(b, SAID[said - 1], SAID[said - 1] + 0.3)) });
    else if (b >= 10.4) g.telop(T.s4, W / 2, 236, 54, { scale: slam(b, 10.4, 0.4) });
  },
};

const WOES = [0, 2, 4];
const POURED = [1.1, 3.1, 5.1, 8]; // when each cup of tea sets off

/** The only thing they fight about: milk first, or tea first. `k` is beats since the cut. */
function teaWar(g, s, k) {
  const { T } = s;
  const c = g.c;
  const glare = ease.out(seg(k, 5.6, 5.9));
  const mad = k >= 2 && k < 5.6;
  c.fillStyle = "#ffd9d0";
  c.fillRect(0, 0, W / 2, H);
  c.fillStyle = "#cfe6f5";
  c.fillRect(W / 2, 0, W / 2, H);
  g.path(Array.from({ length: 13 }, (_, i) => [W / 2 + (i % 2 ? 16 : -16), i * 80]), false);
  g.paint(null, INK, 5);
  c.fillStyle = "rgba(90,58,44,0.12)";
  c.fillRect(0, 880, W, H - 880);
  // a jug of milk on one side, the teapot on the other
  g.rr(22, 806, 50, 74, 10, "#fffdf6", INK, 4);
  g.path([[22, 812], [8, 800], [26, 800]]);
  g.paint("#fffdf6", INK, 4);
  g.oval(488, 846, 38, 32, "#7cb7ff", INK, 4);
  g.path([[520, 846], [540, 818], [534, 850]]);
  g.paint("#7cb7ff", INK, 4);
  g.oval(488, 812, 10, 7, "#fffdf6", INK, 3.5);
  [-1, 1].forEach((side, i) => {
    const x = W / 2 + side * lerp(150, 126, glare) + (mad ? Math.sin(s.t * 60 + i * 2) * 3 : 0);
    g.mochi(LOCAL, "idle", x, 890, 236, { rot: -side * glare * 0.12, wear: i ? GENT : HAT, ...(mad || glare ? {} : bob(k, i * 0.5)) });
    vexed(g, x + side * 64, 640, mad ? pop(k, 2 + i * 0.3, 0.25) : 0);
    if (k >= 5.7 + i * 0.15) g.chip(T.gasp, W / 2 + side * 150, 560, { size: 30, align: "center", scale: pop(k, 5.7 + i * 0.15, 0.2) });
  });
  g.burst(W / 2, 430, 60, { scale: pop(k, 0.2, 0.4), fill: "#ffe14d", rot: Math.sin(k * 3) * 0.06 });
  g.telop("VS", W / 2, 432, 48, { fill: "#fff", scale: pop(k, 0.2, 0.4) });
  g.mochi(HOST, k < 5.6 ? "idle" : "hurt", W / 2, 952, 180, { ...bob(k, 0.5) });
  teacup(g, 352, 946, 0.9, { steam: s.t });
  if (k >= 5.6) sweat(g, W / 2, 762, k, 0.8);
  g.bubble(T.milkFirst, 120, 606, { size: 30, scale: within(k, 0.4, 4.5) ? pop(k, 0.4, 0.3) : 0, max: 220, side: 0.3 });
  g.bubble(T.teaFirst, 420, 606, { size: 30, scale: within(k, 1.2, 4.5) ? pop(k, 1.2, 0.3) : 0, max: 220, side: -0.3 });
  g.bubble(T.either, W / 2, 766, { size: 28, scale: within(k, 4.6, 5.7) ? pop(k, 4.6, 0.3) : 0, max: 250 });
  if (within(k, 2.6, 5.6)) g.telop(T.fight, W / 2, 232, 56, { scale: slam(k, 2.6, 0.4) });
}

const tea = {
  id: "tea", beats: 16, label: "lTea",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    if (b >= 9) {
      shaken(g, jolt(b, 9, 16) + jolt(b, 11.6, 14) + jolt(b, 14.6, 20), Math.floor(s.t * 30), () => teaWar(g, s, b - 9));
      return;
    }
    const fire = b >= 6;
    shaken(g, jolt(b, 6, 18) + jolt(b, 7.8, 14), Math.floor(s.t * 30), () => {
      room(g, { wall: "#e9dcc3", floor: "#b98a5e", floorY: 800 });
      c.fillStyle = "rgba(201,120,90,0.12)";
      for (let x = 14; x < W; x += 60) c.fillRect(x, 0, 28, 798);
      g.rr(196, 330, 148, 190, 8, fire ? "#ff8a3b" : "#bfe3ff", INK, 5);
      g.line(270, 330, 270, 520, INK, 4);
      g.line(196, 425, 344, 425, INK, 4);
      if (fire) for (let i = 0; i < 9; i++) flame(g, 30 + i * 60, 804, 130 + rnd(i) * 150 + Math.sin(s.t * 14 + i * 2) * 26);
      g.mochi(LOCAL, "idle", 130, 900, 230, { ...bob(b, 0, 0.03), wear: HAT });
      g.mochi(HOST, fire ? "hurt" : frac(b / 2) < 0.45 ? "down" : "idle", 392, 900 - (fire ? hop(b * 2) * 26 : 0), 210, {});
      // every answer is a cup of tea, and they pile up
      POURED.forEach((at, i) => {
        const p = seg(b, at, at + 0.4);
        if (p <= 0) return;
        teacup(g, lerp(196, 496, ease.inOut(p)), lerp(770, 904 - i * 52, p) - Math.sin(p * Math.PI) * 130, 1, { steam: p >= 1 && (i === 3 || b < POURED[i + 1] + 0.4) ? s.t : -1 });
      });
      WOES.forEach((at, i) => {
        g.bubble(T.woes[i], 392, 680, { size: 28, scale: within(b, at + 0.1, at + 1.4) ? pop(b, at + 0.1, 0.25) : 0, max: 250, side: -0.4 });
        g.bubble(["Tea?", "Tea.", "Tea!"][i], 130, 656, { size: 40, scale: within(b, at + 0.8, at + 1.9) ? pop(b, at + 0.8, 0.25) : 0, side: 0.3 });
      });
      g.bubble(T.kettle, 130, 656, { size: 28, scale: within(b, 7, 9) ? pop(b, 7, 0.3) : 0, max: 240, side: 0.3 });
      if (fire) g.flash(0.16 + 0.05 * Math.sin(s.t * 20), "#ff8a3b");
    });
    if (within(b, 6, 7.8)) g.telop(T.fire, W / 2, 226, 60, { fill: "#ff6b6b", scale: slam(b, 6, 0.4) });
    if (b >= 7.8) g.telop(T.always, W / 2, 226, 52, { scale: slam(b, 7.8, 0.4) });
  },
};

const ROWS = [4.8, 6.3, 7.8, 9.3];

const mild = {
  id: "mild", beats: 12, label: "lMild",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    if (b < 4) {
      shaken(g, 4 + jolt(b, 2.4, 12), Math.floor(s.t * 30), () => {
        terrace(g, "wind", { box: false });
        lampPost(g, 486);
        // what the wind has picked up: hats, and a sheep or two
        for (let i = 0; i < 4; i++) {
          const x = W + 120 - ((rnd(i + 70) * (W + 300) + s.t * 700 * (0.8 + rnd(i + 80))) % (W + 300));
          const y = 330 + i * 70 + Math.sin(s.t * 5 + i) * 22;
          if (i % 2) {
            g.puff(x, y, 34);
            g.oval(x - 36, y - 2, 13, 11, "#2e2a33", INK, 3);
          } else g.at(x, y, { rot: s.t * 5 + i }, () => {
            c.beginPath();
            c.ellipse(0, 0, 24, 22, 0, Math.PI, 0);
            c.closePath();
            g.paint("#2e2a33", INK, 3.5);
            g.rr(-34, -3, 68, 9, 4, "#2e2a33", INK, 3.5);
          });
        }
        g.mochi(HOST, "hurt", 480, 520, 190, { rot: -Math.PI / 2 + Math.sin(b * 11) * 0.12 });
        g.mochi(LOCAL, "idle", 150, 900, 230, { wear: HAT });
        gale(g, s.t);
        g.bubble(T.breezy, 140, 672, { size: 28, scale: within(b, 1.2, 4) ? pop(b, 1.2, 0.3) : 0, max: 230, side: 0.1 });
      });
      if (b < 2.4) g.chip(T.wind, W / 2, 232, { size: 28, fill: "#fff3c4", align: "center", scale: pop(b, 0.2, 0.3) });
      else g.telop(T.under, W / 2, 232, 50, { scale: slam(b, 2.4, 0.4) });
      return;
    }
    shaken(g, ROWS.reduce((sum, at) => sum + jolt(b, at + 0.6, 8, 0.4), 0), Math.floor(s.t * 30), () => {
      g.fill("#fff6e6");
      g.dots("rgba(255,170,120,0.2)", 44, 6, 0);
      ROWS.forEach((at, i) => {
        const again = i === 2 && b >= 11.2 ? 1 + 0.12 * (1 - seg(b, 11.2, 11.6)) : 1;
        g.at(W / 2, 318 + i * 88, { scale: pop(b, at, 0.3) * again }, () => {
          g.rr(-244, -34, 216, 68, 34, "#fff", INK, 4);
          g.text(T.says[i], -136, 2, 25, { max: 190 });
          g.text("→", 0, 2, 30);
          if (b >= at + 0.6) g.at(134, 0, { scale: slam(b, at + 0.6, 0.3) }, () => {
            g.rr(-110, -34, 220, 68, 12, "#ffe14d", INK, 4);
            g.text(T.means[i], 0, 2, 26, { fill: "#e23d4b", max: 198 });
          });
        });
      });
      g.mochi(LOCAL, "idle", 104, 944, 200, { ...bob(b, 0, 0.03), wear: GENT });
      g.mochi(HOST, b < 7.8 ? "idle" : "hurt", 436, 944, 190, { ...bob(b, 0.5) });
      g.bubble(T.opposite, 436, 750, { size: 27, scale: pop(b, 10.5, 0.3), max: 230, side: -0.5 });
      g.bubble(SAYS[2], 104, 716, { size: 26, scale: pop(b, 11.2, 0.25), side: 0.4 });
    });
    g.telop(T.dict, W / 2, 214, 46, { fill: "#fff", scale: pop(b, 4.1, 0.4) });
  },
};

const guard = {
  id: "guard", beats: 14, label: "lGuard",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const trying = b >= 2 && b < 8 ? Math.floor((b - 2) / 2) : -1;
    const sip = within(b, 9.7, 10.2);
    const gone = b >= 9.7;
    const away = within(b, 9.3, 10.4);
    shaken(g, jolt(b, 10.4, 18), Math.floor(s.t * 30), () => {
      // the palace, and its railings
      g.sky("#8fd0ff", "#e9f7ff", 640);
      g.rr(-10, 300, W + 20, 420, 0, "#efe6cf", INK, 4);
      for (let i = 0; i < 5; i++) g.rr(24 + i * 108, 350, 60, 110, 30, "#9fb6c9", INK, 3.5);
      g.rr(-10, 286, W + 20, 26, 0, "#d9cdb0", INK, 4);
      for (let x = 12; x < W; x += 36) {
        g.line(x, 560, x, 720, "#2e2a33", 6);
        g.path([[x - 7, 560], [x, 540], [x + 7, 560]]);
        g.paint("#f2b632", INK, 2.5);
      }
      g.line(0, 600, W, 600, "#2e2a33", 6);
      c.fillStyle = "#d9cdbd";
      c.fillRect(0, 720, W, H - 720);
      g.line(0, 720, W, 720, INK, 4);
      // the sentry box, and the guard in front of it
      g.rr(290, 440, 184, 460, 8, "#2e2a33", INK, 5);
      g.rr(308, 470, 148, 430, 6, "#9aa5b3", null, 0);
      g.path([[278, 444], [382, 366], [486, 444]]);
      g.paint("#2e2a33", INK, 5);
      g.mochi(LOCAL, "idle", 382, 892, 226, { rot: sip ? -0.14 : 0, wear: GUARD });

      let hx = 140;
      let hy = 900;
      let pose = away ? "back-idle" : b >= 10.4 ? "hurt" : "idle";
      let how = away ? {} : bob(b, 0.5);
      if (trying === 0) [hx, pose, how] = [232, "attack", { sx: 1 + 0.28 * Math.sin(b * 14), sy: 1 - 0.2 * Math.sin(b * 14), rot: 0.12 * Math.sin(b * 9) }];
      if (trying === 1) [hx, pose, how] = [206, "win", bob(b * 2)];
      if (trying === 2) [hx, hy, pose, how] = [190, 900 - hop(b * 2) * 70, "win", { rot: Math.sin(b * Math.PI * 2) * 0.5 }];
      g.mochi(HOST, pose, hx, hy, 210, how);
      if (trying === 1) g.at(300 + Math.sin(b * 16) * 12, 800, { rot: 0.9 + Math.sin(b * 16) * 0.3 }, () => {
        g.line(0, 0, 0, -70, INK, 3);
        c.beginPath();
        c.ellipse(0, -84, 14, 40, 0, 0, Math.PI * 2);
        g.paint("#fff", INK, 3.5);
      });
      if (trying === 2) for (let i = 0; i < 6; i++) g.star(50 + rnd(i) * 220, 500 + rnd(i + 7) * 220, 16, ["#ffd23f", "#ff9bb0", "#7cb7ff"][i % 3], { rot: b * 3 + i, scale: 0.6 + 0.4 * hop(b * 2, i * 0.3) });
      if (trying >= 0) {
        g.chip(T.tries[trying], 150, 626, { size: 26, fill: "#fff3c4", align: "center", scale: pop(b, 2 + trying * 2, 0.25) });
        const at = 3.3 + trying * 2;
        g.burst(150, 440, 70, { scale: pop(b, at, 0.25), rot: -0.15, fill: "#7a8799" });
        g.telop(T.fail, 150, 440, 34, { fill: "#fff", scale: pop(b, at, 0.25), rot: -0.15, max: 112 });
      }
      // the tea
      if (sip) teacup(g, 322, 752, 1.1, { rot: 0.9 });
      else if (b >= 8.2) teacup(g, 272, 898, 1.2 * pop(b, 8.2, 0.3), { full: !gone, steam: s.t });
      if (away) g.text("♪", 200 + Math.sin(b * 6) * 8, 650 - frac(b * 1.2) * 40, 40, { fill: "#fff" });
      g.bubble(T.leave, 140, 690, { size: 26, scale: within(b, 8.3, 9.3) ? pop(b, 8.3, 0.25) : 0, max: 250, side: 0.2 });
      g.bubble(T.saw, 140, 690, { size: 28, scale: pop(b, 11.8, 0.3), max: 230, side: 0.2 });
      g.bubble("…Lovely.", 396, 512, { size: 28, scale: pop(b, 12.9, 0.3), side: -0.5 });
    });
    if (b < 2) g.telop(T.g1, W / 2, 222, 46, { fill: "#fff", scale: pop(b, 0.2) });
    if (b >= 10.4) g.telop(T.g3, W / 2, 226, 58, { scale: slam(b, 10.4, 0.4) });
  },
};

/** What comes over the bar: fat chips, a packet of crisps, beans on toast, and something in a mug. */
function fries(g, x, y) {
  g.oval(x, y, 60, 12, "#fffdf6", INK, 4);
  for (let i = 0; i < 9; i++) g.at(x - 36 + i * 9, y - 8, { rot: (rnd(i + 3) - 0.5) * 1.2 }, () => g.rr(-8, -54, 16, 58, 5, "#ffd23f", "#b9812a", 3));
}
function crisps(g, x, y) {
  g.at(x, y, { rot: 0.06 }, () => {
    g.rr(-42, -116, 84, 116, 8, "#4fae6a", INK, 4);
    g.rr(-42, -116, 84, 14, 3, "#3d8f55", INK, 3);
    g.text("CRISPS", 0, -66, 18, { fill: "#fff", max: 72 });
    g.oval(0, -32, 17, 10, "#ffd98a", INK, 2.5);
  });
}
function beansOnToast(g, x, y) {
  g.oval(x, y, 54, 11, "#fffdf6", INK, 4);
  g.rr(x - 36, y - 28, 72, 24, 6, "#e0a85a", "#b9812a", 3.5);
  for (let i = 0; i < 8; i++) g.oval(x - 26 + i * 7.5, y - 32 - (i % 2) * 7, 7, 5, "#e8703a", "#a8482a", 2);
}
function mug(g, x, y) {
  g.c.beginPath();
  g.c.arc(x + 26, y - 40, 15, -Math.PI / 2, Math.PI / 2);
  g.paint(null, INK, 5);
  g.rr(x - 26, y - 80, 52, 80, 8, "#f2b632", INK, 4);
  g.rr(x - 31, y - 92, 62, 24, 12, "#fffdf6", INK, 4);
}

const CHEERS = [9.7, 10.7, 11.7];
const MEALS = [5.5, 6.3, 7.1];

const pub = {
  id: "pub", beats: 14, label: "lPub",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const part = b < 5.5 ? 0 : b < 9.5 ? 1 : 2;
    const drop = (at) => lerp(-760, 0, ease.in(seg(b, at - 0.3, at)));
    const raise = CHEERS.reduce((sum, at) => sum + lunge(b, at + 0.1), 0);
    shaken(g, jolt(b, 1.5, 12) + jolt(b, 4, 12) + MEALS.reduce((sum, at) => sum + jolt(b, at, 8, 0.4), 0) + jolt(b, 7.9, 14) + jolt(b, 12.7, 14), Math.floor(s.t * 30), () => {
      g.fill("#6b4636");
      for (let i = 0; i < 6; i++) g.rr(10 + i * 90, 150, 76, 560, 6, "#7a513e", "rgba(58,36,28,0.5)", 3);
      g.rr(250, 392, 300, 12, 0, "#3a2a22", INK, 3.5);
      for (let i = 0; i < 6; i++) {
        const fill = ["#7cc58f", "#e0a85a", "#8fd3ff"][i % 3];
        g.rr(276 + i * 44 - 11, 342, 22, 50, 6, fill, INK, 3);
        g.rr(276 + i * 44 - 5, 324, 10, 20, 3, fill, INK, 3);
      }
      g.oval(96, 420, 54, 54, "#2e2a33", INK, 4);
      g.oval(96, 420, 38, 38, "#fffdf6", INK, 3);
      g.oval(96, 420, 22, 22, "#4fae6a", INK, 3);
      g.oval(96, 420, 7, 7, "#e23d4b", INK, 2.5);
      g.mochi(LOCAL, part === 2 ? "win" : "idle", 130, 770 - raise * 16, 230, { ...bob(b, 0, 0.04), wear: HAT });
      // the bar
      g.rr(-10, 716, W + 20, 280, 0, "#8a5a3c", INK, 5);
      g.rr(-10, 700, W + 20, 30, 6, "#b9855a", INK, 4);
      for (let i = 0; i < 4; i++) g.rr(20 + i * 132, 760, 104, 170, 8, null, "rgba(58,36,28,0.35)", 3);
      if (part === 0) {
        if (b >= 1.2) fries(g, 236, 700 + drop(1.5));
        if (b >= 3.7) crisps(g, 396, 700 + drop(4));
      }
      if (part === 1) MEALS.forEach((at, i) => {
        if (b < at - 0.3) return;
        beansOnToast(g, 262 + i * 112, 700 + drop(at));
        g.chip(T.meals[i], 262 + i * 112, 628 - (i % 2) * 42, { size: 21, align: "center", fill: "#fff3c4", scale: pop(b, at, 0.25) });
      });
      if (part === 2) mug(g, 236, 700 - raise * 90);
      g.mochi(HOST, part === 0 ? (b < 1.5 ? "win" : "idle") : part === 1 ? "hurt" : b < 12.7 ? "idle" : "down", 430, 956, 210, { ...bob(b, 0.5) });
      g.bubble(T.orderChips, 430, 756, { size: 28, scale: within(b, 0.3, 1.4) ? pop(b, 0.3, 0.3) : 0, max: 250, side: -0.5 });
      g.bubble(T.thenCrisps, 430, 756, { size: 27, scale: within(b, 2.9, 3.8) ? pop(b, 2.9, 0.3) : 0, max: 200, side: -0.6 });
      CHEERS.forEach((at) => g.bubble("Cheers!", 130, 536, { size: 34, scale: within(b, at, at + 0.8) ? pop(b, at, 0.2) : 0, side: 0.3 }));
      g.bubble(T.cheersQ, 430, 756, { size: 30, scale: pop(b, 13.3, 0.3), side: -0.5 });
    });
    if (within(b, 1.5, 3.4)) g.telop(T.chips, W / 2, 232, 50, { scale: slam(b, 1.5, 0.4) });
    if (within(b, 4, 5.5)) g.telop(T.crisps, W / 2, 232, 54, { scale: slam(b, 4, 0.4) });
    if (within(b, 7.9, 9.5)) g.telop(T.beans, W / 2, 236, 54, { scale: slam(b, 7.9, 0.4) });
    if (part === 2) {
      CHEERS.forEach((at, i) => g.chip(`Cheers! ＝ ${T.cheersMeans[i]}`, W / 2, 194 + i * 52, { size: 24, align: "center", fill: "#fff3c4", scale: pop(b, at + 0.3, 0.25) }));
      if (b >= 12.7) g.telop(T.allCheers, W / 2, 430, 62, { scale: slam(b, 12.7, 0.4) });
    }
  },
};

const SEATS = [80, 200, 340, 460];

/** The platform: a train, and between it and you, the gap. */
function platform(g, s) {
  const { b, T } = s;
  const c = g.c;
  g.fill("#efe7d6");
  for (let y = 150; y < 770; y += 46) g.line(0, y, W, y, "rgba(90,58,44,0.1)", 2.5);
  g.rr(40, 372, 250, 76, 10, "#2b3f6e", INK, 5);
  g.text("MIND THE GAP", 165, 412, 28, { fill: "#fff", max: 226 });
  // the train, its doors open
  g.rr(356, 310, 260, 470, 26, "#e23d4b", INK, 5);
  g.rr(356, 310, 260, 60, 26, "#fffdf6", INK, 5);
  g.rr(392, 410, 160, 362, 10, "#ffe9c9", INK, 5);
  c.fillStyle = "#3a2a22";
  c.fillRect(356, 772, W - 356, H - 772);
  // the gap
  c.fillStyle = "#1d2233";
  c.fillRect(214, 770, 142, H - 770);
  g.line(214, 770, 214, H, INK, 5);
  g.line(356, 770, 356, H, INK, 5);
  for (let i = 0; i < 4; i++) g.line(226 + i * 12, 806 + i * 40, 344 - i * 12, 806 + i * 40, "rgba(255,255,255,0.14)", 3);
  const fall = frac(b / 2.4);
  if (b >= 1.2) g.text(T.echo, 285, 800 + fall * 130, 18 - fall * 6, { fill: `rgba(255,255,255,${(0.9 * (1 - fall)).toFixed(2)})`, max: 130 });
  // the platform
  c.fillStyle = "#cfc8bd";
  c.fillRect(0, 770, 214, H - 770);
  g.line(0, 770, 214, 770, INK, 5);
  c.fillStyle = "#ffd23f";
  c.fillRect(150, 772, 62, 14);
  // one of the locals just steps over
  const leap = seg(b, 2.4, 3.3);
  g.mochi(LOCAL, "idle", leap > 0 ? lerp(60, 470, ease.inOut(leap)) : lerp(-90, 60, seg(b, 1.6, 2.4)), 770 - Math.sin(leap * Math.PI) * 250, 170, { wear: HAT });
  g.mochi(HOST, "hurt", 132, 772, 180, { rot: Math.sin(b * 12) * 0.03 });
  sweat(g, 132, 580, b, 0.8);
  g.telop(T.gap, W / 2, 226, 58, { scale: slam(b, 1.2, 0.4) });
}

/** Inside: everybody behind a newspaper. `k` is beats since the doors closed. */
function carriage(g, s, k) {
  const { T } = s;
  const c = g.c;
  const lowered = ease.out(seg(k, 2.5, 2.7)) - ease.inOut(seg(k, 5.3, 5.6)); // the papers come down, and go back up
  const shock = within(k, 2.5, 3.4);
  g.fill("#e3e9ef");
  for (let i = 0; i < 3; i++) {
    g.rr(30 + i * 170, 330, 140, 160, 18, "#1d2233", INK, 5);
    c.save();
    c.beginPath();
    c.roundRect(32 + i * 170, 332, 136, 156, 16);
    c.clip();
    for (let j = 0; j < 3; j++) g.rr(((s.t * 900 + j * 300) % 900) - 120, 380 + j * 34, 80, 8, 4, "#ffe9a8", null, 0);
    c.restore();
  }
  g.line(0, 284, W, 284, "#ffd23f", 8);
  for (let i = 0; i < 6; i++) {
    const sway = Math.sin(s.t * 3 + i) * 5;
    g.line(45 + i * 90, 284, 45 + i * 90 + sway, 312, INK, 4);
    g.oval(45 + i * 90 + sway, 322, 11, 11, null, INK, 4);
  }
  g.rr(-10, 560, W + 20, 160, 14, "#9db8e6", INK, 5);
  for (let i = 0; i < 12; i++) g.oval(24 + i * 46, 600 + (i % 2) * 40, 6, 6, "#ffd23f", null, 0);
  c.fillStyle = "#9aa5b3";
  c.fillRect(0, 830, W, H - 830);
  g.rr(-10, 700, W + 20, 132, 14, "#3c5a9a", INK, 5);
  SEATS.forEach((x, i) => {
    g.mochi(LOCAL, lowered > 0.5 ? "hurt" : "idle", x + (shock ? Math.sin(s.t * 80 + i) * 3 : 0), 800, 170, { wear: i === 1 ? GENT : HAT });
    paper(g, x, lerp(626, 716, lowered));
    if (shock && k >= 2.7) g.chip("!?", x, 566, { size: 26, align: "center", fill: "#ffe14d", scale: pop(k, 2.7 + i * 0.08, 0.2) });
    if (within(k, 5.8 + i * 0.25, 7.8)) g.chip("tut.", x, 580 - (i % 2) * 42, { size: 22, align: "center", scale: pop(k, 5.8 + i * 0.25, 0.2) });
  });
  g.mochi(HOST, k < 2 ? "idle" : k < 2.6 ? "win" : "hurt", 270, 956, 176, { ...bob(k, 0.5, k < 2.6 ? 0.06 : 0.02) });
  if (within(k, 2.6, 7)) sweat(g, 270, 770, k, 0.7);
  paper(g, 270, 868, 1.3 * pop(k, 7, 0.3));
  if (within(k, 0.3, 2)) g.telop(T.silent, W / 2, 224, 46, { fill: "#fff", scale: pop(k, 0.3, 0.4) });
  if (within(k, 2, 3.4)) g.telop("HELLO!!", W / 2, 226, 100, { scale: slam(k, 2, 0.3) });
  if (within(k, 3.4, 5.6)) g.telop(T.noTalk, W / 2, 232, 54, { scale: slam(k, 3.4, 0.4) });
  g.chip(T.learned, W / 2, 232, { size: 28, fill: "#ffe14d", align: "center", scale: pop(k, 7.2, 0.3) });
}

const tube = {
  id: "tube", beats: 12, label: "lTube",
  draw(g, s) {
    const { b } = s;
    if (b < 4) shaken(g, jolt(b, 1.2, 16), Math.floor(s.t * 30), () => platform(g, s));
    else shaken(g, 1.5 + jolt(b, 6, 18) + jolt(b, 6.6, 12) + jolt(b, 7.4, 14), Math.floor(s.t * 30), () => carriage(g, s, b - 4));
  },
};

const hotel = {
  id: "hotel", beats: 10, label: "lHotel",
  draw(g, s) {
    const { b, T } = s;
    const rings = within(b, 3, 3.5);
    const turned = b >= 5.6;
    shaken(g, jolt(b, 5.6, 20), Math.floor(s.t * 30), () => {
      hotelRoom(g);
      g.mochi(HOST, b < 3 ? "down" : "idle", b >= 3 ? 196 : 270, 1010, 430, { sy: 1 + Math.sin(b * Math.PI * 0.5) * 0.015, rot: b < 3 ? 0.06 : 0, wear: turned ? GENT : null });
      if (turned) teacup(g, 340, 904, 1.5, { steam: s.t });
      if (b >= 6.6) rain(g, s.t, { count: 16, left: 40, right: 350, top: 150, bottom: 900 }); // the ceiling leaks; he has not noticed
      rec(g, s);
      phone(g, 404, 500, { scale: pop(b, 3, 0.4), rot: rings ? Math.sin(b * 60) * 0.12 : 0.06, name: T.mammaName, screen: "#ffd9d0" }, () => {
        g.mochi(HOST, b >= 7.4 ? "hurt" : "idle", 0, 150, 230, { ...bob(b) });
      });
      g.bubble(T.mamma, 404, 322, { size: 30, scale: within(b, 3.6, 5.6) ? pop(b, 3.6, 0.3) : 0, max: 250, side: -0.3 });
      g.bubble(T.raining, 404, 322, { size: 28, scale: pop(b, 7.4, 0.3), max: 250, side: -0.3 });
      g.bubble(T.lovely, 190, 534, { size: 30, scale: pop(b, 8.4, 0.3), side: -0.3 });
    });
    if (b < 3) {
      const shown = [...T.h1].slice(0, Math.floor(b * 26)).join("");
      g.telop(shown.padEnd(1, " "), W / 2, 252, g.fit(T.h1.split("\n"), 40, W - 70), { fill: "#fff", max: W * 2 });
    }
    if (turned) {
      g.flash(0.8 * (1 - seg(b, 5.6, 6)));
      if (b < 7.3) {
        g.telop(T.notBad, W / 2, 216, 84, { scale: slam(b, 5.6, 0.4), rot: -0.04 });
        g.chip(T.notBadMeans, 150, 300, { size: 24, fill: "#fff3c4", align: "center", scale: pop(b, 6.1, 0.3) });
      }
      g.chip(T.changed, 150, 350, { size: 24, fill: "#ffe14d", align: "center", scale: pop(b, 8.9, 0.3) });
    }
  },
};

const LINE = [9.2, 9.6, 10, 10.4]; // a queue forms behind them

const ochi = {
  id: "ochi", beats: 12,
  draw(g, s) {
    const { b, T } = s;
    const hit = lunge(b, 1.5);
    const bowed = (ease.out(seg(b, 7, 7.4)) - ease.inOut(seg(b, 8, 8.4))) * 40;
    const apart = (bowed / 40) * 74; // a step back to bow: the hats need the room
    const off = ease.inOut(seg(b, 8.4, 9)); // and both make for the same way out
    shaken(g, jolt(b, 1.5, 22) + jolt(b, 10.6, 16), Math.floor(s.t * 30), () => {
      manzaiStage(g, s, { curtain: "#2f6b4f" });
      LINE.forEach((at, i) => {
        if (b < at) return;
        const x = lerp(-100, 236 - i * 72, ease.out(seg(b, at, at + 0.4)));
        g.mochi(LOCAL, "idle", x, 812, 150, { ...bob(b, i * 0.25, 0.03), wear: i === 1 ? GENT : HAT });
        if (b >= 11.1 + i * 0.15) g.chip("tut.", x, 634 - (i % 2) * 42, { size: 21, align: "center", scale: pop(b, 11.1 + i * 0.15, 0.2) });
      });
      g.mochi(HOST, b < 2.4 || within(b, 3, 4.4) ? "attack" : b >= 10.6 ? "hurt" : "idle", 150 + hit * 110 - apart + off * 190, 812, 220, { ...bob(b), rot: (bowed * Math.PI) / 180 + hit * 0.25, wear: HAT });
      g.mochi(LOCAL, within(b, 1.5, 2.8) ? "hurt" : "idle", 392 + hit * 30 + apart + off * 70, 812, 226, { ...bob(b, 0.5), rot: (-bowed * Math.PI) / 180 + hit * 0.3, wear: GENT });
      slapMark(g, 318, 660, seg(b, 1.5, 2.2));
      g.bubble("Sorry!", 392, 566, { size: 36, scale: b < 1.4 ? pop(b, 0.1, 0.3) : 0, side: -0.3 });
      g.bubble("Sorry!", 420, 566, { size: 36, scale: within(b, 2.2, 3) ? pop(b, 2.2, 0.25) : 0, side: -0.3 });
      g.bubble(T.o1, 160, 566, { size: 28, scale: within(b, 3, 4.5) ? pop(b, 3, 0.3) : 0, max: 290, side: 0.3 });
      g.bubble(T.o2, 392, 566, { size: 30, scale: within(b, 4.6, 5.9) ? pop(b, 4.6, 0.3) : 0, max: 280, side: -0.3 });
      g.bubble(T.after1, 462, 566, { size: 28, scale: within(b, 8.9, 9.6) ? pop(b, 8.9, 0.2) : 0, side: -0.7 });
      g.bubble(T.after2, 340, 566, { size: 28, scale: within(b, 9.6, 10.2) ? pop(b, 9.6, 0.2) : 0, side: -0.2 });
      g.bubble(T.after3, 462, 566, { size: 28, scale: within(b, 10.2, 12) ? pop(b, 10.2, 0.2) : 0, max: 280, side: -0.7 });
    });
    if (within(b, 1.5, 3)) {
      g.flash(0.8 * (1 - seg(b, 1.5, 1.9)));
      g.telop(T.nande, W / 2, 300, 92, { fill: "#ff6b6b", scale: slam(b, 1.5, 0.35), rot: -0.05 });
    }
    if (within(b, 6, 7)) g.telop(T.enough, W / 2, 300, 84, { scale: slam(b, 6, 0.3) });
    if (within(b, 7, 8.5)) g.telop(T.thanks, W / 2, 290, 50, { fill: "#fff", scale: pop(b, 7, 0.3) });
    if (b >= 10.6) g.telop(T.o3, W / 2, 250, 62, { fill: "#ff6b6b", scale: slam(b, 10.6, 0.35), rot: -0.04 });
  },
};

// ------------------------------------------------------------------ the sound

const MUSIC = {
  weather: () => band(12, { chords: ["C", "G", "Am", "F"], drums: "k.h.s.h.", riff: ["0-2-4-2-", "0-2-3-2-", "4-2-0-2-"] }),
  queue: () => [
    ...band(5, { chords: ["F", "G"], drums: "k...s...", arp: 0.08, riff: ["0---2---", "0---3---"] }),
    ...shifted(band(3.5, { chords: ["Am"], drums: "h.h.h.h.", bass: 0.3, arp: 0.06 }), 5),
    ...shifted(band(3, { chords: ["Dm", "G"], drums: "k.s.k.sk", riff: ["4_3_2_1_"], wave: "tri", lead: 0.45 }), 8.5),
    ...shifted(band(4.5, { chords: ["C", "G"], drums: "k.h.s.h.", riff: ["0-2-3-2-", "0-2-4-2-"] }), 11.5),
  ],
  sorry: () => [
    ...band(4, { chords: ["C"], drums: "k.h.s.h.", theme: [0] }),
    ...shifted(band(5.5, { chords: ["F", "G"], drums: "khshkhsh", arp: 0.12, riff: ["00223344", "02343234"] }), 4),
    ...shifted(band(4.5, { chords: ["Am", "F"], drums: "k.h.s.h.", riff: ["4_3_2_1_"], wave: "tri", lead: 0.45 }), 9.5),
  ],
  tea: () => [
    ...band(6, { chords: ["C", "F", "C"], drums: "k...s...", arp: 0.08, riff: ["0---2---", "0---3---", "0---4---"], wave: "soft", lead: 0.4 }),
    ...shifted(band(3, { chords: ["Am"], drums: "khkhkhkh", arp: 0.12, riff: ["01234321"] }), 6),
    ...shifted(band(7, { chords: ["Dm", "G"], drums: "k.k.s.kk", arp: 0.1, riff: ["0-0-2---", "0-0-3---"] }), 9),
  ],
  mild: () => [
    ...band(4, { chords: ["Am"], drums: "khkhkhkh", arp: 0.12, bass: 0.45 }),
    ...shifted(band(8, { chords: ["C", "Am"], drums: "k.h.s.h.", theme: [0, 1] }), 4),
  ],
  guard: () => [
    ...band(8, { chords: ["C", "G"], drums: "k.s.k.s.", arp: 0.06, riff: ["0-0-2-2-", "0-0-4-4-"] }), // a march
    ...shifted(band(2.4, { chords: ["Am"], drums: "..h...h.", arp: 0.05, bass: 0.3 }), 8),
    ...shifted(band(3.6, { chords: ["F", "G"], drums: "k.h.s.hk", riff: ["0234-4-4"] }), 10.4),
  ],
  pub: () => [
    ...band(5.5, { chords: ["C", "F"], drums: "k.hsk.hs", riff: ["0-2-3-2-", "0-2-4-2-"] }),
    ...shifted(band(4, { chords: ["Am", "Dm"], drums: "k.h.s.h.", riff: ["4_3_2_1_"], wave: "tri", lead: 0.45 }), 5.5),
    ...shifted(band(4.5, { chords: ["F", "G", "C"], drums: "k.s.k.sk", riff: ["0-2-3-2-", "0-2-4-2-", "01234321"] }), 9.5),
  ],
  tube: () => [
    ...band(4, { chords: ["Dm"], drums: "k.k.k.k.", arp: 0.1, riff: ["0---2---"] }),
    ...shifted(band(2, { chords: ["Am"], drums: "........", bass: 0.2, arp: 0.03 }), 4),
    ...shifted(band(6, { chords: ["Am", "F"], drums: "..h...h.", arp: 0.08, bass: 0.35, riff: ["4_3_2_1_", "3_2_1_0_"], wave: "tri", lead: 0.4 }), 6),
  ],
  hotel: () => [
    ...band(3, { chords: ["C", "Am"], drums: "........", bass: 0.32, arp: 0.05, riff: ["2___3___"], wave: "soft", lead: 0.42 }),
    ...shifted(band(4.4, { chords: ["C", "G"], drums: "k.s.k.sk", theme: [0, 3] }), 5.6),
  ],
  ochi: () => [
    ...band(8, { chords: ["F", "G"], drums: "k.s.k.sk", riff: ["0-2-3-2-", "0-2-4-4-"] }),
    ...shifted(band(3.5, { chords: ["C", "Am"], drums: "k.h.s.h.", arp: 0.1, riff: ["0-2-4-2-"] }), 8.5),
  ],
};

const ring = (at) => [at, at + 0.2].map((when) => [when, { voices: [0, 0.07].map((t) => ({ w: "p50", f: 1320, t, d: 0.05, v: 0.4 })) }, 0.8]);
/** The loudest thing anybody here will say about it. */
const tut = (at) => [at, { voices: tone("noise", 2600, 1100, 0.04, 0.5) }, 0.9];
const shower = (len) => ({ voices: tone("noise", 5000, 2500, len, 0.18) });

const CUES = {
  weather: (T) => [
    [0.3, { say: T.nice, who: "host" }, 0.8], [2, "bighit", 0.6], [2, shower(0.5), 0.6], [3.4, "star", 0.6], [4.4, "bighit", 0.5], [4.4, "cloud", 0.6], [5.4, "turbo", 0.7], [6.4, "bighit", 0.6],
    [6.4, shower(2), 0.6], [7, "bighit", 0.8], [8.4, { say: T.lovely, who: "local" }, 0.9], [10.2, { say: T.pouring, who: "host" }, 0.9], [10.2, "huh", 0.5],
  ],
  queue: (T) => [
    [1, { say: T.q2, who: "host" }, 0.8], [2.4, { say: T.q3, who: "local" }, 0.9], [3.6, "bighit", 0.7], [3.6, "good", 0.5], ...[5, 5.5, 6, 6.5, 7, 7.5, 8].map((at) => [at, "count", 0.4]),
    [8.8, "bighit", 0.8], [8.8, "error", 0.6], [10.3, { say: T.q6, who: "host", slow: true }, 0.8], [11.6, { say: T.peek, who: "host" }, 0.8], [12.7, "huh", 0.6],
    ...QUEUE.map((_, i) => tut(13.5 + i * 0.15)), [14.3, "bighit", 0.8], [14.9, { say: "Sorry", who: "host" }, 0.9], [14.9, "swish", 0.6],
  ],
  sorry: (T) => [
    [1.5, "hit", 0.8], [1.5, "bighit", 0.6], [1.7, { say: "Sorry", who: "local" }, 0.9], [2.5, "bighit", 0.6], [3.3, { say: T.s3, who: "host" }, 0.8],
    ...SAID.flatMap((at, i) => [[at, { say: "Sorry", who: i % 2 ? "local" : "host" }, 0.8], [at, "pon", 0.35]]),
    [9.9, "hit", 0.8], [10.2, { say: "Oh Sorry", who: "local" }, 0.9], [10.4, "bighit", 0.7], [12.2, { say: T.s5, who: "host" }, 0.9], [12.2, "huh", 0.5],
  ],
  tea: (T) => [
    ...WOES.flatMap((at, i) => [[at + 0.1, { say: T.woes[i], who: "host", slow: true }, 0.7], [at + 0.8, { say: "Tea", who: "local" }, 0.9], [at + 1.5, "pon", 0.6]]),
    [6, "bighit", 0.8], [6, "error", 0.6], [6.1, { say: T.fire, who: "host" }, 0.9], [7, { say: T.kettle, who: "local" }, 0.9], [7.8, "bighit", 0.7], [8.4, "pon", 0.6],
    [9, "bighit", 0.8], [9.4, { say: T.milkFirst, who: "local" }, 0.9], [10.2, { say: T.teaFirst, who: "deep" }, 0.9], [11, "charge", 0.5], [11.6, "bighit", 0.8], [13.6, { say: T.either, who: "host" }, 0.8],
    [14.6, "bighit", 0.9], [14.6, "huh", 0.7], [14.7, { say: T.gasp, who: "local" }, 0.8], [14.85, { say: T.gasp, who: "deep" }, 0.8],
  ],
  mild: (T) => [
    [0, { voices: tone("noise", 1500, 3500, 1.5, 0.3) }, 0.7], [0.2, "turbo", 0.5], [1.2, { say: T.breezy, who: "local", slow: true }, 0.9], [2.4, "bighit", 0.7], [4.1, "open", 0.6],
    ...ROWS.flatMap((at) => [[at, "select", 0.7], [at + 0.6, "hit", 0.7]]), [10.5, { say: T.opposite, who: "host" }, 0.9], [11.2, { say: "Interesting", who: "local", slow: true }, 0.9], [11.2, "bad", 0.4],
  ],
  guard: (T) => [
    [0.2, "open", 0.5], [2, "hoi", 0.7], [2.6, "shake", 0.6], [3.3, "error", 0.6], [4, "hoi", 0.7], ...[4.4, 4.8, 5.2].map((at) => [at, "pat", 0.5]), [5.3, "error", 0.6],
    [6, "special", 0.5], ...[6, 6.5, 7].map((at) => [at, "toss", 0.5]), [7.3, "error", 0.6], [8.2, "pon", 0.7], [8.3, { say: T.leave, who: "host" }, 0.8],
    [9.7, "swish", 0.9], [9.85, "munch", 0.8], [10.4, "bighit", 0.9], [10.4, "huh", 0.7], [11.8, { say: T.saw, who: "host" }, 0.9], [12.9, { say: "Lovely", who: "deep", slow: true }, 0.9], [12.9, "yum", 0.5],
  ],
  pub: (T) => [
    [0.3, { say: T.orderChips, who: "host" }, 0.8], [1.5, "hit", 0.8], [1.5, "bighit", 0.6], [2.9, { say: T.thenCrisps, who: "host" }, 0.8], [4, "hit", 0.8], [4, "bighit", 0.6],
    ...MEALS.map((at) => [at, "hit", 0.8]), [7.9, "bighit", 0.8], [7.9, "bad", 0.5],
    ...CHEERS.flatMap((at) => [[at, { say: "Cheers", who: "local" }, 0.9], [at + 0.3, "pon", 0.6]]), [12.7, "bighit", 0.8], [13.3, { say: T.cheersQ, who: "host", slow: true }, 0.8],
  ],
  tube: () => [
    [0.2, { voices: [{ w: "tri", f: 659, t: 0, d: 0.16, v: 0.5 }, { w: "tri", f: 523, t: 0.18, d: 0.26, v: 0.5 }] }, 0.8], [0.6, { say: "MIND THE GAP", who: "deep", slow: true }, 0.8],
    [1.2, "bighit", 0.8], [1.2, { voices: tone("tri", 500, 90, 1.2, 0.4) }, 0.6], [2.4, "toss", 0.7], [3.3, "pon", 0.6],
    [6, "bighit", 0.8], [6, { say: "HELLO", who: "host" }, 1], [6.5, "huh", 0.8], [6.5, "shake", 0.7], [7.4, "bighit", 0.8], [7.4, "error", 0.6], [9.3, "swish", 0.8],
    ...SEATS.map((_, i) => tut(9.8 + i * 0.25)), [11, "swish", 0.6], [11.2, "pon", 0.6],
  ],
  hotel: (T) => [
    [0, { say: T.h1, who: "host", slow: true }, 0.7], ...ring(3), [3.6, { say: T.mamma, who: "mamma" }, 0.8], [5.6, "bighit", 0.9], [5.6, "win", 0.5], [5.7, { say: T.notBad, who: "host", slow: true }, 0.9],
    [6.6, shower(1.3), 0.6], [7.4, "huh", 0.6], [7.5, { say: T.raining, who: "mamma" }, 0.8], [8.4, { say: T.lovely, who: "host", slow: true }, 0.9], [8.9, "pon", 0.5],
  ],
  ochi: (T) => [
    [0.1, { say: "Sorry", who: "local" }, 0.9], [1.5, "bighit", 0.9], [1.5, "hit", 0.8], [1.6, { say: T.nande, who: "host" }, 0.9], [2.2, { say: "Sorry", who: "local" }, 0.9], [3, { say: T.o1, who: "host" }, 0.9],
    [4.6, { say: T.o2, who: "local" }, 0.9], [4.6, "pon", 0.6], [6, "hit", 0.7], [6, { say: T.enough, who: "host" }, 0.9], [7, { say: T.thanks, who: "host" }, 0.7], [7, { say: T.thanks, who: "local" }, 0.6],
    [8.9, { say: T.after1, who: "local" }, 0.8], [9.6, { say: T.after2, who: "host" }, 0.8], [10.2, { say: T.after3, who: "local" }, 0.8], ...LINE.map((at) => [at, "pon", 0.4]),
    [10.6, "bighit", 0.9], [10.6, "huh", 0.6], ...LINE.map((_, i) => tut(11.1 + i * 0.15)),
  ],
};

export const show = makeShow({
  id: "uk-day",
  text: TEXT,
  cast: [LOCAL],
  scenes: [hookScene([[LOCAL, HAT], [LOCAL, GENT]]), weather, queue, sorry, tea, mild, guard, pub, tube, hotel, ochi, ctaScene(10)],
  music: MUSIC,
  cues: CUES,
});
