// 「えー、きんきゅうで どうがを まわして います。」: the emergency video every YouTuber posts sooner or later, from
// Carnival Mochi, the loudest one in town, who for once is whispering. A selfie far too close to the camera, at
// 2:14 in the morning, no music, the picture shaking in his hand: "please stay calm"; something precious is gone.
// It is the pudding from the fridge, with his name on it. He investigates (an empty cup, a spoon, a trail of
// crumbs, two suspects with alibis), checks his own camera roll, and finds a photo from 2:03 of himself eating it in
// his sleep. The culprit was him. A deep bow, a note to tomorrow's him to buy pudding, and the recording stops in
// the middle of a word. Quiet: 100 BPM, 50 beats (30 s), then the card for the game.
//   node scripts/make-show-video.mjs carnival-kinkyu ja
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { frac, hop, within, shaken, jolt, sweat, rec, ctaScene, band, tone, makeShow } from "./trip.js";
import { note } from "../sound.js";

const HOST = "carnival";
const NIGHT = "#141a2e";
const CARAMEL = "#8a4b1e";

const TEXT = {
  ja: {
    channel: "カーニバルの きんきゅう どうが", notice: "【ごほうこく】", clock: "AM 2:14", clockThen: "AM 2:03",
    open: "えー…\nきんきゅうで どうがを\nまわして います。",
    calm: "おちついて きいて ください。", gone: "さきほど…\nだいじな ものが なくなりました。",
    fridge: "れいぞうこの…", pudding: "プリンが… ない。", name: "カーニバルの", empty: "（から）",
    search: "げんばを しらべました。", ev1: "しょうこ 1：からの カップ", ev2: "しょうこ 2：スプーン", ev3: "しょうこ 3：かけらの あと",
    alibi1: "パンダ：ささを たべてた", alibi2: "はとどけい：とけいの なか", trail: "かけらは… ぼくの ベッドへ。",
    roll: "カメラロールを かくにん。", photo: "ねながら たべてる", me: "はんにんは…\nぼく でした。",
    sorry: "おさわがせ しました。", memo: "あしたの ぼくへ：プリンを かって おいて。", end: "いじょう、きんきゅうの どうが でし",
    ctaLine: "プリンは たべない もち：むりょうで あそぶ", next: "つぎ：きんきゅうで アイスが ない",
  },
  en: {
    channel: "Carnival's Emergency Video", notice: "[AN ANNOUNCEMENT]", clock: "2:14 AM", clockThen: "2:03 AM",
    open: "So...\nI am rolling the camera.\nThis is an emergency.",
    calm: "Please stay calm and listen.", gone: "A moment ago...\nsomething precious went missing.",
    fridge: "From the fridge...", pudding: "My pudding... is GONE.", name: "CARNIVAL'S", empty: "(empty)",
    search: "I examined the scene.", ev1: "Evidence 1: an empty cup", ev2: "Evidence 2: a spoon", ev3: "Evidence 3: a trail of crumbs",
    alibi1: "Panda: was eating bamboo", alibi2: "Cuckoo: was inside the clock", trail: "The crumbs lead... to MY bed.",
    roll: "Checking my camera roll.", photo: "eating in his sleep", me: "The culprit...\nwas me.",
    sorry: "I am sorry for the fuss.", memo: "Note to tomorrow's me: buy pudding.", end: "That is all for this emergency vid",
    ctaLine: "A mochi that won't eat your pudding: play FREE", next: "Next: EMERGENCY, the ice cream is gone",
  },
};

// ------------------------------------------------------------------ the things

