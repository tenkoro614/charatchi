// "I joined a Japanese company for one day": a one-minute travel video by Pizza Mochi, the mochi from Italy who
// goes round the Charatchi world with a camera. Twelve quick scenes on a 150 BPM beat (150 beats = 60 seconds):
// the packed train, the morning shout, the bowing contest, seven stamps for one pencil, the meeting about the
// meeting, "ho-ren-so", waiting for the boss to go home, the party, the last train, the review, and the game.
// Every frame is drawn from the time alone (see stage.js), and the sound is the game's own chip synth, so the
// same episode can play in a page or be rendered to a movie: node scripts/make-show-video.mjs japan-company ja
import { W, H, INK, clamp, lerp, seg, rnd, ease, pop, slam, timeline } from "./stage.js";
import { seq, note, speech, synth, renderSfx } from "../public/sound.js";

export const BEAT = 0.4; // seconds: 150 beats a minute

const HOST = "pizza";
const STAFF = "mochi";

const TEXT = {
  ja: {
    channel: "ピザもちの せかい旅", episode: "#12 日本",
    ciao: "チャオ！\nピザもち だよ！", title1: "日本の 会社に", title2: "1日 入社", title3: "してみた！", wild: "ヤバい",
    lTrain: "AM 7:00 つうきん", train1: "まずは 電車に のる", canI: "の、のれる…？", train2: "えきいんさんが\nおしこむ！？", full: "乗車率 250%", flat: "ぼく… のびてる…",
    lChorei: "AM 8:30 ちょうれい", chorei1: "まいあさ ぜんいんで さけぶ", motto: "社訓", shout: ["ねばり！", "のびる！", "まごころ！"], pizza: "ピ、ピザ！",
    taiso: "つぎは たいそう！", count: ["いち", "に", "さん", "し"], sync: "ぜんいん ぴったり\n（ぼく いがい）", me: "ぼく",
    lBow: "AM 9:00 めいしこうかん", boss: "部長", bow1: "あいてより ひくく\nおじぎ する", b1: "地下1かい", lost: "まけた…",
    lHanko: "AM 10:00 ハンコ", hanko1: "えんぴつ 1本 かうのに", hanko2: "ハンコ 7こ！", form: "えんぴつ こうにゅう しんせいしょ", ranks: ["係長", "課長", "次長", "部長", "専務", "副社長", "社長"],
    seal: ["係", "課", "次", "部", "専", "副", "社"], pon: "ポン！", away: "社長は しゅっちょう中", wait: "しょうにんまち\n3日", pencil: "えんぴつ…",
    lMeet: "AM 11:00 かいぎ", agenda: "ぎだい：\nつぎの かいぎは いつ？", nod: "なるほど", decision: "けつろん：\nつぎの かいぎで きめる", eh: "えっ…？", loop: "∞ループ",
    lHoren: "PM 2:00 ほうれんそう", horenso: "ホウレンソウは？", fresh: "はい！ とれたて！", hrs: [["ほう", "こく"], ["れん", "らく"], ["そう", "だん"]], notveg: "やさいじゃ なかった…",
    lOver: "PM 6:00 ていじ", bye: "おつかれさま〜！", stare: "じーっ…", rule: "部長が かえるまで\nだれも かえらない", hours: ["PM 7:00", "PM 8:00", "PM 9:00", "PM 10:00"],
    off: "じゃ、おさきに", gone: "0.2びょうで\nぜんいん きえた", fast: "はやっ！",
    lParty: "PM 10:30 のみかい", kanpai: "かんぱーい！", pour: "グラスが あいたら\nすぐ つぐ！", refills: "おかわり ×", song: "♪ ねばって〜 のびて〜", rounds: ["二次会！", "三次会！", "四次会！？"],
    lLast: "AM 0:12 しゅうでん", dash: "ぜんいん ダッシュ！", again: "また 250%", used: "…なれてきた",
    lHotel: "AM 1:00 ホテル", r1: "つかれた…\nもう うごけない…", r2: "でも かえりぎわ、部長が\nおにぎりを くれた", r3: "「きょうは ありがとう」\nって。", r4: "…ちょっと ないた。",
    tired: "つかれ", kind: "やさしさ", r5: "あしたも いく！",
    subline: "チャンネルとうろく\nよろしく！", sub: "とうろく", subbed: "とうろくずみ",
    app: "キャラっち", tag: "きみだけの もちを そだてよう", tag2: "写真を たべて まいにち しんか", url: "charatchi.web.app", next: "つぎは どこの くに？",
  },
  en: {
    channel: "Pizza Mochi's World Trip", episode: "#12 Japan",
    ciao: "Ciao!\nPizza Mochi here!", title1: "I joined a", title2: "JAPANESE\nCOMPANY", title3: "for ONE day!", wild: "WILD",
    lTrain: "7:00 AM Commute", train1: "First, catch the train", canI: "C-can I fit...?", train2: "Station staff\nPUSH you in!?", full: "250% FULL", flat: "I'm... being flattened...",
    lChorei: "8:30 AM Morning assembly", chorei1: "Every morning, everyone shouts", motto: "MOTTO", shout: ["STICK!", "STRETCH!", "SINCERITY!"], pizza: "P-PIZZA!",
    taiso: "Next: exercises!", count: ["ONE", "TWO", "THREE", "FOUR"], sync: "Perfect sync\n(except me)", me: "me",
    lBow: "9:00 AM Business cards", boss: "Boss", bow1: "Bow LOWER\nthan the other one", b1: "Basement B1", lost: "I lost...",
    lHanko: "10:00 AM Stamps", hanko1: "To buy ONE pencil", hanko2: "7 stamps!", form: "Request to buy a pencil", ranks: ["Chief", "Manager", "Deputy", "Director", "Exec", "VP", "CEO"],
    seal: ["係", "課", "次", "部", "専", "副", "社"], pon: "STAMP!", away: "The CEO is on a trip", wait: "Approval in\n3 days", pencil: "My pencil...",
    lMeet: "11:00 AM Meeting", agenda: "Agenda:\nWhen is the next meeting?", nod: "I see", decision: "Decision:\nDecide at the next meeting", eh: "Wait... what?", loop: "∞ LOOP",
    lHoren: "2:00 PM Ho-Ren-So", horenso: "Where's your\nHO-REN-SO?", fresh: "Here! Fresh spinach!", hrs: [["Ho", "koku = Report"], ["Ren", "raku = Contact"], ["So", "dan = Consult"]], notveg: "Not the vegetable...",
    lOver: "6:00 PM Closing time", bye: "Bye, everyone!", stare: "stare...", rule: "Nobody leaves\nbefore the boss", hours: ["7:00 PM", "8:00 PM", "9:00 PM", "10:00 PM"],
    off: "Well, I'm off", gone: "Everyone gone\nin 0.2 seconds", fast: "So fast!",
    lParty: "10:30 PM After-work party", kanpai: "KANPAI!", pour: "Empty glass?\nRefill it NOW!", refills: "Refills ×", song: "♪ Stick~ and stretch~", rounds: ["ROUND 2!", "ROUND 3!", "ROUND 4!?"],
    lLast: "12:12 AM Last train", dash: "EVERYBODY RUN!", again: "250% AGAIN", used: "...I'm getting used to it",
    lHotel: "1:00 AM Hotel", r1: "I'm wiped out...\nI can't move...", r2: "But as I left, the boss\ngave me a rice ball", r3: "\"Thanks for today,\"\nhe said.", r4: "...I cried a little.",
    tired: "Tiring", kind: "Kindness", r5: "I'm going back tomorrow!",
    subline: "Subscribe,\nokay?", sub: "Subscribe", subbed: "Subscribed",
    app: "Charatchi", tag: "Raise a mochi of your own", tag2: "It eats your photos and evolves", url: "charatchi.web.app", next: "Which country next?",
  },
};

// ------------------------------------------------------------------ small helpers

const frac = (x) => x - Math.floor(x);
/** A bounce on every beat: how far through the hop (0…1…0) a mochi is. */
const hop = (b, k = 0) => Math.abs(Math.sin(Math.PI * (b + k)));
/** Squash and stretch to the beat. */
const bob = (b, k = 0, amount = 0.06) => ({ sy: 1 - amount / 2 + amount * hop(b, k), sx: 1 + amount / 2 - amount * hop(b, k) });
/** Is x in [a, b)? */
const within = (x, a, b) => x >= a && x < b;

/** Runs `draw` with the whole picture jolted, `amount` pixels at most. */
function shaken(g, amount, seed, draw) {
  if (amount <= 0.2) return draw();
  g.at((rnd(seed) - 0.5) * 2 * amount, (rnd(seed + 9) - 0.5) * 2 * amount, {}, draw);
}
/** The jolt after something lands at beat `at`: strong, gone within `len` beats. */
const jolt = (b, at, strength = 16, len = 0.8) => (b < at ? 0 : strength * (1 - seg(b, at, at + len)) ** 2);

/** The corners of a camera's viewfinder, and its red light. */
function rec(g, s) {
  const c = g.c;
  c.save();
  c.strokeStyle = "rgba(255,255,255,0.9)";
  c.lineWidth = 5;
  c.lineCap = "round";
  for (const [x, y, dx, dy] of [[30, 150, 1, 1], [W - 30, 150, -1, 1], [30, H - 110, 1, -1], [W - 30, H - 110, -1, -1]]) {
    c.beginPath();
    c.moveTo(x + dx * 44, y);
    c.lineTo(x, y);
    c.lineTo(x, y + dy * 44);
    c.stroke();
  }
  c.restore();
  if (frac(s.t * 1.2) < 0.6) g.oval(W - 118, 176, 8, 8, "#ff4b4b", null, 0);
  g.text("REC", W - 78, 177, 22, { fill: "#fff" });
}

function room(g, { wall, floor, floorY }) {
  g.fill(wall);
  g.c.fillStyle = floor;
  g.c.fillRect(0, floorY, W, H - floorY);
  g.line(0, floorY, W, floorY, INK, 4);
}

/** A potted plant, to make a wall an office. */
function plant(g, x, y, sway = 0) {
  for (const [dx, a] of [[-26, -0.5], [0, 0], [26, 0.5]]) {
    g.at(x + dx * 0.4, y - 40, { rot: a + sway }, () => {
      g.c.beginPath();
      g.c.ellipse(0, -44, 17, 46, 0, 0, Math.PI * 2);
      g.paint("#7cc58f", INK, 4);
    });
  }
  g.path([[x - 30, y - 44], [x + 30, y - 44], [x + 22, y], [x - 22, y]]);
  g.paint("#e08e5b", INK, 4);
}

