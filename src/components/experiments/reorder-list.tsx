"use client";

import { Reorder } from "motion/react";
import { useState } from "react";

/**
 * Drag-to-reorder list. Dragging is for pointer users; every row also has
 * up/down buttons so the order can be changed from a keyboard or screen reader.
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

  const buttonClass =
    "grid size-9 cursor-pointer place-items-center rounded-md bg-fg text-surface transition-colors duration-200 hover:bg-ember hover:text-ink disabled:cursor-not-allowed disabled:bg-line disabled:text-muted";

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
          whileDrag={{ scale: 1.02 }}
          className="flex cursor-grab items-center justify-between gap-4 rounded-lg border border-line bg-raised px-5 py-4 text-fg active:cursor-grabbing"
        >
          <span className="text-lg font-semibold tracking-tight">
            <span className="mr-3 font-mono text-xs font-medium text-muted">
              {String(i + 1).padStart(2, "0")}
            </span>
            {item}
          </span>
          <span className="flex gap-2">
            <button
              type="button"
              onClick={() => move(i, -1)}
              disabled={i === 0}
              aria-label={`Move ${item} up`}
              className={buttonClass}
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
              className={buttonClass}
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
