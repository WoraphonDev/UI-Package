// The small Astro site npm run check:astro builds: the integration as an app would use it.
import { defineConfig } from 'astro/config';
import gecko from '@gecko-ui-kit/astro';

export default defineConfig({
  outDir: '../../.cache/astro-site',
  cacheDir: '../../.cache/astro-vite',
  integrations: [gecko({ locales: ['th'], theme: true })],
  vite: { logLevel: 'error' },
});
