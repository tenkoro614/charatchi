// "Things every 2nd grader does" (しょうがく 2ねんせい あるある), on Mochi So Relatable: Yomogi Mochi and its childhood
// rival Rocket Mochi (public/cast.js) as second graders, in yellow school hats with randoseru on their backs.
// Five things every second grader does:
//   1. It jumps in every puddle: a big one, a tiny one, and the deepest one, until only its hat is showing.
//   2. Off the white line is LAVA: it balances along the road's edge line, misses the gap, burns ("I'm dead…"),
//      and stands up: "That didn't count!"
//   3. It fights an invisible enemy with its umbrella. Rocket runs in with a beam, and the argument starts:
//      "I had a barrier!" "Beam through barriers!" "INFINITY barrier!" "Infinity plus one!" It is still going today.
//   4. "Any handouts today?" "Nope!" The randoseru, upside down: four crumpled handouts, a treasure stone, and the
//      pool notice from three weeks ago. The pool is tomorrow.
//   5. After the pool it comes home in somebody else's pants: the name tag says ROCKET. At Rocket's house the tag
//      says MOCHI ("I changed FIRST!"). Both look down at their tags: "Oh well!"
// The one grown-up is Mom, off-screen, in a speech bubble.
// Its music is its own, at 160 BPM: a school march in F on a recorder, a school chime at the start, a lava rumble in D
// minor, a hero tune in B flat for the fight, a curious plucked part for the bag, and a card that ends on F.
//   node scripts/make-show-video.mjs second-grade ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { hop, bob, within, shaken, jolt, sweat, room, ctaScene, band, shifted, tone, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "mochi";
const RIVAL = "rocket";

// ------------------------------------------------------------------ what they wear

/** The yellow school hat: a round crown and a brim all the way round. (The other あるある episodes wear it too.) */
export const schoolHat = (g, { mid, top, head }) => {
  const y = head.brim;
  const ry = Math.max(44, y - top + 14);
  g.oval(mid, y + 2, head.wide * 0.74, 12, "#ffcf33", INK, 4);
  g.c.beginPath();
  g.c.ellipse(mid, y, head.wide * 0.52, ry, 0, Math.PI, 0);
  g.c.closePath();
  g.paint("#ffdb4d", INK, 4);
  g.rr(mid - head.wide * 0.5, y - 14, head.wide, 10, 4, "#f2b632", null, 0);
  g.line(mid - head.wide * 0.5, y - 14, mid + head.wide * 0.5, y - 14, INK, 2.5);
};

/** A randoseru: on the back when seen from behind, and the shoulder straps from the front. */
const randoseru = (fill, dark) => (g, { mid, back, head }) => {
  if (back) {
    g.rr(mid - 52, head.eyes - 6, 104, 100, 18, fill, INK, 4);
    g.rr(mid - 52, head.eyes - 6, 104, 62, 18, dark, INK, 4);
    g.rr(mid - 9, head.eyes + 44, 18, 14, 4, "#f2b632", INK, 3);
    g.line(mid - 36, head.eyes + 4, mid - 36, head.eyes + 40, "rgba(255,255,255,0.45)", 4);
    return;
  }
  // the straps down the front to under the arms, below the cheeks, each with a gold buckle
  for (const side of [-1, 1]) {
    g.line(mid + side * 50, head.eyes + 34, mid + side * 58, head.eyes + 80, INK, 14);
    g.line(mid + side * 50, head.eyes + 34, mid + side * 58, head.eyes + 80, dark, 8);
    g.rr(mid + side * 54 - 6, head.eyes + 52, 12, 10, 2, "#f2b632", INK, 2);
  }
};
const BAG_M = randoseru("#e8545f", "#c23b48");
const BAG_R = randoseru("#3c5a9a", "#2b3f6e");

/** The top of the randoseru, peeking out behind the head of a mochi seen from the front. */
const bagTop = (fill) => (g, { mid, back, head }) => {
  if (back) return;
  g.rr(mid - 90, head.eyes + 8, 180, 72, 14, fill, INK, 4);
};

/** Pants with a name tag on the front, `tag` being whose name is on it. */
const pants = (tag, fill, { rx = 78, ry = 64 } = {}) => (g, { mid, back }) => {
  const c = g.c;
  const waist = 178;
  c.save();
  c.beginPath();
  c.ellipse(mid, 150, rx, ry, 0, 0, Math.PI * 2);
  c.clip();
  c.fillStyle = fill;
  c.fillRect(mid - rx - 10, waist, rx * 2 + 20, 80);
  c.fillStyle = "rgba(255,255,255,0.55)";
  for (let i = -3; i <= 3; i++) c.fillRect(mid + i * 22 - 4, waist, 8, 80);
  c.restore();
  const a = Math.asin((waist - 150) / ry);
  c.beginPath();
  c.ellipse(mid, 150, rx, ry, 0, a, Math.PI - a);
  g.paint(null, INK, 4);
  g.line(mid - rx * Math.cos(a), waist, mid + rx * Math.cos(a), waist, INK, 4);
  if (!back) {
    g.rr(mid - 30, waist + 7, 60, 20, 4, "#fffdf6", INK, 2.5);
    g.text(tag, mid, waist + 17, 13, { max: 52 });
  }
};

/** A mochi in its school things; `extra` is anything else it has on. */
function kid(g, id, pose, x, y, h, opts = {}, extra = []) {
  const fill = id === RIVAL ? "#3c5a9a" : "#e8545f";
  if (!pose.startsWith("back")) {
    // the randoseru behind the head: the same box as the mochi, its picture left out, then the mochi over it
    g.mochi(id, pose, x, y, h, { ...opts, alpha: 0.0001, wear: [(pen, at) => ((pen.c.globalAlpha = 1), bagTop(fill)(pen, at))] });
  }
  g.mochi(id, pose, x, y, h, { ...opts, wear: [...extra, id === RIVAL ? BAG_R : BAG_M, schoolHat] });
}

