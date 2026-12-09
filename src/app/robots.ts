import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

// Generated once at build time (required for the GitHub Pages static export).
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
