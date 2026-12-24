// Main client controller: state sync, rendering, interactions, dialogs, cutscene, Google login.
import { api, ApiError } from "./api.js";
import { t, pick, local, lang, setLang, onLangChange, applyStatic } from "./i18n.js";
import { CharacterView, setLayout, formImage } from "./character.js";
import { wait, el, replay, confetti, countUp } from "./fx.js";
import { watchIcons, icon, GAME_ICONS } from "./icons.js";
import { startAcchimuite } from "./games/acchimuite.js";
import { startStarcatch } from "./games/starcatch.js";
import { startWatch2048 } from "./games/watch2048.js";
import { startNekojarashi } from "./games/nekojarashi.js";
import { startMochifight } from "./games/mochifight.js";
import { startMochirace } from "./games/mochirace.js";
import { startMochibaseball } from "./games/mochibaseball.js";
import { startMochibottle } from "./games/mochibottle.js";
import { startMochirail } from "./games/mochirail.js";
import { startShiwayose, GOOD_ENDINGS } from "./games/shiwayose.js";
import { initWatch, openWatch } from "./watch.js";
import { initStudy, openStudy, closeStudy } from "./study.js";
import { initSns, openSns } from "./sns.js";
import { initEveryone, openEveryone } from "./everyone.js";
import { initPlans, openPlans, closePlans, wordPlanTimes, timeText } from "./plans.js";
import { initInvite, renderInvite, planKept, acceptInvite } from "./invite.js";
import { initShop, openShop, closeShop, renderShopHome, renderThings } from "./shop.js";
import { initMap, openMap, renderMapHome, snapshot } from "./map.js";
import { byNewest, GAME_RELEASED } from "./news.js";
import { compact } from "./shows/feed.js";
import { play, speak, hush, music, voicePitch, unlockSound, soundOn, setSound } from "./sound.js";
import { setPushKey, pushStatus, enablePush, disablePush, syncPush, needsHomeScreen } from "./push.js";
import { createCoach } from "./coach.js";
import { initInstall, canInstall, install, onInstallChange } from "./install.js";

const $ = (id) => document.getElementById(id);

// ------------------------------------------------------------------ app state

let state = null; // PublicState
let fetchedAt = 0;
let lastPetId = null;
let lastAsleep = null;
let busy = false;
let resetMode = false;
let nameTouched = false;
let lastInteraction = 0;
let pollTimer = null;
let authConfig = { enabled: false };
let user = null;
let cutscenePlaying = false;
const cutsceneQueue = [];
let shownForm = null; // the form on screen: the old one until its evolution has been watched
let tapIndex = -1;
let samplesLoaded = false;
let samples = [];
// The kinds of sample photo, in the order they are offered (scripts/generate-samples.mjs draws each in its own way).
const SAMPLE_KINDS = ["real", "animal", "anime", "object", "unique"];
let sampleKind = SAMPLE_KINDS[0];
let feedPhoto = null;
let selectedSample = null;
let pendingStageReaction = null;
let gameAbort = null;
let currentGame = null;
let journalTab = "diary";
let memoryFilter = "all"; // which memories the Memories tab lists: "all", "photos" or a kind of activity ("games", "videos", "study")
let wantedShow = new URLSearchParams(location.search).get("show"); // a shared link to an episode of Mochi TV
let wantedTest = new URLSearchParams(location.search).get("test"); // a shared link straight to a Study exam
let journalData = null;

const petView = new CharacterView($("character-view"));
const welcomeView = new CharacterView($("welcome-character"));

// ------------------------------------------------------------------ motion preference

/** Follows the device's "reduce motion" setting; there is no in-game switch. */
function initMotion() {
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.dataset.motion = reduce ? "reduce" : "full";
}

const reducedMotion = () => document.documentElement.dataset.motion === "reduce";

// ------------------------------------------------------------------ time helpers (the pet's time zone)

const gameNow = () => (state ? state.gameNow + (performance.now() - fetchedAt) * state.clock.speed : Date.now());
const zoned = (ms) => new Date(ms + (state?.clock?.tzOffsetMin ?? -new Date(ms).getTimezoneOffset()) * 60_000);
const pad2 = (n) => String(n).padStart(2, "0");
const hourOf = (ms) => zoned(ms).getUTCHours() + zoned(ms).getUTCMinutes() / 60;
const fmtTime = (ms) => {
  const d = zoned(ms);
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
};
const fmtShortDate = (ms) => {
  const d = zoned(ms);
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
};
function fmtDayKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  if (lang() === "en") return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  return `${m}月${d}日`;
}

// ------------------------------------------------------------------ toast, bubble, fx

let toastTimer = null;
function toast(text) {
  const node = $("toast");
  node.textContent = text;
  node.hidden = false;
  replay(node, "toast");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (node.hidden = true), 3600);
}

let bubbleTimer = null;
let typeTimer = null;
let bubbleTag = null; // whose line is in the bubble: "coach" for the guide's, "pet" for everything else
const TYPE_MS = 38; // per letter; the voice keeps the same time

function hideBubble() {
  clearTimeout(bubbleTimer);
  clearInterval(typeTimer);
  hush();
  bubbleTag = null;
  $("bubble").hidden = true;
  $("bubble").classList.remove("thinking");
}

/** The pet's own voice: higher while it is young, and a little different for every form. */
const petPitch = () => voicePitch({ stage: state?.pet?.stage, id: state?.form?.id });

/** Types a line into a speech bubble, in the pet's voice. */
function typeLine(bubble, p, text, typing) {
  clearTimeout(bubbleTimer);
  clearInterval(typeTimer);
  bubble.classList.remove("thinking");
  const wasHidden = bubble.hidden;
  bubble.hidden = false;
  if (typing || wasHidden) replay(bubble, "bubble");
  const chars = [...text];
  hush();
  if (typing && !reducedMotion()) {
    let i = 0;
    p.textContent = "";
    speak(text, { pitch: petPitch(), step: TYPE_MS / 1000 });
    typeTimer = setInterval(() => {
      i += 1;
      p.textContent = chars.slice(0, i).join("");
      if (i >= chars.length) clearInterval(typeTimer);
    }, TYPE_MS);
  } else {
    p.textContent = text;
    // With motion reduced the line appears at once, so the pet only says its first few syllables.
    if (typing) speak(text, { pitch: petPitch(), max: 0.9 });
  }
  return chars.length;
}

function say(text, { ms = 5200, typing = true, tag = "pet" } = {}) {
  const length = typeLine($("bubble"), $("bubble-text"), text, typing);
  bubbleTag = tag;
  $("speech-live").textContent = `${state?.pet?.name ?? ""}: ${text}`;
  if (Number.isFinite(ms)) bubbleTimer = setTimeout(hideBubble, ms + 45 * length);
}

function thinking() {
  clearTimeout(bubbleTimer);
  clearInterval(typeTimer);
  hush();
  bubbleTag = "pet";
  const bubble = $("bubble");
  $("bubble-text").textContent = "";
  bubble.hidden = false;
  bubble.classList.add("thinking");
}

function headPoint() {
  const stage = $("stage").getBoundingClientRect();
  const box = $("character").getBoundingClientRect();
  return {
    x: ((box.left + box.width * 0.5 - stage.left) / stage.width) * 100,
    y: ((box.top + box.height * 0.32 - stage.top) / stage.height) * 100,
  };
}

function burst(symbols, { count = 3 } = {}) {
  const layer = $("fx-layer");
  const { x, y } = headPoint();
  for (let i = 0; i < count; i++) {
    const node = el("span", "fx", symbols[i % symbols.length]);
    node.style.left = `${x + (Math.random() * 36 - 18)}%`;
    node.style.top = `${y + (Math.random() * 16 - 8)}%`;
    node.style.animationDelay = `${i * 90}ms`;
    layer.append(node);
    setTimeout(() => node.remove(), 1500 + i * 90);
  }
}

function floatDelta(kind, n) {
  if (!n) return;
  const layer = $("fx-layer");
  const { x, y } = headPoint();
  const node = el("span", "fx delta", t(`delta.${kind}`, { n: n > 0 ? `+${n}` : n }));
  node.style.left = `${x}%`;
  node.style.top = `${y - 6}%`;
  layer.append(node);
  setTimeout(() => node.remove(), 1500);
}

const MOTIONS = ["hop", "chew", "shake", "wiggle", "bounce"];
let motionTimer = null;
function motion(name, ms = 650) {
  const node = $("character-motion");
  clearTimeout(motionTimer);
  node.classList.remove(...MOTIONS);
  if (!name) return;
  void node.offsetWidth;
  node.classList.add(name);
  if (Number.isFinite(ms)) motionTimer = setTimeout(() => node.classList.remove(name), ms);
}

const FACE_FX = {
  happy: ["hop", ["💗", "💕"]],
  excited: ["hop", ["✨", "🌟"]],
  playing: ["bounce", ["🎵", "🎶"]],
  proud: ["bounce", ["✨"]],
  embarrassed: ["wiggle", ["💦", "💗"]],
  neutral: ["hop", ["✨"]],
  hungry: ["wiggle", ["🍙"]],
  surprised: ["shake", ["❗"]],
  curious: ["wiggle", ["❓"]],
  calm: ["hop", ["🌸"]],
  angry: ["shake", ["💢"]],
  sad: ["wiggle", ["💧"]],
  sleepy: ["wiggle", ["💤"]],
};
const faceFx = (face) => FACE_FX[face] ?? ["hop", ["💗", "💕"]];

// ------------------------------------------------------------------ boot + login

async function boot() {
  initInstall(); // first: the browser's offer to install can come at any moment
  watchIcons();
  applyStatic();
  initMotion();
  try {
    setLayout(await (await fetch("/assets/character-layout.json")).json());
  } catch {
    setLayout(null);
  }
  bindUi();
  try {
    const config = await api("/api/config");
    authConfig = config.auth ?? { enabled: false };
    user = config.user;
    setPushKey(config.push?.key);
  } catch (error) {
    showWelcome(error.message);
    return;
  }
  if (authConfig.enabled && !user) {
    // No account needed to start: the pet introduces itself, and signing in comes later, to keep it.
    if (authConfig.guest) showWelcome();
    else showLogin();
    warmLogin();
    return;
  }
  await startGame();
}

/** The session is gone (or was never there). */
function onAuthLost(message) {
  user = null;
  clearTimeout(pollTimer);
  if (!authConfig.enabled) return showWelcome(message);
  if (!authConfig.guest) return showLogin(message);
  state = null;
  lastPetId = null;
  resetMode = false;
  storyStep = null;
  showWelcome(message);
}

async function startGame() {
  hideLogin();
  try {
    apply(await api("/api/state"));
  } catch (error) {
    if (error.code === "auth") return onAuthLost();
    showWelcome(error.message);
  }
  schedulePoll();
  if (state?.pet) syncPush();
  if (state?.pet && location.hash === "#plans") {
    history.replaceState(null, "", location.pathname); // a tapped reminder brought the player here
    openPlans();
  }
  warmLogin();
  setTimeout(() => askSave({ gentle: true }), 6000);
  const warm = () => state?.form && CharacterView.warm(state.form, ["happy", "hungry", "sleepy", "in-bed", "excited", "surprised"]);
  if ("requestIdleCallback" in window) requestIdleCallback(warm);
  else setTimeout(warm, 1500);
}

let loginSection = null;
function showLogin(message) {
  $("home").hidden = true;
  $("welcome").hidden = true;
  setTopButtons(false);
  clearTimeout(pollTimer);
  if (!loginSection) {
    loginSection = el("section", "welcome");
    const card = el("div", "welcome-card");
    const hero = el("div", "welcome-hero");
    const heroChar = el("div");
    hero.append(heroChar);
    const view = new CharacterView(heroChar);
    view.setForm({ id: 0, kind: "original" });
    view.setMood("happy");
    const title = el("h1");
    title.dataset.i18n = "app.title";
    const tagline = el("p", "tagline");
    tagline.dataset.i18n = "app.tagline";
    const lead = el("p", "lead");
    lead.dataset.i18n = "login.lead";
    const form = el("div", "welcome-form");
    const button = el("button", "primary-btn");
    button.type = "button";
    button.id = "login-btn";
    button.dataset.i18n = "login.button";
    const error = el("p", "error");
    error.id = "login-error";
    error.setAttribute("role", "alert");
    error.hidden = true;
    form.append(button, error);
    card.append(hero, title, tagline, lead, form);
    loginSection.append(card);
    $("welcome").after(loginSection);
    button.addEventListener("click", doLogin);
    applyStatic(loginSection);
  }
  loginSection.hidden = false;
  const error = $("login-error");
  error.hidden = !message;
  error.textContent = message ?? "";
}

