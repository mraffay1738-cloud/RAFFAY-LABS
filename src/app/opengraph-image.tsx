import { ImageResponse } from "next/og";
import { site } from "@/config/site";

export const alt = `${site.displayName}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  const grid = "rgba(14,14,12,0.07)";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "#f1ece1",
          backgroundImage: `linear-gradient(${grid} 1px, transparent 1px), linear-gradient(90deg, ${grid} 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
          color: "#0e0e0c",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, letterSpacing: 3 }}>
          <span>PORTFOLIO · LAHORE, PK</span>
          <span style={{ color: "#1d3bff" }}>● CS UNDERGRADUATE · UET</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: -7, lineHeight: 0.85 }}>MUHAMMAD</div>
          <div style={{ display: "flex", fontSize: 150, fontWeight: 800, letterSpacing: -7, lineHeight: 0.85, paddingLeft: 90 }}>
            RAFFAY<span style={{ color: "#1d3bff" }}>.</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 40, fontWeight: 700 }}>
          <span>BUILDING</span>
          <span style={{ background: "#d4ff3a", padding: "2px 14px" }}>INTELLIGENT</span>
          <span>THINGS.</span>
        </div>
      </div>
    ),
    size,
  );
}