function pudding(g, x, y, s = 1, eaten = 0) {
  g.at(x, y, { scale: s }, () => {
    g.oval(0, 44, 70, 12, "#fff", INK, 3.5); // the plate
    if (eaten < 1) {
      g.path([[-44, 40], [-30, -30], [30, -30], [44, 40]]);
      g.paint("#ffd76a", INK, 4);
      g.path([[-30, -30], [30, -30], [34, -12], [-34, -12]]);
      g.paint(CARAMEL, INK, 4);
    }
  });
}
function cup(g, x, y, s = 1, rot = 0) {
  g.at(x, y, { scale: s, rot }, () => {
    g.path([[-34, -34], [34, -34], [26, 34], [-26, 34]]);
    g.paint("rgba(230,240,255,0.6)", INK, 3.5);
    g.oval(-8, 22, 12, 5, CARAMEL, null, 0); // what is left
  });
}
function spoon(g, x, y, s = 1, rot = 0) {
  g.at(x, y, { scale: s, rot }, () => {
    g.line(0, 0, 0, 80, "#c9ced8", 8);
    g.oval(0, -14, 16, 22, "#dfe3ea", INK, 3.5);
  });
}
/** The dark room behind a selfie: a window with the moon, and two framed photos of friends on the wall. */
function room(g, s) {
  g.fill(NIGHT);
  g.rr(40, 120, 180, 220, 10, "#1f2a4a", "#3a4468", 5);
  g.oval(150, 190, 34, 34, "#fff3c4", null, 0);
  g.line(130, 120, 130, 340, "#3a4468", 4);
  [["panda", 330], ["cuckoo", 440]].forEach(([id, x]) => {
    g.rr(x - 46, 150, 92, 104, 6, "#2a3558", "#56608a", 4);
    g.mochi(id, "win", x, 246, 80, { alpha: 0.6 });
  });
  for (let i = 0; i < 26; i++) g.oval(rnd(i) * W, rnd(i + 30) * H, 1.5, 1.5, `rgba(255,255,255,${0.05 + 0.05 * Math.sin(s.t * 3 + i)})`, null, 0); // camera noise
}
/** The plain white words at the bottom, as typed by someone who is very tired. */
function sub(g, str, at, b, y = 300) {
  if (b >= at) g.telop(str, W / 2, y, 34, { fill: "#fff", edge: "#000", scale: pop(b, at, 0.2), max: W - 50 });
}
/** His face, far too close, in a hand that will not hold still. */
function selfie(g, s, pose = "idle", { lean = 0, close = 1 } = {}) {
  const { t, b } = s;
  shaken(g, 2.2, Math.floor(t * 12), () => {
    room(g, s);
    g.mochi(HOST, pose, W / 2 + Math.sin(t * 0.9) * 8, 1010 + lean * 110, 640 * close, { rot: 0.03 * Math.sin(t * 0.7) + lean * 0.3 });
    g.c.fillStyle = "rgba(10,14,40,0.28)"; // it is dark in here
    g.c.fillRect(0, 0, W, H);
  });
  sweat(g, 430, 640, b, 0.6);
}
function stamp(g, s, when) {
  rec(g, s);
  g.text(when ?? s.T.clock, 60, 178, 24, { fill: "#fff", align: "left" });
}

// ------------------------------------------------------------------ the scenes

const cold = {
  id: "cold", beats: 6, chips: false,
  draw(g, s) {
    const { b, T } = s;
    if (b < 1.6) {
      g.fill("#000");
      g.telop(T.notice, W / 2, H / 2, 54, { fill: "#fff", edge: "#000", scale: pop(b, 0.2, 0.3) });
      return;
    }
    selfie(g, s, "hurt");
    stamp(g, s);
    sub(g, T.open, 2.2, b, 300);
  },
};

const serious = {
  id: "serious", beats: 8,
  draw(g, s) {
    const { b, T } = s;
    selfie(g, s, "hurt", { close: 1 + 0.08 * seg(b, 0, 8) });
    stamp(g, s);
    if (b < 3.6) sub(g, T.calm, 0.4, b);
    else sub(g, T.gone, 3.6, b, 300);
  },
};

const reveal = {
  id: "reveal", beats: 8, blink: 0,
  draw(g, s) {
    const { b, T, t } = s;
    const open = ease.out(seg(b, 0.4, 1.4));
    shaken(g, jolt(b, 4, 18), Math.floor(t * 30), () => {
      g.fill("#0c1020");
      // the fridge, lit from inside
      g.rr(90, 170, 360, 600, 18, "#dfe6ee", INK, 6);
      g.rr(110, 190, 320, 560, 10, `rgba(255,250,220,${0.35 + 0.6 * open})`, INK, 4);
      for (const y of [340, 520]) g.line(110, y, 430, y, "#b8c4d0", 6);
      // the shelf where it was: a plate, a name tag, nothing
      pudding(g, 270, 462, 1.5, b >= 0 ? 1 : 0);
      g.rr(196, 400, 148, 34, 6, "#fff", INK, 3);
      g.text(T.name, 270, 418, 20, { fill: INK, max: 136 });
      if (b >= 4.6) g.chip(T.empty, 270, 320, { size: 22, fill: "#e9e4ff", scale: pop(b, 4.6, 0.3), align: "center" });
      g.mochi("panda", "win", 150, 330, 70, {}); // magnets on the shelf above: the usual suspects
      g.mochi("cuckoo", "win", 390, 330, 70, {});
      g.rr(160, 560, 60, 110, 8, "#9fd4ff", INK, 3);
      g.rr(250, 590, 90, 80, 8, "#7cd38b", INK, 3);
      // the door swinging away
      g.rr(90 - 300 * open, 170, 360 * (1 - open) + 20, 600, 18, "#eef2f6", INK, 6);
      g.mochi(HOST, "hurt", 440, 1000, 240, { flip: true, rot: Math.sin(t * 24) * 0.02 });
    });
    stamp(g, s);
    if (b < 4) sub(g, T.fridge, 1.4, b, 810);
    else g.telop(T.pudding, W / 2, 800, s.lang === "ja" ? 54 : 44, { fill: "#fff", edge: "#000", scale: slam(b, 4), max: W - 40 });
    if (b >= 4) g.flash(0.6 * (1 - seg(b, 4, 4.5)));
  },
};

