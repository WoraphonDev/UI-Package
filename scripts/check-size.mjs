#!/usr/bin/env node
/*
  How much a visitor downloads when an app uses only part of Gecko. Builds a few tiny sample apps with esbuild
  (minified, gzipped: what a real app built with Vite, Astro, Next.js or Nuxt would ship), measures the split
  CSS files, and fails when one is over its budget below.

    npm run check:size

  Why: the kit grows with every piece, but a page that uses one card must not grow with it. Two easy slips
  make every app download all of a package (≈ 50 kB more for one card):
  - `import * as M from '…'; const { a, b } = M;` (write import { a, b } from '…');
  - code that runs when a file loads, such as enhance(bindX) at the top level of components/index.js.
  GSAP is left out (apps load it once, it is a peer dependency). But samples marked noGsap must not import it at all:
  pieces that only build HTML (cards, img, email, format, meta tags, renderShell) and hydrate()'s first file never make
  a page download GSAP; it comes with the first thing that moves. The usual slip: a helper that needs no GSAP put in a
  file that imports it (motion's small helpers live in src/util.js, not src/core.js, for this).

  A budget may go up when a piece really needs more: raise its number here and say why in the commit.
*/
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const kB = (n) => (n / 1000).toFixed(1) + ' kB';
const gz = (s) => gzipSync(s, { level: 9 }).length;

/** Sample apps: [what, code, budget in gzipped bytes, { split, noGsap }]. split: the size of every file loaded at the
    start (the entry and the chunks it imports), pieces fetched later with import() not counted. */
const APPS = [
  ['components: one card + button', "import { card, btn } from '@gecko-ui-kit/components'; console.log(card({}), btn('Go'));", 6_000, { noGsap: true }],
  ['components: carousel', "import { carousel } from '@gecko-ui-kit/components'; carousel(document.body, {});", 10_000],
  ['components: listing grid', "import { listingGrid } from '@gecko-ui-kit/components'; listingGrid(document.body, {});", 20_000],
  ['components: bindAll (wires every control)', "import { bindAll } from '@gecko-ui-kit/components'; bindAll(document);", 34_000],
  ['components/hydrate: hydrate() (before any piece loads)', "import { hydrate } from '@gecko-ui-kit/components/hydrate'; hydrate(document);", 4_000, { split: true, noGsap: true }],
  ['components: img() + a loader', "import { img, setImageLoader, loaders } from '@gecko-ui-kit/components'; setImageLoader(loaders.cloudflare()); console.log(img({ src: '/a.jpg', width: 400 }));", 2_500, { noGsap: true }],
  ['components: form()', "import { form } from '@gecko-ui-kit/components'; form('#f', { submit: 'fetch' });", 6_000],
  ['components: email()', "import { email } from '@gecko-ui-kit/components'; console.log(email({ title: 'Hi', blocks: [{ rows: [['a', 'b']] }, { button: { label: 'Go', href: 'https://x.y' } }] }).html);", 3_000, { noGsap: true }],
  ['components: format', "import { format } from '@gecko-ui-kit/components'; console.log(format.money(1), format.date(0), format.relative(0), format.duration(1), format.list([]));", 2_000, { noGsap: true }],
  ['components: html``', "import { html, raw } from '@gecko-ui-kit/components'; console.log(String(html`<b>${location.hash}</b>${raw('<i></i>')}`));", 1_000, { noGsap: true }],
  ['components: metaTags + schema', "import { metaTags, setMeta, schema } from '@gecko-ui-kit/components'; setMeta({}); console.log(metaTags({ jsonld: schema.product({}) }));", 4_000, { noGsap: true }],
  ['motion: one helper', "import { rise } from '@gecko-ui-kit/motion'; rise('.x');", 1_500],
  ['icons: icon()', "import { icon } from '@gecko-ui-kit/icons'; console.log(icon('star'));", 6_000],
  ['icons: sprite of 6', "import { iconSprite, setIconMode, icon } from '@gecko-ui-kit/icons'; setIconMode('sprite'); console.log(iconSprite(['star','heart','pin','search','check','close']), icon('star'));", 6_000],
  ['overlays: toast', "import { toast } from '@gecko-ui-kit/overlays'; toast('Saved');", 40_000],
  ['shell/server: renderShell', "import { renderShell } from '@gecko-ui-kit/shell/server'; console.log(renderShell({ pages: { home: { title: 'Home' } } }, '/').html);", 14_000, { noGsap: true }],
  ['shell: createShell', "import { createShell } from '@gecko-ui-kit/shell'; createShell({});", 52_000],
];
/** Split CSS: core.css, and any one piece file. */
const CSS_CORE = 8_000, CSS_PIECE = 7_000;

