/**
 * ---------------------------------------------------------------------
 * PRICING — every price on the site comes from this file.
 * ---------------------------------------------------------------------
 * Prices are STARTING prices in US dollars. Change a number here and the
 * home page, the pricing page, the services page and the site assistant all
 * update together.
 *
 *   showPrices  false → every card shows "Custom quote" instead of a price
 *   from        the starting price, or null for "Custom quote"
 *
 * Only offer what you can deliver: each `includes` line is a promise.
 */
export const pricing = {
  showPrices: true,
  currency: "USD",
  symbol: "$",
  promise:
    "Starting prices in US dollars. You get a fixed quote, agreed in writing, before any work starts.",
} as const;

export type PackageSlug =
  | "landing-page"
  | "premium-landing-page"
  | "ai-chatbot"
  | "landing-chatbot"
  | "website";

export type Package = {
  slug: PackageSlug;
  name: string;
  /** Starting price in pricing.currency. null = custom quote. */
  from: number | null;
  summary: string;
  includes: string[];
  bestFor: string;
  /** Shown as "Recommended": a suggestion, not a sales statistic. */
  recommended?: boolean;
};

export const packages: Package[] = [
  {
    slug: "landing-page",
    name: "Landing page",
    from: 100,
    summary: "One focused page that explains what you do and makes it easy to get in touch.",
    includes: [
      "Custom one-page design, not a template",
      "Up to 5 sections",
      "Works on phone, tablet and desktop",
      "Enquiry button to your email or WhatsApp",
      "Search and social-sharing basics",
      "Launched on your domain",
    ],
    bestFor: "A new business, a single offer or an event.",
  },
  {
    slug: "premium-landing-page",
    name: "Premium landing page",
    from: 180,
    summary: "A longer, more polished page with richer design and subtle motion.",
    includes: [
      "Everything in Landing page",
      "Up to 10 sections",
      "Subtle motion and interaction",
      "Help structuring and writing your copy",
      "Speed and accessibility checks before launch",
    ],
    bestFor: "Businesses that want to look established from day one.",
  },
  {
    slug: "ai-chatbot",
    name: "AI chatbot",
    from: 79,
    summary: "An assistant on your website that answers common questions about your business.",
    includes: [
      "Set up with your FAQs, services and policies",
      "Chat window styled to match your brand",
      "Asks for the visitor’s contact details so you can follow up",
      "Points people to you when it can’t answer",
      "Tested with real customer questions",
    ],
    bestFor: "Businesses that answer the same questions every day.",
  },
  {
    slug: "landing-chatbot",
    name: "Landing page + chatbot",
    from: 250,
    summary: "A premium landing page with an AI chatbot built in, designed together.",
    includes: [
      "Everything in Premium landing page",
      "Everything in AI chatbot",
      "Chatbot styled to match the page",
      "One launch and one hand-over",
    ],
    bestFor: "A complete online presence for a small business.",
    recommended: true,
  },
];

/** Bigger projects are always quoted individually. */
export const customProject: Package = {
  slug: "website",
  name: "Multi-page website",
  from: null,
  summary:
    "Several pages, a product catalogue, property listings or a booking flow, like Sandya Silks and Chandra Estates.",
  includes: [
    "Everything in Premium landing page",
    "As many pages as the project needs",
    "Catalogues, listings, filters and search",
    "Booking or enquiry flows",
  ],
  bestFor: "Shops, agencies and service businesses with a lot to show.",
};

/** Included in every project, whatever the package. */
export const everyProject = [
  "A fixed quote before any work starts",
  "Two rounds of revisions",
  "Designed for phones first",
  "HTTPS and security headers as standard",
  "You own the code, design and content",
  "Hand-over notes after launch",
] as const;

/** Extras that are quoted with the project rather than priced up front. */
export const extras = [
  { title: "Extra pages", text: "Add pages to any package." },
  { title: "Integrations", text: "Send enquiries or chatbot leads to email, WhatsApp or a spreadsheet." },
  { title: "Automation", text: "Take repetitive steps, like follow-up messages, off your hands." },
  { title: "Ongoing updates", text: "Content changes and small improvements after launch." },
] as const;

export const allPackages: Package[] = [...packages, customProject];

export function getPackage(slug: string | null | undefined): Package | undefined {
  return allPackages.find((item) => item.slug === slug);
}

/** "$100", or "Custom quote" when prices are hidden or the package has none. */
export function formatPrice(item: Package): string {
  if (!pricing.showPrices || item.from === null) return "Custom quote";
  return `${pricing.symbol}${item.from.toLocaleString("en-US")}`;
}

/** True when a card should show "From" above the price. */
export function hasPrice(item: Package): boolean {
  return pricing.showPrices && item.from !== null;
}
