import type { LabQuiz } from './lab.types';

/** Keep legacy v1 quizzes usable and never expose the success explanation on a wrong choice. */
export function quizFeedback(quiz: LabQuiz, chosen: number | null): string {
  if (chosen === null || !Number.isInteger(chosen) || chosen < 0 || chosen >= quiz.options.length) {
    return '';
  }
  if (chosen === quiz.correct) return 'Correto! ' + quiz.feedback;
  const hint = quiz.optionFeedback?.[chosen];
  return 'Ainda não. ' + (hint ?? 'Releia a pergunta, compare os valores no experimento e tente outra alternativa.');
}
