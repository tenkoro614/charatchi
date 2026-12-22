// Draws よもぎもち (Yomogi Mochi, id "mochi"): the nine pictures in public/fighters/mochi/ from the plain white ones in
// scripts/white-mochi/, which are the player's pet before it evolves. No AI, no network: the white becomes mugwort
// green, the cheeks are painted again on top, and two leaves grow on its head.
// Usage: node scripts/make-yomogi.mjs [check sheet.png]
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SIZE = 256;
const TOP = [226, 238, 212]; // the green of its head…
const FOOT = [186, 214, 164]; // …and of its feet
const INK = "#5a3a2c";
/** Each picture and the middles of its cheeks (a back has none). */
const POSES = {
  idle: [[79, 114], [178, 113]], win: [[79, 106], [177, 106]], attack: [[82, 108], [175, 108]], hurt: [[80, 109], [178, 109]], down: [[81, 110], [174, 110]],
  "back-idle": [], "back-win": [], "back-attack": [], "back-hurt": [],
};
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** One leaf, its stalk at (0, 0), pointing up and out to one side. */
const leaf = (x, y, turn, k) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})"><path d="M0 0C-11 -8 -11 -23 0 -33C11 -23 11 -8 0 0Z" fill="#8cbb6c" stroke="${INK}" stroke-width="2.7" stroke-linejoin="round"/>` +
  `<path d="M0 -5V-22" stroke="#6b9a50" stroke-width="1.8" stroke-linecap="round"/></g>`;

const sheet = [];
for (const [pose, cheeks] of Object.entries(POSES)) {
  const px = await sharp(path.join(root, "scripts", "white-mochi", `${pose}.webp`)).ensureAlpha().raw().toBuffer();
  let crown = SIZE; // the top of the head, in the middle of the picture
  for (let y = SIZE - 1; y >= 0; y--) if (px[(y * SIZE + 128) * 4 + 3] > 128) crown = y;
  for (let i = 0; i < SIZE * SIZE; i++) {
    const [r, g, b] = [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]];
    const y = Math.floor(i / SIZE);
    // White and grey take the colour, and so does the edge of the outline; a tongue, a tear or a spark keeps its own.
    const take = 1 - clamp((Math.max(r, g, b) - Math.min(r, g, b) - 50) / 20);
    const down = clamp((y / SIZE - 0.2) / 0.65);
    [r, g, b].forEach((v, k) => (px[i * 4 + k] = Math.round(v * (1 - take) + (v * (TOP[k] + (FOOT[k] - TOP[k]) * down) / 255) * take)));
  }
  const cheek = cheeks.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="8.5" fill="#ffa3b3" opacity="0.9" filter="url(#soft)"/>`).join("");
  const over = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}"><defs><filter id="soft"><feGaussianBlur stdDeviation="1.6"/></filter></defs>${cheek}${leaf(127, crown + 3, -52, 0.95)}${leaf(129, crown + 3, 48, 0.85)}</svg>`;
  const out = await sharp(px, { raw: { width: SIZE, height: SIZE, channels: 4 } }).composite([{ input: Buffer.from(over) }]).png().toBuffer();
  await sharp(out).webp({ quality: 90, alphaQuality: 95 }).toFile(path.join(root, "public", "fighters", "mochi", `${pose}.webp`));
  sheet.push(out);
}
if (process.argv[2]) {
  await sharp({ create: { width: SIZE * 5, height: SIZE * 2, channels: 4, background: "#fff3e4" } })
    .composite(sheet.map((input, i) => ({ input, left: (i % 5) * SIZE, top: Math.floor(i / 5) * SIZE })))
    .png().toFile(process.argv[2]);
}
