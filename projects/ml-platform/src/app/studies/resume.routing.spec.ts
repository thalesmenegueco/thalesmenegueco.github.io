import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { CalculusComponent } from '../calculus/calculus.component';
import { CalculusPracticeComponent } from '../calculus-practice/calculus-practice.component';
import { CalculusProcessLabComponent } from '../calculus-process-lab/calculus-process-lab.component';
import { FundamentosTeoriaComponent } from '../lessons/fundamentos-teoria/fundamentos-teoria.component';
import { LabLessonComponent } from '../lab/lab-lesson.component';
import { MandarinReaderComponent } from '../languages/mandarin-reader.component';
import { COURSE_INDEX, LAB_INDEX, MANDARIN_INDEX } from '../progress/learning-index';
import { LearningSession } from '../progress/learning-session';

describe('resume activity from the home to its real destination', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });
  afterEach(() => localStorage.clear());

  async function homeResume(harness: RouterTestingHarness, title: string, point: string) {
    await harness.navigateByUrl('/');
    const element = harness.routeNativeElement!;
    expect(element.querySelector('#resume-activity')?.textContent).toContain(title);
    expect(element.querySelector('#resume-context')?.textContent).toContain(point);
    return element.querySelector<HTMLAnchorElement>('.resume a')!.getAttribute('href')!;
  }

  it('opens the saved theory step through the home CTA without granting completion', async () => {
    const harness = await RouterTestingHarness.create();
    const initial = await harness.navigateByUrl('/calculo/teoria', CalculusComponent);
    initial.next();
    const item = initial.currentLesson();
    const step = initial.currentStep();
    expect(step.id).toBe('compare-sides');
    const href = await homeResume(harness, item.title, 'Etapa 2 de 3 — ' + step.title);
    expect(href).toBe('/calculo/teoria');
    const resumed = await harness.navigateByUrl(href, CalculusComponent);
    expect(resumed.currentLesson().id).toBe(item.id);
    expect(resumed.currentStep().id).toBe(step.id);
    expect(resumed.completedIds()).toEqual([]);
  });

  it('opens the specific saved exercise and the specific saved process stage', async () => {
    const harness = await RouterTestingHarness.create();
    const practice = await harness.navigateByUrl('/calculo/aplicada', CalculusPracticeComponent);
    practice.selectProblem(3);
    const problem = practice.currentProblem();
    const practiceHref = await homeResume(harness, problem.title, 'Exercício 4 de 6');
    const restoredPractice = await harness.navigateByUrl(practiceHref, CalculusPracticeComponent);
    expect(restoredPractice.currentProblem().id).toBe(problem.id);
    expect(restoredPractice.completedIds()).toEqual([]);

    const process = await harness.navigateByUrl('/calculo/processo', CalculusProcessLabComponent);
    process.selectStage(4);
    const stage = process.currentStage();
    const processHref = await homeResume(harness, stage.title, 'Etapa 5 de 8');
    const restoredProcess = await harness.navigateByUrl(processHref, CalculusProcessLabComponent);
    expect(restoredProcess.currentStage().id).toBe(stage.id);
    expect(restoredProcess.completedIds()).toEqual([]);
  });

  it('opens the selected ML step without treating a skipped check as completion', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/fundamentos/teoria', FundamentosTeoriaComponent);
    const page = harness.routeNativeElement!;
    page.querySelectorAll<HTMLButtonElement>('.player .dot')[2].click();
    harness.detectChanges();
    expect(page.querySelector('.player-head .eyebrow')?.textContent).toContain('Passo 3 de 3');
    const item = COURSE_INDEX['fundamentos-teoria'][0];
    const href = await homeResume(harness, item.title, 'Passo 3 de 3 — ' + item.steps![2].title);
    await harness.navigateByUrl(href, FundamentosTeoriaComponent);
    expect(harness.routeNativeElement?.querySelector('.player-head .eyebrow')?.textContent).toContain('Passo 3 de 3');
    expect(TestBed.inject(LearningSession).completed('fundamentos-teoria')).toEqual([]);
    expect(TestBed.inject(LearningSession).position('fundamentos-teoria')?.checked).toEqual([]);
  });

  it('opens the last experiment lesson and keeps its valid trail query', async () => {
    const harness = await RouterTestingHarness.create();
    const module = LAB_INDEX.find(m => m.id === 'arquitetura-da-linguagem')!;
    const lesson = module.lessons[1];
    const url = '/experimentos/' + module.id + '/' + lesson.id + '?trilha=linguagem-e-informacao';
    await harness.navigateByUrl(url, LabLessonComponent);
    const href = await homeResume(harness, lesson.title, 'Lição 2 de ' + module.lessons.length);
    expect(href).toBe(url);
    const resumed = await harness.navigateByUrl(href, LabLessonComponent);
    expect(resumed.lesson()?.id).toBe(lesson.id);
    expect(harness.routeNativeElement?.querySelector('.back')?.getAttribute('href')).toBe('/experimentos?trilha=linguagem-e-informacao');
  });

  it('opens the exact Mandarin text and offers review when marked read', async () => {
    const harness = await RouterTestingHarness.create();
    const text = MANDARIN_INDEX[0];
    const reader = await harness.navigateByUrl('/linguas/mandarim/' + text.id, MandarinReaderComponent);
    reader.progress.toggleRead(text.id);
    const href = await homeResume(harness, text.title, 'HSK ' + text.level);
    expect(harness.routeNativeElement?.querySelector('#resume-title')?.textContent).toBe('Retomar revisão');
    const resumed = await harness.navigateByUrl(href, MandarinReaderComponent);
    expect(resumed.text()?.id).toBe(text.id);
    expect(resumed.progress.isRead(text.id)).toBeTrue();
  });
});
