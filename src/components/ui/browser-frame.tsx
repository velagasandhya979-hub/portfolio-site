import type { ReactNode } from "react";

/**
 * A plain browser window around a screenshot or artwork: a title bar with
 * three dots and an empty address pill (no invented URLs), then the content.
 */
export function BrowserFrame({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden rounded-xl border border-line bg-white ${className}`}>
      <div aria-hidden="true" className="flex items-center gap-2 border-b border-line bg-mist px-4 py-3">
        <span className="size-2.5 rounded-full bg-line" />
        <span className="size-2.5 rounded-full bg-line" />
        <span className="size-2.5 rounded-full bg-line" />
        <span className="ml-3 h-5 max-w-56 flex-1 rounded bg-white" />
      </div>
      <div className="aspect-[16/10]">{children}</div>
    </div>
  );
}
