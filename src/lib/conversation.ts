/**
 * The chat around the assistant's answers (assistant.ts): it remembers what
 * the visitor is interested in, answers several questions in one message,
 * understands follow-ups ("and how long?", "how much is that?"), suggests a
 * package for a kind of business, checks a budget and adds up starting prices.
 *
 * Still no AI and no network. Every amount comes from pricing.ts and every
 * list from services.ts, so it can't state a price or a promise the site
 * doesn't make. What it can't answer, it says so and hands over to a person,
 * with a WhatsApp message already written.
 */
import { fallback, findTopic, normalize, type AssistantLink, type AssistantReply } from "@/lib/assistant";
import { chatbotPlanNote, comboOffer, formatPrice, plans, pricing, servicePrices, type OfferSlug, type ServiceSlug } from "@/lib/pricing";
import { services } from "@/lib/services";
import { briefTargets, site } from "@/lib/site";

export type Memory = {
  /** What the conversation is about, for "how much is that?". */
  subject: OfferSlug | null;
  /** Every service the visitor said they want. */
  needs: ServiceSlug[];
  business: string | null;
  budget: number | null;
  /** They already have a website, so don't suggest one. */
  hasSite: boolean;
};

export const emptyMemory: Memory = { subject: null, needs: [], business: null, budget: null, hasSite: false };

/** Topics in assistant.ts that are about a service. */
const SUBJECTS: Record<string, OfferSlug> = {
  website: "website",
  chatbot: "basic-chatbot",
  advanced: "advanced-chatbot",
  leads: "lead-setup",
  automation: "automation",
  combo: "combo",
};

/** Topics about how a project runs, whatever is being built. */
const ASPECTS = new Set(["time", "revisions", "refund", "payment", "external", "maintenance", "ownership", "provide", "international", "contact", "promises", "privacy"]);

const NAMES: Record<OfferSlug, string> = {
  website: "a website",
  "basic-chatbot": "a basic AI chatbot",
  "advanced-chatbot": "an advanced AI chatbot",
  "lead-setup": "lead collection + data setup",
  automation: "automation",
  combo: "the website + AI chatbot combo",
};

type Business = { words: RegExp; name: string; why: string; needs: ServiceSlug[]; example?: AssistantLink };

const sandya: AssistantLink = { label: "See Sandya Silks", href: "/work/sandya-silks" };
const chandra: AssistantLink = { label: "See Chandra Estates", href: "/work/chandra-estates" };
const ironvale: AssistantLink = { label: "See the Ironvale gym demo", href: "/work/ironvale-gym" };
const lumora: AssistantLink = { label: "See the Lumora dental demo", href: "/work/lumora-dental" };

