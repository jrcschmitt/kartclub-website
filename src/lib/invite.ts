/**
 * Os convites do app: `/race/<código>` e `/group/<código>`. O app compartilha esses links
 * (`raceInviteLink`/`groupInviteLink`, em `src/utils/invite.ts` do kartclub-app), e o
 * Worker serve a página do convite do tipo, `/invite/race` ou `/invite/group`.
 */
export type InviteKind = 'race' | 'group';

export const INVITE_KINDS: InviteKind[] = ['race', 'group'];

/**
 * O código é o do backend (`generateInviteCode`): 8 caracteres, letras maiúsculas e
 * números, sem 0/O e 1/I. Aceita minúsculas (quem digita o link à mão), e devolve em
 * maiúsculas.
 */
const INVITE_PATH = /^\/(race|group)\/([A-HJ-NP-Z2-9]{8})\/?$/i;

/** O esquema do app (`scheme` do app.json), que abre o app quando ele está instalado. */
export const APP_SCHEME = 'com.kartclub.app';

export interface Invite {
  kind: InviteKind;
  code: string;
}

/** O convite de um caminho do site, ou nulo se o caminho não é de convite. */
export function parseInvitePath(pathname: string): Invite | null {
  const match = INVITE_PATH.exec(pathname);
  if (!match) {
    return null;
  }
  return {
    kind: match[1].toLowerCase() as InviteKind,
    code: match[2].toUpperCase(),
  };
}

/** A página estática do convite de cada tipo. */
export const invitePage = (kind: InviteKind) => `/invite/${kind}`;

/** O link que abre o convite no app. */
export const appInviteLink = ({ kind, code }: Invite) =>
  `${APP_SCHEME}://${kind}/${code}`;

/** Os textos da página de cada tipo. */
export const INVITE_TEXTS: Record<
  InviteKind,
  { title: string; heading: string; description: string }
> = {
  race: {
    title: 'Convite para uma corrida',
    heading: 'Você foi convidado para uma corrida de kart',
    description:
      'Abra o convite no KartClub App para ver a corrida e pedir para participar.',
  },
  group: {
    title: 'Convite para um grupo',
    heading: 'Você foi convidado para um grupo de pilotos',
    description:
      'Abra o convite no KartClub App para ver o grupo e pedir para entrar.',
  },
};
