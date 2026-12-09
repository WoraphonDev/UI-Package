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
  GSAP is left out (apps load it once, it is a peer dependency).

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

/** Sample apps: [what, code, budget in gzipped bytes]. */
const APPS = [
  ['components: one card + button', "import { card, btn } from '@gecko-ui-kit/components'; console.log(card({}), btn('Go'));", 6_000],
  ['components: carousel', "import { carousel } from '@gecko-ui-kit/components'; carousel(document.body, {});", 10_000],
  ['components: listing grid', "import { listingGrid } from '@gecko-ui-kit/components'; listingGrid(document.body, {});", 20_000],
  ['components: bindAll (wires every control)', "import { bindAll } from '@gecko-ui-kit/components'; bindAll(document);", 34_000],
  ['components: hydrate() (before any piece loads)', "import { hydrate } from '@gecko-ui-kit/components'; hydrate(document);", 6_000, { split: true }],
  ['components: img() + a loader', "import { img, setImageLoader, loaders } from '@gecko-ui-kit/components'; setImageLoader(loaders.cloudflare()); console.log(img({ src: '/a.jpg', width: 400 }));", 2_500],
  ['components: form()', "import { form } from '@gecko-ui-kit/components'; form('#f', { submit: 'fetch' });", 6_000],
  ['components: email()', "import { email } from '@gecko-ui-kit/components'; console.log(email({ title: 'Hi', blocks: [{ rows: [['a', 'b']] }, { button: { label: 'Go', href: 'https://x.y' } }] }).html);", 3_000],
  ['components: format', "import { format } from '@gecko-ui-kit/components'; console.log(format.money(1), format.date(0), format.relative(0), format.duration(1), format.list([]));", 2_000],
  ['components: html``', "import { html, raw } from '@gecko-ui-kit/components'; console.log(String(html`<b>${location.hash}</b>${raw('<i></i>')}`));", 1_000],
  ['components: metaTags + schema', "import { metaTags, setMeta, schema } from '@gecko-ui-kit/components'; setMeta({}); console.log(metaTags({ jsonld: schema.product({}) }));", 4_000],
  ['motion: one helper', "import { rise } from '@gecko-ui-kit/motion'; rise('.x');", 1_500],
  ['icons: icon()', "import { icon } from '@gecko-ui-kit/icons'; console.log(icon('star'));", 6_000],
  ['icons: sprite of 6', "import { iconSprite, setIconMode, icon } from '@gecko-ui-kit/icons'; setIconMode('sprite'); console.log(iconSprite(['star','heart','pin','search','check','close']), icon('star'));", 6_000],
  ['overlays: toast', "import { toast } from '@gecko-ui-kit/overlays'; toast('Saved');", 40_000],
  ['shell/server: renderShell', "import { renderShell } from '@gecko-ui-kit/shell/server'; console.log(renderShell({ pages: { home: { title: 'Home' } } }, '/').html);", 14_000],
  ['shell: createShell', "import { createShell } from '@gecko-ui-kit/shell'; createShell({});", 52_000],
];
/** Split CSS: core.css, and any one piece file. */
const CSS_CORE = 8_000, CSS_PIECE = 7_000;

const rows = [], over = [];
for (const [what, code, budget, { split = false } = {}] of APPS) {
  // split: pieces loaded with import() become their own files, as Vite / Astro / Next.js make them; only the first file counts
  const r = await build({
    stdin: { contents: code, resolveDir: ROOT, loader: 'js', sourcefile: 'app.js' },
    bundle: true, minify: true, format: 'esm', write: false, logLevel: 'silent',
    external: ['gsap', 'gsap/*'], platform: 'browser', ...(split ? { splitting: true, outdir: join(ROOT, '.size-out') } : {}),
  });
  const entry = split ? r.outputFiles.find((f) => /[/\\]stdin\.js$/.test(f.path)) : r.outputFiles[0];
  const size = gz(entry.contents);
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
if (over.length) {
  console.error(`\n✗ ${over.length} over budget:\n${over.map((o) => `  • ${o}`).join('\n')}`);
  console.error('\nSee the top of scripts/check-size.mjs for the usual causes.');
  process.exit(1);
}
console.log('\n✓ sizes OK (gzipped, GSAP not counted)');
