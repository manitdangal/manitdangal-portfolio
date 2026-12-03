import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { projects } from "@/data/projects";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "Projects by Manit Dangal: an SMS-controlled water pump, a bus accident alert system, an LED Dark Side of the Moon prism and short-form video work.",
  path: "/projects",
});

export default function ProjectsIndex() {
  return (
    <div
      data-fixed-station="contact"
      className="mx-auto min-h-svh max-w-6xl px-5 pb-28 pt-32 sm:px-8"
    >
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
        ])}
      />
      <p className="kicker">Projects</p>
      <h1 className="mt-4 max-w-3xl font-display text-5xl font-bold tracking-tight sm:text-6xl">
        Hardware, software and video by Manit Dangal
      </h1>
      <ul className="mt-14 grid gap-5 md:grid-cols-2">
        {projects.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/projects/${p.slug}`}
              className="card block h-full p-7"
              style={{ "--accent": p.accent } as React.CSSProperties}
            >
              <p className="kicker" style={{ color: p.accent }}>
                {p.kicker}
              </p>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight">
                {p.title}
              </h2>
              <p className="mt-3 leading-relaxed text-ink/75">{p.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
