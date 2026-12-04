/**
 * Free tools published on GitHub. Each one gets a card on /tools (the link
 * page for your bio), its own page at /tools/[slug], and an always-latest
 * download link at /tools/[slug]/download.
 *
 * To add a tool: copy an entry, set `repo` to "owner/name" on GitHub and
 * describe each installer file in `assets`. Use {version} where the release
 * file name contains the version number (for example "App-Setup-{version}.exe"
 * becomes "App-Setup-1.2.0.exe" for release v1.2.0).
 */

export type ToolAsset = {
  /** Used in the download link: /tools/[slug]/download?format=<id>. The first asset is the default. */
  id: string;
  label: string;
  /** Release file name; {version} is replaced by the release tag without its leading "v". */
  file: string;
  hint?: string;
};

export type Tool = {
  slug: string;
  name: string;
  /** One line for the link page. */
  tagline: string;
  /** Meta description, ~150 characters. */
  description: string;
  repo: string;
  icon: string;
  accent: string;
  platform: string;
  /** Approximate installer size; update when a release changes it a lot. */
  approxSize: string;
  assets: ToolAsset[];
  features: string[];
  requirements: string[];
  /** Shown under the download buttons. */
  installNote?: string;
  disclaimer?: string;
  keywords: string[];
};

export const tools: Tool[] = [
  {
    slug: "spotify-playlist-downloader",
    name: "Spotify Playlist Downloader",
    tagline: "Download public Spotify and YouTube playlists as tagged MP3 or M4A, and send them to your phone.",
    description:
      "Free Windows app by Manit Dangal: download public Spotify and YouTube playlists as tagged MP3 or M4A files and send them to your iPhone or Android phone.",
    repo: "manitdangal/spotify-playlist-downloader",
    icon: "/images/tools/spotify-playlist-downloader.png",
    accent: "#1ed760",
    platform: "Windows",
    approxSize: "64 MB",
    assets: [
      { id: "exe", label: "Download for Windows", file: "SpotifyPlaylistDownloader-Setup.exe" },
      {
        id: "zip",
        label: "Download .zip",
        file: "SpotifyPlaylistDownloader-Setup.zip",
        hint: "Use this if your browser blocks the .exe",
      },
    ],
    features: [
      "Paste a public Spotify playlist, album or track link. No Spotify account or API key needed.",
      "Works with YouTube and YouTube Music playlists, albums and videos too.",
      "Saves tagged MP3 or M4A files with title, artist, album, year, track number and cover art, plus an .m3u8 playlist.",
      "Skips songs you already have, so pressing Download all again only fetches what is missing.",
      "Sends music to your phone over USB: into the iPhone's own Music app without iTunes, or the Android Music folder.",
      "Updates itself: it checks for a new version when it starts.",
    ],
    requirements: [
      "Windows PC",
      "No admin rights needed; Python, FFmpeg and everything else are included",
      "For iPhone sending: Apple's USB driver (the app offers to install it)",
    ],
    installNote:
      "The installer isn't code-signed yet, so Windows may say “Windows protected your PC”. Click More info, then Run anyway.",
    disclaimer: "Not affiliated with Spotify or YouTube. Download only music you have the right to.",
    keywords: ["Spotify playlist downloader", "Spotify to MP3", "YouTube playlist to MP3", "send music to iPhone without iTunes"],
  },
  {
    slug: "pte-master",
    name: "PTE Master",
    tagline: "Free offline PTE Academic practice with real exam timing and word-by-word pronunciation scores.",
    description:
      "Free offline PTE Academic practice app for Windows by Manit Dangal: all 22 question types, real exam timing, word-by-word pronunciation scoring and a local AI examiner.",
    repo: "manitdangal/pte-master",
    icon: "/images/tools/pte-master.png",
    accent: "#3d7bd9",
    platform: "Windows 10/11",
    approxSize: "370 MB",
    assets: [{ id: "exe", label: "Download for Windows", file: "PTE-Master-Setup-{version}.exe" }],
    features: [
      "All 22 PTE Academic question types, with the real exam's order, prep times, beeps and 3-second silence rule.",
      "A 0–100 sound score for every word you say, with IPA, the correct pronunciation and sound-by-sound feedback.",
      "A local AI examiner marks open answers, corrects grammar and writes model answers.",
      "More than 1,250 practice questions, mock tests scored on the 10–90 scale, a 30-day plan and a full study book.",
      "Runs on your own computer: no account, no internet after setup, and your voice never leaves your PC.",
    ],
    requirements: [
      "Windows 10 or 11",
      "A one-time setup download of 3–8 GB, chosen to suit your PC",
      "An NVIDIA GPU makes scoring faster but is not required",
      "No admin rights needed",
    ],
    installNote:
      "If Windows says “Windows protected your PC”, click More info, then Run anyway. Installing a new version over the old one keeps your progress.",
    disclaimer: "Scores are practice estimates, not official scores. Not affiliated with Pearson.",
    keywords: ["PTE practice app", "PTE Academic offline practice", "PTE pronunciation score", "free PTE mock test"],
  },
];

export const getTool = (slug: string) => tools.find((t) => t.slug === slug);

export const downloadPath = (t: Tool, assetId?: string) =>
  `/tools/${t.slug}/download${assetId && assetId !== t.assets[0].id ? `?format=${assetId}` : ""}`;

export const githubUrl = (t: Tool) => `https://github.com/${t.repo}`;
export const releasesUrl = (t: Tool) => `https://github.com/${t.repo}/releases/latest`;
