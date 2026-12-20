// The promotion of もちグラム (the cast's photo app): marketing/assets/mochigram-promo-<ja|en>.mp4, 35 s, 1080×1920 with sound.
//   node scripts/make-mochigram-promo.mjs [ja|en]                               the movie
//   node scripts/make-mochigram-promo.mjs [ja|en] still <seconds> <file.jpg>    one frame
//   node scripts/make-mochigram-promo.mjs [ja|en] sheet <file.jpg> [t,t,…]      many frames on one sheet, to look over
// The promotion is a show of its own, public/shows/mochigram-promo.js, drawn by code
// so it is rendered the way every show is (scripts/make-show-video.mjs): drawn in headless Chrome
// frame by frame, framed for the phone apps, with the sound made by the same module. No AI, no network.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderShow } from "./make-show-video.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [lang = "ja", mode, ...rest] = process.argv.slice(2);
if (!["ja", "en"].includes(lang)) throw new Error("usage: make-mochigram-promo.mjs [ja|en] [still <seconds> <file> | sheet <file> [times]]");
await renderShow({ id: "mochigram-promo", lang, mode, rest, out: path.join(root, "marketing", "assets", `mochigram-promo-${lang}.mp4`) });
