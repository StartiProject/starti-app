import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { setTokenSource } from '../api/client';
import { authApi } from './auth-api';
import { refreshTokenStore } from './refresh-token-store';
import type { AuthResponse, LoginRequest, RegisterRequest, User } from './types';

type Status = 'restoring' | 'anonymous' | 'authenticated';

interface AuthContextValue {
  status: Status;
  user: User | null;
  login(body: LoginRequest): Promise<User>;
  register(body: RegisterRequest): Promise<User>;
  logout(): Promise<void>;
  acceptTerms(termsVersion: string): Promise<User>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Sessão da pessoa usuária. O token de acesso fica só em memória. Ao abrir o app, a sessão é recuperada com o
 * token de renovação: na web pelo cookie HttpOnly (ADR 0005), no celular pelo armazenamento seguro (ADR 0015).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<Status>('restoring');
  const [user, setUser] = useState<User | null>(null);
  const accessToken = useRef<string | null>(null);
  const refreshInFlight = useRef<Promise<string | null> | null>(null);

  const start = useCallback(async (response: AuthResponse) => {
    accessToken.current = response.accessToken;
    await refreshTokenStore.save(response.refreshToken);
    setUser(response.user);
    setStatus('authenticated');
    return response.user;
  }, []);

  const end = useCallback(async () => {
    accessToken.current = null;
    await refreshTokenStore.clear();
    queryClient.clear();
    setUser(null);
    setStatus('anonymous');
  }, [queryClient]);

  /**
   * A API gira o token a cada renovação: duas renovações em paralelo derrubariam a sessão por "reuso".
   * Por isso chamadas simultâneas compartilham a mesma promessa.
   */
  const refresh = useCallback((): Promise<string | null> => {
    refreshInFlight.current ??= (async () => {
      try {
        const response = await authApi.refresh(await refreshTokenStore.read());
        await start(response);
        return response.accessToken;
      } catch {
        await end();
        return null;
      } finally {
        refreshInFlight.current = null;
      }
    })();
    return refreshInFlight.current;
  }, [start, end]);

  useEffect(() => {
    setTokenSource({ accessToken: () => accessToken.current, refresh });
    void refresh();
    return () => setTokenSource(null);
  }, [refresh]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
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
        setUser(updated);
        return updated;
      },
    }),
    [status, user, start, end],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth precisa estar dentro de <AuthProvider>.');
  return context;
}

/** Aceita só caminhos internos em `voltar`, para o link não virar um redirecionamento aberto. */
export function safeReturnPath(value: string | string[] | undefined, fallback = '/inicio'): string {
  const path = Array.isArray(value) ? value[0] : value;
  if (!path || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) {
    return fallback;
  }
  return path;
}
