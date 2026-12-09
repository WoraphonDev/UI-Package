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
Until they arrive, the text shows in **Gecko Sans Fallback** and **Gecko Thai Fallback**: Arial / Helvetica / Roboto
and Tahoma / Leelawadee UI / Thonburi already on the device, sized (`size-adjust`, `ascent-override`…) to take the
same room as Jakarta and Anuphan. So the page does not jump when the real fonts come in, and nothing extra downloads.

Faster still, with the font files on your own site:
- **Astro:** `gecko({ fonts: true })` plus `<GeckoFonts />` in `<head>` (see `@gecko-ui-kit/astro`). Astro downloads both
  fonts at build time and serves them from your site, preloaded, with its own matching fallbacks.
- **Next.js:** `next/font/google` does the same. Give `--gk-font` its variables:
  ```tsx
  import { Plus_Jakarta_Sans, Anuphan } from 'next/font/google'
  const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' })
  const anuphan = Anuphan({ subsets: ['thai'], variable: '--font-anuphan' })
  // <html className={`${jakarta.variable} ${anuphan.variable}`}>, and in globals.css:
  // :root { --gk-font: var(--font-jakarta), var(--font-anuphan), system-ui, sans-serif; }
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
- Readable text: every text colour pair the kit uses passes WCAG AA (4.5 : 1) in light and dark, except
  `--gk-faint` (placeholders, hints), which is kept at 3 : 1 on purpose. Words in a status colour on its soft
  background use `--gk-good-text`, `--gk-warn-text`, `--gk-bad-text` (a deeper shade); text on a red fill uses
  `--gk-bad-ink` (white in light, dark in dark mode, like `--gk-accent-ink`). When you rebrand, the playground page
  *Foundations → Contrast checker* measures your own colours.
- Safe area (phone notch, rounded corners, home bar): `--gk-safe-t`, `--gk-safe-r`, `--gk-safe-b`, `--gk-safe-l`.
  They read `env(safe-area-inset-*)`, so they are 0 on desktop, and on phones until the page's viewport meta has
  `viewport-fit=cover`. The shell (sidebar, topbar, tab bar), modal / drawer phone sheets, toasts, lightbox, cookie
  banner, loading bar and fixed speed dial keep clear of them. Set them yourself when your app already pads for the
  notch (`--gk-safe-t: 0px`) or a native plugin gives the sizes.

## Your CSS wins: cascade layers
All of Gecko's CSS (tokens, components, overlays, shell, motion) sits in one cascade layer, `gecko`. CSS outside
any layer (your app's own) always wins over CSS inside one, whatever the selectors. So
`.my-page .gk-btn { border-radius: 4px }`, or even `.gk-btn { … }`, changes Gecko's button without `!important`
and without matching Gecko's selectors. Inside the layer, Gecko's files work together exactly as before.

With a framework that uses layers too (Tailwind CSS 4: `theme`, `base`, `components`, `utilities`), name
Gecko's place once, before any import, so Tailwind's utility classes still win over Gecko:
```css
@layer theme, base, gecko, components, utilities;
@import "tailwindcss";
@import "@gecko-ui-kit/tokens/style.css";
@import "@gecko-ui-kit/components/style.css";
```
Your own layers work the same way: `@layer gecko, app;` puts your `@layer app { … }` above Gecko.

## Article text: `gk-prose`
For long text you do not build piece by piece: blog posts, help pages, terms, a listing's description, HTML from a CMS
or Markdown. Load `prose.css` and put `gk-prose` on the box around it:
```js
import '@gecko-ui-kit/tokens/prose.css'
```
```html
<article class="gk-prose">            <!-- or gk-prose gk-prose--sm / gk-prose--lg -->
  <h2>Before you ride</h2>
  <p>Bring your <a href="/license">driving licence</a> …</p>
  <ul><li>…</li></ul>
</article>
```
- Styles the plain tags inside: headings, paragraphs, lists, links, quotes, inline code and code blocks, tables (they
  scroll sideways inside themselves on phones, never the page), images, figures and `<hr>`. Light and dark follow the
  `--gk-` colours.
- Thai: with `<html lang="th">` (or `lang="th"` on the article or a paragraph) lines get more height (1.9) for the
  vowel and tone marks; English uses 1.75.
- Lines stop at about 68 characters, easy to read. Sizes: `gk-prose--sm` (14px), default (16px), `gk-prose--lg` (18px).
- Change it with variables: `--gk-prose-fs`, `--gk-prose-lh`, `--gk-prose-lh-th`, `--gk-prose-measure` (`none` for
  full width), `--gk-prose-gap`, `--gk-prose-mono`. The rules use `:where()`, so any class of your own wins.
- Only text you trust or have cleaned belongs inside as HTML: `gk-prose` styles HTML, it does not make it safe.

## Motion, focus and breakpoints
- Speeds: `--gk-dur-1` .15s (hover, colour, press), `--gk-dur-2` .25s (toggles, tabs, tooltips), `--gk-dur-3` .4s
  (menus, cards, panels), `--gk-dur-4` .6s (page changes, big reveals).
- Curves: `--gk-ease` `cubic-bezier(.22, 1, .36, 1)` (things arriving; GSAP `power4.out`), `--gk-ease-in-out`
  `cubic-bezier(.65, 0, .35, 1)` (moving from one spot to another; GSAP `power2.inOut`), `--gk-ease-spring`
  `cubic-bezier(.34, 1.56, .64, 1)` (small pops that overshoot a little; GSAP `back.out(1.7)`).
  ```css
  .panel { transition: transform var(--gk-dur-3) var(--gk-ease), opacity var(--gk-dur-2); }
  ```
  With reduced motion, `base.css` cuts every `gk-` transition to almost 0; in JS use `D()` / `RM()` from `@gecko-ui-kit/motion`.
- Focus ring (keyboard): `--gk-focus-w` 2px, `--gk-focus-offset` 2px, and `--gk-focus`, unset by default so the ring
  follows `--gk-accent` in light and dark. Set it to give every ring one colour: `:root { --gk-focus: #0f9f9a; }`.
- Breakpoints are numbers, not variables (CSS variables cannot be used inside `@media`). The phone layout starts at
  **760px and below** (`@media (max-width: 760px)`, `config.mobile` in `@gecko-ui-kit/overlays`, `createShell({ mobile })`);
  the shell folds its sidebar to the icon rail below 1280px. The playground page *Foundations → Breakpoints & grid*
  lists every width the packages use.
