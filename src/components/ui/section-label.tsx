import type { ReactNode } from "react";

/** Small mono marker above a section heading. The dot takes the band's accent. */
export function SectionLabel({ children, index }: { children: ReactNode; index?: string }) {
  return (
    <p className="eyebrow flex items-center gap-3">
      <span aria-hidden="true" className="size-2.5 rounded-full bg-[color:var(--ring)]" />
      {index ? <span>{index}</span> : null}
      <span>{children}</span>
    </p>
  );
}
