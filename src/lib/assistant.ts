/**
 * The site assistant's "brain": no AI and no network. It matches what the
 * visitor typed against topics built from this site's own data (prices,
 * services, projects, contact details), so an answer can never disagree with
 * the page it links to.
 *
 * Matching: the text is lowercased and common shorthand is expanded ("ur" →
 * "your", "ph no" → "phone number"). Each topic then scores its keywords:
 * whole words count once, and plurals and small typos ("contcat", "pricng")
 * still count; phrases count three times. The best score wins; ties go to the
 * topic listed first. Anything unmatched gets the direct contact details, so
 * a visitor is never left at a dead end.
 */
import { comboOffer, comboPrice, formatPrice, plans, pricing, servicePrices, type ServiceSlug } from "@/lib/pricing";
import { projects } from "@/lib/projects";
import { capabilities, faq, processSteps, services } from "@/lib/services";
import { briefTargets, contactChannels, site } from "@/lib/site";

export type AssistantLink = { label: string; href: string; external?: boolean };
export type AssistantReply = {
  /** Paragraphs are separated by a blank line. */
  text: string;
  links?: AssistantLink[];
  /** Follow-up questions worth offering after this reply. */
  next?: string[];
};

export const suggestions = [
  "How can I contact you?",
  "What does it cost?",
  "What services do you offer?",
  "Can I see your work?",
  "How long does a project take?",
] as const;

export const greeting: AssistantReply = {
  text: `Hi! Ask me anything about ${site.name}: services, prices, timelines, past work, or how to get in touch. Or tell me about your business and I’ll suggest what fits.`,
};

const startLink: AssistantLink = { label: "Start a project", href: "/contact" };
const pricingLink: AssistantLink = { label: "See pricing", href: "/pricing" };

const faqAnswer = (id: string) => faq.find((item) => item.id === id)?.a ?? "";
const price = (slug: ServiceSlug) => formatPrice(servicePrices[slug]);
const planPrice = (slug: string) => {
  const plan = plans.find((item) => item.slug === slug);
  return plan ? formatPrice(plan.price) : "quoted separately";
};
const service = (slug: ServiceSlug) => services.find((item) => item.slug === slug);

/** Email and WhatsApp as buttons, from the same validated details as the contact page. */
function contactLinks(): AssistantLink[] {
  return contactChannels()
    .filter((channel) => channel.id === "email" || channel.id === "whatsapp")
    .map((channel) => ({ label: channel.label, href: channel.href, external: true }));
}

/** "email x or WhatsApp y", or null when no contact detail is set. */
function contactWays(): string | null {
  const { email, whatsappDisplay } = briefTargets();
  const ways = [email ? `email ${email}` : null, whatsappDisplay ? `WhatsApp ${whatsappDisplay}` : null];
  const set = ways.filter((way): way is string => way !== null);
  return set.length ? set.join(" or ") : null;
}

function contactReply(): AssistantReply {
  const ways = contactWays();
  return {
    text: ways
      ? `You can ${ways}. Or send a short project brief from the contact page: it takes about two minutes and opens in your own email or WhatsApp.`
      : "Send a short project brief from the contact page: it takes about two minutes.",
    links: [...contactLinks(), startLink],
  };
}

function overviewReply(): AssistantReply {
  return {
    text: `Starting prices in ${pricing.currency}: websites ${price("website")} · basic AI chatbots ${price("basic-chatbot")} · advanced chatbots custom, ${price("advanced-chatbot")} · lead collection + data setup ${price("lead-setup")} · automation quoted per project · website + chatbot combo: ${comboPrice.toLowerCase()}. You get a written quote before any work starts.`,
    links: [pricingLink, startLink],
  };
}

