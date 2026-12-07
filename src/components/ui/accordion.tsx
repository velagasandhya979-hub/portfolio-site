"use client";

import { useId, useState } from "react";

type AccordionItem = { q: string; a: string };

/**
 * Accordion (the Framer "Accordion" pattern), one panel open at a time.
 * Each question is a real <button> with aria-expanded/aria-controls; the
 * answer is a labelled region. Height animates in CSS (grid rows), and the
 * closed panel is visibility:hidden so its contents can't be tabbed into.
 */
export function Accordion({ items, defaultOpen = 0 }: { items: AccordionItem[]; defaultOpen?: number | null }) {
  const base = useId();
  const [open, setOpen] = useState<number | null>(defaultOpen);

  return (
    <div className="border-t rule">
      {items.map((item, i) => {
        const isOpen = open === i;
        const buttonId = `${base}-b${i}`;
        const panelId = `${base}-p${i}`;

        return (
          <div key={item.q} className="border-b rule">
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
                className="group flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left sm:py-8"
              >
                <span className="font-display text-[clamp(1.35rem,3vw,2.5rem)] font-bold leading-tight tracking-[-0.025em]">
                  {item.q}
                </span>
                <span
                  aria-hidden="true"
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--fg)] text-[var(--bg)] transition-transform duration-500 group-hover:scale-110 sm:size-12"
                >
                  <svg
                    viewBox="0 0 16 16"
                    className={`size-5 transition-transform duration-500 ${isOpen ? "rotate-45" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  >
                    <path d="M8 2.5v11M2.5 8h11" />
                  </svg>
                </span>
              </button>
            </h3>
            <div id={panelId} role="region" aria-labelledby={buttonId} data-open={isOpen} className="acc-panel">
              <div className="overflow-hidden">
                <p className="prose-copy pb-8 sm:pb-10">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
