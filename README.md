# Tandem UI

Motion, components, sidebar and navbar for any website — written in plain JavaScript (no framework),
split into small packages so each project takes only what it needs.

| Package | What's inside |
|---|---|
| `@tandem/tokens` | Colours, type, radius, shadows as CSS variables · light + dark |
| `@tandem/icons` | 90+ stroke icons (folders and files too) as SVG strings |
| `@tandem/motion` | Stretchy indicator, page transition, text reveal, count-up, odometer, confetti, burger menu, drag & drop, theme reveal, send button, delete button, download button, expanding search, liquid tab bar, hold to confirm… |
| `@tandem/components` | Button, inputs, password strength, sign in / sign up, number stepper, rating, multi-select, combobox, tags input, range slider, file drop zone, switch, segmented, tabs, tags, avatar, card, accordion, carousel, tree view, table, data grid (edit + filter), booking timeline, swipe actions, date range picker, time picker, month calendar, heatmap, leaderboard, kanban board, notification feed, line chart, donut chart, gauge, virtual list, pagination, breadcrumbs, wizard, skeleton, spinner, alerts, code field, signature pad, photo upload, meter, ring, steps |
| `@tandem/overlays` | Tooltip, popover, menu, modal, drawer, toast, command palette, lightbox, context menu, product tour, loading bar |
| `@tandem/shell` | Sidebar (rail + flyout), topbar, page header, router, mobile tab bar |

## Try it
Online: **https://woraphondev.github.io/UI-Package/playground/**

Or on your own computer:
```bash
npm run dev
```
Open http://localhost:5180/playground/ to click through every piece. Each page has a live demo,
controls to tweak it and code to copy.

## Use it in a project
```bash
npm install gsap @tandem/motion @tandem/components   # pick the packages you need
```
```js
import '@tandem/tokens/style.css'
import '@tandem/motion/motion.css'
import '@tandem/components/style.css'
import { rise, indicator } from '@tandem/motion'
import { bindAll } from '@tandem/components'
```
Not on npm yet? Install from the folder: `npm install ../VanillaJS-Library/packages/motion`.
Publishing steps (scope rename, licence, release commands) are in `PUBLISHING.md`.

## Folders
- `packages/` — the library
- `playground/` — the try-it site (uses the packages itself)
- `tandem/` — the original full demo app the library came from

See `CLAUDE.md` for how to add a new motion, and `CHANGELOG.md` for versions.

## Licence
MIT — see `LICENSE`.
