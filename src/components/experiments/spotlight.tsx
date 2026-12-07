"use client";

import { motion, useMotionTemplate, useMotionValue } from "motion/react";
import type { PointerEvent } from "react";

/**
 * Hover mask reveal (the Framer "Hover Mask Effect" pattern): a second,
 * colourful layer is revealed through a circle that follows the mouse. The
 * words are identical on both layers, and the top layer is hidden from
 * assistive tech, so the content is read once.
 */
export function Spotlight() {
  const x = useMotionValue(-300);
  const y = useMotionValue(-300);
  const mask = useMotionTemplate`radial-gradient(circle 150px at ${x}px ${y}px, #000 97%, transparent 100%)`;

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
    "absolute inset-0 grid place-items-center p-8 text-center font-display text-[clamp(2.25rem,6vw,5.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]";

  return (
    <div
      onPointerMove={onMove}
      onPointerLeave={leave}
      className="relative min-h-72 overflow-hidden rounded-[2rem] bg-paper-deep text-ink sm:min-h-96"
    >
      <p className={textClass}>{words}</p>
      <motion.p
        aria-hidden="true"
        className={`${textClass} bg-violet text-yellow`}
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      >
        {words}
      </motion.p>
    </div>
  );
}
