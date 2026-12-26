import { TestBed } from '@angular/core/testing';
import { BUNDLED_LAB_MODULES } from './lab-catalog';
import { LAB_STORAGE_KEY, LabStore } from './lab-store';
import { LabValidationError } from './lab-validator';
import funcoesExemplo from './testing/funcoes-exemplo.json';

const fresh = () => {
  TestBed.resetTestingModule();
  return TestBed.inject(LabStore);
};

describe('LabStore', () => {
  const first = BUNDLED_LAB_MODULES[0];
  const text = JSON.stringify(funcoesExemplo);

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('starts with the bundled modules and no progress', () => {
    const store = fresh();
    expect(store.modules().map((m) => m.id)).toEqual(BUNDLED_LAB_MODULES.map((m) => m.id));
    expect(store.doneCount(first)).toBe(0);
    expect(store.nextLesson(first).id).toBe(first.lessons[0].id);
  });

  it('marks a lesson done, advances nextLesson and persists across instances', () => {
    const store = fresh();
    store.markDone(first.id, first.lessons[0].id);

    expect(store.isDone(first.id, first.lessons[0].id)).toBeTrue();
    expect(store.nextLesson(first).id).toBe(first.lessons[1].id);
    expect(fresh().isDone(first.id, first.lessons[0].id)).toBeTrue();
  });

  it('imports a valid module, persists it and refuses a duplicate id', () => {
    const store = fresh();
    const imported = store.importText(text);

    expect(imported.id).toBe(funcoesExemplo.id);
    expect(store.isBundled(imported.id)).toBeFalse();
    expect(fresh().findModule(imported.id)?.title).toBe(funcoesExemplo.title);
    expect(() => store.importText(text)).toThrowMatching(
      (e) => e instanceof LabValidationError && e.message.includes('já existe'),
    );
  });

  it('persists and reloads optional quiz hints with the same v1 storage key', () => {
    const store = fresh();
    const pilot = BUNDLED_LAB_MODULES.find(m => m.id === 'matematica-dos-ciclos')!;
    const imported = store.importText(JSON.stringify({ ...pilot, id: 'ciclos-importado' }));
    store.markDone(imported.id, imported.lessons[0].id);
    const restored = fresh();
    expect(restored.findModule(imported.id)?.lessons[0].quiz).toEqual(imported.lessons[0].quiz);
    expect(restored.isDone(imported.id, imported.lessons[0].id)).toBeTrue();
    expect(JSON.parse(localStorage.getItem(LAB_STORAGE_KEY)!).modules[0].version).toBe(1);
  });

  it('refuses to import over a bundled id', () => {
    const store = fresh();
    const clash = JSON.stringify({ ...funcoesExemplo, id: first.id });
    expect(() => store.importText(clash)).toThrowMatching(
      (e) => e instanceof LabValidationError && e.message.includes('já existe'),
    );
  });

  it('removes an imported module together with its progress, but never a bundled one', () => {
    const store = fresh();
    const imported = store.importText(text);
    store.markDone(imported.id, imported.lessons[0].id);
    store.markDone(first.id, first.lessons[0].id);

    store.removeImported(imported.id);
    store.removeImported(first.id);

    const reloaded = fresh();
    expect(reloaded.findModule(imported.id)).toBeUndefined();
    expect(reloaded.isDone(imported.id, imported.lessons[0].id)).toBeFalse();
    expect(reloaded.findModule(first.id)).toBeTruthy();
    expect(reloaded.isDone(first.id, first.lessons[0].id)).toBeTrue();
  });

  it('drops a corrupt stored module instead of crashing', () => {
    localStorage.setItem(
      LAB_STORAGE_KEY,
      JSON.stringify({ modules: [{ id: 'quebrado' }, funcoesExemplo], done: { 'a/b': true, 'c/d': 'x' } }),
    );
    const store = fresh();

    expect(store.findModule('quebrado')).toBeUndefined();
    expect(store.findModule(funcoesExemplo.id)).toBeTruthy();
    expect(store.isDone('a', 'b')).toBeTrue();
    expect(store.isDone('c', 'd')).toBeFalse();
  });

  it('survives unparseable storage', () => {
    localStorage.setItem(LAB_STORAGE_KEY, '{nope');
    expect(fresh().modules().length).toBe(BUNDLED_LAB_MODULES.length);
  });
});
