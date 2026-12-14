import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://books.skok2u.com',
  base: process.env.PAGES_BASE || '/',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
