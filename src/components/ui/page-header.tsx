import type { CSSProperties, ReactNode } from "react";
import { SectionLabel } from "@/components/ui/section-label";

type PageHeaderProps = {
  index: string;
  label: string;
  /** Title lines. Wrap emphasised words in <em> for the italic accent. */
  title: ReactNode[];
  intro?: ReactNode;
};

/**
 * Shared opening for inner pages. Entrance is CSS-only (see `.rise*` in
 * globals.css) so it never depends on JavaScript.
 */
export function PageHeader({ index, label, title, intro }: PageHeaderProps) {
  return (
    <header className="wrap pt-40 pb-16 sm:pt-48 sm:pb-24">
      <SectionLabel index={index} className="rise">
        {label}
      </SectionLabel>

      <h1 className="display-xl mt-10 max-w-[16ch] text-pearl">
        {title.map((line, i) => (
          <span key={i} className="block overflow-hidden pb-[0.1em]">
            <span className="rise-line" style={{ "--d": `${120 + i * 110}ms` } as CSSProperties}>
              {line}
            </span>{" "}
          </span>
        ))}
      </h1>

      {intro ? (
        <p
          className="prose-copy rise mt-10"
          style={{ "--d": `${200 + title.length * 110}ms` } as CSSProperties}
        >
          {intro}
        </p>
      ) : null}
    </header>
  );
}
