import { TestBed } from '@angular/core/testing';
import { PROGRESS_KEYS } from '@shared/progress';
import { LearningSession } from './learning-session';
import { LEARNING_STATE_KEY } from './learning-state';
import { COURSE_INDEX, MANDARIN_INDEX } from './learning-index';
import { MandarinProgress } from '../languages/mandarin-progress';

describe('learning continuity across store instances', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  function fresh() {
    TestBed.resetTestingModule();
    return TestBed.inject(LearningSession);
  }

  it('preserves the exact legacy completion keys and validated step across reload', () => {
    const lesson = COURSE_INDEX['calculo-teoria'][0];
    const legacy = COURSE_INDEX['calculo-teoria'][1].id;
    const raw = JSON.stringify([legacy]);
    localStorage.setItem(PROGRESS_KEYS.calculus, raw);
    const session = fresh();
    session.visitCourse('calculo-teoria', lesson.id, { stepId: lesson.steps![1].id, checked: [lesson.steps![0].id] });
    expect(localStorage.getItem(PROGRESS_KEYS.calculus)).toBe(raw);
    const restarted = fresh();
    expect(restarted.current('calculo-teoria')).toBe(lesson.id);
    expect(restarted.position('calculo-teoria')?.stepId).toBe(lesson.steps![1].id);
    expect(restarted.completed('calculo-teoria')).toEqual([legacy]);
    restarted.resetCourse('calculo-teoria');
    expect(restarted.current('calculo-teoria')).toBeUndefined();
    expect(restarted.last()).toBeNull();
  });

  it('retains memory during the session when writes are unavailable and does not fabricate completion', () => {
    const session = fresh();
    const item = COURSE_INDEX['calculo-aplicada'][0];
    const setter = spyOn(Storage.prototype, 'setItem').and.throwError('Storage denied');
    session.visitCourse('calculo-aplicada', item.id);
    expect(session.storageFailed()).toBeTrue();
    expect(session.current('calculo-aplicada')).toBe(item.id);
    expect(session.completed('calculo-aplicada')).toEqual([]);
    session.saveCompleted('calculo-aplicada', [item.id]);
    expect(session.completed('calculo-aplicada')).toEqual([item.id]);
    setter.and.callThrough();
    expect(fresh().completed('calculo-aplicada')).toEqual([]);
  });

  it('survives unparseable positions and invalid legacy IDs', () => {
    localStorage.setItem(LEARNING_STATE_KEY, '{');
    const id = COURSE_INDEX['calculo-processo'][0].id;
    localStorage.setItem(PROGRESS_KEYS.calculusProcess, JSON.stringify([id, id, 'removed']));
    const session = fresh();
    expect(session.last()).toBeNull();
    expect(session.completed('calculo-processo')).toEqual([id]);
  });

  it('removes a deleted imported lab bookmark without affecting other activity', () => {
    const session = fresh();
    session.visit({ kind: 'lab', moduleId: 'own-module', lessonId: 'own-lesson' });
    session.visit({ kind: 'reading', textId: MANDARIN_INDEX[0].id });
    session.forgetLab('own-module');
    expect(session.lastLabLesson('own-module')).toBeUndefined();
    expect(fresh().last()).toEqual({ kind: 'reading', textId: MANDARIN_INDEX[0].id });
  });

  it('restores preferences and read markers on a fresh Mandarin store, with an undo', () => {
    const textId = MANDARIN_INDEX[0].id;
    const progress = TestBed.inject(MandarinProgress);
    progress.setLevel(2);
    progress.setFocus('cultura');
    progress.setAid('pinyin', false);
    progress.setAid('traditional', true);
    progress.visit(textId);
    expect(progress.isRead(textId)).toBeFalse();
    progress.toggleRead(textId);
    TestBed.resetTestingModule();
    const restarted = TestBed.inject(MandarinProgress);
    expect(restarted.value().level).toBe(2);
    expect(restarted.value().focus).toBe('cultura');
    expect(restarted.value().aids.pinyin).toBeFalse();
    expect(restarted.value().aids.traditional).toBeTrue();
    expect(restarted.isRead(textId)).toBeTrue();
    restarted.toggleRead(textId);
    restarted.resetAids();
    expect(restarted.isRead(textId)).toBeFalse();
    expect(restarted.value().aids.pinyin).toBeTrue();
  });
});
