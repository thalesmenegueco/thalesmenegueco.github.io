import { COURSE_INDEX, LAB_INDEX, MANDARIN_INDEX } from './learning-index';
import { normalizeLearningState, validCoursePosition } from './learning-state';
import { knownIds, readLocal, writeLocal } from './local-state';
import { LESSONS } from '../calculus/lesson-data';
import { APPLIED_PROBLEMS } from '../calculus-practice/problem-data';
import { RC_CHARGING_PROCESS } from '../calculus-process-lab/process-data';
import { FUNDAMENTOS_TEORIA_01 } from '../lessons/fundamentos-teoria/fundamentos-teoria-01';
import { BUNDLED_LAB_MODULES } from '../lab/lab-catalog';
import { MANDARIN_TEXT_SOURCES } from '../languages/mandarin-texts';
import { normalizeLabState, indexLabState, lessonKey } from '../lab/lab-storage';
import example from '../lab/testing/funcoes-exemplo.json';
import { normalizeMandarinProgress, DEFAULT_READING_AIDS } from '../languages/mandarin-progress-state';

describe('lightweight learning index and stored state', () => {
  const label = ({ id, title }: { id: string; title: string }) => ({ id, title });
  it('matches the actual content IDs, titles, steps and SEO summaries; regenerate after editing content', () => {
    expect(COURSE_INDEX['calculo-teoria']).toEqual(LESSONS.map(l => ({ ...label(l), steps: l.steps.map(label) })));
    expect(COURSE_INDEX['calculo-aplicada']).toEqual(APPLIED_PROBLEMS.map(label));
    expect(COURSE_INDEX['calculo-processo']).toEqual(RC_CHARGING_PROCESS.stages.map(label));
    expect(COURSE_INDEX['fundamentos-teoria']).toEqual([{ id: FUNDAMENTOS_TEORIA_01.lessonId,
      title: FUNDAMENTOS_TEORIA_01.title, steps: FUNDAMENTOS_TEORIA_01.steps.map(label) }]);
    expect(LAB_INDEX).toEqual(BUNDLED_LAB_MODULES.map(m => ({ ...label(m), lessons: m.lessons.map(l => ({ ...label(l), question: l.question })) })));
    expect(MANDARIN_INDEX).toEqual(MANDARIN_TEXT_SOURCES.map(t => ({ ...label(t), level: t.level, teaser: t.teaser })));
    for (const lesson of LESSONS) {
      expect(new Set(lesson.steps.map(s => s.id)).size).toBe(lesson.steps.length);
      expect(lesson.steps.every(s => !!s.id)).toBeTrue();
    }
  });

  it('does not count duplicates, removed or non-string completion IDs', () => {
    expect(knownIds(['a', 'a', false, 'removed', 'c'], ['a', 'b', 'c'])).toEqual(['a', 'c']);
    expect(knownIds({ a: true }, ['a'])).toEqual([]);
  });

  it('treats blocked storage, malformed JSON and quota failures as recoverable', () => {
    const denied = { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('quota'); } };
    expect(readLocal('key', denied)).toBeUndefined();
    expect(writeLocal('key', { last: null }, denied)).toBeFalse();
    expect(readLocal('key', { getItem: () => '{' })).toBeUndefined();
    const data = new Map<string, string>();
    const memory = { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, val: string) => { data.set(key, val); } };
    expect(writeLocal('key', { last: null }, memory)).toBeTrue();
    expect(readLocal('key', memory)).toEqual({ last: null });
  });

  it('recovers a sequential calculus position without granting unchecked steps', () => {
    const [first, second, third] = LESSONS[0].steps.map(s => s.id);
    const position = validCoursePosition('calculo-teoria', LESSONS[0].id, { stepId: third, checked: [first, 'old', first] });
    expect(position).toEqual({ stepId: second, checked: [first] });
    expect(validCoursePosition('calculo-teoria', LESSONS[0].id, { stepId: third, checked: [first, second] }))
      .toEqual({ stepId: third, checked: [first, second] });
    expect(validCoursePosition('calculo-teoria', LESSONS[0].id, { stepId: 'removed' })?.stepId).toBe(first);
    expect(validCoursePosition('calculo-teoria', 'removed', {})).toBeUndefined();
  });

  it('preserves a validated ML step even when earlier checks are not yet satisfied', () => {
    const item = COURSE_INDEX['fundamentos-teoria'][0];
    expect(validCoursePosition('fundamentos-teoria', item.id, { stepId: 'passo-3', checked: ['passo-1', 'unknown'] }))
      .toEqual({ stepId: 'passo-3', checked: ['passo-1'] });
  });

  it('drops unknown activities and tolerates corrupt stored objects', () => {
    expect(normalizeLearningState(null)).toEqual({ last: null, courses: {}, labLast: {} });
    expect(normalizeLearningState({ last: { kind: 'reading', textId: 'removed' }, courses: null }).last).toBeNull();
    expect(normalizeLearningState({ last: { kind: 'course', moduleId: 'calculo-teoria', itemId: 'removed' },
      courses: { 'calculo-teoria': { current: 'removed', items: { removed: {} } } } })).toEqual({ last: null, courses: {}, labLast: {} });
    expect(normalizeLearningState({ last: { kind: 'lab', moduleId: '../bad', lessonId: 'ok' } }).last).toBeNull();
  });

  it('does not manufacture a visit from corrupt or incomplete stored course items', () => {
    const item = COURSE_INDEX['calculo-teoria'][0];
    const ref = { kind: 'course', moduleId: 'calculo-teoria', itemId: item.id } as const;
    const stateWithItem = (value: unknown, current: unknown = item.id) => normalizeLearningState({
      last: ref, courses: { 'calculo-teoria': { current, items: { [item.id]: value } } },
    });
    for (const invalid of [null, false, 42, 'invalid', [], {}, { checked: 'invalid' }]) {
      expect(stateWithItem(invalid).last).withContext(JSON.stringify(invalid)).toBeNull();
      expect(stateWithItem(invalid).courses).toEqual({});
    }
    const valid = { stepId: item.steps![1].id, checked: [item.steps![0].id] };
    expect(stateWithItem(valid).last).toEqual(ref);
    // Course navigation may recover the valid item; the global resume must
    // not pretend the invalid current reference is a recorded last visit.
    expect(stateWithItem(valid, 'removed').courses['calculo-teoria']?.current).toBe(item.id);
    expect(stateWithItem(valid, 'removed').last).toBeNull();
    expect(stateWithItem(valid, null).last).toBeNull();
    const exercise = COURSE_INDEX['calculo-aplicada'][0];
    expect(normalizeLearningState({
      last: { kind: 'course', moduleId: 'calculo-aplicada', itemId: exercise.id },
      courses: { 'calculo-aplicada': { current: exercise.id, items: { [exercise.id]: { checked: [] } } } },
    }).last).toEqual({ kind: 'course', moduleId: 'calculo-aplicada', itemId: exercise.id });
  });

  it('keeps valid reading aids and filters independently; visiting is not reading', () => {
    expect(normalizeMandarinProgress(null).aids).toEqual(DEFAULT_READING_AIDS);
    const id = MANDARIN_INDEX[0].id;
    const state = normalizeMandarinProgress({ level: 3, focus: 'cultura', aids: { pinyin: false, spaces: 'false', traditional: true },
      visited: [id, 'removed'], read: ['removed'] });
    expect(state.level).toBe(3);
    expect(state.focus).toBe('cultura');
    expect(state.aids).toEqual({ pinyin: false, spaces: false, traditional: true, translation: false });
    expect(state.visited).toEqual([id]);
    expect(state.read).toEqual([]);
    expect(normalizeMandarinProgress({ level: 7, focus: 'unknown', read: [id, id] }).read).toEqual([id]);
  });

  it('indexes legacy lab progress once per valid lesson, including validated imports', () => {
    const shared = LAB_INDEX.find(m => m.id === 'arquitetura-da-linguagem')!;
    const key = lessonKey(shared.id, shared.lessons[0].id);
    const importedKey = lessonKey(example.id, example.lessons[0].id);
    const state = normalizeLabState({ modules: [example, example, null, { id: 'removed' }],
      done: { [key]: true, [importedKey]: true, 'removed/lesson': true, 'natureza/old': true } });
    const summary = indexLabState(state);
    expect(summary.modules.length).toBe(LAB_INDEX.length + 1);
    expect(summary.completedKeys).toEqual([key, importedKey]);
    expect(indexLabState(normalizeLabState(null)).completedKeys).toEqual([]);
  });
});
