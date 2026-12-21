// 「きんきゅう：まんじゅうと めが あった」: an emergency video from Donut Mochi, who has opened a box of souvenir manju
// from Volcano Mochi's hot-spring inn. Twelve of them, each with the smiling face of the stone おおもちさま in the
// inn's garden, and all twelve are looking back. Give a thing a face and it is somebody: Donut tries four ways to
// bite one (head first: cruel; bottom first: rude; turned round: a face on the back; eyes shut: still watched).
// Ramen Mochi, whose rule is "eat first", storms in, meets its eyes, and will do it tomorrow. Volcano Mochi, who
// made them to be eaten, cannot either. So the manju gets a name, a bed, a birthday, the town's mascot vote, and
// a manju of its own. And then Gelato Mochi looks at Donut: "so cute... I couldn't eat it."
// 132 BPM, 94 beats (43 s), then the card. The scene's other pieces: the map spot `volcano`, the lesson
// `faces-everywhere`, the badges manju-face-painter / thing-namer / sorry-sayer, and three posts on もちグラム.
//   node scripts/make-show-video.mjs face-manju ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, bob, within, shaken, jolt, sweat, rec, ctaScene, band, tone, shifted, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "donut";
const EATER = "ramen"; // "eat first, photos later"
const MAKER = "volcano"; // steamed them over its own mood
const RED = "#ff3b4e";
const BUN = "#dba066";
const BOX = 12; // manju to a box
const NAME_DAYS = [2, 3, 5, 9, 12]; // the days of the montage

const TEXT = {
  ja: {
    channel: "ドーナツもちの きんきゅう どうが", alert: "きんきゅう", tick: "きんきゅう　そくほう　きんきゅう　そくほう　",
    open: "きんきゅう じたい です！\nおみやげを あけました！", souvenir: "おんせん みやげ：おおもちさま まんじゅう 12こ", eyes: "めが あった！！",
    how: "たべかたを ためします！",
    head: "あたまから", headNo: "かわいそう！", bottom: "おしりから", bottomNo: "しつれい！",
    back: "うしろを むかせる", backNo: "うしろにも かお！", shut: "めを つぶる", shutNo: "みられてる…！",
    ramenIn: "のびる まえに くえ！", notSoft: "まんじゅうは\nのびません！", watch: "みてろ。こう やって…", kyun: "きゅん", tomorrow: "…あしたに する。",
    volcanoIn: "たべる ために\nつくったんだが！？", calm: "おちついて ください！", notAngry: "おこって ないよ。\n…まだ。", steamed: "まんじゅう：むしたてに なった", cant: "…むりだ。", nobody: "だれも たべられない",
    day: "{n}にちめ", name: "なまえが ついた", nameIs: "まんちゃん", bed: "ベッドが できた", birthday: "たんじょうびを いわった",
    vote: "まちの マスコットに えらばれた", first: "1い", goods: "まんちゃんの まんじゅう、はつばい", again: "これも たべられない！",
    fan: "あ、ドーナツもち！", cute: "かわいい…\nたべられない…", me: "……ぼく！？", final: "きんきゅう じたい です！！", nextUp: "つぎの きんきゅう：ぼくにも かおが ある",
    ctaLine: "きみの もちにも かおが ある：むりょうで あそぶ",
  },
  en: {
    channel: "Donut Mochi's Emergency Video", alert: "EMERGENCY", tick: "EMERGENCY   BREAKING   EMERGENCY   BREAKING   ",
    open: "This is an EMERGENCY!\nI opened the souvenir!", souvenir: "Hot-spring souvenir: 12 Great Mochi buns", eyes: "THEY LOOKED AT ME!!",
    how: "Testing ways to eat one!",
    head: "Head first", headNo: "TOO CRUEL!", bottom: "Bottom first", bottomNo: "TOO RUDE!",
    back: "Turn it round", backNo: "A FACE ON THE BACK!", shut: "Eyes shut", shutNo: "STILL LOOKING...!",
    ramenIn: "Eat it before\nit goes soft!", notSoft: "Buns do not\ngo soft!", watch: "Watch. You just...", kyun: "AWW", tomorrow: "...I'll do it tomorrow.",
    volcanoIn: "I MADE those\nto be EATEN!?", calm: "Please calm down!", notAngry: "I'm not angry.\n...Yet.", steamed: "The buns: freshly steamed", cant: "...I can't.", nobody: "NOBODY CAN EAT IT",
    day: "DAY {n}", name: "It got a name", nameIs: "Bunbun", bed: "It got a bed", birthday: "It had a birthday",
    vote: "Voted the town's mascot", first: "1st", goods: "On sale: a bun of Bunbun", again: "CAN'T EAT THAT EITHER!",
    fan: "Oh! Donut Mochi!", cute: "So cute...\nI couldn't eat it...", me: "......ME!?", final: "This is an EMERGENCY!!", nextUp: "Next emergency: I have a face too",
    ctaLine: "Your mochi has a face too: play FREE",
  },
};

