"use client";

import { useRef, useState } from "react";

type Step = { index: string; title: string; text: string };

// Large numerals on paper cards: only hues that keep >= 3:1 contrast on paper.
const numeralColours = ["text-red", "text-violet", "text-blue", "text-red"];

/**
 * Process steps (the Framer "Carousel" pattern).
 *
 * Small screens: a scroll-snap row you can swipe, scroll with a trackpad,
 * use arrow keys on (it is focusable), or step through with the buttons.
 * Wide screens: all four steps sit in a grid and the buttons disappear.
 * Plain scrolling, so it works with every assistive technology.
 */
export function ProcessCarousel({ steps }: { steps: readonly Step[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = () => {
    const el = listRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  };

  const step = (direction: 1 | -1) => {
    const el = listRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div>
      <ol
        ref={listRef}
        onScroll={update}
        tabIndex={0}
        aria-label="Process steps"
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth lg:grid lg:grid-cols-4 lg:overflow-visible"
      >
        {steps.map((item, i) => (
          <li
            key={item.index}
            data-band="paper"
            className="band flex min-h-72 w-[82%] shrink-0 snap-start flex-col gap-10 rounded-[1.75rem] p-7 sm:w-[46%] lg:w-auto"
          >
            <span className={`font-display text-7xl font-extrabold leading-none tracking-[-0.05em] ${numeralColours[i % numeralColours.length]}`}>
              {item.index}
            </span>
            <div>
              <h3 className="font-display text-3xl font-bold tracking-tight">{item.title}</h3>
              <p className="muted mt-3 text-base leading-relaxed">{item.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-6 flex gap-3 lg:hidden">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={atStart}
          aria-label="Previous steps"
          className="grid size-12 cursor-pointer place-items-center rounded-full bg-ink text-paper transition-opacity disabled:cursor-default disabled:opacity-30"
        >
          <svg viewBox="0 0 16 16" className="size-5 -scale-x-100" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2.5 8h10.5M9 4l4 4-4 4" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          disabled={atEnd}
          aria-label="Next steps"
          className="grid size-12 cursor-pointer place-items-center rounded-full bg-ink text-paper transition-opacity disabled:cursor-default disabled:opacity-30"
        >
          <svg viewBox="0 0 16 16" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2.5 8h10.5M9 4l4 4-4 4" />
          </svg>
        </button>
      </div>
    </div>
  );
}
