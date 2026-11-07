export type Project = {
  slug: string;
  index: string;
  name: string;
  category: string;
  line: string;
  href: string;
  art: "silk" | "estate";
};

/**
 * Only the two confirmed projects from the design specification.
 * Case-study routes arrive in a later phase — links point at /work until then.
 */
export const projects: Project[] = [
  {
    slug: "sandya-silks",
    index: "01",
    name: "Sandya Silks",
    category: "Handloom / retail website",
    line: "Heritage handlooms, presented for the modern world.",
    href: "/work",
    art: "silk",
  },
  {
    slug: "chandras-estates",
    index: "02",
    name: "Chandras Estates",
    category: "Real estate website",
    line: "Property presented with calm, architectural clarity.",
    href: "/work",
    art: "estate",
  },
];
