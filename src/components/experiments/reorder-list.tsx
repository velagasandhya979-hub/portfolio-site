"use client";

import { Reorder } from "motion/react";
import { useState } from "react";

// Row colours avoid green: the list sits on a green band.
const tones = ["bg-yellow", "bg-orange", "bg-pink", "bg-cyan"];

/**
 * Drag-to-reorder list (the Framer "Interactive list" pattern).
 * Dragging is for pointer users; every row also has up/down buttons so the
 * order can be changed from a keyboard or screen reader.
 */
export function ReorderList({ initial }: { initial: string[] }) {
  const [items, setItems] = useState(initial);

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
  };

  return (
    <Reorder.Group
      as="ol"
      axis="y"
      values={items}
      onReorder={setItems}
      aria-label="Reorderable list"
      className="flex flex-col gap-3"
    >
      {items.map((item, i) => (
        <Reorder.Item
          key={item}
          value={item}
          whileDrag={{ scale: 1.03, boxShadow: "0 18px 40px -18px rgba(20,19,17,0.5)" }}
          className={`${tones[initial.indexOf(item) % tones.length]} flex cursor-grab items-center justify-between gap-4 rounded-2xl px-5 py-4 text-ink active:cursor-grabbing`}
        >
          <span className="font-display text-xl font-bold tracking-tight">
            <span className="mr-3 font-mono text-xs">{String(i + 1).padStart(2, "0")}</span>
            {item}
          </span>
          <span className="flex gap-2">
            <button
              type="button"
              onClick={() => move(i, -1)}
              disabled={i === 0}
              aria-label={`Move ${item} up`}
              className="grid size-9 cursor-pointer place-items-center rounded-full bg-ink text-paper disabled:opacity-30"
            >
              <svg viewBox="0 0 16 16" className="size-4 -rotate-90" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2.5 8h10.5M9 4l4 4-4 4" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => move(i, 1)}
              disabled={i === items.length - 1}
              aria-label={`Move ${item} down`}
              className="grid size-9 cursor-pointer place-items-center rounded-full bg-ink text-paper disabled:opacity-30"
            >
              <svg viewBox="0 0 16 16" className="size-4 rotate-90" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2.5 8h10.5M9 4l4 4-4 4" />
              </svg>
            </button>
          </span>
        </Reorder.Item>
      ))}
    </Reorder.Group>
  );
}