function websiteReply(): AssistantReply {
  return {
    text: `AI website development starts ${price("website")} (${pricing.currency}): anything from one focused landing page to a multi-page site with catalogues, listings or booking. It depends on the pages, features and design, and includes 3 revisions and 1 free month of maintenance.`,
    links: [
      { label: "Get a website", href: "/contact?package=website#brief" },
      { label: "See Sandya Silks", href: "/work/sandya-silks" },
    ],
  };
}

function chatbotReply(): AssistantReply {
  return {
    text: `Basic AI chatbots start ${price("basic-chatbot")} (${pricing.currency}): it answers questions on your website from your own business information, and points people to you when it can’t help. Advanced chatbots (WhatsApp, Instagram or connected to your systems) are custom-priced, starting ${price("advanced-chatbot")}. AI usage costs are paid separately.`,
    links: [
      { label: "Get a chatbot", href: "/contact?package=basic-chatbot#brief" },
      { label: "See the Chandra Estates demo", href: "/work/chandra-estates" },
    ],
  };
}

function advancedReply(): AssistantReply {
  return {
    text: `Advanced AI chatbots are custom-priced, starting ${price("advanced-chatbot")} (${pricing.currency}). They can work on WhatsApp, Instagram or your website, collect leads, follow your business workflows and connect to other systems, depending on what we agree. AI subscriptions, API and token costs are separate.`,
    links: [{ label: "Ask about an advanced chatbot", href: "/contact?package=advanced-chatbot#brief" }, pricingLink],
  };
}

function leadsReply(): AssistantReply {
  const lead = service("lead-setup");
  return {
    text: `${lead?.name ?? "Lead collection + data setup"} starts ${price("lead-setup")} (${pricing.currency}). ${lead?.description ?? ""} The final price depends on your requirements and complexity.`,
    links: [{ label: "Ask about it", href: "/contact?package=lead-setup#brief" }, { label: "Service details", href: "/services#lead-setup" }],
  };
}

function automationReply(): AssistantReply {
  return {
    text: "Automation is quoted per project: there are no fixed packages. Tell me what you’d like to automate and you’ll get an honest view of what’s possible, with a scope and a quote.",
    links: [{ label: "Ask about automation", href: "/contact?package=automation#brief" }],
  };
}

function comboReply(): AssistantReply {
  return {
    text: `${comboOffer.label}: ${comboOffer.title} for ${comboPrice.toLowerCase()}, with 4 website revisions and 4 chatbot revisions. AI subscriptions, API and token usage, platform costs, paid plugins, hosting and domains are separate.`,
    links: [{ label: "Ask about the combo", href: `/contact?package=${comboOffer.slug}#brief` }, pricingLink],
  };
}

function maintenanceReply(): AssistantReply {
  return {
    text: `Every website includes 1 free month of maintenance after completion. After that, plans are optional: Website Maintenance ${planPrice("website-maintenance")}, Basic Chatbot Maintenance ${planPrice("chatbot-maintenance")}, or Care+ ${planPrice("care-plus")} (a chatbot is on one plan at a time). Plans cover small ongoing work, not unlimited development.`,
    links: [{ label: "Maintenance plans", href: "/pricing#maintenance" }, startLink],
  };
}

function workReply(): AssistantReply {
  const lines = projects.map((p) => `${p.name}: ${p.line.replace(/\.$/, "")} (${p.kind.toLowerCase()})`);
  return {
    text: `${projects.length} projects, all live: ${lines.join("; ")}.`,
    links: [...projects.map((p) => ({ label: p.name, href: `/work/${p.slug}` })), { label: "All work", href: "/work" }],
  };
}

type Topic = {
  id: string;
  keywords: string[];
  reply: () => AssistantReply;
};

/**
 * On a tie the earlier topic wins, so the order matters: contact first, then
 * what a question is about (revisions, time, payment...), then the subject it
 * is asked about (website, chatbot...). "How long for a website?" is a
 * timeline question. Price questions are routed separately (see answer()).
 */
