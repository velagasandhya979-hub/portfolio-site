"use client";

import { useEffect } from "react";

/**
 * Shown when something unexpected fails while rendering a page.
 * In this version of Next.js the recovery callback is `retry` (it re-fetches
 * and re-renders the segment), not the older `reset`.
 */
export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    // Logged to the browser console only. The error details are never shown
    // to the visitor, so nothing internal leaks into the page.
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="flex flex-1 flex-col">
      <section data-band="yellow" className="band flex flex-1 items-center">
        <div className="wrap py-40">
          <p className="eyebrow">Something went wrong</p>
          <h1 className="display-lg mt-8 max-w-[14ch]">That didn&rsquo;t load.</h1>
          <p className="prose-copy mt-8">
            An unexpected error stopped this page from displaying. Trying again
            usually fixes it.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            className="mt-10 h-12 cursor-pointer rounded-full bg-ink px-7 text-sm font-semibold text-paper transition-colors hover:bg-blue"
          >
            Try again
          </button>
        </div>
      </section>
    </main>
  );
}
