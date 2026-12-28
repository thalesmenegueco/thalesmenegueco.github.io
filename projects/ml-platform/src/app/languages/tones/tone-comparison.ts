import { PitchAnalysis, semitoneDistance } from './pitch';
import { focusSyllable } from './syllable-focus';
import { MandarinTone, playbackAllowed, ToneExample, TONE_EXAMPLES } from './tone-listening';

export const COMPARISON_PLOT = { left: 52, right: 460, top: 16, bottom: 180 };

export function comparisonExamples(preview: boolean): readonly ToneExample[] {
  return TONE_EXAMPLES.filter(example => comparisonAllowed(example, preview));
}

export function comparisonAllowed(example: ToneExample, preview: boolean): boolean {
  const ref = example.reference;
  return example.syllables.length === 1 && example.syllables[0].realized !== 0 &&
    playbackAllowed(example, preview) && (preview || (Number.isInteger(ref.analysisVersion) &&
      ref.analysisVersion! > 0 && !!ref.origin.trim() && !!ref.authorization.trim() && !!ref.variant.trim()));
}

export function comparisonContext(example: ToneExample): string {
  return `compare:${example.id}:v${example.version}`;
}

type Direction = 'up' | 'down' | 'stable';
interface RelativeContour {
  segments: readonly (readonly { time: number; height: number }[])[];
  direction: Direction | null;
  start: number;
  end: number;
  excluded: number;
  ambiguous: boolean;
}

function median(values: number[]): number {
  values.sort((a, b) => a - b);
  return (values[Math.floor(values.length / 2)] + values[Math.floor((values.length - 1) / 2)]) / 2;
}

/** Align the main supported syllable interval, not distant detections or silence.
 * Each isolated syllable has its own zero (median of detections in the initial 10%).
 * This is movement-only comparison, NOT a speaker calibration. No gaps are filled.
 */
export function relativeContour(analysis: PitchAnalysis): RelativeContour | null {
  if (!Number.isFinite(analysis.duration) || analysis.duration <= 0) return null;
  const focus = focusSyllable(analysis.frames);
  if (!focus) return null;
  const { segments, start, end, excluded, ambiguous } = focus;
  const frames = segments.flat();
  const span = end - start;
  if (span <= 0 || start < 0 || end > analysis.duration ||
    frames.some(frame => !Number.isFinite(frame.hz) || frame.hz! <= 0)) return null;

  const initial = median(frames.filter(frame => frame.time <= start + span * .1 + 1e-8)
    .map(frame => semitoneDistance(frame.hz!, 1)));
  const relative = segments.map(segment => segment.map(frame => ({
    time: (frame.time - start) / span,
    height: semitoneDistance(frame.hz!, 1) - initial,
  })));

  // A descriptive observation is deliberately stricter than drawing a curve.
  // Reject sparse/fragmented traces, likely octave jumps and undersampled edges.
  const interval = analysis.frames.filter(frame => frame.time >= start && frame.time <= end);
  const early = frames.filter(frame => frame.time <= start + span / 4);
  const late = frames.filter(frame => frame.time >= end - span / 4);
  const reliable = !ambiguous && !focus.internalExcluded && frames.length >= 8 && span >= .14 && span <= 3 &&
    frames.length / interval.length >= .8 && early.length >= 3 && late.length >= 3 &&
    frames.every((frame, i) => frame.confidence >= .8 && (i === 0 || (
      frame.time - frames[i - 1].time <= .080001 &&
      Math.abs(semitoneDistance(frame.hz!, frames[i - 1].hz!)) <= 5
    )));
  let direction: Direction | null = null;
  if (reliable) {
    const edge = (items: typeof frames) => median(items.map(frame => semitoneDistance(frame.hz!, 1)));
    const change = edge(late) - edge(early);
    const heights = relative.flat().map(point => point.height);
    if (change >= 2) direction = 'up';
    else if (change <= -2) direction = 'down';
    // Similar endpoints alone do not make a dipping/rising contour stable.
    else if (Math.max(...heights) - Math.min(...heights) <= 2) direction = 'stable';
  }
  return { segments: relative, direction, start, end, excluded, ambiguous };
}

const directionText: Record<Direction, string> = {
  up: 'termina mais aguda do que começa',
  down: 'termina mais grave do que começa',
  stable: 'permanece aproximadamente estável',
};

export function buildComparisonChart(reference: PitchAnalysis, attempt: PitchAnalysis | undefined, tone: MandarinTone) {
  const ref = relativeContour(reference);
  if (!ref) return null;
  const own = attempt ? relativeContour(attempt) : null;
  const plot = COMPARISON_PLOT;
  const heights = [...ref.segments.flat(), ...(own?.segments.flat() ?? [])].map(point => point.height);
  const limit = Math.max(3, Math.ceil(Math.max(...heights.map(Math.abs)) / 3) * 3);
  const x = (time: number) => plot.left + time * (plot.right - plot.left);
  const y = (height: number) => plot.bottom - (height + limit) / (2 * limit) * (plot.bottom - plot.top);
  const paths = (contour: RelativeContour) => contour.segments.map(segment => segment.map((point, i) =>
    `${i ? 'L' : 'M'}${x(point.time).toFixed(2)} ${y(point.height).toFixed(2)}`).join(''));
  // The third tone may include a dip and sometimes a rise. Do not collapse it
  // to an endpoint direction. A mismatch in measured reference direction is
  // a limitation of the recording/detector, never feedback about the learner.
  const expected: Direction | null = tone === 1 ? 'stable' : tone === 2 ? 'up' : tone === 4 ? 'down' : null;
  const referenceClear = !!expected && ref.direction === expected;
  const observation = referenceClear && ref.direction && own?.direction
    ? `Na referência, a voz ${directionText[ref.direction]}; na sua tentativa, ${directionText[own.direction]}.`
    : null;
  return {
    referencePaths: paths(ref),
    attemptPaths: own ? paths(own) : [],
    yTicks: [-limit, 0, limit].map(height => ({ height, y: y(height) })),
    xTicks: [0, .5, 1].map(time => ({ x: x(time), label: time === 0 ? 'Início' : time === 1 ? 'Fim' : 'Meio' })),
    observation,
    referenceClear,
    referenceSpan: { start: ref.start, end: ref.end, duration: reference.duration },
    attemptSpan: own && attempt ? { start: own.start, end: own.end, duration: attempt.duration } : null,
    attemptFocused: !!own?.excluded,
    attemptAmbiguous: own?.ambiguous ?? false,
  };
}
