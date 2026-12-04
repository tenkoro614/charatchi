// Builds the back views of the ten riders of もちもちレース (public/fighters/<id>/back-<pose>.webp) from their
// front views: the race is seen from behind, so a rider going away shows its back.
// Usage: node scripts/make-rider-backs.mjs [folder for a check sheet]
// No AI, no network. A mochi's back is its front without the face: the eyes are found in the standing picture
// (two dark spots side by side, clear of the outline), the face around them is painted over with the body's own
// colours flowing in from its edges, and the picture is mirrored.
import sharp from "sharp";
import path from "node:path";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [sheetDir] = process.argv.slice(2);
const IDS = ["mochi", "rocket", "peacock", "pizza", "carnival", "panda", "cuckoo", "pinata", "pyramid", "balloon"];
const POSES = ["idle", "attack", "hurt", "win"];
const SIZE = 256;
const at = (x, y) => y * SIZE + x;

const read = async (id, pose) => new Uint8Array(await sharp(path.join(root, "public", "fighters", id, `${pose}.webp`)).ensureAlpha().raw().toBuffer());
const luma = (px, i) => 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];

/** Groups of touching pixels for which `is(i)` holds: [{ n, x, y (middle), x0, x1, y0, y1, edge: touches the outside }]. */
function blobs(is, outside) {
  const seen = new Uint8Array(SIZE * SIZE);
  const out = [];
  for (let start = 0; start < SIZE * SIZE; start++) {
    if (seen[start] || !is(start)) continue;
    const blob = { n: 0, x: 0, y: 0, x0: SIZE, x1: 0, y0: SIZE, y1: 0, edge: false };
    const stack = [start];
    seen[start] = 1;
    while (stack.length) {
      const i = stack.pop();
      const x = i % SIZE, y = (i / SIZE) | 0;
      blob.n += 1;
      blob.x += x;
      blob.y += y;
      blob.x0 = Math.min(blob.x0, x);
      blob.x1 = Math.max(blob.x1, x);
      blob.y0 = Math.min(blob.y0, y);
      blob.y1 = Math.max(blob.y1, y);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= SIZE || ny >= SIZE) continue;
        const j = at(nx, ny);
        if (outside(j)) blob.edge = true;
        else if (!seen[j] && is(j)) {
          seen[j] = 1;
          stack.push(j);
        }
      }
    }
    blob.x /= blob.n;
    blob.y /= blob.n;
    out.push(blob);
  }
  return out;
}

/** The two eyes in a standing picture: the pair of dark spots of a size, level with each other. */
function eyes(px) {
  const spots = blobs((i) => px[i * 4 + 3] > 200 && luma(px, i) < 95, (i) => px[i * 4 + 3] < 60)
    .filter((b) => !b.edge && b.n >= 25 && b.n <= 700 && b.x1 - b.x0 < 34 && b.y1 - b.y0 < 34);
  let best = null;
  for (const a of spots) for (const b of spots) {
    if (a.x >= b.x) continue;
    const apart = b.x - a.x;
    if (apart < 26 || apart > 110) continue;
    const score = Math.abs(a.y - b.y) * 3 + Math.abs(a.n - b.n) / Math.max(a.n, b.n) * 20 + Math.abs((a.x + b.x) / 2 - SIZE / 2) * 0.5;
    if (!best || score < best.score) best = { score, a, b };
  }
  if (!best) throw new Error("no eyes found");
  return best;
}

