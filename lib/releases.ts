import type { Tool, ToolAsset } from "@/data/tools";

export type Release = { tag: string; version: string };

/**
 * Finds a repo's latest release from the redirect GitHub sends for
 * /releases/latest. This uses the normal website, not the GitHub API, so it
 * is not subject to the API's 60-requests-an-hour limit for shared servers.
 */
export async function latestRelease(repo: string): Promise<Release | null> {
  try {
    const res = await fetch(`https://github.com/${repo}/releases/latest`, {
      method: "HEAD",
      redirect: "manual",
      signal: AbortSignal.timeout(4000),
    });
    const m = res.headers.get("location")?.match(/\/releases\/tag\/([^/?#]+)/);
    if (!m) return null;
    const tag = decodeURIComponent(m[1]);
    return { tag, version: tag.replace(/^v/i, "") };
  } catch {
    return null;
  }
}

/** Direct file URL for an asset of a given release. */
export const assetUrl = (tool: Tool, asset: ToolAsset, release: Release) =>
  `https://github.com/${tool.repo}/releases/download/${encodeURIComponent(release.tag)}/${asset.file.replaceAll("{version}", release.version)}`;

/** True when GitHub actually has that file (it answers a download with a redirect to its storage). */
export async function assetExists(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(4000) });
    return res.status === 302 || res.status === 200;
  } catch {
    return false;
  }
}
