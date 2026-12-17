import worker, { type Env } from './index';

type FetchArgs = Parameters<typeof worker.fetch>;

function call(path: string, apiUrl?: string) {
  const assets = vi.fn(async () => new Response('site 404', { status: 404 }));
  const env = { API_URL: apiUrl, ASSETS: { fetch: assets } } as unknown as Env;
  const request = new Request(`https://kartclub.app${path}`);
  const response = worker.fetch(request as unknown as FetchArgs[0], env);
  return { response: response as unknown as Promise<Response>, assets };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('site Worker', () => {
  it('serves the document from API_URL', async () => {
    const fetchMock = vi.fn(async () => new Response('<h1>Política</h1>'));
    vi.stubGlobal('fetch', fetchMock);

    const { response, assets } = call(
      '/legal/privacy',
      'https://api.kartclub.app',
    );

    expect(await (await response).text()).toBe('<h1>Política</h1>');
    expect(fetchMock).toHaveBeenCalledWith(
      new URL('https://api.kartclub.app/legal/privacy'),
      expect.objectContaining({ method: 'GET' }),
    );
    expect(assets).not.toHaveBeenCalled();
  });

  it('serves the invite page from the static files', async () => {
    const { response, assets } = call('/race/ABCD2345');

    await response;
    expect(assets).toHaveBeenCalledWith(
      expect.objectContaining({ url: 'https://kartclub.app/invite/race' }),
    );
  });

  it('hands other paths to the static files', async () => {
    const { response, assets } = call(
      '/legal/pending',
      'https://api.kartclub.app',
    );

    expect((await response).status).toBe(404);
    expect(assets).toHaveBeenCalled();
  });
});
