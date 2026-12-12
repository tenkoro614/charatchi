// Study: the pet and the player learn a topic together (public/study/topics.js).
// The sheet goes list → topic → lesson → exam. A lesson is a short video made like an episode of Mochi TV
// (public/study/<id>.js, drawn from the time of its sound as public/watch.js does); the exam asks the topic's
// questions one by one and says why after each answer. The pet sits at the bottom and says what it thinks.
// The server keeps what was learned and lifts the pet's mood (GET and POST /api/study).
import { api } from "./api.js";
import { t, pick, local, lang } from "./i18n.js";
import { CharacterView } from "./character.js";
import { soundOn, play as sfx } from "./sound.js";
import { icon } from "./icons.js";
import { el, confetti } from "./fx.js";
import { W, H, createPen } from "./shows/stage.js";
import { TOPICS, topicOf } from "./study/topics.js";
import { isRecent, byNewest } from "./news.js";

const $ = (id) => document.getElementById(id);

let host = null; // { form(), onStudied(result) } from app.js
let pet = null; // the pet at the bottom of the sheet
let open = false;
let screen = "list"; // list | topic | lesson | exam | result
let topic = null;
let progress = {}; // topic id → { lessons, tries, best, passed }
let bubbleTimer = null;

// The lesson's player
let audio = null;
let level = null;
let source = null;
let clock = () => performance.now() / 1000;
let startedAt = 0;
let show = null;
let pen = null;
let ctx = null;
let at = 0;
let playing = false;
let ended = false;
let credited = false;
let token = 0;
let frameId = 0;
const lessons = new Map(); // id → the lesson's module
const pictures = new Map();
const tracks = new Map();
let sprites = null;

// The exam being sat
let answers = [];
let asked = 0;

const language = () => (show?.langs.includes(lang()) ? lang() : "ja");
const done = (id) => progress[id] ?? { lessons: 0, tries: 0, best: null, passed: false };

// ------------------------------------------------------------------ the pet

function say(text, face = null, ms = 3200) {
  const node = $("study-bubble");
  clearTimeout(bubbleTimer);
  if (face) pet?.react(face, ms);
  node.textContent = text;
  node.hidden = false;
  node.classList.remove("pop");
  void node.offsetWidth;
  node.classList.add("pop");
  bubbleTimer = setTimeout(() => (node.hidden = true), ms);
}

// ------------------------------------------------------------------ the screens

function go(next) {
  stopLesson();
  screen = next;
  const body = $("study-body");
  body.dataset.screen = next;
  $("study-dialog").dataset.screen = next;
  $("study-back").hidden = next === "list";
  $("study-title").textContent = next === "list" ? t("study.title") : local(topic.title);
  body.replaceChildren(...{ list: listScreen, topic: topicScreen, lesson: lessonScreen, exam: examScreen }[next]());
  body.scrollTop = 0;
  $("study-dialog").scrollTop = 0;
}

function back() {
  if (screen === "list") return close();
  go(screen === "topic" ? "list" : "topic");
}

function button(cls, label, onClick, glyph = null) {
  const node = el("button", cls);
  node.type = "button";
  if (glyph) node.append(icon(glyph));
  node.append(el("span", "", label));
  node.addEventListener("click", onClick);
  return node;
}

function badges(id) {
  const p = done(id);
  const row = el("span", "study-badges");
  if (p.passed) {
    const tag = el("span", "badge-tag study-passed");
    tag.append(icon("hanamaru"), el("span", "", t("study.passed")));
    row.append(tag);
  }
  if (p.tries) row.append(el("span", "badge-tag", t("study.best", { n: p.best, total: topicOf(id).exam.length })));
  else if (p.lessons) row.append(el("span", "badge-tag", t("study.watched")));
  else if (isRecent(topicOf(id).released, Date.now())) row.append(el("span", "badge-tag new-badge", t("study.new")));
  return row;
}

/** The teacher's red flower circle (hanamaru), stamped on what was passed. */
function hanamaru(cls = "") {
  const node = el("span", `study-hanamaru${cls ? ` ${cls}` : ""}`);
  node.append(icon("hanamaru"));
  return node;
}

function teacher(id, cls = "study-teacher") {
  const img = el("img", cls);
  img.src = `/fighters/${id}/win.webp`;
  img.alt = "";
  return img;
}

/** The lesson's own picture (public/assets/study/<id>.svg); a lesson without one simply shows none. */
function lessonArt(id, cls = "study-art") {
  const art = el("img", cls);
  art.src = `/assets/study/${id}.svg`;
  art.alt = "";
  art.addEventListener("error", () => art.remove());
  return art;
}

