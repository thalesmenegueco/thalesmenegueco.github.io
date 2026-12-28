import { analyzePitch, PitchAnalysis, PITCH_SAMPLE_RATE, SYLLABLE_PITCH_PROFILE, semitoneDistance } from './pitch';
import { buildComparisonChart, comparisonAllowed, comparisonContext, comparisonExamples, relativeContour } from './tone-comparison';
import { TONE_EXAMPLES } from './tone-listening';

function voiced(base: number, delta: number, count = 21, padding = 0): PitchAnalysis {
  return {
    duration: padding * 2 + count * .02 + .05,
    frames: Array.from({ length: count }, (_, i) => ({
      time: padding + .025 + i * .02,
      hz: base * 2 ** (delta * i / (count - 1) / 12),
      confidence: .95,
    })),
  };
}

describe('isolated tone comparison', () => {
  it('only makes reviewed isolated examples available in production and version-scopes attempts', () => {
    expect(comparisonExamples(false)).toEqual([]);
    expect(comparisonExamples(true)).toEqual(TONE_EXAMPLES.slice(0, 8));
    const example = TONE_EXAMPLES[0];
    expect(comparisonAllowed({ ...example, reference: { ...example.reference, review: 'approved', reviewer: 'Revisor' } }, false)).toBeFalse();
    expect(comparisonAllowed({ ...example, reference: { ...example.reference, review: 'approved', reviewer: 'Revisor', analysisVersion: 1 } }, false)).toBeTrue();
    expect(comparisonContext(example)).not.toEqual(comparisonContext({ ...example, version: 2 }));
  });

  it('aligns different vocal registers without judging their absolute heights', () => {
    const chart = buildComparisonChart(voiced(100, 6), voiced(250, 6), 2)!;
    expect(chart.referencePaths).toEqual(chart.attemptPaths);
    expect(chart.observation).toContain('na sua tentativa, termina mais aguda');
  });

  it('aligns different speaking speeds and ignores leading/trailing silence', () => {
    const a = voiced(140, -6, 21);
    const b = voiced(200, -6, 41, 1);
    const first = relativeContour(a)!, second = relativeContour(b)!;
    expect(first.segments[0][0].time).toBe(0);
    expect(second.segments[0][0].time).toBe(0);
    expect(first.segments[0].at(-1)!.time).toBe(1);
    expect(second.segments[0].at(-1)!.time).toBe(1);
    expect(first.segments[0][10].height).toBeCloseTo(second.segments[0][20].height, 5);
    expect(first.direction).toBe('down');
    expect(second.direction).toBe('down');
    expect(buildComparisonChart(a, b, 4)?.observation).toContain('mais grave');
  });

  it('describes one movement difference without a score or prescription', () => {
    const chart = buildComparisonChart(voiced(180, -7), voiced(200, 0), 4)!;
    expect(chart.observation).toBe('Na referência, a voz termina mais grave do que começa; na sua tentativa, permanece aproximadamente estável.');
  });

  it('draws only measured segments and withholds an observation for a fragmented recording', () => {
    const a = voiced(200, 5);
    const broken = { ...a, frames: a.frames.map((frame, i) => i >= 6 && i <= 14 ? { ...frame, hz: null, confidence: .4 } : frame) };
    const chart = buildComparisonChart(a, broken, 2)!;
    expect(chart.attemptPaths.length).toBe(2);
    expect(chart.observation).toBeNull();
  });

  it('shows the reference alone for absent or too short recordings and does not invent a comparison', () => {
    const ref = voiced(200, 5);
    for (const recording of [undefined, voiced(220, 3, 3), { duration: .5, frames: [] }]) {
      const chart = buildComparisonChart(ref, recording, 2)!;
      expect(chart.referencePaths.length).toBeGreaterThan(0);
      expect(chart.attemptPaths).toEqual([]);
      expect(chart.observation).toBeNull();
    }
    expect(buildComparisonChart({ duration: .5, frames: [] }, ref, 2)).toBeNull();
  });

  it('rejects a sudden likely octave error and does not confuse a dip with stability', () => {
    const a = voiced(200, 0);
    const jump = { ...a, frames: a.frames.map((frame, i) => i === 10 ? { ...frame, hz: frame.hz! * 2 } : frame) };
    const valley = { ...a, frames: a.frames.map((frame, i) => ({
      ...frame, hz: frame.hz! * 2 ** (-5 * Math.sin(Math.PI * i / 20) / 12),
    })) };
    expect(relativeContour(jump)?.direction).toBeNull();
    expect(relativeContour(valley)?.direction).toBeNull();
    expect(buildComparisonChart(a, valley, 1)?.observation).toBeNull();
  });

  it('withholds observations for a third tone or a reference whose measured movement conflicts with the intended tone', () => {
    const stable = voiced(180, 0);
    expect(buildComparisonChart(stable, voiced(200, 3), 4)?.referenceClear).toBeFalse();
    expect(buildComparisonChart(stable, voiced(200, 3), 4)?.observation).toBeNull();
    expect(buildComparisonChart(voiced(180, -5), voiced(200, 3), 3)?.observation).toBeNull();
  });

  it('withholds the observation when there is enough signal to display but too little to infer direction', () => {
    const short = voiced(200, 4, 6);
    expect(relativeContour(short)).not.toBeNull();
    expect(relativeContour(short)?.direction).toBeNull();
  });
});


