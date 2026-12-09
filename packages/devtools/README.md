# @gecko-ui-kit/devtools

A "Gecko" panel for while you build (never for visitors):

- **Pieces:** every piece `hydrate()` knows on the page (`<Carousel>`, `island('rating', …)`), with its options and
  whether it is built, waiting ("when visible" / "idle") or not built (for example, its options are not JSON). It
  also counts how many of each component the page draws. Point at a row to outline the element on the page; click it
  to scroll there (the element is logged in the console too).
- **Checks:** accessibility problems on the page as it is now:
  - a button, link, switch or tab with no name;
  - a photo with no `alt`;
  - a field with no label (a placeholder is not one);
  - text too faint on its background (WCAG AA: 4.5:1, or 3:1 for big text).
- **Motion:** motion off (as with reduced motion), slow motion (¼ speed), light / dark, and whether strict CSP mode
  is on.

```sh
npm install -D @gecko-ui-kit/devtools
```

## Astro

Nothing to add. With `@gecko-ui-kit/astro`, `astro dev` shows a **Gecko** app in Astro's dev toolbar at the bottom of
the page. `gecko({ devtools: false })` leaves it out. It is never in `astro build`.

## Any other app (Vite, Next.js, plain HTML)

```js
import { devtools } from '@gecko-ui-kit/devtools';

if (import.meta.env.DEV) devtools();      // Vite; in Next.js: if (process.env.NODE_ENV === 'development')
```

A small **Gecko** button appears in the bottom-left corner, with the number of problems found. In React, call it in a
`useEffect` in your root layout and return its `destroy`:

```tsx
'use client';
import { useEffect } from 'react';
export function GeckoDevtools() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') return;
    let d: { destroy(): void } | undefined;
    import('@gecko-ui-kit/devtools').then(({ devtools }) => { d = devtools(); });
    return () => d?.destroy();
  }, []);
  return null;
}
```

## As data (tests, scripts)

```js
import { scan } from '@gecko-ui-kit/devtools';

const { islands, components, issues } = scan(document);
// issues: [{ el, kind: 'name' | 'alt' | 'label' | 'contrast', message }]
```

| Function | What it does |
| --- | --- |
| `devtools({ open })` → `{ refresh, open, close, destroy }` | The corner button and its panel, in a shadow root (your CSS does not reach it). |
| `panel(container, { inline, open })` | The panel inside an element or shadow root you give. |
| `scan(root, { contrast })` → `{ islands, components, issues, strictCsp }` | What the panel shows. `contrast: false` skips the slowest check. |
| `nameOf(el)` · `contrast(a, b)` · `parseColor(c)` | The helpers it uses. |

The panel's own styles go in through CSSOM (`adoptedStyleSheets`), so it works under a strict CSP as well. These
checks catch common mistakes only: also test with the keyboard and a screen reader.
