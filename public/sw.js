// Service worker: shows the pet's notifications and brings the game forward when one is tapped, and shows a
// small page of the pet's own when there is no connection (which also lets the game be installed as an app).
// The game itself is never cached, so the page always comes fresh from the server.

const CACHE = "charatchi-offline-v1";
// Everything the offline page needs. The server sends pages with a strict policy (no inline styles), so its
// style sheet is a file of its own.
const OFFLINE_FILES = ["/offline.html", "/offline.css", "/assets/icon-192.png"];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  // Notifications matter more than the offline page: a failed download must not stop the worker installing.
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(OFFLINE_FILES.map((file) => new Request(file, { cache: "reload" }))))
      .catch(() => {}),
  );
});

self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
      await self.clients.claim();
    })(),
  ),
);

const cached = async (file) => (await caches.match(file, { ignoreSearch: true })) ?? Response.error();

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Always the network first. Only when it cannot be reached: the offline page in place of the game, and that
  // page's own files. Every other request is left to the browser.
  if (request.mode === "navigate") event.respondWith(fetch(request).catch(() => cached("/offline.html")));
  else if (OFFLINE_FILES.includes(url.pathname)) event.respondWith(fetch(request).catch(() => cached(url.pathname)));
});

self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data?.json() ?? {};
  } catch {
    /* an empty or odd push still has to show something */
  }
  event.waitUntil(
    self.registration.showNotification(String(message.title || "キャラっち"), {
      body: String(message.body ?? ""),
      icon: "/assets/icon-192.png",
      tag: message.tag ? String(message.tag) : undefined, // a newer notice of the same kind replaces the older one
      renotify: Boolean(message.tag),
      data: { open: ["plans", "invite"].includes(message.open) ? message.open : null }, // the sheet a tap opens
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const open = windows.find((w) => new URL(w.url).origin === self.location.origin);
      const sheet = event.notification.data?.open;
      if (open) {
        if (sheet === "plans") open.postMessage({ open: sheet });
        return open.focus();
      }
      // "invite" needs no sheet: the ticket is waiting on the home screen.
      return self.clients.openWindow(sheet === "plans" ? "/#plans" : "/");
    })(),
  );
});
