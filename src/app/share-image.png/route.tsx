import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { MARK_HEIGHT, MARK_PATH, MARK_WIDTH } from "@/components/logo";
import { site } from "@/lib/site";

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

const MARK_SIZE = 58;

// The site's own typeface (static cuts of Manrope, see assets/fonts/OFL.txt),
// so the preview matches the pages. next/font only serves WOFF2, which the
// image renderer can't read.
const fonts = Promise.all(
  ["manrope-600.ttf", "manrope-800.ttf"].map((file) => readFile(join(process.cwd(), "assets/fonts", file))),
);

/** Social-share preview, drawn from the same palette and type as the site. */
export async function GET() {
  const [semiBold, extraBold] = await fonts;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0B1B34",
          color: "#FFFFFF",
          padding: "64px 72px",
          fontFamily: "Manrope",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <div
              style={{
                display: "flex",
                width: 80,
                height: 80,
                borderRadius: 18,
                background: "#6230F6",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width={MARK_SIZE}
                height={(MARK_SIZE * MARK_HEIGHT) / MARK_WIDTH}
                viewBox={`0 0 ${MARK_WIDTH} ${MARK_HEIGHT}`}
                fill="#FFFFFF"
              >
                <path d={MARK_PATH} />
              </svg>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: 6.1, lineHeight: 1 }}>PIXEL</div>
              <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: 7.2, lineHeight: 1, color: "#EEF2F8" }}>
                STUDIOS
              </div>
            </div>
          </div>
          <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: 4, color: "#EEF2F8" }}>
            {site.tagline.toUpperCase()}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontSize: 88, fontWeight: 800, lineHeight: 1.04, letterSpacing: -3, maxWidth: 960 }}>
            {site.headline}
          </div>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              fontSize: 28,
              fontWeight: 800,
              color: "#0B1B34",
              background: "#FFB020",
              padding: "10px 24px",
              borderRadius: 8,
            }}
          >
            {site.offer}
          </div>
        </div>

        <div style={{ display: "flex", height: 8, background: "#6230F6" }} />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Manrope", data: semiBold, weight: 600, style: "normal" },
        { name: "Manrope", data: extraBold, weight: 800, style: "normal" },
      ],
    },
  );
}
