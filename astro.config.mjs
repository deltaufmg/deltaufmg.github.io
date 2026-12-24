import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// No GitHub Actions, SITE_URL e BASE_PATH vêm da configuração do GitHub Pages.
// Fora dele, vale o endereço do delta: https://deltaufmg.github.io, na raiz.
// Um domínio próprio, no futuro, não exige alteração de código.
export default defineConfig({
  site: process.env.SITE_URL || 'https://deltaufmg.github.io',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  integrations: [sitemap()],
  devToolbar: { enabled: false },
});