const TEXT = {
  ja: {
    channel: "もちの あるある", make: "2ねんせいの ころの\nはなし するね！",
    title1: "しょうがく", title2: "2ねんせい\nあるある", title3: "ぜんぶ わかる？", wild: "あるある",
    l1: "あるある 1", l2: "あるある 2", l3: "あるある 3", l4: "あるある 4", l5: "あるある 5",
    puddle: "みずたまりに\nはいりがち", tiny: "ちいさくても はいる", deep: "いちばん ふかいのにも", splash: "ちゃぽん ×", fun: "たのしい！", boots: "くつの なかまで\nプール",
    lava: "しろい せん いがいは\nマグマ", lavaChip: "ここから マグマ", careful: "そ〜っと…", jump: "とべ〜！", burnt: "やられた…", noCount: "いまのは\nノーカン！", rules: "ルールは\nじぶんで かえる",
    enemy: "みえない てきと\nたたかいがち", slash: "くらえ！\nかさ ぎり！", foes: "てき：0にん", beam: "ビーム！",
    argue: ["バリア\nはってた！", "バリア むこう\nビーム！", "むげん\nバリア！", "むげん\nたす 1！"], still: "この けんか\nいまも つづいています",
    print: "プリントは\nランドセルの そこ", mom: "おかあさん", anyPrint: "きょう プリント\nあった？", none: "ない！", really: "ほんとに？",
    crumpled: "くしゃくしゃ ×", stone: "たからもの", notice: "プールの おしらせ", due: "しめきり：きのう", weeks: "3しゅうかん まえ", tomorrow: "…あした プール だ",
    pantsLine: "なぜか ちがう こ の\nパンツで かえってくる", home: "ただいま〜", whose: "…その パンツ\nだれの？", tagM: "よもぎ", tagR: "ろけっと",
    tagSays: "なまえ：ろけっと", huh: "…？", noIdea: "ほんにんも わからない", rHouse: "そのころ ロケットの いえ", first: "いちばんに\nきがえた！",
    fastest: "いちばん はやく\nきがえた けっか", oh: "まあ いっか！", dontCare: "2ねんせいは\nきに しない",
    ctaLine: "パンツは かえそう。あそぶのは むりょう", next: "つぎの あるあるは？",
  },
  en: {
    channel: "Mochi So Relatable", make: "This is me\nin 2nd grade!",
    title1: "Things EVERY", title2: "2nd GRADER\ndoes", title3: "(you did too)", wild: "SO TRUE",
    l1: "#1", l2: "#2", l3: "#3", l4: "#4", l5: "#5",
    puddle: "Steps in\nEVERY puddle", tiny: "Even the tiny ones", deep: "Even the DEEPEST one", splash: "Splash ×", fun: "SO FUN!", boots: "There's a pool\nin my shoes",
    lava: "Off the white line\n= LAVA", lavaChip: "LAVA from here", careful: "Care-ful...", jump: "JUMP!", burnt: "I'm dead...", noCount: "That one\ndidn't count!", rules: "You make up\nthe rules",
    enemy: "Fights an\nINVISIBLE enemy", slash: "Take THIS!\nUmbrella slash!", foes: "Enemies: 0", beam: "BEAM!",
    argue: ["I had a\nBARRIER!", "Beam goes through\nbarriers!", "INFINITY\nbarrier!", "Infinity\nPLUS ONE!"], still: "This argument is\nstill going today",
    print: "The handout lives at\nthe bottom of the bag", mom: "Mom", anyPrint: "Any handouts\ntoday?", none: "Nope!", really: "Really?",
    crumpled: "Crumpled ×", stone: "treasure", notice: "POOL NOTICE", due: "DUE: YESTERDAY", weeks: "3 weeks old", tomorrow: "...the pool is\ntomorrow",
    pantsLine: "Comes home in\nSOMEONE ELSE'S pants", home: "I'm home!", whose: "...whose pants\nare those?", tagM: "YOMOGI", tagR: "ROCKET",
    tagSays: "Name: ROCKET", huh: "...?", noIdea: "No idea either", rHouse: "Meanwhile, at Rocket's", first: "I changed\nFIRST!",
    fastest: "That's what you get\nfor changing FIRST", oh: "Oh well!", dontCare: "2nd graders\ndon't care",
    ctaLine: "Give the pants back. The game is free", next: "More SO TRUE next?",
  },
};

/** What each of them comes home in: the other one's pants. */
const pantsOf = (T, whose) => (whose === HOST ? pants(T.tagR, "#ff9a8a") : pants(T.tagM, "#8fd3ff", { rx: 74, ry: 62 }));

// ------------------------------------------------------------------ props

/** A street of block walls and houses after the rain, the road from y 760 down, its white edge line at y 868. */
function street(g, { sky = ["#9fd8ff", "#eaf7ff"], line = true, gap = null } = {}) {
  const c = g.c;
  g.sky(sky[0], sky[1], 760);
  for (let i = 0; i < 3; i++) {
    const x = 20 + i * 180;
    g.rr(x, 420 + rnd(i + 3) * 40, 150, 260, 6, ["#fff3e0", "#e9f1ff", "#ffeef2"][i], INK, 4);
    g.path([[x - 16, 430 + rnd(i + 3) * 40], [x + 75, 350 + rnd(i + 3) * 40], [x + 166, 430 + rnd(i + 3) * 40]]);
    g.paint(["#e8545f", "#6f8fcf", "#7cc58f"][i], INK, 4);
    g.rr(x + 50, 500 + rnd(i + 3) * 40, 50, 44, 4, "#dff1ff", INK, 3);
  }
  // the block wall along the road
  g.rr(-10, 600, W + 20, 160, 0, "#cfc8bb", INK, 4);
  for (let row = 0; row < 4; row++) for (let i = -1; i < 7; i++) g.rr(i * 90 + (row % 2) * 45, 600 + row * 40, 90, 40, 0, null, "rgba(90,58,44,0.35)", 2);
  c.fillStyle = "#8d8f98";
  c.fillRect(0, 760, W, H - 760);
  g.line(0, 760, W, 760, INK, 4);
  if (line) {
    c.fillStyle = "#fffdf6";
    if (gap) {
      c.fillRect(0, 856, gap[0], 24);
      c.fillRect(gap[1], 856, W - gap[1], 24);
    } else c.fillRect(0, 856, W, 24);
  }
}

