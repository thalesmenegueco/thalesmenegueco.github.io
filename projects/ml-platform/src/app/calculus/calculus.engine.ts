import { LessonStep, Validation } from './calculus.types';

/** Feedback on an actual choice, not on a visit or an unanswered question. */
export function formulaChoiceFeedback(step: LessonStep, value: unknown): string | null {
  if (step.validation.type !== 'formulaMatch') return null;
  const option = step.options?.find(item => item.id === value);
  if (!option) return null;
  return (validateStep(step.validation, value) ? 'Correto! ' : 'Ainda não. ') + option.feedback;
}

/**
 * Pure, framework-free step validation.
 *
 * `value` is whatever the active widget last emitted (a number for sliders,
 * a string for select/choice widgets, or `undefined` when untouched).
 */
export function validateStep(
  validation: Validation | undefined,
  value: unknown,
): boolean {
  if (!validation) {
    return true;
  }

  switch (validation.type) {
    case 'formulaMatch':
      return value === validation.correctAnswer;
    // Free observation is intentional, not a demonstrated answer.
    case 'observation':
      return true;
    case 'modeSelection':
      return value === validation.target;
    case 'continuityToggle':
      return value === validation.target;
    case 'range':
      return (
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value >= validation.targetRange[0] &&
        value <= validation.targetRange[1]
      );
    case 'positiveDerivative':
      return typeof value === 'number' && Number.isFinite(value) && value > 0;
    case 'ruleSelection':
      return value === validation.target;
    default:
      return true;
  }
}

export function validationMessage(
  validation: Validation | undefined,
): string {
  if (validation?.type === 'range') {
    const format = (value: number) => value.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
    const descriptions: Record<string, string> = {
      distance: 'a diferença de tempo',
      b: 'o segundo instante b',
      h: 'a distância h entre os pontos',
      t: 'o tempo t',
    };
    const [min, max] = validation.targetRange;
    const unit = ['distance', 'b', 't'].includes(validation.targetParam) ? ' s' : '';
    return `Ajuste ${descriptions[validation.targetParam] ?? 'o controle'} para um valor entre ${format(min)} e ${format(max)}${unit} e compare o gráfico.`;
  }
  const messages: Record<string, string> = {
    formulaMatch: 'Escolha uma fórmula antes de continuar.',
    modeSelection:
      'Selecione o comportamento indicado na instrução e compare o gráfico.',
    continuityToggle:
      'Alterne o estado da função para o modo indicado na instrução.',
    positiveDerivative:
      'Escolha um instante em que a velocidade v(t) seja maior que zero; compare os gráficos de posição e velocidade.',
    ruleSelection:
      'Selecione a estrutura matemática indicada na instrução.',
  };

  return validation
    ? (messages[validation.type] ?? 'Explore o gráfico e tente novamente.')
    : 'Explore o gráfico e tente novamente.';
}
