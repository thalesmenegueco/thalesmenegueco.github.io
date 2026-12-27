import { TestBed } from '@angular/core/testing';
import { TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { CalculusComponent } from './calculus/calculus.component';
import { PageTitleStrategy } from './page-title-strategy';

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

  it('sends an unknown path back to the hub', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/rota-que-nao-existe');

    expect(harness.routeNativeElement?.querySelector('.studies-shell')).toBeTruthy();
  });

  it('maintains one public canonical across navigation and omits it for unlisted lessons', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: TitleStrategy, useClass: PageTitleStrategy }],
    });
    const canonicals = () => Array.from(
      document.head.querySelectorAll('link[rel="canonical"]'),
      link => link.getAttribute('href'),
    );

    try {
      const harness = await RouterTestingHarness.create('/');
      expect(canonicals()).toEqual(['https://www.visualab.dev/']);

      await harness.navigateByUrl('/curso/calculo/teoria/calculo-teoria?retomar=1#inicio');
      expect(canonicals()).toEqual(['https://www.visualab.dev/calculo/teoria']);

      await harness.navigateByUrl('/linguas/mandarim/hsk1-meu-domingo');
      expect(canonicals()).toEqual(['https://www.visualab.dev/linguas/mandarim/hsk1-meu-domingo']);

      await harness.navigateByUrl('/experimentos/modulo-local/licao-local');
      expect(canonicals()).toEqual([]);
    } finally {
      document.head.querySelector('link[rel="canonical"]')?.remove();
    }
  });
});
