import {
  analyzePitch, estimateAutocorrelation, estimateYin, PITCH_SAMPLE_RATE,
  semitoneDistance, voicedSegments,
} from './pitch';
import { buildPitchChart } from './pitch-chart';

const rate = PITCH_SAMPLE_RATE;

function tone(seconds: number, frequency: (time: number) => number, harmonic = false): Float32Array {
  const samples = new Float32Array(Math.round(seconds * rate));
  let phase = 0;
  for (let i = 0; i < samples.length; i++) {
    phase += 2 * Math.PI * frequency(i / rate) / rate;
    samples[i] = harmonic
      ? 0.12 * Math.sin(phase) + 0.3 * Math.sin(phase * 2) + 0.16 * Math.sin(phase * 3)
      : 0.3 * Math.sin(phase);
  }
  return samples;
}

function median(values: number[]): number {
  values.sort((a, b) => a - b);
  return values[Math.floor(values.length / 2)];
}

describe('pitch analysis', () => {
  for (const hz of [120, 220, 330]) {
    it(`estimates ${hz} Hz within 0.5 semitones on central frames`, () => {
      const analysis = analyzePitch(tone(0.8, () => hz), rate);
      const frames = analysis.frames.filter(frame => frame.time > 0.1 && frame.time < 0.7);
      expect(frames.filter(frame => frame.hz !== null).length).toBe(frames.length);
      expect(median(frames.map(frame => Math.abs(semitoneDistance(frame.hz!, hz))))).toBeLessThan(0.5);
    });
  }

  it('compares YIN and the autocorrelation baseline on harmonic-rich signals', () => {
    const samples = tone(0.5, () => 220, true);
    const error = (method: typeof estimateYin) => median(analyzePitch(samples, rate, method).frames.map(frame =>
      frame.hz === null ? Infinity : Math.abs(semitoneDistance(frame.hz, 220))));
    expect(error(estimateYin)).toBeLessThan(0.5);
    expect(error(estimateYin)).toBeLessThanOrEqual(error(estimateAutocorrelation) + 0.1);
  });

  for (const [from, to] of [[110, 280], [280, 110]]) {
    it(`tracks a ramp from ${from} to ${to} Hz`, () => {
      const analysis = analyzePitch(tone(1, t => from + (to - from) * t), rate);
      const voiced = analysis.frames.filter(frame => frame.hz !== null);
      expect(voiced.length / analysis.frames.length).toBeGreaterThan(0.9);
      const errors = voiced.map(frame => Math.abs(semitoneDistance(frame.hz!, from + (to - from) * frame.time)));
      expect(median(errors)).toBeLessThan(0.5);
      expect(Math.sign(voiced.at(-1)!.hz! - voiced[0].hz!)).toBe(Math.sign(to - from));
    });
  }

  it('rejects silence, DC and deterministic white noise', () => {
    const noise = new Float32Array(rate);
    let seed = 19;
    for (let i = 0; i < noise.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      noise[i] = (seed / 4294967296 - 0.5) * 0.4;
    }
    for (const samples of [new Float32Array(rate), new Float32Array(rate).fill(0.2), noise]) {
      const analysis = analyzePitch(samples, rate);
      expect(analysis.frames.every(frame => frame.hz === null)).toBeTrue();
      expect(buildPitchChart(analysis)).toBeNull();
    }
  });

  it('tracks a harmonic-rich tone mixed with reproducible moderate noise', () => {
    const samples = tone(1, () => 170, true);
    let seed = 29;
    for (let i = 0; i < samples.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      samples[i] += (seed / 4294967296 - 0.5) * 0.08;
    }
    for (const method of [estimateYin, estimateAutocorrelation]) {
      const analysis = analyzePitch(samples, rate, method);
      const voiced = analysis.frames.filter(frame => frame.hz !== null);
      expect(voiced.length / analysis.frames.length).toBeGreaterThan(0.9);
      expect(median(voiced.map(frame => Math.abs(semitoneDistance(frame.hz!, 170))))).toBeLessThan(0.5);
    }
  });

  it('keeps a pause as a gap between separate chart paths', () => {
    const samples = new Float32Array(rate * 1.5);
    samples.set(tone(0.5, () => 140));
    samples.set(tone(0.5, () => 250), rate);
    const analysis = analyzePitch(samples, rate);
    expect(analysis.frames.filter(frame => frame.time > 0.6 && frame.time < 0.9)
      .every(frame => frame.hz === null)).toBeTrue();
    expect(voicedSegments(analysis.frames).length).toBe(2);
    const chart = buildPitchChart(analysis)!;
    expect(chart.paths.length).toBe(2);
    expect(chart.paths.every(path => path.startsWith('M') && !path.includes('NaN'))).toBeTrue();
    expect(chart.guides).toEqual([]);
    expect(chart.xTicks[2].seconds).toBe(1.5);
  });

  it('does not display isolated estimates or insufficient audio', () => {
    expect(buildPitchChart(analyzePitch(tone(0.02, () => 220), rate))).toBeNull();
    expect(buildPitchChart({ duration: 1, frames: [{ time: 0.5, hz: 220, confidence: 1 }] })).toBeNull();
  });

  it('uses a logarithmic scale with a visible range for a stable voice', () => {
    const chart = buildPitchChart(analyzePitch(tone(0.5, () => 220), rate))!;
    expect(chart.yTicks[0].hz).toBeLessThan(chart.yTicks[1].hz);
    expect(chart.yTicks[1].hz).toBeLessThan(chart.yTicks[2].hz);
    expect(chart.yTicks[0].y).toBeGreaterThan(chart.yTicks[2].y);
    expect(chart.summary).toContain('próxima da altura inicial');
  });
});

