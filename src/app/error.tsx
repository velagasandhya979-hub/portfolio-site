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
      <section data-band="sand" className="band flex flex-1 items-center">
        <div className="wrap py-24 sm:py-32">
          <p className="eyebrow">Something went wrong</p>
          <h1 className="title-xl mt-5 max-w-2xl">That didn&rsquo;t load.</h1>
          <p className="lead mt-6">
            An unexpected error stopped this page from displaying. Trying again
            usually fixes it.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            className="mt-9 h-12 cursor-pointer rounded-lg bg-ember px-6 text-[0.95rem] font-bold text-ink transition-colors duration-200 hover:bg-ink hover:text-paper"
          >
            Try again
          </button>
        </div>
      </section>
    </main>
  );
}
