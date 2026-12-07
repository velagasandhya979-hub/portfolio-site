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
          background: "#4B3FEF",
          color: "#FAF8F3",
          position: "relative",
        }}
      >
        <div style={{ position: "absolute", right: 72, top: 60, width: 200, height: 200, borderRadius: 200, background: "#FF5B3F" }} />
        <div style={{ position: "absolute", right: 250, top: 190, width: 110, height: 110, borderRadius: 110, background: "#FFC83D" }} />
        <div style={{ position: "absolute", right: 130, top: 300, width: 150, height: 46, borderRadius: 46, background: "#E5E2FF" }} />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "64px 72px 56px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, fontWeight: 800, letterSpacing: 4 }}>
            <div style={{ width: 22, height: 22, borderRadius: 22, background: "#FFC83D" }} />
            {site.name}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            <div style={{ fontSize: 100, fontWeight: 800, lineHeight: 0.98, letterSpacing: -4, maxWidth: 940 }}>
              {site.headline}
            </div>
            <div
              style={{
                display: "flex",
                alignSelf: "flex-start",
                fontSize: 30,
                fontWeight: 700,
                color: "#0E1230",
                background: "#FFC83D",
                padding: "10px 26px",
                borderRadius: 999,
              }}
            >
              {site.role}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", height: 22 }}>
          <div style={{ flex: 1, background: "#0E1230" }} />
          <div style={{ flex: 1, background: "#FF5B3F" }} />
          <div style={{ flex: 1, background: "#FFC83D" }} />
        </div>
      </div>
    ),
    size,
  );
}
