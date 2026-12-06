// "I tried one day in the USA": an episode of Pizza Mochi's World Trip (see trip.js). Everything is bigger than
// expected: "How are you?" with nobody waiting for the answer, a small coffee the size of the host, one burger as
// tall as the room, the tip screen whose "No tip" button runs away, 100 degrees (Fahrenheit), driving to the shop
// next door, the supermarket set to arctic, the big game that is mostly time-outs, and then the punchline: the
// host comes back saying only "AWESOME!", and the double act ends on one more tip screen.
// The locals are Rocket Mochi (the mochi of the USA in the game) in ball caps.
//   node scripts/make-show-video.mjs usa-day ja
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { HOST, frac, hop, bob, within, shaken, jolt, lunge, rec, sweat, hotelRoom, phone, manzaiStage, slapMark, hookScene, ctaScene, band, shifted, tone, makeShow } from "./trip.js";

const LOCAL = "rocket";
const CAP = "ballcap";
const COOL = [CAP, "shades"];

const TEXT = {
  ja: {
    title1: "アメリカを", title2: "1日 たいけん", title3: "してみた！", wild: "デカい",
    lHello: "AM 8:00 あいさつ", hello1: "あさの あいさつ", hey: "HEY! HOW ARE YOU!?", hello2: "えっと、きのうは\nあまり ねむれなくて…", hello3: "こたえる まえに\nいなくなった",
    hau: "How are you!", hauCount: "How are you? ×", fine: "I'm fi—", hello4: "だれも へんじを\nまってない…",
    lCoffee: "AM 9:00 カフェ", small: "スモール ください", s: "これが S！？", m: "M は バケツ", l: "L は プール", swim: "およげる",
    refill: "おかわり いる？\nむりょうだよ！", dent: "まだ 1ミリも\nへってない！",
    lLunch: "PM 0:00 ランチ", order: "ハンバーガー 1こ", layers: "だん ×", serves: "これで 1人前", mouth: "くちが\nたりない…", fries: "サイドの ポテト（山）", enjoy: "ENJOY!",
    lTip: "PM 1:00 おかいけい", bill: "おかいけい", burgerItem: "バーガー", tax: "ぜい", addTip: "チップを えらんでね", noTip: "チップなし", ran: "にげた！", stare: "じーっ…",
    total: "ごうけい", triple: "チップで 3ばい！？", great: "AWESOME!\nHave a great day!", wallet: "さいふが\nかるい…",
    lUnits: "PM 2:00 おさんぽ", hot: "100ど！？\nとける〜！", itsF: "It's Fahrenheit!", fahr: "カ氏だった\n（＝38℃）", still: "それでも\nあつい！", units: "たんいが\nぜんぶ ちがう",
    signs: ["2 MILES", "6 FEET", "1 GALLON", "12 OZ", "5 LB", "1/4 INCH"],
    lDrive: "PM 3:00 おでかけ", next1: "となりの みせへ\n（あるいて 1分）", shop: "SHOP", letsDrive: "Let's DRIVE!", drive: "くるまで いく", thru: "DRIVE-THRU", dt: ["コーヒー", "ぎんこう", "くすり"],
    wedding: "ドライブスルー\nけっこんしき！？", never: "いちども\nおりてない…",
    lStore: "PM 5:00 スーパー", mart: "SUPER MART", out: "そと 100°F", ac: "れいぼう つよすぎ", inn: "なか 60°F（15℃）",
    items: [["MILK", "1 GALLON"], ["CHIPS", "FAMILY SIZE"], ["KETCHUP", "3 kg"], ["EGGS", "×60"]], family: "ぜんぶ ファミリーサイズ\n（ひとりぐらし）",
    lGame: "PM 7:00 スポーツ", usa: "U-S-A!", score: "HOME 21 - 17 AWAY", who: "いま どっちが\nかってるの？", noidea: "しらない！\nAWESOME!",
    board: ["タイムアウト", "CM", "タイムアウト", "ハーフタイム", "CM"], clock: "3時間の しあい\nうごくのは 11分", five: "HIGH FIVE!", awesome: "AWESOME ×", hand: "てが いたい…",
    lHotel: "PM 11:00 ホテル", h1: "つかれた…\nぜんぶ デカかった…", mammaName: "マンマ", mamma: "げんきに\nしてる？", awesome2: "I'm AWESOME!!", who2: "…どちらさま？", changed: "かんぜんに そまった",
    o1: "それしか\nいえんのか！", amazing: "…AMAZING!", tipVideo: "この どうがに チップを", o2: "まだ とるんかい！",
    ctaLine: "チップ なしで あそべます",
  },
  en: {
    title1: "I tried", title2: "ONE DAY\nin the USA", title3: "(it's all HUGE)", wild: "HUGE",
    lHello: "8:00 AM Greetings", hello1: "The morning greeting", hey: "HEY! HOW ARE YOU!?", hello2: "Well, I didn't sleep\nvery well, and...", hello3: "Gone before\nI could answer",
    hau: "How are you!", hauCount: "How are you? ×", fine: "I'm fi—", hello4: "Nobody waits\nfor the answer...",
    lCoffee: "9:00 AM Coffee shop", small: "A small one, please", s: "THIS is small!?", m: "Medium = a bucket", l: "Large = a pool", swim: "You can SWIM in it",
    refill: "Refill?\nIt's FREE!", dent: "I haven't made\na dent yet!",
    lLunch: "12:00 PM Lunch", order: "One burger, please", layers: "Layers ×", serves: "Serves: 1", mouth: "My mouth isn't\nbig enough...", fries: "Fries on the side (a mountain)", enjoy: "ENJOY!",
    lTip: "1:00 PM The check", bill: "Your check", burgerItem: "Burger", tax: "Tax", addTip: "Add a tip?", noTip: "No tip", ran: "It ran away!", stare: "stare...",
    total: "TOTAL", triple: "TRIPLED by the tip!?", great: "AWESOME!\nHave a great day!", wallet: "My wallet\nfeels light...",
    lUnits: "2:00 PM A walk", hot: "100 degrees!?\nI'm MELTING!", itsF: "It's Fahrenheit!", fahr: "Oh. Fahrenheit.\n(= 38°C)", still: "Still hot,\nthough!", units: "NONE of the\nunits match",
    signs: ["2 MILES", "6 FEET", "1 GALLON", "12 OZ", "5 LB", "1/4 INCH"],
    lDrive: "3:00 PM Going out", next1: "To the shop next door\n(1 minute on foot)", shop: "SHOP", letsDrive: "Let's DRIVE!", drive: "We DRIVE there", thru: "DRIVE-THRU", dt: ["COFFEE", "BANK", "PHARMACY"],
    wedding: "DRIVE-THRU\nWEDDING!?", never: "We never left\nthe car...",
    lStore: "5:00 PM Supermarket", mart: "SUPER MART", out: "Outside 100°F", ac: "The A/C is set\nto ARCTIC", inn: "Inside 60°F (15°C)",
    items: [["MILK", "1 GALLON"], ["CHIPS", "FAMILY SIZE"], ["KETCHUP", "3 kg"], ["EGGS", "×60"]], family: "All FAMILY SIZE\n(he lives alone)",
    lGame: "7:00 PM The big game", usa: "U-S-A!", score: "HOME 21 - 17 AWAY", who: "So who's\nwinning?", noidea: "No idea!\nAWESOME!",
    board: ["TIME OUT", "COMMERCIAL", "TIME OUT", "HALFTIME", "COMMERCIAL"], clock: "A 3-hour game.\n11 minutes of action.", five: "HIGH FIVE!", awesome: "AWESOME ×", hand: "My hand hurts...",
    lHotel: "11:00 PM Hotel", h1: "I'm wiped out...\nIt was all so HUGE...", mammaName: "MAMMA", mamma: "Are you\ndoing OK?", awesome2: "I'm AWESOME!!", who2: "...who is this?", changed: "Fully Americanized",
    o1: "Is that the ONLY\nword you know!?", amazing: "...AMAZING!", tipVideo: "Tip for this video?", o2: "STILL charging me!?",
    ctaLine: "No tip needed. Free to play",
  },
};

// ------------------------------------------------------------------ props

