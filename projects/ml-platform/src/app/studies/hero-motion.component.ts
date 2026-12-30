import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { HERO_CURVE_CYCLES, normalizedSlope, tangentDirection } from './curve-challenge';

/**
 * A subtle, interactive "two scripts, one curve" emblem for the studies hero.
 *
 * A point traces a sine curve while its tangent line slides along with it —
 * the derivative made visible. Riding that same curve is 学习 ("to study"), the
 * platform's other lab in the same frame: the character is a drawing and the
 * curve is a drawing, and the same method reads both. The word slides along the
 * wave like a sled, tilting with it. It loops slowly, pauses when scrolled out
 * of view, and starts still under `prefers-reduced-motion`. Clicking or
 * dragging along the curve (or using the keyboard) freezes the animation and
 * moves the point: its tangent becomes the visitor's first experiment.
 *
 * Palette values derive from `DEFAULT_PLOT_THEME` (`@shared/plotting`), with
 * the axis and tangent strokes given extra transparency for this decorative
 * use. `studies.component.scss` consumes the same identity via `plot-tokens`.
 */

const LOOP_SECONDS = 9;

/**
 * The sled's own period, deliberately not a multiple of `LOOP_SECONDS`: the
 * word overtakes the point and is overtaken by it, which reads as two objects
 * on the same curve rather than one machine.
 */
const SLED_SECONDS = 13;

/**
 * The hero word. Rendered with the same serif CJK stack the languages section
 * uses, so the platform's one decorative Chinese glyph and its 20 readings are
 * set in the same face. No webfont is loaded for it — these are system faces,
 * and `Noto Serif CJK SC` is listed because that, not `Noto Serif SC`, is the
 * family name the Linux `fonts-noto-cjk` package installs.
 */
const HERO_WORD = '学习';
const CJK_FONT =
  "'Noto Serif SC', 'Songti SC', 'SimSun', 'Source Han Serif SC', 'Noto Serif CJK SC', serif";

const PALETTE = {
  axis: 'rgba(151, 166, 161, 0.22)',
  curve: '#4fb3a6',
  tangent: 'rgba(255, 163, 0, 0.8)',
  point: '#ffa300',
  word: '#7cc9bd',
} as const;

