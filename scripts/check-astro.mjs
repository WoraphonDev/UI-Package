#!/usr/bin/env node
/*
  npm run check:astro: @gecko-ui-kit/astro in a real Astro site.
  Builds scripts/astro-site (the integration with locales: ['th'] and theme, a layout with <ClientRouter /> and a
  transition:persist box) into .cache/astro-site, opens it in Chromium and checks, desktop:
  - Gecko's CSS is on the page (in @layer gecko) and the theme saved as dark is on <html> before anything runs;
  - the pieces are built (carousel, pagination, rating when visible, the countdown in the kept box) and a plain
    switch is wired;
  - after a click to the Thai page (no reload) its pieces are built with Thai words, the countdown in the kept box is
    the same element, still built, and the theme is still dark;
  - back on the first page everything is built again and works; on a page without the kept box its countdown is
    taken down; a plain article page loads no GSAP and no binders;
  - no JS errors anywhere;
  - inline sizes come through (a ring, an icon, a gauge).
  Then the same site is built and checked again under a strict Content-Security-Policy (Astro's security.csp with
  gecko({ csp: true })): everything above, and not one CSP violation.
  Needs Playwright (npx playwright install chromium) and astro (a dev dependency).
*/
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { serve, origin } from './lib/serve.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = join(ROOT, 'scripts', 'astro-site');
// ASTRO_OUT=<folder>: test a site already built there (e.g. the same site built with another Astro version)
const MODES = process.env.ASTRO_OUT ? [[process.env.ASTRO_OUT, '']]
  : [[join(ROOT, '.cache', 'astro-site'), ''], [join(ROOT, '.cache', 'astro-site-csp'), 'strict CSP: ']];
const t0 = Date.now();

let chromium;
try { ({ chromium } = await import('playwright')); }
catch { console.error('Playwright is not installed. Run:  npm install  then  npx playwright install chromium'); process.exit(2); }