/** A street of houses with lawns; `shift` moves it past. */
function street(g, shift = 0) {
  const c = g.c;
  g.sky("#8fd0ff", "#e9f7ff", 700);
  for (let i = 0; i < 4; i++) {
    const x = ((((i * 230 - shift) % 920) + 920) % 920) - 190;
    g.rr(x, 470, 170, 184, 6, ["#fff1d9", "#ffd9d0", "#dff1ff", "#e9f7d9"][i], INK, 4);
    g.path([[x - 16, 474], [x + 85, 396], [x + 186, 474]]);
    g.paint("#e8545f", INK, 4);
    g.rr(x + 66, 566, 40, 88, 4, "#8a5a3c", INK, 3.5);
    g.rr(x + 16, 500, 38, 38, 4, "#cfeaff", INK, 3.5);
  }
  c.fillStyle = "#8fd67a";
  c.fillRect(0, 650, W, 64);
  c.fillStyle = "#d9d3c8";
  c.fillRect(0, 710, W, H - 710);
  g.line(0, 710, W, 710, INK, 4);
}

/** A paper cup standing on (x, y), `h` tall, with its size written on it. */
function cup(g, x, y, h, letter) {
  const top = h * 0.3;
  const bottom = h * 0.21;
  g.path([[x - top, y - h], [x + top, y - h], [x + bottom, y], [x - bottom, y]]);
  g.paint("#fffdf6", INK, 5);
  g.path([[x - top * 0.92, y - h * 0.7], [x + top * 0.92, y - h * 0.7], [x + bottom * 1.14, y - h * 0.24], [x - bottom * 1.14, y - h * 0.24]]);
  g.paint("#c98a5a", INK, 4);
  g.rr(x - top - h * 0.03, y - h - h * 0.07, (top + h * 0.03) * 2, h * 0.1, h * 0.03, "#8a5a3c", INK, 4);
  g.text(letter, x, y - h * 0.46, h * 0.3, { fill: "#fff" });
}

/** The arrow of somebody's finger on a screen. */
function cursor(g, x, y, { scale = 1, alpha = 1 } = {}) {
  g.at(x, y, { scale, alpha }, () => {
    g.path([[0, 0], [0, 54], [14, 42], [26, 66], [38, 60], [26, 37], [44, 36]]);
    g.paint("#fff", INK, 4);
  });
}

/** The tablet a till turns round to you. `content` draws on its screen, 340 × 452 about (0, 0). */
function tablet(g, x, y, scale, content) {
  if (scale <= 0) return;
  g.at(x, y, { scale }, () => {
    g.rr(-190, -250, 380, 500, 28, "#3a2a22", INK, 5);
    g.rr(-170, -226, 340, 452, 10, "#fffdf6", null, 0);
    content();
  });
}
/** Three tip buttons in a row at height y. */
function tipButtons(g, y, values, { fill = "#dff1ff", pressed = -1 } = {}) {
  values.forEach((value, i) => {
    g.at((i - 1) * 108, y, { scale: i === pressed ? 0.9 : 1 }, () => {
      g.rr(-48, -38, 96, 76, 14, i === pressed ? "#ffd23f" : fill, INK, 4);
      g.text(`${value}%`, 0, 2, 30, { max: 84 });
    });
  });
}

const THICK = { patty: 56, cheese: 20, lettuce: 28, tomato: 30, bacon: 22 };
const LAYERS = ["patty", "cheese", "lettuce", "patty", "tomato", "cheese", "patty", "bacon", "lettuce", "patty", "cheese", "patty"];
/** One layer of a burger, lying on height y. */
function layer(g, kind, y) {
  if (kind === "patty") g.rr(-124, y - 56, 248, 56, 22, "#8a5a3c", INK, 4);
  if (kind === "cheese") {
    g.path([[-132, y - 20], [132, y - 20], [132, y - 4], [100, y - 4], [86, y + 18], [72, y - 4], [-56, y - 4], [-72, y + 24], [-90, y - 4], [-132, y - 4]]);
    g.paint("#ffcf4d", INK, 4);
  }
  if (kind === "lettuce") g.rr(-138, y - 28, 276, 28, 14, "#7cc58f", INK, 4);
  if (kind === "tomato") g.rr(-118, y - 30, 236, 30, 13, "#e8545f", INK, 4);
  if (kind === "bacon") g.rr(-132, y - 22, 264, 22, 8, "#c0504a", INK, 4);
}

/** A pickup truck with wheels taller than a mochi. (x, y) is where the wheels meet the road; `riders` draws in its window. */
function truck(g, x, y, roll, riders) {
  const c = g.c;
  g.at(x, y - Math.abs(Math.sin(roll * Math.PI * 2)) * 8, {}, () => {
    g.rr(-60, -420, 230, 160, 28, "#e8545f", INK, 5);
    g.rr(-36, -400, 182, 100, 14, "#cfeaff", INK, 4);
    c.save();
    c.beginPath();
    c.roundRect(-34, -398, 178, 96, 12);
    c.clip();
    riders();
    c.restore();
    g.rr(-236, -310, 472, 136, 24, "#e8545f", INK, 5);
    g.rr(-232, -226, 464, 18, 0, "#fff", null, 0);
    g.rr(216, -262, 26, 40, 8, "#ffe14d", INK, 4);
    g.rr(-246, -330, 20, 60, 6, "#8a97a8", INK, 4);
  });
  for (const wx of [-140, 140]) {
    g.oval(x + wx, y - 100, 100, 100, "#3a2a22", INK, 6);
    g.oval(x + wx, y - 100, 44, 44, "#d9d3c8", INK, 5);
    for (let i = 0; i < 4; i++) {
      const a = roll * Math.PI * 2 + (i / 4) * Math.PI * 2;
      g.line(x + wx, y - 100, x + wx + Math.cos(a) * 40, y - 100 + Math.sin(a) * 40, INK, 4);
    }
  }
}

/** Something off a supermarket shelf, standing on (x, y). */
function grocery(g, x, y, i, [name, size]) {
  const fill = ["#fffdf6", "#ffd23f", "#e8545f", "#d9d3c8"][i];
  g.rr(x - 54, y - 130, 108, 130, i === 1 ? 6 : 16, fill, INK, 4);
  if (i === 0) g.rr(x - 20, y - 150, 40, 24, 6, "#3c5a9a", INK, 4);
  if (i === 2) g.rr(x - 16, y - 154, 32, 28, 6, "#fffdf6", INK, 4);
  g.text(name, x, y - 84, 20, { fill: i === 2 ? "#fff" : INK, max: 96 });
  g.text(size, x, y - 46, 17, { fill: i === 2 ? "#fff" : INK, max: 96, weight: 700 });
}

function flake(g, x, y, r) {
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI;
    g.line(x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r, "#fff", 3);
  }
}

/** A firework: lines flying out from (x, y). `p` runs 0…1. */
function firework(g, x, y, p, colour) {
  if (p <= 0 || p >= 1) return;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = ease.out(p) * 110;
    g.line(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, x + Math.cos(a) * r, y + Math.sin(a) * r + p * p * 30, colour, 6 * (1 - p) + 1);
  }
}

// ------------------------------------------------------------------ the scenes

