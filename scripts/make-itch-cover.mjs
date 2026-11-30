// Builds the itch.io cover (marketing/assets/itch-cover-630x500.png) and the launcher zip (marketing/itch/).
// The launcher is a one-page "Play" card that opens the real game, because the game needs its own server.
// Usage: node scripts/make-itch-cover.mjs <pet folder with forms/1..3>
import sharp from "sharp";
import path from "node:path";
import fs from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [dir] = process.argv.slice(2);
if (!dir) throw new Error("usage: make-itch-cover.mjs <pet folder>");
const W = 630, H = 500, font = "'Hiragino Maru Gothic ProN', 'Hiragino Sans', sans-serif";
const files = [path.join(root, "public", "assets", "happy.png"), ...[1, 2, 3].map((n) => path.join(dir, "forms", String(n), "happy.png"))];
const layers = [];
for (const [i, f] of files.entries()) {
  layers.push({ input: await sharp(f).resize(150, 150, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer(), left: 12 + i * 152, top: 300 });
}
const t = (y, size, fill, text, extra = "") => `<text x="${W / 2}" y="${y}" text-anchor="middle" font-family="${font}" font-size="${size}" fill="${fill}" ${extra}>${text}</text>`;
const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff3e4"/>
  ${t(108, 96, "#5a3a2c", "Charatchi", 'font-weight="700"')}${t(160, 34, "#f07f9c", "キャラっち", 'font-weight="700" letter-spacing="4"')}
  ${t(222, 28, "#5a3a2c", "A pet that evolves by eating your photos", 'font-weight="700"')}${t(264, 24, "#8a6a5a", "写真を食べて しんかする ペット")}</svg>`);
const cover = path.join(root, "marketing", "assets", "itch-cover-630x500.png");
await sharp(svg).composite(layers).png().toFile(cover);
const itch = path.join(root, "marketing", "itch");
await fs.copyFile(cover, path.join(itch, "cover.png"));
await fs.rm(path.join(itch, "charatchi-itch.zip"), { force: true });
execFileSync("zip", ["-q", "charatchi-itch.zip", "index.html", "cover.png"], { cwd: itch });
console.log(cover);
