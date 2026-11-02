export const profile = {
  name: "Sandhya Velaga",
  role: "Frontend Developer",
  tagline:
    "I build fast, accessible interfaces with React, Next.js and TypeScript — with a soft spot for clean design systems.",
  location: "India",
  email: "velagasandhya979@gmail.com",
  links: [
    { label: "GitHub", href: "https://github.com/velagasandhya979-hub" },
    { label: "Email", href: "mailto:velagasandhya979@gmail.com" },
  ],
};

export const skills = [
  "TypeScript",
  "React",
  "Next.js",
  "Tailwind CSS",
  "Node.js",
  "Git",
  "Figma",
  "Accessibility",
];

export type Project = {
  title: string;
  description: string;
  tags: string[];
  href?: string;
};

export const projects: Project[] = [
  {
    title: "Portfolio Site",
    description:
      "This site — a statically generated Next.js portfolio with a fully custom Tailwind design system.",
    tags: ["Next.js", "TypeScript", "Tailwind"],
  },
  {
    title: "Project Two",
    description:
      "A short, concrete sentence about the problem this project solved and what you personally built.",
    tags: ["React", "API"],
  },
  {
    title: "Project Three",
    description:
      "Another project placeholder. Swap in real work as you add it — cards are driven by the projects array.",
    tags: ["Design", "UI"],
  },
];