const BUSINESSES: Business[] = [
  { words: /\b(restaurants?|cafes?|coffee shop|bakery|bakeries|food truck|catering|cloud kitchen|bar|pub)s?\b/, name: "a food business", why: "the website covers your menu, photos, location and bookings, and the chatbot answers the questions guests keep asking", needs: ["website", "basic-chatbot"] },
  { words: /\b(real estate|realtors?|property|properties|realty|estate agents?|builders?)s?\b/, name: "a property business", why: "the website holds searchable listings, and the chatbot answers buyers’ first questions", needs: ["website", "basic-chatbot"], example: chandra },
  { words: /\b(gym|fitness|yoga|crossfit)s?\b/, name: "a gym or fitness studio", why: "the website shows your services and takes booking requests, and the chatbot handles opening hours, prices and other everyday questions", needs: ["website", "basic-chatbot"], example: ironvale },
  { words: /\b(dentists?|dental|orthodontists?|clinics?)\b/, name: "a clinic", why: "the website shows your services and takes booking requests, and the chatbot handles opening hours, prices and other everyday questions", needs: ["website", "basic-chatbot"], example: lumora },
  { words: /\b(doctors?|hospital|physio|salons?|spa|barbers?|vet)s?\b/, name: "an appointment business", why: "the website shows your services and takes booking requests, and the chatbot handles opening hours, prices and other everyday questions", needs: ["website", "basic-chatbot"] },
  { words: /\b(hotels?|resort|homestay|travel|tours?|tourism|guest house)s?\b/, name: "a travel business", why: "the website shows your rooms or trips and takes enquiries, and the chatbot answers guests’ common questions", needs: ["website", "basic-chatbot"] },
  { words: /\b(schools?|tutors?|tuition|coaching|academy|courses?|college|training)s?\b/, name: "an education business", why: "the website covers your courses and enquiries, and the chatbot answers questions about timings, fees and admissions", needs: ["website", "basic-chatbot"] },
  { words: /\b((?:i|we) sell|boutiques?|bookstore|florist|clothing|clothes|sarees?|saris?|jewell?ery|fashion|furniture|grocery|retail|shop|store|ecommerce|e commerce)s?\b/, name: "a shop", why: "a catalogue with filters and an easy way to order or enquire", needs: ["website"], example: sandya },
  { words: /\b(lawyers?|law firm|advocate|accountants?|consultants?|consulting|coach|agency|startup|start up|ngo|charity|non profit|photographers?|architects?|insurance)s?\b/, name: "a professional service", why: "clear pages that explain what you do, and enquiries that reach you in one place", needs: ["website", "lead-setup"] },
  { words: /\b(plumbers?|plumbing|local service|electricians?|cleaning|cleaners?|contractors?|construction|repairs?|mechanic|garage|landscaping|painters?|movers)s?\b/, name: "a local service", why: "focused pages about your services and area, and a way for every enquiry to reach you", needs: ["website", "lead-setup"] },
];

const has = (text: string, pattern: RegExp) => pattern.test(text);
const PRICE = /\b(how much|price|prices|pricing|cost|costs|charge|fee|fees|rate|rates|quote|estimate|total|altogether|in total|budget)\b/;
const WANT = /\b(i|we) (also )?(need|want|require|would like|am looking|are looking|was looking)\b|\bi'd like\b|\bwe'd like\b|\blooking for\b|\binterested in\b|\b(build|make|create|get) (me|us)\b/;
const ADVICE = /\b(recommend|suggest|suggestion|advise|advice|which (one|package|service|option|plan)|what should i|should i (get|choose|pick|go)|best (for|option|package)|right for (me|us)|what do you suggest|suits?)\b/;
const HAVE_SITE = /\b(already have|have|has|got|existing|current) (a |an |my |our )?(own )?(website|site)( already)?\b|\bmy (existing|current) (website|site)\b/;

const UNWANTED = /\b(don't|dont|do not|no|not|without) (need |want |require |looking for )?(a |an |any |the )?(website|site|chatbot|bot|automation|leads?)\b/g;

/** Drops what the visitor already has or doesn't want, so it isn't answered as a wish. */
const wishesOnly = (text: string) => ` ${text.replace(UNWANTED, " ").replace(HAVE_SITE, " ").replace(/\s+/g, " ").trim()} `;

/** The services a sentence asks for. "A chatbot for my website" needs only the chatbot. */
function needsIn(raw: string): ServiceSlug[] {
  const text = raw.replace(/\b(for|on|to|in|into|onto|with) (my|our|the) ?(existing|current|own|business|company|shop|store)? ?(website|site|page)\b/g, " ");
  const found: ServiceSlug[] = [];
  if (has(text, /\b(websites?|site|landing pages?|online store|e ?commerce|web ?page|redesign|portfolio site|one page)\b/)) found.push("website");
  const bot = has(text, /\b(chatbots?|bots?|ai assistant|ai chat)\b/);
  if (bot && has(text, /\b(whatsapp|instagram|crm|advanced|integrations?|integrated?|workflows?|connect(ed)? to)\b/)) found.push("advanced-chatbot");
  else if (bot) found.push("basic-chatbot");
  if (has(text, /\b(lead collection|collect(ing)? (leads|enquiries|inquiries|emails)|leads|data setup|faq setup)\b/)) found.push("lead-setup");
  if (has(text, /\b(automations?|automate|automating)\b/)) found.push("automation");
  return found;
}

const list = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);
const usd = (amount: number) => `$${amount.toLocaleString("en-US")}`;
const starts = (slug: ServiceSlug) => {
  const price = servicePrices[slug];
  return price.type === "quote" ? null : price.min;
};

