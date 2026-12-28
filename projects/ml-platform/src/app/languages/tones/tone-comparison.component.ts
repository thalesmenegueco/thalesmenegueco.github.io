import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, computed, effect, ElementRef, inject, InjectionToken,
  isDevMode, PLATFORM_ID, signal,
} from '@angular/core';
import { PitchAnalysis, SYLLABLE_PITCH_PROFILE } from './pitch';
import { analyzeVoice } from './pitch-analysis';
import { buildComparisonChart, COMPARISON_PLOT, comparisonContext, comparisonExamples } from './tone-comparison';
import { answerFor, TONE_DESCRIPTIONS } from './tone-listening';
import { MAX_RECORDING_SECONDS, VoiceRecorder } from './voice-recorder';

type AnalysisState =
  | { kind: 'idle' | 'loading' | 'error' }
  | { kind: 'ready'; analysis: PitchAnalysis };

export const COMPARISON_ANALYZER = new InjectionToken('Tone comparison analysis', {
  providedIn: 'root',
  factory: () => ({
    attempt: (blob: Blob, signal: AbortSignal) => analyzeVoice(blob, signal, SYLLABLE_PITCH_PROFILE),
    async reference(file: string, signal: AbortSignal): Promise<PitchAnalysis> {
      const response = await fetch(file, { signal });
      if (!response.ok) throw new Error('Reference unavailable');
      return analyzeVoice(await response.blob(), signal, SYLLABLE_PITCH_PROFILE);
    },
  }),
});

@Component({
  selector: 'app-tone-comparison',
  templateUrl: './tone-comparison.component.html',
  styleUrl: './tone-comparison.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToneComparisonComponent {
  readonly voice = inject(VoiceRecorder);
  private readonly analyzer = inject(COMPARISON_ANALYZER);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly examples = comparisonExamples(isDevMode());
  readonly exampleId = signal(this.examples[0]?.id ?? '');
  readonly example = computed(() => this.examples.find(item => item.id === this.exampleId()));
  readonly descriptions = TONE_DESCRIPTIONS;
  readonly answerFor = answerFor;
  readonly maxSeconds = MAX_RECORDING_SECONDS;
  readonly plot = COMPARISON_PLOT;
  readonly reference = signal<AnalysisState>({ kind: 'idle' });
  readonly attemptAnalysis = signal<AnalysisState>({ kind: 'idle' });
  readonly selectedId = signal<number | null>(null);
  readonly playbackError = signal(false);
  readonly adjustment = signal('');
  readonly adjustments = [
    'Manter a altura mais estável',
    'Experimentar uma subida mais clara',
    'Experimentar uma descida mais clara',
    'Mudar o momento da subida ou da descida',
    'Ouvir e repetir sem escolher uma mudança',
  ];
  readonly attempts = computed(() => {
    const example = this.example();
    return example ? this.voice.attempts().filter(attempt => attempt.context === comparisonContext(example)) : [];
  });
  readonly selected = computed(() => this.attempts().find(attempt => attempt.id === this.selectedId()) ?? this.attempts().at(-1));
  readonly chart = computed(() => {
    const ref = this.reference(), own = this.attemptAnalysis(), example = this.example();
    return ref.kind === 'ready' && example
      ? buildComparisonChart(ref.analysis, own.kind === 'ready' ? own.analysis : undefined, answerFor(example)) : null;
  });

  constructor() {
    // Analyze the exact reference file and the selected recording independently.
    // Only the reference is fetched; local recordings never leave the browser.
    effect(onCleanup => {
      const example = this.example();
      if (!this.browser || !example) return;
      const controller = new AbortController();
      onCleanup(() => controller.abort());
      this.reference.set({ kind: 'loading' });
      void this.analyzer.reference(example.reference.file, controller.signal).then(analysis => {
        if (!controller.signal.aborted && this.example()?.id === example.id) this.reference.set({ kind: 'ready', analysis });
      }, () => {
        if (!controller.signal.aborted && this.example()?.id === example.id) this.reference.set({ kind: 'error' });
      });
    });
    effect(onCleanup => {
      const attempt = this.selected();
      if (!this.browser || !attempt) {
        this.attemptAnalysis.set({ kind: 'idle' });
        return;
      }
      const controller = new AbortController();
      onCleanup(() => controller.abort());
      this.attemptAnalysis.set({ kind: 'loading' });
      void this.analyzer.attempt(attempt.blob, controller.signal).then(analysis => {
        if (!controller.signal.aborted && this.selected()?.id === attempt.id) this.attemptAnalysis.set({ kind: 'ready', analysis });
      }, () => {
        if (!controller.signal.aborted && this.selected()?.id === attempt.id) this.attemptAnalysis.set({ kind: 'error' });
      });
    });
  }

  selectExample(id: string): void {
    if (this.voice.state() !== 'idle' || id === this.exampleId() || !this.examples.some(item => item.id === id)) return;
    this.pausePlayback();
    this.reference.set({ kind: 'loading' });
    this.attemptAnalysis.set({ kind: 'idle' });
    this.exampleId.set(id);
    this.selectedId.set(null);
    this.adjustment.set('');
    this.playbackError.set(false);
  }

  selectAttempt(id: number): void {
    if (this.voice.state() !== 'idle' || this.selected()?.id === id || !this.attempts().some(attempt => attempt.id === id)) return;
    this.pausePlayback();
    this.attemptAnalysis.set({ kind: 'loading' });
    this.selectedId.set(id);
    this.playbackError.set(false);
  }

  captureAction(): void {
    if (this.voice.state() !== 'idle') {
      this.voice.stop();
      return;
    }
    const example = this.example();
    if (!example) return;
    this.pausePlayback();
    this.selectedId.set(null);
    this.playbackError.set(false);
    void this.voice.start(comparisonContext(example));
  }

  discard(id: number): void {
    this.pausePlayback();
    this.voice.discard(id);
    this.playbackError.set(false);
  }

  pausePlayback(event?: Event): void {
    this.host.nativeElement.querySelectorAll('audio').forEach(audio => {
      if (audio !== event?.target || this.voice.state() !== 'idle') audio.pause();
    });
  }
}
