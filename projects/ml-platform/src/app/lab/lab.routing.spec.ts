import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { BUNDLED_LAB_MODULES } from './lab-catalog';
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

  it('says so for an unknown module instead of rendering a blank page', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/experimentos/nao-existe/x', LabLessonComponent);

    expect(harness.routeNativeElement?.querySelector('.missing')).toBeTruthy();
  });
});
