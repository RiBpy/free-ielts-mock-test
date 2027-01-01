import { CalendarDays, Clock, ListOrdered, Gauge } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { MODULES, MODULE_ORDER } from "@/lib/tests/test-data";
import { MODULE_ICONS } from "@/components/home/ModuleCards";
import { ButtonLink } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { ProgressBadge } from "@/components/mock/ProgressBadge";
import { ModuleActions } from "@/components/mock/ModuleActions";
import { GENERATORS } from "@/lib/ai/generate";
import { newestDay } from "@/lib/tests/daily";

export const metadata = { title: "Choose a mock test" };

function questionLabel(test) {
  if (test.questionCount) return `${test.questionCount} questions`;
  if (test.module === "writing") return "Task 1 (150+ words) and Task 2 (250+ words)";
  if (test.module === "speaking") return `${test.parts.length} parts, recorded`;
  return "";
}

export default function MockTestPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Choose a module</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">
        Each test can be taken in <strong className="font-medium text-ink">exam mode</strong>, which follows the real timing and playback
        rules, or <strong className="font-medium text-ink">practice mode</strong>, which relaxes them. You choose the mode on the next screen.
      </p>
      <p className="mt-2 max-w-2xl text-ink-soft">
        Two new Listening tests are added every day; you can take today's and yesterday's. Pick a test, or press{" "}
        <strong className="font-medium text-ink">Random new test</strong> for one you have not taken yet. For Writing, <strong className="font-medium text-ink">New AI test</strong> writes
        brand-new tasks for you.
      </p>
      <Alert tone="info" className="mt-6 max-w-3xl">
        Your answers are saved in this browser while you work, so you can recover a test if the page reloads. They are lost if you clear
        your browser data or switch devices.
      </Alert>

      <div className="mt-10 space-y-12">
        {MODULE_ORDER.map((id) => {
          const m = MODULES[id];
          const Icon = MODULE_ICONS[id];
          const latest = newestDay(m.tests);
          return (
            <section key={id} id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-md bg-accent-50 text-accent-700">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h2 id={`${id}-heading`} className="text-xl font-semibold">
                      {m.name}
                    </h2>
                    <p className="text-sm text-ink-muted">
                      {m.format} · {m.tests.length} tests
                    </p>
                  </div>
                </div>
                <ModuleActions module={id} testIds={m.tests.map((t) => t.id)} aiTests={Boolean(GENERATORS[id])} />
              </div>
              <ul className="mt-4 grid gap-4 md:grid-cols-2">
                {m.tests.map((t) => (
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
                        <Clock className="size-4 text-ink-muted" aria-hidden />
                        <dt className="sr-only">Duration</dt>
                        <dd>{t.durationLabel}</dd>
                      </div>
                      <div className="flex items-center gap-2 sm:col-span-2">
                        <ListOrdered className="size-4 text-ink-muted" aria-hidden />
                        <dt className="sr-only">Questions</dt>
                        <dd>{questionLabel(t)}</dd>
                      </div>
                      <div className="flex items-center gap-2 sm:col-span-3">
                        <Gauge className="size-4 text-ink-muted" aria-hidden />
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
          );
        })}
      </div>
    </div>
  );
}
