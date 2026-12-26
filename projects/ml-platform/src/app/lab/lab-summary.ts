import { Injectable, computed, signal } from '@angular/core';
import { LAB_TRACKS } from './lab-tracks';
import { loadLabState, lessonKey, indexLabState, type LabPersistedState } from './lab-storage';

@Injectable({ providedIn: 'root' })
export class LabSummary {
  private readonly summary = signal(indexLabState(loadLabState()));
  readonly storageFailed = signal(false);
  readonly modules = computed(() => this.summary().modules);
  readonly completed = computed(() => this.summary().completedKeys.length);
  readonly total = computed(() => this.modules().reduce((sum, m) => sum + m.lessons.length, 0));

  publish(state: LabPersistedState, saved: boolean): void {
    this.summary.set(indexLabState(state));
    this.storageFailed.set(!saved);
  }

  done(moduleId: string, lessonId: string): boolean {
    return this.summary().completedKeys.includes(lessonKey(moduleId, lessonId));
  }

  resolve(moduleId: string, lessonId: string, trackId?: string) {
    const module = this.modules().find(m => m.id === moduleId);
    const lesson = module?.lessons.find(l => l.id === lessonId);
    if (!module || !lesson) return undefined;
    const track = LAB_TRACKS.find(t => t.id === trackId && t.moduleIds.includes(moduleId));
    return { module, lesson, trackId: track?.id };
  }
}
