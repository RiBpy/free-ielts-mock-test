"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { listReports, clearAllLocalData, isStorageAvailable } from "@/lib/storage/local";
import { formatBand } from "@/lib/scoring/ielts-bands";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Alert } from "@/components/ui/Alert";

const NAMES = { listening: "Listening", reading: "Reading", writing: "Writing", speaking: "Speaking" };

export default function ReportsPage() {
  const [reports, setReports] = useState(null);
  const [available, setAvailable] = useState(true);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    setAvailable(isStorageAvailable());
    setReports(listReports());
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">My reports</h1>
      <p className="mt-2 text-ink-soft">
        Reports and unfinished tests are stored only in this browser. They are not uploaded or backed up, so they will be lost if you clear your browser
        data, use a private window or change device. Use Print / PDF or Download data on a report to keep a copy.
      </p>
      {!available && (
        <Alert tone="warning" className="mt-6">
          Local storage is unavailable in this browser (it may be disabled or in private mode). Tests still work, but progress and reports cannot be saved.
        </Alert>
      )}

      {reports === null ? (
        <p className="mt-8 text-sm text-ink-muted">Loading…</p>
      ) : reports.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-line-strong bg-surface p-8 text-center">
          <p className="font-medium">No reports yet</p>
          <p className="mt-1 text-sm text-ink-soft">Finish a Listening test and its report will appear here.</p>
          <ButtonLink href="/mock-test" className="mt-4">
            Start a test
          </ButtonLink>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-line rounded-lg border border-line bg-surface">
          {reports.map((r) => (
            <li key={r.id}>
              <Link href={`/report/${r.id}`} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-canvas">
                <div>
                  <p className="font-medium">{r.title}</p>
                  <p className="text-sm text-ink-muted">
                    {NAMES[r.module]} · {new Date(r.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-ink-muted">Estimated band</p>
                  <p className="text-xl font-semibold tabular-nums">{formatBand(r.band)}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-10 border-t border-line pt-6">
        <h2 className="font-semibold">Clear local data</h2>
        <p className="mt-1 text-sm text-ink-soft">Remove every saved report and unfinished test from this browser.</p>
        <Button variant="secondary" className="mt-3" onClick={() => setConfirm(true)}>
          <Trash2 className="size-4" aria-hidden /> Clear all local data
        </Button>
      </div>

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Clear all local data?"
        description="All reports and unfinished tests saved in this browser will be permanently deleted."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirm(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                clearAllLocalData();
                setReports([]);
                setConfirm(false);
              }}
            >
              Clear data
            </Button>
          </>
        }
      />
    </div>
  );
}
