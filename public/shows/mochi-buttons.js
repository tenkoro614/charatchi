// "Mochi Truth Files", File #048: a second CONSPIRACY video, and a more cynical one. Plain Mochi, in his headlamp,
// asks whether the elevator's "close" button does anything at all. He presses it 47 times: the door shuts after
// 4 seconds. He presses it 0 times: the door shuts after 4 seconds. THEY gave us a button so we would FEEL in
// charge. The crosswalk button, the office thermostat, the remote with no batteries: all on the board. An anonymous
// source with a beak says the door always had a timer and the button is there to keep you busy. Mochi slumps:
// nothing we press matters. Then, brightly: but YOUR button does, press LIKE! He presses the like button in the
// video. The count does not move.
// Tempo: 90 BPM, the first file's dark room and its "dun dun DUN", 62 beats (41 s), then the card for the game.
//   node scripts/make-show-video.mjs mochi-buttons ja
import { W, H, INK, lerp, seg, rnd, ease, pop } from "./stage.js";
import { frac, hop, within, shaken, jolt, sweat, ctaScene, shifted, tone, makeShow } from "./trip.js";
import { note } from "../sound.js";
import {
  zoomed, dun, LAMP, darkRoom, glow, string, desk, subtitle, caption, aside, held, drone, pulse, DUN, TYPE, wobble, click,
  blurry, RED, CORK, PAPER,
} from "./mochi-conspiracy.js";

const BPM = 90;
const HOST = "mochi";
const STEEL = "#aab4c0";
const PINK = "#ff6b8b";

const TEXT = {
  ja: {
    channel: "モチの しんじつ ファイル", file: "ファイル 048",
    title: "エレベーターの「しめる」\nほんとうに きいてる？", hi: "こんばんは。\nもち です。", postponed: "（トーストの けんは えんき）",
    expA: "じっけん A：47かい おす", expB: "じっけん B：0かい おす", pressed: "おした かず", closedIn: "しまるまで",
    closed: "ドアが しまった：4.0びょう", paw: "（て が いたい）", folded: "（なにも しない）",
    barA: "47かい", barB: "0かい", same: "おなじ。",
    they: "ボタンは\nきもちの ため", whoThey: "（かれら ＝ ビル）",
    labels: ["おうだんほどう", "かいしゃの エアコン", "リモコン"], stamp: "かざり？", noBattery: "（でんち なし）",
    everywhere: "ボタンは どこにでも ある", surrounded: "（かこまれて いる）",
    anon: "とくめいの じょうほうげん", disguised: "※こえは かえて います", sub1: "ドアには タイマーが ある。", ask: "ボタンは？",
    sub2: "さいしょから タイマー だった。", sub3: "ボタンは ひまつぶし だよ。", beak: "（くちばし みえてる）",
    nothing: "なにを おしても\nいみは ない", snooze: "（スヌーズも）",
    but: "でも きみの ボタンは\nいみが ある！", like: "いいね", count: "1,120", probably: "（これは きく。たぶん。）",
    ctaLine: "ボタンは かざり。あそぶのは むりょう", next: "つぎ：いいねボタン、ほんとうに きいてる？",
  },
  en: {
    channel: "Mochi Truth Files", file: "FILE #048",
    title: "Does the elevator CLOSE\nbutton do ANYTHING?", hi: "Good evening.\nMochi here.", postponed: "(the toast case is postponed)",
    expA: "EXPERIMENT A: press it 47 times", expB: "EXPERIMENT B: press it 0 times", pressed: "PRESSED", closedIn: "CLOSING IN",
    closed: "Door closed: 4.0 seconds", paw: "(my paw hurts)", folded: "(doing nothing)",
    barA: "47 presses", barB: "0 presses", same: "SAME.",
    they: "The button is there\nso you FEEL in charge.", whoThey: "(they = the building)",
    labels: ["CROSSWALK", "OFFICE THERMOSTAT", "REMOTE"], stamp: "DECOR?", noBattery: "(no batteries)",
    everywhere: "Buttons are EVERYWHERE.", surrounded: "(we are surrounded)",
    anon: "ANONYMOUS SOURCE", disguised: "*voice disguised", sub1: "The door has a timer.", ask: "And the button?",
    sub2: "It ALWAYS had a timer.", sub3: "The button keeps you busy.", beak: "(beak visible)",
    nothing: "Nothing we press\nmatters.", snooze: "(not even snooze)",
    but: "But YOUR button\nDOES matter!", like: "LIKE", count: "1,120", probably: "(this one works. probably.)",
    ctaLine: "Buttons are decor. The game is FREE.", next: "Next: does the LIKE button work?",
  },
};

