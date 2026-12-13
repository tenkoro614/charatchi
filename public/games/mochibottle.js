// Mini-game: もちもちボトル / Mochi Bottle, a falling-puzzle battle. The rules are in bottle.js; this draws them,
// takes the player's moves, and sits the pet at the controls of the other bottle.
// The player's bottle is the big one: pairs of little flavoured mochi drop through its neck, to be slid, turned and
// dropped (keys, the buttons under the bottle, or a finger on the bottle itself). The pet plays the small bottle on
// the shelf. Popping sends rock-hard mochi across; whoever's bottle fills first loses.
import { play } from "../sound.js";
import { t } from "../i18n.js";
import { formImage, posePlacement } from "../character.js";
import { wait, el, countUp, nextButton, replay } from "../fx.js";
import { BOTTLE, HARD, LEVELS, LEVEL_IDS, createBottle, look, pace, move, turn, fall, drop, landing, squares, receive, choose, steer, resultOf } from "./bottle.js";

const W = 360;
const H = 480;
const CELL = 34;
const R = 15; // a mochi
const COCOA = "#5a3a2c";
const FONT = "'M PLUS Rounded 1c', system-ui, sans-serif";
const MINE = { x: 22, y: 48, k: 1 }; // the player's bottle: where column 0, row 0 begins, and its size
const PETS = { x: 252, y: 152, k: 0.44 }; // the pet's
const PET_X = 297;
const PET_GROUND = 448;
const SPRITE = 96;
const HOP = 0.3;
const { cols, rows, neckRows, neck } = BOTTLE;
const WIDE = cols * CELL;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const at = (col, row) => row * cols + col;
const cx = (col) => col * CELL + CELL / 2;
const cy = (row) => row * CELL + CELL / 2;

// How each mochi looks (1…4 the flavours, 5 a hard one): its colour, and a little mark on its head so colour isn't the only clue.
const LOOKS = [
  { fill: "#f9b6c2", mark: "#e86f8b" }, // sakura: a petal
  { fill: "#b9e0a0", mark: "#5f9d5a" }, // matcha: a leaf
  { fill: "#f6d88c", mark: "#c2893a" }, // kinako: a dusting
  { fill: "#cdbcf3", mark: "#8463c9" }, // budou: two grapes
  { fill: "#d6cfc6", mark: "#8f8578" }, // rock-hard: a crack
];

/** The inside of the glass, as a path: a two-column neck opening into the six-column body. */
function glass(g) {
  const left = -6;
  const right = WIDE + 6;
  const neckLeft = neck[0] * CELL - 5;
  const neckRight = (neck.at(-1) + 1) * CELL + 5;
  const shoulder = neckRows * CELL - 4;
  const bottom = rows * CELL + 6;
  g.beginPath();
  g.moveTo(neckLeft, -8);
  g.lineTo(neckLeft, shoulder - 10);
  g.quadraticCurveTo(neckLeft, shoulder, neckLeft - 10, shoulder);
  g.lineTo(left + 16, shoulder);
  g.quadraticCurveTo(left, shoulder, left, shoulder + 16);
  g.lineTo(left, bottom - 16);
  g.quadraticCurveTo(left, bottom, left + 16, bottom);
  g.lineTo(right - 16, bottom);
  g.quadraticCurveTo(right, bottom, right, bottom - 16);
  g.lineTo(right, shoulder + 16);
  g.quadraticCurveTo(right, shoulder, right - 16, shoulder);
  g.lineTo(neckRight + 10, shoulder);
  g.quadraticCurveTo(neckRight, shoulder, neckRight, shoulder - 10);
  g.lineTo(neckRight, -8);
}

/** The player picks how good the pet is. */
function pickLevel(root, signal, name) {
  let level = "normal";
  const prompt = el("p", "game-message", t("bottle.pick", { name }));
  const levels = el("div", "fight-levels race-levels");
  const start = el("div", "game-buttons single");
  for (const id of LEVEL_IDS) {
    const button = el("button", "", t(`fight.level.${id}`));
    button.type = "button";
    button.dataset.level = id;
    button.setAttribute("aria-pressed", String(id === level));
    button.addEventListener("click", () => {
      level = id;
      for (const other of levels.children) other.setAttribute("aria-pressed", String(other.dataset.level === level));
    });
    levels.append(button);
  }
  root.append(prompt, levels, start);
  return nextButton(start, t("game.start"), signal).then(() => {
    prompt.remove();
    levels.remove();
    start.remove();
    return level;
  });
}

