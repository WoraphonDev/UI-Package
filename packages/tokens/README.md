# @gecko-ui-kit/tokens

Colours, type, radius, font weights, shadows and spacing as CSS variables (all start with `--gk-`), with a dark theme.

```js
import '@gecko-ui-kit/tokens/style.css'   // variables + a reset that only touches Gecko pieces
// or only the variables:
import '@gecko-ui-kit/tokens/tokens.css'
// optional: let Gecko style the whole page too (body font and background, links, focus ring)
import '@gecko-ui-kit/tokens/page.css'
```

Every class Gecko draws starts with `gk-` and every variable with `--gk-`, so the kit sits next to an app's own
`.btn`, `.card` or `--accent` without changing them. `style.css` resets only Gecko's own elements; `page.css` is
for pages where Gecko owns the whole look (like the playground).

Font: `--gk-font` is Plus Jakarta Sans for English and Anuphan for Thai (Jakarta has no Thai letters, so the browser
takes them from Anuphan), then the system font. The package does not ship font files: load both in your page, or
set `--gk-font` to your own font.
```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anuphan:wght@400;500;600;700&display=swap">
```

Dark mode: set `data-theme="dark"` on `<html>` (`@gecko-ui-kit/motion` → `theme('dark', button)` does it with a circle reveal).

Rebrand: override variables after the import.
```css
:root {
  --gk-accent: #0f9f9a; --gk-accent-2: #0b847f; --gk-accent-soft: #dcf5f3; --gk-font: "Inter", sans-serif;
  --gk-selected: #ffb700; --gk-selected-ink: #1a1a1a;   /* chosen segment, chip, tab line, page (unset = each piece's own look) */
  --gk-r-btn: 8px; --gk-r-tag: 6px; --gk-r-pill: 8px;   /* corners of single pieces */
  --gk-w-strong: 500;                                   /* lighter buttons and labels */
}
```
- Corners: `--gk-r-btn`, `--gk-r-iconbtn`, `--gk-r-field`, `--gk-r-chip`, `--gk-r-check`, `--gk-r-tag`, `--gk-r-badge`,
  `--gk-r-pill`, `--gk-r-card`, `--gk-r-kpi`, `--gk-r-pop`, `--gk-r-toast` (and the scale `--gk-r-xs` … `--gk-r-xl`).
- Weights: `--gk-w-light` 300, `--gk-w-medium` 500, `--gk-w-label` 550, `--gk-w-semibold` 600, `--gk-w-strong` 650,
  `--gk-w-bold` 700, `--gk-w-heavy` 750, `--gk-w-black` 800.
- Safe area (phone notch, rounded corners, home bar): `--gk-safe-t`, `--gk-safe-r`, `--gk-safe-b`, `--gk-safe-l`.
  They read `env(safe-area-inset-*)`, so they are 0 on desktop, and on phones until the page's viewport meta has
  `viewport-fit=cover`. The shell (sidebar, topbar, tab bar), modal / drawer phone sheets, toasts, lightbox, cookie
  banner, loading bar and fixed speed dial keep clear of them. Set them yourself when your app already pads for the
  notch (`--gk-safe-t: 0px`) or a native plugin gives the sizes.
