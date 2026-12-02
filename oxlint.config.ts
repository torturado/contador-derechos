import cloudflare from '@cloudflare/oxlint-config';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  // Astro injects this global into .astro frontmatter.
  globals: { Astro: 'readonly' },
  ignorePatterns: [...cloudflare.ignorePatterns, 'dist/**', '.astro/**'],
});
