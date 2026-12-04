// Draws the source pictures for もちもちファイト with fal (text-to-image). Keeps files that already exist.
//   1. A photo of something from each fighter's country (marketing/assets/fight-photos/<id>.jpg). A pet fed one of
//      these evolves into that fighter: grow it with scripts/grow-marketing-pet.mjs <folder> <photo path>,
//      then cut the fighters' pictures with scripts/make-fighters.mjs.
//   2. Each fighter's home stage (public/fighters/<id>/stage.webp).
//   3. The world map behind the fighter select (public/fighters/world.webp). If it is ever redrawn, the countries'
//      places on it (country.map in public/games/fight.js) have to be set again by looking at the new picture.
// Usage: node --env-file=.env scripts/generate-fight-art.mjs
// The game ships with all of these; this is only needed to make new ones.
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { createFal } from "../server/fal.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PHOTOS = path.join(ROOT, "marketing", "assets", "fight-photos");
const PHOTO_STYLE =
  "A realistic, candid smartphone photo with natural light, true-to-life colors, and gentle depth of field. No people, no faces, no hands, no text, no logos, no watermark.";
const STAGE_STYLE =
  "A cute kawaii storybook illustration in soft pastel colors with thick dark-brown outlines and flat shading, like the background of a children's mobile game. Seen from the side. The bottom third of the picture is an empty, flat, plain ground running the full width, a stage to stand on, with nothing on it. No characters, no animals, no people, no text, no letters, no logos, no watermark.";

// The rocket and balloon fighters grew from the game's own sample photos (public/samples), and the first Mochi
// needs no photo, so those three have no entry here.
const PHOTO = {
  peacock: "A peacock with its tail fully fanned out, brilliant blue and green feathers with golden eye spots, standing in a garden in front of a white marble palace with domes at golden hour.",
  pizza: "A freshly baked margherita pizza with bubbling mozzarella, bright red tomato sauce and green basil leaves on a wooden peel in front of a glowing brick wood-fired oven, a red checkered tablecloth beside it.",
  carnival: "A dazzling carnival costume headdress on a stand, with huge green, yellow and blue feathers, sequins and gold beads, confetti in the air, a sunny beach and a round green mountain in the background.",
  panda: "A giant panda sitting in a misty bamboo forest happily munching a bamboo stalk, red paper lanterns hanging from a wooden pavilion behind it.",
  cuckoo: "A hand-carved wooden cuckoo clock on the wall of a cozy cabin, the little bird popping out of its door, pine cone weights, carved leaves, a big pretzel on the table below, a snowy fir forest through the window.",
  pinata: "A bright star-shaped piñata with seven cones covered in pink, orange, turquoise and yellow paper fringe and streamers, hanging in a sunny courtyard under paper-cut banners, cacti in clay pots.",
  pyramid: "The great pyramids rising from golden desert sand under a deep blue sky, a camel with a colorful woven saddle resting in the foreground, palm trees by the river in the distance.",
};

const STAGE = {
  mochi: "A Japanese shrine garden in spring: a red torii gate, cherry blossom trees in bloom, stone lanterns, a snow-capped cone-shaped mountain in the distance, a pale wooden deck as the ground.",
  rocket: "A rocket launch site by the sea at dawn: a white rocket standing on its launch pad beside a tall tower, palm trees, a pink sky with a few stars, a pale concrete pad as the ground.",
  peacock: "A palace garden in India: a white marble palace with onion domes and arches reflected in a long pool, marigold garlands, mango trees, patterned pale stone tiles as the ground.",
  pizza: "An Italian piazza: a leaning white tower, a little pizzeria with a striped awning and a brick oven, tall cypress trees, strings of lights, pale cobblestones as the ground.",
  carnival: "A beach in Brazil: a rounded green mountain rising from the bay, palm trees, colourful carnival flags and confetti, a soccer goal, pale golden sand as the ground.",
  panda: "A misty bamboo forest in China: a red pavilion with a curved roof, hanging red lanterns, a stone bridge, a great wall winding over distant hills, pale grey stone slabs as the ground.",
  cuckoo: "A village in the Black Forest of Germany: half-timbered houses, a giant carved cuckoo clock on a wall, dark fir trees, snow-capped hills, a pale wooden boardwalk as the ground.",
  pinata: "A town plaza in Mexico: colourful houses, paper-cut banners overhead, star-shaped piñatas hanging, big green cacti, a stepped stone pyramid in the distance, pale terracotta tiles as the ground.",
  pyramid: "The desert of Egypt: three great pyramids, a stone statue with a lion's body, palm trees by a blue river, a big hot sun, smooth pale golden sand as the ground.",
  balloon: "A valley of cone-shaped fairy-chimney rocks in Turkey at sunrise, many colourful striped hot air balloons in the sky, a pale stone terrace as the ground.",
};

const WORLD =
  "A cute kawaii world map illustration, like the background of a children's mobile game. The whole world in one simple flat map, wider than tall: North America and South America on the left, Europe and Africa in the middle, Asia and Australia on the right, the islands of Japan at the far right edge of Asia. The continents have simplified, rounded but recognizable and correctly placed shapes, in soft pastel green and sandy yellow with thick dark-brown outlines. The sea is a pale pastel blue with a few tiny wave marks. Flat shading, no gradients. No text, no letters, no labels, no flags, no pins, no characters, no animals, no ships, no compass, no frame.";

const fal = createFal({ key: process.env.FAL_KEY, textModel: process.env.FAL_TEXT_MODEL || undefined });
if (!fal.configured) {
  console.error("FAL_KEY is not set.");
  process.exit(1);
}
await fs.mkdir(PHOTOS, { recursive: true });

const jobs = [
  ...Object.entries(PHOTO).map(([id, subject]) => async () => {
    const file = path.join(PHOTOS, `${id}.jpg`);
    if (existsSync(file)) return console.log(`keep photo ${id}`);
    const image = await fal.textToImage({ prompt: `${PHOTO_STYLE}\n${subject}`, quality: process.env.FAL_SAMPLE_QUALITY || "medium" });
    await sharp(image).resize(1024, 1024, { fit: "inside" }).jpeg({ quality: 86, mozjpeg: true }).toFile(file);
    console.log(`made photo ${id}`);
  }),
  ...Object.entries(STAGE).map(([id, scene]) => async () => {
    const dir = path.join(ROOT, "public", "fighters", id);
    const file = path.join(dir, "stage.webp");
    if (existsSync(file)) return console.log(`keep stage ${id}`);
    await fs.mkdir(dir, { recursive: true });
    const image = await fal.textToImage({ prompt: `${STAGE_STYLE}\n${scene}`, quality: process.env.FAL_SAMPLE_QUALITY || "medium", size: { width: 1024, height: 768 } });
    await sharp(image).resize(720, 540, { fit: "cover" }).webp({ quality: 82 }).toFile(file);
    console.log(`made stage ${id}`);
  }),
  async () => {
    const file = path.join(ROOT, "public", "fighters", "world.webp");
    if (existsSync(file)) return console.log("keep the world map");
    const image = await fal.textToImage({ prompt: WORLD, quality: process.env.FAL_SAMPLE_QUALITY || "medium", size: { width: 1536, height: 1024 } });
    // The middle band, twice as wide as tall: from the Arctic islands down to the tip of South America.
    await sharp(image).extract({ left: 0, top: 130, width: 1536, height: 768 }).resize(1024, 512).webp({ quality: 84 }).toFile(file);
    console.log("made the world map");
  },
];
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
