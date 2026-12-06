// Google login via Firebase Authentication.
// The browser signs in with Firebase (Google provider) and posts the Firebase ID token once to /api/session.
// The server verifies the token against Google's public keys (no extra dependency) and sets a signed,
// HttpOnly session cookie. Every API and media request is then scoped to that player's own save folder.
//
// Guests: a new player starts without signing in. The server gives the browser a guest session (a random id in the
// same signed cookie) and the pet is saved under that id. Signing in with Google later moves the save to the account.
import crypto from "node:crypto";
import { readFileSync } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AppError } from "./errors.mjs";

const JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
// Firebase Hosting forwards only a cookie with this exact name to Cloud Run.
export const SESSION_COOKIE = "__session";
const SESSION_DAYS = 14;
// A guest has no other way back to the pet than this cookie, so it lasts as long as browsers allow.
const GUEST_DAYS = 400;
const GUEST_PREFIX = "guest:";
const DAY_MS = 864e5;
const OFF = /^(0|off|false|no)$/i;

export const isGuestUid = (uid) => String(uid).startsWith(GUEST_PREFIX);

const b64url = (buf) => Buffer.from(buf).toString("base64url");

/**
 * Firebase web config: FIREBASE_* env vars win, otherwise the deployer's own firebase.config.json (not in the
 * repository; see firebase.config.example.json). With neither, login is off and there is one local player.
 * CHARATCHI_LOGIN=off turns Google login off (single local player).
 */
export function firebaseConfigFromEnv(env = process.env, fileConfig = readFileConfig()) {
  if (OFF.test(env.CHARATCHI_LOGIN ?? "")) return null;
  const pick = (name, key) => env[name]?.trim() || (typeof fileConfig?.[key] === "string" ? fileConfig[key].trim() : "");
  const projectId = pick("FIREBASE_PROJECT_ID", "projectId");
  const apiKey = pick("FIREBASE_API_KEY", "apiKey");
  if (!projectId || !apiKey) return null;
  return {
    apiKey,
    projectId,
    authDomain: pick("FIREBASE_AUTH_DOMAIN", "authDomain") || `${projectId}.firebaseapp.com`,
    appId: pick("FIREBASE_APP_ID", "appId") || undefined,
    sdkVersion: env.FIREBASE_SDK_VERSION?.trim() || "12.18.0",
  };
}

export const FIREBASE_CONFIG_FILE = fileURLToPath(new URL("../firebase.config.json", import.meta.url));

function readFileConfig(file = FIREBASE_CONFIG_FILE) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

/** Stable, filesystem-safe folder name for a Firebase uid ("u-…") or a guest id ("g-…"). */
export function playerDirName(uid) {
  return `${isGuestUid(uid) ? "g" : "u"}-${crypto.createHash("sha256").update(String(uid)).digest("hex").slice(0, 32)}`;
}

async function loadSecret(dataDir, env) {
  if (env.SESSION_SECRET && env.SESSION_SECRET.length >= 16) return env.SESSION_SECRET;
  const file = path.join(dataDir, ".session-secret");
  try {
    const existing = (await fs.readFile(file, "utf8")).trim();
    if (existing.length >= 32) return existing;
  } catch {
    /* create below */
  }
  const secret = crypto.randomBytes(32).toString("hex");
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(file, secret, { mode: 0o600 });
  return secret;
}

