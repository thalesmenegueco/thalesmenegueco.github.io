import { HORIZONTAL_TOLERANCE, normalizedSlope, tangentDirection } from './curve-challenge';

describe('hero curve challenge', () => {
  it('recognizes all three extrema of the one-and-a-half-cycle sine wave', () => {
    for (const extremum of [1 / 6, 1 / 2, 5 / 6]) {
      expect(normalizedSlope(extremum)).toBeCloseTo(0, 12);
      expect(tangentDirection(extremum)).toBe('horizontal');
      expect(Math.abs(normalizedSlope(extremum + 0.01))).toBeLessThan(HORIZONTAL_TOLERANCE);
      expect(tangentDirection(extremum + 0.01)).toBe('horizontal');
      expect(tangentDirection(extremum - 0.02)).not.toBe('horizontal');
      expect(tangentDirection(extremum + 0.02)).not.toBe('horizontal');
    }
  });

  it('distinguishes ascending and descending tangents in mathematical coordinates', () => {
    expect(tangentDirection(0)).toBe('rising');
    expect(tangentDirection(1 / 3)).toBe('falling');
    expect(tangentDirection(2 / 3)).toBe('rising');
    expect(tangentDirection(1)).toBe('falling');
  });

  it('allows a keyboard user starting anywhere to reach every extremum with 2% steps', () => {
    for (let offset = 0; offset < 0.02; offset += 0.001) {
      for (const extremum of [1 / 6, 1 / 2, 5 / 6]) {
        const nearest = offset + Math.round((extremum - offset) / 0.02) * 0.02;
        expect(tangentDirection(nearest)).toBe('horizontal');
      }
    }
  });
});
