import { TestBed } from '@angular/core/testing';
import { TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { CalculusComponent } from './calculus/calculus.component';
import { LAB_STORAGE_KEY } from './lab/lab-storage';
import importedModule from './lab/testing/funcoes-exemplo.json';
import { PageTitleStrategy } from './page-title-strategy';
import { STUDY_SUBJECTS } from './studies/study-catalog';
import { FundamentosTeoriaComponent } from './lessons/fundamentos-teoria/fundamentos-teoria.component';

/**
 * Proves the routing contract at runtime, not just on paper: the catalogue's
 * canonical path and the generalised path both resolve, and both pull in the
 * lazily-loaded module component. The build-time check is `app.routes.spec.ts`;
 * this is the one that actually navigates.
 */
describe('app routing', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  it('renders the hub at the root', async () => {
    const harness = await RouterTestingHarness.create('/');

    expect(harness.routeNativeElement?.querySelector('.studies-shell')).toBeTruthy();
  });

  it('resolves a module on its canonical path', async () => {
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl(
      '/calculo/teoria',
      CalculusComponent,
    );

    expect(component).toBeInstanceOf(CalculusComponent);
  });

  it('resolves the same module on its generalised path', async () => {
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl(
      '/curso/calculo/teoria/calculo-teoria',
      CalculusComponent,
    );

    expect(component).toBeInstanceOf(CalculusComponent);
  });

  it('moves the complete ML plan to the existing course page, including its alias', async () => {
    const harness = await RouterTestingHarness.create();
    const subjects = STUDY_SUBJECTS.filter(subject => subject.id !== 'calculo');
    const planned = subjects.flatMap(subject => subject.modules).filter(module => module.status === 'coming-soon');
    for (const url of ['/fundamentos/teoria', '/curso/fundamentos/teoria/fundamentos-teoria']) {
      await harness.navigateByUrl(url, FundamentosTeoriaComponent);
      const page = harness.routeNativeElement!;
      const details = page.querySelector<HTMLDetailsElement>('.planned-courses')!;
      expect(page.querySelector('.back')?.getAttribute('href')).toBe('/#outros-cursos');
      expect(page.querySelector('.back')?.textContent).toContain('Matemática para Machine Learning');
      expect(page.querySelector('app-lesson-player')).toBeTruthy();
      expect(page.querySelector('.meta')?.textContent).toContain('1 de 7 lições disponíveis');
      expect(page.querySelector('.module-note')?.textContent).toContain('As outras 6 lições');
      expect(details.open).toBeFalse();
      expect(details.querySelector('summary')?.textContent).toContain(planned.length + ' módulos planejados');
      expect(details.querySelectorAll('.planned-subject li').length).toBe(planned.length);
      expect(details.querySelector('a, button')).toBeNull();
      expect(details.querySelectorAll('h3').length).toBe(subjects.length);
      for (const subject of subjects) {
        expect(details.textContent).toContain(subject.name);
      }
      for (const module of planned) {
        expect(details.textContent).withContext(module.id).toContain(module.title);
      }
    }
  });

  it('keeps the unknown path and offers links back to public content', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/rota-que-nao-existe');

    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Página não encontrada');
    expect(harness.routeNativeElement?.querySelector('a[href="/experimentos"]')).toBeTruthy();
  });

  it('keeps metadata coherent across aliases, parameter changes, and private routes', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: TitleStrategy, useClass: PageTitleStrategy }],
    });
    const selector = 'link[rel="canonical"], meta[name="description"], meta[name="robots"], meta[property^="og:"]';
    const saved = Array.from(document.head.querySelectorAll(selector), tag => tag.cloneNode(true));
    const savedTitle = document.title;
    const values = (selector: string, attribute = 'content') => Array.from(
      document.head.querySelectorAll(selector), tag => tag.getAttribute(attribute),
    );
    const expectPublic = (path: string, title: string, image: string) => {
      const url = `https://www.visualab.dev${path}`;
      expect(document.title).toContain(title);
      expect(values('link[rel="canonical"]', 'href')).toEqual([url]);
      expect(values('meta[property="og:url"]')).toEqual([url]);
      expect(values('meta[property="og:title"]')).toEqual([document.title]);
      expect(values('meta[name="description"]').length).toBe(1);
      expect(values('meta[property="og:description"]')).toEqual(values('meta[name="description"]'));
      expect(values('meta[property="og:image"]')).toEqual([`https://www.visualab.dev${image}`]);
      expect(values('meta[name="robots"]')).toEqual([]);
      expect(values('meta[property="og:locale"]')).toEqual(['pt_BR']);
    };
    const brand = '/img/seo/visualab.jpg';
    const expectNonPublic = () => {
      expect(values('link[rel="canonical"]', 'href')).toEqual([]);
      expect(values('meta[property="og:url"]')).toEqual([]);
      expect(values('meta[name="robots"]')).toEqual(['noindex']);
      expect(values('meta[property="og:image"]')).toEqual([`https://www.visualab.dev${brand}`]);
      expect(values('meta[property="og:image:type"]')).toEqual(['image/jpeg']);
    };

    try {
      const harness = await RouterTestingHarness.create('/');
      expectPublic('/', 'Matemática e aprendizagem interativa', brand);

      await harness.navigateByUrl('/curso/calculo/teoria/calculo-teoria?retomar=1#inicio');
      expectPublic('/calculo/teoria', 'Cálculo I', brand);
      expect(values('meta[name="description"]')[0]).toContain('limites e derivadas');
      // A duplicate from a previously rendered head must not survive navigation.
      document.head.appendChild(document.head.querySelector('meta[property="og:title"]')!.cloneNode(true));

      const reading = '/linguas/mandarim/hsk1-meu-domingo';
      await harness.navigateByUrl(reading);
      expectPublic(reading, 'Meu domingo — Texto em chinês HSK 1', '/img/mandarin/hsk1-meu-domingo.webp');
      expect(values('meta[name="description"]')[0]).toContain('Frutas compradas');
      expect(values('meta[property="og:image:type"]')).toEqual(['image/webp']);

      const other = '/linguas/mandarim/hsk1-quem-e-wang-ming';
      await harness.navigateByUrl(other);
      expectPublic(other, 'Quem é Wang Ming?', '/img/mandarin/hsk1-quem-e-wang-ming.webp');
      expect(values('meta[name="description"]')[0]).not.toContain('Frutas compradas');

      await harness.navigateByUrl('/linguas/mandarim/nao-existe');
      expect(document.title).toContain('Texto não encontrado');
      expectNonPublic();

      await harness.navigateByUrl('/linguas/mandarim/tons');
      expect(document.title).toContain('Laboratório de tons');
      expectNonPublic();

      const lesson = '/experimentos/matematica-dos-ciclos/frequencia-e-periodo';
      await harness.navigateByUrl(`${lesson}?trilha=ondas`);
      expectPublic(lesson, 'Quantos ciclos cabem em um segundo?', brand);
      expect(values('meta[name="description"]')[0]).toContain('frequência');

      await harness.navigateByUrl('/experimentos/modulo-local/licao-local');
      expectNonPublic();
      expect(document.title).not.toContain('Quantos ciclos');

      await harness.navigateByUrl('/rota-que-nao-existe');
      expect(document.title).toBe('Página não encontrada — VisuaLab');
      expectNonPublic();

      await harness.navigateByUrl('/linguas');
      expectPublic('/linguas', 'Mandarim: textos HSK', brand);
      await harness.navigateByUrl('/experimentos');
      expectPublic('/experimentos', 'Experimentos interativos', brand);
      await harness.navigateByUrl('/');
      expectPublic('/', 'Matemática e aprendizagem interativa', brand);
    } finally {
      document.head.querySelectorAll(selector).forEach(tag => tag.remove());
      saved.forEach(tag => document.head.appendChild(tag));
      document.title = savedTitle;
    }
  });

  it('opens a stored experiment directly on its original v1 URL', async () => {
    localStorage.setItem(LAB_STORAGE_KEY, JSON.stringify({ modules: [importedModule], done: {} }));
    try {
      const harness = await RouterTestingHarness.create('/experimentos/funcoes-exemplo/crescimento');

      expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe(importedModule.lessons[0].title);
    } finally {
      localStorage.removeItem(LAB_STORAGE_KEY);
    }
  });
});