const topics: Topic[] = [
  {
    id: "contact",
    keywords: ["contact", "contact you", "contact number", "reach", "reach you", "get in touch", "in touch", "send you", "my requirements", "email", "email address", "whatsapp", "whatsapp number", "whatsapp you", "on whatsapp", "phone", "phone number", "mobile", "mobile number", "number", "call", "call you", "talk", "talk to you", "speak", "message", "message you", "dm", "connect", "hire", "hire you", "how do i reach", "how can i reach", "your instagram", "instagram handle", "instagram page", "linkedin", "socials", "social media"],
    reply: contactReply,
  },
  {
    id: "bot",
    keywords: ["are you a bot", "are you ai", "are you an ai", "are you human", "are you real", "real person", "a human", "chatgpt", "who am i talking to", "who am i speaking to", "is this ai", "is this a bot", "robot"],
    reply: () => ({
      text: `I’m a simple helper that answers from this site’s own pages: not an AI and not a person, and nothing you type is sent anywhere unless you choose to message. For anything I can’t answer, contact ${site.name} directly${contactWays() ? `: ${contactWays()}` : " from the contact page"}.`,
      links: [...contactLinks(), startLink],
    }),
  },
  {
    id: "refund",
    keywords: ["refund", "refunds", "money back", "cancel", "cancellation", "cancelling", "change my mind", "stop the project"],
    reply: () => ({
      text: "You can cancel a project at any time by saying so in writing. You pay for the work completed and any expenses you approved; the rest, including any unused part of an advance, is refunded.",
      links: [{ label: "Refund & Cancellation", href: "/refund-policy" }, { label: "Terms", href: "/terms" }],
    }),
  },
  {
    id: "revisions",
    keywords: ["revision", "revisions", "change", "changes", "edit", "edits", "don't like", "dont like", "not happy", "redo", "feedback", "modify", "modifications"],
    reply: () => ({ text: faqAnswer("revisions") }),
  },
  {
    id: "time",
    keywords: ["how long", "how many days", "how many weeks", "how many months", "how much time", "when could", "when will", "be ready", "ready by", "finish by", "timeline", "time", "deadline", "days", "weeks", "fast", "quick", "quickly", "urgent", "asap", "when can", "turnaround", "delivery time", "how soon"],
    reply: () => ({ text: faqAnswer("time"), links: [startLink] }),
  },
  {
    id: "availability",
    keywords: ["available", "availability", "taking projects", "new projects", "new clients", "free now", "busy", "booked", "capacity"],
    reply: () => ({
      text: site.available
        ? `Yes: ${site.name} is taking new projects. Send a short brief and you’ll get a reply with questions or a written quote.`
        : `${site.name} is fully booked right now, but you can still send a brief for a later start.`,
      links: [startLink],
    }),
  },
  {
    id: "external",
    keywords: ["subscription", "subscriptions", "api", "apis", "token", "tokens", "hosting", "host", "domain", "domains", "plugin", "plugins", "extra cost", "extra costs", "hidden", "hidden costs", "external"],
    reply: () => ({ text: faqAnswer("external"), links: [pricingLink] }),
  },
  {
    id: "payment",
    keywords: ["payment", "payments", "pay", "pay after", "paypal", "stripe", "upi", "invoice", "deposit", "advance", "installment", "instalment", "currency", "card", "wise", "bank", "bank transfer"],
    reply: () => ({
      text: `Prices are in ${pricing.currency}. The payment schedule is agreed in writing with your quote before any work starts, usually 50% in advance and 50% before handover. If a project is cancelled, the unused part of an advance is refunded.`,
      links: [startLink, { label: "Refund & Cancellation", href: "/refund-policy" }],
    }),
  },
  {
    id: "maintenance",
    keywords: ["maintenance", "maintain", "maintaining", "care+", "care plus", "after launch", "updates", "update my site", "monthly", "per month", "every month", "every week", "update my", "after the website", "after the site", "is finished", "goes live", "each month", "a month", "retainer", "look after", "support after", "ongoing support"],
    reply: maintenanceReply,
  },
  {
    id: "discount",
    keywords: ["discount", "too expensive", "too high", "too much", "so expensive", "lower the price", "reduce the price", "discounts", "coupon", "cheaper", "negotiate", "lower price", "best price", "student discount", "deal"],
    reply: () => ({
      text: `The prices shown are starting prices: the final price depends on what you need, and you get a written quote before any work starts. The current special offer is the ${comboOffer.title} combo: ${comboPrice.toLowerCase()}.`,
      links: [pricingLink, startLink],
    }),
  },
  {
    id: "process",
    keywords: ["process", "steps", "how does it work", "how do you work", "how it works", "workflow", "start", "begin", "get started", "next step", "next steps", "procedure", "what happens"],
    reply: () => ({
      text: `Seven stages: ${processSteps.map((s) => s.title).join(", ")}. The plan comes with an estimated cost and delivery time, and nothing is built until you agree to it. It starts with a short brief on the contact page.`,
      links: [startLink, { label: "How We Work", href: "/#how-we-work" }],
    }),
  },
  {
    id: "ownership",
    keywords: ["own", "ownership", "source code", "the code", "transfer", "rights", "copyright"],
    reply: () => ({ text: faqAnswer("ownership") }),
  },
  {
    id: "provide",
    keywords: ["need from me", "what do i need", "what do you need", "what should i send", "what should i provide", "what to provide", "my logo", "my photos", "my content", "materials", "prepare"],
    reply: () => ({ text: faqAnswer("provide"), links: [startLink] }),
  },
  {
    id: "international",
    keywords: ["international", "us client", "uk client", "work with clients", "foreign client", "communicate", "communication", "video call", "zoom call", "on zoom", "google meet", "have a call", "a meeting", "united states", "america", "india", "abroad", "country", "countries", "other countries", "usa", "uk", "europe", "canada", "australia", "dubai", "remote", "remotely", "timezone", "time zone", "overseas", "worldwide", "where are you", "where are you based", "location", "located", "based"],
    reply: () => ({ text: faqAnswer("international"), links: [startLink] }),
  },
  {
    id: "privacy",
    keywords: ["privacy", "who can see", "what i type", "my messages", "is this private", "is this chat", "private", "personal data", "my data", "cookies", "cookie", "tracking", "analytics", "gdpr"],
    reply: () => ({
      text: "This site sets no cookies and runs no analytics. The only thing it saves in your browser is your light or dark theme choice. The project brief opens in your own email or WhatsApp, and this helper runs entirely in your browser.",
      links: [{ label: "Privacy Policy", href: "/privacy" }],
    }),
  },
  {
    id: "legal",
    keywords: ["terms", "conditions", "terms and conditions", "contract", "agreement", "policy", "policies", "legal"],
    reply: () => ({
      text: "The general terms, the privacy policy and the refund and cancellation policy are below. Your written quote or project agreement sets out the details of each project.",
      links: site.legal.map((item) => ({ label: item.label, href: item.href })),
    }),
  },
  {
    id: "leads",
    keywords: ["lead", "leads", "phone numbers", "collect phone", "collect email", "collect customer", "save customer", "lead collection", "collect leads", "collect enquiries", "enquiries", "inquiries", "data setup", "faq", "faq setup", "custom faq", "business faq", "knowledge base", "business information"],
    reply: leadsReply,
  },
  {
    id: "combo",
    keywords: ["combo", "special offer", "bundle", "website and chatbot", "website and a chatbot", "website with chatbot", "website with a chatbot", "website + chatbot", "both together"],
    reply: comboReply,
  },
  {
    id: "advanced",
    keywords: ["advanced", "advanced chatbot", "whatsapp", "whatsapp bot", "whatsapp chatbot", "instagram", "instagram bot", "instagram chatbot", "integration", "integrations", "crm", "multi platform", "custom chatbot"],
    reply: advancedReply,
  },
  {
    id: "chatbot",
    keywords: ["chatbot", "bot", "same question", "keep asking", "repeated question", "repetitive question", "bots", "ai assistant", "ai chat", "botpress", "artificial intelligence", "faq bot", "answer questions", "answers questions", "customer support"],
    reply: chatbotReply,
  },
  {
    id: "automation",
    keywords: ["automation", "automate", "automations", "automating", "repetitive", "workflow automation", "zapier", "save time"],
    reply: automationReply,
  },
  {
    id: "website",
    keywords: ["website", "site", "old website", "old site", "new website", "redo my", "landing", "landing page", "one page", "single page", "multi page", "ecommerce", "e commerce", "online store", "shop", "store", "catalogue", "catalog", "booking", "listings", "redesign", "web design", "web development", "portfolio site", "blog"],
    reply: websiteReply,
  },
  {
    id: "other",
    keywords: ["app", "apps", "mobile app", "android", "ios", "iphone app", "play store", "app store", "logo design", "graphic design", "branding", "logo", "logos", "video editing", "social media management", "marketing", "ads"],
    reply: () => ({
      text: `${site.name} focuses on websites, AI chatbots, lead collection and automation. For anything else, such as an app or a logo, describe it in a short brief and you’ll get an honest answer about whether it’s a fit.`,
      links: [{ label: "Services", href: "/services" }, startLink],
    }),
  },
  {
    id: "services",
    keywords: ["services", "service", "what do you do", "what can you do", "what do you offer", "what you offer", "offer", "offerings", "help with", "can you help", "what do you build", "what can you build", "what do you make"],
    reply: () => ({
      text: `${site.name} offers ${services.map((s) => `${s.title} (${formatPrice(s.price).toLowerCase()})`).join(", ")}, plus the ${comboOffer.title} combo (${comboPrice.toLowerCase()}).`,
      links: [{ label: "Services", href: "/services" }, pricingLink],
    }),
  },
  {
    id: "work",
    keywords: ["your work", "see the demo", "see a demo", "a demo", "demo of", "chatbot demo", "live demo", "see your work", "portfolio", "example", "examples", "projects", "case study", "case studies", "sandya", "silks", "chandra", "estates", "ironvale", "lumora", "previous work", "past work", "samples", "show me", "demo", "clients"],
    reply: workReply,
  },
  {
    id: "tech",
    keywords: ["tech", "stack", "made with", "built with", "made in", "powered by", "which ai", "which platform", "what do you use", "technology", "technologies", "framework", "tools", "react", "nextjs", "next js", "tailwind", "typescript", "wordpress", "shopify", "wix", "webflow", "framer", "python", "fastapi", "supabase", "database"],
    reply: () => ({
      text: `Recent projects use ${capabilities.map((group) => group.items.slice(0, 4).join(", ")).join("; ")}, and more. If your project needs a particular platform, mention it in your brief.`,
      links: [{ label: "About", href: "/about" }],
    }),
  },
  {
    id: "promises",
    keywords: ["seo", "google", "on google", "in google", "search results", "ranking", "rank", "search engine", "traffic", "sales", "guarantee", "guaranteed", "results", "roi"],
    reply: () => ({ text: faqAnswer("promises") }),
  },
  {
    id: "experiments",
    keywords: ["experiments", "experiment", "lab", "playground", "animations", "animation", "effects", "interactions"],
    reply: () => ({
      text: "The Experiments page has small interface ideas you can try: a magnetic button, rolling labels, a tilt card, a hover reveal and a drag-to-reorder list. Every one works with a keyboard and respects reduced motion.",
      links: [{ label: "Open Experiments", href: "/experiments" }],
    }),
  },
  {
    id: "who",
    keywords: ["who are you", "who will build", "who does the work", "who will do", "how many people", "about you", "about pixel studios", "yourself", "team", "agency", "freelancer", "company", "studio", "pixel studios", "your studio", "who runs", "who built", "who made", "founder", "owner", "your name", "experience"],
    reply: () => ({
      text: `${site.name} is a one-person studio: websites, AI chatbots and automations for small businesses, all designed and built by one person, from the first conversation to launch day and the support after it.`,
      links: [{ label: "About", href: "/about" }, { label: "See the work", href: "/work" }],
    }),
  },
  {
    id: "pricing",
    keywords: ["price", "prices", "pricing", "cost", "costs", "how much", "budget", "rate", "rates", "charge", "fee", "fees", "quote", "quotation", "expensive", "cheap", "afford", "dollar", "dollars", "usd", "rupees", "inr", "package", "packages", "starting price"],
    reply: overviewReply,
  },
  {
    id: "greeting",
    keywords: ["hi", "hello", "hey", "hola", "namaste", "good morning", "good afternoon", "good evening", "yo", "hii", "helo"],
    reply: () => greeting,
  },
  {
    id: "thanks",
    keywords: ["thanks", "thank you", "thx", "ty", "great", "cool", "awesome", "perfect", "ok", "okay", "nice", "bye", "goodbye", "see you"],
    reply: () => ({
      text: `You’re welcome! Anything else? You can also reach ${site.name} directly${contactWays() ? `: ${contactWays()}` : " from the contact page"}.`,
      links: [...contactLinks(), startLink],
    }),
  },
];

