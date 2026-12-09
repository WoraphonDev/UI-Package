---
title: ฟอนต์
description: Plus Jakarta Sans กับ Anuphan, ฟอนต์สำรองที่ปรับขนาดให้ตัวหนังสือไม่กระโดด และการเสิร์ฟฟอนต์จากเว็บของเราเอง
sidebar:
  order: 4
---

Gecko ออกแบบมาคู่กับ **Plus Jakarta Sans** (อังกฤษ) และ **Anuphan** (ไทย) Jakarta ไม่มีตัวอักษรไทย เบราว์เซอร์จึงไปหยิบตัวไทยจาก
Anuphan ทั้งสองฟอนต์อยู่ใน `--gk-font` แล้ว

## ตัวหนังสือที่ไม่กระโดด

ระหว่างรอฟอนต์จริงโหลด ตัวหนังสือจะใช้ **Gecko Sans Fallback** และ **Gecko Thai Fallback**:

- คือ Arial กับ Tahoma (หรือ Helvetica, Roboto, Leelawadee UI, Thonburi) ที่มีอยู่ในเครื่องแล้ว
- ปรับขนาดให้กินพื้นที่เท่ากับ Jakarta และ Anuphan พอดี
- พอฟอนต์จริงมาถึง บรรทัดจะอยู่ที่เดิม ไม่กระโดด
- ไม่ต้องดาวน์โหลดอะไรเพิ่ม
- ตัวอักษรที่ฟอนต์จริงไม่มี (ลูกศร, ภาษารัสเซีย, ⌘) ยังใช้ฟอนต์ของเครื่องเหมือนเดิม

## เสิร์ฟฟอนต์จากเว็บของเราเอง

เร็วกว่าโหลดจาก Google Fonts และเบราว์เซอร์ของผู้เข้าชมไม่ต้องติดต่อ Google เลย

**Astro**: Fonts API ของ Astro ดาวน์โหลดทั้งสองฟอนต์ให้ตอน build:

```js
// astro.config.mjs
gecko({ fonts: true })
```

```astro
---
import GeckoFonts from '@gecko-ui-kit/astro/GeckoFonts.astro';
---
<head>
  <GeckoFonts />        <!-- <GeckoFonts thai /> โหลดฟอนต์ไทยล่วงหน้าด้วย เหมาะกับเว็บภาษาไทย -->
</head>
```

**Next.js**: `next/font/google` ทำแบบเดียวกัน:

```tsx
import { Plus_Jakarta_Sans, Anuphan } from 'next/font/google'
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' })
const anuphan = Anuphan({ subsets: ['thai'], variable: '--font-anuphan' })
// <html className={`${jakarta.variable} ${anuphan.variable}`}> และใน globals.css:
// :root { --gk-font: var(--font-jakarta), var(--font-anuphan), system-ui, sans-serif; }
```

**แบบอื่นๆ**: ลิงก์ Google Fonts:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anuphan:wght@400;500;600;700&display=swap">
```

## ใช้ฟอนต์ของเราเอง

ตั้ง `--gk-font` หลัง import: `:root { --gk-font: "Inter", "Sarabun", sans-serif; }`
