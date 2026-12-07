/**
 * Canonical origin, used for metadata, the sitemap, robots and social previews.
 *
 * Kept in its own module on purpose: it reads server-side environment
 * variables, so only server code (layout, sitemap, robots) should import it.
 * Client components must not — otherwise this logic is shipped to browsers.
 *
 * Set NEXT_PUBLIC_SITE_URL (including https://) in your hosting dashboard
 * BEFORE building, because it is read at build time. On Vercel the production
 * URL is picked up automatically.
 */
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")
).replace(/\/+$/, "");
