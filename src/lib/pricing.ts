/**
 * ---------------------------------------------------------------------
 * PRICING — every price on the site comes from this file.
 * ---------------------------------------------------------------------
 * Prices are in US dollars. Change a number here and the pricing and
 * services pages, the contact form, the FAQ and the site assistant all
 * update together. (The home page never shows prices.)
 *
 * Only list what you deliver: every line below is a promise to a client.
 */
export const pricing = {
  currency: "USD",
  promise:
    "Prices are starting prices, in US dollars. The final price depends on your requirements, and you get a written quote before any work starts.",
} as const;

/**
 * How a price is stored. A price with a top end (a range) is only ever shown as
 * where it starts: "Starting from $180". A fixed monthly fee and a quote are
 * shown as they are.
 */
export type Price =
  | { type: "range"; min: number; max: number } // shown "from $180"
  | { type: "custom"; min: number; max: number } // custom pricing, shown "from $150"
  | { type: "monthly"; min: number; max?: number } // "from $15/month" (a range) or "$35/month" (fixed)
  | { type: "quote" }; // Quoted per project

const usd = (amount: number) => `$${amount.toLocaleString("en-US")}`;

/** True when the price is shown as "starting from": a range, not a fixed fee or a quote. */
export function startsAt(price: Price): boolean {
  return price.type === "range" || price.type === "custom" || (price.type === "monthly" && price.max !== undefined);
}

/** The amount alone: where the price starts ("$180"), or a fixed fee ("$35"). */
export function formatAmount(price: Exclude<Price, { type: "quote" }>): string {
  return usd(price.min);
}

/** For use in a sentence: "from $180", "from $15/month", "$35/month" or "Quoted per project". */
export function formatPrice(price: Price): string {
  if (price.type === "quote") return "Quoted per project";
  const amount = price.type === "monthly" ? `${formatAmount(price)}/month` : formatAmount(price);
  return startsAt(price) ? `from ${amount}` : amount;
}

/** The price of each service. Descriptions live in src/lib/services.ts. */
export const servicePrices = {
  website: { type: "range", min: 180, max: 900 },
  "basic-chatbot": { type: "range", min: 89, max: 150 },
  "advanced-chatbot": { type: "custom", min: 150, max: 250 },
  automation: { type: "quote" },
} as const satisfies Record<string, Price>;

export type ServiceSlug = keyof typeof servicePrices;

/** One extra round of 3 revisions (the price is for the whole round, and starts from the lowest value). */
export const revisionRound: Price = { type: "range", min: 10, max: 20 };

/**
 * The combo offer. Its label must stay truthful: no end date, old price or
 * discount is shown, because none has been set.
 */
export const comboOffer = {
  slug: "combo",
  label: "Limited-Time Special Offer",
  title: "Website + AI Chatbot",
  /** Added to the agreed website price. */
  extra: 50,
  summary: "Your website and an AI chatbot, planned and built together as one project.",
  includes: ["Website development", "AI chatbot", "4 website revisions", "4 chatbot revisions"],
  excludes: [
    "Subscription plans",
    "AI subscriptions",
    "API usage",
    "Chat/token costs",
    "WhatsApp/Instagram platform costs",
    "Paid plugins",
    "Hosting",
    "Domains",
    "Third-party subscriptions",
  ],
} as const;

/** "Website price + $50" */
// Non-breaking space: a wrapped line reads "Website price / + $50", never "+ / $50".
export const comboPrice = `Website price +\u00a0${usd(comboOffer.extra)}`;

/** Everything a "Get started" link can pre-select in the contact form. */
export type OfferSlug = ServiceSlug | typeof comboOffer.slug;

export type Plan = {
  slug: string;
  name: string;
  /** What the plan is for. */
  for: string;
  price: Price;
  /** Possible coverage: a list of what the plan can cover, never "unlimited". */
  coverage: string[];
  notes: string[];
};

export const plans: Plan[] = [
  {
    slug: "website-maintenance",
    name: "Website Maintenance",
    for: "websites",
    price: { type: "monthly", min: 15, max: 30 },
    coverage: ["Minor updates", "Content updates", "Basic fixes", "Maintenance checks", "Small adjustments"],
    notes: [
      "Not unlimited development: new pages, major features and redesigns are charged separately.",
      "The first month after your website is completed is free.",
    ],
  },
  {
    slug: "chatbot-maintenance",
    name: "Basic Chatbot Maintenance",
    for: "AI chatbots",
    price: { type: "monthly", min: 15, max: 25 },
    coverage: [
      "Chatbot maintenance",
      "Data maintenance",
      "Business information updates",
      "Maintaining configured chatbot data",
      "Basic monitoring",
      "Maintaining supported integrations",
    ],
    notes: [
      "No unlimited development: new features and major integrations need a separate quote.",
      `Additional revision rounds, where applicable: ${formatPrice(revisionRound)} per round of 3 revisions.`,
    ],
  },
  {
    slug: "care-plus",
    name: "Care+ Maintenance",
    for: "AI chatbots",
    price: { type: "monthly", min: 35 },
    coverage: [
      "Chatbot maintenance",
      "Integration maintenance",
      "Data maintenance",
      "Basic monitoring",
      "Configuration updates",
      "Maintaining supported workflows",
      "General ongoing service care",
    ],
    notes: ["Major new features and integrations are separate."],
  },
];

/** Shown with the chatbot plans, so the two are never read as overlapping. */
export const chatbotPlanNote =
  "Basic Chatbot Maintenance and Care+ are two separate plans: a chatbot is covered by one of them at a time, never both. Which plan fits depends on your chatbot’s setup, and I confirm it in your quote.";

export const addOns: { name: string; price: Price; text: string }[] = [
  {
    name: "Lead Collection + Custom FAQ/Data Setup",
    price: { type: "range", min: 80, max: 120 },
    text: "The final price depends on your requirements and complexity. It isn’t included in any service automatically.",
  },
  {
    name: "Additional revision round",
    price: revisionRound,
    text: "Covers a whole round of 3 more revisions, not each revision. For websites, it’s available once the site is about 80–90% complete.",
  },
  {
    name: "Additional pages",
    price: { type: "quote" },
    text: "New pages outside the original scope are quoted separately, according to their complexity.",
  },
];

/** Paid separately from development fees, unless a quote expressly includes them. */
export const externalCosts = [
  "AI subscriptions",
  "API costs and token usage",
  "Paid plugins",
  "WhatsApp and Instagram platform costs",
  "Hosting",
  "Domains",
  "Third-party subscriptions",
  "Other external service charges",
] as const;
