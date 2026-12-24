// Mini-game: レールつなぎ / Link the Rails, on three levels: easy, hard, and super hard.
// The pieces of a toy train set lie on the rug, seen from above. Tapping a piece turns it a quarter; when the
// rails join the tunnel to the station, the toy train comes out of the tunnel and runs the whole way while the pet
// lies low on the floor to watch it go by. The rules live in rail.js; this file draws them: the rails already
// joined to the tunnel turn golden, a piece worth turning glows when the player is stuck for a while, and the
// pet hops each time another rail joins.
import { play } from "../sound.js";
import { t } from "../i18n.js";
import { icon } from "../icons.js";
import { formImage, posePlacement } from "../character.js";
import { wait, el, countUp, nextButton, replay, confetti } from "../fx.js";
import { SIDES, LEVELS, LEVEL_IDS, createPuzzle, pieceAt, turn, trace, hint, resultOf } from "./rail.js";

const W = 360;
const H = 480;
// The rug the pieces lie on fills this part of the picture; the pet watches from the strip of floor under it.
const AREA = { x: 20, y: 10, w: 320, h: 384 };
/** The size of the picture in its own units, and the part of it the grid may fill. */
export const PICTURE = Object.freeze({ width: W, height: H, area: Object.freeze({ ...AREA }) });
const GROUND = 472;
const SPRITE = 76;
const COCOA = "#5a3a2c";
const WOOD = "#f2c078"; // the rails are wood, never blue
const GOLD = "#ffd86b"; // ...and golden once they are joined to the tunnel
const STARS = { easy: 1, hard: 2, super: 3 };
const IDLE = { easy: 6, hard: 9, super: 12 }; // seconds without a turn before a piece glows
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/**
 * Where a level's grid sits in the picture: { x, y, cell } in the canvas's own 360 x 480 units. The squares are
 * as big as fit the rug (80 on easy, 64 on the others), and the grid is centred in it.
 */
export function boardOf(level) {
  const { cols, rows } = LEVELS[level] ?? LEVELS.easy;
  const cell = Math.min(Math.floor(AREA.w / cols), Math.floor(AREA.h / rows));
  return { cell, x: AREA.x + (AREA.w - cols * cell) / 2, y: AREA.y + (AREA.h - rows * cell) / 2 };
}

/** Three buttons, one per level, each with as many stars as it is hard; resolves with the level picked. */
function pickLevel(container, signal) {
  container.className = "game-buttons rail-levels";
  return new Promise((resolve, reject) => {
    container.replaceChildren(
      ...LEVEL_IDS.map((level) => {
        const button = el("button");
        button.type = "button";
        button.dataset.level = level;
        const stars = el("span", "rail-stars");
        for (let i = 0; i < STARS[level]; i++) stars.append(icon("star"));
        button.append(stars, el("span", "", t(`rail.level.${level}`)));
        button.addEventListener("click", () => resolve(level), { once: true });
        return button;
      }),
    );
    container.children[0]?.focus({ preventScroll: true });
    signal?.addEventListener("abort", () => reject(signal.reason ?? new DOMException("aborted", "AbortError")), { once: true });
  });
}

/**
 * The way the train goes over a joined track (rail.js trace().visits), as a list of stretches, each
 * { length, at(u) → { x, y, a } } for u from 0 to 1: out of the tunnel, along the straights, round the curves on a
 * quarter circle, and into the station, where it stops short of the building.
 */
