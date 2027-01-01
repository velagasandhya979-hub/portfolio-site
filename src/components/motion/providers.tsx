"use client";

import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { useEffect, type ReactNode } from "react";

/**
 * Site-wide motion setup.
 *
 * - `reducedMotion="user"` makes every Motion animation respect the visitor's
 *   OS "reduce motion" setting (transforms are skipped, opacity still fades).
 * - `LazyMotion` loads only the animation features the site uses, keeping the
 *   initial JavaScript small. Components use the lightweight `m` element.
 *   (The Experiments page imports the full `motion` element for drag/reorder.)
 * - Links within a page ("#…") glide to their place. Back, reload and opening
 *   another page go straight there.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const root = document.documentElement;

    function onClick(event: MouseEvent) {
      const link = (event.target as Element).closest("a");
      if (!link) return;
      const { hash, href, pathname, search } = window.location;
      if (link.hash && link.href.split("#")[0] === href.split("#")[0]) {
        root.setAttribute("data-glide", "");
        setTimeout(() => root.removeAttribute("data-glide"), 1000);
      } else if (hash && link.pathname !== pathname) {
        // With "#…" still in the address, Back would return to that spot
        // instead of where the visitor was.
        window.history.replaceState(null, "", pathname + search);
      }
    }

    // A plain <a href="#…"> adds a history entry without Next.js's data, and Back
    // to it would keep the wrong page on screen. Writing it again adds the data.
    function onPopState(event: PopStateEvent) {
      if (!event.state) window.history.replaceState(null, "", window.location.href);
    }

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>{children}</LazyMotion>
    </MotionConfig>
  );
}
