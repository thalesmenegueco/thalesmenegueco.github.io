import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ModuleKind,
  StudyModule,
  moduleKindLabel as labelForModuleKind,
} from '@shared/learning';
import { LearningSession } from '../progress/learning-session';
import { COURSE_INDEX, MANDARIN_INDEX, isCourseId } from '../progress/learning-index';
import { LabSummary } from '../lab/lab-summary';
import { MandarinProgress } from '../languages/mandarin-progress';
import {
  LANGUAGE_TRACKS,
  MANDARIN_FOCUS_ORDER,
} from '../languages/language-catalog';
import { LAB_TRACKS } from '../lab/lab-tracks';
import { HeroMotionComponent } from './hero-motion.component';
import { STUDY_SUBJECTS } from './study-catalog';

@Component({
  selector: 'app-studies',
  standalone: true,
  imports: [HeroMotionComponent, RouterLink, NgTemplateOutlet],
  templateUrl: './studies.component.html',
  styleUrl: './studies.component.scss',
})
export class StudiesComponent {
  readonly subjects = STUDY_SUBJECTS;
  readonly calculus = STUDY_SUBJECTS.find((subject) => subject.id === 'calculo')!;
  private readonly otherSubjects = STUDY_SUBJECTS.filter((subject) => subject.id !== 'calculo');
  readonly availableOtherSubjects = this.otherSubjects
    .map(subject => ({ ...subject, modules: subject.modules.filter(module => module.status === 'available' && module.route) }))
    .filter(subject => subject.modules.length > 0);
  readonly plannedOtherSubjects = this.otherSubjects
    .map(subject => ({ ...subject, modules: subject.modules.filter(module => module.status === 'coming-soon') }))
    .filter(subject => subject.modules.length > 0);
  readonly plannedModuleCount = this.plannedOtherSubjects.reduce((count, subject) => count + subject.modules.length, 0);


  /**
   * The languages section — the hub's second lab, rendered after the experiments section.
   *
   * It is a second **kind** of learning on the same hub, so it is not a
   * `StudySubject` — different module vocabulary, different content model, and
   * its own reading progress (see `languages/README.md`). The hub still owns the
   * front door, so it links there with a card of its own — and it imports only
   * the track metadata, never the readings: the collection stays in the lazily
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

  readonly resume = computed(() => {
    const last = this.session.last();
    if (!last) return null;
    if (last.kind === 'course') {
      const module = this.subjects.flatMap(s => s.modules).find(m => m.id === last.moduleId && m.status === 'available');
      const item = COURSE_INDEX[last.moduleId].find(i => i.id === last.itemId);
      if (!module?.route || !item) return null;
      const stepId = this.session.position(last.moduleId, item.id)?.stepId;
      const step = item.steps?.find(s => s.id === stepId);
      return {
        title: item.title, detail: step?.title ?? module.title, link: [module.route], query: {},
        reviewing: this.session.completed(last.moduleId).includes(item.id),
      };
    }
    if (last.kind === 'reading') {
      const text = MANDARIN_INDEX.find(t => t.id === last.textId);
      return text ? {
        title: text.title, detail: 'Mandarim', link: ['/linguas', 'mandarim', text.id],
        query: {}, reviewing: this.mandarin.isRead(text.id),
      } : null;
    }
    const resolved = this.lab.resolve(last.moduleId, last.lessonId, last.trackId);
    return resolved ? {
      title: resolved.lesson.title, detail: resolved.module.title,
      link: ['/experimentos', resolved.module.id, resolved.lesson.id],
      query: resolved.trackId ? { trilha: resolved.trackId } : {},
      reviewing: this.lab.done(resolved.module.id, resolved.lesson.id),
    } : null;
  });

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
    if (subjectId !== 'calculo') return 'Abrir módulo disponível';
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
