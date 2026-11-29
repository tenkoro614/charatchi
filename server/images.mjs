// Upload decoding/re-encoding and 3×3 sheet splitting (sharp only).
import sharp from "sharp";
import { RULES, FORM_CELLS } from "./rules.mjs";
import { AppError } from "./errors.mjs";

const DATA_URL = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=\s]+)$/;

function magicType(buf) {
  if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "png";
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (buf.length >= 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

/** data:image/(png|jpeg|webp);base64,… → Buffer (≤ 8 MiB, magic bytes must match). */
export function decodeDataUrl(dataUrl) {
  if (typeof dataUrl !== "string") throw new AppError("image");
  const match = DATA_URL.exec(dataUrl);
  if (!match) throw new AppError("image");
  const declared = match[1] === "jpg" ? "jpeg" : match[1];
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length > RULES.limits.uploadBytes) throw new AppError("imageSize");
  if (magicType(buffer) !== declared) throw new AppError("image");
  return buffer;
}

/** Re-encode an uploaded photo: EXIF rotation applied, metadata stripped, flattened on white. */
export async function preparePhoto(buffer) {
  let meta;
  try {
    meta = await sharp(buffer, { limitInputPixels: 64_000_000 }).metadata();
  } catch {
    throw new AppError("image");
  }
  if (!["png", "jpeg", "webp"].includes(meta.format) || (meta.pages ?? 1) > 1) throw new AppError("image");
  const base = () => sharp(buffer, { limitInputPixels: 64_000_000 }).rotate().flatten({ background: "#ffffff" });
  try {
    const [full, thumb, vision] = await Promise.all([
      base().resize(1024, 1024, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 86, mozjpeg: true }).toBuffer(),
      base().resize(320, 320, { fit: "cover" }).jpeg({ quality: 80, mozjpeg: true }).toBuffer(),
      base().resize(768, 768, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer(),
    ]);
    return { full, thumb, vision };
  } catch {
    throw new AppError("image");
  }
}

/** Downscale a stored photo for the diary call (512 px JPEG). */
export async function smallJpeg(buffer, size = 512) {
  return sharp(buffer).resize(size, size, { fit: "inside", withoutEnlargement: true }).flatten({ background: "#ffffff" })
    .jpeg({ quality: 82, mozjpeg: true }).toBuffer();
}

/** A generated room, normalized to a 1024 px square JPEG. */
export async function roomJpeg(buffer) {
  try {
    return await sharp(buffer).resize(1024, 1024, { fit: "cover" }).flatten({ background: "#fdecd8" })
      .jpeg({ quality: 86, mozjpeg: true }).toBuffer();
  } catch {
    throw new AppError("sheet", { detail: "undecodable room" });
  }
}

/** The first room (an SVG drawing) as a PNG, to hand to the image model as a reference. */
export async function rasterRoom(svgFile) {
  return sharp(svgFile).resize(1024, 1024).png().toBuffer();
}

// ------------------------------------------------------------------ sheet splitting

function colorDistance(data, i, c) {
  return Math.abs(data[i] - c[0]) + Math.abs(data[i + 1] - c[1]) + Math.abs(data[i + 2] - c[2]);
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

/** Flood-fill the background from every border pixel through pixels close to the corner median color. */
function removeBackground(data, width, height) {
  const corners = [0, width - 1, (height - 1) * width, height * width - 1].map((p) => p * 4);
  const bg = [0, 1, 2].map((k) => median(corners.map((i) => data[i + k])));
  const seen = new Uint8Array(width * height);
  const stack = [];
  const push = (x, y) => {
    const p = y * width + x;
    if (seen[p]) return;
    seen[p] = 1;
    if (colorDistance(data, p * 4, bg) < 42) stack.push(p);
  };
  for (let x = 0; x < width; x++) { push(x, 0); push(x, height - 1); }
  for (let y = 0; y < height; y++) { push(0, y); push(width - 1, y); }
  while (stack.length) {
    const p = stack.pop();
    data[p * 4 + 3] = 0;
    const x = p % width;
    const y = (p - x) / width;
    if (x > 0) push(x - 1, y);
    if (x < width - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < height - 1) push(x, y + 1);
  }
}

function bestCut(profile, expected, window) {
  let best = expected;
  let bestValue = Infinity;
  const from = Math.max(1, Math.round(expected - window));
  const to = Math.min(profile.length - 2, Math.round(expected + window));
  for (let i = from; i <= to; i++) {
    const value = profile[i] + Math.abs(i - expected) * 1e-3; // prefer the center on ties
    if (value < bestValue) { bestValue = value; best = i; }
  }
  return best;
}

/**
 * Split a generated 3×3 expression sheet into nine normalized 512×512 PNG cells sharing one scale and ground line.
 * Returns { cells: {cell: Buffer}, sheet: Buffer }.
 */
export async function splitSheet(input) {
  let raw;
  try {
    raw = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  } catch {
    throw new AppError("sheet", { detail: "undecodable" });
  }
  const { width, height } = raw.info;
  const data = raw.data;
  if (width < 300 || height < 300 || Math.abs(width / height - 1) > 0.1) {
    throw new AppError("sheet", { detail: `bad size ${width}x${height}` });
  }

  // Opaque sheet? sample pixels for transparency.
  let transparent = 0;
  let samples = 0;
  for (let p = 0; p < width * height; p += 97) {
    samples += 1;
    if (data[p * 4 + 3] < 40) transparent += 1;
  }
  if (transparent / samples < 0.05) removeBackground(data, width, height);

  const ink = (x, y) => data[(y * width + x) * 4 + 3] > 40;
  const cols = new Float64Array(width);
  const rows = new Float64Array(height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (ink(x, y)) { cols[x] += 1; rows[y] += 1; }
    }
  }
  const xCuts = [0, bestCut(cols, width / 3, width / 14), bestCut(cols, (2 * width) / 3, width / 14), width];
  const yCuts = [0, bestCut(rows, height / 3, height / 14), bestCut(rows, (2 * height) / 3, height / 14), height];

  const boxes = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const x0 = xCuts[c], x1 = xCuts[c + 1], y0 = yCuts[r], y1 = yCuts[r + 1];
      let minX = Infinity, minY = Infinity, maxX = -1, maxY = -1, count = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          if (!ink(x, y)) continue;
          count += 1;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
      const area = (x1 - x0) * (y1 - y0);
      const cell = FORM_CELLS[r * 3 + c];
      if (count < area * 0.02) throw new AppError("sheet", { detail: `empty cell ${cell}` });
      boxes.push({ cell, left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 });
    }
  }

  const cleaned = sharp(data, { raw: { width, height, channels: 4 } });
  const cleanedPng = await cleaned.png().toBuffer();
  const neutral = boxes.find((b) => b.cell === "neutral");
  const shared = 380 / neutral.height;
  const cells = {};
  for (const box of boxes) {
    const scale = Math.min(shared, 488 / box.width, 448 / box.height);
    const w = Math.max(1, Math.round(box.width * scale));
    const h = Math.max(1, Math.round(box.height * scale));
    const piece = await sharp(cleanedPng)
      .extract({ left: box.left, top: box.top, width: box.width, height: box.height })
      .resize(w, h, { kernel: "lanczos3", fit: "fill" })
      .png()
      .toBuffer();
    cells[box.cell] = await sharp({
      create: { width: 512, height: 512, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite([{ input: piece, left: Math.round((512 - w) / 2), top: Math.max(0, 460 - h) }])
      .png({ compressionLevel: 9 })
      .toBuffer();
  }
  const sheet = await sharp(input).png({ compressionLevel: 9 }).toBuffer();
  return { cells, sheet };
}
