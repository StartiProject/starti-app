import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { mockApi } from '../testing/api-mock';
import { diagnostic, profile, questionnaire, session } from '../testing/fixtures';
import { renderApp } from '../testing/render';

const loggedIn = {
  'POST /api/auth/refresh': { status: 200, body: session() },
  'GET /api/diagnostic/questionnaire': { status: 200, body: questionnaire },
  // Sem recomendação ainda: a aba Início fica no próximo passo do diagnóstico.
  'GET /api/recommendation': { status: 404 },
};
const firstBlockDone = { tempo: { optionId: 'ate-5h', scale: null } };

describe('diagnóstico no app (US-16)', () => {
  it('começa pela introdução e grava cada etapa ao avançar', async () => {
    const api = mockApi({
      ...loggedIn,
      'GET /api/diagnostic/attempts/current': { status: 404 },
      'GET /api/profile': { status: 404 },
      'POST /api/diagnostic/attempts': { status: 201, body: diagnostic() },
      'PUT /api/diagnostic/attempts/d1/answers': {
        status: 200,
        body: diagnostic(firstBlockDone, 2),
      },
    });
    await renderApp('/diagnostico');

    expect(await screen.findByText(/São 3 perguntas rápidas, em 2 etapas/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Começar' }));
    expect(await screen.findByText('Etapa 1 de 2')).toBeTruthy();

    await fireEvent.press(screen.getByRole('radio', { name: 'Até 5 horas' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));

    expect(await screen.findByText('Etapa 2 de 2')).toBeTruthy();
    expect(api.calls.find((c) => c.route.startsWith('PUT'))?.body).toEqual({
      version: 1,
      answers: firstBlockDone,
    });
  });

  it('não avança com pergunta sem resposta', async () => {
    const api = mockApi({
      ...loggedIn,
      'GET /api/diagnostic/attempts/current': { status: 200, body: diagnostic() },
      'GET /api/profile': { status: 404 },
    });
    await renderApp('/diagnostico');

    await fireEvent.press(await screen.findByRole('button', { name: 'Continuar' }));

    expect(await screen.findByText('Escolha uma opção.')).toBeTruthy();
    expect(api.calls.some((c) => c.route.startsWith('PUT'))).toBe(false);
  });

  it('retoma no primeiro bloco incompleto, mesmo em outro aparelho', async () => {
    mockApi({
      ...loggedIn,
      'GET /api/diagnostic/attempts/current': { status: 200, body: diagnostic(firstBlockDone, 2) },
      'GET /api/profile': { status: 404 },
    });
    await renderApp('/diagnostico');

    expect(await screen.findByText('Etapa 2 de 2')).toBeTruthy();
    expect(screen.getByText('Gosto de resolver quebra-cabeças.')).toBeTruthy();
  });

  it('avisa e recarrega quando outro aparelho gravou antes (409)', async () => {
    // A API real: o outro aparelho gravou antes, então a próxima leitura já traz a versão nova.
    let otherDeviceSaved = false;
    mockApi({
      ...loggedIn,
      'GET /api/diagnostic/attempts/current': () =>
        otherDeviceSaved
          ? { status: 200, body: diagnostic(firstBlockDone, 3) }
          : { status: 200, body: diagnostic() },
      'GET /api/profile': { status: 404 },
      'PUT /api/diagnostic/attempts/d1/answers': () => {
        otherDeviceSaved = true;
        return { status: 409, body: { title: 'Conflito.' } };
      },
    });
    await renderApp('/diagnostico');

    await fireEvent.press(await screen.findByRole('radio', { name: 'Mais de 5 horas' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));

    expect(await screen.findByText(/alterado em outro aparelho ou aba/)).toBeTruthy();
    expect(screen.getByText('Etapa 2 de 2')).toBeTruthy();
  });

  it('ao concluir, mostra o perfil com o valor de cada dimensão em texto (US-17)', async () => {
    const answered = {
      ...firstBlockDone,
      logica: { optionId: null, scale: 5 },
      visual: { optionId: null, scale: 2 },
    };
    // Como na API real: depois de concluído, não há diagnóstico em andamento e o perfil existe.
    let completed = false;
    mockApi({
      ...loggedIn,
      'GET /api/diagnostic/attempts/current': () =>
        completed ? { status: 404 } : { status: 200, body: diagnostic(firstBlockDone, 2) },
      'GET /api/profile': () => (completed ? { status: 200, body: profile } : { status: 404 }),
      'PUT /api/diagnostic/attempts/d1/answers': { status: 200, body: diagnostic(answered, 3) },
      'POST /api/diagnostic/attempts/d1/complete': () => {
        completed = true;
        return { status: 200, body: profile };
      },
      // O Worker ainda não calculou as trilhas do diagnóstico que acabou de ser concluído (US-23).
      'GET /api/recommendation': () =>
        completed
          ? { status: 200, body: { status: 'pending', previous: null, chosenTrailOutdated: false } }
          : { status: 404 },
    });
    await renderApp('/diagnostico');

    await fireEvent.press(
      (await screen.findAllByRole('radio', { name: '5, concordo totalmente' }))[0],
    );
    await fireEvent.press(screen.getAllByRole('radio', { name: '2' })[1]);
    await fireEvent.press(screen.getByRole('button', { name: 'Concluir' }));

    expect(await screen.findByText('80 de 100')).toBeTruthy();
    expect(screen.getByText('Onde você se destaca')).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Níveis', selected: true })).toBeTruthy();
    expect(await screen.findByText('Calculando as suas trilhas…')).toBeTruthy();
  });
});

describe('início e níveis (US-17)', () => {
  it.each([
    [404, 404, 'Fazer meu diagnóstico'],
    [200, 404, 'Continuar o diagnóstico'],
    [404, 200, 'Ver meus níveis'],
  ])(
    'com diagnóstico %s e perfil %s, o botão é "%s"',
    async (currentStatus, profileStatus, action) => {
      mockApi({
        ...loggedIn,
        'GET /api/diagnostic/attempts/current': { status: currentStatus, body: diagnostic() },
        'GET /api/profile': { status: profileStatus, body: profile },
      });
      await renderApp('/inicio');

      expect(await screen.findByRole('button', { name: action })).toBeTruthy();
    },
  );

  it('refazer começa um diagnóstico novo', async () => {
    let started = false;
    const api = mockApi({
      ...loggedIn,
      'GET /api/diagnostic/attempts/current': () =>
        started ? { status: 200, body: diagnostic() } : { status: 404 },
      'GET /api/profile': { status: 200, body: profile },
      'POST /api/diagnostic/attempts': () => {
        started = true;
        return { status: 201, body: diagnostic() };
      },
    });
    await renderApp('/niveis');

    await fireEvent.press(await screen.findByRole('button', { name: 'Refazer o diagnóstico' }));

    expect(await screen.findByText('Etapa 1 de 2')).toBeTruthy();
    await waitFor(() =>
      expect(api.calls.some((c) => c.route === 'POST /api/diagnostic/attempts')).toBe(true),
    );
  });
});
