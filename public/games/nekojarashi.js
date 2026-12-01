// Mini-game: ねこじゃらし / Cat Teaser (30 s), on three levels: easy, hard, and super hard.
// The player swings a cat teaser; the pet stalks it, wiggles, and pounces. If it catches the tip, the player loses.
// The rules live in teaser.js; this file draws them and lets the pet act them out: it waddles after the tip with
// its eyes up, squashes down and wiggles before a pounce (the player's warning), stretches out in the air,
// lands flat and sulks for a blink when it misses, and bounces with its prize when it wins.
import { play } from "../sound.js";
import { t } from "../i18n.js";
import { formImage, posePlacement } from "../character.js";
import { wait, el, countUp, nextButton, replay } from "../fx.js";
import { FIELD, LEVELS, createWorld, step, tipSpeed } from "./teaser.js";

const { w: W, h: H, ground: GROUND, handY: HAND_Y } = FIELD;
const SPRITE = 118;
const COCOA = "#5a3a2c";
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const LEVEL_ICON = { easy: "🌱", hard: "🔥", super: "⚡" };

/** Three buttons, one per level; resolves with the level picked. */
function pickLevel(container, signal) {
  container.className = "game-buttons";
  return new Promise((resolve, reject) => {
    container.replaceChildren(
      ...LEVELS.map((level) => {
        const button = el("button");
        button.type = "button";
        button.append(el("span", "", LEVEL_ICON[level]), el("span", "", t(`teaser.level.${level}`)));
        button.addEventListener("click", () => resolve(level), { once: true });
        return button;
      }),
    );
    container.children[1]?.focus({ preventScroll: true });
    signal?.addEventListener("abort", () => reject(signal.reason ?? new DOMException("aborted", "AbortError")), { once: true });
  });
}

