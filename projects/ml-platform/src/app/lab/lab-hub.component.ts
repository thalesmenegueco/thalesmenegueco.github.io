import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LAB_TRACKS } from './lab-tracks';
import { LabStore } from './lab-store';
import { LabValidationError } from './lab-validator';
import { LAB_EXPERIMENT_TYPES } from './lab.types';
import { LearningSession } from '../progress/learning-session';

/**
 * The front door of Experimentos: the bundled and imported modules, with
 * progress, and the import button.
 *
 * A module is not a course: tracks are optional filters with overlapping membership,
 * not completion gates. The call to action always
 * resumes at the first unfinished lesson.
 */
@Component({
  selector: 'app-lab-hub',
  imports: [RouterLink],
  templateUrl: './lab-hub.component.html',
  styleUrl: './lab-hub.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabHubComponent {
  readonly store = inject(LabStore);
  readonly session = inject(LearningSession);
  private readonly router = inject(Router);

  readonly tracks = LAB_TRACKS;
  private readonly route = inject(ActivatedRoute);
  private readonly queryParams = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  readonly selectedTrack = computed(() =>
    this.tracks.find((track) => track.id === this.queryParams().get('trilha')),
  );
  readonly visibleModules = computed(() => {
    const track = this.selectedTrack();
    return this.store.modules().filter((module) => !track || track.moduleIds.includes(module.id));
  });

  readonly experimentTypes = LAB_EXPERIMENT_TYPES;
  readonly importError = signal<string | null>(null);

  started(moduleId: string): boolean {
    return !!this.lastLesson(moduleId);
  }

  lastLesson(moduleId: string) {
    const last = this.session.lastLabLesson(moduleId);
    return last ? this.store.findLesson(moduleId, last) : undefined;
  }

  async onFileChosen(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }

    try {
      const module = this.store.importText(await file.text(), file.size);
      this.importError.set(null);
      await this.router.navigate(['/experimentos', module.id, module.lessons[0].id]);
    } catch (error) {
      this.importError.set(
        error instanceof LabValidationError
          ? `Não foi possível importar: ${error.message}`
          : 'Não foi possível ler o arquivo.',
      );
    }
  }

  remove(moduleId: string, title: string): void {
    if (confirm(`Remover "${title}" e o progresso dele neste navegador?`)) {
      this.store.removeImported(moduleId);
    }
  }
}
