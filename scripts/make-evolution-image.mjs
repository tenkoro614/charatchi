// Builds a 1200×675 "three days of odd photos" picture from a pet's real evolutions:
// the first form, then each photo it ate (as a taped snapshot) and what it became the next morning.
// Usage: node scripts/make-evolution-image.mjs <pet folder with save.json, forms/, memories/> [output name]
import sharp from "sharp";
import path from "node:path";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [dir, outName = "evolution-1200x675.png"] = process.argv.slice(2);
if (!dir) throw new Error("usage: make-evolution-image.mjs <pet folder> [output name]");
const save = JSON.parse(await fs.readFile(path.join(dir, "save.json"), "utf8"));
const steps = save.forms.filter((f) => f.kind === "evolved").slice(0, 3).map((f) => ({
  form: f,
  memory: save.memories.find((m) => m.id === f.memoryIds[0]),
}));
if (steps.length < 3) throw new Error("the pet needs three evolutions");

const W = 1200, H = 675;
const FONT = "'Hiragino Maru Gothic ProN', 'Hiragino Sans', sans-serif";
const COCOA = "#5a3a2c", PAPER = "#fffdf8", PINK = "#f07f9c";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const uri = async (pipeline, type = "png") => `data:image/${type};base64,${(await pipeline.toBuffer()).toString("base64")}`;
const petUri = (file, size) => uri(sharp(file).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png());
const text = (x, y, size, fill, body, extra = "") =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="${size}" fill="${fill}" ${extra}>${esc(body)}</text>`;

// Sunburst backdrop with a few confetti dots.
let svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#fff3e4"/>`;
for (let i = 0; i < 24; i += 2) {
  const a = (i / 24) * Math.PI * 2, b = ((i + 1) / 24) * Math.PI * 2, r = 1400, cx = W / 2, cy = 430;
  svg += `<path d="M${cx} ${cy} L${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r} L${cx + Math.cos(b) * r} ${cy + Math.sin(b) * r} Z" fill="#ffe6c9"/>`;
}
const dots = ["#f59bb0", "#ffe08a", "#a9dfc4", "#bfe3f7", "#d8cdf4"];
for (let i = 0; i < 26; i++) {
  const x = (i * 197 + 61) % W, y = 112 + ((i * 131) % 520);
  svg += `<circle cx="${x}" cy="${y}" r="${5 + (i % 3) * 2}" fill="${dots[i % dots.length]}" opacity="0.8"/>`;
}

// Headline.
svg += text(W / 2, 62, 46, COCOA, "へんな写真だけ 3日間 食べさせたら、こうなった。", `stroke="${PAPER}" stroke-width="12" stroke-linejoin="round" paint-order="stroke"`);
svg += text(W / 2, 100, 22, "#8a6a5a", "It becomes what it eats — キャラっち  charatchi.web.app");

// Four forms along the bottom, three taped snapshots above the gaps.
const PET = 236, petY = 352, centers = [150, 450, 750, 1050];
const files = [path.join(root, "public", "assets", "happy.png"), ...steps.map((s) => path.join(dir, "forms", String(s.form.id), "happy.png"))];
const names = ["さいしょの すがた", ...steps.map((s) => s.form.name.ja)];
for (const [i, file] of files.entries()) {
  const cx = centers[i];
  svg += `<ellipse cx="${cx}" cy="${petY + PET - 14}" rx="92" ry="14" fill="${COCOA}" opacity="0.12"/>
    <image x="${cx - PET / 2}" y="${petY}" width="${PET}" height="${PET}" xlink:href="${await petUri(file, PET * 2)}"/>`;
  const w = Math.max(150, [...names[i]].length * 25 + 44);
  svg += `<rect x="${cx - w / 2}" y="600" width="${w}" height="46" rx="23" fill="${i ? PINK : PAPER}" stroke="${COCOA}" stroke-width="4"/>`;
  svg += text(cx, 632, 24, i ? PAPER : COCOA, names[i]);
}
for (const [i, step] of steps.entries()) {
  const cx = (centers[i] + centers[i + 1]) / 2, top = 126, tilt = [-6, 5, -4][i];
  const photo = await uri(sharp(path.join(dir, "memories", `${step.memory.id}.jpg`)).resize(320, 280, { fit: "cover" }).jpeg({ quality: 88 }), "jpeg");
  svg += `<g transform="rotate(${tilt} ${cx} ${top + 105})">
    <rect x="${cx - 92}" y="${top}" width="184" height="212" rx="8" fill="#ffffff" stroke="${COCOA}" stroke-width="4"/>
    <image x="${cx - 80}" y="${top + 12}" width="160" height="140" xlink:href="${photo}" preserveAspectRatio="xMidYMid slice"/>
    ${text(cx, top + 190, 24, COCOA, `${i + 1}日目の ごはん`)}
    <rect x="${cx - 38}" y="${top - 13}" width="76" height="26" rx="3" fill="#ffe08a" opacity="0.9" transform="rotate(${-tilt * 1.5} ${cx} ${top})"/>
  </g>`;
  // "munch" arrow from one form to the next.
  svg += `<path d="M${cx - 44} 470 h62" stroke="${PINK}" stroke-width="12" stroke-linecap="round"/>
    <path d="M${cx + 14} 448 l34 22 l-34 22 z" fill="${PINK}"/>`;
  svg += text(cx, 432, 24, PINK, "もぐもぐ", `stroke="${PAPER}" stroke-width="8" stroke-linejoin="round" paint-order="stroke"`);
}
// What the last form says when you tap it.
const line = steps[2].form.voice?.tap?.[0]?.ja;
if (line) {
  const w = [...line].length * 25 + 40, cx = Math.min(W - w / 2 - 14, centers[3] + 50);
  svg += `<rect x="${cx - w / 2}" y="338" width="${w}" height="44" rx="22" fill="${PAPER}" stroke="${COCOA}" stroke-width="4"/>
    <path d="M${cx - 10} 380 l10 14 l10 -16" fill="${PAPER}" stroke="${COCOA}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="${cx - 12}" y="374" width="24" height="7" fill="${PAPER}"/>`;
  svg += text(cx, 369, 24, COCOA, line);
}
svg += "</svg>";

const out = path.join(root, "marketing", "assets", outName);
await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(out);
console.log(out);