const rows = [], over = [];
const pulls = [];
for (const [what, code, budget, { split = false, noGsap = false } = {}] of APPS) {
  // split: pieces loaded with import() become their own files, as Vite / Astro / Next.js make them; only the first file counts
  const r = await build({
    stdin: { contents: code, resolveDir: ROOT, loader: 'js', sourcefile: 'app.js' },
    bundle: true, minify: true, format: 'esm', write: false, logLevel: 'silent',
    external: ['gsap', 'gsap/*'], platform: 'browser', metafile: true, ...(split ? { splitting: true, outdir: join(ROOT, '.size-out') } : {}),
  });
  // the files a visitor downloads at the start: the entry, and (split) every chunk it imports with a plain import
  const start = [];
  if (split) {
    const outs = r.metafile.outputs, key = Object.keys(outs).find((k) => /[/\\]stdin\.js$/.test(k));
    const walk = (k) => { if (start.includes(k)) return; start.push(k); outs[k].imports.filter((i) => i.kind === 'import-statement' && !i.external).forEach((i) => walk(i.path)); };
    walk(key);
  }
  const files = split ? r.outputFiles.filter((f) => start.some((k) => f.path.endsWith(k.replace(/^.*[/\\]/, '')))) : [r.outputFiles[0]];
  const size = files.reduce((n, f) => n + gz(f.contents), 0);
  if (noGsap && files.some((f) => /\bfrom\s*["']gsap|\bimport\s*["']gsap/.test(f.text))) pulls.push(what);
  rows.push([what, size, budget]);
  if (size > budget) over.push(`${what}: ${kB(size)} gzipped, budget ${kB(budget)}`);
}
const cssDir = join(ROOT, 'packages', 'components', 'css');
let biggest = ['', 0];
for (const f of readdirSync(cssDir).filter((x) => x.endsWith('.css'))) {
  const size = gz(readFileSync(join(cssDir, f)));
  const budget = f === 'core.css' ? CSS_CORE : CSS_PIECE;
  if (f === 'core.css') rows.push(['components css/core.css', size, budget]);
  else if (size > biggest[1]) biggest = [f, size];
  if (size > budget) over.push(`components css/${f}: ${kB(size)} gzipped, budget ${kB(budget)}`);
}
rows.push([`components css: biggest piece (${biggest[0]})`, biggest[1], CSS_PIECE]);
const all = readdirSync(cssDir).filter((x) => x.endsWith('.css')).map((f) => readFileSync(join(cssDir, f), 'utf8')).join('\n');
rows.push(['components css: every piece (style.css)', gz(all), null]);

const w = Math.max(...rows.map((r) => r[0].length));
for (const [what, size, budget] of rows) console.log(`  ${what.padEnd(w)}  ${kB(size).padStart(8)}${budget ? `  / ${kB(budget)}` : ''}${budget && size > budget ? '  ✗' : ''}`);
if (pulls.length) {
  console.error(`\n✗ ${pulls.length} sample(s) make the page download GSAP, though nothing in them moves:\n${pulls.map((o) => `  • ${o}`).join('\n')}`);
  console.error('\nSee the top of scripts/check-size.mjs: a helper without GSAP was probably put in a file that imports it.');
  process.exit(1);
}
if (over.length) {
  console.error(`\n✗ ${over.length} over budget:\n${over.map((o) => `  • ${o}`).join('\n')}`);
  console.error('\nSee the top of scripts/check-size.mjs for the usual causes.');
  process.exit(1);
}
console.log('\n✓ sizes OK (gzipped, GSAP not counted); the samples that build HTML do not bring GSAP');
