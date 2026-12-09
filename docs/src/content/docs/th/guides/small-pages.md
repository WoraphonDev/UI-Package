---
title: หน้าเว็บเบาๆ
description: ส่งเฉพาะสิ่งที่หน้านั้นใช้ import ตามชื่อ โหลด CSS ทีละชิ้น และปลุกหน้าที่วาดจากเซิร์ฟเวอร์ด้วย hydrate()
sidebar:
  order: 5
---

Marketplace มีผู้เข้าชมเยอะ และหลายคนใช้มือถือเน็ตช้า Gecko จึงออกแบบให้แต่ละหน้าดาวน์โหลดเฉพาะของที่แสดงจริง

## JavaScript: import ตามชื่อ

```js
import { card, rating } from '@gecko-ui-kit/components'   // ✓ bundler เก็บไว้แค่สองตัวนี้
```

bundler (Vite, Astro, Next.js, Nuxt) ตัดชิ้นที่ไม่ได้ import ทิ้งให้หมด `card` หนึ่งชิ้นราว 4 kB (gzip) ไม่ใช่ทั้งแพ็กเกจ
อย่าเขียน `import * as C` แล้วค่อยหยิบชื่อจาก `C` เพราะ bundler จะเก็บไว้ทั้งหมด

## CSS: ไฟล์ละชิ้น

`components/style.css` รวมทุกชิ้นไว้ในไฟล์เดียว (ราว 71 kB gzip) ถ้าอยากให้หน้าเบาลง:

1. โหลด `css/core.css` (ปุ่ม ช่องกรอก แท็บ การ์ด สวิตช์ ตาราง…)
2. โหลดไฟล์ของแต่ละชิ้นที่ใช้ บรรทัดแรกของแต่ละไฟล์บอกว่าต้องโหลดอะไรก่อน

```js
import '@gecko-ui-kit/tokens/style.css'
import '@gecko-ui-kit/components/css/core.css'
import '@gecko-ui-kit/components/css/carousel.css'
import '@gecko-ui-kit/components/css/rating.css'
```

## หน้าที่วาดจากเซิร์ฟเวอร์: hydrate()

หน้าที่มาจาก Astro, SSR หรือ CMS: เซิร์ฟเวอร์เขียน HTML มาให้ แล้ว `hydrate()` ปลุกเฉพาะชิ้นที่ต้องใช้ JavaScript

- ไฟล์แรกของมันราว 3 kB และไม่ดึง GSAP มาด้วย
- โค้ดของแต่ละชิ้นโหลดเฉพาะเมื่อหน้านั้นมีชิ้นนั้นจริง
- GSAP โหลดก็ต่อเมื่อมีอะไรต้องขยับ

```js
import { hydrate } from '@gecko-ui-kit/components/hydrate'
hydrate(document)
```

ชิ้นหนึ่งๆ รอก่อนได้ (หรือใส่ `when="visible"` ที่คอมโพเนนต์ Astro):

- `data-gk-when="visible"` สร้างเมื่อเลื่อนมาใกล้
- `idle` สร้างเมื่อเบราว์เซอร์ว่าง
- `media:(max-width: 760px)` สร้างเฉพาะบนมือถือ

integration ของ Astro เรียก `hydrate()` ให้เองทุกครั้งที่เปลี่ยนหน้า รายละเอียดอยู่ที่
[Pages drawn on a server](../../packages/components/#pages-drawn-on-a-server-astro-ssr-a-cms-island--hydrate)

## ตรวจทุกครั้งที่มีการแก้

`npm run check:size` ใน repo จะ build แอปตัวอย่างเล็กๆ (การ์ดหนึ่งใบ, carousel หนึ่งตัว…) และแจ้งเตือนเมื่อตัวไหนใหญ่เกินงบที่ตั้งไว้
หน้าเว็บจึงยังเบาอยู่แม้ Gecko จะมีชิ้นเพิ่มขึ้นเรื่อยๆ