// ------------------------------------------------------------------ the manju, the table, the alarm

/**
 * One おおもちさま manju: a brown bun with the stone statue's calm smile. `look` is where its eyes go (x, y in -1…1),
 * `shine` the stars in them, `shut` for asleep, `glow` for eyes that show in the dark, `back` the face on its back.
 */
function manju(g, x, y, r, { look = [0, 0], shine = 0, shut = false, glow = false, back = false, rot = 0, sx = 1, sy = 1, alpha = 1 } = {}) {
  const c = g.c;
  g.at(x, y, { rot, sx, sy, alpha }, () => {
    if (!glow && !rot) g.oval(0, r * 0.52, r * 0.92, r * 0.13, "rgba(90,58,44,0.2)", null, 0);
    c.beginPath();
    c.ellipse(0, 0, r, r * 0.8, 0, Math.PI, 0);
    c.lineTo(r * 0.93, r * 0.36);
    c.quadraticCurveTo(0, r * 0.66, -r * 0.93, r * 0.36);
    c.closePath();
    g.paint(glow ? "#2a1f26" : BUN, glow ? "#2a1f26" : INK, Math.max(3, r * 0.07));
    if (!glow) {
      c.beginPath();
      c.ellipse(-r * 0.36, -r * 0.44, r * 0.3, r * 0.12, -0.5, 0, Math.PI * 2);
      g.paint("rgba(255,255,255,0.4)", null, 0);
    }
    const ex = look[0] * r * 0.07, ey = look[1] * r * 0.06;
    for (const side of [-1, 1]) {
      const px = side * r * 0.34 + ex, py = -r * 0.12 + ey;
      if (shut) {
        c.beginPath();
        c.arc(px, py - r * 0.03, r * 0.09, 0.15 * Math.PI, 0.85 * Math.PI);
        g.paint(null, INK, Math.max(2.5, r * 0.05));
      } else {
        g.oval(px, py, r * (0.09 + shine * 0.05), r * (0.11 + shine * 0.05), glow ? "#fff" : INK, null, 0);
        if (!glow) g.oval(px - r * 0.03, py - r * 0.04, r * (0.03 + shine * 0.03), r * (0.03 + shine * 0.03), "#fff", null, 0);
        if (shine > 0.5) g.star(px + r * 0.05, py + r * 0.04, r * 0.035, "#fff");
      }
    }
    if (!glow) {
      for (const side of [-1, 1]) g.oval(side * r * 0.56, r * 0.1, r * 0.13, r * 0.08, "rgba(255,120,130,0.55)", null, 0);
      c.beginPath();
      if (back) c.arc(0, r * 0.02, r * 0.1, 0, Math.PI * 2); // the one on the back says "oh"
      else c.arc(0, r * 0.0, r * 0.2, 0.2 * Math.PI, 0.8 * Math.PI);
      g.paint(null, INK, Math.max(2.5, r * 0.055));
    }
  });
}

/** The room of the emergency videos, with a table across the bottom that the camera looks down on. */
function room(g, table = 660) {
  g.fill("#fff3d6");
  for (let i = 0; i < 9; i++) g.c.fillStyle = i % 2 ? "#ffd9a0" : "#ffe9c4", g.c.fillRect(i * 60, 0, 60, table);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) g.star(30 + i * 60, 60 + j * 96, 9, "#ffb85c");
  g.line(0, table, W, table, INK, 5);
}
function tableTop(g, table = 660) {
  g.c.fillStyle = "#e7b98a";
  g.c.fillRect(0, table, W, H - table);
  g.line(0, table, W, table, INK, 5);
  for (let i = 0; i < 4; i++) g.line(0, table + 70 + i * 70, W, table + 70 + i * 70, "rgba(90,50,20,0.14)", 3);
}
/** The red strip of an emergency broadcast, and the light that goes with it. */
function alarm(g, s, strength = 1) {
  const { t, T } = s;
  const on = frac(t * 2.2) < 0.5;
  g.c.fillStyle = `rgba(255,40,60,${(on ? 0.16 : 0.04) * strength})`;
  g.c.fillRect(0, 0, W, H);
  g.rr(0, 96, W, 40, 0, RED, null, 0);
  const str = T.tick + T.tick + T.tick;
  g.text(str, -frac(t * 0.35) * (s.lang === "ja" ? 400 : 440), 117, 22, { fill: "#fff", align: "left", max: 4000 });
  g.oval(W - 44, 172, 20, 20, on ? "#ff5a6e" : "#7a1f2b", INK, 4);
  if (on) g.rays(W - 44, 172, { count: 8, a: "rgba(255,90,110,0.35)", b: "rgba(255,90,110,0)", turn: t, r: 70 });
}
const sub = (g, str, at, b, y = 250, size = 36) => b >= at && g.telop(str, W / 2, y, size, { fill: "#fff", edge: INK, scale: pop(b, at, 0.2), max: W - 40 });
const big = (g, s, str, at, y = 250, fill = "#ffe14d", size = null) => s.b >= at && g.telop(str, W / 2, y, size ?? (s.lang === "ja" ? 56 : 46), { fill, scale: slam(s.b, at), rot: -0.03, max: W - 30 });
const say = (g, str, x, y, b, from, to, opts = {}) => within(b, from, to) && g.bubble(str, x, y, { size: 27, max: 290, ...opts, scale: pop(b, from, 0.3) });
/** Steam off something hot: three wisps that rise and fade. */
function steam(g, x, y, t, scale = 1) {
  for (let i = 0; i < 3; i++) {
    const p = frac(t * 0.7 + i / 3);
    g.puff(x + (i - 1) * 26 * scale + Math.sin((t + i) * 3) * 6, y - p * 110 * scale, (14 + p * 16) * scale, 0.7 * (1 - p));
  }
}

