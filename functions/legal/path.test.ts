import { onRequest } from './[[path]]';

type Context = Parameters<typeof onRequest>[0];

function context(path: string, apiUrl?: string) {
  return {
    request: new Request(`https://kartclub.app${path}`),
    env: { API_URL: apiUrl },
    next: vi.fn(async () => new Response('site 404', { status: 404 })),
  } as unknown as Context;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('legal Pages Function', () => {
  it('serves the document from API_URL', async () => {
    const fetchMock = vi.fn(async () => new Response('<h1>Política</h1>'));
    vi.stubGlobal('fetch', fetchMock);

    const response = await onRequest(
      context('/legal/privacy', 'https://api.kartclub.app'),
    );

    expect(await response.text()).toBe('<h1>Política</h1>');
    expect(fetchMock).toHaveBeenCalledWith(
      new URL('https://api.kartclub.app/legal/privacy'),
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('hands other paths to the site', async () => {
    const ctx = context('/legal/pending', 'https://api.kartclub.app');
    const response = await onRequest(ctx);

    expect(response.status).toBe(404);
    expect(ctx.next).toHaveBeenCalled();
  });
});
