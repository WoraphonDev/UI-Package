#!/usr/bin/env node
/*
  Checks every package in packages/ before it can reach npm. No browser, no installs, a few seconds.

    npm run check:packages

  - package.json: scope, version, MIT licence, public access, repository and exports all present
  - every file a package imports exists, and every package it imports is in its dependencies
  - packages that use each other ask for a version range the sibling's current version fits
  - every .js file parses (node --check)
  - CDN links in the playground pin the current x.y of each package
  - no old package name (@tandem/) is left outside CHANGELOG.md (and its copy in the docs) and tandem/
  - no `const { a, b } = M;` on a namespace import (bundlers then keep the whole package; import { a, b } instead)
  - the split components CSS is complete and every piece file says what it needs (scripts/css-pieces.mjs)
  - no package writes a style="…" attribute into HTML (blocked by a strict CSP; styleAttr() from motion instead)
  - no ${…} typed inside a plain '…' string (it reaches the page as text; backticks were meant)
  - @gecko-ui-kit/astro has an Astro component for every piece hydrate() knows (scripts/astro-wrappers.mjs)
  - hydrate() can build every components piece by name (scripts/check-hydrate.mjs)
  - a package with types declares every export of its index.js in its .d.ts, and nothing more
  Exits with 1 and a list of problems if anything is wrong.
*/
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { check as checkCssPieces } from './css-pieces.mjs';
import { check as checkAstroWrappers } from './astro-wrappers.mjs';
import { check as checkHydrate } from './check-hydrate.mjs';
import { runtimeExports, declaredExports } from './lib/exports.mjs';
import { strayTemplateStrings } from './lib/strings.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const bad = (where, what) => problems.push(`${where}: ${what}`);
const walk = (d, skip = new Set()) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  if (statSync(p).isDirectory()) return skip.has(f) ? [] : walk(p, skip);
  return [p];
});

const dirs = readdirSync(join(ROOT, 'packages')).filter((d) => existsSync(join(ROOT, 'packages', d, 'package.json')));
const pkgs = Object.fromEntries(dirs.map((d) => [d, JSON.parse(readFileSync(join(ROOT, 'packages', d, 'package.json'), 'utf8'))]));
const scope = pkgs.motion?.name.split('/')[0];
const versionOf = Object.fromEntries(Object.values(pkgs).map((p) => [p.name, p.version]));

/* ^0.a.b takes 0.a.x (x >= b); ^a.b.c with a >= 1 takes a.x.x; ~a.b.c takes a.b.x; a plain version must match exactly. */
function fits(range, version) {
  const m = /^([~^]?)(\d+)\.(\d+)\.(\d+)$/.exec(range);
  const v = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!m || !v) return false;
  const [, op, ...r] = m, want = r.map(Number), have = v.slice(1).map(Number);
  const cmp = have[0] - want[0] || have[1] - want[1] || have[2] - want[2];
  if (cmp < 0) return false;
  if (op === '') return cmp === 0;
  if (op === '~' || want[0] === 0) return have[0] === want[0] && have[1] === want[1];
  return have[0] === want[0];
}

