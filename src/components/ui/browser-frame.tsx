import type { ReactNode } from "react";

/**
 * A plain browser window around a screenshot: a title bar with three dots and
 * an address pill, then a 16:10 viewport. `label` is the real domain of the
 * page shown; leave it out and the pill stays empty (no invented URLs).
 */
export function BrowserFrame({
  children,
  label,
  className = "",
}: {
  children: ReactNode;
  label?: string;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden rounded-xl border border-line bg-white ${className}`}>
      <div aria-hidden="true" className="flex items-center gap-2 border-b border-line bg-mist px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-line" />
        <span className="size-2.5 rounded-full bg-line" />
        <span className="size-2.5 rounded-full bg-line" />
        <span className="ml-3 flex h-6 min-w-0 max-w-64 flex-1 items-center truncate rounded bg-white px-2.5 font-mono text-[0.68rem] text-slate">
          {label}
        </span>
      </div>
      <div className="relative aspect-[16/10] bg-mist">{children}</div>
    </div>
  );
}
