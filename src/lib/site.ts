/**
 * Os dados do site num lugar só. O que ainda não existe fica nulo e a página se adapta:
 * sem link de loja, o botão diz "Em breve"; sem e-mail, o contato some.
 *
 * Pendência antes do lançamento (ver README): os links das lojas. Os e-mails são os mesmos
 * dos Termos e da Política (Email Routing da Cloudflare, encaminhados para a caixa do time).
 */
export const SITE = {
  name: 'KartClub App',
  /** Quem desenvolve e mantém o app: a controladora dos Termos e da Política. */
  company: { name: 'J. Carlos IT Solutions Ltda.', cnpj: '55.062.340/0001-39' },
  title: 'KartClub App · A rede dos pilotos de kart',
  description:
    'Crie ou participe de uma rede de pilotos e organize corridas de kart: encontre vagas perto de você, reúna sua turma em grupos e compartilhe o resultado.',
  supportEmail: 'suporte@kartclub.app' as string | null,
  privacyEmail: 'privacidade@kartclub.app' as string | null,
  stores: {
    appStore: null as string | null,
    googlePlay: null as string | null,
  },
};

/** As páginas dos documentos legais, servidas pela API através do Worker. */
export const LEGAL_LINKS = {
  terms: '/legal/terms',
  privacy: '/legal/privacy',
};

export interface StoreLink {
  store: 'appStore' | 'googlePlay';
  label: string;
  href: string | null;
}

/** As duas lojas, na ordem em que aparecem, com o link ou nulo (ainda não publicado). */
export function storeLinks(stores = SITE.stores): StoreLink[] {
  return [
    { store: 'appStore', label: 'App Store', href: stores.appStore },
    { store: 'googlePlay', label: 'Google Play', href: stores.googlePlay },
  ];
}

/** O `mailto:` de um endereço, com o assunto já preenchido. */
export function mailto(email: string, subject?: string) {
  return subject
    ? `mailto:${email}?subject=${encodeURIComponent(subject)}`
    : `mailto:${email}`;
}
