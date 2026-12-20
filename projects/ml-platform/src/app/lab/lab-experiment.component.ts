import { LabCellularVisualComponent } from './lab-cellular-visual.component';
import { NgTemplateOutlet } from '@angular/common';
import { LabCycleVisualComponent } from './lab-cycle-visual.component';
import { LabImageVisualComponent, imageChannelLabel } from './lab-image-visual.component';
import { LabLanguageVisualComponent, languageSliderLabel } from './lab-language-visual.component';
import { LabLogisticVisualComponent } from './lab-logistic-visual.component';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import {
  binaryEntropy,
  bitsInterval,
  evaluatePolynomial,
  functionX,
  logisticParameter,
  rleSequence,
  runLengths,
  selfInformation,
  waveParameters,
} from './lab-math';
import {
  LAB_EXPERIMENT_RANGES,
  type LabExperiment,
  type LabExperimentType,
  type LabImageMode,
  type LabLanguageMode,
  type LabCellularMode,
} from './lab.types';

let nextId = 0;

interface Curve {
  points: string;
  cx: number;
  cy: number;
}

/** The surprise control and plot begin at p = 0.01, not at the singularity p = 0. */
const SURPRISE_FLOOR = 0.01;

const formatBits = (n: number) =>
  n.toLocaleString('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

/**
 * The experiment kinds behind one slider. The component is a pure view of
 * `experiment()`: changing the input (a new lesson) resets every piece of local
 * state through `linkedSignal`, so there is nothing to clean up by hand.
 */
@Component({
  selector: 'app-lab-experiment',
  imports: [NgTemplateOutlet, LabCycleVisualComponent, LabLogisticVisualComponent, LabImageVisualComponent, LabLanguageVisualComponent, LabCellularVisualComponent],
  templateUrl: './lab-experiment.component.html',
  styleUrl: './lab-experiment.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabExperimentComponent {
  readonly experiment = input.required<LabExperiment>();

  readonly sliderId = `lab-slider-${nextId++}`;

  readonly type = computed<LabExperimentType>(() => this.experiment().type);
  readonly imageMode = computed(() => this.type().startsWith('image-') ? this.type() as LabImageMode : null);
  readonly languageMode = computed(() => this.type().startsWith('language-') ? this.type() as LabLanguageMode : null);
  readonly cellularMode = computed(() => this.type().startsWith('cellular-') ? this.type() as LabCellularMode : null);
  readonly range = computed(() => LAB_EXPERIMENT_RANGES[this.type()]);

  /** The slider position. For `bits` it is the number of bits. */
  readonly value = linkedSignal(() => this.experiment().initial);

  // ---- bits: a hidden cell and a count of halving questions ----

  readonly target = linkedSignal(() => {
    const bits = this.value();
    return this.type() === 'bits' ? Math.floor(Math.random() * 2 ** bits) : 0;
  });
  readonly step = linkedSignal(() => {
    this.target();
    return 0;
  });
  readonly answer = linkedSignal(() => {
    this.target();
    return '';
  });

  readonly cells = computed(() =>
    this.type() === 'bits' ? Array.from({ length: 2 ** this.value() }, (_, i) => i) : [],
  );
  readonly interval = computed(() => bitsInterval(this.value(), this.target(), this.step()));
  readonly found = computed(() => this.step() >= this.value());

  // ---- shared label ----

  readonly label = computed(() => {
    const v = this.value();
    const language = this.languageMode();
    if (language) return languageSliderLabel(language, v);
    switch (this.type()) {
      case 'cellular-rule':
        return `Regra: ${v}`;
      case 'cellular-evolution':
      case 'cellular-sensitivity':
      case 'cellular-life':
        return `Geração: ${v}`;
      case 'image-resolution':
      case 'image-reconstruction':
        return `Resolução armazenada: ${2 ** v} × ${2 ** v}`;
      case 'image-depth':
        return `Profundidade: ${v} bits por pixel`;
      case 'image-rgb':
        return `Canais: ${imageChannelLabel(v)}`;
      case 'image-rle':
        return `Largura dos blocos: ${v} pixels`;
      case 'image-lossy':
        return `Profundidade: ${v} bits por canal`;
      case 'rle':
        return `Comprimento dos blocos: ${v}`;
      case 'log':
        return `Expoente: ${v}`;
      case 'bits':
        return `Bits: ${v}`;
      case 'logistic-iteration':
        return `Iterações: ${v}`;
      case 'logistic-map':
        return `Parâmetro r: ${logisticParameter(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      case 'unit-circle':
        return `Ângulo: ${v}°`;
      case 'wave': {
        const mode = this.experiment().waveParameter ?? 'amplitude';
        const wave = waveParameters(v, mode);
        const format = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
        switch (mode) {
          case 'amplitude': return `Amplitude: ${format(wave.amplitude)}`;
          case 'frequency': return `Frequência: ${format(wave.frequency)} Hz`;
          case 'phase': return `Fase: ${format(wave.phaseDegrees)}°`;
        }
      }
      case 'function':
        return `x = ${functionX(v).toFixed(1)}`;
      default:
        return `Probabilidade: ${v}%`;
    }
  });

  // ---- entropy / surprise ----

  readonly probability = computed(() => this.value() / 100);
  readonly measure = computed(() => {
    const p = this.probability();
    return formatBits(this.type() === 'entropy' ? binaryEntropy(p) : selfInformation(p));
  });
  readonly curve = computed<Curve>(() => {
    const p = this.probability();
    const entropy = this.type() === 'entropy';
    const fn = entropy ? binaryEntropy : selfInformation;
    const max = entropy ? 1 : -Math.log2(SURPRISE_FLOOR);
    const first = entropy ? 0 : SURPRISE_FLOOR * 100;
    const points = Array.from({ length: 101 - first }, (_, i) => {
      const percent = first + i;
      return `${40 + percent * 3.2},${180 - (fn(percent / 100) / max) * 150}`;
    }).join(' ');
    return { points, cx: 40 + p * 320, cy: 180 - (fn(p) / max) * 150 };
  });
  readonly gridlines = computed(() => {
    const max = this.type() === 'entropy' ? 1 : -Math.log2(SURPRISE_FLOOR);
    return [0, 0.25, 0.5, 0.75, 1].map((v) => ({
      y: 180 - v * 150,
      label: (v * max).toFixed(1),
    }));
  });

  // ---- rle ----

  readonly sequence = computed(() => rleSequence(this.value()));
  readonly runs = computed(() => runLengths(this.sequence()));
  readonly runsText = computed(() =>
    this.runs()
      .map((r) => `${r.symbol}×${r.length}`)
      .join(' · '),
  );

  // ---- log ----

  readonly power = computed(() => 2 ** this.value());
  readonly duplications = computed(() => Array.from({ length: this.value() }));
  readonly logCurve = computed<Curve>(() => {
    const v = this.value();
    return {
      points: Array.from({ length: 11 }, (_, i) => `${30 + i * 32},${175 - (2 ** i / 1024) * 150}`).join(' '),
      cx: 30 + v * 32,
      cy: 175 - (2 ** v / 1024) * 150,
    };
  });

  // ---- function ----

  readonly x = computed(() => functionX(this.value()));
  readonly fx = computed(() => evaluatePolynomial(this.experiment().coefficients ?? [0], this.x()));
  readonly fxText = computed(() => formatBits(this.fx()));
  readonly functionCurve = computed<Curve>(() => {
    const coefficients = this.experiment().coefficients ?? [0];
    const values = Array.from({ length: 101 }, (_, i) =>
      evaluatePolynomial(coefficients, functionX(i)),
    );
    const scale = Math.max(1, ...values.map(Math.abs));
    return {
      points: values.map((y, i) => `${30 + i * 3.2},${110 - (y / scale) * 90}`).join(' '),
      cx: 30 + this.value() * 3.2,
      cy: 110 - (this.fx() / scale) * 90,
    };
  });

  onSlide(event: Event): void {
    this.value.set(Number((event.target as HTMLInputElement).value));
  }

  newTarget(): void {
    this.target.set(Math.floor(Math.random() * 2 ** this.value()));
  }

  ask(): void {
    const { lo, hi } = this.interval();
    const upper = this.target() >= lo + (hi - lo) / 2;
    this.step.update((s) => s + 1);
    this.answer.set(upper ? 'Sim.' : 'Não.');
  }
}