const hello = {
  id: "hello", beats: 12, label: "lHello",
  draw(g, s) {
    const { b, T } = s;
    const PASS = [6, 7, 8, 9];
    const SPOTS = [140, 392, 176, 360];
    shaken(g, jolt(b, 4, 14), Math.floor(s.t * 30), () => {
      street(g);
      // the first neighbour: in, one question, and away
      const away = ease.in(seg(b, 2.8, 3.4));
      if (away < 1) g.mochi(LOCAL, "win", lerp(-140, 150, ease.out(seg(b, 0.2, 1))) + away * 700, 890 - hop(b * 2) * 10, 230, { wear: CAP, sx: 1 + away * 0.8 });
      if (within(b, 2.8, 4.4)) {
        g.streaks(5, { count: 12, color: "rgba(255,255,255,0.8)", len: 260, shift: b * 3000, top: 660, bottom: 900 });
        g.puff(190, 850, 50 * ease.out(seg(b, 2.8, 3.5)), 1 - seg(b, 3.5, 4.4));
      }
      PASS.forEach((at, i) => {
        const p = seg(b, at, at + 0.9);
        if (p <= 0 || p >= 1) return;
        g.mochi(LOCAL, "win", i % 2 ? lerp(W + 150, -150, p) : lerp(-150, W + 150, p), 800 - hop(p * 3) * 16, 190, { wear: i % 2 ? COOL : CAP, sx: 1.25 });
      });
      const pose = b < 2 ? "idle" : b < 4 ? "win" : b < 6 ? "hurt" : b < 10 ? "idle" : "down";
      g.mochi(HOST, pose, 400, 900, 220, { ...bob(b, 0.5) });
      g.bubble(T.hey, 160, 652, { size: 30, scale: within(b, 1, 2.3) ? pop(b, 1, 0.3) : 0, max: 330, side: 0.4 });
      g.bubble(T.hello2, 400, 672, { size: 26, scale: within(b, 2.3, 4) ? pop(b, 2.3, 0.3) : 0, max: 300, side: -0.4 });
      PASS.forEach((at, i) => {
        if (within(b, at + 0.3, at + 1.5)) g.chip(T.hau, SPOTS[i], 452 + (i % 2) * 56, { size: 23, align: "center", scale: pop(b, at + 0.3, 0.25), fill: "#fff3c4" });
      });
      for (const at of [7.2, 9.2]) g.bubble(T.fine, 400, 672, { size: 28, scale: within(b, at, at + 0.7) ? pop(b, at, 0.2) : 0, side: -0.3 });
      g.bubble(T.hello4, 400, 672, { size: 28, scale: pop(b, 10, 0.3), max: 300, side: -0.4 });
    });
    if (b < 4) g.telop(T.hello1, W / 2, 210, 48, { fill: "#fff", scale: pop(b, 0.2) });
    else if (b < 6) g.telop(T.hello3, W / 2, 240, 56, { scale: slam(b, 4, 0.4) });
    else {
      const n = Math.min(5, 2 + PASS.filter((at) => b >= at + 0.3).length);
      const last = PASS.findLast((at) => b >= at + 0.3) ?? 5.7;
      g.telop(`${T.hauCount}${n}`, W / 2, 230, 50, { scale: 1 + 0.25 * (1 - seg(b, last + 0.3, last + 0.7)) });
    }
  },
};

/** Inside the large coffee. `k` is beats since the dive. */
function swimming(g, s, k) {
  const { T } = s;
  const c = g.c;
  const level = 560 - ease.inOut(seg(k, 4.6, 5.8)) * 90; // the refill raises it
  const hx = 250 + Math.sin(k * Math.PI * 0.5) * 80 * (1 - seg(k, 3.4, 4.4));
  g.sky("#fffdf6", "#f1dcc0", H);
  // a straw the size of a pillar
  for (let i = 0; i < 14; i++) g.rr(430, -40 + i * 80, 64, 80, 0, i % 2 ? "#e8545f" : "#fffdf6", null, 0);
  g.line(430, -40, 430, H, INK, 4);
  g.line(494, -40, 494, H, INK, 4);
  g.mochi(HOST, k < 4.4 ? "win" : "hurt", hx, level + 190 - hop(k) * 16, 300, { rot: Math.sin(k * Math.PI) * 0.08 });
  // the barista leans in from the side and pours
  const lean = pop(k, 4, 0.5) * (1 - ease.in(seg(k, 5.8, 6.3)));
  if (within(k, 4.6, 5.8)) g.rr(318, 330, 30, level - 320, 12, "#b07a48", INK, 4);
  if (lean > 0) {
    g.mochi(LOCAL, "win", lerp(-260, 12, lean), 330, 280, { rot: Math.PI / 2, wear: CAP });
    g.at(312, 318, { rot: 0.9 }, () => {
      g.rr(-26, -60, 52, 70, 10, "#fffdf6", INK, 4);
      g.rr(-26, -34, 52, 44, 8, "#b07a48", null, 0);
    });
  }
  // the coffee, in front of whoever is in it
  c.beginPath();
  c.moveTo(-10, level);
  for (let x = 0; x <= W + 30; x += 30) c.lineTo(x, level + Math.sin(x * 0.03 + k * 3) * 7);
  c.lineTo(W + 10, H + 10);
  c.lineTo(-10, H + 10);
  c.closePath();
  g.paint("rgba(176,122,72,0.93)", INK, 5);
  for (let i = 0; i < 7; i++) g.oval(40 + rnd(i) * 460, level + 60 + rnd(i + 5) * 300, 26 + rnd(i + 9) * 22, 9, "rgba(255,246,216,0.4)", null, 0);
  c.beginPath();
  c.ellipse(hx, level + 6, 130 + hop(k) * 14, 22, 0, 0, Math.PI * 2);
  g.paint(null, "rgba(255,246,216,0.8)", 4);
  if (within(k, 4.6, 5.8)) g.puff(333, level, 30 + hop(k * 3) * 10, 0.9);
  g.telop(T.swim, W / 2, 226, 66, { scale: k < 4 ? slam(k, 0, 0.4) : 0 });
  g.bubble(T.refill, 250, 300, { size: 30, scale: within(k, 4.3, 5.9) ? pop(k, 4.3, 0.3) : 0, max: 280, side: 0.2 });
  g.bubble(T.dent, hx, level - 104, { size: 30, scale: pop(k, 6.3, 0.3), max: 300 });
}

const coffee = {
  id: "coffee", beats: 16, label: "lCoffee",
  draw(g, s) {
    const { b, T } = s;
    if (b >= 8) {
      shaken(g, jolt(b, 8, 18), Math.floor(s.t * 30), () => swimming(g, s, b - 8));
      return;
    }
    const drop = (at) => lerp(-1000, 0, ease.in(seg(b, at - 0.35, at)));
    shaken(g, jolt(b, 2, 14) + jolt(b, 4, 18) + jolt(b, 6, 28, 1), Math.floor(s.t * 30), () => {
      g.fill("#f6e4c6");
      g.rr(300, 170, 210, 156, 10, "#3d4a3f", "#8a5a3c", 8);
      ["S", "M", "L"].forEach((size, i) => g.text(`${size}   $${3 + i}`, 405, 210 + i * 40, 28, { fill: "#fffdf6" }));
      if (b < 4) g.mochi(LOCAL, b >= 2 ? "win" : "idle", 420, 740, 230, { ...bob(b), wear: CAP });
      g.rr(-10, 700, W + 20, 290, 0, "#c79a6b", INK, 5);
      g.rr(-10, 700, W + 20, 28, 0, "#e0b98a", INK, 4);
      if (b >= 1.65) cup(g, 170, 700 + drop(2), 250, "S");
      if (b >= 3.65) cup(g, 372, 700 + drop(4), 440, "M");
      if (b >= 5.65) cup(g, 270, 1120 + drop(6), 1560, "L");
      g.mochi(HOST, b < 2 ? "idle" : b < 6 ? "hurt" : "back-idle", 96, 940, 180, { ...bob(b, 0.5) });
      if (b >= 2) sweat(g, 96, 760, b, 0.8);
      g.bubble(T.small, 110, 752, { size: 28, scale: within(b, 0.3, 2) ? pop(b, 0.3, 0.3) : 0, max: 300, side: 0.5 });
    });
    if (within(b, 2, 4)) g.telop(T.s, W / 2, 380, 78, { scale: slam(b, 2, 0.4) });
    if (within(b, 4, 6)) g.telop(T.m, W / 2, 214, 62, { scale: slam(b, 4, 0.4) });
    if (within(b, 6, 8)) g.telop(T.l, W / 2, 214, 70, { scale: slam(b, 6, 0.4) });
  },
};

