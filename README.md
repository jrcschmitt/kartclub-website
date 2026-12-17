# KartClub — site

O site público do KartClub: a landing page do app, as páginas de suporte e de exclusão de conta, e os Termos de Uso e a Política de Privacidade no domínio do site.

Astro 7 com componentes React + TypeScript, gerado como **site estático** e publicado no **Cloudflare Pages**. Os documentos legais **não** ficam aqui: quem os guarda e versiona é o backend (`../kartclub-backend`, módulo `legal`), e uma Pages Function os repassa (ver [Termos e Política](#termos-de-uso-e-política-de-privacidade)).

## Páginas

| Caminho                          | O que é                                                                                                        |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `/`                              | Landing page: o app, as funcionalidades, como funciona, comunidade, perguntas frequentes e os botões das lojas |
| `/support`                       | Contato, denúncias, privacidade (a URL de suporte da App Store)                                                |
| `/delete-account`                | Como excluir a conta e o que acontece (a URL exigida pelo Google Play)                                         |
| `/legal/terms`, `/legal/privacy` | Os documentos vigentes, vindos da API                                                                          |
| `/legal/<doc>/versions/<n>`      | As versões do histórico, vindas da API                                                                         |
| `/404`                           | Página não encontrada                                                                                          |

Também são gerados o `sitemap-index.xml`, o `robots.txt` e a imagem de prévia dos links (`public/og-image.png`).

## Requisitos

- **Node 22.23.4 ou mais novo** (`nvm use`, pelo `.nvmrc`): o Astro 7.4+ e a integração React exigem.
- Yarn 1.

## Comandos

```bash
yarn install
yarn dev               # servidor de desenvolvimento (http://localhost:4321) — sem a Function de /legal
yarn build             # gera o site em dist/
yarn preview:pages     # build + wrangler pages dev: o site com a Function, como no Pages (http://localhost:8788)
yarn format            # Prettier
yarn lint              # ESLint
yarn typecheck         # astro check + tsc das Functions
yarn test              # Vitest
yarn test:cov          # com cobertura (mínimo de 80% por arquivo)
node scripts/og-image.mjs   # gera de novo a public/og-image.png
```

O `yarn dev` não roda as Pages Functions: os links de `/legal/*` dão 404 nele. Para testá-los, use o `yarn preview:pages` com a API no ar e um `.dev.vars` (copie o `.dev.vars.example`).

## Termos de Uso e Política de Privacidade

Os documentos são versionados no banco do backend, junto com os aceites dos usuários, e publicados com o `yarn legal:publish` de lá. Copiá-los para o site criaria uma segunda fonte, que poderia divergir da versão aceita no app.

A Pages Function `functions/legal/[[path]].ts` (a lógica fica em `src/server/legalProxy.ts`) atende `/legal/*`:

- Só repassa os caminhos de documento (`/legal/terms`, `/legal/privacy` e `/legal/<doc>/versions/<n>`), com `GET` e `HEAD`. Qualquer outro caminho sob `/legal`, como as rotas autenticadas `/legal/pending` e `/legal/accept`, cai na 404 do site, e outros métodos recebem 405.
- A página vem da `API_URL` com os cabeçalhos dela (`Content-Type`, a CSP e o `Cache-Control`); cookies e cabeçalhos do servidor ficam de fora.
- A borda da Cloudflare guarda a resposta por 5 min (404 por 1 min). Uma versão publicada aparece no site em até 5 min, ou na hora com um purge do cache.
- Se a API não responder (rede ou 5xx), a resposta é 502, sem cache. Sem a `API_URL` configurada, é 503.

## Publicação (Cloudflare Pages)

1. **Workers & Pages → Create → Pages → Connect to Git**, com o repositório `kartclub-website` e o branch de produção `main`.
2. Build:
   - Framework preset: **Astro**
   - Build command: `yarn build`
   - Output directory: `dist`
3. Variáveis de ambiente (Production e Preview):

   | Variável       | Uso                                                   | Exemplo                    |
   | -------------- | ----------------------------------------------------- | -------------------------- |
   | `NODE_VERSION` | Versão do Node no build                               | `22`                       |
   | `SITE_URL`     | Endereço público: canonical, sitemap, robots e `og:*` | `https://kartclub.app`     |
   | `API_URL`      | A API de onde vêm os documentos legais (Function)     | `https://api.kartclub.app` |

4. **Custom domains**: aponte o domínio do site para o projeto.

Cada PR ganha uma prévia com URL própria. A CSP e os demais cabeçalhos das páginas estáticas ficam em `public/_headers`; eles não se aplicam às respostas da Function, que levam os da API.

## Pendências antes do lançamento

Ficam em `src/lib/site.ts`; enquanto forem nulos, a página se adapta:

- **Links da App Store e do Google Play**: sem eles, os botões mostram "Em breve".
- **E-mail de suporte e e-mail de privacidade**: os mesmos dos Termos e da Política. Sem eles, `/support` e `/delete-account` não mostram endereço.
- **Domínio**: `SITE_URL` e o `API_URL` de produção.
- No app, trocar o endereço das páginas legais (hoje `EXPO_PUBLIC_API_URL` + caminho) pelo do site, e usar o site no `INVITE_URL`.
