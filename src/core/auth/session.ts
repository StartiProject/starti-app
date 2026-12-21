import { setTokenSource } from '../api/client';
import { startiApi } from '../../redux/api/startiApi';
import { signedIn, signedOut, userUpdated } from '../../redux/slice/authSlice';
import type { AppDispatch } from '../../redux/store';
import { authApi } from './auth-api';
import { refreshTokenStore } from './refresh-token-store';
import type { AuthResponse, LoginRequest, RegisterRequest, User } from './types';

export interface Session {
  /** Recupera a sessão ao abrir o app, com o token de renovação. */
  restore(): Promise<void>;
  login(body: LoginRequest): Promise<User>;
  register(body: RegisterRequest): Promise<User>;
  logout(): Promise<void>;
  acceptTerms(termsVersion: string): Promise<User>;
}

/**
 * Sessão da pessoa usuária. O token de acesso fica só em memória, aqui dentro; o de renovação, no armazenamento
 * seguro do celular (ADR 0015) ou no cookie HttpOnly da API na web (ADR 0005). O Redux guarda quem está logado.
 */
export function createSession(dispatch: AppDispatch): Session {
  let accessToken: string | null = null;
  let refreshInFlight: Promise<string | null> | null = null;

  const start = async (response: AuthResponse) => {
    accessToken = response.accessToken;
    await refreshTokenStore.save(response.refreshToken);
    dispatch(signedIn(response.user));
    return response.user;
  };

  const end = async () => {
    accessToken = null;
    await refreshTokenStore.clear();
    dispatch(startiApi.util.resetApiState());
    dispatch(signedOut());
  };

  /**
   * A API gira o token a cada renovação: duas renovações em paralelo derrubariam a sessão por "reuso".
   * Por isso chamadas simultâneas compartilham a mesma promessa.
   */
  const refresh = (): Promise<string | null> => {
    refreshInFlight ??= (async () => {
      try {
        const response = await authApi.refresh(await refreshTokenStore.read());
        await start(response);
        return response.accessToken;
      } catch {
        await end();
        return null;
      } finally {
        refreshInFlight = null;
      }
    })();
    return refreshInFlight;
  };

  setTokenSource({ accessToken: () => accessToken, refresh });

  return {
    restore: async () => void (await refresh()),
    login: async (body) => start(await authApi.login(body)),
    register: async (body) => start(await authApi.register(body)),
    logout: async () => {
      try {
        await authApi.logout(await refreshTokenStore.read());
      } catch {
        // Sair sem sessão válida não é erro: a sessão local acaba do mesmo jeito.
      }
      await end();
    },
    acceptTerms: async (termsVersion) => {
      const updated = await authApi.acceptTerms(termsVersion);
      dispatch(userUpdated(updated));
      return updated;
    },
  };
}
