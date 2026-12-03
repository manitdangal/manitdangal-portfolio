import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { abs, site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: abs("/"), lastModified: site.updated, changeFrequency: "monthly", priority: 1 },
    { url: abs("/about"), lastModified: site.updated, changeFrequency: "yearly", priority: 0.7 },
    { url: abs("/projects"), lastModified: site.updated, changeFrequency: "monthly", priority: 0.8 },
    ...projects.map((p) => ({
      url: abs(`/projects/${p.slug}`),
      lastModified: p.updated,
      changeFrequency: "yearly" as const,
      priority: p.featured ? 0.9 : 0.8,
    })),
  ];
}
