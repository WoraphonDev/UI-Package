---
title: ภาพเคลื่อนไหว
description: ตัวช่วยทำภาพเคลื่อนไหวของ Gecko การลดการเคลื่อนไหว ความเร็วรวม และการเขียนภาพเคลื่อนไหวของเราเองให้ทำงานแบบเดียวกัน
sidebar:
  order: 2
---

[motion](../../packages/motion/) มีตัวช่วยทำภาพเคลื่อนไหวทั้งหมด สร้างบน GSAP 3:

- แถบไฮไลต์ที่ยืดตาม
- การเปลี่ยนหน้า
- ตัวอักษรค่อยๆ โผล่
- ตัวเลขนับขึ้น
- ลากวาง
- สลับธีม
- แถบโลโก้วิ่ง
- การ์ดเอียงตามเมาส์
- พลุกระดาษ และอื่นๆ

ตัวช่วยแบบเล่นครั้งเดียว (`rise`, `reveal`, `count`, `pop`…) คืนค่าเป็น tween หรือ timeline ของ GSAP จึงต่อคำสั่งได้

```js
import '@gecko-ui-kit/motion/motion.css'
import { rise, count, title } from '@gecko-ui-kit/motion'

rise('.card')                        // การ์ดลอยขึ้นมาทีละใบ
count(document.querySelector('#total'), 12480)
title(document.querySelector('h1'))  // ตัวอักษรในหัวข้อม้วนขึ้นมา
```

ทุกตัวรับได้ทั้ง element และ selector ดูการเคลื่อนไหวจริงทั้งหมดได้ใน
[playground](https://woraphondev.github.io/UI-Package/playground/#/motion)

## ลดการเคลื่อนไหว

ภาพเคลื่อนไหวทุกตัวทำตามการตั้งค่า "ลดการเคลื่อนไหว" ของผู้เข้าชม คือของจะโผล่ในตำแหน่งเลยโดยไม่ขยับ บังคับเองก็ได้
หรือเปลี่ยนความเร็วของทุกอย่างพร้อมกัน:

```js
import { reduceMotion, speed } from '@gecko-ui-kit/motion'
reduceMotion(true)   // เช่น สวิตช์ "ลดการเคลื่อนไหว" ในหน้าตั้งค่า
speed(0.5)           // ทุกอย่างช้าลงครึ่งหนึ่ง
```

## ภาพเคลื่อนไหวของเราเอง

ใช้ `RM()` (เปิดลดการเคลื่อนไหวอยู่ไหม) และ `D(วินาที)` (ได้ระยะเวลานั้น หรือ 0 เมื่อลดการเคลื่อนไหว) ภาพเคลื่อนไหวของเราจะ
ทำงานแบบเดียวกับของ Gecko:

```js
import { g, RM, D } from '@gecko-ui-kit/motion'

export const wave = (el) => RM()
  ? g.set(el, { opacity: 1 })
  : g.fromTo(el, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: D(0.5), ease: 'power3.out' })
```

ใน CSS ใช้ตัวแปรความเร็วและเส้นโค้ง: `transition: transform var(--gk-dur-3) var(--gk-ease)` เมื่อลดการเคลื่อนไหว CSS พื้นฐาน
ของ Gecko จะตัด transition ของ `gk-` ทั้งหมดให้แทบเป็นศูนย์

## หน้าที่ไม่มีอะไรขยับ ไม่ต้องโหลด GSAP

GSAP ถูกโหลดเฉพาะโค้ดที่มีการเคลื่อนไหว หน้าที่ใช้ Gecko แค่สร้าง HTML (การ์ด, `format`, meta tag) ผู้เข้าชมจะไม่ต้องโหลด
GSAP เลย ดู[หน้าเว็บเบาๆ](../small-pages/)
