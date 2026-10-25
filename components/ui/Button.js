import Link from "next/link";
import { cn } from "@/lib/cn";

const VARIANTS = {
  primary: "bg-accent-600 text-white hover:bg-accent-hover active:bg-accent-active disabled:bg-accent-200",
  secondary: "border border-line-strong bg-surface text-ink hover:bg-canvas active:bg-line disabled:text-ink-muted",
  ghost: "text-ink-soft hover:bg-line/60 hover:text-ink disabled:text-ink-muted",
  danger: "bg-danger-solid text-white hover:bg-danger-solid-hover disabled:opacity-50",
};

const SIZES = {
  sm: "h-8 px-3 text-sm gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2",
};

export function buttonClasses({ variant = "primary", size = "md", className } = {}) {
  return cn(
    "inline-flex items-center justify-center rounded-md font-medium transition-colors select-none",
    "disabled:cursor-not-allowed",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

export function Button({ variant, size, className, type = "button", ...props }) {
  return <button type={type} className={buttonClasses({ variant, size, className })} {...props} />;
}

export function ButtonLink({ variant, size, className, href, ...props }) {
  return <Link href={href} className={buttonClasses({ variant, size, className })} {...props} />;
}
