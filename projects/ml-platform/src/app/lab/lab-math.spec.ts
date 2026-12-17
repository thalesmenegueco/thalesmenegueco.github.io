import {
  binaryEntropy,
  bitsInterval,
  evaluatePolynomial,
  functionX,
  rleSequence,
  runLengths,
  selfInformation,
} from './lab-math';

describe('lab math', () => {
  it('binary entropy peaks at 1 bit for a fair coin and is 0 at the extremes', () => {
    expect(binaryEntropy(0.5)).toBe(1);
    expect(binaryEntropy(0)).toBe(0);
    expect(binaryEntropy(1)).toBe(0);
  });

  it('binary entropy is symmetric: H(0.2) = H(0.8)', () => {
    expect(binaryEntropy(0.2)).toBeCloseTo(binaryEntropy(0.8), 12);
    expect(binaryEntropy(0.2)).toBeCloseTo(0.7219, 4);
  });

  it('self-information adds one bit each time the probability halves', () => {
    expect(selfInformation(0.5)).toBe(1);
    expect(selfInformation(0.25)).toBe(2);
    expect(selfInformation(1 / 8)).toBe(3);
    expect(selfInformation(1)).toBeCloseTo(0, 12);
  });

  it('evaluates polynomials lowest degree first: [1, 2, 3] at 1 is 6', () => {
    expect(evaluatePolynomial([1, 2, 3], 1)).toBe(6);
    expect(evaluatePolynomial([1, 2, 3], 2)).toBe(17);
    expect(evaluatePolynomial([0, 2], 3)).toBe(6);
  });

  it('maps the 0–100 slider onto x in [−5, 5]', () => {
    expect(functionX(0)).toBe(-5);
    expect(functionX(50)).toBe(0);
    expect(functionX(100)).toBe(5);
  });

  it('builds 32 alternating blocks and counts runs', () => {
    const sequence = rleSequence(4);
    expect(sequence.length).toBe(32);
    expect(runLengths(sequence).length).toBe(8);
    expect(runLengths(rleSequence(1)).length).toBe(32);
    expect(runLengths(rleSequence(16)).length).toBe(2);
  });

  it('halves the candidate interval at every question until one cell is left', () => {
    expect(bitsInterval(3, 5, 0)).toEqual({ lo: 0, hi: 8 });
    expect(bitsInterval(3, 5, 1)).toEqual({ lo: 4, hi: 8 });
    expect(bitsInterval(3, 5, 2)).toEqual({ lo: 4, hi: 6 });
    expect(bitsInterval(3, 5, 3)).toEqual({ lo: 5, hi: 6 });
  });
});
