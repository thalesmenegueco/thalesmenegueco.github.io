import { Injectable, inject, signal } from '@angular/core';
import { PROGRESS_KEYS, ProgressStore } from '@shared/progress';
import { COURSE_INDEX, type CourseId } from './learning-index';
import { LEARNING_STATE_KEY, normalizeLearningState, validCoursePosition, type ActivityRef, type CoursePosition } from './learning-state';
import { knownIds, readLocal, writeLocal } from './local-state';

export const COURSE_PROGRESS_KEYS = {
  'calculo-teoria': PROGRESS_KEYS.calculus,
  'calculo-aplicada': PROGRESS_KEYS.calculusPractice,
  'calculo-processo': PROGRESS_KEYS.calculusProcess,
  'fundamentos-teoria': PROGRESS_KEYS.mlFundamentos,
} as const;

/** Positions are independent of the existing per-module completion lists. */
@Injectable({ providedIn: 'root' })
export class LearningSession {
  private readonly progress = inject(ProgressStore);
  private readonly state = signal(normalizeLearningState(readLocal(LEARNING_STATE_KEY)));
  private readonly completionCache = signal(new Map<CourseId, string[]>());
  readonly storageFailed = signal(false);
  readonly last = () => this.state().last;

  position(moduleId: CourseId, itemId?: string): CoursePosition | undefined {
    const course = this.state().courses[moduleId];
    return course?.items[itemId ?? course.current];
  }

  current(moduleId: CourseId): string | undefined {
    return this.state().courses[moduleId]?.current;
  }

  started(moduleId: CourseId, itemId: string): boolean {
    return !!this.position(moduleId, itemId);
  }

  visitCourse(moduleId: CourseId, itemId: string, value?: CoursePosition): void {
    const position = validCoursePosition(moduleId, itemId, value ?? this.position(moduleId, itemId));
    if (!position) return;
    const state = this.state();
    const items = { ...state.courses[moduleId]?.items, [itemId]: position };
    this.persist({ ...state, last: { kind: 'course', moduleId, itemId }, courses: { ...state.courses, [moduleId]: { current: itemId, items } } });
  }

  visit(ref: Exclude<ActivityRef, { kind: 'course' }>): void {
    const state = this.state();
    const labLast = ref.kind === 'lab'
      ? { ...state.labLast, [ref.moduleId]: ref.lessonId } : state.labLast;
    this.persist({ ...state, last: ref, labLast });
  }

  forgetLab(moduleId: string): void {
    const state = this.state();
    const labLast = { ...state.labLast };
    delete labLast[moduleId];
    const last = state.last?.kind === 'lab' && state.last.moduleId === moduleId ? null : state.last;
    this.persist({ ...state, last, labLast });
  }

  lastLabLesson(moduleId: string): string | undefined {
    return Object.hasOwn(this.state().labLast, moduleId) ? this.state().labLast[moduleId] : undefined;
  }

  resetCourse(moduleId: CourseId): void {
    const state = this.state();
    const courses = { ...state.courses };
    delete courses[moduleId];
    const last = state.last?.kind === 'course' && state.last.moduleId === moduleId ? null : state.last;
    this.persist({ ...state, courses, last });
  }

  completed(moduleId: CourseId): string[] {
    const allowed = COURSE_INDEX[moduleId].map(i => i.id);
    return knownIds(this.completionCache().get(moduleId) ?? this.progress.load(COURSE_PROGRESS_KEYS[moduleId]), allowed);
  }

  saveCompleted(moduleId: CourseId, ids: string[]): void {
    const valid = knownIds(ids, COURSE_INDEX[moduleId].map(i => i.id));
    this.completionCache.update(cache => new Map(cache).set(moduleId, valid));
    if (!writeLocal(COURSE_PROGRESS_KEYS[moduleId], valid)) this.storageFailed.set(true);
  }

  private persist(state: ReturnType<typeof normalizeLearningState>): void {
    const normalized = normalizeLearningState(state);
    this.state.set(normalized);
    if (!writeLocal(LEARNING_STATE_KEY, normalized)) this.storageFailed.set(true);
  }
}
