import type { Answer, Answers, Diagnostic, Profile, Question, QuestionBlock } from './types';

export const SCALE = [1, 2, 3, 4, 5] as const;

export type Stage = 'not-started' | 'in-progress' | 'completed';

export function isAnswered(question: Question, answer: Answer | undefined): boolean {
  if (!answer) return false;
  return question.type === 'scale'
    ? answer.scale !== null && answer.scale >= 1 && answer.scale <= 5
    : question.options.some((o) => o.id === answer.optionId);
}

/** Perguntas do bloco ainda sem resposta válida. */
export function missingQuestions(block: QuestionBlock, answers: Answers): string[] {
  return block.questions.filter((q) => !isAnswered(q, answers[q.id])).map((q) => q.id);
}

/** Onde retomar: o primeiro bloco com alguma pergunta sem resposta (ou o último, se todos estão completos). */
export function firstIncompleteBlock(blocks: QuestionBlock[], answers: Answers): number {
  const index = blocks.findIndex((block) => missingQuestions(block, answers).length > 0);
  return index === -1 ? Math.max(blocks.length - 1, 0) : index;
}

/** Só as respostas de um bloco: cada etapa grava o que é dela. */
export function answersOf(block: QuestionBlock, answers: Answers): Answers {
  return Object.fromEntries(
    block.questions.filter((q) => answers[q.id]).map((q) => [q.id, answers[q.id]]),
  );
}

/** Um diagnóstico em andamento vale mais que um perfil antigo: quem refez está no meio do caminho. */
export function stageOf(current: Diagnostic | null, profile: Profile | null): Stage {
  if (current) return 'in-progress';
  return profile ? 'completed' : 'not-started';
}
