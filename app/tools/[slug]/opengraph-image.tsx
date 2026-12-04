import { getTool, tools } from "@/data/tools";
import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Free tool by Manit Dangal";

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = getTool(slug);
  return renderOg({
    kicker: `Free download · ${t?.platform ?? "Windows"}`,
    title: t?.name ?? "Free tools",
    accent: t?.accent,
  });
}
