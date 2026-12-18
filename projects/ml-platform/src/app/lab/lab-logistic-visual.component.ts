import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  LOGISTIC_BURN_IN,
  LOGISTIC_ITERATION_R,
  LOGISTIC_NEAR_SEED,
  LOGISTIC_SEED,
  LOGISTIC_STEPS,
  LOGISTIC_TAIL_SIZE,
  logisticOrbit,
  logisticParameter,
  logisticSeparation,
  logisticStep,
  logisticTail,
} from './lab-math';
import type { LabLogisticView } from './lab.types';

const plotX = (fraction: number) => 34 + 322 * fraction;
const plotY = (value: number) => 170 - 144 * value;
const cobX = (value: number) => 34 + 232 * value;
const cobY = (value: number) => 244 - 232 * value;
const pathPoints = (values: readonly number[]) =>
  values.map((x, n) => `${plotX(n / (values.length - 1))},${plotY(x)}`).join(' ');

/** A sampled bifurcation diagram; constructed lazily and reused across lessons. */
let cachedBifurcation: string | undefined;
function bifurcationPath(): string {
  if (cachedBifurcation !== undefined) return cachedBifurcation;
  const points: string[] = [];
  for (let i = 0; i <= 600; i++) {
    const r = 1 + i / 200;
    const x = plotX((r - 1) / 3).toFixed(2);
    const ys = new Set(logisticTail(r).map(value => plotY(value).toFixed(1)));
    for (const y of ys) points.push(`M${x} ${y}h0.35`);
  }
  return cachedBifurcation = points.join('');
}

@Component({
  selector: 'app-lab-logistic-visual',
  templateUrl: './lab-logistic-visual.component.html',
  styleUrl: './lab-logistic-visual.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabLogisticVisualComponent {
  readonly mode = input.required<LabLogisticView | 'iteration'>();
  readonly position = input.required<number>();

  readonly seed = LOGISTIC_SEED;
  readonly nearSeed = LOGISTIC_NEAR_SEED;
  readonly steps = LOGISTIC_STEPS;
  readonly burnIn = LOGISTIC_BURN_IN;
  readonly tailSize = LOGISTIC_TAIL_SIZE;
  readonly format = (n: number, digits = 4) =>
    n.toLocaleString('pt-BR', { maximumFractionDigits: digits });

  readonly r = computed(() => this.mode() === 'iteration' ? LOGISTIC_ITERATION_R : logisticParameter(this.position()));
  readonly orbit = computed(() => logisticOrbit(this.r(), this.seed, this.steps));
  readonly nearOrbit = computed(() => logisticOrbit(this.r(), this.nearSeed, this.steps));
  readonly tail = computed(() => logisticTail(this.r()));
  readonly orbitPoints = computed(() => pathPoints(this.orbit()));
  readonly nearPoints = computed(() => pathPoints(this.nearOrbit()));
  readonly tailPoints = computed(() => pathPoints(this.tail()));
  readonly tailSummary = computed(() => this.tail().slice(-4).map(x => this.format(x)).join(' · '));
  readonly tailMarkers = computed(() => this.tail().map((value, i) => ({
    x: plotX(i / (this.tailSize - 1)), y: plotY(value),
  })));

  readonly separation = computed(() => logisticSeparation(this.orbit(), this.nearOrbit(), 0.1));
  readonly finalDifference = computed(() => Math.abs(this.orbit()[this.steps] - this.nearOrbit()[this.steps]));
  readonly differenceText = computed(() => {
    const difference = this.finalDifference();
    return difference > 0 && difference < 1e-6 ? difference.toExponential(2).replace('.', ',') : this.format(difference, 8);
  });

  readonly yTicks = [0, 0.25, 0.5, 0.75, 1].map(value => ({ value, y: plotY(value) }));
  readonly orbitTicks = [0, 15, 30, 45, 60].map(n => ({ n, x: plotX(n / this.steps) }));
  readonly tailTicks = [0, 12, 24, 36, 47].map(i => ({ n: this.burnIn + 1 + i, x: plotX(i / (this.tailSize - 1)) }));
  readonly parameterTicks = [1, 2, 3, 4].map(r => ({ r, x: plotX((r - 1) / 3) }));

  readonly iterationValue = computed(() => this.orbit()[this.position()]);
  readonly nextValue = computed(() => logisticStep(this.r(), this.iterationValue()));
  readonly cobCurve = Array.from({ length: 101 }, (_, i) => {
    const x = i / 100;
    return `${cobX(x)},${cobY(logisticStep(LOGISTIC_ITERATION_R, x))}`;
  }).join(' ');
  readonly cobTicks = [0, 0.5, 1].map(value => ({ value, x: cobX(value), y: cobY(value) }));
  readonly cobweb = computed(() => {
    const count = this.position();
    const values = this.orbit();
    const points = [`${cobX(values[0])},${cobY(0)}`];
    for (let n = 0; n < count; n++) {
      points.push(`${cobX(values[n])},${cobY(values[n + 1])}`);
      points.push(`${cobX(values[n + 1])},${cobY(values[n + 1])}`);
    }
    return points.join(' ');
  });
  readonly cobMarker = computed(() => {
    const x = this.iterationValue();
    return { x: cobX(x), y: cobY(this.position() === 0 ? 0 : x) };
  });

  readonly bifurcation = computed(() => bifurcationPath());
  readonly parameterX = computed(() => plotX((this.r() - 1) / 3));
  readonly selectedTailY = computed(() => [...new Set(this.tail().map(value => plotY(value).toFixed(2)))]);
}
