import type { LabWaveParameter } from './lab.types';

/**
 * The arithmetic behind the experiments, kept out of the components so the
 * numbers can be tested without a DOM. Everything here is pure.
 */

/** Binary entropy H(p) in bits, with the convention 0·log₂0 = 0. */
export function binaryEntropy(p: number): number {
  if (p <= 0 || p >= 1) {
    return 0;
  }
  return -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
}

/** Self-information −log₂ p in bits. `p` must be in (0, 1]. */
export function selfInformation(p: number): number {
  return -Math.log2(p);
}

/**
 * Evaluates a polynomial given lowest-degree-first coefficients:
 * `[1, 2, 3]` is `1 + 2x + 3x²`.
 */
export function evaluatePolynomial(coefficients: readonly number[], x: number): number {
  return coefficients.reduce((sum, a, i) => sum + a * x ** i, 0);
}

/** The function experiment maps its 0–100 slider onto x ∈ [−5, 5]. */
export function functionX(slider: number): number {
  return slider / 10 - 5;
}

export interface Run {
  symbol: 'A' | 'B';
  length: number;
}

/** 32 symbols in alternating blocks of `blockLength`. */
export function rleSequence(blockLength: number, size = 32): ('A' | 'B')[] {
  return Array.from({ length: size }, (_, i) =>
    Math.floor(i / blockLength) % 2 ? 'B' : 'A',
  );
}

export function runLengths(sequence: readonly ('A' | 'B')[]): Run[] {
  const runs: Run[] = [];
  for (const symbol of sequence) {
    const last = runs.at(-1);
    if (last && last.symbol === symbol) {
      last.length++;
    } else {
      runs.push({ symbol, length: 1 });
    }
  }
  return runs;
}

/**
 * The half-open interval `[lo, hi)` of cells still possible after `step`
 * halvings aimed at `target`, out of `2^bits` cells.
 */
export function bitsInterval(
  bits: number,
  target: number,
  step: number,
): { lo: number; hi: number } {
  const size = 2 ** (bits - step);
  const lo = Math.floor(target / size) * size;
  return { lo, hi: lo + size };
}


/** Unit-circle coordinates, with the unwrapped angle in radians. */
export function unitCircle(degrees: number): { radians: number; sin: number; cos: number } {
  const radians = degrees * Math.PI / 180;
  const clean = (v: number) => Math.abs(v) < 1e-12 ? 0 : v;
  return { radians, sin: clean(Math.sin(radians)), cos: clean(Math.cos(radians)) };
}

export interface WaveParameters {
  amplitude: number;
  frequency: number;
  phaseDegrees: number;
  period: number;
}

/** Maps an integer slider position (0–100) to a single variable of a sine wave. */
export function waveParameters(position: number, parameter: LabWaveParameter): WaveParameters {
  const amplitude = parameter === 'amplitude' ? 0.5 + position / 50 : 1;
  const frequency = parameter === 'frequency' ? 0.5 + position / 50 : 1;
  const phaseDegrees = parameter === 'phase' ? position * 3.6 : 0;
  return { amplitude, frequency, phaseDegrees, period: 1 / frequency };
}

/** A sine wave in seconds, with frequency in Hz and positive phase advancing the wave. */
export function waveValue(time: number, wave: WaveParameters): number {
  return wave.amplitude * unitCircle(360 * wave.frequency * time + wave.phaseDegrees).sin;
}


export const LOGISTIC_SEED = 0.21;
export const LOGISTIC_NEAR_SEED = 0.21001;
export const LOGISTIC_ITERATION_R = 2.8;
export const LOGISTIC_STEPS = 60;
export const LOGISTIC_BURN_IN = 600;
export const LOGISTIC_TAIL_SIZE = 48;

/** The parameter control encodes hundredths, so every valid integer maps exactly to a slider step. */
export function logisticParameter(position: number): number {
  return position / 100;
}

/** f(x) = r x (1 - x), mapping [0, 1] into itself for 0 ≤ r ≤ 4. */
export function logisticStep(r: number, x: number): number {
  return r * x * (1 - x);
}

/** Includes x₀, followed by exactly 'steps' applications of the rule. */
export function logisticOrbit(r: number, seed: number, steps: number): number[] {
  const orbit = [seed];
  for (let n = 0; n < steps; n++) orbit.push(logisticStep(r, orbit[n]));
  return orbit;
}

/** Samples only after a finite settling interval; these are not exact attractor calculations. */
export function logisticTail(
  r: number,
  seed = LOGISTIC_SEED,
  burnIn = LOGISTIC_BURN_IN,
  sampleCount = LOGISTIC_TAIL_SIZE,
): number[] {
  let x = seed;
  for (let n = 0; n < burnIn; n++) x = logisticStep(r, x);
  return Array.from({ length: sampleCount }, () => {
    x = logisticStep(r, x);
    return x;
  });
}

/** First n at which the sampled orbits have separated by at least the threshold. */
export function logisticSeparation(a: readonly number[], b: readonly number[], threshold: number): number | null {
  const index = a.findIndex((x, n) => n < b.length && Math.abs(x - b[n]) >= threshold);
  return index < 0 ? null : index;
}