function railway(visits, board) {
  const h = board.cell / 2;
  return visits.map((v) => {
    const cx = board.x + (v.x + 0.5) * board.cell;
    const cy = board.y + (v.y + 0.5) * board.cell;
    const edge = (side) => ({ x: cx + SIDES[side][0] * h, y: cy + SIDES[side][1] * h });
    const line = (from, to) => {
      const a = Math.atan2(to.y - from.y, to.x - from.x);
      return { length: Math.hypot(to.x - from.x, to.y - from.y), at: (u) => ({ x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u, a }) };
    };
    if (v.from < 0) return line({ x: cx, y: cy }, edge(v.to));
    if (v.to < 0) return line(edge(v.from), { x: cx + SIDES[v.from][0] * h * 0.54, y: cy + SIDES[v.from][1] * h * 0.54 });
    if (v.from % 2 === v.to % 2) return line(edge(v.from), edge(v.to));
    // A curve: a quarter circle about the corner between the two sides.
    const kx = cx + (SIDES[v.from][0] + SIDES[v.to][0]) * h;
    const ky = cy + (SIDES[v.from][1] + SIDES[v.to][1]) * h;
    const a0 = Math.atan2(edge(v.from).y - ky, edge(v.from).x - kx);
    let sweep = Math.atan2(edge(v.to).y - ky, edge(v.to).x - kx) - a0;
    if (sweep > Math.PI) sweep -= Math.PI * 2;
    if (sweep < -Math.PI) sweep += Math.PI * 2;
    return {
      length: Math.abs(sweep) * h,
      at: (u) => ({ x: kx + Math.cos(a0 + sweep * u) * h, y: ky + Math.sin(a0 + sweep * u) * h, a: a0 + sweep * u + Math.sign(sweep) * (Math.PI / 2) }),
    };
  });
}