describe('pitch contour continuity', () => {
  function fragmented(missing = 3, confidence = 0.72, endHz = 210) {
    return { duration: 4, frames: Array.from({ length: 6 + missing }, (_, i) => ({
      time: 2 + i * 0.02,
      hz: i < 3 ? 200 : i < 3 + missing ? null : endHz,
      confidence: i >= 3 && i < 3 + missing ? confidence : 0.95,
    })) };
  }

  it('retains short runs, focuses the time axis and separates visual estimates from F0', () => {
    const input = fragmented();
    const chart = buildPitchChart(input)!;
    expect(chart.paths.length).toBe(2);
    expect(chart.guides.length).toBe(1);
    expect(input.frames[4].hz).toBeNull();
    expect(chart.xTicks[0].seconds).toBeCloseTo(1.85);
    expect(chart.xTicks[2].seconds).toBeCloseTo(2.31);
  });

  it('leaves long gaps, silence and large jumps blank', () => {
    for (const input of [fragmented(31), fragmented(1, 0), fragmented(5, 0), fragmented(1, 0.75, 300)]) {
      expect(buildPitchChart(input)!.guides).toEqual([]);
    }
  });

  it('keeps a silent center blank when voice surrounds it', () => {
    const samples = tone(0.05, () => 200);
    samples.fill(0, 180, 420);
    expect(estimateYin(samples, rate)).toEqual({ hz: null, confidence: 0 });
  });
});

