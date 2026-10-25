/** Charts and tables for Academic Writing Task 1. Each includes a screen-reader table. */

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
      <table className="sr-only">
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
    </>
  );
}

export function WritingFigure({ figure }) {
  if (!figure) return null;
  return (
    <figure className="rounded-md border border-line bg-surface p-4">
      <figcaption className="mb-3 text-center text-sm font-semibold">{figure.title}</figcaption>
      {figure.kind === "grouped-bar" && <SeriesFigure figure={figure} Chart={GroupedBar} />}
      {figure.kind === "line" && <SeriesFigure figure={figure} Chart={LineChart} />}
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
