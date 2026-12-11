// "THE SUPERMARKET CARNIVAL": a health parade from the channel "Carnival's Healthy Haul". Carnival Mochi does not
// review his local supermarket, he throws it a samba parade. Every food rolls down aisle 1 on its own float with its
// health claim on a banner, Carnival riding along, and three judges at a table (Pyramid, Cuckoo, Peacock) hold up
// score cards. Broccoli has TREE POWER and gets 10, 10 and 11. A carrot gives him X-ray eyes: through the shelf he
// sees Panda Mochi eating ice cream in the frozen aisle. Natto holds your body together, and its strings tie up the
// whole jury. The candy float fires sugar out of a cannon, the judges go hyper and then crash asleep mid-score. A tiny
// cup of water on a huge float makes the judges cry until the floor floods. Then the manager blows a whistle: please
// stop the parade. Everybody congas out into the street, and the grand prize goes to a cabbage that sat on the shelf
// the whole time. A note in the corner says it is all exaggerated.
// The sound is a samba school, not the channel band: surdo, caixa, tamborim, agogô, ganzá, a cuíca, the apito and
// brass stabs, at 100 BPM, two beats a bar. 80 beats (48 s), then the card for the game.
//   node scripts/make-show-video.mjs carnival-supermarket ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, bob, within, shaken, jolt, rec, ctaScene, shifted, makeShow } from "./trip.js";
import { note } from "../sound.js";

const BPM = 100;
const HOST = "carnival";
const JUDGES = ["pyramid", "cuckoo", "peacock"];
const GOLD = "#ffd23f";
const PINK = "#ff5fa2";
const TEAL = "#19b5a5";
const FLOOR = 560; // where aisle 1's floor starts
const FLOAT_Y = 545; // the floats' deck
const TABLE = 800; // the top of the judges' table

const TEXT = {
  ja: {
    channel: "カーニバルの げんき マーケット", store: "まるもち スーパー",
    open1: "スーパーで\nカーニバル だーー！！", open2: "けんこう パレード、かいし！", warn: "※ ぜんぶ おおげさ です",
    judges: "しんさいん", plates: ["ピラミッド", "はとどけい", "くじゃく"],
    brocClaim: "木の パワー +9999", brocSay: "ブロッコリーは ちいさい 木！\nたべたら もりに なる！", brocAside: "（なりません）",
    carrotClaim: "め が よくなる", carrotSay: "にんじんで めが よくなる！\nかべの むこうも みえる！", xray: "X せん モード", caught: "（パンダもち、アイス たべてる）",
    nattoClaim: "からだを つなぎとめる", nattoSay: "なっとうは ねばねば！\nからだが バラバラに ならない！", sticky: "うごけない",
    candyClaim: "げんき ×100（3びょう だけ）", candySay: "おかしの だし！\nげんき 100ばい！", crash: "…3びょう たった。", candyAside: "（ときどきなら だいじょうぶ）",
    waterClaim: "みず です", waterSay: "みず！ 100% みず！", waterAside: "（しんさいん、なきすぎ）",
    manager: "てんちょう", stop: "パレードは\nおやめ ください！", conga: "みんなで そとへ〜！",
    prize: "ゆうしょう：キャベツ", prizeAside: "（パレードに でて いない）",
    ctaLine: "けんこう 11てん：むりょうで あそぶ", next: "つぎ：コンビニで サンバ",
  },
  en: {
    channel: "Carnival's Healthy Haul", store: "MOCHIMART",
    open1: "IT'S A SUPERMARKET\nCARNIVAL!!", open2: "The HEALTH PARADE begins!", warn: "*everything is exaggerated",
    judges: "THE JUDGES", plates: ["PYRAMID", "CUCKOO", "PEACOCK"],
    brocClaim: "TREE POWER +9999", brocSay: "Broccoli is a TINY TREE!\nEat it, become a FOREST!", brocAside: "(you won't)",
    carrotClaim: "SUPER EYES", carrotSay: "Carrots fix your eyes!\nI can see through WALLS!", xray: "X-RAY MODE", caught: "(Panda Mochi, eating ice cream)",
    nattoClaim: "HOLDS YOUR BODY TOGETHER", nattoSay: "Natto is STICKY!\nYou'll never fall apart!", sticky: "STUCK",
    candyClaim: "ENERGY x100 (for 3 seconds)", candySay: "The CANDY float!\nENERGY x100!", crash: "...3 seconds later.", candyAside: "(fine sometimes!)",
    waterClaim: "IT IS WATER", waterSay: "WATER! 100% WATER!", waterAside: "(the judges are crying a lot)",
    manager: "MANAGER", stop: "PLEASE stop\nthe parade!", conga: "Everybody OUTSIDE!",
    prize: "GRAND PRIZE: CABBAGE", prizeAside: "(it was never in the parade)",
    ctaLine: "Health 11/10: play for FREE", next: "Next: samba at the corner store",
  },
};

