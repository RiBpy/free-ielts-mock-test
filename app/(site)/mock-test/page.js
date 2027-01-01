import Link from "next/link";
import { CalendarDays, Clock, ListOrdered, Gauge } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { MODULES } from "@/lib/tests/test-data";
import { ButtonLink } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { ProgressBadge } from "@/components/mock/ProgressBadge";
import { ModuleActions } from "@/components/mock/ModuleActions";
import { newestDay } from "@/lib/tests/daily";

export const metadata = { title: "Listening mock tests" };

const { id, format, tests } = MODULES.listening;

export default function MockTestPage() {
  const latest = newestDay(tests);
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Listening mock tests</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">
        Each test can be taken in <strong className="font-medium text-ink">exam mode</strong>, which follows the real timing and playback
        rules, or <strong className="font-medium text-ink">practice mode</strong>, which relaxes them. You choose the mode on the next screen.
      </p>
      <p className="mt-2 max-w-2xl text-ink-soft">Two new tests are added every day, and you can take today&apos;s and yesterday&apos;s.</p>
      <Alert tone="info" className="mt-6 max-w-3xl">
        Your answers are saved in this browser while you work, so you can recover a test if the page reloads. They are lost if you clear
        your browser data or switch devices.
      </Alert>

      <section aria-labelledby="tests-heading" className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="tests-heading" className="text-xl font-semibold">
              Choose a test
            </h2>
            <p className="text-sm text-ink-muted">{format}</p>
          </div>
          <ModuleActions module={id} testIds={tests.map((t) => t.id)} />
        </div>
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {tests.map((t) => (
            <li key={t.id} className="flex flex-col rounded-lg border border-line bg-surface p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold">{t.title}</h3>
                <ProgressBadge module={id} testId={t.id} />
              </div>
              {t.daily && t.daily === latest && (
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge tone="accent">
                    <CalendarDays className="size-3.5" aria-hidden /> Newest
                  </Badge>
                </div>
              )}
              <p className="mt-1 text-sm leading-6 text-ink-soft">{t.summary}</p>
              <dl className="mt-4 grid gap-2 text-sm text-ink-soft sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <Clock className="size-4 shrink-0 text-ink-muted" aria-hidden />
                  <dt className="sr-only">Duration</dt>
                  <dd>{t.durationLabel}</dd>
                </div>
                <div className="flex items-center gap-2 sm:col-span-2">
                  <ListOrdered className="size-4 shrink-0 text-ink-muted" aria-hidden />
                  <dt className="sr-only">Questions</dt>
                  <dd>{t.questionCount} questions</dd>
                </div>
                <div className="flex items-center gap-2 sm:col-span-3">
                  <Gauge className="size-4 shrink-0 text-ink-muted" aria-hidden />
                  <dt className="sr-only">Difficulty</dt>
                  <dd>{t.difficulty}</dd>
                </div>
              </dl>
              <div className="mt-5 flex flex-1 items-end">
                <ButtonLink href={`/test/${id}/${t.id}`} size="md">
                  Open test
                </ButtonLink>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-12 border-t border-line pt-6 text-ink-soft">
        Preparing for Writing or Speaking? Read the{" "}
        <Link href="/writing" className="font-medium text-accent-700 underline">
          Writing sample answers
        </Link>{" "}
        and{" "}
        <Link href="/speaking" className="font-medium text-accent-700 underline">
          Speaking sample answers
        </Link>
        .
      </p>
    </div>
  );
}