const search = {
  id: "search", beats: 10,
  draw(g, s) {
    const { b, T, t } = s;
    g.fill("#1a1410");
    // a torch beam sweeping over the floor
    g.oval(W / 2 + Math.sin(t * 1.3) * 60, 520, 250, 300, "rgba(255,240,190,0.14)", null, 0);
    if (b < 6) {
      const items = [[cup, 140, 420, T.ev1, 0.8], [spoon, 290, 400, T.ev2, 2.4], [null, 420, 440, T.ev3, 4]];
      items.forEach(([draw, x, y, label, at], i) => {
        if (b < at) return;
        const k = pop(b, at, 0.3);
        g.oval(x, y + 30, 70, 70, "rgba(255,240,190,0.2)", "#ffd76a", 3);
        if (draw === cup) cup(g, x, y + 20, k, 0.5);
        else if (draw === spoon) spoon(g, x, y - 10, k, 0.9);
        else for (let c = 0; c < 6; c++) g.oval(x - 30 + c * 12, y + 20 + (c % 2) * 14, 5, 4, "#ffd76a", INK, 1.5);
        g.chip(label, W / 2, 600 + i * 56, { size: 22, fill: "#fff", scale: k, align: "center" });
      });
      g.mochi(HOST, "idle", 110, 1010, 200, { rot: 0.04 * Math.sin(t * 3) });
      // the suspects, and where they were
      if (b >= 4.6) [["panda", 330, T.alibi1], ["cuckoo", 470, T.alibi2]].forEach(([id, x], i) => g.mochi(id, "idle", x, 1000, 150, { alpha: 0.9 * pop(b, 4.6 + i * 0.4, 0.3) }));
      if (b >= 4.8) g.chip(b < 5.4 ? T.alibi1 : T.alibi2, 380, 830, { size: 19, fill: "#c9f7d8", align: "center" });
      sub(g, T.search, 0.2, b, 250);
    } else {
      // the trail of crumbs, across the floor, to a bed
      g.rr(300, 330, 230, 150, 14, "#5b4a8a", INK, 5);
      g.rr(320, 300, 90, 60, 14, "#fff", INK, 4);
      const n = Math.floor(lerp(0, 12, seg(b, 6, 8)));
      for (let i = 0; i < n; i++) g.oval(60 + i * 24, 900 - i * 38 + (i % 2) * 10, 6, 5, "#ffd76a", INK, 1.5);
      g.mochi(HOST, b >= 8 ? "hurt" : "idle", 110, 1010, 200, {});
      g.mochi("panda", "idle", 470, 1000, 110, { alpha: 0.5 });
      g.mochi("cuckoo", "idle", 400, 1000, 110, { alpha: 0.5 });
      if (b >= 8) g.telop(T.trail, W / 2, 620, 36, { fill: "#fff", edge: "#000", scale: pop(b, 8, 0.3), max: W - 40 });
    }
    stamp(g, s);
  },
};

const truth = {
  id: "truth", beats: 10, blink: 0,
  draw(g, s) {
    const { b, T, t } = s;
    if (b < 6) {
      // the phone: the camera roll, and one photo in it
      g.fill("#0c1020");
      g.rr(110, 170, 320, 620, 36, "#1c2233", INK, 6);
      g.rr(128, 220, 284, 520, 8, "#2a3350", null, 0);
      const zoom = ease.inOut(seg(b, 1.6, 3));
      for (let i = 0; i < 6; i++) if (i !== 4 || zoom < 1) g.rr(138 + (i % 2) * 138, 232 + Math.floor(i / 2) * 168, 128, 158, 6, ["#3d4a70", "#4a5a84", "#35405f"][i % 3], null, 0);
      // the photo: him, eyes shut, spoon in hand, 2:03
      g.at(lerp(202, 270, zoom), lerp(647, 470, zoom), { scale: lerp(0.45, 1, zoom) }, () => {
        g.rr(-142, -250, 284, 500, 8, "#2a2440", INK, 4);
        g.mochi(HOST, "hurt", 0, 240, 300, { rot: 0.1 });
        pudding(g, -70, 130, 0.9, 0);
        spoon(g, 80, 60, 0.9, -0.8);
        g.text("Z", 90, -120 - frac(t * 0.6) * 30, 40, { fill: "#fff" });
        g.text(T.clockThen, -128, -222, 22, { fill: "#ffd76a", align: "left" });
      });
      g.mochi("panda", "win", 60, 1000, 110, { alpha: 0.35 });
      g.mochi("cuckoo", "win", 480, 1000, 110, { alpha: 0.35 });
      sub(g, T.roll, 0.2, b, 860);
      if (b >= 3.4) g.chip(T.photo, W / 2, 760, { size: 24, fill: "#ffd76a", scale: pop(b, 3.4, 0.3), align: "center" });
    } else {
      selfie(g, s, "hurt", { close: 1.15 });
      g.c.fillStyle = `rgba(0,0,0,${0.3 * seg(b, 6, 7)})`;
      g.c.fillRect(0, 0, W, H);
      g.telop(T.me, W / 2, 300, 52, { fill: "#fff", edge: "#000", scale: slam(b, 6.4), max: W - 40 });
    }
    stamp(g, s);
  },
};

