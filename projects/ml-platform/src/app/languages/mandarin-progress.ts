import { Injectable, signal } from '@angular/core';
import { readLocal, writeLocal } from '../progress/local-state';
import { DEFAULT_READING_AIDS, MANDARIN_PROGRESS_KEY, normalizeMandarinProgress,
  type MandarinProgressState, type LevelFilter, type FocusFilter, type ReadingAids } from './mandarin-progress-state';

@Injectable({ providedIn: 'root' })
export class MandarinProgress {
  private readonly state = signal(normalizeMandarinProgress(readLocal(MANDARIN_PROGRESS_KEY)));
  readonly storageFailed = signal(false);
  readonly value = this.state.asReadonly();

  setLevel(level: LevelFilter): void { this.patch({ level }); }
  setFocus(focus: FocusFilter): void { this.patch({ focus }); }
  setAid<K extends keyof ReadingAids>(key: K, value: ReadingAids[K]): void {
    this.patch({ aids: { ...this.state().aids, [key]: value } });
  }
  resetAids(): void { this.patch({ aids: { ...DEFAULT_READING_AIDS } }); }

  visit(id: string): void {
    if (!this.state().visited.includes(id)) this.patch({ visited: [...this.state().visited, id] });
  }

  isRead(id: string): boolean { return this.state().read.includes(id); }
  isVisited(id: string): boolean { return this.state().visited.includes(id); }

  toggleRead(id: string): void {
    const read = this.state().read;
    this.patch({ read: read.includes(id) ? read.filter(v => v !== id) : [...read, id] });
  }

  private patch(update: Partial<MandarinProgressState>): void {
    const next = normalizeMandarinProgress({ ...this.state(), ...update });
    this.state.set(next);
    this.storageFailed.set(!writeLocal(MANDARIN_PROGRESS_KEY, next));
  }
}
