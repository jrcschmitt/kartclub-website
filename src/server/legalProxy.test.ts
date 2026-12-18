import { EDGE_CACHE_TTL, legalUpstream, proxyLegal } from './legalProxy';

const API = 'https://api.kartclub.app';

function page(status = 200) {
  return new Response('<h1>Termos</h1>', {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'content-security-policy': "default-src 'none'",
      'cache-control': 'public, max-age=300',
      'set-cookie': 'session=1',
      'x-powered-by': 'Express',
    },
  });
}

function setup(response: Response | Error = page()) {
  const fetchFn = vi.fn(async () => {
    if (response instanceof Error) throw response;
    return response;
  });
  const next = vi.fn(async () => new Response('site 404', { status: 404 }));
  return { fetchFn, next };
}

describe('legalUpstream', () => {
  it.each([
    ['/legal/terms', `${API}/legal/terms`],
    ['/legal/privacy', `${API}/legal/privacy`],
    ['/legal/terms/versions/2', `${API}/legal/terms/versions/2`],
  ])('maps %s to the API', (path, expected) => {
    expect(
      legalUpstream(new URL(path, 'https://kartclub.app'), API)?.href,
    ).toBe(expected);
  });

  it('keeps a base path of the API', () => {
    const url = new URL('/legal/terms', 'https://kartclub.app');
    expect(legalUpstream(url, 'https://x.dev/api/')?.href).toBe(
      'https://x.dev/api/legal/terms',
    );
    expect(legalUpstream(url, 'https://x.dev/api')?.href).toBe(
      'https://x.dev/api/legal/terms',
    );
  });

  it.each([
    '/legal',
    '/legal/pending',
    '/legal/accept',
    '/legal/terms/',
    '/legal/terms/versions/0',
    '/legal/terms/versions/abc',
    '/legal/cookies',
  ])('does not forward %s', path => {
    expect(
      legalUpstream(new URL(path, 'https://kartclub.app'), API),
    ).toBeNull();
  });
});

describe('proxyLegal', () => {
  it('serves the page from the API with only the safe headers', async () => {
    const { fetchFn, next } = setup();
    const response = await proxyLegal(
      new Request('https://kartclub.app/legal/terms'),
      { apiUrl: API, next, fetch: fetchFn },
    );

    expect(response.status).toBe(200);
    expect(await response.text()).toBe('<h1>Termos</h1>');
    expect(response.headers.get('content-type')).toBe(
      'text/html; charset=utf-8',
    );
    expect(response.headers.get('content-security-policy')).toBe(
      "default-src 'none'",
    );
    expect(response.headers.get('cache-control')).toBe('public, max-age=300');
    expect(response.headers.get('set-cookie')).toBeNull();
    expect(response.headers.get('x-powered-by')).toBeNull();
    expect(fetchFn).toHaveBeenCalledWith(new URL(`${API}/legal/terms`), {
      method: 'GET',
      headers: { accept: 'text/html' },
      cf: { cacheEverything: true, cacheTtlByStatus: EDGE_CACHE_TTL },
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('answers HEAD without a body', async () => {
    const { fetchFn, next } = setup();
    const response = await proxyLegal(
      new Request('https://kartclub.app/legal/privacy', { method: 'HEAD' }),
      { apiUrl: API, next, fetch: fetchFn },
    );
    expect(response.status).toBe(200);
    expect(response.body).toBeNull();
  });

  it('passes the 404 of an unpublished document through', async () => {
    const { fetchFn, next } = setup(page(404));
    const response = await proxyLegal(
      new Request('https://kartclub.app/legal/terms/versions/9'),
      { apiUrl: API, next, fetch: fetchFn },
    );
    expect(response.status).toBe(404);
  });

  it('hands other paths to the site', async () => {
    const { fetchFn, next } = setup();
    const response = await proxyLegal(
      new Request('https://kartclub.app/legal/pending'),
      { apiUrl: API, next, fetch: fetchFn },
    );
    expect(response.status).toBe(404);
    expect(await response.text()).toBe('site 404');
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('refuses other methods', async () => {
    const { fetchFn, next } = setup();
    const response = await proxyLegal(
      new Request('https://kartclub.app/legal/terms', { method: 'POST' }),
      { apiUrl: API, next, fetch: fetchFn },
    );
    expect(response.status).toBe(405);
    expect(response.headers.get('allow')).toBe('GET, HEAD');
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('serves the static copy without the API configured', async () => {
    const { fetchFn, next } = setup();
    await proxyLegal(new Request('https://kartclub.app/legal/terms'), {
      apiUrl: undefined,
      next,
      fetch: fetchFn,
    });
    expect(next).toHaveBeenCalled();
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('treats an empty API_URL as not configured', async () => {
    const { fetchFn, next } = setup();
    await proxyLegal(new Request('https://kartclub.app/legal/privacy'), {
      apiUrl: '',
      next,
      fetch: fetchFn,
    });
    expect(next).toHaveBeenCalled();
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('hides a network failure behind a 502', async () => {
    const { fetchFn, next } = setup(new Error('offline'));
    const response = await proxyLegal(
      new Request('https://kartclub.app/legal/terms'),
      { apiUrl: API, next, fetch: fetchFn },
    );
    expect(response.status).toBe(502);
    expect(await response.text()).toBe('Documento indisponível no momento.');
  });

  it('hides a server error behind a 502', async () => {
    const { fetchFn, next } = setup(page(500));
    const response = await proxyLegal(
      new Request('https://kartclub.app/legal/terms'),
      { apiUrl: API, next, fetch: fetchFn },
    );
    expect(response.status).toBe(502);
    expect(response.headers.get('cache-control')).toBe('no-store');
  });
});
