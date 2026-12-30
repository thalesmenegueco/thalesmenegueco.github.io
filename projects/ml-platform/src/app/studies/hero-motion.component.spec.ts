import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HeroMotionComponent } from './hero-motion.component';

describe('HeroMotionComponent', () => {
  let fixture: ComponentFixture<HeroMotionComponent>;
  let canvas: HTMLCanvasElement;
  let button: HTMLButtonElement;
  let preference: { matches: boolean };

  beforeEach(async () => {
    preference = Object.assign({ matches: false }, {
      addEventListener: jasmine.createSpy('addEventListener'),
      removeEventListener: jasmine.createSpy('removeEventListener'),
    });
    spyOn(window, 'matchMedia').and.returnValue(preference as unknown as MediaQueryList);
    await TestBed.configureTestingModule({
      imports: [HeroMotionComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  function render(reducedMotion = false): void {
    preference.matches = reducedMotion;
    fixture = TestBed.createComponent(HeroMotionComponent);
    fixture.detectChanges();
    canvas = fixture.nativeElement.querySelector('canvas');
    button = fixture.nativeElement.querySelector('button');
    spyOn(canvas, 'getBoundingClientRect').and.returnValue(new DOMRect(100, 0, 200, 150));
    spyOn(canvas, 'setPointerCapture');
  }

  function position(): string | null {
    return canvas.getAttribute('aria-valuenow');
  }

  function pointer(type: string, x: number, pointerId = 1): void {
    canvas.dispatchEvent(new PointerEvent(type, {
      clientX: x,
      pointerId,
      isPrimary: true,
      pointerType: 'touch',
      button: 0,
      bubbles: true,
    }));
    fixture.detectChanges();
  }

  function key(key: string): void {
    canvas.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    fixture.detectChanges();
  }

  function feedback(): HTMLElement {
    return fixture.nativeElement.querySelector('.challenge-feedback');
  }

  it('starts playing by default and offers an accessible pause control', () => {
    render();
    expect(canvas.getAttribute('role')).toBe('slider');
    expect(canvas.tabIndex).toBe(0);
    expect(button.getAttribute('aria-label')).toBe('Pausar animação');
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-label')).toBe('Retomar animação');
  });

  it('pauses on touch, places the point horizontally and clamps a drag to the curve', () => {
    render();
    pointer('pointerdown', 150);
    expect(position()).toBe('25');
    expect(canvas.setPointerCapture).toHaveBeenCalledWith(1);
    expect(button.getAttribute('aria-label')).toBe('Retomar animação');
    pointer('pointermove', 400);
    expect(position()).toBe('100');
    pointer('pointermove', 120, 2);
    expect(position()).toBe('100');
    pointer('pointermove', 20);
    expect(position()).toBe('0');
    pointer('pointerup', 20);
    pointer('pointermove', 200);
    expect(position()).toBe('0');
  });

  it('supports keyboard control and resumes from the selected position', () => {
    render();
    canvas.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect(button.getAttribute('aria-label')).toBe('Retomar animação');
    key('Home');
    key('ArrowRight');
    expect(position()).toBe('2');
    key('PageUp');
    expect(position()).toBe('12');
    key('End');
    key('ArrowLeft');
    expect(position()).toBe('98');
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-label')).toBe('Pausar animação');
    expect(position()).toBe('98');
  });

  it('starts still under reduced motion but allows manual exploration and explicit playback', () => {
    render(true);
    expect(position()).toBe('50');
    expect(button.getAttribute('aria-label')).toBe('Retomar animação');
    pointer('pointerdown', 250);
    pointer('pointercancel', 250);
    expect(position()).toBe('75');
    pointer('pointermove', 120);
    expect(position()).toBe('75');
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-label')).toBe('Pausar animação');
  });

  it('offers an optional question and a direct lesson link before any discovery', () => {
    render();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('#hero-motion-hint')?.textContent).toContain('Em que ponto a reta fica horizontal?');
    expect(feedback().textContent?.trim()).toBe('');
    expect(feedback().getAttribute('role')).toBe('status');
    const link = element.querySelector<HTMLAnchorElement>('.challenge-link')!;
    expect(link.getAttribute('href')).toBe('/calculo/teoria?licao=secant-to-tangent');
    expect(link.textContent).toContain('Descobrir o que é uma derivada');
    expect(link.tabIndex).toBe(0);
    expect(canvas.getAttribute('aria-describedby')).toBe('hero-motion-hint');
  });

  it('recognizes all three horizontal regions on a drag and clears success away from them', () => {
    render();
    pointer('pointerdown', 100);
    expect(feedback().textContent).toContain('A reta sobe');
    for (const x of [133, 200, 267]) {
      pointer('pointermove', x);
      expect(feedback().textContent).toContain('Aqui a inclinação está próxima de zero.');
      expect(feedback().classList.contains('is-horizontal')).toBeTrue();
      expect(canvas.getAttribute('aria-valuetext')).toContain('reta quase horizontal');
    }
    pointer('pointermove', 280);
    expect(feedback().textContent).toContain('A reta desce');
    expect(feedback().classList.contains('is-horizontal')).toBeFalse();
    expect(canvas.getAttribute('aria-valuetext')).toContain('reta descendente');
    pointer('pointerup', 280);
    button.click();
    fixture.detectChanges();
    expect(feedback().textContent?.trim()).toBe('');
  });

  it('does not award a discovery just by starting or pausing on an extremum, including reduced motion', () => {
    render(true);
    expect(position()).toBe('50');
    expect(feedback().textContent?.trim()).toBe('');
    canvas.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect(feedback().textContent?.trim()).toBe('');
    expect(canvas.getAttribute('aria-valuetext')).toContain('reta quase horizontal');
    key('ArrowRight');
    expect(feedback().textContent).toContain('A reta sobe');
    key('ArrowLeft');
    expect(feedback().classList.contains('is-horizontal')).toBeTrue();
    button.click();
    fixture.detectChanges();
    expect(feedback().textContent?.trim()).toBe('');
    button.click();
    fixture.detectChanges();
    expect(feedback().textContent?.trim()).toBe('');
    key('Home');
    for (let i = 0; i < 8; i++) key('ArrowRight');
    expect(position()).toBe('16');
    expect(feedback().classList.contains('is-horizontal')).toBeTrue();
    key('ArrowRight');
    expect(feedback().classList.contains('is-horizontal')).toBeFalse();
  });

  it('stops offscreen or in a hidden tab, resumes without a jump and respects manual pause', () => {
    let observeVisibility!: IntersectionObserverCallback;
    const observer = {
      observe: jasmine.createSpy('observe'),
      disconnect: jasmine.createSpy('disconnect'),
    } as unknown as IntersectionObserver;
    spyOn(window, 'IntersectionObserver').and.callFake(callback => {
      observeVisibility = callback;
      return observer;
    });
    const request = spyOn(window, 'requestAnimationFrame').and.returnValue(42);
    const cancel = spyOn(window, 'cancelAnimationFrame');
    const hidden = spyOnProperty(document, 'hidden', 'get').and.returnValue(false);
    render();
    const intersection = (visible: boolean) =>
      observeVisibility([{ isIntersecting: visible } as IntersectionObserverEntry], observer);

    expect(request).not.toHaveBeenCalled();
    intersection(true);
    expect(request).toHaveBeenCalledTimes(1);
    hidden.and.returnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(cancel).toHaveBeenCalledWith(42);
    hidden.and.returnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(request).toHaveBeenCalledTimes(2);
    fixture.detectChanges();
    expect(position()).toBe('0'); // no advance from time spent in background

    intersection(false);
    expect(cancel).toHaveBeenCalledTimes(2);
    intersection(true);
    expect(request).toHaveBeenCalledTimes(3);
    button.click();
    expect(cancel).toHaveBeenCalledTimes(3);
    intersection(false);
    intersection(true);
    expect(request).toHaveBeenCalledTimes(3);
    fixture.destroy();
    expect(observer.disconnect).toHaveBeenCalled();
  });
});
