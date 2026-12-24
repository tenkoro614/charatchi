// Draws the photo each of the thirty extra mochi grew from (marketing/assets/cast-photos/<id>.jpg) with fal.
// Keeps files that already exist. Pass ids to draw only those. A pet fed one of these evolves into that mochi:
// grow it with scripts/grow-marketing-pet.mjs <folder>/<id> <photo path>, then cut its pictures with make-cast.mjs.
// Usage: node --env-file=.env scripts/generate-cast-photos.mjs [id ...]
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { createFal } from "../server/fal.mjs";
import { CAST } from "./cast.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PHOTOS = path.join(ROOT, "marketing", "assets", "cast-photos");
const STYLE =
  "A realistic, candid smartphone photo with natural light, true-to-life colors, and gentle depth of field. No people, no faces, no hands, no text, no logos, no watermark.";
if (!process.env.FAL_KEY) {
  console.error("FAL_KEY is not set");
  process.exit(1);
}
const fal = createFal({ key: process.env.FAL_KEY });
await fs.mkdir(PHOTOS, { recursive: true });
const only = process.argv.slice(2);
const jobs = Object.entries(CAST)
  .filter(([id]) => !only.length || only.includes(id))
  .map(([id, [, , subject]]) => async () => {
    const file = path.join(PHOTOS, `${id}.jpg`);
    if (existsSync(file)) return console.log(`keep photo ${id}`);
    const image = await fal.textToImage({ prompt: `${STYLE}\n${subject}`, quality: process.env.FAL_SAMPLE_QUALITY || "medium" });
    await sharp(image).resize(1024, 1024, { fit: "inside" }).jpeg({ quality: 86, mozjpeg: true }).toFile(file);
    console.log(`made photo ${id}`);
  });
await Promise.all([1, 2, 3, 4].map(async () => {
  while (jobs.length) {
    const job = jobs.shift();
    try {
      await job();
    } catch (error) {
      console.error(`failed: ${error.message}`);
      process.exitCode = 1;
    }
  }
}));