// ------------------------------------------------------------------ the elevator

const DOOR = { x: 40, y: 250, w: 320, h: 650 }; // the doorway
const PANEL = { x: 392, y: 420, w: 112, h: 360 };
const CLOSE_BTN = [448, 720];

/** The button that shuts the door: two triangles pointing at a line, lit while pressed. */
function closeButton(g, x, y, lit, s = 1) {
  g.at(x, y, { scale: s }, () => {
    if (lit > 0) glow(g, 0, 0, 46, 0.18 * lit, "255,220,120");
    g.oval(0, 0, 30, 30, lit > 0 ? "#fff3b0" : "#e9edf2", INK, 4);
    g.line(0, -14, 0, 14, INK, 3);
    g.path([[-20, -11], [-5, 0], [-20, 11]]);
    g.paint(INK, null, 0);
    g.path([[20, -11], [5, 0], [20, 11]]);
    g.paint(INK, null, 0);
  });
}
function openButton(g, x, y) {
  g.oval(x, y, 30, 30, "#e9edf2", INK, 4);
  g.path([[x - 6, y - 11], [x - 21, y], [x - 6, y + 11]]);
  g.paint(INK, null, 0);
  g.path([[x + 6, y - 11], [x + 21, y], [x + 6, y + 11]]);
  g.paint(INK, null, 0);
}

/** Inside the elevator: the lobby through the doorway, the doors at `shut` (0 open, 1 closed), the panel. */
function elevator(g, t, shut, lit) {
  g.sky("#8e98a6", "#b9c2cc", 900);
  g.c.fillStyle = "#6f6873";
  g.c.fillRect(0, 900, W, H - 900);
  for (let i = 0; i < 6; i++) g.line(i * 100 + 20, 0, i * 100 + 20, 900, "rgba(255,255,255,0.12)", 6);
  // the lobby out there: warm light and a plant
  g.rr(DOOR.x, DOOR.y, DOOR.w, DOOR.h, 0, "#f2d9a8", INK, 5);
  g.rr(DOOR.x, DOOR.y + DOOR.h - 120, DOOR.w, 120, 0, "#c99a6a", null, 0);
  g.rr(250, 700, 60, 80, 8, "#b5654a", INK, 4);
  for (const [dx, r] of [[-18, -0.5], [0, 0], [18, 0.5]]) g.at(280 + dx, 690, { rot: r }, () => g.oval(0, -40, 16, 46, "#6cbf6a", INK, 3.5));
  // the doors, meeting in the middle
  const half = DOOR.w / 2;
  const w = half * ease.inOut(shut);
  if (w > 0.5) {
    g.rr(DOOR.x, DOOR.y, w, DOOR.h, 0, STEEL, INK, 4);
    g.rr(DOOR.x + DOOR.w - w, DOOR.y, w, DOOR.h, 0, STEEL, INK, 4);
    if (w > 20) for (const x of [DOOR.x + w - 14, DOOR.x + DOOR.w - w + 14]) g.line(x, DOOR.y + 20, x, DOOR.y + DOOR.h - 20, "rgba(255,255,255,0.35)", 4);
  }
  g.rr(DOOR.x - 14, DOOR.y - 14, DOOR.w + 28, 18, 4, "#7d8794", INK, 4);
  // the floor number over the door
  g.rr(PANEL.x + 16, PANEL.y - 70, 80, 56, 8, "#1b1d24", INK, 4);
  g.text("3", PANEL.x + 56, PANEL.y - 41, 36, { fill: "#ffb347" });
  // the panel
  g.rr(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 10, "#d3d9e0", INK, 4);
  for (let i = 0; i < 4; i++) {
    g.oval(PANEL.x + 56, PANEL.y + 44 + i * 58, 22, 22, i === 1 ? "#fff3b0" : "#eef1f5", INK, 3.5);
    g.text(String(4 - i), PANEL.x + 56, PANEL.y + 45 + i * 58, 22, { fill: "#2f3a6a" });
  }
  openButton(g, PANEL.x + 56, 660);
  closeButton(g, ...CLOSE_BTN, lit);
}

