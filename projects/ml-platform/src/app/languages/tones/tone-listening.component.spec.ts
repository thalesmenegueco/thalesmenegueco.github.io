import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToneListeningComponent } from './tone-listening.component';
import { answerFor } from './tone-listening';

describe('ToneListeningComponent', () => {
  let fixture: ComponentFixture<ToneListeningComponent>;
  let component: ToneListeningComponent;
  let player: HTMLAudioElement;
  let play: jasmine.Spy;
  let pause: jasmine.Spy;
  let ended: jasmine.Spy;

  beforeEach(() => {
    fixture = TestBed.createComponent(ToneListeningComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    player = fixture.nativeElement.querySelector('audio');
    play = spyOn(player, 'play').and.resolveTo();
    pause = spyOn(player, 'pause');
    spyOn(player, 'load');
    ended = spyOnProperty(player, 'ended', 'get').and.returnValue(false);
  });

  function start() {
    component.start();
    fixture.detectChanges();
    return component.round()!;
  }

  async function listen() {
    await component.play(component.round()!);
    ended.and.returnValue(true);
    player.dispatchEvent(new Event('ended'));
    ended.and.returnValue(false);
    fixture.detectChanges();
  }

  it('does not load or reveal the example text, pinyin, gloss, or correct-answer label before choosing', async () => {
    expect(player.getAttribute('src')).toBeNull();
    const example = start();
    const root = fixture.nativeElement as HTMLElement;
    function expectHiddenAnswer() {
      expect(root.textContent).not.toContain(example.text);
      expect(root.textContent).not.toContain(example.pinyin);
      expect(root.textContent).not.toContain(example.meaning);
      expect(root.querySelector('.feedback')).toBeNull();
      expect(Array.from(root.querySelectorAll('[aria-label]')).map(el => el.getAttribute('aria-label')).join(' '))
        .not.toContain(example.pinyin);
    }
    expectHiddenAnswer();
    expect(root.querySelector('fieldset')?.disabled).toBeTrue();
    await listen();
    expectHiddenAnswer();
    expect(root.querySelector('fieldset')?.disabled).toBeFalse();
    component.choose(answerFor(example));
    fixture.detectChanges();
    expect(root.querySelector('.feedback')?.textContent).toContain(example.pinyin);
    expect(root.querySelector('.feedback')?.textContent).toContain(example.meaning);
  });

  it('emphasizes the target second syllable only in contextual questions, before and after the answer', async () => {
    start();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('.question .target-syllable')).toBeNull();
    component.position.set(component.rounds().findIndex(e => e.syllables.length === 2));
    fixture.detectChanges();
    expect(root.querySelector('.question .target-syllable')?.textContent).toBe('segunda');
    await listen();
    component.choose(answerFor(component.round()!));
    fixture.detectChanges();
    expect(root.querySelector('.question .target-syllable')?.textContent).toBe('segunda');
  });

  it('replays the same round without changing score and accepts only the first answer', async () => {
    const example = start();
    await listen();
    await listen();
    expect(play).toHaveBeenCalledTimes(2);
    expect(component.position()).toBe(0);
    expect(component.correct()).toBe(0);
    component.choose(example.alternative);
    component.choose(answerFor(example));
    expect(component.state().answer).toBe(example.alternative);
    expect(component.correct()).toBe(0);
    component.next();
    expect(component.position()).toBe(1);
    expect(component.state().heard).toBeFalse();
    expect(component.state().answer).toBeNull();
  });

  it('does not unlock the answer on an interrupted playback or rejected audio promise', async () => {
    const example = start();
    await component.play(example);
    component.stop();
    ended.and.returnValue(true);
    player.dispatchEvent(new Event('ended'));
    expect(component.state().heard).toBeFalse();
    expect(pause).toHaveBeenCalled();
    play.and.rejectWith(new Error('audio unavailable'));
    await component.play(example);
    fixture.detectChanges();
    expect(component.audioError()).toBeTrue();
    expect(fixture.nativeElement.querySelector('fieldset').disabled).toBeTrue();
    component.showReview();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.tone-card').length).toBe(5);
  });

  it('counts the first correct choices, completes the sequence and resets on a new round', async () => {
    start();
    const count = component.rounds().length;
    for (let i = 0; i < count; i++) {
      await listen();
      component.choose(answerFor(component.round()!));
      component.next();
      fixture.detectChanges();
    }
    expect(component.view()).toBe('complete');
    expect(component.correct()).toBe(count);
    component.start();
    expect(component.correct()).toBe(0);
    expect(component.position()).toBe(0);
  });
});
