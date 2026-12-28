import { analyzeVoice } from './pitch-analysis';
import { SYLLABLE_PITCH_PROFILE } from './pitch';
import { relativeContour } from './tone-comparison';

function testWav(seconds = .5): Blob {
  const rate = 16000;
  const count = Math.round(rate * seconds);
  const bytes = new ArrayBuffer(44 + count * 2);
  const view = new DataView(bytes);
  function ascii(offset: number, text: string) {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  }
  ascii(0, 'RIFF'); view.setUint32(4, bytes.byteLength - 8, true);
  ascii(8, 'WAVE'); ascii(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true);
  view.setUint16(22, 1, true); view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true);
  view.setUint16(34, 16, true); ascii(36, 'data');
  view.setUint32(40, count * 2, true);
  for (let i = 0; i < count; i++) view.setInt16(44 + i * 2, 10000 * Math.sin(2 * Math.PI * 220 * i / rate), true);
  return new Blob([bytes], { type: 'audio/wav' });
}

describe('browser voice analysis', () => {
  it('decodes a recorded-format audio blob and analyzes resampled mono PCM', async () => {
    const controller = new AbortController();
    const analysis = await analyzeVoice(testWav(), controller.signal);
    expect(analysis.duration).toBeCloseTo(0.5, 2);
    const voiced = analysis.frames.filter(frame => frame.hz !== null);
    expect(voiced.length).toBeGreaterThan(10);
    expect(voiced.every(frame => Math.abs(frame.hz! - 220) < 5)).toBeTrue();
  });

  it('decodes and draws a 250 ms audio clip without waiting for trailing silence', async () => {
    const result = await analyzeVoice(testWav(.25), new AbortController().signal, SYLLABLE_PITCH_PROFILE);
    expect(result.duration).toBeCloseTo(.25, 3);
    expect(relativeContour(result)).not.toBeNull();
    expect(relativeContour(result)?.direction).toBe('stable');
  });

  it('rejects an already cancelled attempt without decoding it', async () => {
    const controller = new AbortController();
    controller.abort();
    await expectAsync(analyzeVoice(testWav(), controller.signal)).toBeRejected();
  });

  it('rejects unsupported audio instead of inventing a contour', async () => {
    const controller = new AbortController();
    await expectAsync(analyzeVoice(new Blob(['not audio']), controller.signal)).toBeRejected();
  });
});
