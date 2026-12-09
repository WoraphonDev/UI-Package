---
title: HTML ที่ปลอดภัย
description: ใส่ข้อความจากผู้ใช้ลงหน้าเว็บอย่างปลอดภัยด้วย html`` และ esc() และเปิด strictHtml() เพื่อไม่ให้ตัวเลือกของ overlay กลายเป็นโค้ดได้
sidebar:
  order: 6
---

ชื่อ ข้อความ และรีวิวมาจากผู้ใช้ ถ้ามีคนตั้งชื่อตัวเองว่า `<img src=x onerror=…>` แล้วเราใส่ลงหน้าเว็บเป็น HTML โค้ดนั้นจะทำงานทันที
Gecko มีสองวิธีป้องกัน

## html`` และ raw()

`html` จะ escape ทุกค่าที่ใส่เข้าไป:

```js
import { html, raw } from '@gecko-ui-kit/components'
import { icon } from '@gecko-ui-kit/icons'

el.innerHTML = html`<p><b>${user.name}</b> ${raw(icon('star'))}</p>`
```

- `${value}` ถูก escape ส่วน `raw(markup)` กับ `html` ที่ซ้อนอยู่ข้างใน จะใส่ลงไปตามเดิม
- ห้ามใส่ข้อความจากผู้ใช้ใน `raw()`

## ตัวเลือกที่เป็นข้อความ และตัวเลือกที่เป็น HTML

- **ตัวเลือกที่เป็นข้อความ** Gecko escape ให้เอง ได้แก่:
  - ป้าย ชื่อ หัวข้อ และข้อความของชิ้นที่สร้างบน element (`listingCard`, `chat`, `notifications`, `kanban`…)
  - `tag()`, `tabs()`, `chips()`, `seg()`, `select()`
- **ตัวเลือกที่เป็น HTML** ใส่ลงไปตามเดิม ได้แก่:
  - `btn(label)`, `card({ title, body })`, `kpi()`, `empty()`
  - ใน overlays: `toast(text)`, `popover(html)` และ `title`, `body`, `foot` ของ `modal()`, `drawer()` กับ `confirm()`

  ข้อความจากผู้ใช้ที่จะส่งเข้าตัวเลือกกลุ่มนี้ ต้องผ่าน `esc()` หรือ `html` ก่อน

## โหมดเข้มงวด: strictHtml()

ลืมใส่ `esc()` สักครั้งเดียวก็เป็นช่องโหว่ได้ เปิดโหมดเข้มงวดตอนเริ่มแอป แล้วตัวเลือกของ overlay จะไม่มีทางกลายเป็นโค้ด:

```js
import { strictHtml, html, raw } from '@gecko-ui-kit/components'
strictHtml()

toast(review.author)                                         // แสดงเป็นข้อความ ไม่ว่าผู้ใช้จะพิมพ์อะไรมา
modal({ title: user.name, body: html`<p>${review.text}</p>` })  // html`` ยังสร้าง HTML ได้ตามปกติ
```

เมื่อเปิดแล้ว ข้อความธรรมดาที่ส่งให้ช่องต่อไปนี้จะแสดงเป็นตัวหนังสือเสมอ:

- `toast()`, `popover()`, ขั้นของ tour, hover card
- `title`, `sub`, `body`, `foot`, `head` ของ modal, drawer และ confirm

HTML จะใส่ได้ผ่าน `html` หรือ `raw()` เท่านั้น ส่วนเมนู dropdown และหน้าต่างของ Gecko เองยังทำงานปกติ

React กับ Vue ส่งข้อความเป็นข้อความอยู่แล้ว เพราะเนื้อหาของผู้ใช้เป็น React node หรือ slot ไม่ใช่ข้อความ HTML

<p>อ่านเพิ่ม: <a href="../../packages/components/#safe-html-html-and-raw">Safe HTML ในแพ็กเกจ components</a></p>