for (const [dir, pj] of Object.entries(pkgs)) {
  const where = `packages/${dir}`, base = join(ROOT, 'packages', dir);
  if (pj.name !== `${scope}/${dir}`) bad(where, `name should be ${scope}/${dir}, is ${pj.name}`);
  if (!/^\d+\.\d+\.\d+$/.test(pj.version || '')) bad(where, `version "${pj.version}" is not x.y.z`);
  if (pj.license !== 'MIT') bad(where, 'license should be MIT');
  if (!existsSync(join(base, 'LICENSE'))) bad(where, 'LICENSE file is missing (npm only packs the package folder)');
  if (!existsSync(join(base, 'README.md'))) bad(where, 'README.md is missing');
  if (pj.publishConfig?.access !== 'public') bad(where, 'publishConfig.access should be "public" (scoped packages are private otherwise)');
  if (pj.type !== 'module') bad(where, 'type should be "module"');
  if (!pj.repository?.url) bad(where, 'repository is missing');
  if (pj.private) bad(where, 'is marked private, npm will refuse it');
  const targets = (v) => (typeof v === 'string' ? [v] : Object.values(v || {}).flatMap(targets));
  for (const [k, v] of Object.entries(pj.exports || {})) for (const t of targets(v)) {
    // "./css/*": "./css/*" — the folder before the * must exist and hold at least one file
    const ok = t.includes('*') ? existsSync(join(base, dirname(t))) && readdirSync(join(base, dirname(t))).length > 0 : existsSync(join(base, t));
    if (!ok) bad(where, `exports "${k}" points at ${t}, which does not exist`);
    const top = t.replace(/^\.\//, '').split('/')[0];
    if (t.includes('/') && t.split('/').length > 2 && pj.files && !pj.files.some((f) => f.replace(/\/$/, '') === top)) bad(where, `exports "${k}" points into ${top}/, which "files" leaves out of the npm package`);
  }
  if (pj.types && !existsSync(join(base, pj.types))) bad(where, `types points at ${pj.types}, which does not exist`);

  const deps = { ...pj.dependencies, ...pj.peerDependencies };
  for (const [name, range] of Object.entries(pj.dependencies || {})) {
    if (versionOf[name] && !fits(range, versionOf[name])) bad(where, `asks for ${name}@${range}, but that package is now ${versionOf[name]}`);
  }

  for (const f of walk(base, new Set(['node_modules', 'templates'])).filter((f) => f.endsWith('.js'))) {
    const src = readFileSync(f, 'utf8'), rel = relative(ROOT, f);
    // `from` must follow a space, } or * (so a quoted 'from' option, e.g. anyProps('from', 'to'), is not read as an import)
    const re = /(?:^|\n)\s*(?:import|export)\s[^;]*?[\s}*]from\s*['"]([^'"]+)['"]|(?:^|\n)\s*import\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;
    for (const m of src.matchAll(re)) {
      const spec = m[1] || m[2] || m[3];
      if (spec.startsWith('.')) { if (!existsSync(resolve(dirname(f), spec))) bad(rel, `imports ${spec}, which does not exist`); continue; }
      if (spec.startsWith('node:')) continue;   // Node's own modules (the Astro integration runs in Node)
      const name = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
      if (name === pj.name) continue;           // a package may import its own subpaths
      if (!(name in deps)) bad(rel, `imports ${spec}, but ${name} is not in its package.json dependencies`);
      if (name === 'gsap' && spec !== 'gsap' && !spec.endsWith('.js')) bad(rel, `imports ${spec}: GSAP sub-paths need ".js" (e.g. gsap/Flip.js)`);
    }
    for (const [, ns] of src.matchAll(/^import \* as (\w+) from '[^']+';$/gm)) {
      const m = new RegExp(`^const \\{[^}]*\\} = ${ns};`, 'm').exec(src);
      if (m) bad(rel, `"${m[0]}" makes bundlers keep all of that package; write import { … } from it instead`);
    }
    // strict CSP: a style="…" written into HTML is blocked there, so inline styles go through styleAttr() from motion
    // (data-gk-css in strict mode). Emails are not web pages (mail apps need inline styles); icons and csp.js check
    // the switch themselves.
    if (!/components\/src\/email\.js$|motion\/src\/csp\.js$/.test(rel)) src.split('\n').forEach((line, i) => {
      if (/^\s*(\*|\/\/|\/\*)/.test(line) || /__gkStrictCsp/.test(line)) return;
      if (/\sstyle=\\?["'`$]/.test(line)) bad(`${rel}:${i + 1}`, 'writes a style="…" attribute, which a strict Content-Security-Policy blocks: use ${styleAttr(`…`)} from @gecko-ui-kit/motion (or a class)');
    });
    // a ${…} inside '…' or "…" is not filled in: the text itself lands in the page (steps() once wrote
    // ${styleAttr(…)} into its HTML this way). Text that is meant, such as a message showing code, is written \${
    for (const s of strayTemplateStrings(src)) bad(`${rel}:${s.line}`, `has \${…} inside a plain quoted string, so it is not filled in and reaches the page as text: use backticks, or write \\\${ if the text itself is meant\n    ${s.raw.length > 110 ? s.raw.slice(0, 110) + '…' : s.raw}`);
    try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
    catch (e) { bad(rel, `does not parse:\n    ${String(e.stderr).trim().split('\n').slice(0, 4).join('\n    ')}`); }
  }
}

/* Types: a package with "types" ships them (exports "." has a types condition, "files" packs them), and its .d.ts
   declares every value its index.js exports and nothing it does not (names read from the text, see lib/exports.mjs). */
const UNTYPED = new Set([
  // names a .d.ts may leave out on purpose (none at the moment)
]);
for (const [dir, pj] of Object.entries(pkgs)) {
  if (!pj.types) continue;
  const where = `packages/${dir}`, base = join(ROOT, 'packages', dir);
  const dot = pj.exports?.['.'];
  if (typeof dot !== 'object' || dot.types !== pj.types) bad(where, `exports "." should be { "types": "${pj.types}", "default": … } so TypeScript finds the types through exports`);
  const packed = (pj.files || []).some((f) => f === pj.types.replace(/^\.\//, '') || f === '*.d.ts' || f === pj.types.replace(/^\.\//, '').split('/')[0] + '/');
  if (pj.files && !packed) bad(where, `"files" leaves ${pj.types} out of the npm package (add "*.d.ts")`);
  const entry = join(base, typeof dot === 'object' ? dot.default || dot.import : dot || 'index.js');
  if (!existsSync(entry) || !existsSync(join(base, pj.types))) continue;
  const values = runtimeExports(entry).names, declared = declaredExports(join(base, pj.types)).names;
  const missing = [...values].filter((n) => !declared.has(n) && !UNTYPED.has(n));
  const stale = [...declared].filter((n) => !values.has(n));
  if (missing.length) bad(where, `${pj.types} has no declaration for ${missing.length} export(s) of the code: ${missing.join(', ')}`);
  if (stale.length) bad(where, `${pj.types} declares ${stale.join(', ')}, which the code does not export (renamed or removed?)`);
}

/* CDN links in the docs pin a version (…/@scope/motion@0.8/…): it must still match the package's x.y. */
for (const f of walk(join(ROOT, 'playground'), new Set(['node_modules'])).filter((f) => /\.(js|html|md)$/.test(f))) {
  const re = new RegExp(`cdn\\.jsdelivr\\.net/npm/${scope}/([a-z-]+)@(\\d+\\.\\d+)(?:\\.\\d+)?/`, 'g');
  for (const [, name, pinned] of readFileSync(f, 'utf8').matchAll(re)) {
    const now = versionOf[`${scope}/${name}`];
    if (!now) bad(relative(ROOT, f), `CDN link to ${scope}/${name}, which is not one of the packages`);
    else if (!now.startsWith(pinned + '.')) bad(relative(ROOT, f), `CDN link pins ${scope}/${name}@${pinned}, but the package is now ${now} (change it to @${now.split('.').slice(0, 2).join('.')})`);
  }
}

/* Old names left behind after the rename. */
const TEXT = new Set(['.js', '.mjs', '.css', '.html', '.md', '.json']);
for (const f of walk(ROOT, new Set(['.git', 'node_modules', 'tandem', 'scripts', '.claude', '.cache', 'dist', '.astro']))) {
  // the docs' changelog pages (English and Thai) are copies of CHANGELOG.md (made on build), with the same old entries
  if (!TEXT.has(extname(f)) || f.endsWith('CHANGELOG.md') || /docs[\\/]src[\\/]content[\\/]docs[\\/](th[\\/])?changelog\.md$/.test(f) || f.endsWith('package-lock.json')) continue;
  const n = readFileSync(f, 'utf8').split('@tandem/').length - 1;
  if (n) bad(relative(ROOT, f), `still says @tandem/ ${n} time(s); the packages are ${scope}/*`);
}

/* The components CSS split into css/<piece>.css: complete, and each first line says what the piece needs. */
for (const p of checkCssPieces()) problems.push(p);
for (const p of await checkAstroWrappers()) problems.push(p);
for (const p of checkHydrate()) problems.push(p);

if (problems.length) {
  console.error(`✗ ${problems.length} problem(s):\n`);
  for (const p of problems) console.error(`  • ${p}`);
  process.exit(1);
}
console.log(`✓ ${dirs.length} packages OK: ${dirs.map((d) => `${pkgs[d].name}@${pkgs[d].version}`).join(', ')}`);
