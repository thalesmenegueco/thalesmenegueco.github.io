import { PitchAnalysis, PitchFrame, semitoneDistance, voicedSegments } from './pitch';

export const PLOT = { left: 48, right: 460, top: 18, bottom: 170 };

export interface PitchChart {
  paths: readonly string[];
  yTicks: readonly { y: number; hz: number }[];
  xTicks: readonly { x: number; seconds: number }[];
  summary: string;
  firstHz: number;
  lastHz: number;
  measured: number;
  total: number;
  guides: readonly string[];
}

function median(values: number[]): number {
  values.sort((a, b) => a - b);
  const middle = Math.floor(values.length / 2);
  return (values[middle] + values[Math.floor((values.length - 1) / 2)]) / 2;
}

/** Log-frequency scale focused on this attempt. This is not speaker calibration. */
export function buildPitchChart(analysis: PitchAnalysis): PitchChart | null {
  const segments = voicedSegments(analysis.frames, 2);
  const voiced = segments.flat();
  if (voiced.length < 4 || !Number.isFinite(analysis.duration) || analysis.duration <= 0) return null;

  const heights = voiced.map(frame => semitoneDistance(frame.hz!, 1));
  const center = median([...heights]);
  const min = Math.floor(Math.min(center - 6, ...heights) / 3) * 3;
  const max = Math.ceil(Math.max(center + 6, ...heights) / 3) * 3;
  // Keep absolute playback times, trimming only unused margins.
  const start = Math.max(0, voiced[0].time - 0.15);
  const end = Math.min(analysis.duration, voiced[voiced.length - 1].time + 0.15);
  const x = (time: number) => PLOT.left + (time - start) / (end - start) * (PLOT.right - PLOT.left);
  const y = (height: number) => PLOT.bottom - (height - min) / (max - min) * (PLOT.bottom - PLOT.top);

  const pathFor = (segment: PitchFrame[]) => segment.map((frame, i) => {
    const height = semitoneDistance(frame.hz!, 1);
    return `${i ? 'L' : 'M'}${x(frame.time).toFixed(2)} ${y(height).toFixed(2)}`;
  }).join('');
  const paths = segments.map(pathFor);
  const guides: string[] = [];
  for (let i = 1; i < segments.length; i++) {
    const left = segments[i - 1].at(-1)!;
    const right = segments[i][0];
    const dt = right.time - left.time;
    const delta = semitoneDistance(right.hz!, left.hz!);
    // Visual interpolation only. A dropout may contain weak or isolated
    // detections. Stop at sustained loss of signal, long breaks or abrupt jumps.
    if (dt > 0.600001 || Math.abs(delta) > Math.min(12, 1 + 60 * dt)) continue;
    const gap = analysis.frames.filter(f => f.time > left.time && f.time < right.time);
    let unsupported = 0;
    const pause = gap.some(f => {
      unsupported = f.confidence === 0 ? unsupported + 1 : 0;
      return unsupported >= 4;
    });
    if (!pause && gap.some(f => f.confidence > 0)) guides.push(pathFor([left, right]));
  }

  const yTicks = [min, (min + max) / 2, max].map(height => ({
    y: y(height), hz: Math.round(2 ** (height / 12)),
  }));
  const xTicks = [start, (start + end) / 2, end].map(seconds => ({ x: x(seconds), seconds }));
  const edge = (frames: readonly PitchFrame[]) => median(frames.map(frame => frame.hz!));
  const first = edge(segments[0].slice(0, 3));
  const last = edge(segments.at(-1)!.slice(-3));
  const change = semitoneDistance(last, first);
  const movement = change > 1 ? 'mais aguda que a inicial' : change < -1 ? 'mais grave que a inicial' : 'próxima da altura inicial';
  const count = segments.length;
  const summary = count > 1
    ? `Detectamos ${count} trechos. A altura final é ${movement}.`
    : `A altura ao final do trecho estimado é ${movement}. Observe o percurso entre o início e o fim.`;
  const total = analysis.frames.filter(f => f.time >= voiced[0].time && f.time <= voiced.at(-1)!.time).length;
  return { paths, guides, yTicks, xTicks, summary, measured: voiced.length, total,
    firstHz: Math.round(first), lastHz: Math.round(last) };
}
