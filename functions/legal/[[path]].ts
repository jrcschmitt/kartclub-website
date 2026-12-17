import { proxyLegal } from '../../src/server/legalProxy';

interface Env {
  /** A API de onde vêm os documentos, ex.: https://api.kartclub.app */
  API_URL?: string;
}

export const onRequest: PagesFunction<Env> = context =>
  proxyLegal(context.request as unknown as Request, {
    apiUrl: context.env.API_URL,
    next: () => context.next() as unknown as Promise<Response>,
  }) as unknown as Promise<globalThis.Response>;