// ------------------------------------------------------------------ the scenes

const OPENED = 4.5; // the cut to the open box
const cold = {
  id: "cold", beats: 8, chips: false,
  draw(g, s) {
    const { b, t, T } = s;
    if (b < 1) {
      g.fill(frac(t * 5) < 0.5 ? "#1a0508" : "#000");
      g.burst(W / 2, H / 2, 230, { fill: RED, scale: pop(b, 0.05, 0.3), rot: t });
      g.telop(T.alert, W / 2, H / 2, s.lang === "ja" ? 84 : 62, { fill: "#fff", scale: slam(b, 0.1), max: W - 60 });
      return;
    }
    if (b < OPENED) {
      shaken(g, 5, Math.floor(t * 20), () => {
        room(g, 1200);
        g.mochi(HOST, "hurt", W / 2 + Math.sin(t * 5) * 10, 1330, 820, { rot: Math.sin(t * 9) * 0.02 }); // far too close
      });
      sweat(g, 420, 620, b, 1.3);
      alarm(g, s);
      rec(g, s);
      big(g, s, T.open, 1.2, 280, "#fff", s.lang === "ja" ? 46 : 40);
      return;
    }
    // the box, from above: twelve, and every one of them is looking
    tableTop(g, 0);
    g.rr(44, 318, 452, 356, 18, "#8a5a3c", INK, 5);
    g.rr(58, 332, 424, 328, 10, "#fff6e0", INK, 4);
    for (let i = 0; i < BOX; i++) {
      const col = i % 4, row = Math.floor(i / 4);
      const at = OPENED + 0.2 + i * 0.07;
      const k = pop(b, at, 0.3);
      if (k > 0) manju(g, 112 + col * 105, 392 + row * 106, 43 * k, { shine: b >= 6 ? 1 : 0, look: [0, b >= 6 ? 0 : 0.6] });
    }
    g.chip(T.souvenir, W / 2, 268, { size: 20, fill: "#fff3c4", align: "center", scale: pop(b, OPENED + 0.1, 0.3) });
    alarm(g, s, 0.5);
    rec(g, s);
    big(g, s, T.eyes, 6, 780);
    if (b >= 6) g.flash(0.6 * (1 - seg(b, 6, 6.5)));
  },
};

// Four ways to eat it, five beats each: the plan, the try, and why not.
const TRIES = [["head", 0], ["bottom", 5], ["back", 10], ["shut", 15]];
const VERDICT = 2.6; // beats into a try
const bite = {
  id: "bite", beats: 20,
  draw(g, s) {
    const { b, t, T } = s;
    const n = Math.min(3, Math.floor(b / 5));
    const k = b - n * 5; // beats into this try
    const no = k >= VERDICT;
    const dark = n === 3 ? ease.inOut(seg(k, 1, 1.6)) : 0;
    shaken(g, jolt(k, VERDICT, 12), Math.floor(t * 30), () => {
      room(g);
      g.mochi(HOST, no ? "hurt" : k > 1 ? "attack" : "idle", W / 2, 700 + (k > 1 && !no ? 26 : 0), 400, { ...bob(b), rot: no ? Math.sin(t * 18) * 0.03 : 0 });
      tableTop(g);
      const y = 800;
      if (n === 0) {
        // it looks up at whoever is about to bite its head
        manju(g, W / 2, y, 96, { look: [0, -1], shine: k > 1 ? 1 : 0 });
        if (within(k, 1, VERDICT)) g.at(W / 2, y - 150 + hop(b * 2) * 14, {}, () => { g.path([[-20, -50], [20, -50], [20, -10], [44, -10], [0, 36], [-44, -10], [-20, -10]]); g.paint(RED, INK, 4); });
      } else if (n === 1) {
        // upside down, and still smiling
        const turn = ease.inOut(seg(k, 0.6, 1.4)) * Math.PI;
        manju(g, W / 2, y - 14, 96, { rot: turn });
      } else if (n === 2) {
        // turned round: there is one on the back as well
        const turn = seg(k, 0.6, 1.6);
        const facing = turn < 0.5;
        manju(g, W / 2, y, 96, { sx: Math.max(0.06, Math.abs(Math.cos(turn * Math.PI))), back: !facing });
      } else {
        manju(g, W / 2, y, 96, {});
      }
    });
    if (dark) {
      g.c.fillStyle = `rgba(20,12,22,${0.94 * dark})`;
      g.c.fillRect(0, 0, W, H);
      manju(g, W / 2, 800, 96, { glow: true, alpha: dark }); // two eyes in the dark
    }
    alarm(g, s, 0.3);
    rec(g, s);
    if (b < 1.4) sub(g, T.how, 0, b, 250, 40);
    TRIES.forEach(([key, when], i) => {
      if (b < when + 0.3) return;
      const failed = b >= when + VERDICT;
      g.chip(`${i + 1}. ${T[key]}`, 24, 170 + i * 48, { size: 21, fill: failed ? "#ffd0d6" : "#fff", scale: pop(b, when + 0.3, 0.25) });
      if (failed) g.line(30, 170 + i * 48, 30 + (s.lang === "ja" ? 150 : 170), 170 + i * 48, RED, 4);
    });
    if (no) g.telop(T[`${TRIES[n][0]}No`], W / 2, 672, s.lang === "ja" ? 58 : 44, { fill: n === 3 ? "#fff" : "#ffe14d", scale: slam(k, VERDICT), rot: -0.04, max: W - 30 });
    if (no) g.flash(0.4 * (1 - seg(k, VERDICT, VERDICT + 0.4)));
  },
};

