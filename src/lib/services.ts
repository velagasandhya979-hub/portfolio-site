import {
  comboOffer,
  formatPrice,
  plans,
  pricing,
  revisionRound,
  servicePrices,
  type Price,
  type ServiceSlug,
} from "@/lib/pricing";

export type Service = {
  slug: ServiceSlug;
  index: string;
  /** Category name: navigation, footer and section titles. */
  title: string;
  /** Singular name: price cards, the contact form and the assistant. */
  name: string;
  price: Price;
  /** One line for lists. */
  summary: string;
  /** Longer description for the services page. */
  description: string;
  /** What the service covers. Lists say "may include" where the setup varies. */
  lists: { title: string; items: string[] }[];
  /** The small print that goes with the price. */
  notes: string[];
  bestFor: string;
  /** A real project that shows this service. */
  example?: { slug: string; label: string };
};

const roundPrice = formatPrice(revisionRound);

export const services: Service[] = [
  {
    slug: "website",
    index: "01",
    title: "AI Website Development",
    name: "AI Website Development",
    price: servicePrices.website,
    summary:
      "Websites and landing pages designed and built for your business, from one focused page to a multi-page site.",
    description:
      "A website planned around what your business needs to show and what your visitors need to do, then designed and built to work on every screen size. It can be a single landing page or a site with catalogues, listings or booking, and you can add an AI chatbot to it with the combo offer.",
    lists: [
      {
        title: "Included",
        items: [
          "Website development",
          "Responsive implementation",
          "3 revisions",
          "1 free month of maintenance after completion",
        ],
      },
    ],
    notes: [
      "The final price depends on the website’s complexity, number of pages, features, custom functionality, design requirements, integrations and your requirements.",
      `Additional revisions: ${roundPrice} per additional round of 3 revisions. That price covers the whole round of 3, not each revision, and the option opens once the website is about 80–90% complete.`,
      "New pages outside the original scope are quoted separately, according to their complexity.",
    ],
    bestFor: "A new business, or an established one that needs a clear and fast website.",
    example: { slug: "sandya-silks", label: "See Sandya Silks" },
  },
  {
    slug: "basic-chatbot",
    index: "02",
    title: "Basic AI Chatbots",
    name: "Basic AI Chatbot",
    price: servicePrices["basic-chatbot"],
    summary:
      "An AI chatbot for your website that answers questions about your business from the information you provide.",
    description:
      "A chatbot set up with your own business information, such as your services, FAQs and policies, and connected to your website. It answers from what it has been given, points people to you when it can’t help, and never pretends to be a person.",
    lists: [
      {
        title: "May include, depending on the agreed setup",
        items: [
          "AI chatbot setup",
          "Website integration where applicable",
          "Website connection",
          "Database connection where required",
          "Selected plugins and integrations",
          "Custom business information/data setup",
          "Initial configuration",
          "Testing",
        ],
      },
    ],
    notes: [
      "Not every integration or plugin is included automatically: your quote lists exactly what is set up.",
      "Separate from the development fee: AI subscriptions, API costs, token usage, paid plugins, third-party subscriptions and other external service charges.",
    ],
    bestFor: "Businesses that answer the same questions every day.",
    example: { slug: "chandra-estates", label: "See the Chandra Estates demo" },
  },
  {
    slug: "advanced-chatbot",
    index: "03",
    title: "Advanced AI Chatbots",
    name: "Advanced AI Chatbot",
    price: servicePrices["advanced-chatbot"],
    summary:
      "A custom AI chatbot that can work with WhatsApp, Instagram, your website or your business systems.",
    description:
      "For businesses that need more than answers on one website: a chatbot that can work across platforms, collect leads or follow your business workflows. Each one is scoped around your actual requirements, so the features and the price are agreed before any work starts.",
    lists: [
      {
        title: "Potential integrations",
        items: ["WhatsApp", "Instagram", "Website", "APIs", "External services", "Business systems"],
      },
      {
        title: "Potential functionality",
        items: [
          "Advanced automation",
          "Lead generation",
          "Lead collection",
          "Business workflows",
          "Custom conversations",
          "Multi-platform integrations",
          "Custom data handling",
        ],
      },
    ],
    notes: [
      "Not every feature is included in every project. The final price depends on your actual requirements.",
      "Separate from the development fee: AI subscriptions, API and token usage, WhatsApp or Instagram platform costs and other external services.",
    ],
    bestFor: "Businesses that want a chatbot on the channels and systems they already use.",
  },
  {
    slug: "lead-setup",
    index: "04",
    title: "Lead Collection + Data Setup",
    name: "Lead Collection + Data Setup",
    price: servicePrices["lead-setup"],
    summary:
      "Collect enquiries from your website or chatbot, and set up the business information your chatbot answers from.",
    description:
      "Two things that make a website or chatbot work harder for you: a way to collect visitors’ contact details and enquiries, and your business information, such as services, prices, FAQs and policies, set up so your chatbot answers from it.",
    lists: [
      {
        title: "May include, depending on the agreed setup",
        items: [
          "Lead collection on your website or chatbot",
          "Enquiries passed on to you",
          "Business information and FAQ setup",
          "Chatbot data setup",
          "Testing",
        ],
      },
    ],
    notes: [
      "The final price depends on your requirements and complexity.",
      "Not included in any other service automatically.",
    ],
    bestFor: "Businesses that want every enquiry to reach them, and a chatbot that answers from their own information.",
  },
  {
    slug: "automation",
    index: "05",
    title: "Automation",
    name: "Automation",
    price: servicePrices.automation,
    summary: "Automating repetitive steps in your business, scoped and quoted for each project.",
    description:
      "If a task in your business is repetitive, it may be possible to automate it. Tell me what you’d like to automate: once we’ve talked it through, I’ll tell you honestly what is possible and send a scope and a quote. There are no fixed automation packages.",
    lists: [],
    notes: ["Scope and price are agreed for each project, after we discuss your requirements."],
    bestFor: "Repetitive tasks that take up your time.",
  },
];

