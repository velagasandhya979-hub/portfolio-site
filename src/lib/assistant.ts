/**
 * The site assistant's "brain": plain keyword matching over this site's own
 * data. No AI, no network, nothing stored. Every answer is built from the
 * same files the pages use (pricing, services, projects), so an answer can
 * never disagree with the page it links to.
 */
import { addOns, comboOffer, comboPrice, formatPrice, plans, pricing, servicePrices, type ServiceSlug } from "@/lib/pricing";
import { projects } from "@/lib/projects";
import { capabilities, faq, processSteps } from "@/lib/services";
import { contactChannels, site } from "@/lib/site";

export type AssistantLink = { label: string; href: string; external?: boolean };
export type AssistantReply = { text: string; links?: AssistantLink[] };

export const suggestions = [
  "What does it cost?",
  "Can I see your work?",
  "How long does it take?",
  "Tell me about chatbots",
  "How do we start?",
] as const;

export const greeting: AssistantReply = {
  text: `Hi! I can answer questions about ${site.firstName}’s services, prices, timelines and how projects work. What would you like to know?`,
};

const startLink: AssistantLink = { label: "Start a project", href: "/contact" };
const pricingLink: AssistantLink = { label: "See pricing", href: "/pricing" };

const faqAnswer = (id: string) => faq.find((item) => item.id === id)?.a ?? "";

const price = (slug: ServiceSlug) => formatPrice(servicePrices[slug]);
const planPrice = (slug: string) => {
  const plan = plans.find((item) => item.slug === slug);
  return plan ? formatPrice(plan.price) : "quoted separately";
};
const leadsAddOn = addOns[0];

/** Lowercase, straight quotes, letters/numbers/spaces only. */
export function normalize(input: string): string {
  return ` ${input
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9$'+ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `;
}

/** Whole-word (or whole-phrase) match; words of 4+ letters also match plurals ("chatbots"). */
function has(text: string, keyword: string): boolean {
  if (keyword.includes(" ") || keyword.length < 4) return text.includes(` ${keyword} `);
  return new RegExp(` ${keyword.replace(/[$+]/g, "\\$&")}[a-z']{0,3} `).test(text);
}

type Topic = "external" | "chatbot" | "advanced" | "website" | "combo" | "maintenance" | "automation" | "leads";

const topicKeywords: Record<Topic, string[]> = {
  external: ["api", "apis", "token", "tokens", "subscription", "subscriptions", "hosting", "domain", "domains", "plugin", "plugins", "hidden", "external"],
  chatbot: ["chatbot", "chat bot", "bot", "assistant"],
  advanced: ["advanced", "whatsapp", "instagram", "custom chatbot", "integration", "integrations"],
  website: ["website", "web site", "landing", "one page", "single page", "multi page", "shop", "store", "ecommerce", "catalogue", "catalog", "booking", "listing", "pages"],
  combo: ["combo", "together", "bundle", "special offer"],
  maintenance: ["maintenance", "maintain", "care", "monthly", "per month", "a month", "retainer", "after launch"],
  automation: ["automation", "automate", "automations", "automating"],
  leads: ["lead", "leads", "lead collection", "faq setup", "data setup"],
};

function topicsIn(text: string): Set<Topic> {
  const found = new Set<Topic>();
  for (const [topic, keywords] of Object.entries(topicKeywords) as [Topic, string[]][]) {
    if (keywords.some((k) => has(text, k))) found.add(topic);
  }
  return found;
}

