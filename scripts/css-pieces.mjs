#!/usr/bin/env node
/*
  The components CSS is split into one file per piece: packages/components/css/<piece>.css, named like the
  piece's JS file in src/. style.css @imports them all, in order. An app that wants a smaller page imports
  css/core.css and then only the pieces it uses.

  Some pieces draw other pieces (the listing grid draws listing cards, which draw a like button), so their
  CSS needs those files too. The first line of every piece file says what it needs, in load order:

    /* @gecko-ui-kit/components/css/listinggrid.css · needs core, like, shimmer, listing, adslot (load those first) *\/

    npm run css:needs      rewrite those first lines from the code (after adding or changing a piece)

  check:packages calls check() below and fails when a first line is out of date or style.css misses a file.

  How "needs" is worked out:
  - the classes a piece writes are the gk-… words in its src/<piece>.js and in every src file it imports;
  - a class belongs to the first file (in style.css order) that styles the bare block (.gk-ad, not .gk-ad__x),
    where the block is the class up to __ or --; gk-is-… / gk-has-… state classes belong to no one;
  - EXTRA adds what the code cannot show (a shared block of CSS with no JS file of its own).
*/
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
/** Imports that draw nothing of their own: bindall.js wires the content you put in (its CSS is yours to load), and
    these helpers only return text, so importing them does not need that piece's CSS. */
const NOT_FOLLOWED = ['bindall'];
const TEXT_ONLY = ['formatRange', 'esc', 'clamp', 'money', 'liveLine', 'takeOver', 'own', 'ico', 'imgSrc'];
const PKG = join(ROOT, 'packages', 'components');
/** CSS a piece needs that its JS cannot show. */
const EXTRA = { adslot: ['shimmer'] };

const noComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
const block = (c) => c.split(/__|--/)[0];

export function pieces() {
  const cssDir = join(PKG, 'css'), srcDir = join(PKG, 'src');
  const style = readFileSync(join(PKG, 'style.css'), 'utf8');
  const order = [...noComments(style).matchAll(/@import\s+["']\.\/css\/([\w-]+)\.css["']/g)].map((m) => m[1]);
  const files = readdirSync(cssDir).filter((f) => f.endsWith('.css')).map((f) => f.slice(0, -4));
  const css = Object.fromEntries(files.map((f) => [f, noComments(readFileSync(join(cssDir, `${f}.css`), 'utf8'))]));

  const count = {};
  for (const f of files) for (const m of css[f].matchAll(/(?:^|[},]\s*|\{\s*)(?:\[[^\]]*\]\s*|:is\(|:where\()?\.(gk-[\w-]+)/g)) {
    const b = block(m[1]); (count[b] ??= {})[f] = (count[b][f] || 0) + 1;
  }
  const bare = (b, f) => new RegExp(`\\.${b}(?![\\w-])`).test(css[f]);
  const owner = {};
  for (const [b, fs] of Object.entries(count)) {
    if (/^gk-(is|has)-/.test(b)) continue;
    owner[b] = order.find((f) => fs[f] && bare(b, f)) || Object.entries(fs).sort((a, c) => c[1] - a[1])[0][0];
  }

  const jsDeps = (f, seen = new Set()) => {
    if (seen.has(f)) return seen; seen.add(f);
    const p = join(srcDir, `${f}.js`);
    if (existsSync(p)) for (const m of readFileSync(p, 'utf8').matchAll(/import \{([^}]*)\} from '\.\/(\w+)\.js'/g)) {
      const names = m[1].split(',').map((x) => x.trim().split(/\s+as\s+/)[0]).filter(Boolean);
      if (NOT_FOLLOWED.includes(m[2]) || names.every((n) => TEXT_ONLY.includes(n))) continue;
      jsDeps(m[2], seen);
    }
    return seen;
  };
  const needs = {};
  for (const f of files) {
    if (f === 'core') { needs[f] = []; continue; }
    const set = new Set(['core', ...(EXTRA[f] || [])]);
    for (const d of jsDeps(f)) {
      const p = join(srcDir, `${d}.js`);
      if (!existsSync(p)) continue;
      for (const m of noComments(readFileSync(p, 'utf8')).matchAll(/gk-[a-z][\w-]*/g)) { const o = owner[block(m[0])]; if (o) set.add(o); }
    }
    for (const n of [...set]) for (const x of EXTRA[n] || []) set.add(x);
    set.delete(f);
    needs[f] = order.filter((x) => set.has(x)).concat([...set].filter((x) => !order.includes(x)));
  }
  return { files, order, needs };
}

const headLine = (f, need) => `/* @gecko-ui-kit/components/css/${f}.css · ${f === 'core'
  ? 'buttons, inputs, tabs, cards, chips, table, segmented, switch, checkbox, meters, empty state; load this first'
  : `needs ${need.join(', ')} (load ${need.length > 1 ? 'those' : 'it'} first)`} */`;
const isHead = (l) => /^\/\* @gecko-ui-kit\/components\/css\/[\w-]+\.css · .* \*\/$/.test(l);

/** Problems with the split CSS, as strings. */
export function check() {
  const out = [];
  if (!existsSync(join(PKG, 'css'))) return out;
  const { files, order, needs } = pieces();
  for (const f of files) if (!order.includes(f)) out.push(`packages/components/style.css does not @import ./css/${f}.css`);
  for (const f of order) if (!files.includes(f)) out.push(`packages/components/style.css imports ./css/${f}.css, which does not exist`);
  const dup = order.filter((f, i) => order.indexOf(f) !== i);
  if (dup.length) out.push(`packages/components/style.css imports ${dup.join(', ')} twice`);
  if (order[0] !== 'core') out.push('packages/components/style.css must import ./css/core.css first');
  for (const f of files) {
    const first = readFileSync(join(PKG, 'css', `${f}.css`), 'utf8').split('\n')[0];
    if (first !== headLine(f, needs[f])) out.push(`packages/components/css/${f}.css: first line should be\n      ${headLine(f, needs[f])}\n    (run npm run css:needs)`);
  }
  const src = readdirSync(join(PKG, 'src')).map((f) => f.replace(/\.js$/, ''));
  for (const f of files) if (f !== 'core' && f !== 'shimmer' && !src.includes(f)) out.push(`packages/components/css/${f}.css has no src/${f}.js: name each CSS file like its piece`);
  return out;
}

/** Rewrite the first line of every piece file. */
export function write() {
  const { files, needs } = pieces();
  for (const f of files) {
    const p = join(PKG, 'css', `${f}.css`);
    const lines = readFileSync(p, 'utf8').split('\n');
    if (isHead(lines[0])) lines.shift();
    writeFileSync(p, [headLine(f, needs[f]), ...lines].join('\n'));
  }
  return files.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) { const p = check(); console.log(p.length ? p.join('\n') : '✓ css pieces OK'); process.exit(p.length ? 1 : 0); }
  const { needs } = pieces();
  console.log(`rewrote the first line of ${write()} files`);
  for (const [f, n] of Object.entries(needs)) if (n.length > 1) console.log(`  ${f}: ${n.join(', ')}`);
}
