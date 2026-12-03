import { site } from "@/data/site";
import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Manit Dangal — Tech Enthusiast & Builder from Nepal";

export default function Image() {
  return renderOg({
    kicker: "Backend · AI · Embedded · Video",
    title: site.name,
  });
}
