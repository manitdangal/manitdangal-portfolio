import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { Counter } from "@/components/Counter";
import { EmailReveal } from "@/components/EmailReveal";
import { JsonLd } from "@/components/JsonLd";
import { PrismScene } from "@/components/PrismScene";
import { clipping, formatViews } from "@/data/clipping";
import { projects } from "@/data/projects";
import { downloadPath, tools } from "@/data/tools";
import { site, skillGroups, socials } from "@/data/site";
import { personJsonLd, websiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: site.homeTitle },
  description: site.description,
  alternates: { canonical: "/" },
};

const wrap = "mx-auto w-full max-w-6xl px-5 sm:px-8";
/**
 * A full-screen camera stop. On wide screens the 3D subject fills the half the
 * text leaves free; on phones the text sits low so the subject shows above it.
 */
const stop = "flex min-h-svh items-end pb-14 pt-[46svh] md:items-center md:py-24";
const left = "over-scene md:w-[46%]";
const right = "over-scene md:ml-auto md:w-[46%]";
const h2 = "mt-4 font-display text-4xl font-semibold tracking-tight sm:text-6xl";

/** Camera station for each project, by its `world`. */
const stationFor = { prism: "led", farm: "pump", road: "bus", phones: "clipproject" } as const;

const css = (vars: Record<string, string>) => vars as React.CSSProperties;

function Marquee({ children }: { children: React.ReactNode }) {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {children}
        {children}
        {children}
      </div>
    </div>
  );
}

