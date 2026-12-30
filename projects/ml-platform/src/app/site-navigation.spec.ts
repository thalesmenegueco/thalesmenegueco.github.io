import { SITE_NAVIGATION, activeSection, sectionForSubject } from './site-navigation';

describe('site navigation model', () => {
  it('uses four unique sections and stable canonical menu targets', () => {
    expect(SITE_NAVIGATION.map(item => item.id)).toEqual(['experimentos', 'calculo', 'linguas', 'outros-cursos']);
    expect(SITE_NAVIGATION[3].label).toBe('Matemática para Machine Learning');
    expect(SITE_NAVIGATION.map(item => item.route + (item.fragment ? '#' + item.fragment : ''))).toEqual([
      '/experimentos', '/#calculo', '/linguas', '/#outros-cursos',
    ]);
  });

  it('maps all course subjects to their section, independently of route aliases', () => {
    expect(sectionForSubject('calculo')).toBe('calculo');
    expect(sectionForSubject('fundamentos')).toBe('outros-cursos');
    expect(sectionForSubject('redes-neurais')).toBe('outros-cursos');
  });

  it('prefers valid route section metadata, falls back to home anchors and rejects unknown sections', () => {
    expect(activeSection('linguas', 'calculo')).toBe('linguas');
    expect(activeSection(undefined, 'experimentos')).toBe('experimentos');
    expect(activeSection(undefined, 'calculo')).toBe('calculo');
    expect(activeSection(undefined, 'outros-cursos')).toBe('outros-cursos');
    expect(activeSection(undefined, null)).toBeNull();
    expect(activeSection('unknown', 'missing')).toBeNull();
  });
});
