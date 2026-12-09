import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

/**
 * Content Security Policy.
 *
 * This site has no logins, cookies, forms or third-party scripts, so the
 * policy can be tight about everything except inline scripts/styles:
 * Next.js emits small inline bootstrap scripts, and Motion writes inline
 * style attributes. A nonce-based policy would remove 'unsafe-inline' for
 * scripts, but nonces force every page to render per-request (no static
 * output), which is the wrong trade-off for a portfolio. What the policy
 * below still blocks: external scripts, plugins, framing, base-tag
 * hijacking, form posts to other origins, and mixed content.
 *
 * Applied in production only — `next dev` needs eval and websockets for
 * hot reloading, which a strict policy would break.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // Ignored over plain http, so it's harmless in local production testing.
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  ...(isProd
    ? [{ key: "Content-Security-Policy", value: contentSecurityPolicy }]
    : []),
];

/**
 * GitHub Pages build (set by .github/workflows/deploy-pages.yml).
 *
 * GitHub Pages only serves files, so this build is a static export: plain
 * HTML/CSS/JS in `out/`, served from https://<user>.github.io/<repo>/.
 * A static export can't send response headers or redirects, so those are
 * only added to the normal (Vercel / `next start`) build. Every page of this
 * site is prerendered at build time, so visitors see the same pages either
 * way.
 *
 * Cache Components is deliberately off: static exports don't support it, and
 * it brings nothing to a site with no per-request data.
 */
const isPages = process.env.GITHUB_PAGES === "true";
const basePath = isPages ? (process.env.PAGES_BASE_PATH ?? "").replace(/\/+$/, "") : "";

const serverOnly: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // The project was renamed to match the live site ("Chandra Estates").
  async redirects() {
    return [
      { source: "/work/chandras-estates", destination: "/work/chandra-estates", permanent: true },
    ];
  },
};

const pagesOnly: NextConfig = {
  output: "export",
  basePath,
  // Write about/index.html rather than about.html next to an about/ folder:
  // GitHub Pages then serves /about/ directly (and redirects /about to it).
  trailingSlash: true,
  // No image server on GitHub Pages: the screenshots are already WebP files
  // sized for the web, so they are served as they are.
  images: { unoptimized: true },
};

const nextConfig: NextConfig = {
  ...(isPages ? pagesOnly : serverOnly),
  // Read by withBasePath() for the few paths Next.js doesn't prefix itself.
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // Don't advertise the framework in a response header.
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