@Component({
  selector: 'app-hero-motion',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="wrap" #wrap>
      <canvas
        #canvas
        tabindex="0"
        role="slider"
        aria-label="Posição do ponto na curva"
        aria-describedby="hero-motion-hint"
        aria-valuemin="0"
        aria-valuemax="100"
        [attr.aria-valuenow]="positionPercent"
        [attr.aria-valuetext]="positionDescription"
        (focus)="pause()"
        (keydown)="onKeyDown($event)"
        (pointerdown)="onPointerDown($event)"
        (pointermove)="onPointerMove($event)"
        (pointerup)="endDrag($event)"
        (pointercancel)="endDrag($event)"
        (lostpointercapture)="endDrag($event)"
      ></canvas>
    </div>
    <div class="controls">
      <div class="challenge">
        <p id="hero-motion-hint">
          <strong>Em que ponto a reta fica horizontal?</strong>
          Mova o ponto laranja ou use as setas com a curva em foco.
        </p>
        <p class="challenge-feedback" role="status" aria-live="polite" aria-atomic="true"
          [class.is-horizontal]="challengeFound">{{ challengeFeedback }}</p>
      </div>
      <button
        type="button"
        class="play-toggle"
        [attr.aria-label]="playing ? 'Pausar animação' : 'Retomar animação'"
        (click)="togglePlayback()"
      >
        <span aria-hidden="true" class="play-icon" [class.play-icon--paused]="!playing"></span>
        {{ playing ? 'Pausar' : 'Retomar' }}
      </button>
      <a class="challenge-link" routerLink="/calculo/teoria" [queryParams]="{ licao: 'secant-to-tangent' }">
        Descobrir o que é uma derivada <span aria-hidden="true">→</span>
      </a>
    </div>
  `,
  styleUrl: './hero-motion.component.scss',
})
export class HeroMotionComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('wrap', { static: true }) wrap!: ElementRef<HTMLDivElement>;

  private ctx: CanvasRenderingContext2D | null = null;
  private rafId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private visibilityObserver: IntersectionObserver | null = null;

  private motionPreference: MediaQueryList | null = null;
  private visible = false;
  private lastFrameAt = 0;
  private sledTime = 0;
  private pointPosition = 0;
  private dragPointer: number | null = null;
  private explored = false;
  playing = true;

  get positionPercent(): number {
    return Math.round(this.pointPosition * 100);
  }

  get positionDescription(): string {
    const position = `${this.positionPercent}% da curva`;
    if (this.playing) return position;
    const direction = tangentDirection(this.pointPosition);
    const label = direction === 'horizontal' ? 'reta quase horizontal' :
      direction === 'rising' ? 'reta ascendente' : 'reta descendente';
    return `${position}, ${label}`;
  }

  get challengeFound(): boolean {
    return this.explored && !this.playing && tangentDirection(this.pointPosition) === 'horizontal';
  }

  get challengeFeedback(): string {
    // Passing an extremum during automatic playback is not a discovery by the learner.
    if (!this.explored || this.playing) return '';
    switch (tangentDirection(this.pointPosition)) {
      case 'horizontal': return 'Aqui a inclinação está próxima de zero.';
      case 'rising': return 'A reta sobe da esquerda para a direita.';
      case 'falling': return 'A reta desce da esquerda para a direita.';
    }
  }

  ngOnInit(): void {
    if (typeof window === 'undefined') return;

    if (typeof window.matchMedia === 'function') {
      this.motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.motionPreference.addEventListener('change', this.onMotionPreferenceChange);
      if (this.motionPreference.matches) {
        this.playing = false;
        this.pointPosition = 0.5;
        this.sledTime = SLED_SECONDS / 6;
      }
    }
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;

    this.ctx = this.canvas.nativeElement.getContext('2d');

    this.resizeObserver = new ResizeObserver(() => this.redraw());
    this.resizeObserver.observe(this.wrap.nativeElement);

    this.visibilityObserver = new IntersectionObserver((entries) => {
      this.visible = entries[0]?.isIntersecting ?? false;
      this.syncLoop();
    });
    this.visibilityObserver.observe(this.canvas.nativeElement);
    document.addEventListener('visibilitychange', this.onDocumentVisibilityChange);

    this.redraw();
    this.syncLoop();
  }

  ngOnDestroy(): void {
    this.stopLoop();
    this.resizeObserver?.disconnect();
    this.visibilityObserver?.disconnect();
    this.motionPreference?.removeEventListener('change', this.onMotionPreferenceChange);
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onDocumentVisibilityChange);
    }
  }

  pause(): void {
    if (this.playing) {
      this.playing = false;
      this.syncLoop();
    }
  }

  togglePlayback(): void {
    this.playing = !this.playing;
    if (this.playing) this.explored = false;
    this.syncLoop();
  }

  onPointerDown(event: PointerEvent): void {
    if (!event.isPrimary || event.button !== 0 || this.dragPointer !== null) {
      return;
    }
    this.dragPointer = event.pointerId;
    this.canvas.nativeElement.setPointerCapture(event.pointerId);
    this.moveToPointer(event);
  }

  onPointerMove(event: PointerEvent): void {
    if (event.pointerId === this.dragPointer) {
      this.moveToPointer(event);
    }
  }

  endDrag(event: PointerEvent): void {
    if (event.pointerId === this.dragPointer) {
      this.dragPointer = null;
    }
  }

  onKeyDown(event: KeyboardEvent): void {
    let next = this.pointPosition;
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        next -= 0.02;
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        next += 0.02;
        break;
      case 'PageDown':
        next -= 0.1;
        break;
      case 'PageUp':
        next += 0.1;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    this.movePoint(next);
  }

  private readonly onMotionPreferenceChange = (event: MediaQueryListEvent): void => {
    if (event.matches) this.pause();
  };

  private readonly onDocumentVisibilityChange = (): void => this.syncLoop();

  private moveToPointer(event: PointerEvent): void {
    const rect = this.canvas.nativeElement.getBoundingClientRect();
    if (rect.width > 0) this.movePoint((event.clientX - rect.left) / rect.width);
  }

  private movePoint(position: number): void {
    this.pause();
    this.pointPosition = Math.max(0, Math.min(1, position));
    this.explored = true;
    this.redraw();
  }

  private redraw(): void {
    const canvas = this.canvas.nativeElement;
    const wrap = this.wrap.nativeElement;
    const rect = wrap.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.floor(rect.width * ratio));
    const height = Math.max(1, Math.floor(rect.height * ratio));

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    if (!this.ctx || rect.width <= 0 || rect.height <= 0) {
      return;
    }

    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.drawFrame(rect.width, rect.height);
  }

  private syncLoop(): void {
    if (this.visible && this.playing && !document.hidden) {
      if (this.rafId === null) {
        this.lastFrameAt = performance.now();
        this.rafId = requestAnimationFrame(this.tick);
      }
      return;
    }

    this.stopLoop();
    this.redraw();
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private readonly tick = (now: number): void => {
    this.rafId = null;
    const elapsed = Math.max(0, (now - this.lastFrameAt) / 1000);
    this.lastFrameAt = now;
    this.sledTime += elapsed;
    this.pointPosition = (this.pointPosition + elapsed / LOOP_SECONDS) % 1;
    this.redraw();

    if (this.visible && this.playing && !document.hidden) {
      this.rafId = requestAnimationFrame(this.tick);
    }
  };

  private drawFrame(width: number, height: number): void {
    const ctx = this.ctx;
    if (!ctx) {
      return;
    }

    ctx.clearRect(0, 0, width, height);

    // Envelope. The crests have to leave room for the word that rides them —
    // `centerY - amplitude` must exceed the glyph height — but no more than
    // that, or the bottom half of the band would be empty air.
    const centerY = height * 0.58;
    const amplitude = height * 0.22;
    const k = (2 * Math.PI * HERO_CURVE_CYCLES) / width;

    // Horizontal axis.
    ctx.strokeStyle = PALETTE.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();

    // The curve.
    ctx.strokeStyle = PALETTE.curve;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let x = 0; x <= width; x += 2) {
      const y = centerY - amplitude * Math.sin(k * x);
      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    // Point + tangent (the "movement").
    const xp = this.pointPosition * width;
    const yp = centerY - amplitude * Math.sin(k * xp);
    const slope = -amplitude * k * normalizedSlope(this.pointPosition);

    const half = Math.min(90, width * 0.12);
    const invLength = 1 / Math.hypot(1, slope);
    const dx = half * invLength;
    const dy = half * invLength * slope;

    ctx.strokeStyle = PALETTE.tangent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xp - dx, yp - dy);
    ctx.lineTo(xp + dx, yp + dy);
    ctx.stroke();

    ctx.fillStyle = PALETTE.point;
    ctx.beginPath();
    ctx.arc(xp, yp, 5, 0, Math.PI * 2);
    ctx.fill();

    // The word, drawn last so it sits on the stroke rather than under it.
    //
    // It rides the curve like a sled with two runners. A rigid word cannot
    // follow a curve that bends 30px across its own width — on a 320px canvas
    // the wave's radius is comparable to the word's length, so a tangent-aligned
    // label cuts straight through the line. Instead the word spans the chord
    // between its two ends, tilts with that chord, and is lifted by the curve's
    // bulge so both ends clear the surface at once.
    //
    // Its own slower period means it overtakes the point and is overtaken by
    // it; the fade at both edges hides the wrap from right to left, which would
    // otherwise read as a teleport.
    const wordSize = Math.round(Math.min(height * 0.28, width * 0.11));
    const sledU = (this.sledTime % SLED_SECONDS) / SLED_SECONDS;
    const sx = sledU * width;

    ctx.font = `${wordSize}px ${CJK_FONT}`;
    const halfLength = ctx.measureText(HERO_WORD).width / 2;
    const yAt = (x: number): number => centerY - amplitude * Math.sin(k * x);
    const x0 = Math.max(0, sx - halfLength);
    const x1 = Math.min(width, sx + halfLength);
    const span = Math.max(1, x1 - x0);
    const y0 = yAt(x0);
    const y1 = yAt(x1);

    const chordSlope = (y1 - y0) / span;
    const chordY = (y0 + y1) / 2;
    const bulge = Math.abs(yAt((x0 + x1) / 2) - chordY);
    const gap = wordSize * 0.03;
    const normal = Math.hypot(1, chordSlope);

    const tilt = Math.atan(chordSlope);
    const anchorX = (x0 + x1) / 2 + (chordSlope / normal) * (bulge + gap);
    const anchorY = chordY - (bulge + gap) / normal;

    const fade = Math.max(0, Math.min(1, Math.min(sledU, 1 - sledU) / 0.1));

    ctx.save();
    ctx.globalAlpha = 0.8 * fade;
    ctx.translate(anchorX, anchorY);
    ctx.rotate(tilt);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = PALETTE.word;
    ctx.fillText(HERO_WORD, 0, 0);
    ctx.restore();
  }
}
