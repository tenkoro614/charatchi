// Generate the 9 realistic, deliberately odd and fun sample photos with fal (OpenAI GPT Image text-to-image). Keeps existing files.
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
  ["capybara-onsen", "ゆず湯のカピバラ", "Capybara in a hot spring", "A relaxed capybara soaking up to its chin in a steaming outdoor hot spring with bright yellow yuzu fruits floating around it, one yuzu balanced on its head, mossy rocks and a little snow behind."],
  ["rubber-duck", "おおきなアヒルちゃん", "Giant rubber duck", "A gigantic bright yellow rubber duck, as tall as a building, floating in a city harbor on a clear day, tiny boats beside it for scale, blue sky."],
  ["dinosaur-bones", "きょうりゅうの化石", "Dinosaur skeleton", "A towering tyrannosaurus skeleton with a huge toothy skull in a grand natural history museum hall, warm light from tall arched windows, seen from below."],
  ["tin-robot", "ブリキのロボット", "Tin toy robot", "A vintage red and turquoise tin toy robot with a square head, round dial eyes, a wind-up key on its back and a small antenna, standing on a wooden shelf among old toys."],
  ["takoyaki", "あつあつ たこやき", "Piping hot takoyaki", "A paper boat of six round takoyaki glazed with dark sauce and zigzag mayonnaise, dancing bonito flakes and green seaweed on top, steam rising, at a lantern-lit night festival stall."],
  ["disco-ball", "ギラギラ ミラーボール", "Sparkly disco ball", "A large mirrored disco ball hanging from a ceiling, throwing hundreds of pink, blue and gold light dots across a dark empty dance floor."],
  ["cotton-candy", "にじいろ わたあめ", "Rainbow cotton candy", "A huge fluffy rainbow cotton candy on a paper stick, pink, yellow, mint and lavender layers shaped like a cloud, in front of a blurry colorful amusement park with a ferris wheel."],
  ["rocket-launch", "ロケットはっしゃ", "Rocket launch", "A white rocket lifting off from a launch pad by the sea at dawn, a brilliant orange flame and enormous billowing clouds of smoke, seen from far away."],
  ["hot-air-balloons", "そらとぶ ききゅう", "Hot air balloons", "Dozens of colorful striped hot air balloons floating over a valley of strange cone-shaped rocks at sunrise, golden light, seen from another balloon's height."],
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
