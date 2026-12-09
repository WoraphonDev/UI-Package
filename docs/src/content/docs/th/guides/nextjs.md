---
title: Next.js และ React
description: ทุกชิ้นของ Gecko เป็นคอมโพเนนต์ React สำหรับ Next.js App Router วาดบนเซิร์ฟเวอร์ได้ และมี type ครบ
sidebar:
  order: 2
---

`@gecko-ui-kit/react` มีทุกชิ้นเป็นคอมโพเนนต์ React วาดบนเซิร์ฟเวอร์แล้วตื่นในเบราว์เซอร์ และมี type ของ TypeScript

## ตั้งค่า

```sh
npm install gsap @gecko-ui-kit/react
```

แพ็กเกจนี้ดึงแพ็กเกจ Gecko ตัวอื่นมาให้เอง ส่วน `react` กับ `react-dom` (18 ขึ้นไป) มาจากแอปของเรา โหลด CSS ครั้งเดียวใน
root layout ตามลำดับนี้:

```tsx
// app/layout.tsx
import '@gecko-ui-kit/tokens/style.css'      // ตัวแปร + reset เล็กๆ (ต้องมาก่อน)
import '@gecko-ui-kit/motion/motion.css'
import '@gecko-ui-kit/components/style.css'
import '@gecko-ui-kit/overlays/style.css'
import '@gecko-ui-kit/shell/style.css'       // เฉพาะถ้าใช้โครงแอป
import './globals.css'                       // CSS ของเราเองไว้ท้ายสุด
```

## ใช้คอมโพเนนต์

```tsx
// app/bikes/page.tsx (server component)
import { Card, Tag, Button } from '@gecko-ui-kit/react'

export default function Bikes() {
  return (
    <Card title="Honda Click 125" right={<Tag tone="good">ว่าง</Tag>}>
      <Button variant="primary" icon="calendar">จอง</Button>
    </Card>
  )
}
```

ชิ้นที่ต้องเก็บค่าด้วย state ให้อยู่ใน client component ตามปกติของ Next.js:

```tsx
'use client'
import { useState } from 'react'
import { Rating, Modal, Button } from '@gecko-ui-kit/react'

export function Review() {
  const [score, setScore] = useState(4)
  const [open, setOpen] = useState(false)
  return (
    <>
      <Rating value={score} onChange={setScore} />
      <Button onClick={() => setOpen(true)}>เขียนรีวิว</Button>
      <Modal open={open} onOpenChange={setOpen} title="รีวิวของคุณ">…</Modal>
    </>
  )
}
```

- ค่าใช้แบบ React ปกติ: `value` + `onChange` หรือ `defaultValue` อย่างเดียว
- อะไรที่เปิดปิดได้ใช้ `open` + `onOpenChange`
- เนื้อหาของแอป (ข้างใน modal ท้ายการ์ด) เป็น React node ไม่ใช่ข้อความ HTML

## ฟอนต์ด้วย next/font

```tsx
import { Plus_Jakarta_Sans, Anuphan } from 'next/font/google'
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' })
const anuphan = Anuphan({ subsets: ['thai'], variable: '--font-anuphan' })
// <html className={`${jakarta.variable} ${anuphan.variable}`}> และใน globals.css:
// :root { --gk-font: var(--font-jakarta), var(--font-anuphan), system-ui, sans-serif; }
```

## อ่านต่อ

CSP แบบเข้มงวดด้วย nonce, ภาษาไทย, `format`, รูปภาพ, อีเมล, SEO, การใช้ Gecko ในแอปที่มีหน้าตาของตัวเองอยู่แล้ว และ
props ของทุกคอมโพเนนต์: ดู[หน้าแพ็กเกจ react](../../packages/react/) (ภาษาอังกฤษ)