/** Adds up starting prices. A website with a basic chatbot is the combo. */
function total(needs: ServiceSlug[]) {
  const combo = needs.includes("website") && needs.includes("basic-chatbot");
  const parts = needs
    .filter((slug) => !(combo && slug === "basic-chatbot"))
    .map((slug) => ({ slug, name: NAMES[slug], amount: starts(slug) }));
  const lines = parts.map((part) => (part.amount === null ? `${part.name} (quoted per project)` : `${part.name} from ${usd(part.amount)}`));
  if (combo) lines.splice(1, 0, `an AI chatbot for ${usd(comboOffer.extra)} more with the combo offer`);
  const sum = parts.reduce((n, part) => n + (part.amount ?? 0), 0) + (combo ? comboOffer.extra : 0);
  return { combo, lines, sum, quoted: parts.some((part) => part.amount === null) };
}

const packageOf = (needs: ServiceSlug[]): OfferSlug => (total(needs).combo ? "combo" : needs[0]);
const briefLink = (slug: OfferSlug): AssistantLink => ({ label: "Get a written quote", href: `/contact?package=${slug}#brief` });
const pricingLink: AssistantLink = { label: "See pricing", href: "/pricing" };

function estimateReply(needs: ServiceSlug[]): AssistantReply {
  const { lines, sum, quoted } = total(needs);
  const text = sum
    ? `Together that starts from ${usd(sum)} (${pricing.currency}): ${list(lines)}.${quoted ? " The quoted part comes on top." : ""} The final price depends on what you need, and you get a written quote before any work starts.`
    : `${list(lines)}: tell me what you’d like automated and you’ll get a scope and a written quote.`;
  return { text: text[0].toUpperCase() + text.slice(1), links: [briefLink(packageOf(needs)), pricingLink], next: ["How long does it take?", "What’s included?", "What do you need from me?"] };
}

function recommendReply(business: Business | null, stated: ServiceSlug[], hasSite: boolean): AssistantReply {
  let needs = stated.length ? stated : (business?.needs ?? []);
  if (hasSite && !stated.includes("website")) needs = needs.filter((slug) => slug !== "website");
  if (!needs.length) needs = ["basic-chatbot"];
  const { sum, lines, combo } = total(needs);
  const what = combo ? NAMES.combo : list(needs.map((slug) => NAMES[slug]));
  const why = business && !stated.length && !hasSite ? `: ${business.why}` : "";
  const price = sum ? ` It starts from ${usd(sum)} (${pricing.currency}${lines.length > 1 ? `: ${list(lines)}` : ""}), with a written quote before any work starts.` : " It’s quoted per project.";
  return {
    text: `For ${business ? business.name : "that"}, I’d suggest ${what}${why}.${price}`,
    links: [briefLink(packageOf(needs)), ...(business?.example ? [business.example] : [])],
    next: ["What’s included?", "How long does it take?", "Are there extra costs?"],
  };
}

function budgetReply(amount: number, wanted: ServiceSlug[]): AssistantReply {
  const { sum } = total(wanted);
  if (wanted.length && sum && sum <= amount) {
    return {
      text: `${usd(amount)} is enough to start: ${list(wanted.map((slug) => NAMES[slug]))} starts from ${usd(sum)} (${pricing.currency}). The final price depends on the pages and features you need, and your written quote fixes it before any work starts.`,
      links: [briefLink(packageOf(wanted)), pricingLink],
      next: ["What’s included?", "How long does it take?", "Are there extra costs?"],
    };
  }
  const combo = (starts("website") ?? 0) + comboOffer.extra;
  const options = [
    ...services.flatMap((s) => {
      const min = starts(s.slug);
      return min === null ? [] : [{ slug: s.slug as OfferSlug, min }];
    }),
    { slug: "combo" as OfferSlug, min: combo },
  ]
    .filter((option) => option.min <= amount)
    .sort((a, b) => b.min - a.min)
    .slice(0, 3);
  if (!options.length) {
    const cheapest = Math.min(...services.map((s) => starts(s.slug) ?? Infinity));
    return {
      text: `Services start from ${usd(cheapest)}, so ${usd(amount)} is below the usual starting point. Send a short brief anyway: you’ll get an honest answer about what’s possible.`,
      links: [{ label: "Send a brief", href: "/contact" }, pricingLink],
    };
  }
  return {
    text: `With ${usd(amount)} you can start with ${list(options.map((o) => `${NAMES[o.slug]} (from ${usd(o.min)})`))}. These are starting prices: more pages or features cost more, and hosting, domains and AI usage are paid separately. Your written quote fixes the price before any work starts.`,
    links: [briefLink(options[0].slug), pricingLink],
    next: ["Which one should I choose?", "What’s included in a website?", "Are there extra costs?"],
  };
}

