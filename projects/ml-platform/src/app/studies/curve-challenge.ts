/** The same sine wave drives both the drawing and the optional challenge. */
export const HERO_CURVE_CYCLES = 1.5;

// Fraction of the maximum absolute slope, not a canvas-pixel angle. This keeps
// the target consistent across aspect ratios and attainable with 2% key steps.
export const HORIZONTAL_TOLERANCE = 0.12;

export type TangentDirection = 'rising' | 'falling' | 'horizontal';

export function normalizedSlope(position: number): number {
  return Math.cos(2 * Math.PI * HERO_CURVE_CYCLES * position);
}

export function tangentDirection(position: number): TangentDirection {
  const slope = normalizedSlope(position);
  if (Math.abs(slope) <= HORIZONTAL_TOLERANCE) return 'horizontal';
  return slope > 0 ? 'rising' : 'falling';
}
