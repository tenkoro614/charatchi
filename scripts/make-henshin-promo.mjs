// The promotion of しんか (the pet's overnight evolution, "henshin"): marketing/assets/henshin-promo-<ja|en>.mp4, 1080×1920 with sound.
//   node scripts/make-henshin-promo.mjs [ja|en]                               the movie
//   node scripts/make-henshin-promo.mjs [ja|en] still <seconds> <file.jpg>    one frame
//   node scripts/make-henshin-promo.mjs [ja|en] sheet <file.jpg> [t,t,…]      many frames on one sheet, to look over
//   node scripts/make-henshin-promo.mjs pictures                              the pet's pictures and words, for the show
// The pet in it is a real one (marketing/pets/henshin-2026-12-17, raised by scripts/grow-marketing-pet.mjs on four of
// the game's own sample pictures): what it said of each picture, what it became and the room it got are the game's.
// "pictures" copies what the show draws out of that folder: public/shows/henshin/ (the forms' faces and rooms, as
// WebP) and public/shows/henshin-pet.js (the words). The movie itself is a show of its own, public/shows/henshin-promo.js,
// rendered the way every show is (scripts/make-show-video.mjs). No AI, no network.
import path from "node:path";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PET = path.join(root, "marketing", "pets", "henshin-2026-12-17");
export const FACES = ["happy", "playing"]; // the faces of each form the show draws

/** The words the show uses, from the pet's save: a day for every picture it ate, with the form it woke up as. */
export async function petWords() {
  const save = JSON.parse(await fs.readFile(path.join(PET, "save.json"), "utf8"));
  const photos = JSON.parse(await fs.readFile(path.join(PET, "photos.json"), "utf8")); // the sample fed on each day, in order
  const evolved = save.forms.filter((form) => form.kind === "evolved");
  return evolved.map((form, i) => {
    const memory = save.memories[i];
    return {
      sample: photos[i],
      title: memory.title,
      taste: memory.taste,
      form: { id: form.id, name: form.name, description: form.description, personality: form.personality, idle: form.voice.idle.map(({ ja, en }) => ({ ja, en })) },
    };
  });
}

/** The module the show reads its pet from. */
export const petModule = (days) => `// The pet of the しんか promotion, as the game made it: written by scripts/make-henshin-promo.mjs pictures\n// from marketing/pets/henshin-2026-12-17 (tests/henshin-promo.test.mjs fails if it is out of date). Do not edit.\nexport const DAYS = ${JSON.stringify(days, null, 2)};\n`;

async function pictures() {
  const days = await petWords();
  const out = path.join(root, "public", "shows", "henshin");
  await fs.mkdir(out, { recursive: true });
  for (const { form } of days) {
    for (const face of FACES) await sharp(path.join(PET, "forms", String(form.id), `${face}.png`)).webp({ quality: 88 }).toFile(path.join(out, `f${form.id}-${face}.webp`));
    await sharp(path.join(PET, "forms", String(form.id), "room.jpg")).resize(768, 768).webp({ quality: 82 }).toFile(path.join(out, `r${form.id}.webp`));
  }
  await fs.writeFile(path.join(root, "public", "shows", "henshin-pet.js"), petModule(days));
  console.log(`${days.length} forms → public/shows/henshin/, public/shows/henshin-pet.js`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [first = "ja", mode, ...rest] = process.argv.slice(2);
  if (first === "pictures") await pictures();
  else {
    if (!["ja", "en"].includes(first)) throw new Error("usage: make-henshin-promo.mjs [ja|en] [still <seconds> <file> | sheet <file> [times]] | pictures");
    const { renderShow } = await import("./make-show-video.mjs");
    await renderShow({ id: "henshin-promo", lang: first, mode, rest, out: path.join(root, "marketing", "assets", `henshin-promo-${first}.mp4`) });
  }
}
