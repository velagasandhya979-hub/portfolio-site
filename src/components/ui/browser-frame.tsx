import type { ReactNode } from "react";

/**
 * A plain browser window around a screenshot: a title bar with three dots and
 * an address pill, then a 16:10 viewport. `label` is the real domain of the
 * page shown; leave it out and there is no pill (no invented URLs).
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
    <div className={`overflow-hidden rounded-xl border border-ash bg-paper ${className}`}>
      <div aria-hidden="true" className="flex items-center gap-2 border-b border-ash bg-sand px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-ash" />
        <span className="size-2.5 rounded-full bg-ash" />
        <span className="size-2.5 rounded-full bg-ash" />
        {/* The address sits in an absolute layer so a long domain never widens
            the frame: it is cut off with an ellipsis on narrow phones. */}
        {label ? (
          <span className="relative ml-3 h-6 min-w-0 max-w-64 flex-1 rounded bg-paper">
            <span className="absolute inset-0 truncate px-2.5 font-mono text-[0.68rem] leading-6 text-stone">
              {label}
            </span>
          </span>
        ) : (
          <span className="h-6" />
        )}
      </div>
      <div className="relative aspect-[16/10] bg-sand">{children}</div>
    </div>
  );
}
