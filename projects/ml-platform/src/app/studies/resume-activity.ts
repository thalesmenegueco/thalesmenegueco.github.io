import { moduleKindLabel } from '@shared/learning';
import type { LabSummary } from '../lab/lab-summary';
import type { MandarinProgress } from '../languages/mandarin-progress';
import { COURSE_INDEX, MANDARIN_INDEX, isCourseId } from '../progress/learning-index';
import type { LearningSession } from '../progress/learning-session';
import { STUDY_SUBJECTS } from './study-catalog';

export interface ResumeActivity {
  title: string;
  context: string;
  point: string | null;
  link: string[];
  query: Record<string, string>;
  reviewing: boolean;
}

/**
 * Resolve only the last recorded activity, using lightweight catalogues.
 * A course URL opens the module at its saved current item and step; lab and
 * reading URLs address the item itself. Never invent a fallback bookmark.
 */
export function resolveResumeActivity(
  session: Pick<LearningSession, 'last' | 'current' | 'position' | 'completed'>,
  lab: Pick<LabSummary, 'resolve' | 'done'>,
  mandarin: Pick<MandarinProgress, 'isRead'>,
): ResumeActivity | null {
  const last = session.last();
  if (!last) return null;

  if (last.kind === 'course') {
    if (!isCourseId(last.moduleId) || session.current(last.moduleId) !== last.itemId) return null;
    const subject = STUDY_SUBJECTS.find(s => s.modules.some(m => m.id === last.moduleId));
    const module = subject?.modules.find(m => m.id === last.moduleId && m.status === 'available');
    const items = COURSE_INDEX[last.moduleId];
    const itemIndex = items.findIndex(i => i.id === last.itemId);
    const item = items[itemIndex];
    const position = session.position(last.moduleId, last.itemId);
    if (!subject || !module?.route || !item || !position) return null;

    let point: string;
    if (item.steps?.length) {
      const stepIndex = item.steps.findIndex(s => s.id === position.stepId);
      if (stepIndex < 0) return null;
      const unit = last.moduleId === 'fundamentos-teoria' ? 'Passo' : 'Etapa';
      point = `${unit} ${stepIndex + 1} de ${item.steps.length} — ${item.steps[stepIndex].title}`;
    } else {
      const unit = module.kind === 'aplicada' ? 'Exercício' : module.kind === 'processo' ? 'Etapa' : 'Lição';
      point = `${unit} ${itemIndex + 1} de ${items.length}`;
    }

    return {
      title: item.title,
      context: `${subject.name} · ${moduleKindLabel(module.kind)}`,
      point,
      link: [module.route],
      query: {},
      reviewing: session.completed(last.moduleId).includes(item.id),
    };
  }

  if (last.kind === 'reading') {
    const text = MANDARIN_INDEX.find(t => t.id === last.textId);
    return text ? {
      title: text.title,
      context: `Mandarim · HSK ${text.level}`,
      point: null,
      link: ['/linguas', 'mandarim', text.id],
      query: {},
      reviewing: mandarin.isRead(text.id),
    } : null;
  }

  const resolved = lab.resolve(last.moduleId, last.lessonId, last.trackId);
  if (!resolved) return null;
  const { module, lesson, trackId } = resolved;
  return {
    title: lesson.title,
    context: `Experimentos · ${module.title}`,
    point: `Lição ${module.lessons.findIndex(l => l.id === lesson.id) + 1} de ${module.lessons.length}`,
    link: ['/experimentos', module.id, lesson.id],
    query: trackId ? { trilha: trackId } : {},
    reviewing: lab.done(module.id, lesson.id),
  };
}
