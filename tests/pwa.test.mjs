// The game as an installable app (Android): the manifest and its icons, the service worker's offline page, the
// browser's install prompt (public/install.js), and where the pet asks for it (the end of public/coach.js).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import sharp from "sharp";
import { INTRO_STEPS } from "../server/sim.mjs";
import { dictionaries } from "../public/i18n.js";
import { MASKABLE_SIZES, makeMaskable } from "../scripts/make-pwa-icons.mjs";
import { startApp, request } from "./helpers.mjs";

const pub = (...parts) => path.join(import.meta.dirname, "..", "public", ...parts);
const read = (...parts) => fs.readFileSync(pub(...parts), "utf8");

test("the manifest is one a browser will install from: a name, a start page, standalone, and icons of both kinds", async () => {
  const manifest = JSON.parse(read("manifest.webmanifest"));
  assert.ok(manifest.name && manifest.short_name);
  assert.ok(manifest.short_name.length <= 12, "the name under the icon is not cut short");
  assert.deepEqual([manifest.id, manifest.start_url, manifest.scope, manifest.display], ["/", "/", "/", "standalone"]);
  assert.match(manifest.background_color, /^#[0-9a-f]{6}$/);
  assert.equal(manifest.theme_color, read("index.html").match(/<meta name="theme-color" content="([^"]+)">/)[1]);
  assert.match(read("index.html"), /<link rel="manifest" href="\/manifest\.webmanifest">/);
  for (const purpose of ["any", "maskable"]) {
    for (const size of [192, 512]) {
      const icon = manifest.icons.find((i) => i.purpose === purpose && i.sizes === `${size}x${size}`);
      assert.ok(icon, `${purpose} ${size}`);
      assert.equal(icon.type, "image/png");
      const meta = await sharp(pub(icon.src)).metadata();
      assert.deepEqual([meta.format, meta.width, meta.height, meta.hasAlpha], ["png", size, size, false], icon.src);
    }
  }
});

test("a maskable icon keeps all of the pet inside the circle Android promises not to cut", async () => {
  assert.deepEqual(MASKABLE_SIZES, [192, 512]);
  for (const size of MASKABLE_SIZES) {
    const file = pub("assets", `icon-maskable-${size}.png`);
    const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
    const px = (x, y) => [...data.subarray((y * info.width + x) * info.channels, (y * info.width + x) * info.channels + 3)];
    const corner = px(0, 0);
    // The kept circle is 80% of the icon wide. Everything on it and outside it is plain background.
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        if (Math.hypot(x - size / 2, y - size / 2) < size * 0.4) continue;
        const far = px(x, y).reduce((worst, v, i) => Math.max(worst, Math.abs(v - corner[i])), 0);
        assert.ok(far <= 6, `${size}: (${x},${y}) is ${px(x, y)}, not the background ${corner}`);
      }
    }
    // And it is the picture the script draws from the ordinary icon, not an older one.
    const fresh = await sharp(await makeMaskable(size)).raw().toBuffer();
    assert.equal(fresh.length, data.length);
    let off = 0;
    for (let i = 0; i < data.length; i++) off = Math.max(off, Math.abs(data[i] - fresh[i]));
    assert.ok(off <= 2, `icon-maskable-${size}.png matches scripts/make-pwa-icons.mjs`);
  }
});

/** Run public/sw.js the way a browser would, with a cache and a network of our own. */
function worker({ online = true } = {}) {
  const listeners = {};
  const stores = new Map();
  const fetched = [];
  const urlOf = (request) => new URL(typeof request === "string" ? request : request.url, "https://pet.example").pathname;
  const net = { online };
  const fetch = async (request) => {
    fetched.push(urlOf(request));
    if (!net.online) throw new TypeError("Failed to fetch");
    return { ok: true, from: "network", path: urlOf(request) };
  };
  const caches = {
    open: async (name) => {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name);
      return {
        addAll: async (requests) => {
          const got = await Promise.all(requests.map((r) => fetch(r))); // all or nothing, as in a browser
          got.forEach((res) => store.set(res.path, { ...res, from: "cache" }));
        },
      };
    },
    keys: async () => [...stores.keys()],
    delete: async (name) => stores.delete(name),
    match: async (request) => {
      for (const store of stores.values()) if (store.has(urlOf(request))) return store.get(urlOf(request));
      return undefined;
    },
  };
  const self = {
    location: { origin: "https://pet.example" },
    addEventListener: (type, fn) => (listeners[type] = fn),
    skipWaiting: () => {},
    clients: { claim: async () => {} },
    registration: {},
  };
  class FakeRequest {
    constructor(url) {
      this.url = new URL(url, "https://pet.example").href;
    }
  }
  vm.runInNewContext(read("sw.js"), { self, caches, fetch, URL, Request: FakeRequest, Response: { error: () => ({ ok: false, from: "error" }) } });
  const fire = async (type, event = {}) => {
    let waited = null;
    listeners[type]({ ...event, waitUntil: (p) => (waited = p) });
    await waited;
  };
  /** What the worker answers a request with, or null when it leaves the request to the browser. */
  const ask = async (pathname, { mode = "no-cors", method = "GET", origin = "https://pet.example" } = {}) => {
    let answer = null;
    listeners.fetch({ request: { url: origin + pathname, mode, method }, respondWith: (p) => (answer = p) });
    return answer && (await answer);
  };
  return { fire, ask, stores, fetched, net };
}

