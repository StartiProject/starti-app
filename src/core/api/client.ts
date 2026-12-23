import { apiBaseUrl, fetchCredentials, isNative } from '../../config';
import { ApiError, toApiError } from './problem';

/** Quem cuida da sessão (o AuthProvider) diz ao cliente qual é o token e como renová-lo. */
export interface TokenSource {
  accessToken(): string | null;
  /** Renova a sessão e devolve o token novo, ou `null` se ela acabou. */
  refresh(): Promise<string | null>;
}

let tokens: TokenSource | null = null;

export function setTokenSource(source: TokenSource | null): void {
  tokens = source;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT';
  body?: unknown;
  /** Rotas de autenticação não tentam renovar a sessão num 401. */
  retryOnUnauthorized?: boolean;
}

/**
 * Chamada à API com o token de acesso. Num 401, renova a sessão uma vez e repete a chamada.
 * No celular, o cabeçalho `X-StartTI-Client: native` faz a API usar o corpo em vez do cookie (ADR 0015).
 */
export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, retryOnUnauthorized = true } = options;

  const send = (accessToken: string | null) => {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    if (isNative) headers['X-StartTI-Client'] = 'native';
    return fetch(`${apiBaseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: fetchCredentials,
    });
  };

  let response = await send(tokens?.accessToken() ?? null);
  if (response.status === 401 && retryOnUnauthorized && tokens) {
    const renewed = await tokens.refresh();
    if (renewed) response = await send(renewed);
  }

  if (!response.ok) throw await toApiError(response);
  // 202 e 204 da API vêm sem corpo.
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** 404 nas rotas de "atual" quer dizer "ainda não existe", não erro. */
export async function orNullOnNotFound<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