const CLOSE = [8, 11]; // the look they exchange
const ramen = {
  id: "ramen", beats: 16,
  draw(g, s) {
    const { b, t, T } = s;
    if (within(b, CLOSE[0], CLOSE[1])) {
      // as Ramen Mochi sees it: far too close, and sparkling
      g.fill("#ffd9e6");
      g.rays(W / 2, 520, { turn: t * 0.5, a: "#ffe3ee", b: "#ffcfe0" });
      for (let i = 0; i < 9; i++) g.heart(40 + rnd(i) * (W - 80), H - frac(rnd(i + 3) + (b - CLOSE[0]) * 0.16 * (1 + rnd(i))) * (H + 60), 16 + rnd(i + 7) * 12, i % 2 ? "#ff8fa3" : "#fff", 1);
      manju(g, W / 2, 560 + Math.sin(t * 3) * 6, 190 * lerp(0.9, 1.06, seg(b, CLOSE[0], CLOSE[1])), { shine: 1 });
      for (const [x, y, r] of [[96, 300, 26], [440, 250, 20], [452, 700, 24], [80, 760, 18]]) g.star(x, y, r * (0.7 + 0.3 * hop(b * 2, x)), "#fff", { rot: t });
      if (b >= 9) g.telop(T.kyun, W / 2, 250, s.lang === "ja" ? 100 : 96, { fill: "#ff6b8b", scale: slam(b, 9), rot: -0.06 });
      return;
    }
    const inK = ease.back(seg(b, 0, 0.7));
    const lift = ease.inOut(seg(b, 5.6, 7.2)) * (1 - ease.inOut(seg(b, CLOSE[1], CLOSE[1] + 0.8)));
    const beaten = b >= CLOSE[1];
    shaken(g, jolt(b, 0.3, 14), Math.floor(t * 30), () => {
      room(g);
      g.mochi(HOST, within(b, 3, 5) ? "attack" : beaten ? "win" : "idle", 150, 700, 340, { ...bob(b) });
      g.mochi(EATER, beaten ? "hurt" : within(b, 0.3, 2.6) || within(b, 5.4, 8) ? "attack" : "idle", lerp(760, 390, inK), 700, 380, { flip: true, ...bob(b, 0.5), rot: beaten ? -0.05 : 0 });
      tableTop(g);
      manju(g, lerp(W / 2, 360, lift), lerp(800, 560, lift), lerp(96, 70, lift), { look: [lift, -lift * 0.6], shine: lift });
    });
    if (within(b, 0.3, 5.4) || beaten) steam(g, 390, 330, t, 0.9);
    rec(g, s);
    say(g, T.ramenIn, 350, 250, b, 0.4, 3, { side: 1, size: 30 });
    say(g, T.notSoft, 170, 300, b, 3, 5.4, { side: -1 });
    say(g, T.watch, 350, 250, b, 5.6, CLOSE[0], { side: 1 });
    say(g, T.tomorrow, 340, 280, b, 12, 16, { side: 1 });
    if (beaten) sweat(g, 470, 380, b - CLOSE[1], 1);
  },
};

