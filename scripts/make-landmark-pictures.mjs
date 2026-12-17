// The map's buildings as pictures of their own: public/assets/map/lm/<id>.svg, one for each symbol of the sprite
// public/assets/map/landmarks.svg. The game itself uses the sprite; a video drawn on a canvas (public/shows/map-promo.js)
// can only load whole pictures, so each building is copied out here. The windmill gets its sails on.
//   node scripts/make-landmark-pictures.mjs        (tests/map-promo.test.mjs fails if the copies are out of date)
import path from "node:path";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Every building of the sprite as the text of a picture of its own: { id: svg }. */
export async function landmarkPictures() {
  const sprite = await fs.readFile(path.join(root, "public", "assets", "map", "landmarks.svg"), "utf8");
  const symbols = Object.fromEntries([...sprite.matchAll(/<symbol id="lm-([a-z-]+)" viewBox="0 0 64 64">([\s\S]*?)<\/symbol>/g)].map((m) => [m[1], m[2]]));
  const { "windmill-blades": blades, ...buildings } = symbols;
  // the sails turn about (32,32) of their own box, and the windmill's hub is at (32,20)
  if (blades) buildings.windmill += `<g transform="translate(0 -12)">${blades}</g>`;
  return Object.fromEntries(Object.entries(buildings).map(([id, body]) => [id, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">${body}</svg>\n`]));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = path.join(root, "public", "assets", "map", "lm");
  await fs.mkdir(dir, { recursive: true });
  const pictures = await landmarkPictures();
  for (const [id, svg] of Object.entries(pictures)) await fs.writeFile(path.join(dir, `${id}.svg`), svg);
  console.log(`${Object.keys(pictures).length} buildings in public/assets/map/lm/`);
}
