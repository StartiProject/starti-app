import { api, orNullOnNotFound } from '../api/client';
import type { Answers, Diagnostic, Profile, Questionnaire } from './types';

export const diagnosticApi = {
  questionnaire: () => api<Questionnaire>('/api/diagnostic/questionnaire'),
  current: () => orNullOnNotFound(api<Diagnostic>('/api/diagnostic/attempts/current')),
  /** Começa um diagnóstico ou devolve o que já está em andamento. */
  start: () => api<Diagnostic>('/api/diagnostic/attempts', { method: 'POST' }),
  saveAnswers: (id: string, version: number, answers: Answers) =>
    api<Diagnostic>(`/api/diagnostic/attempts/${id}/answers`, {
      method: 'PUT',
      body: { version, answers },
    }),
  complete: (id: string, version: number) =>
    api<Profile>(`/api/diagnostic/attempts/${id}/complete`, { method: 'POST', body: { version } }),
  profile: () => orNullOnNotFound(api<Profile>('/api/profile')),
};
