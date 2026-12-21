/**
 * Geometry for the terraced hillside: a stack of irregular contour rings that
 * shrink as they climb, like rice terraces seen from across a valley.
 * Shared by the WebGL scene and the static SVG fallback so both draw the same hill.
 */

export const LEVELS = 22;
export const SEGMENTS = 192;
export const HILL_HEIGHT = 2.7;
const BASE_RADIUS = 3.4;
const RIDGE_STRETCH = 1.35;

export function terracePoint(theta: number, level: number): [number, number, number] {
  // + 0.18 keeps the summit a small plateau rather than a point
  const radius = BASE_RADIUS * Math.pow(1 - level, 0.72) + 0.18;
  const wobble =
    0.15 * Math.sin(2 * theta + 0.6) +
    0.08 * Math.sin(3 * theta + 1.7 + level * 1.3) +
    0.045 * Math.sin(5 * theta + level * 4) +
    0.025 * Math.sin(9 * theta + level * 7);
  const r = radius * (1 + wobble);
  return [Math.cos(theta) * r * RIDGE_STRETCH, level * HILL_HEIGHT, Math.sin(theta) * r];
}

/** Level index -> 0..1, eased so terraces bunch toward the summit. */
export function levelAt(i: number): number {
  const t = i / (LEVELS - 1);
  return Math.pow(t, 0.92);
}