const HEAT = 4.6; // Volcano Mochi is told to calm down
const volcano = {
  id: "volcano", beats: 12,
  draw(g, s) {
    const { b, t, T } = s;
    const inK = ease.back(seg(b, 0, 0.7));
    const hot = b >= HEAT, soft = b >= 8.4;
    shaken(g, jolt(b, 0.3, 16) + jolt(b, HEAT, 12), Math.floor(t * 30), () => {
      room(g);
      g.mochi(MAKER, soft ? "hurt" : hot ? "idle" : "attack", lerp(-200, 132, inK), 700, 400, { ...bob(b, 0.2) });
      g.mochi(HOST, within(b, 3, HEAT) ? "attack" : "hurt", 310, 700, 280, { ...bob(b) });
      g.mochi(EATER, "idle", 452, 700, 300, { flip: true, ...bob(b, 0.5) });
      tableTop(g);
      for (const [x, y, r] of [[150, 800, 60], [270, 836, 70], [396, 800, 60]]) manju(g, x, y, r, { look: [x < 200 ? -0.6 : x > 300 ? 0.6 : 0, -0.8] });
    });
    if (hot) {
      g.c.fillStyle = `rgba(255,90,60,${0.18 * (1 - seg(b, HEAT, 8))})`;
      g.c.fillRect(0, 0, W, H);
      steam(g, 132, 300, t, 1.3);
      for (const x of [150, 270, 396]) steam(g, x, 760, t + x, 0.8);
    }
    rec(g, s);
    say(g, T.volcanoIn, 230, 230, b, 0.4, 3, { side: -1, size: 30, max: 330 });
    say(g, T.calm, 330, 330, b, 3, HEAT, { side: 0 });
    say(g, T.notAngry, 220, 230, b, HEAT + 0.1, 8.2, { side: -1, size: 30 });
    if (within(b, 6.2, 10)) g.chip(T.steamed, W / 2, 612, { size: 22, fill: "#fff3c4", align: "center", scale: pop(b, 6.2, 0.3) });
    say(g, T.cant, 200, 250, b, 8.6, 12, { side: -1 });
    big(g, s, T.nobody, 10, 672);
    if (hot) g.flash(0.5 * (1 - seg(b, HEAT, HEAT + 0.4)), "#ffb0a0");
  },
};

// The days after: one page of the calendar each, 4.5 beats a page and a little longer for the last.
const PAGES = [["name", 0], ["bed", 4.5], ["birthday", 9], ["vote", 13.5], ["goods", 18]];
const days = {
  id: "days", beats: 24,
  draw(g, s) {
    const { b, t, T } = s;
    const n = PAGES.reduce((m, [, at], i) => (b >= at ? i : m), 0);
    const [key, from] = PAGES[n];
    const k = b - from;
    g.fill(["#ffe9f0", "#e6f1ff", "#fff3c4", "#e2f6e6", "#ffe6d4"][n]);
    g.rays(W / 2, 560, { turn: t * 0.3, a: "rgba(255,255,255,0.5)", b: "rgba(255,255,255,0)" });
    // the page
    g.at(W / 2, 560, { scale: lerp(0.86, 1, ease.out(seg(k, 0, 0.3))), rot: (n % 2 ? 1 : -1) * 0.02 }, () => {
      g.rr(-220, -250, 440, 500, 26, "#fffdf8", INK, 5);
      g.rr(-220, -250, 440, 76, 26, RED, INK, 5);
      g.c.fillStyle = RED;
      g.c.fillRect(-217.5, -200, 435, 28);
      g.text(T.day.replace("{n}", String(NAME_DAYS[n])), 0, -210, 40, { fill: "#fff", max: 380 });
      const y = 60;
      if (key === "name") {
        manju(g, 0, y, 110, { shine: 1 });
        g.at(96, y + 120, { rot: -0.1, scale: pop(k, 0.8, 0.3) }, () => { g.rr(-92, -30, 184, 60, 12, "#ffe14d", INK, 4); g.text(T.nameIs, 0, 2, 32, { max: 164 }); });
      } else if (key === "bed") {
        g.rr(-150, y + 10, 300, 110, 16, "#c98b5a", INK, 5); // a matchbox of a bed
        g.rr(-170, y - 40, 60, 160, 14, "#c98b5a", INK, 5);
        manju(g, -20, y + 6, 84, { shut: true });
        g.rr(-60, y + 26, 214, 84, 14, "#a9dfc4", INK, 5);
        for (let i = 0; i < 3; i++) g.text("z", 110 + i * 26, y - 70 - i * 34 - frac(t) * 8, 30 + i * 8, { fill: "#8f87cf" });
      } else if (key === "birthday") {
        for (let i = 0; i < 12; i++) g.star(-190 + rnd(i) * 380, -130 + frac(rnd(i + 5) + k * 0.2 * (1 + rnd(i))) * 330, 11, ["#ff5a6e", "#ffd23f", "#4db8ff"][i % 3], { rot: t * 3 + i });
        manju(g, 0, y + 20, 104, { shine: 1 });
        g.path([[-36, y - 64], [0, y - 150], [36, y - 64]]); g.paint("#ff8fa3", INK, 4); // a party hat
        g.oval(0, y - 152, 12, 12, "#ffe14d", INK, 3.5);
        g.rr(120, y + 60, 12, 54, 4, "#fff", INK, 3.5); g.oval(126, y + 46 - hop(b * 2) * 4, 8, 12, "#ffb347", INK, 3); // one candle
      } else if (key === "vote") {
        for (let i = 0; i < 12; i++) g.star(-190 + rnd(i + 20) * 380, -130 + frac(rnd(i + 9) + k * 0.2 * (1 + rnd(i))) * 330, 10, ["#ff8fa3", "#a9dfc4", "#ffd23f"][i % 3], { rot: t * 3 + i });
        g.rr(-80, y + 60, 160, 130, 10, "#ffe14d", INK, 5); // the top of the podium
        g.text(T.first, 0, y + 126, 44, { max: 140 });
        manju(g, 0, y + 6, 90, { shine: 1 });
        g.path([[-44, y - 66], [-44, y - 112], [-22, y - 88], [0, y - 120], [22, y - 88], [44, y - 112], [44, y - 66]]); g.paint("#ffd34d", INK, 4); // a crown
      } else {
        // a manju of the manju: the little ones wear its face
        manju(g, -84, y + 30, 92, { look: [1, 0.4], shine: 1 });
        for (const [x, yy, r] of [[84, y + 78, 40], [150, y + 20, 34], [70, y - 14, 30]]) manju(g, x, yy, r, { look: [-1, 0] });
        g.at(120, y + 150, { rot: 0.06 }, () => { g.rr(-70, -22, 140, 44, 10, "#fff3c4", INK, 4); g.text("NEW", 0, 2, 26, { fill: RED, max: 120 }); });
      }
    });
    rec(g, s);
    g.telop(T[key], W / 2, 250, s.lang === "ja" ? 40 : 36, { fill: "#fff", edge: INK, scale: pop(k, 0.2, 0.25), max: W - 40 });
    if (key === "name") g.mochi(HOST, "win", 84, 944 - hop(b) * 14, 190, {});
    if (key === "bed") { g.mochi(HOST, "idle", 84, 944, 190, {}); g.mochi(EATER, "idle", 462, 944, 190, { flip: true }); } // on tiptoe
    if (key === "vote") g.mochi(MAKER, "win", 462, 944 - hop(b) * 14, 190, { flip: true });
    if (key === "birthday") { g.mochi(HOST, "win", 76, 944 - hop(b) * 16, 180, {}); g.mochi(EATER, "win", 466, 944 - hop(b, 0.5) * 16, 180, { flip: true }); }
    if (key === "goods") {
      g.mochi(HOST, k >= 3 ? "hurt" : "idle", 84, 944, 190, {});
      g.mochi(MAKER, "win", 462, 944 - hop(b) * 10, 190, { flip: true }); // its stand, its idea
      if (k >= 3) g.telop(T.again, W / 2, 880, s.lang === "ja" ? 48 : 38, { fill: "#ffe14d", scale: slam(k, 3), rot: -0.03, max: W - 30 });
    }
    if (k < 0.3) g.flash(0.5 * (1 - seg(k, 0, 0.3)));
  },
};