function hideLogin() {
  if (loginSection) loginSection.hidden = true;
}

/**
 * Gets Google sign-in ready ahead of the tap that needs it: browsers only let a tap open the sign-in window
 * if nothing slow (such as loading the sign-in code) happens in between.
 */
function warmLogin() {
  if (!authConfig.enabled || (user && !user.guest)) return;
  const load = () => import("./login.js").then((m) => m.preloadFirebase(authConfig)).catch(() => {});
  if ("requestIdleCallback" in window) requestIdleCallback(load);
  else setTimeout(load, 2000);
}

/** Opens Google's sign-in window. Null when the player closed it. */
async function googleToken() {
  const { signInWithGoogle } = await import("./login.js").catch(() => {
    throw new ApiError("network", t("login.unavailable"));
  });
  try {
    return await signInWithGoogle(authConfig);
  } catch (e) {
    if (e?.code === "auth/popup-closed-by-user" || e?.code === "auth/cancelled-popup-request") return null;
    throw new ApiError("login", t(e?.code === "login/unavailable" ? "login.unavailable" : "login.failed"));
  }
}

/** Signing in from the login screen, or as a returning player from the pet's opening scene. */
async function doLogin(event) {
  const button = event?.currentTarget ?? $("login-btn");
  const label = button.dataset.i18n;
  const error = button.id === "login-btn" ? $("login-error") : $("welcome-providers");
  const showError = (text) => {
    error.textContent = text ?? "";
    if (error.id === "login-error") error.hidden = !text;
  };
  button.disabled = true;
  button.textContent = t("login.busy");
  showError("");
  try {
    const idToken = await googleToken();
    if (!idToken) return;
    const result = await api("/api/session", { idToken });
    user = result.user;
    storyStep = null;
    await startGame();
  } catch (e) {
    showError(e?.message || t("login.failed"));
  } finally {
    button.disabled = false;
    button.textContent = t(label);
  }
}

/**
 * A guest keeps their pet by signing in with Google. "saved": the pet now belongs to the account;
 * "switched": the account's own pet was kept instead (the page reloads); "cancelled": nothing changed.
 */
async function saveWithGoogle() {
  let result;
  try {
    const idToken = await googleToken();
    if (!idToken) return "cancelled";
    try {
      result = await api("/api/session", { idToken });
    } catch (e) {
      if (e.code !== "saveConflict" || !e.data?.guest || !e.data?.account) throw e;
      const keep = await askWhichToKeep(e.data);
      if (!keep) return "cancelled";
      result = await api("/api/session", { idToken, keep });
    }
  } catch (e) {
    toast(e?.message || t("login.failed"));
    return "cancelled";
  }
  user = result.user;
  if (result.kept === "account") {
    location.reload();
    return "switched";
  }
  play("diary");
  toast(t("account.saved"));
  if ($("settings-dialog").open) renderSettings();
  return "saved";
}

/** The account already has a pet: only one can stay. Resolves to "guest", "account" or null (keep both, don't sign in). */
function askWhichToKeep({ guest, account }) {
  return new Promise((resolve) => {
    const dialog = el("dialog", "sheet");
    let answer = null;
    const done = (value) => {
      answer = value;
      dialog.close();
    };
    const option = (which, save, other) => {
      const card = el("div", "conflict-card");
      const info = el("div");
      info.append(
        el("small", "", t(`conflict.${which}`)),
        el("strong", "", save.name),
        el("span", "", t("conflict.info", { form: local(save.form), day: save.day, photos: save.photos })),
      );
      const keep = el("button", "primary-btn", t("conflict.keep"));
      keep.type = "button";
      keep.addEventListener("click", () => {
        if (confirm(t(`conflict.confirm.${which}`, { keep: save.name, lose: other.name }))) done(which);
      });
      card.append(info, keep);
      return card;
    };
    const cancel = el("button", "ghost-btn wide", t("conflict.cancel"));
    cancel.type = "button";
    cancel.addEventListener("click", () => done(null));
    dialog.addEventListener("close", () => {
      dialog.remove();
      resolve(answer);
    });
    dialog.append(
      el("h2", "", t("conflict.title")),
      el("p", "", t("conflict.lead")),
      option("guest", guest, account),
      option("account", account, guest),
      cancel,
    );
    document.body.append(dialog);
    dialog.showModal();
  });
}

async function doLogout() {
  try {
    await api("/api/logout", {});
  } catch {
    /* ignore */
  }
  try {
    const { signOutGoogle } = await import("./login.js");
    await signOutGoogle(authConfig);
  } catch {
    /* ignore */
  }
  location.reload();
}

// ------------------------------------------------------------------ apply / render

function setTopButtons(visible) {
  $("help-btn").hidden = !visible;
  $("settings-btn").hidden = !visible;
  $("turbo-btn").hidden = !visible || !state?.providers?.turbo;
}

function apply(data) {
  state = data;
  fetchedAt = performance.now();
  if (!data.pet || resetMode) {
    showWelcome();
    return;
  }
  $("welcome").hidden = true;
  $("home").hidden = false;
  setTopButtons(true);
  const samePet = lastPetId === data.pet.id;
  if (!samePet) {
    cutsceneQueue.length = 0;
    shownForm = null;
  }
  if (samePet && lastAsleep !== null && lastAsleep !== data.pet.asleep) {
    petView.clearReaction();
    motion(null);
    removeMemoryCard();
    play(data.pet.asleep ? "night" : "morning");
    say(data.pet.asleep ? t("sleep.night") : t("sleep.morning", { n: data.pet.age }), { ms: 3200 });
  }
  lastPetId = data.pet.id;
  lastAsleep = data.pet.asleep;
  queueMicrotask(followShowLink);
  queueMicrotask(followTestLink);
  storyStep = null;
  // News first: an evolution that is about to be shown keeps the old form on screen until then.
  handleEvents(data.events ?? []);
  render();
  playCutscenes();
  coach.sync();
}

function showWelcome(errorText) {
  $("home").hidden = true;
  $("welcome").hidden = false;
  hideLogin();
  setTopButtons(false);
  coach.sync();
  // A first pet introduces itself; starting over is a plain form.
  const story = !resetMode;
  $("welcome").classList.toggle("story", story);
  $("welcome-cancel").hidden = !resetMode;
  $("welcome-login").hidden = !(story && authConfig.enabled && (!user || user.guest));
  welcomeView.setForm({ id: 0, kind: "original" });
  if (!nameTouched) $("welcome-name").value = t("welcome.defaultName");
  renderWelcomeText(errorText);
  if (!story) {
    storyStep = null;
    clearTimeout(storyTimer);
    $("story-bubble").hidden = true;
    $("story-hint").hidden = true;
    $("welcome-form").hidden = false;
    $("story-stage").classList.remove("asleep");
    welcomeView.setMood("excited");
  } else if (storyStep === null) {
    startStory();
  }
}

function renderWelcomeText(errorText) {
  const rules = state?.rules ?? { sleepHour: 22, wakeHour: 7 };
  const story = $("welcome").classList.contains("story");
  $("welcome-diary").textContent = t("welcome.how.diary", { sleep: rules.sleepHour, wake: rules.wakeHour });
  $("welcome-form").querySelector("label").textContent = t(story ? "story.nameLabel" : "welcome.name");
  $("welcome-form").querySelector("[type=submit]").textContent = t(story ? "story.start" : "welcome.start");
  if (errorText !== undefined) $("welcome-providers").textContent = errorText ?? "";
}

// ------------------------------------------------------------------ the opening scene
// Before there is a pet: it is asleep, the player wakes it with a tap, and it asks for a name.

const STORY_LINES = [
  ["surprised", "story.wake1"],
  ["happy", "story.wake2"],
  ["excited", "story.ask"],
];
let storyStep = null; // null | "sleep" | 0..n (a line) | "name"
let storyTimer = null;

function storySay(text, typing = true) {
  typeLine($("story-bubble"), $("story-text"), text, typing);
}

function startStory() {
  clearTimeout(storyTimer);
  storyStep = "sleep";
  $("welcome-form").hidden = true;
  $("story-stage").classList.add("asleep");
  welcomeView.setMood("sleepy");
  storySay(t("story.zzz"), false);
  $("story-hint").hidden = false;
  $("story-hint").textContent = t("story.wakeHint");
}

function storyLine(i, typing = true) {
  clearTimeout(storyTimer);
  storyStep = i;
  const [mood, key] = STORY_LINES[i];
  welcomeView.setMood(mood);
  const text = t(key);
  storySay(text, typing);
  const last = i === STORY_LINES.length - 1;
  $("story-hint").hidden = last;
  $("story-hint").textContent = t("story.tapHint");
  if (last) return storyName();
  storyTimer = setTimeout(() => storyLine(i + 1), 1900 + 75 * [...text].length);
}

function storyName() {
  storyStep = "name";
  $("story-hint").hidden = true;
  $("welcome-form").hidden = false;
  const input = $("welcome-name");
  input.focus({ preventScroll: true });
  input.select?.();
}

function onStoryTap() {
  if ($("welcome").hidden) return;
  const hero = $("story-char");
  replay(hero, "tapped");
  if (!$("welcome").classList.contains("story") || storyStep === "name") {
    play("pat");
    welcomeView.react("happy", 1600);
    return;
  }
  if (storyStep === "sleep") {
    $("story-stage").classList.remove("asleep");
    play("hello");
    return storyLine(0);
  }
  if (typeof storyStep === "number" && storyStep < STORY_LINES.length - 1) {
    play("pat");
    storyLine(storyStep + 1);
  }
}

function relangStory() {
  if ($("welcome").hidden || !$("welcome").classList.contains("story")) return;
  if (storyStep === "sleep") {
    storySay(t("story.zzz"), false);
    $("story-hint").textContent = t("story.wakeHint");
  } else if (typeof storyStep === "number") {
    storyLine(storyStep, false);
  } else if (storyStep === "name") {
    storySay(t(STORY_LINES.at(-1)[1]), false);
  }
}

function timeOfDay(hour) {
  if (hour >= 5 && hour < 7) return "dawn";
  if (hour >= 7 && hour < 16) return "day";
  if (hour >= 16 && hour < 19) return "evening";
  if (hour >= 19 && hour < 21) return "dusk";
  return "night";
}

function renderClock() {
  if (!state?.pet) return;
  const now = gameNow();
  const hour = hourOf(now);
  const h = Math.floor(hour);
  // Only touch the icon when it changes: rewriting it makes icons.js redraw it, which shows as a blink.
  const icon = h >= 16 && h < 19 ? "🌇" : h >= 6 && h < 18 ? "☀️" : "🌙";
  const iconEl = $("clock-icon");
  if (iconEl.dataset.icon !== icon) {
    iconEl.dataset.icon = icon;
    iconEl.textContent = icon;
  }
  $("clock-time").textContent = fmtTime(now);
  const stage = $("stage");
  stage.dataset.time = timeOfDay(hour);
}

/**
 * The pet's room (redrawn at every evolution) is the wallpaper of the home screen, the pet standing on its floor,
 * and the backdrop of the mini-games. Below the picture the floor goes on in its own colour (--floor), taken
 * from the bottom of the picture, so a redrawn room of any colour reaches the bottom of the screen.
 */
let roomSrc = null;
function setRoom(form) {
  const src = form?.room?.image ?? "/assets/room.svg";
  if (src === roomSrc) return;
  roomSrc = src;
  const root = document.documentElement.style;
  root.setProperty("--room", `url("${src}")`);
  if (src.endsWith(".svg")) return root.setProperty("--floor", "#f4cfa6");
  const img = new Image();
  img.addEventListener("load", () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 32;
      canvas.height = 4;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, img.naturalHeight * 0.96, img.naturalWidth, img.naturalHeight * 0.04, 0, 0, 32, 4);
      const px = ctx.getImageData(0, 0, 32, 4).data;
      const sum = [0, 0, 0];
      for (let i = 0; i < px.length; i += 4) for (let c = 0; c < 3; c += 1) sum[c] += px[i + c];
      const n = px.length / 4;
      if (roomSrc === src) root.setProperty("--floor", `rgb(${sum.map((v) => Math.round(v / n)).join(",")})`);
    } catch {
      /* keep the last floor colour */
    }
  });
  img.src = src;
}