// ------------------------------------------------------------------ the foods, big enough to ride a float

function broccoli(g, s = 1, rot = 0) {
  g.at(0, 0, { scale: s, rot }, () => {
    g.rr(-14, 0, 28, 70, 10, "#a9d77a", INK, 4);
    for (const [dx, dy, r] of [[-34, -6, 30], [34, -6, 30], [0, -30, 36], [-18, -40, 26], [20, -42, 26], [0, 0, 28]]) g.oval(dx, dy, r, r, "#3f8f3a", INK, 4);
  });
}
function carrot(g, s = 1, rot = 0) {
  g.at(0, 0, { scale: s, rot }, () => {
    g.path([[-26, -40], [26, -40], [0, 90]]);
    g.paint("#ff8a2a", INK, 4);
    for (let i = 0; i < 3; i++) g.line(-14 + i * 4, -10 + i * 26, 6 - i * 3, -6 + i * 26, "rgba(90,40,10,0.5)", 3);
    for (const r of [-0.5, 0, 0.5]) g.at(0, -40, { rot: r }, () => g.oval(0, -26, 10, 26, "#4fb04f", INK, 3));
  });
}
function natto(g, s = 1) {
  g.at(0, 0, { scale: s }, () => {
    g.rr(-70, -10, 140, 60, 8, "#fff6e0", INK, 4);
    for (let i = 0; i < 14; i++) g.oval(-54 + (i % 7) * 18, -14 - Math.floor(i / 7) * 14, 11, 9, "#a8742e", INK, 2.5);
    g.rr(-70, 20, 140, 14, 4, "#e2183d", null, 0);
  });
}
function lollipop(g, s, t) {
  g.at(0, 0, { scale: s }, () => {
    g.rr(-8, 0, 16, 140, 6, "#fff", INK, 4);
    g.oval(0, -40, 80, 80, "#fff", INK, 5);
    const c = g.c;
    c.save();
    c.lineWidth = 14;
    c.lineCap = "round";
    for (let k = 0; k < 3; k++) {
      c.strokeStyle = [PINK, TEAL, GOLD][k];
      c.beginPath();
      for (let i = 0; i <= 40; i++) {
        const a = i * 0.4 + k * 2.1 + t * 2;
        const r = i * 1.8;
        if (i) c.lineTo(Math.cos(a) * r, -40 + Math.sin(a) * r);
        else c.moveTo(Math.cos(a) * r, -40 + Math.sin(a) * r);
      }
      c.stroke();
    }
    c.restore();
  });
}
function cup(g, s = 1) {
  g.at(0, 0, { scale: s }, () => {
    g.path([[-20, -26], [20, -26], [14, 24], [-14, 24]]);
    g.paint("rgba(220,240,255,0.9)", INK, 3);
    g.path([[-17, -10], [17, -10], [14, 20], [-14, 20]]);
    g.paint("#7cc4ff", null, 0);
  });
}
function cabbage(g, s = 1) {
  g.at(0, 0, { scale: s }, () => {
    g.oval(0, 0, 70, 62, "#b9e08a", INK, 5);
    for (const [dx, r] of [[-30, -0.4], [30, 0.4], [0, 0]]) g.at(dx, 0, { rot: r }, () => g.oval(0, 0, 26, 56, "rgba(130,190,90,0.6)", INK, 3));
  });
}

// ------------------------------------------------------------------ the parade

/**
 * A float: a fan of feathers behind, the food on top, Carnival riding on the right, a scalloped skirt, wheels, and
 * its claim on a banner. In its own box: the deck at 0, 400 wide.
 */
function float(g, x, y, s, { claim, colour, t, b, top, pose = "win", hostRot = 0, hand = null }) {
  g.at(x, y, { scale: s }, () => {
    for (let i = 0; i < 9; i++) {
      const a = (i - 4) * 0.28 + 0.06 * Math.sin(t * 4 + i);
      g.at(0, -40, { rot: a }, () => g.oval(0, -150, 24, 110, [PINK, GOLD, TEAL][i % 3], INK, 3.5));
    }
    top();
    g.mochi(HOST, pose, 160, 4, 190, { ...bob(b, 0, 0.1), flip: true, rot: hostRot });
    hand?.();
    g.rr(-200, 0, 400, 90, 14, colour, INK, 5);
    for (let i = 0; i < 8; i++) g.oval(-175 + i * 50, 90, 25, 18, GOLD, INK, 3);
    for (let i = 0; i < 12; i++) g.oval(-180 + i * 33, 14 + 5 * Math.sin(t * 6 + i), 6, 6, "#fff", null, 0); // bulbs
    for (const dx of [-140, 140]) g.oval(dx, 112, 26, 26, "#3a3a46", INK, 4);
    g.rr(-180, 30, 360, 48, 10, "#fff", INK, 3.5);
    g.text(claim, 0, 55, 26, { fill: INK, max: 340 });
  });
}

