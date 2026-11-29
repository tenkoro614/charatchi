// Mini-game: ほしキャッチ / Star Catch (30 s).
import { play } from "../sound.js";
import { t } from "../i18n.js";
import { wait, el, countUp, nextButton, replay } from "../fx.js";

const W = 360;
const H = 480;
const DURATION = 30;
const SPRITE = 124;
const PLAYER_Y = H - 68;

const KINDS = {
  star: { points: 1, radius: 15, color: "#ffd86b" },
  candy: { points: 3, radius: 14, color: "#ff9fb8" },
  cloud: { points: -2, radius: 24, color: "#c9ced8" },
};

function drawStar(g, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  g.closePath();
}

function drawHeart(g, r) {
  g.beginPath();
  g.moveTo(0, r * 0.8);
  g.bezierCurveTo(-r * 1.3, -r * 0.1, -r * 0.6, -r * 1.1, 0, -r * 0.4);
  g.bezierCurveTo(r * 0.6, -r * 1.1, r * 1.3, -r * 0.1, 0, r * 0.8);
  g.closePath();
}

function drawCloud(g, r) {
  g.beginPath();
  g.arc(-r * 0.45, 0, r * 0.5, Math.PI * 0.5, Math.PI * 1.5);
  g.arc(-r * 0.05, -r * 0.35, r * 0.55, Math.PI, Math.PI * 2);
  g.arc(r * 0.5, -r * 0.05, r * 0.45, Math.PI * 1.4, Math.PI * 0.5);
  g.closePath();
}

