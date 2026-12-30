import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ModuleKind,
  StudyModule,
  moduleKindLabel as labelForModuleKind,
} from '@shared/learning';
import { LearningSession } from '../progress/learning-session';
import { COURSE_INDEX, isCourseId } from '../progress/learning-index';
import { LabSummary } from '../lab/lab-summary';
import { MandarinProgress } from '../languages/mandarin-progress';
import {
  LANGUAGE_TRACKS,
  MANDARIN_FOCUS_ORDER,
} from '../languages/language-catalog';
import { LAB_TRACKS } from '../lab/lab-tracks';
import { HeroMotionComponent } from './hero-motion.component';
import { MandarinPreviewComponent } from './mandarin-preview.component';
import { STUDY_SUBJECTS } from './study-catalog';
import { resolveResumeActivity } from './resume-activity';

@Component({
  selector: 'app-studies',
  standalone: true,
  imports: [HeroMotionComponent, MandarinPreviewComponent, RouterLink, NgTemplateOutlet],
  templateUrl: './studies.component.html',
  styleUrl: './studies.component.scss',
})
export class StudiesComponent {
  readonly subjects = STUDY_SUBJECTS;
  readonly calculus = STUDY_SUBJECTS.find((subject) => subject.id === 'calculo')!;
  readonly mlSubjects = STUDY_SUBJECTS
    .filter(subject => subject.id !== 'calculo')
    .map(subject => ({ ...subject, modules: subject.modules.filter(module => module.status === 'available' && module.route) }))
    .filter(subject => subject.modules.length > 0);

  /**
   * The languages section — a separate learning area, rendered after Cálculo.
   *
   * It is a second **kind** of learning on the same hub, so it is not a
   * `StudySubject` — different module vocabulary, different content model, and
   * its own reading progress (see `languages/README.md`). The hub still owns the
   * front door, so it links there with a card and a small standalone sample — it
   * imports the track metadata, never the readings: the collection stays in the lazily
   * loaded `/linguas` chunk, exactly like a course's widgets do.
   *
   * The reading count is lightweight editorial metadata checked against the
   * actual collection by the content gate. No reading data is imported here.
   */
  readonly languageTracks = LANGUAGE_TRACKS;

  /** How many focus filters the languages hub offers. */
  readonly focusCount = MANDARIN_FOCUS_ORDER.length;

  /** Track metadata only: experiment content stays in the lazy-loaded lab. */
  readonly labTracks = LAB_TRACKS;

  readonly session = inject(LearningSession);
  readonly lab = inject(LabSummary);
  readonly mandarin = inject(MandarinProgress);

  readonly resume = computed(() => resolveResumeActivity(this.session, this.lab, this.mandarin));

  completedFor(moduleId: string): number {
    return isCourseId(moduleId) ? this.session.completed(moduleId).length : 0;
  }

  progressLabel(moduleId: string): string | null {
    if (!isCourseId(moduleId)) return null;
    const count = this.completedFor(moduleId);
    const total = COURSE_INDEX[moduleId].length;
    const unit = moduleId === 'calculo-aplicada' ? 'exercícios resolvidos' :
      moduleId === 'calculo-processo' ? 'etapas concluídas' : 'lições concluídas';
    return `${count}/${total} ${unit}`;
  }

  moduleAction(module: StudyModule, subjectId: string): string {
    if (isCourseId(module.id)) {
      if (this.completedFor(module.id) === COURSE_INDEX[module.id].length) return 'Revisar';
      if (this.session.current(module.id)) return 'Continuar';
    }
    if (subjectId !== 'calculo') return 'Estudar lição';
    switch (module.kind) {
      case 'teoria': return 'Estudar teoria';
      case 'aplicada': return 'Resolver exercícios';
      case 'processo': return 'Acompanhar processo';
    }
  }

  moduleKindLabel(kind: ModuleKind): string {
    return labelForModuleKind(kind);
  }
}
