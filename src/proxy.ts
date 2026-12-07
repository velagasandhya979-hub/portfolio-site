import { NextResponse, type NextRequest } from "next/server";
import { projects } from "@/lib/projects";

const knownSlugs = new Set(projects.map((project) => project.slug));

/**
 * Returns a genuine HTTP 404 for unknown case-study URLs.
 *
 * With Cache Components, the page shell is sent (as 200) before the page can
 * call notFound(), which would make a bad URL a "soft 404". Checking the slug
 * here — before streaming starts — fixes the status code. This is the pattern
 * the Next.js docs recommend. The check is a single Set lookup, and only runs
 * for /work/<slug> (see matcher).
 */
export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];

  if (!knownSlugs.has(slug)) {
    // Rewriting to a path that doesn't exist renders app/not-found.tsx
    // with a 404 status, without changing the URL in the browser.
    const url = request.nextUrl.clone();
    url.pathname = "/__not-found";
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/work/:slug",
};