/** The count of presses and the seconds until the door shuts, in two chips at the top. */
function readout(g, T, n, secs) {
  g.rr(24, 270, 236, 70, 10, "rgba(10,8,14,0.82)", RED, 3);
  g.text(T.pressed, 142, 290, 18, { fill: "#c9c3d6", max: 210, weight: 800 });
  g.text(String(n), 142, 322, 30, { fill: "#fff" });
  g.rr(280, 270, 236, 70, 10, "rgba(10,8,14,0.82)", RED, 3);
  g.text(T.closedIn, 398, 290, 18, { fill: "#c9c3d6", max: 210, weight: 800 });
  g.text(`${secs.toFixed(1)}`, 398, 322, 30, { fill: "#ffd23f" });
}

/** A small photo in the corner of a board that nobody has looked at yet: a blurry bird-shaped mochi. */
function suspect(g, x, y) {
  g.at(x, y, { rot: 0.12, scale: 0.5 }, () => {
    g.rr(-74, -82, 148, 176, 4, PAPER, INK, 5);
    g.rr(-62, -70, 124, 118, 2, "#3b3550", null, 0);
    g.c.save();
    g.c.beginPath();
    g.c.rect(-62, -70, 124, 118);
    g.c.clip();
    blurry(g, () => g.mochi("cuckoo", "idle", 0, 70, 150, {}));
    g.c.restore();
    g.text("?", 0, 70, 40, { fill: "#2f3a6a" });
    g.oval(0, -78, 14, 14, RED, INK, 4);
  });
}

// ------------------------------------------------------------------ the scenes

const cold = {
  id: "cold", beats: 7,
  draw(g, s) {
    const { b, T, t } = s;
    zoomed(g, 1 + 0.04 * seg(b, 0, 7), W / 2, 560, () => {
      darkRoom(g, t);
      // a photo of a button on the board behind him, red string to nowhere
      g.rr(80, 380, 380, 300, 6, CORK, INK, 5);
      string(g, [[120, 410], [270, 430], [420, 410]], t);
      suspect(g, 410, 620);
      g.at(270, 540, { rot: -0.05 }, () => {
        g.rr(-80, -90, 160, 190, 4, PAPER, INK, 4);
        g.rr(-66, -76, 132, 130, 2, "#a7b5bd", null, 0);
        closeButton(g, 0, -12, 0, 1.4);
        g.oval(0, -86, 10, 10, RED, INK, 3);
      });
      g.mochi(HOST, b >= 2 && b < 4.6 ? "win" : "idle", 300, 840, 270, { wear: LAMP, sy: 1 + 0.015 * Math.sin(b * 2) });
      desk(g, t);
    });
    const thump = 0.05 * [0, 0.5, 1].reduce((sum, at) => sum + (1 - seg(b, at, at + 0.45)) * (b >= at ? 1 : 0), 0);
    g.telop(T.title, W / 2, 232, 46, { fill: "#fff", max: W - 50, scale: 1 + thump });
    g.line(80, 312, 460, 312, RED, 5);
    if (within(b, 2, 4.6)) g.bubble(T.hi, 300, 520, { size: 28, scale: pop(b, 2, 0.35), max: 300, side: 0.4 });
    if (b >= 4.6) aside(g, T.postponed, W / 2, 360, pop(b, 4.6, 0.35));
  },
};