/** Paints over the pixels of `hole` with the colours around it, flowing in from its edge. */
function fill(px, hole) {
  const list = [];
  for (let i = 0; i < SIZE * SIZE; i++) if (hole[i]) list.push(i);
  const value = new Float32Array(SIZE * SIZE * 3);
  for (let i = 0; i < SIZE * SIZE; i++) for (let c = 0; c < 3; c++) value[i * 3 + c] = px[i * 4 + c];
  // Start from the average of the rim, then let it settle.
  const rim = [0, 0, 0, 0];
  for (const i of list) for (const d of [1, -1, SIZE, -SIZE]) if (!hole[i + d]) {
    for (let c = 0; c < 3; c++) rim[c] += value[(i + d) * 3 + c];
    rim[3] += 1;
  }
  for (const i of list) for (let c = 0; c < 3; c++) value[i * 3 + c] = rim[c] / rim[3];
  for (let pass = 0; pass < 900; pass++) {
    for (const i of list) for (let c = 0; c < 3; c++) {
      value[i * 3 + c] = (value[(i + 1) * 3 + c] + value[(i - 1) * 3 + c] + value[(i + SIZE) * 3 + c] + value[(i - SIZE) * 3 + c]) / 4;
    }
  }
  for (const i of list) for (let c = 0; c < 3; c++) px[i * 4 + c] = Math.round(value[i * 3 + c]);
}

const made = [];
for (const id of IDS) {
  const standing = await read(id, "idle");
  const { a, b } = eyes(standing);
  const apart = b.x - a.x;
  const eyeY = (a.y + b.y) / 2;
  // The face: the eyes, the cheeks outside them, the mouth below (and whatever a pose does with its brows).
  const box = { x0: a.x - apart * 0.62, x1: b.x + apart * 0.62, y0: eyeY - apart * 0.5, y1: eyeY + apart * 0.62 };
  console.log(`${id}: eyes ${apart.toFixed(0)} px apart at y ${eyeY.toFixed(0)}`);
  for (const pose of POSES) {
    const px = await read(id, pose);
    // Inside the body, away from its outline: where the body's own colour is.
    const solid = new Uint8Array(SIZE * SIZE);
    for (let i = 0; i < SIZE * SIZE; i++) solid[i] = px[i * 4 + 3] > 200 ? 1 : 0;
    const depth = new Uint8Array(SIZE * SIZE); // how far in from the outside, up to 9
    for (let pass = 1; pass <= 9; pass++) {
      for (let y = 1; y < SIZE - 1; y++) for (let x = 1; x < SIZE - 1; x++) {
        const i = at(x, y);
        if (solid[i] && depth[i] === pass - 1 && depth[i + 1] >= pass - 1 && depth[i - 1] >= pass - 1 && depth[i + SIZE] >= pass - 1 && depth[i - SIZE] >= pass - 1 && solid[i + 1] && solid[i - 1] && solid[i + SIZE] && solid[i - SIZE]) depth[i] = pass;
      }
    }
    const hole = new Uint8Array(SIZE * SIZE);
    const rx = (box.x1 - box.x0) / 2, ry = (box.y1 - box.y0) / 2, mx = (box.x0 + box.x1) / 2, my = (box.y0 + box.y1) / 2;
    for (let y = 2; y < SIZE - 2; y++) for (let x = 2; x < SIZE - 2; x++) {
      // A rounded box (a squircle), kept clear of the outline.
      if (((x - mx) / rx) ** 4 + ((y - my) / ry) ** 4 <= 1 && depth[at(x, y)] >= 8) hole[at(x, y)] = 1;
    }
    fill(px, hole);
    const file = path.join(root, "public", "fighters", id, `back-${pose}.webp`);
    await sharp(Buffer.from(px), { raw: { width: SIZE, height: SIZE, channels: 4 } }).flop().webp({ quality: 90, alphaQuality: 100 }).toFile(file);
    made.push({ id, pose, file });
  }
}

if (sheetDir) {
  // For checking: every back view on one sheet, on the night course's colour.
  await fs.mkdir(sheetDir, { recursive: true });
  const cell = 160;
  await sharp({ create: { width: cell * IDS.length, height: cell * POSES.length, channels: 3, background: "#8a7fc0" } })
    .composite(await Promise.all(made.map(async ({ id, pose, file }) => ({ input: await sharp(file).resize(cell, cell).png().toBuffer(), left: IDS.indexOf(id) * cell, top: POSES.indexOf(pose) * cell }))))
    .jpeg({ quality: 92 }).toFile(path.join(sheetDir, "backs.jpg"));
}
