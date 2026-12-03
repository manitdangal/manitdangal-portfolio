import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { projects } from "@/data/projects";
import { site, skillGroups, socials } from "@/data/site";
import { breadcrumbJsonLd, pageMetadata, personJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About",
  description:
    "About Manit Dangal, a 19-year-old tech enthusiast, backend developer, hardware maker and video editor from Panchkhal, Nepal — his story, projects and skills.",
  path: "/about",
  type: "profile",
});

const link =
  "text-ink underline decoration-white/30 underline-offset-4 hover:decoration-white";

export default function About() {
  return (
    <div data-fixed-station="about" className="bg-void/70 backdrop-blur-md">
      <div className="mx-auto max-w-3xl px-5 pb-28 pt-32 sm:px-8">
        <JsonLd data={personJsonLd()} />
        <JsonLd
          data={breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ])}
        />

        <p className="kicker">About</p>
        <h1 className="mt-4 font-display text-5xl font-bold tracking-tight sm:text-6xl">
          About Manit Dangal
        </h1>
        <p className="mt-6 text-2xl text-ink/90">
          <span className="spectrum-text">{site.tagline}</span>
        </p>

        {site.portrait && (
          <Image
            src={site.portrait}
            alt="Portrait of Manit Dangal"
            width={1200}
            height={1500}
            priority
            sizes="(min-width: 768px) 720px, 100vw"
            className="mt-10 rounded-2xl border border-line"
          />
        )}

        <div className="prose-project">
          <p>
            I&apos;m Manit Dangal, born on 21 September 2006 and raised in
            Panchkhal, a town in the hills east of Kathmandu, Nepal. I am a tech enthusiast: a backend developer, a builder of AI tools, an embedded and IoT
            hardware maker, and a video clipper and editor. Those sound like
            four different people. To me they are one habit pointed at different
            materials: take something apart until I understand it, then build my
            own.
          </p>

          <h2>Where it started</h2>
          <p>
            Growing up in Panchkhal, the problems worth solving were visible
            from the road. Farmers walked long distances to their fields just to
            switch a pump on and off. Buses ran mountain highways where a crash
            could go unnoticed for hours. I did not have a lab, but I had
            microcontrollers, a soldering iron and a lot of stubbornness, and
            school science exhibitions gave me a deadline.
          </p>
          <p>
            In high school I built an{" "}
            <Link
              href="/projects/sms-water-pump-esp32-sim800l"
              className={link}
            >
              SMS-controlled water pump
            </Link>{" "}
            that lets a farmer run irrigation from any basic phone, with no
            internet and no smartphone. The year after, I built a{" "}
            <Link
              href="/projects/bus-accident-detection-system-nepal"
              className={link}
            >
              bus accident detection and rescue alert system
            </Link>
            , prototyped as a robotic car, that sends a vehicle&apos;s live
            location to a rescue dashboard the moment an accident is detected.
            Both taught me the same lesson: design for the place the thing will
            actually live, not for the demo.
          </p>

          <h2>Builder by logic</h2>
          <p>
            On the software side my focus is the backend. I work in Python, C,
            C++ and Java, and I like the parts of a system that users never see:
            servers, sockets, reverse proxies, deployments. I have taken
            projects all the way from code on a laptop to a live service on a
            Linux VPS behind Nginx, and owning that whole path, from the domain
            name down to the box, is the best education I have had.
          </p>
          <p>
            On the hardware side I work mostly with the ESP32 family, the
            ESP8266 and the SIM800L GSM module, wiring sensors and relays into
            things that survive outside a breadboard. I am drawn to projects
            where a few dollars of electronics can remove a real daily burden.
          </p>

          <h2>Artist by instinct</h2>
          <p>
            The other half is creative. I edit short-form video in Premiere Pro,
            working as a{" "}
            <Link href="/projects/short-form-clipping" className={link}>
              clipper for TikTok, YouTube Shorts and Instagram Reels
            </Link>
            . I play guitar. And I make LED art, including a{" "}
            <Link href="/projects/pink-floyd-prism-led" className={link}>
              Dark Side of the Moon prism
            </Link>{" "}
            rebuilt in addressable LEDs for $20, which became the visual theme
            of this site. Editing and music taught me timing and restraint, and
            I think they are why the things I build tend to come out simple.
          </p>

          <h2>What I&apos;m doing now</h2>
          <p>
            I am taking on backend and embedded work, building AI tools, and
            clipping for creators. I am especially interested in tools that make
            AI genuinely useful for people in Nepal, and in hardware for places
            with weak connectivity. If that overlaps with something you are
            building, I would like to hear about it.
          </p>

          <h2>Skills</h2>
        </div>

        <dl className="mt-6 grid gap-6 sm:grid-cols-2">
          {skillGroups.map((g) => (
            <div key={g.title} className="card p-6">
              <dt className="kicker">{g.title}</dt>
              <dd className="mt-3 text-ink/85">{g.items.join(" · ")}</dd>
            </div>
          ))}
        </dl>

        <div className="prose-project">
          <h2>Projects</h2>
        </div>
        <ul className="mt-6 space-y-3">
          {projects.map((p) => (
            <li key={p.slug}>
              <Link href={`/projects/${p.slug}`} className={link}>
                {p.title}
              </Link>
            </li>
          ))}
        </ul>

        <div className="prose-project">
          <h2>Find me</h2>
        </div>
        <ul className="mt-6 flex flex-wrap gap-3">
          {socials.map((s) => (
            <li key={s.name}>
              <a
                href={s.href}
                target="_blank"
                rel="me noopener"
                className="btn"
              >
                {s.name}
              </a>
            </li>
          ))}
          <li>
            <Link href="/#contact" className="btn btn-primary">
              Contact Manit
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
