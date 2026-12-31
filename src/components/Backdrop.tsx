// Fixed page backdrop: warm glow, dot grid and drifting embers.
// Positions are derived from the index so server and client render the same markup.
const EMBERS = Array.from({ length: 34 }, (_, i) => ({
  left: (i * 37.7 + 11) % 100,
  top: (i * 61.3 + 7) % 100,
  size: 2 + (i % 4),
  delay: (i % 9) * 0.7,
}));

export function Backdrop() {
  return (
    <div aria-hidden className="backdrop">
      <div className="backdrop-dots" />
      {EMBERS.map((e, i) => (
        <span
          key={i}
          className="ember"
          style={{
            left: `${e.left}%`,
            top: `${e.top}%`,
            width: e.size,
            height: e.size,
            animationDelay: `${e.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