/** The jury: three mochi behind a long table with name plates, score cards up when `cards` is given. */
function jury(g, s, { cards = null, up = 0, poses = [], tilt = [], stuck = 0, asleep = 0, crying = 0, t }) {
  JUDGES.forEach((id, i) => {
    const x = 110 + i * 160;
    const rot = (tilt[i] ?? 0) + 0.35 * asleep;
    g.mochi(id, poses[i] ?? "idle", x, TABLE + 20, 150, { rot, sy: 1 + 0.02 * hop(t * 2, i * 0.3) });
    if (crying > 0) for (const dx of [-22, 22]) g.line(x + dx, TABLE - 80, x + dx * 1.8, TABLE + 10, "rgba(124,196,255,0.9)", 9 * crying);
    if (asleep > 0.5) g.telop("Z", x + 50 + Math.sin(t * 2 + i) * 6, TABLE - 150 - frac(t * 0.6 + i * 0.3) * 40, 34, { fill: "#fff" });
    if (cards && up > 0) {
      const lift = ease.back(seg(up, i * 0.15, 0.4 + i * 0.15));
      if (lift > 0) g.at(x, lerp(TABLE, TABLE - 140, lift), { rot: (rnd(i) - 0.5) * 0.15 + 0.8 * asleep }, () => {
        g.line(0, 34, 0, 80, "#b88a5a", 7);
        g.rr(-52, -36, 104, 72, 8, "#fff", INK, 4);
        g.text(String(cards[i]), 0, 3, 44, { fill: cards[i] === "11" ? "#e2183d" : INK, max: 96 });
      });
    }
  });
  g.rr(10, TABLE, W - 20, 76, 8, "#c8323c", INK, 5);
  for (let i = 0; i < 3; i++) {
    g.rr(60 + i * 160, TABLE + 16, 100, 32, 6, "#fff6e0", INK, 3);
    g.text(s.T.plates[i], 110 + i * 160, TABLE + 33, 16, { fill: INK, max: 92 });
  }
  if (stuck > 0) {
    const c = g.c; // natto strings over everyone
    c.save();
    c.strokeStyle = `rgba(232,216,168,${0.9 * stuck})`;
    c.lineWidth = 3;
    for (let i = 0; i < 26; i++) {
      const x0 = rnd(i) * W;
      c.beginPath();
      c.moveTo(x0, FLOAT_Y + 40);
      c.quadraticCurveTo(x0 + 80 * Math.sin(t + i), TABLE - 120 + rnd(i + 3) * 100, rnd(i + 7) * W, TABLE + 40);
      c.stroke();
    }
    c.restore();
  }
}

/** Aisle 1, dressed for the parade: shelves at the back, bunting overhead, the floor shining. */
function aisle(g, t, tint = null) {
  g.fill("#fff4e0");
  for (let r = 0; r < 3; r++) {
    const y = 140 + r * 140;
    g.rr(-20, y + 110, W + 40, 18, 4, "#d8c4a8", INK, 3.5);
    for (let i = 0; i < 9; i++) g.rr(8 + i * 60, y + 36, 48, 74, 8, ["#7cd38b", "#ffd84a", "#ff9f6b", "#9fd4ff"][(r + i) % 4], INK, 3);
  }
  g.c.fillStyle = "#e9dcc6";
  g.c.fillRect(0, FLOOR, W, H - FLOOR);
  for (let i = 0; i < 10; i++) {
    const x = i * 60;
    g.path([[x, 110], [x + 60, 110], [x + 30, 160 + 4 * Math.sin(t * 3 + i)]]);
    g.paint([PINK, GOLD, TEAL][i % 3], INK, 2.5);
  }
  g.line(0, 110, W, 110, INK, 3);
  if (tint) {
    g.c.fillStyle = tint;
    g.c.fillRect(0, 0, W, H);
  }
}

function confetti(g, t, n = 40) {
  for (let i = 0; i < n; i++) {
    const p = frac(t * (0.12 + rnd(i) * 0.1) + rnd(i + 40));
    g.at(rnd(i + 80) * W + Math.sin(t * 2 + i) * 20, p * H, { rot: t * 3 + i }, () => g.rr(-6, -3, 12, 6, 1, [PINK, GOLD, TEAL, "#fff"][i % 4], null, 0));
  }
}