function clock(g, x, y, r, hours) {
  g.oval(x, y, r, r, "#fffdf6", INK, 5);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.line(x + Math.sin(a) * r * 0.8, y - Math.cos(a) * r * 0.8, x + Math.sin(a) * r * 0.9, y - Math.cos(a) * r * 0.9, INK, 2.5);
  }
  const hour = (hours / 12) * Math.PI * 2;
  const minute = frac(hours) * Math.PI * 2;
  g.line(x, y, x + Math.sin(hour) * r * 0.5, y - Math.cos(hour) * r * 0.5, INK, 6);
  g.line(x, y, x + Math.sin(minute) * r * 0.75, y - Math.cos(minute) * r * 0.75, "#e8545f", 4);
  g.oval(x, y, 4, 4, INK, null, 0);
}

function sweat(g, x, y, k, scale = 1) {
  for (let i = 0; i < 3; i++) {
    const p = frac(k * 1.5 + i / 3);
    g.at(x + (i - 1) * 22 * scale + p * (i - 1) * 16, y - p * 34 * scale, { scale: scale * (1 - p * 0.5), alpha: 1 - p }, () => {
      g.path([[0, -10], [7, 4], [0, 9], [-7, 4]]);
      g.paint("#8fd3ff", INK, 2.5);
    });
  }
}

/** A window of the packed train with the host pressed against the glass. */
function squashedAtTheWindow(g, s, b, { night, pose, title, line, lineAt }) {
  const { T } = s;
  shaken(g, jolt(b, 0, 18), Math.floor(s.t * 30), () => {
    g.fill(night ? "#d8d4dc" : "#f7f3ea");
    g.c.fillStyle = night ? "#59a37a" : "#6cc08b";
    g.c.fillRect(0, 760, W, 30);
    g.rr(34, 262, 472, 452, 34, night ? "#3f4c86" : "#a9dcf2", INK, 7);
    g.c.save();
    g.c.beginPath();
    g.c.roundRect(38, 266, 464, 444, 30);
    g.c.clip();
    const push = Math.sin(b * Math.PI) * 5;
    g.mochi(STAFF, night ? "down" : "hurt", 92 - push, 800, 380, { sx: 1.15, sy: 0.86, rot: -0.12, wear: "tie" });
    g.mochi(STAFF, "idle", 456 + push, 790, 400, { sx: 1.1, sy: 0.9, rot: 0.14, wear: "tie" });
    g.mochi(STAFF, night ? "down" : "attack", 250, 470, 300, { sx: 1.3, sy: 0.8, wear: "tie" });
    g.mochi(HOST, pose, 270, 742, 400, { sx: 1.46 + 0.04 * Math.sin(b * Math.PI * 2), sy: 0.68 - 0.02 * Math.sin(b * Math.PI * 2) });
    // the glass
    g.c.globalAlpha = 0.22;
    g.c.fillStyle = "#fff";
    for (const x of [70, 150, 380]) {
      g.c.beginPath();
      g.c.moveTo(x, 720);
      g.c.lineTo(x + 150, 250);
      g.c.lineTo(x + 190 + (x % 60), 250);
      g.c.lineTo(x + 40 + (x % 60), 720);
      g.c.fill();
    }
    g.c.restore();
    if (night) g.flash(0.16, "#1b2350");
  });
  g.telop(title, W / 2, 196, 86, { scale: slam(b, 0) });
  g.bubble(line, 300, 452, { size: 30, scale: pop(b, lineAt), max: 360, side: 0.3 });
}

/** A request form's stamp, pressed by somebody of rank `i`. */
function sealMark(g, x, y, char, i, scale) {
  if (scale <= 0) return;
  g.at(x, y, { scale, rot: (rnd(i * 5 + 2) - 0.5) * 0.5 }, () => {
    g.oval(0, 0, 28, 28, "rgba(255,255,255,0)", "#e23d4b", 5);
    g.text(char, 0, 2, 30, { fill: "#e23d4b" });
  });
}

function spinach(g, x, y, scale, rot = 0) {
  if (scale <= 0) return;
  g.at(x, y, { scale, rot }, () => {
    for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) {
      g.at(0, 20, { rot: a }, () => {
        g.c.beginPath();
        g.c.ellipse(0, -62, 20, 44, 0, 0, Math.PI * 2);
        g.paint(Math.abs(a) < 0.2 ? "#4fae6a" : "#63c07c", INK, 4);
        g.line(0, -94, 0, -24, "#2f7a48", 3);
      });
    }
    g.rr(-13, 4, 26, 40, 8, "#ff9bb0", INK, 4);
    g.rr(-18, 6, 36, 12, 5, "#fff", INK, 3.5);
  });
}

function mug(g, x, y, level, { tilt = 0, scale = 1 } = {}) {
  g.at(x, y, { scale, rot: tilt }, () => {
    g.c.beginPath();
    g.c.arc(24, -30, 14, -Math.PI / 2, Math.PI / 2);
    g.paint(null, INK, 6);
    g.rr(-22, -58, 44, 58, 8, "rgba(255,255,255,0.85)", INK, 4);
    const h = 50 * clamp(level);
    if (h > 2) {
      g.rr(-18, -4 - h, 36, h, 5, "#ffb347", null, 0);
      g.rr(-18, -10 - h, 36, 10, 5, "#fff6d8", null, 0);
    }
  });
}

function riceBall(g, x, y, scale) {
  g.at(x, y, { scale }, () => {
    g.c.beginPath();
    g.c.moveTo(0, -34);
    g.c.quadraticCurveTo(44, 30, 30, 32);
    g.c.lineTo(-30, 32);
    g.c.quadraticCurveTo(-44, 30, 0, -34);
    g.paint("#fffdf6", INK, 4);
    g.rr(-15, 6, 30, 27, 4, "#3d4a3f", INK, 3);
  });
}

function lantern(g, x, y, sway) {
  g.at(x, y, { rot: sway }, () => {
    g.line(0, -70, 0, -44, INK, 4);
    g.oval(0, 0, 38, 46, "#ffd98a", INK, 4);
    for (const dx of [-18, 0, 18]) g.line(dx, -40 + Math.abs(dx) * 0.3, dx, 40 - Math.abs(dx) * 0.3, "rgba(90,58,44,0.25)", 2);
    g.rr(-20, -52, 40, 10, 4, "#5a3a2c", null, 0);
    g.rr(-20, 42, 40, 10, 4, "#5a3a2c", null, 0);
  });
}

// ------------------------------------------------------------------ the scenes
// Each scene draws itself from `s`: b (beats since it began), t (seconds since the show began), T (its words).

const hook = {
  id: "hook", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    shaken(g, jolt(b, 3, 14) + jolt(b, 4, 14) + jolt(b, 5, 14) + jolt(b, 6, 10), Math.floor(s.t * 30), () => {
      g.rays(W / 2, 600, { turn: s.t * 0.6 });
      g.dots("rgba(255,255,255,0.28)", 44, 5, s.t * 24);
      if (b < 3) {
        const up = ease.back(seg(b, 0, 0.9));
        g.mochi(HOST, "win", W / 2 + Math.sin(b * Math.PI) * 10, lerp(1500, 930, up), 520, { ...bob(b, 0, 0.08), rot: 0.05 * Math.sin(b * Math.PI) });
        g.bubble(T.ciao, 270, 372, { size: 44, scale: pop(b, 0.7), max: 420 });
        rec(g, s);
      } else {
        for (const [i, x] of [[0, 78], [1, 196]]) {
          g.mochi(STAFF, "win", x, lerp(1200, 905, ease.back(seg(b, 5.2 + i * 0.3, 6 + i * 0.3))), 190, { ...bob(b, i * 0.5), wear: "tie" });
        }
        g.mochi(HOST, "win", 410, 900, 250, { ...bob(b, 0, 0.1) });
        g.telop(T.title1, W / 2, 262, 62, { fill: "#fff", scale: slam(b, 3) });
        g.telop(T.title2, W / 2, 408, s.lang === "ja" ? 112 : 84, { scale: slam(b, 4) });
        g.telop(T.title3, W / 2, 556, 70, { fill: "#fff", scale: slam(b, 5) });
        g.burst(432, 168, 74, { scale: pop(b, 6, 0.5), rot: 0.2 + 0.05 * Math.sin(b * 6) });
        g.telop(T.wild, 432, 168, 40, { fill: "#fff", scale: pop(b, 6, 0.5), rot: 0.2, max: 112 });
      }
    });
    if (b >= 3) g.flash(0.9 * (1 - seg(b, 3, 3.5)));
  },
};