function untilText(ms) {
  const minutes = Math.max(0, Math.ceil(ms / 60_000));
  return t("time.until", { h: Math.floor(minutes / 60), m: minutes % 60 });
}

/** The home screen with nothing over it and nothing going on: the pet may speak up or show its ticket. */
const roomIsBare = () =>
  !$("home").hidden && !busy && !cutscenePlaying && !document.querySelector("dialog[open]") && !$("home").classList.contains("talking");
const homeIsBare = () => roomIsBare() && !coach.running();
/** The guide's last step is the pet's first outing: there the map is the guide's own, not something that waits. */
const outingStep = () => coach.step() === "outing";

/** The icon that answers each of the pet's wishes (server/wish.mjs). A pat has none: that is the pet itself. */
const WISH_ICONS = { photo: "feed-btn", play: "play-btn", watch: "watch-btn", study: "study-btn", talk: "talk-btn", box: "shop-btn" };

/** The number each app's icon wears, as on a phone: what is waiting there (server/badges.mjs). Nothing at 0. */
const BADGE_APPS = ["feed", "play", "watch", "study", "diary", "plans", "shop", "sns"];
function renderBadges() {
  const guiding = guideOn(); // one thing at a time: the numbers wait until the pet has finished asking
  for (const app of BADGE_APPS) {
    const n = state.badges?.[app] ?? 0;
    const mark = $(`badge-${app}`);
    mark.textContent = n > 99 ? "99+" : String(n);
    mark.hidden = guiding || n <= 0;
  }
}

/** The first minutes' guide is still going (by the save, so it is true before the coach has caught up). */
const guideOn = () => Boolean(state?.intro && !state.intro.done);

/** The apps the guide leaves out, by the name the server knows them by (server/sim.mjs FIRSTS) and their icon. */
const LATER_APPS = { map: "map-btn", watch: "watch-btn", study: "study-btn", shop: "shop-btn", plans: "plans-btn", sns: "sns-btn", everyone: "everyone-btn" };

/**
 * During the guide those apps wait ("later"); after it, one the player has never opened wears a NEW mark.
 */
function renderFirsts() {
  const guiding = guideOn();
  const fresh = state.firsts ?? [];
  for (const [app, id] of Object.entries(LATER_APPS)) {
    $(id).classList.toggle("later", guiding && !(app === "map" && outingStep()));
    $(id).classList.toggle("is-new", !guiding && fresh.includes(app));
  }
}

/** A tap on an app that waits during the guide: the pet says so, then goes back to what it was asking for. */
function notYet(app) {
  if (!coach.running() || (app === "map" && outingStep())) return false;
  say(t("coach.later"), { ms: 2400 });
  petView.react("happy", 1400);
  return true;
}

/** The player has met one of the server's FIRSTS (opened an app for the first time, heard about はなまる). */
function meet(what) {
  if (!(state?.firsts ?? []).includes(what)) return;
  state.firsts = state.firsts.filter((one) => one !== what);
  renderFirsts();
  api("/api/met", { what }).catch(() => {});
}

const APP_SPOKEN_KEY = "charatchi.appSpoken";
let appSpoken = false; // the pet has spoken of an app on this visit
let guidedHere = false; // the guide ran on this visit: its last line was enough for today
let walletSeen = null; // はなまる as last seen, to notice the first one earned
let walletRose = false;
/**
 * After the guide the pet brings up what it left out, a little at a time, on the bare home screen:
 * the first はなまる earned since (what it is, what it is for), and on each visit one app never opened.
 */
function speakOfFirsts() {
  const fresh = state.firsts ?? [];
  const wallet = state.shop?.hanamaru ?? null;
  if (walletSeen !== null && wallet !== null && wallet > walletSeen) walletRose = true;
  walletSeen = wallet;
  if (guideOn()) return void (guidedHere = true);
  // Not while it is out, nor before it has walked back in and told of its outing (map.js): then the room is its own.
  if (!fresh.length || state.pet.asleep || state.pet.away || state.map?.back || state.plans?.invitation || !homeIsBare() || !$("bubble").hidden) return;
  if (walletRose && fresh.includes("hanamaru")) {
    walletRose = false;
    say(t("first.hanamaru"), { ms: 7000 });
    petView.react("excited", 3000);
    replay($("home-hanamaru"), "bump");
    meet("hanamaru");
    return;
  }
  const app = fresh.find((one) => LATER_APPS[one]);
  if (!app || appSpoken || guidedHere || performance.now() < 9000 || localStorage.getItem(APP_SPOKEN_KEY) === todayKey()) return;
  appSpoken = true;
  localStorage.setItem(APP_SPOKEN_KEY, todayKey());
  say(t(`first.${app}`), { ms: 6500 });
  petView.react("curious", 3000);
  replay($(LATER_APPS[app]), "attention-once");
}

/** カレンダー on the home screen: the icon shows today's date. */
function renderPlans() {
  const dayNum = Number(new Date(gameNow() + state.clock.tzOffsetMin * 60_000).toISOString().slice(8, 10));
  $("plans-daynum").textContent = String(dayNum);
}

const COUNTDOWN_KEY = "charatchi.countdown";
const todayKey = () => new Date(gameNow() + state.clock.tzOffsetMin * 60_000).toISOString().slice(0, 10);
let planSpoken = 0; // when the pet last said something about the calendar by itself (real time)
/**
 * On the bare home screen the pet speaks of the calendar by itself: once a day what today holds, and later how a
 * plan that is over went (the talk icon hops: the answer is an ordinary chat). The server is told, so neither repeats.
 */
function speakOfPlans() {
  const plans = state.plans;
  if (!plans || state.pet.asleep || state.pet.away || plans.invitation || !homeIsBare() || Date.now() - planSpoken < 20_000) return;
  if (plans.greet) {
    planSpoken = Date.now();
    const { count, title } = plans.greet;
    say(t(count > 1 ? "plans.greet.many" : "plans.greet.one", { n: count, title: local(title) }), { ms: 6500 });
    petView.react("excited", 3000);
    api("/api/plans/seen", { greet: true }).then((result) => apply(result.state)).catch(() => {});
  } else if (plans.next && $("bubble").hidden && localStorage.getItem(COUNTDOWN_KEY) !== todayKey()) {
    // Something of the player's is a few days away: the pet counts the days, once a day.
    planSpoken = Date.now();
    localStorage.setItem(COUNTDOWN_KEY, todayKey());
    say(t("plans.countdown", { title: local(plans.next.title), n: plans.next.inDays }), { ms: 6000 });
  } else if (plans.ask && $("bubble").hidden) { // it does not talk over what it is already saying
    planSpoken = Date.now();
    say(pick("plans.ask", { title: local(plans.ask.title) }), { ms: 8000 });
    petView.react("curious", 3000);
    replay($("talk-btn"), "attention-once");
    api("/api/plans/seen", { ask: plans.ask.id }).then((result) => apply(result.state)).catch(() => {});
  }
}

let planChecked = null; // the game time up to which reminders have been looked at
/** A reminder that comes due while the page is open: the pet says it here (nothing is pushed to a page on screen). */
function remindPlans() {
  const now = gameNow();
  const since = planChecked ?? now;
  planChecked = now;
  if (state.pet.asleep || state.pet.away) return;
  const due = (state.plans?.today ?? []).find((p) => p.remindAt != null && p.remindAt > since && p.remindAt <= now);
  if (!due) return;
  // A plan of the pet's own that it does by itself, or its cheer, is said in its own words.
  say(due.owner === "pet" ? local(due.now) : t(due.remind === "before30" ? "plans.soon.before" : "plans.soon.at", { title: local(due.title) }), { ms: 8000 });
  petView.react("excited", 3000);
  replay($("plans-btn"), "attention-once");
}

function renderMeter(id, value) {
  const meter = $(id);
  const hearts = meter.querySelector(".hearts");
  const filled = Math.ceil(value / 25);
  hearts.replaceChildren(...[0, 1, 2, 3].map((i) => (i < filled ? el("span", "", "♥") : el("span", "off", "♡"))));
  const bar = meter.querySelector(".meter-bar");
  const label = t("stat.happiness");
  bar.setAttribute("aria-valuenow", String(value));
  bar.setAttribute("aria-label", `${label} ${value}/100`);
  meter.querySelector(".meter-fill").style.width = `${value}%`;
  meter.classList.toggle("low", value < state.rules.low);
}

let evolveHintUntil = 0; // the pill says "it will evolve tonight" for a little while after a photo is eaten
let freshSeen = null;

/**
 * The small pill above the icons says the one thing worth knowing right now, or nothing: the diary being written
 * or the evolution being drawn, when a sleeping pet wakes, and, just after a photo, that it will evolve tonight.
 */
function renderHint() {
  const hint = $("stage-hint");
  const pet = state.pet;
  const jobs = state.jobs ?? [];
  const active = jobs.find((j) => j.status === "running" || j.status === "queued");
  const failed = jobs.find((j) => j.status === "failed");
  const fresh = state.today.fresh ?? state.today.counts.feeds; // photos that will count tonight
  if (freshSeen != null && fresh > freshSeen) evolveHintUntil = Date.now() + 20_000;
  freshSeen = fresh;
  const until = () => untilText(state.clock.nextChangeAt - gameNow());
  let text = "";
  if (active) text = t(active.step === "drawing" ? "hint.drawing" : active.kind === "first" ? "hint.first" : "hint.writing");
  else if (failed) text = t("hint.failed");
  else if (pet.asleep) text = t(pet.evolutionWaiting ? "hint.asleepEvolve" : "hint.asleep", { wake: state.rules.wakeHour, until: until() });
  else if (pet.away && state.map?.out) text = t("hint.away", { time: fmtTime(state.map.out.homeAt).split(" ")[1] });
  else if (pet.upLate) text = t("hint.upLate", { until: until() });
  else if (fresh > 0 && Date.now() < evolveHintUntil) text = t("hint.evolveTonight", { n: fresh, sleep: state.rules.sleepHour });
  hint.textContent = text;
  hint.hidden = !text;
}

function render() {
  if (!state?.pet) return;
  const pet = state.pet;
  if (!shownForm || !(cutsceneQueue.length || cutscenePlaying)) shownForm = state.form;
  const form = shownForm;
  $("pet-name").textContent = pet.name;
  $("form-name").textContent = `${local(form.name)} · ${t(`stage.${pet.stage}`)}`;
  $("character-label").textContent = `${pet.name} (${local(form.name)})`;
  $("day-label").textContent = t("day.label", { n: pet.age });
  renderClock();
  renderMeter("meter-happiness", pet.happiness);
  $("stage").classList.toggle("asleep", pet.asleep);
  petView.setForm(form);
  setRoom(form);
  petView.setMood(pet.mood);

  renderPlans();
  remindPlans();
  renderInvite();
  renderShopHome();
  renderMapHome();
  speakOfPlans();
  renderFirsts();
  speakOfFirsts();
  const feedBtn = $("feed-btn");
  const playBtn = $("play-btn");
  // What needs the pet is locked while it sleeps, and while it is out on the map (public/map.js).
  const gone = pet.asleep || pet.away;
  for (const btn of [$("talk-btn"), feedBtn, playBtn, $("watch-btn"), $("study-btn"), $("shop-btn"), $("sns-btn")]) {
    btn.classList.toggle("locked", gone);
    btn.disabled = gone;
  }
  if (gone) setTalking(false);
  // A pet whose ごきげん is low asks for one thing at a time (server/wish.mjs), and the icon for it hops.
  for (const [wish, id] of Object.entries(WISH_ICONS)) $(id).classList.toggle("attention", !gone && pet.wish === wish);
  // A game or an episode that came out in the last three days and has not been tried yet (public/news.js).
  renderBadges();

  const input = $("chat-input");
  input._i18nParams = { name: pet.name };
  input.disabled = gone || busy;
  $("chat-send").disabled = gone || busy;
  const placeholder = pet.asleep ? t("chat.asleep", { name: pet.name }) : pet.away ? t("chat.away", { name: pet.name }) : t("chat.placeholder", { name: pet.name });
  input.placeholder = placeholder;
  input.setAttribute("aria-label", placeholder);

  const turbo = $("turbo-btn");
  turbo.hidden = !state.providers.turbo;
  turbo.classList.toggle("on", state.clock.speed > 1);
  $("settings-btn").classList.toggle("on", state.clock.speed > 1); // the gear glows while time runs fast
  $("turbo-tag").hidden = state.clock.speed <= 1;
  $("turbo-tag").textContent = `×${state.clock.speed}`;

  renderHint();
  if (pet.asleep) {
    if ($("feed-dialog").open) $("feed-dialog").close();
    if ($("play-dialog").open) $("play-dialog").close();
    closeStudy();
    closePlans();
    closeShop();
  }
  if ($("turbo-dialog").open) renderTurbo();
  if ($("chat-dialog").open) renderChatLog();
}

