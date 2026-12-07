"use client";

import { m } from "motion/react";
import type { ReactNode } from "react";

type Variant = "up" | "fade" | "mask";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Stagger, in seconds. */
  delay?: number;
  variant?: Variant;
  as?: "div" | "p" | "h1" | "h2" | "h3" | "li" | "span" | "section" | "ul";
  id?: string;
};

const tags = {
  div: m.div,
  p: m.p,
  h1: m.h1,
  h2: m.h2,
  h3: m.h3,
  li: m.li,
  span: m.span,
  section: m.section,
  ul: m.ul,
} as const;

const hidden: Record<Variant, Record<string, string | number>> = {
  up: { opacity: 0, y: 32 },
  fade: { opacity: 0 },
  mask: { clipPath: "inset(0 0 100% 0)", opacity: 0.001 },
};

const shown: Record<Variant, Record<string, string | number>> = {
  up: { opacity: 1, y: 0 },
  fade: { opacity: 1 },
  mask: { clipPath: "inset(0 0 0% 0)", opacity: 1 },
};

/**
 * Reveals its content once it scrolls into view. Runs once.
 *
 * `data-motion` lets the <noscript> rule in the root layout force the
 * content visible if JavaScript never runs, so nothing stays hidden.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  variant = "up",
  as = "div",
  id,
}: RevealProps) {
  const Tag = tags[as] as typeof m.div;

  return (
    <Tag
      id={id}
      data-motion
      className={className}
      initial={hidden[variant]}
      whileInView={shown[variant]}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </Tag>
  );
}
