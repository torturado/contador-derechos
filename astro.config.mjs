// @ts-check
import { readFileSync } from 'node:fs';

import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// Every page is rebuilt from the BOE check, so that check dates them all in the sitemap.
const { checkedAt } = JSON.parse(readFileSync(new URL('./src/data/boe-watch.json', import.meta.url), 'utf8'));

// https://astro.build/config
export default defineConfig({
  site: 'https://derechos.derrumbar.top',
  // The stylesheet travels inside each page: a first visit paints without waiting for a second request.
  build: { inlineStylesheets: 'always' },
  integrations: [sitemap({ lastmod: new Date(checkedAt) })],
  vite: {
    plugins: [tailwindcss()]
  }
});
