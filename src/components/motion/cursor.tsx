"use client";

import { m, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";

/**
 * Custom cursor follower (the Framer "Cursors" pattern).
 *
 * A small dot trails the mouse with a spring. Any element with a
 * `data-cursor="Label"` attribute turns it into a labelled bubble while the
 * pointer is over it. It only ever appears for a real mouse (touch and pen
 * never show it), is hidden for reduced-motion visitors via CSS, and never
 * replaces the native cursor, so nothing depends on it.
 */
export function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 520, damping: 42, mass: 0.35 });
  const sy = useSpring(y, { stiffness: 520, damping: 42, mass: 0.35 });
  const [label, setLabel] = useState<string | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x.set(event.clientX);
      y.set(event.clientY);
      setShown(true);
      const target =
        event.target instanceof Element ? event.target.closest("[data-cursor]") : null;
      setLabel(target?.getAttribute("data-cursor") ?? null);
    };
    const onLeave = () => setShown(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [x, y]);

  return (
    <m.div
      aria-hidden="true"
      data-cursor-follower
      className="pointer-events-none fixed left-0 top-0 z-[90]"
      style={{ x: sx, y: sy }}
    >
      <div
        className={`grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition-[width,height,background-color,opacity] duration-300 ease-out ${
          shown ? "opacity-100" : "opacity-0"
        } ${
          label
            ? "size-24 bg-orange text-ink"
            : "size-4 border-2 border-paper bg-ink"
        }`}
      >
        <span
          className={`font-mono text-[0.7rem] font-medium uppercase tracking-[0.12em] transition-opacity duration-200 ${
            label ? "opacity-100" : "opacity-0"
          }`}
        >
          {label}
        </span>
      </div>
    </m.div>
  );
}
