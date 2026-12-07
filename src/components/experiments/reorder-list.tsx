"use client";

import { Reorder } from "motion/react";
import { useState } from "react";

const initial = ["Brief", "Design", "Build", "Launch"];

/**
 * A list you can drag to reorder, built on Motion's Reorder components.
 * Dragging is a pointer feature, so each row also has up/down buttons —
 * the same interaction is available from the keyboard.
 */
export function ReorderList() {
  const [items, setItems] = useState(initial);

  function move(from: number, to: number) {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setItems(next);
  }

  return (
    <div className="flex h-full min-h-72 items-center justify-center py-8">
      <Reorder.Group
        axis="y"
        values={items}
        onReorder={setItems}
        className="w-full max-w-xs"
        aria-label="Reorderable steps"
      >
        {items.map((item, i) => (
          <Reorder.Item
            key={item}
            value={item}
            whileDrag={{ scale: 1.03, backgroundColor: "#252830" }}
            className="flex cursor-grab items-center justify-between border-b border-silver/15 bg-void py-4 pr-1 active:cursor-grabbing"
          >
            <span className="flex items-center gap-4">
              <span className="font-mono text-xs text-ice">0{i + 1}</span>
              <span className="font-display text-2xl text-pearl">{item}</span>
            </span>
            <span className="flex gap-1">
              <button
                type="button"
                aria-label={`Move ${item} up`}
                disabled={i === 0}
                onClick={() => move(i, i - 1)}
                className="size-8 cursor-pointer rounded-full text-smoke transition-colors hover:text-ice-bright disabled:cursor-default disabled:opacity-30"
              >
                ↑
              </button>
              <button
                type="button"
                aria-label={`Move ${item} down`}
                disabled={i === items.length - 1}
                onClick={() => move(i, i + 1)}
                className="size-8 cursor-pointer rounded-full text-smoke transition-colors hover:text-ice-bright disabled:cursor-default disabled:opacity-30"
              >
                ↓
              </button>
            </span>
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </div>
  );
}
