#!/usr/bin/env node
/*
  Rename the npm scope of every package, everywhere it is written.

    npm run rename-scope -- @your-name          rename
    npm run rename-scope -- @your-name --dry    only show what would change

  It reads the current scope from packages/motion/package.json (so it can be run again later),
  then replaces "<old>/" with "<new>/" in the packages, the playground, the READMEs and CLAUDE.md.
  CHANGELOG.md keeps its old names (it is history); a note about the rename is added at the top instead.
*/
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const dry = args.includes('--dry');
const next = args.find((a) => !a.startsWith('--'));

if (!next || !/^@[a-z0-9][a-z0-9._-]*$/.test(next)) {
  console.error('Give the new scope, all lower case and starting with @, e.g.  npm run rename-scope -- @my-name');
  process.exit(1);
}
const old = JSON.parse(readFileSync(join(ROOT, 'packages/motion/package.json'), 'utf8')).name.split('/')[0];
if (old === next) { console.log(`The packages are already called ${next}/…`); process.exit(0); }

const SKIP_DIRS = new Set(['.git', 'node_modules', 'tandem', 'scripts', '.claude', '.cache']);   // the same folders check-packages skips
const TEXT = new Set(['.js', '.mjs', '.css', '.html', '.md', '.json']);
const SKIP_FILES = new Set(['CHANGELOG.md', 'package-lock.json']);
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (!SKIP_DIRS.has(name)) walk(p); }
    else if (TEXT.has(extname(name)) && !SKIP_FILES.has(name)) files.push(p);
  }
})(ROOT);

const from = `${old}/`, to = `${next}/`;
let total = 0, changed = 0;
for (const f of files) {
  const s = readFileSync(f, 'utf8');
  const n = s.split(from).length - 1;
  if (!n) continue;
  total += n; changed++;
  console.log(`${String(n).padStart(4)}  ${relative(ROOT, f)}`);
  if (!dry) writeFileSync(f, s.split(from).join(to));
}

if (!dry && changed) {
  const cl = join(ROOT, 'CHANGELOG.md');
  const s = readFileSync(cl, 'utf8');
  const note = `> The packages were renamed from \`${old}/*\` to \`${next}/*\`. Older entries below use the old name.\n\n`;
  writeFileSync(cl, s.replace(/^# Changelog\n\n/, (h) => h + note));
}
console.log(`\n${dry ? 'Would change' : 'Changed'} ${total} mentions in ${changed} files: ${old}/… → ${next}/…`);
