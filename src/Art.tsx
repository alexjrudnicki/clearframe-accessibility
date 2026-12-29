// A stack of manuscript sheets on a drafting grid.
export function Art() {
  return (
    <svg
      className="art"
      aria-hidden="true"
      viewBox="0 0 410 224"
      fill="none"
      stroke="currentColor"
    >
      <defs>
        <pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse">
          <circle
            cx="1"
            cy="1"
            r=".75"
            fill="currentColor"
            opacity=".35"
            stroke="none"
          />
        </pattern>
        <pattern id="lines" width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 0v6" opacity=".42" strokeWidth="1.8" />
        </pattern>
      </defs>
      <path fill="url(#dots)" stroke="none" d="M0 0h410v224H0z" />
      <g opacity=".52" strokeWidth=".85" strokeDasharray="3 4">
        <path d="M24 107 241 6M30 144l230-107M178 218 393 118M171 10 392 113M36 107l230 108M70 46v125M338 47v130M205 2v219" />
      </g>
      {[
        [40, 47],
        [365, 47],
        [40, 176],
        [365, 176],
      ].map(([x, y]) => (
        <path key={x + y} d={`M${x - 5} ${y}h10m-5 -5v10`} />
      ))}
      {[2, 1, 0].map((i) => (
        <g
          key={i}
          transform={`translate(207 ${16 + i * 38}) matrix(1 .46 -1 .46 0 0)`}
        >
          <rect
            width="126"
            height="150"
            rx="3"
            fill={i === 2 ? "var(--tint)" : "var(--paper)"}
            fillOpacity={i === 1 ? 0.88 : 1}
            strokeWidth="1.5"
          />
          {i === 2 ? (
            <rect width="126" height="150" fill="url(#lines)" />
          ) : null}
          {[62, 98, 84, 94, 74, 98, 90, 61, 90, 76].map((w, j) => (
            <rect
              key={j}
              x="14"
              y={15 + j * 12 + (j ? 6 : 0) + (j > 4 ? 7 : 0)}
              width={w}
              height={j === 0 ? 7 : 3}
              fill="currentColor"
              opacity={j === 0 ? 1 : 0.66}
              stroke="none"
            />
          ))}
          {!i && (
            <>
              <rect
                x="11"
                y="40"
                width="66"
                height="13"
                fill="#9cbf92"
                fillOpacity=".62"
              />
              <rect
                x="51"
                y="95"
                width="58"
                height="13"
                fill="#9cbf92"
                fillOpacity=".62"
              />
            </>
          )}
        </g>
      ))}
      <path d="M57 85v71M332 73v77M182 143v74" strokeDasharray="2 3" />
    </svg>
  );
}
