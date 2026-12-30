import { COURSE_IDS, COURSE_INDEX, MANDARIN_INDEX, isCourseId, type CourseId } from './learning-index';
import { knownIds, record } from './local-state';

export const LEARNING_STATE_KEY = 'visualab-learning-position-v1';

export type ActivityRef =
  | { kind: 'course'; moduleId: CourseId; itemId: string }
  | { kind: 'lab'; moduleId: string; lessonId: string; trackId?: string }
  | { kind: 'reading'; textId: string };

export interface CoursePosition {
  stepId?: string;
  checked: string[];
}
export interface CourseSession {
  current: string;
  items: Record<string, CoursePosition>;
}
export interface LearningState {
  last: ActivityRef | null;
  courses: Partial<Record<CourseId, CourseSession>>;
  labLast: Record<string, string>;
}

export function validCoursePosition(moduleId: CourseId, itemId: string, value: unknown): CoursePosition | undefined {
  const item = COURSE_INDEX[moduleId].find(i => i.id === itemId);
  if (!item) return undefined;
  const raw = record(value);
  const steps = item.steps?.map(s => s.id) ?? [];
  const checked = knownIds(raw['checked'], steps);
  let stepId = steps.find(id => id === raw['stepId']) ?? steps[0];
  // Theory is sequential. A restored step cannot skip a prerequisite check.
  if (moduleId === 'calculo-teoria') {
    const firstUnchecked = steps.findIndex(id => !checked.includes(id));
    if (firstUnchecked >= 0 && steps.indexOf(stepId ?? '') > firstUnchecked) {
      stepId = steps[firstUnchecked];
    }
  }
  return { stepId, checked };
}

const validLabId = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9-]{1,60}$/.test(v);

export function normalizeLearningState(value: unknown): LearningState {
  const raw = record(value);
  const courseValues = record(raw['courses']);
  const courses: LearningState['courses'] = {};
  for (const moduleId of COURSE_IDS) {
    const course = record(courseValues[moduleId]);
    const itemValues = record(course['items']);
    const items: Record<string, CoursePosition> = {};
    for (const item of COURSE_INDEX[moduleId]) {
      if (Object.hasOwn(itemValues, item.id)) {
        // A v1 bookmark always has a checked array (empty is valid). Do not
        // fabricate a visit from a null, primitive or incomplete item value.
        const rawPosition = record(itemValues[item.id]);
        if (!Array.isArray(rawPosition['checked'])) continue;
        const position = validCoursePosition(moduleId, item.id, rawPosition);
        if (position) items[item.id] = position;
      }
    }
    const current = Object.keys(items).find(id => id === course['current']) ?? Object.keys(items)[0];
    if (current) courses[moduleId] = { current, items };
  }
  const labLast = Object.fromEntries(Object.entries(record(raw['labLast']))
    .filter(([moduleId, lessonId]) => validLabId(moduleId) && validLabId(lessonId))) as Record<string, string>;
  const candidate = record(raw['last']);
  let last: ActivityRef | null = null;
  if (candidate['kind'] === 'course' && isCourseId(candidate['moduleId'])) {
    const moduleId = candidate['moduleId'];
    const current = courses[moduleId]?.current;
    // Per-module recovery may choose the first valid item if "current" was
    // lost. That fallback is not evidence of the last global activity.
    if (current && candidate['itemId'] === current && record(courseValues[moduleId])['current'] === current) {
      last = { kind: 'course', moduleId, itemId: current };
    }
  } else if (candidate['kind'] === 'reading') {
    const text = MANDARIN_INDEX.find(i => i.id === candidate['textId']);
    if (text) last = { kind: 'reading', textId: text.id };
  } else if (candidate['kind'] === 'lab') {
    // Imported IDs are resolved against validated modules by the lab summary.
    if (validLabId(candidate['moduleId']) && validLabId(candidate['lessonId'])) {
      last = { kind: 'lab', moduleId: candidate['moduleId'], lessonId: candidate['lessonId'],
        trackId: validLabId(candidate['trackId']) ? candidate['trackId'] : undefined };
    }
  }
  if (last?.kind === 'lab') labLast[last.moduleId] = last.lessonId;
  return { last, courses, labLast };
}
