// Web Push with nothing but node:crypto: the sender's identity (VAPID, RFC 8292) and the message
// encryption every browser requires (aes128gcm, RFC 8291). One call sends one notification to one browser.
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const b64 = (bytes) => Buffer.from(bytes).toString("base64url");
const unb64 = (text) => Buffer.from(String(text ?? ""), "base64url");

// The address to send to comes from the browser, and this server will POST to it,
// so only the real push services are accepted (Chrome/Edge/Android, Firefox, Windows, Safari).
const PUSH_HOSTS = [
  /^fcm\.googleapis\.com$/,
  /^([a-z0-9-]+\.)+push\.services\.mozilla\.com$/,
  /^([a-z0-9-]+\.)+notify\.windows\.com$/,
  /^([a-z0-9-]+\.)+push\.apple\.com$/,
];

/** A browser's push subscription, checked and reduced to { endpoint, p256dh, auth }; null if it is not usable. */
export function cleanSubscription(input) {
  let url;
  try {
    url = new URL(String(input?.endpoint ?? ""));
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port || url.href.length > 1000) return null;
  if (!PUSH_HOSTS.some((host) => host.test(url.hostname))) return null;
  const p256dh = unb64(input?.keys?.p256dh);
  const auth = unb64(input?.keys?.auth);
  if (p256dh.length !== 65 || p256dh[0] !== 4 || auth.length !== 16) return null;
  try {
    const probe = crypto.createECDH("prime256v1");
    probe.generateKeys();
    probe.computeSecret(p256dh); // throws unless it is a real point on the curve
  } catch {
    return null;
  }
  return { endpoint: url.href, p256dh: b64(p256dh), auth: b64(auth) };
}

const hkdf = (secret, salt, info, length) => Buffer.from(crypto.hkdfSync("sha256", secret, salt, info, length));

/**
 * Encrypts `payload` so that only the subscribed browser can read it (RFC 8291, one aes128gcm record).
 * `salt` and `privateKey` are random unless given (tests give them to check against the RFC's example).
 */
export function encrypt(payload, { p256dh, auth }, { salt = crypto.randomBytes(16), privateKey } = {}) {
  const theirs = unb64(p256dh);
  const ecdh = crypto.createECDH("prime256v1");
  if (privateKey) ecdh.setPrivateKey(privateKey);
  else ecdh.generateKeys();
  const ours = ecdh.getPublicKey();
  const shared = ecdh.computeSecret(theirs);
  const secret = hkdf(shared, unb64(auth), Buffer.concat([Buffer.from("WebPush: info\0"), theirs, ours]), 32);
  const key = hkdf(secret, salt, Buffer.from("Content-Encoding: aes128gcm\0"), 16);
  const nonce = hkdf(secret, salt, Buffer.from("Content-Encoding: nonce\0"), 12);
  const cipher = crypto.createCipheriv("aes-128-gcm", key, nonce);
  const text = Buffer.concat([Buffer.from(payload), Buffer.from([2])]); // 2 marks the last (only) record
  if (text.length > 3000) throw new Error("push payload too large");
  const sealed = Buffer.concat([cipher.update(text), cipher.final(), cipher.getAuthTag()]);
  const header = Buffer.alloc(21);
  salt.copy(header, 0);
  header.writeUInt32BE(4096, 16);
  header[20] = ours.length;
  return Buffer.concat([header, ours, sealed]);
}

function keyObject({ publicKey, privateKey }) {
  const point = unb64(publicKey);
  if (point.length !== 65 || point[0] !== 4) throw new Error("bad push public key");
  return crypto.createPrivateKey({
    format: "jwk",
    key: { kty: "EC", crv: "P-256", d: privateKey, x: b64(point.subarray(1, 33)), y: b64(point.subarray(33)) },
  });
}

/** A fresh key pair in the usual Web Push form: both base64url, public = 65-byte point, private = 32 bytes. */
export function generateKeys() {
  const ecdh = crypto.createECDH("prime256v1");
  ecdh.generateKeys();
  const d = ecdh.getPrivateKey();
  return { publicKey: b64(ecdh.getPublicKey()), privateKey: b64(Buffer.concat([Buffer.alloc(32 - d.length), d])) };
}

/** The keys that identify this server to the push services: from the environment, else made once and kept with the saves. */
async function loadKeys(dataDir, env) {
  if (env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY) return { publicKey: env.VAPID_PUBLIC_KEY, privateKey: env.VAPID_PRIVATE_KEY };
  const file = path.join(dataDir, ".push-keys.json");
  try {
    const saved = JSON.parse(await fs.readFile(file, "utf8"));
    if (saved.publicKey && saved.privateKey) return saved;
  } catch {
    /* none yet */
  }
  const keys = generateKeys();
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(file, JSON.stringify(keys), { mode: 0o600 });
  return keys;
}

/** The Authorization header that tells a push service who is sending (a signed token good for 12 hours). */
export function vapidHeader(endpoint, keys, subject, nowMs) {
  const head = b64(JSON.stringify({ typ: "JWT", alg: "ES256" }));
  const claims = b64(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(nowMs / 1000) + 12 * 3600, sub: subject }));
  const signature = crypto.sign("sha256", Buffer.from(`${head}.${claims}`), { key: keyObject(keys), dsaEncoding: "ieee-p1363" });
  return `vapid t=${head}.${claims}.${b64(signature)}, k=${keys.publicKey}`;
}

/**
 * createPush({dataDir, env}) → { publicKey, send(subscription, message, {ttl, topic}) }
 * send resolves to "sent", "gone" (the browser no longer has this subscription: forget it), or "failed".
 */
export async function createPush({ dataDir, env = process.env, fetchImpl = fetch, now = Date.now, log = console }) {
  const keys = await loadKeys(dataDir, env);
  keyObject(keys); // fail at start-up, not at the first notification
  return {
    publicKey: keys.publicKey,
    async send(subscription, message, { ttl = 3600, topic } = {}) {
      // Push services want a contact for the sender: a mailto: or https: address.
      const subject = env.VAPID_SUBJECT || (String(subscription.origin).startsWith("https://") ? subscription.origin : "https://localhost");
      try {
        const response = await fetchImpl(subscription.endpoint, {
          method: "POST",
          redirect: "error",
          signal: AbortSignal.timeout(10_000),
          headers: {
            Authorization: vapidHeader(subscription.endpoint, keys, subject, now()),
            "Content-Encoding": "aes128gcm",
            "Content-Type": "application/octet-stream",
            TTL: String(ttl),
            Urgency: "normal",
            ...(topic ? { Topic: topic } : {}),
          },
          body: encrypt(JSON.stringify(message), subscription),
        });
        if (response.status === 404 || response.status === 410) return "gone";
        if (response.ok) return "sent";
        log.warn?.(`push to ${new URL(subscription.endpoint).hostname} was refused: ${response.status}`);
        return "failed";
      } catch (error) {
        log.warn?.(`push failed: ${error.message}`);
        return "failed";
      }
    },
  };
}
