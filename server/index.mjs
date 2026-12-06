// Entry: env config, provider clients, listen, 30 s background tick.
import fs from "node:fs";
import path from "node:path";
import { createApp, PUBLIC_DIR } from "./app.mjs";
import { createLlm, DEFAULT_MODEL } from "./llm.mjs";
import { createFal } from "./fal.mjs";
import { createAuth, firebaseConfigFromEnv } from "./auth.mjs";
import { withAlerts } from "./alerts.mjs";
import { createPush } from "./push.mjs";

const env = process.env;
const host = env.HOST || "127.0.0.1";
const port = Number(env.PORT || 4321);
const loopbackOnly = /^(127\.0\.0\.1|localhost|::1)$/.test(host);
const turbo = !/^(0|off|false|no)$/i.test(env.CHARATCHI_TURBO ?? "on");
const dataDir = path.resolve(env.CHARATCHI_DATA_DIR || "data");

const llm = createLlm({ apiKey: env.ANTHROPIC_API_KEY, model: env.ANTHROPIC_MODEL || DEFAULT_MODEL });
const fal = createFal({
  key: env.FAL_KEY,
  imageModel: env.FAL_IMAGE_MODEL || undefined,
  textModel: env.FAL_TEXT_MODEL || undefined,
  quality: env.FAL_IMAGE_QUALITY || "low",
});
const firebase = firebaseConfigFromEnv(env);
const auth = await createAuth({ firebase, dataDir, env });

const cronSecret = env.CRON_SECRET || "";
// How many new guests (players without an account) may start in a day: each one's first photo costs AI calls.
const guestsPerDay = Math.max(0, Number(env.GUEST_DAILY_LIMIT) || 500);
// Notifications need nothing set up: the keys are made on first start and kept beside the saves.
let push = null;
let pushProblem = "";
if (!/^(0|off|false|no)$/i.test(env.CHARATCHI_PUSH ?? "on")) {
  try {
    push = await createPush({ dataDir, env });
  } catch (error) {
    pushProblem = error.message; // the game matters more than its notifications: start without them
  }
}
const app = createApp({
  config: { dataDir, turbo, loopbackOnly, cronSecret, guestsPerDay },
  llm: withAlerts(llm, "llm", ["json"]),
  fal: withAlerts(fal, "image", ["editImage", "editRoom"]),
  auth,
  push,
});
await app.loadAll();

app.server.listen(port, host, () => {
  const shown = host.includes(":") ? `[${host}]` : host;
  console.log(`キャラっち is running at http://${shown}:${port}`);
  console.log(`  Claude (chat, tasting, diary): ${llm.configured ? `on (${llm.model})` : "off — set ANTHROPIC_API_KEY"}`);
  console.log(`  fal (evolution art): ${fal.configured ? `on (${fal.imageModel})` : "off — set FAL_KEY"}`);
  console.log(`  Google login: ${firebase ? `on (Firebase project ${firebase.projectId})` : "off — single local player"}`);
  console.log(`  Guests (play first, sign in later): ${auth.guests ? `on (up to ${guestsPerDay} new guests a day)` : "off"}`);
  console.log(`  Turbo mode: ${turbo ? "available" : "disabled"}`);
  console.log(`  Notifications: ${push ? "available" : pushProblem ? `off — ${pushProblem}` : "off"}`);
  console.log(`  Scheduled tick (POST /api/cron/tick): ${cronSecret.length >= 16 ? "on" : "off — set CRON_SECRET"}`);
  if (!loopbackOnly && !firebase) {
    console.warn("  ⚠ Listening beyond this computer without Google login: everyone who can reach it shares one save.");
  }
  if (!fs.existsSync(path.join(PUBLIC_DIR, "assets", "neutral.gif"))) {
    console.warn("  ⚠ public/assets/neutral.gif is missing — run `npm run assets`");
  }
  app.kickAll();
});

const timer = setInterval(() => app.tick(), 30_000);
timer.unref();

let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  clearInterval(timer);
  try {
    await app.flush();
  } finally {
    process.exit(0);
  }
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
