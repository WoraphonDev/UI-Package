---
title: Fonts
description: Plus Jakarta Sans and Anuphan, size-matched stand-ins so text does not jump, and serving the fonts from your own site.
sidebar:
  order: 4
---

Gecko is drawn for **Plus Jakarta Sans** (English) and **Anuphan** (Thai). Jakarta has no Thai letters, so the
browser takes those from Anuphan. Both are in `--gk-font`.

## Text that doesn't jump

Until the real fonts arrive, the text uses **Gecko Sans Fallback** and **Gecko Thai Fallback**: Arial and Tahoma
(or Helvetica, Roboto, Leelawadee UI, Thonburi), already on the device and sized to take the same room as Jakarta and
Anuphan. When the real font comes in, the lines stay where they were. Nothing extra downloads. Letters the real fonts
don't have (arrows, Cyrillic, ⌘) keep the device's own font.

## Serve the fonts from your own site

That is faster than Google Fonts, and visitors' browsers make no request to Google.

**Astro**: Astro's Fonts API downloads both fonts when you build:

```js
// astro.config.mjs
gecko({ fonts: true })
```

```astro
---
import GeckoFonts from '@gecko-ui-kit/astro/GeckoFonts.astro';
---
<head>
  <GeckoFonts />        <!-- <GeckoFonts thai /> preloads the Thai font too, on a Thai site -->
</head>
```

**Next.js**: `next/font/google` does the same:

```tsx
import { Plus_Jakarta_Sans, Anuphan } from 'next/font/google'
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' })
const anuphan = Anuphan({ subsets: ['thai'], variable: '--font-anuphan' })
// <html className={`${jakarta.variable} ${anuphan.variable}`}>, and in globals.css:
// :root { --gk-font: var(--font-jakarta), var(--font-anuphan), system-ui, sans-serif; }
```

**Anything else**: link Google Fonts:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anuphan:wght@400;500;600;700&display=swap">
```

## Your own font

Set `--gk-font` after the import: `:root { --gk-font: "Inter", "Sarabun", sans-serif; }`.
