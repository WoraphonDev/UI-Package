---
title: Nuxt and Vue
description: Every Gecko piece as a Vue 3 component, for Nuxt, with v-model, slots and TypeScript types.
sidebar:
  order: 3
---

`@gecko-ui-kit/vue` has every piece as a Vue 3 component, with the same names as the React ones.

## Set up (Nuxt)

```sh
npm install gsap @gecko-ui-kit/vue
```

Load the CSS once, in this order, and register the components with a small plugin:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  css: [
    '@gecko-ui-kit/tokens/style.css',      // variables + small reset (first)
    '@gecko-ui-kit/motion/motion.css',
    '@gecko-ui-kit/components/style.css',
    '@gecko-ui-kit/overlays/style.css',
    '@gecko-ui-kit/shell/style.css',       // only if you use the app shell
    '~/assets/main.css',                   // your own styles last
  ],
})
```

```ts
// plugins/gecko.ts
import { GeckoUI } from '@gecko-ui-kit/vue'
export default defineNuxtPlugin((nuxt) => {
  nuxt.vueApp.use(GeckoUI)                       // <Button>, <Rating>, <Modal>… in every template
  // nuxt.vueApp.use(GeckoUI, { prefix: 'G' })   // → <GButton>, <GRating>…
})
```

## Use the components

```vue
<script setup lang="ts">
const score = ref(4)
const open = ref(false)
</script>

<template>
  <Rating v-model="score" :max="5" />
  <Button @click="open = true">Write a review</Button>
  <Modal v-model:open="open" title="Your review">…</Modal>
</template>
```

- The main value is `v-model`; open state is `v-model:open`.
- Callbacks are events named like the options: `onChange` becomes `@change`.
- App content goes in slots, never HTML strings.

## More

Strict CSP, Thai words, `format`, images, emails, SEO and every component with its props: see the
[vue package page](../../packages/vue/).
