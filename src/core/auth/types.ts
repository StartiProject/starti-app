/** Versão dos termos exibida no app. Sobe junto com `Terms:CurrentVersion` na API. */
export const TERMS_VERSION = '2027-01';

export type Role = 'member' | 'curator';

export interface User {
  id: string;
  name: string;
  email: string;
  /** Preenchido quando a pessoa precisa aceitar uma versão nova dos termos (US-13). */
  pendingTermsVersion: string | null;
  role: Role;
}

export interface AuthResponse {
  accessToken: string;
  expiresAt: string;
  user: User;
  /** Só no app nativo (ADR 0015). */
  refreshToken?: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  isAdult: boolean;
  acceptedTermsVersion: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}
