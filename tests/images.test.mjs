import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { decodeDataUrl, preparePhoto, splitSheet } from "../server/images.mjs";
import { FORM_CELLS } from "../server/rules.mjs";
import { syntheticSheet, tinyJpegDataUrl } from "./helpers.mjs";

async function inkBox(png) {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let minY = Infinity, maxY = -1;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (data[(y * info.width + x) * 4 + 3] > 40) {
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }
  }
  return { minY, maxY, width: info.width, height: info.height };
}

test("a data URL whose bytes don't match the declared type is rejected", async () => {
  const { buffer } = await tinyJpegDataUrl();
  assert.throws(() => decodeDataUrl(`data:image/png;base64,${buffer.toString("base64")}`), { code: "image" });
  assert.throws(() => decodeDataUrl("data:image/gif;base64,R0lGOD"), { code: "image" });
  assert.throws(() => decodeDataUrl("not a data url"), { code: "image" });
  assert.equal(decodeDataUrl(`data:image/jpeg;base64,${buffer.toString("base64")}`).length, buffer.length);
});

test("re-encoding strips metadata", async () => {
  const { dataUrl } = await tinyJpegDataUrl({ exif: true });
  const input = decodeDataUrl(dataUrl);
  assert.ok(input.includes("secret-gps-test"));
  const { full, thumb, vision } = await preparePhoto(input);
  for (const out of [full, thumb, vision]) {
    assert.equal(out.includes("secret-gps-test"), false);
    const meta = await sharp(out).metadata();
    assert.equal(meta.format, "jpeg");
    assert.equal(meta.exif, undefined);
  }
  assert.deepEqual([(await sharp(thumb).metadata()).width, (await sharp(thumb).metadata()).height], [320, 320]);
});

test("a synthetic 3×3 sheet splits onto a shared ground line even when a pose crosses the grid", async () => {
  const { cells } = await splitSheet(await syntheticSheet({ cross: true }));
  assert.deepEqual(Object.keys(cells).sort(), [...FORM_CELLS].sort());
  for (const cell of FORM_CELLS) {
    const box = await inkBox(cells[cell]);
    assert.equal(box.width, 512);
    assert.equal(box.height, 512);
    assert.ok(Math.abs(box.maxY - 459) <= 2, `${cell} bottom at ${box.maxY}`);
  }
  const neutral = await inkBox(cells.neutral);
  assert.ok(Math.abs(neutral.maxY - neutral.minY + 1 - 380) <= 3);
});

test("a flat opaque background is removed", async () => {
  const { cells } = await splitSheet(await syntheticSheet({ opaque: true }));
  const { data } = await sharp(cells.happy).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  assert.equal(data[3], 0); // top-left pixel transparent
});

test("a missing cell fails", async () => {
  await assert.rejects(splitSheet(await syntheticSheet({ missing: 5 })), { code: "sheet" });
});

test("a non-square sheet fails", async () => {
  const wide = await sharp({ create: { width: 900, height: 500, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).png().toBuffer();
  await assert.rejects(splitSheet(wide), { code: "sheet" });
});
