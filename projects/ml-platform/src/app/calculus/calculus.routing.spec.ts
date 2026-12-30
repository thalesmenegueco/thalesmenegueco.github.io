import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { PROGRESS_KEYS } from '@shared/progress';
import { routes } from '../app.routes';
import { CalculusComponent } from './calculus.component';
import { CalculusProcessLabComponent } from '../calculus-process-lab/calculus-process-lab.component';
import { CalculusPracticeComponent } from '../calculus-practice/calculus-practice.component';
import { LearningSession } from '../progress/learning-session';

describe('calculus precision in the learning flow', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });
  afterEach(() => localStorage.clear());

  it('allows open observation, requires a closer approach, then checks the formula', async () => {
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/calculo/teoria', CalculusComponent);
    const el = harness.routeNativeElement!;
    component.next();
    harness.detectChanges();
    expect(component.currentStep().title).toBe('Compare os dois lados');
    component.next();
    expect(component.currentStep().title).toBe('Compare os dois lados');
    const slider = el.querySelector<HTMLInputElement>('app-limit-explorer input[type="range"]')!;
    slider.value = '0.2';
    slider.dispatchEvent(new Event('input'));
    harness.detectChanges();
    component.next();
    harness.detectChanges();
    expect(component.currentStep().widget).toBe('formulaMatch');
    const options = el.querySelectorAll<HTMLButtonElement>('.formula-option');
    expect(el.querySelector('.formula-option input')).toBeNull();
    expect(el.querySelector('.lesson-card > .explanation')).toBeNull();
    component.next();
    harness.detectChanges();
    expect(el.querySelector('.feedback')?.textContent).toContain('Escolha uma fórmula');
    options[1].click();
    harness.detectChanges();
    expect(options[1].getAttribute('aria-pressed')).toBe('true');
    expect(el.querySelector('[role="status"] .feedback')?.textContent).toContain('tempo tende a 4');
    expect(el.querySelector('.lesson-card > .explanation')).toBeNull();
    el.querySelector<HTMLButtonElement>('.extra-hint')!.click();
    harness.detectChanges();
    expect(el.querySelector('[role="status"] .explanation')?.textContent).toContain('4 m');
    component.next();
    expect(component.completedIds()).toEqual([]);
    options[0].click();
    harness.detectChanges();
    expect(el.querySelector('.feedback')?.textContent).toContain('Correto!');
    expect(el.querySelector('.feedback')?.textContent).toContain('se aproxima de 4');
    expect(el.querySelector('.lesson-card > .explanation')).toBeTruthy();
    expect(el.querySelector('.extra-hint')).toBeNull();
    expect(component.completedIds()).toEqual([]);
    component.next();
    expect(component.completedIds()).toEqual(['what-is-a-limit']);
  });

  it('uses time for the first derivative step and the slope for the second', async () => {
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/calculo/teoria', CalculusComponent);
    component.selectLesson(component.lessons.findIndex(lesson => lesson.id === 'derivative-as-function'));
    harness.detectChanges();
    expect(component.widgetValue()).toBe(2);
    component.next();
    harness.detectChanges();
    expect(component.widgetValue()).toBe(4);
    const slider = harness.routeNativeElement!.querySelector<HTMLInputElement>('app-derivative-function-explorer input')!;
    slider.value = '0';
    slider.dispatchEvent(new Event('input'));
    component.next();
    expect(component.currentStep().validation.type).toBe('positiveDerivative');
    slider.value = '1';
    slider.dispatchEvent(new Event('input'));
    expect(component.widgetValue()).toBe(2);
    component.next();
    expect(component.currentStep().widget).toBe('formulaMatch');
  });

  it('rejects the old capacitor answer and accepts 0.9197 through the numeric input', async () => {
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/calculo/aplicada', CalculusPracticeComponent);
    const input = harness.routeNativeElement!.querySelector<HTMLInputElement>('#answerInput')!;
    await harness.fixture.whenStable();
    input.value = '1.8394';
    input.dispatchEvent(new Event('input'));
    component.checkAnswer();
    expect(component.feedback()?.kind).toBe('error');
    expect(component.showHint()).toBeTrue();
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[role="status"] .hint')?.textContent).toContain('fator -0.5');
    expect(component.completedIds()).toEqual([]);
    input.value = '0.9197';
    input.dispatchEvent(new Event('input'));
    component.checkAnswer();
    expect(component.feedback()?.kind).toBe('success');
    expect(component.completedIds()).toEqual(['rc-circuit']);
    expect(JSON.parse(localStorage.getItem(PROGRESS_KEYS.calculusPractice)!)).toEqual(['rc-circuit']);
    input.value = '';
    input.dispatchEvent(new Event('input'));
    component.checkAnswer();
    expect(component.feedback()?.kind).toBe('error');
  });
  it('returns to the most recent theory step without counting a visit as completion', async () => {
    const harness = await RouterTestingHarness.create();
    const initial = await harness.navigateByUrl('/calculo/teoria', CalculusComponent);
    initial.next();
    expect(initial.currentStep().id).toBe('compare-sides');
    await harness.navigateByUrl('/');
    const resumed = await harness.navigateByUrl('/calculo/teoria', CalculusComponent);
    expect(resumed.currentStep().id).toBe('compare-sides');
    expect(resumed.completedIds()).toEqual([]);
    expect(resumed).not.toBe(initial);
  });

  it('opens the exact lesson from the home challenge, preserving checked steps and prior progress', async () => {
    const session = TestBed.inject(LearningSession);
    session.saveCompleted('calculo-teoria', ['what-is-a-limit']);
    session.visitCourse('calculo-teoria', 'secant-to-tangent', { stepId: 'decrease-h', checked: ['two-points'] });
    session.visitCourse('calculo-teoria', 'slope-of-curve');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/');
    const link = harness.routeNativeElement!.querySelector<HTMLAnchorElement>('.challenge-link')!;
    expect(link.getAttribute('href')).toBe('/calculo/teoria?licao=secant-to-tangent');
    expect(session.current('calculo-teoria')).toBe('slope-of-curve');

    const target = await harness.navigateByUrl(link.getAttribute('href')!, CalculusComponent);
    expect(target.currentLesson().id).toBe('secant-to-tangent');
    expect(target.currentStep().id).toBe('decrease-h');
    expect(target.completedIds()).toEqual(['what-is-a-limit']);
    expect(session.position('calculo-teoria', 'secant-to-tangent')?.checked).toEqual(['two-points']);
    expect(session.position('calculo-teoria', 'slope-of-curve')).toBeTruthy();

    await harness.navigateByUrl('/');
    const resume = harness.routeNativeElement!.querySelector<HTMLAnchorElement>('.resume a')!;
    expect(resume.getAttribute('href')).toBe('/calculo/teoria');
    const resumed = await harness.navigateByUrl(resume.getAttribute('href')!, CalculusComponent);
    expect(resumed.currentLesson().id).toBe('secant-to-tangent');
    expect(resumed.currentStep().id).toBe('decrease-h');
  });

  it('opens a first visit to the related lesson without prerequisites or inferred completion', async () => {
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/calculo/teoria?licao=secant-to-tangent', CalculusComponent);
    expect(component.currentLesson().title).toBe('Da secante à tangente');
    expect(component.currentStep().id).toBe('two-points');
    expect(component.completedIds()).toEqual([]);
    expect(TestBed.inject(LearningSession).position('calculo-teoria')?.checked).toEqual([]);
  });

  it('honors valid lesson queries on reused hosts and ignores absent or unknown ones', async () => {
    const harness = await RouterTestingHarness.create();
    const first = await harness.navigateByUrl('/calculo/teoria?licao=removed', CalculusComponent);
    expect(first.currentLesson().id).toBe('what-is-a-limit');
    const reused = await harness.navigateByUrl('/calculo/teoria?licao=secant-to-tangent', CalculusComponent);
    expect(reused).toBe(first);
    expect(reused.currentLesson().id).toBe('secant-to-tangent');
    await harness.navigateByUrl('/calculo/teoria?licao=removed', CalculusComponent);
    expect(reused.currentLesson().id).toBe('secant-to-tangent');
    await harness.navigateByUrl('/curso/calculo/teoria/calculo-teoria?licao=derivative-as-function', CalculusComponent);
    const alias = await harness.navigateByUrl('/curso/calculo/teoria/calculo-teoria?licao=derivative-as-function&other=1', CalculusComponent);
    expect(alias.currentLesson().id).toBe('derivative-as-function');
    alias.selectLesson(0);
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/curso/calculo/teoria/calculo-teoria?other=1');
    expect(alias.currentLesson().id).toBe('what-is-a-limit');
    await harness.navigateByUrl('/');
    const restored = await harness.navigateByUrl('/calculo/teoria?licao=removed', CalculusComponent);
    expect(restored.currentLesson().id).toBe('what-is-a-limit');
  });

  it('restores exercise and process independently', async () => {
    const harness = await RouterTestingHarness.create();
    const practice = await harness.navigateByUrl('/calculo/aplicada', CalculusPracticeComponent);
    practice.selectProblem(3);
    const process = await harness.navigateByUrl('/calculo/processo', CalculusProcessLabComponent);
    process.selectStage(4);
    const restoredPractice = await harness.navigateByUrl('/calculo/aplicada', CalculusPracticeComponent);
    expect(restoredPractice.currentProblem().id).toBe(practice.problems[3].id);
    expect(restoredPractice.completedIds()).toEqual([]);
    const restoredProcess = await harness.navigateByUrl('/calculo/processo', CalculusProcessLabComponent);
    expect(restoredProcess.currentStage().id).toBe(process.process.stages[4].id);
    expect(restoredProcess.completedIds()).toEqual([]);
  });
});