/** Experiment A: 47 presses, faster and faster. The door shuts when it was always going to. */
const press = {
  id: "press", beats: 10,
  draw(g, s) {
    const { b, T, t } = s;
    const n = Math.min(47, Math.floor(47 * ease.in(seg(b, 1, 7))));
    const tapping = within(b, 1, 7) && frac(b * (1 + 4 * seg(b, 1, 7))) < 0.5;
    const shut = seg(b, 4, 7); // three beats of waiting, three of closing: 4 seconds
    shaken(g, tapping ? 2 : 0, Math.floor(t * 30), () => {
      elevator(g, t, shut, tapping ? 1 : 0);
      g.mochi(HOST, tapping ? "attack" : b >= 7.2 ? "hurt" : "idle", 330, 1010, 230, { wear: LAMP, flip: true, sy: 1 + 0.02 * hop(b * 3) });
      if (b >= 5) sweat(g, 380, 830, b, 1);
    });
    readout(g, T, n, Math.max(0, 4 - Math.min(b - 1, 6) * (4 / 6)));
    caption(g, T.expA, 200, 32, pop(b, 0.1, 0.35), "#ffd23f");
    if (b >= 7.2) caption(g, T.closed, 420, 34, pop(b, 7.2, 0.3), "#fff");
    if (b >= 8.4) aside(g, T.paw, W / 2, 490, pop(b, 8.4, 0.35));
  },
};

/** Experiment B: hands off. Same 4 seconds. Then the chart, and the sting. */
const control = {
  id: "control", beats: 8,
  draw(g, s) {
    const { b, T, t } = s;
    if (b < 4.4) {
      const shut = seg(b, 0.6, 3.6); // the same 4 seconds, told quicker
      elevator(g, t, shut, 0);
      g.mochi(HOST, "idle", 330, 1010, 230, { wear: LAMP, flip: true, rot: 0.03 * Math.sin(t * 2) });
      readout(g, T, 0, 4 * (1 - seg(b, 0.6, 3.6)));
      caption(g, T.expB, 200, 32, pop(b, 0.1, 0.35), "#ffd23f");
      if (b >= 1.4) aside(g, T.folded, W / 2, 410, pop(b, 1.4, 0.35));
      return;
    }
    const z = dun(b, 5.2, 0.06);
    zoomed(g, z, W / 2, 560, () => {
      g.fill("#f4f1e8");
      for (let i = 0; i < 8; i++) g.line(60, 760 - i * 70, 480, 760 - i * 70, "rgba(47,58,106,0.12)", 3);
      g.line(60, 300, 60, 762, INK, 5);
      g.line(58, 760, 482, 760, INK, 5);
      const grow = ease.out(seg(b, 4.5, 5.1));
      for (const [i, label] of [[0, T.barA], [1, T.barB]]) {
        const x = 130 + i * 200;
        const h = 380 * grow;
        g.rr(x, 760 - h, 120, h, 6, i ? "#7cb7ff" : RED, INK, 4);
        g.text("4.0s", x + 60, 760 - h - 28, 30, { fill: INK });
        g.text(label, x + 60, 800, 24, { fill: "#2f3a6a", max: 180 });
      }
    });
    if (b >= 5.2) g.telop(T.same, W / 2, 230, 80, { fill: RED, edge: "#3a0d12", scale: pop(b, 5.2, 0.3), rot: -0.05 });
    g.mochi(HOST, b >= 5.6 ? "hurt" : "idle", 450, 1000, 150, { wear: LAMP, flip: true });
  },
};

