import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyLink } from "@/components/CopyLink";
import { JsonLd } from "@/components/JsonLd";
import { downloadPath, getTool, githubUrl, releasesUrl, tools } from "@/data/tools";
import { abs, site } from "@/data/site";
import { latestRelease } from "@/lib/releases";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const dynamicParams = false;
export const revalidate = 3600;

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tools/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const t = getTool(slug);
  if (!t) return {};
  return pageMetadata({
    title: `${t.name}: free download for Windows`,
    description: t.description,
    path: `/tools/${t.slug}`,
    keywords: t.keywords,
  });
}

export default async function ToolPage({ params }: PageProps<"/tools/[slug]">) {
  const { slug } = await params;
  const t = getTool(slug);
  if (!t) notFound();
  const rel = await latestRelease(t.repo);
  const url = abs(`/tools/${t.slug}`);

  return (
    <article
      data-fixed-station="contact"
      data-scene-side="1"
      className="relative min-h-svh pb-24 pt-28"
      style={{ "--accent": t.accent } as React.CSSProperties}
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: t.name,
          description: t.description,
          url,
          image: abs(t.icon),
          applicationCategory: t.slug === "pte-master" ? "EducationalApplication" : "MultimediaApplication",
          operatingSystem: t.platform,
          ...(rel ? { softwareVersion: rel.version } : {}),
          downloadUrl: abs(downloadPath(t)),
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          author: { "@type": "Person", name: site.name, url: site.url },
          codeRepository: githubUrl(t),
        }}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Tools", path: "/tools" },
          { name: t.name, path: `/tools/${t.slug}` },
        ])}
      />

      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="over-scene md:w-[56%]">
          <nav aria-label="Breadcrumb" className="fade-up" style={{ "--d": "0.05s" } as React.CSSProperties}>
            <Link href="/tools" className="kicker hover:text-ink">
              ← All tools
            </Link>
          </nav>

          <div className="fade-up mt-8 flex items-center gap-5" style={{ "--d": "0.12s" } as React.CSSProperties}>
            <Image src={t.icon} alt={`${t.name} app icon`} width={80} height={80} priority className="h-20 w-20 rounded-3xl" />
            <div>
              <h1 className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{t.name}</h1>
              <p className="kicker mt-2">
                {rel ? `Latest: v${rel.version} · ` : ""}
                {t.platform} · free
              </p>
            </div>
          </div>

          <p className="fade-up mt-7 text-xl leading-relaxed text-ink/90" style={{ "--d": "0.2s" } as React.CSSProperties}>
            {t.tagline}
          </p>

          <div className="fade-up mt-8" style={{ "--d": "0.28s" } as React.CSSProperties}>
            <div className="flex flex-wrap gap-3">
              {t.assets.map((a, i) => (
                <a key={a.id} href={downloadPath(t, a.id)} className={i === 0 ? "btn btn-primary" : "btn"} title={a.hint}>
                  {i === 0 && (
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M8 1.5v9m0 0L4.5 7M8 10.5 11.5 7M2.5 14h11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                  {a.label}
                  {i === 0 && <span className="text-void/60">· {t.approxSize}</span>}
                </a>
              ))}
            </div>
            {t.assets.slice(1).map((a) => (a.hint ? <p key={a.id} className="mt-3 text-sm text-mute">.{a.id}: {a.hint.toLowerCase()}.</p> : null))}
            {t.installNote && <p className="mt-4 max-w-xl text-sm leading-relaxed text-mute">{t.installNote}</p>}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <CopyLink url={url} />
              <a href={githubUrl(t)} target="_blank" rel="noopener" className="btn">
                Source code on GitHub
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-20 grid w-full max-w-6xl gap-10 px-5 sm:px-8 md:grid-cols-[1.4fr_1fr]">
        <section className="over-scene reveal">
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">What it does</h2>
          <ul className="mt-6 space-y-4">
            {t.features.map((f) => (
              <li key={f} className="fact leading-relaxed text-ink/85">
                {f}
              </li>
            ))}
          </ul>
        </section>
        <section className="over-scene reveal">
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">What you need</h2>
          <ul className="mt-6 space-y-3 text-ink/85">
            {t.requirements.map((r) => (
              <li key={r} className="fact leading-relaxed">
                {r}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-mute">
            Older versions and release notes:{" "}
            <a href={releasesUrl(t).replace("/latest", "")} target="_blank" rel="noopener" className="underline underline-offset-4 hover:text-ink">
              all releases on GitHub
            </a>
            .
          </p>
          {t.disclaimer && <p className="mt-3 text-sm text-mute">{t.disclaimer}</p>}
        </section>
      </div>
    </article>
  );
}
