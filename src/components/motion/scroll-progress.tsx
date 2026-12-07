"use client";

import { m, useScroll, useSpring } from "motion/react";

/** A one-pixel reading-progress line at the very top of the viewport. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <m.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[80] h-px origin-left bg-ice"
      style={{ scaleX }}
    />
  );
}
