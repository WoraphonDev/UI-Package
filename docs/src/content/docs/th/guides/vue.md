---
title: Nuxt และ Vue
description: ทุกชิ้นของ Gecko เป็นคอมโพเนนต์ Vue 3 สำหรับ Nuxt ใช้ v-model กับ slot ได้ และมี type ของ TypeScript ครบ
sidebar:
  order: 3
---

`@gecko-ui-kit/vue` มีทุกชิ้นเป็นคอมโพเนนต์ Vue 3 ชื่อเดียวกับฝั่ง React

## ตั้งค่า (Nuxt)

```sh
npm install gsap @gecko-ui-kit/vue
```

โหลด CSS ครั้งเดียวตามลำดับนี้ แล้วลงทะเบียนคอมโพเนนต์ด้วย plugin เล็กๆ:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  css: [
    '@gecko-ui-kit/tokens/style.css',      // ตัวแปร + reset เล็กๆ (ต้องมาก่อน)
    '@gecko-ui-kit/motion/motion.css',
    '@gecko-ui-kit/components/style.css',
    '@gecko-ui-kit/overlays/style.css',
    '@gecko-ui-kit/shell/style.css',       // เฉพาะถ้าใช้โครงแอป
    '~/assets/main.css',                   // CSS ของเราเองไว้ท้ายสุด
  ],
})
```

```ts
// plugins/gecko.ts
import { GeckoUI } from '@gecko-ui-kit/vue'
export default defineNuxtPlugin((nuxt) => {
  nuxt.vueApp.use(GeckoUI)                       // ใช้ <Button>, <Rating>, <Modal>… ได้ในทุก template
  // nuxt.vueApp.use(GeckoUI, { prefix: 'G' })   // → <GButton>, <GRating>…
})
```

## ใช้คอมโพเนนต์

```vue
<script setup lang="ts">
const score = ref(4)
const open = ref(false)
</script>

<template>
  <Rating v-model="score" :max="5" />
  <Button @click="open = true">เขียนรีวิว</Button>
  <Modal v-model:open="open" title="รีวิวของคุณ">…</Modal>
</template>
```

- ค่าหลักใช้ `v-model` ส่วนสถานะเปิดปิดใช้ `v-model:open`
- callback เป็น event ชื่อเดียวกับตัวเลือก: `onChange` กลายเป็น `@change`
- เนื้อหาของแอปใส่ใน slot ไม่ใช่ข้อความ HTML

## อ่านต่อ

CSP แบบเข้มงวด, ภาษาไทย, `format`, รูปภาพ, อีเมล, SEO และ props ของทุกคอมโพเนนต์: ดู[หน้าแพ็กเกจ vue](../../packages/vue/)
