import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';
import { mockApi } from '../testing/api-mock';
import { diagnostic, profile, session, user } from '../testing/fixtures';
import { renderApp } from '../testing/render';

const anonymous = { 'POST /api/auth/refresh': { status: 401 } };
const diagnosticRoutes = {
  'GET /api/diagnostic/attempts/current': { status: 404 },
  'GET /api/profile': { status: 404 },
};

describe('contas no app (US-15)', () => {
  it('o cadastro abre pelo "cadastre-se" da tela de login', async () => {
    mockApi(anonymous);
    await renderApp('/');

    await fireEvent.press(await screen.findByRole('link', { name: 'cadastre-se :)' }));

    expect(await screen.findByRole('button', { name: 'Criar conta' })).toBeTruthy();
  });

  it('quem não está logado vai para o login e volta para onde queria ir', async () => {
    const api = mockApi({
      ...anonymous,
      ...diagnosticRoutes,
      'POST /api/auth/login': { status: 200, body: session() },
    });
    await renderApp('/niveis');

    await fireEvent.changeText(await screen.findByLabelText('E-mail'), 'ana@example.com');
    await fireEvent.changeText(screen.getByLabelText('Senha'), 'startti2026');
    await fireEvent.press(screen.getByRole('button', { name: 'Acessar' }));

    expect(await screen.findByText(/aparecem aqui depois que você concluir/)).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Níveis', selected: true })).toBeTruthy();
    expect(api.calls.find((c) => c.route === 'POST /api/auth/login')?.body).toEqual({
      email: 'ana@example.com',
      password: 'startti2026',
    });
    // No celular, o token de renovação fica no armazenamento seguro (ADR 0015).
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('startti.refresh-token', 'refresh-1');
  });

  it('login errado mostra a mensagem da API sem dizer se o e-mail existe', async () => {
    mockApi({
      ...anonymous,
      'POST /api/auth/login': { status: 401, body: { title: 'E-mail ou senha incorretos.' } },
    });
    await renderApp('/entrar');

    await fireEvent.changeText(await screen.findByLabelText('E-mail'), 'ana@example.com');
    await fireEvent.changeText(screen.getByLabelText('Senha'), 'errada123');
    await fireEvent.press(screen.getByRole('button', { name: 'Acessar' }));

    expect(await screen.findByText('E-mail ou senha incorretos.')).toBeTruthy();
  });

  it('o cadastro valida antes de enviar e mostra o erro da API no campo', async () => {
    const api = mockApi({
      ...anonymous,
      'POST /api/auth/register': {
        status: 400,
        body: { title: 'Dados inválidos.', errors: { Email: ['Este e-mail não pode ser usado.'] } },
      },
    });
    await renderApp('/cadastro');

    await fireEvent.press(await screen.findByRole('button', { name: 'Criar conta' }));
    expect(await screen.findByText('Informe o seu nome.')).toBeTruthy();
    expect(screen.getByText('A senha precisa ter pelo menos 8 caracteres.')).toBeTruthy();
    expect(screen.getByText('Para criar a conta, aceite os termos.')).toBeTruthy();
    expect(api.calls.some((c) => c.route === 'POST /api/auth/register')).toBe(false);

    await fireEvent.changeText(screen.getByLabelText('Nome'), 'Ana Silva');
    await fireEvent.changeText(screen.getByLabelText('E-mail'), 'ana@example.com');
    await fireEvent.changeText(screen.getByLabelText('Senha'), 'startti2026');
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Tenho 18 anos ou mais' }));
    await fireEvent.press(
      screen.getByRole('checkbox', { name: 'Aceito os termos de uso e a política de privacidade' }),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Criar conta' }));

    expect(await screen.findByText('Este e-mail não pode ser usado.')).toBeTruthy();
    expect(api.calls.find((c) => c.route === 'POST /api/auth/register')?.body).toMatchObject({
      acceptedTermsVersion: '2027-01',
      isAdult: true,
    });
  });

  it('com termos pendentes, só segue depois do novo aceite (US-13)', async () => {
    const api = mockApi({
      'POST /api/auth/refresh': { status: 200, body: session({ pendingTermsVersion: '2027-01' }) },
      'POST /api/me/consents': { status: 200, body: user },
      ...diagnosticRoutes,
    });
    await renderApp('/inicio');

    await fireEvent.press(await screen.findByRole('button', { name: 'Aceitar e continuar' }));
    expect(await screen.findByText('Para continuar, aceite os termos.')).toBeTruthy();

    await fireEvent.press(
      screen.getByRole('checkbox', { name: 'Aceito os termos da versão 2027-01' }),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Aceitar e continuar' }));

    expect(await screen.findByText('Olá, Ana!')).toBeTruthy();
    expect(api.calls.find((c) => c.route === 'POST /api/me/consents')?.body).toEqual({
      termsVersion: '2027-01',
    });
  });

  it('sair revoga a sessão na API e apaga o token do aparelho', async () => {
    const api = mockApi({
      'POST /api/auth/refresh': { status: 200, body: session() },
      'POST /api/auth/logout': { status: 204 },
      'GET /api/diagnostic/attempts/current': { status: 200, body: diagnostic() },
      'GET /api/profile': { status: 200, body: profile },
    });
    await SecureStore.setItemAsync('startti.refresh-token', 'refresh-0');
    await renderApp('/perfil');

    await fireEvent.press(await screen.findByRole('button', { name: 'Sair' }));

    expect(await screen.findByRole('button', { name: 'Acessar' })).toBeTruthy();
    await waitFor(() =>
      expect(api.calls.find((c) => c.route === 'POST /api/auth/logout')?.body).toEqual({
        refreshToken: 'refresh-1',
      }),
    );
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('startti.refresh-token');
  });
});
