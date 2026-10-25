/** Charts and tables for Academic Writing Task 1. Each includes a screen-reader table. */

const COLORS = ["#1c4384", "#5b87cc", "#9a9a94", "#c9a227"];

function GroupedBar({ figure }) {
  const W = 560;
  const H = 300;
  const pad = { l: 44, r: 12, t: 16, b: 40 };
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;
  const groupW = innerW / figure.categories.length;
  const barW = (groupW * 0.72) / figure.series.length;
  const ticks = [];
  for (let v = 0; v <= figure.max; v += 10) ticks.push(v);
  const y = (v) => pad.t + innerH - (v / figure.max) * innerH;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden="true">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#e4e4e0" />
          <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#6e727b">
            {t}
            {figure.unit}
          </text>
        </g>
      ))}
      {figure.categories.map((cat, ci) => {
        const gx = pad.l + ci * groupW + groupW * 0.14;
        return (
          <g key={cat}>
            {figure.series.map((s, si) => {
              const v = s.values[ci];
              return <rect key={s.name} x={gx + si * barW} y={y(v)} width={barW - 2} height={y(0) - y(v)} fill={COLORS[si % COLORS.length]} />;
            })}
            <text x={pad.l + ci * groupW + groupW / 2} y={H - pad.b + 18} textAnchor="middle" fontSize="12" fill="#1b1d21">
              {cat}
            </text>
          </g>
        );
      })}
      <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} stroke="#4a4e57" />
    </svg>
  );
}

export function WritingFigure({ figure }) {
  if (!figure) return null;
  return (
    <figure className="rounded-md border border-line bg-surface p-4">
      <figcaption className="mb-3 text-center text-sm font-semibold">{figure.title}</figcaption>
      {figure.kind === "grouped-bar" && (
        <>
          <GroupedBar figure={figure} />
          <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-ink-soft" aria-hidden="true">
            {figure.series.map((s, i) => (
              <li key={s.name} className="flex items-center gap-1.5">
                <span className="inline-block size-3 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />
                {s.name}
              </li>
            ))}
          </ul>
          <table className="sr-only">
            <caption>{figure.title}</caption>
            <thead>
              <tr>
                <th scope="col">Heating type</th>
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
