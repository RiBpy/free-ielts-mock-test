/** Charts, tables, diagrams and maps for Academic Writing Task 1. Each can also be read by a screen reader. */
import { MapFigure } from "./MapFigure";
import { ProcessFigure } from "./ProcessFigure";

// Series colours are theme tokens (see app/globals.css), so charts work in light and dark mode.
const SERIES_FILL = ["fill-chart-1", "fill-chart-2", "fill-chart-3", "fill-chart-4"];
const SERIES_STROKE = ["stroke-chart-1", "stroke-chart-2", "stroke-chart-3", "stroke-chart-4"];
const SERIES_BG = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4"];
const DASHES = [undefined, "6 4", "2 4", "10 4"];

const W = 560;
const H = 300;
const PAD = { l: 48, r: 16, t: 16, b: 40 };

function ticksFor(figure) {
  const step = figure.step ?? (figure.max > 100 ? Math.ceil(figure.max / 50) * 10 : 10);
  const count = Math.round(figure.max / step);
  return Array.from({ length: count + 1 }, (_, i) => Math.round(i * step * 1000) / 1000);
}

function Axes({ figure, y }) {
  return (
    <>
      {ticksFor(figure).map((t) => (
        <g key={t}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} className="stroke-line" />
          <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" className="fill-ink-muted">
            {t}
            {figure.unit}
          </text>
        </g>
      ))}
      <line x1={PAD.l} x2={W - PAD.r} y1={y(0)} y2={y(0)} className="stroke-ink-soft" />
    </>
  );
}

