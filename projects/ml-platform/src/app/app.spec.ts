import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { SITE_NAVIGATION } from './site-navigation';

describe('App', () => {
  beforeEach(async () => {
    // The real route table, so this spec also fails if `app.routes.ts` stops
    // being buildable from the catalogue.
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  // Replaces the generated "Hello, ml-platform" assertion, which only passed
  // while the template was still the Angular placeholder. See
  // docs/migration-implementation-plan.md § Phase 3, prerequisite 4.
  it('should render the platform brand and the portfolio attribution', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.site-nav__brand')?.textContent).toContain('VisuaLab');
    expect(compiled.querySelector('.site-footer')?.textContent).toContain('Thales Menegueço');
  });

  it('renders four persistent destinations in the home order', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const links = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>('.site-nav__links a'));
    expect(links.map(link => link.textContent?.trim())).toEqual(SITE_NAVIGATION.map(item => item.label));
    expect(links.map(link => link.getAttribute('href'))).toEqual([
      '/experimentos', '/#calculo', '/linguas', '/#outros-cursos',
    ]);
    expect(links.every(link => link.tabIndex === 0)).toBeTrue();
  });

  it('lets keyboard users bypass the persistent menu without changing their route', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/#calculo');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const skip = element.querySelector<HTMLAnchorElement>('.skip-link')!;
    const main = element.querySelector<HTMLElement>('main')!;
    expect(element.firstElementChild).toBe(skip);
    expect(skip.getAttribute('href')).toBe('#' + main.id);
    expect(skip.tabIndex).toBe(0);
    expect(main.tabIndex).toBe(-1);
    const focus = spyOn(main, 'focus');
    skip.click();
    expect(focus).toHaveBeenCalledTimes(1);
    expect(router.url).toBe('/#calculo');
  });

  it('highlights section fragments, canonical and alias routes, hubs and readers', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const element = fixture.nativeElement as HTMLElement;
    const destinations: [string, string | null][] = [
      ['/', null],
      ['/#calculo', 'Cálculo'],
      ['/calculo/teoria', 'Cálculo'],
      ['/curso/calculo/teoria/calculo-teoria', 'Cálculo'],
      ['/experimentos?trilha=desconhecida', 'Experimentos'],
      ['/experimentos/natureza/informacao', 'Experimentos'],
      ['/linguas', 'Línguas'],
      ['/linguas/mandarim/hsk1-meu-domingo', 'Línguas'],
      ['/fundamentos/teoria', 'Matemática para Machine Learning'],
      ['/curso/fundamentos/teoria/fundamentos-teoria', 'Matemática para Machine Learning'],
      ['/#outros-cursos', 'Matemática para Machine Learning'],
      ['/#linguas', 'Línguas'],
      ['/#experimentos', 'Experimentos'],
      ['/#desconhecido', null],
    ];
    for (const [url, label] of destinations) {
      await router.navigateByUrl(url);
      fixture.detectChanges();
      const active = element.querySelectorAll('.site-nav__links a[aria-current="location"]');
      expect(active.length).withContext(url).toBe(label ? 1 : 0);
      if (label) expect(active[0].textContent?.trim()).withContext(url).toBe(label);
      if (url.startsWith('/#') && label) {
        const anchor = element.querySelector<HTMLElement>('.subjects > #' + url.slice(2));
        expect(anchor?.tabIndex).withContext(url).toBe(-1);
      }
      if (url.startsWith('/calculo/') || url.startsWith('/curso/calculo/')) {
        expect(element.querySelector('.site-context a')?.getAttribute('href')).toBe('/#calculo');
      } else {
        expect(element.querySelector('.site-context')).toBeNull();
      }
    }
  });

});
