// Service worker: shows the pet's notifications and brings the game forward when one is tapped.
// It caches nothing, so the page always comes fresh from the server.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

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
