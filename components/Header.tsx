import Link from "next/link";
import { nav, site } from "@/data/site";

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-void/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-display text-sm font-semibold uppercase tracking-[0.18em]"
        >
          <svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true">
            <path d="M9 1.5 16.5 14.5h-15z" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          {site.name}
        </Link>
        <nav aria-label="Primary">
          <ul className="flex items-center gap-5 text-sm text-mute sm:gap-7">
            {nav.map((item) => (
              <li
                key={item.href}
                className={["Clips", "Skills", "Contact"].includes(item.label) ? "hidden sm:block" : ""}
              >
                <Link href={item.href} className="roll inline-flex py-2 transition-colors hover:text-ink" data-text={item.label}>
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
