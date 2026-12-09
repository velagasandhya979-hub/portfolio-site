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

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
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

export default nextConfig;
