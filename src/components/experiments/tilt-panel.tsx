"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import type { PointerEvent } from "react";

/**
 * A panel that tilts in 3D toward the pointer, with a soft light that follows
 * it. Rotation is spring-driven; the light is a motion template, so neither
 * re-renders React while the pointer moves.
 */
export function TiltPanel() {
  const reduce = useReducedMotion();

  // Pointer position inside the panel, 0..1.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  const rotateY = useSpring(useTransform(px, [0, 1], [-12, 12]), {
    stiffness: 160,
    damping: 18,
  });
  const rotateX = useSpring(useTransform(py, [0, 1], [10, -10]), {
    stiffness: 160,
    damping: 18,
  });

  const lightX = useTransform(px, (v) => `${v * 100}%`);
  const lightY = useTransform(py, (v) => `${v * 100}%`);
  const light = useMotionTemplate`radial-gradient(240px circle at ${lightX} ${lightY}, rgba(169,198,216,0.22), transparent 70%)`;

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (reduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  }

  function release() {
    px.set(0.5);
    py.set(0.5);
  }

  return (
    <div
      onPointerMove={onPointerMove}
      onPointerLeave={release}
      className="flex h-full min-h-72 items-center justify-center [perspective:900px]"
    >
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative h-52 w-72 overflow-hidden border border-silver/20 bg-graphite/50 p-6"
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: light }}
        />
        <p className="eyebrow relative">Interface study</p>
        <p className="relative mt-16 font-display text-3xl leading-tight text-pearl">
          Depth, from a <em className="italic text-ice-bright">pointer.</em>
        </p>
      </motion.div>
    </div>
  );
}
