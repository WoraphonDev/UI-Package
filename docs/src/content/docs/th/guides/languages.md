---
title: ภาษาไทยและภาษาอื่น
description: เปลี่ยนข้อความในทุกชิ้น วันที่ และตัวเลข เป็นภาษาไทย จีน รัสเซีย หรือภาษาของคุณเอง
sidebar:
  order: 3
---

เรียกครั้งเดียว ข้อความในทุกชิ้นเปลี่ยนภาษาหมด ทั้งปุ่ม คำแนะนำ และข้อความสำหรับโปรแกรมอ่านหน้าจอ รวมถึงรูปแบบวันที่และตัวเลข
มีพจนานุกรมให้แล้ว 3 ภาษา: **ไทย** (`th`), **จีนตัวย่อ** (`zh`) และ **รัสเซีย** (`ru`) แยกไฟล์ตามแพ็กเกจ:

```js
import { setLocale, addWords } from '@gecko-ui-kit/motion'
import th from '@gecko-ui-kit/components/locales/th.js'
import thOverlays from '@gecko-ui-kit/overlays/locales/th.js'
import thShell from '@gecko-ui-kit/shell/locales/th.js'

setLocale('th', th, thOverlays, thShell)   // ครั้งเดียว ก่อนสร้างชิ้นใดๆ (และตั้ง <html lang="th"> ให้ด้วย)
addWords({ carousel: { next: 'ต่อไป' } })   // เปลี่ยนบางคำตามใจ
```

- โหลดเฉพาะพจนานุกรมของแพ็กเกจที่ใช้
- วันที่และตัวเลขเปลี่ยนตาม: `th` ใช้ `th-TH` (ปี พ.ศ.)
- ตัวเลือก `words` ของแต่ละชิ้นชนะพจนานุกรม: `rating(el, { words: { label: 'คะแนน' } })`
- ภาษาอื่น: คัดลอก `th.js` ไปแปล แล้วเรียก `setLocale('de', de)` ส่วน `setLocale()` เฉยๆ คือกลับเป็นภาษาอังกฤษ

## ในเฟรมเวิร์กของคุณ

- **Astro:** `gecko({ locales: ['th'] })` แต่ละหน้าใช้ภาษาตาม `<html lang>` และโหลดเฉพาะภาษานั้น หน้าภาษาไทยของเว็บนี้ก็ทำแบบนี้
- **React / Vue:** ดูหัวข้อ "Thai / other languages" ในหน้า [react](../../packages/react/#thai--other-languages)
  และ [vue](../../packages/vue/#thai--other-languages)

## ตัวเลขและวันที่

`format` แปลงตัวเลข เงิน และวันที่เป็นข้อความตามภาษาที่ตั้งไว้:

```js
import { format } from '@gecko-ui-kit/components'
format.money(1290, { currency: 'THB', decimals: 0 })   // ฿1,290
format.date('2026-12-09')                              // "9 ธ.ค. 2569"
format.relative(msg.at)                                // "3 วันที่ผ่านมา"
```

ดู[ตัวเลขและวันที่](../../packages/components/#numbers--dates-format) (ภาษาอังกฤษ)
