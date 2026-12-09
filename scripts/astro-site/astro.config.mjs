// The small Astro site npm run check:astro builds: the integration as an app would use it.
// GECKO_CSP=1 builds it a second time under a strict Content-Security-Policy (Astro's security.csp).
import { defineConfig } from 'astro/config';
import gecko from '@gecko-ui-kit/astro';

const csp = process.env.GECKO_CSP === '1';
export default defineConfig({
  outDir: csp ? '../../.cache/astro-site-csp' : '../../.cache/astro-site',
  cacheDir: '../../.cache/astro-vite',
  ...(csp ? { security: { csp: true } } : {}),
  integrations: [gecko({ locales: ['th'], theme: true, csp })],
  vite: { logLevel: 'error' },
});