/** His face, very close, and the sentence. */
const they = {
  id: "they", beats: 5,
  draw(g, s) {
    const { b, T, t } = s;
    zoomed(g, dun(b, 0.2, 0.08), W / 2, 470, () => {
      g.fill("#1b1018");
      glow(g, W / 2, 520, 420, 0.06 + 0.04 * Math.sin(b * Math.PI), "226,61,61");
      g.mochi(HOST, "idle", W / 2 + Math.sin(t * 2) * 6, 1330, 1050, { wear: LAMP });
      glow(g, W / 2, 420, 90 + 10 * Math.sin(t * 5), 0.1, "255,243,160");
      sweat(g, 400, 500, b * 0.7, 1.6);
    });
    const red = 0.25 + 0.15 * (1 - frac(b));
    g.c.save();
    g.c.globalAlpha = red;
    g.c.fillStyle = RED;
    for (let i = 0; i < 6; i++) {
      g.c.fillRect(0, 0, 18 + i * 10, H);
      g.c.fillRect(W - 18 - i * 10, 0, 18 + i * 10, H);
    }
    g.c.restore();
    g.telop(T.they, W / 2, 250, s.lang === "ja" ? 54 : 44, { fill: "#fff", edge: "#3a0d12", scale: pop(b, 0.2, 0.3), max: W - 50 });
    if (b >= 2.8) aside(g, T.whoThey, W / 2, 380, pop(b, 2.8, 0.35));
  },
};

// the other suspects, each drawn in a 120 × 110 box about its middle
function crosswalk(g) {
  g.rr(-36, -50, 72, 100, 8, "#f2c94c", INK, 4);
  g.rr(-24, -38, 48, 26, 4, "#1b1d24", null, 0);
  g.text("PUSH", 0, -24, 16, { fill: "#ffb347" });
  g.oval(0, 20, 18, 18, "#e9edf2", INK, 3.5);
}
function thermostat(g) {
  g.oval(0, 0, 46, 46, "#eef1f5", INK, 4);
  g.oval(0, 0, 32, 32, "#d3d9e0", INK, 3);
  g.text("22", 0, 2, 26, { fill: "#2f3a6a" });
  g.line(0, -32, 0, -42, RED, 4);
}
function remote(g) {
  g.at(0, 0, { rot: 0.3 }, () => {
    g.rr(-22, -54, 44, 108, 12, "#3a3a46", INK, 4);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) g.oval(-9 + j * 18, -30 + i * 20, 6, 6, "#c9c3d6", null, 0);
    g.oval(0, -44, 6, 6, RED, null, 0);
  });
  // the open lid of the battery box, nothing inside
  g.rr(14, 10, 46, 40, 4, "#2a2a34", INK, 3);
}
const SUSPECTS = [[140, 160, -0.07, crosswalk], [380, 170, 0.06, thermostat], [262, 400, 0.03, remote]];

/** The board: the other buttons that may be only for show, stamped one by one. */
const buttons = {
  id: "buttons", beats: 9,
  draw(g, s) {
    const { b, T, t } = s;
    zoomed(g, 1.02 + 0.05 * seg(b, 0, 9), W / 2, 560, () => {
      darkRoom(g, t);
      g.at(40, 330, {}, () => {
        g.rr(-14, -14, 468, 518, 10, "#6b4a33", INK, 5);
        g.rr(0, 0, 440, 490, 4, CORK, null, 0);
        for (let i = 0; i < 60; i++) g.oval(rnd(i) * 440, rnd(i + 60) * 490, 2.5, 2.5, "rgba(90,58,44,0.25)", null, 0);
        string(g, [[140, 82], [380, 92], [262, 322], [140, 82], [392, 406]], t);
        suspect(g, 392, 436);
        SUSPECTS.forEach(([x, y, r, draw], i) => {
          g.at(x, y, { rot: r }, () => {
            g.rr(-80, -86, 160, 184, 4, PAPER, INK, 4);
            g.rr(-68, -74, 136, 124, 2, "#a7b5bd", null, 0);
            g.at(0, -12, {}, () => draw(g));
            g.text(T.labels[i], 0, 72, 18, { fill: "#2f3a6a", max: 148, weight: 800 });
            g.oval(0, -82, 10, 10, RED, INK, 3);
            const at = 1 + i * 1.8;
            if (b >= at) {
              g.at(20, -10, { rot: -0.3, scale: lerp(1.7, 1, ease.out(seg(b, at, at + 0.2))) }, () => {
                g.rr(-70, -24, 140, 48, 6, "rgba(255,255,255,0.4)", RED, 5);
                g.text(T.stamp, 0, 1, 26, { fill: RED, max: 126 });
              });
            }
            if (i === 2 && b >= 5) g.text(T.noBattery, 0, 112, 18, { fill: "#fff", max: 180, weight: 800 });
          });
        });
      });
      g.mochi(HOST, within(b, 1, 6) && frac(b / 1.8) < 0.3 ? "attack" : "idle", 450, 990, 170, { wear: LAMP, flip: true });
    });
    if (b >= 6.4) caption(g, T.everywhere, 220, 40, pop(b, 6.4, 0.3), "#fff");
    if (b >= 7.6) aside(g, T.surrounded, W / 2, 290, pop(b, 7.6, 0.35));
  },
};

