import type { MetadataRoute } from "next";
import { projects } from "@/lib/projects";
import { site } from "@/lib/site";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = site.nav.map((item) => ({
    url: `${siteUrl}${item.href === "/" ? "" : item.href}`,
    priority: item.href === "/" ? 1 : 0.8,
  }));

  const caseStudies = projects.map((project) => ({
    url: `${siteUrl}/work/${project.slug}`,
    priority: 0.7,
  }));

  const extras = [
    { url: `${siteUrl}/experiments`, priority: 0.3 },
    { url: `${siteUrl}/privacy`, priority: 0.2 },
  ];

  return [...pages, ...caseStudies, ...extras];
}