/** The road as it is in a second grader's head: lava, bubbling, everywhere but the white line. */
function lavaRoad(g, s, amount, gap) {
  if (amount <= 0) return;
  const c = g.c;
  c.save();
  c.globalAlpha = amount;
  const grad = c.createLinearGradient(0, 760, 0, H);
  grad.addColorStop(0, "#ff7a2f");
  grad.addColorStop(1, "#d8322c");
  c.fillStyle = grad;
  c.fillRect(0, 762, W, H - 762);
  for (let i = 0; i < 12; i++) {
    const p = (s.t * 0.7 + rnd(i)) % 1;
    g.oval(20 + rnd(i + 7) * (W - 40), 790 + rnd(i + 2) * 160, 10 + 14 * Math.sin(p * Math.PI), 6 + 8 * Math.sin(p * Math.PI), "#ffc94d", "rgba(90,58,44,0.5)", 2);
  }
  c.fillStyle = "#fffdf6";
  c.fillRect(0, 856, gap[0], 24);
  c.fillRect(gap[1], 856, W - gap[1], 24);
  g.line(0, 856, gap[0], 856, INK, 3);
  g.line(0, 880, gap[0], 880, INK, 3);
  g.line(gap[1], 856, W, 856, INK, 3);
  g.line(gap[1], 880, W, 880, INK, 3);
  c.restore();
}

/** A puddle on the road, with the sky in it. */
function puddle(g, x, y, rx, wobble = 0) {
  g.oval(x, y, rx + wobble * 6, rx * 0.22 + wobble * 2, "#6fb7e8", INK, 3.5);
  g.oval(x - rx * 0.3, y - rx * 0.05, rx * 0.3, rx * 0.05, "rgba(255,255,255,0.7)", null, 0);
}

/** Drops flying up out of a puddle at (x, y), `p` 0…1 through the splash. */
function splash(g, x, y, p, size = 1) {
  if (p <= 0 || p >= 1) return;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.1 + (0.8 * i) / 8);
    const d = 40 + 90 * size * p;
    g.oval(x - Math.cos(a) * d * 1.3, y - Math.sin(a) * d * 1.4 + 160 * size * p * p, 9 * size, 12 * size, "#8fd3ff", INK, 2.5);
  }
}

/** A closed umbrella held like a sword, from the hand at (x, y), pointing at angle `a`. */
function umbrella(g, x, y, a) {
  g.at(x, y, { rot: a }, () => {
    g.path([[0, -10], [150, -4], [168, 0], [150, 4], [0, 10]]);
    g.paint("#7cc58f", INK, 4);
    g.line(0, 0, -36, 0, INK, 6);
    g.c.beginPath();
    g.c.arc(-36, 14, 14, -Math.PI / 2, Math.PI, true);
    g.paint(null, INK, 6);
  });
}

/** A swish where the umbrella went. */
function slashMark(g, x, y, p, flip = 1) {
  if (p <= 0 || p >= 1) return;
  g.c.save();
  g.c.globalAlpha = 1 - p;
  g.c.beginPath();
  g.c.arc(x, y, 120, -1.2 * flip, (0.2 + p) * flip, flip < 0);
  g.paint(null, "#fffdf6", 14);
  g.c.restore();
}

/** A crumpled ball of handout. */
function crumpled(g, x, y, r, rot = 0) {
  g.at(x, y, { rot }, () => {
    g.path([[-r, -r * 0.3], [-r * 0.5, -r], [r * 0.3, -r * 0.8], [r, -r * 0.2], [r * 0.7, r * 0.8], [-r * 0.2, r], [-r * 0.9, r * 0.5]]);
    g.paint("#fffdf6", INK, 3.5);
    g.line(-r * 0.5, -r * 0.3, r * 0.2, r * 0.1, "rgba(90,58,44,0.45)", 2.5);
    g.line(r * 0.1, -r * 0.6, -r * 0.1, r * 0.5, "rgba(90,58,44,0.45)", 2.5);
  });
}

/** The living room at home; `evening` makes it the light after school. */
function livingRoom(g, { wall = "#fff1d9", floor = "#e2b88c", evening = false } = {}) {
  room(g, { wall, floor, floorY: 720 });
  g.rr(330, 230, 170, 150, 8, evening ? "#ffb47a" : "#bfe6ff", INK, 5);
  g.line(415, 230, 415, 380, INK, 4);
  g.rr(40, 260, 130, 90, 6, "#fffdf6", INK, 4); // the class timetable on the wall
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) g.rr(52 + k * 28, 272 + r * 24, 24, 18, 3, ["#ffd9d0", "#dff1ff", "#fff3c4"][(r + k) % 3], INK, 1.5);
  g.rr(-20, 640, 220, 80, 12, "#c98a5a", INK, 4); // a low shelf
}

/** Somebody off-screen to the right says `str` (Mom): her name on a chip, and the bubble's tail pointing out of shot. */
function offscreen(g, T, str, y, scale) {
  if (scale <= 0) return;
  g.bubble(str, 440, y, { size: 28, scale, max: 300, side: -0.4, fill: "#fff3f6" });
  g.chip(T.mom, W - 14, y - 2, { size: 18, align: "right", fill: "#ffd9e2", scale });
}

const CLIP = (g, y, draw) => {
  g.c.save();
  g.c.beginPath();
  g.c.rect(0, 0, W, y);
  g.c.clip();
  draw();
  g.c.restore();
};

// ------------------------------------------------------------------ the scenes

