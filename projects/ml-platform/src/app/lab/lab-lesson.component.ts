import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  linkedSignal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { LabExperimentComponent } from './lab-experiment.component';
import { LabStore } from './lab-store';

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

  readonly answered = computed(() => this.chosen() !== null);
  readonly correct = computed(() => this.chosen() === this.lesson()?.quiz.correct);
  readonly alreadyDone = computed(() => {
    const module = this.module();
    const lesson = this.lesson();
    return !!module && !!lesson && this.store.isDone(module.id, lesson.id);
  });
  readonly canContinue = computed(() => this.correct() || this.alreadyDone());

  choose(option: number): void {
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
