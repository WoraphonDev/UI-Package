---
title: How Gecko works
description: The packages, the two kinds of pieces, how a page wakes up, and the names every piece shares.
sidebar:
  order: 2
---

## Packages

Gecko is split into small packages so a project takes only what it uses:

| Package | What's inside |
| --- | --- |
| [tokens](../../packages/tokens/) | Colours, type, radius, shadows and speeds as CSS variables, light and dark |
| [motion](../../packages/motion/) | Every animation helper, on GSAP 3 |
| [components](../../packages/components/) | Buttons, forms, pickers, data display, charts, marketplace pieces |
| [overlays](../../packages/overlays/) | Tooltip, popover, menu, modal, drawer, toast, command palette, tour… |
| [shell](../../packages/shell/) | Sidebar, topbar, page header, router, phone tab bar |
| [icons](../../packages/icons/) | Stroke icons as SVG strings |
| [react](../../packages/react/), [vue](../../packages/vue/), [astro](../../packages/astro/) | Every piece as a component of your framework |
| [testing](../../packages/testing/), [devtools](../../packages/devtools/) | Test helpers and a dev panel, for developers only |

The core is plain JavaScript (ES modules) and CSS, with no build step. React, Vue and Astro draw the same HTML, so a
piece looks and moves the same everywhere.

## Two kinds of pieces

- **Markup pieces** are HTML strings: `btn()`, `card()`, `tag()`, `seg()`, `sw()`, `kpi()`… You put them in the
  page, and `bindAll(root)` wires the controls in it (switches, tabs, segmented controls, meters).
- **Built pieces** are made on an element and handed back as a handle: `carousel(el, options)`,
  `dateRange(el, options)`, `dataGrid(el, options)`… Each handle has `destroy()`, and most have `set()` and
  `update()`.

## Pages drawn on a server

On a server-drawn page (Astro, SSR, a CMS), the server writes the HTML and `hydrate()` brings to life only the pieces
that need JavaScript. It fetches each piece's code only when the page has that piece, and GSAP only when something
moves. A piece can wake up at once, when the browser is idle, when it scrolls into view, or at a screen size. See
[Small pages](../../guides/small-pages/).

## Names that are the same everywhere

Learn these once. Every piece that has the thing uses the same name:

- `el`: the piece's element, on every handle.
- `destroy()`: take it away (React and Vue call it for you).
- `set(value)`: change the value from code, without calling `onChange`.
- `setItems(list)`: replace the whole list (data grid, kanban, calendar, multi-select…).
- `update(options)`: change options in place.
- `onChange(value)`: the value changed by the person using it.
- `onOpenChange(open)`: anything that opens and closes says so with this.
- `words`: the piece's built-in texts, to change a few of them (see [Languages](../../guides/languages/)).

## Motion and accessibility

Every motion respects `prefers-reduced-motion`: with it on, things appear in place instead of moving. Pieces have
keyboard support and screen reader texts, and grey text reaches the WCAG AA contrast of 4.5:1.
