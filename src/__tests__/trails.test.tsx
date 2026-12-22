import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { recommendationPolling } from '../core/recommendation/useRecommendation';
import type { Recommendation, RecommendedTrail } from '../core/recommendation/types';
import { mockApi } from '../testing/api-mock';
import { profile, questionnaire, session } from '../testing/fixtures';
import { renderApp } from '../testing/render';

const loggedIn = {
  'POST /api/auth/refresh': { status: 200, body: session() },
  'GET /api/diagnostic/questionnaire': { status: 200, body: questionnaire },
  'GET /api/diagnostic/attempts/current': { status: 404 },
  'GET /api/profile': { status: 200, body: profile },
};

const trail = (id: string, name: string, affinity: number): RecommendedTrail => ({
  id,
  name,
  description: `Descrição de ${name}.`,
  affinity,
  reasons: [{ dimensionId: 'logica', name: 'Lógica', score: 80 }],
});

const backEnd = trail('back-end', 'Back-end', 78);
const dados = trail('dados', 'Dados', 70);
const qualidade = trail('qualidade', 'Qualidade', 64);

const ready = (overrides: Partial<Recommendation> = {}): Recommendation => ({
  status: 'ready',
  diagnosticId: 'd1',
  createdAt: '2027-01-01T00:00:00Z',
  balanced: false,
  trails: [backEnd, dados, qualidade],
  previous: null,
  chosenTrailId: null,
  chosenTrailName: null,
  chosenTrailOutdated: false,
  ...overrides,
});

const pending = (overrides: Partial<Recommendation> = {}): Recommendation => ({
  ...ready(),
  status: 'pending',
  diagnosticId: null,
  createdAt: null,
  balanced: null,
  trails: null,
  ...overrides,
});

const recommendationCalls = (api: ReturnType<typeof mockApi>) =>
  api.calls.filter((c) => c.route === 'GET /api/recommendation').length;

beforeEach(() => {
  recommendationPolling.intervalMs = 20;
  recommendationPolling.timeoutMs = 2000;
});

