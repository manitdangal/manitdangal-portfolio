import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Free tools by Manit Dangal";

export default function Image() {
  return renderOg({ kicker: "Free tools · Windows", title: "Free tools by Manit Dangal", accent: "#7fb2ff" });
}
