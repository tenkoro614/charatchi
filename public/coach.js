// The first minutes with a new pet. The pet itself asks for things, one at a time: pat me, feed me a photo,
// play with me, talk to me. Its first photo makes it evolve while the player is still there, and only then
// does it explain the nightly diary and ask a guest to save it with Google. The apps it does not ask for
// (どうが, もちグラム, べんきょう, フリマ, カレンダー) wait until it is done, and it brings them up afterwards, a little at a
// time (public/app.js renderFirsts, speakOfFirsts). The last thing it asks for is its first outing on the map:
// it points at the map, and once it is out, at よびもどす, so nobody has to wait for it (waiting works too).
// With everything done, and only where the browser offers it (Android), it asks to be put on the home screen
// (public/install.js) before it says goodbye.
//
// The coach never locks the screen: it shows one line in the pet's speech bubble, points at one control, and
// moves on when the player has done the thing (or something later in the list).
import { t, lang } from "./i18n.js";
import { el } from "./fx.js";

// "install" is ours alone: the server's list (server/sim.mjs INTRO_STEPS) ends with the outing, and is never told of it.
const STEPS = ["pat", "feed", "play", "wait", "evolved", "save", "notify", "outing", "install"];
const DOTS = ["pat", "feed", "play", "evolved", "outing"];
const DOT_OF = { wait: "play", save: "evolved", notify: "evolved", install: "outing" }; // the steps that have no dot of their own
const NUDGE_MS = 14_000;
const index = (name) => STEPS.indexOf(name);

/**
 * host: {
 *   state(), isGuest(), away() (the home screen is not showing), quiet() (something else has the stage),
 *   bubbleOwner() → null | "coach" | other, say(text, opts), hideBubble(), cheer(),
 *   bar({ dots, filled, buttons, skip, note } | null), post(body) → state, apply(state),
 *   canNotify() → Promise<boolean>, enablePush(), saveWithGoogle() → "saved" | "switched" | "cancelled",
 *   cutscenePending(), signDown() (the pet is out and its signboard, with よびもどす, is showing),
 *   canInstall() (the browser offers to put the game on the home screen), install() → "accepted" | "dismissed" | "unavailable",
 *   stepped() (the guide moved on: what waits and what does not may have changed),
 *   marked() (the finger moved: our bar must keep clear of what it points at)
 * }
 */
