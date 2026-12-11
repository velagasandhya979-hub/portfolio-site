import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { MARK_HEIGHT, MARK_LETTER_PATH, MARK_PIXELS_PATH, MARK_WIDTH } from "@/components/logo";
import { headlineParts, site } from "@/lib/site";

/**
 * The link-preview image, written to /share-image.png at build time.
 *
 * A route handler instead of the opengraph-image file convention, so the URL
 * ends in ".png": GitHub Pages picks the content type from the extension, and
 * some preview crawlers skip images not sent as image/png.
 * src/lib/metadata.ts points every page at it.
 */
export const dynamic = "force-static";

const size = { width: 1200, height: 630 };

// Palette (see src/app/globals.css).
const INK = "#262422";
const PAPER = "#FCFCF5";
const ASH = "#D6D2C8";
const STONE = "#6D6D6D";
const EMBER = "#FF5024";
const CLAY = "#CC7240";

const MARK_SIZE = 64;

// The site's own typeface (static cuts of Instrument Sans, see assets/fonts/OFL.txt),
// so the preview matches the pages. next/font only serves WOFF2, which the
// image renderer can't read.
const fonts = Promise.all(
  ["instrument-sans-500.ttf", "instrument-sans-600.ttf"].map((file) => readFile(join(process.cwd(), "assets/fonts", file))),
);

// A small, fixed "pixel field" for the right-hand side: the same idea as the
// animated hero, frozen. Each cell: [column, row, size 0-1, colour].
const CELL = 30;
const field: Array<[number, number, number, string]> = [];
for (let row = 0; row < 9; row += 1) {
  for (let col = 0; col < 7; col += 1) {
    const wave = Math.sin(col * 0.9 + row * 0.55) * 0.5 + 0.5;
    const s = 0.18 + wave * 0.62 * ((col + 2) / 8);
    const colour = (col * 7 + row * 3) % 11 === 0 ? EMBER : (col + row) % 7 === 0 ? CLAY : STONE;
    field.push([col, row, Math.min(s, 0.8), colour]);
  }
}

/** Social-share preview, drawn from the same palette and type as the site. */
export async function GET() {
  const [medium, semiBold] = await fonts;
  const [lead, highlight] = headlineParts(site.headline);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: INK,
          color: PAPER,
          padding: "64px 72px",
          fontFamily: "Instrument Sans",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <svg
              width={MARK_SIZE}
              height={(MARK_SIZE * MARK_HEIGHT) / MARK_WIDTH}
              viewBox={`0 0 ${MARK_WIDTH} ${MARK_HEIGHT}`}
            >
              <path d={MARK_LETTER_PATH} fill={PAPER} />
              <path d={MARK_PIXELS_PATH} fill={EMBER} />
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: 4.8, lineHeight: 1 }}>PIXEL</div>
              <div style={{ fontSize: 15, fontWeight: 500, letterSpacing: 6.5, lineHeight: 1, color: ASH, paddingLeft: 1 }}>
                STUDIOS
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", fontSize: 92, fontWeight: 600, lineHeight: 1, letterSpacing: -3.6, maxWidth: 820 }}>
            <div style={{ display: "flex" }}>{lead}</div>
            <div style={{ display: "flex", color: EMBER }}>{highlight}</div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 24, fontWeight: 500, color: ASH }}>
            <div style={{ display: "flex", width: 12, height: 12, background: EMBER }} />
            {site.offer}
            <div style={{ display: "flex", width: 6, height: 6, background: STONE }} />
            {site.tagline}
          </div>
        </div>

        <div style={{ display: "flex", position: "absolute", right: 72, top: 150, width: CELL * 7, height: CELL * 9 }}>
          {field.map(([col, row, s, colour]) => (
            <div
              key={`${col}-${row}`}
              style={{
                display: "flex",
                position: "absolute",
                left: col * CELL + (CELL * (1 - s)) / 2,
                top: row * CELL + (CELL * (1 - s)) / 2,
                width: CELL * s,
                height: CELL * s,
                background: colour,
              }}
            />
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Instrument Sans", data: medium, weight: 500, style: "normal" },
        { name: "Instrument Sans", data: semiBold, weight: 600, style: "normal" },
      ],
    },
  );
}
