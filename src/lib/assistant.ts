/**
 * The site assistant's "brain": plain keyword matching over this site's own
 * data. No AI, no network, nothing stored. Every answer is built from the
 * same files the pages use (pricing, services, projects), so an answer can
 * never disagree with the page it links to.
 */
import { formatPrice, getPackage, packages, pricing, type PackageSlug } from "@/lib/pricing";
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

const price = (slug: PackageSlug) => {
  const item = getPackage(slug);
  return item ? formatPrice(item) : "";
};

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

type Topic = "chatbot" | "landing" | "website";

function topicsIn(text: string): Set<Topic> {
  const found = new Set<Topic>();
  if (["chatbot", "chat bot", "bot", "ai", "assistant"].some((k) => has(text, k))) found.add("chatbot");
  if (["landing", "one page", "single page", "one pager"].some((k) => has(text, k))) found.add("landing");
  if (["website", "multi page", "shop", "store", "ecommerce", "catalogue", "catalog", "booking", "listing"].some((k) => has(text, k)))
    found.add("website");
  return found;
}

function pricingReply(text: string): AssistantReply {
  if (!pricing.showPrices) {
    return {
      text: "Every project is quoted individually, and you get a fixed quote in writing before any work starts.",
      links: [startLink],
    };
  }

  const topics = topicsIn(text);
  if (topics.has("chatbot") && !topics.has("landing") && !topics.has("website")) {
    return {
      text: `AI chatbots start at ${price("ai-chatbot")} (${pricing.currency}). A premium landing page with a chatbot built in starts at ${price("landing-chatbot")}. You get a fixed quote before any work starts.`,
      links: [{ label: "Get a chatbot", href: "/contact?package=ai-chatbot#brief" }, pricingLink],
    };
  }
  if (topics.has("landing") && !topics.has("website")) {
    return {
      text: `A landing page starts at ${price("landing-page")} and a premium landing page at ${price("premium-landing-page")} (${pricing.currency}). With an AI chatbot built in, it starts at ${price("landing-chatbot")}.`,
      links: [pricingLink, startLink],
    };
  }
  if (topics.has("website")) {
    return {
      text: `Multi-page websites are quoted individually, because the price depends on the pages and features you need. For comparison, a single landing page starts at ${price("landing-page")}.`,
      links: [{ label: "Get a quote", href: "/contact?package=website#brief" }, pricingLink],
    };
  }

  const list = packages.map((item) => `${item.name}: from ${formatPrice(item)}`).join(" · ");
  return {
    text: `Starting prices in ${pricing.currency}: ${list}. Multi-page websites are quoted individually. Whatever you choose, you get a fixed quote before any work starts.`,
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
    id: "chatbot",
    keywords: ["chatbot", "chat bot", "bot", "ai", "assistant", "botpress", "artificial intelligence", "faq bot"],
    reply: () => ({
      text: `${site.firstName} sets up AI chatbots for business websites. They answer questions from your own FAQs, services and policies, ask visitors for their contact details, and point people to you when they can’t help. ${
        pricing.showPrices ? `They start at ${price("ai-chatbot")}. ` : ""
      }(I’m a simpler, rule-based helper that only knows this site.)`,
      links: [
        { label: "See one on Chandra Estates", href: "/work/chandra-estates" },
        { label: "Chatbot details", href: "/services#chatbots" },
      ],
    }),
  },
  {
    id: "landing",
    keywords: ["landing", "landing page", "one page", "single page", "one pager"],
    reply: () => ({
      text: `A landing page is one focused page that explains your business or offer and makes it easy to get in touch. It’s designed from scratch, works on every screen size, and launches on your domain.${
        pricing.showPrices ? ` From ${price("landing-page")}.` : ""
      }`,
      links: [{ label: "Landing page details", href: "/services#landing-pages" }, pricingLink],
    }),
  },
  {
    id: "website",
    keywords: ["website", "web site", "multi page", "pages", "ecommerce", "e commerce", "shop", "store", "catalogue", "catalog", "booking", "listings", "redesign"],
    reply: () => ({
      text: "Multi-page websites are for businesses with more to show: products, properties, services or bookings. They’re quoted individually. Sandya Silks (an online saree boutique) and Chandra Estates (real estate listings) are two examples.",
      links: [
        { label: "Website details", href: "/services#websites" },
        { label: "Get a quote", href: "/contact?package=website#brief" },
      ],
    }),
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
      text: `Five steps: ${processSteps.map((s) => s.title).join(", ")}. Nothing starts until you’ve agreed to a fixed quote. The first step is a short brief on the contact page.`,
      links: [startLink, { label: "How it works", href: "/services" }],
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
      text: `Prices are quoted in ${pricing.currency}. How and when you pay is agreed in writing with your quote, before any work starts.`,
      links: [startLink],
    }),
  },
  {
    id: "revisions",
    keywords: ["revision", "revisions", "change", "changes", "edit", "edits", "don't like", "dont like", "not happy", "redo", "feedback"],
    reply: () => ({ text: faqAnswer("revisions") }),
  },
  {
    id: "ownership",
    keywords: ["own", "ownership", "code", "hosting", "host", "domain", "source", "transfer"],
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
      text: `${site.name} is the one-person studio of ${site.founder}. ${site.firstName} designs and builds websites, landing pages and AI chatbots for small businesses, and handles every project personally, from the first sketch to launch day.`,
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
