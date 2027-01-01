/**
 * Subtle engraved antique portolan rhumb lines and compass arcs framing the page margins.
 * Masked down over the center reading column so prose, charts, and tables stay crisp,
 * and hidden automatically in forced-colors / prefers-contrast: more modes.
 */
const ANGLES = Array.from({ length: 16 }, (_, i) => (i * 360) / 16);

export function CartographicBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="cartographic-backdrop pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
      >
        {/* Subtle outer atlas plate neatline */}
        <rect
          x="18"
          y="18"
          width="1404"
          height="864"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.7"
          opacity="0.5"
        />

        {/* Faint curved meridian & parallel arcs across the sheet */}
        <path
          d="M -40 240 Q 720 140 1480 240"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.65"
          strokeDasharray="4 7"
          opacity="0.55"
        />
        <path
          d="M -40 670 Q 720 770 1480 670"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.65"
          strokeDasharray="4 7"
          opacity="0.55"
        />

        {/* Upper-left portolan compass rose & radiating rhumb lines */}
        <g transform="translate(88, 175)">
          <circle r="135" fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.6" />
          <circle
            r="124"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.45"
            strokeDasharray="2 4"
            opacity="0.65"
          />
          <circle r="48" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.65" />
          {ANGLES.map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const len = idx % 2 === 0 ? 780 : 420;
            return (
              <line
                key={`tl-${deg}`}
                x1={Math.cos(rad) * 14}
                y1={Math.sin(rad) * 14}
                x2={Math.cos(rad) * len}
                y2={Math.sin(rad) * len}
                stroke="currentColor"
                strokeWidth={idx % 4 === 0 ? 0.65 : 0.4}
                opacity={idx % 4 === 0 ? 0.55 : 0.32}
              />
            );
          })}
          {/* 4-point compass star */}
          <polygon
            points="0,-44 7,-7 44,0 7,7 0,44 -7,7 -44,0 -7,-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.8"
            opacity="0.7"
          />
        </g>

        {/* Lower-right portolan compass rose & radiating rhumb lines */}
        <g transform="translate(1365, 740)">
          <circle r="165" fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.6" />
          <circle
            r="152"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.45"
            strokeDasharray="2 5"
            opacity="0.65"
          />
          <circle r="56" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.65" />
          {ANGLES.map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const len = idx % 2 === 0 ? 840 : 460;
            return (
              <line
                key={`br-${deg}`}
                x1={Math.cos(rad) * 16}
                y1={Math.sin(rad) * 16}
                x2={Math.cos(rad) * len}
                y2={Math.sin(rad) * len}
                stroke="currentColor"
                strokeWidth={idx % 4 === 0 ? 0.65 : 0.4}
                opacity={idx % 4 === 0 ? 0.55 : 0.32}
              />
            );
          })}
          <polygon
            points="0,-52 8,-8 52,0 8,8 0,52 -8,8 -52,0 -8,-8"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.8"
            opacity="0.7"
          />
        </g>
      </svg>
    </div>
  );
}
