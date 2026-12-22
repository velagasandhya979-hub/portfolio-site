import type { ComponentPropsWithoutRef } from "react";
import type { ShapeName } from "@/components/scene/shapes";

export type Tone = "base" | "alt" | "ember";

type SectionProps = ComponentPropsWithoutRef<"section"> & {
  /** Which band this section sits on: the page background, the alternate one, or the ember call-to-action band (see [data-band] in globals.css). */
  tone?: Tone;
  /** A 3D object for the pixel scene to build in the empty space at the section's top right. */
  journey?: ShapeName;
  /** Size and offset of that space, when the section has more or less room than usual. */
  journeyClassName?: string;
};

/**
 * A page section on one of the three bands; their colours follow the light or
 * dark theme. The colour sits on a layer under the section (see band-section
 * in globals.css), so the 3D pixel scene can sit between it and the content.
 */
export function Section({ tone = "base", className = "", journey, journeyClassName = "mt-1.5 size-20 lg:mt-3 lg:size-24 xl:size-32", children, ...rest }: SectionProps) {
  return (
    <section data-band={tone} className={`band-section ${className}`} {...rest}>
      {journey ? (
        <div aria-hidden="true" className="wrap pointer-events-none absolute inset-x-0 top-0 flex justify-end">
          <div data-journey={journey} className={journeyClassName} />
        </div>
      ) : null}
      {children}
    </section>
  );
}
