import type { CSSProperties } from "react";
import type { Tone } from "@/components/ui/band";
import { Sticker } from "@/components/ui/sticker";

type TickerProps = {
  items: readonly string[];
  /** Colour theme of the strip (see [data-band] in globals.css). */
  band?: Tone;
  reverse?: boolean;
  /** Seconds for one full loop. Bigger is slower. */
  speed?: number;
  className?: string;
};

// Star colours step through the spectrum, so the strip reads as a rainbow.
// (Blue and violet are left out: they would vanish on the deep bands.)
const starColours = ["text-red", "text-orange", "text-yellow", "text-green", "text-cyan", "text-pink"];

function Set({ items, duplicate = false }: { items: readonly string[]; duplicate?: boolean }) {
  return (
    <ul
      aria-hidden={duplicate ? true : undefined}
      className={`flex shrink-0 items-center motion-reduce:flex-wrap ${duplicate ? "ticker-dup" : ""}`}
    >
      {items.map((item, i) => (
        <li key={item} className="flex items-center">
          <span className="px-5 font-display text-[clamp(1.75rem,4vw,3.5rem)] font-extrabold uppercase leading-none tracking-[-0.02em] sm:px-8">
            {item}
          </span>
          <Sticker
            shape="burst"
            className={`spin-slow size-7 sm:size-9 ${starColours[i % starColours.length]}`}
          />
        </li>
      ))}
    </ul>
  );
}

/**
 * Endless horizontal ticker (the Framer "Ticker" pattern).
 * Pure CSS: it pauses on hover, and reduced-motion visitors get a static,
 * wrapped list instead of movement. The second copy is hidden from screen
 * readers so the content is announced once.
 */
export function Ticker({ items, band = "violet", reverse = false, speed = 38, className = "" }: TickerProps) {
  return (
    <div
      data-band={band}
      data-reverse={reverse}
      className={`ticker band overflow-hidden py-5 sm:py-6 ${className}`}
      style={{ "--ticker-speed": `${speed}s` } as CSSProperties}
    >
      <div className="ticker-track">
        <Set items={items} />
        <Set items={items} duplicate />
      </div>
    </div>
  );
}
