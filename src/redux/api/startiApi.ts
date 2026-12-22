import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { ApiError, GENERIC_ERROR } from '../../core/api/problem';
import { diagnosticApi } from '../../core/diagnostic/diagnostic-api';
import type { Diagnostic, Profile, Questionnaire } from '../../core/diagnostic/types';
import { recommendationApi } from '../../core/recommendation/recommendation-api';
import type { Recommendation } from '../../core/recommendation/types';

/** Erro guardado no estado do Redux: só dados simples, sem a instância de `ApiError`. */
export interface RequestError {
  status: number | null;
  message: string;
}

async function run<T>(request: () => Promise<T>): Promise<{ data: T } | { error: RequestError }> {
  try {
    return { data: await request() };
  } catch (error) {
    return error instanceof ApiError
      ? { error: { status: error.status, message: error.message } }
      : { error: { status: null, message: GENERIC_ERROR } };
  }
}

/**
 * Leituras da API com cache no Redux. As gravações do diagnóstico chamam `diagnosticApi` direto e põem a
 * resposta no cache com `upsertQueryData`, para a tela seguir sem recarregar.
 */
export const startiApi = createApi({
  reducerPath: 'startiApi',
  baseQuery: fakeBaseQuery<RequestError>(),
  tagTypes: ['Recommendation'],
  endpoints: (build) => ({
    questionnaire: build.query<Questionnaire, void>({
      queryFn: () => run(diagnosticApi.questionnaire),
      // O questionário só muda com uma versão nova da API.
      keepUnusedDataFor: 60 * 60,
    }),
    currentDiagnostic: build.query<Diagnostic | null, void>({
      queryFn: () => run(diagnosticApi.current),
    }),
    profile: build.query<Profile | null, void>({
      queryFn: () => run(diagnosticApi.profile),
    }),
    /** Concluir o diagnóstico invalida a tag: a recomendação nova começa `pending`. */
    recommendation: build.query<Recommendation | null, void>({
      queryFn: () => run(recommendationApi.current),
      providesTags: ['Recommendation'],
    }),
  }),
});

export const {
  useQuestionnaireQuery,
  useCurrentDiagnosticQuery,
  useProfileQuery,
  useRecommendationQuery,
} = startiApi;
