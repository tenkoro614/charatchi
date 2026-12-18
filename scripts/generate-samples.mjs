// Generates the sample photos (for players without a photo of their own) with fal (OpenAI GPT Image text-to-image).
// They come in five kinds, each drawn in its own way; every subject is a one-of-a-kind sight, except the anime
// characters, who are the familiar kinds of hero (all our own: none is anybody else's character). Keeps existing files.
// The repository already ships them in public/samples/; this is only needed to make new ones.
//   npm run samples              (FAL_KEY in .env; each new picture is paid for)
//   npm run samples -- --list    (only rewrites samples.json from the list below; spends nothing)
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "samples");

const NO_MARKS = "No text, no letters, no logos, no watermark.";
const APP_STYLE =
  "A cute kawaii sticker-style illustration: thick, even, rounded dark cocoa-brown outlines, flat soft pastel colors with almost no shading, simple dot eyes, tiny smiling mouths and round pink cheeks, a few small sparkles, on a plain warm cream background.";

/** The kinds, in the order the app shows them: id → the way its pictures are drawn. */
export const CATEGORIES = {
  real: `A realistic, candid smartphone photo with natural light, true-to-life colors, and gentle depth of field. No people, no faces, no hands. ${NO_MARKS}`,
  animal: `${APP_STYLE} The subject is an animal, drawn round and soft, filling most of the picture. No people. ${NO_MARKS}`,
  anime: `A cheerful anime illustration of one original super-deformed (chibi) character, about two heads tall, with a big head, large shiny eyes, clean line art and bright cel-shaded colors, full body, on a simple soft pastel background. A brand-new character of our own that does not resemble any existing anime, manga or game character. Friendly and suitable for young children. ${NO_MARKS}`,
  object: `${APP_STYLE} The subject is an everyday object, drawn round and soft, filling most of the picture. No people. ${NO_MARKS}`,
  unique: `A close-up photo of a tiny handmade diorama built from felt, clay and folded paper, with visible handmade textures, soft studio light and a shallow depth of field. No people. ${NO_MARKS}`,
};