describe('short syllable analysis', () => {
  const rate = PITCH_SAMPLE_RATE;

  function shortSyllable(duration: number, from: number, to: number, padding = 0): Float32Array {
    const samples = new Float32Array(Math.round((duration + 2 * padding) * rate));
    let phase = 0;
    for (let i = 0; i < samples.length; i++) {
      const t = i / rate - padding;
      if (t < 0 || t >= duration) continue;
      const envelope = Math.min(1, t / .02, (duration - t) / .02);
      phase += 2 * Math.PI * (from + (to - from) * t / duration) / rate;
      samples[i] = envelope * (.1 * Math.sin(phase) + .06 * Math.sin(phase * 2));
    }
    return samples;
  }

  const analyze = (samples: Float32Array) => analyzePitch(samples, rate, undefined, SYLLABLE_PITCH_PROFILE);

  it('draws an isolated rapid 100 ms movement without manufacturing an observation', () => {
    const result = analyze(shortSyllable(.1, 110, 260));
    expect(result.duration).toBeCloseTo(.1, 3);
    expect(relativeContour(result)).not.toBeNull();
    expect(relativeContour(result)?.direction).toBeNull();
  });

  it('recognizes rising and falling motion in recordings much shorter than a second', () => {
    const up = analyze(shortSyllable(.25, 130, 260));
    const down = analyze(shortSyllable(.25, 260, 130));
    expect(relativeContour(up)?.direction).toBe('up');
    expect(relativeContour(down)?.direction).toBe('down');
    expect(buildComparisonChart(up, down, 2)?.observation).toContain('mais grave');
  });

  it('does not require leading or trailing silence to draw a short syllable', () => {
    const exact = analyze(shortSyllable(.3, 130, 260));
    const padded = analyze(shortSyllable(.3, 130, 260, 1.5));
    expect(relativeContour(exact)?.direction).toBe('up');
    expect(relativeContour(padded)?.direction).toBe('up');
    expect(buildComparisonChart(exact, padded, 2)?.attemptPaths.length).toBeGreaterThan(0);
    expect(padded.frames.filter(frame => frame.time < 1.4 || frame.time > 2).every(frame => frame.hz === null)).toBeTrue();
  });

  it('keeps low and high clean voices accurate with the shorter window', () => {
    for (const hz of [75, 120, 220, 330]) {
      const central = analyze(shortSyllable(.3, hz, hz)).frames.filter(frame => frame.time > .06 && frame.time < .24);
      expect(central.length).toBeGreaterThan(8);
      expect(central.every(frame => frame.hz !== null && Math.abs(semitoneDistance(frame.hz, hz)) < .5)).toBeTrue();
    }
  });

  it('rejects silence and nonperiodic noise in the short-syllable profile', () => {
    let seed = 29;
    const noise = Float32Array.from({ length: rate / 2 }, () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return .4 * (seed / 4294967296 - .5);
    });
    for (const samples of [new Float32Array(rate / 2), noise, new Float32Array(rate / 2).fill(.2)]) {
      expect(relativeContour(analyze(samples))).toBeNull();
    }
  });
});

