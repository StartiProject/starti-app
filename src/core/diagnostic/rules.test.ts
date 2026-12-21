import { diagnostic, profile, questionnaire } from '../../testing/fixtures';
import { answersOf, firstIncompleteBlock, isAnswered, missingQuestions, stageOf } from './rules';

const [momento, afinidades] = questionnaire.blocks;

describe('regras do diagnóstico', () => {
  it('aceita só opções existentes e escala de 1 a 5', () => {
    const escolha = momento.questions[0];
    const escala = afinidades.questions[0];
    expect(isAnswered(escolha, { optionId: 'ate-5h', scale: null })).toBe(true);
    expect(isAnswered(escolha, { optionId: 'inventada', scale: null })).toBe(false);
    expect(isAnswered(escala, { optionId: null, scale: 5 })).toBe(true);
    expect(isAnswered(escala, { optionId: null, scale: 6 })).toBe(false);
    expect(isAnswered(escala, undefined)).toBe(false);
  });

  it('retoma no primeiro bloco incompleto', () => {
    expect(firstIncompleteBlock(questionnaire.blocks, {})).toBe(0);
    const firstDone = { tempo: { optionId: 'ate-5h', scale: null } };
    expect(firstIncompleteBlock(questionnaire.blocks, firstDone)).toBe(1);
    expect(missingQuestions(afinidades, firstDone)).toEqual(['logica', 'visual']);
  });

  it('grava só as respostas do bloco atual', () => {
    const answers = {
      tempo: { optionId: 'ate-5h', scale: null },
      logica: { optionId: null, scale: 4 },
    };
    expect(answersOf(afinidades, answers)).toEqual({ logica: { optionId: null, scale: 4 } });
  });

  it('um diagnóstico em andamento vale mais que um perfil antigo', () => {
    expect(stageOf(null, null)).toBe('not-started');
    expect(stageOf(null, profile)).toBe('completed');
    expect(stageOf(diagnostic(), profile)).toBe('in-progress');
  });
});
