---
title: Strict Content-Security-Policy
description: Run Gecko under a CSP with no 'unsafe-inline' styles, in Astro, Next.js, Nuxt or by hand.
sidebar:
  order: 7
---

A Content-Security-Policy (CSP) is the browser's list of what a page may run. Without `'unsafe-inline'` in
`style-src` (for example Astro's `security.csp`, or Next.js with a nonce), the browser blocks every `style="…"`
attribute written into HTML. Some Gecko pieces need those for sizes and colours.

## Turn on strict mode

```js
import { strictCsp } from '@gecko-ui-kit/motion'
strictCsp()   // once, before Gecko draws anything (on the server too, if it draws Gecko's HTML)
```

Gecko then writes `data-gk-css="…"` instead of `style="…"`, in every package, React and Vue included. A small watcher
copies those values into `el.style`, which a CSP doesn't block. Put the watcher in `<head>` with your nonce, so sizes
are right from the first paint:

```js
import { strictCspScript } from '@gecko-ui-kit/motion'
const head = `<script nonce="${nonce}">${strictCspScript()}</script>`
```

## In your framework

- **Astro:** `gecko({ csp: true })` with `security: { csp: true }` in `astro.config`. Astro adds the hash itself.
  The **astro** template of `npm create @gecko-ui-kit/app` has it on.
- **Next.js:** see [Strict Content-Security-Policy (Next.js with a nonce)](../../packages/react/#strict-content-security-policy-nextjs-with-a-nonce).
- **Nuxt:** see [Strict Content-Security-Policy](../../packages/vue/#strict-content-security-policy).

Gecko runs no `eval`, no inline event handlers and adds no `<script>` or `<style>` tags. Your own `style="…"` is
blocked too: use classes, or `styleAttr('…')` from motion, which follows the switch.