/** The float rolls in from the right, stops in the middle, and rolls out left at `leave`. */
const rollX = (b, leave) => lerp(W + 300, W / 2 - 20, ease.out(seg(b, 0, 1.6))) - (W + 340) * ease.in(seg(b, leave, leave + 1.4));
const bounceY = (t) => FLOAT_Y + Math.sin(t * 6) * 4;
const say = (g, s, str, at) => {
  if (s.b >= at) g.bubble(str, W / 2, 215, { size: s.lang === "ja" ? 34 : 32, scale: pop(s.b, at, 0.3), max: 500 });
};
const aside = (g, s, str, at) => {
  if (s.b >= at) g.chip(str, W / 2, 905, { size: 23, fill: "#e9e4ff", scale: pop(s.b, at, 0.35), align: "center" });
};

// ------------------------------------------------------------------ the scenes

const open = {
  id: "open", beats: 8, chips: false,
  draw(g, s) {
    const { b, T, t } = s;
    shaken(g, jolt(b, 2, 18) + jolt(b, 4, 14), Math.floor(t * 30), () => {
      g.sky("#ff9fc0", "#ffe0a8");
      g.rays(W / 2, 640, { turn: t * 0.5 });
      g.rr(40, 360, 460, 420, 10, "#fff6e6", INK, 5);
      g.rr(100, 300, 340, 70, 14, "#2fae5b", INK, 5);
      g.text(T.store, W / 2, 336, 34, { fill: "#fff", max: 320 });
      const doors = ease.out(seg(b, 2, 2.4));
      g.rr(160, 470, 110 * (1 - doors) + 2, 310, 0, "rgba(170,220,255,0.7)", INK, 4);
      g.rr(270 + 110 * doors, 470, 110 * (1 - doors) + 2, 310, 0, "rgba(170,220,255,0.7)", INK, 4);
      // through the doors, on a shopping cart dressed as a float
      const ride = ease.back(seg(b, 2, 3.2));
      g.at(270, lerp(760, 850, ride), { scale: lerp(0.4, 1.1, ride) }, () => {
        for (let i = 0; i < 7; i++) g.at(0, -60, { rot: (i - 3) * 0.3 + 0.05 * Math.sin(t * 5 + i) }, () => g.oval(0, -140, 18, 90, [PINK, GOLD, TEAL][i % 3], INK, 3));
        g.mochi(HOST, "win", 0, 40, 300, { ...bob(b, 0, 0.1) });
        g.rr(-120, 40, 240, 70, 12, "#c0c8d0", INK, 4);
        for (const dx of [-80, 80]) g.oval(dx, 124, 18, 18, "#3a3a46", INK, 3);
      });
      if (b >= 2) confetti(g, t, 50);
    });
    rec(g, s);
    if (b >= 2) g.telop(T.open1, W / 2, 230, s.lang === "ja" ? 50 : 44, { fill: "#fff", edge: "#8a2a44", scale: slam(b, 2), rot: -0.04, max: W - 30 });
    if (b >= 4.5) g.chip(T.open2, W / 2, 905, { size: 26, fill: GOLD, scale: pop(b, 4.5, 0.3), align: "center" });
  },
};

const judgesScene = {
  id: "judges", beats: 6,
  draw(g, s) {
    const { b, T, t } = s;
    aisle(g, t);
    g.rays(W / 2, 700, { turn: t * 0.2 });
    jury(g, s, { t, poses: JUDGES.map((_, i) => (b >= 1 + i * 0.8 ? "win" : "idle")) });
    g.mochi(HOST, "win", 270, 640, 220, { ...bob(b, 0, 0.1) });
    g.telop(T.judges, W / 2, 300, 64, { fill: GOLD, scale: slam(b, 0.2), max: W - 40 });
  },
};

/** One float, the judges, and their scores at `scoreAt`. */
function parade({ id, beats, claim, colour, top, scores, scoreAt, line, note: noteKey, stuckAt = null, extra }) {
  return {
    id, beats,
    draw(g, s) {
      const { b, T, t } = s;
      aisle(g, t);
      float(g, rollX(b, beats - 1.6), bounceY(t), 1, { claim: T[claim], colour, t, b, top: () => top(g, s), pose: b < 1.5 ? "attack" : "win" });
      jury(g, s, { t, cards: scores, up: b - scoreAt, poses: JUDGES.map(() => (b >= scoreAt ? "win" : "idle")), stuck: stuckAt == null ? 0 : seg(b, stuckAt, stuckAt + 1.5) });
      say(g, s, T[line], 0.8);
      if (noteKey) aside(g, s, T[noteKey], scoreAt + 1.2);
      extra?.(g, s);
    },
  };
}

