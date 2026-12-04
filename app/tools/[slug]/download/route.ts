import { getTool, releasesUrl } from "@/data/tools";
import { assetExists, assetUrl, latestRelease } from "@/lib/releases";

// Resolved on every click, so it always serves the newest release.
export const dynamic = "force-dynamic";

/**
 * /tools/[slug]/download → the newest installer on GitHub.
 * Add ?format=zip (or another asset id) for an alternative file.
 * If anything goes wrong it falls back to the release page, never a dead link.
 */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return new Response("Not found", { status: 404 });

  const format = new URL(request.url).searchParams.get("format");
  const asset = tool.assets.find((a) => a.id === format) ?? tool.assets[0];

  let target = releasesUrl(tool);
  const release = await latestRelease(tool.repo);
  if (release) {
    const file = assetUrl(tool, asset, release);
    target = (await assetExists(file)) ? file : `https://github.com/${tool.repo}/releases/tag/${encodeURIComponent(release.tag)}`;
  }

  return new Response(null, {
    status: 302,
    headers: { Location: target, "Cache-Control": "no-store" },
  });
}