function pricingReply(text: string): AssistantReply {
  const topics = topicsIn(text);

  if (topics.has("external")) {
    return { text: faqAnswer("external"), links: [pricingLink] };
  }
  if (topics.has("maintenance")) {
    return {
      text: `Every website includes 1 free month of maintenance after completion. After that: Website Maintenance ${planPrice("website-maintenance")}, Basic Chatbot Maintenance ${planPrice("chatbot-maintenance")}, or Care+ ${planPrice("care-plus")} (a chatbot is on one plan at a time). Plans cover small ongoing work, not unlimited development.`,
      links: [{ label: "Maintenance plans", href: "/pricing#maintenance" }, startLink],
    };
  }
  if (topics.has("combo") || (topics.has("chatbot") && topics.has("website"))) {
    return {
      text: `${comboOffer.label}: ${comboOffer.title} for ${comboPrice.toLowerCase()}, with 4 website revisions and 4 chatbot revisions. AI subscriptions, API and token usage, platform costs, paid plugins, hosting and domains are separate.`,
      links: [{ label: "Ask about the combo", href: `/contact?package=${comboOffer.slug}#brief` }, pricingLink],
    };
  }
  if (topics.has("leads")) {
    return {
      text: `${leadsAddOn.name} is an add-on at ${formatPrice(leadsAddOn.price)}. ${leadsAddOn.text}`,
      links: [pricingLink, startLink],
    };
  }
  if (topics.has("advanced")) {
    return {
      text: `Advanced AI chatbots are custom-priced, typically ${price("advanced-chatbot")} (${pricing.currency}), depending on the integrations and features you need. AI subscriptions, API and token costs are separate.`,
      links: [{ label: "Ask about an advanced chatbot", href: "/contact?package=advanced-chatbot#brief" }, pricingLink],
    };
  }
  if (topics.has("chatbot")) {
    return {
      text: `Basic AI chatbots are ${price("basic-chatbot")} (${pricing.currency}), depending on the setup. Advanced chatbots, for example on WhatsApp or Instagram, are custom-priced, typically ${price("advanced-chatbot")}. AI subscriptions, API and token costs are paid separately.`,
      links: [{ label: "Get a chatbot", href: "/contact?package=basic-chatbot#brief" }, pricingLink],
    };
  }
  if (topics.has("automation")) {
    return {
      text: "Automation is quoted per project: there are no fixed packages. Tell me what you’d like to automate and you’ll get an honest view of what’s possible, with a scope and a quote.",
      links: [{ label: "Ask about automation", href: "/contact?package=automation#brief" }],
    };
  }
  if (topics.has("website")) {
    return {
      text: `AI website development is ${price("website")} (${pricing.currency}), depending on complexity, pages, features and design. It includes 3 revision rounds and 1 free month of maintenance after completion.`,
      links: [{ label: "Get a quote", href: "/contact?package=website#brief" }, pricingLink],
    };
  }

  return {
    text: `In ${pricing.currency}: websites ${price("website")} · basic AI chatbots ${price("basic-chatbot")} · advanced chatbots custom, typically ${price("advanced-chatbot")} · automation quoted per project · website + chatbot combo: ${comboPrice.toLowerCase()}. You get a written quote before any work starts.`,
    links: [pricingLink, startLink],
  };
}

function workReply(): AssistantReply {
  const lines = projects.map((p) => `${p.name}: ${p.line.replace(/\.$/, "")} (${p.kind.toLowerCase()})`);
  return {
    text: `Two recent projects, both live: ${lines.join("; ")}.`,
    links: [
      ...projects.map((p) => ({ label: p.name, href: `/work/${p.slug}` })),
      { label: "All work", href: "/work" },
    ],
  };
}

function contactReply(): AssistantReply {
  const channels = contactChannels().filter((c) => c.id === "email" || c.id === "whatsapp");
  return {
    text:
      channels.length > 0
        ? `You can send a project brief from the contact page (it takes about two minutes), or message ${site.firstName} directly.`
        : "The contact page has a short brief form. It takes about two minutes.",
    links: [startLink, ...channels.map((c) => ({ label: c.label, href: c.href, external: true }))],
  };
}

type Intent = {
  id: string;
  keywords: string[];
  reply: (text: string) => AssistantReply;
};

