// Builds marketing/assets/evolution-1200x675.png: three photos and the forms the pet evolved into after eating them.
// Usage: node scripts/make-evolution-image.mjs <player folder> <memoryId:formId> ...
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [dir, ...pairs] = process.argv.slice(2);
const save = JSON.parse(await (await import("node:fs/promises")).readFile(path.join(dir, "save.json"), "utf8"));
const W = 1200, H = 675, colW = 360, gap = 30, left = (W - 3 * colW - 2 * gap) / 2;
const font = "'Hiragino Maru Gothic ProN', 'Hiragino Sans', sans-serif";
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const layers = [];
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <text x="${W / 2}" y="62" text-anchor="middle" font-family="${font}" font-weight="700" font-size="42" fill="#5a3a2c">たべた写真で、すがたが かわる</text>
  <text x="${W / 2}" y="98" text-anchor="middle" font-family="${font}" font-size="23" fill="#8a6a5a">It becomes what it eats — キャラっち  charatchi.web.app</text>`;
for (const [i, pair] of pairs.slice(0, 3).entries()) {
  const [memoryId, formId] = pair.split(":");
  const x = left + i * (colW + gap);
  const form = save.forms.find((f) => String(f.id) === formId);
  const photo = await sharp(path.join(dir, "memories", `${memoryId}.jpg`)).resize(180, 180, { fit: "cover" })
    .composite([{ input: Buffer.from(`<svg width="180" height="180"><rect width="180" height="180" rx="26"/></svg>`), blend: "dest-in" }]).png().toBuffer();
  const pet = await sharp(path.join(dir, "forms", formId, "happy.png")).resize(236, 236, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  svg += `<rect x="${x}" y="118" width="${colW}" height="537" rx="36" fill="#fffdf8" stroke="#5a3a2c" stroke-width="5"/>
    <rect x="${x + 86}" y="132" width="188" height="188" rx="30" fill="none" stroke="#5a3a2c" stroke-width="4"/>
    <text x="${x + colW / 2}" y="356" text-anchor="middle" font-family="${font}" font-weight="700" font-size="30" fill="#f07f9c">▼</text>
    <text x="${x + colW / 2}" y="636" text-anchor="middle" font-family="${font}" font-weight="700" font-size="27" fill="#5a3a2c">${esc(form.name.ja)}</text>`;
  layers.push({ input: photo, left: Math.round(x + 90), top: 136 }, { input: pet, left: Math.round(x + 62), top: 366 });
}
svg += "</svg>";
const out = path.join(root, "marketing", "assets", "evolution-1200x675.png");
await sharp({ create: { width: W, height: H, channels: 3, background: "#fff3e4" } })
  .composite([{ input: Buffer.from(svg), left: 0, top: 0 }, ...layers]).png({ compressionLevel: 9 }).toFile(out);
console.log(out);
