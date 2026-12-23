import { api } from '../api/client';
import { isNative } from '../../config';
import type { AuthResponse, LoginRequest, RegisterRequest, User } from './types';

const noRetry = { retryOnUnauthorized: false } as const;

export const authApi = {
  register: (body: RegisterRequest) =>
    api<AuthResponse>('/api/auth/register', { method: 'POST', body, ...noRetry }),
  login: (body: LoginRequest) =>
    api<AuthResponse>('/api/auth/login', { method: 'POST', body, ...noRetry }),
  /** Na web o token vai no cookie; no celular, no corpo. */
  refresh: (refreshToken: string | null) =>
    api<AuthResponse>('/api/auth/refresh', {
      method: 'POST',
      body: isNative ? { refreshToken } : undefined,
      ...noRetry,
    }),
  logout: (refreshToken: string | null) =>
    api<void>('/api/auth/logout', {
      method: 'POST',
      body: isNative ? { refreshToken } : undefined,
      ...noRetry,
    }),
  /** Responde `202` exista a conta ou não (US-30). */
  requestPasswordReset: (email: string) =>
    api<void>('/api/auth/password-reset', { method: 'POST', body: { email }, ...noRetry }),
  confirmPasswordReset: (token: string, newPassword: string) =>
    api<void>('/api/auth/password-reset/confirm', {
      method: 'POST',
      body: { token, newPassword },
      ...noRetry,
    }),
  acceptTerms: (termsVersion: string) =>
    api<User>('/api/me/consents', { method: 'POST', body: { termsVersion } }),
};
