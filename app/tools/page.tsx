import Image from "next/image";
import Link from "next/link";
import { CopyLink } from "@/components/CopyLink";
import { JsonLd } from "@/components/JsonLd";
import { downloadPath, githubUrl, tools } from "@/data/tools";
import { abs, site, socials } from "@/data/site";
import { latestRelease } from "@/lib/releases";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Free Tools",
  description:
    "Free apps by Manit Dangal: Spotify Playlist Downloader and PTE Master. Download the latest version for Windows, straight from GitHub.",
  path: "/tools",
});

// Version numbers on the cards refresh hourly; the download buttons always
// fetch the newest release when clicked.
export const revalidate = 3600;

const css = (vars: Record<string, string>) => vars as React.CSSProperties;

export default async function ToolsPage() {
  const releases = await Promise.all(tools.map((t) => latestRelease(t.repo)));

  return (
    <div data-fixed-station="contact" className="relative min-h-svh px-5 pb-24 pt-28">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Tools", path: "/tools" },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Free tools by Manit Dangal",
          itemListElement: tools.map((t, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: abs(`/tools/${t.slug}`),
            name: t.name,
          })),
        }}
      />

      <div className="mx-auto w-full max-w-md">
        <header className="over-scene fade-up text-center" style={css({ "--d": "0.05s" })}>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-line bg-void-2">
            <svg width="30" height="27" viewBox="0 0 18 16" aria-hidden="true">
              <path d="M9 1.5 16.5 14.5h-15z" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="mt-5 font-display text-3xl font-bold tracking-tight">Free tools by {site.name}</h1>
          <p className="mt-2 text-mute">Apps I build and give away. Tap download to get the newest version.</p>
        </header>

        <ul className="mt-9 space-y-4">
          {tools.map((t, i) => {
            const rel = releases[i];
            return (
              <li key={t.slug} className="fade-up" style={css({ "--d": `${0.15 + i * 0.1}s`, "--accent": t.accent })}>
                <article className="card p-5">
                  <div className="flex items-start gap-4">
                    <Image src={t.icon} alt="" width={56} height={56} className="h-14 w-14 shrink-0 rounded-2xl" />
                    <div className="min-w-0">
                      <h2 className="font-display text-xl font-semibold leading-tight">
                        <Link href={`/tools/${t.slug}`} className="hover:underline">
                          {t.name}
                        </Link>
                      </h2>
                      <p className="kicker mt-1.5">
                        {rel ? `v${rel.version} · ` : ""}
                        {t.platform} · free
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 leading-relaxed text-ink/85">{t.tagline}</p>
                  <a href={downloadPath(t)} className="btn btn-primary mt-5 w-full justify-center">
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M8 1.5v9m0 0L4.5 7M8 10.5 11.5 7M2.5 14h11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Download latest
                    <span className="text-void/60">· {t.approxSize}</span>
                  </a>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <Link href={`/tools/${t.slug}`} className="btn justify-center">
                      Details
                    </Link>
                    <a href={githubUrl(t)} target="_blank" rel="noopener" className="btn justify-center">
                      GitHub
                    </a>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>

        <div className="over-scene fade-up mt-8 text-center" style={css({ "--d": "0.4s" })}>
          <p className="text-sm text-mute">On your phone? These are Windows apps.</p>
          <CopyLink url={abs("/tools")} className="mt-3 justify-center" />
        </div>

        <nav aria-label="More from Manit" className="fade-up mt-12" style={css({ "--d": "0.5s" })}>
          <ul className="space-y-3">
            <li>
              <Link href="/" className="btn w-full justify-center">
                My website
              </Link>
            </li>
            {socials.map((s) => (
              <li key={s.name}>
                <a href={s.href} target="_blank" rel="me noopener" className="btn w-full justify-center">
                  {s.name} <span className="text-mute">{s.handle}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
