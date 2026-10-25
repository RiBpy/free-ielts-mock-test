"use client";

import { useRef } from "react";
import { cn } from "@/lib/cn";

/**
 * Controlled tab list with arrow-key navigation (WAI-ARIA tabs pattern).
 * items: [{ id, label, badge? }]
 */
export function Tabs({ items, value, onChange, label, className, idPrefix = "tab" }) {
  const refs = useRef([]);

  function onKeyDown(e, index) {
    let next = null;
    if (e.key === "ArrowRight") next = (index + 1) % items.length;
    if (e.key === "ArrowLeft") next = (index - 1 + items.length) % items.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = items.length - 1;
    if (next !== null) {
      e.preventDefault();
      refs.current[next]?.focus();
      onChange(items[next].id);
    }
  }

  return (
    <div role="tablist" aria-label={label} className={cn("relative flex gap-1 overflow-x-auto", className)}>
      {items.map((item, i) => {
        const selected = item.id === value;
        return (
          <button
            key={item.id}
            ref={(el) => (refs.current[i] = el)}
            role="tab"
            type="button"
            id={`${idPrefix}-${item.id}`}
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel-${item.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              selected ? "bg-accent-50 text-accent-700" : "text-ink-soft hover:bg-line/60 hover:text-ink",
            )}
          >
            {item.label}
            {item.badge}
          </button>
        );
      })}
    </div>
  );
}
