import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { unitCircle, waveParameters, waveValue } from './lab-math';
import type { LabWaveParameter } from './lab.types';

const circleX = (cos: number) => 90 + 65 * cos;
const circleY = (sin: number) => 90 - 65 * sin;
const angleX = (degrees: number) => 32 + degrees / 720 * 316;
const angleY = (v: number) => 77 - v * 53;
const timeX = (seconds: number) => 32 + seconds / 4 * 316;
const waveY = (v: number) => 87 - v * 26;

@Component({
  selector: 'app-lab-cycle-visual',
  templateUrl: './lab-cycle-visual.component.html',
  styleUrl: './lab-cycle-visual.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabCycleVisualComponent {
  readonly mode = input.required<'unit-circle' | 'wave'>();
  readonly position = input.required<number>();
  readonly parameter = input<LabWaveParameter>('amplitude');

  readonly format = (value: number) =>
    (Math.abs(value) < 0.0005 ? 0 : value).toLocaleString('pt-BR', { maximumFractionDigits: 3 });

  readonly circle = computed(() => {
    const degrees = this.position();
    const { radians, sin, cos } = unitCircle(degrees);
    const remainder = degrees % 360 || (degrees > 0 ? 360 : 0);
    const arc = Array.from({ length: Math.ceil(remainder / 4) + 1 }, (_, i) => {
      const p = unitCircle(Math.min(i * 4, remainder));
      return `${90 + 18 * p.cos},${90 - 18 * p.sin}`;
    }).join(' ');
    return { radians, sin, cos, turns: degrees / 360, x: circleX(cos), y: circleY(sin), arc,
      markerX: angleX(degrees), sinY: angleY(sin), cosY: angleY(cos) };
  });

  readonly angleTicks = [0, 180, 360, 540, 720].map(degrees => ({
    degrees, x: angleX(degrees),
  }));
  readonly circleCurves = (() => {
    const points = Array.from({ length: 361 }, (_, i) => {
      const degrees = i * 2;
      return { x: angleX(degrees), ...unitCircle(degrees) };
    });
    return {
      sine: points.map(p => `${p.x},${angleY(p.sin)}`).join(' '),
      cosine: points.map(p => `${p.x},${angleY(p.cos)}`).join(' '),
    };
  })();

  readonly wave = computed(() => waveParameters(this.position(), this.parameter()));
  readonly waveAtZero = computed(() => waveValue(0, this.wave()));
  readonly timeTicks = [0, 1, 2, 3, 4].map(time => ({ time, x: timeX(time) }));
  readonly valueTicks = [-2, -1, 0, 1, 2].map(value => ({ value, y: waveY(value) }));
  private readonly referenceWave = waveParameters(25, 'amplitude');
  readonly referenceCurve = this.waveCurve(this.referenceWave);
  readonly selectedCurve = computed(() => this.waveCurve(this.wave()));

  private waveCurve(wave: ReturnType<typeof waveParameters>): string {
    return Array.from({ length: 401 }, (_, i) => {
      const t = i / 100;
      return `${timeX(t)},${waveY(waveValue(t, wave))}`;
    }).join(' ');
  }
}
