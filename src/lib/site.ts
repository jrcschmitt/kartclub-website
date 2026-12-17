/**
 * Os dados do site num lugar só. O que ainda não existe fica nulo e a página se adapta:
 * sem link de loja, o botão diz "Em breve"; sem e-mail, o contato some.
 *
 * Pendências antes do lançamento (ver README): os links das lojas e os e-mails de suporte
 * e de privacidade — os mesmos dos Termos e da Política.
 */
export const SITE = {
  name: 'KartClub App',
  title: 'KartClub App · A rede dos pilotos de kart',
  description:
    'Crie ou participe de uma rede de pilotos e organize corridas de kart: encontre vagas perto de você, reúna sua turma em grupos e compartilhe o resultado.',
  supportEmail: null as string | null,
  privacyEmail: null as string | null,
  stores: {
    appStore: null as string | null,
    googlePlay: null as string | null,
  },
};

/** As páginas dos documentos legais, servidas pela API através da Pages Function. */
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
