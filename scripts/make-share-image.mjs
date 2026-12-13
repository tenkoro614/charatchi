// Builds the 1200×630 link-preview image (public/share.png) from the game's own artwork. No AI, no network.
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const asset = (name) => path.join(root, "public", "assets", name);
const W = 1200, H = 630;

const room = await sharp(asset("room.svg"), { density: 150 }).resize(W, W).extract({ left: 0, top: 380, width: W, height: H }).toBuffer();
// Everything sits inside the middle 900 px (x 150-1050): link cards such as note's crop the sides to about 3:2.
const pet = await sharp(asset("happy.png")).resize(330, 330).toBuffer();
const font = "'Hiragino Maru Gothic ProN', 'Hiragino Sans', sans-serif";
const text = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect x="160" y="56" width="560" height="518" rx="40" fill="#fffdf8" fill-opacity="0.94" stroke="#5a3a2c" stroke-width="6"/>
  <text x="440" y="168" text-anchor="middle" font-family="${font}" font-weight="700" font-size="92" fill="#5a3a2c">キャラっち</text>
  <text x="440" y="222" text-anchor="middle" font-family="${font}" font-weight="700" font-size="28" fill="#f07f9c" letter-spacing="6">CHARATCHI</text>
  <text x="440" y="300" text-anchor="middle" font-family="${font}" font-weight="700" font-size="36" fill="#5a3a2c">おもいでを食べて そだつ、</text>
  <text x="440" y="350" text-anchor="middle" font-family="${font}" font-weight="700" font-size="36" fill="#5a3a2c">ふしぎな ともだち</text>
  <text x="440" y="414" text-anchor="middle" font-family="${font}" font-size="25" fill="#5a3a2c">A little friend that grows by</text>
  <text x="440" y="450" text-anchor="middle" font-family="${font}" font-size="25" fill="#5a3a2c">eating your photo memories</text>
  <rect x="290" y="486" width="300" height="48" rx="24" fill="#5a3a2c"/>
  <text x="440" y="519" text-anchor="middle" font-family="${font}" font-weight="700" font-size="24" fill="#fffdf8">charatchi.web.app</text>
</svg>`);
const out = path.join(root, "public", "share.png");
await sharp(room).composite([{ input: pet, left: 722, top: 200 }, { input: text, left: 0, top: 0 }]).png({ compressionLevel: 9 }).toFile(out);
console.log(out);
