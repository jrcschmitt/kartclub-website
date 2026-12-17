import { proxyLegal } from '../src/server/legalProxy';

export interface Env {
  /** Os arquivos do site (`dist`), servidos pela Cloudflare. */
  ASSETS: Fetcher;
  /** A API de onde vêm os documentos, ex.: https://api.kartclub.app */
  API_URL?: string;
}

/**
 * O Worker do site. Os arquivos estáticos são servidos direto pela Cloudflare; só
 * `/legal/*` passa por aqui (`run_worker_first` no wrangler.jsonc), para os documentos
 * legais virem da API. O que não for documento volta para os arquivos (a 404 do site).
 */
export default {
  fetch(request, env) {
    return proxyLegal(request as unknown as Request, {
      apiUrl: env.API_URL,
      next: () => env.ASSETS.fetch(request) as unknown as Promise<Response>,
    }) as unknown as Promise<globalThis.Response>;
  },
} satisfies ExportedHandler<Env>;
