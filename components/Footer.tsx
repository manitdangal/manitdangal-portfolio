import Link from "next/link";
import { site, socials } from "@/data/site";
import { projects } from "@/data/projects";
import { tools } from "@/data/tools";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-line bg-void">
      <div className="spectrum-rule" />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-3 sm:px-8">
        <div>
          <p className="font-display text-lg font-semibold">{site.name}</p>
          <p className="mt-2 text-sm text-mute">{site.tagline}</p>
          <p className="mt-2 text-sm text-mute">
            {site.location.locality}, {site.location.country}
          </p>
        </div>
        <nav aria-label="Projects">
          <p className="kicker">Projects</p>
          <ul className="mt-4 space-y-2 text-sm text-mute">
            {projects.map((p) => (
              <li key={p.slug}>
                <Link href={`/projects/${p.slug}`} className="hover:text-ink">
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
          <p className="kicker mt-8">Free tools</p>
          <ul className="mt-4 space-y-2 text-sm text-mute">
            {tools.map((t) => (
              <li key={t.slug}>
                <Link href={`/tools/${t.slug}`} className="hover:text-ink">
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Social profiles">
          <p className="kicker">Elsewhere</p>
          <ul className="mt-4 space-y-2 text-sm text-mute">
            {socials.map((s) => (
              <li key={s.name}>
                <a href={s.href} rel="me noopener" target="_blank" className="hover:text-ink">
                  {s.name} <span>· {s.handle}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="mx-auto max-w-6xl px-5 pb-10 text-xs text-mute sm:px-8">
        © {site.copyrightYear} {site.name}. Built with Next.js in Nepal.
      </p>
    </footer>
  );
}
