import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#03000f",
      }}
    >
      <svg width="180" height="180" viewBox="0 0 64 64">
        <path d="M4 40 26 33" stroke="#fff" strokeWidth="3" />
        <path d="M40 30 62 34" stroke="#ff375f" strokeWidth="3" />
        <path d="M40 33 62 40" stroke="#ffd60a" strokeWidth="3" />
        <path d="M41 36 62 46" stroke="#30d158" strokeWidth="3" />
        <path d="M42 39 62 52" stroke="#0a84ff" strokeWidth="3" />
        <path
          d="M32 12 50 46H14z"
          fill="#0a0620"
          stroke="#fff"
          strokeWidth="3"
        />
      </svg>
    </div>,
    size,
  );
}