const train = {
  id: "train", beats: 12, label: "lTrain",
  draw(g, s) {
    const { b, T } = s;
    if (b >= 8) return squashedAtTheWindow(g, s, b - 8, { night: false, pose: "hurt", title: T.full, line: T.flat, lineAt: 2 });
    const c = g.c;
    g.sky("#bfe6ff", "#fff3d6", 720);
    c.fillStyle = "#d9cdbd";
    c.fillRect(0, 720, W, H - 720);
    c.fillStyle = "#ffd23f";
    for (let x = 0; x < W; x += 44) c.fillRect(x + 6, 736, 32, 12);
    g.line(0, 720, W, 720, INK, 4);
    // the train rolls in and its doors open
    const tx = lerp(760, 0, ease.out(seg(b, 0, 1.7)));
    const open = ease.inOut(seg(b, 2.8, 3.8));
    g.at(tx, 0, {}, () => {
      g.rr(-60, 250, 660, 440, 30, "#f7f3ea", INK, 6);
      c.fillStyle = "#6cc08b";
      c.fillRect(-56, 586, 652, 28);
      for (const wx of [16, 384]) {
        g.rr(wx, 318, 140, 180, 16, "#a9dcf2", INK, 5);
        c.save();
        c.beginPath();
        c.roundRect(wx + 3, 321, 134, 174, 13);
        c.clip();
        for (let i = 0; i < 4; i++) {
          g.mochi(STAFF, i % 2 ? "hurt" : "idle", wx + 22 + i * 34 + Math.sin(b * Math.PI + i) * 3, 520 - (i % 2) * 34, 170, { sx: 0.78, wear: "tie" });
        }
        c.restore();
      }
      // the doorway and what is inside it
      g.rr(190, 300, 160, 372, 8, "#6b5a4e", INK, 5);
      c.save();
      c.beginPath();
      c.rect(193, 303, 154, 366);
      c.clip();
      for (let i = 0; i < 6; i++) {
        const row = Math.floor(i / 3);
        g.mochi(STAFF, ["hurt", "idle", "attack"][i % 3], 216 + (i % 3) * 54 + Math.sin(b * Math.PI * 2 + i) * 2, 480 + row * 150, 165, { sx: 0.62, wear: "tie" });
      }
      for (const side of [-1, 1]) g.rr(270 + side * (40 + open * 80) - 40, 303, 80, 366, 0, "#e9e2d2", INK, 4);
      c.restore();
    });
    // the host, and the station mochi who pushes
    const shove = seg(b, 5.6, 7.9);
    const hostY = lerp(828, 668, ease.inOut(shove));
    const squeeze = lerp(1, 0.5, shove) + (shove > 0 ? Math.sin(b * Math.PI * 6) * 0.03 : 0);
    g.mochi(HOST, shove > 0 ? "hurt" : "idle", 270, hostY, lerp(190, 160, shove), { ...(shove > 0 ? {} : bob(b)), sx: squeeze });
    const staffX = lerp(700, 300, ease.out(seg(b, 4.8, 5.6)));
    if (b >= 4.8) {
      g.mochi(STAFF, "attack", staffX + Math.sin(b * Math.PI * 6) * 5, hostY + 150, 200, { wear: "cap", rot: -0.12 });
      sweat(g, staffX + 70, hostY - 40, b, 0.9);
    }
    g.bubble(T.canI, 286, 628, { size: 28, scale: within(b, 3.9, 5) ? pop(b, 3.9, 0.5) : 0 });
    if (b < 5) g.telop(T.train1, W / 2, 196, 50, { fill: "#fff", scale: pop(b, 1.2) });
    else g.telop(T.train2, W / 2, 196, 54, { scale: slam(b, 5) });
  },
};

const chorei = {
  id: "chorei", beats: 14, label: "lChorei",
  draw(g, s) {
    const { b, T } = s;
    const exercise = b >= 8;
    const SHOUTS = [2, 4, 6];
    const k = SHOUTS.findLastIndex((at) => b >= at);
    shaken(g, SHOUTS.reduce((sum, at) => sum + jolt(b, at, 14, 0.6), 0) + jolt(b, 7, 8, 0.5), Math.floor(s.t * 30), () => {
      room(g, { wall: "#fbeed8", floor: "#e9cfa6", floorY: 610 });
      // the motto on the wall
      g.rr(110, 452, 320, 64, 8, "#fffdf6", "#e8545f", 5);
      g.text(`${T.motto}  ${T.shout.map((word) => word.replace(/[!！]/g, "")).join("・")}`, 270, 485, 22, { max: 296 });
      const lean = exercise ? Math.sin((b - 8) * Math.PI) * 0.26 : 0;
      const crew = [
        ...[70, 170, 270, 370, 470].map((x) => ({ x, y: 640, h: 118 })),
        ...[110, 215, 325, 430].map((x) => ({ x, y: 730, h: 140 })),
        ...[110, 262].map((x) => ({ x, y: 850, h: 170 })),
      ];
      crew.forEach((m, i) => {
        const at = SHOUTS.find((sb) => within(b, sb, sb + 1));
        const jump = at === undefined || exercise ? 0 : ease.bounce(seg(b, at, at + 1)) * 34;
        const glare = !exercise && within(b, 7, 8);
        g.mochi(STAFF, glare ? "attack" : jump > 0 ? "win" : "idle", m.x, m.y - jump, m.h, { ...(exercise ? {} : bob(b)), rot: lean, wear: i === 6 ? "boss" : "tie" });
      });
      // the host is half a beat behind, and then shouts the wrong word
      const late = SHOUTS.find((sb) => within(b, sb + 0.5, sb + 1.5));
      const hostJump = late === undefined || exercise ? 0 : ease.bounce(seg(b, late, late + 1)) * 30;
      const hostPose = exercise ? "idle" : within(b, 6.5, 7) ? "win" : within(b, 7, 8) ? "hurt" : hostJump > 0 ? "win" : "idle";
      g.mochi(HOST, hostPose, 426, 850 - hostJump, 170, { ...bob(b, 0.5), rot: -lean });
      g.bubble(T.pizza, 426, 668, { size: 34, scale: within(b, 6.5, 8) ? pop(b, 6.5, 0.4) : 0, side: -0.4 });
      if (exercise) {
        sweat(g, 426, 690, b);
        g.chip(`${T.me} →`, 300, 906, { size: 20, fill: "#ffe14d", scale: pop(b, 9), align: "right" });
      }
    });
    if (!exercise) {
      if (b < 2) g.telop(T.chorei1, W / 2, 200, 44, { fill: "#fff", scale: pop(b, 0.3) });
      if (k >= 0 && b < SHOUTS[k] + 1.7) g.telop(T.shout[k], W / 2, 300, 104, { scale: slam(b, SHOUTS[k], 0.4), fill: ["#ffe14d", "#8fe3a5", "#ff9bb0"][k] });
    } else {
      const n = Math.floor(b - 8);
      if (b < 11) g.telop(T.taiso, W / 2, 196, 46, { fill: "#fff", scale: pop(b, 8, 0.4) });
      else g.telop(T.sync, W / 2, 206, 44, { scale: slam(b, 11, 0.4) });
      g.telop(T.count[n % 4], W / 2, 350, 96, { fill: "#8fe3a5", scale: pop(b, 8 + n, 0.35) });
    }
  },
};

const bow = {
  id: "bow", beats: 12, label: "lBow",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const step = (at, from, to) => lerp(from, to, ease.out(seg(b, at, at + 0.4)));
    // the boss bows on the beat; the host answers half a beat later, a little lower
    const bossDeg = b < 2 ? 0 : b < 4 ? step(2, 0, 30) : b < 6 ? step(4, 30, 60) : step(6, 60, 90);
    const hostDeg = b < 2.5 ? 0 : b < 4.5 ? step(2.5, 0, 42) : b < 6.5 ? step(4.5, 42, 72) : step(6.5, 72, 90);
    const flat = b >= 7.5;
    const under = b >= 9;
    const sink = ease.in(seg(b, 9, 9.8));
    shaken(g, jolt(b, 7.5, 16) + jolt(b, 9, 22, 1), Math.floor(s.t * 30), () => {
      room(g, { wall: "#e2f0ea", floor: "#cdb89b", floorY: 770 });
      if (!under) plant(g, 270, 770, Math.sin(b * Math.PI) * 0.03);
      if (under) for (const x of [150, 390]) g.oval(x, 790, 92 * ease.out(seg(b, 9, 9.3)), 26 * ease.out(seg(b, 9, 9.3)), "#3a2a22", INK, 5);
      if (!flat) {
        g.mochi(STAFF, "idle", 92, 790, 190, { rot: (bossDeg * Math.PI) / 180, wear: "boss" });
        g.mochi(HOST, hostDeg > 80 ? "hurt" : "idle", 448, 790, 178, { rot: (-hostDeg * Math.PI) / 180 });
        g.chip(T.boss, 92, 572, { size: 20, fill: "#ffe9a8", align: "center", scale: bossDeg < 20 ? 1 : 0 });
        // at ninety degrees their heads meet
        if (b >= 6.7) g.star(272, 700, 34, "#fff3a8", { scale: pop(b, 6.7, 0.3), rot: b * 3 });
        // the cards change hands
        if (b < 2) {
          const swap = ease.inOut(seg(b, 0.6, 1.6));
          g.rr(lerp(150, 392, swap) - 24, 690 - Math.sin(swap * Math.PI) * 70, 48, 30, 4, "#fff", INK, 3);
          g.rr(lerp(392, 150, swap) - 24, 716 - Math.sin(swap * Math.PI) * 40, 48, 30, 4, "#ffe9a8", INK, 3);
        }
      } else {
        c.save();
        if (under) {
          c.beginPath();
          c.rect(0, 0, W, 800);
          c.clip();
        }
        const squash = lerp(0.6, 0.2, ease.out(seg(b, 7.5, 7.9)));
        const wide = lerp(1, 1.7, ease.out(seg(b, 7.5, 7.9))) * (1 - sink * 0.6);
        g.mochi(STAFF, "idle", 150, 792 + sink * 120, 232, { sx: wide, sy: squash, wear: "boss" });
        g.mochi(HOST, "hurt", 390, 792 + sink * 120, 216, { sx: wide, sy: squash });
        c.restore();
      }
      if (b >= 9.4) {
        g.at(270, 640, { scale: pop(b, 9.4, 0.5), rot: -0.04 }, () => {
          g.line(0, 34, 0, 130, INK, 8);
          g.rr(-150, -40, 300, 80, 12, "#fffdf6", INK, 5);
          g.text(`${T.b1} ↓`, 0, 2, 36, { max: 270 });
        });
      }
      g.bubble(T.lost, 390, 762, { size: 30, scale: pop(b, 10.5, 0.5), side: -0.3 });
    });
    // how low they have gone
    const deg = Math.max(bossDeg, hostDeg);
    const dial = flat ? 180 : deg;
    g.at(270, 372, {}, () => {
      c.beginPath();
      c.arc(0, 0, 118, Math.PI, 0);
      c.closePath();
      g.paint("#fffdf6", INK, 5);
      for (let i = 0; i <= 6; i++) {
        const a = Math.PI + (i / 6) * Math.PI;
        g.line(Math.cos(a) * 98, Math.sin(a) * 98, Math.cos(a) * 112, Math.sin(a) * 112, INK, 3);
      }
      const a = Math.PI + (Math.min(dial, 180) / 180) * Math.PI + (flat ? Math.sin(b * 40) * 0.05 : 0);
      g.line(0, 0, Math.cos(a) * 92, Math.sin(a) * 92, "#e23d4b", 7);
      g.oval(0, 0, 9, 9, INK, null, 0);
    });
    const beatOf = flat ? 7.5 : [6.5, 6, 4.5, 4, 2.5, 2].find((at) => b >= at) ?? 0;
    g.telop(flat ? "180°!?" : `${Math.round(deg)}°`, 270, 208, flat ? 86 : 78, { fill: flat ? "#ff6b6b" : "#ffe14d", scale: b < 2 ? 0 : lerp(1.25, 1, ease.out(seg(b, beatOf, beatOf + 0.3))) });
    if (b < 7.5) g.telop(T.bow1, W / 2, 462, 40, { fill: "#fff", scale: pop(b, 0.3) });
  },
};

