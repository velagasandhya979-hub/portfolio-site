import type { ComponentPropsWithoutRef } from "react";

export type Tone = "paper" | "sand" | "ink" | "ember";

type SectionProps = ComponentPropsWithoutRef<"section"> & {
  /** Which colour band this section sits on (see [data-band] in globals.css). */
  tone?: Tone;
};

/** A page section on one of the four background colours. */
export function Section({ tone = "paper", className = "", children, ...rest }: SectionProps) {
  return (
    <section data-band={tone} className={`band ${className}`} {...rest}>
      {children}
    </section>
  );
}
