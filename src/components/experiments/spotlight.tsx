"use client";

import { motion, useMotionTemplate, useMotionValue } from "motion/react";
import type { PointerEvent } from "react";

/**
 * Hover reveal: a second, solid-colour layer is revealed through a circle
 * that follows the mouse. The words are identical on both layers, and the top
 * layer is hidden from assistive tech, so the content is read once.
 */
export function Spotlight() {
  const x = useMotionValue(-300);
  const y = useMotionValue(-300);
  // A hard-edged circle that follows the pointer (no gradients anywhere).
  const clip = useMotionTemplate`circle(140px at ${x}px ${y}px)`;

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set(event.clientX - rect.left);
    y.set(event.clientY - rect.top);
  };

  const leave = () => {
    x.set(-300);
    y.set(-300);
  };

  const words = "Move your mouse across me.";
  const textClass =
    "absolute inset-0 grid place-items-center p-8 text-center text-[clamp(1.75rem,4.5vw,3.5rem)] font-extrabold leading-[1.05] tracking-tight";

  return (
    <div
      onPointerMove={onMove}
      onPointerLeave={leave}
      className="relative min-h-64 overflow-hidden rounded-xl border border-line bg-mist text-navy sm:min-h-80"
    >
      <p className={textClass}>{words}</p>
      <motion.p
        aria-hidden="true"
        className={`${textClass} bg-violet text-white`}
        style={{ clipPath: clip }}
      >
        {words}
      </motion.p>
    </div>
  );
}
