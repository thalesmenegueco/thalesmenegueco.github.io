import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterLink, provideRouter } from '@angular/router';
import { PROGRESS_KEYS } from '@shared/progress';
import { LANGUAGE_TRACKS } from '../languages/language-catalog';
import { SITE_NAVIGATION } from '../site-navigation';
import { LAB_TRACKS } from '../lab/lab-tracks';
import { routes } from '../app.routes';
import { StudiesComponent } from './studies.component';
import { STUDY_SUBJECTS } from './study-catalog';
import { COURSE_INDEX, LAB_INDEX } from '../progress/learning-index';
import { LearningSession } from '../progress/learning-session';
import { LAB_STORAGE_KEY } from '../lab/lab-storage';
import { MANDARIN_PROGRESS_KEY } from '../languages/mandarin-progress-state';

/**
 * The hub is the platform's front door: it renders the catalogue, links what is
 * available, and stays honest about what is not.
 */
describe('StudiesComponent (hub)', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [StudiesComponent],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  afterEach(() => localStorage.clear());

  function render() {
    const fixture = TestBed.createComponent(StudiesComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('introduces the available learning areas and the hands-on method before the catalogue', () => {
    const element = render().nativeElement as HTMLElement;
    const hero = element.querySelector('.hero')!;
    expect(hero.querySelector('h1')?.textContent?.trim()).toBe('Primeiro você vê. Depois você nomeia.');
    const lead = hero.querySelector('.hero-lead')?.textContent?.replace(/\s+/g, ' ').trim();
    expect(lead).toBe('Explore matemática, ciência e línguas por meio de experiências interativas. Manipule variáveis, descubra padrões e construa sua intuição antes de conhecer a teoria.');
    expect(hero.nextElementSibling?.tagName.toLowerCase()).toBe('app-hero-motion');
  });

  it('offers three keyboard-accessible learning paths to existing activities', () => {
    const fixture = render();
    const links = fixture.debugElement.queryAll(By.css('nav.path a.path-step'));
    const nav = fixture.nativeElement.querySelector('nav.path') as HTMLElement;
    expect(nav.getAttribute('aria-label')).toBe('Maneiras de aprender');

    const expected = [
      { label: 'Explore', route: '/experimentos', icon: 'icons/lab-patterns.svg', description: 'experimentos interativos' },
      { label: 'Estude', route: '/calculo/teoria', icon: 'icons/calculus.svg', description: 'lições guiadas de Cálculo' },
      { label: 'Pratique', route: '/calculo/aplicada', icon: 'icons/applied-math.svg', description: 'problemas de Cálculo' },
    ];
    expect(links.length).toBe(expected.length);
    links.forEach((link, i) => {
      const item = expected[i];
      const anchor = link.nativeElement as HTMLAnchorElement;
      expect(anchor.getAttribute('href')).toBe(item.route);
      expect(routes.some(route => route.path === item.route.slice(1))).toBeTrue();
      expect(link.injector.get(RouterLink, null)).toBeTruthy();
      expect(anchor.tabIndex).toBe(0);
      expect(anchor.querySelector('strong')?.textContent).toBe(item.label);
      expect(anchor.querySelector('p')?.textContent).toContain(item.description);
      expect(anchor.querySelector('img')?.getAttribute('src')).toBe(item.icon);
      expect(anchor.querySelector('img')?.getAttribute('alt')).toBe('');
      expect(anchor.querySelector('.path-step__arrow')?.getAttribute('aria-hidden')).toBe('true');
      expect(anchor.querySelector('a, button')).toBeNull();
    });
  });

  it('keeps every subject represented by an available card or a planned list', () => {
    const element = render().nativeElement as HTMLElement;
    const subjectHeadings = Array.from(element.querySelectorAll('.subject > header > h2, .subject > header > h3, .planned-subject > h3'))
      .map(heading => heading.textContent?.trim());

    for (const subject of STUDY_SUBJECTS) {
      expect(subjectHeadings).withContext(subject.id).toContain(subject.name);
    }
  });

  it('orders the four home sections and gives each a stable focusable anchor', () => {
    const element = render().nativeElement as HTMLElement;
    const sections = Array.from(element.querySelectorAll<HTMLElement>('.subjects > section'));
    expect(sections.map(section => section.id)).toEqual(SITE_NAVIGATION.map(item => item.id));
    expect(sections.map(section => section.querySelector('header > h2')?.textContent?.trim())).toEqual(
      SITE_NAVIGATION.map(item => item.label),
    );
    expect(sections.every(section => section.tabIndex === -1)).toBeTrue();
    expect(element.querySelector('app-hero-motion')).toBeTruthy();
  });

  it('renders compact experimental track previews with up to three concepts and a filtered link', () => {
    const element = render().nativeElement as HTMLElement;
    const cards = element.querySelectorAll('.lab-grid > .lab-track-card');
    expect(cards.length).toBe(LAB_TRACKS.length);
    LAB_TRACKS.forEach((track, index) => {
      const card = cards[index];
      expect(card.querySelector('img')?.getAttribute('src')).toBe(track.icon);
      expect(card.textContent).toContain(track.title);
      expect(card.textContent).toContain(track.description);
      expect(card.querySelector('.lab-track-count')?.textContent?.trim()).toBe(
        track.moduleIds.length + (track.moduleIds.length === 1 ? ' módulo' : ' módulos'),
      );
      expect(Array.from(card.querySelectorAll('.module-meta li'), li => li.textContent?.trim()))
        .toEqual(track.concepts.slice(0, 3));
      const link = card.querySelector('a');
      expect(link?.getAttribute('href')).toBe('/experimentos?trilha=' + track.id);
      expect(link?.getAttribute('aria-label')).toBe('Explorar trilha: ' + track.title);
      expect(link?.tabIndex).toBe(0);
    });
    const all = element.querySelector<HTMLAnchorElement>('.lab-all');
    expect(all?.getAttribute('href')).toBe('/experimentos');
    expect(all?.textContent).toContain('Ver todos os experimentos');
  });

  it('keeps all three Calculus modules directly accessible under their own anchor, in-app', () => {
    const links = render().debugElement.queryAll(By.css('#calculo a.module-cta'));
    const paths = links.map(link => link.nativeElement.getAttribute('href'));
    expect(paths.length).toBe(3);
    // Assert membership, not the order of the cards (which is addressed by HOME-05).
    expect(paths).toContain('/calculo/teoria');
    expect(paths).toContain('/calculo/processo');
    expect(paths).toContain('/calculo/aplicada');
    for (const link of links) {
      expect(link.injector.get(RouterLink, null)).toBeTruthy();
      expect(link.nativeElement.tabIndex).toBe(0);
    }
  });

  it('keeps the available ML module visible and lists planned modules without dead links', () => {
    const element = render().nativeElement as HTMLElement;
    const available = STUDY_SUBJECTS.flatMap(s => s.modules).filter(m => m.status === 'available');
    const unavailable = STUDY_SUBJECTS.flatMap(s => s.modules).filter(m => m.status === 'coming-soon');
    const planned = element.querySelector<HTMLDetailsElement>('.planned-courses')!;

    expect(element.querySelectorAll('.subject article.module-card').length).toBe(available.length);
    expect(element.querySelector('.other-courses a.module-cta')?.getAttribute('href')).toBe('/fundamentos/teoria');
    expect(element.querySelector('.other-courses .module-meta')?.textContent).toContain('1 de 7 lições disponíveis');
    expect(planned.open).toBeFalse();
    expect(planned.querySelector('summary')?.textContent).toContain(String(unavailable.length));
    expect(planned.querySelectorAll('.planned-subject li').length).toBe(unavailable.length);
    expect(planned.querySelector('a, button')).toBeNull();
    for (const module of unavailable) {
      expect(planned.textContent).withContext(module.id).toContain(module.title);
    }
  });

  it('stays silent when nothing has been completed', () => {
    const element = render().nativeElement as HTMLElement;

    expect(element.querySelector('.hub-progress')).toBeNull();
    expect(element.querySelectorAll('.module-meta__done').length).toBe(0);
  });

  it('links the languages section to its reading hub', () => {
    const element = render().nativeElement as HTMLElement;
    const languageSection = element.querySelector('.languages');
    const cta = languageSection?.querySelector('a.module-cta');

    // Languages are a second kind of learning on the same front door: a section
    // outside the course catalogue, never one of its `.subject`s.
    expect(languageSection).toBeTruthy();
    expect(element.querySelectorAll('.languages .subject').length).toBe(0);
    expect(cta?.getAttribute('href')).toBe('/linguas');
    expect(languageSection?.textContent).toContain('Mandarim');
    expect(languageSection?.textContent).toContain(LANGUAGE_TRACKS[0].readingCount + ' textos');
  });

  it('keeps progress types separate and filters stale or duplicate legacy IDs', () => {
    const lesson = COURSE_INDEX['calculo-teoria'][0];
    const problem = COURSE_INDEX['calculo-aplicada'][0];
    localStorage.setItem(PROGRESS_KEYS.calculus, JSON.stringify([lesson.id, lesson.id, 'removed']));
    localStorage.setItem(PROGRESS_KEYS.calculusPractice, JSON.stringify([problem.id]));
    const lab = LAB_INDEX[0];
    localStorage.setItem(LAB_STORAGE_KEY, JSON.stringify({ modules: [], done: { [lab.id + '/' + lab.lessons[0].id]: true } }));
    localStorage.setItem(MANDARIN_PROGRESS_KEY, JSON.stringify({ read: ['hsk1-meu-domingo'] }));
    const element = render().nativeElement as HTMLElement;
    expect(element.querySelector('.hub-progress')).toBeNull();
    expect(element.querySelector('#calculo')?.textContent).toContain('1/7 lições concluídas');
    expect(element.querySelector('#calculo')?.textContent).toContain('1/6 exercícios resolvidos');
    expect(element.querySelector('#experimentos .section-progress')?.textContent).toContain('1/');
    expect(element.querySelector('#linguas')?.textContent).toContain('1/22 textos marcados como lidos');
  });

  it('links to the last valid lab activity with its trail and hides a removed activity', () => {
    const lab = LAB_INDEX.find(m => m.id === 'arquitetura-da-linguagem')!;
    const session = TestBed.inject(LearningSession);
    session.visit({ kind: 'lab', moduleId: lab.id, lessonId: lab.lessons[0].id, trackId: 'linguagem-e-informacao' });
    const fixture = render();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.resume a')?.getAttribute('href')).toBe(
      '/experimentos/' + lab.id + '/' + lab.lessons[0].id + '?trilha=linguagem-e-informacao');
    session.visit({ kind: 'lab', moduleId: 'removed', lessonId: 'old' });
    fixture.detectChanges();
    expect(element.querySelector('.resume')).toBeNull();
  });
});
