#!/usr/bin/env node
/*
  The docs site (docs/, Starlight) builds, and every link inside it goes somewhere: each page a link points at exists,
  and so does the #heading it names. Links to the playground must name a page the playground has.

    npm run check:docs              build, then check
    npm run check:docs -- --no-build   check the last build in docs/dist
*/
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'docs/dist');
const BASE = '/UI-Package/docs/';
const t0 = Date.now();

if (!process.argv.includes('--no-build')) {
  const r = spawnSync('npm', ['run', 'docs:build'], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' } });
  if (r.status !== 0) { console.error(r.stdout.slice(-3000), r.stderr.slice(-3000)); console.error('✗ docs: the site does not build'); process.exit(1); }
  const warn = (r.stdout + r.stderr).split('\n').filter((l) => /\[WARN\]/.test(l) && !/collection "i18n"|Entry docs → 404/.test(l));
  if (warn.length) { console.error(warn.join('\n')); console.error('✗ docs: the build has warnings'); process.exit(1); }
}

const pages = [];
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); if (statSync(p).isDirectory()) { if (f !== 'pagefind' && f !== '_astro') walk(p); } else if (f.endsWith('.html')) pages.push(p); });
walk(DIST);

const ids = new Map();   // file → Set of ids
const idsOf = (file) => {
  if (!ids.has(file)) ids.set(file, new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return ids.get(file);
};
const fileFor = (path) => {
  const rel = decodeURIComponent(path.slice(BASE.length));
  for (const f of [join(DIST, rel), join(DIST, rel, 'index.html'), join(DIST, rel + '.html')]) if (existsSync(f) && statSync(f).isFile()) return f;
  return null;
};
// the playground's pages, from its menu
const nav = readFileSync(join(ROOT, 'playground/nav.js'), 'utf8');
const sections = new Set([...nav.matchAll(/id:\s*'([a-z0-9-]+)'/g)].map((m) => m[1]));

const bad = [];
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const here = '/' + posix.relative(DIST, page).replace(/index\.html$/, '');
  for (const [, raw] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
    const href = raw.replace(/&amp;/g, '&');
    const where = posix.relative(DIST, page);
    if (/^https:\/\/woraphondev\.github\.io\/UI-Package\/playground\/#\/([a-z0-9-]+)/.test(href)) {
      const s = href.match(/#\/([a-z0-9-]+)/)[1];
      if (!sections.has(s)) bad.push(`${where}: playground has no section "${s}" (${href})`);
      continue;
    }
    if (/^([a-z]+:|\/\/)/i.test(href)) continue;
    const url = new URL(href, 'http://x' + BASE + here.slice(1));
    if (!url.pathname.startsWith(BASE)) { bad.push(`${where}: ${href} leaves the docs site`); continue; }
    const file = url.pathname === BASE + here.slice(1) || url.pathname + 'index.html' === BASE + here.slice(1) ? page : fileFor(url.pathname);
    if (!file) { bad.push(`${where}: ${href} → no such page`); continue; }
    const hash = decodeURIComponent(url.hash.slice(1));
    if (hash && file.endsWith('.html') && !idsOf(file).has(hash) && hash !== '_top') bad.push(`${where}: ${href} → no #${hash} on that page`);
  }
}
const secs = ((Date.now() - t0) / 1000).toFixed(0);
if (bad.length) { console.error([...new Set(bad)].map((b) => '  • ' + b).join('\n')); console.error(`✗ docs: ${new Set(bad).size} broken link(s) in ${pages.length} pages (${secs} s)`); process.exit(1); }
console.log(`✓ docs: the site builds and every link in its ${pages.length} pages goes somewhere (${secs} s)`);
