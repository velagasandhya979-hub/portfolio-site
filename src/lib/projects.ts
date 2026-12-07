export type ProjectImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type Project = {
  slug: string;
  index: string;
  name: string;
  category: string;
  /** One-line positioning statement. */
  line: string;
  /** Short, accurate description for cards, metadata and the case-study cover. */
  summary: string;
  art: "silk" | "estate";
  /** Colour theme of this project's card. */
  tone: "coral" | "indigo";

  /**
   * Everything below is OPTIONAL and only rendered when provided.
   * Add a field only once it has been confirmed against the real project —
   * the case-study page never invents content to fill a gap.
   */
  /** Real screenshot. When set it replaces the abstract placeholder art. */
  image?: ProjectImage;
  overview?: string[];
  status?: string; // e.g. "Live", "In progress", "Concept"
  role?: string; // your actual contribution
  year?: string;
  liveUrl?: string; // must be https
  features?: string[]; // only features that are genuinely implemented
  stack?: string[]; // only technologies actually used
};

export const projects: Project[] = [
  {
    slug: "sandya-silks",
    index: "01",
    name: "Sandya Silks",
    category: "Handloom / retail website",
    line: "Heritage handlooms, presented for the modern world.",
    summary:
      "A website for a handloom retailer, designed to present the collection with clarity and let the textiles take centre stage.",
    art: "silk",
    tone: "coral",
    overview: [
      "Sandya Silks sells handloom products from a physical store where stock changes often. The website is designed around that reality: a collection that is easy to browse by category, presented so the fabric and craft come first.",
    ],
  },
  {
    slug: "chandras-estates",
    index: "02",
    name: "Chandras Estates",
    category: "Real estate website",
    line: "Property presented with calm, architectural clarity.",
    summary:
      "A real estate website with a calm, architectural presentation — clear typography, generous space and easy-to-follow browsing.",
    art: "estate",
    tone: "indigo",
    overview: [
      "Chandras Estates is a real estate website. The design direction is refined and property-focused: strong imagery, clear typography and spacious layouts that make browsing straightforward.",
    ],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getNextProject(slug: string): Project {
  const i = projects.findIndex((project) => project.slug === slug);
  return projects[(i + 1) % projects.length];
}
