import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social-share preview, drawn at build time from the same palette as the site. */
export default function OpengraphImage() {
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
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 30, fontWeight: 800, letterSpacing: 3 }}>
          <div style={{ display: "flex", width: 48, height: 48, borderRadius: 11, background: "#FFFFFF", alignItems: "center", justifyContent: "center", fontSize: 30, color: "#0B1B34" }}>
            V
          </div>
          {site.name}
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
              fontWeight: 700,
              color: "#0B1B34",
              background: "#FFB020",
              padding: "10px 24px",
              borderRadius: 8,
            }}
          >
            {site.role}
          </div>
        </div>

        <div style={{ display: "flex", height: 8, background: "#1F4FDB" }} />
      </div>
    ),
    size,
  );
}
