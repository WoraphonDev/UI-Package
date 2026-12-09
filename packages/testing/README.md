# @gecko-ui-kit/testing

Helpers for testing an app that uses Gecko UI Kit, in Vitest or Jest (with jsdom or happy-dom) or in a real
browser.

- **No waiting for animations.** Gecko's motion is turned off, and `settle()` puts any animation still running at
  its end. You never tick GSAP by hand.
- **Pieces built like in the app.** `mount()` puts HTML in the page and brings it to life (`hydrate()` for every
  `data-gk` piece, then the plain controls). `settle()` waits for pieces whose code is still loading.
- **What jsdom lacks** (`matchMedia`, `IntersectionObserver`, `ResizeObserver`, `requestIdleCallback`, `scrollTo`) is
  added only where it is missing.

```sh
npm install -D @gecko-ui-kit/testing
```

## Set up

```js
// vitest.setup.js (Vitest: test.environment 'jsdom' and test.setupFiles in vitest.config)
import { afterEach } from 'vitest';
import { setupGecko, cleanup } from '@gecko-ui-kit/testing';

setupGecko();
afterEach(cleanup);
```

`setupGecko({ motion: true })` keeps the motion on (`settle()` still ends it). `setupGecko({ visible: false })` keeps
"when visible" pieces waiting.

## Write a test

```js
import { test, expect } from 'vitest';
import { mount, settle } from '@gecko-ui-kit/testing';
import { island } from '@gecko-ui-kit/components';

test('the rating shows the saved score', async () => {
  const { el } = mount(island('rating', { value: 3 }, { id: 'stars' }));
  await settle();
  expect(el.querySelectorAll('[aria-checked="true"]')).toHaveLength(1);
});

test('saving a date calls the app', async () => {
  const saved = [];
  const { el } = mount(island('dateRange', {}, { id: 'dates' }), { with: { dates: { onChange: (v) => saved.push(v) } } });
  await settle();
  // …click a day, then:
  await settle();
  expect(saved).not.toHaveLength(0);
});
```

| Function | What it does |
| --- | --- |
| `setupGecko({ motion, visible })` → `restore()` | Motion off, missing browser features added. Once, in a setup file. |
| `mount(html \| element, { bind, with, pieces, into })` → `{ el, islands, unmount() }` | HTML into a new `<div>` in the page, pieces built and controls wired. `with`: options that are functions, by `data-gk-id`. |
| `await settle()` | Pieces built, every animation at its end. Call it after `mount()` and after each click. |
| `finishMotion()` | Every animation that can end, at its end, now (endless loops are left alone). |
| `cleanup()` | Everything `mount()` put up taken down, every animation stopped. In `afterEach`. |

jsdom does not keep CSS transforms (a bar's `scaleX`, a slide's `x`). Read those with `gsap.getProperty(el, 'scaleX')`
from `@gecko-ui-kit/motion`, or test them in a real browser (Playwright).

React and Vue apps test their Gecko components with Testing Library as usual. Add `setupGecko()` to the setup file,
and `await settle()` (or `finishMotion()`) after an action that animates.
