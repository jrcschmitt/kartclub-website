import { invitePage, parseInvitePath } from '../lib/invite';

/**
 * A página do convite: `/race/<código>` e `/group/<código>` mostram a página estática do
 * tipo (`/invite/race`, `/invite/group`), que lê o código do endereço. Um caminho que não
 * é convite (código inválido) devolve nulo, e o Worker segue (a 404 do site).
 */
export function serveInvite(
  request: Request,
  assets: (request: Request) => Promise<Response>,
): Promise<Response> | null {
  const url = new URL(request.url);
  const invite = parseInvitePath(url.pathname);
  if (!invite || (request.method !== 'GET' && request.method !== 'HEAD')) {
    return null;
  }
  return assets(new Request(new URL(invitePage(invite.kind), url), request));
}
