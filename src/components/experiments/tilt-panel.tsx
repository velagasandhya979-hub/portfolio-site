"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import type { PointerEvent } from "react";

const spring = { stiffness: 180, damping: 18, mass: 0.5 };

/**
 * 3D tilt card (the Framer "Tilt" pattern): the card leans toward the mouse
 * and a soft highlight follows it. Decorative; the content is plain text.
 */
export function TiltPanel() {
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [11, -11]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-13, 13]), spring);
  const gx = useTransform(px, (v) => v * 100);
  const gy = useTransform(py, (v) => v * 100);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(251,246,236,0.55), transparent 55%)`;

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  };

  const reset = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div className="[perspective:1000px]" onPointerMove={onMove} onPointerLeave={reset}>
      <motion.div
        data-parallax
        data-band="indigo"
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="band relative overflow-hidden rounded-[2rem] p-8 sm:p-10"
      >
        <motion.div aria-hidden="true" className="absolute inset-0" style={{ background: glare }} />
        <p className="eyebrow relative">Hover me</p>
        <p className="relative mt-16 font-display text-4xl font-extrabold leading-none tracking-[-0.04em] sm:text-5xl">
          Cards that lean toward you.
        </p>
      </motion.div>
    </div>
  );
}