export function getService(slug: string | null | undefined): Service | undefined {
  return services.find((service) => service.slug === slug);
}

/**
 * How We Work: the seven stages, in order. Keep them to one or two short
 * lines: on wide screens all seven sit side by side.
 */
export const processSteps = [
  {
    index: "01",
    title: "Discover",
    text: "Understand your business, goals, requirements, problems and the outcome you want.",
  },
  {
    index: "02",
    title: "Plan",
    text: "Define the scope, features, pages, integrations and technology, with an estimated cost and delivery time.",
  },
  {
    index: "03",
    title: "Build",
    text: "Develop the agreed website, AI chatbot, automation, integrations and functionality.",
  },
  {
    index: "04",
    title: "Review",
    text: "You review the work, and the revisions included in your service are applied.",
  },
  {
    index: "05",
    title: "Test",
    text: "Test the agreed functionality and check that the project works as expected.",
  },
  {
    index: "06",
    title: "Launch",
    text: "Deploy or deliver the finished project, following the agreed setup.",
  },
  {
    index: "07",
    title: "Support",
    text: "The included maintenance period, then optional maintenance plans if you want them.",
  },
] as const;

/** Only technologies used in real projects (this site and those in projects.ts). */
export const capabilities = [
  {
    title: "Design & front end",
    items: ["Next.js", "React", "TypeScript", "JavaScript", "Tailwind CSS", "Motion", "Three.js"],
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

const price = (slug: ServiceSlug) => formatPrice(servicePrices[slug]);
const websitePlan = plans.find((plan) => plan.slug === "website-maintenance");
const websitePlanPrice = websitePlan ? formatPrice(websitePlan.price) : "quoted separately";

/** Built from pricing.ts, so the answer never drifts from the price cards. */
const costAnswer = `Websites start ${price("website")}, depending on complexity, pages, features and design. Basic AI chatbots start ${price("basic-chatbot")}, and advanced chatbots are custom-priced, starting ${price("advanced-chatbot")}. Automation is quoted per project. These are starting prices in ${pricing.currency}, and you get a written quote before any work starts.`;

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
    a: "It depends on the scope and on how quickly content and feedback come in. A single landing page is the quickest. The plan includes an estimated delivery time, so you know the dates before you agree.",
  },
  {
    id: "international",
    q: "Do you work with clients in other countries?",
    a: "Yes. Everything is done remotely: we can talk over email, WhatsApp or a video call, and prices are quoted in US dollars.",
  },
  {
    id: "provide",
    q: "What do I need to provide?",
    a: "Your logo if you have one, a few lines about your business, and photos if you have them. Links to sites you like help too. If you don’t have everything, I’ll help you plan the content. Never send passwords in a message: access is arranged separately and securely.",
  },
  {
    id: "chatbot",
    q: "What can an AI chatbot actually do?",
    a: `A basic chatbot answers questions using the information you provide (your FAQs, services, prices and policies) and points people to you when it can’t help. Collecting visitors’ contact details is an add-on. Advanced chatbots can also work on WhatsApp or Instagram, follow business workflows and connect to other systems, depending on what we agree. AI subscriptions, API and token costs are paid separately.`,
  },
  {
    id: "revisions",
    q: "What if I want changes?",
    a: `Websites include 3 revisions. Once a site is about 80–90% complete, you can add another round of 3 revisions, ${roundPrice}: that price is for the whole round, not each revision. The website + AI chatbot combo includes 4 website revisions and 4 chatbot revisions.`,
  },
  {
    id: "maintenance",
    q: "What happens after launch?",
    a: `Every website comes with 1 free month of maintenance after completion. After that, maintenance plans are optional: website maintenance is ${websitePlanPrice}, and chatbots have their own plans. Plans cover small, ongoing work, not unlimited development; new pages, major features and redesigns are quoted separately.`,
  },
  {
    id: "external",
    q: "Are there costs besides your fee?",
    a: "Sometimes. AI subscriptions, API and token usage, paid plugins, WhatsApp or Instagram platform costs, hosting, domains and other third-party subscriptions are paid separately, unless your quote expressly includes them. I tell you which ones apply before we start.",
  },
  {
    id: "combo",
    q: "Can I get a website and a chatbot together?",
    a: `Yes. With the combo offer you pay your website’s price plus $${comboOffer.extra}, and you get the website and an AI chatbot, with 4 website revisions and 4 chatbot revisions. Subscriptions, API and token usage, platform costs, paid plugins, hosting and domains aren’t included.`,
  },
  {
    id: "ownership",
    q: "Do I own the website?",
    a: "Yes. Once the project is paid in full, the agreed deliverables are yours. Third-party services, such as hosting, domains, plugins and AI subscriptions, stay under their providers’ own terms, and I can help you set them up in your name.",
  },
  {
    id: "promises",
    q: "Can you promise sales or a top Google ranking?",
    a: "No, and you should be careful of anyone who does. What you get is careful design, clean code and a site that makes it easy for customers to contact you.",
  },
] as const;

export type FaqId = (typeof faq)[number]["id"];

/** The listed questions, in the given order. */
export function faqItems(ids: FaqId[]) {
  return ids.flatMap((id) => faq.filter((item) => item.id === id));
}
