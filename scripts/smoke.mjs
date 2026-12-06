#!/usr/bin/env node
/*
  Opens every playground page in a headless browser and checks it, the way the owner would by hand.

    npm run check:smoke              all pages (about 2 minutes)
    npm run check:smoke -- motion    only pages whose route contains "motion"

  Needs Playwright once: `npm install` then `npx playwright install chromium`.

  Pass 1, desktop 1280×800, light theme:
    - the page opens (no "coming soon" placeholder) and throws no JavaScript error
    - nothing sticks out sideways
    - every control (switch, segmented, select, slider, text, colour) changes the code shown under it
  Pass 2, phone 375×812, dark theme, reduced motion:
    - the page opens and throws no error, nothing sticks out sideways
  Exits with 1 and a list of problems if anything is wrong.
*/
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, dirname, extname, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const only = process.argv.slice(2).find((a) => !a.startsWith('--'));
const WORKERS = Number(process.env.SMOKE_WORKERS || 4);

let chromium;
try { ({ chromium } = await import('playwright')); }
catch { console.error('Playwright is not installed. Run:  npm install  then  npx playwright install chromium'); process.exit(2); }

/* ---- a tiny static server for the repo root ---- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  try {
    let p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    let file = join(ROOT, p);
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(await readFile(file));
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/playground/`;

/* ---- the routes, straight from the playground menu ---- */
const { SECTIONS } = await import(pathToFileURL(join(ROOT, 'playground/nav.js')).href);
const routes = SECTIONS.flatMap((s) => s.subs.map(([id, label]) => ({ hash: `#/${s.id}/${id}`, label })))
  .filter((r) => !only || r.hash.includes(only));
if (!routes.length) { console.error(`No page matches "${only}"`); process.exit(2); }

const problems = [];
const bad = (pass, hash, what) => problems.push(`[${pass}] ${hash}: ${what}`);

/* Runs inside the page: change each control once, see whether the code under it changed, put it back. */
const CONTROL_CHECK = async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const out = [];
  let n = 0;
  for (const card of document.querySelectorAll('.pg-ex[data-ex]')) {
    const panel = card.querySelector('.pg-controls');
    if (!panel || !card.querySelector('[data-code]')) continue;
    const title = card.querySelector('h2')?.textContent.trim() || `example ${card.dataset.ex}`;
    const code = () => [...card.querySelectorAll('[data-code] pre')].map((p) => p.textContent).join('\n');
    const note = (what, before) => { n++; if (before === code()) out.push(`"${title}": ${what} does not change the code`); };
    for (const sw of panel.querySelectorAll('.gk-switch')) {
      const a = code(); sw.click(); await sleep(60); note(`switch "${sw.dataset.k}"`, a); sw.click(); await sleep(40);
    }
    for (const s of panel.querySelectorAll('.gk-seg')) {
      const btns = [...s.querySelectorAll('button[data-v]')];
      const start = btns.find((b) => b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-checked') === 'true') || btns[0];
      for (const o of btns.filter((b) => b !== start)) {
        const a = code(); o.click(); await sleep(60); note(`option "${s.dataset.seg}=${o.dataset.v}"`, a); start.click(); await sleep(40);
      }
    }
    for (const el of panel.querySelectorAll('select[data-k], input.gk-range[data-k], input.gk-input[data-k], input.gk-swatch[data-k]')) {
      const a = code(), old = el.value;
      if (el.tagName === 'SELECT') { if (el.options.length < 2) continue; el.selectedIndex = (el.selectedIndex + 1) % el.options.length; }
      else if (el.classList.contains('gk-range')) el.value = String(+el.value + +el.step <= +el.max ? +el.value + +el.step : +el.value - +el.step);
      else if (el.classList.contains('gk-swatch')) el.value = old.toLowerCase() === '#123456' ? '#654321' : '#123456';
      else el.value = old + 'x';
      el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
      await sleep(60); note(`${el.tagName === 'SELECT' ? 'select' : 'field'} "${el.dataset.k}"`, a);
      el.value = old; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); await sleep(40);
    }
  }
  return { n, out };
};

