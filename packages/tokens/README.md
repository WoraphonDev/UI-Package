# @gecko-ui-kit/tokens

Colours, type, radius, shadows and spacing as CSS variables, with a dark theme.

```js
import '@gecko-ui-kit/tokens/style.css'   // tokens + base reset
// or only the variables:
import '@gecko-ui-kit/tokens/tokens.css'
```

Dark mode: set `data-theme="dark"` on `<html>` (`@gecko-ui-kit/motion` → `theme('dark', button)` does it with a circle reveal).

Rebrand: override variables after the import.
```css
:root { --accent: #0f9f9a; --accent-2: #0b847f; --accent-soft: #dcf5f3; --font: "Inter", sans-serif; }
```
