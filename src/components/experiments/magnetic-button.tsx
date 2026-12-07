"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import type { PointerEvent, ReactNode } from "react";

/**
 * Magnetic wrapper (the Framer "Magnetic" pattern): the child drifts toward
 * the mouse while it is nearby, then springs home. Mouse only; the child
 * stays an ordinary link or button, so keyboard and touch work as usual.
 * Reduced-motion visitors get no drift (see [data-parallax] in globals.css).
 */
export function Magnetic({ children }: { children: ReactNode }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - (rect.left + rect.width / 2)) * 0.35);
    y.set((event.clientY - (rect.top + rect.height / 2)) * 0.35);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div className="inline-block p-8" onPointerMove={onMove} onPointerLeave={reset}>
      <motion.div data-parallax style={{ x: sx, y: sy }}>
        {children}
      </motion.div>
    </div>
  );
}