function GroupedBar({ figure }) {
  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;
  const groupW = innerW / figure.categories.length;
  const barW = (groupW * 0.72) / figure.series.length;
  const y = (v) => PAD.t + innerH - (v / figure.max) * innerH;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden="true">
      <Axes figure={figure} y={y} />
      {figure.categories.map((cat, ci) => {
        const gx = PAD.l + ci * groupW + groupW * 0.14;
        return (
          <g key={cat}>
            {figure.series.map((s, si) => {
              const v = s.values[ci];
              return <rect key={s.name} x={gx + si * barW} y={y(v)} width={barW - 2} height={y(0) - y(v)} className={SERIES_FILL[si % SERIES_FILL.length]} />;
            })}
            <text x={PAD.l + ci * groupW + groupW / 2} y={H - PAD.b + 18} textAnchor="middle" fontSize="12" className="fill-ink">
              {cat}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function LineChart({ figure }) {
  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;
  const n = figure.categories.length;
  const x = (i) => PAD.l + (n === 1 ? innerW / 2 : (i / (n - 1)) * (innerW - 24) + 12);
  const y = (v) => PAD.t + innerH - (v / figure.max) * innerH;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden="true">
      <Axes figure={figure} y={y} />
      {figure.categories.map((cat, i) => (
        <text key={cat} x={x(i)} y={H - PAD.b + 18} textAnchor="middle" fontSize="12" className="fill-ink">
          {cat}
        </text>
      ))}
      {figure.series.map((s, si) => (
        <g key={s.name} className={SERIES_STROKE[si % SERIES_STROKE.length]}>
          <polyline
            points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
            fill="none"
            strokeWidth="2.5"
            strokeDasharray={DASHES[si % DASHES.length]}
            strokeLinejoin="round"
          />
          {s.values.map((v, i) => (
            <circle key={i} cx={x(i)} cy={y(v)} r="3.5" className={`${SERIES_FILL[si % SERIES_FILL.length]} stroke-surface`} strokeWidth="1.5" />
          ))}
        </g>
      ))}
    </svg>
  );
}

const PIE = { w: 320, h: 256, r: 72, line: 14, labelChars: 12 };

/** Break a label into lines, so that long ones fit beside the pie. */
function wrapLabel(text) {
  const lines = [];
  for (const word of text.split(" ")) {
    if (lines.length && lines.at(-1).length + word.length < PIE.labelChars) lines.push(`${lines.pop()} ${word}`);
    else lines.push(word);
  }
  return lines;
}

/** One pie per series. Every slice is labelled, so it can be read without relying on colour. */
function PieCharts({ figure }) {
  const several = figure.series.length > 1;
  return (
    <>
      <div className="@container" aria-hidden="true">
        <div className={several ? "grid justify-items-center gap-4 @lg:grid-cols-2" : "grid justify-items-center"}>
          {figure.series.map((s) => (
            <div key={s.name} className="w-full max-w-sm">
              {several && <p className="text-center text-sm font-semibold">{s.name}</p>}
              <Pie categories={figure.categories} values={s.values} unit={figure.unit} />
            </div>
          ))}
        </div>
      </div>
      <SeriesTable figure={figure} />
    </>
  );
}

function Pie({ categories, values, unit }) {
  const total = values.reduce((t, v) => t + v, 0);
  // A point at a fraction of the circle, clockwise from the top.
  const at = (fraction, radius) => {
    const a = fraction * 2 * Math.PI;
    return [PIE.w / 2 + radius * Math.sin(a), PIE.h / 2 - radius * Math.cos(a)];
  };
  let used = 0;
  const slices = values.map((v, i) => {
    const from = used / total;
    used += v;
    const to = used / total;
    const [x1, y1] = at(from, PIE.r);
    const [x2, y2] = at(to, PIE.r);
    const middle = (from + to) / 2;
    const [lx, ly] = at(middle, PIE.r + 16);
    const side = Math.sin(middle * 2 * Math.PI);
    const up = Math.cos(middle * 2 * Math.PI);
    const lines = [...wrapLabel(categories[i]), `${v}${unit}`];
    // Above the pie the last line sits next to the slice, below it the first line does, and at the sides the middle one.
    const shift = ((lines.length - 1) * (1 + up)) / 2;
    return {
      name: categories[i],
      lines,
      path: `M${PIE.w / 2} ${PIE.h / 2} L${x1} ${y1} A${PIE.r} ${PIE.r} 0 ${to - from > 0.5 ? 1 : 0} 1 ${x2} ${y2} Z`,
      lx,
      ly: ly + 4 - shift * PIE.line,
      anchor: Math.abs(side) < 0.25 ? "middle" : side > 0 ? "start" : "end",
    };
  });
  return (
    <svg viewBox={`0 0 ${PIE.w} ${PIE.h}`} className="w-full">
      {slices.map((s, i) => (
        <path key={s.name} d={s.path} className={`${SERIES_FILL[i % SERIES_FILL.length]} stroke-surface`} strokeWidth="2" />
      ))}
      {slices.map((s) => (
        <text key={s.name} textAnchor={s.anchor} fontSize="12" className="fill-ink">
          {s.lines.map((line, i) => (
            <tspan key={line} x={s.lx} y={s.ly + i * PIE.line} fontWeight={i === s.lines.length - 1 ? 600 : undefined}>
              {line}
            </tspan>
          ))}
        </text>
      ))}
    </svg>
  );
}

function SeriesFigure({ figure, Chart }) {
  return (
    <>
      <Chart figure={figure} />
      <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-ink-soft" aria-hidden="true">
        {figure.series.map((s, i) => (
          <li key={s.name} className="flex items-center gap-1.5">
            <span className={`inline-block size-3 rounded-sm ${SERIES_BG[i % SERIES_BG.length]}`} />
            {s.name}
          </li>
        ))}
      </ul>
      <SeriesTable figure={figure} />
    </>
  );
}

/** The chart's data for screen readers. A table cannot be made smaller than its text, so the hidden box goes around it. */
function SeriesTable({ figure }) {
  return (
    <div className="sr-only">
      <table>
        <caption>{figure.title}</caption>
        <thead>
          <tr>
            <th scope="col">{figure.seriesLabel ?? "Series"}</th>
            {figure.categories.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {figure.series.map((s) => (
            <tr key={s.name}>
              <th scope="row">{s.name}</th>
              {s.values.map((v, i) => (
                <td key={i}>
                  {v}
                  {figure.unit}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function WritingFigure({ figure }) {
  if (!figure) return null;
  return (
    <figure className="rounded-md border border-line bg-surface p-4">
      <figcaption className="mb-3 text-center text-sm font-semibold">{figure.title}</figcaption>
      {figure.kind === "grouped-bar" && <SeriesFigure figure={figure} Chart={GroupedBar} />}
      {figure.kind === "line" && <SeriesFigure figure={figure} Chart={LineChart} />}
      {figure.kind === "pie" && <PieCharts figure={figure} />}
      {figure.kind === "process" && <ProcessFigure figure={figure} />}
      {figure.kind === "map" && <MapFigure figure={figure} />}
      {figure.kind === "mixed" && (
        <div className="space-y-4">
          {figure.figures.map((f) => (
            <WritingFigure key={f.title} figure={f} />
          ))}
        </div>
      )}
      {figure.kind === "table" && (
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[28rem] border-collapse text-sm">
            <thead>
              <tr>
                {figure.columns.map((c) => (
                  <th key={c} scope="col" className="border border-line bg-canvas px-3 py-2 text-left font-semibold">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {figure.rows.map((r) => (
                <tr key={r[0]}>
                  {r.map((cell, i) =>
                    i === 0 ? (
                      <th key={i} scope="row" className="border border-line px-3 py-2 text-left font-medium">
                        {cell}
                      </th>
                    ) : (
                      <td key={i} className="border border-line px-3 py-2 tabular-nums">
                        {cell}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {figure.note && <p className="mt-3 text-center text-xs text-ink-muted">{figure.note}</p>}
    </figure>
  );
}
