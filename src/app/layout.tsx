import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { MotionProvider } from "@/components/motion/providers";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { site } from "@/lib/site";
import { siteUrl } from "@/lib/site-url";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const title = `${site.name} — ${site.role}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: `%s — ${site.name}`,
  },
  description: site.intro,
  applicationName: site.name,
  authors: [{ name: site.name }],
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description: site.intro,
    type: "website",
    siteName: site.name,
    locale: "en",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.intro,
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0c0f",
  colorScheme: "dark",
};

// Structured data so search engines understand who and what this site is about.
// "<" is escaped so the JSON can never close the script tag early.
const structuredData = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.role,
  url: siteUrl,
  description: site.intro,
}).replace(/</g, "\\u003c");

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${display.variable} ${mono.variable} h-full`}
    >
      <head>
        {/* If scripts never run, don't leave animated content hidden. */}
        <noscript>
          <style>{`[data-motion]{opacity:1!important;transform:none!important;clip-path:none!important}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: structuredData }}
        />
      </head>
      <body className="flex min-h-full flex-col bg-void text-pearl">
        <MotionProvider>
          <ScrollProgress />
          <a
            id="skip-link"
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-6 focus:top-6 focus:z-[100] focus:rounded-full focus:bg-pearl focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-void"
          >
            Skip to content
          </a>
          <SiteNav />
          <div id="page-content" className="flex flex-1 flex-col">
            {children}
            <SiteFooter />
          </div>
        </MotionProvider>
      </body>
    </html>
  );
}
