/**
 * As páginas dos Termos de Uso e da Política de Privacidade no domínio do site.
 *
 * Quem guarda os documentos é o backend (versões, vigência, aceites), e é ele quem monta a
 * página. O site só repassa: `/legal/terms` e `/legal/privacy` (e as versões do histórico,
 * `/legal/<doc>/versions/<n>`) vão para a mesma rota da API, com cache na borda. Qualquer
 * outro caminho sob `/legal` — as rotas autenticadas da API, como `/legal/pending` — não é
 * repassado: segue para o site, que responde 404.
 *
 * Provisório: enquanto o Worker não tem a `API_URL` (a API ainda não está publicada), as
 * páginas saem das cópias estáticas em `public/legal` (`terms.html` e `privacy.html`, a v1).
 */
const LEGAL_PAGE = /^\/legal\/(terms|privacy)(\/versions\/[1-9]\d{0,5})?$/;

/** Quanto tempo a borda guarda cada resposta da API, por status. */
export const EDGE_CACHE_TTL = { '200-299': 300, '404': 60, '500-599': 0 };

/** Os cabeçalhos da API que chegam ao navegador; o resto (cookies, servidor) fica. */
const FORWARDED_HEADERS = [
  'content-type',
  'content-security-policy',
  'cache-control',
  'last-modified',
  'etag',
];

/** A URL da página na API, ou nula se o caminho não for de um documento. */
export function legalUpstream(url: URL, apiUrl: string): URL | null {
  if (!LEGAL_PAGE.test(url.pathname)) return null;
  // Relativo (sem a barra inicial), para manter um prefixo da API (`https://x.dev/api`).
  return new URL(
    url.pathname.slice(1),
    apiUrl.endsWith('/') ? apiUrl : `${apiUrl}/`,
  );
}

function textResponse(status: number, text: string, headers?: HeadersInit) {
  return new Response(text, {
    status,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      ...headers,
    },
  });
}

export interface LegalProxyOptions {
  /** A API (`API_URL` do Worker). */
  apiUrl: string | undefined;
  /** Segue para o site estático (a 404 dele), quando o caminho não é de um documento. */
  next: () => Promise<Response>;
  fetch?: typeof fetch;
}

export async function proxyLegal(
  request: Request,
  { apiUrl, next, fetch: fetchFn = fetch }: LegalProxyOptions,
): Promise<Response> {
  const upstream = legalUpstream(new URL(request.url), apiUrl || 'http://x');
  if (!upstream) return next();

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return textResponse(405, 'Método não permitido.', { allow: 'GET, HEAD' });
  }
  // PROVISÓRIO: sem a API publicada, as cópias estáticas de `public/legal` (a v1). Quando a
  // API estiver no ar, apague as cópias e volte a responder 503 aqui.
  if (!apiUrl) return next();

  let response: Response;
  try {
    response = await fetchFn(upstream, {
      method: request.method,
      headers: { accept: 'text/html' },
      // Cache da borda da Cloudflare (ignorado fora dela): o HTML não é guardado por padrão.
      cf: { cacheEverything: true, cacheTtlByStatus: EDGE_CACHE_TTL },
    } as RequestInit);
  } catch {
    return textResponse(502, 'Documento indisponível no momento.');
  }

  if (response.status >= 500) {
    return textResponse(502, 'Documento indisponível no momento.');
  }

  const headers = new Headers();
  for (const name of FORWARDED_HEADERS) {
    const value = response.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(request.method === 'HEAD' ? null : response.body, {
    status: response.status,
    headers,
  });
}
