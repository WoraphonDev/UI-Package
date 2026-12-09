# @gecko-ui-kit/icons

```js
import { icon, ICONS, register } from '@gecko-ui-kit/icons'
button.innerHTML = icon('search') + 'Search'
register('rocket', '<path d="M5 19l4-4M14 4c4 0 6 2 6 6l-7 7-6-6z"/>')
```
Icons are 24×24, stroke `currentColor`, class `gk-ico` (18px by default via `@gecko-ui-kit/tokens/base.css`).
Includes `moto` (a scooter), `qr` and `scan` for check-in and sticker flows.

TypeScript types are included (`index.d.ts`): editors suggest every icon name, and `tsc` checks them. No `@types` package needed.

## Sprite mode (one copy of each icon)

By default every `icon()` carries its own paths. In sprite mode each icon is a short `<use>` that points at one
shared copy, written once with `iconSprite()`:

```js
import { icon, iconSprite, setIconMode } from '@gecko-ui-kit/icons'
setIconMode('sprite')                                   // icon() now draws <svg …><use href="#gk-i-search"/></svg>
document.body.insertAdjacentHTML('afterbegin', iconSprite(['search', 'pin', 'heart']))  // or iconSprite() for all
```
- On the server: call `setIconMode('sprite')` before rendering and put `iconSprite(names)` at the top of `<body>`.
  Leave `names` out to include every icon (also the ones added with `register()`); `iconId(name)` gives a symbol's id.
- **Sprite file:** save `iconSprite()` as `/icons.svg` and use `setIconMode('sprite', { url: '/icons.svg' })`. Each
  icon then points at `/icons.svg#gk-i-…`; the browser downloads the file once and keeps it for every page. The file
  must be on the same site as the page (browsers do not allow `<use>` across sites).
- Classes, size, stroke and `aria-hidden` stay the same as inline, so styles do not change. Inline stays the default.
- If the sprite is missing from the page, sprite icons draw nothing: put it in before the icons appear.

**How much it saves.** Measured on a grid of 24 listing cards (`listingCard`, 3 icons each) the HTML goes from
102.6 kB to 101.6 kB (−1 kB), and a list of 24 rows × 6 icons (`moto`, `calendar`, `pin`, `star`, `heart`, `chat`)
from 42.0 kB to 32.2 kB (−23%). After gzip the page is *not* smaller (2.1 → 2.3 kB, 0.75 → 0.97 kB): gzip already
squeezes repeated icons. So the win is a lighter HTML string and DOM to parse on icon-heavy pages, and with the sprite
**file** (`{ url }`) the icon paths leave every page and are cached once. For a page with a few icons, inline is fine.
