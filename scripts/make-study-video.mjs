// A lesson of the Study tab as a video of its own: marketing/assets/study-<lesson>-<ja|en>.mp4, 1080×1920 with sound.
//   node scripts/make-study-video.mjs <lesson> [ja|en]                               the movie
//   node scripts/make-study-video.mjs <lesson> [ja|en] still <seconds> <file.jpg>    one frame
//   node scripts/make-study-video.mjs <lesson> [ja|en] sheet <file.jpg> [t,t,…]      many frames on one sheet, to look over
// The lesson (public/study/<lesson>.js) plays whole between a hook card and the end card of the Study promotion
// (public/shows/study-video.js), rendered the way every show is (scripts/make-show-video.mjs): drawn in headless Chrome
// frame by frame, framed for the phone apps, with the sound made by the same modules. No AI, no network.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderShow } from "./make-show-video.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [lesson, lang = "ja", mode, ...rest] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(lesson ?? "") || !["ja", "en"].includes(lang)) throw new Error("usage: make-study-video.mjs <lesson> [ja|en] [still <seconds> <file> | sheet <file> [times]]");
await renderShow({ id: `study-${lesson}`, lesson, lang, mode, rest, out: path.join(root, "marketing", "assets", `study-${lesson}-${lang}.mp4`) });