export function parseCookies(header) {
  const out = {};
  for (const part of String(header ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

/**
 * createAuth({firebase, dataDir, env, now, fetchImpl, verifyIdToken?})
 * firebase === null → auth disabled (single local player, like the original spec).
 */
export async function createAuth({ firebase, dataDir, env = process.env, now = Date.now, fetchImpl = fetch, verifyIdToken }) {
  const enabled = Boolean(firebase);
  const secret = await loadSecret(dataDir, env);
  const allowed = String(env.ALLOWED_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  // Guests can play wherever anyone with a Google account could: not on a server limited to listed accounts.
  const guests = enabled && !allowed.length && !OFF.test(env.CHARATCHI_GUEST ?? "");
  let keys = null;
  let keysUntil = 0;

  async function publicKeys() {
    if (keys && now() < keysUntil) return keys;
    let response;
    try {
      response = await fetchImpl(JWKS_URL, { signal: AbortSignal.timeout(10_000) });
    } catch {
      throw new AppError("network");
    }
    if (!response.ok) throw new AppError("provider", { detail: `jwks ${response.status}` });
    const body = await response.json();
    keys = new Map(body.keys.map((k) => [k.kid, crypto.createPublicKey({ key: k, format: "jwk" })]));
    const maxAge = Number(/max-age=(\d+)/.exec(response.headers.get("cache-control") ?? "")?.[1] ?? 3600);
    keysUntil = now() + Math.min(maxAge, 6 * 3600) * 1000;
    return keys;
  }

  async function verifyFirebaseToken(token) {
    const parts = String(token ?? "").split(".");
    if (parts.length !== 3) throw new AppError("invalid");
    let header, payload;
    try {
      header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
      payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    } catch {
      throw new AppError("invalid");
    }
    if (header.alg !== "RS256" || !header.kid) throw new AppError("auth");
    let key = (await publicKeys()).get(header.kid);
    if (!key) {
      keysUntil = 0; // keys rotated: refresh once
      key = (await publicKeys()).get(header.kid);
    }
    if (!key) throw new AppError("auth");
    const ok = crypto.verify("RSA-SHA256", Buffer.from(`${parts[0]}.${parts[1]}`), key, Buffer.from(parts[2], "base64url"));
    if (!ok) throw new AppError("auth");
    const nowSec = Math.floor(now() / 1000);
    if (
      payload.aud !== firebase.projectId ||
      payload.iss !== `https://securetoken.google.com/${firebase.projectId}` ||
      typeof payload.sub !== "string" || !payload.sub || payload.sub.length > 128 ||
      !(payload.exp > nowSec) || !(payload.iat <= nowSec + 300) || !(payload.auth_time <= nowSec + 300)
    ) {
      throw new AppError("auth");
    }
    if (payload.firebase?.sign_in_provider !== "google.com") throw new AppError("auth");
    return { uid: payload.sub, email: payload.email ?? null, name: payload.name ?? null, emailVerified: !!payload.email_verified };
  }

  const verify = verifyIdToken ?? verifyFirebaseToken;

  function sign(data) {
    return crypto.createHmac("sha256", secret).update(data).digest("base64url");
  }

  function makeCookie(user) {
    const guest = isGuestUid(user.uid);
    const data = guest
      ? { uid: user.uid, guest: true, iat: now(), exp: now() + GUEST_DAYS * DAY_MS }
      : { uid: user.uid, email: user.email, name: user.name, iat: now(), exp: now() + SESSION_DAYS * DAY_MS };
    const payload = b64url(JSON.stringify(data));
    return `${payload}.${sign(payload)}`;
  }

  function readCookie(value) {
    if (!value) return null;
    const [payload, mac] = value.split(".");
    if (!payload || !mac) return null;
    const expected = sign(payload);
    if (mac.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null;
    try {
      const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
      if (!(data.exp > now()) || typeof data.uid !== "string") return null;
      if (isGuestUid(data.uid) !== (data.guest === true)) return null;
      if (data.guest && !guests) return null;
      return data;
    } catch {
      return null;
    }
  }

  return {
    enabled,
    /** Public client config (Firebase web config is not secret). */
    clientConfig: enabled
      ? {
          enabled: true,
          apiKey: firebase.apiKey,
          authDomain: firebase.authDomain,
          projectId: firebase.projectId,
          appId: firebase.appId ?? null,
          sdkVersion: firebase.sdkVersion,
          guest: guests,
        }
      : { enabled: false },

    /** New players may start as a guest and sign in later. */
    guests,

    /** The signed-in player for a request, or null. With auth disabled everyone is the local player. */
    userFor(req) {
      if (!enabled) return { uid: "local", email: null, name: null, local: true };
      return readCookie(parseCookies(req.headers.cookie)[SESSION_COOKIE]);
    },

    /** Verify a Firebase ID token and return { user, cookie }. */
    async signIn(idToken) {
      if (!enabled) throw new AppError("invalid");
      const user = await verify(idToken);
      if (allowed.length && !(user.email && user.emailVerified && allowed.includes(user.email.toLowerCase()))) {
        throw new AppError("forbiddenUser");
      }
      return { user, cookie: makeCookie(user) };
    },

    /** A new guest: { user, cookie }. */
    newGuest() {
      if (!guests) throw new AppError("auth");
      const user = { uid: `${GUEST_PREFIX}${crypto.randomBytes(18).toString("base64url")}`, guest: true, email: null, name: null };
      return { user, cookie: makeCookie(user) };
    },

    /** A fresh cookie for a session that is more than a day old (so a player who keeps coming back stays in), or null. */
    renew(user) {
      if (!enabled || !user || user.local || now() - (user.iat ?? 0) < DAY_MS) return null;
      return makeCookie(user);
    },

    cookieHeader(value, { secure = false, clear = false, guest = false } = {}) {
      const attrs = [`${SESSION_COOKIE}=${clear ? "" : value}`, "Path=/", "HttpOnly", "SameSite=Lax"];
      attrs.push(clear ? "Max-Age=0" : `Max-Age=${(guest ? GUEST_DAYS : SESSION_DAYS) * 86400}`);
      if (secure) attrs.push("Secure");
      return attrs.join("; ");
    },
  };
}