const broccoliScene = parade({
  id: "broccoli", beats: 12, claim: "brocClaim", colour: "#3fae5b", scores: ["10", "10", "11"], scoreAt: 4.5, line: "brocSay", note: "brocAside",
  top: (g, s) => {
    g.at(-30, -120, {}, () => broccoli(g, 1.7 + 0.05 * Math.sin(s.t * 8)));
    for (let i = 0; i < 5; i++) g.star(-150 + i * 75, -260 - 30 * hop(s.b, i * 0.2), 12, GOLD, { rot: s.t * 3 + i });
  },
  extra: (g, s) => {
    if (s.b >= 4.5) for (let i = 0; i < 4; i++) g.burst([50, 490, 60, 480][i], [330, 340, 470, 480][i], 34, { scale: pop(s.b, 4.5 + i * 0.2, 0.4), fill: [PINK, GOLD, TEAL, "#7cd38b"][i] });
  },
});

/** The carrot: he eats it and sees through the shelf. */
const carrotScene = {
  id: "carrot", beats: 10,
  draw(g, s) {
    const { b, T, t } = s;
    if (!within(b, 4, 7.4)) {
      const munch = within(b, 2.6, 4);
      aisle(g, t);
      float(g, rollX(b, 8.4), bounceY(t), 1, {
        claim: T.carrotClaim, colour: "#ff8a2a", t, b, pose: munch ? "attack" : "win",
        top: () => g.at(-30, -110, {}, () => carrot(g, 1.6, 0.2 * Math.sin(t * 3))),
        hand: () => munch && g.at(110, -110, {}, () => carrot(g, 0.5, -1.2)),
      });
      jury(g, s, { t, cards: ["9", "10", "10"], up: b - 7.6, poses: JUDGES.map(() => (b >= 7.6 ? "win" : "idle")) });
      say(g, s, T.carrotSay, 0.8);
      return;
    }
    // X-ray: green and see-through, and behind the shelf, Panda with an ice cream
    g.fill("#062014");
    for (let r = 0; r < 3; r++) {
      const y = 140 + r * 140;
      g.rr(-20, y + 110, W + 40, 18, 4, null, "#7cf0b0", 3);
      for (let i = 0; i < 9; i++) g.rr(8 + i * 60, y + 36, 48, 74, 8, null, "rgba(124,240,176,0.5)", 2);
    }
    g.mochi("panda", "win", 270, 820, 300, { alpha: 0.85, sy: 1 + 0.03 * hop(b * 2) });
    g.at(390, 600, { rot: 0.3 }, () => {
      g.path([[-22, 0], [22, 0], [0, 64]]);
      g.paint("rgba(124,240,176,0.25)", "#7cf0b0", 4);
      g.oval(0, -12, 28, 24, "rgba(124,240,176,0.25)", "#7cf0b0", 4);
    });
    for (let i = 0; i < 24; i++) g.line(0, (i * 47 + t * 300) % H, W, (i * 47 + t * 300) % H, "rgba(124,240,176,0.08)", 3);
    g.telop(T.xray, W / 2, 230, 54, { fill: "#7cf0b0", edge: "#02140a", scale: slam(b, 4) });
    if (b >= 5) g.chip(T.caught, W / 2, 905, { size: 23, fill: "#c9f7d8", scale: pop(b, 5, 0.35), align: "center" });
  },
};

const nattoScene = parade({
  id: "natto", beats: 10, claim: "nattoClaim", colour: "#a8742e", scores: ["10", "10", "10"], scoreAt: 5.4, line: "nattoSay", stuckAt: 3.5,
  top: (g) => g.at(-30, -70, {}, () => natto(g, 2)),
  extra: (g, s) => {
    if (s.b >= 6.4) g.telop(s.T.sticky, W / 2, 400, 64, { fill: "#e8d8a8", edge: "#5a3a12", scale: pop(s.b, 6.4, 0.3), rot: -0.08 });
  },
});

