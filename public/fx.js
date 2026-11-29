// Effect helpers: wait, replay, stamp, confetti, countUp, nextButton.
export const reducedMotion = () => document.documentElement.dataset.motion === "reduce";

/** Abortable wait (≤ 250 ms under reduced motion). */
export function wait(ms, signal) {
  const duration = reducedMotion() ? Math.min(ms, 250) : ms;
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason ?? new DOMException("aborted", "AbortError"));
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, duration);
    function onAbort() {
      clearTimeout(timer);
      reject(signal.reason ?? new DOMException("aborted", "AbortError"));
    }
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

/** Restart a CSS animation class. */
export function replay(node, cls) {
  node.classList.remove(cls);
  void node.offsetWidth;
  node.classList.add(cls);
}

export function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function clearStamps(layer) {
  for (const s of layer.querySelectorAll(".stamp")) s.remove();
}

/** One rubber stamp at a time. tone: good|bad|neutral, size: sm|lg|"" */
export function stamp(layer, text, tone = "good", size = "") {
  clearStamps(layer);
  const node = el("div", `stamp ${tone}${size ? ` ${size}` : ""}`, text);
  layer.append(node);
  return node;
}

const COLORS = ["#f59bb0", "#ffe08a", "#a9dfc4", "#bfe3f7", "#d8cdf4", "#ffc48a"];

export function confetti(layer, count = 30) {
  if (reducedMotion()) return;
  for (let i = 0; i < count; i++) {
    const piece = el("i", "confetti");
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = COLORS[i % COLORS.length];
    piece.style.setProperty("--spin", `${Math.round(Math.random() * 720 - 360)}deg`);
    piece.style.setProperty("--drift", `${Math.round(Math.random() * 120 - 60)}px`);
    piece.style.animationDuration = `${1.5 + Math.random() * 1.2}s`;
    piece.style.animationDelay = `${Math.random() * 0.4}s`;
    layer.append(piece);
    setTimeout(() => piece.remove(), 3400);
  }
}

/** Count a number up with ease-out cubic. */
export function countUp(node, from, to, { ms = 1000, format = (n) => String(n) } = {}) {
  if (reducedMotion() || ms <= 0) {
    node.textContent = format(to);
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const start = performance.now();
    function frame(now) {
      const p = Math.min(1, (now - start) / ms);
      const eased = 1 - (1 - p) ** 3;
      node.textContent = format(Math.round(from + (to - from) * eased));
      if (p < 1) requestAnimationFrame(frame);
      else resolve();
    }
    requestAnimationFrame(frame);
  });
}

/** One big pink button that resolves on click. */
export function nextButton(container, label, signal) {
  container.replaceChildren();
  container.className = "game-buttons single";
  const button = el("button", "primary-btn next-btn", label);
  button.type = "button";
  container.append(button);
  button.focus({ preventScroll: true });
  return new Promise((resolve, reject) => {
    button.addEventListener("click", () => resolve(), { once: true });
    signal?.addEventListener("abort", () => reject(signal.reason ?? new DOMException("aborted", "AbortError")), { once: true });
  });
}