const open = {
  id: "open", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    shaken(g, jolt(b, 3, 14) + jolt(b, 4, 14) + jolt(b, 5, 14), Math.floor(s.t * 30), () => {
      g.rays(W / 2, 600, { turn: s.t * 0.6, a: "#bfe6a8", b: "#a5d98a" });
      g.dots("rgba(255,255,255,0.3)", 44, 5, s.t * 24);
      if (b < 3) {
        const up = ease.back(seg(b, 0, 0.9));
        kid(g, HOST, "win", W / 2, lerp(1500, 930, up), 480, { ...bob(b, 0, 0.08) });
        g.bubble(T.make, 270, 360, { size: 38, scale: pop(b, 0.7), max: 440 });
      } else {
        kid(g, HOST, "win", 120, lerp(1200, 905, ease.back(seg(b, 5.2, 6))), 220, { ...bob(b) });
        kid(g, RIVAL, "win", 400, lerp(1200, 905, ease.back(seg(b, 5.5, 6.3))), 220, { ...bob(b, 0.5) });
        g.telop(T.title1, W / 2, 262, 62, { fill: "#fff", scale: slam(b, 3) });
        g.telop(T.title2, W / 2, 420, s.lang === "ja" ? 96 : 84, { scale: slam(b, 4) });
        g.telop(T.title3, W / 2, 580, 60, { fill: "#fff", scale: slam(b, 5) });
        g.burst(432, 168, 74, { scale: pop(b, 6, 0.5), rot: 0.2 + 0.05 * Math.sin(b * 6) });
        g.telop(T.wild, 432, 168, 36, { fill: "#fff", scale: pop(b, 6, 0.5), rot: 0.2, max: 112 });
      }
    });
    if (b >= 3) g.flash(0.9 * (1 - seg(b, 3, 3.5)));
  },
};

// where it jumps: [beat it takes off, beat it lands, x, size of the puddle]
const JUMPS = [[1, 1.6, 140, 70], [4, 4.5, 290, 26], [7, 7.8, 420, 108]];

const puddles = {
  id: "puddles", beats: 14, label: "l1",
  draw(g, s) {
    const { b, T } = s;
    const landed = JUMPS.filter(([, at]) => b >= at).length;
    const sunk = b >= 7.8 && b < 9.4;
    shaken(g, jolt(b, 1.6, 10) + jolt(b, 4.5, 6) + jolt(b, 7.8, 22), Math.floor(s.t * 30), () => {
      street(g);
      JUMPS.forEach(([, at, x, r]) => puddle(g, x, 884, r, b >= at ? Math.max(0, 1 - seg(b, at, at + 1.2)) : 0));
      // where it is: walking between the puddles, up in the air, or in one
      let x = lerp(-120, 140, ease.out(seg(b, 0, 0.9)));
      let lift = 0;
      JUMPS.forEach(([up, down, px], i) => {
        if (b >= up - 0.9) x = px;
        if (i && within(b, up - 0.9, up)) x = lerp(JUMPS[i - 1][2], px, ease.inOut(seg(b, up - 0.9, up)));
        if (within(b, up, down)) lift = Math.sin(Math.PI * seg(b, up, down)) * (i === 2 ? 260 : 150);
      });
      if (b >= 9.4) x = lerp(420, 430, seg(b, 9.4, 10));
      const pose = lift > 0 || b >= 9.4 ? "win" : "idle";
      if (sunk) {
        // the deep one: down it goes, all but the hat
        const depth = 210 * ease.out(seg(b, 7.8, 8.2));
        CLIP(g, 884, () => kid(g, HOST, "hurt", 420, 884 + depth, 230, {}));
        for (let i = 0; i < 3; i++) g.oval(400 + i * 22, 860 - ((b * 90 + i * 30) % 80), 6, 6, "#dff1ff", INK, 2);
      } else kid(g, HOST, pose, x, 884 - lift - (pose === "idle" ? hop(b * 2) * 8 : 0), 230, { ...bob(b, 0.5) });
      JUMPS.forEach(([, at, px, r]) => splash(g, px, 880, seg(b, at, at + 0.9), r > 80 ? 1.4 : r < 40 ? 0.5 : 1));
      if (within(b, 3.2, 5.4)) g.chip(T.tiny, W / 2, 360, { size: 24, align: "center", fill: "#fff3c4", scale: pop(b, 3.2, 0.3) });
      if (within(b, 6, 7.8)) g.chip(T.deep, W / 2, 360, { size: 24, align: "center", fill: "#ffd9d0", scale: pop(b, 6, 0.3) });
      if (b >= 9.6) g.bubble(T.fun, 430, 620, { size: 30, scale: pop(b, 9.6, 0.3), side: -0.3 });
      if (b >= 9.4) sweat(g, 380, 880, b, 0.8);
    });
    g.telop(T.puddle, W / 2, 230, 60, { scale: slam(b, 0.2) });
    if (landed && b < 11.2) {
      const last = JUMPS[landed - 1][1];
      g.telop(`${T.splash}${landed}`, W / 2, 450, 50, { fill: "#8fd3ff", scale: 1 + 0.3 * (1 - seg(b, last, last + 0.4)) });
    }
    if (b >= 11.2) g.telop(T.boots, W / 2, 450, 56, { fill: "#fff", scale: slam(b, 11.2, 0.4) });
  },
};

const GAP = [300, 390];

const lava = {
  id: "lava", beats: 14, label: "l2",
  draw(g, s) {
    const { b, T } = s;
    const burnt = within(b, 7.8, 10);
    shaken(g, jolt(b, 1, 12) + jolt(b, 7.8, 24), Math.floor(s.t * 30), () => {
      street(g, { gap: GAP });
      lavaRoad(g, s, ease.out(seg(b, 1, 1.6)), GAP);
      // along the line, arms out, wobbling; then the jump over the gap that comes up short
      let x = lerp(-100, 250, ease.inOut(seg(b, 0, 6)));
      let lift = 0;
      if (b >= 6) x = lerp(250, 330, ease.out(seg(b, 6.8, 7.8)));
      if (within(b, 6.8, 7.8)) lift = Math.sin(Math.PI * seg(b, 6.8, 7.8)) * 120;
      if (b >= 10) x = lerp(330, 430, ease.back(seg(b, 10, 10.6)));
      const wobble = b < 6 ? Math.sin(b * 5) * 0.18 : 0;
      const pose = burnt ? "down" : b >= 10 || lift > 0 || b < 6 ? "win" : "hurt";
      kid(g, HOST, pose, x, 870 - lift, 220, { rot: wobble, ...(burnt ? { sy: 0.8 } : bob(b, 0.5)) });
      if (burnt) for (let i = 0; i < 4; i++) g.puff(300 + i * 26, 820 - seg(b, 7.8, 10) * 160 - i * 20, 22 + i * 4, 1 - seg(b, 8.4, 10));
      if (within(b, 1, 3.4)) g.chip(T.lavaChip, 290, 740, { size: 22, align: "center", fill: "#ffd9d0", scale: pop(b, 1, 0.3) });
      g.bubble(T.careful, x, 610, { size: 26, scale: within(b, 2.8, 5.6) ? pop(b, 2.8, 0.3) : 0, side: 0.3 });
      g.bubble(T.jump, x, 610 - lift, { size: 30, scale: within(b, 6.2, 7.8) ? pop(b, 6.2, 0.25) : 0, side: 0.3 });
      g.bubble(T.noCount, 400, 600, { size: 30, scale: b >= 10.4 ? pop(b, 10.4, 0.3) : 0, max: 280, side: -0.3 });
    });
    g.telop(T.lava, W / 2, 230, 58, { scale: slam(b, 0.2) });
    if (burnt) {
      g.flash(0.6 * (1 - seg(b, 7.8, 8.2)), "#ffb36b");
      g.telop(T.burnt, W / 2, 430, 66, { fill: "#ff6b6b", scale: slam(b, 8, 0.35), rot: -0.04 });
    }
    if (b >= 12) g.telop(T.rules, W / 2, 420, 56, { fill: "#fff", scale: slam(b, 12, 0.4) });
  },
};

