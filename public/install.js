// Putting the game on the home screen (installing it as an app). Android's browsers hand the page an install
// prompt when they are ready to offer one; we keep it until the pet asks at the end of its introduction
// (coach.js), or until the player presses the button in Settings. Where no prompt comes (iPhone, an app
// that is already installed) there is nothing to offer, and nothing is shown.

let offer = null; // the browser's install prompt, kept for later
const watchers = new Set();
const changed = () => watchers.forEach((fn) => fn());

/** Running from the home screen already. */
export const installed = () => window.matchMedia?.("(display-mode: standalone)").matches === true || navigator.standalone === true;

/** The browser has offered to install the game, and it is not installed yet. */
export const canInstall = () => Boolean(offer) && !installed();

/** Call once at start-up, before the browser has had time to offer. */
export function initInstall() {
  // The service worker (notifications, and the page shown when there is no connection) is part of what makes
  // the game installable, so it is registered for everyone, not only once notifications are turned on.
  navigator.serviceWorker?.register("/sw.js").catch(() => {});
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault(); // no banner from the browser: the pet asks at its own moment
    offer = event;
    changed();
  });
  window.addEventListener("appinstalled", () => {
    offer = null;
    changed();
  });
}

/** Show the browser's own install dialog. → "accepted" | "dismissed" | "unavailable" */
export async function install() {
  if (!offer) return "unavailable";
  const event = offer;
  offer = null; // a prompt can be shown only once; the browser sends another if it wants to offer again
  let outcome = "dismissed";
  try {
    await event.prompt();
    outcome = (await event.userChoice)?.outcome === "accepted" ? "accepted" : "dismissed";
  } catch {
    /* treated as "not now" */
  }
  changed();
  return outcome;
}

/** fn() whenever canInstall() may have changed. */
export function onInstallChange(fn) {
  watchers.add(fn);
}
