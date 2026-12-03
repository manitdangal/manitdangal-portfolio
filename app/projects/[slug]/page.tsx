import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Diagram } from "@/components/Diagram";
import { JsonLd } from "@/components/JsonLd";
import { getProject, projects } from "@/data/projects";
import { breadcrumbJsonLd, pageMetadata, projectJsonLd } from "@/lib/seo";

export const dynamicParams = false;

/** The 3D world shown behind each project's header. */
const stationFor = {
  prism: "led",
  farm: "pump",
  road: "bus",
  phones: "clipproject",
} as const;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return pageMetadata({
    title: p.title,
    description: p.description,
    path: `/projects/${p.slug}`,
    keywords: p.keywords,
    type: "article",
  });
}

export default async function ProjectPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  const index = projects.indexOf(p);
  const next = projects[(index + 1) % projects.length];
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Projects", path: "/projects" },
    { name: p.shortTitle, path: `/projects/${p.slug}` },
  ];

  return (
    <article
      data-fixed-station={stationFor[p.world]}
      data-scene-side="1"
      style={{ "--accent": p.accent } as React.CSSProperties}
    >
      <JsonLd data={projectJsonLd(p)} />
      <JsonLd data={breadcrumbJsonLd(crumbs)} />

      <header className="relative isolate flex min-h-[92svh] items-end overflow-hidden pt-16">
        <div
          className="scene-fallback absolute inset-0 -z-20"
          aria-hidden="true"
        >
          <div className="stars absolute inset-0" />
          <div
            className="absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full opacity-20 blur-3xl"
            style={{ background: p.accent }}
          />
        </div>
        <div className="mx-auto w-full max-w-6xl px-5 pb-16 pt-14 sm:px-8 sm:pt-20">
          <div className="over-scene md:w-[52%]">
            <nav aria-label="Breadcrumb">
              <ol className="kicker flex flex-wrap gap-2">
                {crumbs.map((c, i) => (
                  <li key={c.path} className="flex gap-2">
                    {i < crumbs.length - 1 ? (
                      <>
                        <Link href={c.path} className="hover:text-ink">
                          {c.name}
                        </Link>
                        <span aria-hidden="true">/</span>
                      </>
                    ) : (
                      <span aria-current="page" className="text-ink">
                        {c.name}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
            <p className="kicker mt-10" style={{ color: p.accent }}>
              {p.kicker}
            </p>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-6xl">
              {p.title}
            </h1>
            <p className="mt-6 max-w-2xl text-xl leading-relaxed text-ink/85">
              {p.summary}
            </p>

            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6">
              {p.facts.map((f) => (
                <div key={f.label} className="fact">
                  <dt className="kicker">{f.label}</dt>
                  <dd className="mt-2 font-display text-lg font-medium">
                    {f.value}
                  </dd>
                </div>
              ))}
            </dl>

            {p.links && (
              <div className="mt-8 flex flex-wrap gap-3">
                {p.links.map((l, i) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noopener"
                    className={i ? "btn" : "btn btn-primary"}
                  >
                    {l.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="border-t border-line bg-void/85 backdrop-blur-xl">
        <div className="prose-project reveal-none mx-auto max-w-4xl px-5 pb-24 sm:px-8">
          {p.sections.slice(0, 2).map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              {s.paragraphs.map((t) => (
                <p key={t.slice(0, 40)}>{t}</p>
              ))}
            </section>
          ))}

          <section>
            <h2>{p.hardware ? "Architecture" : "How it fits together"}</h2>
            <Diagram diagram={p.diagram} />
          </section>

          {p.hardware && (
            <section>
              <h2>Hardware list</h2>
              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-line">
                      <th scope="col" className="kicker py-3 pr-6 font-normal">
                        Part
                      </th>
                      <th scope="col" className="kicker py-3 font-normal">
                        What it does
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.hardware.map((h) => (
                      <tr key={h.part} className="border-b border-line">
                        <th
                          scope="row"
                          className="py-3 pr-6 font-medium text-ink"
                        >
                          {h.part}
                        </th>
                        <td className="py-3 text-ink/75">{h.role}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {p.images.length > 0 && (
            <section>
              <h2>Photos</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {p.images.map((img) => (
                  <Image
                    key={img.src}
                    src={img.src}
                    alt={img.alt}
                    width={img.width}
                    height={img.height}
                    sizes="(min-width: 640px) 440px, 100vw"
                    className="rounded-2xl border border-line"
                  />
                ))}
              </div>
            </section>
          )}

          {p.sections.slice(2).map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              {s.paragraphs.map((t) => (
                <p key={t.slice(0, 40)}>{t}</p>
              ))}
            </section>
          ))}

          <nav
            aria-label="More projects"
            className="mt-20 border-t border-line pt-10"
          >
            <p className="kicker">Next project</p>
            <Link
              href={`/projects/${next.slug}`}
              className="mt-3 inline-block font-display text-3xl font-semibold tracking-tight hover:underline sm:text-4xl"
            >
              {next.title} →
            </Link>
          </nav>
        </div>
      </div>
    </article>
  );
}
