import { COURSE_INDEX, LAB_INDEX, MANDARIN_INDEX, type CourseId } from '../progress/learning-index';
import { validCoursePosition, type ActivityRef, type CoursePosition } from '../progress/learning-state';
import { resolveResumeActivity } from './resume-activity';

describe('home resume activity resolution', () => {
  let last: ActivityRef | null;
  let current: string | undefined;
  let position: CoursePosition | undefined;
  let completed: string[];
  const session = {
    last: () => last,
    current: () => current,
    position: () => position,
    completed: () => completed,
  };
  const lab = { resolve: jasmine.createSpy('resolve'), done: jasmine.createSpy('done') };
  const mandarin = { isRead: jasmine.createSpy('isRead') };
  const resolve = () => resolveResumeActivity(session, lab, mandarin);

  beforeEach(() => {
    last = null;
    current = undefined;
    position = undefined;
    completed = [];
    lab.resolve.calls.reset();
    lab.resolve.and.returnValue(undefined);
    lab.done.and.returnValue(false);
    mandarin.isRead.and.returnValue(false);
  });

  function visitCourse(moduleId: CourseId, itemIndex: number, value?: CoursePosition) {
    const item = COURSE_INDEX[moduleId][itemIndex];
    last = { kind: 'course', moduleId, itemId: item.id };
    current = item.id;
    position = validCoursePosition(moduleId, item.id, value);
    return item;
  }

  it('does not invent a last activity from completion history alone', () => {
    completed = [COURSE_INDEX['calculo-teoria'][0].id];
    expect(resolve()).toBeNull();
  });

  it('reports the effective sequential theory step and its direct module URL', () => {
    const item = COURSE_INDEX['calculo-teoria'][0];
    visitCourse('calculo-teoria', 0, { stepId: item.steps![2].id, checked: [item.steps![0].id] });
    expect(resolve()).toEqual({
      title: item.title, context: 'Cálculo · Teoria',
      point: 'Etapa 2 de 3 — ' + item.steps![1].title,
      link: ['/calculo/teoria'], query: {}, reviewing: false,
    });
    completed = [item.id];
    expect(resolve()?.reviewing).toBeTrue();
  });

  it('reports the actual saved exercise and process stage rather than the first incomplete item', () => {
    const exercise = visitCourse('calculo-aplicada', 3);
    expect(resolve()).toEqual({
      title: exercise.title, context: 'Cálculo · Matemática aplicada',
      point: 'Exercício 4 de 6', link: ['/calculo/aplicada'], query: {}, reviewing: false,
    });
    const stage = visitCourse('calculo-processo', 4);
    expect(resolve()).toEqual({
      title: stage.title, context: 'Cálculo · Processo',
      point: 'Etapa 5 de 8', link: ['/calculo/processo'], query: {}, reviewing: false,
    });
  });

  it('reports a freely selected ML step without declaring all checks completed', () => {
    const item = visitCourse('fundamentos-teoria', 0, { stepId: 'passo-3', checked: [] });
    expect(resolve()).toEqual({
      title: item.title, context: 'Fundamentos Matemáticos para ML · Teoria',
      point: 'Passo 3 de 3 — ' + item.steps![2].title,
      link: ['/fundamentos/teoria'], query: {}, reviewing: false,
    });
  });

  it('rejects missing, inconsistent, removed or unresolvable course positions', () => {
    visitCourse('calculo-teoria', 0);
    position = undefined;
    expect(resolve()).toBeNull();
    position = { stepId: 'removed', checked: [] };
    expect(resolve()).toBeNull();
    position = validCoursePosition('calculo-teoria', current!, undefined);
    current = COURSE_INDEX['calculo-teoria'][1].id;
    expect(resolve()).toBeNull();
    last = { kind: 'course', moduleId: 'calculo-teoria', itemId: 'removed' };
    current = 'removed';
    expect(resolve()).toBeNull();
  });

  it('links the exact reading with the HSK level and explicit read/review state', () => {
    const text = MANDARIN_INDEX[0];
    last = { kind: 'reading', textId: text.id };
    expect(resolve()).toEqual({
      title: text.title, context: 'Mandarim · HSK ' + text.level, point: null,
      link: ['/linguas', 'mandarim', text.id], query: {}, reviewing: false,
    });
    mandarin.isRead.and.returnValue(true);
    expect(resolve()?.reviewing).toBeTrue();
    last = { kind: 'reading', textId: 'removed' };
    expect(resolve()).toBeNull();
  });

  it('preserves a valid experiment trail, drops an invalid trail and hides a removed lesson', () => {
    const module = LAB_INDEX.find(m => m.id === 'arquitetura-da-linguagem')!;
    const lesson = module.lessons[1];
    last = { kind: 'lab', moduleId: module.id, lessonId: lesson.id, trackId: 'linguagem-e-informacao' };
    lab.resolve.and.returnValue({ module, lesson, trackId: 'linguagem-e-informacao' });
    expect(resolve()).toEqual({
      title: lesson.title, context: 'Experimentos · ' + module.title,
      point: 'Lição 2 de ' + module.lessons.length,
      link: ['/experimentos', module.id, lesson.id],
      query: { trilha: 'linguagem-e-informacao' }, reviewing: false,
    });
    expect(lab.resolve).toHaveBeenCalledWith(module.id, lesson.id, 'linguagem-e-informacao');
    lab.resolve.and.returnValue({ module, lesson, trackId: undefined });
    lab.done.and.returnValue(true);
    expect(resolve()?.query).toEqual({});
    expect(resolve()?.reviewing).toBeTrue();
    lab.resolve.and.returnValue(undefined);
    expect(resolve()).toBeNull();
  });
});
