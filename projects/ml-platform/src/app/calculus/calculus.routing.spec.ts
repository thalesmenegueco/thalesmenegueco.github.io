import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { PROGRESS_KEYS } from '@shared/progress';
import { routes } from '../app.routes';
import { CalculusComponent } from './calculus.component';
import { CalculusPracticeComponent } from '../calculus-practice/calculus-practice.component';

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
    options[1].click();
    component.next();
    expect(component.completedIds()).toEqual([]);
    options[0].click();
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
});