const hanko = {
  id: "hanko", beats: 12, label: "lHanko",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const STAMP = (i) => 3 + i * 0.5; // six stamps on six half-beats
    const boxes = [0, 1, 2, 3, 4, 5, 6].map((i) => ({ x: i < 4 ? 114 + i * 104 : 166 + (i - 4) * 104, y: i < 4 ? 548 : 668 }));
    let thump = 0;
    for (let i = 0; i < 6; i++) thump += jolt(b, STAMP(i), 9, 0.4);
    shaken(g, thump + jolt(b, 8, 16), Math.floor(s.t * 30), () => {
      g.fill("#e7c79a");
      for (let i = 0; i < 9; i++) g.line(-20, 150 + i * 100 + rnd(i) * 30, W + 20, 170 + i * 100 + rnd(i + 3) * 30, "rgba(90,58,44,0.12)", 3);
      g.at(270, 520, { rot: -0.02 }, () => {
        g.rr(-212, -262, 424, 524, 10, "#fffdf6", INK, 5);
        g.text(T.form, 0, -216, 23, { max: 380 });
        g.line(-180, -192, 180, -192, INK, 2.5);
        // one pencil
        g.at(-30, -110, { rot: -0.5 }, () => {
          g.rr(-70, -13, 120, 26, 4, "#ffd23f", INK, 4);
          g.path([[50, -13], [84, 0], [50, 13]]);
          g.paint("#f4d9b0", INK, 4);
          g.rr(-84, -13, 16, 26, 4, "#ff9bb0", INK, 4);
        });
        g.text("×1", 96, -112, 52);
      });
      boxes.forEach((box, i) => {
        g.rr(box.x - 40, box.y - 40, 80, 80, 8, "#fffdf6", INK, 3.5);
        g.text(T.ranks[i], box.x, box.y - 54, 16, { max: 96, weight: 700 });
        if (i < 6) {
          const at = STAMP(i);
          sealMark(g, box.x, box.y, T.seal[i], i, b >= at ? lerp(1.5, 1, ease.out(seg(b, at, at + 0.25))) : 0);
          // the stamp itself, down and away
          const down = seg(b, at - 0.3, at);
          const away = seg(b, at + 0.1, at + 0.5);
          if (down > 0 && away < 1) {
            g.at(box.x, box.y - 30 - (1 - ease.in(down)) * 200 - away * 240, { alpha: 1 - away }, () => {
              g.rr(-20, -76, 40, 60, 10, "#c98a5a", INK, 4);
              g.rr(-26, -22, 52, 24, 5, "#8a5a3c", INK, 4);
            });
          }
        }
      });
      // a pair of hands for every stamp
      for (let i = 0; i < 6; i++) {
        const at = STAMP(i);
        const side = i % 2 ? 1 : -1;
        const out = ease.out(seg(b, at - 0.4, at)) * (1 - ease.in(seg(b, at + 0.5, at + 0.9)));
        if (out > 0) g.mochi(STAFF, "win", 270 + side * (360 - out * 120), boxes[i].y + 130, 150, { wear: i === 3 ? "boss" : "tie", rot: -side * 0.18 });
        if (within(b, at, at + 0.5)) g.telop(T.pon, boxes[i].x + side * 14, boxes[i].y - 96, 30, { fill: "#fff", scale: pop(b, at, 0.2), rot: side * 0.15 });
      }
      // the seventh box stays empty
      if (b >= 6.5) {
        const box = boxes[6];
        c.save();
        c.setLineDash([9, 9]);
        g.oval(box.x, box.y, 30 + Math.sin(b * Math.PI * 2) * 3, 30 + Math.sin(b * Math.PI * 2) * 3, null, "#e23d4b", 4);
        c.restore();
        g.text("?", box.x, box.y + 2, 38, { fill: "#e23d4b" });
        g.chip(`✈ ${T.away}`, 270, 790, { size: 24, fill: "#dff1ff", scale: pop(b, 6.9, 0.5), align: "center" });
      }
    });
    if (b >= 8) {
      g.flash(0.5 * seg(b, 8, 8.3), "#3a2a22");
      g.telop(T.wait, W / 2, 400, 82, { fill: "#ff8a8a", scale: slam(b, 8, 0.4) });
      [0, 1, 2].forEach((d) => {
        const sc = pop(b, 8.8 + d * 0.4, 0.4);
        g.at(170 + d * 100, 610, { scale: sc, rot: (d - 1) * 0.08 }, () => {
          g.rr(-40, -44, 80, 88, 10, "#fffdf6", INK, 4);
          g.rr(-40, -44, 80, 26, 10, "#e8545f", INK, 4);
          g.text(String(d + 1), 0, 14, 40);
        });
      });
      g.mochi(HOST, "down", 420, lerp(1200, 905, ease.back(seg(b, 9.6, 10.3))), 200, {});
      g.bubble(T.pencil, 410, 706, { size: 30, scale: pop(b, 10.3, 0.5), side: -0.4 });
    }
    if (b < 2) g.telop(T.hanko1, W / 2, 200, 46, { fill: "#fff", scale: pop(b, 0.3) });
    else if (b < 8) g.telop(T.hanko2, W / 2, 200, 76, { scale: slam(b, 2, 0.4) });
  },
};

const meeting = {
  id: "meeting", beats: 10, label: "lMeet",
  draw(g, s) {
    const { b, T } = s;
    const decided = b >= 6;
    shaken(g, jolt(b, 6, 16), Math.floor(s.t * 30), () => {
      room(g, { wall: "#dfe9f5", floor: "#c9d3df", floorY: 700 });
      // the whiteboard and the clock that will not stop
      g.rr(56, 168, 372, 214, 12, "#fffdf6", "#8a97a8", 8);
      if (!decided) g.text(T.agenda, 242, 274, 32, { max: 330 });
      else {
        g.text(T.decision, 242, 274, 32, { fill: "#e23d4b", max: 330 });
        g.c.save();
        g.c.setLineDash([]);
        g.oval(242, 274, 178 * ease.out(seg(b, 6.2, 6.8)), 92 * ease.out(seg(b, 6.2, 6.8)), null, "#e23d4b", 5);
        g.c.restore();
      }
      clock(g, 480, 236, 42, 11 + b * 0.9);
      const seats = [62, 166, 270, 374, 478];
      seats.forEach((x, i) => {
        const nod = decided ? 0 : ease.bounce(frac(b)) * 0.14;
        const cheer = decided ? ease.bounce(frac(b * 2 + i * 0.5)) * 20 : 0;
        g.mochi(STAFF, decided ? "win" : "idle", x, 738 - cheer, 150, { sy: 1 - nod, sx: 1 + nod * 0.5, wear: i === 2 ? "boss" : "tie" });
      });
      g.oval(270, 840, 300, 110, "#c79a6b", INK, 5);
      g.oval(270, 824, 300, 104, "#d9ae80", INK, 5);
      // "I see", "I see", "I see"
      if (!decided) {
        for (let n = 0; n < 9; n++) {
          const at = 1.5 + n * 0.5;
          if (b < at) break;
          g.chip(T.nod, seats[(n * 2) % 5] + (rnd(n) - 0.5) * 24, 560 - Math.floor(n / 5) * 46 - (n % 2) * 44, { size: 21, scale: pop(b, at, 0.3), align: "center" });
        }
      }
      g.mochi(HOST, "back-idle", 440, 1010, 270, { rot: within(b, 7.4, 10) ? Math.sin(b * Math.PI * 4) * 0.03 : 0 });
      if (b >= 7.4) g.telop("?", 446, 690, 80, { fill: "#fff", scale: pop(b, 7.4, 0.3), rot: 0.2 });
      g.bubble(T.eh, 400, 668, { size: 30, scale: pop(b, 7.8, 0.4), side: -0.5 });
    });
    if (decided) g.flash(0.7 * (1 - seg(b, 6, 6.4)));
    g.burst(140, 480, 96, { scale: pop(b, 8.5, 0.4), rot: -0.2, fill: "#7c8cf8", points: 16, depth: 0.84 });
    g.telop(T.loop, 140, 480, 40, { fill: "#fff", scale: pop(b, 8.5, 0.4), rot: -0.2, max: 150 });
  },
};

const horenso = {
  id: "horenso", beats: 8, label: "lHoren",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const wrong = b >= 4;
    shaken(g, jolt(b, 4, 22, 1), Math.floor(s.t * 30), () => {
      room(g, { wall: "#fff1d9", floor: "#e9cfa6", floorY: 760 });
      g.mochi(STAFF, wrong ? "attack" : "idle", 150, 770, 260, { ...bob(b), wear: "boss" });
      g.rr(14, 716, 290, 190, 12, "#c79a6b", INK, 5);
      g.rr(40, 676, 90, 44, 6, "#fffdf6", INK, 4);
      g.chip(T.boss, 216, 742, { size: 20, fill: "#ffe9a8", align: "center" });
      const droop = wrong ? ease.out(seg(b, 4, 4.6)) : 0;
      const up = ease.back(seg(b, 2, 2.6));
      g.mochi(HOST, wrong ? "hurt" : b >= 2 ? "win" : "idle", 400, 850, 216, { ...bob(b, 0.5) });
      spinach(g, 400 + droop * 40, lerp(700, 560, up) + droop * 150, pop(b, 2, 0.5) * 1.1, droop * 1.9);
      if (within(b, 2, 4)) for (let i = 0; i < 4; i++) g.star(400 + Math.cos(i * 1.7 + b) * 120, 520 + Math.sin(i * 2.3 + b) * 70, 16, "#fff3a8", { scale: pop(b, 2.2 + i * 0.15, 0.4), rot: b });
      g.bubble(T.horenso, 176, 500, { size: 30, scale: b < 2 ? pop(b, 0.5, 0.4) : 0, side: 0.3, max: 320 });
      g.bubble(T.fresh, 392, 440, { size: 30, scale: within(b, 2.4, 4) ? pop(b, 2.4, 0.4) : 0, side: -0.4 });
    });
    if (wrong) {
      g.flash(0.45 * (1 - seg(b, 4, 4.8)), "#ff3b3b");
      const fade = 1 - 0.8 * seg(b, 4.8, 5.4);
      g.at(270, 520, { scale: slam(b, 4, 0.3), alpha: fade }, () => {
        for (const a of [-1, 1]) {
          g.at(0, 0, { rot: (a * Math.PI) / 4 }, () => g.rr(-150, -24, 300, 48, 12, "#ff4b4b", INK, 7));
        }
      });
      // what the three sounds stand for
      T.hrs.forEach(([head, tail], i) => {
        const sc = pop(b, 5 + i * 0.5, 0.35);
        if (sc <= 0) return;
        const size = g.fit([head + tail], 60, W - 80);
        g.font(size);
        const wHead = c.measureText(head).width;
        const wAll = c.measureText(head + tail).width;
        g.at(270, 216 + i * 82, { scale: sc }, () => {
          g.telop(tail, -wAll / 2 + wHead + (wAll - wHead) / 2, 0, size, { fill: "#fff", max: W });
          g.telop(head, -wAll / 2 + wHead / 2, 0, size, { fill: "#8fe3a5", max: W });
        });
      });
      g.telop(T.notveg, W / 2, 470, 38, { fill: "#fff", scale: pop(b, 6.8, 0.4) });
    }
  },
};