/** [id, kind, Japanese title, English title, what is in the picture] */
export const SAMPLES = [
  // cats, each with a coat of its own
  ["cat-bread-shelf", "real", "パンやの みけねこ", "Calico cat among the bread", "A calico cat tucked into a perfect loaf shape on a wooden bakery shelf, sitting in a row between real golden loaves of bread as if it were one of them, warm morning light."],
  ["cat-tiny-box", "real", "ちいさすぎる はこ", "A box far too small", "A plump tuxedo cat sitting proudly upright in a cardboard box that is far too small for it, its sides bulging over the edges, on a living room floor."],
  ["cat-bookshelf", "real", "ほんだなの ちゃトラ", "Ginger cat in the bookshelf", "An orange tabby cat squeezed into a narrow gap between colorful books on a bookshelf, only its round face and front paws poking out, looking straight at the camera."],
  ["cat-glass-bowl", "real", "とろける ねこ", "Melted cat in a bowl", "A grey tabby cat fast asleep, curled so that it completely fills a round clear glass bowl like liquid, seen from the side on a sunny windowsill."],
  ["cat-long-stretch", "real", "のび〜る シャムねこ", "Very long Siamese", "A Siamese cat in an enormous stretch along the whole length of a sunlit windowsill, front and back legs pushed out as far as they go, looking impossibly long."],
  ["cat-first-snow", "real", "はじめての ゆき", "First snow", "A fluffy long-haired white cat stepping into fresh snow for the first time, one front paw lifted high in surprise, wide round eyes, snowflakes on its whiskers, a garden behind."],
  ["capybara-onsen", "real", "ゆず湯のカピバラ", "Capybara in a hot spring", "A relaxed capybara soaking up to its chin in a steaming outdoor hot spring with bright yellow yuzu fruits floating around it, one yuzu balanced on its head, mossy rocks and a little snow behind."],
  ["rubber-duck", "real", "おおきなアヒルちゃん", "Giant rubber duck", "A gigantic bright yellow rubber duck, as tall as a building, floating in a city harbor on a clear day, tiny boats beside it for scale, blue sky."],
  ["dinosaur-bones", "real", "きょうりゅうの化石", "Dinosaur skeleton", "A towering tyrannosaurus skeleton with a huge toothy skull in a grand natural history museum hall, warm light from tall arched windows, seen from below."],
  ["tin-robot", "real", "ブリキのロボット", "Tin toy robot", "A vintage red and turquoise tin toy robot with a square head, round dial eyes, a wind-up key on its back and a small antenna, standing on a wooden shelf among old toys."],
  ["takoyaki", "real", "あつあつ たこやき", "Piping hot takoyaki", "A paper boat of six round takoyaki glazed with dark sauce and zigzag mayonnaise, dancing bonito flakes and green seaweed on top, steam rising, at a lantern-lit night festival stall."],
  ["disco-ball", "real", "ギラギラ ミラーボール", "Sparkly disco ball", "A large mirrored disco ball hanging from a ceiling, throwing hundreds of pink, blue and gold light dots across a dark empty dance floor."],
  ["cotton-candy", "real", "にじいろ わたあめ", "Rainbow cotton candy", "A huge fluffy rainbow cotton candy on a paper stick, pink, yellow, mint and lavender layers shaped like a cloud, in front of a blurry colorful amusement park with a ferris wheel."],
  ["rocket-launch", "real", "ロケットはっしゃ", "Rocket launch", "A white rocket lifting off from a launch pad by the sea at dawn, a brilliant orange flame and enormous billowing clouds of smoke, seen from far away."],
  ["hot-air-balloons", "real", "そらとぶ ききゅう", "Hot air balloons", "Dozens of colorful striped hot air balloons floating over a valley of strange cone-shaped rocks at sunrise, golden light, seen from another balloon's height."],

  ["cat-teacup", "animal", "いちごぼうしの ねこ", "Cat in a strawberry hat", "A calico cat wearing a whole strawberry as a hat, sitting snugly inside a big polka-dot teacup with its tail curling over the rim."],
  ["penguin-leaf", "animal", "はっぱがさの ペンギン", "Penguin with a leaf umbrella", "A round baby penguin holding a big green leaf over its head as an umbrella, raindrops falling around it, standing in a tiny puddle."],
  ["shiba-onigiri", "animal", "おにぎりまくらの しば", "Shiba on a rice ball pillow", "A shiba inu puppy fast asleep, hugging a pillow shaped like a triangular rice ball with a seaweed strip, a small sleep bubble above it."],
  ["hedgehog-fruit", "animal", "くだものやの ハリネズミ", "Hedgehog fruit shop", "A hedgehog carrying a little apple, a strawberry, a blueberry and a tiny pear stuck on its spikes, walking along proudly like a traveling fruit shop."],
  ["octopus-socks", "animal", "くつしたを あむ タコ", "Octopus knitting socks", "A pink octopus knitting with several arms at once, a different striped sock hanging from each of its other arms, balls of yarn rolling around it."],
  ["cat-astronaut", "animal", "うちゅうの くろねこ", "Black cat in space", "A black cat floating in space in a round glass fishbowl helmet and a tiny white space suit, reaching a paw toward a fish-shaped star, small planets around it."],

  ["hero-star-wand", "anime", "ほしの まほうつかい", "Star magician", "A magical girl with pink twin tails, a frilly pastel dress and a wand topped with a big yellow star, jumping with one hand raised, stars and sparkles trailing behind her."],
  ["hero-ninja", "anime", "かぜの にんじゃ", "Ninja of the wind", "A young ninja with spiky hair, a dark blue outfit and a long red scarf blowing in the wind, crouching ready on a rooftop tile with a paper scroll in one hand."],
  ["hero-cat-hood", "anime", "ねこみみ パーカー", "Cat-ear hoodie", "A cheerful girl in an oversized hoodie with cat ears on the hood and a soft tail, holding a warm fish-shaped taiyaki cake in both hands, one bite taken."],
  ["hero-robot-pilot", "anime", "ロボットの あいぼう", "Robot's partner", "A boy pilot in an orange flight suit with a headset and goggles on his forehead, giving a thumbs-up beside a small round friendly robot with one antenna."],
  ["hero-samurai", "anime", "さくらの けんし", "Cherry blossom swordsman", "A young swordsman with a high ponytail, a teal kimono and a wooden practice sword held at the ready, cherry blossom petals drifting past."],
  ["hero-witch-broom", "anime", "ほうきの みならい", "Apprentice on a broom", "An apprentice witch in a big purple pointed hat riding a wobbly broom through the air, a small black cat clinging to the back of the broom, a crescent moon behind."],

  ["cat-teapot", "object", "ねこの ティーポット", "Cat teapot", "A round teapot shaped like a sitting cat, its raised tail as the handle and one lifted paw as the spout, pouring a stream of tea into a small cup with a paw print on it."],
  ["happy-toaster", "object", "にこにこ トースター", "Smiling toaster", "A mint green toaster with a happy face, two slices of toast jumping out of it, each slice with its own tiny smiling face and a pat of butter as a hat."],
  ["snow-globe", "object", "ちいさな ゆきのまち", "A tiny snowy town", "A snow globe holding a tiny house with a lit window, a little snowman in a red scarf and one small fir tree, snow swirling inside the glass."],
  ["watermelon-ukulele", "object", "スイカの ウクレレ", "Watermelon ukulele", "A ukulele whose round body is a slice of watermelon, red with black seeds and a green rind edge, a few musical notes floating up from its strings."],
  ["planet-gumballs", "object", "わくせい ガチャ", "Planet gumball machine", "A red gumball machine whose glass globe is full of tiny planets instead of gumballs, a ringed one, a blue one, a striped one, one little planet rolling out of the chute."],
  ["starry-umbrella", "object", "ほしぞらの かさ", "Starry sky umbrella", "An open yellow umbrella seen from slightly below, the inside of it a deep blue night sky with stars and a crescent moon, a couple of raindrops falling around it."],

  ["book-stairs", "unique", "くもへ のぼる ほん", "Books up to a cloud", "A spiral staircase made of stacked old books climbing up into a fluffy cotton cloud, a tiny paper door standing open in the cloud."],
  ["goldfish-bulb", "unique", "でんきゅうの きんぎょ", "Goldfish in a light bulb", "A big clear light bulb lying on its side as a fish tank, an orange felt goldfish swimming inside it among a few green water plants and pebbles."],
  ["turtle-island", "unique", "カメの しま", "Island on a turtle", "A sea turtle swimming in blue paper waves, carrying on its shell a whole tiny island with a red and white lighthouse, two palm trees and a small beach."],
  ["lantern-bonsai", "unique", "ちょうちんの ぼんさい", "Lantern bonsai", "A little bonsai tree in a blue pot with tiny glowing paper lanterns hanging from its branches and a miniature swing tied to the lowest branch."],
  ["cat-cloud", "unique", "ねこぐもの ひるね", "Napping cat cloud", "A huge white cotton cloud shaped exactly like a sleeping curled-up cat, floating over a field of tiny paper sunflowers under a pale blue sky."],
  ["teacup-train", "unique", "ティーカップ れっしゃ", "Teacup train", "A little train whose carriages are teacups on wheels, pulled by a small teapot engine puffing a cotton steam cloud, crossing a bridge made of chopsticks between two stacks of plates."],
];

