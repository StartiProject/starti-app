import { mockApi } from '../../testing/api-mock';
import { api, setTokenSource } from './client';
import { ApiError } from './problem';

afterEach(() => setTokenSource(null));

describe('cliente da API', () => {
  it('renova a sessão num 401 e repete a chamada com o token novo', async () => {
    let attempts = 0;
    const mock = mockApi({
      'GET /api/me': () =>
        ++attempts === 1 ? { status: 401 } : { status: 200, body: { ok: true } },
    });
    const refresh = jest.fn(async () => 'token-novo');
    setTokenSource({ accessToken: () => 'token-velho', refresh });

    await expect(api('/api/me')).resolves.toEqual({ ok: true });

    expect(refresh).toHaveBeenCalledTimes(1);
    expect(mock.calls[1].headers.Authorization).toBe('Bearer token-novo');
  });

  it('aceita resposta de sucesso sem corpo, como o 202 do pedido de recuperação', async () => {
    mockApi({ 'POST /api/auth/password-reset': { status: 202 } });

    await expect(
      api('/api/auth/password-reset', { method: 'POST', body: { email: 'a@b.c' } }),
    ).resolves.toBeUndefined();
  });

  it('identifica o app nativo para a API usar o corpo em vez do cookie', async () => {
    const mock = mockApi({ 'GET /api/me': { status: 200, body: {} } });

    await api('/api/me');

    expect(mock.calls[0].headers['X-StartTI-Client']).toBe('native');
  });

  it('transforma Problem Details em erro com mensagem por campo', async () => {
    mockApi({
      'POST /api/auth/register': {
        status: 400,
        body: { title: 'Dados inválidos.', errors: { Email: ['Informe um e-mail válido.'] } },
      },
    });

    const error = await api<never>('/api/auth/register', { method: 'POST', body: {} }).catch(
      (e: unknown) => e as ApiError,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(400);
    expect(error.fieldErrors).toEqual({ email: 'Informe um e-mail válido.' });
  });
});
