/**
 * Simula a API nos testes: cada rota ("MÉTODO /caminho") responde com status e corpo, ou com uma função
 * que recebe o corpo enviado. Guarda as chamadas para os testes conferirem.
 */
type Reply = { status: number; body?: unknown };
type Handler = Reply | ((body: unknown) => Reply);

export interface ApiMock {
  calls: { route: string; body: unknown; headers: Record<string, string> }[];
  on(route: string, handler: Handler): void;
}

export function mockApi(routes: Record<string, Handler> = {}): ApiMock {
  const table = new Map(Object.entries(routes));
  const calls: ApiMock['calls'] = [];

  globalThis.fetch = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input), 'http://localhost');
    const route = `${init?.method ?? 'GET'} ${url.pathname}`;
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ route, body, headers: (init?.headers ?? {}) as Record<string, string> });

    const handler = table.get(route);
    if (!handler)
      return new Response(JSON.stringify({ title: `Sem simulação: ${route}` }), { status: 500 });
    const reply = typeof handler === 'function' ? handler(body) : handler;
    // Como na API: sucesso sem corpo (202, 204) chega vazio, não como `{}`.
    if (reply.body === undefined && reply.status < 400)
      return new Response(null, { status: reply.status });
    return new Response(JSON.stringify(reply.body ?? {}), {
      status: reply.status,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  return { calls, on: (route, handler) => void table.set(route, handler) };
}
