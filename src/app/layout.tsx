import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Mono, Instrument_Sans } from "next/font/google";
import "./globals.css";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Cursor } from "@/components/motion/cursor";
import { MotionProvider } from "@/components/motion/providers";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { site } from "@/lib/site";
import { siteUrl } from "@/lib/site-url";

// Display: Bricolage Grotesque (heavy, characterful). Body: Instrument Sans.
// Labels: DM Mono. All self-hosted by next/font at build time.
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});

const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

const mono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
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
  themeColor: "#FFFAF0",
  colorScheme: "light",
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
      className={`${display.variable} ${sans.variable} ${mono.variable} h-full`}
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
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <MotionProvider>
          <ScrollProgress />
          <Cursor />
          <a
            id="skip-link"
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-6 focus:top-6 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-paper"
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
