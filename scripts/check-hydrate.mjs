#!/usr/bin/env node
/*
  hydrate() builds pieces by name from the LOAD table in packages/components/src/hydrate.js. This check makes sure
  every public piece that is built on an element (`export const name = (el, …)` in src/, exported from index.js)
  is in that table, and that every name in the table points at a file that exports it.

    node scripts/check-hydrate.mjs        (check:packages runs it too)
*/
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG = join(dirname(fileURLToPath(import.meta.url)), '..', 'packages', 'components');
/** Exports built on an element that are not pieces: binders and small helpers. */
const NOT_PIECES = /^(bind|animateBits|runEnhancers|hydrate$|otp(State|Clear|Value)$|own$|takeOver$|liveLine$|speak$)/;

export function check() {
  const out = [];
  const idx = readFileSync(join(PKG, 'index.js'), 'utf8');
  const pub = {};
  for (const m of idx.matchAll(/export \{([^}]*)\} from '\.\/src\/(\w+)\.js'/g)) for (const n of m[1].split(',')) pub[n.trim()] = m[2];
  const onEl = new Map();
  for (const f of readdirSync(join(PKG, 'src')).filter((x) => x.endsWith('.js'))) {
    const src = readFileSync(join(PKG, 'src', f), 'utf8');
    for (const m of src.matchAll(/^export (?:function|const) (\w+) *(?:= *)?\(\s*(?:el|root|input)\b/gm)) onEl.set(m[1], [...(onEl.get(m[1]) || []), f.slice(0, -3)]);
  }
  const hyd = readFileSync(join(PKG, 'src', 'hydrate.js'), 'utf8');
  const table = Object.fromEntries([...hyd.matchAll(/^ {2}(\w+): \(\) => import\('\.\/(\w+)\.js'\)\.then\(\(m\) => m\.(\w+)\),$/gm)].map((m) => [m[1], [m[2], m[3]]]));
  for (const [name, file] of Object.entries(pub)) {
    if (!onEl.has(name) || NOT_PIECES.test(name)) continue;
    if (!table[name]) out.push(`packages/components/src/hydrate.js: LOAD has no "${name}" (add  ${name}: () => import('./${file}.js').then((m) => m.${name}),)`);
  }
  for (const [name, [file, exp]] of Object.entries(table)) {
    if (name !== exp) out.push(`packages/components/src/hydrate.js: LOAD.${name} takes m.${exp}; use the same name`);
    if (!onEl.get(exp)?.includes(file)) out.push(`packages/components/src/hydrate.js: LOAD.${name} imports ./${file}.js, which does not export ${exp}(el, …)`);
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const p = check(); console.log(p.length ? p.join('\n') : '✓ hydrate() knows every piece'); process.exit(p.length ? 1 : 0);
}
