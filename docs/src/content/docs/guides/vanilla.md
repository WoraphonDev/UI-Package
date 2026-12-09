---
title: Plain JavaScript
description: Gecko with no framework, with a bundler such as Vite or straight from a CDN with no build step at all.
sidebar:
  order: 4
---

The core of Gecko is plain JavaScript and CSS, so it works on any page.

## With a bundler (Vite)

```sh
npm install gsap @gecko-ui-kit/motion @gecko-ui-kit/components @gecko-ui-kit/overlays
```

```js
import '@gecko-ui-kit/tokens/style.css'
import '@gecko-ui-kit/motion/motion.css'
import '@gecko-ui-kit/components/style.css'
import '@gecko-ui-kit/overlays/style.css'

import { rise } from '@gecko-ui-kit/motion'
import { btn, card, bindAll, carousel } from '@gecko-ui-kit/components'
import { toast } from '@gecko-ui-kit/overlays'

const app = document.querySelector('#app')
app.innerHTML = card({ title: 'Bookings', body: btn('Save', { variant: 'primary' }) })
bindAll(app)                                   // wires switches, tabs, segmented controls…
rise(app.firstElementChild)
app.querySelector('.gk-btn').addEventListener('click', () => toast('Saved'))

const photos = carousel(document.querySelector('#photos'), { rewind: true })   // a built piece: a handle
```

Import pieces by name (as above), so the bundler leaves out everything you don't use.

## With no build step

Load the CSS with `<link>` tags and tell the browser where each package lives with an import map. Everything comes
from the jsDelivr CDN, so there is nothing to install:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@gecko-ui-kit/tokens@0.8/style.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@gecko-ui-kit/motion@0.16/motion.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@gecko-ui-kit/components@0.38/style.css">
<script type="importmap">
{
  "imports": {
    "gsap": "https://cdn.jsdelivr.net/npm/gsap@3.13.0/index.js",
    "gsap/": "https://cdn.jsdelivr.net/npm/gsap@3.13.0/",
    "@gecko-ui-kit/icons": "https://cdn.jsdelivr.net/npm/@gecko-ui-kit/icons@0.6/index.js",
    "@gecko-ui-kit/motion": "https://cdn.jsdelivr.net/npm/@gecko-ui-kit/motion@0.16/index.js",
    "@gecko-ui-kit/components": "https://cdn.jsdelivr.net/npm/@gecko-ui-kit/components@0.38/index.js"
  }
}
</script>
<div id="app"></div>
<script type="module">
  import { rise } from '@gecko-ui-kit/motion'
  import { btn, bindAll } from '@gecko-ui-kit/components'
  const app = document.querySelector('#app')
  app.innerHTML = '<div class="gk-card">' + btn('Hello', { variant: 'primary' }) + '</div>'
  bindAll(app)
  rise(app.querySelector('.gk-card'))
</script>
```

`@0.38` and the like pin a version: you get its bug fixes, but nothing that could break your page. Open the page
through a local server (for example `python3 -m http.server`), not by double-clicking the file.

## An app with a sidebar

`createShell()` from [shell](../../packages/shell/) gives you a sidebar with a rail, a topbar, page headers, a router
with real URLs and a phone tab bar. `npm create @gecko-ui-kit/app` with the **vanilla** template sets one up for you.
