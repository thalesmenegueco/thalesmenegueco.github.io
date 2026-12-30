import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { BUNDLED_LAB_MODULES } from './lab-catalog';
import { LAB_TRACKS } from './lab-tracks';
import { LabHubComponent } from './lab-hub.component';
import { LabLessonComponent } from './lab-lesson.component';
import { LabStore } from './lab-store';

describe('lab routing and lesson flow', () => {
  const module = BUNDLED_LAB_MODULES[0];
  const lessonUrl = (i: number) => `/experimentos/${module.id}/${module.lessons[i].id}`;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });
  afterEach(() => localStorage.clear());

  it('declares both routes as lazy', () => {
    for (const path of ['experimentos', 'experimentos/:moduleId/:lessonId']) {
      const route = routes.find((r) => r.path === path);
      expect(route).withContext(path).toBeTruthy();
      expect(route?.loadComponent).withContext(path).toBeTruthy();
      expect(route?.component).withContext(path).toBeUndefined();
    }
  });

  it('renders the hub with one card per module', async () => {
    const harness = await RouterTestingHarness.create('/experimentos');

    expect(harness.routeDebugElement?.componentInstance).toBeInstanceOf(LabHubComponent);
    expect(harness.routeNativeElement?.querySelectorAll('.card').length).toBe(
      BUNDLED_LAB_MODULES.length,
    );
    expect(harness.routeNativeElement?.querySelector('.track-concepts')).toBeNull();
  });

  it('keeps the active track question and displays all its concepts even when the home previews only three', async () => {
    const harness = await RouterTestingHarness.create();
    for (const track of LAB_TRACKS) {
      await harness.navigateByUrl('/experimentos?trilha=' + track.id, LabHubComponent);
      expect(harness.routeNativeElement!.querySelector('.lead')?.textContent?.trim())
        .withContext(track.id)
        .toBe(track.question);
      const concepts = harness.routeNativeElement!.querySelectorAll('.track-concepts li');
      expect(Array.from(concepts, li => li.textContent?.trim()))
        .withContext(track.id)
        .toEqual(track.concepts);
    }
    await harness.navigateByUrl('/experimentos?trilha=desconhecida', LabHubComponent);
    expect(harness.routeNativeElement?.querySelector('.track-concepts')).toBeNull();
    expect(harness.routeNativeElement?.querySelector('.lead')?.textContent).toContain('Cada módulo parte de uma pergunta');
    await harness.navigateByUrl('/experimentos', LabHubComponent);
    expect(harness.routeNativeElement?.querySelector('.track-concepts')).toBeNull();
    expect(harness.routeNativeElement?.querySelector('.lead')?.textContent).toContain('Cada módulo parte de uma pergunta');
  });

  it('separates import and authoring details from the learning catalogue', async () => {
    const harness = await RouterTestingHarness.create('/experimentos');
    const el = harness.routeNativeElement!;
    expect(el.querySelector('.back')?.getAttribute('href')).toBe('/#experimentos');
    expect(el.querySelector('.lead')?.textContent).not.toContain('JSON');
    const importer = el.querySelector<HTMLDetailsElement>('details.import')!;
    expect(importer.open).toBeFalse();
    const authoring = importer.querySelector<HTMLDetailsElement>('details.authoring')!;
    expect(authoring.open).toBeFalse();
    expect(authoring.querySelectorAll('code').length).toBeGreaterThan(0);
    const file = importer.querySelector<HTMLInputElement>('input[type="file"]')!;
    expect(file.hidden).toBeFalse();
    expect(file.disabled).toBeFalse();
  });

  it('offers review rather than continuing a fully completed module', async () => {
    const store = TestBed.inject(LabStore);
    for (const lesson of module.lessons) store.markDone(module.id, lesson.id);
    const harness = await RouterTestingHarness.create('/experimentos');
    const card = Array.from(harness.routeNativeElement!.querySelectorAll('.card'))
      .find(item => item.querySelector('h2')?.textContent?.trim() === module.title)!;
    expect(card.querySelector('a.cta')?.textContent).toContain('Revisar');
    expect(card.querySelector('a.cta')?.getAttribute('href')).toBe(lessonUrl(0));
  });

  it('filters by track and shares module progress across overlapping tracks', async () => {
    const shared = BUNDLED_LAB_MODULES.find((m) => m.id === 'arquitetura-da-linguagem')!;
    const store = TestBed.inject(LabStore);
    store.markDone(shared.id, shared.lessons[0].id);
    const tracks = LAB_TRACKS.filter((track) => track.moduleIds.includes(shared.id));
    expect(tracks.length).toBeGreaterThan(1);
    const harness = await RouterTestingHarness.create();
    for (const track of tracks) {
      await harness.navigateByUrl('/experimentos?trilha=' + track.id, LabHubComponent);
      const cards = Array.from(harness.routeNativeElement!.querySelectorAll('.card'));
      expect(cards.length).toBe(track.moduleIds.length);
      const sharedCard = cards.find((card) => card.textContent?.includes(shared.title));
      expect(sharedCard?.textContent).toContain('1/' + shared.lessons.length + ' concluídas');
      expect(sharedCard?.querySelector('a')?.getAttribute('href')).toBe(
        '/experimentos/' + shared.id + '/' + shared.lessons[1].id + '?trilha=' + track.id,
      );
    }
    await harness.navigateByUrl('/experimentos?trilha=desconhecida', LabHubComponent);
    expect(harness.routeNativeElement?.querySelectorAll('.card').length).toBe(BUNDLED_LAB_MODULES.length);
  });

  it('preserves the selected track when navigating a lesson', async () => {
    const track = LAB_TRACKS.find((entry) => entry.moduleIds.includes(module.id))!;
    const query = '?trilha=' + track.id;
    const harness = await RouterTestingHarness.create(lessonUrl(0) + query);
    const el = harness.routeNativeElement as HTMLElement;
    expect(el.querySelector('.back')?.getAttribute('href')).toBe('/experimentos' + query);
    el.querySelectorAll<HTMLButtonElement>('.option')[module.lessons[0].quiz.correct].click();
    harness.detectChanges();
    el.querySelector<HTMLButtonElement>('.btn--primary')!.click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe(lessonUrl(1) + query);
  });

  it('does not plot a finite self-information value at probability zero', async () => {
    const harness = await RouterTestingHarness.create('/experimentos/natureza/informacao');
    const el = harness.routeNativeElement!;
    const slider = el.querySelector<HTMLInputElement>('app-lab-experiment input[type="range"]')!;
    expect(slider.min).toBe('1');
    const curve = el.querySelector('app-lab-experiment polyline.curve')!;
    expect(Number(curve.getAttribute('points')!.split(' ')[0].split(',')[0])).toBeCloseTo(43.2);
    slider.value = '1';
    slider.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(el.querySelector('.big')?.textContent).toContain('6,644 bits');
  });

  it('opens a lesson with its title and an experiment', async () => {
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl(lessonUrl(0), LabLessonComponent);

    expect(component).toBeInstanceOf(LabLessonComponent);
    const el = harness.routeNativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain(module.lessons[0].title);
    expect(el.querySelector('app-lab-experiment input[type="range"]')).toBeTruthy();
  });

  it('keeps "continue" locked until the quiz is answered correctly', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(lessonUrl(0), LabLessonComponent);
    const el = harness.routeNativeElement as HTMLElement;
    const next = () => el.querySelector<HTMLButtonElement>('.btn--primary')!;
    const options = () => Array.from(el.querySelectorAll<HTMLButtonElement>('.option'));
    const correct = module.lessons[0].quiz.correct;
    const wrong = options().findIndex((_, i) => i !== correct);

    expect(next().disabled).toBeTrue();

    options()[wrong].click();
    harness.detectChanges();
    expect(next().disabled).toBeTrue();
    expect(el.querySelector('.feedback')?.textContent).toContain('Ainda não');

    options()[correct].click();
    harness.detectChanges();
    expect(next().disabled).toBeFalse();
    expect(el.querySelector('.feedback')?.textContent).toContain('Correto');
  });

  it('offers distinct hints, a voluntary second hint and a reason for a correct answer in the pilot', async () => {
    const url = '/experimentos/matematica-dos-ciclos/frequencia-e-periodo';
    const harness = await RouterTestingHarness.create(url);
    const el = harness.routeNativeElement!;
    const options = el.querySelectorAll<HTMLButtonElement>('.option');
    const next = el.querySelector<HTMLButtonElement>('.btn--primary')!;
    options[0].click();
    harness.detectChanges();
    expect(el.querySelector('.feedback[role="status"]')?.textContent).toContain('segundos por ciclo');
    expect(next.disabled).toBeTrue();
    el.querySelector<HTMLButtonElement>('.extra-hint')!.click();
    harness.detectChanges();
    expect(el.querySelector('.extra-hint-text')?.textContent).toContain('duas partes iguais');
    options[1].click();
    harness.detectChanges();
    expect(el.querySelector('.feedback')?.textContent).toContain('janela do gráfico');
    expect(el.querySelector('.extra-hint-text')).toBeNull();
    options[2].click();
    harness.detectChanges();
    expect(el.querySelector('.feedback')?.textContent).toContain('cada ciclo dura 1/2 segundo');
    expect(next.disabled).toBeFalse();
    expect(TestBed.inject(LabStore).isDone('matematica-dos-ciclos', 'frequencia-e-periodo')).toBeFalse();
    await harness.navigateByUrl('/experimentos/matematica-dos-ciclos/fase', LabLessonComponent);
    expect(harness.routeNativeElement?.querySelector('.feedback')?.textContent?.trim()).toBe('');
    expect(harness.routeNativeElement?.querySelector('.extra-hint')).toBeNull();
    expect(harness.routeNativeElement?.querySelector<HTMLButtonElement>('.btn--primary')?.disabled).toBeTrue();
  });

  it('allows review of a completed pilot lesson even after an incorrect choice', async () => {
    const store = TestBed.inject(LabStore);
    store.markDone('matematica-dos-ciclos', 'frequencia-e-periodo');
    const harness = await RouterTestingHarness.create('/experimentos/matematica-dos-ciclos/frequencia-e-periodo');
    const el = harness.routeNativeElement!;
    const next = el.querySelector<HTMLButtonElement>('.btn--primary')!;
    expect(next.disabled).toBeFalse();
    el.querySelector<HTMLButtonElement>('.option')!.click();
    harness.detectChanges();
    expect(el.querySelector('.feedback')?.textContent).toContain('Ainda não');
    expect(next.disabled).toBeFalse();
    expect(store.isDone('matematica-dos-ciclos', 'frequencia-e-periodo')).toBeTrue();
  });

  it('completing a lesson records progress and moves to the next one', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(lessonUrl(0), LabLessonComponent);
    const el = harness.routeNativeElement as HTMLElement;

    el.querySelectorAll<HTMLButtonElement>('.option')[module.lessons[0].quiz.correct].click();
    harness.detectChanges();
    el.querySelector<HTMLButtonElement>('.btn--primary')!.click();
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(TestBed.inject(LabStore).isDone(module.id, module.lessons[0].id)).toBeTrue();
    expect(TestBed.inject(Router).url).toBe(lessonUrl(1));
  });

  it('syncs circle projections with the slider and resets it when entering a wave lesson', async () => {
    const harness = await RouterTestingHarness.create('/experimentos/matematica-dos-ciclos/medindo-rotacoes');
    const el = harness.routeNativeElement as HTMLElement;
    const slider = el.querySelector<HTMLInputElement>('app-lab-experiment input[type="range"]')!;
    expect(slider.max).toBe('720');
    expect(el.querySelector('.circle-plot')).toBeTruthy();
    slider.value = '90';
    slider.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(el.querySelector('.sine-text strong')?.textContent).toBe('1');
    expect(el.querySelector('.cosine-text strong')?.textContent).toBe('0');

    await harness.navigateByUrl('/experimentos/matematica-dos-ciclos/frequencia-e-periodo', LabLessonComponent);
    const waveEl = harness.routeNativeElement as HTMLElement;
    const waveSlider = waveEl.querySelector<HTMLInputElement>('app-lab-experiment input[type="range"]')!;
    expect(waveSlider.value).toBe('25');
    expect(waveEl.querySelector('.parameter-plot')).toBeTruthy();
    expect(waveEl.querySelector('.circle-plot')).toBeNull();
    waveSlider.value = '75';
    waveSlider.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(waveEl.querySelector('.readouts')?.textContent).toContain('2 Hz');
    expect(waveEl.querySelector('.readouts')?.textContent).toContain('0,5 s');
  });

  it('changes the logistic iteration and parameter views through the slider', async () => {
    const harness = await RouterTestingHarness.create('/experimentos/da-ordem-ao-caos/iteracao');
    const el = harness.routeNativeElement as HTMLElement;
    const slider = el.querySelector<HTMLInputElement>('app-lab-experiment input[type="range"]')!;
    expect(slider.max).toBe('60');
    expect(el.querySelector('.cob-plot')).toBeTruthy();
    slider.value = '0';
    slider.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(el.querySelector('.readouts')?.textContent).toContain('0,4645');

    await harness.navigateByUrl('/experimentos/da-ordem-ao-caos/sensibilidade', LabLessonComponent);
    const next = harness.routeNativeElement as HTMLElement;
    const parameter = next.querySelector<HTMLInputElement>('app-lab-experiment input[type="range"]')!;
    expect(parameter.value).toBe('390');
    expect(next.querySelector('.other-curve')).toBeTruthy();
    expect(next.querySelector('.readouts')?.textContent).toContain('15');
    parameter.value = '280';
    parameter.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(next.querySelector('.readouts')?.textContent).toContain('Não ocorreu');

    await harness.navigateByUrl('/experimentos/da-ordem-ao-caos/bifurcacoes', LabLessonComponent);
    expect(harness.routeNativeElement?.querySelector('.bifurcation-samples')?.getAttribute('d')).toBeTruthy();
  });

  it('renders all image lessons and updates the actual raster and metrics', async () => {
    const imageModule = BUNDLED_LAB_MODULES.find(m => m.id === 'realidade-em-bits')!;
    const harness = await RouterTestingHarness.create();
    for (const lesson of imageModule.lessons) {
      await harness.navigateByUrl('/experimentos/realidade-em-bits/' + lesson.id, LabLessonComponent);
      const el = harness.routeNativeElement as HTMLElement;
      const slider = el.querySelector<HTMLInputElement>('app-lab-experiment input[type="range"]')!;
      expect(slider.value).toBe(String(lesson.experiment.initial));
      const canvases = el.querySelectorAll<HTMLCanvasElement>('app-lab-image-visual canvas');
      expect(canvases.length).toBeGreaterThanOrEqual(2);
      const pixelData = () => canvases[1].getContext('2d')!.getImageData(0, 0, canvases[1].width, canvases[1].height).data;
      const before = pixelData();
      slider.value = slider.value === slider.min ? slider.max : slider.min;
      slider.dispatchEvent(new Event('input'));
      harness.detectChanges();
      await harness.fixture.whenStable();
      harness.detectChanges();
      expect(el.querySelector('.image-readouts')?.textContent).toBeTruthy();
      expect(pixelData()).not.toEqual(before);
      if (lesson.id === 'preco-da-simplificacao' || lesson.id === 'reconstruindo-a-realidade') {
        expect(canvases.length).toBe(3);
        slider.value = slider.max;
        slider.dispatchEvent(new Event('input'));
        harness.detectChanges();
        expect(el.querySelector('.image-readouts')?.textContent).toContain('Erro médio por canal (0–255)0');
      }
    }
  });

  it('renders all language lessons and responds to each slider', async () => {
    const languageModule = BUNDLED_LAB_MODULES.find(m => m.id === 'arquitetura-da-linguagem')!;
    const harness = await RouterTestingHarness.create();
    for (const lesson of languageModule.lessons) {
      await harness.navigateByUrl('/experimentos/arquitetura-da-linguagem/' + lesson.id, LabLessonComponent);
      const el = harness.routeNativeElement as HTMLElement;
      const slider = el.querySelector<HTMLInputElement>('app-lab-experiment input[type="range"]')!;
      expect(slider.value).toBe(String(lesson.experiment.initial));
      const visual = el.querySelector('app-lab-language-visual')!;
      expect(visual).toBeTruthy();
      const before = visual.textContent;
      slider.value = slider.value === slider.min ? slider.max : slider.min;
      slider.dispatchEvent(new Event('input'));
      harness.detectChanges();
      expect(visual.textContent).not.toBe(before);
      if (lesson.id === 'redundancia') {
        slider.value = slider.max;
        slider.dispatchEvent(new Event('input'));
        harness.detectChanges();
        expect(visual.querySelectorAll('.blank').length).toBeGreaterThan(0);
        visual.querySelector<HTMLButtonElement>('.action')!.click();
        harness.detectChanges();
        expect(visual.querySelectorAll('.blank').length).toBe(0);
      }
      if (lesson.id === 'cadeias-de-markov') {
        const sample = visual.querySelector('.generated')?.textContent;
        visual.querySelector<HTMLButtonElement>('.action')!.click();
        harness.detectChanges();
        expect(visual.querySelector('.generated')?.textContent).not.toBe(sample);
      }
    }
  });

  it('renders cellular lessons, updates paths and resets the slider between lessons', async () => {
    const cellular = BUNDLED_LAB_MODULES.find(m => m.id === 'quando-o-simples-se-torna-complexo')!;
    const harness = await RouterTestingHarness.create();
    for (const lesson of cellular.lessons) {
      await harness.navigateByUrl('/experimentos/' + cellular.id + '/' + lesson.id, LabLessonComponent);
      const el = harness.routeNativeElement as HTMLElement;
      const slider = el.querySelector<HTMLInputElement>('app-lab-experiment input[type="range"]')!;
      const visual = el.querySelector('app-lab-cellular-visual')!;
      expect(slider.value).toBe(String(lesson.experiment.initial));
      const before = visual.querySelector('.active')?.getAttribute('d');
      expect(before).toBeTruthy();
      slider.value = slider.max;
      slider.dispatchEvent(new Event('input'));
      harness.detectChanges();
      expect(visual.querySelector('.active')?.getAttribute('d')).not.toBe(before);
      if (lesson.experiment.type === 'cellular-rule') {
        el.querySelector<HTMLButtonElement>('button[aria-pressed="false"]')!.click();
        harness.detectChanges();
        expect(slider.value).toBe('0');
        expect(visual.querySelector('.rule-table')?.textContent).toContain('000');
      }
      if (lesson.experiment.type === 'cellular-sensitivity') {
        expect(Number(visual.querySelector('.difference-count')?.textContent)).toBeGreaterThan(1);
      }
    }
  });

  it('says so for an unknown module instead of rendering a blank page', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/experimentos/nao-existe/x', LabLessonComponent);

    expect(harness.routeNativeElement?.querySelector('.missing')).toBeTruthy();
  });
});
