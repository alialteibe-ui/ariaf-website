/**
 * Convert + optimize the Rocky Maldives Dome (120) photos into web-ready WebP.
 *
 *   public/image/rocky-maldives-vip/*        →  public/image/chalets/rocky-vip/NN-<slug>.webp
 *
 * Inputs are mixed: 01-main is .jpeg, 02-pool is .PNG, the rest are .HEIC
 * (which no browser can render and sharp cannot read without libheif).
 *
 * Originals are read-only — nothing in rocky-maldives-vip/ is modified or deleted.
 * Aspect ratio is preserved: width-only resize, no cropping, so no architectural
 * detail is cut. Order follows the approved list exactly, 01-main first.
 *
 * Run from the project root:  node scripts/optimize-rocky-dome-images.mjs
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import heicConvert from "heic-convert";

const SRC_DIR = path.resolve(process.cwd(), "public/image/rocky-maldives-vip");
const OUT_DIR = path.resolve(process.cwd(), "public/image/chalets/rocky-vip");

const MAX_WIDTH = 1600;
const QUALITY = 82;

/** Approved display order. Output keeps the index so the order is self-evident. */
const ORDER = [
  "01-main",
  "02-pool",
  "03-exterior",
  "04-living-room",
  "05-bedroom",
  "06-majlis",
  "07-bathroom",
  "08-garden",
  "09-outdoor-seating",
  "10-dining",
  "11-entrance",
  "12-palm-walkway",
  "IMG_1984",
];

const kb = (b) => Math.round(b / 1024);

/** Resolve a base name to its real file, whatever the extension's case. */
async function resolveSource(base, entries) {
  const hit = entries.find((e) => path.parse(e).name.toLowerCase() === base.toLowerCase());
  return hit ? path.join(SRC_DIR, hit) : null;
}

async function toRasterBuffer(srcPath) {
  const buf = await fs.readFile(srcPath);
  if (/\.(heic|heif)$/i.test(srcPath)) {
    // heic-convert decodes and applies orientation; sharp cannot read HEIC here.
    return Buffer.from(await heicConvert({ buffer: buf, format: "JPEG", quality: 1 }));
  }
  return buf;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const entries = await fs.readdir(SRC_DIR);

  const rows = [];
  for (let i = 0; i < ORDER.length; i++) {
    const base = ORDER[i];
    // IMG_1984 keeps position 13 in the sequence.
    const outName = `${String(i + 1).padStart(2, "0")}-${base.replace(/^\d+-/, "")}.webp`;
    const outPath = path.join(OUT_DIR, outName);

    const srcPath = await resolveSource(base, entries);
    if (!srcPath) {
      rows.push({ base, out: "—", ok: false, note: "source file not found" });
      console.error(`✗ ${base} — not found`);
      continue;
    }

    try {
      const raster = await toRasterBuffer(srcPath);
      const before = (await fs.stat(srcPath)).size;
      const meta = await sharp(raster).metadata();

      const info = await sharp(raster)
        .rotate() // honour any remaining EXIF orientation
        .resize({ width: MAX_WIDTH, withoutEnlargement: true }) // no crop — ratio kept
        .webp({ quality: QUALITY, effort: 5 })
        .toFile(outPath);

      rows.push({
        base,
        out: outName,
        ok: true,
        before,
        after: info.size,
        src: `${meta.width}x${meta.height}`,
        dst: `${info.width}x${info.height}`,
      });
      console.log(
        `✓ ${String(i + 1).padStart(2)}. ${base.padEnd(20)} → ${outName.padEnd(26)} ` +
          `${String(kb(before)).padStart(5)}KB → ${String(kb(info.size)).padStart(4)}KB  ` +
          `${meta.width}x${meta.height} → ${info.width}x${info.height}`
      );
    } catch (err) {
      rows.push({ base, out: "—", ok: false, note: err.message });
      console.error(`✗ ${base} — ${err.message}`);
    }
  }

  const ok = rows.filter((r) => r.ok);
  const totalBefore = ok.reduce((s, r) => s + r.before, 0);
  const totalAfter = ok.reduce((s, r) => s + r.after, 0);
  console.log("");
  console.log(`${ok.length}/${ORDER.length} converted`);
  console.log(
    `total ${(totalBefore / 1024 / 1024).toFixed(1)}MB → ${(totalAfter / 1024 / 1024).toFixed(1)}MB ` +
      `(${(100 - (totalAfter / totalBefore) * 100).toFixed(1)}% smaller)`
  );
  if (ok.length !== ORDER.length) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