const ME = 6; // Donut Mochi works out who "it" is
const twist = {
  id: "twist", beats: 14, blink: 0,
  draw(g, s) {
    const { b, t, T } = s;
    if (b >= 13.5) return g.fill("#000");
    const inK = ease.out(seg(b, 0.2, 1.2));
    const panic = b >= 8;
    const zoom = ease.out(seg(b, ME, ME + 0.5));
    shaken(g, jolt(b, ME, 12) + (panic ? 4 : 0), Math.floor(t * 20), () => {
      room(g, 800);
      g.c.fillStyle = "#c98b5a";
      g.c.fillRect(0, 800, W, H - 800);
      g.line(0, 800, W, 800, INK, 5);
      g.mochi(HOST, b >= ME ? "hurt" : "win", lerp(280, 262, zoom), 800 + zoom * 40, lerp(400, 450, zoom), { ...bob(b, 0, b >= ME ? 0.02 : 0.06), rot: panic ? Math.sin(t * 16) * 0.03 : 0 });
      g.mochi("gelato", b >= 3 ? "win" : "idle", lerp(-140, 84, inK), 900, 240, { ...bob(b, 0.4) });
      // Bunbun on its cushion, with its crown, watching
      g.rr(398, 846, 130, 34, 16, "#ff8fa3", INK, 4);
      manju(g, 463, 818, 52, { look: [b >= 10.4 ? -1 : 0, b >= 10.4 ? -0.6 : 0], shine: b >= 10.4 ? 1 : 0 });
      g.path([[441, 781], [441, 759], [452, 771], [463, 755], [474, 771], [485, 759], [485, 781]]); g.paint("#ffd34d", INK, 3);
    });
    if (within(b, 3, ME + 2)) for (let i = 0; i < 4; i++) g.heart(150 + i * 26, 600 - frac(t * 0.6 + i / 4) * 150, 12, "#ff8fa3", 1 - frac(t * 0.6 + i / 4));
    if (panic) alarm(g, s);
    rec(g, s);
    say(g, T.fan, 170, 560, b, 0.8, 3, { side: -1 });
    say(g, T.cute, 170, 540, b, 3.2, 8, { side: -1, size: 30 });
    if (within(b, ME, 8)) g.telop(T.me, W / 2, 250, 66, { fill: "#fff", edge: INK, scale: slam(b, ME), max: W - 60 });
    if (panic) big(g, s, T.final, 8, 260, "#fff", s.lang === "ja" ? 50 : 42);
    if (b >= 10.6) g.chip(T.nextUp, W / 2, 896, { size: 20, fill: "#ffe14d", align: "center", scale: pop(b, 10.6, 0.3) });
    if (b >= ME) sweat(g, 410, 470, b - ME, 1.2);
    if (panic) g.flash(0.5 * (1 - seg(b, 8, 8.4)));
  },
};