const ARGUE = [5.4, 8, 10.6, 13.2];
const STILL = 15.8;

const fight = {
  id: "fight", beats: 20, label: "l3",
  draw(g, s) {
    const { b, T } = s;
    const rocketIn = ease.back(seg(b, 3.5, 4.1));
    const beaming = within(b, 4.1, 5.4);
    const turn = ARGUE.findLast((at) => b >= at);
    const talking = ARGUE.indexOf(turn);
    shaken(g, jolt(b, 4.1, 16) + (turn !== undefined ? jolt(b, turn, 8) : 0), Math.floor(s.t * 30), () => {
      street(g, { sky: ["#ffcf9a", "#fff0d6"] });
      // the umbrella, swung at nothing at all, three times
      const swing = b < 3.5 ? Math.floor(b * 2) % 2 : 0;
      kid(g, HOST, swing ? "attack" : "idle", 150, 880 - (b < 3.5 ? hop(b * 2) * 10 : 0), 230, { ...bob(b) });
      if (b < 3.5) {
        umbrella(g, 205, 790, swing ? -0.2 : -1.1);
        for (const at of [0.5, 1.5, 2.5]) slashMark(g, 330, 760, seg(b, at, at + 0.5));
      } else umbrella(g, 205, 790, talking % 2 === 0 ? -0.9 : -0.5);
      if (rocketIn > 0) kid(g, RIVAL, beaming || talking % 2 === 1 ? "attack" : "idle", lerp(W + 140, 400, rocketIn), 880 - (talking % 2 === 1 ? hop(b * 2) * 10 : 0), 230, { ...bob(b, 0.5), flip: true });
      if (beaming) {
        const p = seg(b, 4.1, 4.4);
        g.line(350, 780, lerp(350, 190, p), 780, "#ffe14d", 26);
        g.line(350, 780, lerp(350, 190, p), 780, "#fffdf6", 10);
      }
      if (within(b, 0.3, 3.4)) g.bubble(T.slash, 160, 600, { size: 28, scale: pop(b, 0.3, 0.3), max: 300, side: 0.3 });
      if (within(b, 2, 4.1)) g.chip(T.foes, 330, 640, { size: 24, align: "center", fill: "#fffdf6", scale: pop(b, 2, 0.3) });
      if (beaming) g.bubble(T.beam, 400, 600, { size: 34, scale: pop(b, 4.1, 0.25), side: -0.3 });
      if (talking >= 0 && b < STILL) {
        const left = talking % 2 === 0;
        g.bubble(T.argue[talking], left ? 160 : 400, 610, { size: 28 + talking * 2, scale: pop(b, turn, 0.25), max: 300, side: left ? 0.3 : -0.3 });
      }
      if (b >= STILL) {
        // and round they go again
        const left = Math.floor((b - STILL) * 2) % 2 === 0;
        g.chip(left ? "!!" : "!!!", left ? 150 : 400, 600, { size: 30, align: "center", fill: "#fff3c4" });
      }
    });
    g.telop(T.enemy, W / 2, 230, 58, { scale: slam(b, 0.2) });
    if (beaming) g.flash(0.5 * (1 - seg(b, 4.1, 4.4)), "#fff6b0");
    if (b >= STILL) g.telop(T.still, W / 2, 430, 54, { fill: "#fff", scale: slam(b, STILL, 0.4) });
  },
};

// what falls out of the randoseru: [beat, x where it lands, kind]
const FALLS = [[5.4, 250, "paper"], [5.7, 470, "paper"], [6, 400, "stone"], [6.3, 320, "paper"], [6.6, 500, "paper"], [7, 380, "notice"]];

