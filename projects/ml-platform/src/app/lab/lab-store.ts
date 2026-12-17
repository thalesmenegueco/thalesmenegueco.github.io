import { Injectable, computed, signal } from '@angular/core';
import { BUNDLED_LAB_MODULES } from './lab-catalog';
import { LabValidationError, parseLabModule, validateLabModule } from './lab-validator';
import type { LabLesson, LabModule } from './lab.types';

/** Own key: the standalone prototype's `information-lab-v1` is not reused. */
export const LAB_STORAGE_KEY = 'visualab-lab-v1';

interface PersistedState {
  modules: unknown[];
  done: Record<string, true>;
}

const lessonKey = (moduleId: string, lessonId: string) => `${moduleId}/${lessonId}`;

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
  private readonly imported = signal<LabModule[]>([]);
  private readonly doneMap = signal<Record<string, true>>({});

  /** True once a write to storage has failed, so the UI can say progress is not saved. */
  readonly storageFailed = signal(false);

  readonly modules = computed<readonly LabModule[]>(() => [
    ...BUNDLED_LAB_MODULES,
    ...this.imported(),
  ]);

  constructor() {
    this.load();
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
    this.doneMap.update((m) =>
      Object.fromEntries(Object.entries(m).filter(([k]) => !k.startsWith(prefix))) as Record<
        string,
        true
      >,
    );
    this.save();
  }

  private load(): void {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(LAB_STORAGE_KEY);
    } catch {
      return;
    }
    if (!raw) {
      return;
    }

    let parsed: Partial<PersistedState>;
    try {
      parsed = JSON.parse(raw) as Partial<PersistedState>;
    } catch {
      return;
    }

    const modules: LabModule[] = [];
    for (const candidate of Array.isArray(parsed.modules) ? parsed.modules : []) {
      try {
        const module = validateLabModule(candidate);
        if (!this.isBundled(module.id) && !modules.some((m) => m.id === module.id)) {
          modules.push(module);
        }
      } catch {
        // Dropped on purpose: see the class comment.
      }
    }
    this.imported.set(modules);

    const done: Record<string, true> = {};
    if (parsed.done && typeof parsed.done === 'object') {
      for (const [key, value] of Object.entries(parsed.done)) {
        if (value === true) {
          done[key] = true;
        }
      }
    }
    this.doneMap.set(done);
  }

  private save(): void {
    const state: PersistedState = { modules: this.imported(), done: this.doneMap() };
    try {
      localStorage.setItem(LAB_STORAGE_KEY, JSON.stringify(state));
      this.storageFailed.set(false);
    } catch {
      this.storageFailed.set(true);
    }
  }
}
