// The promotion of the Study tab: marketing/assets/study-promo-<ja|en>.mp4, 46 s, 1080×1920 with sound.
//   node scripts/make-study-promo.mjs [ja|en]                               the movie
//   node scripts/make-study-promo.mjs [ja|en] still <seconds> <file.jpg>    one frame
//   node scripts/make-study-promo.mjs [ja|en] sheet <file.jpg> [t,t,…]      many frames on one sheet, to look over
// The promotion is a show of its own, public/shows/study-promo.js, cut on the beat from the lessons of the Study tab
// (public/study/), so it is rendered the way every show is (scripts/make-show-video.mjs): drawn in headless Chrome
// frame by frame, framed for the phone apps, with the sound made by the same module. No AI, no network.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderShow } from "./make-show-video.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [lang = "ja", mode, ...rest] = process.argv.slice(2);
if (!["ja", "en"].includes(lang)) throw new Error("usage: make-study-promo.mjs [ja|en] [still <seconds> <file> | sheet <file> [times]]");
await renderShow({ id: "study-promo", lang, mode, rest, out: path.join(root, "marketing", "assets", `study-promo-${lang}.mp4`) });
