#!/usr/bin/env node
/*
  Publish every package whose version is not on npm yet, one at a time.

    npm run release          publish
    npm run release:dry      only show what would be published (npm publish --dry-run)

  A package whose version is already on npm is skipped (npm would refuse it anyway, and that used to stop the
  whole release). If one publish fails, the run stops there; run it again and the ones already sent are skipped.
  Anything else after the command goes to npm publish as it is, e.g. npm run release -- --otp=123456.
*/
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const dry = args.includes('--dry');
const extra = args.filter((a) => a !== '--dry');

const npm = (cmd, opts = {}) => spawnSync('npm', cmd, { cwd: ROOT, encoding: 'utf8', shell: process.platform === 'win32', ...opts });

/** Is this exact version on npm? A package npm has never seen answers 404, which also means no. */
const published = (name, version) => {
  const r = npm(['view', `${name}@${version}`, 'version']);
  if (r.status === 0) return r.stdout.trim() === version;
  if (/E404|404 Not Found/.test(r.stderr)) return false;
  console.error(`Could not ask npm about ${name}:\n${r.stderr.trim()}`);
  process.exit(1);
};

const packages = readdirSync(join(ROOT, 'packages'))
  .filter((d) => existsSync(join(ROOT, 'packages', d, 'package.json')))
  .map((d) => ({ dir: `packages/${d}`, ...JSON.parse(readFileSync(join(ROOT, 'packages', d, 'package.json'), 'utf8')) }))
  .filter((p) => !p.private);

const todo = [];
for (const p of packages) {
  if (published(p.name, p.version)) console.log(`  skip  ${p.name}@${p.version} (already on npm)`);
  else { console.log(`  new   ${p.name}@${p.version}`); todo.push(p); }
}

if (!todo.length) { console.log('\n✓ Nothing to publish: every version is already on npm.'); process.exit(0); }

if (!dry && npm(['whoami']).status !== 0) {
  console.error('\n✗ Not signed in to npm (npm then says "404 Not Found"). Run `npm login`, then this again.');
  process.exit(1);
}

console.log(`\n${dry ? 'Trying' : 'Publishing'} ${todo.length} package(s)…`);
for (const [i, p] of todo.entries()) {
  console.log(`\n── ${i + 1}/${todo.length} ${p.name}@${p.version}`);
  const r = npm(['publish', '-w', p.dir, ...(dry ? ['--dry-run'] : []), ...extra], { stdio: 'inherit' });
  if (r.status !== 0) {
    const done = todo.slice(0, i).map((x) => x.name);
    console.error(`\n✗ ${p.name} was not published.${done.length ? ` Already sent: ${done.join(', ')}.` : ''}`
      + ' Fix the error above and run the command again: what is already on npm is skipped.');
    process.exit(r.status || 1);
  }
}
console.log(`\n✓ ${dry ? 'Would publish' : 'Published'}: ${todo.map((p) => `${p.name}@${p.version}`).join(', ')}`);