const burger = {
  id: "burger", beats: 14, label: "lLunch",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const FIRST = 1.5;
    const EACH = 0.45;
    const count = b < FIRST ? 0 : Math.min(LAYERS.length, Math.floor((b - FIRST) / EACH) + 1);
    const done = b >= 7;
    let thump = jolt(b, 7, 20) + jolt(b, 10, 16);
    for (let i = 0; i < LAYERS.length; i++) thump += jolt(b, FIRST + i * EACH, 7, 0.3);
    shaken(g, thump, Math.floor(s.t * 30), () => {
      g.fill("#ffe9c9");
      c.fillStyle = "rgba(232,84,95,0.14)";
      for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) c.fillRect(i * 90, 140 + j * 90, 90, 90);
      g.rr(-10, 860, W + 20, 120, 0, "#c79a6b", INK, 5);
      if (b < 10.2) g.mochi(HOST, b < FIRST ? "win" : done && b < 8.5 ? "hurt" : "idle", 430, 936, 176, { ...bob(b) });
      // the tower
      g.at(200, 860, { rot: done ? Math.sin(b * Math.PI) * 0.025 : 0 }, () => {
        g.oval(0, 2, 170, 20, "#fffdf6", INK, 4);
        g.rr(-128, -44, 256, 44, 18, "#e8a85a", INK, 4);
        let y = -44;
        LAYERS.forEach((kind, i) => {
          const at = FIRST + i * EACH;
          if (b >= at - 0.25) layer(g, kind, y + lerp(-320, 0, ease.in(seg(b, at - 0.25, at))));
          y -= THICK[kind];
        });
        if (b >= 6.7) {
          const fall = lerp(-420, 0, ease.in(seg(b, 6.7, 7)));
          c.beginPath();
          c.ellipse(0, y + fall, 132, 92, 0, Math.PI, 0);
          c.closePath();
          g.paint("#e8a85a", INK, 4);
          for (let i = 0; i < 7; i++) g.oval(-84 + i * 28, y + fall - 40 - (i % 2) * 22, 6, 3.5, "#fff6d8", null, 0);
          g.line(0, y + fall - 90, 0, y + fall - 150, INK, 4);
          g.path([[0, y + fall - 150], [44, y + fall - 136], [0, y + fall - 122]]);
          g.paint("#e8545f", INK, 3.5);
        }
      });
      // the fries on the side
      if (b >= 10) {
        const up = ease.out(seg(b, 10.2, 12));
        for (let i = 0; i < 34; i++) {
          const p = seg(b, 10 + i * 0.07, 10.7 + i * 0.07);
          if (p <= 0) continue;
          const x = 260 + rnd(i) * 280;
          const rest = 900 - rnd(i + 30) * 200 * up;
          g.at(x, lerp(-60, rest, ease.in(p)), { rot: (rnd(i + 60) - 0.5) * 1.6 + (1 - p) * 4 }, () => g.rr(-9, -44, 18, 88, 5, "#ffd23f", "#b9812a", 3));
        }
        g.path([[250, 970], [270, 970 - 150 * up], [370, 970 - 250 * up], [470, 970 - 230 * up], [560, 970 - 120 * up], [560, 970]]);
        g.paint("#ffcf4d", "#b9812a", 4);
        g.mochi(HOST, "down", 420, 936 - 180 * up, 176, { rot: Math.sin(b * Math.PI) * 0.06 });
        for (let i = 0; i < 6; i++) g.at(330 + i * 36, 950 - (150 + rnd(i + 80) * 60) * up, { rot: (rnd(i + 90) - 0.5) * 1.4 }, () => g.rr(-9, -44, 18, 88, 5, "#ffd23f", "#b9812a", 3));
        g.mochi(LOCAL, "win", lerp(-140, 54, pop(b, 12, 0.4)), 800, 200, { wear: CAP });
      }
      g.bubble(T.mouth, 430, 754, { size: 28, scale: within(b, 8.5, 10) ? pop(b, 8.5, 0.3) : 0, max: 250, side: -0.4 });
      g.bubble(T.enjoy, 70, 594, { size: 34, scale: pop(b, 12.3, 0.3), side: 0.5 });
    });
    if (b < FIRST) g.telop(T.order, W / 2, 210, 50, { fill: "#fff", scale: pop(b, 0.2) });
    else if (!done) g.telop(`${T.layers}${count}`, 404, 330, 54, { scale: 1 + 0.25 * (1 - seg(frac((b - FIRST) / EACH), 0, 0.5)), max: 230 });
    else if (b < 10) g.telop(T.serves, W / 2, 204, 76, { scale: slam(b, 7, 0.4) });
    else g.telop(T.fries, W / 2, 204, 48, { scale: slam(b, 10, 0.4) });
  },
};

const tip = {
  id: "tip", beats: 14, label: "lTip",
  draw(g, s) {
    const { b, T } = s;
    const paid = b >= 8.3;
    const steep = b >= 6.5;
    // the "No tip" button, which will not be pressed
    const HOPS = [[0, 0, 124], [3.2, 112, 164], [4.4, -112, 118], [5.6, 0, -640]];
    const k = HOPS.findLastIndex(([at]) => b >= at);
    const p = ease.out(seg(b, HOPS[k][0], HOPS[k][0] + 0.25));
    const from = HOPS[Math.max(0, k - 1)];
    const none = [lerp(from[1], HOPS[k][1], p), lerp(from[2], HOPS[k][2], p)];
    // the finger that chases it
    const PATH = [[2, 440, 820], [3.2, 280, 632], [4.4, 392, 672], [5.6, 168, 626], [6.5, 190, 640], [8, 282, 536]];
    const j = PATH.findLastIndex(([at]) => b >= at);
    const to = PATH[Math.min(PATH.length - 1, j + 1)];
    const q = j < 0 ? 0 : ease.inOut(seg(b, PATH[j][0], to[0]));
    const finger = j < 0 ? [440, 820] : [lerp(PATH[j][1], to[1], q), lerp(PATH[j][2], to[2], q)];
    shaken(g, jolt(b, 6.5, 14) + jolt(b, 8.3, 18), Math.floor(s.t * 30), () => {
      g.fill("#cfe6f5");
      g.dots("rgba(255,255,255,0.4)", 48, 6, 0);
      tablet(g, 270, 506, pop(b, 0.2, 0.5), () => {
        if (!paid) {
          g.text(T.bill, 0, -188, 30, { max: 300 });
          [[T.burgerItem, "$10.00"], [T.tax, "$0.90"]].forEach(([name, price], i) => {
            g.text(name, -148, -138 + i * 36, 24, { align: "left", max: 170, weight: 700 });
            g.text(price, 148, -138 + i * 36, 24, { align: "right", weight: 700 });
          });
          g.line(-150, -78, 150, -78, INK, 2.5);
          g.text(T.addTip, 0, -44, 26, { max: 300 });
          tipButtons(g, 30, steep ? [30, 50, 100] : [18, 20, 25], { fill: steep ? "#ffd9d0" : "#dff1ff", pressed: b >= 8 ? 1 : -1 });
          g.at(none[0], none[1], { scale: 1 - 0.5 * seg(b, 5.6, 6), rot: k === 3 ? p * 3 : 0 }, () => {
            g.rr(-46, -17, 92, 34, 17, "#f1ece4", INK, 3);
            g.text(T.noTip, 0, 1, 15, { max: 80, weight: 700 });
          });
        } else {
          g.text(T.total, 0, -176, 34, { max: 300 });
          g.text("$10.90", 0, -118, 40, { fill: "#a89a8e" });
          g.line(-70, -118, 70, -118, "#e23d4b", 5);
          g.text("↓", 0, -70, 36);
          g.at(0, 8, { scale: slam(b, 8.3, 0.4) }, () => g.text("$31.00", 0, 0, 92, { fill: "#e23d4b", max: 320 }));
        }
      });
      g.mochi(LOCAL, "win", 92, 940, 220, { ...bob(b), wear: CAP });
      g.mochi(HOST, b < 3 ? "idle" : b < 9 ? "hurt" : "down", 452, 940, 196, { ...bob(b, 0.5) });
      if (within(b, 3, 8.3)) {
        g.telop(T.stare, 104, 690, 30, { fill: "#fff", scale: pop(b, 3, 0.3), rot: -0.1, max: 190 });
        sweat(g, 452, 740, b, 0.8);
      }
      if (within(b, 5.8, 6.5)) g.chip(T.ran, 270, 392, { size: 26, fill: "#ffe14d", align: "center", scale: pop(b, 5.8, 0.2) });
      if (b >= 2 && b < 9) cursor(g, finger[0] + (steep && b < 7.6 ? Math.sin(b * 40) * 5 : 0), finger[1], { scale: within(b, 8, 8.3) ? 0.85 : 1, alpha: 1 - seg(b, 8.5, 9) });
      g.bubble(T.great, 120, 722, { size: 25, scale: pop(b, 11, 0.3), max: 260, side: 0.5 });
      g.bubble(T.wallet, 440, 744, { size: 28, scale: pop(b, 12.2, 0.3), max: 230, side: -0.5 });
    });
    if (steep && b < 8.3) g.flash(0.5 * (1 - seg(b, 6.5, 6.9)), "#ff3b3b");
    if (b >= 9) g.telop(T.triple, W / 2, 204, 54, { scale: slam(b, 9, 0.4) });
  },
};

