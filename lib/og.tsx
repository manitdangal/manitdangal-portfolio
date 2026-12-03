import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const bands = ["#ff375f", "#ff9f0a", "#ffd60a", "#30d158", "#0a84ff", "#bf5af2"];

/** Shared prism-themed Open Graph card. */
export function renderOg({ kicker, title, accent = "#bf5af2" }: { kicker: string; title: string; accent?: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#03000f",
          color: "#f2eefb",
          position: "relative",
          fontFamily: "sans-serif",
        }}
      >
        <svg
          width="1200"
          height="630"
          viewBox="0 0 1200 630"
          style={{ position: "absolute", top: 0, left: 0 }}
        >
          <defs>
            <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="1" stopColor={accent} stopOpacity="0.5" />
            </linearGradient>
          </defs>
          <line x1="560" y1="330" x2="862" y2="232" stroke="#fff" strokeWidth="5" />
          {bands.map((c, i) => (
            <polygon
              key={c}
              points={`940,${238 + i * 3} 1200,${250 + i * 34} 1200,${284 + i * 34} 940,${241 + i * 3}`}
              fill={c}
            />
          ))}
          <polygon points="900,90 1040,330 760,330" fill="#0a0620" stroke="url(#g)" strokeWidth="5" />
        </svg>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 72px",
            width: 820,
            height: "100%",
          }}
        >
          <div style={{ display: "flex", fontSize: 24, letterSpacing: 6, textTransform: "uppercase", color: "#a39fb8" }}>
            {kicker}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: title.length > 34 ? 60 : 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
              {title}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 36,
                height: 6,
                width: 300,
                background: "linear-gradient(90deg, #ffffff, #c9c4ff, #7fb2ff)",
              }}
            />
            <div style={{ display: "flex", marginTop: 26, fontSize: 28, color: "#cdc8dd" }}>
              Manit Dangal · manitdangal.com.np
            </div>
          </div>
        </div>
      </div>
    ),
    ogSize,
  );
}
