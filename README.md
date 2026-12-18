# KartClub — site

O site público do KartClub: a landing page do app, as páginas de suporte e de exclusão de conta, e os Termos de Uso e a Política de Privacidade no domínio do site.

Astro 7 com componentes React + TypeScript, gerado como **site estático** e publicado no **Cloudflare Workers** com arquivos estáticos (o sucessor do Cloudflare Pages, que é como a Cloudflare cria os projetos novos). Os documentos legais **não** ficam aqui: quem os guarda e versiona é o backend (`../kartclub-backend`, no `apps/api`, módulo `legal`), e o Worker os repassa (ver [Termos e Política](#termos-de-uso-e-política-de-privacidade)).

## Páginas

| Caminho                             | O que é                                                                                                        |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `/`                                 | Landing page: o app, as funcionalidades, como funciona, comunidade, perguntas frequentes e os botões das lojas |
| `/support`                          | Contato, denúncias, privacidade (a URL de suporte da App Store)                                                |
| `/delete-account`                   | Como excluir a conta e o que acontece (a URL exigida pelo Google Play)                                         |
| `/legal/terms`, `/legal/privacy`    | Os documentos vigentes, vindos da API                                                                          |
| `/legal/<doc>/versions/<n>`         | As versões do histórico, vindas da API                                                                         |
| `/race/<código>`, `/group/<código>` | O convite de uma corrida ou de um grupo, compartilhado pelo app: o código, o "Abrir no app" e as lojas         |
| `/404`                              | Página não encontrada                                                                                          |

As páginas de convite são `src/pages/invite/[kind].astro` (`/invite/race` e `/invite/group`, fora do sitemap e com `noindex`), que o Worker serve nos caminhos do convite — o código (8 caracteres do backend) é validado em `src/lib/invite.ts`, e um código inválido cai na 404. O "Abrir no app" usa o esquema `com.kartclub.app://race/<código>` (ou `group`), lido pelo script da página. O app abre o convite pelo esquema e o leva ao detalhe da corrida ou do grupo (`POST /invites/:code` no backend). **O link https ainda abre esta página, e não o app**: os App Links do Android (`/.well-known/assetlinks.json`) esperam a chave de assinatura de produção — a de debug é pública e não deve ir para cá —, e os Universal Links do iOS (`/.well-known/apple-app-site-association`), a conta da Apple.

Também são gerados o `sitemap-index.xml`, o `robots.txt` e a imagem de prévia dos links (`public/og-image.png`). Os ícones (`favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` e o `site.webmanifest`) saem do ícone do app, em `assets-src/site-icon.png`, pelo `scripts/icons.mjs`.

## Requisitos

- **Node 22.23.4 ou mais novo** (`nvm use`, pelo `.nvmrc`): o Astro 7.4+ e a integração React exigem.
- Yarn 1 (`packageManager` no `package.json`). Sem esse campo, a Cloudflare usa o Yarn 4, que tenta migrar o `yarn.lock` e falha no build.
- Uma versão só do `sharp` (`resolutions` no `package.json`): o `miniflare`, do `wrangler`, fixa outra, e com duas o Yarn 1 instalava no Linux da Cloudflare o binário da versão errada — o Astro não otimizava as imagens e o build falhava. Ao atualizar o `wrangler` ou o Astro, acompanhe a versão.

## Comandos

```bash
yarn install
yarn dev               # servidor de desenvolvimento (http://localhost:4321) — sem o Worker de /legal
yarn build             # gera o site em dist/
yarn preview:worker    # build + wrangler dev: o site com o Worker, como na Cloudflare (http://localhost:8788)
yarn deploy            # build + wrangler deploy (publicação manual; o normal é o deploy pelo git)
yarn format            # Prettier
yarn lint              # ESLint
yarn typecheck         # astro check + tsc das Functions
yarn test              # Vitest
yarn test:cov          # com cobertura (mínimo de 80% por arquivo)
node scripts/og-image.mjs   # gera de novo a public/og-image.png
node scripts/icons.mjs      # gera de novo os ícones (favicon, apple-touch, manifest) do assets-src/site-icon.png
```

O `yarn dev` não roda o Worker: os links de `/legal/*` dão 404 nele. Para testá-los, use o `yarn preview:worker` com a API no ar e um `.dev.vars` (copie o `.dev.vars.example`).

## Termos de Uso e Política de Privacidade

Os documentos são versionados no banco do backend, junto com os aceites dos usuários, e publicados com o `yarn legal:publish` de lá. Copiá-los para o site criaria uma segunda fonte, que poderia divergir da versão aceita no app.

O Worker `worker/index.ts` (a lógica fica em `src/server/legalProxy.ts`) atende só `/legal/*` — o `run_worker_first` do `wrangler.jsonc`; o resto do site sai direto dos arquivos estáticos, sem passar por ele:

- Só repassa os caminhos de documento (`/legal/terms`, `/legal/privacy` e `/legal/<doc>/versions/<n>`), com `GET` e `HEAD`. Qualquer outro caminho sob `/legal`, como as rotas autenticadas `/legal/pending` e `/legal/accept`, cai na 404 do site, e outros métodos recebem 405.
- A página vem da `API_URL` com os cabeçalhos dela (`Content-Type`, a CSP e o `Cache-Control`); cookies e cabeçalhos do servidor ficam de fora.
- A borda da Cloudflare guarda a resposta por 5 min (404 por 1 min). Uma versão publicada aparece no site em até 5 min, ou na hora com um purge do cache.
- Se a API não responder (rede ou 5xx), a resposta é 502, sem cache. Sem a `API_URL` configurada, **provisoriamente** saem as cópias estáticas da v1 (`public/legal/terms.html` e `privacy.html`, geradas pela API local), até a API ser publicada; depois, elas são apagadas e a falta da `API_URL` volta a dar 503.

## Publicação (Cloudflare Workers)

A configuração fica no `wrangler.jsonc`: o Worker `kartclub-website`, os arquivos da pasta `dist` e a 404 do site para o que não existir.

1. **Workers & Pages → Create application → From Git Repository → Connect GitHub**, e escolha o repositório `kartclub-website`.
2. Build:
   - Branch de produção: `main`
   - Build command: `yarn build`
   - Deploy command: `npx wrangler deploy`
3. **Build variables** (usadas pelo `yarn build`):

   | Variável       | Uso                                                   | Exemplo                |
   | -------------- | ----------------------------------------------------- | ---------------------- |
   | `NODE_VERSION` | Versão do Node no build                               | `22`                   |
   | `SITE_URL`     | Endereço público: canonical, sitemap, robots e `og:*` | `https://kartclub.app` |

4. Depois do primeiro deploy, em **Settings → Variables and Secrets** do Worker (variável de execução, usada pelo Worker):

   | Variável  | Uso                                    | Exemplo                    |
   | --------- | -------------------------------------- | -------------------------- |
   | `API_URL` | A API de onde vêm os documentos legais | `https://api.kartclub.app` |

   O `keep_vars` do `wrangler.jsonc` impede que um deploy apague a variável do painel. Sem ela, `/legal/terms` e `/legal/privacy` saem das cópias estáticas provisórias.

5. **Settings → Domains & Routes → Add → Custom domain**, com o domínio do site.

Cada push no `main` publica; os outros branches ganham uma versão de prévia. A CSP e os demais cabeçalhos das páginas estáticas ficam em `public/_headers`; eles não se aplicam às respostas do Worker, que levam os da API.

## E-mails

`suporte@kartclub.app` e `privacidade@kartclub.app` (em `src/lib/site.ts`) são endereços do **Email Routing** da Cloudflare, na zona `kartclub.app`: só recebem e encaminham para a caixa cadastrada como destino. Um endereço novo é uma regra nova em **Email Routing → Routing rules**; o catch-all fica desligado (endereços não criados são recusados). Os e-mails do app (`no-reply@kartclub.app`) saem pelo Brevo do backend: ao autenticar o domínio lá, junte o SPF dele ao que já existe (`v=spf1 include:_spf.mx.cloudflare.net include:spf.brevo.com ~all`) — nunca dois registros SPF.

## Pendências antes do lançamento

Ficam em `src/lib/site.ts`; enquanto forem nulos, a página se adapta:

- **Links da App Store e do Google Play**: sem eles, os botões mostram "Em breve".
- **Domínio**: `SITE_URL` e o `API_URL` de produção.
- No app, trocar o endereço das páginas legais (hoje `EXPO_PUBLIC_API_URL` + caminho) pelo do site, e usar o site no `INVITE_URL`.
