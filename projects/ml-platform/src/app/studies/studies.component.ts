import { NgTemplateOutlet } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ModuleKind,
  moduleKindLabel as labelForModuleKind,
} from '@shared/learning';
import { PROGRESS_KEYS, ProgressStore, type ProgressKey } from '@shared/progress';
import {
  LANGUAGE_TRACKS,
  MANDARIN_FOCUS_ORDER,
} from '../languages/language-catalog';
import { LAB_TRACKS } from '../lab/lab-tracks';
import { HeroMotionComponent } from './hero-motion.component';
import { STUDY_SUBJECTS } from './study-catalog';

/**
 * Which storage key holds each module's completion list.
 *
 * The key strings themselves live in `@shared/progress` and are byte-identical
 * to the ones the three original per-feature services persisted, so a student's
 * saved progress survives this move intact. A module with no entry here is
 * simply not tracked yet — every `coming-soon` course.
 */
const PROGRESS_KEY_BY_MODULE: Record<string, ProgressKey> = {
  'calculo-teoria': PROGRESS_KEYS.calculus,
  'calculo-aplicada': PROGRESS_KEYS.calculusPractice,
  'calculo-processo': PROGRESS_KEYS.calculusProcess,
  'fundamentos-teoria': PROGRESS_KEYS.mlFundamentos,
};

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
  readonly otherSubjects = STUDY_SUBJECTS.filter((subject) => subject.id !== 'calculo');

  /**
   * The languages section — the hub's second lab, rendered after the experiments section.
   *
   * It is a second **kind** of learning on the same hub, so it is not a
   * `StudySubject` — different module vocabulary, different content model, and
   * no shared progress key (see `languages/README.md`). The hub still owns the
   * front door, so it links there with a card of its own — and it imports only
   * the track metadata, never the readings: the collection stays in the lazily
   * loaded `/linguas` chunk, exactly like a course's widgets do.
   *
   * Because the readings are not imported here, the card cannot count them:
   * "20 textos" is editorial and has to be revised when a reading is added.
   * The focus count *is* derived, from the same list the languages hub filters
   * by, so the two pages cannot disagree.
   */
  readonly languageTracks = LANGUAGE_TRACKS;

  /** How many focus filters the languages hub offers. */
  readonly focusCount = MANDARIN_FOCUS_ORDER.length;

  /** Track metadata only: experiment content stays in the lazy-loaded lab. */
  readonly labTracks = LAB_TRACKS;

  private readonly progress = inject(ProgressStore);

  /** Completed items per module id. Only tracked modules get an entry. */
  private readonly completedByModule: Record<string, number> = {};

  /** Completed items across every tracked module — the hub's aggregate. */
  readonly completedTotal: number;

  constructor() {
    // Read once: the hub is a static index, and returning to it re-creates the
    // component, so the numbers are fresh on every visit without subscribing to
    // anything. The keys are read through ProgressStore, which already guards
    // the absent / unparseable / storage-unavailable cases.
    let total = 0;

    for (const subject of this.subjects) {
      for (const module of subject.modules) {
        const key = PROGRESS_KEY_BY_MODULE[module.id];
        if (!key) {
          continue;
        }

        const completed = this.progress.load(key).length;
        this.completedByModule[module.id] = completed;
        total += completed;
      }
    }

    this.completedTotal = total;
  }

  completedFor(moduleId: string): number {
    return this.completedByModule[moduleId] ?? 0;
  }

  moduleKindLabel(kind: ModuleKind): string {
    return labelForModuleKind(kind);
  }
}
