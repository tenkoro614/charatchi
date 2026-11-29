// Builds the 1200×630 link-preview image (public/share.png) from the game's own artwork. No AI, no network.
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const asset = (name) => path.join(root, "public", "assets", name);
const W = 1200, H = 630;

const room = await sharp(asset("room.svg"), { density: 150 }).resize(W, W).extract({ left: 0, top: 380, width: W, height: H }).toBuffer();
const pet = await sharp(asset("happy.png")).resize(430, 430).toBuffer();
const font = "'Hiragino Maru Gothic ProN', 'Hiragino Sans', sans-serif";
const text = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect x="40" y="40" width="660" height="550" rx="44" fill="#fffdf8" fill-opacity="0.94" stroke="#5a3a2c" stroke-width="6"/>
  <text x="84" y="170" font-family="${font}" font-weight="700" font-size="104" fill="#5a3a2c">キャラっち</text>
  <text x="88" y="232" font-family="${font}" font-weight="700" font-size="34" fill="#f07f9c" letter-spacing="6">CHARATCHI</text>
  <text x="88" y="318" font-family="${font}" font-weight="700" font-size="42" fill="#5a3a2c">おもいでを食べて そだつ、</text>
  <text x="88" y="376" font-family="${font}" font-weight="700" font-size="42" fill="#5a3a2c">ふしぎな ともだち</text>
  <text x="88" y="446" font-family="${font}" font-size="29" fill="#5a3a2c">A little friend that grows by</text>
  <text x="88" y="486" font-family="${font}" font-size="29" fill="#5a3a2c">eating your photo memories</text>
  <rect x="88" y="518" width="320" height="48" rx="24" fill="#5a3a2c"/>
  <text x="248" y="551" text-anchor="middle" font-family="${font}" font-weight="700" font-size="24" fill="#fffdf8">charatchi.web.app</text>
</svg>`);
const out = path.join(root, "public", "share.png");
await sharp(room).composite([{ input: pet, left: 735, top: 150 }, { input: text, left: 0, top: 0 }]).png({ compressionLevel: 9 }).toFile(out);
console.log(out);
