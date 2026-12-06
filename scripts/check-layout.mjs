#!/usr/bin/env node
/*
  Layout check: did anything on the playground move that was not meant to?

  It opens every playground page twice, the version before the change ("before", an earlier commit) and the
  version now ("after"), and measures where every element sits inside each part of the page (sidebar, top bar,
  page header, each example card). If something moved or changed size by more than 2px, the check fails and
  says which page, which element, and where it was before and after.

    npm run check:layout                        compare your uncommitted changes with the last commit
    npm run check:layout -- --base main~3       compare with another commit
    npm run check:layout -- buttons             only pages whose route contains "buttons"

  LAYOUT_FORCE=1 compares even when nothing changed (a run against itself must find nothing: shows the check is steady).
  On GitHub the workflow sets LAYOUT_BASE to the commit before the push (or the pull request's base).

  A change that is MEANT to move things (a new icon, a longer label) is fine: say so, and the check lets
  those pages through.
    - in a commit message add a line   Layout-OK: foundations/icons pickers/seg   (or   Layout-OK: all)
    - or, before committing, run       LAYOUT_OK="foundations/icons pickers/seg" npm test
  Pictures of every page that differs (before / after) go to .layout-report/ (and to the run's artifacts on GitHub).

  Needs Playwright once: `npm install` then `npx playwright install chromium`.
*/
import { createServer } from 'node:http';
import { readFile, stat, mkdtemp, rm, mkdir, appendFile } from 'node:fs/promises';
import { join, dirname, extname, normalize } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const baseArg = args.indexOf('--base');
const BASE_REF = (baseArg >= 0 ? args[baseArg + 1] : process.env.LAYOUT_BASE) || 'HEAD';
const only = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--base');
const WORKERS = Number(process.env.LAYOUT_WORKERS || process.env.CHECK_WORKERS || 2);   // pages side by side (GitHub uses 4)
const TOL = 2;                                   // px a box may differ before it counts as moved
const REPORT = join(ROOT, '.layout-report');
const PATHS = ['packages', 'playground'];

const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

/* ---- what to compare against ---- */
let base;
try { base = git('rev-parse', '--verify', `${BASE_REF}^{commit}`).trim(); }
catch { console.log(`layout: skipped, the commit "${BASE_REF}" is not here (first push or a rewritten history).`); process.exit(0); }
try { if (process.env.LAYOUT_FORCE) throw 0; git('diff', '--quiet', base, '--', ...PATHS); console.log(`layout: nothing in packages/ or playground/ changed since ${base.slice(0, 7)}, nothing to compare.`); process.exit(0); }
catch { /* there are changes: go on */ }