const bag = {
  id: "bag", beats: 15, label: "l4",
  draw(g, s) {
    const { b, T } = s;
    const flip = ease.back(seg(b, 4.6, 5.2));
    const read = ease.back(seg(b, 8.2, 8.7));
    shaken(g, jolt(b, 5.2, 12) + jolt(b, 9.6, 18), Math.floor(s.t * 30), () => {
      livingRoom(g);
      kid(g, HOST, b >= 9.6 ? "hurt" : within(b, 2, 3.6) ? "win" : "idle", 120, 900, 230, { ...bob(b) });
      if (b >= 9.6) sweat(g, 170, 720, b);
      // the randoseru held up, then upside down
      if (b >= 4.2) {
        g.at(370, lerp(760, 600, ease.out(seg(b, 4.2, 4.6))), { rot: Math.PI * flip }, () => {
          g.rr(-70, -60, 140, 120, 22, "#e8545f", INK, 5);
          g.rr(-70, -60, 140, 74, 22, "#c23b48", INK, 5);
          g.rr(-12, 4, 24, 18, 5, "#f2b632", INK, 3);
        });
      }
      FALLS.forEach(([at, x, kind], i) => {
        if (b < at || (kind === "notice" && read > 0)) return;
        const p = ease.in(seg(b, at, at + 0.45));
        const y = lerp(640, 880 + (i % 3) * 22, p);
        const px = lerp(370, x, p);
        if (kind === "paper") crumpled(g, px, y, 28, i + p * 3);
        else if (kind === "stone") {
          g.oval(px, y, 26, 18, "#a8b0bd", INK, 4);
          if (b >= at + 0.5) g.chip(T.stone, px, y - 44, { size: 18, align: "center", fill: "#fff3c4", scale: pop(b, at + 0.5, 0.25) });
        } else crumpled(g, px, y, 34, p * 4);
      });
      if (read > 0) {
        // the one that matters, smoothed out
        g.at(W / 2 + 40, 400, { scale: read * 0.85, rot: -0.04 }, () => {
          g.rr(-190, -150, 380, 300, 8, "#fffdf6", INK, 5);
          for (let i = 0; i < 6; i++) g.line(-160 + rnd(i) * 30, -150 + rnd(i + 4) * 300, 160 - rnd(i + 9) * 40, -150 + rnd(i + 12) * 300, "rgba(90,58,44,0.18)", 3);
          g.text(T.notice, 0, -96, 34, { max: 340 });
          for (let i = 0; i < 3; i++) g.rr(-150, -40 + i * 34, 300 - i * 60, 12, 6, "rgba(90,58,44,0.25)", null, 0);
          if (b >= 9.6) {
            g.at(10, 96, { scale: slam(b, 9.6, 0.35), rot: -0.1 }, () => {
              g.rr(-160, -30, 320, 60, 10, "rgba(255,255,255,0.6)", "#e23d3d", 5);
              g.text(T.due, 0, 2, 30, { fill: "#e23d3d", max: 300 });
            });
          }
        });
        if (b >= 10.6) g.chip(T.weeks, W / 2, 300, { size: 24, align: "center", fill: "#ffd9d0", scale: pop(b, 10.6, 0.3) });
      }
      offscreen(g, T, T.anyPrint, 560, within(b, 0.3, 2) ? pop(b, 0.3, 0.3) : 0);
      g.bubble(T.none, 130, 630, { size: 34, scale: within(b, 2, 3.4) ? pop(b, 2, 0.25) : 0, side: 0.3 });
      offscreen(g, T, T.really, 560, within(b, 3.2, 4.6) ? pop(b, 3.2, 0.3) : 0);
      g.bubble(T.tomorrow, 140, 650, { size: 28, scale: b >= 12 ? pop(b, 12, 0.3) : 0, max: 280, side: 0.3 });
    });
    g.telop(T.print, W / 2, 200, 52, { scale: slam(b, 0.2) });
    const papers = FALLS.filter(([at, , kind]) => b >= at + 0.45 && kind !== "stone").length;
    if (papers && b < 8.2) g.telop(`${T.crumpled}${papers}`, W / 2, 330, 46, { fill: "#fff" });
  },
};

const pantsScene = {
  id: "pants", beats: 18, label: "l5",
  draw(g, s) {
    const { b, T } = s;
    const atRocket = within(b, 8, 12.4);
    const split = b >= 12.4;
    const close = within(b, 4, 6.2);
    shaken(g, jolt(b, 4, 14) + jolt(b, 8.4, 10) + jolt(b, 13.4, 12), Math.floor(s.t * 30), () => {
      if (!atRocket && !split) {
        livingRoom(g, { evening: true, wall: "#ffe6cc" });
        const walk = ease.out(seg(b, 0, 1));
        kid(g, HOST, b < 1.6 ? "win" : within(b, 6.2, 8) ? "hurt" : "idle", lerp(-120, 200, walk), 900 - (walk < 1 ? hop(b * 2) * 10 : 0), 250, { ...bob(b) }, [pantsOf(T, HOST)]);
        g.bubble(T.home, 200, 620, { size: 28, scale: within(b, 0.4, 2) ? pop(b, 0.4, 0.3) : 0, side: 0.3 });
        offscreen(g, T, T.whose, 560, within(b, 2, 4) ? pop(b, 2, 0.3) : 0);
        g.bubble(T.huh, 210, 620, { size: 34, scale: within(b, 6.2, 8) ? pop(b, 6.2, 0.3) : 0, side: 0.3 });
        if (within(b, 6.4, 8)) g.chip(T.noIdea, W / 2, 400, { size: 24, align: "center", fill: "#fff3c4", scale: pop(b, 6.4, 0.3) });
      } else if (atRocket) {
        livingRoom(g, { evening: true, wall: "#e3ecff", floor: "#c9b28f" });
        kid(g, RIVAL, within(b, 8.4, 10.4) ? "win" : "idle", 300, 900 - hop(b * 2) * 8, 250, { ...bob(b) }, [pantsOf(T, RIVAL)]);
        g.chip(T.rHouse, W / 2, 330, { size: 24, align: "center", fill: "#dff1ff", scale: pop(b, 8.1, 0.3) });
        g.bubble(T.first, 300, 600, { size: 32, scale: within(b, 8.4, 10.4) ? pop(b, 8.4, 0.25) : 0, side: -0.2 });
      } else {
        // the two houses side by side, both looking down at a tag that is not theirs
        g.c.save();
        g.c.beginPath();
        g.c.rect(0, 0, W / 2, H);
        g.c.clip();
        livingRoom(g, { evening: true, wall: "#ffe6cc" });
        g.c.restore();
        g.c.save();
        g.c.beginPath();
        g.c.rect(W / 2, 0, W / 2, H);
        g.c.clip();
        g.at(W / 2, 0, {}, () => livingRoom(g, { evening: true, wall: "#e3ecff", floor: "#c9b28f" }));
        g.c.restore();
        g.line(W / 2, 0, W / 2, H, INK, 6);
        const happy = b >= 13.4;
        kid(g, HOST, happy ? "win" : "idle", 135, 900, 220, { ...bob(b), rot: happy ? 0 : 0.12 }, [pantsOf(T, HOST)]);
        kid(g, RIVAL, happy ? "win" : "idle", 405, 900, 220, { ...bob(b, 0.5), rot: happy ? 0 : -0.12 }, [pantsOf(T, RIVAL)]);
        if (happy) {
          g.bubble(T.oh, 135, 640, { size: 28, scale: pop(b, 13.4, 0.25), max: 230, side: 0.2 });
          g.bubble(T.oh, 405, 640, { size: 28, scale: pop(b, 13.5, 0.25), max: 230, side: -0.2 });
        } else for (const x of [135, 405]) g.chip("?", x, 640, { size: 30, align: "center", fill: "#fff3c4", scale: pop(b, 12.6, 0.3) });
      }
    });
    if (close) {
      // the name tag, close up
      g.flash(0.5 * (1 - seg(b, 4, 4.3)));
      g.at(W / 2, 520, { scale: ease.back(seg(b, 4, 4.4)), rot: -0.05 }, () => {
        g.rr(-210, -90, 420, 180, 16, "#ff9a8a", INK, 6);
        for (let i = -4; i <= 4; i++) g.rr(i * 46 - 8, -90, 16, 180, 0, "rgba(255,255,255,0.5)", null, 0);
        g.rr(-150, -54, 300, 108, 10, "#fffdf6", INK, 5);
        g.text(T.tagR, 0, 2, 60, { max: 270 });
      });
      g.telop(T.tagSays, W / 2, 360, 50, { fill: "#ff6b6b", scale: slam(b, 4.2, 0.35) });
    }
    g.telop(T.pantsLine, W / 2, 200, 48, { scale: slam(b, 0.2) });
    if (within(b, 10.4, 12.4)) g.telop(T.fastest, W / 2, 440, 50, { fill: "#fff", scale: slam(b, 10.4, 0.4) });
    if (b >= 15) g.telop(T.dontCare, W / 2, 440, 60, { scale: slam(b, 15, 0.4), rot: -0.04 });
  },
};