const sorry = {
  id: "sorry", beats: 8, blink: 0,
  draw(g, s) {
    const { b, T } = s;
    if (b >= 7.2) return g.fill("#000"); // the recording stops, mid-word
    const bow = ease.inOut(seg(b, 0.4, 1.4)) * (1 - seg(b, 2.8, 3.4));
    selfie(g, s, b >= 3.4 ? "idle" : "hurt", { lean: bow, close: 0.95 });
    stamp(g, s);
    if (b < 3.2) sub(g, T.sorry, 0.6, b);
    else if (b < 5.6) sub(g, T.memo, 3.4, b, 300);
    else g.telop(T.end, W / 2, 300, 30, { fill: "#fff", edge: "#000", max: W - 40 });
  },
};

// ------------------------------------------------------------------ the sound: almost none

const hum = (beats, chord = "Am") => band(beats, { chords: [chord], drums: "........", bass: 0.18, bassStyle: "root", arp: 0.03, arpStyle: "pad" });
const DUN = { voices: [{ w: "tri", f: note("A2"), t: 0, d: 1.4, v: 0.9, env: "hold" }, { w: "p25", f: note("A3"), t: 0, d: 1.2, v: 0.2, env: "hold" }, { w: "noise", f: 900, f2: 120, t: 0, d: 0.5, v: 0.4 }] };
const MUSIC = {
  cold: (beats) => hum(beats), serious: (beats) => hum(beats), reveal: (beats) => hum(beats, "Dm"),
  search: (beats) => band(beats, { chords: ["Am", "Dm"], drums: "h.......", bass: 0.25, bassStyle: "walk", arp: 0.03, arpStyle: "pad" }),
  truth: (beats) => hum(beats, "E"), sorry: (beats) => hum(beats, "Am"),
};
const CUES = {
  cold: (T) => [[0.2, "select", 0.4], [1.6, { voices: tone("noise", 600, 300, 0.35, 0.2) }, 0.6], [2.2, { say: T.open, who: "host", slow: true }, 0.4]],
  serious: (T) => [[0.4, { say: T.calm, who: "host", slow: true }, 0.4], [3.6, { say: T.gone, who: "host", slow: true }, 0.4]],
  reveal: (T) => [[0.4, "open", 0.6], [1.4, { say: T.fridge, who: "host", slow: true }, 0.4], [4, DUN, 1], [4, "bighit", 0.6], [4.6, "huh", 0.4]],
  search: (T) => [[0.2, { say: T.search, who: "host", slow: true }, 0.35], [0.8, "pon", 0.4], [2.4, "pon", 0.4], [4, "pon", 0.4], [4.8, "safe", 0.35], [5.4, "safe", 0.35], ...[0, 1, 2, 3, 4, 5].map((i) => [6 + i * 0.33, "select", 0.2]), [8, "huh", 0.5]],
  truth: (T) => [[0.2, "swish", 0.4], [1.6, "select", 0.4], [3.4, "munch", 0.5], [6.4, DUN, 1], [6.5, { say: T.me, who: "host", slow: true }, 0.4]],
  sorry: (T) => [[0.6, { say: T.sorry, who: "host", slow: true }, 0.4], [3.4, "pon", 0.3], [5.6, { say: T.end, who: "host" }, 0.4], [7.2, "select", 0.5]],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, "hello", 0.5]],
};

export const show = makeShow({
  id: "carnival-kinkyu",
  host: HOST,
  text: TEXT,
  cast: ["panda", "cuckoo"],
  scenes: [cold, serious, reveal, search, truth, sorry, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("E4") },
  blink: 0.2,
  bar: "#ff4b4b",
  bpm: 100,
});
