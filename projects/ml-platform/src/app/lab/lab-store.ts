import { Injectable, computed, inject, signal } from '@angular/core';
import { BUNDLED_LAB_MODULES } from './lab-catalog';
import { LabValidationError, parseLabModule } from './lab-validator';
import type { LabLesson, LabModule } from './lab.types';

import { LearningSession } from '../progress/learning-session';
import { writeLocal } from '../progress/local-state';
import { LAB_STORAGE_KEY, lessonKey, loadLabState, type LabPersistedState } from './lab-storage';
import { LabSummary } from './lab-summary';
export { LAB_STORAGE_KEY } from './lab-storage';

/**
 * Modules the student imported, plus which lessons are done.
 *
 * Bundled modules come from `BUNDLED_LAB_MODULES` and are never persisted;
 * only imported modules and the completion map live in `localStorage`. On load
 * every stored module is validated again, so a corrupt or hand-edited entry is
 * dropped instead of crashing the page.
 */
@Injectable({ providedIn: 'root' })
export class LabStore {
  private readonly summary = inject(LabSummary);
  private readonly session = inject(LearningSession);
  private readonly imported = signal<LabModule[]>([]);
  private readonly doneMap = signal<Record<string, true>>({});

  /** True once a write to storage has failed, so the UI can say progress is not saved. */
  readonly storageFailed = signal(false);

  readonly modules = computed<readonly LabModule[]>(() => [
    ...BUNDLED_LAB_MODULES,
    ...this.imported(),
  ]);

  constructor() {
    const state = loadLabState();
    this.imported.set(state.modules);
    this.doneMap.set(state.done);
    this.summary.publish(state, true);
  }

  isBundled(moduleId: string): boolean {
    return BUNDLED_LAB_MODULES.some((m) => m.id === moduleId);
  }

  findModule(moduleId: string | null): LabModule | undefined {
    return this.modules().find((m) => m.id === moduleId);
  }

  findLesson(moduleId: string | null, lessonId: string | null): LabLesson | undefined {
    return this.findModule(moduleId)?.lessons.find((l) => l.id === lessonId);
  }

  isDone(moduleId: string, lessonId: string): boolean {
    return this.doneMap()[lessonKey(moduleId, lessonId)] === true;
  }

  doneCount(module: LabModule): number {
    const done = this.doneMap();
    return module.lessons.filter((l) => done[lessonKey(module.id, l.id)]).length;
  }

  /** The first lesson not yet done, or the first lesson when the module is finished. */
  nextLesson(module: LabModule): LabLesson {
    return module.lessons.find((l) => !this.isDone(module.id, l.id)) ?? module.lessons[0];
  }

  markDone(moduleId: string, lessonId: string): void {
    if (!this.findLesson(moduleId, lessonId)) return;
    this.doneMap.update((m) => ({ ...m, [lessonKey(moduleId, lessonId)]: true }));
    this.save();
  }

  /**
   * Validates and adds a module. The id must be new across bundled *and*
   * imported modules: an id is also the key of its progress.
   */
  importText(text: string, byteLength?: number): LabModule {
    const module = parseLabModule(text, byteLength);
    if (this.findModule(module.id)) {
      throw new LabValidationError('Este ID de módulo já existe. Use outro ID.');
    }
    this.imported.update((list) => [...list, module]);
    this.save();
    return module;
  }

  removeImported(moduleId: string): void {
    if (this.isBundled(moduleId)) {
      return;
    }
    const prefix = `${moduleId}/`;
    this.imported.update((list) => list.filter((m) => m.id !== moduleId));
    this.session.forgetLab(moduleId);
    this.doneMap.update((m) =>
      Object.fromEntries(Object.entries(m).filter(([k]) => !k.startsWith(prefix))) as Record<
        string,
        true
      >,
    );
    this.save();
  }

  private save(): void {
    const state: LabPersistedState = { modules: this.imported(), done: this.doneMap() };
    const saved = writeLocal(LAB_STORAGE_KEY, state);
    this.storageFailed.set(!saved);
    this.summary.publish(state, saved);
  }
}