const overtime = {
  id: "overtime", beats: 16, label: "lOver",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const hours = b < 5 ? 18 : lerp(18, 22, seg(b, 5, 9.6)); // the clock runs from six to ten
    const dark = seg(hours, 18, 22);
    const zip = ease.in(seg(b, 12.5, 12.9));
    const stared = within(b, 2, 5);
    shaken(g, jolt(b, 2, 14) + jolt(b, 12.5, 18), Math.floor(s.t * 30), () => {
      room(g, { wall: "#f3ead8", floor: "#d8c7ad", floorY: 800 });
      // the window, and the day going
      g.rr(306, 168, 196, 150, 12, "#fff", INK, 6);
      c.save();
      c.beginPath();
      c.roundRect(310, 172, 188, 142, 9);
      c.clip();
      const sky = c.createLinearGradient(0, 172, 0, 314);
      sky.addColorStop(0, `rgb(${lerp(255, 24, dark)},${lerp(170, 30, dark)},${lerp(120, 82, dark)})`);
      sky.addColorStop(1, `rgb(${lerp(255, 60, dark)},${lerp(214, 62, dark)},${lerp(150, 124, dark)})`);
      c.fillStyle = sky;
      c.fillRect(306, 168, 196, 150);
      g.oval(460, lerp(250, 380, dark * 1.4), 26, 26, "#ff8a4b", null, 0);
      if (dark > 0.5) g.oval(360, lerp(360, 220, seg(dark, 0.5, 1)), 20, 20, "#fff6c9", null, 0);
      c.restore();
      g.line(404, 172, 404, 314, INK, 4);
      clock(g, 150, 250, 66, hours);
      // three desks: two of the staff, and the host
      [224, 348, 472].forEach((x, i) => {
        const slump = seg(hours, 18.5, 22) * 0.2;
        const pose = b >= 12.5 && i < 2 ? "win" : hours > 20.6 ? "down" : stared && i < 2 ? "attack" : "idle";
        if (i < 2) {
          if (zip < 1) g.mochi(STAFF, pose, x + zip * 760, 742, 138, { sy: 1 - slump, sx: 1 + zip * 1.6, wear: "tie" });
          if (b >= 12.5) g.puff(x + 10, 700, 40 * ease.out(seg(b, 12.5, 13.2)), 1 - seg(b, 13, 14.5));
        } else {
          const stand = b < 2 ? ease.bounce(seg(b, 0.2, 1.2)) * 40 : 0;
          const hostPose = b < 2 ? "win" : stared ? "hurt" : hours > 20.4 && b < 12.5 ? "down" : "idle";
          g.mochi(HOST, hostPose, x, 742 - stand, 138, { sy: 1 - (b < 12.5 ? slump : 0), ...(b < 2 || b > 12.5 ? bob(b) : {}) });
          if (stared) sweat(g, x, 606, b, 0.8);
        }
        g.rr(x - 56, 734, 112, 76, 8, "#c79a6b", INK, 5);
        g.rr(x - 28, 692, 56, 44, 6, b >= 12.9 && i < 2 ? "#59606d" : "#dbeeff", INK, 4);
      });
      if (stared) for (const x of [224, 348]) g.telop(T.stare, x, 574 + rnd(x) * 16, 26, { fill: "#fff", scale: pop(b, 2.1 + rnd(x) * 0.3, 0.3), rot: -0.1 });
      g.bubble(T.bye, 462, 566, { size: 28, scale: b < 2 ? pop(b, 0.4, 0.4) : 0, side: -0.6 });
      g.bubble(T.fast, 462, 596, { size: 34, scale: pop(b, 14.3, 0.4), side: -0.5 });
      // the boss, seen from behind, who decides when the day ends
      const leave = ease.in(seg(b, 11.8, 12.5));
      g.mochi(STAFF, "back-idle", 66 - leave * 380, 1010, 290, { ...bob(b * 0.5, 0, 0.03) });
      if (leave < 0.2) g.chip(T.boss, 70, 700, { size: 20, fill: "#ffe9a8", align: "center" });
      g.bubble(T.off, 110, 678, { size: 30, scale: within(b, 10.5, 12) ? pop(b, 10.5, 0.4) : 0, side: 0.6 });
      if (zip > 0 && zip < 1) g.streaks(7, { count: 18, color: "rgba(255,255,255,0.9)", len: 300, shift: b * 3000, top: 560, bottom: 800 });
    });
    if (stared) {
      g.flash(0.5 * (1 - seg(b, 2, 2.4)));
      g.telop(T.rule, W / 2, 428, 46, { scale: slam(b, 2.6, 0.4) });
    }
    if (within(b, 5, 10.4)) {
      const n = Math.min(3, Math.floor((b - 5.6) / 1));
      if (n >= 0) g.telop(T.hours[n], W / 2, 428, 82, { fill: "#fff", scale: lerp(1.3, 1, ease.out(seg(b, 5.6 + n, 5.9 + n))) });
    }
    if (b >= 13) g.telop(T.gone, W / 2, 428, 52, { scale: slam(b, 13, 0.4) });
  },
};

const party = {
  id: "party", beats: 16, label: "lParty",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const seats = [70, 170, 270, 370, 470];
    const karaoke = b >= 10;
    const ROUNDS = [12.8, 13.8, 14.8];
    shaken(g, jolt(b, 1, 16) + ROUNDS.reduce((sum, at) => sum + jolt(b, at, 10, 0.5), 0), Math.floor(s.t * 30), () => {
      g.sky("#c2513a", "#7c2a1f");
      c.fillStyle = "#5e3423";
      c.fillRect(0, 800, W, H - 800);
      for (let x = 30; x < W; x += 120) g.line(x, 150, x, 800, "rgba(0,0,0,0.12)", 6);
      [110, 270, 430].forEach((x, i) => lantern(g, x, 500 - (i === 1 ? 24 : 0), Math.sin(b * Math.PI * 0.5 + i) * 0.06));
      if (!karaoke) {
        // who is pouring, and for whom
        const ORDER = [2, 0, 3, 1, 2, 0, 3, 1, 2, 0, 1, 3, 2, 0];
        const pourStep = Math.floor((b - 3) / 0.5);
        const level = (i) => {
          if (b < 1.4) return 1;
          if (b < 3) return clamp(1 - (b - 1.4) * 1.2, 0.08);
          let last = -1;
          for (let n = 0; n <= Math.min(pourStep, ORDER.length - 1); n++) if (ORDER[n] === i) last = n;
          return last < 0 ? 0.08 : clamp(1 - (b - (3 + last * 0.5)) * 1.5, 0.08); // a full glass lasts two thirds of a beat
        };
        const toast = b < 2.4 ? ease.out(seg(b, 0.5, 1)) * (1 - ease.in(seg(b, 1.8, 2.4))) : 0;
        seats.forEach((x, i) => {
          const empty = b >= 3 && level(i) < 0.2;
          const id = i === 4 && b < 3 ? HOST : STAFF;
          if (i === 4 && b >= 3) return;
          g.mochi(id, toast > 0.3 ? "win" : empty ? "attack" : "idle", x, 760 - toast * 30 - (empty ? hop(b * 2) * 8 : 0), 160, { ...bob(b, i * 0.25), wear: id === HOST ? null : i === 2 ? "boss" : "tie" });
        });
        g.rr(14, 742, 512, 62, 16, "#8a5a3c", INK, 5);
        seats.forEach((x, i) => {
          if (i === 4 && b >= 3) return;
          mug(g, x + toast * (270 - x) * 0.25, 742 - toast * 190, level(i), { tilt: toast * (x < 270 ? 0.35 : x > 270 ? -0.35 : 0) });
          if (b >= 3 && level(i) < 0.2) g.telop("!", x + 34, 560, 44, { fill: "#ff8a8a", scale: 0.8 + hop(b * 2) * 0.3 });
        });
        if (toast > 0.6) for (let i = 0; i < 7; i++) g.star(270 + Math.cos(i * 0.9) * (80 + toast * 90), 500 + Math.sin(i * 0.9) * (50 + toast * 60), 15, "#fff3a8", { rot: b * 2 + i });
        if (b >= 3) {
          const from = seats[ORDER[clamp(pourStep - 1, 0, ORDER.length - 1)]];
          const to = seats[ORDER[clamp(pourStep, 0, ORDER.length - 1)]];
          const x = lerp(pourStep < 1 ? 470 : from, to, ease.out(seg(frac((b - 3) / 0.5), 0, 0.55)));
          g.streaks(3, { count: 8, color: "rgba(255,255,255,0.5)", len: 160, shift: b * 1500, top: 800, bottom: 930 });
          g.mochi(HOST, "back-idle", x, 950, 200, { rot: (to - from) / 2600, ...bob(b * 2, 0, 0.08) });
          // the jug
          g.at(x + 50, 760, { rot: -0.5 - hop(b * 2) * 0.3 }, () => {
            g.rr(-20, -50, 40, 56, 8, "#ffb347", INK, 4);
            g.path([[-20, -50], [-34, -58], [-20, -38]]);
            g.paint("#ffb347", INK, 4);
          });
          sweat(g, x, 750, b * 1.5, 0.9);
        }
      } else {
        // karaoke: the boss sings, everybody claps, the host is done for
        g.flash(0.35, "#1c0d1f");
        const k = b - 10;
        c.save();
        c.globalAlpha = 0.28;
        for (const [x, colour] of [[120, "#ffe14d"], [420, "#ff9bb0"]]) {
          g.path([[x, 150], [270 - 190 + Math.sin(k * Math.PI * 0.5) * 40, 900], [270 + 190 + Math.sin(k * Math.PI * 0.5) * 40, 900]]);
          g.paint(colour, null, 0);
        }
        c.restore();
        for (const [i, x] of [[0, 84], [1, 196]]) g.mochi(STAFF, "win", x, 850 - hop(k + i * 0.5) * 22, 160, { wear: "tie", rot: Math.sin(k * Math.PI + i) * 0.1 });
        g.mochi(STAFF, "win", 300, 870, 280, { ...bob(k, 0, 0.1), rot: Math.sin(k * Math.PI) * 0.08, wear: "boss" });
        g.at(372, 720 + Math.sin(k * Math.PI) * 6, { rot: 0.5 }, () => {
          g.rr(-7, 0, 14, 60, 6, "#8a97a8", INK, 4);
          g.oval(0, -6, 17, 17, "#59606d", INK, 4);
        });
        g.mochi(HOST, "down", 466, 900, 170, { rot: 0.5, sy: 0.9 });
        for (let i = 0; i < 6; i++) {
          const p = frac(k * 0.35 + i / 6);
          g.telop("♪", 300 + Math.sin(i * 2.1 + p * 3) * 150, 600 - p * 300, 44, { fill: ["#ffe14d", "#ff9bb0", "#8fe3a5"][i % 3], alpha: 1 - p, rot: Math.sin(p * 6 + i) * 0.4 });
        }
      }
    });
    if (within(b, 1, 3)) g.telop(T.kanpai, W / 2, 262, 104, { scale: slam(b, 1, 0.4) });
    if (within(b, 3, 10)) {
      g.telop(T.pour, W / 2, 222, 50, { fill: "#fff", scale: slam(b, 3, 0.4) });
      const n = Math.floor((b - 3) / 0.5) + 1;
      g.telop(`${T.refills}${n}`, W / 2, 348, 58, { scale: 1 + 0.25 * (1 - seg(frac((b - 3) / 0.5), 0, 0.5)) });
    }
    if (karaoke) {
      g.telop(T.song, W / 2, 222, 50, { fill: "#fff", scale: pop(b, 10.2, 0.4) });
      ROUNDS.forEach((at, i) => {
        const [x, y, rot] = [[150, 360, -0.16], [384, 452, 0.14], [262, 560, -0.05]][i];
        g.burst(x, y, i === 2 ? 128 : 104, { scale: pop(b, at, 0.35), rot: rot + b * 0.02, fill: ["#ff9bb0", "#7c8cf8", "#ff4b4b"][i], points: 16, depth: 0.84 });
        g.telop(T.rounds[i], x, y, i === 2 ? 50 : 42, { fill: "#fff", scale: pop(b, at, 0.35), rot, max: i === 2 ? 210 : 170 });
      });
    }
  },
};

