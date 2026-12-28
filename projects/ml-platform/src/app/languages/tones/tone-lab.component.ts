import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DOCUMENT, DecimalPipe } from '@angular/common';
import { LanguageTheme } from '../language-theme';
import { PitchContourComponent } from './pitch-contour.component';
import { ToneComparisonComponent } from './tone-comparison.component';
import { ToneListeningComponent } from './tone-listening.component';
import { MAX_RECORDING_SECONDS, VoiceRecorder } from './voice-recorder';

@Component({
  selector: 'app-tone-lab',
  imports: [RouterLink, DecimalPipe, PitchContourComponent, ToneListeningComponent, ToneComparisonComponent],
  providers: [VoiceRecorder],
  templateUrl: './tone-lab.component.html',
  styleUrl: './tone-lab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:pagehide)': 'leavePage()',
    '(document:visibilitychange)': 'visibilityChanged()',
  },
})
export class ToneLabComponent {
  readonly voice = inject(VoiceRecorder);
  readonly theme = inject(LanguageTheme);
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly playbackError = signal(false);
  readonly maxSeconds = MAX_RECORDING_SECONDS;
  readonly movement = signal('stable');
  readonly mode = signal<'explore' | 'listen' | 'compare'>('explore');
  readonly exploreAttempts = computed(() => this.voice.attempts().filter(attempt => attempt.context === 'explore'));
  private readonly listening = viewChild(ToneListeningComponent);
  readonly options = [
    { id: 'stable', label: 'Estável', instruction: 'Sustente a vogal “a” mantendo a altura da voz.' },
    { id: 'up', label: 'Ascendente', instruction: 'Comece a vogal “a” em uma altura confortável e suba suavemente.' },
    { id: 'down', label: 'Descendente', instruction: 'Comece a vogal “a” em uma altura confortável e desça suavemente.' },
  ];

  constructor() {
    this.theme.enterPage();
    inject(DestroyRef).onDestroy(() => {
      this.leavePage();
      this.theme.leavePage();
    });
  }

  setMode(mode: 'explore' | 'listen' | 'compare'): void {
    if (this.mode() === mode) return;
    this.pausePlayback();
    this.voice.stop();
    this.mode.set(mode);
  }

  leavePage(): void {
    this.pausePlayback();
    this.voice.reset();
  }

  discard(id: number): void {
    this.host.nativeElement.querySelector<HTMLAudioElement>(`audio[data-attempt="${id}"]`)?.pause();
    this.voice.discard(id);
    this.playbackError.set(false);
  }

  private pausePlayback(): void {
    this.listening()?.stop();
    Array.from(this.host.nativeElement.querySelectorAll('audio')).forEach(audio => audio.pause?.());
  }

  visibilityChanged(): void {
    if (this.document.visibilityState === 'hidden') {
      this.pausePlayback();
      this.voice.stop();
    }
  }

  captureAction(): void {
    if (this.voice.state() !== 'idle') {
      this.voice.stop();
      return;
    }
    this.playbackError.set(false);
    this.pausePlayback();
    void this.voice.start();
  }

  pauseOthers(event: Event, container: HTMLElement): void {
    container.querySelectorAll('audio').forEach(audio => {
      if (audio !== event.target || this.voice.state() !== 'idle') audio.pause();
    });
  }
}