function listScreen() {
  const list = el("div", "study-list");
  // What is not passed yet comes first, and within each group the newest lesson is on top.
  const newest = byNewest(TOPICS, (item) => item.released, true);
  const ordered = [...newest.filter((item) => !done(item.id).passed), ...newest.filter((item) => done(item.id).passed)];
  for (const item of ordered) {
    const card = el("button", "study-card");
    card.type = "button";
    card.dataset.topic = item.id;
    const text = el("span", "study-card-text");
    text.append(el("small", "", local(item.subject)), el("strong", "", local(item.title)), el("span", "", local(item.summary)), badges(item.id));
    // The lesson's own picture runs across the top of its card (public/assets/study/<id>.svg).
    const art = lessonArt(item.id);
    const row = el("span", "study-card-row");
    row.append(teacher(item.teacher), text);
    card.append(art, row);
    if (done(item.id).passed) {
      card.classList.add("passed");
      card.append(hanamaru());
    }
    card.addEventListener("click", () => {
      topic = item;
      go("topic");
    });
    list.append(card);
  }
  return [el("p", "study-lead", t("study.lead")), list, el("p", "fineprint", t("study.more"))];
}

function topicScreen() {
  const p = done(topic.id);
  const head = el("div", "study-hero");
  const text = el("div");
  text.append(el("small", "", local(topic.subject)), el("strong", "", local(topic.title)), el("p", "", local(topic.summary)), badges(topic.id));
  head.append(teacher(topic.teacher), text);
  if (p.passed) {
    head.classList.add("passed");
    head.append(hanamaru());
  }

  const step = (n, glyph, title, note, onClick, seen) => {
    const card = el("button", `study-step${seen ? " seen" : ""}`);
    card.type = "button";
    card.dataset.step = String(n);
    const label = el("span", "study-step-text");
    label.append(el("strong", "", title), el("span", "", note));
    card.append(el("i", "study-step-n", String(n)), label, icon(glyph));
    card.addEventListener("click", onClick);
    return card;
  };
  const steps = el("div", "study-steps");
  steps.append(
    step(1, "play", t("study.lesson"), p.lessons ? t("study.lesson.again") : t("study.lesson.note"), () => go("lesson"), p.lessons > 0),
    step(2, "pencil", t("study.exam"), p.tries ? t("study.exam.best", { n: p.best, total: topic.exam.length }) : t("study.exam.note", { n: topic.exam.length, pass: topic.passAt }), startExam, p.passed),
  );
  // The picture and the words make one card, the same as the lesson's card in the list.
  const card = el("div", "study-topic-card");
  card.append(lessonArt(topic.id), head);
  return [card, steps];
}

// ------------------------------------------------------------------ the lesson

function picture(path) {
  if (!pictures.has(path)) {
    pictures.set(path, new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`no picture: ${path}`));
      img.src = `/${path}`;
    }));
  }
  return pictures.get(path);
}

async function loadLesson(id) {
  if (!lessons.has(id)) lessons.set(id, (await import(`./study/${id}.js`)).show);
  const loaded = lessons.get(id);
  const names = Object.keys(loaded.images);
  const [images] = await Promise.all([
    Promise.all(names.map((name) => picture(loaded.images[name]))),
    (sprites ??= fetch(`/${loaded.sprites}`).then((r) => r.json())),
  ]);
  return { loaded, images: Object.fromEntries(names.map((name, i) => [name, images[i]])), boxes: await sprites };
}

async function track(loaded, language) {
  if (!audio) return null;
  const key = `${loaded.id}:${language}:${audio.sampleRate}`;
  if (!tracks.has(key)) {
    await new Promise((resolve) => setTimeout(resolve, 30)); // the spinner gets a frame first
    const samples = loaded.soundtrack(language, audio.sampleRate);
    const buffer = audio.createBuffer(1, samples.length, audio.sampleRate);
    buffer.copyToChannel(samples, 0);
    tracks.set(key, buffer);
  }
  return tracks.get(key);
}

function stopSound() {
  try {
    source?.stop();
  } catch {
    /* it had not started */
  }
  source = null;
}

function stopLesson() {
  token += 1;
  cancelAnimationFrame(frameId);
  stopSound();
  playing = false;
  show = null;
}

/** What the middle of the screen shows over the lesson: nothing, a play button, a spinner, or "again". */
function center(kind) {
  const box = $("study-center");
  if (!box) return;
  box.replaceChildren();
  box.hidden = !kind;
  box.dataset.kind = kind ?? "";
  if (kind === "play" || kind === "again") box.append(icon("play"));
  if (kind === "again") box.append(el("small", "", t("study.lesson.replay")));
  if (kind === "loading") box.append(el("span", "watch-spin"), el("small", "", t("watch.loading")));
}

function pauseLesson() {
  if (!playing) return;
  playing = false;
  stopSound();
  center("play");
}