const lastTrain = {
  id: "lastTrain", beats: 10, label: "lLast",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    if (b >= 7) return squashedAtTheWindow(g, s, b - 7, { night: true, pose: "win", title: T.again, line: T.used, lineAt: 1.4 });
    g.sky("#141a45", "#3b3f7a", 830);
    for (let i = 0; i < 26; i++) g.oval(rnd(i) * W, 150 + rnd(i + 40) * 380, 2, 2, "#fff", null, 0);
    for (let i = 0; i < 7; i++) {
      const x = ((i * 150 - b * 260) % (W + 300) + W + 300) % (W + 300) - 150;
      const h = 190 + rnd(i) * 170;
      c.fillStyle = "#232a5c";
      c.fillRect(x, 830 - h, 118, h);
      c.fillStyle = "#ffe9a8";
      for (let wy = 0; wy < 4; wy++) for (let wx = 0; wx < 3; wx++) if (rnd(i * 13 + wy * 3 + wx) > 0.45) c.fillRect(x + 16 + wx * 32, 830 - h + 22 + wy * 44, 18, 22);
    }
    c.fillStyle = "#2c2f4f";
    c.fillRect(0, 830, W, H - 830);
    g.line(0, 830, W, 830, INK, 4);
    g.streaks(11, { count: 16, color: "rgba(255,255,255,0.45)", len: 240, shift: -b * 2200, top: 420, bottom: 900, angle: Math.PI });
    // everybody runs; the host works its way to the front and dives
    const runners = [120, 205, 290, 375];
    runners.forEach((x, i) => {
      const stride = hop(b * 2, i * 0.37);
      g.puff(x - 70 - frac(b * 2 + i * 0.3) * 40, 826, 16 * (1 - frac(b * 2 + i * 0.3)), 0.8);
      g.mochi(STAFF, i === 1 ? "attack" : "idle", x + Math.sin(b * 2 + i) * 8, 830 - stride * 26, 150, { rot: 0.3, wear: i === 3 ? "boss" : "tie" });
    });
    const dive = seg(b, 5.4, 7);
    const hx = lerp(40, 470, ease.inOut(seg(b, 0, 5.4))) + dive * 160;
    g.mochi(HOST, dive > 0 ? "win" : "attack", hx, 830 - hop(b * 2, 0.2) * 30 * (1 - dive) - Math.sin(dive * Math.PI) * 190, 160, { rot: 0.3 + dive * 1.25 });
    sweat(g, hx - 30, 640, b * 2, 0.8);
    g.telop(T.dash, W / 2, 232, 78, { scale: slam(b, 1, 0.4) });
    if (within(b, 2, 6)) {
      const n = Math.floor(b - 2);
      g.telop(String(4 - n), W / 2, 420, 150, { fill: "#fff", scale: lerp(1.5, 1, ease.out(seg(b, 2 + n, 2.4 + n))) });
    }
    // the doors come together
    const shut = ease.out(seg(b, 6, 6.8));
    if (shut > 0) {
      for (const side of [-1, 1]) {
        const x = side < 0 ? -W / 2 + (shut * W) / 2 - 10 : W - (shut * W) / 2;
        g.rr(x, 140, W / 2 + 10, H - 100, 0, "#e9e2d2", INK, 6);
        g.rr(x + 50, 250, W / 2 - 90, 330, 22, "#3f4c86", INK, 6);
        g.c.fillStyle = "#59a37a";
        g.c.fillRect(x + 3, 720, W / 2 + 4, 26);
      }
    }
  },
};

const review = {
  id: "review", beats: 16, label: "lHotel",
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    g.sky("#2b2a5a", "#6a548f");
    // a quiet room with one lamp
    for (let i = 0; i < 22; i++) g.oval(30 + rnd(i) * (W - 60), 160 + rnd(i + 20) * 440, 3, 3, "rgba(255,255,255,0.18)", null, 0);
    c.save();
    c.globalAlpha = 0.25;
    g.oval(96, 430, 150, 150, "#ffd98a", null, 0);
    c.restore();
    g.path([[66, 400], [126, 400], [140, 460], [52, 460]]);
    g.paint("#ffd98a", INK, 4);
    g.line(96, 460, 96, 640, INK, 6);
    c.fillStyle = "#4a3f72";
    c.fillRect(0, 640, W, H - 640);
    g.rr(-20, 820, W + 40, 200, 40, "#f4e9ff", INK, 5);
    const pose = b < 4 ? "down" : b < 10 ? "idle" : b < 12 ? "hurt" : b < 14.5 ? "idle" : "win";
    const leap = b >= 14.5 ? ease.bounce(seg(b, 14.5, 15.5)) * 50 + hop(b) * 8 : 0;
    g.mochi(HOST, pose, 270, 1010 - leap, 430, { sy: 1 + Math.sin(b * Math.PI * 0.5) * 0.015, rot: b < 4 ? 0.06 : 0 });
    rec(g, s);
    // what the boss did at the door
    if (within(b, 4.5, 12)) {
      g.at(396, 470, { scale: pop(b, 4.5, 0.5) * (1 - seg(b, 11.6, 12)), rot: 0.07 }, () => {
        g.rr(-104, -104, 208, 226, 10, "#fffdf6", INK, 5);
        g.rr(-90, -90, 180, 170, 6, "#ffe9b8", INK, 3.5);
        g.mochi(STAFF, "win", -36, 72, 128, { wear: "boss" });
        riceBall(g, 46, 30 + Math.sin(b * Math.PI) * 4, 0.95);
        g.star(74, -50, 13, "#fff3a8", { rot: b });
      });
    }
    const LINES = [[0, T.r1], [4, T.r2], [8, T.r3], [10, T.r4]];
    const [at, line] = LINES.findLast(([from]) => b >= from);
    if (b < 12) {
      const shown = [...line].slice(0, Math.floor((b - at) * 22)).join("");
      // measure with the whole line, so the letters do not move as they appear
      const size = g.fit(line.split("\n"), 40, W - 70);
      g.telop(shown.padEnd(1, " "), W / 2, 252, size, { fill: "#fff", max: W * 2 });
    } else if (b < 14.5) {
      g.at(W / 2, 286, { scale: pop(b, 12, 0.4) }, () => {
        g.rr(-200, -86, 400, 172, 20, "#fffdf6", INK, 5);
        [T.tired, T.kind].forEach((label, row) => {
          g.text(label, -180, -40 + row * 80, 28, { align: "left", max: 150 });
          for (let i = 0; i < 5; i++) g.star(-6 + i * 44, -40 + row * 80, 19, "#ffd23f", { scale: pop(b, 12.4 + row * 1 + i * 0.16, 0.25) });
        });
      });
    } else {
      g.telop(T.r5, W / 2, 262, 72, { scale: slam(b, 14.5, 0.4) });
    }
  },
};