const units = {
  id: "units", beats: 12, label: "lUnits",
  draw(g, s) {
    const { b, T } = s;
    const SPOTS = [[130, 372, -0.1], [410, 352, 0.1], [108, 496, 0.07], [432, 486, -0.08], [196, 600, -0.04], [372, 608, 0.06]];
    const melt = b < 3 ? lerp(1, 0.5, ease.inOut(seg(b, 0.5, 2.8))) : lerp(0.5, 0.86, ease.back(seg(b, 3, 3.5)));
    const lost = b >= 6.5;
    shaken(g, jolt(b, 3, 14) + jolt(b, 10.5, 14), Math.floor(s.t * 30), () => {
      street(g);
      // the sun, and the heat coming off the road
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + s.t * 0.6;
        g.line(440 + Math.cos(a) * 74, 250 + Math.sin(a) * 74, 440 + Math.cos(a) * 100, 250 + Math.sin(a) * 100, "#ffb347", 7);
      }
      g.oval(440, 250, 58, 58, "#ffd23f", INK, 5);
      g.flash(0.14, "#ff8a3b");
      if (!lost) {
        g.line(134, 430, 134, 712, INK, 8);
        g.rr(38, 296, 192, 136, 12, "#2e2a33", INK, 5);
        g.text("100°", 134, 368, 76, { fill: "#ff5a4b", max: 170 });
      }
      const hx = lost ? 270 : 330;
      g.mochi(HOST, b < 3 ? "hurt" : lost ? "down" : b < 5 ? "idle" : "hurt", hx, 900, 220, { sy: lost ? 1 : melt, sx: lost ? 1 : 1 + (1 - melt) * 0.9, rot: lost ? Math.sin(b * Math.PI) * 0.12 : 0 });
      if (!lost) sweat(g, hx, 900 - 220 * melt - 10, b, 1.1);
      if (within(b, 3, 6.5)) g.mochi(LOCAL, "win", lerp(720, 470, ease.out(seg(b, 3, 3.5))), 900, 200, { ...bob(b), wear: COOL });
      g.bubble(T.hot, 330, 742, { size: 30, scale: within(b, 0.3, 3) ? pop(b, 0.3, 0.3) : 0, max: 280 });
      g.bubble(T.itsF, 440, 700, { size: 26, scale: within(b, 3.3, 5) ? pop(b, 3.3, 0.3) : 0, max: 250, side: -0.5 });
      g.bubble(T.still, 330, 700, { size: 28, scale: within(b, 5, 6.5) ? pop(b, 5, 0.3) : 0, max: 230 });
      if (lost) {
        T.signs.forEach((sign, i) => {
          const [x, y, rot] = SPOTS[i];
          g.at(x, y, { scale: pop(b, 6.5 + i * 0.6, 0.3), rot }, () => {
            g.rr(-92, -34, 184, 68, 10, "#4fae6a", "#fffdf6", 5);
            g.rr(-96, -38, 192, 76, 12, null, INK, 3.5);
            g.text(sign, 0, 2, 28, { fill: "#fff", max: 164 });
          });
        });
        for (let i = 0; i < 3; i++) {
          const a = b * 2 + (i / 3) * Math.PI * 2;
          g.telop("?", 270 + Math.cos(a) * 96, 690 + Math.sin(a) * 26, 44, { fill: "#fff" });
        }
      }
    });
    if (within(b, 3, 6.5)) g.telop(T.fahr, W / 2, 216, 52, { scale: slam(b, 3, 0.4) });
    if (b >= 10.5) g.telop(T.units, W / 2, 222, 56, { scale: slam(b, 10.5, 0.4) });
  },
};

const drive = {
  id: "drive", beats: 14, label: "lDrive",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const going = b >= 4.5;
    const k = b - 4.5;
    shaken(g, jolt(b, 2, 24, 1) + jolt(b, 11, 14), Math.floor(s.t * 30), () => {
      street(g, going ? k * 420 : 0);
      if (going) {
        c.fillStyle = "#59606d";
        c.fillRect(0, 740, W, H - 740);
        g.line(0, 740, W, 740, INK, 4);
        c.fillStyle = "#ffe14d";
        for (let i = 0; i < 5; i++) c.fillRect(((((i * 150 - k * 700) % 750) + 750) % 750) - 100, 906, 90, 12);
        // one thing after another to do without getting out
        [0.5, 2.5, 4.5].forEach((at, i) => {
          const p = seg(k, at, at + 1.8);
          if (p <= 0 || p >= 1) return;
          // in fast, a moment to read it, and gone
          const x = lerp(lerp(W + 150, 390, ease.out(seg(p, 0, 0.25))), -150, ease.in(seg(p, 0.75, 1)));
          g.line(x, 372, x, 742, INK, 8);
          g.rr(x - 128, 250, 256, 124, 14, "#ffe14d", INK, 5);
          g.text(T.thru, x, 284, 22, { max: 230, weight: 700 });
          g.text(T.dt[i], x, 332, 42, { max: 230 });
        });
      } else {
        // the shop: right there
        g.rr(382, 500, 190, 214, 6, "#fff1d9", INK, 4);
        g.rr(382, 470, 190, 50, 6, "#e8545f", INK, 4);
        g.text(T.shop, 462, 496, 28, { fill: "#fff" });
        g.rr(440, 600, 54, 114, 4, "#8a5a3c", INK, 3.5);
        if (b < 2) for (let i = 0; i < 4; i++) g.oval(230 + i * 46, 800 + (i % 2) * 16, 10, 6, "rgba(90,58,44,0.35)", null, 0);
      }
      if (b < 1.7) {
        g.mochi(HOST, "idle", 100, 890, 200, { ...bob(b) });
        g.mochi(LOCAL, "win", 250, 890, 210, { ...bob(b, 0.5), wear: COOL });
      }
      if (b >= 1.7) {
        const riders = () => {
          g.mochi(LOCAL, "win", 26, -246, 124, { wear: COOL });
          if (going) g.mochi(HOST, k > 8 ? "hurt" : "idle", 106, -252, 92, {});
        };
        truck(g, going ? 250 + Math.sin(k * Math.PI) * 6 : 240, going ? 900 : 880 + lerp(-1100, 0, ease.in(seg(b, 1.7, 2))), going ? k * 0.9 : 0, riders);
        if (!going) g.mochi(HOST, "hurt", 486, 886, 124, {});
        if (going) for (let i = 0; i < 3; i++) g.puff(-10 - frac(k * 1.5 + i / 3) * 70, 720 - frac(k * 1.5 + i / 3) * 40, 22 * (1 - frac(k * 1.5 + i / 3)), 0.8);
      }
      g.bubble(T.letsDrive, 250, 664, { size: 32, scale: within(b, 0.9, 1.7) ? pop(b, 0.9, 0.3) : 0, side: 0.2 });
      g.bubble(T.never, 372, 488, { size: 25, scale: pop(b, 12.4, 0.3), max: 250, side: 0.2 });
      if (b >= 11) for (let i = 0; i < 8; i++) {
        const p = frac((b - 11) * 0.5 + i / 8);
        g.heart(40 + rnd(i) * 460, 700 - p * 520, 18, i % 2 ? "#ff6b8b" : "#fff", (1 - p) * 1.3);
      }
    });
    if (b < 2) g.telop(T.next1, W / 2, 230, 46, { fill: "#fff", scale: pop(b, 0.2) });
    else if (b < 4.5) g.telop(T.drive, W / 2, 220, 70, { scale: slam(b, 2, 0.4) });
    if (b >= 11) g.telop(T.wedding, W / 2, 276, 56, { fill: "#ff9bb0", scale: slam(b, 11, 0.4) });
  },
};

/** The host in a block of ice, standing on (x, y). */
function iceCube(g, x, y, t) {
  const jx = Math.sin(t * 70) * 3;
  g.mochi(HOST, "hurt", x + jx, y - 26, 190, {});
  g.rr(x - 112 + jx, y - 252, 224, 252, 24, "rgba(170,225,255,0.55)", "#7ec3ee", 5);
  g.line(x - 80 + jx, y - 220, x - 30 + jx, y - 232, "#fff", 6);
  g.line(x - 86 + jx, y - 190, x - 86 + jx, y - 130, "#fff", 6);
}