export async function startStarcatch(root, ctx) {
  const { signal, sprite } = ctx;
  root.replaceChildren();
  const top = el("div", "game-top");
  const timeEl = el("span", "game-score", t("game.time", { n: DURATION }));
  const scoreEl = el("span", "game-score", t("game.points", { n: 0 }));
  top.append(timeEl, scoreEl);
  const wrap = el("div", "star-wrap");
  const canvas = el("canvas", "star-canvas");
  const overlay = el("div", "star-overlay");
  wrap.append(canvas, overlay);
  const legend = el("p", "star-legend", t("star.legend"));
  const message = el("p", "game-message", t("game.howto"));
  const buttons = el("div", "game-buttons single");
  root.append(top, wrap, legend, message, buttons);

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const g = canvas.getContext("2d");
  g.scale(dpr, dpr);

  const img = new Image();
  img.src = sprite;
  const bgStars = Array.from({ length: 18 }, () => ({ x: Math.random() * W, y: Math.random() * (H * 0.6), r: 0.8 + Math.random() * 1.4 }));

  const s = { x: W / 2, target: W / 2, facing: 1, stunUntil: 0, score: 0, caught: 0, missed: 0, items: [], texts: [], elapsed: 0, spawnIn: 0.4, keys: new Set() };

  function drawBackground() {
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#26306b");
    grad.addColorStop(0.6, "#6b6fb5");
    grad.addColorStop(1, "#a7a9e0");
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(255,255,255,0.85)";
    for (const st of bgStars) {
      g.beginPath();
      g.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = "#a9dfc4";
    g.strokeStyle = "#5a3a2c";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-10, H + 10);
    g.quadraticCurveTo(W / 2, H - 70, W + 10, H + 10);
    g.closePath();
    g.fill();
    g.stroke();
  }

  function drawItem(item) {
    const k = KINDS[item.kind];
    g.save();
    g.translate(item.x, item.y);
    g.rotate(item.rot);
    g.lineWidth = 2.5;
    g.strokeStyle = "#5a3a2c";
    g.fillStyle = k.color;
    if (item.kind === "star") drawStar(g, k.radius);
    else if (item.kind === "candy") drawHeart(g, k.radius);
    else drawCloud(g, k.radius);
    g.fill();
    g.stroke();
    if (item.kind === "cloud") {
      g.rotate(-item.rot);
      g.strokeStyle = "#5b8de0";
      g.lineWidth = 2;
      for (const dx of [-8, 0, 8]) {
        g.beginPath();
        g.moveTo(dx, k.radius * 0.45);
        g.lineTo(dx - 3, k.radius * 0.95);
        g.stroke();
      }
    }
    g.restore();
  }

  function drawPlayer(now) {
    const stunned = now < s.stunUntil;
    g.save();
    g.translate(s.x, PLAYER_Y);
    if (stunned) {
      g.globalAlpha = 0.55;
      g.rotate(Math.sin(now / 50) * 0.12);
    }
    g.scale(s.facing, 1);
    if (img.complete && img.naturalWidth) g.drawImage(img, -SPRITE / 2, -SPRITE * 0.62, SPRITE, SPRITE);
    else {
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(0, 0, 40, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  function drawTexts(dt) {
    for (const txt of s.texts) {
      txt.life -= dt;
      txt.y -= 40 * dt;
      g.save();
      g.globalAlpha = Math.max(0, txt.life / 0.8);
      g.font = "900 22px 'M PLUS Rounded 1c', system-ui, sans-serif";
      g.textAlign = "center";
      g.lineWidth = 4;
      g.strokeStyle = "#5a3a2c";
      g.fillStyle = txt.color;
      g.strokeText(txt.text, txt.x, txt.y);
      g.fillText(txt.text, txt.x, txt.y);
      g.restore();
    }
    s.texts = s.texts.filter((x) => x.life > 0);
  }

  function render(now, dt = 0) {
    drawBackground();
    for (const item of s.items) drawItem(item);
    drawPlayer(now);
    drawTexts(dt);
  }

  // Input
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
  const cleanup = () => {
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("keyup", onKey);
  };

  render(performance.now());

  try {
    // Start button
    await nextButton(buttons, t("game.start"), signal);
    buttons.replaceChildren();
    overlay.classList.add("dim");
    for (const n of ["3", "2", "1"]) {
      overlay.replaceChildren(el("span", "count", n));
      play("count");
      await wait(650, signal);
    }
    overlay.replaceChildren(el("span", "count", t("game.start")));
    play("go");
    await wait(550, signal);
    overlay.classList.remove("dim");
    overlay.replaceChildren();

    // Game loop
    await new Promise((resolve, reject) => {
      let last = performance.now();
      let raf = 0;
      signal.addEventListener("abort", () => {
        cancelAnimationFrame(raf);
        reject(signal.reason);
      }, { once: true });
      function frame(now) {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (document.hidden) {
          raf = requestAnimationFrame(frame);
          return;
        }
        s.elapsed += dt;
        const p = Math.min(1, s.elapsed / DURATION);
        // Movement
        const dir = [...s.keys].reduce((acc, k) => acc + (keyMap[k] ?? 0), 0);
        s.target = Math.max(30, Math.min(W - 30, s.target));
        if (dir && now >= s.stunUntil) {
          s.facing = Math.sign(dir);
          s.x = Math.max(30, Math.min(W - 30, s.x + Math.sign(dir) * 300 * dt));
          s.target = s.x;
        } else if (now >= s.stunUntil) {
          const dx = (s.target - s.x) * Math.min(1, 14 * dt);
          if (Math.abs(dx) > 0.3) s.facing = dx < 0 ? -1 : 1;
          s.x += dx;
        }
        // Spawning
        s.spawnIn -= dt;
        if (s.spawnIn <= 0) {
          const roll = Math.random();
          const kind = roll < 0.12 + 0.16 * p ? "cloud" : roll < 0.24 + 0.16 * p ? "candy" : "star";
          s.items.push({
            kind,
            x: 20 + Math.random() * (W - 40),
            y: -30,
            speed: 135 + 140 * p + Math.random() * 60,
            rot: Math.random() * Math.PI,
            spin: (Math.random() - 0.5) * 3,
          });
          s.spawnIn = 0.72 - 0.34 * p + Math.random() * 0.18;
        }
        // Falling + catching
        const bandTop = H - SPRITE * 0.78;
        const bandBottom = bandTop + 46;
        for (const item of s.items) {
          item.y += item.speed * dt;
          item.rot += item.spin * dt;
          const r = KINDS[item.kind].radius;
          if (!item.done && Math.abs(item.x - s.x) <= 46 && item.y + r >= bandTop && item.y - r <= bandBottom) {
            item.done = true;
            const pts = KINDS[item.kind].points;
            s.score = Math.max(0, s.score + pts);
            s.texts.push({ text: pts > 0 ? `+${pts}` : `${pts}`, x: item.x, y: item.y - 10, life: 0.8, color: pts > 0 ? "#fff3a0" : "#9cc3ff" });
            play(item.kind);
            if (item.kind === "cloud") {
              s.stunUntil = now + 600;
              replay(wrap, "shake");
            } else {
              s.caught += 1;
            }
          } else if (!item.done && item.y - r > H) {
            item.done = true;
            if (item.kind !== "cloud") s.missed += 1;
          }
        }
        s.items = s.items.filter((i) => !i.done);
        // HUD
        const left = Math.max(0, Math.ceil(DURATION - s.elapsed));
        timeEl.textContent = t("game.time", { n: left });
        timeEl.classList.toggle("hurry", left <= 5);
        scoreEl.textContent = t("game.points", { n: s.score });
        render(now, dt);
        if (s.elapsed >= DURATION) {
          resolve();
          return;
        }
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);
    });

    // Finish overlay
    play("finish");
    timeEl.classList.remove("hurry");
    overlay.classList.add("dim");
    const result = el("div", "star-result");
    const big = el("p", "big-score", "0");
    result.append(el("p", "stamp-text", t("star.finish")), big, el("p", "", t("star.caught", { n: s.caught })));
    overlay.replaceChildren(result);
    message.textContent = t("game.finish", { n: s.score });
    await countUp(big, 0, s.score, { ms: 900, format: (n) => t("game.points", { n }) });
    replay(big, "pop");
    await nextButton(buttons, t("star.toRewards"), signal);
    return { score: Math.min(999, s.score), caught: Math.min(999, s.caught), missed: Math.min(999, s.missed) };
  } catch (error) {
    if (signal.aborted) return null;
    throw error;
  } finally {
    cleanup();
  }
}