// ------------------------------------------------------------------ polling + ticker

function schedulePoll(delay) {
  clearTimeout(pollTimer);
  let ms = delay;
  if (ms === undefined) {
    if (!state?.pet) ms = 20_000;
    else if (state.clock.speed > 1 || (state.jobs ?? []).some((j) => j.status !== "failed")) ms = 2000;
    else ms = 15_000;
  }
  pollTimer = setTimeout(poll, ms);
}

/** `quick`: just ask how things are now, even while a job is running (the pet's bedtime or morning has come). */
async function poll(quick = false) {
  if (authConfig.enabled && !user) return; // nobody to ask about yet
  if (document.hidden || busy || resetMode) return schedulePoll();
  // While a diary/evolution job is running, /api/wait stays open until it finishes (or ~40 s pass).
  const working = (state?.jobs ?? []).some((j) => j.status === "queued" || j.status === "running");
  const started = performance.now();
  try {
    apply(await api(working && quick !== true ? "/api/wait" : "/api/state"));
  } catch (error) {
    if (error.code === "auth" && authConfig.enabled) return onAuthLost();
  }
  // /api/wait normally answers slowly; if it came straight back, keep the usual pace.
  schedulePoll(working && performance.now() - started > 1500 ? 300 : undefined);
}

let changeRefreshAt = 0;
let tripRefreshAt = 0;
setInterval(() => {
  if (!state?.pet || $("home").hidden) return;
  renderClock();
  // The pet's outing is over: ask at once, so it walks in on time.
  const homeAt = state.map?.out?.homeAt;
  if (homeAt && gameNow() >= homeAt && tripRefreshAt !== homeAt && !busy) {
    tripRefreshAt = homeAt;
    poll(true);
  }
  if (state.pet.asleep || state.pet.upLate) renderHint(); // it counts down to waking (or to bed)
  if (gameNow() >= state.clock.nextChangeAt && changeRefreshAt !== state.clock.nextChangeAt && !busy) {
    changeRefreshAt = state.clock.nextChangeAt;
    poll(true);
  }
}, 500);

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && state) poll();
});

// ------------------------------------------------------------------ server events

function eventNumber(id) {
  return Number(String(id).replace(/\D/g, "")) || 0;
}

function handleEvents(events) {
  if (!state?.pet || !events.length) return;
  const key = `charatchi-seen-${state.pet.id}`;
  let seen = null;
  try {
    seen = localStorage.getItem(key);
  } catch {
    /* ignore */
  }
  const highest = Math.max(...events.map((e) => eventNumber(e.id)));
  const store = (n) => {
    try {
      localStorage.setItem(key, String(n));
    } catch {
      /* ignore */
    }
  };
  if (seen === null) {
    store(highest);
    return;
  }
  const last = Number(seen) || 0;
  const fresh = events.filter((e) => eventNumber(e.id) > last).sort((a, b) => eventNumber(a.id) - eventNumber(b.id));
  if (!fresh.length) return;
  store(highest);
  for (const event of fresh) {
    if (event.type === "evolved") {
      cutsceneQueue.push(event);
    } else if (event.type === "diary") {
      toast(t("toast.diary"));
      play("diary");
      $("diary-btn").classList.add("attention");
      setTimeout(() => $("diary-btn").classList.remove("attention"), 6000);
    }
  }
}

// ------------------------------------------------------------------ tap / pat

function tapLines() {
  const voice = state.form.voice?.tap;
  if (Array.isArray(voice) && voice.length) return voice.map((v) => ({ face: v.face, text: local(v) }));
  return t("tap.default").map(([face, text]) => ({ face, text }));
}

async function onTap() {
  if (!state?.pet || busy || cutscenePlaying || state.pet.away) return;
  lastInteraction = Date.now();
  if (state.pet.asleep) {
    burst(["💤"], { count: 2 });
    play("shh");
    say(t("sleep.shh", { wake: state.rules.wakeHour }), { ms: 1800, typing: false });
    return;
  }
  // Pats lift the mood only so far in one hour: once that is used up, the pet says it has had plenty for now.
  const enough = state.pet.pattedEnough && state.pet.happiness < 100;
  const lines = enough ? t("pat.enough").map((text) => ({ face: "happy", text })) : tapLines();
  let index = Math.floor(Math.random() * lines.length);
  if (lines.length > 1 && index === tapIndex) index = (index + 1 + Math.floor(Math.random() * (lines.length - 1))) % lines.length;
  tapIndex = index;
  const { face, text } = lines[index];
  const [move, symbols] = faceFx(face);
  burst(symbols, { count: 3 });
  play(face === "angry" || face === "sad" ? "bad" : "pat");
  petView.react(face, 2400);
  motion(move, 650);
  say(text, { ms: 1800, typing: false });
  try {
    const result = await api("/api/pat", {});
    const before = state.pet.happiness;
    apply(result.state);
    if (result.state.pet.happiness > before) floatDelta("happiness", result.delta.happiness);
  } catch {
    /* cooldown etc.: the reaction already played */
  }
  coach.did("pat");
}

// ------------------------------------------------------------------ idle chatter

setInterval(() => {
  if (!state?.pet || busy || cutscenePlaying || document.hidden || $("home").hidden || state.pet.away) return;
  if (coach.running() || barOwner) return; // the pet is in the middle of asking for something
  if (document.querySelector("dialog[open]")) return;
  if (Date.now() - lastInteraction < 25_000) return;
  if (!$("bubble").hidden) return;
  if (Math.random() > 0.55) return;
  const status = state.pet.status;
  const own = state.form.voice?.idle;
  let text;
  if ((status === "ok" || status === "happy") && Array.isArray(own) && own.length) {
    text = local(own[Math.floor(Math.random() * own.length)]);
  } else {
    text = pick(state.pet.wish ? `wish.${state.pet.wish}` : `idle.${status}`);
    if (state.pet.wish === "pat") motion("wiggle", 650); // no icon to hop: it is the pet itself that is to be tapped
  }
  say(text, { ms: 4200 });
}, 9000);

// ------------------------------------------------------------------ chat

/** おはなし: the app icons make way for the message box, and come back when it is closed. */
function setTalking(on) {
  const home = $("home");
  if (home.classList.contains("talking") === on) return;
  home.classList.toggle("talking", on);
  if (on) $("chat-input").focus({ preventScroll: true });
  placeBar();
}

/** Stands the pet (and its hill) just above the app icons, however many rows of them there are. */
function watchIconHeight() {
  const home = $("home");
  const icons = $("actions");
  const measure = () => {
    if (!icons.offsetParent) return; // another screen is showing: keep the last height
    // 40px more than the icons: room for the hint, which sits right above them.
    const feet = home.getBoundingClientRect().bottom - icons.getBoundingClientRect().top + 40;
    home.style.setProperty("--feet", `${Math.round(feet)}px`);
    placeBar();
  };
  new ResizeObserver(measure).observe(icons);
  addEventListener("resize", measure);
}

async function onChat(event) {
  event.preventDefault();
  if (!state?.pet || state.pet.asleep || busy) return;
  const input = $("chat-input");
  const text = input.value.trim();
  if (!text) return;
  busy = true;
  lastInteraction = Date.now();
  input.value = "";
  input.disabled = true;
  $("chat-send").disabled = true;
  play("send");
  thinking();
  try {
    const before = state.pet.happiness;
    const result = await api("/api/chat", { text, lang: lang() });
    busy = false;
    apply(result.state);
    planKept(result.planDone);
    petView.react(result.mood, 5000);
    play("reply");
    say(result.reply, { ms: 6000 });
    if (result.state.pet.happiness > before) floatDelta("happiness", result.delta.happiness);
    coach.did("chat");
  } catch (error) {
    busy = false;
    input.value = text;
    play("error");
    petView.react("worried", 2500);
    if (error.code === "guestChat" && user?.guest && !coach.running()) askSave({ text: error.message });
    else say(error.message, { ms: 5000, typing: false });
    if (error.code === "auth" && authConfig.enabled) onAuthLost();
  } finally {
    busy = false;
    if (state?.pet && !state.pet.asleep) {
      input.disabled = false;
      $("chat-send").disabled = false;
      input.focus({ preventScroll: true });
    }
  }
}

function renderChatLog() {
  const list = $("chat-log");
  const entries = state?.chat ?? [];
  if (!entries.length) {
    list.replaceChildren(el("li", "empty", t("chat.empty")));
    return;
  }
  list.replaceChildren(...entries.map((c) => el("li", c.role === "user" ? "user" : "pet", c.text)));
  requestAnimationFrame(() => {
    const dialog = $("chat-dialog");
    dialog.scrollTop = dialog.scrollHeight;
  });
}

// ------------------------------------------------------------------ feeding

function resetFeedForm() {
  feedPhoto = null;
  selectedSample = null;
  $("feed-file").value = "";
  $("feed-caption").value = "";
  $("feed-preview").hidden = true;
  $("feed-preview").removeAttribute("src");
  $("photo-drop").classList.remove("has-photo", "dragging");
  setChooseLabel();
  $("feed-error").hidden = true;
  $("feed-submit").disabled = true;
  for (const b of $("sample-grid").querySelectorAll(".sample")) b.setAttribute("aria-pressed", "false");
}

function setChooseLabel() {
  const has = $("photo-drop").classList.contains("has-photo");
  const label = $("feed-choose").lastElementChild;
  label.dataset.i18n = has ? "feed.change" : "feed.choose";
  label.textContent = t(label.dataset.i18n);
}

async function loadSamples() {
  if (samplesLoaded) return;
  samplesLoaded = true;
  try {
    samples = await (await fetch("/samples/samples.json")).json();
  } catch {
    samples = [];
  }
  renderSamples();
}

function renderSamples() {
  const grid = $("sample-grid");
  $("feed-samples").hidden = !samples.length;
  const kindOf = (s) => (SAMPLE_KINDS.includes(s.category) ? s.category : SAMPLE_KINDS[0]);
  const kinds = SAMPLE_KINDS.filter((k) => samples.some((s) => kindOf(s) === k));
  if (!kinds.includes(sampleKind)) sampleKind = kinds[0];
  // One row of kinds over the row of pictures; with a single kind there is nothing to choose.
  $("sample-kinds").hidden = kinds.length < 2;
  $("sample-kinds").replaceChildren(
    ...kinds.map((k) => {
      const b = el("button", "", t(`feed.kind.${k}`));
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(k === sampleKind));
      b.addEventListener("click", () => {
        if (k === sampleKind) return;
        sampleKind = k;
        play("select");
        renderSamples();
        grid.scrollLeft = 0;
      });
      return b;
    }),
  );
  grid.replaceChildren(
    ...samples.filter((s) => kindOf(s) === sampleKind).map((s) => {
      const b = el("button", "sample");
      b.type = "button";
      b.dataset.id = s.id;
      b.setAttribute("aria-pressed", String(selectedSample === s.id));
      const img = el("img");
      img.src = s.thumb;
      img.alt = "";
      img.loading = "lazy";
      b.append(img, el("span", "", local(s.title)));
      b.addEventListener("click", () => chooseSample(s));
      return b;
    }),
  );
}

async function preparePhoto(blob) {
  if (blob.size > 25 * 1024 * 1024) throw new Error(t("feed.tooBig"));
  let bitmap;
  try {
    bitmap = await createImageBitmap(blob, { imageOrientation: "from-image" });
  } catch {
    throw new Error(t("feed.unreadable"));
  }
  const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const g = canvas.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas.toDataURL("image/jpeg", 0.88);
}