// ------------------------------------------------------------------ the sound
// Its own music, at 160 BPM: a school march in F, played on a recorder (a soft triangle) over a pulsing bass. The
// lava is a rumble in D minor on low toms, the fight a hero tune in B flat on a square wave, the bag a curious
// plucked part, the pants a puzzled waltz-less hush and then the march again. The card ends on F.

const F_SCALE = ["C4", "D4", "E4", "F4", "G4", "A4", "A#4", "C5", "D5", "E5", "F5", "G5", "A5", "C6"];
const march = (beats, extra = {}) =>
  band(beats, { chords: ["F", "Bb", "C", "F"], drums: "k.h.s.h.", bass: 0.45, bassStyle: "pulse", arp: 0.07, arpStyle: "strum", scale: F_SCALE, melody: ["3537a-75", "6868a-86", "4797b-97", "a-7-3---"], wave: "tri", lead: 0.34, ...extra });
const CHIME = { voices: ["A5", "F5", "G5", "C5", "C5", "G5", "A5", "F5"].map((n, i) => ({ w: "tri", f: note(n), t: i * 0.36, d: 0.7, v: 0.38 })) };
const SIZZLE = { voices: tone("noise", 6000, 2500, 0.6, 0.45) };
const ZAP = { voices: [...tone("p25", 1800, 300, 0.35, 0.35), ...tone("noise", 4000, 6000, 0.3, 0.15)] };
const RUMMAGE = { voices: tone("noise", 1200, 900, 0.5, 0.3) };

const MUSIC = {
  open: () => [
    ...band(3, { chords: ["F", "C"], drums: "........", bass: 0.25, bassStyle: "root", arp: 0.05, arpStyle: "pad", scale: F_SCALE, melody: ["--------"], wave: "soft", lead: 0 }),
    ...shifted(march(5, { drums: "k.k.s.s.", melody: ["3537a-75", "a-a-a___"] }), 3),
  ],
  puddles: (beats) => march(beats, { drums: "k.hsk.hs" }),
  // the walk on the line in D minor over low toms, a run up to the jump, a hush while it burns, and the march again
  lava: (beats) => [
    ...march(1, { melody: ["3537"] }),
    ...shifted(band(4.8, { chords: ["Dm", "A7"], drums: "t...t.t.", bass: 0.5, bassStyle: "root", arp: 0.08, arpStyle: "updown", scale: F_SCALE, melody: ["1-3-1-3-", "0-2-0-2-"], wave: "p25", lead: 0.22 }), 1),
    ...shifted(band(2, { chords: ["Dm"], drums: "tttt", bass: 0.5, arp: 0.1, scale: F_SCALE, melody: ["5678"], wave: "p25", lead: 0.26 }), 5.8),
    ...shifted(band(1, { chords: ["Dm"], drums: "t...", bass: 0.4, bassStyle: "root", arp: 0, scale: F_SCALE, melody: ["9abc"], wave: "p25", lead: 0.26 }), 6.8),
    ...shifted(band(2.2, { chords: ["A7"], drums: "........", bass: 0.3, bassStyle: "root", arp: 0.05, arpStyle: "pad", scale: F_SCALE, melody: ["2---1---"], wave: "soft", lead: 0.2 }), 7.8),
    ...shifted(march(beats - 10, { drums: "kkhskkhs", melody: ["a-7-a-7-", "6868a-86", "4797b___"] }), 10),
  ],
  // a hero tune in B flat: the slashes, then the argument climbing a step at every answer
  fight: (beats) => [
    ...band(4.1, { chords: ["Bb", "F"], drums: "k.s.k.s.", bass: 0.5, bassStyle: "octave", arp: 0.08, scale: F_SCALE, melody: ["6-8-a-8-", "a___7-5-"], wave: "p50", lead: 0.26 }),
    ...shifted(band(beats - 4.1, { chords: ["Bb", "C", "Dm", "C"], drums: "kskskkss", bass: 0.5, bassStyle: "octave", arp: 0.09, arpStyle: "updown", scale: F_SCALE, melody: ["68a86-8-", "79b97-9-", "8ac8a-c-", "79b9b___"], wave: "p50", lead: 0.27 }), 4.1),
  ],
  // curious plucks for the question, a run down the bag as it empties, and a puzzled minor turn at the notice
  bag: (beats) => [
    ...band(4.2, { chords: ["F", "Dm"], drums: "k...s...", bass: 0.4, bassStyle: "pulse", arp: 0.08, arpStyle: "pluck", scale: F_SCALE, melody: ["5-3-5-7-", "8-7-5---"], wave: "tri", lead: 0.3 }),
    ...shifted(band(4, { chords: ["Bb", "C"], drums: "k.k.s.k.", bass: 0.4, bassStyle: "walk", arp: 0.08, arpStyle: "pluck", scale: F_SCALE, melody: ["d-c-b-a-", "9-8-7-6-"], wave: "tri", lead: 0.3 }), 4.2),
    ...shifted(band(beats - 8.2, { chords: ["Dm", "Gm", "C7", "F"], drums: "k.h.s.h.", bass: 0.4, bassStyle: "pulse", arp: 0.07, arpStyle: "pluck", scale: F_SCALE, melody: ["1-1-3-1-", "4-4-6-4-", "2-4-7---", "3-------"], wave: "soft", lead: 0.28 }), 8.2),
  ],
  pants: (beats) => [
    ...march(4, { drums: "k.h.s.h." }),
    ...shifted(band(4, { chords: ["Dm", "A7"], drums: "k.......", bass: 0.3, bassStyle: "root", arp: 0.06, arpStyle: "pad", scale: F_SCALE, melody: ["5---4---", "3---2---"], wave: "soft", lead: 0.24 }), 4),
    ...shifted(march(4.4, { drums: "kkhskkhs", melody: ["79b9c-b9", "7-5-4-2-"] }), 8),
    ...shifted(band(1, { chords: ["C"], drums: "....", bass: 0.2, bassStyle: "root", arp: 0.05, arpStyle: "pad", scale: F_SCALE, melody: ["4---"], wave: "soft", lead: 0.2 }), 12.4),
    ...shifted(march(beats - 13.4, { melody: ["3537a-75", "6868a-86", "a-a-a___"] }), 13.4),
  ],
  cta: (beats) => [
    ...march(beats - 1, { chords: ["Bb", "C", "Dm", "C"], melody: ["6868a-86", "797bc-b9", "8a8ad-ca", "b-b-b___"] }),
    ...shifted([{ w: "tri", f: note("F4"), t: 0, d: 0.8, v: 0.3 }, { w: "tri", f: note("A4"), t: 0, d: 0.8, v: 0.25 }, { w: "tri", f: note("F2"), t: 0, d: 0.8, v: 0.6 }], beats - 1),
  ],
};