// ------------------------------------------------------------------ the sound
// Its own tune, in A minor for the alarm and its relative C major once the manju has a name: the same notes, calmer.

const KEY = ["A3", "B3", "C4", "D4", "E4", "F4", "G4", "G#4", "A4", "B4", "C5", "D5", "E5", "F5", "G5", "G#5", "A5"];
const WAIL = ["c-ca8-a-", "c-b9c---", "d-dca-c-", "b-978---"]; // over Am, E, Dm, E
const LULL = ["a-cea-c-", "b-dbe---", "d-cab-9-", "a-c-a---"]; // over C, G, F, C
const SIREN = { voices: [0, 1, 2, 3].map((i) => ({ w: "p50", f: i % 2 ? 587 : 784, t: i * 0.2, d: 0.18, v: 0.32, env: "hold" })) };
const NOPE = { voices: [...tone("p25", 330, 196, 0.22, 0.3), ...shifted(tone("p25", 262, 147, 0.3, 0.3), 0.6), { w: "noise", f: 1400, f2: 500, t: 0, d: 0.1, v: 0.25 }] };
const SPARKLE = { voices: [0, 1, 2, 3, 4].map((i) => ({ w: "tri", f: note(["E6", "G6", "B6", "E7", "G7"][i]), t: i * 0.07, d: 0.5, v: 0.28, env: "decay" })) };
const HISS = { voices: [{ w: "noise", f: 5200, f2: 2400, t: 0, d: 0.9, v: 0.3 }, ...tone("soft", 300, 520, 0.9, 0.12)] };
const PAGE = { voices: [{ w: "noise", f: 3000, f2: 900, t: 0, d: 0.09, v: 0.3 }, { w: "tri", f: note("E5"), t: 0.05, d: 0.3, v: 0.4, env: "decay" }] };
const SAG = { voices: [...tone("p25", 247, 233, 0.45, 0.2, { env: "hold" }), ...tone("tri", 123, 117, 0.45, 0.4, { env: "hold" }), ...shifted(tone("p25", 220, 196, 0.9, 0.2), 1.2), ...shifted(tone("tri", 110, 98, 0.9, 0.4), 1.2)] };
const wail = (beats, drums = "k.h.k.hs", lead = 0.24) => band(beats, { chords: ["Am", "E", "Dm", "E"], drums, bass: 0.46, bassStyle: "octave", arp: 0.1, arpStyle: "updown", scale: KEY, melody: WAIL, wave: "p50", lead });

