"use client";

/** Drop-down used for matching, headings, map labels and summary boxes. */
export function LetterSelect({ number, keys, value, onChange, onFocus, disabled, label }) {
  return (
    <select
      id={`q-${number}`}
      aria-label={label ?? `Question ${number}`}
      value={value ?? ""}
      disabled={disabled}
      onFocus={() => onFocus?.(number)}
      onChange={(e) => onChange(number, e.target.value)}
      className="h-8 min-w-20 rounded border border-line-strong bg-surface px-2 text-sm focus:border-accent-500 focus:outline-none"
    >
      <option value="">—</option>
      {keys.map((k) => (
        <option key={k} value={k}>
          {k}
        </option>
      ))}
    </select>
  );
}
