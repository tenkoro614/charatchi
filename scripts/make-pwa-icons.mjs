// Draws the "maskable" app icons Android asks for: node scripts/make-pwa-icons.mjs
//
// Android cuts a home-screen icon to the launcher's own shape (a circle, a rounded square, a teardrop) and
// only promises to keep the middle of it: a circle 80% of the icon wide. The ordinary icon fills its square
// to the edge, so its head and feet would be cut off. Here the same picture is drawn smaller on the same
// background, so that all of the pet stays inside that circle. public/manifest.webmanifest lists both kinds.
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const assets = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "assets");
const SOURCE = path.join(assets, "icon-512.png");
/** How much of the icon's width the picture takes. Its far corners then lie at 0.78 × 0.707 = 0.55 of the way out, inside the kept circle's 0.8. */
export const MASKABLE_SCALE = 0.78;
export const MASKABLE_SIZES = [192, 512];

export async function makeMaskable(size) {
  const source = sharp(SOURCE);
  // The background is the colour of the picture's own corner, so the smaller picture has no visible edge.
  const { data } = await source.clone().extract({ left: 0, top: 0, width: 1, height: 1 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const background = { r: data[0], g: data[1], b: data[2], alpha: 1 };
  const inner = Math.round(size * MASKABLE_SCALE);
  const picture = await source.clone().resize(inner, inner).png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: picture, gravity: "centre" }])
    .removeAlpha()
    .png()
    .toBuffer();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const size of MASKABLE_SIZES) {
    const file = path.join(assets, `icon-maskable-${size}.png`);
    await sharp(await makeMaskable(size)).toFile(file);
    console.log(`wrote ${path.relative(process.cwd(), file)}`);
  }
}
