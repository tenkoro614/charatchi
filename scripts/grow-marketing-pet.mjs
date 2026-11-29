// Raises a real pet on a fast-forwarded clock for marketing material: one sample photo a day, real Claude + fal.
// Usage: node --env-file=.env scripts/grow-marketing-pet.mjs <data dir> <sample id> [<sample id> ...]
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createLlm, DEFAULT_MODEL } from "../server/llm.mjs";
import { createFal } from "../server/fal.mjs";
import { startApp, at } from "../tests/helpers.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [dataDir, ...ids] = process.argv.slice(2);
// "@28" before the ids resumes an existing pet on November 28; "-" as an id means "already fed that day".
const firstDay = ids[0]?.startsWith("@") ? Number(ids.shift().slice(1)) : 26;
const resume = firstDay !== 26;
const env = process.env;
const ctx = await startApp({
  dataDir: path.resolve(dataDir),
  llm: createLlm({ apiKey: env.ANTHROPIC_API_KEY, model: env.ANTHROPIC_MODEL || DEFAULT_MODEL }),
  fal: createFal({ key: env.FAL_KEY, quality: env.FAL_IMAGE_QUALITY || "low" }),
  now: at(2026, 11, firstDay, resume ? 5 : 9, resume ? 10 : 0),
});
const ok = (res) => {
  if (res.status !== 200) throw new Error(`${res.status} ${JSON.stringify(res.body)}`);
  return res.body;
};
async function jobsDone() {
  for (;;) {
    await new Promise((r) => setTimeout(r, 3000));
    const s = ok(await ctx.get("/api/state"));
    const jobs = s.jobs ?? [];
    if (jobs.some((j) => j.status === "failed")) throw new Error(`job failed: ${JSON.stringify(jobs)}`);
    if (!jobs.some((j) => j.status === "queued" || j.status === "running")) return;
  }
}
if (!resume) ok(await ctx.post("/api/pet", { name: "もち", tz: Intl.DateTimeFormat().resolvedOptions().timeZone }));
for (const [i, id] of ids.entries()) {
  const day = firstDay + i;
  if (id === "-") {
    ctx.app.kickAll();
    ok(await ctx.get("/api/state"));
    await jobsDone();
    ctx.clock.t = at(2026, 11, day, 7, 2);
  } else {
    ctx.clock.t = at(2026, 11, day, 9);
    const jpg = await fs.readFile(id.includes("/") ? path.resolve(id) : path.join(root, "public", "samples", `${id}.jpg`)); // a sample id or a photo path
    const fed = ok(await ctx.post("/api/feed", { image: `data:image/jpeg;base64,${jpg.toString("base64")}`, caption: "", lang: "ja" }));
    console.log(`fed ${id}: ${fed.memory.title.ja} — ${fed.memory.taste.ja}`);
    for (const hour of [12, 15, 18]) {
      ctx.clock.t = at(2026, 11, day, hour);
      await ctx.post("/api/pat", {});
    }
    ctx.clock.t = at(2026, 11, day, 22, 1); // the day closes, diary and evolution start
    ok(await ctx.get("/api/state"));
    await jobsDone();
    ctx.clock.t = at(2026, 11, day + 1, 7, 2);
  }
  const s = ok(await ctx.get("/api/state"));
  console.log(`  → form ${s.form.id}: ${s.form.name.ja} / ${s.form.name.en} — ${s.form.description.ja}`);
}
await ctx.app.flush();
await ctx.close();
process.exit(0);
