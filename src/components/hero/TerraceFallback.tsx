import { LEVELS, levelAt, terracePoint } from "./terrain";

/**
 * Static SVG of the same terraced hill. Rendered on the server, shown first,
 * and kept for reduced-motion, low-power, save-data or no-WebGL visitors.
 */

const STEPS = 96;
const SCALE = 60;

function project([x, y, z]: [number, number, number]): [number, number] {
  return [x * SCALE, (-(y - 0.4) * 0.95 + z * 0.3) * SCALE];
}

const rings = Array.from({ length: LEVELS }, (_, i) => {
  const level = levelAt(i);
  let d = "";
  for (let s = 0; s <= STEPS; s++) {
    const [px, py] = project(terracePoint((s / STEPS) * Math.PI * 2, level));
    d += `${s === 0 ? "M" : "L"}${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  return { d: `${d}Z`, level };
});

export function TerraceFallback({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="-330 -230 660 460"
      className={className}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id="terrace-light" x1="-300" x2="300" y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7FB7C4" />
          <stop offset="0.55" stopColor="#ECE4D0" />
          <stop offset="1" stopColor="#F4B23E" />
        </linearGradient>
        <radialGradient id="sun-glow">
          <stop offset="0.34" stopColor="#F4B23E" />
          <stop offset="0.36" stopColor="#F4B23E" stopOpacity="0.45" />
          <stop offset="1" stopColor="#F4B23E" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="170" cy="-150" r="78" fill="url(#sun-glow)" />
      <g fill="none" stroke="url(#terrace-light)" strokeWidth="1.1" strokeLinejoin="round">
        {rings.map((r) => (
          <path key={r.level} d={r.d} strokeOpacity={0.35 + r.level * 0.55} />
        ))}
      </g>
    </svg>
  );
}
