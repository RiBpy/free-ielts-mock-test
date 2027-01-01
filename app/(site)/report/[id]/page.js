"use client";

import { use, useEffect, useState } from "react";
import { loadReport } from "@/lib/storage/local";
import { ReportShell } from "@/components/report/ReportShell";
import { ObjectiveReport } from "@/components/report/ObjectiveReport";
import { WritingReport } from "@/components/report/WritingReport";
import { SpeakingReport } from "@/components/report/SpeakingReport";
import { ButtonLink } from "@/components/ui/Button";

// Listening is the only test now. Reports saved from the earlier tests still open.
const VIEWS = {
  listening: ObjectiveReport,
  reading: ObjectiveReport,
  writing: WritingReport,
  speaking: SpeakingReport,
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
      <View report={state.report} />
    </ReportShell>
  );
}