async function playLesson() {
  if (!show || playing) return;
  if (ended || at >= show.duration - 0.05) {
    at = 0;
    ended = false;
  }
  const mine = token;
  if (audio) {
    if (audio.state !== "running") await audio.resume().catch(() => {});
    if (audio.state !== "running") return center("play"); // the browser wants a tap first
    center("loading");
    const buffer = await track(show, language());
    if (mine !== token || !open || playing) return;
    source = audio.createBufferSource();
    source.buffer = buffer;
    source.connect(level);
    source.start(0, at);
    clock = () => audio.currentTime;
  }
  startedAt = clock() - at;
  playing = true;
  center(null);
}

function fit() {
  const canvas = $("study-canvas");
  if (!canvas) return;
  const width = Math.round(canvas.getBoundingClientRect().width * Math.min(devicePixelRatio || 1, 2)) || W;
  if (canvas.width !== width) {
    canvas.width = width;
    canvas.height = Math.round((width * H) / W);
  }
}

function frame() {
  frameId = requestAnimationFrame(frame);
  const canvas = $("study-canvas");
  if (!show || !pen || !canvas) return;
  if (playing) {
    const before = at;
    at = Math.min(show.duration, clock() - startedAt);
    for (const r of topic.reactions ?? []) if (before < r.at && at >= r.at) say(r[lang()] ?? r.ja, r.face, 2600);
    if (at >= show.duration) lessonOver();
  }
  const k = canvas.width / W;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  show.draw(pen, Math.min(at, show.duration - 0.01), language(), { length: show.duration });
  $("study-progress").style.width = `${(at / show.duration) * 100}%`;
}

/** The lesson played to its end: the server counts it, and the way to the exam lights up. */
async function lessonOver() {
  playing = false;
  ended = true;
  stopSound();
  center("again");
  $("study-to-exam")?.classList.replace("ghost-btn", "primary-btn");
  if (credited) return;
  credited = true;
  const id = topic.id;
  try {
    const result = await api("/api/study", { topic: id, lesson: true });
    progress = result.study ?? progress;
    host.onStudied(result);
    if (!open) return;
    const gain = Math.round(result.delta?.happiness ?? 0);
    say(gain > 0 ? `${pick("study.lesson.done")} ${t("delta.happiness", { n: `+${gain}` })}` : pick("study.lesson.done"), "happy", 4200);
  } catch {
    /* the pet fell asleep, or the network is away: the lesson was still watched */
  }
}

function lessonScreen() {
  const box = el("div", "study-screen");
  box.id = "study-screen";
  const canvas = el("canvas");
  canvas.id = "study-canvas";
  canvas.width = W;
  canvas.height = H;
  const bar = el("div", "watch-progress");
  const fill = el("i");
  fill.id = "study-progress";
  bar.append(fill);
  const mid = el("div", "watch-center");
  mid.id = "study-center";
  mid.hidden = true;
  box.append(canvas, bar, mid);
  box.addEventListener("click", () => (playing ? pauseLesson() : playLesson()));

  const toExam = button("ghost-btn wide", t("study.toExam"), startExam, "pencil");
  toExam.id = "study-to-exam";

  at = 0;
  ended = false;
  credited = false;
  const mine = ++token;
  queueMicrotask(async () => {
    center("loading");
    try {
      const { loaded, images, boxes } = await loadLesson(topic.lesson);
      if (mine !== token || !open) return;
      fit();
      ctx = canvas.getContext("2d");
      pen = createPen(ctx, images, boxes);
      show = loaded;
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(frame);
      await playLesson();
    } catch {
      if (mine === token) say(t("error.network"), "sad");
    }
  });
  return [box, toExam];
}

// ------------------------------------------------------------------ the exam

function startExam() {
  answers = [];
  asked = 0;
  go("exam");
  say(pick("study.exam.start"), "excited");
}

function examScreen() {
  const question = topic.exam[asked];
  const total = topic.exam.length;
  const dots = el("div", "study-dots");
  topic.exam.forEach((q, i) => {
    const dot = el("i", i < asked ? (answers[i] === q.answer ? "right" : "wrong") : i === asked ? "now" : "");
    dots.append(dot);
  });
  const head = el("div", "study-q-head");
  head.append(el("strong", "", t("study.question", { n: asked + 1, total })), dots);

  const why = el("div", "study-why");
  why.hidden = true;
  const choices = el("div", "study-choices");
  question.choices.forEach((choice, i) => {
    const node = el("button", "study-choice");
    node.type = "button";
    node.dataset.choice = String(i);
    node.append(el("i", "", "ABC"[i]), el("span", "", local(choice)));
    node.addEventListener("click", () => answer(i, choices, why));
    choices.append(node);
  });
  return [head, el("p", "study-q", local(question.q)), choices, why];
}

