const W = 480;
const H = 300;

const toPoints = (points) => points.map((p) => p.join(",")).join(" ");

function Label({ x, y, text, anchor = "middle" }) {
  // The outline in the background colour keeps labels readable over trees and lines.
  return (
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="middle" fontSize="12" className="fill-ink stroke-surface" strokeWidth="3" paintOrder="stroke">
      {text}
    </text>
  );
}

function Trees({ x, y, w, h }) {
  const cols = Math.max(1, Math.floor(w / 26));
  const rows = Math.max(1, Math.floor(h / 26));
  return Array.from({ length: cols * rows }, (_, i) => {
    const cx = x + ((i % cols) + 0.5) * (w / cols);
    const top = y + Math.floor(i / cols) * (h / rows) + 5;
    return <path key={i} d={`M${cx} ${top} l7 13 h-14 z M${cx} ${top + 13} v4`} className="fill-success-200 stroke-success-700" strokeWidth="1" />;
  });
}

/**
 * One feature of a map. Shapes: lake and loop (ellipses), trees, field, area and
 * building (rectangles), road and path (lines). labelAt moves the label off centre.
 */
function Feature({ f }) {
  const centre = f.points ? null : { x: f.x + f.w / 2, y: f.y + f.h / 2 };
  const at = f.labelAt ?? centre;
  const rect = { x: f.x, y: f.y, width: f.w, height: f.h };
  return (
    <g>
      {f.shape === "lake" && <ellipse cx={centre.x} cy={centre.y} rx={f.w / 2} ry={f.h / 2} className="fill-accent-100 stroke-accent-500" strokeWidth="1.5" />}
      {f.shape === "loop" && <ellipse cx={centre.x} cy={centre.y} rx={f.w / 2} ry={f.h / 2} fill="none" className="stroke-ink-soft" strokeWidth="2" strokeDasharray="5 4" />}
      {f.shape === "trees" && <Trees {...f} />}
      {f.shape === "field" && (
        <>
          <rect {...rect} className="fill-warning-50 stroke-line-strong" />
          {Array.from({ length: Math.floor(f.h / 14) }, (_, i) => (
            <line key={i} x1={f.x + 6} x2={f.x + f.w - 6} y1={f.y + 10 + i * 14} y2={f.y + 10 + i * 14} className="stroke-line-strong" strokeDasharray="8 6" />
          ))}
        </>
      )}
      {f.shape === "area" && <rect {...rect} rx="4" className="fill-canvas stroke-ink-muted" strokeDasharray="3 3" />}
      {f.shape === "building" && <rect {...rect} className="fill-surface stroke-ink" strokeWidth="1.75" />}
      {f.shape === "road" && <polyline points={toPoints(f.points)} fill="none" className="stroke-line-strong" strokeWidth="20" />}
      {f.shape === "path" && <polyline points={toPoints(f.points)} fill="none" className="stroke-ink-soft" strokeWidth="2" strokeDasharray="5 4" />}
      {f.label && at && <Label x={at.x} y={at.y} text={f.label} anchor={f.labelAt?.anchor} />}
    </g>
  );
}

function Compass() {
  return (
    <g transform="translate(456 8)">
      <path d="M0 14 L5 28 L0 24 L-5 28 Z" className="fill-ink" />
      <text x="0" y="6" textAnchor="middle" dominantBaseline="middle" fontSize="11" fontWeight="600" className="fill-ink">
        N
      </text>
    </g>
  );
}

/** Two or more maps of the same place, one above the other, each with a text description for screen readers. */
export function MapFigure({ figure }) {
  return (
    <div className="space-y-5">
      {figure.maps.map((m) => (
        <div key={m.name} className="mx-auto max-w-xl">
          <p className="mb-1.5 text-center text-sm font-semibold">{m.name}</p>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded border border-line-strong" aria-hidden="true">
            {m.features.map((f, i) => (
              <Feature key={i} f={f} />
            ))}
            <Compass />
          </svg>
          <p className="sr-only">{m.description}</p>
        </div>
      ))}
    </div>
  );
}
