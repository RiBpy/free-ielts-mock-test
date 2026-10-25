import { AlertTriangle, Info, CircleCheck, CircleX } from "lucide-react";
import { cn } from "@/lib/cn";

const TONES = {
  info: { box: "border-accent-100 bg-accent-50 text-accent-900", Icon: Info },
  warning: { box: "border-[#f2e0b5] bg-warning-50 text-[#5c3d00]", Icon: AlertTriangle },
  danger: { box: "border-[#f1cfcb] bg-danger-50 text-[#6e1c17]", Icon: CircleX },
  success: { box: "border-[#cfe8d7] bg-success-50 text-[#164d2a]", Icon: CircleCheck },
};

export function Alert({ tone = "info", title, children, className, role }) {
  const { box, Icon } = TONES[tone];
  return (
    <div
      role={role ?? (tone === "danger" ? "alert" : "status")}
      className={cn("flex gap-3 rounded-md border px-4 py-3 text-sm", box, className)}
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className="leading-6">{children}</div>
      </div>
    </div>
  );
}