/** The candy float: a sugar cannon, judges hyper, then asleep. */
const CRASH = 7.4;
const candyScene = {
  id: "candy", beats: 12,
  draw(g, s) {
    const { b, T, t } = s;
    const hyper = within(b, 3.6, CRASH);
    const asleep = seg(b, CRASH, CRASH + 0.6);
    shaken(g, hyper ? 6 : jolt(b, 3.4, 20), Math.floor(t * 30), () => {
      aisle(g, t, asleep > 0 ? `rgba(30,20,60,${0.45 * asleep})` : null);
      float(g, rollX(b, 10.4), bounceY(t), 1, {
        claim: T.candyClaim, colour: PINK, t, b,
        pose: hyper ? "attack" : asleep > 0 ? "hurt" : "win", hostRot: hyper ? Math.sin(t * 20) * 0.4 : asleep * 0.3,
        top: () => {
          g.at(-30, -170, {}, () => lollipop(g, 1.1, t));
          g.at(-170, -60, { rot: 0.7 }, () => g.rr(-20, -70, 40, 90, 8, "#5a5a6a", INK, 4)); // the cannon
        },
      });
      if (b >= 3.4 && b < CRASH + 1) confetti(g, t * 2, 70);
      jury(g, s, {
        t, asleep, cards: ["10", "10", "10"], up: hyper ? 1 : 0,
        poses: JUDGES.map(() => (hyper ? "attack" : asleep > 0 ? "hurt" : "idle")),
        tilt: JUDGES.map((_, i) => (hyper ? Math.sin(t * 25 + i) * 0.5 : 0)),
      });
    });
    say(g, s, T.candySay, 0.6);
    if (b >= CRASH) g.telop(T.crash, W / 2, 420, 44, { fill: "#c9c3d6", edge: "#141216", scale: pop(b, CRASH, 0.3), max: W - 40 });
    aside(g, s, T.candyAside, CRASH + 1.8);
  },
};

/** A tiny cup of water on an enormous float. The judges cry until the floor floods. */
const waterScene = {
  id: "water", beats: 8,
  draw(g, s) {
    const { b, T, t } = s;
    aisle(g, t);
    float(g, rollX(b, 7.2), bounceY(t), 1, { claim: T.waterClaim, colour: "#3d7fd6", t, b, top: () => g.at(-30, -40, {}, () => { cup(g, 1.5); for (let i = 0; i < 4; i++) g.star(-60 + i * 40, -70 - 14 * hop(b, i * 0.3), 9, "#fff", { rot: t * 3 + i }); }) });
    jury(g, s, { t, crying: seg(b, 3, 4), cards: ["10", "10", "10"], up: b - 3.2, poses: JUDGES.map(() => (b >= 3 ? "hurt" : "idle")) });
    const flood = lerp(H, 760, ease.out(seg(b, 4, 7)));
    g.c.fillStyle = "rgba(124,196,255,0.55)";
    g.c.fillRect(0, flood + 8 * Math.sin(t * 3), W, H - flood);
    say(g, s, T.waterSay, 0.6);
    aside(g, s, T.waterAside, 5);
  },
};

/** The manager's whistle, a conga line out of the shop, and the prize. */
const PRIZE = 9;
const finale = {
  id: "finale", beats: 14,
  draw(g, s) {
    const { b, T, t } = s;
    if (b < 3) {
      aisle(g, t);
      g.mochi("pizza", "attack", 270, 1000, 360, { rot: Math.sin(t * 20) * 0.05 });
      g.chip(T.manager, 270, 560, { size: 24, fill: "#fff", align: "center" });
      g.telop(T.stop, W / 2, 300, 48, { fill: "#fff", edge: "#8a2a44", scale: slam(b, 0.3), max: W - 40 });
      return;
    }
    if (b < PRIZE) {
      g.sky("#2a1b4a", "#ff7a59", 820);
      g.c.fillStyle = "#3a3048";
      g.c.fillRect(0, 820, W, H - 820);
      for (let i = 0; i < 6; i++) {
        const k = frac(t * 0.3 + i * 0.17);
        if (k > 0.5) g.burst(60 + rnd(i) * 420, 200 + rnd(i + 3) * 300, 50 * seg(k, 0.5, 0.7), { fill: [PINK, GOLD, TEAL][i % 3], scale: 1 - seg(k, 0.8, 1) });
      }
      [HOST, ...JUDGES, "pizza", "rocket", "balloon", "panda"].forEach((id, i) => {
        const x = frac(t * 0.18 - i * 0.11) * (W + 300) - 150;
        g.mochi(id, "win", x, 940 - hop(b, i * 0.25) * 30, 150, { rot: 0.15 * Math.sin(b * Math.PI + i) });
      });
      g.telop(T.conga, W / 2, 330, 48, { fill: GOLD, edge: "#3a1a4a", scale: slam(b, 3.2), max: W - 40 });
      confetti(g, t, 30);
      return;
    }
    // the prize, under a spotlight, to the one that never paraded
    g.fill("#1d1630");
    g.path([[230, 0], [310, 0], [440, 900], [100, 900]]);
    g.paint("rgba(255,240,180,0.18)", null, 0);
    g.rr(60, 860, 420, 30, 4, "#d8c4a8", INK, 4);
    g.at(270, 780, {}, () => cabbage(g, 1.2));
    g.at(270, 630, { scale: pop(b, PRIZE + 0.4, 0.4) }, () => {
      g.path([[-40, -40], [40, -40], [30, 20], [-30, 20]]);
      g.paint(GOLD, INK, 4);
      g.rr(-10, 20, 20, 30, 4, GOLD, INK, 3);
      g.rr(-34, 50, 68, 16, 4, "#b8862a", INK, 3);
    });
    confetti(g, t, 24);
    g.telop(T.prize, W / 2, 300, 44, { fill: GOLD, edge: "#3a1a4a", scale: slam(b, PRIZE), max: W - 40 });
    if (b >= PRIZE + 1.6) g.chip(T.prizeAside, W / 2, 400, { size: 24, fill: "#e9e4ff", scale: pop(b, PRIZE + 1.6, 0.35), align: "center" });
  },
};

