import { cn } from "@/lib/cn";

const TONES = {
  neutral: "bg-canvas text-ink-soft border-line",
  accent: "bg-accent-50 text-accent-700 border-accent-100",
  success: "bg-success-50 text-success-700 border-success-200",
  danger: "bg-danger-50 text-danger-700 border-danger-200",
  warning: "bg-warning-50 text-warning-700 border-warning-200",
};

export function Badge({ tone = "neutral", className, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
}
