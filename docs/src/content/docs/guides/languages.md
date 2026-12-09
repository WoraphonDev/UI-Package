---
title: Thai and other languages
description: Switch every piece's built-in words, dates and numbers to Thai, Chinese, Russian or your own language.
sidebar:
  order: 3
---

One call switches the built-in words of every piece (buttons, hints, screen reader text) and the date and number
format. Gecko ships dictionaries for **Thai** (`th`), **Simplified Chinese** (`zh`) and **Russian** (`ru`), one per
package:

```js
import { setLocale, addWords } from '@gecko-ui-kit/motion'
import th from '@gecko-ui-kit/components/locales/th.js'
import thOverlays from '@gecko-ui-kit/overlays/locales/th.js'
import thShell from '@gecko-ui-kit/shell/locales/th.js'

setLocale('th', th, thOverlays, thShell)   // once, before you build anything; also sets <html lang="th">
addWords({ carousel: { next: 'ต่อไป' } })   // change a few words your own way
```

- Load only the dictionaries of the packages you use.
- Dates and numbers follow: `th` gives `th-TH` (Buddhist year), `zh` gives `zh-CN`, `ru` gives `ru-RU`.
- A piece's own `words` option wins over the dictionary: `rating(el, { words: { label: 'คะแนน' } })`.
- Another language: copy `th.js`, translate it, and call `setLocale('de', de)`. `setLocale()` goes back to English.

## In your framework

- **Astro:** `gecko({ locales: ['th', 'zh'] })`. Each page uses the words of its `<html lang>` and downloads only
  that language. The Thai version of this site works this way: open a page in ไทย and the pieces speak Thai.
- **React / Vue:** see "Thai / other languages" on the [react](../../packages/react/#thai--other-languages) and
  [vue](../../packages/vue/#thai--other-languages) pages.

## Numbers and dates

`format` turns numbers, money and dates into text in the current language:

```js
import { format } from '@gecko-ui-kit/components'
format.money(1290, { currency: 'THB', decimals: 0 })   // ฿1,290
format.date('2026-12-09')                              // "9 ธ.ค. 2569" in Thai · "Dec 9, 2026" in English
format.relative(msg.at)                                // "3 วันที่ผ่านมา" · "3 days ago"
```

See [Numbers & dates](../../packages/components/#numbers--dates-format).
