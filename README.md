# Gecko UI Kit

Motion, components, sidebar and navbar for any website — written in plain JavaScript (no framework),
split into small packages so each project takes only what it needs.

[![Gecko UI Kit demo video (17 s)](playground/assets/gecko-ui-kit-demo.jpg)](playground/assets/gecko-ui-kit-demo.mp4)

| Package | What's inside |
|---|---|
| `@gecko-ui-kit/tokens` | Colours, type, radius, shadows, speeds & curves, focus ring as CSS variables · light + dark |
| `@gecko-ui-kit/icons` | 90+ stroke icons (folders and files too) as SVG strings |
| `@gecko-ui-kit/motion` | Stretchy indicator, page transition, text reveal, typewriter, word rotator, shine text, highlighter, scroll reveal, logo marquee, tilt card, spotlight cards, card expand, stack cards, ripple, pull to refresh, count-up, odometer, confetti, burger menu, drag & drop, theme reveal, send button, delete button, download button, expanding search, liquid tab bar, hold to confirm… |
| `@gecko-ui-kit/components` | Button, like & bookmark, notification bell, pay button, speed dial, copy button, add → quantity, swipe to confirm, toggle group, follow button, resend countdown, back to top, glow button, inline edit, mentions, money & phone fields, chat, countdown, compare plans, checklist, Gantt chart, listing card and listing grid with ads, ad slot, ad booking, boost picker, ad stats, book bar, booking request, compare tray, saved search, make an offer, slot bid, review summary, seller badge, photo order, price summary, inspection pins, status tracker, segmented progress, profile completeness, goal & budget bar, upload queue, usage bar, time left, inputs, radio cards, email subscribe, pricing toggle, password strength, sign in / sign up, number stepper, rating, multi-select, combobox, tags input, range slider, file drop zone, switch, segmented, tabs, tags, avatar, card, accordion, carousel, tree view, table, data grid (edit + filter), booking timeline, swipe actions, date range picker, time picker, month calendar, heatmap, leaderboard, kanban board, notification feed, activity timeline, before / after, line chart, donut chart, gauge, virtual list, pagination, breadcrumbs, wizard, skeleton, spinner, typing indicator, alerts, code field, signature pad, photo upload, meter, ring, steps |
| `@gecko-ui-kit/overlays` | Tooltip, popover, menu, modal, drawer, toast, command palette, lightbox, context menu, product tour, loading bar, cookie banner, hover card, share button, filter bar, report dialog, split button, background task |
| `@gecko-ui-kit/shell` | Sidebar (rail + flyout), topbar, page header, router, mobile tab bar |
| `@gecko-ui-kit/react` | Every piece above as a React component (Next.js ready, TypeScript types) |
| `@gecko-ui-kit/vue` | Every piece above as a Vue 3 component (Nuxt ready, TypeScript types) |
| `@gecko-ui-kit/astro` | Gecko in Astro: one line in `astro.config`, an Astro component per piece, pieces that wake up after every page change |
| `@gecko-ui-kit/testing` | Test helpers for Vitest / Jest: motion off, `mount()` and `settle()` (no waiting for animations) |
| `@gecko-ui-kit/devtools` | A dev panel: the pieces on the page and their options, accessibility checks, motion controls (joins Astro's dev toolbar) |
| `@gecko-ui-kit/create-app` | `npm create @gecko-ui-kit/app`: a new project from a template (Astro storefront, Next.js back office, plain JavaScript dashboard) |

## Try it
Online: **https://woraphondev.github.io/UI-Package/playground/**

Docs (install, guides for Astro, Next.js, Nuxt and plain JavaScript, every package, in English and Thai):
**https://woraphondev.github.io/UI-Package/docs/**. Run them locally with `npm run docs:dev`.

Or on your own computer:
```bash
npm run dev
```
Open http://localhost:5180/playground/ to click through every piece. Each page has a live demo,
controls to tweak it and code to copy.

## Use it in a project
Starting from nothing? `npm create @gecko-ui-kit/app my-app` makes a ready project (Astro, Next.js or plain
JavaScript). Under a strict Content-Security-Policy, see *Strict Content-Security-Policy* in `packages/motion/README.md`.

```bash
npm install gsap @gecko-ui-kit/motion @gecko-ui-kit/components   # pick the packages you need
```
```js
import '@gecko-ui-kit/tokens/style.css'
import '@gecko-ui-kit/motion/motion.css'
import '@gecko-ui-kit/components/style.css'
import { rise, indicator } from '@gecko-ui-kit/motion'
import { bindAll } from '@gecko-ui-kit/components'
```
Using React or Next.js? Install `@gecko-ui-kit/react` and use components instead:
```tsx
import { Button, DataGrid, Modal } from '@gecko-ui-kit/react'
```
See `packages/react/README.md` for setup and every component.

Using Vue or Nuxt? Install `@gecko-ui-kit/vue`:
```vue
<Rating v-model="score" :max="5" />
<Modal v-model:open="open" title="Edit bike">…</Modal>
```
See `packages/vue/README.md` for setup and every component.

Using Astro? Install `@gecko-ui-kit/astro`, add `gecko()` to `integrations` in `astro.config`, then:
```astro
<Carousel rewind when="visible">{photos.map((p) => <img src={p.src} alt={p.alt} />)}</Carousel>
```
See `packages/astro/README.md`.

The packages are on npm: https://www.npmjs.com/org/gecko-ui-kit
Publishing steps (scope rename, licence, release commands) are in `PUBLISHING.md`.

## Checks
Every push to GitHub runs the checks in `.github/workflows/check.yml` (the ✓ or ✗ next to each commit).
Run the same on your computer before a release:
```bash
npm install
npx playwright install chromium   # once, downloads the test browser
npm test
```
- `npm run check:packages`: package names, versions, licence, imports and that every file parses (a few seconds)
- `npm run check:smoke`: opens every playground page on desktop and on a phone in dark mode with reduced motion,
  fails on any JavaScript error or sideways scroll, and checks that every control changes the code shown under it
  (about a minute; `npm run check:smoke -- motion` checks only the motion pages)
- `npm run check:react`: draws every React component on the server, hydrates it in StrictMode on desktop and phone,
  runs its checks and unmounts it (about three minutes; `npm run check:react -- Rating` checks only some)
- `npm run check:vue`: the same for every Vue component (types, server render, hydrate, checks, unmount, then mount
  once more and unmount; `npm run check:vue -- Rating` checks only some)
- `npm run check:astro`: builds a small Astro site (normal and under a strict CSP), opens it and changes pages
- `npm run check:create`: makes a project from each create-app template, builds the Astro and plain ones and opens them
- `npm run check:testing`: the testing and devtools helpers in jsdom (a few seconds)
- `npm run check:docs`: builds the docs site and fails on a link that goes nowhere (a page or a `#heading`)

## Folders
- `packages/` — the library
- `playground/` — the try-it site (uses the packages itself)
- `docs/` — the docs site (Starlight); its package pages are made from the READMEs when it builds
- `tandem/` — the original full demo app the library grew out of (kept for reference)
- `scripts/` — the checks, and the scope rename

See `CLAUDE.md` for how to add a new motion, and `CHANGELOG.md` for versions.

## Licence
MIT — see `LICENSE`.