async function runPass(browser, pass, ctxOpts, { controls }) {
  const queue = [...routes];
  let checked = 0;
  const worker = async () => {
    const ctx = await browser.newContext(ctxOpts);
    await ctx.addInitScript((theme) => { try { localStorage.setItem('tandem-pg:theme', theme); } catch {} }, ctxOpts.colorScheme === 'dark' ? 'dark' : 'light');
    const page = await ctx.newPage();
    let current = '';
    page.on('pageerror', (e) => bad(pass, current, `JavaScript error: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) bad(pass, current, `console error: ${m.text()}`); });
    page.on('response', (r) => { if (r.url().startsWith(BASE.replace('/playground/', '')) && r.status() >= 400) bad(pass, current, `${r.status()} for ${r.url().replace(/^http:\/\/[^/]+/, '')}`); });
    let fresh = true;                        // open the first page (and any page after a broken one) with a full load
    for (let r; (r = queue.shift()); ) {
      current = r.hash;
      if (fresh) { await page.goto(BASE + r.hash, { waitUntil: 'load' }); fresh = false; }
      else await page.evaluate((h) => { location.hash = h; }, r.hash);
      try {
        await page.waitForFunction((label) => {
          const main = document.querySelector('.pg-ex, .pg-prose');
          return main && document.title.includes(label);
        }, r.label, { timeout: 10000 });
      } catch { bad(pass, r.hash, `page did not open (title should include "${r.label}")`); fresh = true; continue; }
      await page.waitForTimeout(500);
      if (await page.evaluate(() => document.body.textContent.includes('This page is on its way'))) bad(pass, r.hash, 'shows the "coming soon" placeholder');
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (wide > 1) bad(pass, r.hash, `page is ${wide}px wider than the screen (sideways scroll)`);
      if (controls) {
        const res = await Promise.race([page.evaluate(CONTROL_CHECK), page.waitForTimeout(30000).then(() => null)]);
        if (!res) bad(pass, r.hash, 'control check took longer than 30 s');
        else { checked += res.n; res.out.forEach((o) => bad(pass, r.hash, o)); }
        await page.keyboard.press('Escape');
      }
    }
    await ctx.close();
  };
  await Promise.all(Array.from({ length: Math.min(WORKERS, routes.length) }, worker));
  return checked;
}

/* The sidebar keeps its list when you move between pages of the same section (it must not rebuild and unfold again). */
async function sidebarCheck(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('tandem-pg:pinned', '1'); } catch {} });
  const page = await ctx.newPage();
  await page.goto(BASE + '#/motion/count', { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('.gk-snav__subs a[aria-current]'), null, { timeout: 15000 });
  await page.waitForTimeout(800);
  const res = await page.evaluate(async () => {
    const before = document.querySelector('.gk-snav__subs');
    before.querySelector('a[href="#/motion/odometer"]').click();
    await new Promise((r) => setTimeout(r, 400));
    const after = document.querySelector('.gk-snav__subs');
    return { same: before === after, current: after.querySelector('[aria-current]')?.textContent };
  });
  if (!res.same) bad('sidebar', '#/motion/odometer', 'the sub-page list was rebuilt on a click inside the same section (it flashes and unfolds again)');
  if (res.current !== 'Odometer') bad('sidebar', '#/motion/odometer', `the highlighted sub-page is "${res.current}", should be "Odometer"`);
  await ctx.close();
}

const t0 = Date.now();
const browser = await chromium.launch();
try {
  if (!only) { const n = problems.length; await sidebarCheck(browser); console.log(`sidebar: ${problems.length === n ? 'keeps its list inside a section' : 'PROBLEM (see below)'}`); }
  const controls = await runPass(browser, 'desktop', { viewport: { width: 1280, height: 800 }, colorScheme: 'light' }, { controls: true });
  console.log(`desktop: ${routes.length} pages, ${controls} control changes checked`);
  await runPass(browser, 'phone', { viewport: { width: 375, height: 812 }, colorScheme: 'dark', reducedMotion: 'reduce', isMobile: true, hasTouch: true }, { controls: false });
  console.log(`phone (dark, reduced motion): ${routes.length} pages`);
} finally {
  await browser.close();
  server.close();
}

const secs = Math.round((Date.now() - t0) / 1000);
if (problems.length) {
  console.error(`\n✗ ${problems.length} problem(s) in ${secs} s:\n`);
  for (const p of [...new Set(problems)]) console.error(`  • ${p}`);
  process.exit(1);
}
console.log(`✓ all ${routes.length} pages OK on desktop and phone (${secs} s)`);
