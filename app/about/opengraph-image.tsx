import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "About Manit Dangal";

export default function Image() {
  return renderOg({
    kicker: "About",
    title: "Builder by logic. Artist by instinct.",
    accent: "#0a84ff",
  });
}