export function createCoach(host) {
  let petId = null;
  let step = null; // where the player is; never behind what the server remembers
  let phase = 0;
  let shownKey = null; // which line of ours is in the bubble
  let shownAt = 0;
  let nudged = false;
  let barKey = null;
  let target = null;
  let farewell = null; // the last line, waiting for the bubble to be free
  let ending = false;
  let acting = false; // a button of ours is at work (sign-in, notifications)

  const finger = el("span", "coach-finger", "☝");
  finger.setAttribute("aria-hidden", "true");

  const running = () => {
    const s = host.state();
    return Boolean(s?.pet && s.intro && !s.intro.done && step && !ending);
  };

  function mark(id) {
    // The message box only shows once おはなし is open: until then, point at its icon.
    if (id === "chat-form" && !document.getElementById("home").classList.contains("talking")) id = "talk-btn";
    const node = id ? document.getElementById(id) : null;
    if (node === target) return;
    target?.classList.remove("coach-target");
    finger.remove();
    target = node;
    if (node) {
      node.classList.add("coach-target");
      finger.textContent = node.classList.contains("action") ? "👉" : "☝";
      node.append(finger);
    }
    host.marked?.();
  }

  function clear({ bubble = false } = {}) {
    mark(null);
    if (barKey !== null) host.bar(null);
    barKey = null;
    if (bubble && host.bubbleOwner() === "coach") host.hideBubble();
    shownKey = null;
  }

  /** The line, the control to point at and the buttons for where the player is now. */
  function card() {
    const s = host.state();
    const evolved = s.form.id > 0;
    switch (step) {
      case "pat":
        return { text: t("coach.pat", { name: s.pet.name }), nudge: t("coach.pat.nudge"), target: "character" };
      case "feed":
        return { text: t("coach.feed"), nudge: t("coach.feed.nudge"), target: "feed-btn" };
      case "play":
        return {
          text: t(s.intro.first === "queued" ? "coach.play.first" : "coach.play.tonight"),
          nudge: t("coach.play.nudge"),
          target: "play-btn",
        };
      case "wait":
        if (phase === 0) return { text: t("coach.wait"), nudge: t("coach.wait.nudge"), target: "chat-form" };
        return { text: t("coach.waiting") };
      case "evolved":
        if (phase === 0) {
          return { text: t(evolved ? "coach.evolved" : "coach.tonight"), buttons: [[t("coach.next"), () => setPhase(1), true]] };
        }
        return {
          text: t(evolved ? "coach.nightly" : "coach.nightly.first", { sleep: s.rules.sleepHour }),
          buttons: [[t("coach.ok"), () => leave("evolved"), true]],
        };
      case "save":
        return { text: t("coach.save"), buttons: [[t("coach.save.yes"), onSave, true], [t("coach.save.later"), onLater]] };
      case "notify":
        return { text: t("coach.notify"), buttons: [[t("coach.notify.yes"), onNotify, true], [t("coach.notify.no"), () => leave("notify")]] };
      case "outing":
        // Out: the pet is not there to speak, so the line is a note on our bar, and the finger is on よびもどす.
        if (s.pet.away) return host.signDown() ? { note: t("coach.outing.out"), target: "away-back" } : {};
        if (s.map?.back) return {}; // home again: it walks in and tells of its outing first
        return { text: t("coach.outing"), nudge: t("coach.outing.nudge"), target: "map-btn" };
      case "install":
        // The pet may still be telling of its outing: the answers wait until its question has been in the bubble.
        return { text: t("coach.install"), buttons: shownKey ? [[t("coach.install.yes"), onInstall, true], [t("coach.install.later"), onNotNow]] : [] };
      default:
        return null;
    }
  }

  function go(next, nextPhase = 0) {
    step = next;
    phase = nextPhase;
    nudged = false;
    shownKey = null;
    if (next !== "install") host.post({ step: next }).catch(() => {});
    host.stepped?.();
    tick();
  }

  function setPhase(next) {
    phase = next;
    nudged = false;
    shownKey = null;
    tick();
  }

  /** What comes after a step, skipping the asks that don't apply to this player or this browser. */
  async function leave(from) {
    if (from === "evolved" && host.isGuest()) return go("save");
    if (from !== "notify" && (await host.canNotify().catch(() => false))) return go("notify");
    if (host.state().map?.first) return go("outing"); // the last thing it asks for: its first outing
    wrapUp();
  }

  /** Everything is done. Where the game can be put on the home screen, the pet asks for that before its goodbye. */
  function wrapUp() {
    if (step !== "install" && host.canInstall?.()) return go("install");
    finish();
  }

  async function finish(line = "coach.done") {
    if (ending) return;
    ending = true;
    farewell = line;
    clear({ bubble: true });
    tick();
    try {
      host.apply(await host.post({ done: true }));
    } catch {
      /* the guide is over on this screen either way; a reload picks up at the last step */
    }
  }

  async function onSave() {
    if (acting) return;
    acting = true;
    let result = "cancelled";
    try {
      result = await host.saveWithGoogle();
    } finally {
      acting = false;
    }
    if (result !== "saved") return;
    host.say(t("coach.saved"), { ms: 2600 });
    host.cheer();
    leave("save");
  }

  function onLater() {
    host.say(t("coach.save.laterLine"), { ms: 3200 });
    leave("save");
  }

  async function onInstall() {
    if (acting) return;
    acting = true;
    let result = "dismissed";
    try {
      result = await host.install();
    } catch {
      /* a nicety, like notifications */
    } finally {
      acting = false;
    }
    // Turned down in the browser's own dialog: the offer is used up, so the pet promises nothing and just goes on.
    if (result === "accepted") {
      host.say(t("coach.installed"), { ms: 2600 });
      host.cheer();
    }
    finish();
  }

  function onNotNow() {
    host.say(t("coach.install.laterLine"), { ms: 3200 });
    finish();
  }

  async function onNotify() {
    if (acting) return;
    acting = true;
    try {
      await host.enablePush();
    } catch {
      /* notifications are a nicety */
    } finally {
      acting = false;
    }
    leave("notify");
  }

  /** Catch up with what has happened to the pet: its first evolution arriving, or never coming. */
  function resolve() {
    const s = host.state();
    const first = s.intro.first;
    if (index(step) < index("evolved") && first === "done" && s.form.id > 0 && !host.cutscenePending()) return go("evolved");
    if (step === "wait" && first !== "queued" && first !== "done") return go("evolved");
    if (step === "save" && !host.isGuest()) return void leave("save");
    // Its first outing is behind it (called back, waited for, or come home while the page was closed) and told.
    if (step === "outing" && !s.pet.away && !s.map?.back && s.map?.first === false) return void wrapUp();
    // The offer went away while the pet was asking (installed from the browser's own menu): nothing left to ask.
    if (step === "install" && !acting && !host.canInstall?.()) return void finish();
  }

  function paintBar(c) {
    const key = `${step}:${phase}:${lang()}:${c.note ?? ""}:${c.buttons?.length ?? 0}`;
    if (key === barKey) return;
    barKey = key;
    const at = DOTS.indexOf(DOT_OF[step] ?? step);
    host.bar({ dots: DOTS.length, filled: at < 0 ? DOTS.length : at + 1, buttons: c.buttons ?? [], note: c.note ?? "", skip: () => finish("coach.skipped") });
  }

  function tick() {
    if (farewell) {
      if (host.away() || host.quiet() || host.bubbleOwner()) return;
      host.say(t(farewell), { ms: 7000 });
      if (farewell === "coach.done") host.cheer();
      farewell = null;
      return;
    }
    if (!running()) return clear();
    if (host.away() || host.state().pet.asleep) return clear({ bubble: true });
    const c = card();
    if (!c) return clear({ bubble: true });
    mark(c.target ?? null);
    paintBar(c);
    if (host.quiet() || acting) return;
    const owner = host.bubbleOwner();
    if (!c.text) {
      // Nothing to say in the bubble just now (the pet is out, or busy coming home).
      if (owner === "coach") host.hideBubble();
      shownKey = null;
      return;
    }
    if (owner && owner !== "coach") return; // the pet is saying something else: wait for it
    const key = `${step}:${phase}:${lang()}:${c.text}`;
    if (owner === null || shownKey !== key) {
      // Typed (and voiced) the first time; put back quietly after the pet has said something else.
      host.say(c.text, { ms: Infinity, typing: shownKey !== key, tag: "coach" });
      if (shownKey !== key) {
        shownAt = Date.now();
        nudged = false;
      }
      shownKey = key;
      return;
    }
    if (c.nudge && !nudged && Date.now() - shownAt > NUDGE_MS) {
      nudged = true;
      host.say(c.nudge, { ms: Infinity, tag: "coach" });
      host.wave?.();
    }
  }

  setInterval(tick, 400);

  return {
    running,
    step: () => (running() ? step : null),

    /** After every state update. */
    sync() {
      const s = host.state();
      if (!s?.pet || !s.intro || s.intro.done) {
        petId = s?.pet?.id ?? null;
        if (step) {
          step = null;
          clear({ bubble: true });
        }
        ending = false;
        return;
      }
      if (ending) return;
      if (petId !== s.pet.id || !step) {
        petId = s.pet.id;
        step = s.intro.step;
        phase = 0;
        shownKey = null;
      } else if (index(s.intro.step) > index(step)) {
        step = s.intro.step;
        phase = 0;
      }
      resolve();
    },

    /**
     * The player did something: "pat", "feed" (and has read what the photo tasted like), "play", "chat",
     * "evolved" (has watched the evolution). True when that moved the guide on.
     */
    did(what) {
      if (!running()) return false;
      if (what === "pat" && step === "pat") return go("feed"), true;
      if (what === "feed" && index(step) <= index("feed")) return go("play"), true;
      if (what === "play" && step === "play") return go("wait"), resolve(), true;
      if (what === "chat" && step === "wait" && phase === 0) return setPhase(1), true;
      if (what === "evolved" && index(step) < index("evolved")) return go("evolved"), true;
      return false;
    },
  };
}