const store = {
  id: "store", beats: 12, label: "lStore",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    if (b < 2) {
      // outside, in the heat
      const open = ease.inOut(seg(b, 0.8, 1.5));
      g.fill("#ffd2a0");
      g.rr(30, 230, 480, 560, 10, "#fff1d9", INK, 5);
      g.rr(70, 262, 400, 84, 12, "#e8545f", INK, 5);
      g.text(T.mart, 270, 306, 44, { fill: "#fff", max: 370 });
      g.rr(160, 430, 220, 360, 4, "#dff4ff", INK, 5);
      for (const side of [-1, 1]) g.rr(270 + side * (55 + open * 96) - 55, 430, 110, 360, 0, "rgba(207,234,255,0.9)", INK, 4);
      c.fillStyle = "#d9cdbd";
      c.fillRect(0, 790, W, H - 790);
      g.line(0, 790, W, 790, INK, 4);
      if (open > 0.2) for (let i = 0; i < 4; i++) g.puff(270 + (i - 1.5) * 50, 760 - frac(b * 2 + i / 4) * 80, 34 * open, 0.8);
      g.mochi(HOST, "idle", lerp(90, 270, ease.inOut(seg(b, 0.2, 1.9))), 900, 190, { ...bob(b * 2) });
      sweat(g, lerp(90, 270, seg(b, 0.2, 1.9)), 700, b, 0.9);
      g.chip(T.out, W / 2, 190, { size: 26, fill: "#ffb38a", align: "center", scale: pop(b, 0.2, 0.3) });
      return;
    }
    const roll = lerp(-360, 0, ease.out(seg(b, 4.4, 5.2)));
    const toss = ease.inOut(seg(b, 10, 10.8));
    const REST = [[112, 770], [232, 770], [118, 640], [238, 640]];
    shaken(g, jolt(b, 2, 20) + jolt(b, 10.8, 14), Math.floor(s.t * 30), () => {
      g.sky("#d6efff", "#f4fbff");
      // the shelves at the back
      for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 11; i++) g.rr(8 + i * 49, 400 + row * 120 - 60 - rnd(row * 11 + i) * 26, 42, 60 + rnd(row * 11 + i) * 26, 5, ["#ffd9d0", "#fff3c4", "#d9f2dc", "#dfe6ff"][(i + row) % 4], "rgba(90,58,44,0.35)", 3);
        g.rr(-10, 400 + row * 120, W + 20, 14, 0, "#c9d6e2", "rgba(90,58,44,0.35)", 3);
      }
      c.fillStyle = "#e9f1f7";
      c.fillRect(0, 800, W, H - 800);
      g.line(0, 800, W, 800, INK, 4);
      for (let i = 0; i < 10; i++) flake(g, rnd(i) * W, (rnd(i + 20) * 700 + s.t * 60 * (0.6 + rnd(i))) % 800 + 140, 8 + rnd(i + 40) * 6);
      if (b >= 4.4) {
        g.at(roll, 0, {}, () => {
          g.mochi(LOCAL, "win", 30, 880, 210, { ...bob(b), wear: CAP });
          T.items.forEach((item, i) => {
            const at = 5.5 + i;
            if (b < at - 0.3) return;
            const [x, y] = REST[i];
            grocery(g, x, y + lerp(-700, 0, ease.in(seg(b, at - 0.3, at))), i, item);
          });
        });
      }
      const cx = lerp(410, 178, toss);
      const cy = lerp(880, 510, toss) - Math.sin(toss * Math.PI) * 170;
      iceCube(g, cx, cy, s.t);
      if (toss >= 1) g.chip("ICE", 178, 300, { size: 24, fill: "#cfeaff", align: "center", scale: pop(b, 10.8, 0.3) });
      if (b >= 4.4) {
        // the trolley, in front of what is in it
        g.at(roll, 0, {}, () => {
          g.rr(52, 560, 252, 216, 14, "rgba(255,255,255,0.12)", INK, 5);
          for (let i = 1; i < 6; i++) g.line(52 + i * 42, 560, 52 + i * 42, 776, "rgba(90,58,44,0.35)", 3);
          for (let i = 1; i < 4; i++) g.line(52, 560 + i * 54, 304, 560 + i * 54, "rgba(90,58,44,0.35)", 3);
          g.line(304, 566, 344, 520, INK, 6);
          for (const x of [92, 266]) g.oval(x, 792, 17, 17, "#59606d", INK, 4);
        });
      }
    });
    g.flash(0.6 * (1 - seg(b, 2, 2.6)), "#cfeaff");
    if (b < 5) {
      g.telop(T.ac, W / 2, 230, 56, { fill: "#bfe6ff", scale: slam(b, 2, 0.4) });
      g.chip(T.inn, W / 2, 352, { size: 26, fill: "#cfeaff", align: "center", scale: pop(b, 3, 0.3) });
    }
    if (b >= 10.8) g.telop(T.family, W / 2, 208, 42, { scale: slam(b, 10.8, 0.4) });
  },
};