test("the service worker keeps only the offline page, and shows it only when the game cannot be reached", async () => {
  const sw = read("sw.js");
  const files = JSON.parse(sw.match(/const OFFLINE_FILES = (\[[^\]]+\]);/)[1]);
  const w = worker();
  await w.fire("install");
  await w.fire("activate");
  assert.deepEqual([...w.stores.values()].flatMap((store) => [...store.keys()]), files, "nothing else is kept on the device");
  assert.ok(!/cache\.put|\.add\(/.test(sw), "the game itself is never cached");

  // Online: the page comes from the server, as it always has.
  assert.deepEqual(await w.ask("/", { mode: "navigate" }), { ok: true, from: "network", path: "/" });
  // The game's own files, the API and other sites are none of the worker's business.
  for (const [pathname, options] of [["/app.js", {}], ["/api/state", {}], ["/api/intro", { method: "POST", mode: "navigate" }], ["/x.js", { origin: "https://www.gstatic.com" }]]) {
    assert.equal(await w.ask(pathname, options), null, pathname);
  }

  // Offline: the pet's own page in place of the game, with its style sheet and picture.
  w.net.online = false;
  assert.deepEqual(await w.ask("/?show=usa-day", { mode: "navigate" }), { ok: true, from: "cache", path: "/offline.html" });
  for (const file of files) assert.deepEqual(await w.ask(file), { ok: true, from: "cache", path: file }, file);
  assert.equal(await w.ask("/app.js"), null);

  // An older version's cache is cleared away.
  w.stores.set("charatchi-offline-v0", new Map());
  await w.fire("activate");
  assert.equal(w.stores.has("charatchi-offline-v0"), false);

  // A worker that could not download the offline page still installs (notifications need it), and fails plainly.
  const bare = worker({ online: false });
  await bare.fire("install");
  assert.deepEqual(await bare.ask("/", { mode: "navigate" }), { ok: false, from: "error" });
});

test("the offline page needs nothing the worker has not kept, and obeys the server's policy for pages", async () => {
  const html = read("offline.html");
  const files = JSON.parse(read("sw.js").match(/const OFFLINE_FILES = (\[[^\]]+\]);/)[1]);
  assert.ok(!/<script|<style|\sstyle=|\son[a-z]+=/.test(html), "no inline script or style: the policy forbids them");
  const wanted = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((u) => u !== "/");
  assert.ok(wanted.length >= 2);
  for (const url of wanted) assert.ok(files.includes(url), `${url} is kept for offline`);
  for (const file of files) assert.ok(fs.existsSync(pub(file)), file);
  assert.match(html, /<a class="retry" href="\/">/);
  assert.ok(!/\p{Extended_Pictographic}/u.test(html), "no emoji");

  const ctx = await startApp();
  try {
    const page = await request(ctx.port, "GET", "/offline.html");
    assert.equal(page.status, 200);
    assert.match(page.headers["content-security-policy"], /style-src 'self'/);
    for (const [file, type] of [["/offline.css", "text/css"], ["/sw.js", "text/javascript"], ["/manifest.webmanifest", "application/manifest+json"], ["/assets/icon-maskable-512.png", "image/png"]]) {
      const res = await request(ctx.port, "GET", file);
      assert.equal(res.status, 200, file);
      assert.ok(res.headers["content-type"].startsWith(type), file);
      assert.equal(res.headers["cache-control"], "no-cache", `${file} is checked with the server every time`);
    }
  } finally {
    await ctx.close();
  }
});

test("the browser's install prompt is kept until asked for, shown once, and gone once the game is installed", async () => {
  const listeners = {};
  const registered = [];
  let standalone = false;
  const before = { window: Object.getOwnPropertyDescriptor(globalThis, "window"), navigator: Object.getOwnPropertyDescriptor(globalThis, "navigator") };
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { addEventListener: (type, fn) => (listeners[type] = fn), matchMedia: () => ({ matches: standalone }) },
  });
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: { serviceWorker: { register: async (file) => void registered.push(file) } },
  });
  try {
    const { initInstall, canInstall, install, installed, onInstallChange } = await import("../public/install.js");
    let changes = 0;
    onInstallChange(() => changes++);
    initInstall();
    assert.deepEqual(registered, ["/sw.js"], "the worker is registered for everyone, not only with notifications");
    assert.equal(canInstall(), false);
    assert.equal(await install(), "unavailable");

    const offer = (outcome) => {
      const event = { prevented: false, prompts: 0, preventDefault: () => (event.prevented = true), prompt: async () => void event.prompts++, userChoice: Promise.resolve({ outcome }) };
      listeners.beforeinstallprompt(event);
      return event;
    };
    let event = offer("dismissed");
    assert.equal(event.prevented, true, "the browser's own banner is held back");
    assert.deepEqual([canInstall(), changes], [true, 1]);
    assert.equal(await install(), "dismissed");
    assert.deepEqual([event.prompts, canInstall(), changes], [1, false, 2]);
    assert.equal(await install(), "unavailable", "a prompt is shown only once");

    event = offer("accepted");
    assert.equal(await install(), "accepted");
    assert.equal(canInstall(), false);

    // Offered again, but the game is running from the home screen: nothing to ask.
    offer("accepted");
    assert.equal(canInstall(), true);
    standalone = true;
    assert.deepEqual([installed(), canInstall()], [true, false]);
    standalone = false;
    listeners.appinstalled();
    assert.equal(canInstall(), false);
  } finally {
    for (const [name, descriptor] of Object.entries(before)) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  }
});

