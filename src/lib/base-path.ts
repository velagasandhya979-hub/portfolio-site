/**
 * Adds the site's base path to a file in /public.
 *
 * On GitHub Pages the site lives under /<repo>/, so "/icon-512.png" must
 * become "/<repo>/icon-512.png". Next.js does this itself for links, but not
 * for next/image `src` strings or the web manifest. Everywhere else the base
 * path is empty and the path is returned unchanged.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function withBasePath(path: string): string {
  return path.startsWith("/") ? `${basePath}${path}` : path;
}
