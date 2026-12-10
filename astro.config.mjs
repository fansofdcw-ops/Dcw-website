// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://dcw2017.com',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  // Keep every script in its own file so the strict security policy
  // in public/_headers can block any script that isn't ours.
  vite: { build: { assetsInlineLimit: 0 } },
});
