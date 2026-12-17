// The promotion of the マップ (the town map and the pet's outings): marketing/assets/map-promo-<ja|en>.mp4, 35 s, 1080×1920 with sound.
//   node scripts/make-map-promo.mjs [ja|en]                               the movie
//   node scripts/make-map-promo.mjs [ja|en] still <seconds> <file.jpg>    one frame
//   node scripts/make-map-promo.mjs [ja|en] sheet <file.jpg> [t,t,…]      many frames on one sheet, to look over
// The promotion is a show of its own, public/shows/map-promo.js, drawn by code
// so it is rendered the way every show is (scripts/make-show-video.mjs): drawn in headless Chrome
// frame by frame, framed for the phone apps, with the sound made by the same module. No AI, no network.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderShow } from "./make-show-video.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [lang = "ja", mode, ...rest] = process.argv.slice(2);
if (!["ja", "en"].includes(lang)) throw new Error("usage: make-map-promo.mjs [ja|en] [still <seconds> <file> | sheet <file> [times]]");
await renderShow({ id: "map-promo", lang, mode, rest, out: path.join(root, "marketing", "assets", `map-promo-${lang}.mp4`) });
