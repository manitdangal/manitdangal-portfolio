import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyLink } from "@/components/CopyLink";
import { JsonLd } from "@/components/JsonLd";
import { TiltCard } from "@/components/TiltCard";
import { downloadPath, getTool, githubUrl, releasesUrl, tools, type Tool } from "@/data/tools";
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

const d = (s: string) => ({ "--d": s }) as React.CSSProperties;
const wrap = "mx-auto w-full max-w-6xl px-5 sm:px-8";

function DownloadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M8 1.5v9m0 0L4.5 7M8 10.5 11.5 7M2.5 14h11"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Check() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className="mt-0.5 shrink-0">
      <circle cx="9" cy="9" r="8.25" fill="none" stroke="var(--accent)" strokeOpacity="0.6" />
      <path d="m5.5 9.2 2.3 2.3 4.7-5" fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A stylised phone showing the downloaded playlist, drawn in CSS. */
function PhoneMock({ title, meta }: { title: string; meta: string }) {
  const rows = [72, 58, 80, 64, 50, 76, 60];
  return (
    <div className="phone" aria-hidden="true">
      <div className="phone-screen">
        <div className="phone-art" />
        <p className="mt-4 text-center font-display text-[15px] font-semibold text-white">{title}</p>
        <p className="mt-0.5 text-center text-[11px] text-white/55">{meta}</p>
        <div className="mt-3 flex justify-center gap-2">
          <span className="phone-pill">▶ Play</span>
          <span className="phone-pill phone-pill-dim">⤨ Shuffle</span>
        </div>
        <ul className="mt-4 space-y-2.5">
          {rows.map((w, i) => (
            <li key={i} className="flex items-center gap-2.5">
              <span className="phone-thumb" style={{ filter: `hue-rotate(${i * 38}deg)` }} />
              <span className="flex-1">
                <span className="block h-[7px] rounded-full bg-white/80" style={{ width: `${w}%` }} />
                <span className="mt-1.5 block h-[6px] rounded-full bg-white/30" style={{ width: `${w - 22}%` }} />
              </span>
              <span className="phone-tick">✓</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function DownloadButtons({ t, version, compact = false }: { t: Tool; version?: string; compact?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {t.assets.map((a, i) => (
        <a
          key={a.id}
          href={downloadPath(t, a.id)}
          title={a.hint}
          className={i === 0 ? "btn btn-primary btn-lg" : "btn btn-lg"}
        >
          {i === 0 && <DownloadIcon />}
          {a.label}
          {i === 0 && !compact && (
            <span className="text-void/55">
              · {version ? `v${version} · ` : ""}
              {t.approxSize}
            </span>
          )}
        </a>
      ))}
    </div>
  );
}

export default async function ToolPage({ params }: PageProps<"/tools/[slug]">) {
  const { slug } = await params;
  const t = getTool(slug);
  if (!t) notFound();
  const rel = await latestRelease(t.repo);
  const url = abs(`/tools/${t.slug}`);

  return (
    <article data-fixed-station="contact" className="relative" style={{ "--accent": t.accent } as React.CSSProperties}>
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

      {/* ---------- Hero ---------- */}
      <section className="relative flex min-h-[92svh] items-center pb-16 pt-28">
        <div className={`${wrap} grid items-center gap-12 md:grid-cols-[1.15fr_0.85fr]`}>
          <div className="over-scene">
            <nav aria-label="Breadcrumb" className="fade-up" style={d("0.05s")}>
              <Link href="/tools" className="kicker hover:text-ink">
                ← All tools
              </Link>
            </nav>

            <div className="fade-up mt-7 flex items-center gap-4 md:hidden" style={d("0.1s")}>
              <Image src={t.icon} alt="" width={64} height={64} className="h-16 w-16 rounded-2xl" />
              <p className="kicker">
                {rel ? `v${rel.version} · ` : ""}
                {t.platform} · free
              </p>
            </div>

            <h1
              className="fade-up mt-6 font-display text-[clamp(2.6rem,7vw,5.2rem)] font-bold leading-[0.95] tracking-[-0.035em]"
              style={d("0.15s")}
            >
              {t.name}
            </h1>
            <p className="fade-up mt-6 max-w-xl text-lg leading-relaxed text-ink/85 sm:text-xl" style={d("0.22s")}>
              {t.tagline}
            </p>

            <ul className="fade-up mt-6 flex flex-wrap gap-2" style={d("0.28s")}>
              {t.highlights.map((h) => (
                <li key={h} className="chip">
                  {h}
                </li>
              ))}
            </ul>

            <div className="fade-up mt-9" style={d("0.34s")}>
              <DownloadButtons t={t} version={rel?.version} />
              {t.assets.slice(1).map((a) =>
                a.hint ? (
                  <p key={a.id} className="mt-3 text-sm text-mute">
                    .{a.id}: {a.hint.toLowerCase()}.
                  </p>
                ) : null,
              )}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <CopyLink url={url} />
                <a href={githubUrl(t)} target="_blank" rel="noopener" className="btn">
                  Source code on GitHub
                </a>
              </div>
            </div>
          </div>

          <div className="fade-up hidden md:block" style={d("0.2s")}>
            <TiltCard className="icon-stage">
              <span className="icon-ring" style={{ inset: "14%" }} />
              <span className="icon-ring" style={{ inset: "26%" }} />
              <Image
                src={t.icon}
                alt={`${t.name} app icon`}
                width={512}
                height={512}
                priority
                className="icon-float relative h-[44%] w-[44%] rounded-[22%]"
              />
              <span className="absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <span className="chip">
                  {rel ? `v${rel.version} · ` : ""}
                  {t.platform}
                </span>
              </span>
            </TiltCard>
          </div>
        </div>
      </section>

      <div className="relative z-10 bg-void/95">
        {/* ---------- How it works ---------- */}
        <section className={`${wrap} py-24`} aria-labelledby="how">
          <div className="reveal">
            <p className="kicker">How it works</p>
            <h2 id="how" data-split className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
              Three steps. That&apos;s it.
            </h2>
          </div>
          <ol className="steps mt-12 grid gap-4 md:grid-cols-3">
            {t.steps.map((s, i) => (
              <li key={s.title} className="reveal">
                <div className="card h-full p-6">
                  <span className="step-num">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-5 font-display text-xl font-semibold">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-ink/75">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- Spotlight ---------- */}
        {t.spotlight && (
          <section className="spotlight py-24" aria-labelledby="spot">
            <div className={`${wrap} grid items-center gap-14 md:grid-cols-2`}>
              <div className="reveal">
                <p className="kicker" style={{ color: "var(--accent)" }}>
                  {t.spotlight.kicker}
                </p>
                <h2 id="spot" data-split className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
                  {t.spotlight.title}
                </h2>
                <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/80">{t.spotlight.body}</p>
                <ul className="mt-8 space-y-3.5">
                  {t.spotlight.points.map((p) => (
                    <li key={p} className="flex gap-3 text-ink/85">
                      <Check />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="reveal flex justify-center">
                <PhoneMock title={t.spotlight.screenTitle} meta={t.spotlight.screenMeta} />
              </div>
            </div>
          </section>
        )}

        {/* ---------- Features ---------- */}
        <section className={`${wrap} py-24`} aria-labelledby="features">
          <div className="reveal">
            <p className="kicker">Features</p>
            <h2 id="features" data-split className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
              Everything it does.
            </h2>
          </div>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2">
            {t.features.map((f) => (
              <li key={f} className="reveal">
                <div className="card flex h-full gap-4 p-6">
                  <Check />
                  <p className="leading-relaxed text-ink/85">{f}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- Requirements and install ---------- */}
        <section className={`${wrap} grid gap-4 pb-24 md:grid-cols-2`} aria-label="Requirements and install">
          <div className="reveal">
            <div className="card h-full p-7">
              <h2 className="font-display text-2xl font-semibold tracking-tight">What you need</h2>
              <ul className="mt-5 space-y-3">
                {t.requirements.map((r) => (
                  <li key={r} className="flex gap-3 text-ink/85">
                    <Check />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="reveal">
            <div className="card h-full p-7">
              <h2 className="font-display text-2xl font-semibold tracking-tight">Installing</h2>
              {t.installNote && <p className="mt-5 leading-relaxed text-ink/80">{t.installNote}</p>}
              <p className="mt-4 text-sm text-mute">
                Older versions and release notes:{" "}
                <a
                  href={releasesUrl(t).replace("/latest", "")}
                  target="_blank"
                  rel="noopener"
                  className="underline underline-offset-4 hover:text-ink"
                >
                  all releases on GitHub
                </a>
                .
              </p>
              {t.disclaimer && <p className="mt-3 text-sm text-mute">{t.disclaimer}</p>}
            </div>
          </div>
        </section>

        {/* ---------- Final call to action ---------- */}
        <section className="cta-band py-24" aria-labelledby="get">
          <div className={`${wrap} reveal text-center`}>
            <Image src={t.icon} alt="" width={72} height={72} className="mx-auto h-[72px] w-[72px] rounded-[22px]" />
            <h2 id="get" className="mt-6 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
              Get {t.name}
            </h2>
            <p className="mt-3 text-mute">
              Free for {t.platform}
              {rel ? ` · latest version v${rel.version}` : ""}
            </p>
            <div className="mt-8 flex justify-center">
              <DownloadButtons t={t} version={rel?.version} compact />
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
