"use client";

import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import type { ReactNode } from "react";

/**
 * Site-wide motion setup.
 *
 * - `reducedMotion="user"` makes every Motion animation respect the visitor's
 *   OS "reduce motion" setting (transforms are skipped, opacity still fades).
 * - `LazyMotion` loads only the animation features the site uses, keeping the
 *   initial JavaScript small. Components use the lightweight `m` element.
 *   (The Experiments page imports the full `motion` element for drag/reorder.)
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>{children}</LazyMotion>
    </MotionConfig>
  );
}