describe('trilhas na aba Níveis (US-23)', () => {
  it('mostra "calculando" e repete a consulta até a recomendação ficar pronta', async () => {
    let calls = 0;
    mockApi({
      ...loggedIn,
      'GET /api/recommendation': () => {
        calls += 1;
        return { status: 200, body: calls < 3 ? pending() : ready() };
      },
    });
    await renderApp('/niveis');

    expect(await screen.findByText('Calculando as suas trilhas…')).toBeTruthy();
    expect(await screen.findByText('Back-end')).toBeTruthy();
    expect(screen.queryByText('Calculando as suas trilhas…')).toBeNull();
    expect(calls).toBeGreaterThanOrEqual(3);
  });

  it('lista as trilhas da que mais combina para a que menos, com os motivos', async () => {
    mockApi({ ...loggedIn, 'GET /api/recommendation': { status: 200, body: ready() } });
    await renderApp('/niveis');

    expect(await screen.findByText('Trilhas para você')).toBeTruthy();
    const names = screen.getAllByRole('header').map((h) => h.props.children);
    expect(names.filter((n) => ['Back-end', 'Dados', 'Qualidade'].includes(n))).toEqual([
      'Back-end',
      'Dados',
      'Qualidade',
    ]);
    expect(screen.getByText('1º · afinidade 78 de 100')).toBeTruthy();
    expect(screen.getByText('Descrição de Back-end.')).toBeTruthy();
    expect(screen.getAllByText('Lógica · 80')).toHaveLength(3);
  });

  it('avisa quando o perfil está equilibrado', async () => {
    mockApi({
      ...loggedIn,
      'GET /api/recommendation': { status: 200, body: ready({ balanced: true, trails: [dados] }) },
    });
    await renderApp('/niveis');

    expect(await screen.findByText(/O seu perfil está equilibrado/)).toBeTruthy();
    expect(screen.getByText('Dados')).toBeTruthy();
  });

  it('para de esperar depois do tempo limite e avisa, sem erro', async () => {
    recommendationPolling.timeoutMs = 150;
    const api = mockApi({
      ...loggedIn,
      'GET /api/recommendation': { status: 200, body: pending() },
    });
    await renderApp('/niveis');

    expect(
      await screen.findByText('As trilhas ainda estão sendo calculadas. Volte daqui a pouco.'),
    ).toBeTruthy();
    const after = recommendationCalls(api);
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(recommendationCalls(api)).toBe(after);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('mostra a recomendação anterior enquanto a nova é calculada, sem a escolha', async () => {
    recommendationPolling.timeoutMs = 60000;
    mockApi({
      ...loggedIn,
      'GET /api/recommendation': {
        status: 200,
        body: pending({
          previous: {
            diagnosticId: 'd0',
            createdAt: '2026-12-01T00:00:00Z',
            balanced: false,
            trails: [qualidade],
          },
        }),
      },
    });
    await renderApp('/niveis');

    expect(await screen.findByText('Calculando as suas trilhas…')).toBeTruthy();
    expect(screen.getByText('Qualidade')).toBeTruthy();
    expect(screen.getByText(/trilhas do seu diagnóstico anterior/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Seguir esta trilha' })).toBeNull();
  });
});

describe('escolha da trilha (US-24)', () => {
  it('segue uma trilha: ela fica marcada e aparece na aba Início', async () => {
    const api = mockApi({
      ...loggedIn,
      'GET /api/recommendation': { status: 200, body: ready() },
      'PUT /api/recommendation/choice': { status: 204 },
    });
    await renderApp('/niveis');

    await screen.findByText('Back-end');
    expect(screen.getAllByRole('button', { name: 'Seguir esta trilha' })).toHaveLength(3);
    await fireEvent.press(screen.getAllByRole('button', { name: 'Seguir esta trilha' })[1]);

    expect(await screen.findByText('Sua trilha atual')).toBeTruthy();
    expect(api.calls.find((c) => c.route === 'PUT /api/recommendation/choice')?.body).toEqual({
      trailId: 'dados',
    });
    expect(screen.getAllByRole('button', { name: 'Seguir esta trilha' })).toHaveLength(2);

    // A aba Início lê de novo da API, que agora devolve a escolha.
    api.on('GET /api/recommendation', {
      status: 200,
      body: ready({ chosenTrailId: 'dados', chosenTrailName: 'Dados' }),
    });
    await fireEvent.press(screen.getByRole('tab', { name: 'Início' }));
    expect(await screen.findByText('Sua trilha: Dados')).toBeTruthy();
  });

  it('troca a trilha atual sem perguntar de novo', async () => {
    const api = mockApi({
      ...loggedIn,
      'GET /api/recommendation': {
        status: 200,
        body: ready({ chosenTrailId: 'back-end', chosenTrailName: 'Back-end' }),
      },
      'PUT /api/recommendation/choice': { status: 204 },
    });
    await renderApp('/niveis');

    await screen.findByText('Sua trilha atual');
    await fireEvent.press(screen.getAllByRole('button', { name: 'Seguir esta trilha' })[1]);

    await waitFor(() =>
      expect(api.calls.find((c) => c.route === 'PUT /api/recommendation/choice')?.body).toEqual({
        trailId: 'qualidade',
      }),
    );
    expect(await screen.findByLabelText('Trilha 1: Back-end')).toBeTruthy();
    expect(screen.getAllByText('Sua trilha atual')).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: 'Seguir esta trilha' })).toHaveLength(2);
  });

  it('mostra o erro da API quando a escolha é recusada', async () => {
    mockApi({
      ...loggedIn,
      'GET /api/recommendation': { status: 200, body: ready() },
      'PUT /api/recommendation/choice': {
        status: 400,
        body: { title: 'Escolha uma das trilhas recomendadas.' },
      },
    });
    await renderApp('/niveis');

    await fireEvent.press(
      (await screen.findAllByRole('button', { name: 'Seguir esta trilha' }))[0],
    );

    expect(await screen.findByText('Escolha uma das trilhas recomendadas.')).toBeTruthy();
    expect(screen.queryByText('Sua trilha atual')).toBeNull();
  });

  it('avisa quando a trilha atual saiu da recomendação nova', async () => {
    mockApi({
      ...loggedIn,
      'GET /api/recommendation': {
        status: 200,
        body: ready({ chosenTrailId: 'ux', chosenTrailName: 'UX', chosenTrailOutdated: true }),
      },
    });
    await renderApp('/niveis');

    expect(
      await screen.findByText(/Sua trilha atual \(UX\) não está\s+entre as novas recomendações/),
    ).toBeTruthy();

    await fireEvent.press(screen.getByRole('tab', { name: 'Início' }));
    expect(await screen.findByText('Sua trilha: UX')).toBeTruthy();
    expect(screen.getByText(/Ela não está entre as recomendações/)).toBeTruthy();
  });

  it('pede para escolher na aba Início quando ainda não há trilha', async () => {
    mockApi({ ...loggedIn, 'GET /api/recommendation': { status: 200, body: ready() } });
    await renderApp('/inicio');

    await fireEvent.press(await screen.findByRole('button', { name: 'Escolha a sua trilha' }));

    expect(await screen.findByText('Trilhas para você')).toBeTruthy();
  });
});