function includedReply(subject: OfferSlug): AssistantReply {
  if (subject === "combo") return { text: `The combo includes ${list([...comboOffer.includes])}. Not included: ${list(comboOffer.excludes.slice(3))}.`, links: [briefLink("combo")] };
  const service = services.find((s) => s.slug === subject)!;
  const lists = service.lists.map((l) => `${l.title}: ${l.items.join(", ")}.`).join(" ");
  return {
    text: `${service.title}. ${lists || "It’s scoped and quoted for each project."} ${service.notes[0] ?? ""}`.trim(),
    links: [briefLink(subject), { label: "Service details", href: `/services#${subject}` }],
    next: ["How much is it?", "How long does it take?", "Are there extra costs?"],
  };
}

function compareReply(text: string): AssistantReply | null {
  if (!has(text, /\b(difference|differences|compare|comparison|vs|versus|or|better|basic|which)\b/)) return null;
  const carePlans = has(text, /care\+?/) || has(text, /\b(chatbot|maintenance) plans?\b/);
  if (carePlans && has(text, /\b(difference|compare|vs|versus|or|which)\b/)) {
    const [basic, care] = ["chatbot-maintenance", "care-plus"].map((slug) => plans.find((plan) => plan.slug === slug)!);
    return {
      text: `${basic.name} is ${formatPrice(basic.price)} and covers the chatbot’s data and basic monitoring. ${care.name} is ${formatPrice(care.price)} and adds ongoing care for integrations and workflows. ${chatbotPlanNote.split(". ")[0]}.`,
      links: [{ label: "Maintenance plans", href: "/pricing#maintenance" }],
    };
  }
  if (has(text, /\b(website|site)\b/) && has(text, /\b(chatbot|bot)\b/) && has(text, /\b(better|which|or|vs|versus|first)\b/) && !has(text, PRICE)) {
    return {
      text: `If you don’t have a clear website yet, start there (from ${usd(starts("website")!)}): it’s where customers look first. If you already have one and keep answering the same questions, a chatbot helps more (from ${usd(starts("basic-chatbot")!)}). Together, the combo adds the chatbot for ${usd(comboOffer.extra)}.`,
      links: [briefLink("website"), briefLink("combo"), pricingLink],
      next: ["What’s included in the combo?", "How long does it take?"],
    };
  }
  if (has(text, /\bbasic\b/) && has(text, /\badvanced\b/)) {
    return {
      text: `A basic chatbot (from ${usd(starts("basic-chatbot")!)}) sits on your website and answers from your own business information. An advanced one (custom, from ${usd(starts("advanced-chatbot")!)}) can also work on WhatsApp or Instagram, follow your workflows and connect to other systems. If you only need questions answered on your website, basic is enough.`,
      links: [briefLink("basic-chatbot"), { label: "Service details", href: "/services#advanced-chatbot" }],
    };
  }
  return null;
}

