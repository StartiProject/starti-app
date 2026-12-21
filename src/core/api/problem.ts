/** Erro da API no formato Problem Details (RFC 9457), com `code` e o primeiro erro de cada campo. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code?: string,
    readonly fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const GENERIC_ERROR = 'Não foi possível concluir agora. Tente de novo em instantes.';

export async function toApiError(response: Response): Promise<ApiError> {
  let body: { title?: string; code?: string; errors?: Record<string, string[]> } = {};
  try {
    body = await response.json();
  } catch {
    // Corpo vazio ou que não é JSON: fica a mensagem genérica.
  }
  const fieldErrors: Record<string, string> = {};
  for (const [field, messages] of Object.entries(body.errors ?? {})) {
    if (messages.length) fieldErrors[field.charAt(0).toLowerCase() + field.slice(1)] = messages[0];
  }
  return new ApiError(response.status, body.title ?? GENERIC_ERROR, body.code, fieldErrors);
}

/**
 * Mensagem para mostrar na tela, venha o erro da API, da rede ou do cache do Redux (que guarda só
 * `{ status, message }`).
 */
export function messageOf(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (typeof error === 'object' && error !== null && 'status' in error && 'message' in error) {
    return typeof error.message === 'string' ? error.message : GENERIC_ERROR;
  }
  return GENERIC_ERROR;
}
