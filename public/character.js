// Character renderer: original GIFs with presentation transforms, or evolved form cells.

const BASE_POSES = new Set(["neutral", "happy", "sad", "sick", "sleepy", "in-bed", "hungry", "playing", "angry"]);

const ORIGINAL = {
  excited: "excited", proud: "proud", confident: "confident", embarrassed: "embarrassed",
  surprised: "surprised", curious: "curious", calm: "calm", worried: "worried", bored: "bored",
  look: "tell-look-away-3", smirk: "tell-smirk-2", flustered: "tell-flustered-2",
  hesitation: "tell-hesitation-2", "poker-face": "tell-poker-face-2", confidence: "tell-confidence-2",
};
const EVOLVED = {
  excited: "happy", proud: "happy", confident: "happy", embarrassed: "happy",
  surprised: "neutral", curious: "neutral", calm: "neutral", worried: "sad", bored: "sad",
  look: "neutral", smirk: "happy", flustered: "sad", hesitation: "neutral", "poker-face": "neutral", confidence: "happy",
};

let layout = null;
export function setLayout(data) {
  layout = data;
}

const reduced = () => document.documentElement.dataset.motion === "reduce";

export function originalFile(mood, { still = reduced() } = {}) {
  const name = BASE_POSES.has(mood) ? mood : ORIGINAL[mood] ?? "neutral";
  return `/assets/${name}.${still ? "png" : "gif"}`;
}

function evolvedCell(mood) {
  return BASE_POSES.has(mood) ? mood : EVOLVED[mood] ?? "neutral";
}

/** URL of a form's image for a mood (static PNG when still). */
export function formImage(form, mood, { still = reduced() } = {}) {
  if (form?.kind === "evolved" && form.cells) return form.cells[evolvedCell(mood)];
  return originalFile(mood, { still });
}

/**
 * Where a mood's image sits inside the character's square: offsets and size as fractions of the square
 * (the original poses are framed differently, so this lines them up; evolved cells fill the square).
 */
export function posePlacement(form, mood) {
  if (form?.kind === "evolved" && form.cells) return { x: 0, y: 0, scale: 1 };
  const name = BASE_POSES.has(mood) ? mood : ORIGINAL[mood] ?? "neutral";
  const pose = BASE_POSES.has(name) ? layout?.states?.[name] : null;
  return pose ? { x: pose.x / 512, y: pose.y / 512, scale: pose.scale } : { x: 0, y: 0, scale: 1 };
}

const cache = new Map();
function preload(src) {
  if (!cache.has(src)) {
    cache.set(
      src,
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => resolve(false);
        img.src = src;
      }),
    );
  }
  return cache.get(src);
}

export class CharacterView {
  constructor(root) {
    this.root = root;
    root.classList.add("character-view");
    root.replaceChildren();
    this.frame = document.createElement("div");
    this.frame.className = "char-frame";
    this.img = document.createElement("img");
    this.img.alt = "";
    this.img.draggable = false;
    this.frame.append(this.img);
    root.append(this.frame);
    this.form = null;
    this.mood = "neutral";
    this.reaction = null;
    this.reactionTimer = null;
    this.direction = null;
    this.token = 0;
    this.shown = null;
  }

  static warm(form, moods) {
    for (const mood of moods) preload(formImage(form, mood));
  }

  setForm(form) {
    if (this.form?.id === form?.id && this.form?.kind === form?.kind) return;
    this.form = form;
    this.render();
  }

  setMood(mood) {
    this.mood = mood;
    this.render();
  }

  react(mood, ms = 2400) {
    clearTimeout(this.reactionTimer);
    this.reaction = mood;
    if (Number.isFinite(ms)) {
      this.reactionTimer = setTimeout(() => {
        this.reaction = null;
        this.render();
      }, ms);
    }
    this.render();
  }

  clearReaction() {
    clearTimeout(this.reactionTimer);
    this.reaction = null;
    this.render();
  }

  look(direction) {
    this.direction = direction;
    if (direction) this.root.dataset.direction = direction;
    else delete this.root.dataset.direction;
    this.render();
  }

  displayed() {
    if (this.direction) return "look";
    return this.reaction ?? this.mood;
  }

  render() {
    const mood = this.displayed();
    this.root.dataset.mood = mood;
    const form = this.form;
    const evolved = form?.kind === "evolved" && form.cells;
    const src = formImage(form, mood);
    const fileName = evolved ? null : src.split("/").pop().replace(/\.(gif|png)$/, "");
    const pose = !evolved && BASE_POSES.has(fileName) ? layout?.states?.[fileName] : null;
    const tf = pose ?? { x: 0, y: 0, scale: 1 };
    const key = `${src}|${this.direction ?? ""}`;
    const token = ++this.token;
    preload(src).then(() => {
      if (token !== this.token) return;
      this.frame.style.left = `${(tf.x / 512) * 100}%`;
      this.frame.style.top = `${(tf.y / 512) * 100}%`;
      this.frame.style.width = `${tf.scale * 100}%`;
      this.frame.style.height = `${tf.scale * 100}%`;
      this.frame.classList.toggle("masked", !evolved && fileName === "neutral");
      this.frame.classList.toggle("flip", !evolved && this.direction === "right");
      if (this.shown !== key) {
        this.img.src = src;
        this.shown = key;
      }
    });
  }
}
