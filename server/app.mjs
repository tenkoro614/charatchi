// HTTP server: routes, JSON parsing, security headers, static + media serving, per-player games, turbo settle.
import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { RULES, DAY, stageForAge } from "./rules.mjs";
import { gameTime, setSpeed, settleTurbo, catchUpTarget, nextChange, cleanTz } from "./clock.mjs";
import { AppError } from "./errors.mjs";
import {
  createSave, advance, settleTrips, publicState, journalView, readDiary as markDiaryRead, openWatch, cleanName, applyFeed, applyChat, applyPlay, applyPat, applyWatch, applyStudy,
  assertCanFeed, assertAwake, nextId, currentForm, petAge, memoryView, tzOf, liveDayKey, queueFirstEvolution, INTRO_STEPS,
} from "./sim.mjs";
import { createStore } from "./store.mjs";
import { createJobRunner } from "./jobs.mjs";
import { decodeDataUrl, preparePhoto } from "./images.mjs";
import { personaContext, describeGame } from "./context.mjs";
import { addPlan, editPlan, removePlan, plansView, planView, askStop, plansAfter, markLater, markSeen, mayReact, whenFrom } from "./plans.mjs";
import { playRecord, playNames } from "./plays.mjs";
import { earn, shopView, placeOrder, cancelOrder, openOrder, setThing } from "./shop.mjs";
import { startTrip, callBack, markTripSeen, readTrips } from "./map.mjs";
import {
  FEED_SCHEMA, feedSystem, feedUser, readFeed, CHAT_SCHEMA, chatSystem, chatUser, readChat,
  PLAY_SCHEMA, playSystem, playUser, readPlayNote,
  PLAN_REACT_SCHEMA, planReactSystem, planReactUser, readPlanReact,
  WATCH_SCHEMA, watchSystem, watchUser, readWatchNote, REMARK_SCHEMA, remarkSystem, remarkUser,
} from "./prompts.mjs";
import { playerDirName } from "./auth.mjs";
import { createShows, cleanComment } from "./shows.mjs";
import { createTally } from "./tally.mjs";
import { episodeOf } from "../public/shows/feed.js";
import sharp from "sharp";
import { cleanSubscription } from "./push.mjs";
import { markMet, FIRSTS } from "./firsts.mjs";
import { readSns, likePost } from "./sns.mjs";
import { pushState, addDevice, removeDevice, collectNotices, wordNotice } from "./notify.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PUBLIC_DIR = path.resolve(HERE, "..", "public");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".gif": "image/gif",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8",
};

const LOOPBACK = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;
const SHOW_AVATAR = /^\/media\/shows\/(c[0-9a-f]{12})\.webp$/;
const MEDIA = /^\/media\/(forms\/(\d{1,6})\/([a-z-]+)\.png|memories\/(m\d+)(_t)?\.jpg|forms\/(\d{1,6})\/room\.jpg)$/;
const FORM_FILES = new Set(["happy", "sad", "sick", "sleepy", "in-bed", "hungry", "playing", "angry", "neutral", "sheet"]);

/** The games that are a page of their own: 2048, and the sound novel. */
const FRAMED_PAGES = new Set(["/games/2048/index.html", "/games/shiwayose/index.html"]);

function csp(auth, { framedBySelf = false } = {}) {
  const fb = auth.enabled ? auth.clientConfig : null;
  const script = ["'self'", ...(fb ? ["https://www.gstatic.com", "https://apis.google.com"] : [])];
  const connect = [
    "'self'",
    ...(fb
      ? ["https://identitytoolkit.googleapis.com", "https://securetoken.googleapis.com", "https://www.googleapis.com", "https://www.gstatic.com"]
      : []),
  ];
  const parts = [
    "default-src 'self'",
    `img-src 'self' data: blob:${fb ? " https://lh3.googleusercontent.com" : ""}`,
    "style-src 'self'",
    `script-src ${script.join(" ")}`,
    `connect-src ${connect.join(" ")}`,
    "object-src 'none'",
    "base-uri 'none'",
    // Only the two bundled game pages may be framed, and only by this site (the Play sheet shows them).
    `frame-ancestors ${framedBySelf ? "'self'" : "'none'"}`,
    "form-action 'none'",
  ];
  if (fb) parts.push(`frame-src 'self' https://${fb.authDomain} https://accounts.google.com https://apis.google.com`);
  return parts.join("; ");
}

