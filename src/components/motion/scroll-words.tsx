"use client";

import { m, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

type ScrollWordsProps = {
  text: string;
  className?: string;
};

/**
 * A statement whose words brighten one by one as the reader scrolls past —
 * the reading pace is controlled by the scroll position itself.
 * The full sentence is real text in the DOM, so screen readers and search
 * engines read it normally. Reduced-motion users see it fully lit (via CSS).
 */
export function ScrollWords({ text, className }: ScrollWordsProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.5"],
  });

  const words = text.split(" ");

  return (
    <p ref={ref} className={className}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`}>
          <Word
            progress={scrollYProgress}
            range={[i / words.length, (i + 1) / words.length]}
          >
            {word}
          </Word>{" "}
        </span>
      ))}
    </p>
  );
}

function Word({
  children,
  progress,
  range,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.2, 1]);

  // Reduced motion is handled in CSS ([data-scroll-word] in globals.css),
  // not here: reading the preference during render makes the server and
  // client output differ, and React can't repair a mismatched style attribute.
  return (
    <m.span data-motion data-scroll-word className="inline-block" style={{ opacity }}>
      {children}
    </m.span>
  );
}
