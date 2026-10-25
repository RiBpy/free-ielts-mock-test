import { cn } from "@/lib/cn";

export function Card({ className, as: Tag = "div", ...props }) {
  return <Tag className={cn("rounded-lg border border-line bg-surface", className)} {...props} />;
}

export function CardHeader({ className, ...props }) {
  return <div className={cn("border-b border-line px-5 py-4", className)} {...props} />;
}

export function CardBody({ className, ...props }) {
  return <div className={cn("px-5 py-4", className)} {...props} />;
}
