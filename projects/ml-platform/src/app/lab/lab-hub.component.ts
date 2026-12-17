import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LabStore } from './lab-store';
import { LabValidationError } from './lab-validator';
import { LAB_EXPERIMENT_TYPES } from './lab.types';

/**
 * The front door of Experimentos: the bundled and imported modules, with
 * progress, and the import button.
 *
 * A module is not a course: there is no order between modules and no
 * completion gate, so the page is a plain grid and the call to action always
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
  private readonly router = inject(Router);

  readonly experimentTypes = LAB_EXPERIMENT_TYPES;
  readonly importError = signal<string | null>(null);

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
