// Builds the YouTube channel banner (marketing/assets/youtube-banner-2560x1440.png): the game's room, its name,
// and the first Mochi among pets that have evolved. No AI, no network: it only reuses saved pictures.
// Usage: node scripts/make-youtube-banner.mjs [--guide] [evolved pet picture ...]
// Without pictures it uses the six in marketing/assets/evolved/ (real evolutions: one pet per sample photo, grown
// with scripts/grow-marketing-pet.mjs, each one's forms/1/happy.png). The first four stand beside Mochi; a fifth
// and sixth stand further out, where only computers and TVs show them.
// YouTube shows different parts of a banner on different screens: a TV shows all 2560×1440, a computer a
// 2560×423 strip across the middle, and a phone only the middle 1546×423. So the name and five pets sit inside that
// middle box, and the room fills the rest. --guide also writes a copy with the phone and computer areas outlined.
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const asset = (name) => path.join(root, "public", "assets", name);
const args = process.argv.slice(2);
const withGuide = args.includes("--guide");
const given = args.filter((a) => a !== "--guide");
const EVOLVED = ["dinosaur-bones", "cotton-candy", "capybara-onsen", "tin-robot", "rocket-launch", "disco-ball"];
const evolved = given.length ? given : EVOLVED.map((name) => path.join(root, "marketing", "assets", "evolved", `${name}.png`));

const W = 2560, H = 1440;
const SAFE = { x: 507, y: 508, w: 1546, h: 423 };
const ROOM_TOP = 940; // which slice of the square room picture is used: its floor line lands inside the middle box
const FONT = "'Hiragino Maru Gothic ProN', 'Hiragino Sans', sans-serif";
const COCOA = "#5a3a2c", PAPER = "#fffdf8", PINK = "#f07f9c";

// Where pets stand: [centre x, feet y, height]. The first five are inside the middle box (Mochi takes the
// third, a little bigger and in front); the last two are out in the room.
const MOCHI_SLOT = 2;
const SLOTS = [
  [1218, 912, 226],
  [1392, 884, 208],
  [1568, 916, 266],
  [1744, 884, 208],
  [1920, 912, 226],
  [276, 900, 250],
  [2290, 900, 250],
];

/** A pet picture cut to its own outline and sized by height, placed with its feet at a slot. */
async function stand(file, [cx, feet, height]) {
  const input = await sharp(file).trim({ threshold: 8 }).resize({ height }).png().toBuffer();
  const { width } = await sharp(input).metadata();
  return { input, left: Math.round(cx - width / 2), top: feet - height };
}

const queue = [...evolved];
const placed = [];
for (const [i, slot] of SLOTS.entries()) {
  const file = i === MOCHI_SLOT ? asset("happy.png") : queue.shift();
  if (file) placed.push({ slot, file, mochi: i === MOCHI_SLOT });
}
// Furthest back first, so the pets in front overlap the ones behind.
placed.sort((a, b) => a.slot[1] - b.slot[1]);
const pets = await Promise.all(placed.map((p) => stand(p.file, p.slot)));

const room = await sharp(asset("room.svg"), { density: 300 }).resize(W, W).extract({ left: 0, top: ROOM_TOP, width: W, height: H }).toBuffer();
// Evolved pictures come with their own shadow; the first Mochi's does not.
const shadows = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  ${placed.filter((p) => p.mochi).map(({ slot: [cx, feet, height] }) => `<ellipse cx="${cx}" cy="${feet - 6}" rx="${height * 0.36}" ry="${height * 0.05}" fill="${COCOA}" opacity="0.14"/>`).join("")}
</svg>`);

const sparkle = (x, y, r, fill) =>
  `<path d="M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${fill}" stroke="${COCOA}" stroke-width="4" stroke-linejoin="round"/>`;

const card = { x: 520, y: 520, w: 596, h: 400 };
const words = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect x="${card.x}" y="${card.y}" width="${card.w}" height="${card.h}" rx="46" fill="${PAPER}" stroke="${COCOA}" stroke-width="7"/>
  <text x="${card.x + 36}" y="${card.y + 126}" font-family="${FONT}" font-weight="700" font-size="104" fill="${COCOA}">キャラっち</text>
  <text x="${card.x + 40}" y="${card.y + 176}" font-family="${FONT}" font-weight="700" font-size="30" fill="${PINK}" letter-spacing="7">CHARATCHI</text>
  <text x="${card.x + 38}" y="${card.y + 244}" font-family="${FONT}" font-weight="700" font-size="35" fill="${COCOA}">写真を食べて しんかする ペット</text>
  <text x="${card.x + 40}" y="${card.y + 288}" font-family="${FONT}" font-size="24" fill="${COCOA}">A pet that evolves by eating your photos</text>
  <rect x="${card.x + 38}" y="${card.y + 316}" width="300" height="50" rx="25" fill="${COCOA}"/>
  <text x="${card.x + 38 + 150}" y="${card.y + 350}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="24" fill="${PAPER}">charatchi.web.app</text>
  ${sparkle(1478, 560, 20, "#ffd86b")}
  ${sparkle(1662, 566, 16, "#ffb3c5")}
  ${sparkle(1838, 596, 18, "#ffd86b")}
  ${sparkle(1304, 610, 15, "#ffb3c5")}
</svg>`);

const out = path.join(root, "marketing", "assets", "youtube-banner-2560x1440.png");
const banner = await sharp(room)
  .composite([{ input: shadows, left: 0, top: 0 }, ...pets, { input: words, left: 0, top: 0 }])
  .png({ compressionLevel: 9 })
  .toBuffer();
await sharp(banner).toFile(out);
console.log(out);

if (withGuide) {
  const guide = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <rect x="0" y="${SAFE.y}" width="${W}" height="${SAFE.h}" fill="none" stroke="#1976d2" stroke-width="6" stroke-dasharray="30 18"/>
    <rect x="${SAFE.x}" y="${SAFE.y}" width="${SAFE.w}" height="${SAFE.h}" fill="none" stroke="#d32f2f" stroke-width="6"/>
  </svg>`);
  const guideOut = out.replace(/\.png$/, "-guide.png");
  await sharp(banner).composite([{ input: guide, left: 0, top: 0 }]).toFile(guideOut);
  console.log(guideOut);
}