function showFeedError(text) {
  $("feed-error").textContent = text;
  $("feed-error").hidden = !text;
}

async function usePhoto(blob, sampleId = null) {
  showFeedError("");
  try {
    feedPhoto = await preparePhoto(blob);
  } catch (error) {
    feedPhoto = null;
    $("feed-submit").disabled = true;
    showFeedError(error.message);
    return;
  }
  selectedSample = sampleId;
  for (const b of $("sample-grid").querySelectorAll(".sample")) b.setAttribute("aria-pressed", String(b.dataset.id === sampleId));
  $("feed-preview").src = feedPhoto;
  $("feed-preview").hidden = false;
  $("photo-drop").classList.add("has-photo");
  setChooseLabel();
  $("feed-submit").disabled = false;
  play("select");
}

async function chooseSample(sample) {
  try {
    const blob = await (await fetch(sample.image)).blob();
    await usePhoto(blob, sample.id);
  } catch {
    showFeedError(t("feed.unreadable"));
  }
}

function openFeed() {
  if (!state?.pet || state.pet.asleep || busy) return;
  lastInteraction = Date.now();
  resetFeedForm();
  $("feed-coach").hidden = !coach.running();
  $("feed-dialog").showModal();
  loadSamples();
}

function mouthY() {
  const stage = $("stage").getBoundingClientRect();
  const box = $("character").getBoundingClientRect();
  const mouth = box.top + box.height * 0.6;
  return `${((stage.bottom - mouth) / stage.height) * 100}%`;
}

function removeMemoryCard() {
  for (const card of $("stage").querySelectorAll(".memory-pop")) card.remove();
}

async function onFeedSubmit(event) {
  event.preventDefault();
  if (!feedPhoto || busy) return;
  const image = feedPhoto;
  const caption = $("feed-caption").value.trim();
  $("feed-dialog").close();
  busy = true;
  lastInteraction = Date.now();
  removeMemoryCard();
  hideBubble();
  const stage = $("stage");
  const food = el("img", "food");
  food.src = image;
  food.alt = "";
  food.style.setProperty("--mouth-y", mouthY());
  stage.append(food);
  play("toss");
  petView.react("hungry", Infinity);
  let munchTimer = null;
  const munchStart = setTimeout(
    () => {
      food.remove();
      motion("chew", Infinity);
      say(t("feed.eating"), { ms: Infinity, typing: false });
      const munch = () => {
        const { x, y } = headPoint();
        const node = el("span", "fx munch", pick("feed.munch"));
        node.style.left = `${x + (Math.random() * 30 - 15)}%`;
        node.style.top = `${y + 14}%`;
        $("fx-layer").append(node);
        play("munch");
        setTimeout(() => play("munch"), 160);
        setTimeout(() => node.remove(), 1400);
      };
      munch();
      munchTimer = setInterval(munch, 650);
    },
    reducedMotion() ? 0 : 1000,
  );
  const stopMunching = () => {
    clearTimeout(munchStart);
    clearInterval(munchTimer);
    food.remove();
    motion(null);
  };
  try {
    const result = await api("/api/feed", { image, caption, lang: lang() });
    stopMunching();
    busy = false;
    apply(result.state);
    planKept(result.planDone);
    petView.react(result.mood, 7000);
    motion("hop", 600);
    play("yum");
    burst(["😋", "✨", "💛"]);
    replay($("meter-happiness"), "bump");
    hideBubble();
    showMemoryCard(result.memory, result.delta?.happiness);
  } catch (error) {
    stopMunching();
    busy = false;
    play("error");
    petView.react("worried", 3000);
    say(error.message, { ms: 6000, typing: false });
    if (error.code === "auth" && authConfig.enabled) onAuthLost();
  } finally {
    busy = false;
  }
}

// `gain`: what the meter really rose by, which is less than the photo's own score when ごきげん was nearly full.
function showMemoryCard(memory, gain = memory.nutrition) {
  const card = el("div", "memory-pop");
  card.setAttribute("role", "status");
  card.tabIndex = 0;
  const img = el("img");
  img.src = memory.image;
  img.alt = local(memory.title);
  const info = el("div", "memory-info");
  const tags = el("div", "tags");
  tags.append(
    el("span", "tag", t("feed.flavor", { flavor: t(`flavor.${memory.flavor}`) })),
    el("span", "tag gain", t("delta.happiness", { n: gain > 0 ? `+${gain}` : t("reward.max") })),
  );
  const taste = local(memory.taste);
  info.append(el("small", "", t("feed.ate")), el("h3", "", local(memory.title)), tags, el("p", "", taste));
  card.append(img, info, el("span", "gain", `+${memory.nutrition}`));
  $("stage").append(card);
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    card.classList.add("out");
    setTimeout(() => card.remove(), 380);
    // During the introduction the pet goes straight on to what it wants next.
    if (!coach.did("feed")) say(pick("feed.thanks"), { ms: 3000 });
  };
  const timer = setTimeout(close, 7000 + 45 * [...taste].length);
  card.addEventListener("click", close);
  card.addEventListener("keydown", (e) => {
    if (["Enter", " ", "Escape"].includes(e.key)) {
      e.preventDefault();
      close();
    }
  });
  card.focus({ preventScroll: true });
}

// ------------------------------------------------------------------ watch (Mochi TV, public/watch.js)

function openTv(id = null, options) {
  if (!state?.pet || state.pet.asleep || busy) return;
  if (notYet()) return;
  lastInteraction = Date.now();
  meet("watch");
  openWatch(id, options);
}

/** A shared link (/?show=uk-day) opens the phone on that episode, once the pet is there and awake. */
function followShowLink() {
  if (!wantedShow || !state?.pet || state.pet.asleep || coach.running()) return;
  const id = wantedShow;
  wantedShow = null;
  history.replaceState(null, "", location.pathname);
  openTv(id, { autoplay: false }); // the browser plays no sound before the first tap
}

/** A shared link (/?test=matcha-history) opens the Study sheet on that topic's exam, once the pet is there and awake. */
function followTestLink() {
  if (!wantedTest || !state?.pet || state.pet.asleep || busy || coach.running()) return;
  const id = wantedTest;
  wantedTest = null;
  history.replaceState(null, "", location.pathname);
  lastInteraction = Date.now();
  openStudy({ test: id });
}

// ------------------------------------------------------------------ play

function openPlay() {
  if (!state?.pet || state.pet.asleep || busy) return;
  lastInteraction = Date.now();
  showPicker();
  $("play-dialog").showModal();
  loadGamePlays();
}

let gamePlays = {}; // how many times each game has been played, by everybody (GET /api/games)

/** Each game's card says how often everybody has played it, and wears a red dot until this player has played it. */
function renderGameCards() {
  // The newest game is first; games that came out the same day keep the page's order.
  const picker = $("game-picker");
  picker.append(...byNewest([...picker.querySelectorAll(".game-card")], (card) => GAME_RELEASED[card.dataset.game] ?? ""));
  for (const card of document.querySelectorAll("#game-picker .game-card")) {
    const id = card.dataset.game;
    let dot = card.querySelector(".todo-dot");
    if (!dot) card.append((dot = el("i", "todo-dot")));
    dot.hidden = !state?.unplayed?.includes(id);
    let plays = card.querySelector(".game-plays");
    if (!plays) card.append((plays = el("small", "game-plays")));
    const n = gamePlays[id] ?? 0;
    plays.hidden = n === 0;
    plays.textContent = n ? t("play.plays", { n: compact(n) }) : "";
  }
}

async function loadGamePlays() {
  renderGameCards();
  try {
    gamePlays = (await api("/api/games")).plays ?? {};
  } catch {
    return; // the counts stay as they were
  }
  renderGameCards();
}

function showPicker() {
  gameAbort?.abort();
  gameAbort = null;
  currentGame = null;
  $("game-picker").hidden = false;
  $("game-area").hidden = true;
  $("game-area").replaceChildren();
  $("play-title").textContent = t("play.title");
  if ($("play-dialog").open) loadGamePlays();
}

function gameContext(signal) {
  return {
    name: state.pet.name,
    form: shownForm ?? state.form,
    signal,
    reducedMotion,
    happiness: state.pet.happiness,
    stage: state.pet.stage,
  };
}

const GAME_STARTERS = { acchimuite: startAcchimuite, starcatch: startStarcatch, watch2048: startWatch2048, nekojarashi: startNekojarashi, mochifight: startMochifight, mochirace: startMochirace, mochibaseball: startMochibaseball, mochibottle: startMochibottle, mochirail: startMochirail, shiwayose: startShiwayose };

async function runGame(game) {
  gameAbort?.abort();
  const controller = new AbortController();
  gameAbort = controller;
  currentGame = game;
  music(game);
  controller.signal.addEventListener("abort", () => music(null), { once: true });
  $("game-picker").hidden = true;
  const area = $("game-area");
  area.hidden = false;
  $("play-title").textContent = t(`play.${game}`);
  const before = { ...state.pet };
  let result;
  try {
    result = await GAME_STARTERS[game](area, gameContext(controller.signal));
  } catch (error) {
    if (controller.signal.aborted) return;
    music(null);
    throw error;
  }
  if (controller.signal.aborted) return; // a newer game owns the music now
  music(null);
  if (!result) return;
  let response;
  try {
    response = await api("/api/play", { game, result });
  } catch (error) {
    area.append(el("p", "error", error.message));
    return;
  }
  planKept(response.planDone);
  // The pet now writes down how the game felt. Holding this request open keeps the server at it until the note
  // is saved (a host that pauses between requests would otherwise stop halfway); nothing here waits for it.
  api("/api/wait").catch(() => {});
  if (controller.signal.aborted) return;
  apply(response.state);
  showReward(game, result, before, response);
}

function showReward(game, result, before, response) {
  const area = $("game-area");
  $("play-title").textContent = t("play.resultTitle");
  const after = response.state.pet;
  const petWon = (game === "acchimuite" && result.player < 3) || (game === "nekojarashi" && result.caught) || (game === "mochifight" && result.lost > result.rounds) || (game === "mochirace" && result.petPlace < result.place) || (game === "mochibaseball" && result.petRuns > result.runs) || (game === "mochibottle" && !result.won);
  const mood = petWon || game === "watch2048" ? "proud" : "excited";
  let line;
  if (game === "acchimuite") line = t(petWon ? "react.acchimuite.lose" : "react.acchimuite.win");
  else if (game === "watch2048") line = t(result.best >= 128 ? "react.watch2048.great" : "react.watch2048.ok", { n: result.best });
  else if (game === "nekojarashi") line = t(result.caught ? "react.nekojarashi.caught" : "react.nekojarashi.escaped", { n: result.dodged });
  else if (game === "mochifight") line = t(result.won ? "react.mochifight.win" : petWon ? "react.mochifight.lose" : "react.mochifight.draw");
  else if (game === "mochirace") line = t(result.place === 1 ? "react.mochirace.win" : petWon ? "react.mochirace.lose" : "react.mochirace.ahead");
  else if (game === "mochibaseball") line = t(result.won ? "react.mochibaseball.win" : petWon ? "react.mochibaseball.lose" : "react.mochibaseball.draw");
  else if (game === "mochibottle") line = t(result.won ? "react.mochibottle.win" : "react.mochibottle.lose");
  else if (game === "mochirail") line = t(result.time <= 20 ? "react.mochirail.quick" : result.level === "super" ? "react.mochirail.big" : "react.mochirail.done", { n: result.pieces });
  else if (game === "shiwayose") line = t(GOOD_ENDINGS.includes(result.ending) ? "react.shiwayose.good" : "react.shiwayose.bad");
  else line = t(result.score >= 30 ? "react.starcatch.great" : "react.starcatch.ok", { n: result.score });
  pendingStageReaction = { mood, line };

  const card = el("div", "reward pop");
  const fxStage = el("div", "fx-stage");
  const face = el("div", "reward-face");
  const faceRoot = el("div");
  face.append(faceRoot);
  const view = new CharacterView(faceRoot);
  view.setForm(shownForm ?? state.form);
  view.setMood(mood);
  const rows = el("div", "reward-rows");
  const addRow = (kind, label, from, to) => {
    const row = el("div", `reward-row ${kind}`);
    const bar = el("span", "bar");
    const fill = el("span");
    fill.style.width = `${from}%`;
    bar.append(fill);
    const gain = to - from;
    const num = el("span", `num${gain > 0 ? " up" : gain < 0 ? " down" : ""}`, gain === 0 && to >= 100 ? t("reward.max") : "+0");
    row.append(el("span", "label", label), bar, num);
    rows.append(row);
    requestAnimationFrame(() => requestAnimationFrame(() => (fill.style.width = `${to}%`)));
    if (gain !== 0) countUp(num, 0, gain, { ms: 1000, format: (n) => (n > 0 ? `+${n}` : String(n)) });
    else if (to < 100) num.textContent = "+0";
  };
  addRow("mood", t("stat.happiness"), before.happiness, after.happiness);
  const buttons = el("div", "row");
  const again = el("button", "ghost-btn", t("play.again"));
  again.type = "button";
  const done = el("button", "primary-btn", t("play.done"));
  done.type = "button";
  again.addEventListener("click", () => runGame(game));
  done.addEventListener("click", () => $("play-dialog").close());
  buttons.append(again, done);
  card.append(fxStage, face, el("p", "reward-line", line), rows, buttons);
  area.replaceChildren(card);
  if (after.happiness > before.happiness) confetti(fxStage, 26);
  done.focus({ preventScroll: true });
}