export async function startMochibottle(root, ctx) {
  const { name, signal, form, reducedMotion } = ctx;
  root.replaceChildren();
  const top = el("div", "game-top");
  const levelEl = el("span", "game-score", t("bottle.level", { n: 1 }));
  const scoreEl = el("span", "game-score", t("game.points", { n: 0 }));
  top.append(levelEl, scoreEl);
  const wrap = el("div", "star-wrap");
  const canvas = el("canvas", "star-canvas");
  const overlay = el("div", "star-overlay");
  wrap.append(canvas, overlay);
  const message = el("p", "game-message", t("bottle.howto"));
  const buttons = el("div", "game-buttons single");
  const keys = el("p", "star-legend bottle-keys", t("bottle.keys"));
  root.append(top, wrap, message);

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const g = canvas.getContext("2d");
  g.scale(dpr, dpr);

  const sprites = Object.fromEntries(
    ["playing", "happy", "sad"].map((mood) => {
      const img = new Image();
      img.src = formImage(form, mood, { still: true });
      return [mood, { img, place: posePlacement(form, mood) }];
    }),
  );
  const dots = Array.from({ length: 16 }, (_, i) => ({ x: (i * 97) % W, y: 20 + ((i * 61) % 380), r: 5 + (i % 3) * 3 }));
  const still = () => reducedMotion();
  const ms = (full) => (still() ? Math.min(full, 90) : full);
  const say = (key, params) => (message.textContent = t(key, { name, ...params }));

  const seed = Math.floor(Math.random() * 2 ** 30);
  let level = "normal";
  let running = false; // the battle is on
  let finish = null;
  const flights = []; // hard mochi on their way from one bottle to the other
  const pet = { hopAt: -1e9, happyUntil: 0, shakeUntil: 0, cheering: false, lost: false, want: null, touchIn: 0 };

  // ---------------------------------------------------------------- one mochi

  /** A flavour's mark, on the head of a mochi at (0, 0). */
  function drawMark(kind, look) {
    g.fillStyle = look.mark;
    g.beginPath();
    if (kind === 1) {
      g.moveTo(0, -5.5);
      g.bezierCurveTo(-5.5, -9.5, -3.5, -13.5, 0, -10.5);
      g.bezierCurveTo(3.5, -13.5, 5.5, -9.5, 0, -5.5);
    } else if (kind === 2) {
      g.moveTo(-5, -7);
      g.quadraticCurveTo(0, -14.5, 5, -9.5);
      g.quadraticCurveTo(0, -4.5, -5, -7);
    } else if (kind === 3) {
      for (const [x, y] of [[-4.5, -8.5], [0, -10.5], [4.5, -8.5]]) {
        g.moveTo(x + 1.5, y);
        g.arc(x, y, 1.5, 0, Math.PI * 2);
      }
    } else if (kind === 4) {
      g.arc(-2.6, -8.8, 2.7, 0, Math.PI * 2);
      g.moveTo(5.4, -8.2);
      g.arc(2.8, -8.2, 2.5, 0, Math.PI * 2);
    }
    g.fill();
    if (kind === HARD) {
      g.strokeStyle = look.mark;
      g.lineWidth = 1.5;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.beginPath();
      g.moveTo(3, -14);
      g.lineTo(0.5, -10.5);
      g.lineTo(4, -8.5);
      g.lineTo(2, -6);
      g.stroke();
    }
  }

  /** A mochi at (x, y): `face` is "calm", "ooh" (falling) or "pop". A hard one only ever frowns. */
  function drawMochi(x, y, kind, { wide = 1, tall = 1, face = "calm", outline = true } = {}) {
    const look = LOOKS[kind - 1];
    g.save();
    g.translate(x, y + R * (1 - tall)); // squashing keeps its bottom where it was
    g.scale(wide, tall);
    g.beginPath();
    g.ellipse(0, 0, R, R - 0.5, 0, 0, Math.PI * 2);
    if (outline) {
      g.lineWidth = 5;
      g.strokeStyle = COCOA;
      g.stroke();
    }
    g.fillStyle = look.fill;
    g.fill();
    g.fillStyle = "rgba(255, 255, 255, 0.75)";
    g.beginPath();
    g.ellipse(-8, -6, 3.2, 1.8, -0.7, 0, Math.PI * 2);
    g.fill();
    drawMark(kind, look);
    g.fillStyle = COCOA;
    g.strokeStyle = COCOA;
    g.lineWidth = 1.6;
    g.lineCap = "round";
    if (kind === HARD) {
      g.beginPath();
      g.moveTo(-8.5, -3.5);
      g.lineTo(-3.5, -1.5);
      g.moveTo(8.5, -3.5);
      g.lineTo(3.5, -1.5);
      g.moveTo(-3, 6.5);
      g.lineTo(3, 6.5);
      g.stroke();
      g.beginPath();
      g.arc(-5.5, 1.5, 1.7, 0, Math.PI * 2);
      g.arc(5.5, 1.5, 1.7, 0, Math.PI * 2);
      g.fill();
    } else if (face === "pop") {
      g.beginPath();
      g.moveTo(-8, -1.5);
      g.lineTo(-4.5, 0.5);
      g.lineTo(-8, 2.5);
      g.moveTo(8, -1.5);
      g.lineTo(4.5, 0.5);
      g.lineTo(8, 2.5);
      g.stroke();
      g.beginPath();
      g.ellipse(0, 5.5, 3, 3.6, 0, 0, Math.PI * 2);
      g.fill();
    } else {
      g.beginPath();
      g.arc(-5.5, 0.5, 1.9, 0, Math.PI * 2);
      g.arc(5.5, 0.5, 1.9, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      if (face === "ooh") g.ellipse(0, 5.5, 1.8, 2.2, 0, 0, Math.PI * 2);
      else g.arc(0, 3.6, 3, Math.PI * 0.15, Math.PI * 0.85);
      g.stroke();
    }
    g.restore();
  }

  // ---------------------------------------------------------------- a bottle and what happens in it

  /**
   * One side of the battle: a bottle on the screen at `place`, following its game a step at a time. The rules
   * settle a landing at once; the bottle here acts it out (land, fall, pop, fall, …), so its `grid` and `score`
   * run a little behind the game's until the steps are done. `mini` is the pet's small bottle.
   */
  function makeSide(place, mini) {
    const game = createBottle({ seed, luck: seed + (mini ? 7 : 3) });
    const v = {
      grid: new Array(rows * cols).fill(0),
      moving: [], moveAt: 0, moveMs: 1, // mochi falling between squares
      popping: [], popAt: 0, popMs: 1, // mochi about to pop
      squash: new Map(), // square → when something landed on it
      showPiece: false, next: game.next, score: 0, acc: 0, danger: false, over: false, corked: false,
      call: null, texts: [], bits: [],
    };
    const queue = []; // { ms, start, end }: what a landing does, to be acted out in order
    let step = null;
    let stepFor = 0;
    const side = { game, v, mini, place, other: null, lost: false, busy: () => Boolean(step) || queue.length > 0 };
    /** Where a point of this bottle is on the whole screen. */
    const out = (x, y) => [place.x + x * place.k, place.y + y * place.k];

    function burst(cells, fill) {
      if (still()) return;
      for (const cell of cells) {
        for (let i = 0; i < (mini ? 3 : 5); i++) {
          const a = (Math.PI * 2 * i) / 5 + Math.random();
          v.bits.push({ x: cx(cell.col), y: cy(cell.row), vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 40, life: 0.45, size: 3 + Math.random() * 2.5, fill: fill ?? LOOKS[cell.flavour - 1].fill });
        }
      }
    }
    const checkDanger = () => {
      const was = v.danger;
      v.danger = v.grid.some((kind, square) => kind && Math.floor(square / cols) < neckRows + 2);
      if (v.danger && !was && !v.over && !mini) say("bottle.say.danger");
    };

    /** Turns what the rules say happened into steps for the screen. */
    side.handle = (events) => {
      for (const e of events) {
        if (e.type === "land") {
          v.showPiece = false;
          queue.push({
            ms: ms(90),
            start(now) {
              for (const cell of e.cells) {
                v.grid[at(cell.col, cell.row)] = cell.flavour;
                v.squash.set(at(cell.col, cell.row), now);
              }
              if (!mini) play("plop");
            },
          });
        } else if (e.type === "fall") {
          const far = Math.max(...e.falls.map((f) => f.to - f.from));
          queue.push({
            ms: ms(Math.min(260, 80 + 36 * far)),
            start(now) {
              for (const f of e.falls) v.grid[at(f.col, f.from)] = 0;
              v.moving = e.falls;
              v.moveAt = now;
              v.moveMs = this.ms;
            },
            end(now) {
              for (const f of e.falls) {
                v.grid[at(f.col, f.to)] = f.flavour;
                v.squash.set(at(f.col, f.to), now);
              }
              v.moving = [];
              if (!mini) play("plop", { volume: 0.6 });
            },
          });
        } else if (e.type === "pop") {
          const cells = e.groups.flat();
          queue.push({
            ms: ms(330),
            start(now) {
              v.popping = cells;
              v.popAt = now;
              v.popMs = this.ms;
              play(`pop${Math.min(4, e.chain)}`, { volume: mini ? 0.45 : 1 });
              if (e.chain >= 2) v.call = { text: t("bottle.chain", { n: e.chain }), at: now, fill: "#ffd86b" };
            },
            end(now) {
              for (const cell of [...cells, ...e.cracked]) v.grid[at(cell.col, cell.row)] = 0;
              v.popping = [];
              burst(cells);
              burst(e.cracked, LOOKS[HARD - 1].fill);
              v.score += e.gained;
              if (!mini) {
                const mid = cells.reduce((sum, cell) => [sum[0] + cx(cell.col) / cells.length, sum[1] + cy(cell.row) / cells.length], [0, 0]);
                v.texts.push({ text: `+${e.gained}`, x: clamp(mid[0], 30, WIDE - 30), y: mid[1] - 8, life: 0.9 });
              } else {
                pet.hopAt = now;
                pet.happyUntil = now + (e.chain >= 2 ? 900 : 450);
              }
            },
          });
        } else if (e.type === "empty") {
          queue.push({
            ms: ms(520),
            start(now) {
              v.call = { text: t("bottle.empty"), at: now, fill: "#bfe3f7" };
              v.score += e.gained;
              if (!mini) {
                v.texts.push({ text: `+${e.gained}`, x: WIDE / 2, y: 250, life: 1 });
                play("good");
              }
            },
          });
        } else if (e.type === "attack") {
          // What this pop sends flies over to wait above the other bottle (or, cancelled, never arrives).
          queue.push({
            ms: 0,
            start(now) {
              if (!mini) say(e.sent ? "bottle.say.send" : "bottle.say.cancel", { n: e.sent || e.cancelled });
              if (!e.sent) return;
              const [fromX, fromY] = out(WIDE / 2, 5 * CELL);
              const [toX, toY] = side.other.waitingAt();
              flights.push({ fromX, fromY, toX, toY, at: now, ms: ms(420), count: e.sent, to: side.other });
            },
          });
        } else if (e.type === "rain") {
          if (!e.cells.length) continue;
          queue.push({
            ms: ms(300),
            start(now) {
              v.moving = e.cells.map((cell) => ({ col: cell.col, from: neckRows - 0.4, to: cell.row, flavour: HARD }));
              v.moveAt = now;
              v.moveMs = this.ms;
              if (!mini) say("bottle.say.rain");
              else pet.shakeUntil = now + 700;
            },
            end(now) {
              for (const cell of e.cells) {
                v.grid[at(cell.col, cell.row)] = HARD;
                v.squash.set(at(cell.col, cell.row), now);
              }
              v.moving = [];
              play("thud", { volume: mini ? 0.5 : 1 });
              if (!mini && !still()) replay(wrap, "shake");
            },
          });
        } else if (e.type === "level") {
          queue.push({
            ms: 0,
            start() {
              if (mini) return;
              levelEl.textContent = t("bottle.level", { n: e.level });
              replay(levelEl, "pop");
              play("lap");
            },
          });
        } else if (e.type === "next") {
          queue.push({
            ms: 0,
            start() {
              v.showPiece = true;
              v.next = game.next;
              v.acc = 0;
              checkDanger();
              if (mini) pet.want = null;
            },
          });
        } else if (e.type === "over") {
          queue.push({
            ms: ms(700),
            start() {
              if (!running) return; // the other bottle filled a moment sooner
              running = false;
              side.lost = true;
              v.over = true;
              v.corked = true;
              play("sticky");
              if (!still()) replay(wrap, "shake");
            },
            end() {
              if (side.lost) finish?.(side);
            },
          });
        }
      }
    };

    /** Acts out the steps that are due, and lets the pair fall when its time comes. */
    side.tick = (now, dt) => {
      let spent = dt * 1000;
      for (;;) {
        if (!step) {
          step = queue.shift() ?? null;
          if (!step) break;
          stepFor = 0;
          step.start?.(now);
        }
        stepFor += spent;
        spent = 0;
        if (stepFor < step.ms) break;
        step.end?.(now);
        step = null;
      }
      if (!running || side.busy() || !v.showPiece) return;
      v.acc += dt;
      if (v.acc >= pace(game)) {
        v.acc = 0;
        side.handle(fall(game));
      }
    };

    /** Where on the screen the hard mochi waiting for this bottle sit. */
    side.waitingAt = () => out(WIDE / 2, mini ? -52 : -34);

    // ------------------------------------------------ drawing it

    function drawResting(now) {
      const flash = v.popping.length ? (now - v.popAt) / v.popMs : -1;
      const popping = new Set(v.popping.map((cell) => at(cell.col, cell.row)));
      const links = [];
      const bodies = [];
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const kind = v.grid[at(col, row)];
          if (!kind) continue;
          // Neighbours of one flavour are stuck together (hard ones stick to nothing).
          if (kind !== HARD) {
            if (col + 1 < cols && v.grid[at(col + 1, row)] === kind) links.push([kind, cx(col), cy(row) - 8, CELL, 16]);
            if (row + 1 < rows && v.grid[at(col, row + 1)] === kind) links.push([kind, cx(col) - 8, cy(row), 16, CELL]);
          }
          const square = at(col, row);
          let [wide, tall] = [1, 1];
          const landed = (now - (v.squash.get(square) ?? -1e9)) / 170;
          if (landed < 1 && !still()) {
            const k = Math.sin(Math.PI * landed);
            wide = 1 + 0.14 * k;
            tall = 1 - 0.16 * k;
          }
          let face = "calm";
          if (popping.has(square)) {
            face = "pop";
            wide = tall = 1 + 0.12 * (still() ? 0 : Math.sin(Math.PI * clamp(flash, 0, 1)));
          }
          bodies.push([cx(col), cy(row), kind, { wide, tall, face }]);
        }
      }
      // Outlines first, then fills, so a group reads as one sticky shape.
      g.strokeStyle = COCOA;
      g.lineWidth = 5;
      for (const [, x, y, w, h] of links) g.strokeRect(x, y, w, h);
      for (const [x, y, , how] of bodies) {
        g.save();
        g.translate(x, y + R * (1 - how.tall));
        g.scale(how.wide, how.tall);
        g.beginPath();
        g.ellipse(0, 0, R, R - 0.5, 0, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }
      for (const [kind, x, y, w, h] of links) {
        g.fillStyle = LOOKS[kind - 1].fill;
        g.fillRect(x, y, w, h);
      }
      for (const [x, y, kind, how] of bodies) drawMochi(x, y, kind, { ...how, outline: false });
      if (flash >= 0 && flash < 1 && Math.floor(flash * 6) % 2 === 0) {
        g.fillStyle = "rgba(255, 255, 255, 0.6)";
        for (const cell of v.popping) {
          g.beginPath();
          g.arc(cx(cell.col), cy(cell.row), R + 1, 0, Math.PI * 2);
          g.fill();
        }
      }
    }

    function drawMoving(now) {
      const p = clamp((now - v.moveAt) / v.moveMs, 0, 1);
      for (const m of v.moving) drawMochi(cx(m.col), cy(m.from + (m.to - m.from) * p * p), m.flavour, { face: "ooh", tall: 1.05, wide: 0.96 });
    }

    /** The falling pair, and (on the player's side) faint marks where its two halves would come to rest. */
    function drawPiece() {
      if (!v.showPiece || !game.piece) return;
      if (!mini) {
        for (const [col, row, kind] of landing(game)) {
          g.save();
          g.setLineDash([4, 5]);
          g.lineWidth = 2.5;
          g.strokeStyle = LOOKS[kind - 1].mark;
          g.fillStyle = LOOKS[kind - 1].fill;
          g.beginPath();
          g.arc(cx(col), cy(row), R - 4, 0, Math.PI * 2);
          g.globalAlpha = 0.28;
          g.fill();
          g.globalAlpha = 0.7;
          g.stroke();
          g.restore();
        }
      }
      // It slides down smoothly between rows while there is room under it.
      const free = squares({ ...game.piece, row: game.piece.row + 1 }).every(([col, row]) => look(game, col, row) === 0);
      const slip = free && running && !still() ? clamp(v.acc / pace(game), 0, 1) : 0;
      for (const [col, row, kind] of squares(game.piece)) drawMochi(cx(col), cy(row + slip), kind, { face: "ooh" });
    }

    function drawGlass(now) {
      g.save();
      glass(g);
      g.lineWidth = mini ? 5.5 : 3.5;
      g.strokeStyle = COCOA;
      g.lineJoin = "round";
      g.stroke();
      g.strokeStyle = "rgba(255, 255, 255, 0.7)";
      g.lineWidth = 4;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(1, neckRows * CELL + 26);
      g.lineTo(1, neckRows * CELL + 120);
      g.moveTo(1, neckRows * CELL + 138);
      g.lineTo(1, neckRows * CELL + 152);
      g.stroke();
      const lipLeft = neck[0] * CELL - 11;
      const lipWide = neck.length * CELL + 22;
      g.fillStyle = "#dff3fc";
      g.strokeStyle = COCOA;
      g.lineWidth = mini ? 5 : 3;
      g.beginPath();
      g.roundRect(lipLeft, -18, lipWide, 12, 6);
      g.fill();
      g.stroke();
      if (v.corked) {
        g.fillStyle = "#d9a066";
        g.beginPath();
        g.roundRect(lipLeft + 9, -34, lipWide - 18, 22, 5);
        g.fill();
        g.stroke();
      }
      // When the top of the body is filling, the neck's mouth warns.
      if (v.danger && !v.over) {
        g.globalAlpha = still() ? 0.8 : 0.45 + 0.4 * Math.abs(Math.sin(now / 220));
        g.strokeStyle = "#f0586a";
        g.lineWidth = mini ? 6 : 3;
        g.setLineDash([7, 6]);
        g.beginPath();
        g.moveTo(neck[0] * CELL - 2, neckRows * CELL);
        g.lineTo((neck.at(-1) + 1) * CELL + 2, neckRows * CELL);
        g.stroke();
      }
      g.restore();
    }

    function drawEffects(now, dt) {
      for (const bit of v.bits) {
        bit.life -= dt;
        bit.vy += 420 * dt;
        bit.x += bit.vx * dt;
        bit.y += bit.vy * dt;
        g.save();
        g.globalAlpha = clamp(bit.life / 0.2, 0, 1);
        g.fillStyle = bit.fill;
        g.strokeStyle = COCOA;
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(bit.x, bit.y, bit.size, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.restore();
      }
      v.bits = v.bits.filter((bit) => bit.life > 0);
      for (const txt of v.texts) {
        txt.life -= dt;
        txt.y -= 34 * dt;
        g.save();
        g.globalAlpha = clamp(txt.life / 0.3, 0, 1);
        g.font = `900 20px ${FONT}`;
        g.textAlign = "center";
        g.lineWidth = 4;
        g.lineJoin = "round";
        g.strokeStyle = COCOA;
        g.fillStyle = "#fff3a0";
        g.strokeText(txt.text, txt.x, txt.y);
        g.fillText(txt.text, txt.x, txt.y);
        g.restore();
      }
      v.texts = v.texts.filter((txt) => txt.life > 0);
      // A chain, called out across the bottle.
      if (v.call) {
        const age = (now - v.call.at) / 1000;
        if (age > 0.95) v.call = null;
        else {
          const pop = still() ? 1 : 1 + 0.35 * Math.max(0, 1 - age / 0.18);
          g.save();
          g.translate(WIDE / 2, 6 * CELL);
          g.rotate(-0.07);
          g.scale(pop, pop);
          g.globalAlpha = clamp((0.95 - age) / 0.25, 0, 1);
          g.font = `900 ${mini ? 46 : 34}px ${FONT}`;
          g.textAlign = "center";
          g.lineWidth = mini ? 10 : 7;
          g.lineJoin = "round";
          g.strokeStyle = COCOA;
          g.fillStyle = v.call.fill;
          g.strokeText(v.call.text, 0, 0);
          g.fillText(v.call.text, 0, 0);
          g.restore();
        }
      }
    }

    side.draw = (now, dt) => {
      g.save();
      g.translate(place.x, place.y);
      g.scale(place.k, place.k);
      g.save();
      glass(g);
      g.closePath();
      g.fillStyle = "rgba(223, 243, 252, 0.62)";
      g.fill();
      g.restore();
      drawResting(now);
      drawMoving(now);
      drawPiece();
      drawGlass(now);
      drawEffects(now, dt);
      g.restore();
      // The hard mochi waiting to fall in, in a row over the mouth (five, and a number for more).
      const waiting = game.incoming;
      if (waiting > 0) {
        const [x, y] = side.waitingAt();
        const shown = Math.min(waiting, 5);
        const bob = still() ? 0 : Math.sin(now / 160) * 1.5;
        for (let i = 0; i < shown; i++) {
          g.save();
          g.translate(x + (i - (shown - 1) / 2) * 15, y + (i % 2 ? -bob : bob));
          g.scale(0.44, 0.44);
          drawMochi(0, 0, HARD);
          g.restore();
        }
        if (waiting > shown) {
          g.save();
          g.font = `900 12px ${FONT}`;
          g.textAlign = "left";
          g.fillStyle = COCOA;
          g.fillText(`+${waiting - shown}`, x + shown * 7.5 + 3, y + 4);
          g.restore();
        }
      }
    };
    return side;
  }

  const mine = makeSide(MINE, false);
  const pets = makeSide(PETS, true);
  mine.other = pets;
  pets.other = mine;

  // ---------------------------------------------------------------- the room around the bottles

  function drawBackground() {
    const wall = g.createLinearGradient(0, 0, 0, H);
    wall.addColorStop(0, "#fff4dc");
    wall.addColorStop(1, "#ffe1e6");
    g.fillStyle = wall;
    g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(255, 255, 255, 0.55)";
    for (const dot of dots) {
      g.beginPath();
      g.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
      g.fill();
    }
    // The table the player's bottle stands on, and the shelf that holds the pet's.
    g.fillStyle = "#e9bd8d";
    g.strokeStyle = COCOA;
    g.lineWidth = 3;
    g.beginPath();
    g.rect(-6, 436, W + 12, H);
    g.fill();
    g.stroke();
    g.fillStyle = "rgba(90, 58, 44, 0.16)";
    g.beginPath();
    g.ellipse(MINE.x + WIDE / 2, 466, 118, 9, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#e9bd8d";
    g.beginPath();
    g.roundRect(PETS.x - 12, PETS.y + (rows * CELL + 6) * PETS.k, WIDE * PETS.k + 24, 9, 4);
    g.fill();
    g.stroke();
  }

  function drawNext() {
    g.save();
    g.textAlign = "center";
    g.font = `900 13px ${FONT}`;
    g.fillStyle = COCOA;
    g.fillText(t("bottle.next"), PET_X, 22);
    g.fillStyle = "rgba(255, 253, 248, 0.9)";
    g.strokeStyle = COCOA;
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(PET_X - 26, 28, 52, 66, 14);
    g.fill();
    g.stroke();
    g.restore();
    if (mine.v.next && !mine.v.over) {
      for (const [i, kind] of [[0, mine.v.next[1]], [1, mine.v.next[0]]]) {
        g.save();
        g.translate(PET_X, 46 + i * 29);
        g.scale(0.82, 0.82);
        drawMochi(0, 0, kind);
        g.restore();
      }
    }
  }

  function drawPet(now) {
    const worried = pets.v.danger || pet.lost || now < pet.shakeUntil;
    const mood = pet.cheering || (now < pet.happyUntil && !pet.lost) ? "happy" : worried ? "sad" : "playing";
    let [lift, wide, tall, shiver] = [0, 1, 1, 0];
    if (!still()) {
      const hop = (now - pet.hopAt) / 1000 / HOP;
      if (hop < 1) {
        const arc = Math.sin(Math.PI * hop);
        lift += arc * 14;
        wide *= 1 - 0.07 * arc;
        tall *= 1 + 0.09 * arc;
      } else if (hop < 1.35) {
        const land = 1 - (hop - 1) / 0.35;
        wide *= 1 + 0.09 * land;
        tall *= 1 - 0.08 * land;
      }
      if (pet.cheering) lift += Math.abs(Math.sin((now / 1000) * Math.PI * 2.2)) * 14;
      else if (mood === "sad") shiver = Math.sin(now / 34) * 1.6;
      else tall *= 1 + Math.sin(now / 600) * 0.012;
    }
    g.save();
    g.fillStyle = "rgba(90, 58, 44, 0.2)";
    g.beginPath();
    g.ellipse(PET_X, PET_GROUND + 2, 28 * (1 - lift / 70), 6 * (1 - lift / 70), 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    const ready = sprites[mood].img.complete && sprites[mood].img.naturalWidth ? sprites[mood] : sprites.playing;
    g.save();
    g.translate(PET_X + shiver, PET_GROUND - lift);
    g.scale(wide, tall);
    if (ready.img.complete && ready.img.naturalWidth) {
      const size = SPRITE * ready.place.scale;
      g.drawImage(ready.img, -SPRITE / 2 + ready.place.x * SPRITE, -SPRITE * 0.9 + ready.place.y * SPRITE, size, size);
    } else {
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(0, -34, 32, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  /** Hard mochi in the air between the bottles; they join the ones waiting when they arrive. */
  function drawFlights(now) {
    for (const flight of flights) {
      const p = clamp((now - flight.at) / flight.ms, 0, 1);
      if (p >= 1) {
        flight.done = true;
        receive(flight.to.game, flight.count);
        if (!flight.to.mini && running) {
          say("bottle.say.incoming", { n: flight.to.game.incoming });
          play("swish");
        }
        continue;
      }
      const x = flight.fromX + (flight.toX - flight.fromX) * p;
      const y = flight.fromY + (flight.toY - flight.fromY) * p - Math.sin(Math.PI * p) * 46;
      for (let i = 0; i < Math.min(flight.count, 4); i++) {
        g.save();
        g.translate(x - i * 9 * Math.sign(flight.toX - flight.fromX), y + i * 5);
        g.rotate(p * 7 + i);
        g.scale(0.5, 0.5);
        drawMochi(0, 0, HARD);
        g.restore();
      }
    }
    for (let i = flights.length - 1; i >= 0; i--) if (flights[i].done) flights.splice(i, 1);
  }

  function render(now, dt = 0) {
    drawBackground();
    drawNext();
    pets.draw(now, dt);
    drawPet(now);
    mine.draw(now, dt);
    drawFlights(now);
  }

  // ---------------------------------------------------------------- the pet at its controls

  function drivePet(dt) {
    const { game, v } = pets;
    if (!running || pets.busy() || !v.showPiece || !game.piece) return;
    const how = LEVELS[level];
    if (!pet.want) {
      pet.want = choose(game, level, Math.random()) ?? { dir: game.piece.dir, col: game.piece.col };
      pet.touchIn = how.step * 1.6; // a moment to think
    }
    pet.touchIn -= dt;
    if (pet.touchIn > 0) return;
    const touch = steer(game, pet.want);
    pet.touchIn = how.step;
    if (touch === "turn") turn(game);
    else if (touch === "left" || touch === "right") move(game, touch === "left" ? -1 : 1); // in the neck this waits for the fall
    else if (how.hurry === 0) pets.handle(drop(game));
    else {
      pet.touchIn = how.hurry;
      v.acc = 0;
      pets.handle(fall(game));
    }
  }

  let shownScore = 0;
  function update(now, dt) {
    mine.tick(now, dt);
    pets.tick(now, dt);
    drivePet(dt);
    if (mine.v.score !== shownScore) scoreEl.textContent = t("game.points", { n: (shownScore = mine.v.score) });
  }

  // ---------------------------------------------------------------- the player's controls

  /** A move of the player's: "left", "right", "turn", "back" (a turn the other way), "down" (one row sooner) or "drop". */
  function input(kind) {
    const { game, v } = mine;
    if (!running || mine.busy() || !v.showPiece) return;
    if (kind === "left" || kind === "right") {
      if (move(game, kind === "left" ? -1 : 1)) play("slip", { gap: 30 });
    } else if (kind === "turn" || kind === "back") {
      if (turn(game, kind === "back" ? -1 : 1)) play("twirl", { gap: 30 });
    } else if (kind === "down") {
      v.acc = 0;
      mine.handle(fall(game));
    } else if (kind === "drop") {
      mine.handle(drop(game));
    }
  }

  // Keys: arrows (or A D W S), Z to turn the other way, Space to drop.
  const keyMap = {
    ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right", ArrowUp: "turn", w: "turn", W: "turn", x: "turn", X: "turn",
    z: "back", Z: "back", ArrowDown: "down", s: "down", S: "down", " ": "drop",
  };
  const onKey = (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || !(ev.key in keyMap) || !running) return;
    ev.preventDefault();
    if (keyMap[ev.key] !== "drop" || !ev.repeat) input(keyMap[ev.key]);
  };
  window.addEventListener("keydown", onKey);

  // A finger on the bottle: slide to move, pull down to hurry, flick down to drop, tap to turn.
  let touch = null;
  const unit = () => Math.max(12, (canvas.getBoundingClientRect().width / W) * CELL * 0.85);
  canvas.addEventListener("pointerdown", (ev) => {
    canvas.setPointerCapture?.(ev.pointerId);
    touch = { x: ev.clientX, y: ev.clientY, fromX: ev.clientX, fromY: ev.clientY, at: performance.now(), moved: false };
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (!touch) return;
    const stride = unit();
    while (Math.abs(ev.clientX - touch.x) >= stride) {
      const way = Math.sign(ev.clientX - touch.x);
      input(way < 0 ? "left" : "right");
      touch.x += way * stride;
      touch.moved = true;
    }
    while (ev.clientY - touch.y >= stride) {
      input("down");
      touch.y += stride;
      touch.moved = true;
    }
  });
  const onUp = (ev) => {
    if (!touch) return;
    const quick = performance.now() - touch.at < 260;
    if (quick && ev.clientY - touch.fromY > unit() * 1.6 && Math.abs(ev.clientX - touch.fromX) < unit()) input("drop");
    else if (!touch.moved && ev.type === "pointerup") input("turn");
    touch = null;
  };
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  // The buttons under the bottle: left and right keep going while held.
  let holding = 0;
  const release = () => {
    clearTimeout(holding);
    clearInterval(holding);
    holding = 0;
  };
  function pad() {
    buttons.replaceChildren();
    buttons.className = "game-buttons bottle-pad";
    for (const [kind, sign] of [["left", "←"], ["turn", "↻"], ["right", "→"], ["drop", "↓"]]) {
      const button = el("button", kind);
      button.type = "button";
      button.append(el("span", "", sign), el("span", "", t(`bottle.pad.${kind}`)));
      button.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        release();
        input(kind);
        if (kind === "left" || kind === "right") {
          holding = setTimeout(() => {
            holding = setInterval(() => input(kind), 75);
          }, 240);
        }
      });
      for (const type of ["pointerup", "pointerleave", "pointercancel"]) button.addEventListener(type, release);
      // A key press on a focused button (Enter) arrives as a click with no pointer.
      button.addEventListener("click", (ev) => ev.detail === 0 && input(kind));
      buttons.append(button);
    }
  }

  // One drawing loop for the whole game, so the pet keeps moving before the start and after the end.
  let raf = 0;
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!document.hidden) {
      update(now, dt);
      render(now, dt);
    }
    raf = requestAnimationFrame(frame);
  }
  const cleanup = () => {
    cancelAnimationFrame(raf);
    release();
    window.removeEventListener("keydown", onKey);
  };
  raf = requestAnimationFrame(frame);

  try {
    level = await pickLevel(root, signal, name);
    root.append(buttons, keys);
    overlay.classList.add("dim");
    for (const n of ["3", "2", "1"]) {
      overlay.replaceChildren(el("span", "count", n));
      play("count");
      await wait(650, signal);
    }
    overlay.replaceChildren(el("span", "count", t("game.start")));
    play("go");
    pet.hopAt = performance.now();
    await wait(550, signal);
    overlay.classList.remove("dim");
    overlay.replaceChildren();
    pad();

    // The battle runs until a bottle's neck clogs.
    const loser = await new Promise((resolve, reject) => {
      finish = resolve;
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      last = performance.now();
      mine.v.showPiece = pets.v.showPiece = true;
      running = true;
    });
    release();
    const won = loser === pets;
    const result = { level, won, ...resultOf(mine.game) };
    pet.lost = won;
    pet.cheering = !won;

    play(won ? "win" : "lose");
    overlay.classList.add("dim");
    const card = el("div", "star-result");
    const big = el("p", "big-score", "0");
    card.append(el("p", "stamp-text", won ? t("game.youWin") : t("game.petWin", { name })), big);
    if (result.popped > 0) card.append(el("p", "", t("bottle.tally", { n: result.popped, c: result.chain })));
    overlay.replaceChildren(card);
    say(won ? "bottle.say.win" : "bottle.say.lose");
    keys.hidden = true;
    buttons.replaceChildren();
    await countUp(big, 0, result.score, { ms: 900, format: (n) => t("game.points", { n }) });
    replay(big, "pop");
    await nextButton(buttons, t("star.toRewards"), signal);
    return result;
  } catch (error) {
    if (signal.aborted) return null;
    throw error;
  } finally {
    cleanup();
  }
}
