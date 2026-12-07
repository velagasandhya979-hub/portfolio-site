import type { ReactNode } from "react";

/** "02 ——— Selected work": the marker that opens every section. */
export function SectionLabel({
  index,
  children,
  className = "",
}: {
  index: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <span className="font-mono text-xs text-ice">{index}</span>
      <span className="h-px w-10 bg-silver/25" aria-hidden="true" />
      <span className="eyebrow">{children}</span>
    </div>
  );
}
