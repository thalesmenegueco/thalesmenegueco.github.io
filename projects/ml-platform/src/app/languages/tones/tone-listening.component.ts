import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, isDevMode, signal, viewChild, ElementRef, Injector, afterNextRender } from '@angular/core';
import {
  answerFor, choicesFor, chooseTone, listeningRounds, MandarinTone, newRound, playbackAllowed,
  TONE_DESCRIPTIONS, TONE_EXAMPLES, ToneExample,
} from './tone-listening';

@Component({
  selector: 'app-tone-listening',
  templateUrl: './tone-listening.component.html',
  styleUrl: './tone-listening.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToneListeningComponent {
  private readonly player = viewChild<ElementRef<HTMLAudioElement>>('player');
  private readonly stepHeading = viewChild<ElementRef<HTMLElement>>('stepHeading');
  private readonly injector = inject(Injector);
  readonly preview = isDevMode();
  readonly descriptions = TONE_DESCRIPTIONS;
  readonly examples = TONE_EXAMPLES;
  readonly tones: readonly MandarinTone[] = [1, 2, 3, 4, 0];
  readonly view = signal<'start' | 'quiz' | 'review' | 'complete'>('start');
  readonly rounds = signal<readonly ToneExample[]>([]);
  readonly position = signal(0);
  readonly round = computed(() => this.rounds()[this.position()] ?? null);
  readonly state = signal(newRound());
  readonly correct = signal(0);
  readonly choices = computed(() => this.round() ? choicesFor(this.round()!) : []);
  readonly answerFor = answerFor;
  readonly canListen = computed(() => this.examples.some(e => playbackAllowed(e, this.preview)));
  readonly playingId = signal<string | null>(null);
  readonly audioError = signal(false);
  private playToken = 0;
  private activePlayer: HTMLAudioElement | null = null;
  private activeExample: ToneExample | null = null;
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.stop();
    });
  }

  examplesFor(tone: MandarinTone): readonly ToneExample[] {
    return this.examples.filter(e => answerFor(e) === tone);
  }

  available(example: ToneExample): boolean {
    return playbackAllowed(example, this.preview);
  }

  private focusStep(): void {
    afterNextRender(() => this.stepHeading()?.nativeElement.focus(), { injector: this.injector });
  }

  start(): void {
    this.stop();
    const rounds = listeningRounds(this.preview);
    if (!rounds.length) return;
    this.rounds.set(rounds);
    this.position.set(0);
    this.correct.set(0);
    this.state.set(newRound());
    this.audioError.set(false);
    this.view.set('quiz');
    this.focusStep();
  }

  showReview(): void {
    this.stop();
    this.audioError.set(false);
    this.view.set('review');
    this.focusStep();
  }

  back(): void {
    this.stop();
    this.audioError.set(false);
    this.view.set('start');
    this.focusStep();
  }

  async play(example: ToneExample): Promise<void> {
    if (!this.available(example)) return;
    const player = this.player()?.nativeElement;
    if (!player) return;
    if (this.playingId() === example.id) {
      this.stop();
      return;
    }
    this.stop();
    const token = ++this.playToken;
    this.activeExample = example;
    this.activePlayer = player;
    this.audioError.set(false);
    this.playingId.set(example.id);
    try {
      // Opaque filenames and a generic accessible label reveal no answer.
      player.setAttribute('src', example.reference.file);
      player.load();
      await player.play();
    } catch {
      if (token === this.playToken && !this.destroyed) {
        this.failed();
      }
    }
  }

  stop(): void {
    ++this.playToken;
    this.activeExample = null;
    this.activePlayer?.pause();
    this.activePlayer = null;
    this.playingId.set(null);
  }

  ended(): void {
    const player = this.player()?.nativeElement;
    if (!player?.ended || !this.activeExample) return;
    const id = this.activeExample.id;
    this.activeExample = null;
    this.playingId.set(null);
    if (this.view() === 'quiz' && this.round()?.id === id) {
      this.state.update(state => ({ ...state, heard: true }));
    }
  }

  failed(): void {
    if (!this.activeExample) return;
    this.stop();
    this.audioError.set(true);
  }

  choose(tone: MandarinTone): void {
    const example = this.round();
    if (!example) return;
    const previous = this.state();
    const next = chooseTone(previous, example, tone);
    if (next === previous) return;
    this.state.set(next);
    if (next.answer === answerFor(example)) this.correct.update(n => n + 1);
    this.focusStep();
  }

  next(): void {
    if (this.state().answer === null) return;
    this.stop();
    this.audioError.set(false);
    this.state.set(newRound());
    if (this.position() + 1 >= this.rounds().length) this.view.set('complete');
    else this.position.update(n => n + 1);
    this.focusStep();
  }
}
