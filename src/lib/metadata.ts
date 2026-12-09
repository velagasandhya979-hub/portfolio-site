import type { Metadata } from "next";
import { site } from "@/lib/site";

/** The share image drawn by src/app/opengraph-image.tsx (same size and alt text). */
const shareImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: `${site.name} — ${site.offer}`,
};

/**
 * Link-preview fields every page repeats. A page's own `openGraph` replaces
 * the layout's whole object (Next.js merges metadata shallowly), image
 * included, so pages spread these back in rather than lose them. X falls
 * back to these when a page sets no `twitter` fields of its own.
 */
export const baseOpenGraph = {
  type: "website",
  siteName: site.name,
  locale: "en_US",
  images: [shareImage],
};

/**
 * Title, description, canonical URL and link preview for one page, so a
 * shared link to /pricing previews as "Pricing — Pixel Studios", not as the
 * home page, with the shared preview image.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...baseOpenGraph, title: `${title} — ${site.name}`, description, url: path },
  };
}
