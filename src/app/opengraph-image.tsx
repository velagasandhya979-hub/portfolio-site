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
          padding: "72px",
          background: "#0b0c0f",
          color: "#f3f3f0",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            fontSize: 26,
            letterSpacing: 6,
            color: "#8cabc0",
          }}
        >
          <div style={{ width: 12, height: 12, borderRadius: 12, background: "#8cabc0" }} />
          {site.name}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontSize: 96, lineHeight: 1.02, letterSpacing: -3, maxWidth: 940 }}>
            {site.headline}
          </div>
          <div style={{ fontSize: 30, color: "#a4a9b2" }}>{site.role}</div>
        </div>

        <div style={{ height: 1, background: "rgba(197,200,206,0.25)" }} />
      </div>
    ),
    size,
  );
}
