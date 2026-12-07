import Image from "next/image";
import { useId } from "react";
import type { Project } from "@/lib/projects";

/**
 * The visual for a project.
 *
 * Uses the real screenshot when `project.image` is set. Until then it draws
 * abstract, art-directed placeholder artwork (woven threads for the handloom
 * site, an architectural skyline for the real-estate site) — deliberately
 * not a fake screenshot of a UI that doesn't exist.
 */
export function ProjectVisual({
  project,
  priority = false,
}: {
  project: Project;
  priority?: boolean;
}) {
  if (project.image) {
    return (
      <Image
        src={project.image.src}
        alt={project.image.alt}
        width={project.image.width}
        height={project.image.height}
        priority={priority}
        sizes="(min-width: 1024px) 66vw, 100vw"
        className="h-full w-full object-cover"
      />
    );
  }

  return project.art === "silk" ? <SilkArt /> : <EstateArt />;
}

/** True when the project is still showing placeholder artwork. */
export function isPlaceholder(project: Project) {
  return !project.image;
}

function SilkArt() {
  const uid = useId();
  const bg = `silk-bg-${uid}`;
  const sheen = `silk-sheen-${uid}`;
  const weft = `silk-weft-${uid}`;

  // Warp threads: evenly spaced, every 6th slightly brighter.
  const threads = Array.from({ length: 72 }, (_, i) => i);
  // Diamond motifs running down the woven border.
  const motifs = Array.from({ length: 15 }, (_, i) => i);

  return (
    <svg
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="h-full w-full"
    >
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1b1e26" />
          <stop offset="1" stopColor="#0d0e12" />
        </linearGradient>
        <linearGradient id={sheen} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a9c6d8" stopOpacity="0" />
          <stop offset="0.5" stopColor="#a9c6d8" stopOpacity="0.1" />
          <stop offset="1" stopColor="#a9c6d8" stopOpacity="0" />
        </linearGradient>
        <pattern id={weft} width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 3h6" stroke="#c5c8ce" strokeOpacity="0.045" />
        </pattern>
      </defs>

      <rect width="1600" height="1000" fill={`url(#${bg})`} />

      {threads.map((i) => (
        <line
          key={i}
          x1={i * 22.5}
          x2={i * 22.5}
          y1="0"
          y2="1000"
          stroke="#c5c8ce"
          strokeOpacity={i % 6 === 0 ? 0.13 : 0.055}
        />
      ))}
      <rect width="1600" height="1000" fill={`url(#${weft})`} />

      {/* Woven border, as on the edge of a sari. */}
      <g>
        <rect x="1010" width="150" height="1000" fill="#8cabc0" fillOpacity="0.07" />
        <line x1="1010" x2="1010" y1="0" y2="1000" stroke="#a9c6d8" strokeOpacity="0.4" />
        <line x1="1160" x2="1160" y1="0" y2="1000" stroke="#a9c6d8" strokeOpacity="0.4" />
        <line x1="1022" x2="1022" y1="0" y2="1000" stroke="#a9c6d8" strokeOpacity="0.18" />
        <line x1="1148" x2="1148" y1="0" y2="1000" stroke="#a9c6d8" strokeOpacity="0.18" />
        {motifs.map((i) => (
          <path
            key={i}
            d={`M1085 ${i * 70 + 12} l26 26 l-26 26 l-26 -26 z`}
            fill="none"
            stroke="#a9c6d8"
            strokeOpacity="0.55"
          />
        ))}
      </g>

      <rect width="1600" height="1000" fill={`url(#${sheen})`} />
    </svg>
  );
}

function EstateArt() {
  const uid = useId();
  const bg = `estate-bg-${uid}`;
  const win = `estate-win-${uid}`;

  const buildings = [
    { x: 170, w: 230, h: 380 },
    { x: 430, w: 310, h: 560 },
    { x: 780, w: 190, h: 320 },
    { x: 1000, w: 350, h: 450 },
    { x: 1380, w: 190, h: 270 },
  ];
  const ground = 760;

  return (
    <svg
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="h-full w-full"
    >
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d0e12" />
          <stop offset="0.76" stopColor="#1c2028" />
          <stop offset="1" stopColor="#0b0c0f" />
        </linearGradient>
        <pattern id={win} width="26" height="34" patternUnits="userSpaceOnUse">
          <rect x="7" y="9" width="11" height="16" fill="#a9c6d8" fillOpacity="0.1" />
        </pattern>
      </defs>

      <rect width="1600" height="1000" fill={`url(#${bg})`} />

      {/* A single pale circle: low sun / moon. */}
      <circle cx="1180" cy="250" r="110" fill="none" stroke="#c5c8ce" strokeOpacity="0.2" />
      <circle cx="1180" cy="250" r="64" fill="#8cabc0" fillOpacity="0.07" />

      {buildings.map((b) => (
        <g key={b.x}>
          <rect
            x={b.x}
            y={ground - b.h}
            width={b.w}
            height={b.h}
            fill="#252830"
            fillOpacity="0.55"
            stroke="#c5c8ce"
            strokeOpacity="0.2"
          />
          <rect x={b.x} y={ground - b.h} width={b.w} height={b.h} fill={`url(#${win})`} />
          <line
            x1={b.x}
            x2={b.x + b.w}
            y1={ground - b.h + 14}
            y2={ground - b.h + 14}
            stroke="#a9c6d8"
            strokeOpacity="0.35"
          />
        </g>
      ))}

      <line x1="0" x2="1600" y1={ground} y2={ground} stroke="#c5c8ce" strokeOpacity="0.3" />
      {[1, 2, 3, 4, 5].map((n) => (
        <line
          key={n}
          x1="0"
          x2="1600"
          y1={ground + n * n * 9}
          y2={ground + n * n * 9}
          stroke="#c5c8ce"
          strokeOpacity={0.1 - n * 0.014}
        />
      ))}
    </svg>
  );
}