const outro = {
  id: "outro", beats: 16,
  draw(g, s) {
    const { b, T } = s;
    const c = g.c;
    const pressed = b >= 2;
    if (b < 5.3) {
      g.rays(W / 2, 600, { a: "#ffc2d1", b: "#ffa9be", turn: s.t * 0.5 });
      g.mochi(HOST, "win", 150, 900 - hop(b) * 14, 270, { ...bob(b, 0, 0.08) });
      g.telop(T.subline, W / 2, 246, 60, { fill: "#fff", scale: pop(b, 0.2) });
      const press = pressed ? 1 - 0.12 * (1 - seg(b, 2, 2.4)) : 1;
      g.at(346, 500, { scale: press * pop(b, 0.8, 0.5) }, () => {
        g.rr(-130, -42, 260, 84, 42, pressed ? "#8a8f98" : "#ff4b4b", INK, 5);
        g.text(pressed ? `✓ ${T.subbed}` : T.sub, 0, 2, 32, { fill: "#fff", max: 220 });
      });
      // the pointer that presses it
      const reach = ease.out(seg(b, 1.2, 2));
      g.at(lerp(560, 400, reach), lerp(760, 540, reach) + (pressed ? 0 : 0), { scale: 1 - 0.15 * (pressed ? 1 - seg(b, 2, 2.4) : 0), alpha: 1 - seg(b, 3, 3.6) }, () => {
        g.path([[0, 0], [0, 54], [14, 42], [26, 66], [38, 60], [26, 37], [44, 36]]);
        g.paint("#fff", INK, 4);
      });
      if (pressed) for (let i = 0; i < 8; i++) {
        const p = seg(b, 2, 3.6);
        g.heart(346 + Math.cos(i * 0.8) * p * 190, 500 + Math.sin(i * 0.8) * p * 150 - p * 60, 16, i % 2 ? "#ff6b8b" : "#ffd23f", (1 - p) * 1.2);
      }
    }
    // the picture opens out into the game the mochi come from
    const open = ease.inOut(seg(b, 4, 5.3));
    if (open <= 0) return;
    c.save();
    c.beginPath();
    c.arc(W / 2, 560, open * 1150, 0, Math.PI * 2);
    c.clip();
    g.fill("#fff6e6");
    g.dots("rgba(255,170,120,0.22)", 44, 6, s.t * 16);
    for (let i = 0; i < 7; i++) {
      const p = frac(s.t * 0.12 + i / 7);
      g.heart(40 + rnd(i) * (W - 80), H - p * (H + 80), 13, i % 2 ? "#ffc2d1" : "#ffe9a8", 1);
    }
    const friends = [["rocket", 62], ["panda", 166], ["cuckoo", 374], ["peacock", 478]];
    friends.forEach(([id, x], i) => g.mochi(id, "win", x, lerp(1160, 944, ease.back(seg(b, 9 + i * 0.4, 9.8 + i * 0.4))) - hop(b, i * 0.25) * 10, 132, {}));
    g.image("pet/happy", W / 2, 500 - hop(b) * 14, 310, { sy: 1 - 0.03 + 0.06 * hop(b) });
    g.telop(T.app, W / 2, 216, 100, { fill: "#ff8fa3", scale: slam(b, 5.2, 0.4) });
    g.telop(T.tag, W / 2, 320, 38, { fill: "#fff", scale: pop(b, 6.2, 0.4) });
    g.at(W / 2, 706, { scale: pop(b, 7.2, 0.4) }, () => {
      g.rr(-214, -40, 428, 80, 40, "#fffdf6", INK, 5);
      g.text(T.url, 0, 2, 36, { max: 390 });
    });
    if (b >= 6.6) g.text(T.tag2, W / 2, 774, 25, { max: 440, weight: 700 });
    g.chip(T.next, W / 2, 884, { size: 21, fill: "#ffe14d", scale: pop(b, 10.4, 0.4), align: "center" });
    c.restore();
  },
};

// ------------------------------------------------------------------ the show

const line = timeline([hook, train, chorei, bow, hanko, meeting, horenso, overtime, party, lastTrain, review, outro], BEAT);

const POSES = ["idle", "attack", "hurt", "win", "down", "back-idle"];
const IMAGES = { "pet/happy": "public/assets/happy.png" };
for (const id of [HOST, STAFF]) for (const pose of POSES) IMAGES[`${id}/${pose}`] = `public/fighters/${id}/${pose}.webp`;
for (const id of ["rocket", "panda", "cuckoo", "peacock"]) IMAGES[`${id}/win`] = `public/fighters/${id}/win.webp`;

/** The channel's name in the corner, where and when we are, and how far through the video. */
function overlay(g, s, scene) {
  const c = g.c;
  const closing = scene.id === "outro" ? 1 - seg(s.b, 4, 4.6) : 1;
  if (closing > 0) {
    c.save();
    c.globalAlpha = closing;
    g.chip(s.T.channel, 78, 66, { size: 19 });
    g.oval(46, 66, 27, 27, "#ffe9b8", INK, 3.5);
    c.save();
    c.beginPath();
    c.arc(46, 66, 25, 0, Math.PI * 2);
    c.clip();
    g.mochi(HOST, "idle", 46, 104, 62, {});
    c.restore();
    if (scene.label) g.chip(s.T[scene.label], 22, 116, { size: 21, fill: "#fff3c4", scale: pop(s.b, 0.1, 0.4) });
    c.restore();
  }
  c.fillStyle = "rgba(255,255,255,0.45)";
  c.fillRect(0, H - 7, W, 7);
  c.fillStyle = "#ff4b4b";
  c.fillRect(0, H - 7, (W * s.t) / line.duration, 7);
}

function draw(g, t, lang = "ja") {
  const at = clamp(t, 0, line.duration - 1e-6);
  const scene = line.sceneAt(at);
  const s = { b: (at - scene.from) / BEAT, t: at, T: TEXT[lang] ?? TEXT.ja, lang };
  const c = g.c;
  c.save();
  c.beginPath();
  c.rect(0, 0, W, H);
  c.clip();
  scene.draw(g, s);
  if (scene.from > 0) g.flash(0.6 * (1 - seg(s.b, 0, 0.3))); // every cut is a blink
  overlay(g, s, scene);
  c.restore();
}

// ------------------------------------------------------------------ the sound
// One band on the game's four channels (lead, arpeggio, triangle bass, noise drums), a part per scene, with the
// scene's own noises and the mochi's hummed voices on top.

const STEP = BEAT / 2; // an eighth note
const CHORD = { C: ["C4", "E4", "G4"], Am: ["A3", "C4", "E4"], F: ["F3", "A3", "C4"], G: ["G3", "B3", "D4"], Dm: ["D4", "F4", "A4"], Em: ["E4", "G4", "B4"] };
const raise = (name, octaves) => name.replace(/\d/, (d) => String(Number(d) + octaves));
const DRUM = {
  k: (t) => ({ w: "noise", f: 500, f2: 110, t, d: 0.055, v: 0.34 }),
  s: (t) => ({ w: "noise", f: 2600, f2: 1300, t, d: 0.07, v: 0.22 }),
  h: (t) => ({ w: "noise", f: 9000, f2: 9000, t, d: 0.02, v: 0.1 }),
};
// The channel's tune: one bar over each of C, Am, F, G.
const THEME = [
  ["E5", "G5", "C6", "G5", "E5", "G5", "C6."],
  ["E5", "A5", "C6", "A5", "E5", "A5", "B5."],
  ["F5", "A5", "C6", "A5", "F5", "A5", "D6."],
  ["G5", "B5", "D6", "B5", "G5.", "B5", "D6"],
];

/**
 * `beats` beats of the band. `riff` is one string per bar: eight marks, one an eighth — a digit picks a note of the
 * bar's chord (0 its root, up to 4), "-" rests, "_" holds the note before. `theme` plays bars of THEME instead.
 */
function band(beats, { chords, drums = "k.h.s.h.", bass = 0.5, arp = 0.1, riff = null, theme = null, wave = "p50", lead = 0.28, octave = 1 }) {
  const voices = [];
  const eighths = Math.round(beats * 2);
  for (let n = 0; n < eighths; n++) {
    const bar = Math.floor(n / 8);
    const tones = CHORD[chords[bar % chords.length]];
    const t = n * STEP;
    const hit = drums[n % 8];
    if (DRUM[hit]) voices.push(DRUM[hit](t));
    if (bass) voices.push({ w: "tri", f: note(raise(tones[n % 8 === 2 || n % 8 === 6 ? 2 : 0], -1)), t, d: STEP * 0.8, v: bass });
    if (arp) for (let k = 0; k < 2; k++) voices.push({ w: "p25", f: note(tones[[0, 1, 2, 1][(n * 2 + k) % 4]]), t: t + (k * STEP) / 2, d: (STEP / 2) * 0.7, v: arp });
    if (riff) {
      const mark = riff[bar % riff.length].replace(/\s/g, "")[n % 8];
      if (/\d/.test(mark)) {
        const ladder = [tones[0], tones[1], tones[2], raise(tones[0], 1), raise(tones[1], 1)];
        let length = 1;
        while (riff[bar % riff.length].replace(/\s/g, "")[(n % 8) + length] === "_") length++;
        voices.push({ w: wave, f: note(raise(ladder[Number(mark)], octave)), t, d: STEP * length * 0.9, v: lead, ...(wave === "soft" ? { env: "soft" } : {}) });
      }
    }
  }
  if (theme) theme.forEach((bar, i) => i * 8 < eighths && voices.push(...seq(wave, THEME[bar], { t: i * 8 * STEP, step: STEP, v: lead, gate: 0.85 }).filter((v) => v.t < beats * BEAT - 0.01)));
  return voices;
}

const shifted = (voices, by) => voices.map((v) => ({ ...v, t: v.t + by * BEAT }));
const tone = (w, from, to, d, v = 0.5, extra = {}) => [{ w, f: from, f2: to, t: 0, d, v, ...extra }];

