/**
 * The module format of the Experimentos section (JSON v1).
 *
 * A module is plain data — no code, no HTML — so it can be written in any chat
 * and imported here. `README.md` in this folder is the human spec; this file is
 * the same contract as types, and `lab-validator.ts` enforces it at runtime.
 */

/**
 * The experiment kinds the engine can render. A new kind needs a component, so
 * this list is the boundary of what a module may ask for.
 */
export const LAB_EXPERIMENT_TYPES = [
  'entropy',
  'surprise',
  'bits',
  'rle',
  'log',
  'function',
  'unit-circle',
  'wave',
  'logistic-iteration',
  'logistic-map',
  'image-resolution',
  'image-depth',
  'image-rgb',
  'image-rle',
  'image-lossy',
  'image-reconstruction',
  'language-frequency',
  'language-zipf',
  'language-context',
  'language-redundancy',
  'language-markov',
  'language-entropy',
  'cellular-evolution',
  'cellular-rule',
  'cellular-sensitivity',
  'cellular-life',
] as const;

export type LabCellularMode = Extract<(typeof LAB_EXPERIMENT_TYPES)[number], `cellular-${string}`>;

export type LabLanguageMode = Extract<(typeof LAB_EXPERIMENT_TYPES)[number], `language-${string}`>;

export type LabImageMode = Extract<(typeof LAB_EXPERIMENT_TYPES)[number], `image-${string}`>;

export type LabExperimentType = (typeof LAB_EXPERIMENT_TYPES)[number];

export const LAB_WAVE_PARAMETERS = ['amplitude', 'frequency', 'phase'] as const;
export type LabWaveParameter = (typeof LAB_WAVE_PARAMETERS)[number];

export const LAB_LOGISTIC_VIEWS = ['orbit', 'bifurcation', 'sensitivity'] as const;
export type LabLogisticView = (typeof LAB_LOGISTIC_VIEWS)[number];

export interface LabExperiment {
  type: LabExperimentType;
  label: string;
  /** Starting position of the slider; its allowed range depends on `type`. */
  initial: number;
  /** Polynomial coefficients, lowest degree first. Only for `type: 'function'`. */
  coefficients?: number[];
  /** Which single parameter the wave slider varies. Required for type 'wave'. */
  waveParameter?: LabWaveParameter;
  /** Which visualization accompanies the parameter slider. Required for logistic-map. */
  logisticView?: LabLogisticView;
}

export interface LabQuiz {
  question: string;
  options: string[];
  /** Zero-based index into `options`. */
  correct: number;
  /** Explanation of the correct answer (required since v1). */
  feedback: string;
  /** Optional, aligned to options: null at correct, a useful hint at each distractor. */
  optionFeedback?: (string | null)[];
  /** Optional additional hint that the learner can reveal after a wrong choice. */
  retryHint?: string;
}

export interface LabLesson {
  id: string;
  title: string;
  question: string;
  intro: string;
  experiment: LabExperiment;
  observe: string;
  formula: string;
  explain: string;
  bridge: string;
  quiz: LabQuiz;
  connection: string;
}

export interface LabModule {
  version: 1;
  id: string;
  title: string;
  description: string;
  lessons: LabLesson[];
}

/** Hard limits from the spec. */
export const LAB_LIMITS = {
  maxLessons: 100,
  maxFileBytes: 2_000_000,
  maxTextLength: 20_000,
  minOptions: 2,
  maxOptions: 8,
  maxCoefficients: 5,
  maxCoefficientMagnitude: 1000,
} as const;

/** Slider range per experiment kind. `step` is the slider increment. */
export const LAB_EXPERIMENT_RANGES: Record<
  LabExperimentType,
  { min: number; max: number; step: number; integer: boolean }
> = {
  entropy: { min: 0, max: 100, step: 1, integer: false },
  surprise: { min: 1, max: 100, step: 0.5, integer: false },
  bits: { min: 1, max: 6, step: 1, integer: true },
  rle: { min: 1, max: 16, step: 1, integer: true },
  log: { min: 1, max: 10, step: 1, integer: true },
  function: { min: 0, max: 100, step: 1, integer: false },
  'unit-circle': { min: 0, max: 720, step: 1, integer: true },
  wave: { min: 0, max: 100, step: 1, integer: true },
  'logistic-iteration': { min: 0, max: 60, step: 1, integer: true },
  'logistic-map': { min: 100, max: 400, step: 1, integer: true },
  'image-resolution': { min: 2, max: 6, step: 1, integer: true },
  'image-depth': { min: 1, max: 8, step: 1, integer: true },
  'image-rgb': { min: 0, max: 7, step: 1, integer: true },
  'image-rle': { min: 1, max: 32, step: 1, integer: true },
  'image-lossy': { min: 1, max: 8, step: 1, integer: true },
  'image-reconstruction': { min: 2, max: 6, step: 1, integer: true },
  'language-frequency': { min: 0, max: 2, step: 1, integer: true },
  'language-zipf': { min: 5, max: 30, step: 1, integer: true },
  'language-context': { min: 1, max: 6, step: 1, integer: true },
  'language-redundancy': { min: 0, max: 100, step: 1, integer: true },
  'language-markov': { min: 0, max: 2, step: 1, integer: true },
  'language-entropy': { min: 0, max: 1, step: 1, integer: true },
  'cellular-evolution': { min: 0, max: 32, step: 1, integer: true },
  'cellular-rule': { min: 0, max: 255, step: 1, integer: true },
  'cellular-sensitivity': { min: 0, max: 32, step: 1, integer: true },
  'cellular-life': { min: 0, max: 32, step: 1, integer: true },
};