/** The source behind the lit screen: a round shadow, with a beak. */
const source = {
  id: "source", beats: 9,
  draw(g, s) {
    const { b, T, t } = s;
    const talking = within(b, 0.8, 2.8) || within(b, 4, 6) || within(b, 6.4, 8.4);
    zoomed(g, 1 + 0.06 * seg(b, 0, 9), W / 2, 560, () => {
      g.fill("#120f17");
      g.rr(64, 330, 412, 440, 8, "#ffdca0", INK, 5);
      glow(g, W / 2, 560, 200, 0.18, "255,250,220");
      for (let i = 1; i < 4; i++) g.line(64 + i * 103, 330, 64 + i * 103, 770, "rgba(150,100,60,0.25)", 4);
      g.line(64, 550, 476, 550, "rgba(150,100,60,0.25)", 4);
      const sway = Math.sin(t * 1.6) * 6;
      g.at(W / 2 + sway, 770, { sy: 1 + (talking ? 0.03 * Math.abs(Math.sin(t * 11)) : 0) }, () => {
        const ink = "#1a141c";
        g.oval(0, -130, 130, 128, ink, null, 0);
        // the beak, which nobody thought to hide, and a little tuft on top
        g.path([[118, -150], [176, -128], [118, -108]]);
        g.paint(ink, null, 0);
        g.oval(-10, -262, 14, 24, ink, null, 0);
        g.rr(-150, -40, 300, 50, 20, ink, null, 0);
      });
    });
    g.rr(0, 778, W, 74, 0, "rgba(10,8,14,0.88)", null, 0);
    g.rr(0, 778, 12, 74, 0, RED, null, 0);
    g.text(T.anon, 30, 802, 26, { align: "left", fill: "#fff", max: 300 });
    g.text(T.disguised, 30, 834, 18, { align: "left", fill: "#c9c3d6", weight: 700, max: 250 });
    const c = g.c;
    c.save();
    c.strokeStyle = "#7cf0b0";
    c.lineWidth = 3;
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const x = 330 + i * 4.5;
      const y = 815 + Math.sin(i * 0.9 + t * 14) * 14 * (talking ? 1 : 0.1) * (0.4 + rnd(i + Math.floor(t * 12)) * 0.6);
      if (i) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
    c.stroke();
    c.restore();
    if (within(b, 0.8, 2.8)) subtitle(g, T.sub1, 250, pop(b, 0.8, 0.25));
    if (within(b, 2.8, 4)) subtitle(g, T.ask, 250, pop(b, 2.8, 0.25), "#ffd23f");
    if (within(b, 4, 6.4)) subtitle(g, T.sub2, 250, pop(b, 4, 0.25));
    if (b >= 6.4) subtitle(g, T.sub3, 250, pop(b, 6.4, 0.25));
    if (b >= 7.4) {
      aside(g, T.beak, 400, 320, pop(b, 7.4, 0.35));
      g.line(420, 340, 440, 400, "#e9e4ff", 4);
    }
  },
};

