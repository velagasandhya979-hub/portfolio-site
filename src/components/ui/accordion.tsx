"use client";

import { useId, useState } from "react";

type AccordionItem = { q: string; a: string };

/**
 * Accordion, one panel open at a time. Each question is a real <button> with
 * aria-expanded/aria-controls; the answer is a labelled region. Height
 * animates in CSS (grid rows), and the closed panel is visibility:hidden so
 * its contents can't be tabbed into.
 */
export function Accordion({
  items,
  defaultOpen = 0,
}: {
  items: AccordionItem[];
  defaultOpen?: number | null;
}) {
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
                className="group flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left"
              >
                <span className="text-lg font-semibold leading-snug tracking-tight transition-colors duration-200 group-hover:text-[var(--accent)]">
                  {item.q}
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className={`size-5 shrink-0 text-[var(--accent)] transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <path d="M8 2.5v11M2.5 8h11" />
                </svg>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              data-open={isOpen}
              className="acc-panel"
            >
              <div className="overflow-hidden">
                <p className="prose-copy pb-6">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
