import data from './learning-index.json';

export interface ItemLabel { id: string; title: string; }
export interface CourseItem extends ItemLabel { steps?: readonly ItemLabel[]; }
export interface LabLessonIndex extends ItemLabel { question: string; }
export interface LabModuleIndex extends ItemLabel { lessons: readonly ItemLabel[]; }
export interface PublicLabModuleIndex extends LabModuleIndex { lessons: readonly LabLessonIndex[]; }
export interface MandarinReadingIndex extends ItemLabel { level: number; teaser: string; }

export type CourseId = keyof typeof data.courses;
export const COURSE_INDEX: Readonly<Record<CourseId, readonly CourseItem[]>> = data.courses;
export const COURSE_IDS = Object.keys(COURSE_INDEX) as CourseId[];
export const LAB_INDEX: readonly PublicLabModuleIndex[] = data.lab;
export const MANDARIN_INDEX: readonly MandarinReadingIndex[] = data.mandarin;

export function isCourseId(value: unknown): value is CourseId {
  return typeof value === 'string' && COURSE_IDS.some(id => id === value);
}
