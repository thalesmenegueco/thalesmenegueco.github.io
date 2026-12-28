import { PitchFrame, semitoneDistance } from './pitch';

export interface SyllableFocus {
  readonly segments: readonly PitchFrame[][];
  /** The span of the selected measurements in the original audio. */
  readonly start: number;
  readonly end: number;
  readonly excluded: number;
  readonly internalExcluded: boolean;
  /** Competing candidates of similar strength: do not give automatic advice. */
  readonly ambiguous: boolean;
}

const MAX_GAP = .22;
const EDGE_EXTENSION = .08;
const LONG_RUN_LIMIT = 120;

function median(values: number[]): number {
  values.sort((a, b) => a - b);
  return (values[Math.floor(values.length / 2)] + values[Math.floor((values.length - 1) / 2)]) / 2;
}

function compatible(a: PitchFrame, b: PitchFrame): boolean {
  const gap = b.time - a.time;
  return gap > 0 && gap <= MAX_GAP + 1e-8 &&
    Math.abs(semitoneDistance(b.hz!, a.hz!)) <= Math.min(12, 5 + 35 * gap);
}

/** Split at detector gaps and abrupt potential register errors. Never repair
 * an octave by assigning a new frequency. Even a genuine fast change can be
 * uncertain, so keep separate paths and only compare a supported interval.
 */
function measuredRuns(frames: readonly PitchFrame[]): PitchFrame[][] {
  const runs: PitchFrame[][] = [];
  let run: PitchFrame[] = [];
  const flush = () => {
    if (run.length >= 2) runs.push(run);
    run = [];
  };
  for (const frame of frames) {
    if (frame.hz === null || !Number.isFinite(frame.hz) || frame.hz <= 0 || !Number.isFinite(frame.time)) {
      flush();
      continue;
    }
    const previous = run.at(-1);
    if (previous && (!compatible(previous, frame) || frame.time - previous.time > .05)) flush();
    run.push(frame);
  }
  flush();
  return runs;
}

interface Anchor {
  readonly frame: PitchFrame;
  readonly run: PitchFrame[];
}

/** A robust upper reference for energy; a single loud transient cannot set
 * the floor. When RMS is unavailable, selection uses voiced support alone.
 */
function sustainedPeak(runs: PitchFrame[][]): number {
  let peak = 0;
  for (const run of runs) {
    if (run.length < 4) continue;
    const width = Math.min(5, run.length);
    for (let i = 0; i + width <= run.length; i++) {
      const levels = run.slice(i, i + width).map(frame => frame.rms ?? NaN);
      if (levels.every(Number.isFinite)) peak = Math.max(peak, median(levels));
    }
  }
  return peak;
}

/** Find the main supported voiced event, independent of the intended tone.
 * Strong sustained frames identify the core; weak compatible measurements
 * just inside/next to it can still be drawn. Long pauses, weak periodic
 * background and isolated pitch jumps cannot determine the chart's origin.
 */
export function focusSyllable(frames: readonly PitchFrame[]): SyllableFocus | null {
  const runs = measuredRuns(frames);
  const peak = sustainedPeak(runs);
  const floor = peak * .15;
  const groups: Anchor[][] = [];
  let group: Anchor[] = [];
  for (const run of runs) {
    for (const frame of run) {
      if (peak > 0 && frame.rms !== undefined && frame.rms < floor) continue;
      const last = group.at(-1)?.frame;
      if (last && !compatible(last, frame)) {
        groups.push(group);
        group = [];
      }
      group.push({ frame, run });
    }
  }
  if (group.length) groups.push(group);

  const candidates = groups.filter(anchors => anchors.length >= 4).map(anchors => {
    // Use level and amount of continuous evidence, not total recording length.
    // Cap the duration contribution so a long quiet hum cannot dominate a short voice.
    const level = peak > 0 ? median(anchors.map(anchor => anchor.frame.rms ?? peak)) : 1;
    const confidence = median(anchors.map(anchor => anchor.frame.confidence));
    return { anchors, score: level * Math.sqrt(Math.min(LONG_RUN_LIMIT, anchors.length)) * confidence };
  }).sort((a, b) => b.score - a.score);
  const best = candidates[0];
  if (!best) return null;

  const first = best.anchors[0], last = best.anchors.at(-1)!;
  const includedRuns = new Set(best.anchors.map(anchor => anchor.run));
  const segments = runs.filter(run => includedRuns.has(run)).map(run => {
    // Keep quiet onsets/releases only within the same continuous pitch run,
    // rather than joining isolated low-level detections elsewhere in the audio.
    const from = first.frame.time - (run === first.run ? EDGE_EXTENSION : 0);
    const to = last.frame.time + (run === last.run ? EDGE_EXTENSION : 0);
    return run.filter(frame => frame.time >= from - 1e-8 && frame.time <= to + 1e-8);
  }).filter(segment => segment.length >= 2);
  const selected = segments.flat();
  if (selected.length < 4) return null;

  const start = selected[0].time, end = selected.at(-1)!.time;
  const included = new Set(selected);
  return {
    segments,
    start,
    end,
    internalExcluded: frames.some(frame => frame.hz !== null && frame.time >= start && frame.time <= end && !included.has(frame)),
    excluded: frames.filter(frame => frame.hz !== null).length - selected.length,
    ambiguous: candidates.length > 1 && candidates[1].score >= best.score * .65,
  };
}
