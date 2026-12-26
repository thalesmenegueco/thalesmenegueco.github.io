import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KatexComponent } from '@shared/katex';
import { ProblemVisualizationComponent } from './problem-visualization.component';
import { AREA_LABELS, AppliedProblem, ProblemArea } from './calculus-practice.types';
import { APPLIED_PROBLEMS } from './problem-data';
import { parseAppliedAnswer } from './calculus-practice.engine';
import { LearningSession } from '../progress/learning-session';

type AreaFilter = ProblemArea | 'all';

interface Feedback {
  kind: 'success' | 'error';
  text: string;
}

@Component({
  selector: 'app-calculus-practice',
  standalone: true,
  imports: [FormsModule, KatexComponent, ProblemVisualizationComponent],
  templateUrl: './calculus-practice.component.html',
  styleUrl: './calculus-practice.component.scss',
})
export class CalculusPracticeComponent {
  readonly problems = APPLIED_PROBLEMS;
  readonly areas: ProblemArea[] = [
    'elétrica',
    'mecânica',
    'arquitetura',
    'programação',
    'economia',
  ];

  readonly currentIndex = signal(0);
  readonly completedIds = signal<string[]>([]);
  readonly filter = signal<AreaFilter>('all');
  readonly showHint = signal(false);
  readonly showSolution = signal(false);
  readonly feedback = signal<Feedback | null>(null);

  answerText: number | string | null = '';

  readonly visibleProblems = computed(() =>
    this.problems
      .map((problem, index) => ({ problem, index }))
      .filter(
        ({ problem }) =>
          this.filter() === 'all' || problem.area === this.filter(),
      ),
  );

  readonly currentProblem = computed<AppliedProblem>(
    () => this.problems[this.currentIndex()],
  );

  readonly progressPercent = computed(
    () => (this.completedIds().length / this.problems.length) * 100,
  );

  private readonly moduleId = 'calculo-aplicada';
  constructor(private session: LearningSession) {
    this.completedIds.set(this.session.completed(this.moduleId));
    const index = this.problems.findIndex(p => p.id === this.session.current(this.moduleId));
    this.currentIndex.set(index >= 0 ? index : Math.max(0, this.problems.findIndex(p => !this.completedIds().includes(p.id))));
    this.remember();
  }

  started(id: string): boolean { return this.session.started(this.moduleId, id); }

  private remember(): void {
    this.session.visitCourse(this.moduleId, this.currentProblem().id);
  }

  areaLabel(area: ProblemArea): string {
    return AREA_LABELS[area];
  }

  selectProblem(index: number): void {
    if (!this.problems[index]) return;
    this.currentIndex.set(index);
    this.resetExerciseState();
    this.remember();
    this.scrollToTop();
  }

  nextProblem(): void {
    const visible = this.visibleProblems();
    if (visible.length === 0) {
      return;
    }
    const currentVisibleIndex = visible.findIndex(
      (item) => item.index === this.currentIndex(),
    );
    const next =
      currentVisibleIndex === -1 ? 0 : (currentVisibleIndex + 1) % visible.length;
    this.selectProblem(visible[next].index);
  }

  onFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (value !== 'all' && !this.areas.includes(value as ProblemArea)) return;
    this.filter.set(value as AreaFilter);
    const first = this.visibleProblems()[0];
    if (first) {
      this.currentIndex.set(first.index);
    }
    this.resetExerciseState();
    this.remember();
  }

  checkAnswer(): void {
    const problem = this.currentProblem();
    this.remember();
    const answer = parseAppliedAnswer(this.answerText);

    if (answer === null) {
      this.feedback.set({
        kind: 'error',
        text: 'Digite um valor numérico antes de verificar.',
      });
      return;
    }

    const correct = Math.abs(answer - problem.answer) <= problem.tolerance;

    if (correct) {
      if (!this.completedIds().includes(problem.id)) {
        this.completedIds.update((ids) => [...ids, problem.id]);
        this.session.saveCompleted(this.moduleId, this.completedIds());
      }
      this.feedback.set({
        kind: 'success',
        text: 'Resposta correta. Agora observe como a derivada aparece dentro da situação prática.',
      });
      this.showSolution.set(true);
    } else {
      this.feedback.set({
        kind: 'error',
        text: 'Ainda não. Revise o raciocínio com a dica a seguir e tente novamente.',
      });
      this.showHint.set(true);
    }
  }

  onAnswerChange(value: number | string | null): void {
    this.answerText = value;
    this.feedback.set(null);
  }

  toggleHint(): void {
    this.showHint.update((value) => !value);
  }

  resetProgress(): void {
    if (!confirm('Deseja apagar o progresso dos exercícios?')) {
      return;
    }
    this.completedIds.set([]);
    this.session.saveCompleted(this.moduleId, []);
    this.session.resetCourse(this.moduleId);
    this.filter.set('all');
    this.currentIndex.set(0);
    this.resetExerciseState();
  }

  private resetExerciseState(): void {
    this.answerText = '';
    this.showHint.set(false);
    this.showSolution.set(false);
    this.feedback.set(null);
  }

  private scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
