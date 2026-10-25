"use client";

/** Inline text box for completion questions. */
export function GapInput({ number, value, onChange, onFocus, disabled, className = "" }) {
  return (
    <span className="mx-0.5 inline-flex items-baseline gap-1 align-baseline">
      <span className="num-badge" aria-hidden>
        {number}
      </span>
      <input
        id={`q-${number}`}
        type="text"
        inputMode="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        maxLength={60}
        aria-label={`Question ${number}`}
        value={value ?? ""}
        disabled={disabled}
        onFocus={() => onFocus?.(number)}
        onChange={(e) => onChange(number, e.target.value)}
        className={`h-8 w-36 rounded border border-line-strong bg-surface px-2 text-sm focus:border-accent-500 focus:outline-none disabled:bg-canvas sm:w-40 ${className}`}
      />
    </span>
  );
}

/** Replace {n} tokens in a line with gap inputs (or selects, via renderGap). */
export function renderLineWithGaps(line, renderGap) {
  const parts = line.split(/(\{\d+\})/g);
  return parts.map((part, i) => {
    const m = part.match(/^\{(\d+)\}$/);
    if (m) return <span key={i}>{renderGap(Number(m[1]))}</span>;
    return <span key={i}>{part}</span>;
  });
}
