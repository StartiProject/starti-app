import { screen } from '@testing-library/react-native';
import { mockApi } from '../testing/api-mock';
import { session } from '../testing/fixtures';
import { renderApp } from '../testing/render';

type HostNode =
  string | { type: string; props: Record<string, unknown>; children: HostNode[] | null };

describe('layout das abas', () => {
  it('o cabeçalho e o rodapé não passam top/bottom como prop para a View nativa', async () => {
    // Na nova arquitetura do React Native, `top` e `bottom` nas props da View viram posição:
    // o cabeçalho descia e o rodapé subia o tamanho da área de segurança no iPhone.
    mockApi({
      'POST /api/auth/refresh': { status: 200, body: session() },
      'GET /api/diagnostic/attempts/current': { status: 404 },
      'GET /api/profile': { status: 404 },
    });
    await renderApp('/inicio');
    expect(await screen.findByRole('tab', { name: 'Início', selected: true })).toBeTruthy();

    const offenders: string[] = [];
    const walk = (node: HostNode | HostNode[] | null): void => {
      if (!node || typeof node === 'string') return;
      if (Array.isArray(node)) return node.forEach(walk);
      if (node.type === 'View' && ('top' in node.props || 'bottom' in node.props)) {
        offenders.push(JSON.stringify({ top: node.props.top, bottom: node.props.bottom }));
      }
      (node.children ?? []).forEach(walk);
    };
    walk(screen.toJSON() as HostNode | HostNode[] | null);
    expect(offenders).toEqual([]);
  });
});
