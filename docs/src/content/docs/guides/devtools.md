---
title: Dev panel
description: A Gecko panel while you build, listing the pieces on the page, accessibility problems and motion switches.
sidebar:
  order: 10
---

[devtools](../../packages/devtools/) adds a "Gecko" panel for you while you build. Visitors never get it.

- **Pieces:** every piece on the page, its options, and whether it is built or still waiting. Point at a row to
  outline the element.
- **Checks:** buttons and links with no name, photos with no `alt`, fields with no label, text too faint on its
  background.
- **Motion:** motion off, slow motion, light and dark, and whether strict CSP mode is on.

```sh
npm install -D @gecko-ui-kit/devtools
```

**Astro**: nothing else to add. `astro dev` shows a **Gecko** app in Astro's dev toolbar.

**Anything else**:

```js
import { devtools } from '@gecko-ui-kit/devtools'
if (import.meta.env.DEV) devtools()   // in Next.js: if (process.env.NODE_ENV === 'development')
```

A small **Gecko** button appears in the bottom-left corner, with the number of problems found.
