// Builds the pictures of the ten fighters of もちもちファイト (public/fighters/<id>/<pose>.webp and fighters.json)
// from real pets: the first Mochi's own artwork, and nine pets that each evolved from one photo of something
// from their country (photos from scripts/generate-fight-art.mjs, pets grown with scripts/grow-marketing-pet.mjs). No AI, no network: it only reuses saved pictures.
// Usage: node scripts/make-fighters.mjs <folder that holds one pet folder per photo>
// Each picture is shrunk to 256 px and loses the grey shadow painted under its feet (the game draws its own,
// which stays on the floor when a fighter jumps). fighters.json says where each fighter's body is in its pictures.
import sharp from "sharp";
import path from "node:path";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [petsDir] = process.argv.slice(2);
if (!petsDir) throw new Error("usage: make-fighters.mjs <folder of grown pets>");
const SIZE = 256;

// fighter id → the folder of the pet that became it, named after the photo it ate (null: the first Mochi, from
// the game's own artwork). Two ate sample photos from public/samples; the rest ate marketing/assets/fight-photos.
const SOURCES = {
  mochi: null,
  rocket: "rocket-launch",
  peacock: "peacock",
  pizza: "pizza",
  carnival: "carnival",
  panda: "panda",
  cuckoo: "cuckoo",
  pinata: "pinata",
  pyramid: "pyramid",
  balloon: "hot-air-balloons",
};
// What a fighter is doing → which of the pet's moods shows it.
const POSES = { idle: "neutral", attack: "angry", hurt: "sad", win: "happy", down: "sick" };
const layout = JSON.parse(await fs.readFile(path.join(root, "public", "assets", "character-layout.json"), "utf8"));

/** One pose as a 512 × 512 picture, the body standing where every other pose of that pet stands. */
async function pose512(sample, mood) {
  if (sample) return sharp(path.join(petsDir, sample, "forms", "1", `${mood}.png`)).resize(512, 512).ensureAlpha().raw().toBuffer();
  // The first Mochi's poses are framed differently; the game's layout file lines them up. Its plain standing
  // picture has a white backdrop, so the confident one stands in for it.
  const name = mood === "neutral" ? "confident" : mood;
  const place = layout.states[name] ?? { x: 0, y: 0, scale: 1 };
  const size = Math.round(512 * place.scale);
  const left = Math.round(place.x), top = Math.round(place.y);
  const scaled = await sharp(path.join(root, "public", "assets", `${name}.png`)).resize(size, size).ensureAlpha().png().toBuffer();
  // Crop whatever the placement pushes past the square.
  const cut = { left: Math.max(0, -left), top: Math.max(0, -top) };
  cut.width = Math.min(size - cut.left, 512 - Math.max(0, left));
  cut.height = Math.min(size - cut.top, 512 - Math.max(0, top));
  const piece = await sharp(scaled).extract(cut).toBuffer();
  return sharp({ create: { width: 512, height: 512, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: piece, left: Math.max(0, left), top: Math.max(0, top) }])
    .raw()
    .toBuffer();
}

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

/** Rubs out the flat grey shadow under the feet: pale, colourless pixels in the bottom band of the picture. */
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
  // Stray specks left around the rim of the shadow: clear any pixel with almost nothing opaque around it.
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

const manifest = {};
for (const [id, sample] of Object.entries(SOURCES)) {
  const dir = path.join(root, "public", "fighters", id);
  await fs.mkdir(dir, { recursive: true });
  for (const [pose, mood] of Object.entries(POSES)) {
    const data = await pose512(sample, mood);
    dropShadow(data);
    if (pose === "idle") {
      // Where the body stands in this pet's pictures, as fractions of the square.
      const box = bounds(data);
      manifest[id] = { cx: +((box.minX + box.maxX) / 2 / 512).toFixed(4), feet: +((box.maxY + 1) / 512).toFixed(4), tall: +((box.maxY + 1 - box.minY) / 512).toFixed(4) };
    }
    await sharp(data, { raw: { width: 512, height: 512, channels: 4 } }).resize(SIZE, SIZE).webp({ quality: 86, alphaQuality: 90 }).toFile(path.join(dir, `${pose}.webp`));
  }
}
await fs.writeFile(path.join(root, "public", "fighters", "fighters.json"), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(manifest);
