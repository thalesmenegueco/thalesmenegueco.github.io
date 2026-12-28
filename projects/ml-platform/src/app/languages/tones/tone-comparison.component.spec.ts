import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PitchAnalysis } from './pitch';
import { COMPARISON_ANALYZER, ToneComparisonComponent } from './tone-comparison.component';
import { comparisonContext } from './tone-comparison';
import { CaptureState, VoiceAttempt, VoiceRecorder } from './voice-recorder';

const analysis: PitchAnalysis = {
  duration: .5,
  frames: Array.from({ length: 21 }, (_, i) => ({ time: .025 + i * .02, hz: 160 + 4 * i, confidence: .95 })),
};

describe('ToneComparisonComponent', () => {
  let fixture: ComponentFixture<ToneComparisonComponent>;
  let component: ToneComparisonComponent;
  let attempts: ReturnType<typeof signal<readonly VoiceAttempt[]>>;
  let captureState: ReturnType<typeof signal<CaptureState>>;
  let start: jasmine.Spy;
  let discard: jasmine.Spy;
  let reference: jasmine.Spy;
  let analyzeAttempt: jasmine.Spy;

  beforeEach(() => {
    attempts = signal<readonly VoiceAttempt[]>([]);
    captureState = signal<CaptureState>('idle');
    start = jasmine.createSpy('start').and.resolveTo();
    discard = jasmine.createSpy('discard').and.callFake((id: number) => attempts.update(items => items.filter(item => item.id !== id)));
    reference = jasmine.createSpy('reference').and.resolveTo(analysis);
    analyzeAttempt = jasmine.createSpy('attempt').and.resolveTo(analysis);
    TestBed.configureTestingModule({ providers: [
      { provide: VoiceRecorder, useValue: { attempts, state: captureState, seconds: signal(0),
        error: signal(''), start, stop: jasmine.createSpy('stop'), discard } },
      { provide: COMPARISON_ANALYZER, useValue: { reference, attempt: analyzeAttempt } },
    ] });
    fixture = TestBed.createComponent(ToneComparisonComponent);
    component = fixture.componentInstance;
  });

  const makeAttempt = (id: number, context: string): VoiceAttempt => ({
    id, context, blob: new Blob(['audio']), url: 'blob:attempt-' + id, duration: .5,
  });

  async function render(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('shows the reference and requests the microphone only from the capture action', async () => {
    await render();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('#comparison-example option').length).toBe(8);
    expect(root.querySelector('.preview')?.textContent).toContain('sintético');
    expect(root.querySelector('.development')?.textContent).toContain('Em desenvolvimento (beta)');
    expect(root.querySelector('.reference-line')).not.toBeNull();
    expect(root.querySelector('.attempt-line')).toBeNull();
    expect(root.querySelector('.focus-timeline')).toBeNull();
    expect(start).not.toHaveBeenCalled();
    component.captureAction();
    expect(start).toHaveBeenCalledOnceWith(comparisonContext(component.example()!));
  });

  it('does not compare recordings from exploration or a different versioned example', async () => {
    await render();
    const context = comparisonContext(component.example()!);
    const own = makeAttempt(2, context);
    attempts.set([makeAttempt(1, 'explore'), own]);
    await render();
    expect(component.attempts()).toEqual([own]);
    expect(analyzeAttempt).toHaveBeenCalledWith(own.blob, jasmine.anything());
    expect(fixture.nativeElement.querySelector('.attempt-line')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.focus-window')?.textContent).toContain('Trecho comparado');
    expect(fixture.nativeElement.querySelector('.focus-range')).not.toBeNull();
    component.selectExample(component.examples[1].id);
    await render();
    expect(component.selected()).toBeUndefined();
    expect(fixture.nativeElement.querySelector('.attempt-line')).toBeNull();
    expect(fixture.nativeElement.querySelector('.focus-timeline')).toBeNull();
  });

  it('selects, analyzes and discards the matching take; keeps an adjustment for another recording', async () => {
    await render();
    const context = comparisonContext(component.example()!);
    const first = makeAttempt(1, context), second = makeAttempt(2, context);
    attempts.set([first, second]);
    await render();
    expect(component.selected()).toBe(second);
    component.adjustment.set(component.adjustments[0]);
    component.selectAttempt(first.id);
    await render();
    expect(component.selected()).toBe(first);
    expect(analyzeAttempt).toHaveBeenCalledWith(first.blob, jasmine.anything());
    component.discard(first.id);
    await render();
    expect(discard).toHaveBeenCalledWith(first.id);
    expect(component.selected()).toBe(second);
    expect(component.adjustment()).toBe(component.adjustments[0]);
    component.selectExample(component.examples[1].id);
    expect(component.adjustment()).toBe('');
  });

  it('cancels a reference analysis on target change and ignores its late result', async () => {
    let finish!: (value: PitchAnalysis) => void;
    reference.and.returnValues(new Promise<PitchAnalysis>(resolve => { finish = resolve; }), Promise.resolve(analysis));
    fixture.detectChanges();
    const previousSignal = reference.calls.mostRecent().args[1] as AbortSignal;
    component.selectExample(component.examples[1].id);
    fixture.detectChanges();
    expect(previousSignal.aborted).toBeTrue();
    finish({ duration: 1, frames: [] });
    await render();
    expect(component.chart()?.referencePaths.length).toBeGreaterThan(0);
    const signal = reference.calls.mostRecent().args[1] as AbortSignal;
    fixture.destroy();
    expect(signal.aborted).toBeTrue();
  });

  it('pauses other playback and prevents target changes during active recording', async () => {
    await render();
    const id = component.exampleId();
    attempts.set([makeAttempt(1, comparisonContext(component.example()!))]);
    await render();
    const players = fixture.nativeElement.querySelectorAll('audio') as NodeListOf<HTMLAudioElement>;
    const referencePause = spyOn(players[0], 'pause');
    const attemptPause = spyOn(players[1], 'pause');
    players[1].dispatchEvent(new Event('play'));
    expect(referencePause).toHaveBeenCalled();
    expect(attemptPause).not.toHaveBeenCalled();
    captureState.set('recording');
    component.selectExample(component.examples[1].id);
    expect(component.exampleId()).toBe(id);
    players[1].dispatchEvent(new Event('play'));
    expect(attemptPause).toHaveBeenCalled();
  });
});
