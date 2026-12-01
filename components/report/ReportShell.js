"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Printer, RotateCcw, Shuffle, Sparkles, Trash2 } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Badge } from "@/components/ui/Badge";
import { deleteReport } from "@/lib/storage/local";
import { SITE } from "@/lib/site";

// Reading and Speaking are no longer offered, but reports saved earlier still open.
const MODULE_NAMES = { listening: "Listening", reading: "Reading", writing: "Writing", speaking: "Speaking" };
const CURRENT_MODULES = ["listening", "writing"];

function downloadJSON(report) {
  const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${report.module}-report-${report.createdAt.slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function ReportShell({ report, children }) {
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const date = new Date(report.createdAt);
  // A generated test cannot be retaken: its content exists only in the report.
  const generated = report.generated || report.testId?.startsWith("gen-");
  // Daily tests are replaced after a day, and Reading and Speaking are no longer offered.
  const retakable = !generated && !report.testId?.startsWith("daily-") && CURRENT_MODULES.includes(report.module);
  const otherTests = CURRENT_MODULES.includes(report.module) ? `/mock-test#${report.module}` : "/mock-test";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-accent-700">{MODULE_NAMES[report.module]} report</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{report.title}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            <span>
              {date.toLocaleDateString(undefined, { dateStyle: "medium" })}, {date.toLocaleTimeString(undefined, { timeStyle: "short" })}
            </span>
            {report.mode && <Badge>{report.mode === "exam" ? "Exam mode" : "Practice mode"}</Badge>}
            {report.variant && <Badge>{report.variant === "general" ? "General Training" : "Academic"}</Badge>}
            {generated && <Badge tone="accent">AI-generated test</Badge>}
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          {generated && report.module === "writing" ? (
            <ButtonLink href={`/test/${report.module}/ai?new=1`} variant="secondary" size="sm">
              <Sparkles className="size-4" aria-hidden /> New AI test
            </ButtonLink>
          ) : retakable ? (
            <ButtonLink href={`/test/${report.module}/${report.testId}`} variant="secondary" size="sm">
              <RotateCcw className="size-4" aria-hidden /> Retake
            </ButtonLink>
          ) : null}
          <ButtonLink href={otherTests} variant="secondary" size="sm">
            <Shuffle className="size-4" aria-hidden /> Different test
          </ButtonLink>
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer className="size-4" aria-hidden /> Print / PDF
          </Button>
          <Button variant="secondary" size="sm" onClick={() => downloadJSON(report)}>
            <Download className="size-4" aria-hidden /> Download data
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(true)} aria-label="Delete report">
            <Trash2 className="size-4" aria-hidden />
          </Button>
        </div>
      </div>

      <div className="mt-8 space-y-8">{children}</div>

      <p className="mt-12 border-t border-line pt-4 text-xs leading-5 text-ink-muted">
        All bands in this report are estimates produced by {SITE.name} for practice. They are not official IELTS scores and may differ from the result
        you would receive in an official test. {SITE.disclaimer.split(". ")[1]}.
      </p>

      <Dialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete this report?"
        description="It will be removed from this browser. This cannot be undone."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                deleteReport(report.id);
                router.replace("/reports");
              }}
            >
              Delete
            </Button>
          </>
        }
      />
    </div>
  );
}