function onPlayClosed() {
  gameAbort?.abort();
  gameAbort = null;
  currentGame = null;
  $("game-area").replaceChildren();
  if (pendingStageReaction && state?.pet && !state.pet.asleep) {
    const { mood, line } = pendingStageReaction;
    petView.react(mood, 6000);
    motion("hop", 600);
    say(line, { ms: 4500 });
    burst(["🎈", "✨", "💖"]);
    coach.did("play");
  }
  pendingStageReaction = null;
  playCutscenes(); // an evolution that arrived mid-game waited for the game to end
}

// ------------------------------------------------------------------ journal

async function openJournal() {
  if (state?.badges?.diary) api("/api/diary/read", {}).then((result) => apply(result.state)).catch(() => {});
  $("diary-btn").classList.remove("attention");
  journalData = null;
  $("journal").replaceChildren();
  $("diary-dialog").showModal();
  selectTab(journalTab);
  await loadJournal();
}

async function loadJournal() {
  try {
    journalData = await api("/api/journal");
  } catch (error) {
    $("journal").replaceChildren(el("p", "error", error.message));
    return;
  }
  renderJournal();
}

function selectTab(tab) {
  journalTab = tab;
  for (const b of document.querySelectorAll("#diary-dialog [role=tab]")) b.setAttribute("aria-selected", String(b.dataset.tab === tab));
  renderJournal();
}

function thumbsOf(memories) {
  const wrap = el("div", "thumbs");
  for (const m of memories) {
    const img = el("img");
    img.src = m.thumb;
    img.alt = local(m.title);
    img.title = local(m.title);
    wrap.append(img);
  }
  return wrap;
}

/** The drawn sign of a game (a star for one this page doesn't know). */
const gameIcon = (game) => icon(GAME_ICONS[game] ?? "star");
/** How many of a day's games its diary card lists before "and N more". */
const DAY_GAMES_SHOWN = 4;

/** The games of a day: for each, how it felt to the pet (its own note), over what was played and how it went. */
function playLines(plays) {
  const list = el("ul", "play-lines");
  for (const p of plays.slice(0, DAY_GAMES_SHOWN)) {
    const row = el("li", `play-line ${p.outcome}`);
    const sign = el("span", "play-icon");
    sign.append(gameIcon(p.game));
    const text = el("span");
    text.append(el("span", "play-note", local(p.note)), el("small", "", `${local(p.title)} · ${local(p.result)}`));
    row.append(sign, text);
    list.append(row);
  }
  if (plays.length > DAY_GAMES_SHOWN) list.append(el("li", "play-more", t("diary.moreGames", { n: plays.length - DAY_GAMES_SHOWN })));
  return list;
}

/** A photo the pet ate, as a card of the Memories tab. */
function photoCard(m) {
  const card = el("article", "memory-card");
  const img = el("img");
  img.src = m.thumb;
  img.alt = "";
  img.loading = "lazy";
  const body = el("div");
  body.append(
    el("strong", "", local(m.title)),
    el("small", "", `${fmtDayKey(m.dayKey)} · ${t("feed.flavor", { flavor: t(`flavor.${m.flavor}`) })} · +${m.nutrition}`),
  );
  if (m.caption) body.append(el("small", "", `“${m.caption}”`));
  body.append(el("p", "", local(m.taste)));
  card.append(img, body);
  return card;
}

/**
 * Something the pet did with the player (a game, a video, a lesson), as a card of the Memories tab. Every kind is
 * drawn the same way from the card the server makes (server/activities.mjs): its sign, its title, the day and a short
 * label, how it felt to the pet, then what happened.
 */
function activityCard(a) {
  const card = el("article", `memory-card play ${a.tone ?? ""}`);
  card.dataset.kind = a.kind;
  // An outing's memory is a snapshot: the spot's picture with the pet in it, as it looked that day (public/map.js).
  const sign = a.kind === "outings" ? snapshot({ photo: a.image, stand: a.stand, found: a.found }, journalData?.forms.find((f) => f.id === a.form) ?? state.form) : el("span", "play-tile");
  if (a.kind !== "outings") sign.append(icon(a.icon ?? "star"));
  const body = el("div");
  body.append(
    el("strong", "", local(a.title)),
    el("small", "", [fmtDayKey(a.dayKey), a.meta ? local(a.meta) : null].filter(Boolean).join(" · ")),
    el("p", "", local(a.note)),
  );
  if (a.facts) body.append(el("small", "play-facts", local(a.facts)));
  card.append(sign, body);
  return card;
}

function countsText(day) {
  return t("diary.counts", { plays: day.counts.plays, chats: day.counts.chats, pats: day.care?.pats ?? 0 });
}

function renderJournal() {
  const root = $("journal");
  if (!journalData || !state) return;
  const sleep = state.rules.sleepHour;
  const formsById = new Map(journalData.forms.map((f) => [f.id, f]));
  if (journalTab === "diary") {
    const nodes = [];
    const today = state.today;
    const todayCard = el("article", "entry today");
    const head = el("div", "entry-head");
    head.append(el("span", "", t("diary.today", { n: today.age })));
    todayCard.append(
      head,
      el("p", "", (today.fresh ?? today.counts.feeds) > 0
        ? t("diary.todayEvolve", { n: today.fresh ?? today.counts.feeds, sleep })
        : t(today.counts.feeds > 0 ? "diary.todayFirst" : "diary.todayNote", { sleep })),
    );
    if (today.memories.length) todayCard.append(thumbsOf(today.memories));
    if (journalData.todayPlays?.length) todayCard.append(playLines(journalData.todayPlays));
    todayCard.append(el("div", "meta", countsText(today)));
    nodes.push(todayCard);
    for (const day of journalData.days) nodes.push(diaryEntry(day, formsById));
    if (!journalData.days.length) nodes.push(el("p", "empty", t("diary.empty", { sleep })));
    root.replaceChildren(...nodes);
  } else if (journalTab === "things") {
    // もちもの: everything the shop delivered and the pet kept (public/shop.js).
    renderThings(root);
  } else if (journalTab === "memories") {
    // Photos it ate and everything it did with the player (games, videos, study…), newest first; the buttons on
    // top choose which. The server says which kinds of activity there are, so a new kind needs nothing here.
    const kinds = journalData.activityKinds ?? [];
    const photos = journalData.memories.map((m) => ({ kind: "photos", at: m.at, card: () => photoCard(m) }));
    const done = (journalData.activities ?? []).map((a, i) => ({ kind: a.kind, at: a.at, order: -i, card: () => activityCard(a) }));
    const everything = [...photos, ...done];
    if (memoryFilter !== "all" && memoryFilter !== "photos" && !kinds.includes(memoryFilter)) memoryFilter = "all";
    const shown = everything
      .filter((item) => memoryFilter === "all" || item.kind === memoryFilter)
      .sort((a, b) => b.at - a.at || (b.order ?? 0) - (a.order ?? 0));
    const countOf = (id) => (id === "all" ? everything.length : everything.filter((item) => item.kind === id).length);
    const filter = el("div", "memory-filter");
    filter.setAttribute("role", "group");
    for (const id of ["all", "photos", ...kinds]) {
      const count = countOf(id);
      const button = el("button", "", `${t(`memories.filter.${id}`)} ${count}`);
      button.type = "button";
      button.setAttribute("aria-pressed", String(memoryFilter === id));
      button.addEventListener("click", () => {
        memoryFilter = id;
        renderJournal();
      });
      filter.append(button);
    }
    if (!shown.length) {
      const empty = el("p", "empty", t(kinds.includes(memoryFilter) ? `memories.none.${memoryFilter}` : "memories.empty"));
      root.replaceChildren(...(everything.length ? [filter, empty] : [empty]));
      return;
    }
    const grid = el("div", "memory-grid");
    for (const item of shown) grid.append(item.card());
    root.replaceChildren(filter, grid);
  } else {
    const list = el("div", "form-list");
    for (const f of journalData.forms) {
      const card = el("article", `form-card${f.id === journalData.currentFormId ? " current" : ""}`);
      const portrait = el("div", "portrait");
      const portraitRoot = el("div");
      portrait.append(portraitRoot);
      const view = new CharacterView(portraitRoot);
      view.setForm(f);
      view.setMood("neutral");
      const body = el("div");
      const age = f.kind === "original" ? null : journalData.days.find((d) => d.key === f.dayKey)?.age;
      body.append(
        el("small", "", f.kind === "original" ? t("forms.first") : f.early ? t("forms.early") : t("forms.from", { n: age ?? "?" })),
        el("strong", "", local(f.name)),
        el("p", "", local(f.description)),
      );
      if (f.personality) body.append(el("span", "badge-tag", `✨ ${local(f.personality)}`));
      if (f.id === journalData.currentFormId) body.append(el("span", "badge-tag", t("forms.current")));
      card.append(portrait, body);
      list.append(card);
    }
    root.replaceChildren(list);
  }
}

function diaryEntry(day, formsById) {
  const card = el("article", "entry");
  const head = el("div", "entry-head");
  head.append(el("span", "", `${t("diary.day", { n: day.age })} · ${fmtDayKey(day.key)}`));
  card.append(head);
  if (day.diary) {
    card.append(el("h3", "", local(day.diary.title)), el("p", "", local(day.diary.body)));
    // What the pet changed on its own calendar that night.
    if (day.planChanges?.length) {
      const list = el("ul", "diary-plans");
      for (const change of day.planChanges) list.append(el("li", "", t(`plans.diary.${change.op}`, { title: local(change.title) })));
      card.append(list);
    }
  } else {
    card.append(el("p", "", t(`diary.status.${day.diaryStatus}`) || ""));
  }
  if (day.memories.length) card.append(thumbsOf(day.memories));
  if (day.plays?.length) card.append(playLines(day.plays));
  card.append(el("div", "meta", countsText(day)));

  const evo = day.evolution;
  const line = el("div", "evo-line");
  const retry = () => {
    const b = el("button", "pill-btn", t("diary.retry"));
    b.type = "button";
    b.addEventListener("click", async () => {
      b.disabled = true;
      try {
        apply(await api("/api/evolution/retry", { dayKey: day.key }));
        schedulePoll(1500);
        await loadJournal();
      } catch (error) {
        toast(error.message);
        b.disabled = false;
      }
    });
    return b;
  };
  if (day.diaryStatus === "failed") {
    line.classList.add("failed");
    line.append(el("span", "status", t("diary.status.failed")), retry());
  } else if (evo?.status === "done" && formsById.has(evo.formId)) {
    const f = formsById.get(evo.formId);
    const img = el("img");
    img.src = f.cells?.neutral ?? formImage(f, "neutral", { still: true });
    img.alt = "";
    line.append(img, el("span", "status", t("evolution.became", { name: local(f.name) })));
  } else if (evo?.status === "failed") {
    line.classList.add("failed");
    line.append(el("span", "status", t("evolution.status.failed")), retry());
  } else if (evo?.status === "queued" || evo?.status === "drawing") {
    line.append(el("span", "status", t(`evolution.status.${evo.status}`)));
  } else if (day.diaryStatus === "queued" || day.diaryStatus === "writing") {
    line.append(el("span", "status", t(`diary.status.${day.diaryStatus}`)));
  } else {
    line.classList.add("quiet");
    line.append(el("span", "status", t("evolution.status.none")));
  }
  card.append(line);
  return card;
}

