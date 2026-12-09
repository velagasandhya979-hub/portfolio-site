// Regenerates every bitmap icon from src/app/icon.svg, so the logo only has
// to be changed in one file. Run it after editing that SVG:
//
//   npm run icons
//
// It uses sharp, which Next.js already installs for image optimisation.
//
//   src/app/favicon.ico          16, 32 and 48 px, for browsers and crawlers
//   src/app/apple-icon.png       180 px, full-bleed (iOS rounds the corners)
//   public/icon-192.png          rounded tile, for the web app manifest
//   public/icon-512.png          rounded tile, for the web app manifest
//   public/icon-maskable-512.png full-bleed, mark inside Android's safe zone
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const root = new URL("../", import.meta.url);
const tile = await readFile(new URL("src/app/icon.svg", root), "utf8");

// Each <path> keeps its own fill: the "P" in paper, the three pixels in ember.
const paths = [...tile.matchAll(/<path[^>]* fill="([^"]+)"[^>]* d="([^"]+)"/g)].map(
  ([, fill, d]) => ({ fill, d }),
);
const tileColour = tile.match(/<rect[^>]* fill="([^"]+)"/)?.[1];
const tileSize = Number(tile.match(/viewBox="0 0 (\d+(?:\.\d+)?) /)?.[1]);
if (paths.length === 0 || !tileColour || !tileSize) {
  throw new Error("src/app/icon.svg must have a viewBox, a <rect> fill and <path fill d> shapes.");
}

// The mark's own drawing box (see MARK_WIDTH / MARK_HEIGHT in src/components/logo.tsx).
const MARK_WIDTH = 167.98;
const MARK_HEIGHT = 100;

/** A square without rounded corners; the platform applies its own mask. */
function fullBleed(size = 512, markShare = 0.58) {
  const width = size * markShare;
  const scale = width / MARK_WIDTH;
  const x = (size - width) / 2;
  const y = (size - MARK_HEIGHT * scale) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="${tileColour}"/>
  <g transform="translate(${x} ${y}) scale(${scale})">
    ${paths.map((path) => `<path fill="${path.fill}" d="${path.d}"/>`).join("\n    ")}
  </g>
</svg>`;
}

/** Rasterises at the target size directly (not by scaling a bitmap) for clean edges. */
function png(svg, intrinsicSize, size) {
  return sharp(Buffer.from(svg), { density: (72 * size) / intrinsicSize })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** An .ico that holds PNG images (supported by every current browser and OS). */
function ico(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const entry = 6 + i * 16;
    header.writeUInt8(size >= 256 ? 0 : size, entry); // width
    header.writeUInt8(size >= 256 ? 0 : size, entry + 1); // height
    header.writeUInt8(0, entry + 2); // palette size
    header.writeUInt8(0, entry + 3); // reserved
    header.writeUInt16LE(1, entry + 4); // colour planes
    header.writeUInt16LE(32, entry + 6); // bits per pixel
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.data)]);
}

const square = fullBleed();
const favicon = await Promise.all(
  [16, 32, 48].map(async (size) => ({ size, data: await png(tile, tileSize, size) })),
);

const outputs = [
  ["src/app/favicon.ico", ico(favicon)],
  ["src/app/apple-icon.png", await png(square, 512, 180)],
  ["public/icon-192.png", await png(tile, tileSize, 192)],
  ["public/icon-512.png", await png(tile, tileSize, 512)],
  ["public/icon-maskable-512.png", await png(square, 512, 512)],
];

for (const [file, data] of outputs) {
  await writeFile(new URL(file, root), data);
  console.log(`${file}  ${(data.length / 1024).toFixed(1)} KB`);
}