export default function Home() {
  const hasStats = clipping.totalViews !== null;

  const journey = [
    { station: "hero", href: "#top", label: "Prism" },
    { station: "about", href: "#about", label: "About" },
    { station: "skills", href: "#skills", label: "Skills" },
    ...projects.map((p) => ({ station: stationFor[p.world], href: `#${p.slug}`, label: p.shortTitle })),
    { station: "clipping", href: "#clipping", label: "Clips" },
    { station: "contact", href: "#contact", label: "Contact" },
  ];

  return (
    <>
      <JsonLd data={personJsonLd()} />
      <JsonLd data={websiteJsonLd()} />

      <nav className="journey" aria-label="Sections">
        {journey.map((j) => (
          <a key={j.href} href={j.href} data-journey={j.station}>
            <span>{j.label}</span>
          </a>
        ))}
      </nav>

      {/* ---------- Hero ---------- */}
      <section
        id="top"
        data-station="hero"
        className="relative isolate flex min-h-svh items-end overflow-hidden pt-16 md:items-center"
      >
        <div className="scene-fallback absolute inset-0 -z-10" aria-hidden="true">
          <div className="stars absolute inset-0" />
          <div className="nebula absolute inset-0" />
        </div>
        <PrismScene className="scene-fallback absolute inset-y-0 -z-10 h-full opacity-50 max-md:left-[-110%] max-md:w-[210%] md:left-0 md:w-full md:opacity-100" />
        <div className={`${wrap} pb-16 pt-24 md:py-24`}>
          <p className="kicker fade-up max-w-xl" style={css({ "--d": "0.1s" })}>
            {site.roles.join(" · ")}
          </p>
          <h1 className="mt-6 font-display text-[clamp(3.4rem,13vw,10.5rem)] font-bold leading-[0.88] tracking-[-0.045em]">
            <span className="rise-mask">
              <span className="rise" style={css({ "--d": "0.15s" })}>
                <span className="name-sweep inline-block pr-[0.06em]">Manit</span>
              </span>
            </span>
            <span className="rise-mask">
              <span className="rise" style={css({ "--d": "0.28s" })}>
                <span className="name-sweep inline-block pr-[0.06em]">Dangal</span>
              </span>
            </span>
          </h1>
          <div className="fade-up" style={css({ "--d": "0.7s" })}>
            <p className="mt-8 max-w-md text-xl text-ink/90 sm:text-2xl">{site.tagline}</p>
            <p className="mt-3 max-w-md text-mute">
              Tech enthusiast building backends, AI tools and embedded hardware in {site.location.locality}, {site.location.country}.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="#projects" className="btn btn-primary">
                See the work
              </Link>
              <Link href="#contact" className="btn">
                Get in touch
              </Link>
            </div>
          </div>
        </div>
        <div
          className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
          aria-hidden="true"
        >
          <span className="kicker">Scroll</span>
          <span className="scroll-cue" />
        </div>
      </section>

      {/* ---------- About ---------- */}
      <section id="about" data-station="about" className={stop}>
        <div className={wrap}>
          <div className={`${right} reveal`}>
            <p className="kicker">About</p>
            <h2 data-split className={h2}>
              Logic, then <span className="spectrum-text">instinct</span>.
            </h2>
            <p className="mt-7 text-lg leading-relaxed text-ink/85">
              I&apos;m Manit, a 19-year-old tech enthusiast from Panchkhal, Nepal. I build backends and AI tools for the
              web, and hardware that has to work where the internet doesn&apos;t: a water pump farmers run by SMS, a
              module that calls for rescue when a bus crashes on a mountain road.
            </p>
            <p className="mt-5 text-lg leading-relaxed text-ink/85">
              The other half of me edits. I clip long videos into short ones, play guitar, and turn LEDs into art.
            </p>
            <p className="mt-8">
              <Link href="/about" className="btn">
                Read more about Manit Dangal
              </Link>
            </p>
          </div>
        </div>
      </section>

      <Marquee>
        Builder by <em>logic</em> — Artist by <em>instinct</em> —{" "}
      </Marquee>

      {/* ---------- Skills ---------- */}
      <section id="skills" data-station="skills" className={stop}>
        <div className={wrap}>
          <div className={`${left} reveal`}>
            <p className="kicker">Skills</p>
            <h2 data-split className={h2}>
              The toolkit.
            </h2>
            <div className="mt-10 grid grid-cols-2 gap-x-8 gap-y-9">
              {skillGroups.map((g) => (
                <div key={g.title} className="fact" style={css({ "--accent": "#3dffd2" })}>
                  <h3 className="kicker">{g.title}</h3>
                  <ul className="mt-3 space-y-1.5 font-display text-lg">
                    {g.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Projects ---------- */}
      <section id="projects" aria-labelledby="projects-title">
        <div className={`${wrap} pt-24`}>
          <div className="over-scene reveal max-w-3xl">
            <p className="kicker">Selected work</p>
            <h2 id="projects-title" data-split className={h2}>
              Built for real places and real constraints.
            </h2>
          </div>
        </div>

        {projects.map((p, i) => (
          <article
            key={p.slug}
            id={p.slug}
            data-station={stationFor[p.world]}
            className={stop}
            style={css({ "--accent": p.accent })}
          >
            <div className={wrap}>
              <div className={`${i % 2 ? left : right} reveal`}>
                <p className="kicker">
                  <span style={{ color: p.accent }}>{String(i + 1).padStart(2, "0")}</span> — {p.kicker}
                </p>
                <h3 data-split className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
                  {p.title}
                </h3>
                <p className="mt-5 text-lg leading-relaxed text-ink/85">{p.summary}</p>
                <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 max-md:hidden">
                  {p.facts.map((f) => (
                    <div key={f.label} className="fact">
                      <dt className="kicker">{f.label}</dt>
                      <dd className="mt-1.5 font-display text-lg font-medium">{f.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-9 flex flex-wrap gap-3">
                  <Link href={`/projects/${p.slug}`} className="btn btn-primary">
                    Read the {p.shortTitle} story
                  </Link>
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* ---------- Clipping ---------- */}
      <section id="clipping" data-station="clipping" className={stop}>
        <div className={wrap}>
          <div className={`${right} reveal`}>
            <p className="kicker">Short-form</p>
            <h2 data-split className={h2}>
              Clips made to stop the scroll.
            </h2>

            {hasStats && (
              <p className="mt-8">
                <Counter
                  value={clipping.totalViews!}
                  className="spectrum-text font-display text-[clamp(4rem,12vw,8rem)] font-bold leading-none tracking-tighter"
                />
                <span className="mt-2 block text-lg text-mute">total views across platforms</span>
              </p>
            )}

            <p className="mt-6 text-lg leading-relaxed text-ink/85">
              I cut long-form video into short vertical clips for TikTok, YouTube Shorts and Instagram Reels:
              finding the moment, building the hook, and pacing it so nobody leaves early.
            </p>

            <ul className="mt-8 grid gap-3 sm:grid-cols-3">
              {clipping.platforms.map((p) => (
                <li key={p.platform}>
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noopener"
                    className="card block p-4"
                    style={css({ "--accent": "#ff7bd5" })}
                  >
                    <span className="kicker">{p.platform}</span>
                    <span className="mt-2 block font-display text-lg font-medium">
                      {p.views !== null ? `${formatViews(p.views)} views` : `Watch on ${p.platform.split(" ")[0]}`}
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            {clipping.clips.length > 0 && (
              <ul className="mt-6 grid grid-cols-3 gap-3">
                {clipping.clips.map((c) => (
                  <li key={c.href}>
                    <a href={c.href} target="_blank" rel="noopener" className="card block overflow-hidden">
                      <Image
                        src={c.poster}
                        alt={`${c.title} — ${c.platform} clip edited by Manit Dangal`}
                        width={540}
                        height={960}
                        sizes="(min-width: 768px) 14vw, 30vw"
                        className="aspect-[9/16] w-full object-cover"
                      />
                      <span className="block p-2.5 text-xs">
                        {c.title}
                        {c.views ? <span className="block text-mute">{formatViews(c.views)} views</span> : null}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}

            {clipping.clients.length > 0 && (
              <p className="mt-6 text-mute">
                Clipped for: <span className="text-ink">{clipping.clients.join(" · ")}</span>
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ---------- Free tools ---------- */}
      <section id="tools" aria-labelledby="tools-title" className="py-24">
        <div className={wrap}>
          <div className="over-scene reveal max-w-3xl">
            <p className="kicker">Free tools</p>
            <h2 id="tools-title" data-split className={h2}>
              Apps I build and give away.
            </h2>
          </div>
          <ul className="mt-12 grid gap-5 md:grid-cols-2">
            {tools.map((t) => (
              <li key={t.slug} className="reveal" style={css({ "--accent": t.accent })}>
                <article className="card h-full p-6 sm:p-7">
                  <div className="flex items-center gap-4">
                    <Image src={t.icon} alt="" width={52} height={52} className="h-13 w-13 rounded-2xl" />
                    <h3 className="font-display text-2xl font-semibold tracking-tight">{t.name}</h3>
                  </div>
                  <p className="mt-4 leading-relaxed text-ink/85">{t.tagline}</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <a href={downloadPath(t)} className="btn btn-primary">
                      Download for {t.platform.split(" ")[0]}
                    </a>
                    <Link href={`/tools/${t.slug}`} className="btn">
                      Details
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ul>
          <p className="mt-8">
            <Link href="/tools" className="btn">
              All tools
            </Link>
          </p>
        </div>
      </section>

      <Marquee>
        Backend — <em>AI tools</em> — Embedded — <em>Video</em> —{" "}
      </Marquee>

      {/* ---------- Contact ---------- */}
      <section id="contact" data-station="contact" className="relative flex min-h-svh items-center py-24">
        <div className={wrap}>
          <div className="over-scene reveal mx-auto max-w-3xl text-center">
            <p className="kicker">Contact</p>
            <h2 data-split className="mt-4 font-display text-5xl font-semibold tracking-tight sm:text-8xl">
              Let&apos;s build <span className="spectrum-text">something</span>.
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg text-ink/85">
              Backend work, an embedded prototype, or long videos that need cutting down — tell me what you have in
              mind.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <EmailReveal />
              {socials.map((s) => (
                <a key={s.name} href={s.href} target="_blank" rel="me noopener" className="btn">
                  {s.name}
                </a>
              ))}
            </div>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
