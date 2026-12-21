import type { ComponentPropsWithoutRef } from "react";

export type Tone = "base" | "alt" | "ember";

type SectionProps = ComponentPropsWithoutRef<"section"> & {
  /** Which band this section sits on: the page background, the alternate one, or the ember call-to-action band (see [data-band] in globals.css). */
  tone?: Tone;
};

/** A page section on one of the three bands; their colours follow the light or dark theme. */
export function Section({ tone = "base", className = "", children, ...rest }: SectionProps) {
  return (
    <section data-band={tone} className={`band ${className}`} {...rest}>
      {children}
    </section>
  );
}
