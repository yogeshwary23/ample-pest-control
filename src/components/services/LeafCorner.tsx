/** Decorative cluster of green leaves for a top corner. `flip` mirrors it for the right-hand corner. */
const LEAVES: [number, number, number, number, 0 | 1 | 2][] = [
  [6, -4, 78, 1.25, 2], [46, -8, 54, 1.3, 1], [88, -10, 34, 1.0, 0], [2, 52, 104, 1.0, 1], [34, 26, 70, 0.95, 0], [60, 34, 46, 0.8, 2],
];

export function LeafCorner({ flip = false }: { flip?: boolean }) {
  const id = flip ? "r" : "l";
  const fills = [`url(#lf-a-${id})`, `url(#lf-b-${id})`, `url(#lf-c-${id})`];
  return (
    <svg className={`sv-leaves ${flip ? "sv-leaves-r" : "sv-leaves-l"}`} viewBox="0 0 200 150" aria-hidden="true">
      <defs>
        <linearGradient id={`lf-a-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#cfe79a" /><stop offset="1" stopColor="#8cc63f" /></linearGradient>
        <linearGradient id={`lf-b-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8cc63f" /><stop offset="1" stopColor="#4f9a1f" /></linearGradient>
        <linearGradient id={`lf-c-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4f9a1f" /><stop offset="1" stopColor="#2c6a17" /></linearGradient>
      </defs>
      {LEAVES.map(([x, y, a, sc, shade], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${sc})`}>
          <path d="M0 0C24-34 84-36 112 0 84 36 24 34 0 0Z" fill={fills[shade]} />
          <path d="M4 0H104" stroke="#fff" strokeOpacity=".4" strokeWidth="1.8" />
        </g>
      ))}
    </svg>
  );
}
