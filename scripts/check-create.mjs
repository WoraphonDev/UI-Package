#!/usr/bin/env node
/*
  npm run check:create: the starter projects of @gecko-ui-kit/create-app (npm create @gecko-ui-kit/app).
  Makes each template in .cache/create/<name> with create() (as the command does), then:
  - every template: named after its folder, every @gecko-ui-kit package at the version this release goes with, a
    .gitignore, and refuses a folder that already has files;
  - vanilla and astro: builds it with the repo's own packages (vite / astro), opens it in Chromium and checks the
    pieces are on the page and working, with no JS errors (astro: under its strict CSP, with no violation);
  - next: only made and checked on disk (Next.js is not one of the repo's dev dependencies; it was built by hand
    for the release with next build).
  Needs Playwright (npx playwright install chromium).
*/
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { existsSync, readFileSync, rmSync, mkdirSync, symlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { serve, origin } from './lib/serve.mjs';
import { create, TEMPLATES } from '../packages/create-app/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = join(ROOT, '.cache', 'create');
const t0 = Date.now();
const problems = [];
const expect = (ok, what) => { if (!ok) problems.push(what); };

let chromium;
try { ({ chromium } = await import('playwright')); }
catch { console.error('Playwright is not installed. Run:  npm install  then  npx playwright install chromium'); process.exit(2); }

rmSync(CACHE, { recursive: true, force: true });
mkdirSync(CACHE, { recursive: true });
const want = JSON.parse(readFileSync(join(ROOT, 'packages', 'create-app', 'package.json'), 'utf8')).geckoVersions;
for (const name of Object.keys(want)) {
  const real = JSON.parse(readFileSync(join(ROOT, 'packages', name.split('/')[1], 'package.json'), 'utf8')).version;
  expect(want[name] === `^${real}`, `create-app's geckoVersions has ${name} ${want[name]}, the package is ${real}`);
}

const made = {};
for (const t of Object.keys(TEMPLATES)) {
  const dir = join(CACHE, `My ${t} App`);
  await create({ dir, template: t });
  made[t] = dir;
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  expect(pkg.name === `my-${t}-app`, `${t}: the project is called "${pkg.name}"`);
  for (const [n, v] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) {
    if (n.startsWith('@gecko-ui-kit/')) expect(v === want[n], `${t}: ${n} is "${v}", not ${want[n]}`);
  }
  expect(existsSync(join(dir, '.gitignore')) && !existsSync(join(dir, '_gitignore')), `${t}: no .gitignore`);
  let refused = false;
  try { await create({ dir, template: t }); } catch { refused = true; }
  expect(refused, `${t}: making it again in the same folder was not refused`);
  // the repo's packages stand in for npm install
  symlinkSync(join(ROOT, 'node_modules'), join(dir, 'node_modules'), 'dir');
}

const run = (dir, bin, args, what) => {
  const b = spawnSync(process.execPath, [join(ROOT, 'node_modules', ...bin), ...args], {
    cwd: dir, encoding: 'utf8', env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
  });
  if (b.status !== 0) { problems.push(`${what} does not build:\n${(b.stdout + b.stderr).slice(-2000)}`); return false; }
  return true;
};
const builtVanilla = run(made.vanilla, ['vite', 'bin', 'vite.js'], ['build', '--logLevel', 'error'], 'vanilla');
const builtAstro = run(made.astro, ['astro', 'bin', 'astro.mjs'], ['build'], 'astro');

const browser = await chromium.launch();
async function open(dir, path, fn) {
  const server = await serve(dir);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => {
    window.__csp = [];
    document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  try {
    await page.goto(origin(server) + path, { waitUntil: 'networkidle' });
    await fn(page, errors);
  } catch (e) { problems.push(`${path}: ${e.message.split('\n')[0]}`); }
  await ctx.close();
  server.close();
}

if (builtVanilla) await open(join(made.vanilla, 'dist'), '/', async (page, errors) => {
  await page.waitForSelector('.gk-side', { state: 'attached', timeout: 10000 });
  expect(await page.locator('.gk-kpi').count() === 3, 'vanilla: the overview has no 3 number tiles');
  const font = await page.evaluate(() => [getComputedStyle(document.body).fontFamily, getComputedStyle(document.body).getPropertyValue('--gk-font').trim()]);
  expect(font[1] && font[0].split(',')[0].replace(/["'\s]/g, '') === font[1].split(',')[0].replace(/["'\s]/g, ''), `vanilla: the page is not in Gecko's font (${font[0]})`);
  await page.goto(page.url().replace(/#.*$/, '') + '#/orders', { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-orders] table, [data-orders] [role="grid"]', { state: 'attached', timeout: 10000 });
  await page.goto(page.url().replace(/#.*$/, '') + '#/settings', { waitUntil: 'networkidle' });
  const sw = page.locator('.gk-switch').first();
  await sw.click();
  expect(await sw.getAttribute('aria-checked') === 'false', 'vanilla: the settings switch does not turn off');
  expect(!errors.length, `vanilla: JS errors: ${errors.join(' | ')}`);
});

if (builtAstro) {
  const dist = join(made.astro, 'dist');
  await open(dist, '/', async (page, errors) => {
    expect(await page.locator('.gk-lst').count() === 4, 'astro: the home page has no 4 item cards');
    const font = await page.evaluate(() => [getComputedStyle(document.body).fontFamily, getComputedStyle(document.body).getPropertyValue('--gk-font').trim()]);
    expect(font[1] && font[0].split(',')[0].replace(/["'\s]/g, '') === font[1].split(',')[0].replace(/["'\s]/g, ''), `astro: the page is not in Gecko's font (${font[0]})`);
    expect(await page.locator('meta[http-equiv="content-security-policy" i]').count() === 1, 'astro: no CSP on the home page');
    await page.locator('.gk-lst a[href="/items/trail-bike/"]').first().click();
    await page.waitForURL('**/items/trail-bike/');
    await page.waitForSelector('[data-gk-id="photos"][data-gk-ready]', { timeout: 10000 });
    await page.waitForSelector('[data-gk-id="dates"][data-gk-ready]', { timeout: 10000 });
    await page.waitForSelector('[data-gk-id="score"][data-gk-ready]', { timeout: 10000 });
    const csp = await page.evaluate(() => window.__csp);
    expect(!csp.length, `astro: CSP violations: ${csp.join(' | ')}`);
    expect(!errors.length, `astro: JS errors: ${errors.join(' | ')}`);
  });
}
await browser.close();

const s = ((Date.now() - t0) / 1000).toFixed(0);
if (problems.length) {
  console.error(`✗ create-app: ${problems.length} problem(s) in ${s} s:\n${problems.map((p) => `  • ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(`✓ create-app: ${Object.keys(TEMPLATES).join(', ')} made; vanilla and astro built and working (${s} s)`);