const game = {
  id: "game", beats: 16, label: "lGame",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const FIVES = [11.5, 12, 12.5, 13, 13.5, 14];
    const fives = b >= 11;
    const done = FIVES.filter((at) => b >= at).length;
    shaken(g, jolt(b, 9, 14) + FIVES.reduce((sum, at) => sum + jolt(b, at, 10, 0.4), 0), Math.floor(s.t * 30), () => {
      g.sky("#141a45", "#2b3a7a", 440);
      for (const x of [34, 506]) {
        g.line(x, 150, x, 440, INK, 8);
        g.rr(x - 44, 150, 88, 44, 8, "#fff6c9", INK, 4);
        c.save();
        c.globalAlpha = 0.16;
        g.oval(x, 172, 130, 130, "#fff6c9", null, 0);
        c.restore();
      }
      for (const [x, y, at, colour] of [[120, 400, 1, "#ff9bb0"], [424, 384, 3, "#8fe3a5"], [270, 430, 9, "#ffe14d"], [150, 380, 12, "#7cb7ff"], [400, 400, 13.5, "#ff9bb0"]]) firework(g, x, y, seg(b, at, at + 1.6), colour);
      // the stands, and everybody in them
      c.fillStyle = "#3b4a8a";
      c.fillRect(0, 440, W, 300);
      for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 9; i++) {
          const n = row * 9 + i;
          g.mochi(LOCAL, (Math.floor(b) + n) % 3 ? "win" : "idle", 16 + i * 64 + (row % 2) * 30, 540 + row * 86 - hop(b, n * 0.13) * 16, 104, { wear: CAP });
        }
      }
      c.fillStyle = "#4fae6a";
      c.fillRect(0, 760, W, H - 760);
      g.line(0, 760, W, 760, INK, 4);
      for (let i = 0; i < 5; i++) g.line(40 + i * 120, 760, i * 180 - 90, H, "rgba(255,255,255,0.5)", 5);
      // the scoreboard
      g.rr(84, 150, 372, 120, 14, "#1d2233", INK, 5);
      if (b < 6 || b >= 11) g.text(T.score, 270, 212, 30, { fill: "#ffe14d", max: 340 });
      else {
        const n = Math.min(4, Math.floor(b - 6));
        g.at(270, 212, { sy: lerp(0.1, 1, ease.out(seg(frac(b), 0, 0.25))) }, () => g.text(T.board[n], 0, 0, 44, { fill: n % 2 ? "#8fe3a5" : "#ff9bb0", max: 340 }));
      }
      // down at the front
      const hx = lerp(400, 270, ease.inOut(seg(b, 10.4, 11.2)));
      let spin = 0;
      FIVES.forEach((at, i) => (spin += (i % 2 ? -1 : 1) * 0.5 * (1 - ease.out(seg(b, at, at + 0.5))) * (b >= at ? 1 : 0)));
      g.mochi(HOST, b >= 14.5 ? "down" : fives ? "hurt" : within(b, 6, 10.4) ? "hurt" : "idle", hx, 944, 230, { ...(fives ? {} : bob(b, 0.5)), rot: spin });
      if (!fives) g.mochi(LOCAL, "win", lerp(130, -170, ease.in(seg(b, 10.4, 11))), 944 - hop(b) * 18, 230, { wear: COOL });
      FIVES.forEach((at, i) => {
        const side = i % 2 ? 1 : -1;
        const reach = lunge(b, at);
        if (reach <= 0) return;
        g.mochi(LOCAL, "win", 270 + side * lerp(430, 150, reach), 944, 220, { wear: i % 3 ? CAP : COOL, rot: -side * 0.15 });
        slapMark(g, 270 + side * 76, 770, seg(b, at, at + 0.45));
        if (within(b, at, at + 0.5)) g.chip(T.five, 270 + side * 120, 650, { size: 24, fill: "#ffe14d", align: "center", scale: pop(b, at, 0.15) });
      });
      g.bubble(T.who, 400, 706, { size: 28, scale: within(b, 4, 5.6) ? pop(b, 4, 0.3) : 0, max: 260, side: -0.5 });
      g.bubble(T.noidea, 150, 706, { size: 28, scale: within(b, 5, 6.6) ? pop(b, 5, 0.3) : 0, max: 240, side: 0.5 });
      g.bubble(T.hand, 270, 708, { size: 28, scale: pop(b, 14.6, 0.3), max: 260 });
    });
    if (b < 4) g.telop(T.usa, W / 2, 370, 110, { fill: ["#ff6b6b", "#fff", "#7cb7ff"][Math.floor(b) % 3], scale: 1 + 0.3 * (1 - seg(frac(b), 0, 0.5)) });
    if (within(b, 9, 11)) g.telop(T.clock, W / 2, 380, 46, { scale: slam(b, 9, 0.4) });
    if (fives && done > 0) g.telop(`${T.awesome}${done}`, W / 2, 370, 60, { scale: 1 + 0.25 * (1 - seg(frac(b * 2), 0, 0.5)) * (b < 14.5 ? 1 : 0) });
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
      const leap = turned ? ease.bounce(seg(b, 5.6, 6.6)) * 70 + hop(b) * 10 : 0;
      g.mochi(HOST, turned ? "win" : b < 3 ? "down" : "idle", b >= 3 ? 196 : 270, 1010 - leap, 430, { sy: 1 + Math.sin(b * Math.PI * 0.5) * 0.015, rot: b < 3 ? 0.06 : 0, wear: turned ? COOL : null });
      rec(g, s);
      phone(g, 404, 500, { scale: pop(b, 3, 0.4), rot: rings ? Math.sin(b * 60) * 0.12 : 0.06, name: T.mammaName, screen: "#ffd9d0" }, () => {
        g.mochi(HOST, b >= 7.4 ? "hurt" : "idle", 0, 150, 230, { ...bob(b) });
      });
      g.bubble(T.mamma, 404, 322, { size: 30, scale: within(b, 3.6, 5.6) ? pop(b, 3.6, 0.3) : 0, max: 250, side: -0.3 });
      g.bubble(T.who2, 404, 322, { size: 30, scale: pop(b, 7.4, 0.3), max: 280, side: -0.3 });
    });
    if (b < 3) {
      const shown = [...T.h1].slice(0, Math.floor(b * 26)).join("");
      g.telop(shown.padEnd(1, " "), W / 2, 252, g.fit(T.h1.split("\n"), 40, W - 70), { fill: "#fff", max: W * 2 });
    }
    if (turned) {
      g.flash(0.8 * (1 - seg(b, 5.6, 6)));
      if (b < 7.3) g.telop(T.awesome2, W / 2, 226, 74, { scale: slam(b, 5.6, 0.4), rot: -0.04 });
      g.chip(T.changed, 190, 620, { size: 24, fill: "#ffe14d", align: "center", scale: pop(b, 8.4, 0.3) });
    }
  },
};

const ochi = {
  id: "ochi", beats: 12,
  draw(g, s) {
    const { b, T } = s;
    const hit = lunge(b, 1.5);
    const bowed = (ease.out(seg(b, 7, 7.4)) - ease.inOut(seg(b, 8, 8.4))) * 40;
    const apart = (bowed / 40) * 46; // a step back to bow
    const up = ease.back(seg(b, 8.5, 9.1));
    shaken(g, jolt(b, 1.5, 22) + jolt(b, 4.6, 10) + jolt(b, 8.5, 16) + jolt(b, 10, 16), Math.floor(s.t * 30), () => {
      manzaiStage(g, s, { curtain: "#3c5a9a" });
      g.mochi(HOST, b < 2.4 || within(b, 3, 4.4) || b >= 10 ? "attack" : b >= 8.5 ? "hurt" : "idle", 150 + hit * 110 - apart - up * 60, 812, 220, { ...bob(b), rot: (bowed * Math.PI) / 180 + hit * 0.25, wear: COOL });
      g.mochi(LOCAL, within(b, 1.5, 2.8) ? "hurt" : "win", 392 + hit * 30 + apart, 812, 226, { ...bob(b, 0.5), rot: (-bowed * Math.PI) / 180 + hit * 0.3, wear: CAP });
      slapMark(g, 318, 660, seg(b, 1.5, 2.2));
      g.bubble("AWESOME!", 392, 566, { size: 34, scale: b < 1.4 ? pop(b, 0.1, 0.3) : 0, side: -0.3 });
      g.bubble(T.o1, 160, 566, { size: 28, scale: within(b, 3, 4.5) ? pop(b, 3, 0.3) : 0, max: 290, side: 0.3 });
      g.bubble(T.amazing, 392, 566, { size: 32, scale: within(b, 4.6, 5.9) ? pop(b, 4.6, 0.3) : 0, max: 280, side: -0.3 });
      // and the tip screen comes up one more time
      tablet(g, 348, lerp(1400, 600, up), 0.82, () => {
        g.text(T.tipVideo, 0, -150, 30, { max: 310 });
        tipButtons(g, -30, [18, 25, 100], { fill: "#ffd9d0" });
        g.mochi(LOCAL, "win", 0, 200, 130, { wear: CAP });
      });
      if (b >= 9.2) g.telop(T.stare, 440, 350, 30, { fill: "#fff", scale: pop(b, 9.2, 0.3), rot: 0.1, max: 190 });
    });
    if (within(b, 1.5, 3)) {
      g.flash(0.8 * (1 - seg(b, 1.5, 1.9)));
      g.telop(T.nande, W / 2, 300, 92, { fill: "#ff6b6b", scale: slam(b, 1.5, 0.35), rot: -0.05 });
    }
    if (within(b, 6, 7)) g.telop(T.enough, W / 2, 300, 84, { scale: slam(b, 6, 0.3) });
    if (within(b, 7, 8.5)) g.telop(T.thanks, W / 2, 290, 50, { fill: "#fff", scale: pop(b, 7, 0.3) });
    if (b >= 10) g.telop(T.o2, W / 2, 226, 64, { fill: "#ff6b6b", scale: slam(b, 10, 0.35), rot: -0.04 });
  },
};

// ------------------------------------------------------------------ the sound

