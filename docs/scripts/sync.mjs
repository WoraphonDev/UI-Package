#!/usr/bin/env node
/*
  Make the "Packages" pages and the changelog of the docs site from the repo's own files, so they never drift:
  every packages/<name>/README.md → docs/src/content/docs/packages/<name>.md, and CHANGELOG.md → changelog.md.
  These files are made, not written by hand (they are in .gitignore). npm run docs:dev / docs:build run this first.
*/
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'docs/src/content/docs');
const REPO = 'https://github.com/WoraphonDev/UI-Package/blob/main/';
const PLAYGROUND = 'https://woraphondev.github.io/UI-Package/playground/';
// order in the sidebar: the ones people start with first
const ORDER = ['tokens', 'motion', 'components', 'overlays', 'shell', 'icons', 'react', 'vue', 'astro', 'testing', 'devtools', 'create-app'];

const yaml = (s) => JSON.stringify(String(s));   // a JSON string is a valid YAML string

/** A link written for GitHub (relative to the README) → the same place on the docs site, or GitHub. */
const linkFor = (href, from) => {
  if (/^([a-z]+:|#|\/\/)/i.test(href)) return href;
  const [path, hash = ''] = href.split('#');
  const abs = posix.normalize(posix.join(posix.dirname(from), path));         // repo-relative
  const pkg = abs.match(/^packages\/([^/]+)\/README\.md$/);
  const anchor = hash ? '#' + hash : '';
  if (pkg) return (from.startsWith('packages/') ? '../' : 'packages/') + pkg[1] + '/' + anchor;
  if (abs === 'CHANGELOG.md') return (from.startsWith('packages/') ? '../../' : '') + 'changelog/' + anchor;
  if (abs.startsWith('playground/') && !/\.(png|jpe?g|svg|mp4)$/.test(abs)) return PLAYGROUND + abs.slice('playground/'.length) + anchor;
  if (abs.startsWith('playground/')) return 'https://woraphondev.github.io/UI-Package/' + abs;
  return REPO + abs + anchor;
};

/** README text → page body: no top heading (the title is in the front matter), links fixed. Code blocks stay as they are. */
const body = (md, from) => {
  const out = [];
  let fence = null;
  for (const line of md.replace(/^﻿/, '').split('\n')) {
    const f = line.match(/^\s*(```+|~~~+)/);
    if (f) { if (!fence) fence = f[1]; else if (line.trim().startsWith(fence)) fence = null; out.push(line); continue; }
    if (fence) { out.push(line); continue; }
    out.push(line
      .replace(/(!?\[[^\]]*\]\()([^)\s]+)(\))/g, (_, a, href, c) => a + linkFor(href, from) + c)
      .replace(/(`(?:packages\/)?([a-z-]+)\/README\.md`)/g, (m, all, name) => (existsSync(join(ROOT, 'packages', name, 'README.md')) ? `[${all}](${linkFor('packages/' + name + '/README.md', from)})` : m)));
  }
  // the first "# Title" line goes into the front matter
  const i = out.findIndex((l) => /^#\s/.test(l));
  if (i >= 0 && out.slice(0, i).every((l) => !l.trim())) out.splice(0, i + 1);
  return out.join('\n').trim() + '\n';
};

rmSync(join(OUT, 'packages'), { recursive: true, force: true });
mkdirSync(join(OUT, 'packages'), { recursive: true });
const dirs = readdirSync(join(ROOT, 'packages')).filter((d) => existsSync(join(ROOT, 'packages', d, 'README.md')));
for (const d of dirs) {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'packages', d, 'package.json'), 'utf8'));
  const from = `packages/${d}/README.md`;
  const order = ORDER.indexOf(d) < 0 ? 99 : ORDER.indexOf(d) + 1;
  const head = ['---', `title: ${yaml(pkg.name)}`, `description: ${yaml(pkg.description || '')}`, `sidebar:`, `  label: ${yaml(d)}`, `  order: ${order}`,
    `  badge: { text: ${yaml(pkg.version)}, variant: note }`, `editUrl: ${yaml(REPO.replace('/blob/', '/edit/') + from)}`, '---', ''];
  const intro = `\`npm install ${pkg.name}\` · version ${pkg.version} · [source](${REPO}packages/${d}) · [npm](https://www.npmjs.com/package/${pkg.name})\n\n`;
  writeFileSync(join(OUT, 'packages', d + '.md'), head.join('\n') + intro + body(readFileSync(join(ROOT, from), 'utf8'), from));
}
const log = body(readFileSync(join(ROOT, 'CHANGELOG.md'), 'utf8'), 'CHANGELOG.md');
writeFileSync(join(OUT, 'changelog.md'), ['---', 'title: Changelog', 'description: Every release of the Gecko UI Kit packages.', 'tableOfContents: { maxHeadingLevel: 2 }',
  `editUrl: ${yaml(REPO.replace('/blob/', '/edit/') + 'CHANGELOG.md')}`, '---', '', log].join('\n'));
console.log(`docs: ${dirs.length} package pages and the changelog made from the READMEs`);
