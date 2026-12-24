// Takes the pictures of the sound novel that the episode about it shows (public/shows/horror-live.js), from the novel's
// own page as bundled in public/games/shiwayose/, with nothing on them but the scene:
//   node scripts/make-shiwayose-stills.mjs [folder] [name=scene …]
// Needs Google Chrome (CHROME_PATH to point at another one).
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { serve, startBrowser } from "./make-show-video.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
/** The name of the picture → what the novel calls the scene (its @bg lines). */
const STILLS = { cover: "title", supper: "supper", ghost: "supper ghost", red: "station red", parking: "parking tag" };
const [folder = path.join(root, "public/assets/shiwayose"), ...asked] = process.argv.slice(2);
const wanted = asked.length ? Object.fromEntries(asked.map((pair) => pair.split("="))) : STILLS;

mkdirSync(folder, { recursive: true });
const tmp = mkdtempSync(path.join(os.tmpdir(), "shiwayose-"));
const children = [];
const server = await serve();
try {
  const { send, evaluate, shot } = await startBrowser(tmp, children);
  await send("Emulation.setDeviceMetricsOverride", { width: 540, height: 960, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/games/shiwayose/index.html` });
  for (let i = 0; i < 50 && !(await evaluate("!!window.__novel").catch(() => false)); i++) await new Promise((done) => setTimeout(done, 200));
  await evaluate(`document.getElementById("app").style.visibility = "hidden"; Stage.dim(1); 1`);
  for (const [name, scene] of Object.entries(wanted)) {
    await evaluate(`Stage.set(${JSON.stringify(scene)}); 1`);
    await new Promise((done) => setTimeout(done, 2600)); // the cross-fade, and the first of its movement
    await sharp(await shot(95)).resize(540, 960).webp({ quality: 80 }).toFile(path.join(folder, `${name}.webp`));
    console.log(name);
  }
} finally {
  for (const child of children) child.kill();
  server.close();
  await new Promise((done) => setTimeout(done, 500));
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5 });
}
