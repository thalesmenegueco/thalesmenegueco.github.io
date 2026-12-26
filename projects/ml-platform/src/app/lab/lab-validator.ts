import {
  LAB_EXPERIMENT_RANGES,
  LAB_EXPERIMENT_TYPES,
  LAB_LIMITS,
  LAB_WAVE_PARAMETERS,
  LAB_LOGISTIC_VIEWS,
  type LabExperimentType,
  type LabModule,
  type LabWaveParameter,
  type LabLogisticView,
} from './lab.types';

/** A module that breaks the v1 contract. The message is shown to the student. */
export class LabValidationError extends Error {
  override readonly name = 'LabValidationError';
}

const ID_PATTERN = /^[a-z0-9-]{1,60}$/;

const LESSON_TEXT_FIELDS = [
  'title',
  'question',
  'intro',
  'observe',
  'formula',
  'explain',
  'bridge',
  'connection',
] as const;

function isText(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length < LAB_LIMITS.maxTextLength
  );
}

function isId(value: unknown): value is string {
  return typeof value === 'string' && ID_PATTERN.test(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function fail(where: string, what: string): never {
  throw new LabValidationError(`${where}: ${what}`);
}

/**
 * Checks `value` against the JSON v1 contract and returns it typed.
 *
 * The messages name the lesson so an author can find the problem, and they are
 * stricter than the original engine on one point: `initial` must sit inside the
 * slider range of its experiment kind, because an out-of-range value would be
 * silently clamped by the browser and show the student a different number than
 * the module asked for.
 */
export function validateLabModule(value: unknown): LabModule {
  if (!isRecord(value)) {
    fail('Módulo', 'o arquivo não é um objeto JSON.');
  }
  if (
    value['version'] !== 1 ||
    !isId(value['id']) ||
    !isText(value['title']) ||
    !isText(value['description'])
  ) {
    fail('Módulo', 'cabeçalho inválido (version 1, id, title e description).');
  }

  const lessons = value['lessons'];
  if (
    !Array.isArray(lessons) ||
    lessons.length === 0 ||
    lessons.length > LAB_LIMITS.maxLessons
  ) {
    fail('Módulo', `precisa de 1 a ${LAB_LIMITS.maxLessons} lições.`);
  }

  const seen = new Set<string>();
  for (const lesson of lessons as unknown[]) {
    if (!isRecord(lesson) || !isId(lesson['id'])) {
      fail('Lição', 'id ausente ou fora do padrão [a-z0-9-]{1,60}.');
    }
    const id = lesson['id'];
    if (seen.has(id)) {
      fail(`Lição "${id}"`, 'id duplicado no módulo.');
    }
    seen.add(id);

    for (const field of LESSON_TEXT_FIELDS) {
      if (!isText(lesson[field])) {
        fail(`Lição "${id}"`, `campo "${field}" ausente ou vazio.`);
      }
    }

    validateExperiment(id, lesson['experiment']);
    validateQuiz(id, lesson['quiz']);
  }

  return value as unknown as LabModule;
}

function validateExperiment(lessonId: string, experiment: unknown): void {
  const where = `Lição "${lessonId}"`;
  if (
    !isRecord(experiment) ||
    !LAB_EXPERIMENT_TYPES.includes(experiment['type'] as LabExperimentType)
  ) {
    fail(where, `experimento inválido (tipos aceitos: ${LAB_EXPERIMENT_TYPES.join(', ')}).`);
  }
  if (!isText(experiment['label'])) {
    fail(where, 'o experimento precisa de "label".');
  }

  const type = experiment['type'] as LabExperimentType;
  const range = LAB_EXPERIMENT_RANGES[type];
  const initial = experiment['initial'];
  if (
    typeof initial !== 'number' ||
    !Number.isFinite(initial) ||
    initial < range.min ||
    initial > range.max ||
    (range.integer && !Number.isInteger(initial))
  ) {
    fail(
      where,
      `"initial" de "${type}" deve ${range.integer ? 'ser inteiro ' : ''}ficar entre ${range.min} e ${range.max}.`,
    );
  }

  if (
    type === 'wave' &&
    !LAB_WAVE_PARAMETERS.includes(experiment['waveParameter'] as LabWaveParameter)
  ) {
    fail(where, `"waveParameter" de "wave" deve ser: ${LAB_WAVE_PARAMETERS.join(', ')}.`);
  }

  if (
    type === 'logistic-map' &&
    !LAB_LOGISTIC_VIEWS.includes(experiment['logisticView'] as LabLogisticView)
  ) {
    fail(where, `"logisticView" de "logistic-map" deve ser: ${LAB_LOGISTIC_VIEWS.join(', ')}.`);
  }

  if (type !== 'function') {
    return;
  }
  const coefficients = experiment['coefficients'];
  if (
    !Array.isArray(coefficients) ||
    coefficients.length < 1 ||
    coefficients.length > LAB_LIMITS.maxCoefficients ||
    !coefficients.every(
      (a) =>
        typeof a === 'number' &&
        Number.isFinite(a) &&
        Math.abs(a) <= LAB_LIMITS.maxCoefficientMagnitude,
    )
  ) {
    fail(
      where,
      `"coefficients" precisa de 1 a ${LAB_LIMITS.maxCoefficients} números com módulo ≤ ${LAB_LIMITS.maxCoefficientMagnitude}.`,
    );
  }
}

function validateQuiz(lessonId: string, quiz: unknown): void {
  const where = `Lição "${lessonId}"`;
  if (!isRecord(quiz) || !isText(quiz['question']) || !isText(quiz['feedback'])) {
    fail(where, 'exercício sem "question" ou "feedback".');
  }
  const options = quiz['options'];
  if (
    !Array.isArray(options) ||
    options.length < LAB_LIMITS.minOptions ||
    options.length > LAB_LIMITS.maxOptions ||
    !options.every(isText)
  ) {
    fail(where, `o exercício precisa de ${LAB_LIMITS.minOptions} a ${LAB_LIMITS.maxOptions} opções de texto.`);
  }
  const correct = quiz['correct'];
  if (!Number.isInteger(correct) || (correct as number) < 0 || (correct as number) >= options.length) {
    fail(where, '"correct" deve ser um índice inteiro (a partir de 0) de uma opção existente.');
  }
  const optionFeedback = quiz['optionFeedback'];
  if (optionFeedback !== undefined && (
    !Array.isArray(optionFeedback) ||
    optionFeedback.length !== options.length ||
    !options.every((_, i) => i === correct ? optionFeedback[i] === null : isText(optionFeedback[i]))
  )) {
    fail(where, '"optionFeedback" precisa ter uma pista de texto por alternativa incorreta e null na correta, na ordem de "options".');
  }
  if (quiz['retryHint'] !== undefined && !isText(quiz['retryHint'])) {
    fail(where, '"retryHint" precisa ser um texto não vazio.');
  }
}

/** Parses and validates the text of an imported file. */
export function parseLabModule(text: string, byteLength = text.length): LabModule {
  if (byteLength > LAB_LIMITS.maxFileBytes) {
    throw new LabValidationError('Arquivo maior que 2 MB.');
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new LabValidationError('O arquivo não é um JSON válido.');
  }
  return validateLabModule(parsed);
}
