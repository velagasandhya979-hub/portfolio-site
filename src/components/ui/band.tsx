import type { ReactNode } from "react";

/** Section colour themes (see [data-band] in globals.css). */
export type Tone = "paper" | "ink" | "indigo" | "coral" | "sun" | "lilac" | "peach";

type BandProps = {
  tone: Tone;
  children: ReactNode;
  className?: string;
  id?: string;
  "aria-labelledby"?: string;
  "aria-label"?: string;
};

/** A full-width section that paints its own colour theme. */
export function Band({ tone, children, className = "", ...rest }: BandProps) {
  return (
    <section data-band={tone} className={`band relative ${className}`} {...rest}>
      {children}
    </section>
  );
}
