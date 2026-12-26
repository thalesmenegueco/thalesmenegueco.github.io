import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { focusLabel, type MandarinFocus } from './language-catalog';
import { LanguageTheme } from './language-theme';
import { MandarinProgress } from './mandarin-progress';
import { LearningSession } from '../progress/learning-session';
import { findMandarinText } from './mandarin-content';
import type { MandarinToken, MandarinWord } from './mandarin.types';

/**
 * The Mandarin reading surface: one short text with the four reading aids this
 * feature exists for.
 *
 * The four aids are independent, reversible browser preferences, not route state.
 * Defaults remain pinyin on, simplified, no spacing and no translation.
 * Opening a passage records a visit; only the explicit toggle marks it as read.
 *
 * The component renders only through `text()`; every branch of the template
 * hangs off the same resolved reading, and an unknown `:textId` gets an honest
 * "texto não encontrado" instead of an empty page.
 */
@Component({
  selector: 'app-mandarin-reader',
  imports: [RouterLink],
  templateUrl: './mandarin-reader.component.html',
  styleUrl: './mandarin-reader.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Same host-class contract as the hub: one class repaints the reading surface.
  host: { '[class.theme-light]': 'theme.light()' },
})
export class MandarinReaderComponent {
  readonly theme = inject(LanguageTheme);
  readonly progress = inject(MandarinProgress);
  readonly session = inject(LearningSession);

  private readonly route = inject(ActivatedRoute);
  private readonly pageTitle = inject(Title);

  /** Route parameter, kept live so a param change on the same route re-renders. */
  private readonly textId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('textId'))),
    { initialValue: this.route.snapshot.paramMap.get('textId') },
  );

  readonly text = computed(() => findMandarinText(this.textId()));

  /** Pinyin is shown by default: it is the aid a reading product should not hide. */
  readonly showPinyin = computed(() => this.progress.value().aids.pinyin);
  readonly showSpaces = computed(() => this.progress.value().aids.spaces);
  readonly showTranslation = computed(() => this.progress.value().aids.translation);
  /** `false` = simplified (the authored form), `true` = traditional. */
  readonly traditional = computed(() => this.progress.value().aids.traditional);

  /** The word whose tooltip is pinned by click/tap — hover is handled by CSS alone. */
  readonly pinned = signal<MandarinToken | null>(null);

  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.theme.enterPage();
    this.destroyRef.onDestroy(() => this.theme.leavePage());

    effect(() => {
      const text = this.text();
      this.pinned.set(null);
      if (text) untracked(() => {
        this.progress.visit(text.id);
        this.session.visit({ kind: 'reading', textId: text.id });
      });
      this.pageTitle.setTitle(
        text ? `${text.title} — Mandarim · VisuaLab` : 'Texto não encontrado — VisuaLab',
      );
    });
  }

  /** Character form for a word, honouring the simplified/traditional toggle. */
  scriptWord(word: MandarinWord): string {
    return this.traditional() ? word.traditional : word.zh;
  }

  focusName(focus: MandarinFocus): string {
    return focusLabel(focus);
  }

  isActive(token: MandarinToken): boolean {
    return this.pinned() === token;
  }

  togglePinyin(): void {
    this.progress.setAid('pinyin', !this.showPinyin());
  }

  toggleSpaces(): void {
    this.progress.setAid('spaces', !this.showSpaces());
  }

  toggleTranslation(): void {
    this.progress.setAid('translation', !this.showTranslation());
  }

  useSimplified(): void {
    this.progress.setAid('traditional', false);
  }

  useTraditional(): void {
    this.progress.setAid('traditional', true);
  }

  togglePin(token: MandarinToken): void {
    this.pinned.update((current) => (current === token ? null : token));
  }

  /** Enter and Space pin a word for keyboard users, exactly like a tap does. */
  onWordKey(event: KeyboardEvent, token: MandarinToken): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.togglePin(token);
    }
  }
}
