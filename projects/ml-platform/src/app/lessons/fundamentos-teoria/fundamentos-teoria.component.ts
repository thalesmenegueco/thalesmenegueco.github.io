import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { moduleKindLabel } from '@shared/learning';
import { STUDY_SUBJECTS } from '../../studies/study-catalog';
import { LearningSession } from '../../progress/learning-session';
import type { CoursePosition } from '../../progress/learning-state';
import { FUNDAMENTOS_TEORIA_01 } from './fundamentos-teoria-01';
import { FUNDAMENTOS_TEORIA_01_RUNTIME } from './fundamentos-teoria-01.runtime';
import { LessonPlayerComponent } from '../lesson-player/lesson-player.component';

/**
 * The `fundamentos-teoria` module page — Curso 1's theory module, hosting its first lesson.
 *
 * The module is contracted for **seven** theory lessons (`manifests/fundamentos-teoria-01`
 * through `-07`, all passing `npm run validate:manifests`). Only the first has generated
 * content; the other six are manifests without a derivative, and the page says so rather
 * than implying the module is complete.
 *
 * It hands the player **two** things, and the split is the runtime decision (b) recorded in
 * `../README.md`: the generated content (`fundamentos-teoria-01.ts`, what was audited against
 * the book) and the authored runtime (`fundamentos-teoria-01.runtime.ts`, how the student
 * advances). The page does not merge them — the player joins them by `contentStepId`.
 *
 * Progress is stored under its own key. The three `calculo-*` keys are byte-identical to
 * what the original per-feature services persisted, so they are frozen; this one is new and
 * therefore free to be named for what it is. A module with no key is simply untracked, which
 * is how the hub treats the remaining `coming-soon` courses.
 */
@Component({
  selector: 'app-fundamentos-teoria',
  standalone: true,
  imports: [LessonPlayerComponent, RouterLink],
  templateUrl: './fundamentos-teoria.component.html',
  styleUrl: './fundamentos-teoria.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FundamentosTeoriaComponent {
  private readonly session = inject(LearningSession);
  private readonly moduleId = 'fundamentos-teoria';

  protected readonly lesson = FUNDAMENTOS_TEORIA_01;
  protected readonly runtime = FUNDAMENTOS_TEORIA_01_RUNTIME;
  protected readonly plannedLessonCount = 7;
  protected readonly plannedSubjects = STUDY_SUBJECTS
    .filter(subject => subject.id !== 'calculo')
    .map(subject => ({ ...subject, modules: subject.modules.filter(module => module.status === 'coming-soon') }))
    .filter(subject => subject.modules.length > 0);
  protected readonly plannedModuleCount = this.plannedSubjects.reduce((count, subject) => count + subject.modules.length, 0);
  protected readonly moduleKindLabel = moduleKindLabel;
  protected readonly position = this.session.position(this.moduleId, this.lesson.lessonId);

  private readonly completedIds = signal<string[]>([]);

  protected readonly done = computed(() => this.completedIds().includes(this.lesson.lessonId));

  constructor() {
    // Read once on creation, like the hub does: this page is re-created on every visit, so
    // the numbers are fresh without subscribing to anything.
    this.completedIds.set(this.session.completed(this.moduleId));
    this.session.visitCourse(this.moduleId, this.lesson.lessonId, this.position);
  }

  protected onPosition(position: CoursePosition): void {
    this.session.visitCourse(this.moduleId, this.lesson.lessonId, position);
  }

  protected onFinished(lessonId: string): void {
    if (this.completedIds().includes(lessonId)) {
      return;
    }
    const next = [...this.completedIds(), lessonId];
    this.completedIds.set(next);
    this.session.saveCompleted(this.moduleId, next);
  }
}