function finish(g, s, scene) {
  if (scene.id === "cta") return;
  g.chip(s.T.warn, 24, 935, { size: 17, fill: "rgba(255,255,255,0.85)" });
}

// ------------------------------------------------------------------ the sound: a samba school
// Written in the band's beats (0.4 s); makeShow stretches them to 100 BPM. Two beats a bar, sixteenths of 0.1.

const SX = 0.1;
const PROG = {
  main: [["D3", "F3", "A3", "C4"], ["G2", "B3", "D4", "F4"], ["C3", "E3", "G3", "B3"], ["A2", "C#4", "E4", "G4"]], // Dm7 G7 Cmaj7 A7
  hot: [["F2", "A3", "C4", "E4"], ["G2", "B3", "D4", "F4"], ["E2", "G#3", "B3", "D4"], ["A2", "C4", "E4", "G4"]], // Fmaj7 G7 E7 Am7
};
const LEAD_SCALE = ["D5", "E5", "F5", "G5", "A5", "C6", "D6", "E6", "F6", "A6"];
const HOOK = ["5-5-4_3_", "2_0_----", "5-5-6_7_", "6_5_----"]; // the parade's tune

/** The bateria and the band over `beats` beats: `full` how much of the bateria plays, `brass` the stabs. */
function samba(beats, { full = 1, brass = true, prog = PROG.main, lead = null } = {}) {
  const v = [];
  const end = beats * 0.4 - 0.01;
  for (let bar = 0; bar < Math.ceil(beats / 2); bar++) {
    const chord = prog[bar % prog.length];
    const n = (i) => bar * 0.8 + i * SX;
    const keep = (x) => x.t < end && v.push(x);
    keep({ w: "tri", f: 120, f2: 80, t: n(0), d: 0.12, v: 0.45 * full }); // surdo, the short one
    keep({ w: "tri", f: 95, f2: 55, t: n(4), d: 0.32, v: 0.95 }); // surdo, the big one on 2
    for (let i = 0; i < 8; i++) keep({ w: "noise", f: 3800, f2: 2600, t: n(i), d: 0.025, v: [2, 3, 6].includes(i) ? 0.2 : 0.08 }); // caixa
    for (let i = 0; i < 8; i++) keep({ w: "noise", f: 9500, f2: 9500, t: n(i), d: 0.015, v: 0.05 * full }); // ganzá
    if (full > 0.5) {
      for (const i of bar % 2 ? [0, 2, 3, 5, 7] : [0, 2, 4, 5, 7]) keep({ w: "tri", f: 1700, t: n(i), d: 0.02, v: 0.32 }); // tamborim
      for (const [i, hi] of [[0, 1], [2, 0], [3, 1], [6, 0]]) keep({ w: "p25", f: note(hi ? "E6" : "B5"), t: n(i), d: 0.06, v: 0.12 }); // agogô
      if (bar % 2) keep({ w: "soft", f: 420, f2: 820, t: n(5), d: 0.18, v: 0.3, env: "soft" }); // cuíca
    }
    const root = note(chord[0]);
    for (const [i, mul, d] of [[0, 1, 0.15], [3, 1.5, 0.08], [4, 1, 0.15], [6, 2, 0.08]]) keep({ w: "tri", f: root * mul, t: n(i), d, v: 0.5 });
    if (brass) for (const i of [3, 6]) for (const tn of chord.slice(1)) keep({ w: "p25", f: note(tn) * 2, t: n(i), d: 0.09, v: 0.07 });
    if (lead) {
      const mark = lead[bar % lead.length];
      for (let i = 0; i < 8; i++) {
        if (!/[0-9]/.test(mark[i] ?? "")) continue;
        let len = 1;
        while (mark[i + len] === "_") len++;
        keep({ w: "p50", f: note(LEAD_SCALE[Number(mark[i])]), t: n(i), d: SX * len * 0.9, v: 0.13 });
      }
    }
  }
  return v;
}