function answer(choice, choices, why) {
  const question = topic.exam[asked];
  const right = choice === question.answer;
  answers[asked] = choice;
  for (const node of choices.children) {
    const i = Number(node.dataset.choice);
    node.disabled = true;
    if (i === question.answer) node.classList.add("right");
    else if (i === choice) node.classList.add("wrong");
  }
  sfx(right ? "good" : "bad");
  say(pick(right ? "study.right" : "study.wrong"), right ? "happy" : "surprised", 2600);
  const last = asked === topic.exam.length - 1;
  const verdict = el("strong", right ? "right" : "wrong", t(right ? "study.correct" : "study.incorrect"));
  const next = button("primary-btn wide", t(last ? "study.finish" : "study.next"), () => {
    if (last) return finishExam(next);
    asked += 1;
    go("exam");
  });
  next.id = "study-next";
  why.replaceChildren(verdict, el("p", "", local(question.why)), next);
  why.hidden = false;
  next.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

async function finishExam(nextButton) {
  nextButton.disabled = true;
  let result;
  try {
    result = await api("/api/study", { topic: topic.id, answers });
  } catch (error) {
    nextButton.disabled = false;
    return say(error?.message ?? t("error.network"), "sad");
  }
  progress = result.study ?? progress;
  host.onStudied(result);
  if (!open) return;
  resultScreen(result);
}

function resultScreen({ result, delta }) {
  stopLesson();
  screen = "result";
  const body = $("study-body");
  body.dataset.screen = "result";
  $("study-dialog").dataset.screen = "result";
  const card = el("div", `study-result${result.passed ? " passed" : ""}`);
  const stars = el("div", "study-stars");
  result.right.forEach((ok) => stars.append(el("i", ok ? "right" : "wrong", ok ? "○" : "×")));
  const gain = Math.round(delta?.happiness ?? 0);
  card.append(
    el("small", "", t("study.result")),
    el("strong", "study-score", `${result.score} / ${result.total}`),
    stars,
    el("p", "study-verdict", t(result.passed ? "study.pass" : "study.fail", { pass: topic.passAt })),
  );
  if (gain > 0) card.append(el("span", "badge-tag", t("delta.happiness", { n: `+${gain}` })));
  if (result.passed) card.append(hanamaru("big"));
  const actions = el("div", "study-actions");
  actions.append(
    button(result.passed ? "ghost-btn wide" : "primary-btn wide", t("study.retry"), startExam, "pencil"),
    button("ghost-btn wide", t("study.lesson.again"), () => go("lesson"), "play"),
    button("ghost-btn wide", t("study.backToList"), () => go("list")),
  );
  body.replaceChildren(card, actions);
  body.scrollTop = 0;
  if (result.passed) {
    sfx("win");
    confetti($("study-fx"), 36);
    say(pick("study.pass.pet"), "excited", 4600);
  } else {
    sfx("lose");
    say(pick("study.fail.pet"), "sad", 4600);
  }
}

// ------------------------------------------------------------------ opening and closing

/** Opens the Study sheet; `{ test: "<topic id>" }` goes straight to that topic's exam (a shared /?test= link), `{ topic }` to that topic's page. */
export async function openStudy({ test = null, topic: asked = null } = {}) {
  if (open || !host) return;
  open = true;
  const Ctor = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!audio && Ctor) {
    try {
      audio = new Ctor();
      level = audio.createGain();
      level.connect(audio.destination);
    } catch {
      audio = null;
    }
  }
  audio?.resume().catch(() => {});
  clock = audio ? () => audio.currentTime : () => performance.now() / 1000;
  if (level) level.gain.value = soundOn() ? 0.9 : 0;
  $("study-dialog").showModal();
  pet ??= new CharacterView($("study-char"));
  pet.setForm(host.form());
  pet.setMood("curious");
  $("study-bubble").hidden = true;
  const wanted = test && TOPICS.find((x) => x.id === test);
  topic = wanted ?? TOPICS[0];
  const invited = asked && TOPICS.find((x) => x.id === asked); // the pet invited the player to this topic
  if (invited) topic = invited;
  if (wanted) startExam();
  else if (invited) go("topic");
  else {
    go("list");
    say(pick("study.hello"), "happy");
  }
  try {
    progress = (await api("/api/study")).study ?? {};
    if (open && (screen === "list" || screen === "topic")) go(screen);
  } catch {
    /* the list shows without what was learned before */
  }
}

function close() {
  if (!open) return;
  open = false;
  stopLesson();
  clearTimeout(bubbleTimer);
  audio?.suspend().catch(() => {});
  if ($("study-dialog").open) $("study-dialog").close();
}

export const closeStudy = close;

export function initStudy(options) {
  host = options;
  const dialog = $("study-dialog");
  dialog.addEventListener("close", close);
  $("study-close").addEventListener("click", close);
  $("study-back").addEventListener("click", back);
  addEventListener("resize", () => open && fit());
  document.addEventListener("visibilitychange", () => document.hidden && open && pauseLesson());
}
