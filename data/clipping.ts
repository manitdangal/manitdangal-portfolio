/**
 * Short-form numbers and clips. Leave a value as `null` (or the list empty)
 * and that piece of UI simply does not render — nothing fake is ever shown.
 */

export type PlatformStat = {
  platform: "TikTok" | "YouTube Shorts" | "Instagram Reels";
  href: string;
  /** Total views on this platform, as a plain number (e.g. 4_200_000). */
  views: number | null;
};

export type Clip = {
  title: string;
  platform: PlatformStat["platform"];
  /** Link to the clip on the platform. */
  href: string;
  /** 9:16 poster in /public/images/clips, 540×960 WebP. */
  poster: string;
  views?: number;
};

export const clipping = {
  // TODO: total views across all platforms, e.g. 12_500_000
  totalViews: null as number | null,
  platforms: [
    { platform: "TikTok", href: "https://www.tiktok.com/@manit.exe", views: null },
    { platform: "YouTube Shorts", href: "https://www.youtube.com/@manitexplains/shorts", views: null },
    { platform: "Instagram Reels", href: "https://www.instagram.com/manit.exe/reels/", views: null },
  ] as PlatformStat[],
  // TODO: 3–6 top clips. Example:
  // { title: "…", platform: "TikTok", href: "https://www.tiktok.com/@manit.exe/video/…",
  //   poster: "/images/clips/clip-01.webp", views: 1_200_000 },
  clips: [] as Clip[],
  // TODO: creators or clients you have clipped for (leave empty to hide).
  clients: [] as string[],
};

export const formatViews = (n: number) =>
  new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
