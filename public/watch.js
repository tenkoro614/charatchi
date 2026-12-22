// Mochi TV: the pet takes out its phone and watches short videos with the player (public/shows/).
// The phone plays an episode from its code, as shows/preview.html does: every frame is drawn from the time of the
// sound, so the picture can never drift from it. Around the video is what a short-video app has: likes, comments
// (the mochi of the world wrote some, other players' pets the rest; server/shows.mjs), a share button, and a swipe
// up or down to the next or the previous episode. Beside the phone sits the pet, saying what it thinks as it goes
// (the `reactions` of public/shows/feed.js). Watching half of an episode counts as having watched it: the server
// lifts the pet's mood and, the first time, keeps it as a memory (POST /api/watch).
import { api } from "./api.js";
import { t, pick, local, lang } from "./i18n.js";
import { CharacterView } from "./character.js";
import { soundOn } from "./sound.js";
import { icon } from "./icons.js";
import { el, reducedMotion } from "./fx.js";
import { W, H, createPen } from "./shows/stage.js";
import { FEED, episodeOf, playlist, compact } from "./shows/feed.js";
import { castLink } from "./everyone.js";
import { isRecent, newFirst } from "./news.js";

const $ = (id) => document.getElementById(id);
const NEXT_AFTER = 3200; // how long the "up next" card stays before the next episode starts by itself

let host = null; // { form(), guest(), onWatched(result) } from app.js
let view = null; // the pet beside the phone
let open = false;

let audio = null;
let level = null; // the phone's volume: 1, or 0 when muted
let muted = false;
let source = null;
let startedAt = 0; // the clock's time at which second 0 of the episode fell
let clock = () => performance.now() / 1000;

let order = FEED.map((e) => e.id); // tonight's playlist: shuffled every time the phone comes out
let index = 0; // where in it we are
let show = null; // the loaded episode (public/shows/<id>.js)
let pen = null;
let ctx = null; // the phone screen's canvas
let at = 0;
let playing = false;
let ended = false;
let credit = 0; // seconds of this episode played since it was loaded
let credited = false;
let token = 0; // loading an episode is slow; a newer load makes an older one give up
let frameId = 0;
let nextTimer = null;
let bubbleTimer = null;
let toastTimer = null;
let wheelAt = 0;

let social = new Map(); // episode id → { likes, liked, comments }
let seen = {}; // episode id → times watched

const shows = new Map(); // id → the episode's module
const pictures = new Map(); // path → Promise<HTMLImageElement>
const tracks = new Map(); // id:lang:rate → AudioBuffer
let sprites = null;

const episode = () => episodeOf(order[index]);
/** The phone plays the episode itself and stops before the card for the game. */
const length = () => show.feature ?? show.duration;

// ------------------------------------------------------------------ loading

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

async function loadShow(id) {
  if (!shows.has(id)) shows.set(id, (await import(`./shows/${id}.js`)).show);
  const loaded = shows.get(id);
  const names = Object.keys(loaded.images);
  const [images] = await Promise.all([
    Promise.all(names.map((name) => picture(loaded.images[name]))),
    (sprites ??= fetch(`/${loaded.sprites}`).then((r) => r.json())),
  ]);
  return { loaded, images: Object.fromEntries(names.map((name, i) => [name, images[i]])), sprites: await sprites };
}

/** The episode's whole soundtrack. Making it takes a moment, so the spinner gets a frame to show first. */
async function track(loaded, language) {
  if (!audio) return null;
  const key = `${loaded.id}:${language}:${audio.sampleRate}`;
  if (!tracks.has(key)) {
    await new Promise((resolve) => setTimeout(resolve, 30));
    const samples = loaded.soundtrack(language, audio.sampleRate);
    const buffer = audio.createBuffer(1, samples.length, audio.sampleRate);
    buffer.copyToChannel(samples, 0);
    tracks.set(key, buffer);
  }
  return tracks.get(key);
}

const language = () => (show?.langs.includes(lang()) ? lang() : "ja");

// ------------------------------------------------------------------ playing

function stopSound() {
  try {
    source?.stop();
  } catch {
    /* it had not started */
  }
  source = null;
}

function pause() {
  if (!playing) return;
  playing = false;
  stopSound();
  center("play");
}

