import { LabValidationError, parseLabModule, validateLabModule } from './lab-validator';
import type { LabModule } from './lab.types';

const lesson = (overrides: Record<string, unknown> = {}) => ({
  id: 'l1',
  title: 'Título',
  question: 'Pergunta?',
  intro: 'Intro.',
  experiment: { type: 'entropy', label: 'Explore', initial: 50 },
  observe: 'Observe.',
  formula: 'H(p)',
  explain: 'Explica.',
  bridge: 'Ponte.',
  quiz: { question: 'Q?', options: ['a', 'b'], correct: 1, feedback: 'Porque sim.' },
  connection: 'Conexão.',
  ...overrides,
});

const module = (overrides: Record<string, unknown> = {}) => ({
  version: 1,
  id: 'meu-modulo',
  title: 'Meu módulo',
  description: 'Descrição.',
  lessons: [lesson()],
  ...overrides,
});

const rejects = (value: unknown, fragment: string) => {
  expect(() => validateLabModule(value))
    .withContext(fragment)
    .toThrowMatching(
      (e) => e instanceof LabValidationError && e.message.includes(fragment),
    );
};

describe('validateLabModule', () => {
  it('accepts a minimal valid module and returns it', () => {
    const value = module();
    expect(validateLabModule(value) as unknown as LabModule).toBe(value as unknown as LabModule);
  });

  it('rejects a bad header', () => {
    rejects(null, 'não é um objeto');
    rejects(module({ version: 2 }), 'cabeçalho');
    rejects(module({ id: 'Maiúscula' }), 'cabeçalho');
    rejects(module({ id: 'a'.repeat(61) }), 'cabeçalho');
    rejects(module({ title: '  ' }), 'cabeçalho');
  });

  it('requires 1 to 100 lessons with unique ids', () => {
    rejects(module({ lessons: [] }), 'lições');
    rejects(module({ lessons: Array.from({ length: 101 }, (_, i) => lesson({ id: `l${i}` })) }), 'lições');
    rejects(module({ lessons: [lesson(), lesson()] }), 'duplicado');
  });

  it('names the lesson and the missing text field', () => {
    rejects(module({ lessons: [lesson({ bridge: '' })] }), 'campo "bridge"');
  });

  it('rejects unknown experiment types instead of pretending to support them', () => {
    rejects(
      module({ lessons: [lesson({ experiment: { type: 'fourier', label: 'x', initial: 1 } })] }),
      'experimento inválido',
    );
  });

  it('keeps `initial` inside the slider range of its kind', () => {
    const withExperiment = (experiment: unknown) => module({ lessons: [lesson({ experiment })] });
    rejects(withExperiment({ type: 'bits', label: 'x', initial: 7 }), 'entre 1 e 6');
    rejects(withExperiment({ type: 'bits', label: 'x', initial: 2.5 }), 'inteiro');
    rejects(withExperiment({ type: 'surprise', label: 'x', initial: 0 }), 'entre 1 e 100');
    rejects(withExperiment({ type: 'rle', label: 'x', initial: 17 }), 'entre 1 e 16');
    expect(() => validateLabModule(withExperiment({ type: 'surprise', label: 'x', initial: 12.5 }))).not.toThrow();
  });

  it('validates the circle angle and the wave slider and parameter', () => {
    const withExperiment = (experiment: unknown) => module({ lessons: [lesson({ experiment })] });
    expect(() => validateLabModule(withExperiment({ type: 'unit-circle', label: 'x', initial: 720 }))).not.toThrow();
    rejects(withExperiment({ type: 'unit-circle', label: 'x', initial: 721 }), 'entre 0 e 720');
    rejects(withExperiment({ type: 'unit-circle', label: 'x', initial: 12.5 }), 'inteiro');
    for (const waveParameter of ['amplitude', 'frequency', 'phase']) {
      expect(() => validateLabModule(withExperiment({ type: 'wave', label: 'x', initial: 25, waveParameter }))).not.toThrow();
    }
    rejects(withExperiment({ type: 'wave', label: 'x', initial: 25 }), 'waveParameter');
    rejects(withExperiment({ type: 'wave', label: 'x', initial: 25, waveParameter: 'time' }), 'waveParameter');
    rejects(withExperiment({ type: 'wave', label: 'x', initial: 101, waveParameter: 'phase' }), 'entre 0 e 100');
  });

  it('validates logistic iteration counts, parameter positions and views', () => {
    const withExperiment = (experiment: unknown) => module({ lessons: [lesson({ experiment })] });
    expect(() => validateLabModule(withExperiment({ type: 'logistic-iteration', label: 'x', initial: 0 }))).not.toThrow();
    rejects(withExperiment({ type: 'logistic-iteration', label: 'x', initial: 61 }), 'entre 0 e 60');
    rejects(withExperiment({ type: 'logistic-iteration', label: 'x', initial: 0.5 }), 'inteiro');
    for (const logisticView of ['orbit', 'bifurcation', 'sensitivity']) {
      expect(() => validateLabModule(withExperiment({ type: 'logistic-map', label: 'x', initial: 390, logisticView }))).not.toThrow();
    }
    rejects(withExperiment({ type: 'logistic-map', label: 'x', initial: 390 }), 'logisticView');
    rejects(withExperiment({ type: 'logistic-map', label: 'x', initial: 390, logisticView: 'other' }), 'logisticView');
    rejects(withExperiment({ type: 'logistic-map', label: 'x', initial: 401, logisticView: 'orbit' }), 'entre 100 e 400');
  });

  it('validates the six image slider ranges', () => {
    const ranges = [
      ['image-resolution', 2, 6], ['image-depth', 1, 8], ['image-rgb', 0, 7],
      ['image-rle', 1, 32], ['image-lossy', 1, 8], ['image-reconstruction', 2, 6],
    ] as const;
    for (const [type, min, max] of ranges) {
      const withInitial = (initial: number) =>
        module({ lessons: [lesson({ experiment: { type, label: 'Imagem', initial } })] });
      expect(() => validateLabModule(withInitial(min))).not.toThrow();
      expect(() => validateLabModule(withInitial(max))).not.toThrow();
      rejects(withInitial(min - 1), 'initial');
      rejects(withInitial(max + 1), 'initial');
      rejects(withInitial(min + 0.5), 'inteiro');
    }
  });

  it('validates all six language slider ranges', () => {
    const ranges = [
      ['language-frequency', 0, 2], ['language-zipf', 5, 30], ['language-context', 1, 6],
      ['language-redundancy', 0, 100], ['language-markov', 0, 2], ['language-entropy', 0, 1],
    ] as const;
    for (const [type, min, max] of ranges) {
      const withInitial = (initial: number) =>
        module({ lessons: [lesson({ experiment: { type, label: 'Linguagem', initial } })] });
      expect(() => validateLabModule(withInitial(min))).not.toThrow();
      expect(() => validateLabModule(withInitial(max))).not.toThrow();
      rejects(withInitial(min - 1), 'initial');
      rejects(withInitial(max + 1), 'initial');
      rejects(withInitial(min + 0.5), 'inteiro');
    }
  });

  it('validates cellular slider ranges and integer positions', () => {
    for (const type of ['cellular-evolution', 'cellular-rule', 'cellular-sensitivity', 'cellular-life']) {
      const max = type === 'cellular-rule' ? 255 : 32;
      const withInitial = (initial: number) =>
        module({ lessons: [lesson({ experiment: { type, label: 'Células', initial } })] });
      expect(() => validateLabModule(withInitial(0))).not.toThrow();
      expect(() => validateLabModule(withInitial(max))).not.toThrow();
      rejects(withInitial(-1), 'initial');
      rejects(withInitial(max + 1), 'initial');
      rejects(withInitial(0.5), 'inteiro');
    }
  });

  it('checks polynomial coefficients only for the function experiment', () => {
    const fn = (coefficients: unknown) =>
      module({ lessons: [lesson({ experiment: { type: 'function', label: 'x', initial: 50, coefficients } })] });
    expect(() => validateLabModule(fn([1, 2, 3]))).not.toThrow();
    rejects(fn(undefined), 'coefficients');
    rejects(fn([]), 'coefficients');
    rejects(fn([1, 2, 3, 4, 5, 6]), 'coefficients');
    rejects(fn([1001]), 'coefficients');
    rejects(fn([1, Number.NaN]), 'coefficients');
  });

  it('requires 2 to 8 options and a real answer index', () => {
    const quiz = (q: Record<string, unknown>) =>
      module({ lessons: [lesson({ quiz: { question: 'Q?', options: ['a', 'b'], correct: 0, feedback: 'f', ...q } })] });
    rejects(quiz({ options: ['a'] }), 'opções');
    rejects(quiz({ options: Array.from({ length: 9 }, (_, i) => `o${i}`) }), 'opções');
    rejects(quiz({ correct: 2 }), '"correct"');
    rejects(quiz({ correct: -1 }), '"correct"');
    rejects(quiz({ correct: 0.5 }), '"correct"');
    rejects(quiz({ feedback: '' }), 'feedback');
  });

  it('accepts legacy quizzes and validates each optional feedback field', () => {
    const withFeedback = (fields: Record<string, unknown>) =>
      module({ lessons: [lesson({ quiz: { ...lesson().quiz, ...fields } })] });
    expect(() => validateLabModule(module())).not.toThrow();
    const quiz = { optionFeedback: ['Pista específica.', null], retryHint: 'Outra pista.' };
    expect(parseLabModule(JSON.stringify(withFeedback(quiz))).lessons[0].quiz.optionFeedback)
      .toEqual(quiz.optionFeedback);
    for (const bad of [null, 'texto', [], [null, null], ['Pista.', 'Incorreto'], [' ', null], ['x'.repeat(20000), null], ['Pista.', null, null], [5, null]]) {
      rejects(withFeedback({ optionFeedback: bad }), 'optionFeedback');
    }
    for (const bad of [null, '', ' ', 1, 'x'.repeat(20000)]) {
      rejects(withFeedback({ retryHint: bad }), 'retryHint');
    }
    expect(() => validateLabModule(withFeedback({ retryHint: 'Pode existir sozinha.' }))).not.toThrow();
  });
});

describe('parseLabModule', () => {
  it('rejects text that is not JSON', () => {
    expect(() => parseLabModule('{nope')).toThrowMatching(
      (e) => e instanceof LabValidationError && e.message.includes('JSON válido'),
    );
  });

  it('rejects files over 2 MB before parsing', () => {
    expect(() => parseLabModule('{}', 2_000_001)).toThrowMatching(
      (e) => e instanceof LabValidationError && e.message.includes('2 MB'),
    );
  });

  it('parses a valid file', () => {
    expect(parseLabModule(JSON.stringify(module())).id).toBe('meu-modulo');
  });
});
