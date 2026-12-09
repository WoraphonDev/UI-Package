# @gecko-ui-kit/icons

```js
import { icon, ICONS, register } from '@gecko-ui-kit/icons'
button.innerHTML = icon('search') + 'Search'
register('rocket', '<path d="M5 19l4-4M14 4c4 0 6 2 6 6l-7 7-6-6z"/>')
```
Icons are 24×24, stroke `currentColor`, class `gk-ico` (18px by default via `@gecko-ui-kit/tokens/base.css`).
Includes `moto` (a scooter), `qr` and `scan` for check-in and sticker flows.

TypeScript types are included (`index.d.ts`): editors suggest every icon name, and `tsc` checks them. No `@types` package needed.