test("the pet asks to be put on the home screen as the very last thing of its introduction, and Settings keeps the offer", async () => {
  const coach = read("coach.js");
  const app = read("app.js");
  const html = read("index.html");
  // After the outing, and known to the page alone: the server's steps still end with the outing.
  assert.match(coach, /const STEPS = \[[^\]]*"outing", "install"\];/);
  assert.equal(INTRO_STEPS.includes("install"), false);
  assert.match(coach, /if \(next !== "install"\) host\.post\(\{ step: next \}\)/);
  // Every ending of the guide but "skip" passes through the ask, and only where the browser offers to install.
  assert.match(coach, /function wrapUp\(\) \{\s*if \(step !== "install" && host\.canInstall\?\.\(\)\) return go\("install"\);\s*finish\(\);\s*\}/);
  assert.equal(coach.split("wrapUp();").length, 3, "from the outing, and from the asks before it when there is no outing left");
  assert.match(coach, /skip: \(\) => finish\("coach\.skipped"\)/);
  // The answers show only once the question has been asked (the pet first tells of its outing).
  assert.match(coach, /return \{ text: t\("coach\.install"\), buttons: shownKey \? \[\[t\("coach\.install\.yes"\), onInstall, true\], \[t\("coach\.install\.later"\), onNotNow\]\] : \[\] \};/);
  assert.match(coach, /const key = `\$\{step\}:\$\{phase\}:\$\{lang\(\)\}:\$\{c\.note \?\? ""\}:\$\{c\.buttons\?\.length \?\? 0\}`;/);
  // Both answers end the guide; if the offer goes away by itself, so does the question.
  assert.match(coach, /if \(step === "install" && !acting && !host\.canInstall\?\.\(\)\) return void finish\(\);/);
  for (const handler of ["onInstall", "onNotNow"]) {
    const body = coach.slice(coach.indexOf(`function ${handler}()`), coach.indexOf("\n  }\n", coach.indexOf(`function ${handler}()`)));
    assert.match(body, /finish\(\);$/, handler);
  }
  // The page hands the guide the browser's offer, and listens for it before anything else at start-up.
  assert.match(app, /import \{ initInstall, canInstall, install, onInstallChange \} from "\.\/install\.js";/);
  assert.match(app, /async function boot\(\) \{\s*initInstall\(\);/);
  assert.match(app, /saveWithGoogle,\s*canInstall,\s*install,/);
  // Settings: a button that shows only while there is an offer.
  const dialog = html.slice(html.indexOf('id="settings-dialog"'), html.indexOf("</dialog>", html.indexOf('id="settings-dialog"')));
  assert.match(dialog, /<button type="button" class="ghost-btn wide" id="install-btn" data-i18n="settings\.install" hidden>/);
  assert.match(app, /\$\("install-btn"\)\.hidden = !state\?\.pet \|\| !canInstall\(\);/);
  assert.match(app, /onInstallChange\(renderInstall\);/);
  // The words, in both languages, with no emoji.
  for (const lang of ["ja", "en"]) {
    for (const key of ["coach.install", "coach.install.yes", "coach.install.later", "coach.install.laterLine", "coach.installed", "settings.install", "settings.installed"]) {
      assert.ok(dictionaries[lang][key], `${lang} ${key}`);
      assert.ok(!/\p{Extended_Pictographic}/u.test(dictionaries[lang][key]), `${lang} ${key} has no emoji`);
    }
  }
  for (const key of ["coach.install", "coach.install.laterLine", "coach.installed"]) assert.ok([...dictionaries.ja[key]].length <= 60, `${key} fits the bubble`);
  assert.match(dictionaries.ja["coach.install"], /ホームがめん/);
  assert.match(dictionaries.en["coach.install"], /home screen/);

  // The server does not know the step, which is why the page never sends it.
  const ctx = await startApp();
  try {
    await ctx.post("/api/pet", { name: "モチ", intro: true });
    await ctx.post("/api/intro", { step: "outing" });
    assert.equal((await ctx.post("/api/intro", { step: "install" })).body.error, "invalid");
    const done = (await ctx.post("/api/intro", { done: true })).body.intro;
    assert.deepEqual([done.step, done.done], ["outing", true]);
  } finally {
    await ctx.close();
  }
});
