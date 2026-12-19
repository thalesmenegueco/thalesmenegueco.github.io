import { BUNDLED_LAB_MODULES } from './lab-catalog';
import { LAB_TRACKS } from './lab-tracks';
import { validateLabModule } from './lab-validator';
import funcoesExemplo from './testing/funcoes-exemplo.json';

/**
 * The content gate of Experimentos, in the role `mandarin-content.spec.ts` plays
 * for languages: every module that ships must satisfy the v1 contract. A module
 * is authored in a chat, so this is where a wrong `correct` index is caught.
 */
describe('lab content', () => {
  it('ships at least one module', () => {
    expect(BUNDLED_LAB_MODULES.length).toBeGreaterThan(0);
  });

  it('has unique module ids', () => {
    const ids = BUNDLED_LAB_MODULES.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('assigns every bundled module to at least one valid track, allowing overlap', () => {
    const bundledIds = new Set(BUNDLED_LAB_MODULES.map((module) => module.id));
    const assignedIds = new Set<string>();
    expect(new Set(LAB_TRACKS.map((track) => track.id)).size).toBe(LAB_TRACKS.length);
    for (const track of LAB_TRACKS) {
      expect(track.moduleIds.length).toBeGreaterThan(0);
      expect(new Set(track.moduleIds).size).toBe(track.moduleIds.length);
      for (const id of track.moduleIds) {
        expect(bundledIds.has(id)).withContext(track.id + ': ' + id).toBeTrue();
        assignedIds.add(id);
      }
    }
    expect(assignedIds).toEqual(bundledIds);
  });

  for (const module of BUNDLED_LAB_MODULES) {
    it(`module "${module.id}" satisfies the v1 contract`, () => {
      expect(() => validateLabModule(module)).not.toThrow();
    });
  }

  it('keeps the funcoes example valid, so the import path has a real fixture', () => {
    expect(() => validateLabModule(funcoesExemplo)).not.toThrow();
  });

  it('does not let the example collide with a bundled id', () => {
    expect(BUNDLED_LAB_MODULES.some((m) => m.id === funcoesExemplo.id)).toBeFalse();
  });
});
