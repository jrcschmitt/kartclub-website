import { serveInvite } from '../src/server/invitePage';
import { proxyLegal } from '../src/server/legalProxy';

export interface Env {
  /** Os arquivos do site (`dist`), servidos pela Cloudflare. */
  ASSETS: Fetcher;
  /** A API de onde vêm os documentos, ex.: https://api.kartclub.app */
  API_URL?: string;
}

/**
 * O Worker do site. Os arquivos estáticos são servidos direto pela Cloudflare; só passam
 * por aqui (`run_worker_first` no wrangler.jsonc) os convites (`/race/*` e `/group/*`, que
 * mostram a página do convite) e `/legal/*`, para os documentos legais virem da API. O
 * resto volta para os arquivos (a 404 do site).
 */
export default {
  fetch(request, env) {
    const assets = (req: Request) =>
      env.ASSETS.fetch(
        req as unknown as Parameters<Fetcher['fetch']>[0],
      ) as unknown as Promise<Response>;
    const response =
      serveInvite(request as unknown as Request, assets) ??
      proxyLegal(request as unknown as Request, {
        apiUrl: env.API_URL,
        next: () => assets(request as unknown as Request),
      });
    return response as unknown as Promise<globalThis.Response>;
  },
} satisfies ExportedHandler<Env>;
