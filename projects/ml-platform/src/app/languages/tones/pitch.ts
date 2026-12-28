/** Frequency estimates for voiced audio. Null means no reliable periodicity. */
export interface PitchFrame {
  time: number;
  hz: number | null;
  /** Periodicity indicator (0–1); not a calibrated probability. */
  confidence: number;
  /** Optional local AC energy (RMS), used only to focus a syllable. */
  rms?: number;
}

export interface PitchAnalysis {
  duration: number;
  frames: readonly PitchFrame[];
}

export const PITCH_SAMPLE_RATE = 12000;
export const MIN_PITCH_HZ = 60;
export const MAX_PITCH_HZ = 600;
const WINDOW_SECONDS = 0.05;
const HOP_SECONDS = 0.02;
export interface PitchProfile {
  readonly windowSeconds: number;
  readonly hopSeconds: number;
  readonly measureLevel?: boolean;
}
const DEFAULT_PITCH_PROFILE: PitchProfile = { windowSeconds: WINDOW_SECONDS, hopSeconds: HOP_SECONDS };
/** Finer time resolution for isolated syllables, including rapid tonal transitions. */
export const SYLLABLE_PITCH_PROFILE: PitchProfile = { windowSeconds: 0.04, hopSeconds: 0.01, measureLevel: true };
const MIN_RMS = 0.005;
const YIN_THRESHOLD = 0.15;

export type FrameEstimator = (samples: Float32Array, sampleRate: number) => Pick<PitchFrame, 'hz' | 'confidence'>;
const unvoiced = () => ({ hz: null, confidence: 0 });

function bounds(samples: Float32Array, sampleRate: number) {
  const minLag = Math.floor(sampleRate / MAX_PITCH_HZ);
  const maxLag = Math.ceil(sampleRate / MIN_PITCH_HZ);
  const overlap = samples.length - maxLag;
  if (minLag < 2 || overlap < maxLag) return null;
  // AC energy prevents quiet/DC-only frames from being treated as voice.
  let sum = 0;
  let energy = 0;
  for (const value of samples) {
    if (!Number.isFinite(value)) return null;
    sum += value;
    energy += value * value;
  }
  const rms = Math.sqrt(Math.max(0, energy / samples.length - (sum / samples.length) ** 2));
  return rms < MIN_RMS ? null : { minLag, maxLag, overlap };
}

function interpolatedLag(values: Float64Array, lag: number): number {
  if (lag <= 0 || lag >= values.length - 1) return lag;
  const a = values[lag - 1], b = values[lag], c = values[lag + 1];
  const denominator = a - 2 * b + c;
  const shift = denominator === 0 ? 0 : 0.5 * (a - c) / denominator;
  return lag + Math.max(-0.5, Math.min(0.5, shift));
}

function estimate(hz: number, confidence: number) {
  // Allow rounding at the limits, never publish out-of-range estimates.
  if (!Number.isFinite(hz) || hz < MIN_PITCH_HZ - 0.5 || hz > MAX_PITCH_HZ + 0.5) return unvoiced();
  return { hz: Math.max(MIN_PITCH_HZ, Math.min(MAX_PITCH_HZ, hz)), confidence };
}

/** YIN-style cumulative mean normalized difference, first sufficiently deep minimum. */
export const estimateYin: FrameEstimator = (samples, sampleRate) => {
  const limits = bounds(samples, sampleRate);
  if (!limits) return unvoiced();
  const { minLag, maxLag, overlap } = limits;
  const differences = new Float64Array(maxLag + 1);
  differences[0] = 1;
  let cumulative = 0;
  for (let lag = 1; lag <= maxLag; lag++) {
    let difference = 0;
    for (let i = 0; i < overlap; i++) {
      const delta = samples[i] - samples[i + lag];
      difference += delta * delta;
    }
    cumulative += difference;
    differences[lag] = cumulative > 0 ? difference * lag / cumulative : 1;
  }
  let best = 1;
  for (let lag = minLag; lag <= maxLag; lag++) {
    best = Math.min(best, differences[lag]);
    if (differences[lag] >= YIN_THRESHOLD) continue;
    while (lag < maxLag && differences[lag + 1] < differences[lag]) lag++;
    return estimate(sampleRate / interpolatedLag(differences, lag), 1 - differences[lag]);
  }
  // Keep weak periodicity only as evidence for drawing short gaps.
  // A silent central hop must break the contour even if the window edges contain voice.
  const width = Math.round(sampleRate * HOP_SECONDS);
  const start = Math.floor((samples.length - width) / 2);
  let sum = 0, energy = 0;
  for (const value of samples.subarray(start, start + width)) {
    sum += value;
    energy += value * value;
  }
  const variance = energy / width - (sum / width) ** 2;
  return { hz: null, confidence: variance >= MIN_RMS ** 2 ? 1 - best : 0 };
};

