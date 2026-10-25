/**
 * Ground-floor plan for Listening Test 1, questions 15–20.
 * Labelled landmarks match the recording; lettered areas are what candidates label.
 */
const AREAS = [
  { key: "A", x: 20, y: 290, w: 140, h: 110 },
  { key: "B", x: 20, y: 160, w: 140, h: 130 },
  { key: "C", x: 20, y: 20, w: 140, h: 140 },
  { key: "D", x: 160, y: 20, w: 80, h: 90 },
  { key: "E", x: 300, y: 20, w: 80, h: 90 },
  { key: "F", x: 380, y: 20, w: 140, h: 130 },
  { key: "G", x: 380, y: 150, w: 140, h: 130 },
  { key: "H", x: 380, y: 280, w: 140, h: 120 },
];

export function LibraryPlan() {
  return (
    <figure className="rounded-md border border-line bg-surface p-3">
      <svg
        viewBox="0 0 600 450"
        role="img"
        aria-labelledby="library-plan-title library-plan-desc"
        className="mx-auto block w-full max-w-xl text-ink"
      >
        <title id="library-plan-title">Greenfield Library – ground floor plan</title>
        <desc id="library-plan-desc">
          A rectangular building. The main entrance is in the middle of the bottom wall, with the reception desk straight ahead in the centre.
          The staircase is in the middle of the top wall. A garden lies outside the right-hand wall. Areas A, B and C run from bottom to top along
          the left wall. D is to the left of the stairs and E to the right of the stairs. F, G and H run from top to bottom along the right wall.
        </desc>
        {/* Garden */}
        <rect x="530" y="40" width="60" height="340" rx="6" fill="#edf7f0" stroke="#bcdcc6" />
        <text x="560" y="215" textAnchor="middle" fontSize="13" fill="#1f6b3a" transform="rotate(90 560 210)">
          Garden
        </text>
        {/* Building outline */}
        <rect x="20" y="20" width="500" height="380" fill="#ffffff" stroke="currentColor" strokeWidth="2.5" />
        {AREAS.map((a) => (
          <g key={a.key}>
            <rect x={a.x} y={a.y} width={a.w} height={a.h} fill="#f7f7f5" stroke="#9a9a94" strokeWidth="1.2" />
            <circle cx={a.x + a.w / 2} cy={a.y + a.h / 2} r="17" fill="#ffffff" stroke="currentColor" strokeWidth="1.5" />
            <text x={a.x + a.w / 2} y={a.y + a.h / 2 + 6} textAnchor="middle" fontSize="17" fontWeight="700">
              {a.key}
            </text>
          </g>
        ))}
        {/* Stairs */}
        <rect x="240" y="20" width="60" height="70" fill="#ffffff" stroke="#9a9a94" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1="240" x2="300" y1={30 + i * 10} y2={30 + i * 10} stroke="#9a9a94" />
        ))}
        <text x="270" y="106" textAnchor="middle" fontSize="13" fill="#4a4e57">
          Stairs
        </text>
        {/* Reception */}
        <rect x="220" y="240" width="100" height="44" rx="4" fill="#dbe5f5" stroke="#23519e" />
        <text x="270" y="267" textAnchor="middle" fontSize="13" fill="#142c55">
          Reception
        </text>
        {/* Entrance */}
        <rect x="240" y="396" width="60" height="8" fill="#ffffff" />
        <path d="M270 440 L270 410 M262 418 L270 408 L278 418" stroke="#23519e" strokeWidth="2.5" fill="none" />
        <text x="320" y="432" fontSize="13" fill="#4a4e57">
          Main entrance
        </text>
      </svg>
    </figure>
  );
}