/** The band's part in each scene: lists of voices, in beats from the scene's start. */
const MUSIC = {
  hook: () => band(8, { chords: ["C", "Am"], drums: "k.h.s.hk", theme: [0, 1] }),
  train: () => [
    ...band(8, { chords: ["F", "G"], drums: "khshkhsh", theme: [2, 3] }),
    ...shifted(band(4, { chords: ["C"], drums: "..h...h.", arp: 0.06, bass: 0.35 }), 8),
  ],
  chorei: () => [
    ...band(8, { chords: ["C", "C"], drums: "s.s.s.ss", arp: 0, riff: ["0-0-2-2-", "3-3-220-"], octave: 0 }),
    ...shifted(band(6, { chords: ["C", "G"], drums: "k.s.k.s.", riff: ["01232103", "01234321"] }), 8),
  ],
  bow: () => [
    ...band(9, { chords: ["Am", "F", "G"], drums: "..h...h.", arp: 0.06 }),
    ...shifted(band(3, { chords: ["Am"], drums: "..h...h.", arp: 0.05, bass: 0.35 }), 9),
  ],
  hanko: () => [
    ...band(8, { chords: ["C", "C"], drums: "k...k...", arp: 0 }),
    ...shifted(band(3.5, { chords: ["Am"], drums: "........", arp: 0, bass: 0.3, riff: ["4_3_2_1"], wave: "tri", lead: 0.5 }), 8.5),
  ],
  meeting: () => [
    ...band(6, { chords: ["F", "G"], drums: "h...h...", bass: 0.3, arp: 0.06, riff: ["2___1___", "2___3___"], wave: "soft", lead: 0.4 }),
    ...shifted(band(4, { chords: ["C"], drums: "k.s.k.sk", riff: ["0234-4-4"] }), 6),
  ],
  horenso: () => [
    ...band(4, { chords: ["C"], drums: "k.h.k.h.", riff: ["0-2-3-2-"] }),
    ...shifted(band(3, { chords: ["Am"], drums: "..h...h.", arp: 0, riff: ["4321____"], wave: "tri", lead: 0.5 }), 5),
  ],
  overtime: () => [
    ...band(2, { chords: ["C"], drums: "k.h.s.h.", theme: [0] }),
    // the hours tick by, faster and higher
    ...Array.from({ length: 20 }, (_, i) => ({ w: "p25", f: 440 * 2 ** (i / 12), t: (5 + i * 0.25) * BEAT, d: 0.05, v: 0.22 })),
    ...shifted(band(5, { chords: ["Am"], drums: "h.h.h.h.", arp: 0.08, bass: 0.4 }), 5),
    ...shifted(band(3, { chords: ["C"], drums: "k.h.s.hk", theme: [0] }), 13),
  ],
  party: () => [
    ...band(10, { chords: ["C", "F", "G"], drums: "k.hsk.hs", arp: 0.12, riff: ["02324232", "02324232", "02343234"] }),
    ...shifted(band(6, { chords: ["Am", "Dm"], drums: "k..s..k.", arp: 0.07, riff: ["3_2_343_", "4_3_2___"], wave: "soft", lead: 0.5 }), 10),
  ],
  lastTrain: () => [
    ...band(6, { chords: ["Am", "F"], drums: "khshkhsh", arp: 0.12, riff: ["00223344", "00223344"] }),
    ...shifted(band(3, { chords: ["C"], drums: "..h...h.", arp: 0.05 }), 7),
  ],
  review: () => band(14, { chords: ["C", "Am", "F", "G"], drums: "........", bass: 0.32, arp: 0.05, riff: ["2___3___", "2___1___", "2___3___", "4___3___"], wave: "soft", lead: 0.42 }),
  outro: () => [
    ...band(15, { chords: ["C", "Am", "F", "G"], drums: "k.h.s.hk", theme: [0, 1, 2, 3] }),
    ...shifted([{ w: "p50", f: note("C6"), t: 0, d: 0.5, v: 0.3 }, { w: "p25", f: note("E5"), t: 0, d: 0.5, v: 0.2 }, { w: "tri", f: note("C3"), t: 0, d: 0.5, v: 0.6 }], 15),
  ],
};

const VOICE = { host: note("F5"), staff: note("A4"), boss: note("D4") };

/**
 * The noises of each scene: [beat, what, volume]. `what` is the name of one of the game's sound effects, or
 * { say, who } for a hummed line, or { voices } for something made here.
 */
const CUES = {
  hook: (T) => [[0, "hello", 0.6], [0.7, { say: T.ciao, who: "host" }, 0.8], [3, "bighit", 0.7], [4, "bighit", 0.7], [5, "bighit", 0.7], [6, "star", 0.7]],
  train: (T) => [
    [0, { voices: tone("noise", 300, 1800, 0.6, 0.3) }, 0.7], [2.8, "open", 0.7], [3.9, { say: T.canI, who: "host" }, 0.7], [5, "huh", 0.6],
    [5.6, "sticky", 0.7], [6.2, "sticky", 0.7], [6.8, "sticky", 0.7], [7.4, "sticky", 0.7], [8, "bighit", 0.8], [8, "ko", 0.5], [10, { say: T.flat, who: "host" }, 0.8],
  ],
  chorei: (T) => [
    ...[2, 4, 6].flatMap((at, i) => [[at, "hit", 0.7], [at, { say: T.shout[i], who: "staff" }, 0.9], [at, { say: T.shout[i], who: "boss" }, 0.7]]),
    [6.5, { say: T.pizza, who: "host" }, 0.9], [7, "huh", 0.7], ...[8, 9, 10, 11, 12, 13].map((at) => [at, "count", 0.35]),
  ],
  bow: (T) => [
    [0.6, "swish", 0.6], ...[2, 2.5, 4, 4.5, 6, 6.5].map((at, i) => [at, { voices: tone("tri", 900 - i * 100, 500 - i * 60, 0.22, 0.55) }, 0.7]),
    [7.5, "sticky", 0.9], [7.5, "pon", 0.7], [9, "ko", 0.8], [9, "bighit", 0.7], [10.5, { say: T.lost, who: "host" }, 0.8], [10.5, "bad", 0.4],
  ],
  hanko: (T) => [
    [2, "bighit", 0.6], ...[0, 1, 2, 3, 4, 5].flatMap((i) => [[3 + i * 0.5, "block", 0.9], [3 + i * 0.5, "hit", 0.6]]), [6.5, "huh", 0.7],
    [8, "error", 0.8], [8, "bighit", 0.6], ...[8.8, 9.2, 9.6].map((at) => [at, "pon", 0.5]), [10.3, { say: T.pencil, who: "host" }, 0.8],
  ],
  meeting: (T) => [
    ...[1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5].map((at, i) => [at, { say: T.nod, who: i % 3 ? "staff" : "boss" }, 0.45]),
    [6, "bighit", 0.7], [6, "good", 0.6], [7.4, "huh", 0.7], [7.8, { say: T.eh, who: "host" }, 0.8], [8.5, "pon", 0.6],
  ],
  horenso: (T) => [
    [0.5, { say: T.horenso, who: "boss" }, 0.9], [2, "good", 0.6], [2.4, { say: T.fresh, who: "host" }, 0.8], [4, "error", 0.9], [4, "bighit", 0.8],
    [5, "pon", 0.6], [5.5, "pon", 0.6], [6, "pon", 0.6], [6.8, "bad", 0.5],
  ],
  overtime: (T) => [
    [0.4, { say: T.bye, who: "host" }, 0.8], [2, "shake", 0.8], [2, "huh", 0.7], [3, "count", 0.35], [4, "count", 0.35], ...[5.6, 6.6, 7.6, 8.6].map((at) => [at, "count", 0.6]),
    [10.5, { say: T.off, who: "boss" }, 0.9], [12.5, "turbo", 0.8], [12.5, "swish", 0.8], [13, "bighit", 0.7], [14.3, { say: T.fast, who: "host" }, 0.8],
  ],
  party: (T) => [
    [1, "bighit", 0.7], [1, "candy", 0.7], [1, { say: T.kanpai, who: "staff" }, 0.8], [1, { say: T.kanpai, who: "host" }, 0.6],
    ...Array.from({ length: 14 }, (_, i) => [3 + i * 0.5, "pon", 0.5]), [10, "special", 0.6], [10.4, { say: T.song, who: "boss", slow: true }, 0.9],
    [12.8, "hit", 0.7], [13.8, "hit", 0.7], [14.8, "bighit", 0.8],
  ],
  lastTrain: (T) => [
    [1, "bighit", 0.7], ...[2, 3, 4, 5].map((at) => [at, "count", 0.7]), [5.4, "toss", 0.6], [6, "cloud", 0.8], [6.8, "block", 0.9],
    [7, "bighit", 0.8], [8.4, { say: T.used, who: "host" }, 0.8],
  ],
  review: (T) => [
    [0, { say: T.r1, who: "host", slow: true }, 0.7], [4, { say: T.r2, who: "host", slow: true }, 0.7], [4.5, "star", 0.4], [8, { say: T.r3, who: "host", slow: true }, 0.7],
    [10, { say: T.r4, who: "host", slow: true }, 0.7], ...Array.from({ length: 10 }, (_, i) => [12.4 + Math.floor(i / 5) + (i % 5) * 0.16, "star", 0.35]), [14.5, "win", 0.6],
  ],
  outro: (T) => [[0.2, { say: T.subline, who: "host" }, 0.7], [2, "select", 0.8], [2, "good", 0.6], [4.2, "evolved", 0.5], [5.2, "bighit", 0.6], [7.2, "pon", 0.6], [9, "hello", 0.5]],
};

/** The whole soundtrack as mono samples in [-1, 1]. */
function soundtrack(lang = "ja", rate = 44100) {
  const T = TEXT[lang] ?? TEXT.ja;
  const out = new Float32Array(Math.ceil(line.duration * rate));
  const mix = (samples, at, gain) => {
    const start = Math.round(at * rate);
    for (let i = 0; i < samples.length && start + i < out.length; i++) out[start + i] += samples[i] * gain;
  };
  for (const scene of line.scenes) {
    const part = MUSIC[scene.id]?.() ?? [];
    if (part.length) mix(synth(part, rate), scene.from, 0.85);
    for (const [beat, what, volume] of CUES[scene.id]?.(T) ?? []) {
      const at = scene.from + beat * BEAT;
      if (typeof what === "string") mix(renderSfx(what, rate), at, volume);
      else if (what.voices) mix(synth(what.voices, rate), at, volume);
      else mix(synth(speech(what.say.replace(/\n/g, " "), { pitch: VOICE[what.who], step: what.slow ? 0.07 : 0.045 }), rate), at, volume);
    }
  }
  const fade = Math.round(0.35 * rate);
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * 1.15) * 0.92;
  return out;
}

export const show = {
  id: "japan-company",
  langs: ["ja", "en"],
  fps: 30,
  beat: BEAT,
  duration: line.duration,
  scenes: line.scenes.map(({ id, from, to }) => ({ id, from, to })),
  /** Every picture the show needs: name → path from the top of the repository. */
  images: IMAGES,
  sprites: "public/fighters/fighters.json",
  text: TEXT,
  draw,
  soundtrack,
};
