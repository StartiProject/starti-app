import { useQuery } from '@tanstack/react-query';
import { diagnosticApi } from './diagnostic-api';
import { stageOf } from './rules';

export const diagnosticKeys = {
  questionnaire: ['diagnostic', 'questionnaire'] as const,
  current: ['diagnostic', 'current'] as const,
  profile: ['profile'] as const,
};

/** O questionário só muda com uma versão nova da API: não precisa recarregar durante o uso. */
export function useQuestionnaire() {
  return useQuery({
    queryKey: diagnosticKeys.questionnaire,
    queryFn: diagnosticApi.questionnaire,
    staleTime: Infinity,
  });
}

/** Sempre recarrega ao abrir a tela: o estado pode ter mudado em outro aparelho. */
export function useCurrentDiagnostic() {
  return useQuery({
    queryKey: diagnosticKeys.current,
    queryFn: diagnosticApi.current,
    refetchOnMount: 'always',
  });
}

export function useProfile() {
  return useQuery({
    queryKey: diagnosticKeys.profile,
    queryFn: diagnosticApi.profile,
    refetchOnMount: 'always',
  });
}

/** Estado do diagnóstico para o início e o perfil: começar, continuar ou ver o perfil. */
export function useDiagnosticStage() {
  const current = useCurrentDiagnostic();
  const profile = useProfile();
  return {
    isLoading: current.isPending || profile.isPending,
    error: current.error ?? profile.error,
    stage: stageOf(current.data ?? null, profile.data ?? null),
    profile: profile.data ?? null,
  };
}