describe('focus on the isolated syllable', () => {
  // Frame-level regressions model the timing/scale symptom in attempts
  // 13 and 17 without claiming to have access to the user's recordings.
  function recording(duration: number, events: readonly { start: number; count: number; from: number; to: number; rms?: number }[]): PitchAnalysis {
    const frames = Array.from({ length: Math.floor(duration / .01) }, (_, i) => ({
      time: i * .01, hz: null as number | null, confidence: 0, rms: 0,
    }));
    for (const event of events) {
      const offset = Math.round(event.start / .01);
      for (let i = 0; i < event.count; i++) {
        frames[offset + i] = {
          time: (offset + i) * .01,
          hz: event.from * 2 ** (semitoneDistance(event.to, event.from) * i / Math.max(1, event.count - 1) / 12),
          confidence: .95, rms: event.rms ?? .1,
        };
      }
    }
    return { duration, frames };
  }

  it('does not stretch a two-second recording between an isolated initial detection and a short later syllable', () => {
    const attempt = recording(2, [
      { start: .04, count: 2, from: 190, to: 190, rms: .015 },
      { start: 1.68, count: 20, from: 180, to: 230 },
    ]);
    const ref = voiced(150, 4);
    const contour = relativeContour(attempt)!;
    expect(contour.start).toBeCloseTo(1.68, 2);
    expect(contour.end).toBeCloseTo(1.87, 2);
    expect(contour.excluded).toBe(2);
    expect(contour.segments.length).toBe(1);
    expect(contour.segments[0][0].time).toBe(0);
    expect(contour.segments[0].at(-1)!.time).toBe(1);
    expect(buildComparisonChart(ref, attempt, 2)?.attemptFocused).toBeTrue();
  });

  it('does not anchor height to distant low-register detections in a five-second recording', () => {
    const attempt = recording(5, [
      { start: .03, count: 5, from: 65, to: 65, rms: .02 },
      { start: .9, count: 6, from: 140, to: 155, rms: .03 },
      { start: 3.9, count: 33, from: 180, to: 235 },
      { start: 4.8, count: 4, from: 90, to: 90, rms: .015 },
    ]);
    const chart = buildComparisonChart(voiced(160, 4), attempt, 2)!;
    expect(chart.attemptSpan?.start).toBeCloseTo(3.9, 2);
    expect(chart.attemptSpan?.end).toBeCloseTo(4.22, 2);
    expect(Math.max(...chart.yTicks.map(tick => tick.height))).toBeLessThanOrEqual(6);
    expect(chart.attemptPaths.length).toBe(1);
  });

  it('uses energy to avoid a prolonged quiet periodic background, even when it has many more detections', () => {
    const attempt = recording(5, [
      { start: .1, count: 180, from: 100, to: 100, rms: .012 },
      { start: 2.25, count: 25, from: 180, to: 250, rms: .14 },
      { start: 3, count: 160, from: 100, to: 100, rms: .012 },
    ]);
    const contour = relativeContour(attempt)!;
    expect(contour.start).toBeCloseTo(2.25, 2);
    expect(contour.end).toBeCloseTo(2.49, 2);
    expect(contour.direction).toBe('up');
  });

  it('rejects a tiny wrong-register onset with an abrupt jump, without changing the remaining measured frequencies', () => {
    const attempt = recording(.4, [
      { start: .01, count: 3, from: 80, to: 80 },
      { start: .04, count: 25, from: 200, to: 250 },
    ]);
    const contour = relativeContour(attempt)!;
    expect(contour.start).toBeCloseTo(.04, 2);
    expect(contour.excluded).toBe(3);
    expect(contour.segments.length).toBe(1);
    expect(Math.max(...contour.segments[0].map(point => Math.abs(point.height)))).toBeLessThan(4);
  });

  it('preserves a brief internal dropout in a coherent third tone without drawing across it', () => {
    const attempt = recording(.5, [
      { start: .03, count: 12, from: 200, to: 130 },
      { start: .23, count: 18, from: 135, to: 200 },
    ]);
    const contour = relativeContour(attempt)!;
    expect(contour.start).toBeCloseTo(.03, 2);
    expect(contour.end).toBeCloseTo(.4, 2);
    expect(contour.segments.length).toBe(2);
    expect(contour.excluded).toBe(0);
    expect(buildComparisonChart(voiced(150, 0), attempt, 3)?.observation).toBeNull();
  });

  it('flags competing plausible syllables and omits automatic observation', () => {
    const attempt = recording(2, [
      { start: .14, count: 30, from: 150, to: 210 },
      { start: 1.4, count: 30, from: 190, to: 240 },
    ]);
    const chart = buildComparisonChart(voiced(150, 6), attempt, 2)!;
    expect(chart.attemptAmbiguous).toBeTrue();
    expect(chart.observation).toBeNull();
  });

  it('preserves a genuine large continuous movement rather than clamping the scale', () => {
    const attempt = recording(1, [{ start: .05, count: 75, from: 100, to: 350 }]);
    const chart = buildComparisonChart(voiced(150, 6), attempt, 2)!;
    expect(Math.max(...chart.yTicks.map(tick => tick.height))).toBeGreaterThan(18);
    expect(chart.attemptFocused).toBeFalse();
  });

  it('uses measured RMS to focus actual PCM containing quiet hum and a short syllable', () => {
    const rate = PITCH_SAMPLE_RATE;
    const duration = 2.6;
    let phase = 0;
    const audio = Float32Array.from({ length: Math.round(duration * rate) }, (_, i) => {
      const time = i / rate, hum = .012 * Math.sin(2 * Math.PI * 95 * time);
      const t = time - 1.75;
      if (t < 0 || t >= .25) return hum;
      const envelope = Math.min(1, t / .025, (.25 - t) / .025);
      phase += 2 * Math.PI * (180 + 75 * t / .25) / rate;
      return hum + .18 * envelope * Math.sin(phase);
    });
    const analysis = analyzePitch(audio, rate, undefined, SYLLABLE_PITCH_PROFILE);
    const contour = relativeContour(analysis)!;
    expect(contour.start).toBeGreaterThan(1.6);
    expect(contour.end).toBeLessThan(2.15);
    expect(contour.end - contour.start).toBeLessThan(.55);
    expect(contour.excluded).toBeGreaterThan(100);
    expect(contour.direction).toBe('up');
  });
});
