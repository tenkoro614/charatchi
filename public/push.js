// Notifications from the pet (Web Push): turning them on and off for this browser.
// The server decides when to send and what to say; sw.js shows it.
import { api } from "./api.js";
import { lang } from "./i18n.js";

let serverKey = null;

/** The server's public push key from /api/config; without one the feature is off. */
export function setPushKey(key) {
  serverKey = key || null;
}

const supported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

const keyBytes = (key) => Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

/** On iPhone and iPad a web page can only notify once it has been added to the Home Screen. */
export function needsHomeScreen() {
  const apple = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return apple && navigator.standalone !== true && !supported();
}

async function subscription() {
  const registration = await navigator.serviceWorker.getRegistration("/");
  return (await registration?.pushManager.getSubscription()) ?? null;
}

/** "off" (the server has none) | "unsupported" | "blocked" | "on" | "ready" (can be turned on) */
export async function pushStatus() {
  if (!serverKey) return "off";
  if (!supported()) return "unsupported";
  if (Notification.permission === "denied") return "blocked";
  if (Notification.permission !== "granted") return "ready";
  return (await subscription()) ? "on" : "ready";
}

async function subscribe() {
  const registration = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;
  const options = { userVisibleOnly: true, applicationServerKey: keyBytes(serverKey) };
  try {
    return await registration.pushManager.subscribe(options);
  } catch (error) {
    // A subscription made for another server key blocks a new one: drop it and try once more.
    const old = await registration.pushManager.getSubscription();
    if (!old) throw error;
    await old.unsubscribe();
    return registration.pushManager.subscribe(options);
  }
}

/** Ask the browser for permission, subscribe, and tell the server. The pet sends a hello to prove it works. */
export async function enablePush() {
  if ((await Notification.requestPermission()) !== "granted") return pushStatus();
  const sub = await subscribe();
  await api("/api/push/subscribe", { subscription: sub.toJSON(), lang: lang(), hello: true });
  return "on";
}

export async function disablePush() {
  const sub = await subscription();
  if (sub) {
    await api("/api/push/unsubscribe", { endpoint: sub.endpoint }).catch(() => {});
    await sub.unsubscribe();
  }
  return pushStatus();
}

/**
 * At start-up and when the language changes: tell the server this browser is still subscribed, and in which
 * language to write. Also repairs a subscription the server has lost, or one made for an older server key.
 */
export async function syncPush() {
  try {
    if ((await pushStatus()) !== "on") return;
    let sub = await subscription();
    const made = new Uint8Array(sub.options?.applicationServerKey ?? []);
    const wanted = keyBytes(serverKey);
    if (made.length && (made.length !== wanted.length || made.some((b, i) => b !== wanted[i]))) {
      await sub.unsubscribe();
      sub = await subscribe();
    }
    await api("/api/push/subscribe", { subscription: sub.toJSON(), lang: lang() });
  } catch {
    /* notifications are a nicety: never let them break the game */
  }
}
