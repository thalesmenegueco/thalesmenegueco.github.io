import { formulaChoiceFeedback, validateStep, validationMessage } from './calculus.engine';
import { LESSONS } from './lesson-data';
import { APPLIED_PROBLEMS } from '../calculus-practice/problem-data';
import { parseAppliedAnswer } from '../calculus-practice/calculus-practice.engine';
import { chargingRate, voltage } from '../calculus-process-lab/process-engine';

describe('calculus content precision', () => {
  it('keeps the seven lesson ids unique and balances the correct option positions', () => {
    expect(LESSONS.length).toBe(7);
    expect(new Set(LESSONS.map(lesson => lesson.id)).size).toBe(7);
    const positions = [0, 0];
    for (const lesson of LESSONS) {
      const question = lesson.steps.at(-1)!;
      const check = question.validation;
      expect(check.type).toBe('formulaMatch');
      if (check.type !== 'formulaMatch') continue;
      const options = question.options!;
      expect(options.length).toBe(2);
      expect(new Set(options.map(option => option.id)).size).toBe(2);
      for (const [index, option] of options.entries()) {
        const correct = option.id === check.correctAnswer;
        expect(validateStep(check, option.id)).withContext(lesson.id).toBe(correct);
        if (correct) positions[index]++;
      }
      expect(options.filter(option => option.id === check.correctAnswer).length).toBe(1);
    }
    expect(positions[0] + positions[1]).toBe(7);
    expect(Math.abs(positions[0] - positions[1])).toBeLessThanOrEqual(1);
  });

  it('uses specific feedback for both choices and has an optional second hint in all seven lessons', () => {
    for (const lesson of LESSONS) {
      const step = lesson.steps.at(-1)!;
      expect(formulaChoiceFeedback(step, undefined)).toBeNull();
      expect(formulaChoiceFeedback(step, 'unknown')).toBeNull();
      expect(step.retryHint?.trim()).withContext(lesson.id).toBeTruthy();
      for (const option of step.options!) {
        const correct = validateStep(step.validation, option.id);
        expect(formulaChoiceFeedback(step, option.id)).toBe(
          (correct ? 'Correto! ' : 'Ainda não. ') + option.feedback,
        );
        expect(option.feedback.trim()).toBeTruthy();
      }
    }
  });

  it('distinguishes open observation from a required approach to a limit', () => {
    const [observe, approach] = LESSONS.find(lesson => lesson.id === 'what-is-a-limit')!.steps;
    expect(observe.validation.type).toBe('observation');
    expect(validateStep(observe.validation, undefined)).toBeTrue();
    expect(validateStep(approach.validation, undefined)).toBeFalse();
    expect(validateStep(approach.validation, 0.8)).toBeFalse();
    expect(validateStep(approach.validation, 0.25)).toBeFalse();
    expect(validateStep(approach.validation, 0.2)).toBeTrue();
    expect(validateStep(approach.validation, 0.05)).toBeTrue();
    expect(validateStep(approach.validation, 0)).toBeFalse();
    expect(validateStep(approach.validation, NaN)).toBeFalse();
    expect(validationMessage(approach.validation)).toContain('0,05 e 0,2 s');
    // The positions at the closest supported observation bracket the limit 4.
    expect(1.95 ** 2).toBeLessThan(4);
    expect(2.05 ** 2).toBeGreaterThan(4);
  });

  it('checks positive velocity, excluding zero, negative and non-finite values', () => {
    const step = LESSONS.find(lesson => lesson.id === 'derivative-as-function')!.steps[1];
    expect(step.validation.type).toBe('positiveDerivative');
    expect(validateStep(step.validation, 0)).toBeFalse();
    expect(validateStep(step.validation, -2)).toBeFalse();
    expect(validateStep(step.validation, Infinity)).toBeFalse();
    expect(validateStep(step.validation, 2)).toBeTrue();
  });

  it('checks the RC answer against the derivative, not 5/e', () => {
    const problem = APPLIED_PROBLEMS.find(item => item.id === 'rc-circuit')!;
    const expected = 2.5 * Math.exp(-1);
    expect(problem.answer).toBeCloseTo(expected, 4);
    expect(Math.abs(5 * Math.exp(-1) - problem.answer)).toBeGreaterThan(problem.tolerance);
    expect(problem.solution.at(-1)!.latex).toContain('0.9197');
  });

  it('accepts actual numeric input values and decimal strings, and rejects empty or non-finite input', () => {
    expect(parseAppliedAnswer(0.9197)).toBe(0.9197);
    expect(parseAppliedAnswer('0,9197')).toBe(0.9197);
    expect(parseAppliedAnswer(0)).toBe(0);
    expect(parseAppliedAnswer(null)).toBeNull();
    expect(parseAppliedAnswer('')).toBeNull();
    expect(parseAppliedAnswer('abc')).toBeNull();
    expect(parseAppliedAnswer(Infinity)).toBeNull();
  });

  it('checks numerical answers for the six applied models', () => {
    const expected: Record<string, number> = {
      'rc-circuit': 2.5 / Math.E,
      'braking-distance': 24 / 6,
      'architectural-window': 10 / 2,
      'algorithm-cost': 0.04 * 50 + 4,
      'revenue-max': 120 / 8,
      'tank-flow': Math.PI * 4 * 0.4,
    };
    expect(APPLIED_PROBLEMS.length).toBe(Object.keys(expected).length);
    for (const problem of APPLIED_PROBLEMS) {
      expect(problem.answer).withContext(problem.id).toBeCloseTo(expected[problem.id], 4);
    }
  });

  it('does not confuse the 5 V applied exercise with the 12 V process model', () => {
    expect(voltage(3)).toBeCloseTo(7.5854, 4);
    expect(chargingRate(3)).toBeCloseTo(1.4715, 4);
  });
});
