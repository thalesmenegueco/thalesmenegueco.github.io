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
import { COURSE_INDEX, LAB_INDEX, MANDARIN_INDEX } from '../progress/learning-index';
import { LearningSession } from '../progress/learning-session';
import { LAB_STORAGE_KEY } from '../lab/lab-storage';
import { MANDARIN_PROGRESS_KEY } from '../languages/mandarin-progress-state';
import { LEARNING_STATE_KEY } from '../progress/learning-state';
import { MandarinProgress } from '../languages/mandarin-progress';
import { LabStore } from '../lab/lab-store';
import example from '../lab/testing/funcoes-exemplo.json';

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

  it('lets the visitor explore the horizontal tangent without starting or completing a course', () => {
    const fixture = render();
    const element = fixture.nativeElement as HTMLElement;
    const canvas = element.querySelector('app-hero-motion canvas')!;
    const stored = localStorage.getItem(LEARNING_STATE_KEY);
    canvas.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
    for (let i = 0; i < 5; i++) canvas.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp' }));
    fixture.detectChanges();
    expect(element.querySelector('.challenge-feedback')?.textContent).toContain('inclinação está próxima de zero');
    expect(element.querySelector('.challenge-link')?.getAttribute('href')).toBe('/calculo/teoria?licao=secant-to-tangent');
    expect(element.querySelector('.resume')).toBeNull();
    const session = TestBed.inject(LearningSession);
    expect(session.last()).toBeNull();
    expect(session.completed('calculo-teoria')).toEqual([]);
    expect(localStorage.getItem(LEARNING_STATE_KEY)).toBe(stored);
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

  it('keeps every available study module linked on the home', () => {
    const element = render().nativeElement as HTMLElement;
    const expected = STUDY_SUBJECTS.flatMap(subject => subject.modules)
      .filter(module => module.status === 'available' && module.route)
      .map(module => module.route);
    const links = Array.from(element.querySelectorAll<HTMLAnchorElement>('#calculo a.module-cta, #outros-cursos a.module-cta'));
    expect(links.map(link => link.getAttribute('href'))).toEqual(expected);
    expect(links.every(link => link.tabIndex === 0)).toBeTrue();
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

  it('keeps a single natural tab order from the microexperiment to the last course', () => {
    const element = render().nativeElement as HTMLElement;
    const stops = Array.from(element.querySelectorAll<HTMLElement>('a[href], button, [tabindex]'))
      .filter(node => node.tabIndex >= 0);
    const expected = [
      'canvas', '.play-toggle', '.challenge-link',
      ...Array(3).fill('.path-step'),
      ...Array(LAB_TRACKS.length).fill('.lab-track-card .module-cta'), '.lab-all',
      ...Array(3).fill('#calculo .module-cta'),
      ...Array(4).fill('button.word'), '#linguas .module-cta', '#outros-cursos .module-cta',
    ];
    expect(stops.length).toBe(expected.length);
    stops.forEach((stop, index) => {
      expect(stop.matches(expected[index])).withContext('Tab ' + (index + 1)).toBeTrue();
      expect(stop.tabIndex).toBe(0);
    });
  });

  it('distinguishes identical continuation links by the module name', () => {
    const session = TestBed.inject(LearningSession);
    for (const moduleId of ['calculo-teoria', 'calculo-processo', 'calculo-aplicada', 'fundamentos-teoria'] as const) {
      session.visitCourse(moduleId, COURSE_INDEX[moduleId][0].id);
    }
    const element = render().nativeElement as HTMLElement;
    const links = Array.from(element.querySelectorAll<HTMLAnchorElement>('#calculo .module-cta, #outros-cursos .module-cta'));
    expect(links.length).toBe(4);
    for (const link of links) {
      expect(link.textContent).toContain('Continuar');
      expect(link.getAttribute('aria-label')).toBe('Continuar: ' + link.closest('article')?.querySelector('h3')?.textContent?.trim());
    }
    expect(new Set(links.map(link => link.getAttribute('aria-label'))).size).toBe(4);
  });

  it('renders one investigative question per compact track preview, with concepts and a filtered link', () => {
    const element = render().nativeElement as HTMLElement;
    const cards = element.querySelectorAll('.lab-grid > .lab-track-card');
    expect(cards.length).toBe(LAB_TRACKS.length);
    LAB_TRACKS.forEach((track, index) => {
      const card = cards[index];
      expect(card.querySelector('img')?.getAttribute('src')).toBe(track.icon);
      expect(card.textContent).toContain(track.title);
      expect(card.querySelectorAll('.module-desc').length).toBe(1);
      expect(card.querySelector('.module-desc')?.textContent?.trim()).toBe(track.question);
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

  it('suggests theory, a worked process and then independent practice without locking any module', () => {
    const fixture = render();
    const links = fixture.debugElement.queryAll(By.css('#calculo a.module-cta'));
    const paths = links.map(link => link.nativeElement.getAttribute('href'));
    expect(paths).toEqual(['/calculo/teoria', '/calculo/processo', '/calculo/aplicada']);
    for (const link of links) {
      expect(link.injector.get(RouterLink, null)).toBeTruthy();
      expect(link.nativeElement.tabIndex).toBe(0);
      expect(link.nativeElement.getAttribute('aria-disabled')).toBeNull();
    }
    const element = fixture.nativeElement as HTMLElement;
    const cards = Array.from(element.querySelectorAll('#calculo .module-card'));
    expect(cards.map(card => card.querySelector('.module-title')?.textContent?.trim())).toEqual([
      'Cálculo I — Entender antes de memorizar',
      'Cálculo em processo',
      'Matemática aplicada ao Cálculo',
    ]);
    expect(cards[0].querySelector('.module-kind')?.textContent).toContain('Comece aqui');
    expect(cards[0].querySelector('.module-cta')?.textContent).toContain('Estudar teoria');
    expect(cards[1].querySelector('.module-cta')?.textContent).toContain('Acompanhar processo');
    expect(cards[2].querySelector('.module-cta')?.textContent).toContain('Resolver exercícios');
    expect(Array.from(element.querySelectorAll('.module-kind')).filter(kind => kind.textContent?.includes('Comece aqui')).length).toBe(1);
  });

  it('preserves independent continuation, review and progress after the calculus cards are reordered', () => {
    const session = TestBed.inject(LearningSession);
    session.visitCourse('calculo-teoria', COURSE_INDEX['calculo-teoria'][0].id);
    session.saveCompleted('calculo-processo', COURSE_INDEX['calculo-processo'].map(item => item.id));
    session.visitCourse('calculo-aplicada', COURSE_INDEX['calculo-aplicada'][0].id);
    const element = render().nativeElement as HTMLElement;
    const cards = Array.from(element.querySelectorAll('#calculo .module-card'));
    expect(cards[0].querySelector('.module-kind')?.textContent).not.toContain('Comece aqui');
    expect(cards[0].querySelector('.module-cta')?.textContent).toContain('Continuar');
    expect(cards[1].querySelector('.module-cta')?.textContent).toContain('Revisar');
    expect(cards[1].querySelector('.module-meta__done')?.textContent).toContain('8/8 etapas concluídas');
    expect(cards[2].querySelector('.module-cta')?.textContent).toContain('Continuar');
    expect(element.querySelector('.resume a')?.getAttribute('href')).toBe('/calculo/aplicada');
  });

  it('does not ask returning theory students with legacy completion data to start again', () => {
    localStorage.setItem(PROGRESS_KEYS.calculus, JSON.stringify([COURSE_INDEX['calculo-teoria'][0].id]));
    const element = render().nativeElement as HTMLElement;
    const theory = element.querySelector('#calculo .module-card')!;
    expect(theory.querySelector('.module-kind')?.textContent).not.toContain('Comece aqui');
    expect(theory.querySelector('.module-meta__done')?.textContent).toContain('1/7 lições concluídas');
    expect(element.querySelector('.resume')).toBeNull();
  });

  it('presents a compact ML preview with honest availability and no planned modules on the home', () => {
    const element = render().nativeElement as HTMLElement;
    const section = element.querySelector('#outros-cursos')!;
    const cards = section.querySelectorAll('.ml-card');
    expect(section.querySelector('h2')?.textContent).toBe('Matemática para Machine Learning');
    expect(section.querySelector('header p')?.textContent).toContain('em desenvolvimento');
    expect(cards.length).toBe(1);
    const card = cards[0];
    expect(card.querySelector('img')?.getAttribute('src')).toBe('icons/fundamentals.svg');
    expect(card.querySelector('.module-title')?.textContent).toBe('Vetores: a matéria-prima dos dados');
    expect(card.querySelector('.ml-card__course')?.textContent).toBe('Fundamentos Matemáticos para ML');
    expect(card.querySelector('.module-meta')?.textContent).toContain('1 de 7 lições disponíveis');
    expect(card.querySelector('a')?.getAttribute('href')).toBe('/fundamentos/teoria');
    expect(card.querySelector('a')?.textContent).toContain('Estudar lição');
    expect(element.querySelector('.planned-courses')).toBeNull();
    for (const module of STUDY_SUBJECTS.flatMap(subject => subject.modules).filter(module => module.status === 'coming-soon')) {
      expect(section.textContent).withContext(module.id).not.toContain(module.title);
    }
  });

  it('preserves the ML continuation, completion and review actions on its compact card', () => {
    const session = TestBed.inject(LearningSession);
    const lesson = COURSE_INDEX['fundamentos-teoria'][0];
    session.visitCourse('fundamentos-teoria', lesson.id);
    const fixture = render();
    const element = fixture.nativeElement as HTMLElement;
    const card = element.querySelector('.ml-card')!;
    expect(card.querySelector('a')?.textContent).toContain('Continuar');
    expect(element.querySelector('.resume a')?.getAttribute('href')).toBe('/fundamentos/teoria');
    session.saveCompleted('fundamentos-teoria', [lesson.id]);
    fixture.detectChanges();
    expect(card.querySelector('a')?.textContent).toContain('Revisar');
    expect(card.querySelector('.module-meta__done')?.textContent).toContain('1/1 lições concluídas');
    expect(element.querySelector('#resume-title')?.textContent).toBe('Retomar revisão');
    expect(element.querySelector('.resume a')?.textContent).toContain('Revisar atividade');
  });

  it('stays silent when nothing has been completed', () => {
    const element = render().nativeElement as HTMLElement;

    expect(element.querySelector('.hub-progress')).toBeNull();
    expect(element.querySelector('.resume')).toBeNull();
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

  it('demonstrates the four Mandarin words, pinyin and translation inside the existing reading card', () => {
    const element = render().nativeElement as HTMLElement;
    const preview = element.querySelector('#linguas .language-card app-mandarin-preview')!;
    const words = Array.from(preview.querySelectorAll<HTMLButtonElement>('button.word'));
    expect(words.map(word => word.querySelector('.hanzi')?.textContent)).toEqual(['我', '喜欢', '学习', '中文']);
    expect(words.map(word => word.querySelector('.pinyin')?.textContent)).toEqual(['Wǒ', 'xǐhuan', 'xuéxí', 'Zhōngwén']);
    expect(words.every(word => word.type === 'button' && word.tabIndex === 0 && !word.disabled)).toBeTrue();
    expect(words.every(word => word.querySelector('.hanzi')?.getAttribute('lang') === 'zh-Hans')).toBeTrue();
    expect(words.every(word => word.querySelector('.pinyin')?.getAttribute('lang') === 'zh-Latn-pinyin')).toBeTrue();
    expect(preview.querySelector('.punct')?.textContent).toBe('。');
    expect(preview.querySelector('.translation')?.textContent).toBe('Eu gosto de aprender chinês.');
    expect(preview.querySelector('.gloss')?.getAttribute('role')).toBe('status');
    expect(preview.querySelector('.gloss')?.getAttribute('aria-live')).toBe('polite');
    expect(preview.querySelector('.gloss-meaning')?.textContent).toBe('eu');
    expect(words.map(word => word.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false', 'false']);
    const link = element.querySelector('#linguas a.module-cta');
    expect(link?.getAttribute('href')).toBe('/linguas');
    expect(element.querySelector('#linguas a[href*="/tons"]')).toBeNull();
  });

  it('consults words by mouse, keyboard focus and native activation without changing learning progress', () => {
    const fixture = render();
    const element = fixture.nativeElement as HTMLElement;
    const preview = element.querySelector('app-mandarin-preview')!;
    const words = Array.from(preview.querySelectorAll<HTMLButtonElement>('button.word'));
    const session = TestBed.inject(LearningSession);
    const mandarin = TestBed.inject(MandarinProgress);
    const storedLearning = localStorage.getItem(LEARNING_STATE_KEY);
    const storedMandarin = localStorage.getItem(MANDARIN_PROGRESS_KEY);

    function expectSelection(index: number, meaning: string) {
      fixture.detectChanges();
      expect(words.map(word => word.getAttribute('aria-pressed'))).toEqual(words.map((_, i) => String(i === index)));
      expect(preview.querySelector('.gloss-meaning')?.textContent).toBe(meaning);
      expect(preview.querySelector('.gloss-word strong')?.textContent).toBe(words[index].querySelector('.hanzi')?.textContent);
      expect(preview.querySelector('.gloss-word span')?.textContent).toBe(words[index].querySelector('.pinyin')?.textContent);
    }

    words[1].dispatchEvent(new MouseEvent('mouseenter'));
    expectSelection(1, 'gostar de');
    words[1].dispatchEvent(new MouseEvent('mouseleave'));
    expectSelection(1, 'gostar de'); // the gloss stays visible without a hover tooltip
    words[2].dispatchEvent(new FocusEvent('focus'));
    expectSelection(2, 'estudar; aprender');
    words[3].click(); // native click, also dispatched by touch and keyboard activation
    expectSelection(3, 'língua chinesa');
    words[0].click();
    expectSelection(0, 'eu');

    expect(session.last()).toBeNull();
    expect(mandarin.value().read).toEqual([]);
    expect(localStorage.getItem(LEARNING_STATE_KEY)).toBe(storedLearning);
    expect(localStorage.getItem(MANDARIN_PROGRESS_KEY)).toBe(storedMandarin);
    expect(element.querySelector('.resume')).toBeNull();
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

  it('restores an exact saved theory step and places one accessible resume between the hero and paths', () => {
    const item = COURSE_INDEX['calculo-teoria'][0];
    const step = item.steps![1];
    localStorage.setItem(LEARNING_STATE_KEY, JSON.stringify({
      last: { kind: 'course', moduleId: 'calculo-teoria', itemId: item.id },
      courses: { 'calculo-teoria': { current: item.id, items: {
        [item.id]: { stepId: step.id, checked: [item.steps![0].id] },
      } } },
    }));
    const element = render().nativeElement as HTMLElement;
    const block = element.querySelector<HTMLElement>('.resume')!;
    expect(block.previousElementSibling?.tagName.toLowerCase()).toBe('app-hero-motion');
    expect(block.nextElementSibling?.matches('nav.path')).toBeTrue();
    expect(element.querySelectorAll('.resume').length).toBe(1);
    expect(block.querySelector('#resume-title')?.textContent).toBe('Continuar aprendendo');
    expect(block.querySelector('#resume-activity')?.textContent?.trim()).toBe(item.title);
    expect(block.querySelector('#resume-context')?.textContent).toContain('Etapa 2 de 3 — ' + step.title);
    const link = block.querySelector<HTMLAnchorElement>('a')!;
    expect(link.getAttribute('href')).toBe('/calculo/teoria');
    expect(link.getAttribute('aria-describedby')).toBe('resume-activity resume-context');
    expect(link.tabIndex).toBe(0);
    expect(TestBed.inject(LearningSession).completed('calculo-teoria')).toEqual([]);
  });

  it('hides the resume for a malformed stored position', () => {
    const item = COURSE_INDEX['calculo-teoria'][0];
    localStorage.setItem(LEARNING_STATE_KEY, JSON.stringify({
      last: { kind: 'course', moduleId: 'calculo-teoria', itemId: item.id },
      courses: { 'calculo-teoria': { current: item.id, items: { [item.id]: null } } },
    }));
    expect((render().nativeElement as HTMLElement).querySelector('.resume')).toBeNull();
  });

  it('remains usable with blocked reads and retains a valid in-memory visit when writes fail', () => {
    spyOn(Storage.prototype, 'getItem').and.throwError('blocked');
    spyOn(Storage.prototype, 'setItem').and.throwError('blocked');
    const fixture = render();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.resume')).toBeNull();
    expect(element.querySelectorAll('.subjects > section').length).toBe(4);
    const session = TestBed.inject(LearningSession);
    session.visitCourse('calculo-aplicada', COURSE_INDEX['calculo-aplicada'][2].id);
    fixture.detectChanges();
    expect(element.querySelector('.resume a')?.getAttribute('href')).toBe('/calculo/aplicada');
    expect(element.querySelector('.storage-notice')?.textContent).toContain('Não foi possível salvar');
    session.resetCourse('calculo-aplicada');
    fixture.detectChanges();
    expect(element.querySelector('.resume')).toBeNull();
  });

  it('uses the latest text visit and updates review status without a new visit', () => {
    const session = TestBed.inject(LearningSession);
    const text = MANDARIN_INDEX[0];
    const progress = TestBed.inject(MandarinProgress);
    session.visitCourse('calculo-processo', COURSE_INDEX['calculo-processo'][0].id);
    session.visit({ kind: 'reading', textId: text.id });
    const fixture = render();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.resume a')?.getAttribute('href')).toBe('/linguas/mandarim/' + text.id);
    expect(element.querySelector('#resume-context')?.textContent).toContain('HSK ' + text.level);
    progress.toggleRead(text.id);
    fixture.detectChanges();
    expect(element.querySelector('#resume-title')?.textContent).toBe('Retomar revisão');
    progress.toggleRead(text.id);
    fixture.detectChanges();
    expect(element.querySelector('#resume-title')?.textContent).toBe('Continuar aprendendo');
    session.visit({ kind: 'reading', textId: 'removed' });
    fixture.detectChanges();
    expect(element.querySelector('.resume')).toBeNull();
  });

  it('supports a validated imported lesson and removes its resume when the module is removed', () => {
    const lab = TestBed.inject(LabStore);
    const imported = lab.importText(JSON.stringify(example));
    const lesson = imported.lessons[0];
    TestBed.inject(LearningSession).visit({
      kind: 'lab', moduleId: imported.id, lessonId: lesson.id, trackId: 'linguagem-e-informacao',
    });
    const fixture = render();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.resume a')?.getAttribute('href')).toBe('/experimentos/' + imported.id + '/' + lesson.id);
    expect(element.querySelector('#resume-activity')?.textContent).toContain(lesson.title);
    lab.markDone(imported.id, lesson.id);
    fixture.detectChanges();
    expect(element.querySelector('#resume-title')?.textContent).toBe('Retomar revisão');
    lab.removeImported(imported.id);
    fixture.detectChanges();
    expect(element.querySelector('.resume')).toBeNull();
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
