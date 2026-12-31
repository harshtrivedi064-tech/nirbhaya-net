// Original hero artwork: a shield wired like a circuit board.
type Trace = { d: string; x: number; y: number };

// Right half only; the left half is mirrored.
const TRACES: Trace[] = [
  { d: "M300 232 V96", x: 300, y: 96 },
  { d: "M318 236 V150 L348 120 V92", x: 348, y: 92 },
  { d: "M336 244 V188 L392 132 V112", x: 392, y: 112 },
  { d: "M348 258 L372 234 V196 L430 138", x: 430, y: 138 },
  { d: "M352 276 H386 L420 242 V188", x: 420, y: 188 },
  { d: "M352 296 H410 L444 262 H470", x: 470, y: 262 },
  { d: "M352 316 H464", x: 464, y: 316 },
  { d: "M352 336 H398 L426 364 H448", x: 448, y: 364 },
  { d: "M348 354 L380 386 H414 L424 396", x: 424, y: 396 },
  { d: "M334 368 V396 L374 436 H390", x: 390, y: 436 },
  { d: "M318 376 V440 L348 470", x: 348, y: 470 },
  { d: "M300 380 V504", x: 300, y: 504 },
];

const SHIELD = "M300 40 L510 108 V300 C510 430 420 520 300 568 C180 520 90 430 90 300 V108 Z";

export function CircuitShield() {
  return (
    <div className="circuit-shield relative mx-auto w-full max-w-[560px]">
      <svg viewBox="0 0 600 610" className="w-full h-auto" role="img" aria-label="Circuit shield">
        <path d={SHIELD} fill="rgba(220,171,107,0.04)" stroke="#dcab6b" strokeWidth="2.5" />
        <path d={SHIELD} fill="none" stroke="#dcab6b" strokeOpacity="0.3"
          strokeDasharray="2 9" strokeWidth="2" transform="translate(-18 -18) scale(1.06)" />
        {[undefined, "translate(600 0) scale(-1 1)"].map((transform, side) => (
          <g key={side} transform={transform}>
            {TRACES.map((t, i) => (
              <g key={t.d}>
                <path d={t.d} fill="none" stroke="#c9a27a" strokeWidth="2" />
                <path d={t.d} fill="none" stroke="#fff3d6" strokeWidth="3" strokeLinecap="round"
                  pathLength={100} className="trace-pulse" style={{ animationDelay: `${i * 0.35}s` }} />
                <circle cx={t.x} cy={t.y} r="5" fill="#ffe6b8" className="node" />
              </g>
            ))}
          </g>
        ))}
        <rect x="248" y="254" width="104" height="104" rx="18" fill="#160a0d" stroke="#dcab6b" strokeWidth="2.5" />
        <path d="M300 276 L328 287 V308 C328 324 316 334 300 340 C284 334 272 324 272 308 V287 Z"
          fill="#ffe6b8" className="node" />
      </svg>
    </div>
  );
}
