/**
 * The arithmetic behind the six experiments, kept out of the components so the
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
