// @ts-check
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// O endereço público do site: canonical, sitemap e as tags og:*. Na Cloudflare, vem da
// variável de build SITE_URL do Worker.
const site = process.env.SITE_URL ?? 'https://kartclub.app';

export default defineConfig({
  site,
  // Saída estática: o Worker serve a pasta `dist` (wrangler.jsonc). As páginas legais não
  // são geradas aqui — vêm da API pelo Worker em `worker/`.
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [react(), sitemap()],
});
