"use client";

import {
  m,
  useMotionValue,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { createContext, useContext, useRef, type ReactNode } from "react";

type StackContext = { progress: MotionValue<number>; total: number };
const Stack = createContext<StackContext | null>(null);

/**
 * Scroll card stack (the Framer "Scroll Card Stack" pattern).
 *
 * On wide screens each card sticks near the top and the next one slides over
 * it while the earlier cards shrink slightly. On smaller screens it is just
 * a normal list (see the max-width rule for [data-scroll-scale] in
 * globals.css and the `lg:` prefix on `sticky`). The cards' content stays
 * ordinary server-rendered HTML.
 */
export function StackList({ children, total, className = "" }: { children: ReactNode; total: number; className?: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  return (
    <Stack.Provider value={{ progress: scrollYProgress, total }}>
      <ul ref={ref} className={`flex flex-col gap-6 lg:gap-0 ${className}`}>
        {children}
      </ul>
    </Stack.Provider>
  );
}

export function StackCard({ index, children }: { index: number; children: ReactNode }) {
  const context = useContext(Stack);
  const fallback = useMotionValue(0);
  const total = context?.total ?? 1;
  const progress = context?.progress ?? fallback;

  // Cards earlier in the stack shrink a little more as later ones cover them.
  const target = 1 - 0.045 * (total - 1 - index);
  const scale = useTransform(progress, [Math.min(index / total, 0.95), 1], [1, target]);

  return (
    <li className="lg:sticky lg:pb-10" style={{ top: `calc(6rem + ${index} * 1.1rem)` }}>
      <m.div data-scroll-scale data-motion style={{ scale, transformOrigin: "50% 0%" }}>
        {children}
      </m.div>
    </li>
  );
}