export async function startMochirail(root, ctx) {
  const { name, signal, form, reducedMotion } = ctx;
  root.replaceChildren();
  const top = el("div", "game-top");
  const levelEl = el("span", "game-score", t("play.mochirail"));
  const turnsEl = el("span", "game-score", t("rail.turns", { n: 0 }));
  top.append(levelEl, turnsEl);
  const wrap = el("div", "star-wrap");
  const canvas = el("canvas", "star-canvas rail-canvas");
  const overlay = el("div", "star-overlay");
  wrap.append(canvas, overlay);
  const legend = el("p", "star-legend", t("rail.legend"));
  const message = el("p", "game-message", t("rail.pick"));
  const buttons = el("div", "game-buttons");
  const keys = el("p", "star-legend rail-keys", t("rail.keys"));
  keys.hidden = true;
  root.append(top, wrap, legend, message, buttons, keys);

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const g = canvas.getContext("2d");
  g.scale(dpr, dpr);

  // One still image per mood, each with where it sits in the character's square.
  const sprites = Object.fromEntries(
    ["playing", "happy"].map((mood) => {
      const img = new Image();
      img.src = formImage(form, mood, { still: true });
      return [mood, { img, place: posePlacement(form, mood) }];
    }),
  );

  // Until a level is picked, a small course lies on the rug to show what the game is.
  let puzzle = createPuzzle("easy");
  let board = boardOf(puzzle.level);
  let track = trace(puzzle);
  let lit = new Map(); // square → which of its rails are joined to the tunnel: 1 up-down, 2 left-right, 3 both
  let spin = []; // per square: the part of a turn still to be shown, in quarters (0 when at rest)
  const s = {
    playing: false, cursor: null, lastTurn: 0, glow: null, startedAt: 0, hopAt: -1e9, cheering: false, low: 0,
    train: null, // { way, total, along, from, ms, arrived } once the course is joined
    puffs: [],
  };
  const still = () => reducedMotion();
  const indexOf = (x, y) => y * puzzle.cols + x;

  function relight() {
    track = trace(puzzle);
    lit = new Map();
    for (const v of track.visits) {
      const axis = (v.from >= 0 ? v.from : v.to) % 2 === 0 ? 1 : 2;
      lit.set(indexOf(v.x, v.y), (lit.get(indexOf(v.x, v.y)) ?? 0) | axis);
    }
    return lit.size;
  }

  function lay(level) {
    puzzle = createPuzzle(level);
    board = boardOf(level);
    spin = Array(puzzle.cols * puzzle.rows).fill(0);
    relight();
    // Readable from outside, like the other games' worlds: the puzzle, and where its squares are in the picture.
    wrap.puzzle = puzzle;
    wrap.board = { ...board, width: W, height: H };
  }
  spin = Array(puzzle.cols * puzzle.rows).fill(0);
  relight();

  // ------------------------------------------------------------------ drawing

  function rounded(x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function drawRoom() {
    // The floor of the room, in boards, and the rug.
    g.fillStyle = "#fff3e4";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(90, 58, 44, 0.08)";
    g.lineWidth = 2;
    for (let y = 40; y < H; y += 44) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(W, y);
      g.stroke();
    }
    const w = puzzle.cols * board.cell;
    const h = puzzle.rows * board.cell;
    g.fillStyle = "rgba(90, 58, 44, 0.14)";
    rounded(board.x - 7, board.y - 3, w + 14, h + 14, 20);
    g.fill();
    g.fillStyle = "#d9f3e5";
    g.strokeStyle = COCOA;
    g.lineWidth = 3;
    rounded(board.x - 7, board.y - 7, w + 14, h + 14, 20);
    g.fill();
    g.stroke();
  }

  /** A length of rail along `path` (which begins a path and draws its middle line): a cocoa edge, wood, and two grooves. */
  function rail(path, width, joined, grooves) {
    g.lineCap = "butt";
    g.strokeStyle = COCOA;
    g.lineWidth = width + 5;
    path();
    g.stroke();
    g.strokeStyle = joined ? GOLD : WOOD;
    g.lineWidth = width;
    path();
    g.stroke();
    g.strokeStyle = "rgba(90, 58, 44, 0.42)";
    g.lineWidth = 1.6;
    grooves();
    g.stroke();
  }

  /** The rails of one piece, in its own square turned its own way: the middle is (0, 0) and "up" is the side it opens to. */
  function drawRails(piece, joined, h) {
    const w = h * 0.58;
    const off = w * 0.22;
    const straight = (from, to, on) =>
      rail(
        () => {
          g.beginPath();
          g.moveTo(0, from);
          g.lineTo(0, to);
        },
        w, on,
        () => {
          g.beginPath();
          g.moveTo(-off, from);
          g.lineTo(-off, to);
          g.moveTo(off, from);
          g.lineTo(off, to);
        },
      );
    if (piece.kind === "straight") straight(-h, h, joined > 0);
    else if (piece.kind === "tunnel") straight(-h, 0, joined > 0);
    else if (piece.kind === "station") straight(-h, -h * 0.02, joined > 0);
    else if (piece.kind === "curve") {
      rail(
        () => {
          g.beginPath();
          g.arc(h, -h, h, Math.PI / 2, Math.PI);
        },
        w, joined > 0,
        () => {
          g.beginPath();
          g.arc(h, -h, h - off, Math.PI / 2, Math.PI);
          g.moveTo(h, -off);
          g.arc(h, -h, h + off, Math.PI / 2, Math.PI);
        },
      );
    } else if (piece.kind === "bridge") {
      // The rail underneath, left to right in the piece's own square; the bridge over it is drawn later.
      g.save();
      g.rotate(Math.PI / 2);
      straight(-h, h, (joined & (piece.rot % 2 === 0 ? 2 : 1)) > 0);
      g.restore();
    }
  }

  /** What stands over the rails of a piece: the tunnel's hill, the station, the deck of a bridge. */
  function drawOver(piece, joined, h) {
    g.lineJoin = "round";
    g.strokeStyle = COCOA;
    g.lineWidth = 3;
    if (piece.kind === "tunnel") {
      g.fillStyle = "#a9dfc4";
      rounded(-h * 0.74, -h * 0.42, h * 1.48, h * 1.16, h * 0.44);
      g.fill();
      g.stroke();
      g.fillStyle = "rgba(255, 253, 248, 0.55)";
      for (const [x, y, r] of [[-0.36, 0.3, 0.1], [0.3, 0.42, 0.07], [0.38, 0.1, 0.05]]) {
        g.beginPath();
        g.arc(x * h, y * h, r * h, 0, Math.PI * 2);
        g.fill();
      }
      // Its mouth, where the rail comes out.
      g.fillStyle = "#6f4a3a";
      g.beginPath();
      g.arc(0, -h * 0.42, h * 0.4, 0, Math.PI);
      g.closePath();
      g.fill();
      g.stroke();
      // ...and the lamps of the train waiting inside.
      g.fillStyle = "#ffe08a";
      for (const side of [-1, 1]) {
        g.beginPath();
        g.arc(side * h * 0.14, -h * 0.28, h * 0.055, 0, Math.PI * 2);
        g.fill();
      }
    } else if (piece.kind === "station") {
      g.fillStyle = "#f59bb0";
      rounded(-h * 0.76, 0, h * 1.52, h * 0.78, h * 0.2);
      g.fill();
      g.stroke();
      g.strokeStyle = "rgba(255, 253, 248, 0.8)";
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(-h * 0.5, h * 0.2);
      g.lineTo(h * 0.5, h * 0.2);
      g.stroke();
      // A round clock on its roof, the same whichever way the station faces.
      g.strokeStyle = COCOA;
      g.lineWidth = 2.5;
      g.fillStyle = "#fffdf8";
      g.beginPath();
      g.arc(0, h * 0.47, h * 0.2, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, h * 0.36);
      g.lineTo(0, h * 0.47);
      g.lineTo(h * 0.08, h * 0.52);
      g.stroke();
    } else if (piece.kind === "bridge") {
      g.fillStyle = "#d8cdf4";
      rounded(-h * 0.52, -h * 0.64, h * 1.04, h * 1.28, h * 0.16);
      g.fill();
      g.stroke();
      const w = h * 0.58;
      const off = w * 0.22;
      rail(
        () => {
          g.beginPath();
          g.moveTo(0, -h);
          g.lineTo(0, h);
        },
        w, (joined & (piece.rot % 2 === 0 ? 1 : 2)) > 0,
        () => {
          g.beginPath();
          g.moveTo(-off, -h);
          g.lineTo(-off, h);
          g.moveTo(off, -h);
          g.lineTo(off, h);
        },
      );
    }
  }

  /** Every piece, drawn by `draw(piece, joined, half a square)` in its own square, turned as it lies (or as far as it has turned). */
  function eachPiece(now, draw) {
    const h = board.cell / 2;
    for (let y = 0; y < puzzle.rows; y++) {
      for (let x = 0; x < puzzle.cols; x++) {
        const piece = pieceAt(puzzle, x, y);
        if (!piece) continue;
        const i = indexOf(x, y);
        let angle = (piece.rot + (spin[i] ?? 0)) * (Math.PI / 2);
        // The piece worth turning rocks a little.
        if (s.glow && s.glow.x === x && s.glow.y === y && !still()) angle += Math.sin(now / 110) * 0.09;
        g.save();
        g.translate(board.x + (x + 0.5) * board.cell, board.y + (y + 0.5) * board.cell);
        g.rotate(angle);
        draw(piece, lit.get(i) ?? 0, h);
        g.restore();
      }
    }
  }

  function drawSquares() {
    const c = board.cell;
    for (let y = 0; y < puzzle.rows; y++) {
      for (let x = 0; x < puzzle.cols; x++) {
        const piece = pieceAt(puzzle, x, y);
        if (!piece) continue;
        g.fillStyle = lit.has(indexOf(x, y)) ? "#fff5cf" : "#f3fbf6";
        g.strokeStyle = "rgba(90, 58, 44, 0.22)";
        g.lineWidth = 1.5;
        rounded(board.x + x * c + 2, board.y + y * c + 2, c - 4, c - 4, 10);
        g.fill();
        g.stroke();
      }
    }
  }

  /** A ring round a square: pink for the piece worth turning, dashed cocoa for the one the keys are on. */
  function ring(square, colour, dashed, now) {
    const c = board.cell;
    const beat = dashed || still() ? 0 : Math.sin(now / 160) * 1.5;
    g.save();
    g.strokeStyle = colour;
    g.lineWidth = dashed ? 3 : 4.5;
    if (dashed) g.setLineDash([7, 6]);
    rounded(board.x + square.x * c + 3 - beat, board.y + square.y * c + 3 - beat, c - 6 + beat * 2, c - 6 + beat * 2, 11);
    g.stroke();
    g.restore();
  }

  /** One car of the train, seen from above, heading along +x: the engine, or a truck with a round load. */
  function drawCar(at, kind) {
    const c = board.cell;
    const long = c * (kind === "engine" ? 0.5 : 0.38);
    const wide = c * 0.36;
    g.save();
    g.translate(at.x, at.y);
    g.rotate(at.a);
    g.lineJoin = "round";
    g.strokeStyle = COCOA;
    g.lineWidth = 2.5;
    g.fillStyle = kind === "engine" ? "#f59bb0" : kind === "truck" ? "#a9dfc4" : "#d8cdf4";
    rounded(-long / 2, -wide / 2, long, wide, wide * 0.32);
    g.fill();
    g.stroke();
    g.lineWidth = 1.8;
    if (kind === "engine") {
      g.fillStyle = "#fffdf8";
      rounded(-long / 2 + 3, -wide / 2 + 3, long * 0.36, wide - 6, 3);
      g.fill();
      g.stroke();
      g.fillStyle = "#ffe08a";
      g.beginPath();
      g.arc(long * 0.2, 0, wide * 0.22, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    } else {
      g.fillStyle = "#fffdf8";
      g.beginPath();
      g.arc(0, 0, wide * 0.27, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    g.restore();
  }

  /** Where the train's cars are now: the engine `along` the way, a truck and a wagon behind it. Those still in the tunnel are left out. */
  function cars() {
    if (!s.train) return [];
    const { way, along } = s.train;
    const gaps = [0, board.cell * 0.49, board.cell * 0.92];
    return ["engine", "truck", "wagon"].flatMap((kind, i) => {
      let d = along - gaps[i];
      if (d < 0) return [];
      for (let n = 0; n < way.length; n++) {
        if (d <= way[n].length || n === way.length - 1) {
          const v = track.visits[n];
          const piece = pieceAt(puzzle, v.x, v.y);
          const over = piece.kind === "bridge" && (v.from % 2 === 0) === (piece.rot % 2 === 0);
          return [{ kind, at: way[n].at(clamp(d / way[n].length, 0, 1)), over, hidden: v.from < 0 && d < board.cell * 0.2 }];
        }
        d -= way[n].length;
      }
      return [];
    });
  }

  function drawPet(now) {
    const lively = !still();
    const mood = s.cheering || s.train ? "happy" : "playing";
    let lift = 0;
    let wide = 1 + 0.14 * s.low;
    let tall = 1 - 0.2 * s.low;
    if (lively) {
      const hop = (now - s.hopAt) / 280;
      if (hop < 1) {
        const arc = Math.sin(Math.PI * hop);
        lift += arc * 9;
        wide *= 1 - 0.05 * arc;
        tall *= 1 + 0.07 * arc;
      }
      if (s.cheering) lift += Math.abs(Math.sin((now / 1000) * Math.PI * 2.2)) * 8;
      else if (!s.train) tall *= 1 + Math.sin(now / 600) * 0.012; // breathing while it watches
    }
    const x = 62;
    g.fillStyle = "rgba(90, 58, 44, 0.2)";
    g.beginPath();
    g.ellipse(x, GROUND + 2, 26 * wide * (1 - lift / 60), 5, 0, 0, Math.PI * 2);
    g.fill();
    const sprite = sprites[mood].img.complete && sprites[mood].img.naturalWidth ? sprites[mood] : sprites.playing;
    g.save();
    g.translate(x, GROUND - lift);
    g.scale(wide, tall);
    if (sprite.img.complete && sprite.img.naturalWidth) {
      const size = SPRITE * sprite.place.scale;
      g.drawImage(sprite.img, -SPRITE / 2 + sprite.place.x * SPRITE, -SPRITE * 0.9 + sprite.place.y * SPRITE, size, size);
    } else {
      g.fillStyle = "#fff";
      g.strokeStyle = COCOA;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(0, -26, 26, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    g.restore();
  }

  /** The toy box the rails came out of, with a few still in it. */
  function drawToyBox() {
    g.save();
    g.translate(292, GROUND - 2);
    g.lineJoin = "round";
    g.lineCap = "round";
    g.strokeStyle = COCOA;
    g.lineWidth = 3;
    for (const [x, tilt, colour] of [[-16, -0.35, WOOD], [4, 0.12, "#f6cf8f"], [20, 0.5, WOOD]]) {
      g.save();
      g.translate(x, -30);
      g.rotate(tilt);
      g.fillStyle = colour;
      rounded(-6, -22, 12, 30, 3);
      g.fill();
      g.stroke();
      g.restore();
    }
    g.fillStyle = "#ffe08a";
    rounded(-34, -30, 68, 30, 7);
    g.fill();
    g.stroke();
    g.fillStyle = "#f59bb0";
    g.beginPath();
    g.arc(0, -15, 6, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }

  function drawPuffs(dt) {
    for (const puff of s.puffs) {
      puff.life -= dt;
      puff.r += 9 * dt;
      g.globalAlpha = clamp(puff.life / 0.5, 0, 1) * 0.8;
      g.fillStyle = "#fffdf8";
      g.strokeStyle = "rgba(90, 58, 44, 0.35)";
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(puff.x, puff.y, puff.r, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    g.globalAlpha = 1;
    s.puffs = s.puffs.filter((p) => p.life > 0);
  }

  function render(now, dt = 0) {
    drawRoom();
    drawSquares();
    eachPiece(now, drawRails);
    const train = cars().filter((car) => !car.hidden);
    for (const car of train) if (!car.over) drawCar(car.at, car.kind);
    eachPiece(now, drawOver);
    for (const car of train) if (car.over) drawCar(car.at, car.kind);
    drawPuffs(dt);
    if (s.playing && s.glow) ring(s.glow, "#f47f95", false, now);
    if (s.playing && s.cursor) ring(s.cursor, COCOA, true, now);
    drawToyBox();
    drawPet(now);
  }

  // ------------------------------------------------------------------ input

  let joinedUp = null; // resolves when the rails join the tunnel to the station

  /** The player turns the piece in a square. */
  function tap(x, y) {
    if (!s.playing || !turn(puzzle, x, y)) return;
    const now = performance.now();
    const before = lit.size;
    if (!still()) spin[indexOf(x, y)] -= 1;
    s.lastTurn = now;
    if (s.glow) {
      s.glow = null;
      message.textContent = t("rail.howto");
    }
    turnsEl.textContent = t("rail.turns", { n: puzzle.turns });
    if (relight() > before) {
      play("star");
      s.hopAt = now;
    } else {
      play("twirl");
    }
    if (track.complete) {
      s.playing = false;
      joinedUp?.();
    }
  }

  canvas.addEventListener("pointerdown", (ev) => {
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    // The picture is inside the canvas's border.
    const rect = canvas.getBoundingClientRect();
    const px = ((ev.clientX - rect.left - canvas.clientLeft) / canvas.clientWidth) * W;
    const py = ((ev.clientY - rect.top - canvas.clientTop) / canvas.clientHeight) * H;
    s.cursor = null;
    tap(Math.floor((px - board.x) / board.cell), Math.floor((py - board.y) / board.cell));
  });
  const ARROWS = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
  const onKey = (ev) => {
    if (!s.playing || ev.target?.closest?.("button")) return;
    const turning = ev.key === " " || ev.key === "Enter";
    if (!(ev.key in ARROWS) && !turning) return;
    ev.preventDefault();
    if (!s.cursor) {
      // The keys start on the square the tunnel opens to.
      const first = track.visits[0];
      s.cursor = { x: clamp(first.x + SIDES[first.to][0], 0, puzzle.cols - 1), y: clamp(first.y + SIDES[first.to][1], 0, puzzle.rows - 1) };
      if (!turning) return;
    }
    if (turning) return tap(s.cursor.x, s.cursor.y);
    const [dx, dy] = SIDES[ARROWS[ev.key]];
    s.cursor = { x: clamp(s.cursor.x + dx, 0, puzzle.cols - 1), y: clamp(s.cursor.y + dy, 0, puzzle.rows - 1) };
  };
  window.addEventListener("keydown", onKey);

  // One drawing loop for the whole game, so the pet keeps breathing before the start and after the end.
  let raf = 0;
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!document.hidden) {
      for (let i = 0; i < spin.length; i++) if (spin[i] < 0) spin[i] = Math.min(0, spin[i] + dt / 0.13);
      // Stuck for a while: a piece worth turning starts to glow.
      if (s.playing && !s.glow && now - s.lastTurn > IDLE[puzzle.level] * 1000) {
        s.glow = hint(puzzle);
        if (s.glow) message.textContent = t("rail.hint");
      }
      const train = s.train;
      if (train && !train.arrived) {
        const p = clamp((now - train.from) / train.ms, 0, 1);
        const eased = 0.4 * p + 0.6 * p * p * (3 - 2 * p); // away gently, and gently into the station
        const before = train.along;
        train.along = train.total * eased;
        s.low += (1 - s.low) * Math.min(1, 6 * dt); // the pet gets down on the floor to watch
        const engine = cars()[0];
        if (engine && !engine.hidden && Math.floor(before / (board.cell * 0.8)) !== Math.floor(train.along / (board.cell * 0.8))) {
          s.puffs.push({ x: engine.at.x + Math.cos(engine.at.a) * board.cell * 0.08, y: engine.at.y + Math.sin(engine.at.a) * board.cell * 0.08, r: 3, life: 0.5 });
        }
        if (p >= 1) {
          train.arrived = true;
          train.done();
        }
      } else {
        s.low += (0 - s.low) * Math.min(1, 6 * dt); // ...and is up again once it has stopped
      }
      render(now, dt);
    }
    raf = requestAnimationFrame(frame);
  }
  const cleanup = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("keydown", onKey);
  };
  raf = requestAnimationFrame(frame);

  /** The train comes out of the tunnel and runs to the station; resolves when it has stopped there. */
  function runTrain() {
    const way = railway(track.visits, board);
    const total = way.reduce((sum, part) => sum + part.length, 0);
    return new Promise((resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      if (still()) {
        // No ride to watch: the train is simply at the station.
        s.train = { way, total, along: total, from: 0, ms: 1, arrived: true, done: resolve };
        resolve();
        return;
      }
      s.train = { way, total, along: 0, from: performance.now(), ms: clamp(1400 + 170 * track.visits.length, 2400, 4800), arrived: false, done: resolve };
    });
  }

  try {
    const level = await pickLevel(buttons, signal);
    lay(level);
    buttons.className = "game-buttons single";
    buttons.replaceChildren();
    keys.hidden = false;
    levelEl.replaceChildren(...Array.from({ length: STARS[level] }, () => icon("star")), ` ${t(`rail.level.${level}`)}`);
    message.textContent = t("rail.howto");
    play("go");
    s.hopAt = performance.now();

    // Play until the rails join the tunnel to the station.
    await new Promise((resolve, reject) => {
      joinedUp = resolve;
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      s.startedAt = s.lastTurn = performance.now();
      s.playing = true;
    });
    const result = resultOf(puzzle, (performance.now() - s.startedAt) / 1000);
    keys.hidden = true;
    s.glow = null;
    s.cursor = null;
    message.textContent = t("rail.go");
    await wait(350, signal);
    play("lap");
    await runTrain();
    s.cheering = true;
    play("win");
    message.textContent = t("rail.arrived", { name });
    await wait(1100, signal);

    overlay.classList.add("dim");
    const card = el("div", "star-result");
    const big = el("p", "big-score", "0");
    card.append(el("p", "stamp-text", t("rail.done")), big, el("p", "", t("rail.tally", { n: result.turns, s: result.time })));
    overlay.replaceChildren(card);
    confetti(overlay, 24);
    await countUp(big, 0, result.pieces, { ms: 700, format: (n) => t("rail.linked", { n }) });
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
