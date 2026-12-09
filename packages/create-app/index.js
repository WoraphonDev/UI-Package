#!/usr/bin/env node
/* npm create @gecko-ui-kit/app my-shop
   npm create @gecko-ui-kit/app my-shop -- --template astro

   Starts a new project with Gecko UI Kit from one of the templates in templates/:
     astro    a storefront in Astro: pages drawn on the server, pieces that wake up, ready for a strict CSP
     next     a back office in Next.js: the app shell, a dashboard, a data table and a settings form
     vanilla  a dashboard in plain JavaScript (Vite): createShell, no framework
   Copies the template into the new folder, names the project, and writes the Gecko versions this release goes with.
   Nothing is installed: run npm install in the new folder (the last lines say what to run). */
import { cp, readFile, writeFile, readdir, rename, mkdir } from 'node:fs/promises';
import { existsSync, realpathSync } from 'node:fs';
import { join, resolve, basename, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline';

const HERE = dirname(fileURLToPath(import.meta.url));
export const TEMPLATES = {
  astro: 'Astro storefront: pages drawn on the server, pieces that wake up, strict CSP ready',
  next: 'Next.js back office: the app shell, a dashboard, a data table, settings',
  vanilla: 'Plain JavaScript dashboard (Vite): createShell, no framework',
};

/** The versions of the Gecko packages this release of create-app goes with (package.json "geckoVersions"). */
const versions = async () => JSON.parse(await readFile(join(HERE, 'package.json'), 'utf8')).geckoVersions;

/** A name npm accepts, from a folder name: 'My Shop' → 'my-shop'. */
export const packageName = (dir) => basename(resolve(dir)).toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^[._-]+|-+$/g, '') || 'gecko-app';

/**
 * create({ dir, template }) → { dir, template }: the new project, ready for npm install.
 * Refuses a folder that already has files in it.
 */
export async function create({ dir, template }) {
  if (!TEMPLATES[template]) throw new Error(`No template called "${template}". Pick one of: ${Object.keys(TEMPLATES).join(', ')}`);
  const to = resolve(dir);
  if (existsSync(to) && (await readdir(to)).length) throw new Error(`${dir} already has files in it. Pick a new folder.`);
  await mkdir(to, { recursive: true });
  await cp(join(HERE, 'templates', template), to, { recursive: true });
  // npm leaves .gitignore out of packages, so the templates keep it as _gitignore
  if (existsSync(join(to, '_gitignore'))) await rename(join(to, '_gitignore'), join(to, '.gitignore'));
  const file = join(to, 'package.json');
  const pkg = JSON.parse(await readFile(file, 'utf8'));
  pkg.name = packageName(dir);
  const v = await versions();
  for (const deps of [pkg.dependencies, pkg.devDependencies]) {
    for (const name of Object.keys(deps || {})) if (name.startsWith('@gecko-ui-kit/')) deps[name] = v[name] || 'latest';
  }
  await writeFile(file, JSON.stringify(pkg, null, 2) + '\n');
  return { dir: to, template };
}

async function main(argv) {
  const args = argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    console.log(`npm create @gecko-ui-kit/app [folder] -- [--template ${Object.keys(TEMPLATES).join('|')}]\n\n${Object.entries(TEMPLATES).map(([k, v]) => `  ${k.padEnd(8)} ${v}`).join('\n')}`);
    return;
  }
  const flag = (names) => { const i = args.findIndex((a) => names.includes(a)); return i >= 0 ? args[i + 1] : args.find((a) => names.some((n) => a.startsWith(`${n}=`)))?.split('=')[1]; };
  let template = flag(['--template', '-t']);
  let dir = args.find((a, i) => !a.startsWith('-') && !['--template', '-t'].includes(args[i - 1]));
  // questions read line by line, so answers piped in (printf 'shop\n1\n' | npm create …) work too
  const rl = !dir || !template ? createInterface({ input: process.stdin }) : null;
  const lines = rl?.[Symbol.asyncIterator]();
  const ask = { question: async (q) => { process.stdout.write(q); return (await lines.next()).value ?? ''; } };
  try {
    if (!dir) dir = (await ask.question('Project folder (gecko-app): ')).trim() || 'gecko-app';
    if (!template) {
      const keys = Object.keys(TEMPLATES);
      console.log(keys.map((k, i) => `  ${i + 1}. ${k.padEnd(8)} ${TEMPLATES[k]}`).join('\n'));
      const a = (await ask.question(`Template (1-${keys.length}, or a name) [1]: `)).trim() || '1';
      template = keys[Number(a) - 1] || a;
    }
  } finally { rl?.close(); }
  const made = await create({ dir, template });
  const rel = relative(process.cwd(), made.dir) || '.';
  console.log(`\n✓ A ${template} project in ${rel}. Next:\n\n  cd ${rel}\n  npm install\n  npm run dev\n`);
}

// run as a command (npm create), not when another file imports create()
const self = fileURLToPath(import.meta.url);
if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(self)) {
  main(process.argv).catch((e) => { console.error(`✗ ${e.message}`); process.exit(1); });
}
