import { Component, ElementRef, ViewChild, computed, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { distinctUntilChanged, map, skip } from 'rxjs';
import { LESSONS } from './lesson-data';
import { Lesson } from './calculus.types';
import { formulaChoiceFeedback, validateStep, validationMessage } from './calculus.engine';
import { LearningSession } from '../progress/learning-session';
import { RichMathTextComponent } from '@shared/katex';
import { LimitExplorerComponent } from './components/limit-explorer/limit-explorer.component';
import { DiscontinuityExplorerComponent } from './components/discontinuity-explorer/discontinuity-explorer.component';
import { ContinuityExplorerComponent } from './components/continuity-explorer/continuity-explorer.component';
import { AverageSlopeExplorerComponent } from './components/average-slope-explorer/average-slope-explorer.component';
import { TangentLineExplorerComponent } from './components/tangent-line-explorer/tangent-line-explorer.component';
import { DerivativeFunctionExplorerComponent } from './components/derivative-function-explorer/derivative-function-explorer.component';
import { RulePlaygroundComponent } from './components/rule-playground/rule-playground.component';
import { FormulaMatchComponent } from './components/formula-match/formula-match.component';

@Component({
  selector: 'app-calculus',
  standalone: true,
  imports: [
    RichMathTextComponent,
    LimitExplorerComponent,
    DiscontinuityExplorerComponent,
    ContinuityExplorerComponent,
    AverageSlopeExplorerComponent,
    TangentLineExplorerComponent,
    DerivativeFunctionExplorerComponent,
    RulePlaygroundComponent,
    FormulaMatchComponent,
  ],
  templateUrl: './calculus.component.html',
  styleUrl: './calculus.component.scss',
})
export class CalculusComponent {
  @ViewChild('summaryCard') summaryCard?: ElementRef<HTMLElement>;

  readonly lessons = LESSONS;

  protected readonly currentLessonIndex = signal(0);
  protected readonly currentStepIndex = signal(0);
  readonly completedIds = signal<string[]>([]);
  readonly widgetValue = signal<unknown>(undefined);
  readonly feedback = signal<string | null>(null);
  readonly showRetryHint = signal(false);
  readonly showSummary = signal(false);

  readonly currentLesson = computed(
    () => this.lessons[this.currentLessonIndex()],
  );
  readonly currentStep = computed(
    () => this.currentLesson().steps[this.currentStepIndex()],
  );
  readonly choiceFeedback = computed(() => formulaChoiceFeedback(this.currentStep(), this.widgetValue()));
  readonly formulaCorrect = computed(() =>
    this.currentStep().validation.type === 'formulaMatch' &&
    validateStep(this.currentStep().validation, this.widgetValue()),
  );
  readonly displayFeedback = computed(() => this.feedback() ?? this.choiceFeedback());
  readonly isLastStep = computed(
    () => this.currentStepIndex() === this.currentLesson().steps.length - 1,
  );
  readonly progressPercent = computed(
    () => (this.completedIds().length / this.lessons.length) * 100,
  );
  // Changing this key forces the widget subtree to be recreated per step,
  // so each widget starts from its default state.
  readonly stepKey = computed(
    () => `${this.currentLessonIndex()}-${this.currentStepIndex()}`,
  );

  readonly navigation = computed(() => {
    const groups = new Map<string, { lesson: Lesson; index: number }[]>();
    this.lessons.forEach((lesson, index) => {
      const list = groups.get(lesson.unit) ?? [];
      list.push({ lesson, index });
      groups.set(lesson.unit, list);
    });
    return [...groups.entries()].map(([unit, items]) => ({ unit, items }));
  });

  private readonly moduleId = 'calculo-teoria';
  private checked: string[] = [];
  constructor(private session: LearningSession, private route: ActivatedRoute, private router: Router) {
    this.completedIds.set(this.session.completed(this.moduleId));
    const requested = this.lessons.findIndex(l => l.id === this.route.snapshot.queryParamMap.get('licao'));
    const saved = this.session.current(this.moduleId);
    const index = this.lessons.findIndex(l => l.id === saved);
    this.openLesson(requested >= 0 ? requested : index >= 0 ? index : Math.max(0, this.lessons.findIndex(l => !this.completedIds().includes(l.id))));

    // An explicit link can also target a lesson while Angular reuses this host.
    // Invalid/removed IDs never displace an already open lesson.
    this.route.queryParamMap.pipe(
      map(params => params.get('licao')), distinctUntilChanged(), skip(1), takeUntilDestroyed(),
    ).subscribe(id => {
      const target = this.lessons.findIndex(lesson => lesson.id === id);
      if (target >= 0 && target !== this.currentLessonIndex()) this.openLesson(target);
    });
  }

  started(id: string): boolean { return this.session.started(this.moduleId, id); }

  private remember(): void {
    this.session.visitCourse(this.moduleId, this.currentLesson().id, {
      stepId: this.currentStep().id, checked: this.checked,
    });
  }

  selectLesson(index: number): void {
    if (!this.lessons[index]) return;
    this.openLesson(index);
    // The query is an entry intent, not a lock on the course. Once the learner
    // chooses another item, refresh and the ordinary module link must resume it.
    if (this.route.snapshot.queryParamMap.get('licao') !== this.currentLesson().id) this.clearLessonEntry();
  }

  private clearLessonEntry(): void {
    if (!this.route.snapshot.queryParamMap.has('licao')) return;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { licao: null },
      queryParamsHandling: 'merge',
      preserveFragment: true,
      replaceUrl: true,
    });
  }

  private openLesson(index: number): void {
    const lesson = this.lessons[index];
    if (!lesson) return;
    const position = this.session.position(this.moduleId, lesson.id);
    this.currentLessonIndex.set(index);
    this.checked = position?.checked ?? [];
    const stepIndex = lesson.steps.findIndex(step => step.id === position?.stepId);
    this.currentStepIndex.set(stepIndex >= 0 ? stepIndex : 0);
    this.resetStepState();
    this.remember();
  }

  onWidgetValue(value: unknown): void {
    if (value !== this.widgetValue()) {
      this.feedback.set(null);
      this.showRetryHint.set(false);
      this.showSummary.set(false);
    }
    this.widgetValue.set(value);
  }

  back(): void {
    if (this.currentStepIndex() === 0) {
      return;
    }
    this.currentStepIndex.update((i) => i - 1);
    this.resetStepState();
    this.remember();
  }

  next(): void {
    const step = this.currentStep();

    if (!validateStep(step.validation, this.widgetValue())) {
      this.feedback.set(this.choiceFeedback() ? null : validationMessage(step.validation));
      return;
    }

    const lesson = this.currentLesson();
    if (!this.checked.includes(step.id)) this.checked = [...this.checked, step.id];

    if (!this.isLastStep()) {
      this.currentStepIndex.update((i) => i + 1);
      this.resetStepState();
      this.remember();
      return;
    }

    const missing = lesson.steps.findIndex(s => !this.checked.includes(s.id));
    if (missing >= 0) {
      this.currentStepIndex.set(missing);
      this.resetStepState();
      this.feedback.set('Retome as etapas anteriores antes de concluir a lição.');
      this.remember();
      return;
    }

    if (!this.completedIds().includes(lesson.id)) {
      this.completedIds.update((ids) => [...ids, lesson.id]);
      this.session.saveCompleted(this.moduleId, this.completedIds());
    }

    this.remember();
    this.showSummary.set(true);
    this.scrollToSummary();
  }

  resetProgress(): void {
    if (!confirm('Reiniciar todo o progresso desta aplicação?')) {
      return;
    }
    this.completedIds.set([]);
    this.session.saveCompleted(this.moduleId, []);
    this.session.resetCourse(this.moduleId);
    this.checked = [];
    this.currentLessonIndex.set(0);
    this.currentStepIndex.set(0);
    this.resetStepState();
    this.clearLessonEntry();
  }

  private resetStepState(): void {
    this.widgetValue.set(undefined);
    this.feedback.set(null);
    this.showRetryHint.set(false);
    this.showSummary.set(false);
  }

  private scrollToSummary(): void {
    requestAnimationFrame(() => {
      this.summaryCard?.nativeElement?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    });
  }
}
