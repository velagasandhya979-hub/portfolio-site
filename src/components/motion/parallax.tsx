"use client";

import { m, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

type ParallaxLayerProps = {
  children: ReactNode;
  className?: string;
  /** Vertical travel in percent of the element's own height. */
  distance?: number;
  /** Scale up slightly so the moving edges never show. */
  scale?: number;
};

/**
 * Moves its children at a different pace from the page as it crosses the
 * viewport. Transform-only, so it stays cheap. Disabled for reduced motion
 * in CSS ([data-parallax] in globals.css) to avoid a server/client mismatch.
 */
export function ParallaxLayer({
  children,
  className,
  distance = 8,
  scale = 1,
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [`${-distance}%`, `${distance}%`]);

  return (
    <div ref={ref} className={className}>
      <m.div data-parallax className="h-full w-full" style={{ y, scale }}>
        {children}
      </m.div>
    </div>
  );
}
