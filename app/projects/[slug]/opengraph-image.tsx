import { getProject, projects } from "@/data/projects";
import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Project by Manit Dangal";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = getProject(slug);
  return renderOg({
    kicker: p?.kicker ?? "Project",
    title: p?.title ?? "Manit Dangal",
    accent: p?.accent,
  });
}
