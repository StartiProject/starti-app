import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { mockApi } from '../testing/api-mock';
import { profile, session } from '../testing/fixtures';
import { renderApp } from '../testing/render';

const anonymous = { 'POST /api/auth/refresh': { status: 401 } };
const SENT = /Se houver uma conta com esse e-mail, enviamos um link/;
const INVALID = 'Este link não vale mais. Peça um novo para trocar a senha.';

const fill = async (label: string, value: string) =>
  fireEvent.changeText(await screen.findByLabelText(label), value);

describe('esqueci a senha (US-30)', () => {
  it.each(['ana@example.com', 'ninguem@example.com'])(
    'o login leva ao pedido, e a resposta é a mesma com ou sem conta (%s)',
    async (email) => {
      const api = mockApi({ ...anonymous, 'POST /api/auth/password-reset': { status: 202 } });
      await renderApp('/');

      await fireEvent.press(await screen.findByRole('link', { name: 'Esqueci a senha' }));
      await fill('E-mail', email);
      await fireEvent.press(screen.getByRole('button', { name: 'Enviar o link' }));

      expect(await screen.findByText(SENT)).toBeTruthy();
      expect(api.calls.find((c) => c.route === 'POST /api/auth/password-reset')?.body).toEqual({
        email,
      });

      await fireEvent.press(screen.getByRole('button', { name: 'Voltar para o login' }));
      expect(await screen.findByRole('button', { name: 'Acessar' })).toBeTruthy();
    },
  );

  it('mostra o aviso da API quando o limite de pedidos acaba (429)', async () => {
    mockApi({
      ...anonymous,
      'POST /api/auth/password-reset': {
        status: 429,
        body: { title: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.' },
      },
    });
    await renderApp('/esqueci-senha');

    await fill('E-mail', 'ana@example.com');
    await fireEvent.press(screen.getByRole('button', { name: 'Enviar o link' }));

    expect(await screen.findByText(/Muitas tentativas/)).toBeTruthy();
    expect(screen.queryByText(SENT)).toBeNull();
  });
});

describe('nova senha pelo link (US-30)', () => {
  it('troca a senha com o token do endereço e volta para o login', async () => {
    const api = mockApi({ ...anonymous, 'POST /api/auth/password-reset/confirm': { status: 204 } });
    await renderApp('/redefinir-senha?token=abc-123');

    await fill('Senha nova', 'senhanova2027');
    await fill('Repita a senha nova', 'senhanova2027');
    await fireEvent.press(screen.getByRole('button', { name: 'Trocar a senha' }));

    expect(await screen.findByText(/Senha trocada/)).toBeTruthy();
    expect(api.calls.find((c) => c.route.endsWith('/confirm'))?.body).toEqual({
      token: 'abc-123',
      newPassword: 'senhanova2027',
    });
    await fireEvent.press(screen.getByRole('button', { name: 'Ir para o login' }));
    expect(await screen.findByRole('button', { name: 'Acessar' })).toBeTruthy();
  });

  it('recusa senha fraca ou diferente antes de enviar', async () => {
    const api = mockApi(anonymous);
    await renderApp('/redefinir-senha?token=abc-123');

    await fill('Senha nova', 'abcdefgh');
    await fill('Repita a senha nova', 'outra');
    await fireEvent.press(screen.getByRole('button', { name: 'Trocar a senha' }));

    expect(await screen.findByText('Use letras e números na senha.')).toBeTruthy();
    expect(screen.getByText('As duas senhas precisam ser iguais.')).toBeTruthy();
    expect(api.calls.some((c) => c.route.endsWith('/confirm'))).toBe(false);
  });

  it('mostra o erro de senha que vem da API', async () => {
    mockApi({
      ...anonymous,
      'POST /api/auth/password-reset/confirm': {
        status: 400,
        body: {
          title: 'Dados inválidos.',
          errors: { NewPassword: ['Escolha uma senha mais forte.'] },
        },
      },
    });
    await renderApp('/redefinir-senha?token=abc-123');

    await fill('Senha nova', 'senhanova2027');
    await fill('Repita a senha nova', 'senhanova2027');
    await fireEvent.press(screen.getByRole('button', { name: 'Trocar a senha' }));

    expect(await screen.findByText('Escolha uma senha mais forte.')).toBeTruthy();
  });

  it('link usado, vencido ou inventado: avisa e oferece pedir outro', async () => {
    mockApi({
      ...anonymous,
      'POST /api/auth/password-reset/confirm': {
        status: 400,
        body: {
          title: 'Dados inválidos.',
          code: 'auth.reset_link_invalid',
          errors: { token: [INVALID] },
        },
      },
    });
    await renderApp('/redefinir-senha?token=velho');

    await fill('Senha nova', 'senhanova2027');
    await fill('Repita a senha nova', 'senhanova2027');
    await fireEvent.press(screen.getByRole('button', { name: 'Trocar a senha' }));

    expect(await screen.findByText(INVALID)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Pedir um novo link' }));
    expect(await screen.findByRole('button', { name: 'Enviar o link' })).toBeTruthy();
  });

  it('endereço sem token já mostra que o link não vale', async () => {
    mockApi(anonymous);
    await renderApp('/redefinir-senha');

    expect(await screen.findByText(INVALID)).toBeTruthy();
    expect(screen.queryByLabelText('Senha nova')).toBeNull();
  });

  it('com a pessoa logada, o link abre a tela e a troca encerra a sessão aqui também', async () => {
    const api = mockApi({
      'POST /api/auth/refresh': { status: 200, body: session() },
      'GET /api/diagnostic/attempts/current': { status: 404 },
      'GET /api/profile': { status: 200, body: profile },
      'GET /api/recommendation': { status: 404 },
      'POST /api/auth/password-reset/confirm': { status: 204 },
      'POST /api/auth/logout': { status: 204 },
    });
    await renderApp('/redefinir-senha?token=abc-123');

    await fill('Senha nova', 'senhanova2027');
    await fill('Repita a senha nova', 'senhanova2027');
    await fireEvent.press(screen.getByRole('button', { name: 'Trocar a senha' }));

    expect(await screen.findByText(/Senha trocada/)).toBeTruthy();
    await waitFor(() =>
      expect(api.calls.some((c) => c.route === 'POST /api/auth/logout')).toBe(true),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Ir para o login' }));
    expect(await screen.findByRole('button', { name: 'Acessar' })).toBeTruthy();
  });
});
