"use client";

import { GapInput, renderLineWithGaps } from "./GapInput";
import { OptionsBox } from "./OptionsBox";
import { LetterSelect } from "./LetterSelect";
import { LibraryPlan } from "@/components/test/figures/LibraryPlan";
import { cn } from "@/lib/cn";

const FIGURES = { "library-plan": LibraryPlan };

function GroupHeader({ group }) {
  return (
    <div className="mb-4">
      <h3 id={`${group.id}-title`} className="text-base font-semibold">
        {group.title}
      </h3>
      <p className="mt-1 text-sm leading-6 text-ink-soft">{group.instructions}</p>
      {group.wordLimitLabel && (
        <p className="mt-1 text-sm">
          Write <strong>{group.wordLimitLabel}</strong> for each answer.
        </p>
      )}
    </div>
  );
}

function Completion({ group, answers, onAnswer, onFocus, disabled }) {
  const gap = (n) => <GapInput number={n} value={answers[n]} onChange={onAnswer} onFocus={onFocus} disabled={disabled} />;
  const isForm = group.layout === "form";
  return (
    <div className="rounded-md border border-line bg-surface px-4 py-4 sm:px-5">
      {group.heading && <p className="mb-3 text-center font-semibold">{group.heading}</p>}
      <ul className={cn("space-y-2.5 text-sm leading-8", !isForm && group.layout === "notes" && "list-disc pl-5")}>
        {group.lines.map((line, i) => {
          if (line.startsWith("## ")) {
            return (
              <li key={i} className="-ml-5 list-none pt-2 font-semibold first:pt-0">
                {line.slice(3)}
              </li>
            );
          }
          if (isForm && line.includes(":")) {
            const idx = line.indexOf(":");
            return (
              <li key={i} className="grid gap-x-4 sm:grid-cols-[14rem_1fr]">
                <span className="text-ink-soft">{line.slice(0, idx)}</span>
                <span>{renderLineWithGaps(line.slice(idx + 1).trim(), gap)}</span>
              </li>
            );
          }
          return <li key={i}>{renderLineWithGaps(line, gap)}</li>;
        })}
      </ul>
    </div>
  );
}

function ShortAnswer({ group, answers, onAnswer, onFocus, disabled }) {
  return (
    <ol className="space-y-4">
      {group.questions.map((q) => (
        <li key={q.number} className="text-sm leading-6">
          <label htmlFor={`q-${q.number}`} className="flex gap-2">
            <span className="num-badge shrink-0">{q.number}</span>
            <span>{q.prompt}</span>
          </label>
          <input
            id={`q-${q.number}`}
            type="text"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            maxLength={60}
            value={answers[q.number] ?? ""}
            disabled={disabled}
            onFocus={() => onFocus?.(q.number)}
            onChange={(e) => onAnswer(q.number, e.target.value)}
            className="mt-2 ml-8 h-9 w-[min(18rem,calc(100%-2rem))] rounded border border-line-strong bg-surface px-2 text-sm focus:border-accent-500 focus:outline-none"
          />
        </li>
      ))}
    </ol>
  );
}

function RadioOptions({ number, options, value, onAnswer, onFocus, disabled, inline }) {
  return (
    <div className={cn(inline ? "flex flex-wrap gap-2" : "space-y-1.5")}>
      {options.map((o, i) => {
        const checked = value === o.key;
        return (
          <label
            key={o.key}
            className={cn(
              "flex cursor-pointer items-start gap-2 rounded-md border px-3 py-2 text-sm transition-colors",
              checked ? "border-accent-500 bg-accent-50" : "border-line bg-surface hover:border-line-strong",
              disabled && "cursor-not-allowed opacity-70",
            )}
          >
            <input
              type="radio"
              id={i === 0 ? `q-${number}` : undefined}
              name={`q-${number}`}
              value={o.key}
              checked={checked}
              disabled={disabled}
              onFocus={() => onFocus?.(number)}
              onChange={() => onAnswer(number, o.key)}
              className="mt-0.5 size-4 shrink-0 accent-accent-600"
            />
            <span>
              <span className="font-semibold">{o.key}</span>
              {!inline && <span className="text-ink-soft"> {o.text}</span>}
            </span>
          </label>
        );
      })}
    </div>
  );
}

function MultipleChoice({ group, answers, onAnswer, onFocus, disabled }) {
  return (
    <ol className="space-y-6">
      {group.questions.map((q) => (
        <li key={q.number}>
          <fieldset>
            <legend className="mb-2 flex gap-2 text-sm font-medium leading-6">
              <span className="num-badge shrink-0">{q.number}</span>
              <span>{q.prompt}</span>
            </legend>
            <RadioOptions number={q.number} options={q.options} value={answers[q.number]} onAnswer={onAnswer} onFocus={onFocus} disabled={disabled} />
          </fieldset>
        </li>
      ))}
    </ol>
  );
}

