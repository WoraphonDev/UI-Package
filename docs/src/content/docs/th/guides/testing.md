---
title: ทดสอบแอปของคุณ
description: เขียนเทสต์ให้แอปที่ใช้ Gecko ใน Vitest หรือ Jest โดยไม่ต้องรอภาพเคลื่อนไหว
sidebar:
  order: 9
---

แพ็กเกจ [testing](../../packages/testing/) ช่วยเตรียมสภาพแวดล้อมสำหรับเทสต์:

- ปิดภาพเคลื่อนไหวของ Gecko
- สร้างชิ้นต่างๆ แบบเดียวกับที่แอปทำ
- เติมสิ่งที่ jsdom ไม่มี (`matchMedia`, `IntersectionObserver`, `ResizeObserver`…)

```sh
npm install -D @gecko-ui-kit/testing
```

```js
// vitest.setup.js (Vitest: ตั้ง environment เป็น 'jsdom' และใส่ไฟล์นี้ใน setupFiles)
import { afterEach } from 'vitest'
import { setupGecko, cleanup } from '@gecko-ui-kit/testing'

setupGecko()
afterEach(cleanup)
```

```js
import { test, expect } from 'vitest'
import { mount, settle } from '@gecko-ui-kit/testing'
import { island } from '@gecko-ui-kit/components'

test('ดาวแสดงคะแนนที่บันทึกไว้', async () => {
  const { el } = mount(island('rating', { value: 3 }, { id: 'stars' }))
  await settle()
  expect(el.querySelectorAll('[aria-checked="true"]')).toHaveLength(1)
})
```

- `mount(html)` ใส่ HTML ลงหน้าแล้วสร้างชิ้นข้างใน ส่วน `with` ใช้ส่งตัวเลือกที่เป็นฟังก์ชัน
- `await settle()` หลัง `mount()` และหลังการคลิกทุกครั้ง: ชิ้นสร้างเสร็จ และภาพเคลื่อนไหวทุกตัวไปอยู่ที่ตอนจบ
- แอป React กับ Vue เทสต์คอมโพเนนต์ของ Gecko ด้วย Testing Library ตามปกติ:
  - ใส่ `setupGecko()` ในไฟล์ setup
  - ใส่ `await settle()` หลังการกระทำที่มีภาพเคลื่อนไหว