/** "$200", "200 dollars" or "budget is 200". Other currencies are not converted. */
function amountIn(raw: string): number | null {
  const text = raw.toLowerCase().replace(/(\d),(?=\d{3}\b)/g, "$1").replace(/(\d(?:\.\d+)?)\s*k\b/g, (_, n) => String(Number(n) * 1000));
  const match = text.match(/\$\s*(\d+)/) ?? text.match(/\b(\d+)\s*(?:\$|usd|dollars?|bucks)/) ?? text.match(/\bbudget\b[^\d]{0,24}(\d+)/) ?? text.match(/\b(?:only have|under|within|around|spend|max(?:imum)?)\s+(\d{2,6})\b/);
  return match ? Number(match[1]) : null;
}
const OTHER_MONEY = /₹|\brs\.?\s*\d|\d\s*(rs|rupees|inr|lakhs?|euros?|eur|pounds|gbp|aed|dirhams?)\b|[€£]\s*\d/i;

/** Splits "What's the price, how long does it take and do you do SEO?" into its questions. */
function questions(input: string): string[] {
  const starters = "how|what|whats|what's|when|where|which|who|why|can|could|do|does|did|is|are|will|would|should|may|tell me|i need|i want|we need";
  return input
    .split(new RegExp(`[?!;\\n]+|\\.\\s+|,?\\s+(?:and|also|plus|but)\\s+(?=(?:also\\s+)?(?:${starters})\\b)|,\\s*(?=(?:${starters})\\b)`, "i"))
    .map((part) => part.trim())
    .filter((part) => /[a-z0-9$₹]/i.test(part));
}

