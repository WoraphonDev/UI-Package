---
title: Testing your app
description: Test an app that uses Gecko in Vitest or Jest without waiting for animations.
sidebar:
  order: 9
---

[testing](../../packages/testing/) turns Gecko's motion off, builds pieces like the app does, and adds what jsdom
lacks (`matchMedia`, `IntersectionObserver`, `ResizeObserver`…).

```sh
npm install -D @gecko-ui-kit/testing
```

```js
// vitest.setup.js (Vitest: environment 'jsdom', and this file in setupFiles)
import { afterEach } from 'vitest'
import { setupGecko, cleanup } from '@gecko-ui-kit/testing'

setupGecko()
afterEach(cleanup)
```

```js
import { test, expect } from 'vitest'
import { mount, settle } from '@gecko-ui-kit/testing'
import { island } from '@gecko-ui-kit/components'

test('the rating shows the saved score', async () => {
  const { el } = mount(island('rating', { value: 3 }, { id: 'stars' }))
  await settle()
  expect(el.querySelectorAll('[aria-checked="true"]')).toHaveLength(1)
})
```

- `mount(html)` puts HTML in the page and builds its pieces. `with` passes options that are functions.
- `await settle()` after `mount()` and after each click: pieces built, every animation at its end.
- React and Vue apps test their Gecko components with Testing Library as usual. Add `setupGecko()` to the setup file
  and `await settle()` after an action that animates.
