---
title: Small pages
description: Ship only what a page uses. Import by name, load CSS per piece, and wake up server-drawn pages with hydrate().
sidebar:
  order: 5
---

A marketplace has many visitors on slow phones. Gecko is built so each page downloads only what it shows.

## JavaScript: import by name

```js
import { card, rating } from '@gecko-ui-kit/components'   // ✓ the bundler keeps only these
```

Bundlers (Vite, Astro, Next.js, Nuxt) leave out every piece you don't import: one `card` is about 4 kB gzipped, not
the whole package. Avoid `import * as C` followed by picking names off `C`: the bundler then keeps everything.

## CSS: one file per piece

`components/style.css` has every piece at once (about 71 kB gzipped). For a lighter page, load `css/core.css`
(buttons, inputs, tabs, cards, switch, table…) and then one file per piece. The first line of each file says what it
needs first:

```js
import '@gecko-ui-kit/tokens/style.css'
import '@gecko-ui-kit/components/css/core.css'
import '@gecko-ui-kit/components/css/carousel.css'
import '@gecko-ui-kit/components/css/rating.css'
```

## Server-drawn pages: hydrate()

On an Astro, SSR or CMS page, the server writes the HTML and `hydrate()` brings to life only the pieces that need
JavaScript. Its first file is about 3 kB and brings no GSAP; each piece's code is fetched only when the page has it,
and GSAP only when something moves.

```js
import { hydrate } from '@gecko-ui-kit/components/hydrate'
hydrate(document)
```

A piece can wait: `data-gk-when="visible"` (or `when="visible"` on an Astro component) builds it only when it scrolls
near, `idle` when the browser has a quiet moment, `media:(max-width: 760px)` only on phones. The Astro integration
calls `hydrate()` for you, after every page change. Details:
[Pages drawn on a server](../../packages/components/#pages-drawn-on-a-server-astro-ssr-a-cms-island--hydrate).

## Checked on every change

`npm run check:size` in the repo builds small sample apps (one `card`, one carousel…) and fails when one grows past its
budget, so pages stay small as Gecko grows.