/** Order matters only for ties: more specific topics come first. */
const intents: Intent[] = [
  {
    id: "pricing",
    keywords: ["price", "pricing", "cost", "how much", "budget", "rate", "charge", "fee", "fees", "quote", "expensive", "cheap", "afford", "dollar", "dollars", "usd", "package", "plan", "plans"],
    reply: pricingReply,
  },
  {
    id: "combo",
    keywords: ["combo", "special offer", "bundle", "website and chatbot", "website and a chatbot"],
    reply: () => pricingReply(normalize("combo")),
  },
  {
    id: "maintenance",
    keywords: ["maintenance", "maintain", "care+", "care plus", "after launch", "updates", "monthly", "retainer", "look after"],
    reply: () => ({ text: faqAnswer("maintenance"), links: [{ label: "Maintenance plans", href: "/pricing#maintenance" }] }),
  },
  {
    id: "chatbot",
    keywords: ["chatbot", "chat bot", "bot", "assistant", "botpress", "artificial intelligence", "faq bot", "whatsapp bot", "instagram bot"],
    reply: () => ({
      text: `${site.firstName} builds basic AI chatbots for websites (${price("basic-chatbot")}) and custom advanced chatbots that can work on WhatsApp, Instagram or with your business systems (typically ${price("advanced-chatbot")}). They answer from the information you provide and point people to you when they can’t help. (I’m a simpler, rule-based helper that only knows this site.)`,
      links: [
        { label: "See the Chandra Estates demo", href: "/work/chandra-estates" },
        { label: "Chatbot details", href: "/services#basic-chatbot" },
      ],
    }),
  },
  {
    id: "automation",
    keywords: ["automation", "automate", "automations", "automating", "repetitive", "workflow automation"],
    reply: () => pricingReply(normalize("automation")),
  },
  {
    id: "website",
    keywords: ["website", "web site", "landing", "landing page", "one page", "single page", "multi page", "pages", "ecommerce", "e commerce", "shop", "store", "catalogue", "catalog", "booking", "listings", "redesign"],
    reply: () => ({
      text: `AI website development covers anything from one focused landing page to a multi-page site with catalogues, listings or booking: ${price("website")}, depending on complexity, pages, features and design. Sandya Silks (an online saree boutique) is one example.`,
      links: [
        { label: "Website details", href: "/services#website" },
        { label: "Get a quote", href: "/contact?package=website#brief" },
      ],
    }),
  },
  {
    id: "external",
    keywords: ["subscription", "subscriptions", "api", "apis", "token", "tokens", "hosting", "host", "domain", "domains", "plugin", "plugins", "extra cost", "hidden", "external"],
    reply: () => ({ text: faqAnswer("external"), links: [pricingLink] }),
  },
  {
    id: "time",
    keywords: ["how long", "timeline", "time", "deadline", "days", "weeks", "fast", "quick", "quickly", "urgent", "asap", "when", "turnaround"],
    reply: () => ({ text: faqAnswer("time"), links: [startLink] }),
  },
  {
    id: "work",
    keywords: ["your work", "see your work", "portfolio", "example", "examples", "projects", "case study", "case studies", "sandya", "silks", "chandra", "estates", "previous work", "past work", "samples", "show me"],
    reply: workReply,
  },
  {
    id: "process",
    keywords: ["process", "steps", "how does it work", "how do you work", "how it works", "workflow", "start", "begin", "get started", "next step"],
    reply: () => ({
      text: `Seven stages: ${processSteps.map((s) => s.title).join(", ")}. The plan comes with an estimated cost and delivery time, and nothing is built until you agree to it. It starts with a short brief on the contact page.`,
      links: [startLink, { label: "How We Work", href: "/#how-we-work" }],
    }),
  },
  {
    id: "contact",
    keywords: ["contact", "email", "mail", "whatsapp", "phone", "call", "hire", "talk", "reach", "message", "speak", "meeting"],
    reply: contactReply,
  },
  {
    id: "international",
    keywords: ["international", "abroad", "country", "countries", "usa", "uk", "europe", "canada", "australia", "dubai", "remote", "remotely", "timezone", "time zone", "overseas", "outside", "worldwide"],
    reply: () => ({ text: faqAnswer("international"), links: [startLink] }),
  },
  {
    id: "payment",
    keywords: ["payment", "pay", "paypal", "stripe", "upi", "invoice", "deposit", "advance", "currency", "refund", "wise", "bank"],
    reply: () => ({
      text: `Prices are quoted in ${pricing.currency}. The payment schedule is agreed in writing with your quote before any work starts, for example 50% in advance and 50% before handover.`,
      links: [startLink, { label: "Refund & Cancellation", href: "/refund-policy" }],
    }),
  },
  {
    id: "revisions",
    keywords: ["revision", "revisions", "change", "changes", "edit", "edits", "don't like", "dont like", "not happy", "redo", "feedback"],
    reply: () => ({ text: faqAnswer("revisions") }),
  },
  {
    id: "ownership",
    keywords: ["own", "ownership", "code", "source", "transfer"],
    reply: () => ({ text: faqAnswer("ownership") }),
  },
  {
    id: "provide",
    keywords: ["provide", "need from me", "content", "logo", "photos", "pictures", "images", "copy", "materials", "prepare"],
    reply: () => ({ text: faqAnswer("provide"), links: [startLink] }),
  },
  {
    id: "tech",
    keywords: ["tech", "stack", "technology", "technologies", "framework", "react", "next", "nextjs", "tailwind", "typescript", "wordpress", "shopify", "wix", "webflow", "framer", "python", "fastapi", "supabase", "database"],
    reply: () => ({
      text: `Recent projects use ${capabilities.map((group) => group.items.slice(0, 4).join(", ")).join("; ")}. If your project needs a particular platform, mention it in your brief.`,
      links: [{ label: "About", href: "/about" }],
    }),
  },
  {
    id: "promises",
    keywords: ["seo", "google", "ranking", "rank", "search engine", "traffic", "sales", "guarantee", "guaranteed", "results", "roi"],
    reply: () => ({ text: faqAnswer("promises") }),
  },
  {
    id: "who",
    keywords: ["who are you", "who is", "about you", "yourself", "abhiram", "experience", "background", "freelancer", "team", "agency", "pixel studios", "pixel studio", "your studio", "founder", "who runs", "who built", "who made"],
    reply: () => ({
      text: `${site.name} is the one-person studio of ${site.founder}. ${site.firstName} designs and builds websites, AI chatbots and automations for small businesses, and handles every project personally, from the first conversation to launch day.`,
      links: [{ label: "About", href: "/about" }],
    }),
  },
  {
    id: "greeting",
    keywords: ["hi", "hello", "hey", "hola", "namaste", "good morning", "good afternoon", "good evening", "yo"],
    reply: () => greeting,
  },
  {
    id: "thanks",
    keywords: ["thanks", "thank you", "thx", "ty", "great", "cool", "awesome", "perfect", "ok", "okay", "nice", "bye"],
    reply: () => ({
      text: "You’re welcome! Whenever you’re ready, the contact page takes about two minutes.",
      links: [startLink],
    }),
  },
];

const fallback: AssistantReply = {
  text: `Sorry, I can only answer questions about this site: services, prices, timelines and how projects work. For anything else, send a message and ${site.firstName} will reply personally.`,
  links: [startLink],
};

/** Picks the best-matching intent. Phrases count double; ties go to the earlier intent. */
export function answer(input: string): AssistantReply {
  const text = normalize(input);
  if (text.trim().length === 0) return fallback;

  let best: Intent | null = null;
  let bestScore = 0;
  for (const intent of intents) {
    let score = 0;
    for (const keyword of intent.keywords) {
      if (has(text, keyword)) score += keyword.includes(" ") ? 2 : 1;
    }
    if (score > bestScore) {
      best = intent;
      bestScore = score;
    }
  }

  // A price question about one service is still a price question.
  if (best && best.id !== "pricing" && intents[0].keywords.some((k) => has(text, k))) {
    return pricingReply(text);
  }

  return best ? best.reply(text) : fallback;
}
