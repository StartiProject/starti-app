import type { AuthResponse, User } from '../core/auth/types';
import type { Diagnostic, Profile, Questionnaire } from '../core/diagnostic/types';

export const user: User = {
  id: 'u1',
  name: 'Ana Silva',
  email: 'ana@example.com',
  pendingTermsVersion: null,
  role: 'member',
};

export const session = (overrides: Partial<User> = {}): AuthResponse => ({
  accessToken: 'access-1',
  expiresAt: '2027-01-01T00:15:00Z',
  user: { ...user, ...overrides },
  refreshToken: 'refresh-1',
});

export const questionnaire: Questionnaire = {
  version: 'diagnostico-v1',
  estimatedMinutes: 5,
  questionCount: 3,
  blocks: [
    {
      id: 'momento',
      title: 'Seu momento',
      description: null,
      questions: [
        {
          id: 'tempo',
          text: 'Quanto tempo você tem por semana?',
          type: 'choice',
          options: [
            { id: 'ate-5h', text: 'Até 5 horas' },
            { id: 'mais-5h', text: 'Mais de 5 horas' },
          ],
        },
      ],
    },
    {
      id: 'afinidades',
      title: 'Afinidades',
      description: 'Responda de 1 a 5.',
      questions: [
        { id: 'logica', text: 'Gosto de resolver quebra-cabeças.', type: 'scale', options: [] },
        {
          id: 'visual',
          text: 'Gosto de cuidar da aparência das coisas.',
          type: 'scale',
          options: [],
        },
      ],
    },
  ],
};

export const diagnostic = (answers: Diagnostic['answers'] = {}, version = 1): Diagnostic => ({
  id: 'd1',
  questionnaireVersion: 'diagnostico-v1',
  answers,
  version,
  startedAt: '2027-01-01T00:00:00Z',
});

export const profile: Profile = {
  diagnosticId: 'd0',
  questionnaireVersion: 'diagnostico-v1',
  completedAt: '2027-01-01T00:00:00Z',
  scores: [
    { id: 'logica', name: 'Lógica', description: 'Você gosta de resolver problemas.', score: 80 },
    { id: 'visual', name: 'Visual', description: 'Você gosta de interfaces.', score: 40 },
  ],
  strongest: ['logica', 'visual'],
  context: [{ label: 'Tempo por semana', value: 'Até 5 horas' }],
};
