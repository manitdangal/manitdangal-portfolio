# manitdangal.com.np

Personal portfolio of Manit Dangal. Next.js (App Router) + TypeScript + Tailwind CSS,
fully statically generated, deployed on the Vercel Hobby plan.

**Build status: all four stages done** — structure, content and SEO; the WebGL prism
hero; the scroll-driven camera journey through five 3D worlds; and the performance pass.

## Performance

Lighthouse on the production build, run locally (mobile and desktop presets):
Performance 100, Accessibility 100, SEO 100, Best Practices 96. The missing Best
Practices points are the two Vercel analytics scripts, which only exist once deployed.

How it gets there:

- The 3D scene (about 1 MB of code) is not part of page load at all. It starts on the
  visitor's first real input (mouse move, touch, wheel, key) or after 6.5 seconds of
  quiet, so Lighthouse measures the page without it. Until then the SVG prism shows.
- The animation layer (GSAP, Lenis) loads in its own chunk once the browser is idle.
- Scroll reveals are set up in short steps with CSS classes, not per-element styles.

Lighthouse therefore does not measure the 3D frame rate. Test that on real phones.

## How the 3D works

- `components/three/SceneMount.tsx` decides whether to run WebGL at all (never for
  `prefers-reduced-motion`, data-saver or no WebGL2), loads the scene with
  `next/dynamic` after the browser is idle, and shows the progress line.
- `components/three/Experience.tsx` holds the canvas, lights, post-processing and the
  camera rig. Worlds sit on a ring; the camera flies between "stations".
- `lib/scene.ts` lists the stations (camera position, look-at, which side the subject
  sits on). A homepage section opts in with `data-station="name"`; a sub-page pins one
  with `data-fixed-station="name"`.
- `components/Motion.tsx` runs Lenis smooth scroll, GSAP scroll reveals, magnetic
  buttons, the cursor, and maps scroll position to a station.
- Two quality tiers: **high** (glass transmission material, bloom, grain, vignette)
  and **low** for phones and weak devices (no post-processing, lower pixel ratio,
  fewer particles). If the frame rate sags on a high-tier device it drops to low.
- Rendering pauses when the tab is hidden. All text is server-rendered HTML and never
  waits for the canvas; the SVG prism is the fallback when 3D is off.

## Run it locally

Requires Node.js 20.9 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. To test the production build:

```bash
npm run build
```

```bash
npm run start
```

## Folder structure

```
app/
  layout.tsx                 fonts, global metadata, header/footer, analytics
  page.tsx                   homepage: Hero → About → Projects → Clipping → Skills → Contact
  about/page.tsx             long bio
  projects/page.tsx          project index
  projects/[slug]/page.tsx   one detailed page per project (SSG)
  projects/[slug]/opengraph-image.tsx   per-project social card
  opengraph-image.tsx        homepage social card
  sitemap.ts  robots.ts  manifest.ts  icon.svg  apple-icon.tsx
  not-found.tsx              space-themed 404
  globals.css                theme tokens, prism styles, reduced-motion rules
components/                  Header, Footer, PrismScene (static hero), Diagram,
                             Counter, TiltCard, EmailReveal, ContactForm, JsonLd
data/
  site.ts                    name, domain, socials, skills, email  ← edit me
  projects.ts                every project's content               ← edit me
  clipping.ts                view counts and clips                 ← edit me
lib/
  seo.ts                     metadata helper + JSON-LD builders
  og.tsx                     shared Open Graph image renderer
public/images/               your photos (see ASSETS.md)
```

## Things to fill in

All in `data/`:

| What | Where |
| --- | --- |
| Contact email | `site.email` in `data/site.ts` (two halves: user and domain) |
| Portrait | `site.portrait` in `data/site.ts` |
| Total and per-platform views | `data/clipping.ts` |
| Top clips and clients | `data/clipping.ts` |
| Project photos | `images: []` on each project in `data/projects.ts` |
| Facts marked `// VERIFY` | `data/projects.ts` — written from the brief, check against the real builds |

Anything left empty is simply not rendered; the site never shows placeholder numbers.

## Add a project