function MultiSelect({ group, answers, onAnswer, onFocus, disabled }) {
  const first = group.numbers[0];
  const selected = Array.isArray(answers[first]) ? answers[first] : [];
  const full = selected.length >= group.select;

  function toggle(key) {
    const next = selected.includes(key) ? selected.filter((k) => k !== key) : full ? selected : [...selected, key];
    onAnswer(first, next);
  }

  return (
    <fieldset>
      <legend className="mb-2 flex gap-2 text-sm font-medium leading-6">
        <span className="num-badge shrink-0">
          {group.numbers[0]}–{group.numbers[group.numbers.length - 1]}
        </span>
        <span>{group.prompt}</span>
      </legend>
      <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
        {selected.length} of {group.select} selected
      </p>
      <div className="space-y-1.5">
        {group.options.map((o, i) => {
          const checked = selected.includes(o.key);
          return (
            <label
              key={o.key}
              className={cn(
                "flex cursor-pointer items-start gap-2 rounded-md border px-3 py-2 text-sm",
                checked ? "border-accent-500 bg-accent-50" : "border-line bg-surface hover:border-line-strong",
                !checked && full && "opacity-60",
              )}
            >
              <input
                type="checkbox"
                id={i === 0 ? `q-${first}` : undefined}
                checked={checked}
                disabled={disabled || (!checked && full)}
                onFocus={() => onFocus?.(first)}
                onChange={() => toggle(o.key)}
                className="mt-0.5 size-4 shrink-0 accent-accent-600"
              />
              <span>
                <span className="font-semibold">{o.key}</span> <span className="text-ink-soft">{o.text}</span>
              </span>
            </label>
          );
        })}
      </div>
      {/* Anchor so navigation to the second number lands here too */}
      {group.numbers.slice(1).map((n) => (
        <span key={n} id={`q-${n}`} tabIndex={-1} className="sr-only">
          Question {n} is answered with the same choices above.
        </span>
      ))}
    </fieldset>
  );
}

function TrueFalse({ group, answers, onAnswer, onFocus, disabled }) {
  return (
    <>
      <dl className="mb-4 grid gap-1 rounded-md border border-line bg-canvas px-4 py-3 text-sm">
        {group.options.map((o) => (
          <div key={o.key} className="flex gap-3">
            <dt className="w-24 shrink-0 font-semibold">{o.key}</dt>
            <dd className="text-ink-soft">{o.text}</dd>
          </div>
        ))}
      </dl>
      <ol className="space-y-5">
        {group.questions.map((q) => (
          <li key={q.number}>
            <fieldset>
              <legend className="mb-2 flex gap-2 text-sm leading-6">
                <span className="num-badge shrink-0">{q.number}</span>
                <span>{q.prompt}</span>
              </legend>
              <RadioOptions number={q.number} options={group.options} value={answers[q.number]} onAnswer={onAnswer} onFocus={onFocus} disabled={disabled} inline />
            </fieldset>
          </li>
        ))}
      </ol>
    </>
  );
}

function Matching({ group, answers, onAnswer, onFocus, disabled }) {
  const keys = group.optionKeys ?? group.options.map((o) => o.key);
  const Figure = group.figure ? FIGURES[group.figure] : null;
  return (
    <div className="space-y-4">
      {Figure && <Figure />}
      {group.options && <OptionsBox title={group.optionsTitle} options={group.options} />}
      {group.example && (
        <p className="text-sm text-ink-soft">
          <span className="font-medium text-ink">Example:</span> {group.example.label} – <span className="font-semibold">{group.example.answer}</span>
        </p>
      )}
      <ol className="space-y-2">
        {group.questions.map((q) => (
          <li key={q.number} className="flex items-center justify-between gap-3 rounded-md border border-line bg-surface px-3 py-2 text-sm">
            <label htmlFor={`q-${q.number}`} className="flex gap-2 leading-6">
              <span className="num-badge shrink-0">{q.number}</span>
              <span>{q.prompt}</span>
            </label>
            <LetterSelect number={q.number} keys={keys} value={answers[q.number]} onChange={onAnswer} onFocus={onFocus} disabled={disabled} />
          </li>
        ))}
      </ol>
    </div>
  );
}

function SummaryBox({ group, answers, onAnswer, onFocus, disabled }) {
  const keys = group.options.map((o) => o.key);
  const gap = (n) => (
    <span className="mx-0.5 inline-flex items-baseline gap-1">
      <span className="num-badge" aria-hidden>
        {n}
      </span>
      <LetterSelect number={n} keys={keys} value={answers[n]} onChange={onAnswer} onFocus={onFocus} disabled={disabled} />
    </span>
  );
  return (
    <div className="space-y-4">
      <div className="rounded-md border border-line bg-surface px-4 py-4 sm:px-5">
        {group.heading && <p className="mb-3 text-center font-semibold">{group.heading}</p>}
        {group.lines.map((line, i) => (
          <p key={i} className="text-sm leading-9">
            {renderLineWithGaps(line, gap)}
          </p>
        ))}
      </div>
      <OptionsBox title={group.optionsTitle} options={group.options} />
    </div>
  );
}

const RENDERERS = {
  completion: Completion,
  "short-answer": ShortAnswer,
  mcq: MultipleChoice,
  "multi-select": MultiSelect,
  tfng: TrueFalse,
  ynng: TrueFalse,
  matching: Matching,
  headings: Matching,
  "paragraph-match": Matching,
  map: Matching,
  "summary-box": SummaryBox,
};

export function QuestionGroup(props) {
  const Renderer = RENDERERS[props.group.kind];
  if (!Renderer) return <p className="text-danger-700">Unsupported question type: {props.group.kind}</p>;
  return (
    <section aria-labelledby={`${props.group.id}-title`} className="scroll-mt-24">
      <GroupHeader group={props.group} />
      <Renderer {...props} />
    </section>
  );
}
