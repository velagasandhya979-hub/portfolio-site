import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The site's eight spectrum hues, in order.
const spectrum = ["#FF544C", "#FF8F31", "#FFD828", "#44DC6B", "#52DDF0", "#1354E6", "#7828E1", "#FF73B4"];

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
          background: "#FFFAF0",
          color: "#14110F",
          position: "relative",
        }}
      >
        <div style={{ position: "absolute", right: 70, top: 56, width: 200, height: 200, borderRadius: 200, background: "#FF73B4" }} />
        <div style={{ position: "absolute", right: 250, top: 186, width: 110, height: 110, borderRadius: 110, background: "#FFD828" }} />
        <div style={{ position: "absolute", right: 130, top: 300, width: 140, height: 44, borderRadius: 44, background: "#52DDF0" }} />
        <div style={{ position: "absolute", right: 360, top: 70, width: 60, height: 60, borderRadius: 60, background: "#44DC6B" }} />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "64px 72px 56px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, fontWeight: 800, letterSpacing: 4 }}>
            <div style={{ width: 22, height: 22, borderRadius: 22, background: "#FF544C" }} />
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
                color: "#FFFAF0",
                background: "#1354E6",
                padding: "10px 26px",
                borderRadius: 999,
              }}
            >
              {site.role}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", height: 22 }}>
          {spectrum.map((colour) => (
            <div key={colour} style={{ flex: 1, background: colour }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