// ------------------------------------------------------------------ turbo, help, settings

function renderTurbo() {
  if (!state?.pet) return;
  for (const b of $("turbo-speeds").querySelectorAll("button")) {
    b.setAttribute("aria-pressed", String(Number(b.dataset.speed) === state.clock.speed));
  }
  const next = state.clock.nextChangeAt;
  const params = { date: fmtShortDate(next), hour: state.pet.asleep ? state.rules.wakeHour : state.rules.sleepHour };
  $("jump-next-day").textContent = state.pet.asleep ? t("turbo.toMorning", params) : t("turbo.toBed", params);
}

async function turboAction(body, close = false) {
  const error = $("turbo-error");
  error.hidden = true;
  try {
    apply(await api("/api/clock", body));
    play("turbo");
    schedulePoll();
    if (close) $("turbo-dialog").close();
    else renderTurbo();
  } catch (e) {
    error.textContent = e.message;
    error.hidden = false;
  }
}

function renderHelp() {
  const r = state?.rules ?? { decay: { happiness: 3 }, low: 30, high: 70, sleepHour: 22, wakeHour: 7 };
  const rows = [
    ["🍙", t("help.feed", { wake: r.wakeHour })],
    ["🎾", t("help.play", { n: r.decay.happiness })],
    ["😊", t("help.face", { low: r.low, high: r.high })],
    ["🌙", t("help.sleep", { sleep: r.sleepHour, wake: r.wakeHour })],
    ["📔", t("help.diary", { sleep: r.sleepHour })],
    [icon("hanamaru"), t("help.hanamaru")],
    [icon("map"), t("help.map")],
    [icon("phone"), t("help.apps")],
    ["⚡", t("help.turbo")],
  ];
  $("help-rules").replaceChildren(
    ...rows.map(([mark, text]) => {
      const li = el("li");
      const i = el("span");
      i.append(mark); // an emoji of the first game, or a drawn icon
      i.setAttribute("aria-hidden", "true");
      li.append(i, el("span", "", text));
      return li;
    }),
  );
}

let accountBlock = null;
function renderSound() {
  const button = $("sound-btn");
  button.setAttribute("aria-pressed", String(soundOn()));
  button.textContent = t(soundOn() ? "settings.soundOn" : "settings.soundOff");
}

/** The notifications switch: on or off for this browser, with a line saying why when it can't be used. */
async function renderNotify(problem) {
  const button = $("notify-btn");
  const hint = $("notify-hint");
  const status = state?.pet ? await pushStatus() : "off";
  button.hidden = hint.hidden = status === "off";
  if (status === "off") $("plan-notify-btn").hidden = true;
  if (status === "off") return;
  const on = status === "on";
  button.setAttribute("aria-pressed", String(on));
  button.textContent = t(on ? "settings.notifyOn" : "settings.notifyOff");
  button.disabled = status === "unsupported";
  const plans = $("plan-notify-btn");
  const plansOn = state?.plans?.push !== false;
  plans.hidden = !on;
  plans.setAttribute("aria-pressed", String(plansOn));
  plans.textContent = t(plansOn ? "settings.planNotifyOn" : "settings.planNotifyOff");
  if (problem) hint.textContent = t(problem);
  else if (status === "blocked") hint.textContent = t("settings.notifyBlocked");
  else if (status === "unsupported") hint.textContent = t(needsHomeScreen() ? "settings.notifyHomeScreen" : "settings.notifyUnsupported");
  else hint.textContent = t("settings.notifyHint");
}

async function toggleNotify() {
  const button = $("notify-btn");
  if (button.disabled) return;
  button.disabled = true;
  let problem;
  try {
    if ((await pushStatus()) === "on") await disablePush();
    else if ((await enablePush()) !== "on") problem = "settings.notifyBlocked";
  } catch {
    problem = "settings.notifyError";
  }
  button.disabled = false;
  renderNotify(problem);
}

/** "Add to home screen" shows only while the browser is offering it (install.js): not on iPhone, not once installed. */
function renderInstall() {
  $("install-btn").hidden = !state?.pet || !canInstall();
}

function renderSettings() {
  renderSound();
  renderNotify();
  renderInstall();
  if (!state?.pet) return;
  if (authConfig.enabled && user) {
    if (!accountBlock) {
      accountBlock = el("div");
      $("reset-btn").before(accountBlock);
    }
    if (user.guest) {
      const save = el("button", "primary-btn wide", t("account.save"));
      save.type = "button";
      save.addEventListener("click", async () => {
        save.disabled = true;
        await saveWithGoogle();
        save.disabled = false;
        renderSettings();
      });
      accountBlock.replaceChildren(el("h3", "", t("account.title")), el("p", "fineprint", t("account.guest")), save);
      return;
    }
    const logout = el("button", "ghost-btn", t("account.logout"));
    logout.type = "button";
    logout.addEventListener("click", doLogout);
    accountBlock.replaceChildren(
      el("h3", "", t("account.title")),
      el("p", "fineprint", t("account.signedIn", { who: user.email || user.name || "Google" })),
      logout,
    );
  }
}

// ------------------------------------------------------------------ the guide's bar, and asking a guest to save

let barOwner = null; // "coach" | "ask"

/**
 * Lays the guide's bar over the app icons, clear of the one the guide is pointing at (or of the message box, once
 * おはなし is open); the icons under it show through, and wait. Above the pet there is only room for its words.
 */
function placeBar() {
  const bar = $("coach-bar");
  const dock = bar.parentElement;
  const overlap = (a, b) => Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4;
  const showing = !bar.hidden && Boolean(bar.offsetParent);
  const from = dock.getBoundingClientRect().top;
  // Worked out, not measured: the bar slides to its place (styles.css), so its box on screen is still on the way.
  const at = (top) => ({ top: from + top, bottom: from + top + bar.offsetHeight });
  const keep = showing ? dock.querySelector(".coach-target") : null;
  let top = 4;
  if (keep && overlap(at(top), keep.getBoundingClientRect())) top = Math.round(keep.getBoundingClientRect().bottom - from + 6);
  bar.style.top = `${top}px`;
  const box = showing ? at(top) : null;
  for (const icon of $("actions").children) icon.classList.toggle("covered", Boolean(box) && overlap(box, icon.getBoundingClientRect()));
}

/** The guide's bar, over the app icons: how far the introduction has got, and the answers to what the pet is asking. */
function showBar(owner, { dots = 0, filled = 0, buttons = [], skip = null, note = "" } = {}) {
  barOwner = owner;
  const steps = $("coach-steps");
  steps.hidden = !dots;
  steps.replaceChildren(...Array.from({ length: dots }, (_, i) => el("span", i < filled ? "on" : "")));
  $("coach-buttons").replaceChildren(
    ...buttons.map(([label, onClick, primary]) => {
      const b = el("button", primary ? "primary-btn" : "ghost-btn", label);
      b.type = "button";
      b.addEventListener("click", onClick);
      return b;
    }),
  );
  $("coach-note").textContent = note;
  $("coach-note").hidden = !note;
  const skipBtn = $("coach-skip");
  skipBtn.hidden = !skip;
  skipBtn.onclick = skip;
  $("coach-bar").hidden = false;
  $("home").classList.add("coaching");
  placeBar();
}

function hideBar(owner) {
  if (owner && barOwner !== owner) return;
  barOwner = null;
  $("coach-bar").hidden = true;
  $("home").classList.remove("coaching");
  placeBar();
}

const cheer = () => {
  petView.react("happy", 3000);
  motion("hop", 600);
  burst(["✨", "💖", "🌟"]);
};

/**
 * The pet asks a guest to save it with Google. "gentle": only once a day, from the second day on, and only
 * when nothing else is going on.
 */
function askSave({ text, gentle = false } = {}) {
  if (!user?.guest || !state?.pet || state.pet.asleep || coach.running() || barOwner) return;
  if (gentle) {
    if (state.pet.age < 2 || busy || cutscenePlaying || document.querySelector("dialog[open]") || $("home").hidden) return;
    const key = `charatchi-save-ask-${state.pet.id}`;
    try {
      if (localStorage.getItem(key) === state.today.key) return;
      localStorage.setItem(key, state.today.key);
    } catch {
      return;
    }
  }
  const close = () => {
    hideBar("ask");
    if (bubbleTag === "ask") hideBubble();
  };
  say(text ?? t("save.again"), { ms: Infinity, tag: "ask" });
  showBar("ask", {
    buttons: [
      [t("coach.save.yes"), async () => {
        close();
        if ((await saveWithGoogle()) !== "saved") return;
        say(t("coach.saved"), { ms: 3200 });
        cheer();
      }, true],
      [t("coach.save.later"), () => {
        close();
        say(t("coach.save.laterLine"), { ms: 3200 });
      }],
    ],
  });
}

const coach = createCoach({
  state: () => state,
  isGuest: () => Boolean(user?.guest),
  away: () => $("home").hidden,
  quiet: () =>
    busy || cutscenePlaying || cutsceneQueue.length > 0 || Boolean(document.querySelector("dialog[open]")) || Boolean($("stage").querySelector(".memory-pop")),
  bubbleOwner: () => ($("bubble").hidden ? null : bubbleTag),
  say,
  hideBubble,
  cheer,
  wave: () => {
    petView.react("curious", 2200);
    motion("wiggle", 600);
  },
  bar: (spec) => (spec ? showBar("coach", spec) : hideBar("coach")),
  post: (body) => api("/api/intro", body),
  apply: (data) => apply(data),
  canNotify: async () => (await pushStatus()) === "ready",
  enablePush,
  saveWithGoogle,
  canInstall,
  install,
  cutscenePending: () => cutscenePlaying || cutsceneQueue.length > 0,
  signDown: () => !$("away").hidden && !$("away-buttons").hidden,
  stepped: () => state?.pet && renderFirsts(),
  marked: placeBar,
});

// ------------------------------------------------------------------ evolution cutscene

async function playCutscenes() {
  if (cutscenePlaying) return;
  // Never pull the player out of a game: the evolution plays when the game sheet closes.
  if ($("play-dialog").open && currentGame) return;
  while (cutsceneQueue.length) {
    cutscenePlaying = true;
    try {
      await playCutscene(cutsceneQueue.shift());
    } catch {
      /* keep going */
    }
  }
  cutscenePlaying = false;
}

async function playCutscene(event) {
  const scene = $("evolution-scene");
  // Show the overlay before any await so the new form is never seen early.
  scene.hidden = false;
  scene.classList.remove("flashing", "reveal");
  for (const d of document.querySelectorAll("dialog[open]")) d.close();
  hideBubble();
  $("evo-text").textContent = "";
  $("evo-desc").textContent = "";
  $("evo-ok").hidden = true;
  const quick = reducedMotion();
  const step = (ms) => wait(quick ? 600 : ms);
  let forms = [];
  try {
    forms = (await api("/api/journal")).forms;
  } catch {
    /* fall back to state */
  }
  const from = forms.find((f) => f.id === event.from) ?? { id: 0, kind: "original" };
  const to = forms.find((f) => f.id === event.to) ?? state.form;
  const oldView = new CharacterView($("evo-old"));
  oldView.setForm(from);
  oldView.setMood("neutral");
  const newView = new CharacterView($("evo-new"));
  newView.setForm(to);
  newView.setMood("neutral");
  const name = state.pet.name;
  $("evo-text").textContent = t("evolve.huh");
  play("huh");
  await step(1300);
  $("evo-text").textContent = t("evolve.lead", { name });
  await step(1200);
  if (!quick) {
    scene.classList.add("flashing");
    play("charge");
    await wait(2800);
    scene.classList.remove("flashing");
  }
  newView.setMood("happy");
  scene.classList.add("reveal");
  play("evolved");
  $("evo-text").textContent = t("evolve.done", { name, form: local(to.name) });
  const personality = to.personality ? `\n✨ ${local(to.personality)}` : "";
  $("evo-desc").textContent = `${local(to.description)}${personality}`;
  const ok = $("evo-ok");
  ok.hidden = false;
  ok.focus({ preventScroll: true });
  await new Promise((resolve) => ok.addEventListener("click", resolve, { once: true }));
  scene.hidden = true;
  scene.classList.remove("flashing", "reveal");
  if (state?.pet) {
    if (!cutsceneQueue.length) {
      shownForm = state.form;
      render();
    }
    petView.react("happy", 4000);
    motion("hop", 600);
    burst(["✨", "🌟", "💖"]);
  }
  // In the introduction the pet now explains what happened; later, a guest is asked (gently) to save it.
  if (!coach.did("evolved")) setTimeout(() => askSave({ gentle: true }), 4500);
}

