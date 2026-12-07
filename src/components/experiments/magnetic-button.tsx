"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { useRef, type PointerEvent } from "react";

/**
 * A button that leans toward the cursor as it approaches.
 * Spring physics smooth the movement; the pull is capped so it never leaves
 * its stage. Nothing about the button's function depends on the effect, and
 * it is switched off entirely for reduced-motion users.
 */
export function MagneticButton() {
  const stageRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 180, damping: 14, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 180, damping: 14, mass: 0.4 });

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (reduce || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    // Pull a third of the way toward the cursor, capped.
    x.set(Math.max(-48, Math.min(48, dx * 0.33)));
    y.set(Math.max(-32, Math.min(32, dy * 0.33)));
  }

  function release() {
    x.set(0);
    y.set(0);
  }

  return (
    <div
      ref={stageRef}
      onPointerMove={onPointerMove}
      onPointerLeave={release}
      className="flex h-full min-h-72 items-center justify-center"
    >
      <motion.button
        type="button"
        style={{ x: springX, y: springY }}
        whileTap={{ scale: 0.94 }}
        className="h-16 cursor-pointer rounded-full bg-pearl px-10 text-sm font-medium text-void transition-colors hover:bg-ice-bright"
      >
        Come closer
      </motion.button>
    </div>
  );
}
