export type StickerShape =
  | "burst"
  | "flower"
  | "squiggle"
  | "blob"
  | "asterisk"
  | "ring";

/** A star-like burst. Computed once, with fixed precision so server and client agree. */
function burst(points: number, outer: number, inner: number): string {
  const step = Math.PI / points;
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = i * step - Math.PI / 2;
    const x = (50 + radius * Math.cos(angle)).toFixed(2);
    const y = (50 + radius * Math.sin(angle)).toFixed(2);
    d += `${i === 0 ? "M" : "L"}${x} ${y} `;
  }
  return `${d}Z`;
}

const BURST = burst(12, 48, 37);

const petals = Array.from({ length: 8 }, (_, i) => {
  const angle = (i * Math.PI) / 4;
  return {
    cx: (50 + 27 * Math.cos(angle)).toFixed(2),
    cy: (50 + 27 * Math.sin(angle)).toFixed(2),
  };
});

type StickerProps = {
  shape: StickerShape;
  /** Size and colour come from classes, e.g. "size-24 text-orange". */
  className?: string;
};

/**
 * Decorative shape, always hidden from assistive technology.
 * Fills use `currentColor`, so colour it with a text-* class.
 */
export function Sticker({ shape, className }: StickerProps) {
  const common = {
    viewBox: "0 0 100 100",
    "aria-hidden": true,
    focusable: false,
    className,
  } as const;

  switch (shape) {
    case "burst":
      return (
        <svg {...common} fill="currentColor">
          <path d={BURST} />
        </svg>
      );
    case "flower":
      return (
        <svg {...common} fill="currentColor">
          {petals.map((p) => (
            <circle key={`${p.cx}-${p.cy}`} cx={p.cx} cy={p.cy} r="19" />
          ))}
          <circle cx="50" cy="50" r="22" />
        </svg>
      );
    case "squiggle":
      return (
        <svg {...common} viewBox="0 0 120 40" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 20c8-18 16-18 24 0s16 18 24 0 16-18 24 0 16 18 24 0" />
        </svg>
      );
    case "blob":
      return (
        <svg {...common} fill="currentColor">
          <path d="M52 4c24 1 44 20 44 45 0 28-24 47-49 46C21 94 4 74 6 49 8 24 28 3 52 4Z" />
        </svg>
      );
    case "asterisk":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round">
          <path d="M50 10v80M15.4 30l69.2 40M15.4 70l69.2-40" />
        </svg>
      );
    case "ring":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="16">
          <circle cx="50" cy="50" r="38" />
        </svg>
      );
  }
}
