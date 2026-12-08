"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import type { PointerEvent } from "react";

const spring = { stiffness: 180, damping: 18, mass: 0.5 };

/**
 * 3D tilt card: the card leans toward the mouse and an amber marker slides
 * the other way for depth. Decorative; the content is plain text.
 */
export function TiltPanel() {
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [10, -10]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-12, 12]), spring);
  const markX = useSpring(useTransform(px, [0, 1], [14, -14]), spring);
  const markY = useSpring(useTransform(py, [0, 1], [14, -14]), spring);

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
        data-band="navy"
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="band relative overflow-hidden rounded-xl p-8 sm:p-10"
      >
        <motion.span
          aria-hidden="true"
          data-parallax
          style={{ x: markX, y: markY }}
          className="absolute right-8 top-8 size-14 rounded-full bg-amber"
        />
        <p className="eyebrow relative">Hover me</p>
        <p className="relative mt-16 max-w-xs text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
          Cards that lean toward you.
        </p>
      </motion.div>
    </div>
  );
}