const MUSIC = {
  cold: (beats) => wail(beats, "k.k.k.k.", 0.2),
  bite: (beats) => wail(beats),
  ramen: (beats) => [
    ...band(CLOSE[0], { chords: ["Am", "Dm", "E", "Am"], drums: "k.hsk.hs", bass: 0.46, bassStyle: "walk", arp: 0.09, arpStyle: "pluck", scale: KEY, melody: ["8-8ac-a-", "b-bdb-a-", "9-7-9-c-", "a-8-----"], wave: "p25", lead: 0.22 }),
    ...shifted(band(CLOSE[1] - CLOSE[0], { chords: ["C", "F"], drums: "........", bass: 0.2, bassStyle: "root", arp: 0.07, arpStyle: "pad", scale: KEY, melody: ["a-c-e-g-", "d-c-a---"], wave: "tri", lead: 0.3 }), CLOSE[0]),
    ...shifted(band(beats - CLOSE[1], { chords: ["Am", "E"], drums: "k...s...", bass: 0.4, bassStyle: "root", arp: 0, scale: KEY, melody: ["8---7---", "4-------"], wave: "p25", lead: 0.2 }), CLOSE[1]),
  ],
  volcano: (beats) => band(beats, { chords: ["Dm", "E", "Dm", "E"], drums: "t.t.k.ts", bass: 0.5, bassStyle: "pulse", arp: 0.08, arpStyle: "strum", scale: KEY, melody: ["3-5-8-5-", "4-7-9---", "5-8-b-8-", "9-7-4---"], wave: "p50", lead: 0.22 }),
  days: (beats) => band(beats, { chords: ["C", "G", "F", "C"], drums: "k.h.s.h.", bass: 0.42, bassStyle: "walk", arp: 0.1, arpStyle: "pluck", scale: KEY, melody: LULL, wave: "p25", lead: 0.24 }),
  twist: (beats) => [
    ...band(8, { chords: ["C", "G", "F", "E"], drums: "........", bass: 0.3, bassStyle: "root", arp: 0.08, arpStyle: "pad", scale: KEY, melody: ["a-c-e-c-", "b-d-b---", "d-c-a-9-", "7-------"], wave: "tri", lead: 0.26 }),
    ...shifted(wail(beats - 8.6, "k.k.k.k."), 8),
  ],
  cta: (beats) => [
    ...band(beats - 1, { chords: ["C", "G", "F", "G"], drums: "k.h.s.hk", bass: 0.42, bassStyle: "octave", arp: 0.08, arpStyle: "strum", scale: KEY, melody: ["a-cea-c-", "b-dbe-g-", "d-cab-9-", "b-d-e-"], wave: "p50", lead: 0.22 }),
    ...shifted([{ w: "p50", f: note("A5"), t: 0, d: 0.7, v: 0.26 }, { w: "p25", f: note("C#5"), t: 0, d: 0.7, v: 0.2 }, { w: "tri", f: note("A2"), t: 0, d: 0.8, v: 0.6 }], beats - 1), // it ends in A major: all clear
  ],
};
const CUES = {
  cold: (T) => [[0, SIREN, 0.8], [0.1, "bighit", 0.7], [1.2, { say: T.open, who: "host" }, 0.5], [3, SIREN, 0.4], [OPENED, "open", 0.6], ...Array.from({ length: 6 }, (_, i) => [OPENED + 0.2 + i * 0.14, "pon", 0.3]), [6, "bighit", 0.9], [6, SPARKLE, 0.7], [6.1, { say: T.eyes, who: "host" }, 0.5]],
  bite: (T) => [
    [0, { say: T.how, who: "host" }, 0.45],
    ...TRIES.flatMap(([key, when]) => [[when + 0.3, "select", 0.4], [when + 1, "swish", 0.4], [when + VERDICT, "bighit", 0.7], [when + VERDICT, NOPE, 0.7], [when + VERDICT + 0.1, { say: T[`${key}No`], who: "host" }, 0.5]]),
    [11, "huh", 0.5], [16, "cloud", 0.5],
  ],
  ramen: (T) => [
    [0.2, "bighit", 0.8], [0.4, { say: T.ramenIn, who: "ramen" }, 0.6], [3, { say: T.notSoft, who: "host" }, 0.5], [5.6, { say: T.watch, who: "ramen", slow: true }, 0.5], [5.6, "swish", 0.4],
    [CLOSE[0], SPARKLE, 0.9], [9, "hello", 0.5], [9, "star", 0.5], [CLOSE[1], "thud", 0.5], [12, { say: T.tomorrow, who: "ramen", slow: true }, 0.5], [12.6, SAG, 0.8],
  ],
  volcano: (T) => [
    [0.2, "bighit", 0.9], [0.4, { say: T.volcanoIn, who: "volcano" }, 0.6], [3, { say: T.calm, who: "host" }, 0.5], [HEAT, "bighit", 0.8], [HEAT, HISS, 0.9], [HEAT + 0.2, { say: T.notAngry, who: "volcano", slow: true }, 0.5],
    [6.2, "pon", 0.5], [6.4, HISS, 0.5], [8.6, { say: T.cant, who: "volcano", slow: true }, 0.5], [10, "bighit", 0.7], [10.2, SAG, 0.7],
  ],
  days: (T) => [
    ...PAGES.flatMap(([, at]) => [[at, PAGE, 0.8], [at + 0.2, "pon", 0.4]]),
    [0.8, "good", 0.5], [5.4, { voices: tone("soft", 420, 300, 0.7, 0.18) }, 0.8], [9.6, "star", 0.5], [10, "hello", 0.4], [14, "win", 0.5], [14.4, "evolved", 0.4],
    [21, "bighit", 0.8], [21, NOPE, 0.7], [21.1, { say: T.again, who: "host" }, 0.5],
  ],
  twist: (T) => [
    [0.8, { say: T.fan, who: "gelato" }, 0.5], [0.8, "hello", 0.4], [3.2, { say: T.cute, who: "gelato", slow: true }, 0.5], [3.2, SPARKLE, 0.6],
    [ME, "huh", 0.7], [ME, "bighit", 0.6], [ME + 0.2, { say: T.me, who: "host", slow: true }, 0.5], [8, SIREN, 0.8], [8, "bighit", 0.9], [8.1, { say: T.final, who: "host" }, 0.55],
    [10.4, "select", 0.5], [10.6, "pon", 0.5], [12, SIREN, 0.4], [13.5, "select", 0.5],
  ],
  cta: () => [[0.1, "evolved", 0.4], [1.3, "pon", 0.5]],
};

export const show = makeShow({
  id: "face-manju",
  host: HOST,
  text: TEXT,
  cast: [EATER, MAKER, "gelato"],
  scenes: [cold, bite, ramen, volcano, days, twist, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("G5"), ramen: note("E4"), volcano: note("A3"), gelato: note("C5") },
  blink: 0.2,
  bar: RED,
  bpm: 132,
});

export { TEXT, BOX, NAME_DAYS };
