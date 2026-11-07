"use client";

import {
  createElement,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";

type Variant = "up" | "fade" | "clip";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Stagger in milliseconds. */
  delay?: number;
  variant?: Variant;
  as?: ElementType;
  id?: string;
};

/**
 * Reveals content once it enters the viewport.
 *
 * Content is only hidden while scripts are available (`@media (scripting: enabled)`
 * in globals.css), so the page stays readable without JavaScript.
 * `prefers-reduced-motion` disables the transition in CSS.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  variant = "up",
  as = "div",
  id,
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            observer.disconnect();
          }
        }
      },
      {
        // The large top margin reveals anything the reader has already
        // scrolled past — without it, a jump to the bottom of the page
        // (End key, anchor link, restored scroll) skips sections and leaves
        // them hidden forever.
        rootMargin: "100000px 0px -10% 0px",
        threshold: 0.12,
      },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return createElement(
    as,
    {
      ref,
      id,
      "data-reveal": variant,
      "data-reveal-shown": shown,
      className,
      style: { "--reveal-delay": `${delay}ms` } as CSSProperties,
    },
    children,
  );
}
