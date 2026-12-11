import type { Metadata, Viewport } from "next";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Assistant } from "@/components/assistant/assistant";
import { MotionProvider } from "@/components/motion/providers";
import { contactChannels, site } from "@/lib/site";
import { siteUrl } from "@/lib/site-url";
import { baseOpenGraph } from "@/lib/metadata";

// Two families: Instrument Sans for headings and text, JetBrains Mono for small
// labels and step numbers. Both are self-hosted by next/font at build time.
const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const title = `${site.name} — ${site.tagline}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.founder }],
  creator: site.founder,
  publisher: site.name,
  appleWebApp: { title: site.name },
  // Defaults for pages that set nothing themselves (each page sets its own
  // canonical URL and preview through pageMetadata in src/lib/metadata.ts).
  openGraph: { ...baseOpenGraph, title, description: site.description },
  // X reads the Open Graph title and description when these are absent.
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#262422",
  colorScheme: "light",
};

// Structured data so search engines know the site's name (shown above the
// link in Google results), who runs it and where else it lives. Profile links
// appear in "sameAs" automatically once they're filled in, in src/lib/site.ts.
// "<" is escaped so the JSON can never close the script tag early.
const profiles = contactChannels()
  .filter((channel) => ["linkedin", "github", "instagram"].includes(channel.id))
  .map((channel) => channel.href);

const structuredData = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: site.name,
      url: `${siteUrl}/`,
      publisher: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: site.name,
      url: `${siteUrl}/`,
      logo: `${siteUrl}/icon-512.png`,
      slogan: site.tagline,
      description: site.description,
      founder: { "@type": "Person", name: site.founder },
      ...(profiles.length > 0 ? { sameAs: profiles } : {}),
    },
  ],
}).replace(/</g, "\\u003c");

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} h-full`}>
      <head>
        {/* If scripts never run, hide the controls that need them. */}
        <noscript>
          <style>{`[data-requires-js]{display:none!important}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: structuredData }}
        />
      </head>
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <MotionProvider>
          <a
            id="skip-link"
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-paper"
          >
            Skip to content
          </a>
          <SiteNav />
          <div id="page-content" className="flex flex-1 flex-col">
            {children}
            <SiteFooter />
            <Assistant />
          </div>
        </MotionProvider>
      </body>
    </html>
  );
}