/** Topics that answer a price question about themselves ("how much is a chatbot?"). */
const PRICED = new Set(["revisions", "maintenance", "discount", "external", "payment", "leads", "combo", "advanced", "chatbot", "automation", "website"]);

export function fallback(): AssistantReply {
  const ways = contactWays();
  return {
    text: `I’m not sure I understood that. I can help with services, prices, timelines, past work and how to get in touch.${ways ? ` You can also ask ${site.name} directly: ${ways}.` : ""}`,
    links: [...contactLinks(), startLink],
  };
}

/** Lowercase, shorthand expanded, letters/numbers/$/+ and single spaces only, padded with spaces. */
export function normalize(input: string): string {
  let text = input.toLowerCase().replace(/[’‘`]/g, "'");
  const shorthand: Array<[RegExp, string]> = [
    [/\b(your|ur|yr|ph|phone|mob|mobile|contact|whatsapp|wa|cell)\s*no\b\.?/g, "$1 number"],
    [/\bwhats\s*app\b|\bwa\b/g, "whatsapp"],
    [/\be-?mail\s*id\b|\bmail\s*id\b|\bgmail\b|\be-mail\b/g, "email"],
    [/\bchat[\s-]bot/g, "chatbot"],
    [/\bweb\s+site/g, "website"],
    [/\binsta\b|\bigram\b/g, "instagram"],
    [/\bu\b/g, "you"],
    [/\br\b/g, "are"],
    [/\bur\b|\byr\b/g, "your"],
    [/\bpls\b|\bplz\b/g, "please"],
    [/\bwhats\b/g, "what is"],
    [/\bwat\b|\bwht\b/g, "what"],
    [/\bhw\b/g, "how"],
    [/\bnum\b|\bnmbr\b|\bnumbr\b/g, "number"],
    [/\bmob\b/g, "mobile"],
    [/\bph\b/g, "phone"],
    [/\bkitna\b|\bkitne\b|\bkitni\b/g, "how much"],
  ];
  for (const [pattern, replacement] of shorthand) text = text.replace(pattern, replacement);
  text = text.replace(/\b(just )?(a |one )?(quick|small|one|simple) (question|doubt|query)\b/g, " ");
  return ` ${text.replace(/[^a-z0-9$'+ ]+/g, " ").replace(/\s+/g, " ").trim()} `;
}

/** Edit distance with swapped letters counting once ("contcat" is 1 from "contact"). */
function distance(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const d = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/**
 * How well one keyword matches: a phrase 3 (its last word may be plural), a whole word 1, the word with an
 * ending ("chatbots", "cancelled") 0.8, a small typo ("contcat") 0.6, else 0.
 * Words under 4 letters must match exactly; typos only count from 5
 * letters, and never in the first one ("teach" is not "reach").
 */
function match(text: string, tokens: string[], keyword: string): number {
  if (keyword.includes(" ")) return text.includes(` ${keyword} `) || text.includes(` ${keyword}s `) ? 3 : 0;
  if (text.includes(` ${keyword} `)) return 1;
  if (keyword.length < 4) return 0;
  let best = 0;
  for (const token of tokens) {
    if (token.startsWith(keyword) && token.length - keyword.length <= 3) best = Math.max(best, 0.8);
    else if (keyword.length >= 5 && token.length >= 4 && token[0] === keyword[0] && Math.abs(token.length - keyword.length) <= 2) {
      if (distance(token, keyword) <= (keyword.length >= 8 ? 2 : 1)) best = Math.max(best, 0.6);
    }
  }
  return best;
}

// Channel names ask for contact details ("your whatsapp?"), unless the
// question is about a bot on that channel ("a bot for my WhatsApp business").
const CHANNEL_WORDS = new Set(["whatsapp", "whatsapp number", "whatsapp you", "on whatsapp", "your instagram", "instagram handle", "instagram page", "linkedin", "socials", "social media"]);
// Said about a bot, these describe what it does ("connect it to my CRM").
const ABOUT_THE_BOT = new Set(["phone", "phone number", "mobile", "number", "email", "email address", "call", "talk", "speak", "message", "connect", "reach"]);
const BOT_WORDS = /\b(chatbot|chatbots|bot|bots|assistant)\b/;

const GENERAL = new Set(["services", "who", "process", "work"]);

function score(text: string, tokens: string[], topic: Topic): number {
  const aboutBots = topic.id === "contact" && BOT_WORDS.test(text);
  let total = 0;
  for (const keyword of topic.keywords) {
    if (aboutBots && (CHANNEL_WORDS.has(keyword) || ABOUT_THE_BOT.has(keyword))) continue;
    total += match(text, tokens, keyword);
  }
  // Broad topics give way to a specific one: "do you offer SEO" is about SEO.
  return GENERAL.has(topic.id) ? total * 0.6 : total;
}

/** The best-matching topic for one question, or null when nothing fits. */
export function findTopic(input: string): { id: string; reply: AssistantReply } | null {
  const text = normalize(input);
  const tokens = text.trim().split(" ").filter(Boolean);
  if (tokens.length === 0) return null;

  const scores = topics.map((topic) => score(text, tokens, topic));
  const bestOf = (allowed: (topic: Topic) => boolean) => {
    let best = -1;
    for (let i = 0; i < topics.length; i += 1) {
      if (scores[i] > 0 && allowed(topics[i]) && (best === -1 || scores[i] > scores[best])) best = i;
    }
    return best;
  };

  // A price question ("how much is a chatbot?") is answered by the thing it
  // is about, whose reply starts with its price; with nothing more specific,
  // by the price overview.
  const pricingScore = scores[topics.findIndex((topic) => topic.id === "pricing")];
  if (pricingScore > 0) {
    const priced = bestOf((topic) => PRICED.has(topic.id));
    return priced === -1 ? { id: "pricing", reply: overviewReply() } : { id: topics[priced].id, reply: topics[priced].reply() };
  }

  const best = bestOf(() => true);
  return best === -1 ? null : { id: topics[best].id, reply: topics[best].reply() };
}

/** Answers one question on its own. The chat itself uses converse() in conversation.ts, which also remembers what was said. */
export function answer(input: string): AssistantReply {
  return findTopic(input)?.reply ?? fallback();
}