/** Baseline for comparison: normalized autocorrelation, first strong local peak. */
export const estimateAutocorrelation: FrameEstimator = (samples, sampleRate) => {
  const limits = bounds(samples, sampleRate);
  if (!limits) return unvoiced();
  const { minLag, maxLag, overlap } = limits;
  const correlations = new Float64Array(maxLag + 1);
  let mean = 0;
  for (const value of samples) mean += value / samples.length;
  for (let lag = minLag - 1; lag <= maxLag; lag++) {
    let numerator = 0, left = 0, right = 0;
    for (let i = 0; i < overlap; i++) {
      const a = samples[i] - mean, b = samples[i + lag] - mean;
      numerator += a * b;
      left += a * a;
      right += b * b;
    }
    const denominator = Math.sqrt(left * right);
    correlations[lag] = denominator ? numerator / denominator : 0;
  }
  for (let lag = minLag; lag <= maxLag; lag++) {
    if (correlations[lag] >= 0.85 && correlations[lag] >= correlations[lag - 1] &&
        (lag === maxLag || correlations[lag] >= correlations[lag + 1])) {
      return estimate(sampleRate / interpolatedLag(correlations, lag), correlations[lag]);
    }
  }
  return unvoiced();
};

// Retry weak frames only while tracking a voice. Averaging over ~1 ms
// attenuates high-frequency noise before an independent periodicity check.
function retryWeakFrame(samples: Float32Array, rate: number, previous: number) {
  const width = Math.max(1, Math.round(rate * 0.001));
  const filtered = new Float32Array(samples.length - width + 1);
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += samples[i];
    if (i >= width) sum -= samples[i - width];
    if (i >= width - 1) filtered[i - width + 1] = sum / width;
  }
  const candidate = estimateAutocorrelation(filtered, rate);
  return candidate.hz && Math.abs(semitoneDistance(candidate.hz, previous)) <= 2.5
    ? candidate : null;
}

export function* pitchFrames(samples: Float32Array, sampleRate: number, estimator?: FrameEstimator, profile = DEFAULT_PITCH_PROFILE): Generator<PitchFrame> {
  if (!Number.isFinite(sampleRate) || sampleRate <= 0) return;
  const window = Math.max(1, Math.round(sampleRate * profile.windowSeconds));
  const hop = Math.max(1, Math.round(sampleRate * profile.hopSeconds));
  const maxMissed = Math.round(.08 * sampleRate / hop);
  let previous: number | null = null;
  let missed = 0;
  for (let offset = 0; offset + window <= samples.length; offset += hop) {
    const frame = samples.subarray(offset, offset + window);
    let result = (estimator ?? estimateYin)(frame, sampleRate);
    // Explicit estimators remain isolated for benchmarks. A silent hop resets tracking.
    if (!estimator && previous !== null && result.hz === null && result.confidence >= 0.3) {
      result = retryWeakFrame(frame, sampleRate, previous) ?? result;
    }
    // Retain a reference for up to 80 ms of uncertain periodicity. Never
    // write a prediction into the signal or carry the reference across silence.
    if (result.hz !== null) {
      previous = result.hz;
      missed = 0;
    } else if (result.confidence === 0 || ++missed > maxMissed) {
      previous = null;
    }
    let rms: number | undefined;
    if (profile.measureLevel) {
      let sum = 0, energy = 0;
      for (const value of frame) {
        sum += value;
        energy += value * value;
      }
      rms = Math.sqrt(Math.max(0, energy / frame.length - (sum / frame.length) ** 2));
    }
    yield { time: (offset + window / 2) / sampleRate, ...result, ...(rms === undefined ? {} : { rms }) };
  }
}

export function analyzePitch(samples: Float32Array, sampleRate: number, estimator?: FrameEstimator, profile = DEFAULT_PITCH_PROFILE): PitchAnalysis {
  return { duration: samples.length / sampleRate, frames: Array.from(pitchFrames(samples, sampleRate, estimator, profile)) };
}

/** Ignore isolated detections; never fill a gap by interpolation. */
export function voicedSegments(frames: readonly PitchFrame[], minimumFrames = 4): PitchFrame[][] {
  const segments: PitchFrame[][] = [];
  let current: PitchFrame[] = [];
  const end = () => {
    if (current.length >= minimumFrames) segments.push(current);
    current = [];
  };
  for (const frame of frames) {
    if (frame.hz === null) end();
    else current.push(frame);
  }
  end();
  return segments;
}

export function semitoneDistance(hz: number, base: number): number {
  return 12 * Math.log2(hz / base);
}
