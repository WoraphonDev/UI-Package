/* The names a module exports, read from its text (nothing is run), for check:packages.
     runtimeExports(file)  every value an ES module (.js) exports, following `export * from './x.js'`
     declaredExports(file) every value a .d.ts declares (types and interfaces left out), following
                           `export * from './x.js'` to ./x.d.ts
   Other packages' `export * from '@scope/…'` are not followed: they are listed in `starFrom`. */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const strip = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');

function collect(file, dts, seen = new Set(), out = { names: new Set(), starFrom: [] }) {
  if (seen.has(file) || !existsSync(file)) return out;
  seen.add(file);
  const src = strip(readFileSync(file, 'utf8'));
  // export const a = …, b = … / export function a / export class a / export let a (.d.ts: also declare, namespace, enum)
  const decl = dts ? /^\s*export\s+(?:declare\s+)?(?:async\s+)?(function\*?|const|let|var|class|namespace|enum)\s+([\w$]+)/gm
    : /^\s*export\s+(?:async\s+)?(function\*?|const|let|var|class)\s+([\w$]+)/gm;
  for (const m of src.matchAll(decl)) out.names.add(m[2]);
  // export const a = 1, b = 2 (more names on one line, plain JS only)
  if (!dts) for (const m of src.matchAll(/^\s*export\s+(?:const|let|var)\s+([^;]*)/gm)) {
    let depth = 0, cur = '';
    for (const ch of m[1]) { if ('([{'.includes(ch)) depth++; if (')]}'.includes(ch)) depth--; if (ch === ',' && depth === 0) { const n = cur.trim().match(/^([\w$]+)\s*=/); if (n) out.names.add(n[1]); cur = ''; } else cur += ch; }
    const n = cur.trim().match(/^([\w$]+)\s*=/); if (n) out.names.add(n[1]);
  }
  if (/^\s*export\s+default\b/m.test(src)) out.names.add('default');
  // export { a, b as c } [from '…'] — `type x` entries are types
  for (const m of src.matchAll(/^\s*export\s+(type\s+)?\{([^}]*)\}/gm)) {
    if (m[1]) continue;
    for (const part of m[2].split(',')) {
      const p = part.trim(); if (!p || /^type\s/.test(p)) continue;
      const [, as] = p.split(/\s+as\s+/); out.names.add((as || p).trim());
    }
  }
  // export * from './x.js'
  for (const m of src.matchAll(/^\s*export\s+\*\s+from\s+['"]([^'"]+)['"]/gm)) {
    const spec = m[1];
    if (!spec.startsWith('.')) { out.starFrom.push(spec); continue; }
    let next = resolve(dirname(file), spec);
    if (dts) next = next.replace(/\.js$/, '.d.ts');
    collect(next, dts, seen, out);
  }
  return out;
}

export const runtimeExports = (file) => collect(file, false);
export const declaredExports = (file) => collect(file, true);