export function createApp({ config, llm, fal, auth, push = null, now = Date.now, log = console }) {
  const dataDir = path.resolve(config.dataDir);
  const shows = createShows({ dir: dataDir, now, log }); // Mochi TV: the likes and comments every player shares
  const tally = createTally({ dir: dataDir, log }); // how many times every game and episode has been played, all players together
  const publicDir = config.publicDir ?? PUBLIC_DIR;
  const assetsDir = path.join(publicDir, "assets");
  const players = new Map(); // dirName → player
  const loading = new Map();

  const pushOn = Boolean(push?.publicKey);
  const sending = new Set(); // notifications on their way to a push service

  // How many players may start without signing in: each one can cost a few calls to the AI services.
  const guestStarts = { all: [], byIp: new Map() };
  function allowGuest(req) {
    const t = now();
    const recent = (list) => list.filter((at) => t - at < DAY);
    const ip = String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim() || req.socket.remoteAddress || "?";
    guestStarts.all = recent(guestStarts.all);
    const mine = recent(guestStarts.byIp.get(ip) ?? []);
    if (guestStarts.all.length >= (config.guestsPerDay ?? 500) || mine.length >= (config.guestsPerIp ?? 20)) throw new AppError("guestLimit");
    mine.push(t);
    guestStarts.all.push(t);
    guestStarts.byIp.set(ip, mine);
    if (guestStarts.byIp.size > 5000) {
      for (const [key, list] of guestStarts.byIp) if (!recent(list).length) guestStarts.byIp.delete(key);
    }
  }

  const providers = () => ({
    llm: llm.configured,
    fal: fal.configured,
    llmModel: llm.model,
    falModel: fal.imageModel,
    turbo: Boolean(config.turbo),
  });

  // ------------------------------------------------------------ players

  function playerDir(user) {
    return user.local ? dataDir : path.join(dataDir, "users", playerDirName(user.uid));
  }

  async function getPlayer(user) {
    const dir = playerDir(user);
    const key = path.relative(dataDir, dir) || ".";
    if (players.has(key)) return players.get(key);
    if (loading.has(key)) return loading.get(key);
    const promise = (async () => {
      const store = createStore(dir, { log });
      const player = { key, store, state: null, feeding: false, chats: 0 };
      player.state = await store.load(now());
      player.jobs = createJobRunner({
        getState: () => player.state,
        store,
        llm,
        fal,
        assetsDir,
        now,
        log,
        onChange: () => announce(player, { save: true }),
      });
      player.jobs.recover();
      players.set(key, player);
      if (!user.local && user.email) {
        await fs.mkdir(dir, { recursive: true });
        await fs.writeFile(path.join(dir, "profile.json"), JSON.stringify({ uid: user.uid, email: user.email })).catch(() => {});
      }
      return player;
    })();
    loading.set(key, promise);
    try {
      return await promise;
    } finally {
      loading.delete(key);
    }
  }

  /** Load every saved player so bedtime/morning and night jobs run even when nobody has the page open. */
  async function loadAll() {
    if (!auth.enabled) {
      await getPlayer({ uid: "local", local: true });
      return;
    }
    let entries = [];
    try {
      entries = await fs.readdir(path.join(dataDir, "users"), { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const guest = entry.name.startsWith("g-");
      if (!entry.isDirectory() || !(guest || entry.name.startsWith("u-"))) continue;
      const key = path.join("users", entry.name);
      if (players.has(key)) continue;
      const store = createStore(path.join(dataDir, key), { log });
      const player = { key, store, state: await store.load(now()).catch(() => null), feeding: false, chats: 0 };
      if (!player.state) continue;
      // A guest who never signed in and has not come back for a long time is gone: the pet has nobody to return to.
      if (guest && now() - (player.state.clock?.seen ?? 0) > RULES.guest.keepDays * DAY) {
        await fs.rm(path.join(dataDir, key), { recursive: true, force: true }).catch(() => {});
        continue;
      }
      player.jobs = createJobRunner({
        getState: () => player.state, store, llm, fal, assetsDir, now, log,
        onChange: () => announce(player, { save: true }),
      });
      player.jobs.recover();
      players.set(key, player);
    }
  }

  function sync(player, { visit = true } = {}) {
    const state = player.state;
    if (!state) return;
    const realNow = now();
    // A page holding /api/wait open is still here, however long its answer takes: turbo keeps running for it.
    if (player.waiting > 0) state.clock.seen = realNow;
    const settled = settleTurbo(state.clock, realNow);
    if (visit) state.clock.seen = realNow;
    const target = gameTime(state.clock, realNow);
    advance(state, target);
    if (visit) earn(state, "welcome", state.sim.t); // opening the game earns a はなまる, once a day (shop.mjs)
    if (settled) catchUp(state, realNow); // turbo stopped by itself: back to the real time of day
    if (player.jobs.hasQueued()) player.jobs.kick();
    announce(player);
    player.store.save(state);
  }

  /** Skips the game ahead (meters frozen, as a turbo jump does) until its clock reads the real hour again. */
  function catchUp(state, realNow) {
    const target = catchUpTarget(state.clock, realNow);
    if (target == null) return;
    advance(state, target, { frozen: true });
    state.clock.anchorGame = target;
    state.clock.anchorReal = realNow;
  }

  // ------------------------------------------------------------ notifications

  /** Send one notice to every device of a player; a device whose browser dropped the subscription is forgotten. */
  function deliver(player, state, notice, devices = state.push.subs) {
    for (const device of [...devices]) {
      const { message, options } = wordNotice(notice, state, device.lang);
      const job = Promise.resolve()
        .then(() => push.send(device, message, options))
        .then((result) => {
          if (result === "gone" && player.state === state && removeDevice(state, device.endpoint)) player.store.save(state);
        })
        .catch((error) => log.error("push failed:", error))
        .finally(() => sending.delete(job));
      sending.add(job);
    }
  }

  /** Tell an absent player what just happened (see notify.mjs for what counts). */
  function announce(player, { save = false } = {}) {
    const state = player.state;
    if (!pushOn || !state?.push?.subs.length) return;
    try {
      const notices = collectNotices(state, now());
      for (const notice of notices) deliver(player, state, notice);
      if (save && notices.length) player.store.save(state);
    } catch (error) {
      log.error("notify failed:", error);
    }
  }

  async function settlePushes() {
    while (sending.size) await Promise.allSettled([...sending]);
  }

  // ------------------------------------------------------------ a guest signs in

  const userView = (user) => (!user || user.local ? null : user.guest ? { guest: true } : { name: user.name, email: user.email });

  const brief = (player) => ({
    name: player.state.pet.name,
    day: petAge(player.state, player.state.sim.t),
    form: currentForm(player.state).name,
    photos: player.state.memories.length,
  });

  /** Stop using a player's save (and delete it). */
  async function forget(player, user) {
    await player.store.flush();
    player.state = null;
    players.delete(player.key);
    await shows.forget(player.key);
    await fs.rm(playerDir(user), { recursive: true, force: true });
  }

  /**
   * A guest signed in with Google: the pet they raised as a guest becomes the account's pet.
   * If the account already has one, the player chooses which to keep ("guest" or "account"); the other is deleted.
   * Returns which save the account now has.
   */
  async function adoptGuest(guest, user, keep) {
    const from = await getPlayer(guest);
    const to = await getPlayer(user);
    if (!from.state) {
      await forget(from, guest);
      return "account";
    }
    if (to.state) {
      if (keep !== "guest" && keep !== "account") {
        throw new AppError("saveConflict", { extra: { guest: brief(from), account: brief(to) } });
      }
      if (keep === "account") {
        await forget(from, guest);
        return "account";
      }
    }
    // A diary or an evolution in the middle of being made would be lost in the move: let it finish first.
    for (const player of [from, to]) {
      if (!player.jobs.running) continue;
      let timer;
      await Promise.race([
        player.jobs.running.catch(() => {}),
        new Promise((resolve) => { timer = setTimeout(resolve, config.moveWaitMs ?? 6000); }),
      ]);
      clearTimeout(timer);
      if (player.jobs.running) throw new AppError("moving");
    }
    await from.store.flush();
    await to.store.flush();
    from.state = null;
    to.state = null;
    players.delete(from.key);
    players.delete(to.key);
    const source = playerDir(guest);
    const target = playerDir(user);
    // Copy, then delete: some storage (a mounted bucket) cannot rename a folder that has files in it.
    await fs.rm(target, { recursive: true, force: true });
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.cp(source, target, { recursive: true });
    await fs.rm(source, { recursive: true, force: true });
    await getPlayer(user);
    return "guest";
  }

  function requireState(player) {
    if (!player.state) throw new AppError("noPet");
    return player.state;
  }

  const view = (player) => publicState(player.state, now(), providers());
  /** The pet's plan that what was just done together fulfils, if it had one for now (plans.mjs), as the page gets it. */
  const planDone = (state, type, ref = null) => {
    const plan = plansAfter(state, state.sim.t, { type, ref });
    if (plan) earn(state, "plan", state.sim.t); // a plan kept together earns a はなまる for the shop (shop.mjs)
    return plan ? { planDone: planView(state, plan, state.sim.t) } : {};
  };
  /** Every episode as the phone lists it: likes and comments (shows.mjs), and how often it has been watched. */
  async function showList(player) {
    const plays = await tally.of("shows");
    return (await shows.summary(player.key)).map((s) => ({ ...s, plays: plays[s.id] ?? 0 }));
  }

  // ------------------------------------------------------------ HTTP helpers

  function reply(res, status, body, headers = {}) {
    const data = Buffer.from(JSON.stringify(body));
    res.writeHead(status, {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Length": data.length,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      ...headers,
    });
    res.end(data);
  }

  async function readJson(req, limit) {
    const type = String(req.headers["content-type"] ?? "").split(";")[0].trim().toLowerCase();
    if (type !== "application/json") throw new AppError("invalid", { status: 415 });
    const declared = Number(req.headers["content-length"] ?? 0);
    if (declared > limit) throw new AppError("tooLarge");
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > limit) throw new AppError("tooLarge");
      chunks.push(chunk);
    }
    const text = Buffer.concat(chunks).toString("utf8").trim();
    if (!text) return {};
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      throw new AppError("invalid");
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new AppError("invalid");
    return body;
  }

  const langOf = (body) => (body.lang === "en" ? "en" : "ja");
  const isSecure = (req) => req.socket.encrypted || String(req.headers["x-forwarded-proto"] ?? "") === "https";

  // ------------------------------------------------------------ API

  /** One pass for every saved player: catch clocks up, start night jobs, wait for them (up to maxWaitMs). */
  async function runCron(maxWaitMs) {
    await loadAll();
    tickAll();
    const active = () => [...players.values()].filter((p) => p.jobs.running);
    const started = active().length;
    const deadline = now() + maxWaitMs;
    while (active().length && now() < deadline) {
      let timer;
      await Promise.race([
        Promise.all(active().map((p) => p.jobs.running)).catch(() => {}),
        new Promise((resolve) => { timer = setTimeout(resolve, Math.max(0, Math.min(5000, deadline - now()))); }),
      ]);
      clearTimeout(timer);
    }
    await settlePushes(); // the host may stop the CPU once this request is answered
    await Promise.all([...players.values()].map((p) => p.store.flush()));
    return { players: players.size, jobs: started, unfinished: active().length };
  }

  function tickAll() {
    for (const player of players.values()) {
      try {
        sync(player, { visit: false });
      } catch (error) {
        log.error("tick failed:", error);
      }
    }
  }

  function cronAllowed(req) {
    const secret = String(config.cronSecret ?? "");
    const given = String(req.headers["x-cron-secret"] ?? "");
    if (secret.length < 16 || given.length !== secret.length) return false;
    return crypto.timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  }

  async function handleApi(req, res, url) {
    const route = `${req.method} ${url.pathname}`;
    let player = null;
    // Saves are written before a POST is answered: a host that pauses the CPU between requests
    // (Cloud Run) would otherwise leave a debounced save waiting until the next request.
    const send = async (response, status, payload, headers) => {
      if (req.method === "POST" && player) await player.store.flush();
      return reply(response, status, payload, headers);
    };
    const post = req.method === "POST";
    const body = post ? await readJson(req, url.pathname === "/api/feed" ? 12 * 1024 * 1024 : 32 * 1024) : {};

    // Routes that work without a signed-in player.
    if (route === "GET /api/config") {
      const user = auth.userFor(req);
      const fresh = auth.renew(user);
      return send(res, 200, {
        auth: auth.clientConfig,
        user: userView(user),
        providers: providers(),
        push: pushOn ? { key: push.publicKey } : null,
      }, fresh ? { "Set-Cookie": auth.cookieHeader(fresh, { secure: isSecure(req), guest: user.guest === true }) } : {});
    }
    // Start playing without signing in.
    if (route === "POST /api/guest") {
      const existing = auth.userFor(req);
      if (existing) return send(res, 200, { user: userView(existing) });
      if (!auth.guests) throw new AppError("auth");
      allowGuest(req);
      const { user, cookie } = auth.newGuest();
      return send(res, 200, { user: userView(user) }, {
        "Set-Cookie": auth.cookieHeader(cookie, { secure: isSecure(req), guest: true }),
      });
    }
    if (route === "POST /api/session") {
      const current = auth.userFor(req);
      const { user, cookie } = await auth.signIn(body.idToken);
      const kept = current?.guest ? await adoptGuest(current, user, body.keep) : null;
      return send(res, 200, { user: userView(user), kept }, {
        "Set-Cookie": auth.cookieHeader(cookie, { secure: isSecure(req) }),
      });
    }
    if (route === "POST /api/logout") {
      return send(res, 200, { ok: true }, { "Set-Cookie": auth.cookieHeader("", { clear: true, secure: isSecure(req) }) });
    }

    if (route === "POST /api/cron/tick") {
      if (!cronAllowed(req)) throw new AppError("notFound");
      return send(res, 200, await runCron(config.cronWaitMs ?? 25 * 60_000));
    }

    const user = auth.userFor(req);
    if (!user) throw new AppError("auth");
    player = await getPlayer(user);
    sync(player);

    switch (route) {
      // Held open while this player's diary/evolution job runs, so the page hears the moment it is done
      // (and a host that only gives CPU to open requests keeps working on it).
      case "GET /api/wait": {
        if (!player.state) return send(res, 200, { pet: null, providers: providers() });
        // The same goes for the note the pet writes after a game: the page asks here right after the game.
        const running = player.jobs.running;
        const writing = player.notes?.size ? Promise.all([...player.notes]) : null;
        if (running || writing) {
          let timer;
          // In turbo the next morning or bedtime can come before the job is done: answer then, so the page sees
          // the pet wake up (or go to bed) on time instead of when the diary happens to be finished.
          const clock = player.state.clock;
          const gameNow = gameTime(clock, now());
          const untilChange = (nextChange(gameNow, tzOf(player.state)) - gameNow) / clock.speed + 50;
          player.waiting = (player.waiting ?? 0) + 1;
          try {
            await Promise.race([
              Promise.all([running?.catch(() => {}), writing]),
              new Promise((resolve) => { timer = setTimeout(resolve, Math.min(config.waitMs ?? 40_000, untilChange)); }),
              new Promise((resolve) => req.once("close", resolve)),
            ]);
          } finally {
            clearTimeout(timer);
            player.waiting -= 1;
            // The page was here until this moment, whether it gets its answer now or has just left.
            if (player.state) player.state.clock.seen = Math.max(player.state.clock.seen, now());
          }
          if (!player.state) return send(res, 200, { pet: null, providers: providers() });
          sync(player);
          if (writing) await player.store.flush(); // a GET is not saved before it is answered; the note must be
        }
        return send(res, 200, view(player));
      }

      case "GET /api/state":
        if (!player.state) return send(res, 200, { pet: null, providers: providers() });
        return send(res, 200, view(player));

      case "POST /api/pet": {
        if (player.state && body.reset !== true) throw new AppError("petExists");
        const devices = player.state?.push?.subs ?? [];
        // Only a player's first pet walks them through the first minutes (and evolves from its first photo).
        const intro = body.intro === true && !player.state;
        if (player.state) {
          player.state = null;
          await shows.forget(player.key); // the old pet's comments on Mochi TV go with it
          await player.store.reset();
        }
        player.state = createSave({ name: body.name, realNow: now(), tz: cleanTz(body.tz) ?? undefined, intro });
        if (devices.length) pushState(player.state).subs = devices; // a new pet keeps calling the same devices
        await player.store.save(player.state, { immediate: true });
        return send(res, 200, view(player));
      }

      case "POST /api/pet/name": {
        const state = requireState(player);
        state.pet.name = cleanName(body.name);
        await player.store.save(state, { immediate: true });
        return send(res, 200, view(player));
      }

      // How far the pet has walked its new player through the first minutes.
      case "POST /api/intro": {
        const state = requireState(player);
        if (state.intro && !state.intro.done) {
          if (body.done === true) state.intro.done = true;
          else if (INTRO_STEPS.includes(body.step)) state.intro.step = body.step;
          else throw new AppError("invalid");
          await player.store.save(state, { immediate: true });
        }
        return send(res, 200, view(player));
      }

      // The player opened an app for the first time, or the pet explained はなまる (firsts.mjs).
      case "POST /api/met": {
        const state = requireState(player);
        if (!FIRSTS.includes(body.what)) throw new AppError("invalid");
        markMet(state, body.what);
        await player.store.save(state, { immediate: true });
        return send(res, 200, view(player));
      }

      case "POST /api/feed":
        return send(res, 200, await feed(player, body));

      case "POST /api/chat":
        return send(res, 200, await chat(player, body, user));

      case "POST /api/play": {
        const state = requireState(player);
        const { delta, event } = applyPlay(state, state.sim.t, body.game, body.result);
        const kept = planDone(state, "game", event.game);
        await player.store.save(state, { immediate: true });
        await tally.add("games", event.game);
        notePlay(player, state, event);
        return send(res, 200, { delta, ...kept, state: view(player) });
      }

      // Mochi TV: the pet watches an episode on its phone (public/shows/, public/watch.js).
      case "GET /api/shows": {
        const state = requireState(player);
        const watched = Object.fromEntries(Object.values(state.watched ?? {}).map((seen) => [seen.show, seen.count]));
        return send(res, 200, { shows: await showList(player), watched });
      }

      // How many times each game has been played, by everybody (the Play sheet shows it under each game).
      case "GET /api/games": {
        requireState(player);
        return send(res, 200, { plays: await tally.of("games") });
      }

      case "GET /api/shows/comments": {
        requireState(player);
        return send(res, 200, { comments: await shows.comments(String(url.searchParams.get("show")), player.key) });
      }

      // A video started playing: the number on the どうが icon no longer counts it.
      case "POST /api/watch/start": {
        const state = requireState(player);
        openWatch(state, body.show);
        await player.store.save(state);
        return send(res, 200, { state: view(player) });
      }

      case "POST /api/watch": {
        const state = requireState(player);
        const { delta, first, enough, seen } = applyWatch(state, state.sim.t, body.show);
        const kept = planDone(state, "video");
        await player.store.save(state, { immediate: true });
        await tally.add("shows", seen.show);
        if (first) noteWatch(player, state, seen, user);
        return send(res, 200, { delta, first, enough, ...kept, state: view(player) });
      }

      // カレンダー: the calendar (server/plans.mjs, public/plans.js).
      case "GET /api/plans": {
        const state = requireState(player);
        return send(res, 200, plansView(state, state.sim.t, url.searchParams.get("from"), url.searchParams.get("to")));
      }

      case "POST /api/plans": {
        const state = requireState(player);
        const plan = addPlan(state, state.sim.t, body, { guest: user.guest === true });
        notePlan(player, state, plan);
        await player.store.save(state, { immediate: true });
        return send(res, 200, { plan: planView(state, plan, state.sim.t), state: view(player) });
      }

      case "POST /api/plans/edit": {
        const state = requireState(player);
        const plan = editPlan(state, state.sim.t, body.id, body);
        await player.store.save(state, { immediate: true });
        return send(res, 200, { plan: planView(state, plan, state.sim.t), state: view(player) });
      }

      // The player asks the pet to drop one of its own plans; it lets it go in tonight's diary.
      case "POST /api/plans/stop": {
        const state = requireState(player);
        const plan = askStop(state, state.sim.t, body.id);
        await player.store.save(state, { immediate: true });
        return send(res, 200, { plan: planView(state, plan, state.sim.t), state: view(player) });
      }

      // The page showed the day's greeting, or asked how a plan went: it is not said twice.
      case "POST /api/plans/seen": {
        const state = requireState(player);
        markSeen(state, state.sim.t, { greet: body.greet === true, ask: body.ask ?? null });
        await player.store.save(state, { immediate: true });
        return send(res, 200, { state: view(player) });
      }

      // あとでね: the invitation's ticket folds away (it can still be taken up from the calendar or the app itself).
      case "POST /api/plans/later": {
        const state = requireState(player);
        markLater(state, state.sim.t, body.id);
        await player.store.save(state, { immediate: true });
        return send(res, 200, { state: view(player) });
      }

      case "POST /api/plans/delete": {
        const state = requireState(player);
        removePlan(state, body.id);
        await player.store.save(state, { immediate: true });
        return send(res, 200, { state: view(player) });
      }

      // おかいもの (shop.mjs): the shop, an order, a cancellation, opening a box, wearing or placing a thing.
      case "GET /api/shop": {
        const state = requireState(player);
        return send(res, 200, shopView(state, state.sim.t));
      }

      case "POST /api/shop/order": {
        const state = requireState(player);
        assertAwake(state, state.sim.t);
        const { order } = placeOrder(state, state.sim.t, body.item);
        await player.store.save(state, { immediate: true });
        return send(res, 200, { order: { order: order.id, item: order.item, dayKey: order.dayKey }, shop: shopView(state, state.sim.t), state: view(player) });
      }

      case "POST /api/shop/cancel": {
        const state = requireState(player);
        cancelOrder(state, state.sim.t, body.order);
        await player.store.save(state, { immediate: true });
        return send(res, 200, { shop: shopView(state, state.sim.t), state: view(player) });
      }

      case "POST /api/shop/open": {
        const state = requireState(player);
        assertAwake(state, state.sim.t);
        const opened = openOrder(state, state.sim.t, body.order);
        await player.store.save(state, { immediate: true });
        return send(res, 200, { opened, shop: shopView(state, state.sim.t), state: view(player) });
      }

      case "POST /api/shop/thing": {
        const state = requireState(player);
        assertAwake(state, state.sim.t);
        setThing(state, body.item, { worn: body.worn });
        await player.store.save(state, { immediate: true });
        return send(res, 200, { shop: shopView(state, state.sim.t), state: view(player) });
      }

      // マップ (map.mjs, public/map.js): the pet leaves for a spot, is called back, and its homecoming was shown.
      case "POST /api/map/go": {
        const state = requireState(player);
        const trip = startTrip(state, state.sim.t, body.to);
        await player.store.save(state, { immediate: true });
        return send(res, 200, { trip: trip.id, state: view(player) });
      }

      case "POST /api/map/back": {
        const state = requireState(player);
        const trip = callBack(state, state.sim.t);
        settleTrips(state, state.sim.t);
        await player.store.save(state, { immediate: true });
        return send(res, 200, { trip: trip.id, reached: trip.reached, state: view(player) });
      }

      case "POST /api/map/seen": {
        const state = requireState(player);
        markTripSeen(state, body.trip);
        await player.store.save(state, { immediate: true });
        return send(res, 200, { state: view(player) });
      }

      // Study: a lesson to watch and an exam to sit, per topic (public/study/, public/study.js).
      case "GET /api/study": {
        const state = requireState(player);
        return send(res, 200, { study: state.study ?? {} });
      }

      case "POST /api/study": {
        const state = requireState(player);
        const passedBefore = state.study?.[String(body.topic)]?.passed === true;
        const { delta, result, progress, enough } = applyStudy(state, state.sim.t, String(body.topic), { lesson: body.lesson === true, answers: body.answers });
        if (result?.passed && !passedBefore) earn(state, "exam", state.sim.t); // the first pass of a topic earns はなまる (shop.mjs)
        const kept = planDone(state, "study", String(body.topic));
        await player.store.save(state, { immediate: true });
        return send(res, 200, { delta, result, progress, enough, ...kept, study: state.study, state: view(player) });
      }

      case "POST /api/shows/like": {
        requireState(player);
        await shows.like(String(body.show), player.key, body.liked === true);
        return send(res, 200, { shows: await showList(player) });
      }

      case "POST /api/shows/report": {
        requireState(player);
        await shows.report(String(body.show), String(body.id), player.key);
        return send(res, 200, { comments: await shows.comments(String(body.show), player.key) });
      }

      case "POST /api/pat": {
        const state = requireState(player);
        const { delta } = applyPat(state, state.sim.t, now());
        player.store.save(state);
        return send(res, 200, { delta, state: view(player) });
      }

      case "POST /api/clock": {
        const state = requireState(player);
        if (!config.turbo) throw new AppError("speed", { status: 403 });
        const realNow = now();
        if (body.jump !== undefined) {
          if (body.jump !== "next") throw new AppError("invalid");
          const target = nextChange(state.sim.t, tzOf(state));
          advance(state, target, { frozen: true });
          state.clock.anchorGame = target;
          state.clock.anchorReal = realNow;
        } else {
          const speed = Number(body.speed);
          if (!RULES.speeds.includes(speed)) throw new AppError("speed");
          setSpeed(state.clock, speed, realNow);
          if (speed === 1) catchUp(state, realNow); // normal speed again: the pet keeps the player's own day and night
        }
        state.clock.seen = realNow;
        if (player.jobs.hasQueued()) player.jobs.kick();
        await player.store.save(state, { immediate: true });
        return send(res, 200, view(player));
      }

      // The diary was opened: its badge on the home screen goes back to 0.
      case "POST /api/diary/read": {
        const state = requireState(player);
        markDiaryRead(state);
        readTrips(state, state.sim.t); // and the outings that came home (map.mjs)
        await player.store.save(state);
        return send(res, 200, { state: view(player) });
      }

      // もちグラム (sns.mjs): opening it reads what is out; a heart on a post is kept, or taken off again.
      case "POST /api/sns/read": {
        const state = requireState(player);
        readSns(state, now());
        await player.store.save(state);
        return send(res, 200, { state: view(player) });
      }

      case "POST /api/sns/like": {
        const state = requireState(player);
        likePost(state, body.post, body.on !== false);
        await player.store.save(state);
        return send(res, 200, { state: view(player) });
      }

      case "GET /api/journal": {
        const state = requireState(player);
        return send(res, 200, journalView(state));
      }

      case "POST /api/evolution/retry": {
        const state = requireState(player);
        if (typeof body.dayKey !== "string") throw new AppError("invalid");
        player.jobs.retry(body.dayKey);
        await player.store.save(state, { immediate: true });
        return send(res, 200, view(player));
      }

      // This browser wants (or already has) notifications: remember where to send them.
      case "POST /api/push/subscribe": {
        const state = requireState(player);
        if (!pushOn) throw new AppError("notFound");
        const subscription = cleanSubscription(body.subscription);
        if (!subscription) throw new AppError("invalid");
        const device = { ...subscription, lang: langOf(body), origin: String(req.headers.origin ?? "").slice(0, 200), at: now() };
        addDevice(state, device);
        if (body.hello === true) {
          deliver(player, state, { kind: "hello" }, [device]);
          await settlePushes();
        }
        await player.store.save(state, { immediate: true });
        return send(res, 200, { ok: true, devices: state.push.subs.length });
      }

      case "POST /api/push/unsubscribe": {
        const state = requireState(player);
        if (removeDevice(state, String(body.endpoint ?? ""))) await player.store.save(state, { immediate: true });
        return send(res, 200, { ok: true, devices: state.push?.subs.length ?? 0 });
      }

      // よていの おしらせ: the calendar's reminders can be switched off by themselves.
      case "POST /api/push/plans": {
        const state = requireState(player);
        pushState(state).plans = body.on !== false;
        await player.store.save(state, { immediate: true });
        return send(res, 200, { ok: true, state: view(player) });
      }

      default:
        throw new AppError("notFound");
    }
  }

  async function feed(player, body) {
    const state = requireState(player);
    assertCanFeed(state, state.sim.t);
    if (!llm.configured) throw new AppError("noLlm");
    if (player.feeding) throw new AppError("busy");
    player.feeding = true;
    try {
      const photo = await preparePhoto(decodeDataUrl(body.image));
      const caption = [...String(body.caption ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim()]
        .slice(0, RULES.limits.caption).join("");
      const lang = langOf(body);
      const t = state.sim.t;
      const age = petAge(state, t);
      const context = personaContext(state, t, lang);
      const raw = await llm.json({
        system: feedSystem({ name: state.pet.name, form: currentForm(state), stage: stageForAge(age), lang }),
        images: [{ mediaType: "image/jpeg", data: photo.vision }],
        text: feedUser({ caption, status: context.status }),
        schema: FEED_SCHEMA,
        maxTokens: 4096,
        effort: "low",
        timeoutMs: 45_000,
      });
      const taste = readFeed(raw);
      if (player.state !== state) throw new AppError("noPet");
      sync(player); // the clock may have crossed 22:00 during the call
      assertCanFeed(state, state.sim.t);
      const memoryId = nextId(state, "m");
      await player.store.writeMemory(memoryId, photo.full, photo.thumb);
      const { memory, delta } = applyFeed(state, state.sim.t, { memoryId, caption, taste });
      const kept = planDone(state, "snack");
      if (fal.configured && queueFirstEvolution(state, state.sim.t, memoryId)) player.jobs.kick();
      await player.store.save(state, { immediate: true });
      return { memory: memoryView(state, memory), mood: memory.mood, delta, ...kept, state: view(player) };
    } finally {
      player.feeding = false;
    }
  }

  async function chat(player, body, user) {
    const state = requireState(player);
    const text = [...String(body.text ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim()].join("");
    if (!text || [...text].length > RULES.limits.message) throw new AppError("invalid");
    assertAwake(state, state.sim.t);
    if (user?.guest) {
      const today = state.days[liveDayKey(state, state.sim.t)];
      if ((today?.events ?? []).filter((e) => e.type === "chat").length >= RULES.guest.chatsPerDay) throw new AppError("guestChat");
    }
    if (!llm.configured) throw new AppError("noLlm");
    if (player.chats >= 2) throw new AppError("busy");
    player.chats += 1;
    try {
      const lang = langOf(body);
      const t = state.sim.t;
      const context = personaContext(state, t, lang);
      const recent = state.chat.slice(-12).map((c) => ({ from: c.role === "user" ? "player" : "me", text: c.text }));
      const raw = await llm.json({
        system: chatSystem({ name: state.pet.name, form: currentForm(state), stage: context.stage, lang, olderTraits: context.olderTraits }),
        text: chatUser({ context, recent, message: text }),
        schema: CHAT_SCHEMA,
        maxTokens: 2048,
        effort: "low",
        timeoutMs: 45_000,
      });
      const { reply, mood } = readChat(raw);
      if (player.state !== state) throw new AppError("noPet");
      sync(player);
      assertAwake(state, state.sim.t);
      const { delta } = applyChat(state, state.sim.t, { text, reply, mood });
      const kept = planDone(state, "talk");
      player.store.save(state);
      return { reply, mood, delta, ...kept, state: view(player) };
    } finally {
      player.chats -= 1;
    }
  }

  // ------------------------------------------------------------ a game, remembered

  const notes = new Set(); // the notes being written right now, so a caller can wait for them (idle)

  /**
   * A moment after a game the pet writes down how it felt, in its own words, and the note stays with the play as
   * its memory (plays.mjs). The game's own answer doesn't wait for it: the player is already on the result screen.
   * The page then holds GET /api/wait open until the note is written and saved, because a host that pauses the
   * CPU between requests (Cloud Run) would otherwise leave it half done. Without the AI, when it fails, or past
   * the day's allowance, the play keeps the stock line it would show anyway.
   */
  function notePlay(player, state, event) {
    if (!llm.configured) return;
    const day = Object.values(state.days).find((d) => d.events.includes(event));
    const today = (day?.events ?? []).filter((e) => e.type === "play");
    if (today.filter((e) => e.note || e === event).length > RULES.limits.dayPlayNotes || (player.noting ?? 0) >= 3) return;
    player.noting = (player.noting ?? 0) + 1;
    const t = state.sim.t;
    const context = personaContext(state, t, "en");
    const plays = Object.values(state.days).sort((a, b) => (a.key < b.key ? -1 : 1)).flatMap((d) => d.events).filter((e) => e.type === "play");
    const same = plays.filter((e) => e.game === event.game);
    const recentNotes = plays.filter((e) => e.note?.en).slice(-4).map((e) => e.note.en);
    const task = llm
      .json({
        system: playSystem({ name: state.pet.name, form: currentForm(state), stage: context.stage }),
        text: playUser({ game: describeGame(event), names: playNames(event), record: playRecord(same)[0], recentNotes, status: context.status }),
        schema: PLAY_SCHEMA,
        maxTokens: 2048,
        effort: "low",
        timeoutMs: 45_000,
      })
      .then((raw) => {
        const { note, mood } = readPlayNote(raw);
        if (player.state !== state) return; // the pet was reset or handed over meanwhile
        event.note = note;
        event.mood = mood;
        player.store.save(state);
      })
      .catch((error) => log.warn("play note failed:", error?.code ?? error?.message ?? error))
      .finally(() => {
        player.noting -= 1;
        notes.delete(task);
        player.notes.delete(task);
      });
    notes.add(task);
    (player.notes ??= new Set()).add(task);
  }

  // ------------------------------------------------------------ a new plan, answered

  /**
   * The pet says something of its own about a plan the player just added (plan.reaction). The page has a stock line
   * meanwhile, and asks /api/wait to hear when this one is written. A few a day; none without the AI.
   */
  function notePlan(player, state, plan) {
    if (!llm.configured || (player.noting ?? 0) >= 3 || !mayReact(state, state.sim.t)) return;
    player.noting = (player.noting ?? 0) + 1;
    const context = personaContext(state, state.sim.t, "en");
    const task = llm
      .json({
        system: planReactSystem({ name: state.pet.name, form: currentForm(state), stage: context.stage }),
        text: planReactUser({ plan, when: whenFrom(state, state.sim.t, plan) }),
        schema: PLAN_REACT_SCHEMA,
        maxTokens: 1024,
        effort: "low",
        timeoutMs: 30_000,
      })
      .then((raw) => {
        const reaction = readPlanReact(raw);
        if (player.state !== state || !state.plans?.includes(plan)) return; // reset, or the plan was deleted meanwhile
        plan.reaction = reaction;
        player.store.save(state);
      })
      .catch((error) => log.warn("plan reaction failed:", error?.code ?? error?.message ?? error))
      .finally(() => {
        player.noting -= 1;
        notes.delete(task);
        player.notes.delete(task);
      });
    notes.add(task);
    (player.notes ??= new Set()).add(task);
  }

  // ------------------------------------------------------------ an episode of Mochi TV, remembered

  /** A small picture of the pet as it is now, for beside its comment; null for the first form (every page has that one). */
  async function petPicture(player, form) {
    if (form.kind !== "evolved") return null;
    try {
      const file = player.store.mediaPath(path.join("forms", String(form.id), "happy.png"));
      return await sharp(file).resize(96, 96, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 80 }).toBuffer();
    } catch {
      return null;
    }
  }

  /**
   * The first time the pet watches an episode it writes two things, a moment after the page was answered (the page
   * holds GET /api/wait open meanwhile, as after a game):
   *  - its own memory of it, in its diary voice, which only its player reads. The AI gets the pet's own context.
   *  - one comment under the video, which every player reads. The AI gets the episode and the pet's kind, nothing
   *    else, and what it writes is checked again (shows.mjs cleanComment).
   * Without the AI, or when it fails, stock lines of the episode stand in. A guest's pet keeps its memory but
   * writes no comment: it may be gone tomorrow.
   */
  function noteWatch(player, state, seen, user) {
    const episode = episodeOf(seen.show);
    const form = currentForm(state);
    const pick = (lines) => lines[Math.floor(seen.at / 60_000) % lines.length];
    const ai = llm.configured && !user.guest && (player.noting ?? 0) < 3;
    const brief = { title: episode.title.en, facts: episode.facts };
    const context = personaContext(state, state.sim.t, "en");

    const remember = !ai
      ? Promise.resolve()
      : llm
          .json({
            system: watchSystem({ name: state.pet.name, form, stage: context.stage, about: episode.about }),
            text: watchUser({ ...brief, status: context.status, memories: context.memories }),
            schema: WATCH_SCHEMA,
            maxTokens: 2048,
            effort: "low",
            timeoutMs: 45_000,
          })
          .then((raw) => {
            const { note, mood } = readWatchNote(raw);
            if (player.state !== state) return; // the pet was reset or handed over meanwhile
            seen.note = note;
            seen.mood = mood;
            player.store.save(state);
          })
          .catch((error) => log.warn("watch note failed:", error?.code ?? error?.message ?? error));

    const remark = user.guest
      ? Promise.resolve()
      : (ai
          ? llm
              .json({ system: remarkSystem({ form: { name: form.name?.en, personality: form.personality?.en }, about: episode.about }), text: remarkUser(brief), schema: REMARK_SCHEMA, maxTokens: 1024, effort: "low", timeoutMs: 45_000 })
              .then((raw) => cleanComment(raw?.comment))
              .catch((error) => (log.warn("watch comment failed:", error?.code ?? error?.message ?? error), null))
          : Promise.resolve(null)
        ).then(async (text) => {
          if (player.state !== state) return;
          await shows.post(seen.show, player.key, { name: form.name, text: text ?? pick(episode.remarks), picture: await petPicture(player, form) });
        }).catch((error) => log.warn("watch comment was not posted:", error?.code ?? error?.message ?? error));

    player.noting = (player.noting ?? 0) + 1;
    const task = Promise.all([remember, remark]).finally(() => {
      player.noting -= 1;
      notes.delete(task);
      player.notes.delete(task);
    });
    notes.add(task);
    (player.notes ??= new Set()).add(task);
  }

  // ------------------------------------------------------------ static + media

  async function serveFile(req, res, file, headers) {
    let data;
    try {
      const stat = await fs.stat(file);
      if (!stat.isFile()) throw new Error("not a file");
      data = req.method === "HEAD" ? null : await fs.readFile(file);
      res.writeHead(200, { "Content-Length": stat.size, "X-Content-Type-Options": "nosniff", ...headers });
      res.end(data ?? undefined);
    } catch {
      sendError(res, new AppError("notFound"));
    }
  }

  async function handleStatic(req, res, url) {
    let rel;
    try {
      rel = decodeURIComponent(url.pathname);
    } catch {
      throw new AppError("notFound");
    }
    if (rel === "/") rel = "/index.html";
    const segments = rel.split("/").filter(Boolean);
    if (rel.includes("\0") || segments.some((s) => s.startsWith(".") || s.includes("\\"))) throw new AppError("notFound");
    const file = path.resolve(publicDir, ...segments);
    if (!file.startsWith(publicDir + path.sep)) throw new AppError("notFound");
    const ext = path.extname(file).toLowerCase();
    if (!TYPES[ext]) throw new AppError("notFound");
    const headers = { "Content-Type": TYPES[ext], "Cache-Control": "no-cache" };
    if (ext === ".html") {
      headers["Content-Security-Policy"] = csp(auth, { framedBySelf: FRAMED_PAGES.has(rel) });
      headers["Referrer-Policy"] = "no-referrer";
    }
    return serveFile(req, res, file, headers);
  }

  async function handleMedia(req, res, url) {
    const avatar = SHOW_AVATAR.exec(url.pathname);
    if (avatar) {
      // The picture beside a pet's comment on Mochi TV: any player may see it, as they see the comment.
      if (!auth.userFor(req)) throw new AppError("auth");
      const file = await shows.avatarFile(avatar[1]);
      if (!file) throw new AppError("notFound");
      return serveFile(req, res, file, { "Content-Type": "image/webp", "Cache-Control": "private, max-age=86400" });
    }
    const match = MEDIA.exec(url.pathname);
    if (!match) throw new AppError("notFound");
    if (match[3] && !FORM_FILES.has(match[3])) throw new AppError("notFound");
    const user = auth.userFor(req);
    if (!user) throw new AppError("auth");
    const player = await getPlayer(user);
    const rel = match[2]
      ? path.join("forms", match[2], `${match[3]}.png`)
      : match[6]
        ? path.join("forms", match[6], "room.jpg")
        : path.join("memories", `${match[4]}${match[5] ?? ""}.jpg`);
    return serveFile(req, res, player.store.mediaPath(rel), {
      "Content-Type": match[2] ? "image/png" : "image/jpeg",
      "Cache-Control": "private, max-age=31536000, immutable",
    });
  }

  function sendError(res, error) {
    if (res.headersSent) {
      res.destroy();
      return;
    }
    const appError = error instanceof AppError ? error : new AppError("generic");
    if (!(error instanceof AppError)) log.error(error);
    reply(res, appError.status, appError.body);
  }

  async function handler(req, res) {
    try {
      const host = String(req.headers.host ?? "");
      if (config.loopbackOnly && !LOOPBACK.test(host)) throw new AppError("host");
      const url = new URL(req.url, "http://localhost");
      if (url.pathname.startsWith("/api/")) {
        if (req.method === "POST") {
          const origin = req.headers.origin;
          // Behind a proxy (Firebase Hosting → Cloud Run) the public host arrives as X-Forwarded-Host.
          const hosts = [host, ...String(req.headers["x-forwarded-host"] ?? "").split(",").map((h) => h.trim())].filter(Boolean);
          if (origin && !hosts.some((h) => origin === `http://${h}` || origin === `https://${h}`)) throw new AppError("origin");
        } else if (req.method !== "GET") {
          throw new AppError("notFound", { status: 405 });
        }
        return await handleApi(req, res, url);
      }
      if (req.method !== "GET" && req.method !== "HEAD") throw new AppError("notFound", { status: 405 });
      if (url.pathname.startsWith("/media/")) return await handleMedia(req, res, url);
      return await handleStatic(req, res, url);
    } catch (error) {
      sendError(res, error);
    }
  }

  const server = http.createServer(handler);

  return {
    server,
    handler,
    players,
    loadAll,
    getPlayer,
    /** Background tick: advance every player's clock (not a visit) so night events happen with no page open. */
    tick: tickAll,
    runCron,
    kickAll() {
      for (const player of players.values()) if (player.jobs.hasQueued()) player.jobs.kick();
    },
    async flush() {
      await Promise.all([...players.values()].map((p) => p.store.flush()));
      await shows.flush();
      await tally.flush();
    },
    async idle() {
      await Promise.all([...players.values()].map((p) => p.jobs.running));
      await Promise.all([...notes]);
      await settlePushes();
    },
  };
}

