import { LoaderCircle } from "lucide-react";

export function SubmittingOverlay({ message = "Marking your answers…" }) {
  return (
    <div role="status" aria-live="assertive" className="fixed inset-0 z-50 grid place-items-center bg-canvas/80 backdrop-blur-sm">
      <div className="flex items-center gap-3 rounded-lg border border-line bg-surface px-5 py-4 shadow-sm">
        <LoaderCircle className="size-5 animate-spin text-accent-600" aria-hidden />
        <span className="text-sm font-medium">{message}</span>
      </div>
    </div>
  );
}
