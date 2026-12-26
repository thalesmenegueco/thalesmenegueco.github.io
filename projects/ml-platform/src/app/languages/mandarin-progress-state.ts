import { HSK_LEVELS, MANDARIN_FOCUS_ORDER, type HskLevel, type MandarinFocus } from './language-catalog';
import { MANDARIN_INDEX } from '../progress/learning-index';
import { knownIds, record } from '../progress/local-state';

export const MANDARIN_PROGRESS_KEY = 'visualab-mandarin-progress-v1';
export type LevelFilter = HskLevel | 0;
export type FocusFilter = MandarinFocus | 'todos';

export interface ReadingAids {
  pinyin: boolean;
  traditional: boolean;
  spaces: boolean;
  translation: boolean;
}
export const DEFAULT_READING_AIDS: Readonly<ReadingAids> = { pinyin: true, traditional: false, spaces: false, translation: false };
export interface MandarinProgressState {
  level: LevelFilter;
  focus: FocusFilter;
  aids: ReadingAids;
  visited: string[];
  read: string[];
}

export function normalizeMandarinProgress(value: unknown): MandarinProgressState {
  const raw = record(value);
  const aids = record(raw['aids']);
  const bool = (key: keyof ReadingAids) => typeof aids[key] === 'boolean'
    ? aids[key] as boolean : DEFAULT_READING_AIDS[key];
  const ids = MANDARIN_INDEX.map(t => t.id);
  return {
    level: HSK_LEVELS.find(l => l === raw['level']) ?? 0,
    focus: MANDARIN_FOCUS_ORDER.find(f => f === raw['focus']) ?? 'todos',
    aids: { pinyin: bool('pinyin'), traditional: bool('traditional'), spaces: bool('spaces'), translation: bool('translation') },
    visited: knownIds(raw['visited'], ids),
    read: knownIds(raw['read'], ids),
  };
}
