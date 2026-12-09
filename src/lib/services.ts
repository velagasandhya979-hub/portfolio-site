import { formatPrice, getPackage, pricing, type PackageSlug } from "@/lib/pricing";

export type Service = {
  slug: string;
  index: string;
  title: string;
  /** Short name for cards and links. */
  short: string;
  /** One line for lists. */
  summary: string;
  /** Longer description for the services page. */
  description: string;
  /** What the work involves: describes the craft, never promises results. */
  includes: string[];
  fit: string;
  /** The package whose starting price this service shows. */
  pricedBy: PackageSlug;
  /** A real project that shows this service. */
  example?: { slug: string; label: string };
};

export const services: Service[] = [
  {
    slug: "landing-pages",
    index: "01",
    title: "Landing pages",
    short: "Landing pages",
    summary:
      "One focused page that explains your business or offer and makes the next step obvious.",
    description:
      "A single page with one job: explain what you offer and make it easy to get in touch. The structure, the wording and the button that matters are all planned around that one goal, then designed from scratch.",
    includes: [
      "Page structure and message planning",
      "Custom design, not a template",
      "Mobile-first, fast-loading build",
      "Enquiry route to your email or WhatsApp",
    ],
    fit: "A new business, a launch, or a single offer that needs a clear home online.",
    pricedBy: "landing-page",
  },
  {
    slug: "websites",
    index: "02",
    title: "Business websites",
    short: "Websites",
    summary:
      "Multi-page websites with catalogues, listings or booking, designed around your content.",
    description:
      "For businesses with more to show: products, properties, services or bookings. Pages, navigation, filters and enquiry flows are planned together, so the site feels like one piece of work and stays easy to use on a phone.",
    includes: [
      "Information planning across pages",
      "Catalogues, listings, filters and search",
      "Booking or enquiry flows",
      "Search-friendly pages and clean addresses",
    ],
    fit: "Shops, agencies and service businesses with a lot to show.",
    pricedBy: "website",
    example: { slug: "sandya-silks", label: "See Sandya Silks" },
  },
  {
    slug: "chatbots",
    index: "03",
    title: "AI chatbots",
    short: "AI chatbots",
    summary:
      "An assistant on your site that answers common questions and collects enquiries.",
    description:
      "A chatbot set up with your own FAQs, services and policies, styled to match your brand and placed on your website. It answers from what it has been given, asks for contact details so you can follow up, and points people to you when it can’t help. It isn’t a fully autonomous agent, and it never pretends to be a person.",
    includes: [
      "Setup around your FAQs and business details",
      "Branded chat window on your website",
      "Contact details collected for follow-up",
      "Testing with the questions your customers really ask",
    ],
    fit: "Businesses that get the same questions every day.",
    pricedBy: "ai-chatbot",
    example: { slug: "chandra-estates", label: "See it on Chandra Estates" },
  },
];

export const processSteps = [
  {
    index: "01",
    title: "Brief",
    text: "You tell me about your business, your visitors and your deadline. The contact form takes two minutes.",
  },
  {
    index: "02",
    title: "Quote",
    text: "A fixed price, scope and timeline in writing. Nothing starts until you agree.",
  },
  {
    index: "03",
    title: "Design",
    text: "Layout and visual direction for desktop and phone, shared for your feedback.",
  },
  {
    index: "04",
    title: "Build",
    text: "Clean, responsive code, with previews you can open on your own phone.",
  },
  {
    index: "05",
    title: "Launch",
    text: "Tested, put live on your domain and handed over with simple notes.",
  },
] as const;

/** Only technologies used in real projects (this site, Sandya Silks, Chandra Estates). */
export const capabilities = [
  {
    title: "Design & front end",
    items: ["Next.js", "React", "TypeScript", "JavaScript", "Tailwind CSS", "Motion"],
  },
  {
    title: "Back end & data",
    items: ["FastAPI", "Python", "Node.js", "Express", "PostgreSQL", "Supabase"],
  },
  {
    title: "Chatbots & launch",
    items: ["Botpress", "FAQ & knowledge setup", "Vercel", "Render", "GitHub Pages"],
  },
] as const;

/** Commitments, not results: each one is something you control. */
export const commitments = [
  {
    title: "A fixed quote first",
    text: "Scope, price and timeline agreed in writing before any work starts. No surprise invoices.",
  },
  {
    title: "Designed for phones",
    text: "Most visitors arrive on a phone, so every page is designed and tested on small screens first.",
  },
  {
    title: "You own everything",
    text: "The code, design and content are yours at hand-over, with notes on how it all fits together.",
  },
  {
    title: "Security as standard",
    text: "HTTPS, security headers and no exposed keys, on every site, without an upsell.",
  },
  {
    title: "One person, start to finish",
    text: "You talk to the person who designs and builds your site. No hand-offs, no account managers.",
  },
  {
    title: "Plain-English updates",
    text: "Previews you can open on your phone and progress notes that don’t need a developer to read.",
  },
] as const;

const startingPrice = (slug: PackageSlug) => {
  const item = getPackage(slug);
  return item ? formatPrice(item) : "";
};

/** Built from pricing.ts, so the answer never drifts from the price cards. */
const costAnswer = pricing.showPrices
  ? `Landing pages start at ${startingPrice("landing-page")}, AI chatbots at ${startingPrice("ai-chatbot")}, and a landing page with a chatbot at ${startingPrice("landing-chatbot")}. Bigger websites are quoted individually. Whatever the project, you get a fixed quote in writing before any work starts.`
  : "Every project is quoted individually, and you get a fixed quote in writing before any work starts.";

/**
 * Frequently asked questions. Answers restate the services and pricing:
 * no timelines, rankings or sales results are promised.
 */
export const faq = [
  {
    id: "cost",
    q: "How much does a website cost?",
    a: costAnswer,
  },
  {
    id: "time",
    q: "How long does a project take?",
    a: "It depends on the scope and on how quickly content and feedback come in. A single landing page is the quickest. Your quote includes a timeline, so you know the dates before you agree.",
  },
  {
    id: "international",
    q: "Do you work with clients in other countries?",
    a: "Yes. Everything is done remotely: we can talk over email, WhatsApp or a video call, and prices are quoted in US dollars.",
  },
  {
    id: "provide",
    q: "What do I need to provide?",
    a: "Your logo if you have one, a few lines about your business, and photos if you have them. Links to sites you like help too. If you don’t have everything, I’ll help you plan the content.",
  },
  {
    id: "chatbot",
    q: "What can the AI chatbot actually do?",
    a: "It answers questions using the information you provide (your FAQs, services, prices and policies), asks visitors for their contact details so you can follow up, and points people to you when it can’t help. It isn’t a fully autonomous agent.",
  },
  {
    id: "revisions",
    q: "What if I don’t like the design?",
    a: "Every project includes two rounds of revisions. Design is shared early, before the build, so changes of direction are cheap.",
  },
  {
    id: "ownership",
    q: "Do I own the website?",
    a: "Yes. The code, design and content are yours. Hosting and the domain are set up in your name, so you stay in control.",
  },
  {
    id: "promises",
    q: "Can you promise sales or a top Google ranking?",
    a: "No, and you should be careful of anyone who does. What you get is careful design, clean code and a site that makes it easy for customers to contact you.",
  },
] as const;
