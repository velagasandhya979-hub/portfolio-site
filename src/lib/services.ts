export type Service = {
  slug: string;
  index: string;
  title: string;
  /** Short name for tabs and tiles. */
  short: string;
  /** Colour theme used for this service's tile and tab panel. */
  tone: "orange" | "green" | "pink";
  /** Short line used in lists. */
  summary: string;
  /** Longer description for the services page. */
  description: string;
  /** What the work involves — describes the craft, never promises outcomes. */
  includes: string[];
  fit: string;
};

export const services: Service[] = [
  {
    slug: "websites",
    index: "01",
    title: "Premium website design & development",
    short: "Websites",
    tone: "orange",
    summary:
      "Distinctive, responsive websites with considered layouts, polished visuals and purposeful interactions.",
    description:
      "Multi-page websites designed and built from scratch around your content — not dropped into a template. Layout, typography and motion are decided together so the site feels like one piece of work.",
    includes: [
      "Custom visual design and page layouts",
      "Responsive build for phone, tablet and desktop",
      "Considered motion and interaction",
      "Accessible, search-friendly, fast-loading code",
    ],
    fit: "Businesses and individuals who need a site with a distinct identity.",
  },
  {
    slug: "landing-pages",
    index: "02",
    title: "Business landing pages",
    short: "Landing pages",
    tone: "green",
    summary:
      "Clear, focused landing pages that explain a business or offer and guide visitors toward an action.",
    description:
      "A single page with one job: explain what you offer and make the next step obvious. Copy structure, visual hierarchy and the call to action are shaped around that one goal.",
    includes: [
      "Page structure and message hierarchy",
      "One clear call to action",
      "Enquiry or contact path",
      "Mobile-first, fast-loading build",
    ],
    fit: "A new offer, a launch, or a business that needs a focused online presence.",
  },
  {
    slug: "chatbots",
    index: "03",
    title: "AI chatbot development",
    short: "AI chatbots",
    tone: "pink",
    summary:
      "Conversational assistants that can answer common questions, share information and support basic customer interactions.",
    description:
      "A chatbot set up with your own FAQs and business information, placed on your site. It answers what it has been given, and is clear about what it can’t help with — it isn’t a fully autonomous agent.",
    includes: [
      "Setup around your FAQs and business details",
      "Placement and styling on your website",
      "A clear route to a real person when it can’t help",
      "Testing against the questions your customers actually ask",
    ],
    fit: "Businesses that get the same questions repeatedly and want a first line of help on their site.",
  },
];

export const processSteps = [
  {
    index: "01",
    title: "Brief",
    text: "We settle who the site is for, what it needs to say and what the visitor should do next.",
  },
  {
    index: "02",
    title: "Design",
    text: "Layout, typography and tone are set before the build, so decisions are made once.",
  },
  {
    index: "03",
    title: "Build",
    text: "Clean, responsive code with motion that supports the content rather than decorating it.",
  },
  {
    index: "04",
    title: "Launch",
    text: "Tested across devices and handed over in a state you can maintain.",
  },
] as const;

export const capabilities = [
  {
    title: "Front-end",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Motion"],
  },
  {
    title: "Back-end & data",
    items: ["Node.js", "Express", "PostgreSQL", "Supabase"],
  },
  {
    title: "AI & conversation",
    items: ["Chatbot design", "FAQ & knowledge setup", "Website integration"],
  },
] as const;

/**
 * Frequently asked questions. Every answer restates what the services above
 * already say: no timelines, prices or results are promised here.
 */
export const faq = [
  {
    q: "What do I need to get started?",
    a: "A short brief is enough: what the business or project is, who the visitors are, what you want them to do, and any deadline. A link to a site you like the look of helps too.",
  },
  {
    q: "What’s the difference between a website and a landing page?",
    a: "A website has several pages and is designed around your content as a whole. A landing page is a single page with one job: explain an offer and make the next step obvious.",
  },
  {
    q: "What can the AI chatbot actually do?",
    a: "It is set up with your own FAQs and business information and placed on your site. It answers what it has been given, is clear about what it can’t help with, and points people to a real person when needed. It isn’t a fully autonomous agent.",
  },
  {
    q: "Do you promise sales or rankings?",
    a: "No. A website can’t honestly offer that. What you get is careful design, clean engineering and a clear description of what has been built.",
  },
  {
    q: "How do we start?",
    a: "Send a short message through the contact page with the brief above, and we’ll take it from there.",
  },
] as const;
