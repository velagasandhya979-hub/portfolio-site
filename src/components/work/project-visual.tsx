import Image from "next/image";
import type { Project } from "@/lib/projects";

/** True while a project has no real screenshot and shows the abstract artwork. */
export function isPlaceholder(project: Project): boolean {
  return !project.image;
}

// Warp stripes for the handloom art, in palette colours only. Fixed values (no
// randomness) so the server and the browser render identically.
const stripeColours = ["#1F4FDB", "#0B1B34", "#EEF2F8", "#1F4FDB", "#FFB020", "#0B1B34"];
const stripes = Array.from({ length: 16 }, (_, i) => ({
  x: i * 25,
  fill: stripeColours[i % stripeColours.length],
}));
const diamonds = Array.from({ length: 10 }, (_, i) => i * 40 + 20);

function SilkArt() {
  return (
    <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="h-full w-full">
      <rect width="400" height="250" fill="#EEF2F8" />
      {stripes.map((stripe) => (
        <rect key={stripe.x} x={stripe.x} y="0" width="25" height="250" fill={stripe.fill} />
      ))}
      {/* Zari border */}
      <rect y="170" width="400" height="80" fill="#0B1B34" />
      <rect y="178" width="400" height="4" fill="#FFB020" />
      <rect y="238" width="400" height="4" fill="#FFB020" />
      {diamonds.map((x) => (
        <g key={x}>
          <path d={`M${x} 194 L${x + 13} 210 L${x} 226 L${x - 13} 210 Z`} fill="#FFB020" />
          <circle cx={x} cy="210" r="3.5" fill="#0B1B34" />
        </g>
      ))}
    </svg>
  );
}

function EstateArt() {
  return (
    <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="h-full w-full">
      <rect width="400" height="250" fill="#EEF2F8" />
      <circle cx="320" cy="72" r="38" fill="#FFB020" />
      {/* Arched towers */}
      <path d="M40 250V130a50 50 0 0 1 100 0v120Z" fill="#FFFFFF" />
      <path d="M150 250V92a50 50 0 0 1 100 0v158Z" fill="#1F4FDB" />
      <path d="M260 250V156a50 50 0 0 1 100 0v94Z" fill="#0B1B34" />
      {/* Windows */}
      <g fill="#EEF2F8">
        <rect x="76" y="136" width="28" height="40" rx="14" />
        <rect x="76" y="192" width="28" height="40" rx="14" />
        <rect x="186" y="100" width="28" height="40" rx="14" />
        <rect x="186" y="156" width="28" height="40" rx="14" />
        <rect x="186" y="212" width="28" height="30" rx="14" />
        <rect x="296" y="164" width="28" height="40" rx="14" />
        <rect x="296" y="220" width="28" height="22" rx="11" />
      </g>
      <rect y="242" width="400" height="8" fill="#0B1B34" />
    </svg>
  );
}

type ProjectVisualProps = {
  project: Project;
  priority?: boolean;
};

/**
 * The project's artwork. With a real screenshot (`project.image`) it renders
 * that; otherwise an abstract, clearly-placeholder illustration in the site
 * palette.
 */
export function ProjectVisual({ project, priority = false }: ProjectVisualProps) {
  if (project.image) {
    return (
      <Image
        src={project.image.src}
        alt={project.image.alt}
        width={project.image.width}
        height={project.image.height}
        priority={priority}
        className="h-full w-full object-cover"
      />
    );
  }

  return project.art === "silk" ? <SilkArt /> : <EstateArt />;
}