const build = (out, csp) => {
  rmSync(out, { recursive: true, force: true });
  const b = spawnSync(process.execPath, [join(ROOT, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'build'], {
    cwd: SITE, encoding: 'utf8', env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', GECKO_CSP: csp ? '1' : '' },
  });
  if (b.status !== 0) { console.error(b.stdout, b.stderr, `\n✗ astro: the test site does not build${csp ? ' with a strict CSP' : ''}`); process.exit(1); }
};
if (!process.env.ASTRO_OUT) for (const [out, tag] of MODES) build(out, !!tag);

const problems = [];
const browser = await chromium.launch();
for (const [OUT, tag] of MODES) await check(OUT, tag);
await browser.close();

async function check(OUT, tag) {
// the files that hold GSAP and the binders, to check a plain page does not fetch them
const assets = readdirSync(join(OUT, '_astro'));
const heavy = assets.filter((f) => f.endsWith('.js') && (/^bindall\./.test(f) || readFileSync(join(OUT, '_astro', f), 'utf8').includes('GreenSock')));

const expect = (ok, what) => { if (!ok) problems.push(tag + what); };
const server = await serve(OUT);
const base = origin(server);
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  // every CSP violation, from the first byte of each page
  await ctx.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(`${e.violatedDirective} ${e.sample || ''} ${e.target?.outerHTML?.slice(0, 80) || ''}`)); });
  await ctx.addInitScript(() => { try { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('gecko:theme', 'dark'); sessionStorage.setItem('seeded', '1'); } } catch {} });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const built = (sel) => page.waitForSelector(`${sel}[data-gk-ready]`, { timeout: 8000 }).then(() => true, () => false);

  // first page
  await page.goto(`${base}/`);
  expect(await page.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'home: the saved dark theme is not on <html>');
  expect(await page.evaluate(() => [...document.styleSheets].some((s) => { try { return [...s.cssRules].some((r) => r.constructor.name === 'CSSLayerBlockRule' && r.name === 'gecko'); } catch { return false; } })), 'home: Gecko\'s CSS (@layer gecko) is not on the page');
  for (const id of ['pics', 'pages', 'stars', 'clock']) expect(await built(`[data-gk-id="${id}"]`), `home: the piece #${id} is not built`);
  expect(await page.locator('[data-gk-id="pics"] .gk-cr').count() === 1, 'home: the carousel did not draw');
  expect(await built('[data-gk-id="speed"]'), 'home: the gauge is not built');
  const sizes = await page.evaluate(() => ({
    ring: getComputedStyle(document.querySelector('#marks .gk-ring')).width,
    icon: getComputedStyle(document.querySelector('#marks .gk-ico')).width,
    gauge: getComputedStyle(document.querySelector('[data-gk-id="speed"] .gk-gge')).getPropertyValue('--gk-gge-size').trim(),
  }));
  expect(sizes.ring === '72px' && sizes.icon === '30px' && sizes.gauge === '180px', `home: inline sizes did not come through (ring ${sizes.ring}, icon ${sizes.icon}, gauge ${sizes.gauge || 'none'})`);
  const sw = page.locator('main .gk-switch');
  await sw.click();
  expect(await sw.getAttribute('aria-checked') === 'false', 'home: the plain switch is not wired (a click did not turn it off)');
  // mark the countdown and what it drew: kept means the same element, not taken down and built again
  await page.evaluate(() => { const c = document.querySelector('[data-gk-id="clock"]'); c.__mark = 1; c.firstElementChild.__mark = 1; });

  // to the Thai page through the router (no reload)
  await page.click('#to-th');
  await page.waitForURL(`${base}/th/`);
  expect(await built('[data-gk-id="pages-th"]'), 'th: the pagination is not built after the page change');
  expect(await built('[data-gk-id="pics-th"]'), 'th: <Island name="carousel"> is not built after the page change');
  const prev = await page.locator('[data-gk-id="pages-th"] [aria-label]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  expect(prev.some((l) => l.includes('หน้า')), `th: the pagination is not in Thai (labels: ${prev.slice(0, 4).join(' | ')})`);
  expect(await page.evaluate(() => document.querySelector('[data-gk-id="clock"]')?.__mark === 1), 'th: the countdown in the transition:persist box was replaced (it should be kept)');
  expect(await page.evaluate(() => document.querySelector('[data-gk-id="clock"]')?.firstElementChild?.__mark === 1), 'th: the kept countdown was taken down and built again');
  expect(await page.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'th: the dark theme was lost on the page change');

  // back to the first page: built again, words back to English
  await page.click('#to-home');
  await page.waitForURL(`${base}/`);
  for (const id of ['pics', 'pages']) expect(await built(`[data-gk-id="${id}"]`), `home again: #${id} is not built`);
  const labels = await page.locator('[data-gk-id="pages"] [aria-label]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  expect(!labels.some((l) => /หน้า/.test(l)), 'home again: the pagination is still in Thai');
  const sw2 = page.locator('main .gk-switch');
  const was = await sw2.getAttribute('aria-checked');
  await sw2.click();
  expect(await sw2.getAttribute('aria-checked') !== was, 'home again: the plain switch is not wired');

  // to a page without the kept box: the router removes it, so its countdown must be taken down
  await page.evaluate(() => { window.__clock = document.querySelector('[data-gk-id="clock"]'); });
  await page.click('#to-plain');
  await page.waitForURL(`${base}/plain/`);
  await page.waitForFunction(() => !document.querySelector('#kept'), null, { timeout: 5000 }).catch(() => {});
  expect(await page.evaluate(() => !window.__clock.hasAttribute('data-gk-ready')), 'plain: the countdown of the removed kept box was not taken down');

  // a plain article, opened fresh: nothing of GSAP or the binders comes down
  const fetched = [];
  const p2 = await ctx.newPage();
  p2.on('pageerror', (e) => errors.push(e.message));
  p2.on('request', (r) => fetched.push(r.url().split('/').pop()));
  await p2.goto(`${base}/plain/`, { waitUntil: 'networkidle' });
  const extra = fetched.filter((f) => heavy.includes(f));
  expect(!extra.length, `plain: a page with nothing of Gecko's fetched ${extra.join(', ')}`);

  const violations = [...await page.evaluate(() => window.__csp), ...await p2.evaluate(() => window.__csp)];
  expect(!violations.length, `${violations.length} CSP violation(s): ${violations.slice(0, 3).join(' · ')}`);
  expect(!errors.length, `JS errors: ${errors.slice(0, 3).join(' · ')}`);
  if (tag) expect(await p2.evaluate(() => !!document.querySelector('meta[http-equiv="content-security-policy"]')), 'the strict build has no CSP <meta> (security.csp did not apply)');
} finally { server.close(); }
}

if (problems.length) {
  console.error(`✗ astro: ${problems.length} problem(s):\n${problems.map((p) => `  • ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(`✓ @gecko-ui-kit/astro: the test site builds, its pieces wake up on every page change, kept ones stay, also under a strict CSP (${Math.round((Date.now() - t0) / 1000)} s)`);
