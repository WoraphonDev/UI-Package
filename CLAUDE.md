# Gecko UI Kit — motion & component library

A library of motion, CSS styles, sidebar/navbar and components that other projects
install as npm packages. Each project picks only the packages it needs. It began as the motion
system of the "Tandem" demo app (`tandem/`), which stays in the repo as a full reference app.

## Agreements with the owner (keep these)
- Reply to the owner in **Thai**. They are not a developer by trade, so explain in plain words.
- **Original work only.** When the owner shows a motion they like (link, video or description)
  from someone else's site or a paid template, study how it moves and **write it again from
  scratch**. Never copy their code, branding, assets or data.
- Core is **Vanilla JS** (plain ES modules, no framework) so it works in any project.
  On top of it, `packages/react` and `packages/vue` give every piece as a React / Vue component.
- Distributed as **npm packages** under the scope `@gecko-ui-kit/*` (the owner's npm organization; it was the placeholder `@tandem`,
  which is taken on npm). `npm run rename-scope -- @name` renames it everywhere if the owner wants another.
- **GSAP 3** is a peer dependency. Import it as `gsap` and `gsap/Flip.js` (with the `.js`, so it
  works in browsers through an import map, in Node, and in bundlers).
- Every motion respects `prefers-reduced-motion` (use `RM()` / `D()` from `@gecko-ui-kit/motion`).

## Layout
```
packages/
  tokens/      CSS variables (light + dark), reset/base styles
  icons/       icon(name) → inline SVG string, ICONS list
  motion/      all animation helpers (indicator, swap, title, rise, count, drag, theme…)
  components/  CSS + HTML builders + behaviours (button, seg, switch, tabs, meter, ring…)
  overlays/    popover, menu, modal, drawer, toast, tooltip, command palette
  shell/       app shell: sidebar (+ rail + flyout), topbar, page header/tabs, router, mobile tabbar
  react/       every piece as a React component (Next.js); src/<group>.js + .d.ts, tests in test/<group>.fixtures.tsx
  vue/         every piece as a Vue 3 component (Nuxt); src/<group>.js + .d.ts, tests in test/<group>.fixtures.ts + .types.tsx
playground/    the try-it website (built with the packages themselves)
tandem/        the original demo app (reference only, not a package)
```
- No build step. Packages ship plain ES modules + CSS exactly as written.
- The playground loads packages straight from `packages/` through an import map in
  `playground/index.html`, and GSAP from the jsdelivr CDN.
- **Apps ship only what they use** (the owner's Marketplace will have many visitors):
  - JS: import from a package by name (`import { g, RM } from '@gecko-ui-kit/motion'`), never `import * as M` followed
    by `const { … } = M;`. Nothing may run when a file loads (no top-level `enhance(…)` in components): a bundler then
    keeps everything.
  - Components CSS lives in `packages/components/css/<piece>.css`, named like `src/<piece>.js`. `style.css` only
    `@import`s them, in order. A new piece's CSS goes in its own file plus an `@import` line in `style.css`; shared
    builder styles go in `css/core.css`. Then run `npm run css:needs`, which rewrites each file's first line
    ("needs core, like…", worked out from the code by `scripts/css-pieces.mjs`).
  - Pieces import shared builders from `./core.js` (and `bindAll` from `./bindall.js`), never from `../index.js`, so
    `hydrate()` can load each piece as its own small file.
- **Every new piece also gets** (on top of the React / Vue parts below):
  - its type in the package's `index.d.ts` (`check:packages` fails on an export with no type; `npm run check:types`
    type-checks `scripts/types/sample.ts`);
  - a line in the `LOAD` table of `packages/components/src/hydrate.js` if it is built on an element (`check:packages`
    tells you the exact line);
  - its built-in texts in a `WORDS` map read through `wordsFor('<pieceName>', WORDS, opts.words)` from motion, and the
    same keys in `locales/th.js`, `zh.js` and `ru.js` of its package (Thai, Simplified Chinese, Russian; generic words).

## Run the playground
`npm run dev` (or `python3 -m http.server 5180`) in the repo root, then open
http://localhost:5180/playground/

## React package (`packages/react`)
The owner's apps (Moto_Rent, Friday_Manage) are Next.js, so **every new piece also gets its React component**:
- Build it on `src/core.js`: markup pieces draw the same HTML as the vanilla builder; pieces the vanilla code builds use
  `mounted(name, fn, { update })` (props = options, `value`/`defaultValue`, update in place, destroy on unmount);
  motions around children use `enhancer()`; app content is React nodes (portals), never HTML strings.
- Add its type to `src/<group>.d.ts`, at least one real fixture to `test/<group>.fixtures.tsx`, a section to
  `packages/react/README.md`, and run `npm run check:react -- <Name>`.
