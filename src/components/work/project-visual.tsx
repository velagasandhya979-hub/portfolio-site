import Image from "next/image";
import type { Project } from "@/lib/projects";

/** True while a project has no real screenshot and shows the abstract artwork. */
export function isPlaceholder(project: Project): boolean {
  return !project.image;
}

// Warp stripes for the handloom art, in the brand colours. Fixed values (no
// randomness) so the server and the browser render identically.
const stripeColours = ["#4B3FEF", "#FAF8F3", "#FFC83D", "#0E1230", "#FF5B3F"];
const stripes = Array.from({ length: 16 }, (_, i) => ({
  x: i * 25,
  fill: stripeColours[i % stripeColours.length],
}));
const diamondColours = ["#FF5B3F", "#FFC83D", "#A39DFF"];
const diamonds = Array.from({ length: 10 }, (_, i) => ({ x: i * 40 + 20, fill: diamondColours[i % diamondColours.length] }));

function SilkArt() {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="h-full w-full">
      <rect width="400" height="300" fill="#FAF8F3" />
      {stripes.map((stripe) => (
        <rect key={stripe.x} x={stripe.x} y="0" width="25" height="300" fill={stripe.fill} />
      ))}
      {/* Woven weft lines */}
      <g stroke="#0E1230" strokeOpacity="0.12" strokeWidth="1">
        {Array.from({ length: 15 }, (_, i) => (
          <path key={i} d={`M0 ${i * 20 + 10}H400`} />
        ))}
      </g>
      {/* Zari border */}
      <rect y="214" width="400" height="86" fill="#0E1230" />
      <rect y="222" width="400" height="4" fill="#FFC83D" />
      <rect y="288" width="400" height="4" fill="#FFC83D" />
      {diamonds.map(({ x, fill }) => (
        <g key={x}>
          <path d={`M${x} 238 L${x + 14} 255 L${x} 272 L${x - 14} 255 Z`} fill={fill} />
          <circle cx={x} cy="255" r="4" fill="#FAF8F3" />
        </g>
      ))}
    </svg>
  );
}

function EstateArt() {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="h-full w-full">
      <rect width="400" height="300" fill="#E5E2FF" />
      <circle cx="318" cy="82" r="46" fill="#FF5B3F" />
      {/* Arched towers */}
      <path d="M40 300V150a50 50 0 0 1 100 0v150Z" fill="#FAF8F3" />
      <path d="M150 300V104a50 50 0 0 1 100 0v196Z" fill="#4B3FEF" />
      <path d="M260 300V176a50 50 0 0 1 100 0v124Z" fill="#0E1230" />
      {/* Windows */}
      <g fill="#FFC83D">
        <rect x="76" y="156" width="28" height="44" rx="14" />
        <rect x="76" y="220" width="28" height="44" rx="14" />
        <rect x="186" y="112" width="28" height="44" rx="14" />
        <rect x="186" y="176" width="28" height="44" rx="14" />
        <rect x="186" y="240" width="28" height="44" rx="14" />
        <rect x="296" y="184" width="28" height="44" rx="14" />
        <rect x="296" y="248" width="28" height="36" rx="14" />
      </g>
      <rect y="284" width="400" height="16" fill="#0E1230" />
    </svg>
  );
}

type ProjectVisualProps = {
  project: Project;
  priority?: boolean;
};

/**
 * The project's artwork. With a real screenshot (`project.image`) it renders
 * that; otherwise an abstract, clearly-placeholder illustration in the
 * project's colours.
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
