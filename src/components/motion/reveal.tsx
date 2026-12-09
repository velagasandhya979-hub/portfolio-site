"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode, type Ref } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Stagger, in seconds. */
  delay?: number;
  as?: "div" | "p" | "h1" | "h2" | "h3" | "li" | "span" | "section" | "ul";
  id?: string;
};

/**
 * Fades its content in (with a small upward move) once it scrolls into view.
 * Runs once. Deliberately subtle.
 *
 * Visible by default: the server HTML never hides anything, so content shows
 * at first paint even on a slow phone or with scripts off. After hydration,
 * only blocks that are still below the fold are hidden, and they fade in as
 * they arrive. Anything already on screen is left alone. The styles live in
 * globals.css under "Scroll reveal".
 */
export function Reveal({ children, className, delay = 0, as = "div", id }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Already on screen (or scrolled past): never hide what someone can see.
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    el.dataset.reveal = "hidden";
    const show = () => {
      el.dataset.reveal = "shown";
      observer.disconnect();
      el.removeEventListener("focusin", show);
    };
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && show(), {
      rootMargin: "0px 0px -10% 0px",
    });
    observer.observe(el);
    // Keyboard users can tab into a block that is only just on screen: show it at once.
    el.addEventListener("focusin", show);
    return () => {
      observer.disconnect();
      el.removeEventListener("focusin", show);
    };
  }, []);

  const Tag = as as ElementType;
  const style = delay ? ({ "--reveal-delay": `${delay}s` } as CSSProperties) : undefined;

  return (
    <Tag ref={ref as Ref<HTMLElement>} id={id} className={className} style={style}>
      {children}
    </Tag>
  );
}
