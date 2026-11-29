// Import the character artwork into public/assets/.
// Accepts the original asset pack (charatchi-images-and-demo-*.zip), the replication kit zip
// (charatchi-replication-kit.zip, whose assets/ folder is already the finished output), or an extracted folder.
// Usage: npm run assets -- [zip or folder]
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "assets");
const EXPRESSIONS = [
  "happy", "sad", "sick", "sleepy", "in-bed", "hungry", "playing", "angry", "neutral", "excited", "calm", "surprised",
  "confident", "worried", "curious", "bored", "proud", "embarrassed", "tell-look-away-3", "tell-smirk-2",
  "tell-flustered-2", "tell-hesitation-2", "tell-confidence-2", "tell-poker-face-2",
];
const BADGES = ["cat", "dog", "bird", "magical-hero", "color-ranger", "martial-artist", "programmer", "doctor", "chef"];

const candidates = [
  process.argv[2],
  process.env.CHARATCHI_ASSET_SOURCE,
  path.join(ROOT, "..", "charatchi-replication-kit.zip"),
  path.join(os.homedir(), "Downloads", "charatchi-images-and-demo-2026-11-27.zip"),
].filter(Boolean);
const source = candidates.find((c) => existsSync(c));
if (!source) {
  console.error(`No asset source found. Tried:\n  ${candidates.join("\n  ")}`);
  process.exit(1);
}

let dir = source;
if (source.endsWith(".zip")) {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), "charatchi-assets-"));
  try {
    execFileSync("tar", ["-xf", source, "-C", dir], { stdio: "ignore" });
  } catch {
    execFileSync("unzip", ["-q", source, "-d", dir]);
  }
}

async function findAssets(base) {
  const tries = [base, path.join(base, "demo"), path.join(base, ".."), path.join(base, "replication-kit")];
  for (const t of tries) {
    for (const sub of ["assets", "demo/assets", "."]) {
      const p = path.join(t, sub);
      if (existsSync(path.join(p, "neutral.gif"))) return p;
    }
  }
  return null;
}

const assets = await findAssets(dir);
if (!assets) {
  console.error(`Could not find assets/neutral.gif inside ${source}`);
  process.exit(1);
}
await fs.mkdir(path.join(OUT, "badges"), { recursive: true });
const files = [];
const copy = async (from, to) => {
  await fs.copyFile(path.join(assets, from), path.join(OUT, to));
  files.push(to);
};

for (const id of EXPRESSIONS) {
  await copy(`${id}.gif`, `${id}.gif`);
  await copy(`${id}.png`, `${id}.png`);
}
for (const id of BADGES) {
  const from = existsSync(path.join(assets, `badge-${id}.png`)) ? `badge-${id}.png` : path.join("badges", `${id}.png`);
  await copy(from, path.join("badges", `${id}.png`));
}
for (const extra of ["neutral-foreground-mask.png", "game-neutral-base.png", "character-layout.json"]) await copy(extra, extra);

// Icons: from the app icon when present (asset pack), else reuse the kit's icons, else happy.png.
const appIcon = [
  path.join(dir, "iphone-artwork", "Assets.xcassets", "AppIcon.appiconset", "AppIcon.png"),
  path.join(assets, "icon-512.png"),
  path.join(assets, "happy.png"),
].find((p) => existsSync(p));
for (const size of [32, 180, 192, 512]) {
  const ready = path.join(assets, `icon-${size}.png`);
  if (!appIcon.includes("AppIcon") && existsSync(ready)) {
    await fs.copyFile(ready, path.join(OUT, `icon-${size}.png`));
    files.push(`icon-${size}.png`);
    continue;
  }
  await sharp(appIcon).resize(size, size, { fit: "contain", background: "#fff8ef" }).png().toFile(path.join(OUT, `icon-${size}.png`));
  files.push(`icon-${size}.png`);
}
await fs.writeFile(path.join(OUT, "imported.json"), JSON.stringify({ importedAt: new Date().toISOString(), files }, null, 2));
console.log(`Imported ${files.length} files from ${source} into public/assets/`);
