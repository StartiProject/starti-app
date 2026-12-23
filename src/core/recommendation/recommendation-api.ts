import { api, orNullOnNotFound } from '../api/client';
import type { Recommendation } from './types';

export const recommendationApi = {
  /** Nulo enquanto não há diagnóstico concluído (`404`). */
  current: () => orNullOnNotFound(api<Recommendation>('/api/recommendation')),
  choose: (trailId: string) =>
    api<void>('/api/recommendation/choice', { method: 'PUT', body: { trailId } }),
};
