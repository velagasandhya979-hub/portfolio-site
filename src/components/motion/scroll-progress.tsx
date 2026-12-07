"use client";

import { m, useScroll, useSpring } from "motion/react";

/** A thin reading-progress bar at the very top of the viewport. */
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
      className="rainbow-bar fixed inset-x-0 top-0 z-[80] h-1.5 origin-left"
      style={{ scaleX }}
    />
  );
}
