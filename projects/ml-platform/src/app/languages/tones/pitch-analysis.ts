import { PitchAnalysis, PitchFrame, PitchProfile, PITCH_SAMPLE_RATE, pitchFrames } from './pitch';

/** Decode the exact recorded blob, resampled by Web Audio. No microphone or playback context. */
export async function decodeVoice(blob: Blob): Promise<Float32Array> {
  const context = new OfflineAudioContext(1, 1, PITCH_SAMPLE_RATE);
  const decoded = await context.decodeAudioData(await blob.arrayBuffer());
  // Average channels explicitly; MediaRecorder may still return stereo despite the capture hint.
  const mono = new Float32Array(decoded.length);
  for (let channel = 0; channel < decoded.numberOfChannels; channel++) {
    const data = decoded.getChannelData(channel);
    for (let i = 0; i < mono.length; i++) mono[i] += data[i] / decoded.numberOfChannels;
  }
  return mono;
}

/** Yield regularly to the browser and abandon work on discard/navigation. */
export async function analyzeVoice(blob: Blob, signal: AbortSignal, profile?: PitchProfile): Promise<PitchAnalysis> {
  signal.throwIfAborted();
  const samples = await decodeVoice(blob);
  signal.throwIfAborted();
  const frames: PitchFrame[] = [];
  for (const frame of pitchFrames(samples, PITCH_SAMPLE_RATE, undefined, profile)) {
    frames.push(frame);
    if (frames.length % 12 === 0) {
      await new Promise<void>(resolve => setTimeout(resolve, 0));
      signal.throwIfAborted();
    }
  }
  return { duration: samples.length / PITCH_SAMPLE_RATE, frames };
}
