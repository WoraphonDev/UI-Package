---
title: Content-Security-Policy แบบเข้มงวด
description: ใช้ Gecko ภายใต้ CSP ที่ไม่อนุญาต style แบบ inline ได้ ทั้งใน Astro, Next.js, Nuxt หรือตั้งเอง
sidebar:
  order: 7
---

Content-Security-Policy (CSP) คือรายการที่บอกเบราว์เซอร์ว่าหน้าเว็บนี้รันอะไรได้บ้าง ถ้า `style-src` ไม่มี `'unsafe-inline'`
(เช่น `security.csp` ของ Astro หรือ Next.js ที่ใช้ nonce) เบราว์เซอร์จะบล็อก attribute `style="…"` ทุกตัวที่เขียนอยู่ใน HTML
ซึ่งบางชิ้นของ Gecko ต้องใช้กำหนดขนาดและสี

## เปิดโหมดเข้มงวด

```js
import { strictCsp } from '@gecko-ui-kit/motion'
strictCsp()   // ครั้งเดียว ก่อน Gecko วาดอะไร (ฝั่งเซิร์ฟเวอร์ด้วย ถ้าเซิร์ฟเวอร์วาด HTML ของ Gecko)
```

เมื่อเปิดแล้ว:

- Gecko จะเขียน `data-gk-css="…"` แทน `style="…"` ในทุกแพ็กเกจ รวมถึง React และ Vue
- สคริปต์เล็กๆ ตัวหนึ่งจะคัดลอกค่าเหล่านั้นไปใส่ `el.style` ซึ่ง CSP ไม่บล็อก
- ใส่สคริปต์นี้ใน `<head>` พร้อม nonce ขนาดต่างๆ จะถูกต้องตั้งแต่หน้าแรกที่แสดงผล

```js
import { strictCspScript } from '@gecko-ui-kit/motion'
const head = `<script nonce="${nonce}">${strictCspScript()}</script>`
```

## ในเฟรมเวิร์กของคุณ

- **Astro:**
  - ใส่ `gecko({ csp: true })` คู่กับ `security: { csp: true }` ใน `astro.config` แล้ว Astro ใส่ hash ให้เอง
  - แม่แบบ **astro** ของ `npm create @gecko-ui-kit/app` เปิดไว้ให้แล้ว
- **Next.js:** ดู [Strict Content-Security-Policy (Next.js with a nonce)](../../packages/react/#strict-content-security-policy-nextjs-with-a-nonce)
- **Nuxt:** ดู [Strict Content-Security-Policy](../../packages/vue/#strict-content-security-policy)

Gecko ไม่ใช้ `eval` ไม่ใช้ event handler แบบ inline และไม่เพิ่มแท็ก `<script>` หรือ `<style>` เข้าไปในหน้า ส่วน `style="…"` ที่เรา
เขียนเองก็ถูกบล็อกเหมือนกัน ให้ใช้ class หรือ `styleAttr('…')` จาก motion ซึ่งทำงานตามสวิตช์นี้