/** One question, with what is already known. Returns null when it can't be answered. */
function respond(part: string, memory: Memory): { id: string; reply: AssistantReply; memory: Memory } | null {
  const said = normalize(part);
  const text = wishesOnly(said);
  const words = text.trim().split(" ").filter(Boolean).length;
  const hasSite = memory.hasSite || has(said, HAVE_SITE);
  // "I already have a website" on its own: worth knowing, nothing to answer yet.
  if (text !== said && !needsIn(text).length && (words <= 3 || !findTopic(text)) && !has(said, ADVICE)) return { id: "noted", reply: { text: "" }, memory: { ...memory, hasSite } };
  const stated = needsIn(text);
  const business = BUSINESSES.find((b) => b.words.test(text)) ?? null;
  const known = BUSINESSES.find((b) => b.name === memory.business) ?? null;
  const want = has(text, WANT);
  const adding = stated.length > 0 && memory.needs.length > 0 && has(text, /\b(also|too|as well|add|adding|plus|both|together|with it)\b|^ and\b/);
  const needs = [...new Set([...(want || adding ? memory.needs : []), ...stated])];
  const remember = (changes: Partial<Memory>): Memory => ({ ...memory, hasSite, ...changes });
  const learned = stated.length ? { needs, subject: packageOf(needs) } : {};

  if (has(text, /\b(password|passwords|api key|secret key|otp|card number|cvv)\b/)) {
    return { id: "safety", reply: { text: "Please don’t share passwords, keys or card details here or in a message. When a project needs access to something, it’s arranged separately and securely." }, memory };
  }

  if (has(part, OTHER_MONEY)) {
    return {
      id: "currency",
      reply: { text: `Prices are in ${pricing.currency}. Your bank or card shows today’s rate for your currency. Websites start from ${usd(starts("website")!)} and basic AI chatbots from ${usd(starts("basic-chatbot")!)}.`, links: [pricingLink, { label: "Get a written quote", href: "/contact" }] },
      memory: remember(learned),
    };
  }
  const amount = amountIn(part);
  if (amount !== null && amount >= 10 && !has(text, /\b(why|per month|monthly|users?|pages?|includes?|included|domains?|hosting)\b/)) {
    return { id: "budget", reply: budgetReply(amount, stated), memory: remember({ ...learned, budget: amount }) };
  }

  const comparison = compareReply(text);
  if (comparison) return { id: "compare", reply: comparison, memory };

  // "Yes", "let's do it": hand over with what they chose.
  if (words <= 5 && has(text, /^ (?:(?:ok|okay|great|cool) )?(yes|yeah|yep|yup|sure|go ahead|sounds good|let's (do it|go|start)|lets (do it|go|start)|i'm in|deal|do it)\b/)) {
    const slug = memory.subject;
    return {
      id: "go",
      reply: {
        text: `Great. The next step is a short brief${slug ? ` for ${NAMES[slug]}` : ""}: it takes about two minutes, and you’ll get a reply with questions or a written quote. Nothing is agreed until you say yes.`,
        links: [slug ? briefLink(slug) : { label: "Start a project", href: "/contact" }],
      },
      memory,
    };
  }
  if (words <= 3 && has(text, /^ (no|nope|nah|not now|not really)\b/) && !has(text, /thank/)) {
    return { id: "no", reply: { text: "No problem. Ask me anything else whenever you like." }, memory };
  }

  // "What's included?", about the thing asked for or the one being discussed.
  const topic = findTopic(text);
  const named = stated.length ? packageOf(stated) : topic && SUBJECTS[topic.id] && topic.id !== "leads" ? SUBJECTS[topic.id] : null;
  const subject = named ?? memory.subject;
  if (subject && has(text, /\b(included|includes?|inside|what do (i|we) get|do (i|we) get|comes? with|features?)\b/) && !has(text, /\b(maintenance|hosting|domains?|revisions?)\b/)) {
    return { id: "included", reply: includedReply(subject), memory: remember({ ...learned, subject }) };
  }

  // Several services in one price question, or adding to an earlier choice.
  if (needs.length > 1 && (has(text, PRICE) || adding) && !has(text, /\b(maintenance|monthly|per month)\b/)) {
    return { id: "estimate", reply: estimateReply(needs), memory: remember({ needs, subject: packageOf(needs) }) };
  }
  if (!stated.length && memory.needs.length > 1 && has(text, /\b(estimate|total|altogether|everything|all (of )?(it|that|this))\b|\bhow much\b/) && !has(text, /\b(maintenance|monthly|revisions?|per)\b/) && (!topic || topic.id === "pricing")) {
    return { id: "estimate", reply: estimateReply(memory.needs), memory };
  }

  // Suggestions: a kind of business, several wishes, or "which one should I get?".
  const advice = has(text, ADVICE);
  // "How long for a shop?" asks about the time, not for a suggestion.
  const specific = topic !== null && ASPECTS.has(topic.id) && !want && !advice;
  const introduces = business !== null && !specific && (want || advice || (stated.length > 0 && !has(text, PRICE)) || has(text, /\b(i|we) (have|run|own|am|are|offer|sell|provide)\b|\bi'm\b|\bmy\b|\bour\b|\bdo you (work|build|make|do|help)\b|\bexperience\b/) || words <= 3);
  if (introduces || (advice && (known || stated.length || memory.needs.length)) || (want && needs.length > 1)) {
    const who = business ?? known;
    // Asking again about the same business gets its own suggestion, not just the list of parts.
    const asked = needs.length ? needs : memory.needs;
    const usual = !stated.length && who !== null && asked.join() === who.needs.join();
    const wishes = (stated.length || advice) && !usual ? asked : [];
    const reply = recommendReply(who, wishes, hasSite);
    const chosen = wishes.length ? wishes : (who?.needs ?? []).filter((slug) => !(hasSite && slug === "website"));
    return { id: "recommend", reply, memory: remember({ business: who?.name ?? null, needs: chosen, subject: chosen.length ? packageOf(chosen) : memory.subject }) };
  }
  if (advice && (!topic || topic.id === "pricing" || topic.id === "services")) {
    return {
      id: "ask",
      reply: {
        text: "Happy to suggest something. What kind of business is it, and what should improve: more enquiries, fewer repeated questions, or less manual work?",
        next: ["I have a restaurant", "I run an online shop", "I offer a local service"],
      },
      memory,
    };
  }

  if (!topic) return null;

  // "How much is it?" after talking about something specific.
  if (topic.id === "pricing" && memory.subject && !stated.length && words <= 7 && !has(text, /\b(prices|pricing|services|list|all|packages?|starting)\b/)) {
    if (memory.needs.length > 1) return { id: "estimate", reply: estimateReply(memory.needs), memory };
    const about = { website: "website", "basic-chatbot": "chatbot", "advanced-chatbot": "advanced chatbot", "lead-setup": "lead collection", automation: "automation", combo: "combo" }[memory.subject];
    const priced = findTopic(about);
    if (priced) return { ...priced, memory };
  }

  const about = SUBJECTS[topic.id];
  const next = about ? ["What’s included?", "How long does it take?", "Are there extra costs?"] : undefined;
  return {
    id: topic.id,
    reply: next ? { ...topic.reply, next } : topic.reply,
    memory: remember({ ...(want && stated.length ? learned : {}), ...(about ? { subject: about } : {}) }),
  };
}

/** A WhatsApp link with the visitor's own words already summed up. They still press send themselves. */
function handover(memory: Memory): AssistantLink | null {
  const { whatsapp } = briefTargets();
  if (!whatsapp || (!memory.subject && !memory.budget)) return null;
  const wants = memory.needs.length ? list(memory.needs.map((slug) => NAMES[slug])) : memory.subject ? NAMES[memory.subject] : null;
  const message = [
    `Hi ${site.name},`,
    wants ? `I’m interested in ${wants}.` : "I’d like to talk about a project.",
    memory.business ? `It’s for ${memory.business}.` : null,
    memory.budget ? `My budget is about ${usd(memory.budget)}.` : null,
  ];
  return { label: "WhatsApp this", href: `https://wa.me/${whatsapp}?text=${encodeURIComponent(message.filter(Boolean).join(" "))}`, external: true };
}

const MAX_ANSWERS = 3;

/** Answers a whole message and returns what to remember for the next one. */
export function converse(input: string, before: Memory): { reply: AssistantReply; memory: Memory } {
  let memory = before;
  let missed = 0;
  const answers = new Map<string, AssistantReply>();
  // "Hello, do you...": the greeting isn't the question.
  const question = input.replace(/^\s*(hi+|hello|hey|hola|namaste|good (morning|afternoon|evening))( there)?[\s,!.]+(?=\S+\s+\S)/i, "");
  const parts = questions(question);
  for (const part of parts) {
    const found = respond(part, memory);
    if (!found) {
      missed += 1;
      continue;
    }
    memory = found.memory;
    if (found.reply.text) answers.set(found.id, found.reply);
  }
  if (!answers.size && !missed && parts.length) {
    return { reply: { text: "Got it. What would you like help with: a chatbot, collecting enquiries, automation, or a redesign?", links: [pricingLink], next: ["What would you suggest?", "What services do you offer?"] }, memory };
  }
  // Split too eagerly? Try the message as one question.
  if (!answers.size && parts.length > 1) {
    const whole = respond(question, memory);
    if (whole) {
      memory = whole.memory;
      missed = 0;
      answers.set(whole.id, whole.reply);
    }
  }
  // A suggestion already carries its price.
  if (answers.has("recommend")) for (const id of ["estimate", "website", "chatbot"]) answers.delete(id);
  // Politeness around a real question isn't a question.
  if (answers.size > 1) for (const id of ["greeting", "thanks"]) answers.delete(id);
  if (answers.size === 0) return { reply: fallback(), memory };

  const chosen = [...answers.values()].slice(0, MAX_ANSWERS);
  const left = missed > 0 && parts.length > 1 && answers.size > 0 && !answers.has("greeting");
  const text = [...chosen.map((reply) => reply.text), ...(left ? ["I couldn’t answer every part of that. For the rest, message the studio directly."] : [])].join("\n\n");

  const links: AssistantLink[] = [];
  const offer = handover(memory);
  const candidates = [...chosen.flatMap((reply) => (chosen.length > 1 ? (reply.links ?? []).slice(0, 2) : (reply.links ?? []))), ...(left ? (fallback().links ?? []) : [])];
  for (const link of candidates) {
    if (link.label === "WhatsApp" && offer) continue;
    if (!links.some((l) => l.href.split("?")[0].split("#")[0] === link.href.split("?")[0].split("#")[0])) links.push(link);
  }
  const shown = links.slice(0, offer ? 3 : 4);
  if (offer && !answers.has("greeting")) shown.push(offer);
  return { reply: { text, links: shown, next: chosen[chosen.length - 1].next }, memory };
}
