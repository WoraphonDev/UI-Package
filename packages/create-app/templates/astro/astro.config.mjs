// Gecko in Astro: one line. It loads the CSS, wakes the pieces on every page (also after a page change), keeps the
// theme, and runs under a strict Content-Security-Policy (security.csp: no inline styles or scripts needed).
import { defineConfig } from 'astro/config';
import gecko from '@gecko-ui-kit/astro';

export default defineConfig({
  security: { csp: true },
  integrations: [gecko({ page: true, theme: true, csp: true })],   // page: Gecko styles the whole page (font, links)
});
