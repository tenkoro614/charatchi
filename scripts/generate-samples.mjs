// Generate the 9 realistic sample photos with fal (OpenAI GPT Image text-to-image). Keeps existing files.
// The repository already ships them in public/samples/; this is only needed to make new ones.
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { createFal } from "../server/fal.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "samples");
const STYLE =
  "A realistic, candid smartphone photo with natural light, true-to-life colors, and gentle depth of field. No people, no faces, no hands, no text, no logos, no watermark.";
const SAMPLES = [
  ["strawberry-cake", "いちごのショートケーキ", "Strawberry shortcake", "A slice of Japanese strawberry shortcake with whipped cream and fresh strawberries on a small white plate, a fork beside it, on a wooden café table by a sunny window."],
  ["ramen", "ほかほかラーメン", "Steaming ramen", "A bowl of shoyu ramen with chashu pork, a soft-boiled egg, nori and green onions, steam rising, on the wooden counter of a small ramen shop."],
  ["sunset-beach", "ゆうやけの海", "Sunset beach", "The sun setting over a calm ocean, an orange and pink sky reflected on wet sand, small gentle waves, a few footprints along the shore."],
  ["cherry-blossoms", "さくらの並木道", "Cherry blossom path", "A quiet park path under cherry trees in full bloom, pink petals drifting down and covering the ground, blue spring sky."],
  ["mt-fuji", "富士山と湖", "Mt. Fuji and the lake", "Snow-capped Mount Fuji reflected in a calm lake in the early morning, red maple leaves in the foreground."],
  ["cat-nap", "ひなたぼっこの猫", "Napping cat", "A fluffy ginger cat curled up asleep in a warm patch of sunlight on a wooden floor in a cozy living room."],
  ["fireworks", "夏の花火", "Summer fireworks", "Big colorful fireworks bursting over a river on a summer night, sparkling reflections on the water, distant city lights."],
  ["jellyfish", "水族館のクラゲ", "Aquarium jellyfish", "Translucent moon jellyfish gently glowing in a dark blue aquarium tank, soft light from above."],
  ["rainy-window", "雨の日のまど", "Rainy day window", "Raindrops on a window pane with blurry evening city lights behind it, a steaming mug of cocoa on the windowsill."],
];

const fal = createFal({ key: process.env.FAL_KEY, textModel: process.env.FAL_TEXT_MODEL || undefined });
if (!fal.configured) {
  console.error("FAL_KEY is not set.");
  process.exit(1);
}
await fs.mkdir(OUT, { recursive: true });

async function make([id, , , subject]) {
  const full = path.join(OUT, `${id}.jpg`);
  if (existsSync(full)) return console.log(`keep ${id}`);
  const image = await fal.textToImage({ prompt: `${STYLE}\n${subject}`, quality: process.env.FAL_SAMPLE_QUALITY || "medium" });
  await sharp(image).resize(1024, 1024, { fit: "inside" }).jpeg({ quality: 86, mozjpeg: true }).toFile(full);
  await sharp(image).resize(320, 240, { fit: "cover" }).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(OUT, `${id}_t.jpg`));
  console.log(`made ${id}`);
}

const queue = [...SAMPLES];
await Promise.all([1, 2, 3].map(async () => {
  while (queue.length) await make(queue.shift());
}));
await fs.writeFile(
  path.join(OUT, "samples.json"),
  JSON.stringify(SAMPLES.map(([id, ja, en]) => ({ id, title: { ja, en }, image: `/samples/${id}.jpg`, thumb: `/samples/${id}_t.jpg` })), null, 2),
);
