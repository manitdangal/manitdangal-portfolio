import type { Metadata } from "next";
import { abs, knowsAbout, site, socials } from "@/data/site";
import type { Project } from "@/data/projects";

/** Per-page metadata with canonical, Open Graph and Twitter filled in. */
export function pageMetadata({
  title,
  description,
  path,
  keywords,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  type?: "website" | "article" | "profile";
}): Metadata {
  return {
    title,
    description,
    keywords,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: site.name,
      locale: "en_US",
      type,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

const personId = abs("/#person");
const websiteId = abs("/#website");

export const personJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": personId,
  name: site.name,
  url: site.url,
  image: abs(site.portrait || "/opengraph-image"),
  description: site.description,
  jobTitle: site.jobTitle,
  birthDate: site.birthDate,
  nationality: { "@type": "Country", name: site.location.country },
  address: {
    "@type": "PostalAddress",
    addressLocality: site.location.locality,
    addressRegion: site.location.region,
    addressCountry: site.location.countryCode,
  },
  knowsAbout,
  sameAs: socials.map((s) => s.href),
});

export const websiteJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": websiteId,
  name: site.name,
  url: site.url,
  description: site.description,
  inLanguage: "en",
  author: { "@id": personId },
});

export const projectJsonLd = (p: Project) => {
  const url = abs(`/projects/${p.slug}`);
  const liveUrl = p.schemaType === "SoftwareApplication" ? p.links?.[0]?.href : undefined;
  return {
    "@context": "https://schema.org",
    "@type": p.schemaType,
    "@id": `${url}#project`,
    name: p.title,
    headline: p.title,
    description: p.description,
    url: liveUrl ?? url,
    mainEntityOfPage: url,
    image: abs(`/projects/${p.slug}/opengraph-image`),
    keywords: p.keywords.join(", "),
    inLanguage: "en",
    dateModified: p.updated,
    author: { "@id": personId, "@type": "Person", name: site.name, url: site.url },
    creator: { "@id": personId },
    ...(p.schemaType === "SoftwareApplication"
      ? {
          applicationCategory: "EducationalApplication",
          operatingSystem: "Web",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }
      : {}),
  };
};

export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: abs(item.path),
  })),
});
