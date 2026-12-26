import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  linkedSignal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { LabExperimentComponent } from './lab-experiment.component';
import { LabStore } from './lab-store';
import { LearningSession } from '../progress/learning-session';
import { LAB_TRACKS } from './lab-tracks';
import { quizFeedback } from './lab-quiz';

/**
 * One lesson: question → intro → experiment → formula → bridge → quiz →
 * connection. The "continue" button stays locked until the quiz is answered
 * correctly (or the lesson was already completed), which is the whole
 * completion rule — there is no score.
 */
@Component({
  selector: 'app-lab-lesson',
  imports: [RouterLink, LabExperimentComponent],
  templateUrl: './lab-lesson.component.html',
  styleUrl: './lab-lesson.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabLessonComponent {
  readonly store = inject(LabStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly session = inject(LearningSession);
  private readonly query = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });

  private readonly params = toSignal(
    this.route.paramMap.pipe(
      map((p) => ({ moduleId: p.get('moduleId'), lessonId: p.get('lessonId') })),
    ),
    {
      initialValue: {
        moduleId: this.route.snapshot.paramMap.get('moduleId'),
        lessonId: this.route.snapshot.paramMap.get('lessonId'),
      },
    },
  );

  readonly module = computed(() => this.store.findModule(this.params().moduleId));
  readonly lesson = computed(() =>
    this.store.findLesson(this.params().moduleId, this.params().lessonId),
  );
  readonly index = computed(() => {
    const lesson = this.lesson();
    return lesson ? (this.module()?.lessons.indexOf(lesson) ?? -1) : -1;
  });

  /** The option the student picked; reset whenever the lesson changes. */
  readonly chosen = linkedSignal<unknown, number | null>({
    source: () => this.lesson(),
    computation: () => null,
  });
  readonly showRetryHint = linkedSignal({
    source: () => this.lesson(),
    computation: () => false,
  });

  readonly answered = computed(() => this.chosen() !== null);
  readonly correct = computed(() => this.chosen() === this.lesson()?.quiz.correct);
  readonly feedback = computed(() => {
    const quiz = this.lesson()?.quiz;
    return quiz ? quizFeedback(quiz, this.chosen()) : '';
  });
  readonly alreadyDone = computed(() => {
    const module = this.module();
    const lesson = this.lesson();
    return !!module && !!lesson && this.store.isDone(module.id, lesson.id);
  });
  readonly canContinue = computed(() => this.correct() || this.alreadyDone());

  constructor() {
    effect(() => {
      const module = this.module();
      const lesson = this.lesson();
      const trackId = this.query().get('trilha');
      if (module && lesson) {
        const track = LAB_TRACKS.find(t => t.id === trackId && t.moduleIds.includes(module.id));
        untracked(() => this.session.visit({ kind: 'lab', moduleId: module.id, lessonId: lesson.id, trackId: track?.id }));
      }
    });
  }

  choose(option: number): void {
    const quiz = this.lesson()?.quiz;
    if (!quiz || !Number.isInteger(option) || option < 0 || option >= quiz.options.length) return;
    if (option !== this.chosen()) this.showRetryHint.set(false);
    this.chosen.set(option);
  }

  readonly previousId = computed(() => {
    const i = this.index();
    return i > 0 ? (this.module()?.lessons[i - 1].id ?? null) : null;
  });

  async complete(): Promise<void> {
    const module = this.module();
    const lesson = this.lesson();
    if (!module || !lesson || !this.canContinue()) {
      return;
    }
    this.store.markDone(module.id, lesson.id);

    const next = module.lessons[this.index() + 1];
    await this.router.navigate(
      next ? ['/experimentos', module.id, next.id] : ['/experimentos'],
      { queryParamsHandling: 'preserve' },
    );
  }
}
