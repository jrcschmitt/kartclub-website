# CLAUDE.md

O site público do KartClub (landing page, suporte, exclusão de conta e os documentos legais no domínio do site). Astro 7 + React 19 + TypeScript estrito, estático, no Cloudflare Workers (arquivos estáticos + um Worker para `/legal/*` e os convites). Repositórios irmãos: `../kartclub-app` (o app, de onde vêm as cores, as fontes, a logo e as imagens) e `../kartclub-backend` (o monorepo do backend: a API, dona dos Termos e da Política, é o `apps/api`).

## Obrigatório a cada implementação

1. **Prettier:** `yarn format`
2. **Lint:** `yarn lint`, com 0 erros e 0 avisos
3. **Testes:** `yarn test:cov`, com 80% por arquivo em `src/server`, `src/lib` e `worker`. Não reduza o limite nem exclua arquivos com lógica.
4. **Typecheck:** `yarn typecheck` (inclui o Worker, com os tipos do Workers)
5. **README:** acompanhe páginas, variáveis de ambiente e passos de publicação.

Todo comando exige Node 22.23.4+ (`nvm use`). O script é `typecheck`, não `check`: o `yarn check` é um comando do próprio Yarn.

## Arquitetura

- **Páginas** em `src/pages/*.astro` e o layout em `src/layouts/Layout.astro` (meta tags, `og:*`, canonical). Saída estática com `build.format: 'file'` e `trailingSlash: 'never'` (`/support`, não `/support/`).
- **Componentes**: os de estrutura (`Header`, `Footer`) são `.astro`; as seções são React (`src/components/<Nome>/index.tsx` + `styles.module.css`), renderizadas no build **sem JavaScript no navegador**. Só acrescente uma diretiva `client:*` quando a interação não puder ser feita com HTML/CSS (as perguntas usam `<details>`). A CSP (`public/_headers`) tem `script-src 'self'`: script inline é bloqueado — por isso o `vite.build.assetsInlineLimit: 0` do `astro.config.mjs`, que faz o `<script>` das páginas (o do convite) sair como arquivo em `/_astro`.
- **Dados do site** em `src/lib/site.ts` (`SITE`, `LEGAL_LINKS`, `storeLinks`, `mailto`). O que ainda não existe fica nulo, e a página se adapta (lojas "Em breve", sem e-mail).
- **Documentos legais**: nunca copie o texto para cá. O Worker (`worker/index.ts`, configurado no `wrangler.jsonc`) recebe só `/legal/*` (`run_worker_first`) e repassa os caminhos de documento à `API_URL` (lógica e regras em `src/server/legalProxy.ts`, testada sem a Cloudflare); o resto do site sai direto dos arquivos estáticos. Não é Cloudflare Pages: a Cloudflare passou a criar os projetos novos como Workers com arquivos estáticos. **Exceção provisória:** enquanto a API não está publicada (o Worker sem `API_URL`), o Worker serve as cópias estáticas da v1 em `public/legal/terms.html` e `public/legal/privacy.html`, geradas pela própria API local (`curl http://localhost:3001/legal/terms`). Publicada a API e configurada a `API_URL`, apague as duas cópias e volte o `if (!apiUrl)` do `legalProxy.ts` ao 503.
- **Convites**: o app compartilha `/race/<código>` e `/group/<código>`. O Worker também os recebe (`run_worker_first`) e serve a página estática do tipo (`src/pages/invite/[kind].astro`, pelo `src/server/invitePage.ts`); o código e o link do app (`com.kartclub.app://<tipo>/<código>`) vêm de `src/lib/invite.ts`, o mesmo usado pelo script da página. Mudou o formato do código no backend (`invite-code.ts`) ou os caminhos no app (`src/utils/invite.ts`), mude aqui também.
- **Visual**: as cores e fontes do app no tema escuro, como variáveis CSS em `src/styles/global.css` (`--primary` `#DD4027`, `--background` preto, `--surface` `#161719`; Krona One nos títulos, Inter no texto, ambas servidas pelo próprio site — nada de fonte ou script de terceiros). Use as variáveis, sem cores soltas. Ícones são os SVGs do app (`src/assets/icons`, com `currentColor`), importados com `?raw`.
- **Imagens** em `src/assets/images`, sempre com o `<Image>` do `astro:assets` (WebP, com `densities`). A prévia dos links (`public/og-image.png`) sai do `scripts/og-image.mjs`, e os ícones da aba, do iOS e do manifest saem do `assets-src/site-icon.png` pelo `scripts/icons.mjs` — não edite os de `public/` à mão.

## Convenções

- Textos em português; o mesmo tom do app. **O nome é sempre "KartClub App"**, nunca só "KartClub": títulos, meta tags (o `SITE.name`), textos, `alt` da logo, assunto dos e-mails. **URLs em inglês**: caminhos das páginas (`/support`, `/delete-account`), âncoras (`#features`, `#how-it-works`, `#faq`) e nomes de arquivo em `src/pages`, como os do backend (`/legal/terms`).
- Prettier igual ao do app (`.prettierrc.cjs`, mais o plugin do Astro).
- Testes ao lado do fonte (`*.test.ts`), com Vitest e `globals`.

## Commits

Mensagens em inglês, minúsculas, só o título, sem corpo (ex.: `landing page`). Branch principal: `main`.