/* ---- changes someone said are meant ---- */
const accepted = new Set();
const addOk = (text) => { for (const m of String(text || '').matchAll(/^\s*Layout-OK:\s*(.+)$/gim)) m[1].split(/[\s,]+/).filter(Boolean).forEach((x) => accepted.add(x.replace(/^#?\/?/, ''))); };
try { addOk(git('log', '--format=%B', `${base}..HEAD`)); } catch {}
addOk((process.env.LAYOUT_OK || '').split(/[\s,]+/).filter(Boolean).map((x) => `Layout-OK: ${x}`).join('\n'));
const isOk = (hash) => accepted.has('all') || accepted.has(hash.replace(/^#\//, ''));

let chromium;
try { ({ chromium } = await import('playwright')); }
catch { console.error('Playwright is not installed. Run:  npm install  then  npx playwright install chromium'); process.exit(2); }

/* ---- the "before" files, taken out of git into a temporary folder ---- */
const OLD = await mkdtemp(join(tmpdir(), 'gk-layout-'));
execFileSync('sh', ['-c', `git archive "${base}" ${PATHS.join(' ')} | tar -x -C "${OLD}"`], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });

/* ---- two tiny static servers: before and after ---- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const serve = (dir) => new Promise((done) => {
  const s = createServer(async (req, res) => {
    try {
      let file = join(dir, normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, ''));
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
      res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(await readFile(file));
    } catch { res.writeHead(404); res.end('not found'); }
  });
  s.listen(0, '127.0.0.1', () => done(s));
});
const [oldSrv, newSrv] = await Promise.all([serve(OLD), serve(ROOT)]);
const url = (srv) => `http://127.0.0.1:${srv.address().port}/playground/`;

/* ---- pages, from the menu of the "after" version ---- */
const { SECTIONS } = await import(pathToFileURL(join(ROOT, 'playground/nav.js')).href);
const routes = SECTIONS.flatMap((s) => s.subs.map(([id, label]) => ({ hash: `#/${s.id}/${id}`, label })))
  .filter((r) => !only || r.hash.includes(only));
if (!routes.length) { console.error(`No page matches "${only}"`); process.exit(2); }

/* Runs inside the page: every part of the page, and the box of every element in it (relative to that part). */
const MEASURE = () => {
  const name = (el) => el.tagName.toLowerCase() + [...el.classList].slice(0, 3).map((c) => '.' + c).join('');
  // Found by page structure, not class names, so a commit that renames classes still lines up with the one before.
  const app = document.getElementById('app');
  const main = app?.querySelector('main');
  const body = document.querySelector('main section[data-rise]')?.parentElement;
  const kids = (el, not) => (el ? [...el.children].filter((c) => c !== not && !c.contains(not || null) && c.getBoundingClientRect().height) : []);
  const parts = [
    ...[...(app?.children || [])].filter((c) => c.tagName === 'ASIDE').map((el) => ['sidebar', el]),
    ...kids(main?.parentElement, main).map((el) => ['top bar', el]),
    ...kids(body?.parentElement, body).map((el) => ['page header', el]),
    ...kids(body).map((el, i) => [`card ${i + 1} "${el.querySelector('h2')?.textContent.trim() || name(el)}"`, el]),
  ];
  return parts.map(([label, el], pi) => {
    el.setAttribute('data-layout-part', pi);
    const o = el.getBoundingClientRect();
    const boxes = [];
    for (const c of el.querySelectorAll('*')) {
      if (c.closest('pre, svg, .pg-code__pre')) continue;          // code text and icon insides: not layout
      const b = c.getBoundingClientRect();
      boxes.push(b.width || b.height ? [Math.round(b.x - o.x), Math.round(b.y - o.y), Math.round(b.width), Math.round(b.height), name(c)] : [0, 0, 0, 0, name(c)]);
    }
    return { label, part: pi, size: [Math.round(o.width), Math.round(o.height)], boxes };
  });
};

const VIEWS = [
  { pass: 'desktop', ctx: { viewport: { width: 1280, height: 900 }, colorScheme: 'light', reducedMotion: 'reduce' } },
  { pass: 'phone', ctx: { viewport: { width: 375, height: 812 }, colorScheme: 'dark', reducedMotion: 'reduce', isMobile: true, hasTouch: true } },
];

let loads = 0;
const LOAD_FAILED = 'load failed';
async function open(page, srv, r) {
  for (let tries = 2; ; tries--) {             // a slow network (GSAP comes from a CDN) gets one more go
    try { await page.goto(`${url(srv)}?l=${++loads}${r.hash}`, { waitUntil: 'load', timeout: 45000 }); break; }
    catch (e) { if (tries <= 1) return LOAD_FAILED; }
  }
  try {
    await page.waitForFunction((label) => document.querySelector('.pg-ex, .pg-prose') && document.title.includes(label), r.label, { timeout: 10000 });
  } catch { return null; }
  await page.waitForTimeout(900);
  return page.evaluate(MEASURE);
}

/* The first difference in each part of the page. */
function compare(a, b) {
  const out = [];
  if (a.length !== b.length) out.push({ part: null, text: `the page has ${b.length} parts now, ${a.length} before` });
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const x = a[i], y = b[i];
    const where = `${y.label}`;
    if (x.boxes.length !== y.boxes.length) { out.push({ part: i, text: `${where}: has ${y.boxes.length} elements now, ${x.boxes.length} before` }); continue; }
    const moved = x.boxes.findIndex((bx, k) => bx.slice(0, 4).some((v, j) => Math.abs(v - y.boxes[k][j]) > TOL));
    if (moved >= 0) {
      const [p, q] = [x.boxes[moved], y.boxes[moved]];
      const count = x.boxes.filter((bx, k) => bx.slice(0, 4).some((v, j) => Math.abs(v - y.boxes[k][j]) > TOL)).length;
      out.push({ part: i, text: `${where}: <${q[4]}> was at x ${p[0]}, y ${p[1]}, ${p[2]}×${p[3]}; now x ${q[0]}, y ${q[1]}, ${q[2]}×${q[3]}${count > 1 ? `  (${count} elements moved)` : ''}` });
    } else if (x.size.some((v, j) => Math.abs(v - y.size[j]) > TOL)) {
      out.push({ part: i, text: `${where}: was ${x.size.join('×')}, now ${y.size.join('×')}` });
    }
  }
  return out;
}

const found = [];          // { pass, hash, diffs, ok }
const skipped = [];
const t0 = Date.now();
const browser = await chromium.launch();
try {
  await rm(REPORT, { recursive: true, force: true });
  for (const v of VIEWS) {                           // desktop, then phone (one at a time: easier on the machine)
    const queue = [...routes];
    const worker = async () => {
      const ctx = await browser.newContext(v.ctx);
      await ctx.addInitScript((theme) => { Math.random = () => 0.42; try { localStorage.setItem('tandem-pg:theme', theme); } catch {} }, v.ctx.colorScheme);
      const [pa, pb] = [await ctx.newPage(), await ctx.newPage()];
      for (let r; (r = queue.shift()); ) {
        let [a, b] = await Promise.all([open(pa, oldSrv, r), open(pb, newSrv, r)]);   // before and after at once
        if (a === LOAD_FAILED || b === LOAD_FAILED) { found.push({ pass: v.pass, hash: r.hash, diffs: [{ text: `the page did not finish loading in 45 s, twice (${a === LOAD_FAILED ? 'before' : 'after'} version): slow network? run it again` }], ok: false }); continue; }
        if (!a) { skipped.push(`${r.hash} (new page, nothing to compare)`); continue; }
        if (!b) { found.push({ pass: v.pass, hash: r.hash, diffs: [{ text: 'the page did not open' }], ok: false }); continue; }
        let diffs = compare(a, b);
        if (diffs.length) {                            // measure both again, so a slow image or font does not count
          [a, b] = await Promise.all([open(pa, oldSrv, r), open(pb, newSrv, r)]);
          diffs = a && b && a !== LOAD_FAILED && b !== LOAD_FAILED ? compare(a, b) : diffs;
        }
        if (!diffs.length) continue;
        const ok = isOk(r.hash);
        found.push({ pass: v.pass, hash: r.hash, diffs, ok });
        if (!ok) {                                     // pictures of the first changed part, before and after
          const dir = join(REPORT, `${v.pass}-${r.hash.replace(/^#\//, '').replace(/\//g, '-')}`);
          await mkdir(dir, { recursive: true });
          const part = diffs.find((d) => d.part != null)?.part;
          for (const [pg, side] of [[pa, 'before'], [pb, 'after']]) {
            const el = part != null ? pg.locator(`[data-layout-part="${part}"]`) : null;
            try { await (el && await el.count() ? el.screenshot({ path: join(dir, `${side}.png`) }) : pg.screenshot({ path: join(dir, `${side}.png`), fullPage: true })); } catch {}
          }
        }
      }
      await ctx.close();
    };
    await Promise.all(Array.from({ length: Math.min(WORKERS, routes.length) }, worker));
    console.log(`${v.pass}: ${routes.length} pages compared with ${base.slice(0, 7)}`);
  }
} finally {
  await browser.close();
  oldSrv.close(); newSrv.close();
  await rm(OLD, { recursive: true, force: true });
}

const secs = Math.round((Date.now() - t0) / 1000);
const line = (f) => [`  • [${f.pass}] ${f.hash}${f.ok ? '  (meant: Layout-OK)' : ''}`, ...f.diffs.slice(0, 4).map((d) => `      ${d.text}`), ...(f.diffs.length > 4 ? [`      …and ${f.diffs.length - 4} more parts`] : [])].join('\n');
const okOnes = found.filter((f) => f.ok), badOnes = found.filter((f) => !f.ok);
if (skipped.length) console.log(`skipped: ${[...new Set(skipped)].join(', ')}`);
if (okOnes.length) console.log(`\nChanged on purpose (Layout-OK):\n${okOnes.map(line).join('\n')}`);

const summary = async (text) => { if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, text + '\n'); };
if (badOnes.length) {
  const pages = [...new Set(badOnes.map((f) => f.hash.replace(/^#\//, '')))];
  const msg = `✗ ${pages.length} page(s) look different from ${base.slice(0, 7)} (${secs} s):\n\n${badOnes.map(line).join('\n')}\n\n` +
    `Pictures (before / after): .layout-report/\n` +
    `If a page is broken, fix it. If the change is meant, add this line to the commit message:\n    Layout-OK: ${pages.join(' ')}\n` +
    `(before committing:  LAYOUT_OK="${pages.join(' ')}" npm test)`;
  console.error('\n' + msg);
  await summary('## Layout check\n\n```\n' + msg + '\n```');
  process.exit(1);
}
console.log(`✓ layout: all ${routes.length} pages match ${base.slice(0, 7)} on desktop and phone${okOnes.length ? `, apart from ${okOnes.length} change(s) marked Layout-OK` : ''} (${secs} s)`);
await summary(`## Layout check\n\n✓ all ${routes.length} pages match ${base.slice(0, 7)}${okOnes.length ? ` (apart from ${okOnes.length} marked Layout-OK)` : ''}`);
