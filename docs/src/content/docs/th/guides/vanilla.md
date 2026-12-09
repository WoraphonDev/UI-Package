---
title: JavaScript ธรรมดา
description: ใช้ Gecko โดยไม่มีเฟรมเวิร์ก ผ่าน bundler อย่าง Vite หรือโหลดตรงจาก CDN โดยไม่ต้อง build เลย
sidebar:
  order: 4
---

แกนหลักของ Gecko เป็น JavaScript ธรรมดากับ CSS จึงใช้ได้กับทุกหน้าเว็บ

## ใช้กับ bundler (Vite)

```sh
npm install gsap @gecko-ui-kit/motion @gecko-ui-kit/components @gecko-ui-kit/overlays
```

```js
import '@gecko-ui-kit/tokens/style.css'
import '@gecko-ui-kit/motion/motion.css'
import '@gecko-ui-kit/components/style.css'
import '@gecko-ui-kit/overlays/style.css'

import { rise } from '@gecko-ui-kit/motion'
import { btn, card, bindAll, carousel } from '@gecko-ui-kit/components'
import { toast } from '@gecko-ui-kit/overlays'

const app = document.querySelector('#app')
app.innerHTML = card({ title: 'การจอง', body: btn('บันทึก', { variant: 'primary' }) })
bindAll(app)                                   // ต่อสายสวิตช์ แท็บ ตัวเลือกแบบแบ่งช่อง…
rise(app.firstElementChild)
app.querySelector('.gk-btn').addEventListener('click', () => toast('บันทึกแล้ว'))

const photos = carousel(document.querySelector('#photos'), { rewind: true })   // ชิ้นที่สร้างบน element ได้ handle กลับมา
```

import ทีละชิ้นตามชื่อ (แบบด้านบน) bundler จะตัดชิ้นที่ไม่ได้ใช้ทิ้งให้เอง

## ไม่ต้อง build เลย

โหลด CSS ด้วยแท็ก `<link>` แล้วบอกเบราว์เซอร์ว่าแต่ละแพ็กเกจอยู่ที่ไหนด้วย import map ทุกอย่างมาจาก CDN ของ jsDelivr
ไม่ต้องติดตั้งอะไร:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@gecko-ui-kit/tokens@0.8/style.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@gecko-ui-kit/motion@0.16/motion.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@gecko-ui-kit/components@0.38/style.css">
<script type="importmap">
{
  "imports": {
    "gsap": "https://cdn.jsdelivr.net/npm/gsap@3.13.0/index.js",
    "gsap/": "https://cdn.jsdelivr.net/npm/gsap@3.13.0/",
    "@gecko-ui-kit/icons": "https://cdn.jsdelivr.net/npm/@gecko-ui-kit/icons@0.6/index.js",
    "@gecko-ui-kit/motion": "https://cdn.jsdelivr.net/npm/@gecko-ui-kit/motion@0.16/index.js",
    "@gecko-ui-kit/components": "https://cdn.jsdelivr.net/npm/@gecko-ui-kit/components@0.38/index.js"
  }
}
</script>
<div id="app"></div>
<script type="module">
  import { rise } from '@gecko-ui-kit/motion'
  import { btn, bindAll } from '@gecko-ui-kit/components'
  const app = document.querySelector('#app')
  app.innerHTML = '<div class="gk-card">' + btn('สวัสดี', { variant: 'primary' }) + '</div>'
  bindAll(app)
  rise(app.querySelector('.gk-card'))
</script>
```

`@0.38` แบบนี้คือการล็อกรุ่น: ได้การแก้บั๊กของรุ่นนั้น แต่ไม่มีอะไรที่ทำให้หน้าเว็บพัง เปิดหน้าผ่านเซิร์ฟเวอร์ในเครื่อง
(เช่น `python3 -m http.server`) อย่าดับเบิลคลิกเปิดไฟล์ตรงๆ

## แอปที่มีแถบเมนูข้าง

`createShell()` จาก [shell](../../packages/shell/) ให้แถบเมนูข้างแบบย่อเป็นไอคอนได้, แถบด้านบน, หัวหน้าเพจ, router ที่ใช้ URL
จริง และแถบแท็บบนมือถือ คำสั่ง `npm create @gecko-ui-kit/app` แม่แบบ **vanilla** ตั้งค่าให้พร้อมแล้ว
