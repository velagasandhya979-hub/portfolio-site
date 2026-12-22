"use client";

import { useScroll, useSpring, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { useRef, type PointerEvent, type ReactNode } from "react";

const spring = { stiffness: 140, damping: 22, mass: 0.6 };

/**
 * Real depth for a screenshot: it leans back as it enters the screen, stands
 * up as it reaches the middle and tips away as it leaves, and it turns
 * towards the mouse. Children can stand in front with a `translateZ`.
 * `side` is the side of the page it sits on, so it always opens to the text.
 * With reduced motion it stays flat ([data-parallax] in globals.css).
 */
export function Depth({ children, side = "left", className = "" }: { children: ReactNode; side?: "left" | "right" | "centre"; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const turn = side === "left" ? 1 : side === "right" ? -1 : 0;
  const leanX = useSpring(0, spring);
  const leanY = useSpring(0, spring);
  const scrollX = useTransform(scrollYProgress, [0, 0.45, 0.6, 1], [22, 0, 0, -14]);
  const scrollY = useTransform(scrollYProgress, [0, 0.5, 1], [16 * turn, 7 * turn, 2 * turn]);
  const rotateX = useTransform(() => scrollX.get() + leanX.get());
  const rotateY = useTransform(() => scrollY.get() + leanY.get());
  const scale = useTransform(scrollYProgress, [0, 0.45], [0.9, 1]);

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const r = event.currentTarget.getBoundingClientRect();
    leanX.set((0.5 - (event.clientY - r.top) / r.height) * 10);
    leanY.set(((event.clientX - r.left) / r.width - 0.5) * 14);
  };
  const reset = () => {
    leanX.set(0);
    leanY.set(0);
  };

  return (
    <div ref={ref} className={`[perspective:1300px] ${className}`} onPointerMove={onMove} onPointerLeave={reset}>
      <m.div data-parallax style={{ rotateX, rotateY, scale, transformStyle: "preserve-3d" }}>
        {children}
      </m.div>
    </div>
  );
}