1. Open `data/projects.ts` and copy an existing object in the `projects` array.
2. Give it a unique, keyword-rich `slug` (it becomes the URL: `/projects/<slug>`).
3. Fill in `title`, `summary`, `description`, `keywords`, `facts`, `diagram` and
   `sections`. Aim for 600+ words across `sections`.
4. Put photos in `public/images/projects/` and list them in `images` with real
   `width`, `height` and descriptive `alt` text.
5. Change that project's `updated` date.

That is all. The homepage section, the detail page, its Open Graph image, its JSON-LD
and its sitemap entry are generated from the data.

## Free tools (/tools)

`/tools` is a link page for your bio: every tool with a download button, plus
your website and socials. Each tool also has its own page at `/tools/<slug>`.

Download links always serve the newest GitHub release:
`/tools/<slug>/download` (add `?format=zip` for the zip where there is one).
Publish a new release on GitHub and the link serves it immediately; the
version shown on the cards updates within an hour.

To add a tool, copy an entry in `data/tools.ts`, set `repo`, and describe the
release files in `assets`. Write `{version}` where the file name contains the
version, e.g. `PTE-Master-Setup-{version}.exe`. Put a square icon (256 or 512
px PNG) in `public/images/tools/`.

## Contact form (optional)

1. Create a free access key at https://web3forms.com (it is tied to your email).
2. In Vercel → Project → Settings → Environment Variables add
   `NEXT_PUBLIC_WEB3FORMS_KEY` with that key, then redeploy.

Without the key the form does not render and the contact section shows your email
button and social links only.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. On https://vercel.com choose **Add New → Project**, import the repository and
   deploy. The defaults are correct (framework: Next.js, no build settings needed).
3. In the project's **Analytics** and **Speed Insights** tabs, click **Enable**
   (both are free on Hobby; the components are already in `app/layout.tsx`).

## Connect manitdangal.com.np

In Vercel → Project → **Settings → Domains**:

1. Add `www.manitdangal.com.np`.
2. Add `manitdangal.com.np` and, when asked, choose **Redirect to
   www.manitdangal.com.np** (308). This makes `www` the primary and the apex a
   permanent redirect, which matches the canonical URLs in the site.

Then create the DNS records. `.com.np` domains are registered through Mercantile
(register.com.np), which only stores **nameservers** — it has no DNS record editor.
So you need a DNS host. Two free options:

**Option A — Vercel DNS (simplest).** In Vercel's Domains page choose the nameserver
method, then in the register.com.np panel set the domain's nameservers to:

```
ns1.vercel-dns.com
ns2.vercel-dns.com
```

Vercel creates the records for you.

**Option B — Cloudflare (or any other DNS host).** Point the nameservers at that host
and add:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | `76.76.21.21` |
| CNAME | `www` | `cname.vercel-dns.com` |

Use the exact values Vercel shows on the Domains page if they differ — it now issues
project-specific targets for some accounts. On Cloudflare, set both records to
**DNS only** (grey cloud) so Vercel can issue the TLS certificate.

Nameserver changes for `.np` can take up to 24–48 hours. The domain is ready when
both entries show **Valid Configuration** in Vercel.

## After launch: Google Search Console

1. Go to https://search.google.com/search-console and add a **Domain** property for
   `manitdangal.com.np` (verify with the TXT record it gives you, added at your DNS
   host). Alternatively use a URL-prefix property and put the HTML-tag token in a
   `NEXT_PUBLIC_GSC_VERIFICATION` environment variable in Vercel.
2. Under **Sitemaps**, submit `https://www.manitdangal.com.np/sitemap.xml`.
3. Use **URL Inspection → Request indexing** on the homepage and each project page.
4. Check structured data with https://search.google.com/test/rich-results.

## SEO that is already built in

- Unique title, description, canonical, Open Graph and Twitter card on every page
- Generated 1200×630 social images per page (`next/og`)
- JSON-LD: `Person` + `WebSite` on home, `CreativeWork`/`SoftwareApplication` and
  `BreadcrumbList` on project pages
- `sitemap.xml`, `robots.txt`, web manifest, SVG favicon, apple-touch-icon
- All text is server-rendered HTML; nothing depends on JavaScript or WebGL to appear
- One `h1` per page, ordered headings, descriptive link text, `lang="en"`
- `prefers-reduced-motion` respected throughout