describe('tracking a fading vowel', () => {
  for (const [from, to] of [[240, 75], [75, 240], [150, 150]]) {
    it(`recovers noisy frames from ${from} to ${to} Hz without forcing direction`, () => {
      let phase = 0, seed = 17;
      const samples = Float32Array.from({ length: rate / 2 }, (_, i) => {
        const t = 2 * i / rate;
        phase += 2 * Math.PI * (from + (to - from) * t) / rate;
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const vowel = Math.sin(phase) + 0.6 * Math.sin(2 * phase) + 0.35 * Math.sin(3 * phase);
        return 0.15 * Math.exp(-3 * t) * vowel + 0.025 * (seed / 4294967296 - 0.5);
      });
      const original = analyzePitch(samples, rate, estimateYin).frames;
      const tracked = analyzePitch(samples, rate).frames;
      expect(original.some(f => f.hz === null)).toBeTrue();
      tracked.forEach((frame, i) => {
        if (original[i].hz !== null) expect(frame).toEqual(original[i]);
        const target = from + (to - from) * frame.time * 2;
        expect(Math.abs(semitoneDistance(frame.hz!, target))).toBeLessThan(1);
      });
    });
  }

  it('does not extend a falling vowel through silence or broadband noise', () => {
    const samples = new Float32Array(rate);
    samples.set(tone(0.4, t => 240 - 300 * t, true));
    let seed = 21;
    for (let i = rate * 0.6; i < rate; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      samples[i] = 0.1 * (seed / 4294967296 - 0.5);
    }
    const result = analyzePitch(samples, rate);
    expect(result.frames.filter(f => f.time > 0.43).every(f => f.hz === null)).toBeTrue();
  });
});

describe('visual guides between fragments', () => {
  function chart(confidence: number, last: number, missing = 6) {
    const frames = Array.from({ length: missing + 4 }, (_, i) => {
      const hz = i < 2 ? 210 - i * 5 : i < missing + 2 ? null : last - 5 * (i - missing - 2);
      return { time: 0.02 * i, hz, confidence: hz === null ? confidence : 0.9 };
    });
    return buildPitchChart({ frames, duration: 1 })!;
  }

  it('shows a reversible guide without adding measurements', () => {
    const result = chart(0.5, 175);
    expect(result.guides.length).toBe(1);
    expect(result.measured).toBe(4);
    expect(result.total).toBe(10);
    expect(result.firstHz).toBe(208);
    expect(result.lastHz).toBe(173);
  });

  it('connects a 420 ms descent with intermittent evidence, preserving both endpoints', () => {
    const view = chart(0.18, 115, 20);
    expect(view.guides.length).toBe(1);
    expect(view.guides[0]).toBe('M' + view.paths[0].split('L')[1] + 'L' + view.paths[1].split('L')[0].slice(1));
    expect(view.measured).toBe(4);
    expect(view.total).toBe(24);
  });

  it('allows brief dropouts but keeps sustained loss of evidence blank', () => {
    const frames = Array.from({ length: 18 }, (_, i) => ({
      time: i * 0.02, hz: i < 2 ? 200 : i >= 16 ? 140 : null, confidence: i === 7 ? 0 : 0.4,
    }));
    expect(buildPitchChart({ frames, duration: 1 })!.guides.length).toBe(1);
    frames.slice(8, 11).forEach(frame => frame.confidence = 0);
    expect(buildPitchChart({ frames, duration: 1 })!.guides).toEqual([]);
  });

  it('rejects silence, long gaps and abrupt jumps', () => {
    for (const view of [chart(0, 175), chart(0.6, 175, 31), chart(0.6, 90), chart(0.6, 385)]) {
      expect(view.guides).toEqual([]);
    }
  });
});

describe('pitch tracking after a short noise burst', () => {
  it('reacquires a fading descent without inventing a value for the lost frame', () => {
    let phase = 0, seed = 17;
    const samples = Float32Array.from({ length: rate / 2 }, (_, i) => {
      phase += 2 * Math.PI * (210 - 180 * i / rate) / rate;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = i < 2500 ? 0 : i < 2850 ? 0.8 : 0.21;
      return 0.15 * (Math.sin(phase) + 0.6 * Math.sin(2 * phase) + 0.35 * Math.sin(3 * phase))
        + noise * (seed / 4294967296 - 0.5);
    });
    const analysis = analyzePitch(samples, rate);
    expect(analysis.frames[10].hz).toBeNull();
    expect(analysis.frames.slice(11).every(f => f.hz !== null &&
      Math.abs(semitoneDistance(f.hz, 210 - 180 * f.time)) < 1)).toBeTrue();
    expect(buildPitchChart(analysis)!.guides.length).toBe(1);
  });
});
