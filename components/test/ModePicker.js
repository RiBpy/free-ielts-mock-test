"use client";

import { cn } from "@/lib/cn";

/** Radio cards for choosing exam or practice mode. options: [{ id, title, points: [] }] */
export function ModePicker({ value, onChange, options, name = "mode" }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">Choose a mode</legend>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {options.map((o) => (
          <label
            key={o.id}
            className={cn(
              "flex cursor-pointer gap-3 rounded-lg border p-4 transition-colors",
              value === o.id ? "border-accent-500 bg-accent-50/60" : "border-line bg-surface hover:border-line-strong",
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.id}
              checked={value === o.id}
              onChange={() => onChange(o.id)}
              className="mt-1 size-4 accent-accent-600"
            />
            <span>
              <span className="block font-medium">{o.title}</span>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-sm leading-6 text-ink-soft">
                {o.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
