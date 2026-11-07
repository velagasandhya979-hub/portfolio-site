"use client";

import Image from "next/image";
import { useId } from "react";

type CharacterIllustrationProps = {
  /**
   * Replace the bundled placeholder artwork with the final character
   * illustration. A transparent PNG/WebP works best. When provided, the
   * placeholder SVG is not rendered at all.
   */
  src?: string;
  alt?: string;
  className?: string;
};

/**
 * Signature character — PHASE 1 PLACEHOLDER ARTWORK.
 *
 * The final deliverable is a half-body 2D illustration of a developer in
 * black techwear with a laptop and floating interface panels. Until that
 * artwork exists, this layered SVG stands in so the composition, layering
 * and animation behaviour can be built and tested.
 *
 * Layers are grouped (glow / figure / laptop / panels) so they can be
 * driven independently by the hero scroll sequence.
 */
export function CharacterIllustration({
  src,
  alt = "Illustrated developer character holding a laptop",
  className,
}: CharacterIllustrationProps) {
  const id = useId();
  const chrome = `chrome-${id}`;
  const rim = `rim-${id}`;
  const glow = `glow-${id}`;
  const screen = `screen-${id}`;

  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        width={760}
        height={900}
        priority
        className={className}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 640 760"
      role="img"
      aria-label={alt}
      className={className}
      fill="none"
      data-placeholder="character-artwork"
    >
      <defs>
        <radialGradient id={glow} cx="50%" cy="42%" r="55%">
          <stop offset="0" stopColor="#8CABC0" stopOpacity="0.22" />
          <stop offset="0.55" stopColor="#8CABC0" stopOpacity="0.06" />
          <stop offset="1" stopColor="#8CABC0" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={chrome} x1="180" y1="150" x2="520" y2="700">
          <stop offset="0" stopColor="#2E323B" />
          <stop offset="0.4" stopColor="#171A20" />
          <stop offset="0.75" stopColor="#0F1116" />
          <stop offset="1" stopColor="#1C1F26" />
        </linearGradient>

        <linearGradient id={rim} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="#8CABC0" stopOpacity="0" />
          <stop offset="0.55" stopColor="#8CABC0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#F3F3F0" stopOpacity="0.75" />
        </linearGradient>

        <linearGradient id={screen} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A9C6D8" stopOpacity="0.9" />
          <stop offset="0.5" stopColor="#8CABC0" stopOpacity="0.4" />
          <stop offset="1" stopColor="#8CABC0" stopOpacity="0.05" />
        </linearGradient>
      </defs>

      {/* Atmosphere */}
      <ellipse cx="330" cy="330" rx="290" ry="300" fill={`url(#${glow})`} />
      <g opacity="0.35" stroke="#C5C8CE" className="motion-spin-slow">
        <ellipse cx="330" cy="360" rx="268" ry="268" strokeOpacity="0.08" />
        <ellipse
          cx="330"
          cy="360"
          rx="268"
          ry="96"
          strokeOpacity="0.1"
          transform="rotate(-16 330 360)"
        />
      </g>

      {/* Floating interface panels */}
      <g className="hero__panel">
        <g transform="translate(26 322)" className="motion-float" style={{ animationDelay: "-1.5s" }}>
          <rect
            width="132"
            height="92"
            rx="14"
            fill="#0E1015"
            fillOpacity="0.72"
            stroke="#C5C8CE"
            strokeOpacity="0.16"
          />
          <circle cx="18" cy="19" r="3" fill="#8CABC0" />
          <rect x="30" y="15.5" width="52" height="5" rx="2.5" fill="#C5C8CE" fillOpacity="0.3" />
          <rect x="18" y="36" width="96" height="4" rx="2" fill="#C5C8CE" fillOpacity="0.14" />
          <rect x="18" y="48" width="72" height="4" rx="2" fill="#C5C8CE" fillOpacity="0.14" />
          <rect x="18" y="66" width="44" height="4" rx="2" fill="#8CABC0" fillOpacity="0.55" />
        </g>

        <g transform="translate(478 288)" className="motion-float" style={{ animationDelay: "-4s" }}>
          <rect
            width="140"
            height="104"
            rx="16"
            fill="#0E1015"
            fillOpacity="0.72"
            stroke="#C5C8CE"
            strokeOpacity="0.16"
          />
          <text
            x="18"
            y="30"
            fill="#8CABC0"
            fontSize="10"
            letterSpacing="2"
            fontFamily="var(--font-mono), monospace"
          >
            INTERFACE
          </text>
          <rect x="18" y="46" width="104" height="5" rx="2.5" fill="#C5C8CE" fillOpacity="0.22" />
          <rect x="18" y="60" width="76" height="5" rx="2.5" fill="#C5C8CE" fillOpacity="0.12" />
          <rect x="18" y="78" width="34" height="10" rx="5" fill="#8CABC0" fillOpacity="0.35" />
        </g>

        <g transform="translate(512 552)" className="motion-float" style={{ animationDelay: "-2.75s" }}>
          <rect
            width="112"
            height="72"
            rx="12"
            fill="#0E1015"
            fillOpacity="0.6"
            stroke="#C5C8CE"
            strokeOpacity="0.14"
          />
          <text
            x="16"
            y="28"
            fill="#F3F3F0"
            fontSize="9"
            fillOpacity="0.55"
            letterSpacing="1.8"
            fontFamily="var(--font-mono), monospace"
          >
            NEXT.JS
          </text>
          <rect x="16" y="42" width="66" height="4" rx="2" fill="#C5C8CE" fillOpacity="0.16" />
          <rect x="16" y="54" width="42" height="4" rx="2" fill="#8CABC0" fillOpacity="0.4" />
        </g>
      </g>

      {/* Figure */}
      <g>
        {/* Hair silhouette (textured) */}
        <g fill={`url(#${chrome})`}>
          <ellipse cx="330" cy="206" rx="92" ry="76" />
          <circle cx="258" cy="176" r="30" />
          <circle cx="288" cy="146" r="28" />
          <circle cx="327" cy="136" r="30" />
          <circle cx="366" cy="146" r="27" />
          <circle cx="396" cy="176" r="29" />
          <circle cx="247" cy="216" r="24" />
          <circle cx="413" cy="216" r="23" />
          <circle cx="268" cy="252" r="18" />
          <circle cx="392" cy="252" r="17" />
        </g>
        <g stroke="#8CABC0" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round">
          <path d="M286 132c14-9 34-10 48-2" />
          <path d="M254 168c8-12 20-19 32-21" />
          <path d="M374 138c12 5 21 14 24 24" />
        </g>

        {/* Neck */}
        <path d="M306 268h48v46a24 24 0 0 1-48 0z" fill="#101218" />

        {/* Face — kept semi-abstract, rim-lit rather than photographic */}
        <path
          d="M330 196c34 0 56 24 56 60 0 42-26 74-56 74s-56-32-56-74c0-36 22-60 56-60Z"
          fill="#1A1D24"
        />
        <path
          d="M378 248c6 44-12 78-38 86 30-2 52-32 52-70 0-14-5-27-14-36Z"
          fill={`url(#${rim})`}
          opacity="0.35"
        />

        {/* Visor — keeps the face abstract but intentional */}
        <path
          d="M288 258h84"
          stroke="#8CABC0"
          strokeOpacity="0.5"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M288 258h84"
          stroke="#0A0C10"
          strokeOpacity="0.55"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Shoulders / techwear jacket */}
        <path
          d="M330 330c78 0 132 34 156 96 20 52 30 132 32 214H142c2-82 12-162 32-214 24-62 78-96 156-96Z"
          fill={`url(#${chrome})`}
        />
        <path
          d="M470 448c18 56 26 132 28 208h-56c-2-84-8-152-22-204 18-8 34-9 50-4Z"
          fill={`url(#${rim})`}
          opacity="0.16"
        />

        {/* Collar — open V-neck rather than a bow-tie shape */}
        <path d="M330 330 272 362 330 468 388 362Z" fill="#0A0C10" />
        <path
          d="M272 362 330 468M388 362 330 468"
          stroke="#C5C8CE"
          strokeOpacity="0.16"
          strokeWidth="1.2"
        />
        <path d="M330 356v112" stroke="#C5C8CE" strokeOpacity="0.08" />

        {/* Laptop (screen glow + deck) */}
        <g>
          <rect
            x="216"
            y="470"
            width="228"
            height="158"
            rx="10"
            fill="#0B0C0F"
            stroke="#C5C8CE"
            strokeOpacity="0.22"
          />
          <rect x="226" y="480" width="208" height="138" rx="5" fill={`url(#${screen})`} opacity="0.5" />
          <g fill="#0B0C0F" fillOpacity="0.55">
            <rect x="242" y="500" width="86" height="6" rx="3" />
            <rect x="242" y="518" width="126" height="6" rx="3" />
            <rect x="254" y="536" width="98" height="6" rx="3" />
            <rect x="254" y="554" width="64" height="6" rx="3" />
            <rect x="242" y="572" width="110" height="6" rx="3" />
          </g>
          <path d="M204 628h252l30 44H174l30-44Z" fill="#15171D" stroke="#C5C8CE" strokeOpacity="0.2" />
          <path d="M232 636h196" stroke="#C5C8CE" strokeOpacity="0.14" strokeLinecap="round" />

          {/* Gloved hands */}
          <rect x="186" y="596" width="44" height="34" rx="14" fill="#101218" stroke="#C5C8CE" strokeOpacity="0.14" />
          <rect x="430" y="596" width="44" height="34" rx="14" fill="#101218" stroke="#C5C8CE" strokeOpacity="0.14" />
        </g>

        {/* Screen spill onto the jacket */}
        <ellipse
          cx="330"
          cy="640"
          rx="150"
          ry="46"
          fill="#8CABC0"
          opacity="0.1"
          className="motion-pulse"
        />
      </g>
    </svg>
  );
}
