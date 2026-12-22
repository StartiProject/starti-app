import { useEffect, useState } from 'react';
import { startiApi, useRecommendationQuery } from '../../redux/api/startiApi';

/** Espera pelo cálculo do Worker (US-23): consulta a cada 2 s, por até 30 s. Os testes encurtam os tempos. */
export const recommendationPolling = { intervalMs: 2000, timeoutMs: 30000 };

/**
 * Recomendação de trilhas da pessoa. Enquanto estiver `pending`, repete a consulta; passado o tempo limite, para
 * e avisa (`timedOut`), sem erro. Ao voltar a ficar pendente (refez o diagnóstico), a contagem recomeça.
 */
export function useRecommendation() {
  // O que está no cache decide se a consulta repete, antes mesmo da assinatura abaixo.
  const cached = startiApi.endpoints.recommendation.useQueryState(undefined);
  const pending = cached.data?.status === 'pending';
  const [timedOut, setTimedOut] = useState(false);
  const [wasPending, setWasPending] = useState(pending);
  if (wasPending !== pending) {
    setWasPending(pending);
    setTimedOut(false);
  }

  const query = useRecommendationQuery(undefined, {
    refetchOnMountOrArgChange: true,
    pollingInterval: pending && !timedOut ? recommendationPolling.intervalMs : 0,
  });

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => setTimedOut(true), recommendationPolling.timeoutMs);
    return () => clearTimeout(timer);
  }, [pending]);

  return {
    recommendation: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error,
    timedOut: pending && timedOut,
  };
}