const entry = ([id, category, ja, en]) => ({ id, category, title: { ja, en }, image: `/samples/${id}.jpg`, thumb: `/samples/${id}_t.jpg` });
/** What the app reads: only the pictures that exist. */
export const listing = (has = (id) => existsSync(path.join(OUT, `${id}.jpg`))) => SAMPLES.filter(([id]) => has(id)).map(entry);

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  if (!process.argv.includes("--list")) {
    const { default: sharp } = await import("sharp");
    const { createFal } = await import("../server/fal.mjs");
    const fal = createFal({ key: process.env.FAL_KEY, textModel: process.env.FAL_TEXT_MODEL || undefined });
    if (!fal.configured) {
      console.error("FAL_KEY is not set.");
      process.exit(1);
    }
    const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
    const make = async ([id, category, , , subject]) => {
      const full = path.join(OUT, `${id}.jpg`);
      if (existsSync(full)) return console.log(`keep ${id}`);
      try {
        const image = await fal.textToImage({ prompt: `${CATEGORIES[category]}\n${subject}`, quality: process.env.FAL_SAMPLE_QUALITY || "medium" });
        await sharp(image).resize(1024, 1024, { fit: "inside" }).jpeg({ quality: 86, mozjpeg: true }).toFile(full);
        await sharp(image).resize(320, 240, { fit: "cover" }).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(OUT, `${id}_t.jpg`));
        console.log(`made ${id}`);
      } catch (error) {
        console.error(`failed ${id}: ${error.code ?? error.message}`);
      }
    };
    const queue = SAMPLES.filter(([id]) => !only.length || only.includes(id));
    await Promise.all([1, 2, 3].map(async () => {
      while (queue.length) await make(queue.shift());
    }));
  }
  await fs.writeFile(path.join(OUT, "samples.json"), `${JSON.stringify(listing(), null, 2)}\n`);
  console.log(`${listing().length} of ${SAMPLES.length} pictures listed in samples.json`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