/** He slumps at his desk. The headlamp flickers and gives up. */
const nothing = {
  id: "nothing", beats: 6,
  draw(g, s) {
    const { b, T, t } = s;
    const lampOn = b < 2.5 || (b < 3.4 && frac(b * 3) < 0.5);
    zoomed(g, 1.05 + 0.04 * seg(b, 0, 6), W / 2, 700, () => {
      darkRoom(g, t);
      g.rr(80, 380, 380, 300, 6, CORK, INK, 5);
      string(g, [[120, 410], [270, 440], [420, 410]], t);
      suspect(g, 400, 600);
      if (lampOn) glow(g, 300, 640, 120, 0.08, "255,250,190");
      g.mochi(HOST, "hurt", 300, 860, 250, { wear: LAMP, sy: 0.9 - 0.04 * seg(b, 0, 2), rot: -0.08 });
      desk(g, t);
    });
    if (!lampOn) {
      g.c.fillStyle = "rgba(0,0,0,0.35)";
      g.c.fillRect(0, 0, W, H);
    }
    g.telop(T.nothing, W / 2, 240, 48, { fill: "#c9c3d6", edge: "#141216", scale: pop(b, 0.3, 0.4), max: W - 60 });
    if (b >= 3.6) aside(g, T.snooze, W / 2, 360, pop(b, 3.6, 0.35));
  },
};

/** The bright turn: the like button. He presses it. The count stays where it is. */
const like = {
  id: "like", beats: 8,
  draw(g, s) {
    const { b, T, t } = s;
    const taps = [2, 2.8, 3.4, 3.9, 4.3, 4.7];
    const down = taps.some((at) => within(b, at, at + 0.2));
    g.rays(W / 2, 600, { turn: t * 0.4, a: "#ffe3ec", b: "#ffd0dd" });
    g.telop(T.but, W / 2, 250, s.lang === "ja" ? 46 : 44, { fill: "#ff4f7a", edge: "#5a1a2c", scale: pop(b, 0.1, 0.35), max: W - 50 });
    g.at(W / 2 - 30, 600, { scale: down ? 0.92 : 1 + 0.03 * Math.sin(t * 6) }, () => {
      g.rr(-140, -70, 280, 140, 70, PINK, INK, 6);
      g.heart(-70, 0, 34, "#fff");
      g.text(T.like, 40, 2, 44, { fill: "#fff", max: 150 });
    });
    // the count, which does not move however hard he presses
    g.rr(W / 2 - 110, 700, 160, 54, 27, "#fff", INK, 4);
    g.text(T.count, W / 2 - 30, 728, 30, { fill: INK });
    const pose = down ? "attack" : b >= 5.4 ? "hurt" : "win";
    g.mochi(HOST, pose, 430, 1000, 210, { wear: LAMP, flip: true, sy: 1 + 0.03 * hop(b * 2) });
    if (b >= 5.4) {
      sweat(g, 470, 830, b, 1.2);
      aside(g, T.probably, W / 2, 400, pop(b, 5.4, 0.35));
    }
  },
};

// ------------------------------------------------------------------ what is over every scene