async function play() {
  if (!show || playing) return;
  started();
  clearTimeout(nextTimer);
  if (ended || at >= length() - 0.05) {
    at = 0;
    ended = false;
    credit = 0;
    credited = false;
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

function frame() {
  frameId = requestAnimationFrame(frame);
  if (!show || !pen) return;
  if (playing) {
    const before = at;
    at = Math.min(length(), clock() - startedAt);
    credit += Math.max(0, at - before);
    for (const r of episode().reactions) if (before < r.at && at >= r.at) react(r);
    if (!credited && credit >= length() / 2) watched();
    if (at >= length()) finish();
  }
  const canvas = $("watch-canvas");
  const k = canvas.width / W;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  show.draw(pen, Math.min(at, length() - 0.01), language(), { length: length() });
  $("watch-progress").style.width = `${(at / length()) * 100}%`;
}

function finish() {
  playing = false;
  ended = true;
  stopSound();
  const next = episodeOf(order[(index + 1) % order.length]);
  center("next", next);
  nextTimer = setTimeout(() => go(1), NEXT_AFTER);
}

/** What the middle of the screen shows over the video: nothing, a play button, a spinner, or the next episode. */
function center(kind, next) {
  const box = $("watch-center");
  box.replaceChildren();
  box.hidden = !kind;
  box.dataset.kind = kind ?? "";
  if (kind === "play") box.append(icon("play"));
  else if (kind === "loading") box.append(el("span", "watch-spin"), el("small", "", t("watch.loading")));
  else if (kind === "next") {
    const card = el("button", "watch-next");
    card.type = "button";
    card.append(el("small", "", t("watch.next")), el("strong", "", local(next.title)), el("i", "watch-count"));
    card.addEventListener("click", () => go(1));
    box.append(card);
  }
}

async function load(i, { autoplay = true } = {}) {
  const mine = ++token;
  clearTimeout(nextTimer);
  stopSound();
  playing = false;
  ended = false;
  show = null;
  at = 0;
  credit = 0;
  credited = false;
  index = (i + order.length) % order.length;
  renderInfo();
  center("loading");
  try {
    const { loaded, images, sprites: boxes } = await loadShow(episode().id);
    if (mine !== token || !open) return;
    fit();
    ctx = $("watch-canvas").getContext("2d");
    pen = createPen(ctx, images, boxes);
    show = loaded;
    if (autoplay) await play();
    else center("play");
  } catch {
    if (mine === token) toast(t("error.network"));
  }
}

/** To the next (+1) or the previous (-1) episode, the old picture sliding out of the way. */
function go(step) {
  if (!open) return;
  closeSheet();
  const canvas = $("watch-canvas");
  if (!reducedMotion()) {
    canvas.animate([{ transform: `translateY(${step > 0 ? 28 : -28}%)`, opacity: 0.2 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "ease-out" });
  }
  load(index + step);
}

function fit() {
  const canvas = $("watch-canvas");
  const width = Math.round(canvas.getBoundingClientRect().width * Math.min(devicePixelRatio || 1, 2)) || W;
  if (canvas.width !== width) {
    canvas.width = width;
    canvas.height = Math.round((width * H) / W);
  }
}

// ------------------------------------------------------------------ the pet beside the phone

function bubble(text, ms = 2600) {
  const node = $("watch-bubble");
  clearTimeout(bubbleTimer);
  node.textContent = text;
  node.hidden = false;
  node.classList.remove("pop");
  void node.offsetWidth;
  node.classList.add("pop");
  bubbleTimer = setTimeout(() => (node.hidden = true), ms);
}

function react(r) {
  view?.react(r.face, 2400);
  bubble(r[lang()] ?? r.ja);
}

const opened = new Set(); // the episodes this page has already told the server it started
/** The episode starts playing: from now on the number on the どうが icon does not count it. */
function started() {
  const id = episode().id;
  if (seen[id] || opened.has(id)) return;
  opened.add(id);
  api("/api/watch/start", { show: id }).then((result) => host.onStarted?.(result)).catch(() => opened.delete(id));
}

/** Half of the episode has played: tell the server, which lifts the pet's mood and keeps the memory. */
async function watched() {
  credited = true;
  const id = episode().id;
  try {
    const result = await api("/api/watch", { show: id });
    seen[id] = (seen[id] ?? 0) + 1;
    host.onWatched(result);
    if (!open) return;
    renderInfo();
    const gain = Math.round(result.delta?.happiness ?? 0);
    setTimeout(() => {
      if (!open) return;
      view?.react(gain > 0 ? "happy" : "calm", 3000);
      bubble(gain > 0 ? `${pick("watch.gain")} ${t("delta.happiness", { n: `+${gain}` })}` : pick("watch.enough"), 3600);
    }, 2800);
    if (result.first) {
      // The pet writes its memory and its comment a moment later; the server works on them while this waits.
      await api("/api/wait").catch(() => {});
      await refresh();
    }
  } catch {
    /* the pet fell asleep, or the network is away: the video plays on */
  }
}

// ------------------------------------------------------------------ likes, comments, share

async function refresh() {
  try {
    const data = await api("/api/shows");
    social = new Map(data.shows.map((s) => [s.id, s]));
    seen = data.watched ?? {};
    if (open) renderInfo();
    if (open && !$("watch-sheet").hidden) openSheet();
  } catch {
    /* the counts stay as they were */
  }
}

function renderInfo() {
  const e = episode();
  const s = social.get(e.id);
  $("watch-title").textContent = local(e.title);
  $("watch-caption").textContent = local(e.caption);
  $("watch-handle").textContent = e.channel.handle;
  $("watch-by").src = `/fighters/${e.channel.by}/win.webp`;
  $("watch-place").textContent = `${index + 1} / ${order.length}`;
  $("watch-new").hidden = Boolean(seen[e.id]) || !isRecent(e.released, Date.now());
  $("watch-plays").textContent = s?.plays ? t("watch.plays", { n: compact(s.plays) }) : "";
  $("watch-seen").hidden = !seen[e.id];
  $("watch-seen").textContent = seen[e.id] > 1 ? t("watch.times", { n: seen[e.id] }) : t("watch.seen");
  $("watch-like").setAttribute("aria-pressed", String(Boolean(s?.liked)));
  $("watch-like").querySelector("use").setAttribute("href", `/assets/icons.svg#${s?.liked ? "heart" : "heart-off"}`);
  $("watch-like-count").textContent = s ? compact(s.likes) : "";
  $("watch-comment-count").textContent = s ? compact(s.comments) : "";
  $("watch-sound").querySelector("use").setAttribute("href", `/assets/icons.svg#${muted ? "mute" : "sound"}`);
  $("watch-sound").setAttribute("aria-pressed", String(!muted));
}

async function toggleLike() {
  const id = episode().id;
  const s = social.get(id);
  if (!s) return;
  s.liked = !s.liked;
  s.likes += s.liked ? 1 : -1;
  renderInfo();
  if (s.liked) $("watch-like").animate([{ transform: "scale(1)" }, { transform: "scale(1.35)" }, { transform: "scale(1)" }], { duration: 320 });
  try {
    const data = await api("/api/shows/like", { show: id, liked: s.liked });
    social = new Map(data.shows.map((x) => [x.id, x]));
    if (open) renderInfo();
  } catch {
    refresh();
  }
}

function commentRow(c, showId) {
  const row = el("li", `watch-comment${c.mine ? " mine" : ""}`);
  const face = el("img");
  face.src = c.avatar;
  face.alt = "";
  face.loading = "lazy";
  const body = el("div");
  const head = el("div", "watch-comment-head");
  head.append(el("strong", "", local(c.name)));
  if (c.tag) head.append(el("small", "", `#${c.tag}`));
  if (c.creator) head.append(el("span", "badge-tag", t("watch.creator")));
  if (c.mine) head.append(el("span", "badge-tag", t("watch.mine")));
  body.append(head, el("p", "", local(c.text)));
  // The video waits while the page of one of the cast is open, and goes on if it was playing.
  let was = false;
  const look = { opened: () => ((was = playing), pause()), closed: () => was && open && play() };
  row.append(c.cast ? castLink(c.cast, face, look) : face, body);
  if (c.world) {
    const likes = el("span", "watch-comment-likes");
    likes.append(icon("heart"), el("small", "", compact(c.likes)));
    row.append(likes);
  } else if (!c.mine) {
    const flag = el("button", "watch-report");
    flag.type = "button";
    flag.setAttribute("aria-label", t("watch.report"));
    flag.title = t("watch.report");
    flag.append(icon("report"));
    flag.addEventListener("click", async () => {
      flag.disabled = true;
      try {
        renderComments((await api("/api/shows/report", { show: showId, id: c.id })).comments, showId);
        toast(t("watch.reported"));
        refresh();
      } catch {
        flag.disabled = false;
      }
    });
    row.append(flag);
  }
  return row;
}

function renderComments(comments, showId) {
  $("watch-sheet-title").textContent = t("watch.comments.title", { n: comments.length });
  const list = $("watch-comments");
  list.replaceChildren(...comments.map((c) => commentRow(c, showId)));
  if (host.guest() && !comments.some((c) => c.mine)) list.append(el("li", "watch-comment-note", t("watch.guestNote")));
}

async function openSheet() {
  const id = episode().id;
  clearTimeout(nextTimer);
  $("watch-sheet").hidden = false;
  try {
    const data = await api(`/api/shows/comments?show=${encodeURIComponent(id)}`);
    if (open && episode().id === id) renderComments(data.comments, id);
  } catch {
    $("watch-comments").replaceChildren(el("li", "watch-comment-note", t("error.network")));
  }
}

function closeSheet() {
  $("watch-sheet").hidden = true;
}

function toast(text) {
  const node = $("watch-toast");
  clearTimeout(toastTimer);
  node.textContent = text;
  node.hidden = false;
  toastTimer = setTimeout(() => (node.hidden = true), 2200);
}

async function share() {
  const e = episode();
  const url = `${location.origin}/?show=${e.id}`;
  try {
    if (navigator.share) await navigator.share({ title: local(e.title), url });
    else {
      await navigator.clipboard.writeText(url);
      toast(t("watch.copied"));
    }
  } catch {
    /* the player closed the share sheet */
  }
}

function setMuted(on) {
  muted = on;
  if (level) level.gain.value = muted ? 0 : 0.9;
  renderInfo();
}

// ------------------------------------------------------------------ opening and closing

/** Open the phone on an episode (the first one the pet has not seen yet, when none is asked for). */
export function openWatch(id = null, { autoplay = true } = {}) {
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
  setMuted(!soundOn());
  $("watch-dialog").showModal();
  view ??= new CharacterView($("watch-char"));
  view.setForm(host.form());
  view.setMood("curious");
  $("watch-bubble").hidden = true;
  closeSheet();
  // New episodes not watched yet come first, newest on top (an episode asked for by a link still comes before them).
  const fresh = (e) => !seen[e] && e !== id && isRecent(episodeOf(e).released, Date.now());
  const shuffled = playlist(seen, { first: id });
  order = id && shuffled[0] === id ? [id, ...newFirst(shuffled.slice(1), fresh, (e) => episodeOf(e).released)] : newFirst(shuffled, fresh, (e) => episodeOf(e).released);
  load(0, { autoplay });
  refresh();
  cancelAnimationFrame(frameId);
  frameId = requestAnimationFrame(frame);
}

function close() {
  if (!open) return;
  open = false;
  token += 1;
  cancelAnimationFrame(frameId);
  clearTimeout(nextTimer);
  clearTimeout(bubbleTimer);
  stopSound();
  playing = false;
  audio?.suspend().catch(() => {});
  if ($("watch-dialog").open) $("watch-dialog").close();
}

export function initWatch(options) {
  host = options;
  const dialog = $("watch-dialog");
  const screen = $("watch-screen");
  dialog.addEventListener("close", close);
  $("watch-close").addEventListener("click", close);
  $("watch-like").addEventListener("click", toggleLike);
  $("watch-comment").addEventListener("click", () => ($("watch-sheet").hidden ? openSheet() : closeSheet()));
  $("watch-sheet-close").addEventListener("click", closeSheet);
  $("watch-share").addEventListener("click", share);
  $("watch-sound").addEventListener("click", () => setMuted(!muted));

  // A tap plays or pauses; a swipe up or down changes the episode.
  let down = null;
  screen.addEventListener("pointerdown", (e) => {
    down = e.target.closest("button, .watch-sheet") ? null : { x: e.clientX, y: e.clientY };
  });
  screen.addEventListener("pointerup", (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    const dy = e.clientY - down.y;
    down = null;
    if (Math.abs(dy) > 44 && Math.abs(dy) > Math.abs(dx)) return go(dy < 0 ? 1 : -1);
    if (Math.abs(dx) > 12 || Math.abs(dy) > 12) return;
    if (!$("watch-sheet").hidden) return closeSheet();
    if (playing) pause();
    else play();
  });
  screen.addEventListener("pointercancel", () => (down = null));
  screen.addEventListener("wheel", (e) => {
    if (e.target.closest(".watch-sheet") || Math.abs(e.deltaY) < 24 || performance.now() - wheelAt < 700) return;
    wheelAt = performance.now();
    go(e.deltaY > 0 ? 1 : -1);
  }, { passive: true });
  dialog.addEventListener("keydown", (e) => {
    if (e.target.closest("button") && (e.key === " " || e.key === "Enter")) return;
    if (e.key === "ArrowDown") go(1);
    else if (e.key === "ArrowUp") go(-1);
    else if (e.key === " ") playing ? pause() : play();
    else return;
    e.preventDefault();
  });
  addEventListener("resize", () => open && fit());
  document.addEventListener("visibilitychange", () => document.hidden && open && pause());
}
