import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { LanguageHubComponent } from './language-hub.component';
import { COMPARISON_ANALYZER } from './tones/tone-comparison.component';
import { ToneLabComponent } from './tones/tone-lab.component';
import { MandarinReaderComponent } from './mandarin-reader.component';

/**
 * The languages surface is reachable without the exatas catalogue: both routes
 * are lazy, and both resolve at their real address. The build-time half is
 * `../app.routes.spec.ts`, which already sweeps every non-hub route for
 * `loadComponent`; this is the half that actually navigates.
 */
describe('languages routing', () => {
  const languageRoute = (path: string) =>
    routes.find((route) => route.path === path);

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  afterEach(() => localStorage.clear());

  it('declares the hub and the reader as lazy routes', () => {
    for (const path of ['linguas', 'linguas/mandarim/tons', 'linguas/mandarim/:textId']) {
      const route = languageRoute(path);

      expect(route).withContext(path).toBeTruthy();
      expect(route?.loadComponent).withContext(path).toBeTruthy();
      expect(route?.component).withContext(path).toBeUndefined();
    }
  });

  it('renders the reading hub at /linguas', async () => {
    const harness = await RouterTestingHarness.create('/linguas');

    expect(harness.routeNativeElement?.querySelector('.language-hub')).toBeTruthy();
    expect(harness.routeDebugElement?.componentInstance).toBeInstanceOf(
      LanguageHubComponent,
    );
  });

  it('renders the tone prototype without treating tons as a story', async () => {
    const harness = await RouterTestingHarness.create();
    const lab = await harness.navigateByUrl('/linguas/mandarim/tons', ToneLabComponent);
    expect(lab.voice.state()).toBe('idle');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('Laboratório de tons');
    expect(harness.routeNativeElement?.querySelector('audio')).toBeNull();
    await harness.navigateByUrl('/linguas/mandarim/hsk1-meu-domingo', MandarinReaderComponent);
    expect(lab.voice.attempts()).toEqual([]);
  });

  it('switches to listening and visual review without accessing the microphone', async () => {
    const harness = await RouterTestingHarness.create();
    const lab = await harness.navigateByUrl('/linguas/mandarim/tons', ToneLabComponent);
    const start = spyOn(lab.voice, 'start');
    lab.setMode('listen');
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('app-tone-listening')).toBeTruthy();
    expect(harness.routeNativeElement?.querySelector('#practice-heading')).toBeNull();
    expect(lab.voice.state()).toBe('idle');
    expect(start).not.toHaveBeenCalled();
    lab.setMode('explore');
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('#practice-heading')).toBeTruthy();
    expect(lab.voice.state()).toBe('idle');
  });

  it('opens isolated comparison without requesting microphone access', async () => {
    TestBed.overrideProvider(COMPARISON_ANALYZER, { useValue: {
      reference: async () => ({ duration: .5, frames: [] }),
      attempt: async () => ({ duration: .5, frames: [] }),
    } });
    const harness = await RouterTestingHarness.create();
    const lab = await harness.navigateByUrl('/linguas/mandarim/tons', ToneLabComponent);
    const start = spyOn(lab.voice, 'start');
    lab.setMode('compare');
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('app-tone-comparison')).toBeTruthy();
    expect(start).not.toHaveBeenCalled();
    lab.setMode('listen');
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('app-tone-comparison')).toBeNull();
    expect(harness.routeNativeElement?.querySelector('app-tone-listening')).toBeTruthy();
  });

  it('opens a reading at /linguas/mandarim/:textId', async () => {
    const harness = await RouterTestingHarness.create();

    const component = await harness.navigateByUrl(
      '/linguas/mandarim/hsk1-meu-domingo',
      MandarinReaderComponent,
    );

    expect(component).toBeInstanceOf(MandarinReaderComponent);
    expect(harness.routeNativeElement?.querySelector('.title')?.textContent).toContain(
      'Meu domingo',
    );
  });

  it('keeps an unknown text id inside the reader, not on a blank page', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/linguas/mandarim/nao-existe', MandarinReaderComponent);

    expect(harness.routeNativeElement?.querySelector('.reader-missing')).toBeTruthy();
  });
  it('keeps filters, aids and explicit reading status when returning to the hub', async () => {
    const harness = await RouterTestingHarness.create();
    const hub = await harness.navigateByUrl('/linguas', LanguageHubComponent);
    hub.setLevel(1);
    hub.setFocus('historias');
    const reader = await harness.navigateByUrl('/linguas/mandarim/hsk1-meu-domingo', MandarinReaderComponent);
    expect(reader.progress.isRead('hsk1-meu-domingo')).toBeFalse();
    reader.togglePinyin();
    reader.useTraditional();
    reader.toggleSpaces();
    reader.toggleTranslation();
    reader.progress.toggleRead('hsk1-meu-domingo');
    const restoredHub = await harness.navigateByUrl('/linguas', LanguageHubComponent);
    expect(restoredHub.level()).toBe(1);
    expect(restoredHub.focus()).toBe('historias');
    const restored = await harness.navigateByUrl('/linguas/mandarim/hsk1-meu-domingo', MandarinReaderComponent);
    expect(restored.showPinyin()).toBeFalse();
    expect(restored.traditional()).toBeTrue();
    expect(restored.showSpaces()).toBeTrue();
    expect(restored.showTranslation()).toBeTrue();
    expect(restored.progress.isRead('hsk1-meu-domingo')).toBeTrue();
    restored.progress.toggleRead('hsk1-meu-domingo');
    expect(restored.progress.isRead('hsk1-meu-domingo')).toBeFalse();
  });
});