- No build step there either: plain ES modules with `createElement` (`h`), `'use client'` at the top of every file,
  nothing that reads `window`/`document` while rendering.

## Vue package (`packages/vue`)
The same set as React, for Vue 3 / Nuxt, so **every new piece also gets its Vue component** (same export name):
- Build it on `src/core.js` with `defineComponent` + render functions (`h`), no .vue files, no build step: markup pieces
  draw the same HTML; vanilla-built pieces use `mounted(name, fn, { props, model, update })`; motions use `enhancer()`.
- Vue words: the main value is `v-model` (`modelValue` / `defaultValue` / `onUpdate:modelValue`), two-way open state
  `v-model:open`; callbacks are props named like the vanilla options (`onChange` → `@change`); booleans use `B`
  (undefined when not given); app content is slots (teleported into vanilla elements), never HTML strings.
- Add its type to `src/<group>.d.ts`, a TSX line to `test/<group>.types.tsx`, a template fixture to
  `test/<group>.fixtures.ts`, a section to `packages/vue/README.md`, and run `npm run check:vue -- <Name>`.

## Checks (CI)
`npm test` = `check:packages` (package.json fields, imports declared, sibling version ranges, syntax, no old scope,
no `const { a } = M;` on a namespace import, split components CSS complete with correct `needs` lines, every export
typed, `hydrate()` knows every piece)
+ `check:size` (esbuild builds tiny sample apps, e.g. one `card`, and fails when one goes over its gzipped budget in
`scripts/check-size.mjs`; raise a budget only when a piece really needs it, and say why in the commit)
+ `check:types` (TypeScript, strict, checks `scripts/types/sample.ts` against every package's `.d.ts`)
+ `check:react` (every React fixture: server render, hydrate in StrictMode, check, unmount; desktop + phone)
+ `check:vue` (every Vue fixture: types, server render, hydrate, check, unmount, mount again, unmount; desktop + phone)
+ `check:smoke` (Playwright opens all playground pages, desktop light + phone dark reduced-motion; fails on JS errors,
sideways scroll, or a control that does not change its code)
+ `check:layout` (opens every page in the last commit and in your working tree, desktop + phone, and fails if an element
moved or changed size by more than 2px; pictures go to `.layout-report/`). A change meant to move things passes with a
commit-message line `Layout-OK: foundations/icons pickers/seg` (or `all`); before committing use
`LAYOUT_OK="foundations/icons" npm test`. Never add Layout-OK for a page you have not looked at.
GitHub Actions runs all seven on every push, each on its own machine side by side (`.github/workflows/check.yml`; the
layout job compares with the commit before the push and uploads the pictures when it fails).
Speed: React, Vue and layout check 2 pages side by side on a laptop (the owner's has 8 GB, more makes it struggle) and
4 on GitHub (`CHECK_WORKERS`). `npm test` runs the steps one after another (about 7 minutes); keep it that way.
`LAYOUT_FORCE=1 npm run check:layout` compares the page with itself and must find nothing (shows the check is steady). Run `npm test` before committing; a new page is picked up from `nav.js` automatically.

## How to add a new motion (the owner will ask for this often)
1. Write it in `packages/motion/src/<file>.js` and export it from `packages/motion/index.js`.
   Accept elements or selectors, return the GSAP tween/timeline, honour `RM()`/`D()`.
2. Any CSS it needs goes in `packages/motion/motion.css`.
3. Add a playground page in `playground/pages/motion.js` (demo + controls + code),
   and add its entry to the Motion group in `playground/nav.js`.
4. Bump the version in `packages/motion/package.json` (new motion → minor: 0.1.0 → 0.2.0)
   and add a line to `CHANGELOG.md`.
5. Open the playground and check it in light and dark mode and at mobile width.

## Playground menu
Getting started · Foundations · Motion · **Components** (Buttons · Forms · Pickers & tabs · Data display ·
Progress · Marketplace & ads — the owner asked for this finer split) · Overlays · Layout. Sections live in
`playground/nav.js`; each Components section has its own page file `playground/pages/components/<section id>.js`
(helpers used by several sections in `shared.js`, CSS still in `pages/components.css`). A new section needs a line
in `DEFS` in `playground/main.js`. Code tabs come from `codeTabs()` in `playground/kit.js`.
Each page shows: a live demo, a controls panel and copyable code.
- **Every control must change the code shown under it** (the owner checks this). Write `code: (c) => …`
  and make each non-button control change the JS/HTML/CSS tabs.
- `<select>` in pages becomes the animated dropdown on its own (overlays plugs into `bindAll`); sliders use
  `class="gk-range"`, colour inputs `class="gk-swatch"`. Never leave a browser-default control unstyled.