const MUSIC = {
  hello: () => band(12, { chords: ["C", "F", "C", "G"], drums: "k.hsk.hs", riff: ["0-2-3-2-", "0-2-4-2-"] }),
  coffee: () => [
    ...band(8, { chords: ["F", "G"], drums: "k...k...", arp: 0.08 }),
    ...shifted(band(8, { chords: ["C", "Am"], drums: "k.h.s.h.", theme: [0, 1] }), 8),
  ],
  burger: () => [
    ...band(7, { chords: ["C", "C"], drums: "khkhkhkh", arp: 0, riff: ["01234321", "01234343"] }),
    ...shifted(band(7, { chords: ["Am", "F"], drums: "k.h.s.h.", arp: 0.08, bass: 0.4, riff: ["4_3_2_1_"], wave: "tri", lead: 0.45 }), 7),
  ],
  tip: () => [
    ...band(8, { chords: ["Am", "Dm"], drums: "h...h...", bass: 0.3, arp: 0.06, riff: ["2___1___", "2___3___"], wave: "soft", lead: 0.4 }),
    ...shifted(band(6, { chords: ["C", "G"], drums: "k.s.k.sk", riff: ["0234-4-4"] }), 8),
  ],
  units: () => [
    ...band(3, { chords: ["Am"], drums: "h.h.h.h.", arp: 0.08, bass: 0.4 }),
    ...shifted(band(9, { chords: ["F", "G", "C"], drums: "k.h.s.h.", riff: ["0-2-3-2-", "0-2-4-2-", "01234321"] }), 3),
  ],
  drive: () => [
    ...band(2, { chords: ["C"], drums: "..h...h.", arp: 0.06 }),
    ...shifted(band(12, { chords: ["C", "F", "G"], drums: "khshkhsh", arp: 0.12, riff: ["00223344", "00223344", "02343234"] }), 2),
  ],
  store: () => [
    ...band(2, { chords: ["C"], drums: "k.h.s.h.", theme: [0] }),
    ...shifted(band(10, { chords: ["Am", "F"], drums: "..h...h.", arp: 0.1, bass: 0.35, riff: ["4_3_2_1_", "3_2_1_0_"], wave: "tri", lead: 0.4 }), 2),
  ],
  game: () => band(16, { chords: ["C", "F", "G", "C"], drums: "k.k.s.kk", arp: 0.1, riff: ["0-0-2---", "0-0-3---", "0-0-4---", "4-3-2-0-"] }),
  hotel: () => [
    ...band(3, { chords: ["C", "Am"], drums: "........", bass: 0.32, arp: 0.05, riff: ["2___3___"], wave: "soft", lead: 0.42 }),
    ...shifted(band(4.4, { chords: ["C", "G"], drums: "k.s.k.sk", theme: [0, 3] }), 5.6),
  ],
  ochi: () => [
    ...band(8, { chords: ["F", "G"], drums: "k.s.k.sk", riff: ["0-2-3-2-", "0-2-4-4-"] }),
    ...shifted(band(3.5, { chords: ["Am"], drums: "h.h.h.h.", arp: 0.08, bass: 0.4 }), 8.5),
  ],
};

const ring = (at) => [at, at + 0.2].map((when) => [when, { voices: [0, 0.07].map((t) => ({ w: "p50", f: 1320, t, d: 0.05, v: 0.4 })) }, 0.8]);

const CUES = {
  hello: (T) => [
    [0.2, "swish", 0.6], [1, { say: T.hey, who: "local" }, 0.9], [2.3, { say: T.hello2, who: "host" }, 0.7], [2.8, "turbo", 0.7], [4, "bighit", 0.7], [4, "huh", 0.6],
    ...[6, 7, 8, 9].flatMap((at) => [[at, "swish", 0.7], [at + 0.3, { say: T.hau, who: "local" }, 0.7]]), [7.2, { say: T.fine, who: "host" }, 0.7], [9.2, { say: T.fine, who: "host" }, 0.7],
    [10, { say: T.hello4, who: "host", slow: true }, 0.8], [10, "bad", 0.4],
  ],
  coffee: (T) => [
    [0.3, { say: T.small, who: "host" }, 0.8], [2, "hit", 0.8], [2, "huh", 0.6], [4, "bighit", 0.7], [6, "ko", 0.6], [6, "bighit", 0.9],
    [8, "cloud", 0.8], [8, "toss", 0.5], ...[9, 10, 11].map((at) => [at, "pat", 0.4]), [12.3, { say: T.refill, who: "local" }, 0.9],
    [12.6, { voices: tone("noise", 1200, 500, 1, 0.25) }, 0.6], [14, { say: T.dent, who: "host" }, 0.8],
  ],
  burger: (T) => [
    [0.2, { say: T.order, who: "host" }, 0.8], ...LAYERS.map((_, i) => [1.5 + i * 0.45, "pon", 0.55]), [7, "bighit", 0.9], [7, "good", 0.5], [8.5, { say: T.mouth, who: "host", slow: true }, 0.8],
    [10, "bighit", 0.7], ...Array.from({ length: 10 }, (_, i) => [10.2 + i * 0.2, "shake", 0.6]), [12.3, { say: T.enjoy, who: "local" }, 0.9],
  ],
  tip: (T) => [
    [0.2, "open", 0.7], [3, "huh", 0.5], [3.2, "hoi", 0.6], [4.4, "hoi", 0.6], [5.6, "toss", 0.7], [6.5, "error", 0.8], [6.5, "bighit", 0.6],
    [8, "select", 0.8], [8.3, "bighit", 0.8], [8.3, "bad", 0.5], [9, "bighit", 0.7], [11, { say: T.great, who: "local" }, 0.9], [12.2, { say: T.wallet, who: "host", slow: true }, 0.8],
  ],
  units: (T) => [
    [0.3, { say: T.hot, who: "host" }, 0.9], [0.5, { voices: tone("tri", 700, 200, 0.9, 0.4) }, 0.6], [3, "bighit", 0.7], [3.3, { say: T.itsF, who: "local" }, 0.8], [5, { say: T.still, who: "host" }, 0.8],
    ...[0, 1, 2, 3, 4, 5].map((i) => [6.5 + i * 0.6, "pon", 0.6]), [10.5, "bighit", 0.8], [10.5, "error", 0.6],
  ],
  drive: (T) => [
    [0.9, { say: T.letsDrive, who: "local" }, 0.9], [2, "ko", 0.6], [2, "bighit", 0.9], [4.5, "turbo", 0.7], ...[5, 7, 9].map((at) => [at, "swish", 0.8]), ...[5.4, 7.4, 9.4].map((at) => [at, "select", 0.6]),
    [11, "bighit", 0.7], [11, "candy", 0.7], [11.5, "good", 0.6], [12.4, { say: T.never, who: "host", slow: true }, 0.8],
  ],
  store: () => [
    [0.8, "open", 0.7], [2, "bighit", 0.8], [2, { voices: tone("noise", 9000, 3000, 0.7, 0.3) }, 0.7], ...[2.5, 3, 3.5, 4].map((at) => [at, "shake", 0.6]), [3, "pon", 0.5],
    ...[5.5, 6.5, 7.5, 8.5].map((at) => [at, "hit", 0.7]), [10, "toss", 0.7], [10.8, "bighit", 0.8], [10.8, "block", 0.8],
  ],
  game: (T) => [
    ...[0, 1, 2, 3].flatMap((at) => [[at, { say: T.usa, who: "local" }, 0.8], [at, { say: T.usa, who: "deep" }, 0.6], [at, "hit", 0.5]]), [1, "special", 0.5], [3, "special", 0.5],
    [4, { say: T.who, who: "host" }, 0.8], [5, { say: T.noidea, who: "local" }, 0.9], ...[6, 7, 8, 9, 10].map((at) => [at, "block", 0.8]), [9, "bighit", 0.7],
    ...[11.5, 12, 12.5, 13, 13.5, 14].flatMap((at) => [[at, "hit", 0.8], [at, "pon", 0.5]]), [14.6, { say: T.hand, who: "host", slow: true }, 0.8], [14.6, "bad", 0.4],
  ],
  hotel: (T) => [
    [0, { say: T.h1, who: "host", slow: true }, 0.7], ...ring(3), [3.6, { say: T.mamma, who: "mamma" }, 0.8], [5.6, "bighit", 0.9], [5.6, "win", 0.5], [5.7, { say: T.awesome2, who: "host" }, 0.9],
    [7.4, "huh", 0.6], [7.5, { say: T.who2, who: "mamma", slow: true }, 0.8], [8.4, "pon", 0.5],
  ],
  ochi: (T) => [
    [0.1, { say: "AWESOME", who: "local" }, 0.9], [1.5, "bighit", 0.9], [1.5, "hit", 0.8], [1.6, { say: T.nande, who: "host" }, 0.9], [3, { say: T.o1, who: "host" }, 0.9],
    [4.6, { say: T.amazing, who: "local" }, 0.9], [4.6, "pon", 0.6], [6, "hit", 0.7], [6, { say: T.enough, who: "host" }, 0.9], [7, { say: T.thanks, who: "host" }, 0.7], [7, { say: T.thanks, who: "local" }, 0.6],
    [8.5, "open", 0.8], [8.5, "bighit", 0.7], [9.2, "huh", 0.6], [10, "bighit", 0.9], [10, "error", 0.6], [10.1, { say: T.o2, who: "host" }, 0.9],
  ],
};

export const show = makeShow({
  id: "usa-day",
  text: TEXT,
  cast: [LOCAL],
  scenes: [hookScene([[LOCAL, CAP], [LOCAL, COOL]]), hello, coffee, burger, tip, units, drive, store, game, hotel, ochi, ctaScene(10)],
  music: MUSIC,
  cues: CUES,
});
