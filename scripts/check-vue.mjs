#!/usr/bin/env node
/*
  Checks @gecko-ui-kit/vue the way a Nuxt app would use it. About two minutes.

    npm run check:vue              every fixture
    npm run check:vue -- Rating    only fixtures whose name contains "Rating"

  Fixtures live in packages/vue/test/<group>.fixtures.ts (see fixture.ts): a template plus the data it uses.
  1. Types: packages/vue/test/<group>.types.tsx use every component with its props (TSX), type-checked against the
     package's .d.ts files (tsc).
  2. Exports: every runtime export has a type, no two files export the same name.
  3. Server: every fixture is drawn with renderToString; nothing may throw or warn (Vue warnings included).
  4. Browser, desktop 1280×800 light, then phone 375×812 dark with reduced motion, one fixture at a time in each of 2 pages side by side (CHECK_WORKERS=4 on GitHub, 1 for a single page): its server
     HTML is hydrated, its check() runs, it is unmounted and nothing may be left on screen; then it is mounted once
     more from scratch and unmounted again (catches clean-up that only works once).
     No JavaScript error, console warning (Vue or GSAP), hydration mismatch or sideways scroll is allowed.
  Exits with 1 and a list of problems if anything is wrong.
*/
import { mkdir, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { serve, origin } from './lib/serve.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PKG = join(ROOT, 'packages/vue');
const OUT = join(ROOT, '.cache/vue-check');
const only = process.argv.slice(2).find((a) => !a.startsWith('--'));
const WORKERS = Number(process.env.CHECK_WORKERS || 2);   // pages per pass that check fixtures side by side (GitHub uses 4)
const problems = [];
const bad = (where, what) => problems.push(`[${where}] ${what}`);
const t0 = Date.now();

/* 1. types */
try { execFileSync(join(ROOT, 'node_modules/.bin/tsc'), ['-p', join(PKG, 'test/tsconfig.json')], { stdio: 'pipe' }); console.log('types: fixtures match the .d.ts files'); }
catch (e) { bad('types', '\n    ' + String(e.stdout || e.stderr || e.message).trim().split('\n').slice(0, 40).join('\n    ')); }

/* 2. exports: no clashes, every runtime export typed */
const files = [...readFileSync(join(PKG, 'index.js'), 'utf8').matchAll(/export \* from '\.\/(src\/[\w-]+)\.js'/g)].map((m) => m[1]);
const owner = {};
for (const f of files) {
  const mod = await import(pathToFileURL(join(PKG, f + '.js')).href);
  const dts = readFileSync(join(PKG, f + '.d.ts'), 'utf8');
  for (const name of Object.keys(mod)) {
    if (owner[name]) bad('exports', `${name} is exported by both ${owner[name]}.js and ${f}.js`);
    owner[name] = f;
    if (!new RegExp(`export (declare )?(const|function|class|let|type|interface) ${name}\\b|export \\{[^}]*\\b${name}\\b`).test(dts)) bad('exports', `${f}.js exports ${name}, but ${f}.d.ts has no type for it`);
  }
}
console.log(`exports: ${Object.keys(owner).length} names from ${files.length} files`);

/* bundle the two test entries */
const esbuild = await import('esbuild');
await mkdir(OUT, { recursive: true });
const local = (external) => ({ name: 'local', setup(b) {
  b.onResolve({ filter: /^@gecko-ui-kit\/vue$/ }, () => ({ path: join(PKG, 'index.js'), external }));
  b.onResolve({ filter: /^\.\/all$/ }, (a) => ({ path: join(a.resolveDir, 'all.ts') }));
} });
await esbuild.build({ entryPoints: [join(PKG, 'test/ssr.ts')], outfile: join(OUT, 'ssr.mjs'), bundle: true, format: 'esm', logLevel: 'error', platform: 'node', packages: 'external', plugins: [local(true)] });
await esbuild.build({
  entryPoints: [join(PKG, 'test/browser.ts')], outfile: join(OUT, 'browser.js'), bundle: true, format: 'esm', logLevel: 'error', platform: 'browser', sourcemap: 'inline',
  alias: { vue: join(ROOT, 'node_modules/vue/dist/vue.esm-bundler.js') }, plugins: [local(false)],
  define: { 'process.env.NODE_ENV': '"development"', __VUE_OPTIONS_API__: 'true', __VUE_PROD_DEVTOOLS__: 'false', __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'true' },
});

/* 3. server */
globalThis.__geckoServer = true;
// GECKO_STRICT_CSP=1: everything again in strict Content-Security-Policy mode (strictCsp() from motion, on the
// server and in the page): styles go out as data-gk-css, and every check must still pass
const STRICT = process.env.GECKO_STRICT_CSP === '1';
if (STRICT) globalThis.__gkStrictCsp = true;
const { strictCspScript } = await import(pathToFileURL(join(ROOT, 'packages/motion/src/csp.js')).href);
const { renderAll } = await import(pathToFileURL(join(OUT, 'ssr.mjs')).href + '?t=' + Date.now());
let rendered = await renderAll();
if (only) rendered = rendered.filter((r) => r.name.includes(only));
rendered.forEach((r) => r.problems.forEach((p) => bad(`server] [${r.name}`, p)));
console.log(`server: ${rendered.length} fixtures drawn with renderToString`);
if (STRICT) {   // what is still a style attribute: only the fixtures' own elements should be left
  const left = rendered.flatMap((r) => [...r.html.matchAll(/<(\w+)[^>]*?\sstyle="([^"]*)"/g)].map((m) => `${r.name}: <${m[1]} style="${m[2].slice(0, 50)}">`));
  console.log(`strict CSP: ${left.length} style attribute(s) left in the server HTML${left.length ? ':\n  ' + left.join('\n  ') : ''}`);
}
if (!rendered.length) { console.error(`No fixture matches "${only}"`); process.exit(2); }

/* 4. browser */
const escAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const page = (theme) => `<!doctype html><html lang="en" data-theme="${theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>gecko vue check</title>
${STRICT ? `<script>globalThis.__gkStrictCsp = true; ${strictCspScript()}</script>` : ''}
${['tokens/style.css', 'motion/motion.css', 'components/style.css', 'overlays/style.css', 'shell/style.css'].map((c) => `<link rel="stylesheet" href="/packages/${c}">`).join('\n')}
<style>body{padding:16px} section[data-fx]{display:none;max-width:100%} section[data-fx].gk-is-on{display:block}</style></head><body>
${rendered.map((r) => `<section data-fx="${escAttr(r.name)}">${r.html}</section>`).join('\n')}
<script type="module" src="/.cache/vue-check/browser.js"></script></body></html>`;
await writeFile(join(OUT, 'light.html'), page('light'));
await writeFile(join(OUT, 'dark.html'), page('dark'));

const server = await serve(ROOT);
const BASE = origin(server);

let chromium;
try { ({ chromium } = await import('playwright')); } catch { console.error('Playwright is not installed: npm install && npx playwright install chromium'); process.exit(2); }
const browser = await chromium.launch();
try {
  await Promise.all([
    ['desktop', { viewport: { width: 1280, height: 800 }, colorScheme: 'light' }, 'light'],
    ['phone', { viewport: { width: 375, height: 812 }, colorScheme: 'dark', reducedMotion: 'reduce', isMobile: true, hasTouch: true }, 'dark'],
  ].map(async ([pass, c, theme]) => {   // the two passes run side by side, each split over WORKERS pages
    const names = rendered.map((r) => r.name);
    const chunks = Array.from({ length: Math.min(WORKERS, names.length) }, (_, w) => names.filter((_, i) => i % WORKERS === w));
    await Promise.all(chunks.map(async (chunk) => {
      const context = await browser.newContext(c);
      const pg = await context.newPage();
      pg.on('pageerror', (e) => bad(pass, `page error: ${e.message}`));
      pg.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(BASE)) bad(pass, `${r.status()} for ${r.url().replace(BASE, '')}`); });
      await pg.goto(`${BASE}/.cache/vue-check/${theme}.html`, { waitUntil: 'load' });
      await pg.waitForFunction(() => window.__gecko, null, { timeout: 15000 });
      // keep only this page's fixtures: each one is its own app, so ids (useId) may repeat between fixtures
      const res = await pg.evaluate((names) => {
        document.querySelectorAll('section[data-fx]').forEach((s) => { if (!names.includes(s.dataset.fx)) s.remove(); });
        return window.__gecko.checkAll(names);
      }, chunk);
      res.forEach((p) => bad(`${pass}] [${p.fx}`, p.what));
      await context.close();
    }));
    console.log(`${pass}: ${rendered.length} fixtures hydrated, checked, unmounted, mounted again and unmounted, one at a time (${chunks.length} pages side by side)`);
  }));
} finally { await browser.close(); server.close(); }

const secs = Math.round((Date.now() - t0) / 1000);
if (problems.length) {
  console.error(`\n✗ ${problems.length} problem(s) in ${secs} s:\n`);
  for (const p of [...new Set(problems)]) console.error(`  • ${p}`);
  process.exit(1);
}
console.log(`✓ @gecko-ui-kit/vue: ${rendered.length} fixtures OK on the server, desktop and phone (${secs} s)`);
