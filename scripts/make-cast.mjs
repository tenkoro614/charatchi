// Builds the pictures of the extra cast: mochi who are not fighters, but appear in Mochi TV, Study and comments.
// Each grew from one photo (scripts/cast.mjs, photos from scripts/generate-cast-photos.mjs, pets grown with
// scripts/grow-marketing-pet.mjs). No AI, no network: it only reuses saved pictures.
// Usage: node scripts/make-cast.mjs <folder that holds one grown pet folder per cast id>
// Writes public/fighters/<id>/<pose>.webp (the same place and poses as the fighters, so "/fighters/<id>/win.webp"
// works for everyone) and public/fighters/sprites.json: where every mochi, fighter or cast, stands in its
// pictures. fighters.json stays the ten fighters of the games. Ids with no grown pet yet are skipped.
import sharp from "sharp";
import path from "node:path";
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CAST } from "./cast.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [petsDir] = process.argv.slice(2);
if (!petsDir) throw new Error("usage: make-cast.mjs <folder of grown pets>");
const SIZE = 256;
const POSES = { idle: "neutral", attack: "angry", hurt: "sad", win: "happy", down: "sick" };

function bounds(data) {
  let minX = 512, minY = 512, maxX = 0, maxY = 0;
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    if (data[(y * 512 + x) * 4 + 3] > 40) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  return { minX, minY, maxX, maxY };
}

/** Rubs out the flat grey shadow under the feet (as scripts/make-fighters.mjs does). */
function dropShadow(data) {
  const { maxY } = bounds(data);
  for (let y = maxY - 44; y <= maxY; y++) for (let x = 0; x < 512; x++) {
    const i = (y * 512 + x) * 4;
    if (!data[i + 3]) continue;
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const light = (r + g + b) / 3;
    const grey = Math.max(r, g, b) - Math.min(r, g, b) <= 36;
    if (grey && light > 120 && light < 236) data[i + 3] = 0;
  }
  const alpha = (x, y) => (x < 0 || y < 0 || x > 511 || y > 511 ? 0 : data[(y * 512 + x) * 4 + 3]);
  const gone = [];
  for (let y = maxY - 44; y <= maxY; y++) for (let x = 0; x < 512; x++) {
    if (!alpha(x, y)) continue;
    let near = 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (alpha(x + dx, y + dy) > 120) near++;
    if (near < 7) gone.push((y * 512 + x) * 4 + 3);
  }
  for (const i of gone) data[i] = 0;
}

const manifest = JSON.parse(await fs.readFile(path.join(root, "public", "fighters", "fighters.json"), "utf8"));
const made = [];
for (const id of Object.keys(CAST)) {
  const from = path.join(petsDir, id, "forms", "1");
  if (!existsSync(path.join(from, "neutral.png"))) continue;
  if (manifest[id]) throw new Error(`${id} is already a fighter`);
  const dir = path.join(root, "public", "fighters", id);
  await fs.mkdir(dir, { recursive: true });
  for (const [pose, mood] of Object.entries(POSES)) {
    const data = await sharp(path.join(from, `${mood}.png`)).resize(512, 512).ensureAlpha().raw().toBuffer();
    dropShadow(data);
    if (pose === "idle") {
      const box = bounds(data);
      manifest[id] = { cx: +((box.minX + box.maxX) / 2 / 512).toFixed(4), feet: +((box.maxY + 1) / 512).toFixed(4), tall: +((box.maxY + 1 - box.minY) / 512).toFixed(4) };
    }
    await sharp(data, { raw: { width: 512, height: 512, channels: 4 } }).resize(SIZE, SIZE).webp({ quality: 86, alphaQuality: 90 }).toFile(path.join(dir, `${pose}.webp`));
  }
  made.push(id);
}
await fs.writeFile(path.join(root, "public", "fighters", "sprites.json"), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`cast: ${made.join(", ")}`);