function finish(g, s, scene) {
  if (scene.id === "cta") return;
  const c = g.c;
  for (const [x0, y0, x1, y1] of [[0, 0, 0, 220], [0, H, 0, H - 220], [0, 0, 120, 0], [W, 0, W - 120, 0]]) {
    const grad = c.createLinearGradient(x0, y0, x1, y1);
    grad.addColorStop(0, "rgba(0,0,0,0.45)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = grad;
    c.fillRect(0, 0, W, H);
  }
  g.rr(W - 172, 48, 152, 36, 6, "rgba(10,8,14,0.8)", RED, 3);
  g.text(TEXT[s.lang]?.file ?? TEXT.ja.file, W - 96, 67, 19, { fill: "#fff", max: 130 });
}

// ------------------------------------------------------------------ the sound

/** The elevator's own chime. */
const DING = { voices: [{ w: "soft", f: note("E5"), t: 0, d: 0.9, v: 0.5, env: "soft" }, { w: "soft", f: note("C5"), t: 0.35, d: 1.2, v: 0.5, env: "soft" }] };
const tap = { voices: [{ w: "noise", f: 3000, f2: 1500, t: 0, d: 0.03, v: 0.45 }, { w: "tri", f: 900, t: 0, d: 0.03, v: 0.3 }] };
/** The 47 taps of experiment A, closer and closer together, in the band's beats (0.4 s) as the cues count them. */
const PRESSES = Array.from({ length: 47 }, (_, i) => 1 + 6 * Math.sqrt(i / 47));
const ELEVATOR_HUM = (beats) => held("soft", note("A1"), beats, 0.12);
const doors = { voices: tone("noise", 500, 300, 1.6, 0.18) };

const MUSIC = {
  cold: () => [...drone(7, "A2", 0.12), ...shifted(pulse(5, ["Am", "F"]), 2)],
  press: () => [...ELEVATOR_HUM(10), ...pulse(10, ["Am", "F", "Dm", "E"], { drums: "kk..h.h.", riff: ["0_______", "1_______"], wave: "soft", lead: 0.1, octave: 0 })],
  control: () => [...ELEVATOR_HUM(4.4), ...shifted(drone(3.6, "A2", 0.16), 4.4)],
  they: () => [...drone(5, "D#2", 0.2), ...held("noise", 400, 5, 0.04)],
  buttons: () => [...drone(9, "A2", 0.14), ...pulse(9, ["Dm", "Am", "E"], { drums: "kk..h.h." })],
  source: () => [...drone(9, "F2", 0.16), ...held("noise", 900, 9, 0.03)],
  nothing: () => [...drone(6, "D2", 0.12)],
  like: () => band8(),
};
/** The like scene: suddenly a happy little jingle, which runs out of steam. */
function band8() {
  return [
    ...pulse(5, ["C", "G", "Am", "F"], { drums: "k.h.s.hk", bass: 0.4, arp: 0.08, theme: [0, 1, 2] }),
    ...shifted(drone(3, "C2", 0.1), 5),
  ];
}

const CUES = {
  cold: (T) => [[0, DUN, 0.9], [0.05, "shake", 0.3], [2, { say: T.hi, who: "host" }, 0.5], [4.6, "select", 0.35]],
  press: (T) => [[0, DING, 0.6], [0.1, { say: T.expA, who: "host" }, 0.35], ...PRESSES.map((at) => [at, tap, 0.6]), [4, doors, 0.8], [7, "block", 0.5], [7.2, DING, 0.5], [8.4, "bad", 0.4]],
  control: (T) => [[0.1, { say: T.expB, who: "host" }, 0.35], [0.6, doors, 0.8], [3.6, "block", 0.5], [3.8, DING, 0.5], [4.5, TYPE, 0.5], [5.2, DUN, 1], [5.6, "huh", 0.5]],
  they: (T) => [[0.2, DUN, 0.9], [0.2, { say: T.they, who: "host", slow: true }, 0.4], [2.8, "select", 0.35]],
  buttons: () => [...[0, 1, 2].map((i) => [1 + i * 1.8, "bighit", 0.5]), ...[0, 1, 2].map((i) => [1 + i * 1.8, "pat", 0.4]), [6.4, "swish", 0.4], [7.6, "huh", 0.35]],
  source: () => [[0.8, wobble(12), 0.8], [2.8, { say: "?", who: "host" }, 0.3], [2.8, "select", 0.3], [4, wobble(12), 0.8], [6.4, wobble(12), 0.8], [7.4, "pon", 0.4]],
  nothing: () => [[0.3, "bad", 0.45], [2.5, click, 0.8], [2.9, click, 0.6], [3.3, click, 0.8], [3.6, "shh", 0.3]],
  like: (T) => [[0, "evolved", 0.4], [0.1, { say: T.but, who: "host" }, 0.45], ...[2, 2.8, 3.4, 3.9, 4.3, 4.7].map((at) => [at, tap, 0.7]), [5.4, "huh", 0.5]],
  cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, "hello", 0.5]],
};

export const show = makeShow({
  id: "mochi-buttons",
  host: HOST,
  text: TEXT,
  cast: ["cuckoo"],
  scenes: [cold, press, control, they, buttons, source, nothing, like, ctaScene(8)],
  music: MUSIC,
  cues: CUES,
  voices: { host: note("D4") },
  blink: 0.35,
  finish,
  bar: RED,
  bpm: BPM,
});
