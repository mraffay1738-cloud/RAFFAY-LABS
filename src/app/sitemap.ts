import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { projects } from "@/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url.replace(/\/$/, "");
  return [
    { url: `${base}/`, changeFrequency: "monthly", priority: 1 },
    ...projects.map((p) => ({
      url: `${base}/projects/${p.slug}`,
      changeFrequency: "monthly" as const,
      priority: p.featured ? 0.9 : 0.7,
    })),
    ...projects
      .filter((p) => p.links.demoInternal && p.links.demo)
      .map((p) => ({ url: `${base}${p.links.demo}`, changeFrequency: "yearly" as const, priority: 0.5 })),
  ];
}
