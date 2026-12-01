"use client";

import { use, useEffect, useState } from "react";
import { loadReport } from "@/lib/storage/local";
import { ReportShell } from "@/components/report/ReportShell";
import { ObjectiveReport } from "@/components/report/ObjectiveReport";
import { WritingReport } from "@/components/report/WritingReport";
import { ButtonLink } from "@/components/ui/Button";

// Reading reports saved before Reading was retired still open; Speaking reports cannot.
const VIEWS = {
  listening: ObjectiveReport,
  reading: ObjectiveReport,
  writing: WritingReport,
};

export default function ReportPage({ params }) {
  const { id } = use(params);
  const [state, setState] = useState({ loading: true, report: null });

  useEffect(() => {
    setState({ loading: false, report: loadReport(id) });
  }, [id]);

  if (state.loading) {
    return <div className="mx-auto max-w-5xl px-4 py-16 text-sm text-ink-muted sm:px-6">Loading report…</div>;
  }
  if (!state.report) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <h1 className="text-2xl font-semibold">Report not found</h1>
        <p className="mt-2 text-ink-soft">
          Reports are stored only in the browser where the test was taken. This one may have been deleted, or your browser data may have been cleared.
        </p>
        <ButtonLink href="/reports" variant="secondary" className="mt-6">
          See saved reports
        </ButtonLink>
      </div>
    );
  }
  const View = VIEWS[state.report.module];
  return (
    <ReportShell report={state.report}>
      {View ? (
        <View report={state.report} />
      ) : (
        <p className="text-ink-soft">The Speaking test is no longer offered on this site, so this report can no longer be shown. Use Download data to keep a copy of it.</p>
      )}
    </ReportShell>
  );
}