const CUES = {
  open: (T) => [[0, CHIME, 0.7], [0.7, { say: T.make, who: "host" }, 0.8], [3, "bighit", 0.7], [4, "bighit", 0.7], [5, "bighit", 0.7], [6, "star", 0.7]],
  puddles: (T) => [
    ...JUMPS.flatMap(([up, down], i) => [[up, "hoi", 0.5], [down, "plop", 0.9], [down, "pon", 0.4 + i * 0.15]]),
    [3.2, "select", 0.4], [6, "select", 0.4], [7.9, "thud", 0.6], [8.3, "huh", 0.5], [9.4, "toss", 0.6], [9.6, { say: T.fun, who: "host" }, 0.9], [11.2, "bighit", 0.6],
  ],
  lava: (T) => [
    [1, "bighit", 0.6], [1.1, "cloud", 0.4], [2.8, { say: T.careful, who: "host", slow: true }, 0.7], ...[3.5, 4, 4.5, 5, 5.5].map((at) => [at, "slip", 0.4]),
    [6.2, { say: T.jump, who: "host" }, 0.9], [6.8, "hoi", 0.6], [7.8, SIZZLE, 0.8], [7.8, "ko", 0.5], [8, { say: T.burnt, who: "host", slow: true }, 0.7],
    [10, "toss", 0.5], [10.4, { say: T.noCount, who: "host" }, 0.9], [12, "star", 0.6],
  ],
  fight: (T) => [
    [0.3, { say: T.slash, who: "host" }, 0.8], ...[0.5, 1.5, 2.5].map((at) => [at, "swish", 0.7]), [2, "huh", 0.4],
    [3.5, "turbo", 0.6], [4.1, ZAP, 0.8], [4.1, { say: T.beam, who: "local" }, 0.9],
    ...ARGUE.map((at, i) => [at, { say: T.argue[i], who: i % 2 ? "local" : "host" }, 0.9]), ...ARGUE.map((at) => [at, "pon", 0.4]),
    [STILL, "bighit", 0.6], ...[16.4, 17, 17.6, 18.2, 18.8].map((at, i) => [at, i % 2 ? "block" : "hit", 0.4]),
  ],
  bag: (T) => [
    [0.3, { say: T.anyPrint, who: "mamma" }, 0.8], [2, { say: T.none, who: "host" }, 0.9], [3.2, { say: T.really, who: "mamma" }, 0.8],
    [4.6, "toss", 0.5], [5.1, RUMMAGE, 0.6], ...FALLS.map(([at]) => [at + 0.45, "plop", 0.5]), [8.2, "pat", 0.5], [9.6, "bighit", 0.8], [9.7, "error", 0.5],
    [12, { say: T.tomorrow, who: "host", slow: true }, 0.8],
  ],
  pants: (T) => [
    [0.4, { say: T.home, who: "host" }, 0.8], [2, { say: T.whose, who: "mamma" }, 0.8], [4, "bighit", 0.8], [4.2, "huh", 0.5], [6.2, { say: T.huh, who: "host" }, 0.7],
    [8, "swish", 0.6], [8.4, { say: T.first, who: "local" }, 0.9], [8.5, "star", 0.5], [10.4, "bighit", 0.5],
    [12.6, "huh", 0.5], [13.4, { say: T.oh, who: "host" }, 0.8], [13.5, { say: T.oh, who: "local" }, 0.8], [13.4, "good", 0.6], [15, "bighit", 0.7],
  ],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, "hello", 0.5]],
};

export const show = makeShow({
  id: "second-grade",
  host: HOST,
  text: TEXT,
  cast: [RIVAL],
  scenes: [open, puddles, lava, fight, bag, pantsScene, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("E5"), local: note("C5"), mamma: note("A4") },
  bpm: 160,
});
