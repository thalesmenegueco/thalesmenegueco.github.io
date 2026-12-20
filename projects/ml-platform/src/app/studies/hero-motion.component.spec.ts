import { ComponentFixture, TestBed } from '@angular/core/testing';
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
});
