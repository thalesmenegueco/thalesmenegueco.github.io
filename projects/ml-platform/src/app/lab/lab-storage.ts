import { readLocal, record } from '../progress/local-state';
import { LAB_INDEX, type LabModuleIndex } from '../progress/learning-index';
import { validateLabModule } from './lab-validator';
import type { LabModule } from './lab.types';

/** Same v1 key and shape as before. Indexing never imports bundled lesson JSON. */
export const LAB_STORAGE_KEY = 'visualab-lab-v1';
export interface LabPersistedState {
  modules: LabModule[];
  done: Record<string, true>;
}

export const lessonKey = (moduleId: string, lessonId: string) => `${moduleId}/${lessonId}`;

export function normalizeLabState(value: unknown): LabPersistedState {
  const raw = record(value);
  const modules: LabModule[] = [];
  const reserved = new Set(LAB_INDEX.map(m => m.id));
  for (const candidate of Array.isArray(raw['modules']) ? raw['modules'] : []) {
    try {
      const module = validateLabModule(candidate);
      if (!reserved.has(module.id)) {
        modules.push(module);
        reserved.add(module.id);
      }
    } catch {
      // Invalid imported modules are not available and cannot contribute to the summary.
    }
  }
  const done: Record<string, true> = Object.fromEntries(
    Object.entries(record(raw['done'])).filter(([, value]) => value === true),
  ) as Record<string, true>;
  return { modules, done };
}

export function loadLabState(): LabPersistedState {
  return normalizeLabState(readLocal(LAB_STORAGE_KEY));
}

export function indexLabState(state: LabPersistedState) {
  const modules: readonly LabModuleIndex[] = [
    ...LAB_INDEX,
    ...state.modules.map(({ id, title, lessons }) => ({
      id, title, lessons: lessons.map(({ id, title }) => ({ id, title })),
    })),
  ];
  return {
    modules,
    // Iterate valid lessons once; track overlaps and stale completion keys do not count.
    completedKeys: modules.flatMap(m => m.lessons.filter(l => state.done[lessonKey(m.id, l.id)] === true)
      .map(l => lessonKey(m.id, l.id))),
  };
}

