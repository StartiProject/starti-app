import { useCurrentDiagnosticQuery, useProfileQuery } from '../../redux/api/startiApi';
import { stageOf } from './rules';

/**
 * Estado do diagnóstico para o início e os níveis: começar, continuar ou ver o perfil. Recarrega ao abrir a
 * tela, porque o estado pode ter mudado em outro aparelho.
 */
export function useDiagnosticStage() {
  const current = useCurrentDiagnosticQuery(undefined, { refetchOnMountOrArgChange: true });
  const profile = useProfileQuery(undefined, { refetchOnMountOrArgChange: true });
  return {
    isLoading: current.isLoading || profile.isLoading,
    error: current.error ?? profile.error,
    stage: stageOf(current.data ?? null, profile.data ?? null),
    profile: profile.data ?? null,
  };
}