export async function startNekojarashi(root, ctx) {
  const { signal, form, reducedMotion } = ctx;
  root.replaceChildren();
  const top = el("div", "game-top");
  const timeEl = el("span", "game-score", t("game.time", { n: FIELD.duration }));
  const dodgeEl = el("span", "game-score", t("teaser.dodged", { n: 0 }));
  top.append(timeEl, dodgeEl);
  const wrap = el("div", "star-wrap");
  const canvas = el("canvas", "star-canvas");
  const overlay = el("div", "star-overlay");
  wrap.append(canvas, overlay);
  const legend = el("p", "star-legend", t("teaser.legend", { n: FIELD.duration }));
  const message = el("p", "game-message", t("teaser.pick"));
  const buttons = el("div", "game-buttons");
  root.append(top, wrap, legend, message, buttons);

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const g = canvas.getContext("2d");
  g.scale(dpr, dpr);

  // One still image per mood, each with where it sits in the character's square.
  const sprites = Object.fromEntries(
    ["playing", "happy", "sad"].map((mood) => {
      const img = new Image();
      img.src = formImage(form, mood, { still: true });
      return [mood, { img, place: posePlacement(form, mood) }];
    }),
  );

  let world = createWorld(); // replaced once the player has picked a level
  wrap.world = world; // readable from outside (the video script's pretend player watches the pet through it)
  // What the screen adds to the rules: where the player wants the hand, and the pet's acting.
  const s = { target: W / 2, keys: new Set(), playing: false, ended: null, walk: 0, lastX: world.pet.x, dipAt: -1e9, texts: [], puffs: [], fall: null, drop: 0 };

  // ------------------------------------------------------------------ drawing

  function drawRoom() {
    g.fillStyle = "#fff3e4";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(240, 190, 170, 0.35)";
    for (let y = 26; y < GROUND - 60; y += 44) for (let x = (y / 44) % 2 ? 22 : 44; x < W; x += 44) {
      g.beginPath();
      g.arc(x, y, 3, 0, Math.PI * 2);
      g.fill();
    }
    // Floor, with a round rug for the pet to play on.
    g.fillStyle = "#f3d3a2";
    g.fillRect(0, GROUND - 46, W, H - GROUND + 46);
    g.strokeStyle = COCOA;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, GROUND - 46);
    g.lineTo(W, GROUND - 46);
    g.stroke();
    g.fillStyle = "#ffc7d3";
    g.beginPath();
    g.ellipse(W / 2, GROUND + 4, 150, 26, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }

  /** The teaser: a hand, a springy green stalk, and the fluffy tip the pet is after. */
  function drawTeaser(tip) {
    const speed = s.playing ? tipSpeed(world) : { x: 0, y: 0 };
    // The stalk bows the way the tip is being dragged.
    const cx = (world.hand + tip.x) / 2 - clamp(speed.x * 0.045, -40, 40);
    const cy = (HAND_Y + tip.y) / 2 + 10;
    g.lineCap = "round";
    g.strokeStyle = COCOA;
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(world.hand, HAND_Y);
    g.quadraticCurveTo(cx, cy, tip.x, tip.y);
    g.stroke();
    g.strokeStyle = "#9ccf6a";
    g.lineWidth = 3;
    g.stroke();

    // The tip: a fuzzy ear of grass pointing along the stalk.
    const angle = Math.atan2(tip.y - cy, tip.x - cx) - Math.PI / 2;
    g.save();
    g.translate(tip.x, tip.y);
    g.rotate(angle);
    // Soft bristles all round, swept back toward the far end, then the plump ear itself.
    g.strokeStyle = "#8fc25a";
    g.lineWidth = 1.6;
    for (let i = 0; i < 30; i++) {
      const a = (Math.PI * 2 * i) / 30;
      const out = 7 + (i % 2) * 3;
      const bx = Math.cos(a) * 9;
      const by = 10 + Math.sin(a) * 23;
      g.beginPath();
      g.moveTo(bx, by);
      g.quadraticCurveTo(bx + Math.cos(a) * out * 0.6, by + Math.sin(a) * out * 0.6 + 2, bx + Math.cos(a) * out, by + Math.sin(a) * out + 5);
      g.stroke();
    }
    g.fillStyle = "#cdeb97";
    g.strokeStyle = COCOA;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(0, -14);
    g.bezierCurveTo(13, -8, 13, 26, 0, 36);
    g.bezierCurveTo(-13, 26, -13, -8, 0, -14);
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeStyle = "rgba(255, 255, 255, 0.7)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-4, -2);
    g.quadraticCurveTo(-7, 10, -4, 22);
    g.stroke();
    g.restore();

    // The player's hand.
    g.fillStyle = "#ffdcc2";
    g.strokeStyle = COCOA;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(world.hand, HAND_Y - 8, 17, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.arc(world.hand - 13, HAND_Y + 2, 7, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }

  function drawPet(now) {
    const pet = world.pet;
    const lively = !reducedMotion();
    let mood = "playing";
    let lift = pet.up;
    let wide = 1;
    let tall = 1;
    let lean = 0;
    let wiggle = 0;
    if (s.ended === "caught") {
      // It got the teaser: it comes down with its prize, then bounces proudly.
      mood = "happy";
      lift = s.fall + cheer(now);
    } else if (s.ended === "escaped") {
      mood = "sad";
      wide = 1.06;
      tall = 0.94;
    } else if (pet.state === "crouch") {
      // Down low, bottom wiggling: it is about to jump.
      wide = 1.15;
      tall = 0.84;
      if (lively) wiggle = Math.sin(now / 24) * 3.2;
    } else if (pet.state === "pounce") {
      // Stretched out along its jump on the way up, tucking in on the way down.
      const rise = clamp(pet.vy / 900, -1, 1);
      tall = 1 + 0.13 * Math.max(0, rise);
      wide = 1 - 0.08 * Math.max(0, rise);
      lean = clamp(pet.vx / 480, -1, 1) * 0.32;
      mood = "happy";
    } else if (pet.state === "land") {
      // Missed: flat on the floor for a moment, and not pleased.
      const flat = clamp(pet.timer / 0.32, 0, 1);
      wide = 1 + 0.14 * flat;
      tall = 1 - 0.16 * flat;
      mood = "sad";
    } else if (lively) {
      // Stalking: a waddle when it walks, a stretch up when the tip is right overhead, a dip on each count.
      const moving = clamp(Math.abs(pet.x - s.lastX) * 0.6, 0, 1);
      lift += Math.abs(Math.sin(s.walk)) * 5 * moving;
      lean = pet.facing * 0.07 * moving;
      const near = clamp(1 - Math.abs(world.tip.x - pet.x) / 70, 0, 1);
      tall *= 1 + 0.05 * near;
      wide *= 1 - 0.03 * near;
      const dip = (now - s.dipAt) / 300;
      if (dip < 1) {
        const k = Math.sin(Math.PI * dip);
        wide *= 1 + 0.09 * k;
        tall *= 1 - 0.1 * k;
      }
      if (!s.playing) tall *= 1 + Math.sin(now / 600) * 0.012; // breathing while it waits
    }
    s.walk += Math.abs(pet.x - s.lastX) / 13;
    s.lastX = pet.x;

    // Its shadow stays on the rug and shrinks as it leaves the ground.
    const high = clamp(lift / 260, 0, 0.7);
    g.fillStyle = "rgba(90, 58, 44, 0.22)";
    g.beginPath();
    g.ellipse(pet.x, GROUND + 3, 36 * (1 - high), 7 * (1 - high), 0, 0, Math.PI * 2);
    g.fill();

    const sprite = sprites[mood].img.complete && sprites[mood].img.naturalWidth ? sprites[mood] : sprites.playing;
    g.save();
    g.translate(pet.x + wiggle, GROUND - lift);
    g.rotate(lean);
    g.scale(pet.facing * wide, tall);
    if (sprite.img.complete && sprite.img.naturalWidth) {
      const size = SPRITE * sprite.place.scale;
      g.drawImage(sprite.img, -SPRITE / 2 + sprite.place.x * SPRITE, -SPRITE * 0.9 + sprite.place.y * SPRITE, size, size);
    } else {
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(0, -40, 40, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();

    // "!" over its head while it winds up: the warning, for everyone (it does not depend on motion).
    if (pet.state === "crouch" && !s.ended) {
      g.save();
      g.font = "900 30px 'M PLUS Rounded 1c', system-ui, sans-serif";
      g.textAlign = "center";
      g.lineWidth = 5;
      g.strokeStyle = COCOA;
      g.fillStyle = "#ffd86b";
      g.strokeText("!", pet.x, GROUND - SPRITE * 0.86 - 8);
      g.fillText("!", pet.x, GROUND - SPRITE * 0.86 - 8);
      g.restore();
    }
  }

  function drawExtras(dt) {
    for (const puff of s.puffs) {
      puff.life -= dt;
      puff.x += puff.vx * dt;
      puff.r += 18 * dt;
      g.globalAlpha = clamp(puff.life / 0.35, 0, 1) * 0.6;
      g.fillStyle = "#e9d2b8";
      g.beginPath();
      g.arc(puff.x, GROUND - 2, puff.r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    s.puffs = s.puffs.filter((p) => p.life > 0);
    for (const txt of s.texts) {
      txt.life -= dt;
      txt.y -= 40 * dt;
      g.save();
      g.globalAlpha = clamp(txt.life / 0.8, 0, 1);
      g.font = "900 20px 'M PLUS Rounded 1c', system-ui, sans-serif";
      g.textAlign = "center";
      g.lineWidth = 4;
      g.strokeStyle = COCOA;
      g.fillStyle = txt.color;
      g.strokeText(txt.text, txt.x, txt.y);
      g.fillText(txt.text, txt.x, txt.y);
      g.restore();
    }
    s.texts = s.texts.filter((x) => x.life > 0);
  }

  /** The proud bounce once it is back on the floor with the teaser. */
  const cheer = (now) => (s.fall > 0 || reducedMotion() ? 0 : Math.abs(Math.sin((now / 1000) * Math.PI * 2.2)) * 16);

  function render(now, dt = 0) {
    drawRoom();
    // Once caught, the pet drops back to the floor and the tip stays in its paws.
    if (s.ended === "caught") {
      s.fall = s.fall === null ? world.pet.up : Math.max(0, s.fall - (s.drop += 1500 * dt) * dt);
    }
    const tip = s.ended === "caught" ? { x: world.pet.x, y: GROUND - s.fall - cheer(now) - FIELD.paws } : world.tip;
    drawPet(now);
    drawTeaser(tip);
    drawExtras(dt);
  }

  // ------------------------------------------------------------------ input

  function toLocal(ev) {
    const rect = canvas.getBoundingClientRect();
    return ((ev.clientX - rect.left) / rect.width) * W;
  }
  let dragging = false;
  canvas.addEventListener("pointerdown", (ev) => {
    dragging = true;
    canvas.setPointerCapture?.(ev.pointerId);
    s.target = toLocal(ev);
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (dragging || ev.pointerType === "mouse") s.target = toLocal(ev);
  });
  canvas.addEventListener("pointerup", () => (dragging = false));
  const keyMap = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 };
  const onKey = (ev) => {
    if (!(ev.key in keyMap)) return;
    ev.preventDefault();
    if (ev.type === "keydown") s.keys.add(ev.key);
    else s.keys.delete(ev.key);
  };
  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onKey);

  /** One step of play: move the hand, run the rules, and react to what happened. Returns true when it is over. */
  function update(dt) {
    const dir = [...s.keys].reduce((acc, k) => acc + (keyMap[k] ?? 0), 0);
    // Keys slide the hand at a steady speed; a finger or the mouse is followed almost at once.
    if (dir) s.target = world.hand + Math.sign(dir) * 460 * dt;
    s.target = clamp(s.target, FIELD.margin, W - FIELD.margin);
    const hand = dir ? s.target : world.hand + (s.target - world.hand) * Math.min(1, 26 * dt);
    for (const event of step(world, dt, hand)) {
      if (event.type === "crouch") {
        play("shake");
      } else if (event.type === "pounce") {
        play("hoi");
      } else if (event.type === "miss") {
        play("safe");
        s.texts.push({ text: t("teaser.miss"), x: clamp(world.tip.x, 50, W - 50), y: world.tip.y - 34, life: 0.9, color: "#fff3a0" });
        for (const side of [-1, 1]) s.puffs.push({ x: world.pet.x + side * 22, vx: side * 50, r: 6, life: 0.35 });
        dodgeEl.textContent = t("teaser.dodged", { n: world.dodged });
        replay(dodgeEl, "pop");
      } else if (event.type === "caught") {
        s.ended = "caught";
      } else if (event.type === "timeup") {
        s.ended = "escaped";
      }
    }
    const left = Math.max(0, Math.ceil(FIELD.duration - world.time));
    timeEl.textContent = t("game.time", { n: left });
    timeEl.classList.toggle("hurry", left <= 5 && !world.over);
    return world.over;
  }

  // One drawing loop for the whole game, so the pet keeps moving before the start and after the end.
  let raf = 0;
  let last = performance.now();
  let finished = null;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!document.hidden) {
      if (s.playing && update(dt)) {
        s.playing = false;
        finished?.();
      }
      render(now, dt);
    }
    raf = requestAnimationFrame(frame);
  }
  const cleanup = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("keyup", onKey);
  };
  raf = requestAnimationFrame(frame);

  try {
    const level = await pickLevel(buttons, signal);
    world = createWorld(level);
    wrap.world = world;
    buttons.className = "game-buttons single";
    buttons.replaceChildren();
    legend.textContent = `${LEVEL_ICON[level]} ${t(`teaser.level.${level}`)} ・ ${t("teaser.legend", { n: FIELD.duration })}`;
    message.textContent = t("teaser.howto");
    overlay.classList.add("dim");
    for (const n of ["3", "2", "1"]) {
      overlay.replaceChildren(el("span", "count", n));
      play("count");
      s.dipAt = performance.now();
      await wait(650, signal);
    }
    overlay.replaceChildren(el("span", "count", t("game.start")));
    play("go");
    await wait(550, signal);
    overlay.classList.remove("dim");
    overlay.replaceChildren();

    // Play until the pet catches the tip or the time runs out.
    await new Promise((resolve, reject) => {
      finished = resolve;
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      last = performance.now();
      s.playing = true;
    });

    const caught = world.caught;
    const seconds = Math.min(FIELD.duration, Math.floor(world.time));
    timeEl.classList.remove("hurry");
    if (caught) {
      play("pon");
      replay(wrap, "shake");
      await wait(700, signal);
    }
    play(caught ? "lose" : "win");
    overlay.classList.add("dim");
    const result = el("div", "star-result");
    const big = el("p", "big-score", "0");
    result.append(
      el("p", "stamp-text", t(caught ? "teaser.caught" : "teaser.escaped")),
      big,
      el("p", "", t("teaser.lasted", { n: seconds })),
    );
    overlay.replaceChildren(result);
    message.textContent = t(caught ? "teaser.caughtLine" : "teaser.escapedLine", { name: ctx.name });
    await countUp(big, 0, world.dodged, { ms: 700, format: (n) => t("teaser.dodged", { n }) });
    replay(big, "pop");
    await nextButton(buttons, t("star.toRewards"), signal);
    return { level, dodged: Math.min(99, world.dodged), caught, time: seconds };
  } catch (error) {
    if (signal.aborted) return null;
    throw error;
  } finally {
    cleanup();
  }
}
