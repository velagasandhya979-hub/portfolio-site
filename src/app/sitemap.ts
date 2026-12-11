import type { MetadataRoute } from "next";
import { projects } from "@/lib/projects";
import { site } from "@/lib/site";
import { siteUrl } from "@/lib/site-url";

// Generated once at build time (required for the GitHub Pages static export).
export const dynamic = "force-static";

// The GitHub Pages build uses trailing slashes (see next.config.ts), so the
// sitemap lists the same URLs as each page's canonical link.
const slash = process.env.GITHUB_PAGES === "true" ? "/" : "";
const pageUrl = (path: string) => `${siteUrl}${path === "/" ? "" : path}${slash}`;

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = site.nav.map((item) => ({
    url: pageUrl(item.href),
    priority: item.href === "/" ? 1 : 0.8,
  }));

  const caseStudies = projects.map((project) => ({
    url: pageUrl(`/work/${project.slug}`),
    priority: 0.7,
  }));

  const extras = [
    { url: pageUrl("/experiments"), priority: 0.3 },
    ...site.legal.map((item) => ({ url: pageUrl(item.href), priority: 0.2 })),
  ];

  return [...pages, ...caseStudies, ...extras];
}
