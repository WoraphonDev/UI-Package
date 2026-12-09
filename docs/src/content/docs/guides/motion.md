---
title: Motion
description: Gecko's animation helpers, reduced motion, the global speed, and writing your own motion that behaves the same way.
sidebar:
  order: 2
---

[motion](../../packages/motion/) has every animation helper, built on GSAP 3: stretchy indicators, page transitions,
text reveals, count-ups, drag and drop, a theme switch, a marquee, tilt cards, confetti and more. The one-shot helpers
(`rise`, `reveal`, `count`, `pop`…) return the GSAP tween or timeline, so you can chain on them.

```js
import '@gecko-ui-kit/motion/motion.css'
import { rise, count, title } from '@gecko-ui-kit/motion'

rise('.card')                        // the cards rise in, one after another
count(document.querySelector('#total'), 12480)
title(document.querySelector('h1'))  // the heading's letters roll up
```

Helpers accept elements or selectors. See them all, moving, in the
[playground](https://woraphondev.github.io/UI-Package/playground/#/motion).

## Reduced motion

Every motion follows the visitor's "reduce motion" setting: things appear in place instead of moving. You can also
force it, or change the speed of everything:

```js
import { reduceMotion, speed } from '@gecko-ui-kit/motion'
reduceMotion(true)   // e.g. a "less motion" switch in your settings
speed(0.5)           // everything at half speed
```

## Your own motion

Use `RM()` (is reduced motion on?) and `D(seconds)` (the duration, or 0 with reduced motion), so your motion
behaves like Gecko's:

```js
import { g, RM, D } from '@gecko-ui-kit/motion'

export const wave = (el) => RM()
  ? g.set(el, { opacity: 1 })
  : g.fromTo(el, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: D(0.5), ease: 'power3.out' })
```

In CSS, use the speed and curve variables: `transition: transform var(--gk-dur-3) var(--gk-ease)`. With reduced
motion, Gecko's base CSS cuts every `gk-` transition to almost nothing.

## Pages that don't move download no GSAP

GSAP is downloaded only by code that animates. A page that only builds HTML with Gecko (cards, `format`, meta tags)
never makes the visitor download it. See [Small pages](../small-pages/).
