import {
  binaryEntropy,
  bitsInterval,
  evaluatePolynomial,
  functionX,
  logisticOrbit,
  logisticParameter,
  logisticSeparation,
  logisticStep,
  logisticTail,
  rleSequence,
  runLengths,
  selfInformation,
  unitCircle,
  waveParameters,
  waveValue,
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

  it('maps quadrant angles and preserves radians beyond one revolution', () => {
    expect(unitCircle(0)).toEqual({ radians: 0, sin: 0, cos: 1 });
    expect(unitCircle(90).sin).toBe(1);
    expect(unitCircle(90).cos).toBe(0);
    expect(unitCircle(180).cos).toBe(-1);
    expect(unitCircle(270).sin).toBe(-1);
    expect(unitCircle(720).radians).toBeCloseTo(4 * Math.PI, 12);
    expect(unitCircle(390).sin).toBeCloseTo(unitCircle(30).sin, 12);
  });

  it('changes only the selected wave parameter and computes the period', () => {
    expect(waveParameters(75, 'amplitude')).toEqual({
      amplitude: 2, frequency: 1, phaseDegrees: 0, period: 1,
    });
    expect(waveParameters(75, 'frequency')).toEqual({
      amplitude: 1, frequency: 2, phaseDegrees: 0, period: 0.5,
    });
    expect(waveParameters(25, 'phase')).toEqual({
      amplitude: 1, frequency: 1, phaseDegrees: 90, period: 1,
    });
    expect(waveParameters(0, 'frequency').frequency).toBe(0.5);
    expect(waveParameters(100, 'frequency').frequency).toBe(2.5);
  });

  it('evaluates amplitude, frequency and phase at known times', () => {
    const amplitude = waveParameters(75, 'amplitude');
    expect(waveValue(0.25, amplitude)).toBeCloseTo(2, 12);
    expect(waveValue(0.75, amplitude)).toBeCloseTo(-2, 12);
    const frequency = waveParameters(75, 'frequency');
    expect(waveValue(0.125, frequency)).toBeCloseTo(1, 12);
    expect(waveValue(0.625, frequency)).toBeCloseTo(1, 12);
    expect(waveValue(0, waveParameters(25, 'phase'))).toBeCloseTo(1, 12);
    expect(waveValue(0.25, waveParameters(100, 'phase'))).toBeCloseTo(1, 12);
  });

  it('iterates the logistic rule, including the initial state', () => {
    expect(logisticParameter(280)).toBe(2.8);
    expect(logisticStep(2.8, 0.21)).toBeCloseTo(0.46452, 12);
    expect(logisticOrbit(2.8, 0.21, 0)).toEqual([0.21]);
    const orbit = logisticOrbit(4, 0.21, 60);
    expect(orbit.length).toBe(61);
    expect(orbit.every(x => x >= 0 && x <= 1)).toBeTrue();
  });

  it('samples the fixed point and the 2-, 4- and 3-cycles after settling', () => {
    expect(logisticTail(2.8).every(x => Math.abs(x - (1 - 1 / 2.8)) < 1e-9)).toBeTrue();
    for (const [r, period] of [[3.2, 2], [3.5, 4], [3.83, 3]]) {
      const tail = logisticTail(r);
      expect(tail.length).toBe(48);
      expect(Math.abs(tail[0] - tail[1])).toBeGreaterThan(0.01);
      expect(tail.slice(period).every((x, i) => Math.abs(x - tail[i]) < 1e-9)).toBeTrue();
      expect(new Set(tail.map(x => x.toFixed(6))).size).toBe(period);
    }
  });

  it('compares near initial states without introducing randomness', () => {
    const compare = (r: number) => logisticSeparation(logisticOrbit(r, 0.21, 60),
      logisticOrbit(r, 0.21001, 60), 0.1);
    expect(compare(2.8)).toBeNull();
    expect(compare(3.9)).toBe(15);
    expect(logisticOrbit(3.9, 0.21, 60)).toEqual(logisticOrbit(3.9, 0.21, 60));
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