const APITO = { voices: [0, 0.18, 0.36].map((t, i) => ({ w: "soft", f: 2600, f2: i === 2 ? 3000 : 2700, t, d: i === 2 ? 0.3 : 0.12, v: 0.4 })) };
const WHISTLE = { voices: [{ w: "soft", f: 2900, f2: 3100, t: 0, d: 0.9, v: 0.5 }] };
const POP = { voices: [{ w: "noise", f: 2000, f2: 400, t: 0, d: 0.25, v: 0.6 }, { w: "tri", f: 300, f2: 90, t: 0, d: 0.2, v: 0.7 }] };
const SNORE = { voices: [0, 0.9].map((t) => ({ w: "soft", f: 110, f2: 150, t, d: 0.7, v: 0.4, env: "soft" })) };
const low = (voices) => voices.filter((x) => x.f < 200);

const MUSIC = {
  open: () => [...samba(2, { full: 0.3, brass: false }), ...shifted(samba(6, { lead: HOOK }), 2)],
  judges: () => samba(6),
  broccoli: () => samba(12, { lead: HOOK }),
  carrot: () => [...samba(4), ...shifted(low(samba(4, { full: 0, brass: false })), 4), ...shifted(samba(2), 8)],
  natto: () => samba(10, { prog: PROG.hot }),
  // the candy float speeds up and goes up a step, then everything stops at the crash and the big surdo snores on
  candy: () => [...samba(4, { prog: PROG.hot }), ...shifted(samba(4, { prog: PROG.hot, lead: ["7_7_7_7_", "9_9_9_9_"] }).map((x) => ({ ...x, f: x.f * 1.06 })), 4), ...shifted(low(samba(4, { full: 0, brass: false })), 8)],
  water: () => samba(8, { brass: false }),
  finale: () => [...low(samba(2, { full: 0, brass: false })), ...shifted(samba(12, { prog: PROG.hot, lead: HOOK }), 2)],
};

const CUES = {
  open: (T) => [[0, APITO, 0.7], [2, POP, 0.8], [2, "bighit", 0.7], [2.1, { say: T.open1, who: "host" }, 0.5], [4.5, "star", 0.5]],
  judges: () => [0, 1, 2].map((i) => [1 + i * 0.8, "pon", 0.5]),
  broccoli: (T) => [[0.8, { say: T.brocSay, who: "host" }, 0.45], [4.5, APITO, 0.5], ...[0, 1, 2].map((i) => [4.5 + i * 0.15, "select", 0.4]), ...[0, 1, 2, 3].map((i) => [4.5 + i * 0.2, POP, 0.5]), [5.7, "huh", 0.35]],
  carrot: (T) => [[0.8, { say: T.carrotSay, who: "host" }, 0.45], [2.6, "munch", 0.7], [4, "evolved", 0.6], [5, "huh", 0.4], [7.6, "select", 0.4]],
  natto: (T) => [[0.8, { say: T.nattoSay, who: "host" }, 0.45], [3.5, "shake", 0.5], [5.4, "select", 0.4], [6.4, "block", 0.5]],
  candy: (T) => [[0.6, { say: T.candySay, who: "host" }, 0.45], [3.4, POP, 1], [3.4, "bighit", 0.8], [3.6, "turbo", 0.5], [CRASH, "ko", 0.6], [CRASH + 0.5, SNORE, 0.8], [CRASH + 2, SNORE, 0.8]],
  water: (T) => [[0.6, { say: T.waterSay, who: "host" }, 0.45], [3, "huh", 0.4], [3.2, "select", 0.3], [4, "cloud", 0.6], [5, "shh", 0.3]],
  finale: () => [[0.2, WHISTLE, 0.9], [3, APITO, 0.7], [3.2, "bighit", 0.6], [PRIZE, POP, 0.8], [PRIZE, "win", 0.6], [PRIZE + 1.6, "huh", 0.4]],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, "hello", 0.5]],
};

export const show = makeShow({
  id: "carnival-supermarket",
  host: HOST,
  text: TEXT,
  cast: ["panda", "pizza", "rocket", "balloon", ...JUDGES],
  scenes: [open, judgesScene, broccoliScene, carrotScene, nattoScene, candyScene, waterScene, finale, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("A4") },
  blink: 0.4,
  finish,
  bar: PINK,
  bpm: BPM,
});