// ------------------------------------------------------------------ welcome

async function onWelcomeSubmit(event) {
  event.preventDefault();
  const name = $("welcome-name").value.trim() || t("welcome.defaultName");
  const button = event.submitter ?? $("welcome-form").querySelector("[type=submit]");
  button.disabled = true;
  renderWelcomeText("");
  try {
    const wasReset = resetMode;
    let tz;
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      /* the server falls back to its own zone */
    }
    if (authConfig.enabled && !user) {
      // Playing starts without an account; the pet asks to be saved with Google later.
      try {
        user = (await api("/api/guest", {})).user;
      } catch (error) {
        if (error.code === "guestLimit" || error.code === "auth") return showLogin(error.message);
        throw error;
      }
    }
    const data = await api("/api/pet", { name, reset: wasReset, tz, intro: !wasReset });
    resetMode = false;
    nameTouched = false;
    clearTimeout(storyTimer);
    hush();
    try {
      // Nothing has happened to this pet yet, so everything that does is news (its first evolution above all).
      localStorage.setItem(`charatchi-seen-${data.pet.id}`, "0");
    } catch {
      /* ignore */
    }
    apply(data);
    petView.setForm(data.form);
    petView.react("excited", 3500);
    play("hello");
    burst(["✨", "💖", "🌟"]);
    if (!coach.running()) say(pick("idle.happy"));
    schedulePoll();
    syncPush();
  } catch (error) {
    if (error.code === "auth" && authConfig.enabled) return onAuthLost(error.message);
    renderWelcomeText(error.message);
  } finally {
    button.disabled = false;
  }
}

// ------------------------------------------------------------------ bindings

function bindUi() {
  // Browsers allow sound only after a tap or key press.
  for (const type of ["pointerdown", "keydown"]) document.addEventListener(type, unlockSound, { capture: true, passive: true });
  document.addEventListener(
    "click",
    (e) => {
      const button = e.target.closest?.("button, [role=tab]");
      if (button && button.id !== "character" && button.id !== "sound-btn" && !button.disabled) play("ui");
    },
    { capture: true },
  );
  $("sound-btn").addEventListener("click", () => {
    setSound(!soundOn());
    renderSound();
  });
  $("notify-btn").addEventListener("click", toggleNotify);
  $("install-btn").addEventListener("click", async () => {
    if ((await install()) === "accepted") toast(t("settings.installed"));
  });
  onInstallChange(renderInstall);
  $("plan-notify-btn").addEventListener("click", async () => {
    try {
      apply((await api("/api/push/plans", { on: state?.plans?.push === false })).state);
    } catch (error) {
      toast(error.message);
    }
    renderNotify();
  });
  // A tapped reminder opens the calendar: from the service worker when the page is open, by the address when not.
  navigator.serviceWorker?.addEventListener("message", (event) => {
    if (event.data?.open === "plans" && state?.pet) openPlans();
  });
  for (const b of document.querySelectorAll("[data-lang]")) b.addEventListener("click", () => setLang(b.dataset.lang));
  onLangChange(() => {
    wordPlanTimes();
    if (loginSection) applyStatic(loginSection);
    if (state?.pet && !resetMode) render();
    if (state?.pet) syncPush(); // notifications follow the language
    if (!$("welcome").hidden) {
      if (!nameTouched) $("welcome-name").value = t("welcome.defaultName");
      renderWelcomeText();
      relangStory();
    }
    if ($("diary-dialog").open) renderJournal();
    if (samplesLoaded) renderSamples();
    if ($("feed-dialog").open) setChooseLabel();
    if ($("play-dialog").open && !currentGame) $("play-title").textContent = t("play.title");
    if ($("help-dialog").open) renderHelp();
    if ($("settings-dialog").open) renderSettings();
  });

  $("character").addEventListener("click", onTap);
  $("chat-form").addEventListener("submit", onChat);
  $("talk-btn").addEventListener("click", () => setTalking(true));
  $("chat-close").addEventListener("click", () => setTalking(false));
  $("chat-input").addEventListener("keydown", (event) => {
    if (event.key === "Escape") setTalking(false);
  });
  watchIconHeight();
  $("chat-log-btn").addEventListener("click", () => {
    renderChatLog();
    $("chat-dialog").showModal();
  });
  $("feed-btn").addEventListener("click", openFeed);
  $("play-btn").addEventListener("click", openPlay);
  $("watch-btn").addEventListener("click", () => openTv());
  initWatch({
    form: () => shownForm ?? state.form,
    guest: () => Boolean(user?.guest),
    onStarted: (result) => apply(result.state),
    onWatched: (result) => {
      apply(result.state);
      planKept(result.planDone);
      journalData = null; // the memory of it is new
    },
  });
  $("study-btn").addEventListener("click", () => {
    if (!state?.pet || state.pet.asleep || busy) return;
    if (notYet()) return;
    lastInteraction = Date.now();
    meet("study");
    openStudy();
  });
  // もちグラム: the photo app of the mochi (sns.js)
  $("sns-btn").addEventListener("click", () => {
    if (!state?.pet || state.pet.asleep || busy) return;
    if (notYet()) return;
    lastInteraction = Date.now();
    meet("sns");
    openSns();
  });
  initSns({
    form: () => shownForm ?? state.form,
    sns: () => state.sns,
    onChanged: (result) => apply(result.state),
  });
  // みんな: the cast and who feels what about whom (everyone.js). It is there while the pet sleeps or is out, too.
  $("everyone-btn").addEventListener("click", () => {
    if (!state?.pet || busy) return;
    if (notYet()) return;
    lastInteraction = Date.now();
    openEveryone();
  });
  initEveryone({
    name: () => state.pet.name,
    form: () => shownForm ?? state.form,
    here: () => !state.pet.asleep && !state.pet.away,
    onOpen: () => meet("everyone"), // from its icon or from a face in another app
  });
  initStudy({
    form: () => shownForm ?? state.form,
    onStudied: (result) => {
      apply(result.state);
      planKept(result.planDone);
    },
  });
  $("plans-btn").addEventListener("click", () => {
    if (!state?.pet || busy) return;
    if (notYet()) return;
    lastInteraction = Date.now();
    meet("plans");
    openPlans();
  });
  // The wallet on the home screen opens the shop too (shop.js); it counts as a first visit all the same.
  $("home-hanamaru").addEventListener("click", () => {
    if (state?.pet && !state.pet.asleep && !state.pet.away && !busy && !notYet()) meet("shop");
  });
  $("shop-btn").addEventListener("click", () => {
    if (!state?.pet || state.pet.asleep || busy) return;
    if (notYet()) return;
    lastInteraction = Date.now();
    meet("shop");
    openShop();
  });
  initShop({
    state: () => state,
    bare: homeIsBare,
    busy: () => busy || coach.running(),
    say: (text, ms) => say(text, { ms }),
    react: (mood) => petView.react(mood, 3500),
    hop: () => motion("hop", 600),
    onState: (next) => apply(next),
  });
  $("map-btn").addEventListener("click", () => {
    if (!state?.pet || busy) return;
    if (notYet("map")) return;
    lastInteraction = Date.now();
    meet("map");
    openMap();
  });
  initMap({
    state: () => state,
    now: gameNow,
    form: () => shownForm ?? state.form,
    // The guide's last step is this very outing: there the pet may leave, and come home, while the guide runs.
    bare: () => roomIsBare() && (!coach.running() || outingStep()),
    busy: () => busy || (coach.running() && !outingStep()) || cutscenePlaying,
    say: (text, ms) => say(text, { ms }),
    react: (mood) => petView.react(mood, 3500),
    hop: () => motion("hop", 600),
    toast,
    delta: floatDelta,
    onState: (next) => apply(next),
    stale: () => (journalData = null), // an outing's memory is new
  });
  initPlans({
    form: () => shownForm ?? state.form,
    name: () => state.pet.name,
    firstDay: () => state.pet.age <= 1,
    today: () => new Date(gameNow() + state.clock.tzOffsetMin * 60_000).toISOString().slice(0, 10),
    todayPlans: () => state.plans?.today ?? [],
    invitation: () => (state.pet.asleep ? null : state.plans?.invitation ?? null),
    join: (plan) => acceptInvite(plan),
    // An outing on the map: its row opens the map.
    outing: () => {
      closePlans();
      openMap();
    },
    // A delivery of the shop: its row opens the order there.
    delivery: (plan) => {
      closePlans();
      const order = [...(state.shop?.onTheWay ?? []), ...(state.shop?.boxes ?? [])].find((o) => o.order === plan.order);
      if (order && !state.pet.asleep) openShop({ item: order.item });
    },
    onChanged: (next) => apply(next),
  });
  wordPlanTimes();
  initInvite({
    state: () => state,
    bare: homeIsBare,
    say: (text, ms) => say(text, { ms }),
    react: (mood) => petView.react(mood, 3500),
    hop: () => motion("hop", 600),
    onState: (next) => apply(next),
    // いいよ！: the app the plan is about opens, on the very game or lesson when it names one.
    start(type, ref) {
      lastInteraction = Date.now();
      if (type === "game") {
        openPlay();
        document.querySelector(`#game-picker .game-card[data-game="${ref}"]`)?.click();
      } else if (type === "study") openStudy({ topic: ref });
      else $({ video: "watch-btn", snack: "feed-btn", talk: "talk-btn" }[type]).click();
    },
  });
  $("diary-btn").addEventListener("click", openJournal);

  // Feed sheet
  $("feed-file").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) usePhoto(file);
  });
  const drop = $("photo-drop");
  drop.addEventListener("dragover", (e) => {
    e.preventDefault();
    drop.classList.add("dragging");
  });
  drop.addEventListener("dragleave", () => drop.classList.remove("dragging"));
  drop.addEventListener("drop", (e) => {
    e.preventDefault();
    drop.classList.remove("dragging");
    const file = e.dataTransfer?.files?.[0];
    if (file) usePhoto(file);
  });
  $("feed-form").addEventListener("submit", onFeedSubmit);

  // Play sheet
  for (const card of document.querySelectorAll("#game-picker .game-card")) {
    card.addEventListener("click", () => runGame(card.dataset.game));
  }
  $("play-dialog").addEventListener("close", onPlayClosed);

  // Journal
  for (const tab of document.querySelectorAll("#diary-dialog [role=tab]")) {
    tab.addEventListener("click", () => selectTab(tab.dataset.tab));
  }

  // Turbo
  $("turbo-btn").addEventListener("click", () => {
    $("settings-dialog").close(); // it lives in Settings now
    renderTurbo();
    $("turbo-error").hidden = true;
    $("turbo-dialog").showModal();
  });
  for (const b of $("turbo-speeds").querySelectorAll("button")) {
    b.addEventListener("click", () => turboAction({ speed: Number(b.dataset.speed) }));
  }
  $("jump-next-day").addEventListener("click", () => turboAction({ jump: "next" }, true));

  // Help & settings
  $("help-btn").addEventListener("click", () => {
    $("settings-dialog").close();
    renderHelp();
    $("help-dialog").showModal();
  });
  $("settings-btn").addEventListener("click", () => {
    renderSettings();
    $("settings-dialog").showModal();
  });
  $("reset-btn").addEventListener("click", () => {
    if (!confirm(t("settings.resetConfirm"))) return;
    $("settings-dialog").close();
    resetMode = true;
    nameTouched = false;
    showWelcome();
  });

  // Welcome
  $("welcome-form").addEventListener("submit", onWelcomeSubmit);
  $("story-char").addEventListener("click", onStoryTap);
  $("welcome-login").addEventListener("click", doLogin);
  $("welcome-name").addEventListener("input", () => (nameTouched = true));
  $("welcome-cancel").addEventListener("click", () => {
    resetMode = false;
    if (state?.pet) apply(state);
  });
}

boot();
