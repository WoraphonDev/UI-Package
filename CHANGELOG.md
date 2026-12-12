# Changelog

> The packages were renamed from `@tandem/*` to `@gecko-ui-kit/*` (`@tandem` is taken on npm). Older entries below use the old name.

## components 0.39.0 · react 0.18.0 · vue 0.18.0 · astro 0.4.0 · overlays 0.17.1 · shell 0.11.3 · testing 0.1.2 · create-app 0.1.2 — 2026-12-12
- **components:** `navbar(el, { variant, brand, links, current, quick, search, locale, theme, bell, action, user })` —
  the bar across the top of a website (not the shell's topbar). Three looks: `'row'` (one row; the visitor's pages sit
  in the account menu), `'tabs'` (search and tools on top, tabs below with a line under the current one) and `'icons'`
  (the visitor's pages as icon buttons with a name under each). The pill stretches from the old link to the new one;
  the account menu grows from its corner with its rows sliding in; a count that goes up springs. Under 760px of its own
  width it folds into a menu button with a sheet. `setCurrent`, `setCount`, `open` / `close`, `set`. Thai, Chinese and
  Russian words. Playground: Components → Pickers & tabs → Navbar.
- **react / vue / astro:** `<Navbar>`, the same bar; a new `current` or new counts move in place.
- **overlays / shell / testing / react / vue / astro:** need components `^0.39.0` (on 0.x a caret does not take a new
  minor), so an app has one copy. create-app starts new projects on these versions.

## overlays 0.17.0 · react 0.17.0 · vue 0.17.0 · shell 0.11.2 — 2026-12-11
- **overlays:** `reader({ title, sub, body, footer, progress, anchor, onMount })` — a popup for a long document read in
  place (privacy policy, terms, a shop's rules). 800px wide (a sheet up to 92% of the screen on phones); the head and
  the optional footer stay put while the text scrolls between them, with room under its last line whether or not there
  is a footer. A thin line shows under the head once the text has moved; `progress: true` adds a bar that fills as you
  read. Links to `#id` inside scroll the text, a little under the head, and leave the address alone (safe with a hash
  router). It opens with focus on its title; Tab stays inside; Esc, the backdrop or `data-close` close it and focus
  goes back to what opened it. Returns `{ close(), el }` like `modal()`, which is unchanged. Playground: Overlays → Reader.
- **react / vue:** `<Reader>`, the same popup with `open` / `v-model:open`, `footer` (prop or slot) and `progress`.
- **shell / react / vue:** need overlays `^0.17.0` (on 0.x a caret does not take a new minor), so an app has one copy.

## overlays 0.16.2 — 2026-12-11
- Dropdown: a value set again while the last one is still rolling into the button (a `change` listener that sets
  `select.value` back to what is allowed, for one) no longer leaves both texts in the button. Every text still showing
  rolls out; only the newest stays. 0.16.1 made this easier to hit, since the button now follows `select.value` itself.

## motion 0.16.1 · overlays 0.16.1 · shell 0.11.1 · components 0.38.3 — 2026-12-11
Fixes found while building a Thai marketplace app on the kit (it had worked around each one in its own code).
- **motion:** `title()` / `split()` split a heading into the letters people see, not into code points: a Thai
  consonant keeps its vowel and tone marks ("ซิตี้" no longer falls apart into separate boxes). Each word's box also
  has room above and below the line, so marks that stand above it are no longer cut off. Lines stay where they were.
  React and Vue already split this way; they get the room for the marks from the same CSS.
- **shell:** Esc always closes the dialog, sheet or pop-over on top (and then the phone sidebar), with or without
  `shortcuts: true`; before, it only worked with shortcuts on. Moving to another page now closes every overlay that
  belonged to the old one (dialogs, sheets, lightbox, hover cards too), not only pop-overs and the tour.
- **overlays:** a pop-over opened from inside another one (a dropdown in a filter pop-over, a menu in a card's
  pop-over) opens on top of it instead of closing it; clicking in the inner one keeps the outer one open, and closing
  the outer one closes both. The dropdown's button now follows its `<select>` by itself: `select.value = …`,
  `select.selectedIndex = …`, a form reset and new or removed options show at once (`sync()` is still there for
  `option.selected = …`). The hidden real `<select>` no longer widens the page when it sits in a table that scrolls
  sideways.
- **components:** `carousel()` no longer grows without end in a grid column that is not `minmax(0, 1fr)` (or in any
  box sized by its content): the row of slides no longer counts towards how wide the carousel needs to be.

## components 0.38.2 — 2026-12-11
- Saved search: the "Save search" button no longer carries `aria-controls` for its panel. The button turns into the
  panel, so the two are never on the page together and the id it named was always missing. `aria-expanded` stays;
  nothing looks or works differently.
- For the repo: `check:packages` now fails on a `${…}` typed inside a plain `'…'` string, the mistake behind 0.38.1
  (write `\${` when the text itself is meant).

## components 0.38.1 — 2026-12-11
- `steps()` starts its bars empty again. The bar's starting style was written inside a plain `'…'` string, so the
  text `${styleAttr(…)}` went into the HTML as it was: the bars showed full until `animateBits()` ran, and stayed
  full on a page that never calls it (HTML made on a server, for one). React and Vue were not affected.

## devtools 0.1.2 — 2026-12-10
- The contrast check sees shapes slid under the text, like the sidebar's sliding pill (or any `indicator()`): it reads
  the shape's colour, cut to its `clip-path: inset(…)`. White text on the active sidebar item no longer shows as a
  1.0:1 problem on every page.

## On npm — 2026-12-10
Everything from 0.41.0 to 0.50.0 is now on npm: tokens 0.8.0, icons 0.6.1, motion 0.16.0, components 0.38.0,
overlays 0.16.0, shell 0.11.0, react 0.16.1, vue 0.16.1, and for the first time astro 0.3.0, testing 0.1.1,
devtools 0.1.1 and create-app 0.1.1 (`npm create @gecko-ui-kit/app` works from here).

## Docs site in Thai and English — 2026-12-10
- Every guide is now in Thai too (Vue, plain JavaScript, colours, motion, fonts, small pages, safe HTML, strict CSP,
  right-to-left, testing, dev panel), so the whole site reads in both languages.
- Each package page in Thai starts with a Thai intro (what it is, what's inside, where to start), then the reference
  from its README, which stays in English so it always matches the code. The changelog page too.
- `check:docs` fails when a page exists in only one language, or a package has no Thai intro.

## Docs site — 2026-12-10
**A docs site: https://woraphondev.github.io/UI-Package/docs/** (Astro Starlight). No package changes.
- Install with tabs for Astro, Next.js, Nuxt and plain JavaScript; how Gecko works; a guide per framework.
- Guides: colours and dark mode, motion, languages, fonts, small pages, safe HTML, strict CSP, right-to-left, testing,
  the dev panel. Live Gecko pieces run inside the pages and follow the site's light / dark switch.
- Every package's README becomes its page on each build, with its version, so the reference never drifts. Search
  (Pagefind) covers all of it.
- Thai: home, install, how Gecko works, Astro, Next.js and languages. Other pages show the English text, and the
  pieces on Thai pages speak Thai.
- `npm run docs:dev` / `docs:build`; `npm run check:docs` (in `npm test` and CI) builds it and fails on any link to a
  page or heading that does not exist. `.github/workflows/pages.yml` publishes the playground and the docs together.

## 0.50.0 — 2026-12-10
**Right-to-left pages, a strict mode for HTML options, and fonts that do not jump.** Not on npm yet.
- **Right-to-left** (`dir="rtl"`, for Arabic or Hebrew): the CSS of `@gecko-ui-kit/components` 0.38.0, `overlays`
  0.16.0, `shell` 0.11.0, `motion` 0.16.0 and the page styles of `tokens` 0.8.0 use logical properties
  (`margin-inline-start`, `inset-inline-end`, `text-align: start`, `border-start-start-radius`…). Left-to-right pages
  look exactly as before (checked with the layout check). Things centred with `left: 50%` stay as they were. The switch
  knob slides the other way in RTL; `isRtl(el)` is new in motion. The old `[dir="rtl"]` patches in subscribe and
  radio cards are gone (one stays, for the label's zoom origin).
- **`strictHtml()`** in `@gecko-ui-kit/components` 0.38.0 (with `isStrictHtml()` and `htmlIn()`): once it is on, a
  plain string given to `toast()`, `popover()`, a tour step's `html`, a hover card, or the `title`, `sub`, `body`,
  `foot`, `head` of `modal()`, `drawer()` and `confirm()` shows as text. Markup goes in only through `html```
  or `raw()`. Off by default, so nothing changes until you turn it on. Gecko's own menus, dropdowns, confirm buttons,
  filter bar, report and share dialogs mark their markup with `raw()` (overlays 0.16.0, shell 0.11.0, react / vue
  0.16.1), so they keep working in strict mode. The overlay types take `Html` (a string or `html```).
- **Fonts:**
  - `@gecko-ui-kit/tokens` 0.8.0 adds two stand-in fonts, "Gecko Sans Fallback" and "Gecko Thai Fallback". They are
    Arial / Tahoma already on the device, sized to take the same room as Plus Jakarta Sans and Anuphan (measured), so
    the text no longer jumps when the real font arrives. Nothing extra downloads.
  - `@gecko-ui-kit/astro` 0.3.0: `gecko({ fonts: true })` with `<GeckoFonts />` in `<head>` uses Astro's Fonts API.
    Both fonts download at build time and are served from your own site, preloaded, with no Google request when
    people visit. It works under strict CSP. The tokens README shows the same with `next/font` for Next.js.
- `testing` / `devtools` 0.1.1 and `create-app` 0.1.1 follow the new versions (`check:testing` has a strict-HTML test).

## 0.49.1 — 2026-12-10
**Grey text easier to read (WCAG AA, 4.5:1).** Not on npm yet.
- `@gecko-ui-kit/tokens` 0.7.1: `--gk-muted` and `--gk-faint` reach 4.5:1 on every Gecko background. Light:
  `--gk-muted` #5d6371, `--gk-faint` #6a707e (were 4.4:1 and 3.0:1). Dark: `--gk-muted` #a3a8b3, `--gk-faint` #858a96.
  Faint text (sidebar group titles, weekends, times, row numbers) is a little darker in light mode and a little
  lighter in dark mode.
- `@gecko-ui-kit/components` 0.37.1: avatar initials are their colour mixed with the text colour (amber was 2.4:1).
  The email colours follow the new grey.
- `@gecko-ui-kit/motion` 0.15.1: fallback greys in motion.css follow the tokens.

## 0.49.0 — 2026-12-09
**Strict CSP, tests, a project starter and a dev panel.** Not on npm yet.
- **Strict Content-Security-Policy** (`style-src` without `'unsafe-inline'`):
  - `@gecko-ui-kit/motion` 0.15.0 has `strictCsp()`, `isStrictCsp()`, `styleAttr()`, `applyCss()` and `strictCspScript()`.
    With `strictCsp()` on, Gecko writes its inline sizes and colours as `data-gk-css="…"` instead of `style="…"`.
    The small script from `strictCspScript()` (put it in `<head>`, with your nonce) applies them through CSSOM, which a
    CSP does not block. Without `strictCsp()` nothing changes.
  - Every piece that wrote `style="…"` uses `styleAttr()` now: `@gecko-ui-kit/components` 0.37.0, `overlays` 0.15.1,
    `icons` 0.6.1. A new check in `check:packages` fails on a `style="…"` written into HTML.
  - `@gecko-ui-kit/react` / `vue` 0.16.0 follow it while they draw, on the server too. Their READMEs show the setup
    with a nonce in Next.js and in Nuxt.
  - `@gecko-ui-kit/astro` 0.2.0: `gecko({ csp: true })` with Astro's `security: { csp: true }`.
  - `check:astro` builds its site a second time under a strict CSP and fails on any violation. The playground runs in
    strict mode with `?csp`.
- **New package `@gecko-ui-kit/testing` 0.1.0** for Vitest / Jest (jsdom):
  - `setupGecko()` turns motion off and adds what jsdom lacks.
  - `mount(html)` builds pieces the way an app does.
  - `await settle()` waits until the pieces are built and every animation is at its end, with no ticking GSAP by
    hand.
  - `cleanup()` takes down what `mount()` put up.
  - New check `npm run check:testing`.
- **New package `@gecko-ui-kit/create-app` 0.1.0:** `npm create @gecko-ui-kit/app my-shop` makes a new project from a
  template:
  - `astro`: a storefront with item cards, item pages and a strict CSP;
  - `next`: a back office with the app shell, a dashboard, an editable orders grid and settings;
  - `vanilla`: a plain JavaScript dashboard with Vite.

  New check `npm run check:create`: it makes all three, then builds and opens the Astro and vanilla ones.
- **New package `@gecko-ui-kit/devtools` 0.1.0:** a "Gecko" panel for while you build.
  - It lists the pieces on the page with their options and whether they are built.
  - It checks accessibility: controls with no name, photos with no alt, fields with no label, faint text.
  - It has motion off, slow motion and theme switches.
  - In Astro it joins the dev toolbar by itself (`gecko({ devtools: false })` leaves it out). Elsewhere call
    `devtools()`. `scan()` gives the same findings as data.
- `@gecko-ui-kit/shell` 0.10.1: new sibling versions only.

## 0.48.0 — 2026-12-09
**Gecko in Astro: `@gecko-ui-kit/astro`, one line in `astro.config`.** Not on npm yet.
- New package `@gecko-ui-kit/astro` 0.1.0 (Astro 6 and 7):
  - `integrations: [gecko({ locales: ['th'], theme: true })]` puts Gecko's CSS on every page and builds the pieces in
    the browser. With `<ClientRouter />` it does so again after every page change, and takes down the old page's
    pieces first. A piece inside a `transition:persist` element keeps running.
  - `locales`: each page gets Gecko's words for its `<html lang>`, and downloads only that language.
  - `theme`: the saved light / dark choice is on `<html>` before the first paint, and stays across page changes.
  - An Astro component for each of the 82 pieces `hydrate()` knows (`<Carousel rewind when="visible">…</Carousel>`,
    typed from the components' options), plus `<Island name="…">`. They are generated by `npm run astro:wrappers`,
    and `check:packages` fails when one is missing.
  - `@gecko-ui-kit/astro/client`: `start({ with })` for options that are functions.
- `@gecko-ui-kit/components` 0.36.1:
  - `hydrate()`'s `destroy(keep)` can leave chosen pieces built.
  - A page with nothing to wire (no `gk-` class, `[data-lift]`, `[data-count]` or `<select>`) loads neither the binders
    nor GSAP.
- New check `npm run check:astro` (in `npm test` and on GitHub). It builds a small Astro site, opens it, changes
  pages, and checks that the pieces wake up, the Thai words, the kept piece, the theme, and that a plain page
  downloads no GSAP.

## 0.47.0 — 2026-12-09
**Smaller pages: GSAP only where something moves, `hydrate()` on its own, and all CSS in cascade layers so your CSS
wins.** Not on npm yet.
- **CSS layer (all packages with CSS):** all of Gecko's CSS now sits in one cascade layer, `@layer gecko`. CSS
  outside layers (your app's) always wins over it, whatever the selectors, so overrides need no `!important`.
  Inside the layer nothing changes. With Tailwind CSS 4, write `@layer theme, base, gecko, components,
  utilities;` first (tokens README). What to check in your app: a rule of yours that Gecko used to beat by a stronger
  selector now wins.
- `@gecko-ui-kit/motion` 0.14.0: the helpers that need no GSAP (`esc`, `RM`, `D`, `$$`, the words…) live in their own
  file, so `img()`, `email()`, `format`, `html```, meta tags, cards and `renderShell` no longer make a page download
  GSAP. Same exports as before.
- `@gecko-ui-kit/components` 0.36.0: `import { hydrate } from '@gecko-ui-kit/components/hydrate'` loads that file alone
  (about 3 kB, no GSAP); GSAP comes with the first piece that moves. `hydrate(root, { bind: 'idle' })` wires the plain
  controls in the browser's first quiet moment.
- `@gecko-ui-kit/tokens` 0.7.0, `@gecko-ui-kit/overlays` 0.15.0, `@gecko-ui-kit/shell` 0.10.0: the CSS layer.
  `@gecko-ui-kit/react` / `vue` 0.15.2: new sibling versions.
- `npm run check:size` now fails when a sample that only builds HTML would download GSAP, and counts every file
  `hydrate()` loads at the start.

## 0.46.0 — 2026-12-09
**Faster pages in the app shell: code on demand, data first, prefetch on hover, a photo that grows into the next
page.** Nothing to change in your code: pages written as before work as before. Not on npm yet.
- `@gecko-ui-kit/shell` 0.9.0:
  - A page may be `() => import('./pages/x.js')`: its code is fetched the first time it is needed.
  - `load(route, { signal, app, prefetch })` on a page runs before it shows; the answer is `route.data`. The page on
    screen stays with a thin loading bar; leaving first cancels it (`signal`); a failure shows "This page could not
    load" with Try again. A page the app opens on shows grey blocks (or its `skeleton()`) until it is ready.
  - `prefetch: 'hover'` (default): pointing at a link fetches its page's code and data before the click; also
    `'visible'`, `'load'`, `false`, and `app.prefetch(path)`. Off when the browser asks to save data.
  - `data-gk-transition="name"` on a card's photo and the detail page's photo: it grows from one to the other with
    View Transitions (where the browser has them and motion is on). `data-gk-persist="name"` keeps a video or chat
    alive across pages.
  - `app.on('before-leave' | 'after-enter')`, also DOM events `gk:before-leave` / `gk:after-enter`.
  - `renderShellAsync(config, url)` on a server waits for the code and `load()`, and hands the data to the browser
    in the HTML so it is not fetched again.
  - New words `loadFailed`, `loadFailedHint`, `retry`, `loading` in Thai, Chinese and Russian.
- `@gecko-ui-kit/react` 0.15.1, `@gecko-ui-kit/vue` 0.15.1: the same new words in their maps; their READMEs show how
  Next.js / Nuxt give the same speed-ups with their own router.
- Playground: Layout → Faster pages (a small Trips app with a log of what it fetched).

## 0.45.0 — 2026-12-09
**One way to do forms: `form()` checks, shows errors under each field, and sends once.** Nothing to change in your
code. Not on npm yet.
- `@gecko-ui-kit/components` 0.35.0: `form(el, { schema, checks, submit, onSuccess, csrf, … })` wires a `<form>` you
  wrote in HTML. Checks run in order: the HTML attributes (required, type="email", minlength, min/max, pattern…), your
  `checks`, then a schema (Zod, Valibot, ArkType… through Standard Schema, or an older Zod). Each message goes under
  its field (`aria-invalid` + `aria-describedby`), a box at the top counts them, the first wrong field gets focus.
  The button goes busy and the form sends once however often it is pressed; `submit` may return `{ errors, message }`
  from the server, or be `'fetch'` (posts to the action). A CSRF token goes in as a hidden field and a header.
  Without JS the form still works the normal way. `checkValues()` runs the same checks on a server. Messages in
  Thai, Chinese and Russian.
- `@gecko-ui-kit/react` 0.15.0, `@gecko-ui-kit/vue` 0.15.0: `<Form>` (React: a server action works as `submit`;
  `checkValues` also from `@gecko-ui-kit/react/server`).
- Playground: Forms → Form: check & send.

## 0.44.0 — 2026-12-09
**Small things a real app needs: shell drawn on the server, formatters, safe HTML, booking emails, article text, icon
sprite, hot reload.** Nothing to change in your code. Not on npm yet.
- `@gecko-ui-kit/shell` 0.8.0:
  - `renderShell(config, url)` (also from `@gecko-ui-kit/shell/server`, about 10 kB) draws the whole frame and the
    page for one address on a server (Astro, Node) → `{ html, head, status, redirect, route }`. `createShell` takes the
    server's frame over without redrawing or animating it.
  - `app.setPage(id, page)` swaps one page in place, keeping the scroll (Vite hot reload).
- `@gecko-ui-kit/components` 0.34.0:
  - `format.money / number / percent / date / time / range / relative / duration / bytes / list`, following
    `setLocale()` (Thai shows Buddhist years; `calendar: 'gregory'` turns it off). Same text on server and browser.
  - `` html`<b>${name}</b>` `` escapes every value (`raw()` to opt out). Options that take HTML on purpose are now
    marked as HTML in the types and docs; a few spots that missed escaping now escape.
  - `email({ brand, preheader, title, intro, blocks, footer, theme })` → `{ html, text }`: a booking email for Gmail,
    Outlook and phones (tables + inline styles). Texts escaped, `javascript:` links dropped.
- `@gecko-ui-kit/icons` 0.6.0: `setIconMode('sprite', { url })` and `iconSprite(names)`: each icon drawn once and
  referenced with `<use>` (best with a cached sprite file; after gzip inline is about as small).
- `@gecko-ui-kit/tokens` 0.6.0: `prose.css` → `gk-prose` for long text (FAQ, terms, Markdown), with roomier Thai lines.
- `@gecko-ui-kit/overlays` 0.14.1: modal and drawer read their name from the title's text; hover card cover URLs are safe.
- `@gecko-ui-kit/react` 0.14.0, `@gecko-ui-kit/vue` 0.14.0: `<IconSprite>`, `format`; `email` (React: from `/server`).
- Playground: Foundations → Article text, Numbers & dates, Icons (sprite); Marketplace & ads → Booking email.

## 0.43.0 — 2026-12-09
**Photos and search engines: `img()` with an image loader, meta tags and JSON-LD.** Nothing to change in your code.
Not on npm yet.
- `@gecko-ui-kit/components` 0.33.0:
  - `img({ src, alt, width, height, sizes, priority, placeholder })`: keeps its space so the page does not jump,
    loads lazily, and the page's main photo loads at once with high priority. `setImageLoader(loaders.cloudflare())`
    (also `loaders.imgix`, `loaders.query`, or your own `({ src, width, quality }) => url`) gives every image a
    srcset, so phones download small files. `imgSrc`, `imgSet`, `imgPreload` for your own markup and `<head>`.
  - Listing cards and feed, seller badge, booking request, ad slot, compare tray and inspection pins use the same
    loader (without one nothing changes). `listingCard({ priority, sizes })`, `listingGrid({ priority: 2 })`, photos
    as `{ src, alt, width, height }`.
  - `metaTags(meta)` writes title, description, canonical, robots, Open Graph, Twitter and hreflang tags on a server;
    `setMeta(meta)` updates `<head>` in the browser; `jsonLd()` and `schema.product / breadcrumbs / review / faq /
    organization / website` for Google's rich results. A product's rating is only written when there is one.
  - Playground: Data display → Image, Getting started → SEO & sharing.
- `@gecko-ui-kit/overlays` 0.14.0: hover cards and the lightbox use the image loader.
- `@gecko-ui-kit/shell` 0.7.0: `meta` in the config (site defaults) and per page (`meta: (route, app) => ({ … })`);
  the shell updates `<head>` on every page change. Without `meta`, only the title changes, as before.
- `@gecko-ui-kit/react` 0.13.0, `@gecko-ui-kit/vue` 0.13.0: `<Img>`, `setImageLoader` and `loaders`; `<JsonLd>`;
  `toNextMetadata(meta)` for Next.js (also from the new `@gecko-ui-kit/react/server`, usable in server code) and
  `toNuxtHead(meta)` for Nuxt's `useHead`.

## 0.42.0 — 2026-12-09
**For Astro and other server-drawn sites: real URLs, hydrate(), types, and Thai / Chinese / Russian in one call.**
Nothing to change in your code. Not on npm yet.
- `@gecko-ui-kit/shell` 0.6.0: the router can use real addresses. `createShell({ router: 'history', base: '/app' })`
  gives `/app/rent/77?from=list` instead of `#/rent/77`. Pages can have `:params` and a trailing `*`
  (`'rent/:id'`, `'docs/*'`), the query is read for you, and there are `pages['404']` and `pages.error`,
  `redirects`, an async `beforeEach` guard, `app.href()`, `app.on('route' | 'error')`. Links inside the app open
  without reloading, and Back puts the scroll back. Hash mode (the default) works as before.
- `@gecko-ui-kit/components` 0.32.0:
  - `island(name, opts)` writes a placeholder on the server, `hydrate(root)` brings it to life in the browser and
    fetches each piece's code only when the page has it (first file 3.5 kB gzipped). `data-gk-when`: load, idle,
    visible, `media:(…)`, like Astro's `client:*`. Playground: Getting started → Astro & server pages.
  - The small builders live in `src/core.js` and `bindAll` in `src/bindall.js` (index.js still exports them all), so
    bundlers can split each piece into its own file.
  - Month headings capitalise only the first letter (Russian showed "Г." for "г.").
- `@gecko-ui-kit/motion` 0.13.0: `setLocale('th', th, overlaysTh, shellTh)` switches every built-in text of the kit at
  once, and dates and numbers follow (th-TH, zh-CN, ru-RU). Also `getLocale()`, `addWords()`, `wordsFor()`,
  `onLocale()`. Dictionaries: `@gecko-ui-kit/{components,overlays,shell}/locales/{th,zh,ru}.js`. Words passed to a
  piece still win. Apps that never call `setLocale` see no change.
- `@gecko-ui-kit/react` 0.12.0, `@gecko-ui-kit/vue` 0.12.0: re-export `setLocale`, `getLocale`, `addWords`; their own
  words follow the dictionary too.
- Types: `@gecko-ui-kit/icons` 0.5.0, motion, components, overlays and shell ship `index.d.ts`, so TypeScript and
  editors suggest every option. New check `npm run check:types` (also on GitHub); `check:packages` fails when an
  export has no type or when `hydrate()` does not know a piece.

## 0.41.0 — 2026-12-09
**Apps ship only the pieces they use.** Nothing to change in your code; `style.css` still loads everything. Not on npm yet.
- `@gecko-ui-kit/components` 0.31.0:
  - JS: an app that imports one piece no longer ships the whole package. One `card` is now 4 kB gzipped (was 52 kB),
    `carousel` 7 kB (was 54 kB). The button binders (like, copy, follow…) now run from `bindAll()` and are no longer
    set up when the file loads. New `runEnhancers(root)` runs them plus the plugged-in enhancers.
  - CSS: split into `css/<piece>.css` (88 files, named like the piece), and `style.css` now `@import`s them in the
    same order. Load `css/core.css` and the pieces a page uses (e.g. 4.8 kB + 1–3 kB per piece instead of 71 kB).
    The first line of each file says what else it needs. Generic checkbox states moved to core. The timeline has its
    own `css/timeline.css`.
- `@gecko-ui-kit/overlays` 0.12.5, `@gecko-ui-kit/shell` 0.5.1, `@gecko-ui-kit/react` 0.11.1, `@gecko-ui-kit/vue`
  0.11.1: same import fix (shell alone: 67 → 42 kB gzipped); ask for components 0.31.
- New check `npm run check:size` (also on GitHub): builds tiny sample apps and fails if one piece gets heavy again.
  `check:packages` also catches `const { … } = M;` and out-of-date CSS `needs` lines; `npm run css:needs` fixes those.

## 0.40.0 — 2026-12-08
**The same names everywhere.** Old names keep working, so nothing to change in your code. On npm.
- `@gecko-ui-kit/components` 0.30.0:
  - Every handle has `.el` (pieces that only had `.root` keep it too).
  - `setItems(list)` replaces the whole list in every piece that shows one; `setRows`, `setCards`, `setOptions`,
    `setPeople`, `setEvents` and `setActions` still work.
  - Building a piece again on the same element destroys the old one first (content you already put in it is kept).
    Accordion, carousel and before/after read the content you put in, so for them call `destroy()` yourself first.
  - The README opens with the names that are the same everywhere.
- `@gecko-ui-kit/shell` 0.5.0: `words` for every built-in text (aria labels, search, shortcuts, user menu, More,
  empty page), with the same keys as React and Vue, so the shell can speak Thai.
- `@gecko-ui-kit/react` 0.11.0: `onOpenChange(open)` on every piece that opens and closes (Modal, Drawer, Menu,
  ContextMenu, HoverCard, Burger, ExpandSearch, CommandPalette, Tour, Lightbox, SpeedDial, SplitButton…), next to
  the callbacks they had; `el` and `setItems` in the handle types.
- `@gecko-ui-kit/vue` 0.11.0: `v-model:open` on Menu, ContextMenu, HoverCard, ShareButton, SplitButton, SpeedDial and
  SavedSearch too; `el` and `setItems` in the handle types; shell `words` keys match React.
- `@gecko-ui-kit/overlays` 0.12.4: asks for components 0.30.
- `npm run release` skips packages whose version is already on npm (it used to stop at the first one), publishes
  the rest one at a time, and says plainly when you are not signed in to npm.

## 0.39.2 — 2026-12-08
**A tidy-up: each small helper is written once, and a few more bugs are fixed.** Nothing to change in your code.
On npm.
- `@gecko-ui-kit/components` 0.29.2: shared helpers in `src/util.js` (numbers, dates, colours, screen-reader
  announcements, sliding things into place) and `src/sortgrid.js` (photo upload and photo order). Screen readers now
  hear a repeated message again. Line charts take the same colours as donuts. Fixed: `grid` called twice on one
  element no longer doubles clicks; `kanban`, `timepicker`, `timeline` stop their timers on `destroy()`;
  `signature.replay()` settles when cut short; `compare` stops its observers on `destroy()`; `timeline` row icons
  can be icon names. File sizes above 1 TB read "TB".
- `@gecko-ui-kit/motion` 0.12.1: every motion returns a tween or timeline, also with reduced motion; `sortable()`
  takes a selector and returns `{ destroy }`; `destroy()` of spotlight, marquee, expand and hold removes what they
  added; resets of bin and fly can no longer be cut short by an older run.
- `@gecko-ui-kit/overlays` 0.12.3: one layer host, focus trap and announcer (`src/layers.js`) for every overlay.
- `@gecko-ui-kit/shell` 0.4.10: `createShell` split into readable parts.
- `@gecko-ui-kit/react` 0.10.2 and `@gecko-ui-kit/vue` 0.10.2: one copy of each internal helper; React Topbar's
  magnetic button and PageSwap timing, Vue `as` on motions and Tooltip with a changing child fixed; React README:
  `value` is pushed to the piece, not enforced.
- Playground: the Components pages are split into one file per menu section (`playground/pages/components/`).

## 0.39.1 — 2026-12-08
**Bug fixes from a read through the whole library.** Nothing to change in your code, except React's VirtualList
`key` (below). On npm.
- `@gecko-ui-kit/components` 0.29.1:
  - `upload`: after `destroy()` no file waiting in the queue starts uploading, and `settled()` answers.
  - `boost`: an `onBuy` answer that arrives after `destroy()` no longer throws.
  - `formatRange` / `dateRange`: a date that is not `YYYY-MM-DD` counts as none instead of throwing (book bar and
    booking request pass dates through it).
  - `moneyInput`: in locales that group thousands with "." (de-DE), typing no longer turns the group into the decimal
    point ("1.234" + 5 stays "12.345").
  - `glow`: `update({ follow: false })` really stops following the pointer.
  - `goalBar`: `update(next)` no longer changes the object you pass in.
- `@gecko-ui-kit/overlays` 0.12.2: modal, drawer and the command palette keep Tab inside while open and give focus
  back to the button that opened them; the details list style (`dl.gk-dl`) no longer reaches the download icon of
  the `edge` motion, which has the same class.
- `@gecko-ui-kit/shell` 0.4.9: new `app.destroy()` removes its window listeners, observers and markup.
- `@gecko-ui-kit/react` 0.10.1 and `@gecko-ui-kit/vue` 0.10.1: `shellBootScript` now sets `gk-is-rail`, so a folded
  sidebar no longer opens for a moment on load. React `VirtualList`: the row key option is now `itemKey` (the same
  as Vue), because React keeps `key` for itself and the old option never arrived.
- Playground: code samples are coloured again, and leaving a page stops its demos (a "Reduced motion" switch no
  longer stays on for the next pages).

## 0.39.0 — 2026-12-08
**Six more marketplace pieces, for renting things out and selling ad spots.** On npm.
- Book bar: on a phone, a bar at the bottom of a listing with the price, the dates and Book · total; it slides up only
  while the booking box is scrolled out of sight.
- Booking request: the owner's card for a rental request (renter, dates, pay and earn, message) with a bar that empties
  until the answer is due; Accept, or Decline with a reason; it settles into Accepted, Declined or Expired.
- Compare tray: tapped listings fly into a tray at the bottom (up to 3); full, it shakes; Compare turns on from two.
- Saved search: "Save search" with a bell grows into a panel (filters, how often, name) and shrinks back into
  "Alert on · Daily", with a count of new matches.
- Make an offer: a rolling amount with − / + and "−10 %" chips, a bar of how likely the owner says yes, and the
  sent, countered, accepted and declined steps.
- Slot bid: bid for a ranked ad spot; your row slides up and down a ladder of other bids, with views a day, "฿x more
  for #2" and the total for the days picked.
- `@gecko-ui-kit/components` 0.29.0: new `bookBar`, `bookingRequest`, `compareTray`, `savedSearch`, `offerBox`,
  `slotBid`.
- `@gecko-ui-kit/react` 0.10.0 and `@gecko-ui-kit/vue` 0.10.0: new `BookBar`, `BookingRequest`, `CompareTray`,
  `SavedSearch`, `OfferBox`, `SlotBid`.
- `@gecko-ui-kit/overlays` 0.12.1 and `@gecko-ui-kit/shell` 0.4.8: ask for components 0.29.

## 0.38.0 — 2026-12-08
**Eight new pieces in the Progress menu.** On npm.
- Status tracker: stages of something on its way (Booked → Picked up → In use → Returned) like a parcel tracker; the line
  fills and a dot travels to the next stage, a stage can be marked late or a problem; a row on wide screens, a list on
  narrow ones.
- Segmented progress: story-style bars ("Step 2 of 4"); the current one fills, by itself over time with pause / play,
  or to a given share; tap a bar to jump.
- Profile completeness: a ring with the % complete, what is still missing (each with its share), a "next best" hint,
  confetti at 100% and a fold to a small "Complete" badge.
- Goal & budget bar: an amount counting toward a target with milestones that light up and a "where we should be today"
  marker; goal mode celebrates, budget mode turns amber near the limit and red past it.
- Background task: a card in the corner for a long job (export, sync) with a bar, time left and Cancel; it shrinks to a
  pill, several stack, and it ends with a drawn tick and "Open file", or Retry.
- Upload queue: many uploads in one panel; a few run at a time, the rest wait; pause, resume, retry, cancel; total %,
  speed and time left; finished rows fold away.
- Usage bar: storage (or any quota) in coloured parts with a legend and "9.8 GB of 15 GB used"; amber near full.
- Time left: a ring that empties as the rental time runs out, amber near the end, then counts the time late in red.
- `@gecko-ui-kit/components` 0.28.0: new `tracker`, `segProgress`, `completeness`, `goalBar`, `uploadQueue`,
  `usageBar`, `formatBytes`, `timeLeft`.
- `@gecko-ui-kit/overlays` 0.12.0: new `bgTask`.
- `@gecko-ui-kit/react` 0.9.0 and `@gecko-ui-kit/vue` 0.9.0: new `Tracker`, `SegProgress`, `Completeness`, `GoalBar`,
  `UploadQueue`, `UsageBar`, `TimeLeft`, `BgTask`.
- `@gecko-ui-kit/shell` 0.4.7: asks for components 0.28 and overlays 0.12.

## 0.37.0 — 2026-12-08
**Every text colour pair passes the readability standard (WCAG AA), and the missing hover, off and pressed looks are in.** On npm.
- Tags, pills and error lines in green, orange and red use a deeper shade of their colour, so the words read clearly on
  the pale background. The delete (danger) button is a slightly deeper red in light mode and has dark text in dark mode.
- Grey labels on the page background and the purple tag in dark mode are a touch stronger. Pale hints and placeholders
  are a little darker (3 : 1), still softer than labels on purpose.
- Checkboxes and switches show the mouse over them; inputs, chips and switches look switched off when `disabled`;
  buttons, icon buttons and chips turn a shade darker while pressed.
- `@gecko-ui-kit/tokens` 0.5.0: new `--gk-good-text`, `--gk-warn-text`, `--gk-bad-text`, `--gk-bad-ink`. Changed:
  light `--gk-muted` #686e7c, `--gk-faint` #8e95a3, `--gk-bad` #dc3138; dark `--gk-accent` #877bff.
- `@gecko-ui-kit/components` 0.27.0 and `@gecko-ui-kit/overlays` 0.11.1: use them (with fallbacks, so older tokens
  still work); the new hover, disabled and pressed styles.
- `@gecko-ui-kit/shell` 0.4.6, `@gecko-ui-kit/react` 0.8.1, `@gecko-ui-kit/vue` 0.8.1: ask for the new versions.
- Playground: Foundations → States & focus shows every new look; the Contrast checker and Colours pages list the new
  colours.

## 0.36.0 — 2026-12-08
**Eight new buttons and four new Foundations pages: motion, states, breakpoints and colour contrast.** On npm.
- Add → quantity: an "Add" button that stretches open into − 1 +; the number rolls, and at the lowest amount the −
  becomes a bin that folds it back.
- Swipe to confirm: drag a handle to the end of its track to confirm (it springs back if let go early), then a drawn
  tick. The keyboard works too (hold Space or press →).
- Toggle group: joined buttons that stay pressed, one at a time (a highlight slides between them) or several.
- Follow button: "Follow" → "Following" with a drawn tick, "Unfollow" on hover, a count that rolls.
- Split button: a main action joined to a ▾ with a menu of related actions; it can remember the last one picked.
- Resend countdown: "Resend code" rests after a press ("Resend in 0:30", the digits roll, a line drains).
- Back to top: a round floating button whose ring fills as you scroll; it glides back up and moves the focus there.
- Glow button: a streak of light runs round the edge of a button, and can turn towards the mouse.
- Foundations → Motion & easing (four speeds, three curves), States & focus (every state of buttons, inputs, chips,
  checkboxes, switches and tabs side by side), Breakpoints & grid (the widths where layouts change), Contrast
  checker (any two colours, plus every text colour pair the kit uses, in light and dark).
- `@gecko-ui-kit/tokens` 0.4.0: new `--gk-dur-1` … `--gk-dur-4` (.15s, .25s, .4s, .6s), `--gk-ease-spring`,
  `--gk-focus-w` and `--gk-focus-offset` (the focus ring reads them; it looks the same as before), and an optional
  `--gk-focus` to give every focus ring one colour.
- `@gecko-ui-kit/components` 0.26.0: new `qtyBtn`, `qtyButton`, `bindQtys`, `swipeConfirm`, `toggleGroup`,
  `toggleGroupHtml`, `bindToggleGroups`, `followBtn`, `followButton`, `bindFollows`, `resendBtn`, `resendButton`,
  `bindResends`, `backToTop`, `glowBtn`, `glow` and `.gk-btn--glow` / `.gk-btn--glow-soft`.
- `@gecko-ui-kit/overlays` 0.11.0: new `splitBtn`, `splitButton`.
- `@gecko-ui-kit/react` 0.8.0 and `@gecko-ui-kit/vue` 0.8.0: new `QtyButton`, `SwipeConfirm`, `ToggleGroup`,
  `FollowButton`, `ResendButton`, `BackToTop`, `GlowButton`, `SplitButton`.
- `@gecko-ui-kit/shell` 0.4.5: asks for components 0.26 and overlays 0.11.

## 0.35.0 — 2026-12-08
**Sixteen new components for a rental marketplace that sells ads, plus a checklist and a Gantt chart.** On npm.
- Listing card: photos you swipe inside the card, price per day, stars, place, a save heart, Promoted and Instant book
  tags. Listings with ads: a grid of cards with an ad every few cards, more loaded near the end behind skeleton cards.
- Filter bar: category, price, place and dates in popovers (one bottom sheet on phones), removable chips and a result
  count that rolls. Review summary: a big score, star bars that grow in and filter when tapped, sub-scores.
- Seller badge: photo, name, a Verified seal that draws itself, “Top lender”, rating, rentals and reply time.
- Share button: the phone’s own share sheet, or LINE, Facebook, X, email and Copy link. Report listing: a two-step
  dialog (reason, then details and screenshots) with a drawn thank-you.
- Photo order: drag photos into order, the first is the cover, remove with Undo, an upload bar on each new photo.
- Price summary: rate × days, extras, discount, coupon, fee and deposit; amounts roll when anything changes.
- Inspection pins: tap a picture of the vehicle to mark scratches and dents with numbered pins, a note and a photo,
  at pickup and at return.
- Ad slot: standard ad sizes that keep their space, load when scrolled near and count viewable impressions and
  clicks. Boost a listing: promotion packages with a live preview of the card. Ad booking: pick a spot on a page map
  and dates with sold-out days blocked. Ad stats: impressions, clicks, click rate and spend that count up, a daily
  chart and the days left.
- Checklist: ticks draw a line through the text, a progress bar fills, drag to reorder. Gantt chart: drag and
  stretch task bars; arrows between tasks follow and push the tasks that wait.
- `@gecko-ui-kit/components` 0.25.0: new `inspectPins`, `priceSummary`, `checklist`, `gantt`, `adSlot`,
  `listingCard`, `bindListing`, `bindListings`, `listingGrid`, `boostPicker`, `adBooking`, `reviewSummary`,
  `photoOrder`, `adStats`, `sellerBadge`, `bindSeller`, `bindSellers` and their CSS.
- `@gecko-ui-kit/overlays` 0.10.0: new `shareButton`, `shareBtn`, `bindShares`, `filterBar`, `reportDialog`,
  `reportButton`.
- `@gecko-ui-kit/react` 0.7.0 and `@gecko-ui-kit/vue` 0.7.0: new `InspectPins`, `PriceSummary`, `Checklist`, `Gantt`,
  `AdSlot`, `ListingCard`, `ListingGrid`, `BoostPicker`, `AdBooking`, `ReviewSummary`, `PhotoOrder`, `AdStats`,
  `SellerBadge`, `ShareButton`, `FilterBar`, `ReportButton`, `ReportDialog`.
- `@gecko-ui-kit/shell` 0.4.4: asks for components 0.25 and overlays 0.10.
- `@gecko-ui-kit/tokens` 0.3.1: Thai text now uses Anuphan. `--gk-font` is `"Plus Jakarta Sans", "Anuphan", …`, so
  English stays Plus Jakarta Sans and Thai looks the same on every phone and computer instead of falling back to each
  device's own Thai font. Load Anuphan next to Jakarta (the README has the link).
- Playground: the Layout demo app had lost the kit font (it showed Times) and has it again. Foundations → Typography
  shows the Thai letters; the install sample loads both fonts.
- Playground: a new menu section, Components → Marketplace & ads (14 pages); Data display → Checklist, Gantt chart.
  API tables no longer run off the card when a signature is long (they wrap), and code samples with a link inside
  quotes are coloured right.

## 0.34.0 — 2026-12-08
**Eight new components: copy button, inline edit, mentions, money & phone fields, chat, countdown, compare plans and
hover card.** On npm.
- Copy button: the copy icon tips away while a tick draws in and “Copy” rolls up to “Copied”; a copy field puts the
  text (an account number, a booking code) in a box with the button at its end.
- Inline edit: click a text to change it where it is; Enter saves with a tick, Esc puts it back, a refused text shakes
  and says why.
- Mentions: a comment box where @ opens a list of people at the caret; names become pills and you get who was mentioned.
- Money & phone: fields that shape the number as you type (1,250.00 with its currency sign; 081-234-5678 with a tick
  when complete), keeping the caret where it is.
- Chat: bubbles that pop in, sent / read ticks, “Not sent · Retry”, typing dots, a growing box and a “New messages” pill.
- Countdown: time left to a moment, each digit dropping in like a station board, warming up near the end.
- Compare plans: plans side by side; a band glides behind the column under the pointer, ticks draw in, one plan at a
  time on phones.
- Hover card: rest on a name and a card rises with more about it; it glides to the next name, opens on focus too.
- `@gecko-ui-kit/components` 0.24.0: new `copyBtn`, `copyField`, `copyButton`, `bindCopies`, `writeClipboard`,
  `inlineEdit`, `mentionInput`, `moneyInput`, `phoneInput`, `chat`, `countdown`, `compareTable` and their CSS.
- `@gecko-ui-kit/overlays` 0.9.0: new `hoverCard(targets, options)` and `hoverCardHTML(…)`.
- `@gecko-ui-kit/react` 0.6.0 and `@gecko-ui-kit/vue` 0.6.0: new `CopyButton`, `CopyField`, `InlineEdit`,
  `MentionInput`, `MoneyInput`, `PhoneInput`, `Chat`, `Countdown`, `CompareTable`, `HoverCard`, `HoverCardBody`.
- `@gecko-ui-kit/shell` 0.4.3: asks for components 0.24 and overlays 0.9.
- Playground: new pages Buttons → Copy button; Forms → Inline edit, Mentions, Money & phone; Data display → Chat,
  Countdown, Compare plans; Overlays → Hover card. The Introduction page and the README show a 17-second demo video.

## 0.33.0 — 2026-12-07
**Three new motions: Ripple, Stack cards and Pull to refresh.** On npm.
- Ripple: press a button, a row or a card and a soft ring of colour spreads from the exact spot you touched, then
  fades as you let go (hold and it stays filled). Enter / Space start it from the middle.
- Stack cards: as you scroll, each card slides up and settles on top of the one before it; the covered cards shrink
  back and dim, and a thin edge of each still shows.
- Pull to refresh: at the top of a list, drag down; a badge slides in, its ring fills, it spins while your refresh
  runs and ticks when it is done. Touch by default, mouse too if you ask; screen readers hear the progress.
- `@gecko-ui-kit/motion` 0.12.0: new `ripple(targets, options)`, `stackCards(list, options)`,
  `pullRefresh(list, options)` and their CSS (`--gk-ripple-c`, `--gk-pull-c`).
- `@gecko-ui-kit/react` 0.5.0 and `@gecko-ui-kit/vue` 0.5.0: new `Ripple`, `StackCards` and `PullRefresh`
  (`onRefresh` / `@refresh`; ref → `{ refresh(), busy, el }`).
- `@gecko-ui-kit/components` 0.23.2, `@gecko-ui-kit/overlays` 0.8.2, `@gecko-ui-kit/shell` 0.4.2: ask for motion 0.12.
- Playground: new pages Motion → Ripple, Stack cards and Pull to refresh.

## 0.32.0 — 2026-12-07
**New motion: Card expand.** Tap a card and it grows into its detail panel: the surface swells from the card to the
panel while the page dims, parts marked with the same `data-expand="…"` (photo, name, price) fly from the card to their
place in the panel, and the rest rises in. Closing shrinks it back into the card. The panel is a dialog (focus moves
in, Tab stays inside, Esc / the dimmed page / `[data-close]` close it, focus returns to the card); a centred sheet on
desktop, full screen on phones, or wherever you place it. On npm.
- `@gecko-ui-kit/motion` 0.11.0: new `expand(cards, panel, options)` and its CSS (`.gk-expand`, `--gk-expand-w`,
  `--gk-expand-h`).
- `@gecko-ui-kit/react` 0.4.0 and `@gecko-ui-kit/vue` 0.4.0: new `CardExpand` (`value` / `v-model` = the open card's
  `data-value`; the panel's content from `panel={(id) => …}` / the `#panel` slot).
- `@gecko-ui-kit/components` 0.23.1, `@gecko-ui-kit/overlays` 0.8.1, `@gecko-ui-kit/shell` 0.4.1: ask for motion 0.11.
- Playground: new page Motion → Card expand.

## 0.31.0 — 2026-12-06
**Phone apps: Gecko keeps clear of the notch, rounded corners and home bar.** The kit already runs in a phone app made
from a web page (a PWA, or a Next.js / Nuxt site wrapped by Capacitor); now nothing hides under the phone's edges when
the page runs edge to edge (`viewport-fit=cover` in the viewport meta). Nothing moves on desktop or in a normal browser tab.
On npm (together with the 0.30.0 changes below, which were not published on their own).
- `@gecko-ui-kit/tokens` 0.3.0: new `--gk-safe-t`, `--gk-safe-r`, `--gk-safe-b`, `--gk-safe-l` (read from
  `env(safe-area-inset-*)`, 0 when there is no notch). Set them yourself if your app already pads for the notch.
- `@gecko-ui-kit/shell` 0.4.0: the topbar, sidebar, phone tab bar and page padding make room for them.
- `@gecko-ui-kit/overlays` 0.8.0: modal and drawer (and their phone sheets), toasts, lightbox, fixed cookie banner and
  fixed loading bar make room for them.
- `@gecko-ui-kit/components` 0.23.0: the fixed speed dial makes room for them. Fixed: a data grid's select cell (e.g.
  Category) opened the browser's own grey list; it now opens the Gecko dropdown when `@gecko-ui-kit/overlays` is loaded.
- `@gecko-ui-kit/react` 0.3.0 and `@gecko-ui-kit/vue` 0.3.0: new guide "Phone apps (PWA, Capacitor)" with the
  Next.js / Nuxt viewport setting; they ask for the versions above.

## 0.30.0 — 2026-12-06
**Breaking: everything Gecko draws is now namespaced**, so the kit can sit inside an app that already has its own
look (found while trying `@gecko-ui-kit/react` in a real Next.js app, where `.btn`, `.card`, `.badge`, `.input` and
`--accent` already meant something else).
- Every class starts with `gk-` (`btn` → `gk-btn`, `seg__thumb` → `gk-seg__thumb`, `is-open` → `gk-is-open`), every
  CSS variable with `--gk-` (`--accent` → `--gk-accent`) and every keyframe with `gk-`. Update your own CSS
  overrides, `class="range"` / `class="swatch"` inputs and `cls` options the same way. The magnetic hover now looks
  for `.gk-magnetic` (was `.magnetic`), the overlay layer is `#gk-layers` (was `#t-layers`) and the sidebar is
  `#gk-side` (was `#t-side`). `data-*` attributes and `data-theme="dark"` are unchanged.
- Ids the kit makes for its own parts start with `gk-` too (`cal1-t` → `gk-cal1-t`, `snav-subs-…` → `gk-snav-subs-…`).
- `theme()` fires `gk:themechange` on `window` (was `themechange`), and only switches off the page's own
  view-transition animation while its circle reveal runs, so an app's other view transitions keep working.
- Small and large sizes follow the corner tokens (`.gk-btn--sm` = `--gk-r-btn` − 2px, …), and so do the dropdown,
  combobox, multi-select, tags, code boxes, number stepper, switch, meter, menus, sidebar flyout, top search and the
  phone sheet of modal / drawer. The default look is unchanged.
- Fixed: `accordion` search highlights were not cleared between searches.
- `@gecko-ui-kit/tokens` 0.2.0: `style.css` resets only Gecko's own elements; the old page-wide defaults (body font
  and background, links, buttons, focus ring, selection) moved to the new optional `page.css`. New tokens for corners
  (`--gk-r-btn`, `--gk-r-field`, `--gk-r-tag`, `--gk-r-badge`, `--gk-r-pill`, `--gk-r-card`, …), font weights
  (`--gk-w-medium` … `--gk-w-black`; every hard-coded weight now uses them) and an optional "chosen" colour
  (`--gk-selected` / `--gk-selected-ink`: segmented thumb, pressed chip, tab line, current page).
- `@gecko-ui-kit/components` 0.22.0: `seg()` options take a 4th item, a count shown after the label
  (`['free', 'Free', null, 4]`); the segmented thumb follows `--gk-r-pill`.
- `@gecko-ui-kit/motion` 0.10.0: `indicator(…, { radius: 'auto' })` takes the target's own corner radius.
- `@gecko-ui-kit/overlays` 0.7.0: `modal()` and `drawer()` take `words: { close }` for the ✕ button's label.
- `@gecko-ui-kit/icons` 0.4.0: `moto` redrawn as a scooter (it looked like a bicycle); new `qr` and `scan`.
- Checks: new `npm run check:layout` (also in `npm test` and on GitHub) opens every playground page before and after a
  change and fails if something moved that was not meant to; it would have caught the off-centre demos on every page
  during this rename. Meant changes pass with a `Layout-OK: <pages>` line in the commit message.
- `@gecko-ui-kit/shell` 0.3.0: classes and variables renamed as above.
- `@gecko-ui-kit/react` 0.2.0 and `@gecko-ui-kit/vue` 0.2.0: same renames; `Segmented` options take `count`;
  `Modal` and `Drawer` take `words={{ close }}`. The guides gained "Fit it into an app that already has its own look".

## 0.29.0 — 2026-12-05
New package **`@gecko-ui-kit/vue` 0.1.0**: every piece as a Vue 3 component, made for Nuxt (server render + hydrate),
with TypeScript types. 122 components and 13 composables in the same 11 groups and with the same names as the React
package, plus a `GeckoUI` plugin that registers them all. Written with render functions (no `.vue` files, no build step).
Vue words: the main value is `v-model`, open state is `v-model:open`, callbacks are `@change`-style props, app content
(modal bodies, footers, table cells, slides…) is slots. Pieces the vanilla code builds take changes in place, including
changes inside arrays and objects (`items.value[2].value = 60`). `AppShell` works with Nuxt's router
(`path` + `@navigate`, optional `:link="NuxtLink"`). Tried in a real Nuxt 4 app (build, server render, hydrate, click
through, change page) on desktop and phone. On npm.
- Checks: `npm run check:vue` (types, exports, server render, then hydrate + check + unmount + mount again for 176
  fixtures on desktop and phone) runs in `npm test` and on GitHub.
- Playground: new page Getting started → Vue & Nuxt.

## 0.28.0 — 2026-12-05
New package **`@gecko-ui-kit/react` 0.1.0**: every piece as a React component, made for Next.js (App Router), with
TypeScript types. 123 components and hooks in 11 groups (basics, controls, forms, data, actions, charts, text, motion,
effects, overlays, shell). Markup pieces render on the server and hydrate; pieces the vanilla code builds are mounted
into an element React leaves alone, take `value` / `defaultValue`, update in place and clean up on unmount; app content
(modal bodies, slides, steps, cards…) is React nodes through portals. `AppShell` works with Next's router
(`path` + `onNavigate`, optional `link={Link}`). On npm.
Small, backwards-compatible changes the React components needed:
- `@gecko-ui-kit/motion` 0.9.1: `magnetic()` and `lift()` return `{ els, destroy() }`; `edgeProgress()` has `destroy()`;
  `scrollReveal()` word splitting and `marquee()` keep the original child nodes when they undo; `blurIn.clear()`;
  `swap()` no longer warns when the page has no cards or header.
- `@gecko-ui-kit/components` 0.21.1: `tagsInput` `set(tags)`; `alert` body can be a DOM node; `swipeActions` `keepRows`.
- `@gecko-ui-kit/overlays` 0.6.1: `popover()` takes a DOM element as content, `bind: false` and `onClose`; it removes
  its resize listener; `bindEscape()` installs one listener and one Esc closes one layer; a tour step's `html` may be a node;
  `drawer()` no longer warns when its body starts empty.
- `@gecko-ui-kit/shell` 0.2.3: its Esc key skips an Esc something else already handled.
- Checks: `npm run check:react` (types, exports, server render, then hydrate + check + unmount every fixture in
  StrictMode on desktop and phone) runs in `npm test` and on GitHub.

## 0.27.0 — 2026-12-04
Nineteen more pieces chosen from the owner's own Animated UI Kit (group 2), rewritten for the library (GSAP, theme
tokens, `words`, reduced motion, accessible). `@gecko-ui-kit/motion` 0.9.0, `@gecko-ui-kit/components` 0.21.0,
`@gecko-ui-kit/overlays` 0.6.0, `@gecko-ui-kit/shell` 0.2.2 (new dependency ranges only). On npm.
- `@gecko-ui-kit/motion`: `typewriter()` (types, deletes and retypes phrases with a caret; Thai-aware letters),
  `rotator()` (a word that rolls through a list, width glides), `shine()` (light sweep across text, also CSS-only),
  `highlighter()` (marker strokes draw behind `<mark>` on scroll), `scrollReveal()` / `blurIn()` / `scrollProgress()`
  (blocks or words arrive on scroll, reading bar), `marquee()` (endless logo strip with pause), `tilt()` (3D tilt
  card with glare and depth layers), `spotlight()` (pointer light across a group of cards).
- `@gecko-ui-kit/components`: `likeBtn()` / `likeButton()` (heart, star or bookmark that bursts, count rolls, reverts
  if the server says no), `bellBtn()` / `bellSwitch()` (notification switch: the bell rings, a slash draws when off),
  `payBtn()` / `payButton()` (processing → paid or declined, announced), `speedDial()` (floating button that fans out
  actions), `radioCards()` (radio group as cards), `pricingToggle()` (monthly / yearly prices roll), `subscribeForm()`
  (email field that validates, goes busy and turns into a thank-you), `activity()` (activity timeline with `add()`),
  `beforeAfter()` (drag a divider to compare two images), `typing()` (“… is typing” dots). `bindAll()` now also wires
  `.lk` and `.nbell` buttons.
- `@gecko-ui-kit/overlays`: `cookieBanner()` — consent banner with Accept / Reject / per-category settings, remembered
  under `gecko:consent`, non-essential off by default.
- Playground: 19 new pages (123 in all); the Install page's CDN links now pin motion@0.9, components@0.21, overlays@0.6.

## 0.26.3 — 2026-12-04
`@gecko-ui-kit/motion` 0.8.1, `@gecko-ui-kit/shell` 0.2.1 (fixes, published to npm).
- Saved choices now use the new name: `theme()` / `restoreTheme()` default to the key `gecko:theme` and `createShell()`
  to the prefix `gecko` (`gecko:pinned`, `gecko:theme`). A theme or sidebar choice saved under the old `tandem:` keys
  is still read, so nobody loses it.
- Sidebar: clicking another page in the same section no longer rebuilds the sub-page list (it used to fade and unfold
  again, and could jump the scroll). Only the highlight moves; opening a different section still unfolds its list.
- `check:smoke` checks this too.

## 0.26.2 — 2026-12-04
The kit is now called **Gecko UI Kit** everywhere you can see it (no package changed, nothing new on npm).
- Playground: name in the sidebar, tab titles and the demo app; "Hello, Gecko" on the Install page.
- Install page: no longer says the packages are not on npm; the "No bundler" example now loads everything from the
  jsDelivr CDN (`@gecko-ui-kit/motion@0.8` …), tested in a browser.
- `check:packages` also fails when a CDN link in the playground pins an old version.
- README, CLAUDE.md and the root package name follow. The `tandem/` reference app and the hidden storage keys keep
  their old names.

## 0.26.1 — 2026-12-04
Checks for every push (no package changed, nothing new on npm). First npm release is tagged `v0.26.0`.
- `npm run check:packages`: names, versions, licence, public access, imports declared, sibling version ranges,
  every file parses, no old `@tandem/` name left.
- `npm run check:smoke`: Playwright opens all 104 playground pages on desktop (light) and on a phone (dark, reduced
  motion), fails on JavaScript errors or sideways scroll, and checks that each of the 742 controls changes its code.
- GitHub Actions (`.github/workflows/check.yml`) runs both on every push and pull request.
- Playground: on Layout › Sidebar, the "Start page" control now shows `app.go('#/…')` in the code, so every choice
  changes it (found by the new check).

## 0.26.0 — 2026-12-04
Twelve pieces chosen from the owner's own Animated UI Kit, rewritten for the library (GSAP, theme tokens, `words`,
reduced motion). `@tandem/motion` 0.8.0, `@tandem/components` 0.20.0, `@tandem/overlays` 0.5.0, `@tandem/shell` 0.2.0.
- `@tandem/motion`: new `odometer(el, value, opts)` — numbers roll digit by digit like a meter, one reel per digit from
  the right, unchanged digits stay still and the width glides; screen readers get the final text only.
- `@tandem/motion`: new `confetti(origin, opts)` — a paper burst that shoots up and flutters down on one shared canvas,
  removed when the last piece lands; returns a promise with `stop()`. Reduced motion: a few soft sparkles.
- `@tandem/motion`: new `burgerIcon()`, `burger(btn, open)`, `bindBurger(btn, opts)` — the ☰ icon morphs to ✕ and back,
  with `aria-expanded`, a label that follows and Escape to close.
- `@tandem/components`: new `passwordMeter(input, opts)` (four bars, a rolling level word, rules that tick off, a padlock
  that clicks shut; level announced only when it changes) and `passwordToggle(input)` (show / hide eye with a drawn slash).
- `@tandem/components`: new `authForm(el, opts)` — sign in / create account card: the switch slides, name and confirm grow
  in, password with eye and meter, the submit label rolls; per-field checks, shake, async `onSubmit` with busy and errors.
- `@tandem/components`: new `donut(el, opts)` — slices draw in, pointing lifts a slice and shows its share in the middle,
  `set()` morphs to new shares; listbox keyboard, legend buttons, hidden data table.
- `@tandem/components`: new `gauge(el, opts)` — half-circle goal gauge: the arc fills, the needle swings with a small
  overshoot, the number counts; zones and a goal tick; `role="meter"`.
- `@tandem/components`: new `heatmap(el, opts)` — "busy days" calendar heatmap: squares grow in week by week, a card glides
  from day to day, `set()` re-shades in a ripple; ARIA grid with full keyboard.
- `@tandem/components`: new `leaderboard(el, opts)` — ranked rows with bars; `set()` glides rows to their new ranks, numbers
  count, climbers flash "▲2", new rows slide in; polite summary of the changes.
- `@tandem/components`: new `spinner(opts)` — an orbit loader (a comet tail round a ring), sized by font-size,
  `role="status"`, slow breathing under reduced motion.
- `@tandem/overlays`: new `tour(steps, opts)` — product tour: the page dims except a spotlight that glides from stop to stop
  with a bubble beside it; scrolls stops into view, skips missing ones, ← → Esc, focus kept and returned.
- `@tandem/overlays`: new `loadingBar(opts)` — the thin page-loading bar: waits a moment, creeps forward, shoots to the end on
  `done()`, turns red on `fail()`; nested loads; `role="progressbar"`.
- `@tandem/shell`: the mobile menu button uses the burger morph (☰ ↔ ✕, `aria-expanded`, Esc returns focus to it), and an
  open tour closes when the page changes.
- Playground: twelve new pages — Motion › Odometer, Confetti, Burger menu; Forms › Password strength, Sign in / sign up;
  Data display › Donut chart, Gauge, Heatmap, Leaderboard; Progress › Spinner; Overlays › Product tour, Loading bar.

## 0.25.1 — 2026-12-04
Sidebar fix and npm preparation. `@tandem/shell` 0.1.4.
- `@tandem/shell`: clicking the open section in the sidebar now folds its sub-pages away (and clicking again
  unfolds them) instead of jumping to its first page, so an open section can always be closed. The chevron turns
  with it, the list shrinks or grows in height, and the item carries `aria-expanded` / `aria-controls`.
  Going to another section opens that one again.
- All packages: npm metadata (keywords, repository folder, homepage = the playground, issues link) and
  `publishConfig.access: public`, so scoped packages publish as public.
- All packages are now MIT licensed (they were `UNLICENSED`): `LICENSE` in the repo root and in every package.
- Repo: `npm run rename-scope -- @name` renames the scope everywhere (packages, imports, playground, docs),
  `npm run pack:check`, `npm run release:dry`, `npm run release`, and `PUBLISHING.md` with the steps.
  Note: `@tandem` on npm belongs to someone else, so the scope must be renamed before the first publish.

## 0.25.0 — 2026-12-04
Thirteen new pieces. `@tandem/components` 0.19.0, `@tandem/overlays` 0.4.0, `@tandem/icons` 0.3.0 (new `upload` icon),
`@tandem/shell` 0.1.3. Packages now ask for each other's current versions (`components ^0.19.0`, `overlays ^0.4.0`, `icons ^0.3.0`).
- `@tandem/components`: new `pagination(el, { total, pageSize, page, siblings, boundaries, sizes, info, look, compact, compactAt, words, onChange })`.
  Page numbers (or “Page 3 of 24”) with previous / next. The current-page highlight stretches from number to
  number (the sidebar motion); when the “…” moves, the numbers that stay glide to their new place, new ones
  slide in from the side you are heading and the “21–30 of 240” line rolls along. Optional page-size list that
  keeps the first item on screen, `setTotal(n)` that pulls the page back into range, compact on its own at
  narrow widths, Home / End, `aria-current="page"` and a live “Page 4 of 24” announcement.
- `@tandem/components`: new `breadcrumbs(el, { items, max, separator, size, words, onNavigate })`.
  The path to the current page in a `<nav>` + `<ol>`, the last step `aria-current="page"`. Long paths fold
  their middle steps into a “…” button that grows them open in place; when space is tight more steps fold on
  their own, and long labels are cut off with the full text on hover. `set(items)` moves like a route change:
  the shared steps stay put, the old ones fade and slide away, the new ones slide in from the right.
  Chevron, slash or dot separators; three sizes.
- `@tandem/components`: new `rangeSlider(el, { min, max, step, value, minGap, format, parse, marks, histogram, inputs, name, label, disabled, words, onInput, onChange })`.
  Two thumbs on one track. Drag a thumb, press the track to make the nearest one glide there, or drag the
  filled middle to move both. The thumbs never cross and keep `minGap` apart; when they overlap, the drag
  direction picks one. A grabbed thumb grows with a spring and shows its value in a bubble; histogram bars
  light up as they come inside the range and grow in when it first shows; `set()` glides. Each thumb is an
  ARIA slider with arrow, Page Up/Down and Home/End keys. Optional marks, number boxes and hidden inputs
  (`name_min`, `name_max`).
- `@tandem/components`: new `tagsInput(el, { value, placeholder, suggestions, max, unique, separators, validate, transform, name, disabled, words, onChange })`.
  Type or paste words and each becomes a tag. New tags pop out of the caret (or the suggestion you picked);
  a removed tag shrinks and the others slide over. A repeat makes the existing tag shake and glow, text that
  fails `validate` shakes the field and shows the message (a live region), and at `max` the counter pulses.
  Backspace twice removes the last tag, ← → walk along the tags, and the suggestion list works with ↑ ↓ Enter.
-
  delivery window in clock times) and Forms › Tags input (email recipients with a check; topics with
  suggestions in Thai or English).
- `@tandem/components`: new `combobox(el, { options | source, value, placeholder, clearable, allowCustom, minChars, debounce, maxResults, name, disabled, label, words, onChange, onInput })`.
  Type to find one option. The list opens with a quick scale from the field and marks the matching letters
  (accents and case ignored); the highlight stretches from row to row (the sidebar motion) and the pick travels
  from its row into the field. Groups, icons, a second line, disabled rows, an × to clear, and `allowCustom` to
  keep typed text. `source(query, { signal })` asks a server after a pause in typing, cancels older searches,
  keeps the last answer dimmed while it waits and shows “Try again” when it fails. ARIA 1.2 combobox keyboard
  (↓ ↑ Home End Enter, Escape closes then clears); flips above the field when there is no room below.
- `@tandem/components`: new `fileDrop(el, { accept, multiple, maxSize, maxFiles, upload, auto, concurrent, compact, words, onChange, onError })`.
  A drop zone for any files. Dragging files over the page lights it up; over the zone it lifts and glows (enter
  and leave are counted, so it never flickers). The zone is a real button (Enter / Space browse) and takes pasted
  files. Each file slides in as a row, one after another, with a type icon or an image preview, its size and a
  progress bar that fills smoothly; a done upload pops a tick, a failed one offers Retry, × cancels through the
  abort signal, and removed rows fold away. Too big, wrong type or too many: the row says why, the zone shakes and
  a screen reader hears it. `auto: false` keeps files waiting until `upload()`.
- `@tandem/components`: new `skeleton(el, { look, rows, avatar, media, lines, cols, shimmer, label, words })` and `skeletonHtml(look, opts)`.
  Grey placeholders for a list, cards, text or a table — or your own markup, where everything marked `data-sk` becomes a
  block of its own size (one bar per line of text). One soft light sweeps across every block at once. `reveal(content)`
  fades the placeholders row by row while the real rows rise in, and the height moves from the skeleton’s to the real
  one; `loading(true)` puts the placeholders back over the content at the same height. `aria-busy` and a “Loading…”
  status for screen readers; still blocks with reduced motion.
- `@tandem/components`: new `alert(el, { tone, title, body, icon, look, dismissible, actions, open, words, onClose })`.
  A message in the page — info, good, warn or bad; soft, outline, solid or a full-width banner. It grows open while its
  icon pops in. `update()` changes it in place: the colours cross-fade, the icon spins out and the new one pops in, the old
  text slides away as the new text slides in, and the height follows. `close()` folds it away and empties the element,
  `show()` grows it back, `shake()` nudges it. Action buttons wait while their `run()` Promise is pending. `role="status"`
  or `role="alert"` by tone.
- `@tandem/components`: new `wizard(el, { steps, start, linear, header, level, label, words, onStep, onFinish })`.
  A form in steps. Panels slide sideways the way you go while the box grows or shrinks to the new panel; along the top the line fills and a finished step’s dot fills and draws its tick (or, with `header: 'bar'`, one bar fills and “Step 2 of 4” ticks over). Next runs the step’s `validate` (or the browser’s own checks): a problem shows a message in the panel, the field and the button shake and the field gets focus; a Promise shows a spinner on Next. `linear` keeps the header from jumping past unfinished steps. Finishing collects every named field into `values` and slides in a success panel whose circle and tick draw. Each panel is a region; focus moves to its heading and a live region says “Step 2 of 4: Delivery”. `next`, `back`, `go`, `reset`, `setBusy`.
-
- `@tandem/components`: new `lineChart(el, { labels, series, area, smooth, stacked, height, yMin, yMax, ticks, format, axisFormat, grid, dots, tooltip, legend, label, words, onPoint })`.
  Line and area charts in SVG that follow the element's width. Each line draws itself in from left to right
  and the area rises; a crosshair snaps to the nearest label while the dots grow and a card follows (flipping
  at the edges). Legend keys hide a series: the line fades and the y-axis rescales smoothly. `update()` morphs
  every point to its new value and fades series in and out. Monotone curves (no overshoot), gaps for `null`,
  nice axis steps (1, 2, 5 × 10ⁿ), stacked areas with a total. Focusable with ← → read-out, a spoken summary
  and the data as a hidden table.
- `@tandem/components`: new `virtualList(el, { items, rowHeight, estimate, height, overscan, render, key, selectable, value, label, words, onSelect, onRange })`.
  Thousands of rows with only the visible ones in the page; row elements are reused as you scroll. Fixed row
  height, or `'auto'`: rows are measured as they show and the list keeps your view still while sizes settle.
  The first screen of rows rises in, `scrollTo(index, { align, smooth })` glides to any row, and with
  `selectable` (a listbox with ↑ ↓ PageUp PageDown Home End) the highlight slides to the active row.
  `update(items)` keeps your place by key.
- `@tandem/components`: new `calendar(el, { month, events, weekStart, locale, today, maxPerDay, selectable, draggable, size, value, label, words, onMonth, onDay, onEvent, onMove })`.
  A month with its events: chips on each day, one bar per week for events that run over several days, and “+2 more” that opens a small list of the whole day. Changing month slides the weeks the way you go while the title ticks over and the grid grows or shrinks to the new number of weeks; chips drop in one after another and today’s ring pulses once. With `draggable`, an event lifts (on touch after a press and hold), the days it would cover light up, and it lands on its new day with a small squash; Alt + arrow keys move it from the keyboard. ARIA grid with arrow keys across months, Home / End, Page Up / Page Down. `size: 'sm'` (and any box under 520px) shows thin colour bars. `addEvent`, `removeEvent`, `setEvents`, `go`, `next`, `prev`, `today`, `select`.
-
- `@tandem/overlays` 0.4.0: new `contextMenu(target, items | (event, el) => items, { selector, longPress, nativeOnShift, icons, shortcuts, words, onOpen, onClose })`.
  The right-click menu (also a long-press on touch and Shift+F10 / the Menu key). It grows out of the exact point
  you clicked while its rows drop in; the highlight stretches from row to row, a submenu slides out of its row and
  flips near the edge of the screen, and a “safe triangle” keeps it open while you move diagonally into it. The row
  you pick blinks once before the menu closes. Icons, shortcut hints, ticks, danger rows, hints, disabled rows and
  sections. ARIA menu keyboard with type-ahead; Esc closes the top submenu first (it joins the overlay stack);
  focus goes back to the element. Returns `{ open(x, y, el), close, setItems, isOpen, el, destroy }`.
-
- Playground: Pickers & tabs › Pagination, Breadcrumbs · Forms › Combobox, Tags input, Range slider, File drop zone ·
  Data display › Calendar, Line chart, Virtual list · Progress › Wizard, Skeleton, Alert & banner · Overlays › Context menu.
  Each page has two examples, one of them in Thai or English.

## 0.24.0 — 2026-12-04
- `@tandem/components` 0.18.0: new `tree(el, { items, select, checkable, lines, icons, openOnClick, indent, value, checked, load, label, words, onSelect, onCheck, onToggle, onActivate })`.
  Nested items that open and close. A branch grows open while its rows drop in, the chevron turns with a
  small overshoot and the folder icon opens. With one pick, the highlight stretches from row to row (the
  sidebar motion). Many picks with Ctrl/⌘- and Shift-click. Checkboxes tick a whole branch and show “some”
  on the branches above it; a locked item keeps its state. `children: true` loads a branch with `load(item)`
  the first time it opens, with a spinner and “Try again” when it fails. `filter(text)` keeps the matches and
  the branches that lead to them, then puts back what was open. `add`, `remove` and `rename` animate the row;
  `reveal(id)` opens the way to an item. ARIA tree keyboard with type-to-jump.
- `@tandem/icons` 0.2.0: new `folder`, `folderOpen` and `file` icons. `@tandem/components` asks for `^0.2.0`.
- Playground: Data display › Tree view (files with search, new and delete; permissions with checkboxes in Thai or English; an org chart that loads as you open).

## 0.23.0 — 2026-12-04
- `@tandem/overlays` 0.3.0: new `lightbox(items, { start, zoom, maxZoom, words, onChange, onClose })` and
  `lightboxAll(root, { selector })`. Images full screen: the picture grows out of the thumbnail it came from
  (with the same crop and corners, then opening up to the whole image) and shrinks back into it on close; the
  thumbnail stays empty while its image is open. Swipe or ← → between images, double-tap / double-click,
  pinch or Ctrl/⌘ + wheel to zoom, drag to look around, drag down or Esc to close, tap to hide the buttons.
  A modal dialog that keeps focus inside, joins the overlay stack and loads the next images ahead.
  `lightboxAll` turns links with the same `data-lightbox` into one gallery.
- `@tandem/shell` 0.1.2: now asks for `@tandem/overlays ^0.3.0`, and its keyboard shortcuts no longer throw
  when a key event comes from the page itself rather than an element.
- Playground: Overlays › Lightbox (a photo grid with corner, caption and zoom options, and opening from a carousel in Thai or English).

## 0.22.0 — 2026-12-04
- `@tandem/components` 0.17.0: new `carousel(el, { slides, perView, gap, peek, focus, rewind, autoplay, arrows, dots, start, label, words, onChange })`.
  Slides you swipe, drag or step through. A flick carries on to the next slide; past the ends the track gives
  like a rubber band, and an arrow pressed at an end gives a small nudge. The current dot stretches into a
  pill; with autoplay it fills like a progress bar, pausing on hover, focus, drag and hidden tabs (with a pause
  button, and off under reduced motion). One or several slides in view, by the carousel's own width; `peek`
  shows part of the next one; `focus` shrinks the slides beside the current one. Slides out of view are
  `inert`; ← → Home End move; vertical swipes still scroll the page; a drag never clicks a link inside.
- Packages that use `@tandem/components` now ask for `^0.17.0`.
- Playground: Data display › Carousel (options, and a bike photo gallery with thumbnails, in Thai or English).

## 0.21.0 — 2026-12-04
- `@tandem/components` 0.16.0: new `rating(el, { value, max, half, readOnly, clearable, icon, size, labels, showValue, name, disabled, words, onChange })`.
  Stars (or hearts, or any icon) to pick a score or to show one. Moving over them fills a preview; picking
  pops the filled stars one after another and throws a few sparks from the last one. Drag along them on a
  phone. Half steps, click the same score to clear, a word beside the stars (`labels`), the number, and a
  hidden input via `name`. Read-only shows any number with a partial fill (4.3). Keyboard as a slider:
  arrows, 1–5, Home, End, Delete.
- Packages that use `@tandem/components` now ask for `^0.16.0`.
- Playground: Forms › Rating (options, and a rental review that updates an average and its bars, in Thai or English).

## 0.20.0 — 2026-12-04
- `@tandem/components` 0.15.0: new `accordion(el, { items, multiple, collapsible, look, marker, level, onToggle })`.
  Headings that open to show more. The panel grows to its height while its content drops in; the chevron turns
  with a small overshoot, or a plus folds into a minus. One at a time (default) or many; `collapsible: false`
  keeps one open. When one closes above the one you open, the heading you clicked stays where it was on screen.
  `filter(text, { open })` hides items that don't match, marks the words and returns the count (for FAQ search).
  Without `items` it upgrades the `<details>` already in the page. Closed panels use `hidden="until-found"`, so
  find-in-page opens them. Real headings and buttons; ↑ ↓ Home End move between headings.
- Packages that use `@tandem/components` now ask for `^0.15.0`.
- Playground: Data display › Accordion (options, a FAQ with search in Thai or English, and upgrading `<details>`).

## 0.19.0 — 2026-12-04
- `@tandem/components` 0.14.0: new `notifications(el, { items, group, filter, header, tabs, markAll, dismissible, height, plain, locale, when, words, onOpen, onAction, onDismiss, onChange })`.
  A notification feed, newest first, grouped into Today, Yesterday and Earlier with sticky headings. Unread rows
  carry a dot and a light tint; opening one, or "Mark all as read", lets the dots go one after another. All /
  Unread tabs with a live count. A new notification slides in at the top; if the reader has scrolled down, the
  list stays still and a "2 new" pill waits at the top. Rows can carry buttons (Accept / Decline): the button
  spins while `onAction` works, then the buttons turn into a short result ("Accepted"); a failure shakes it.
  Rows can be dismissed (✕ or Delete). Times follow the `locale` and stay fresh. ↑ ↓ Home End move between rows.
- Packages that use `@tandem/components` now ask for `^0.14.0`.
- Playground: Data display › Notification feed (a list with its options, and a bell in a top bar that opens the
  feed in a popover, in Thai or English).

## 0.18.0 — 2026-12-04
- `@tandem/components` 0.13.0: new `stepper(el, { value, min, max, step, unit, prefix, format, locale, size, name, disabled, words, onChange })`.
  A number with − and +. Its digits roll like an odometer, up when it goes up and down when it goes down, and only
  the digits that change; a new digit drops in (9 → 10) and a lost one drops away. Holding a button repeats,
  faster and faster. At a limit the number gives a small elastic nudge and a status line says why. Click the
  number (or type a digit on it) to type a value. `unit` can follow the number (`(n) => n === 1 ? 'day' : 'days'`),
  `step: 0.5` shows a decimal, `name` adds a hidden input. Keyboard: arrows, Page Up/Down, Home/End, Enter.
- Packages that use `@tandem/components` now ask for `^0.13.0`.
- Playground: Forms › Number stepper (sizes, steps, ranges and labels, and a booking summary in Thai or English).

## 0.17.0 — 2026-12-04
- `@tandem/components` 0.12.0: new `timePicker(el, { look, value, step, min, max, disabled, hour12, words, onChange })` and `formatTime()`.
  Two looks. `wheel`: hour and minute columns (and AM/PM) you scroll, drag or flick like a phone's clock; the
  numbers curve away round a drum, taken or out-of-hours times are dimmed and skipped, and it always settles on
  the nearest allowed time. `slots`: a grid of times grouped into morning, afternoon and evening; the highlight
  slides to the new time (stretching across when it stays on the same row) and taken times are crossed out.
  Values are always `'HH:MM'` (24-hour); `hour12` only changes what is shown. `setDisabled()` updates taken
  times, e.g. when another day is picked. Wheel columns are spinbuttons; slots move with the arrow keys.
- Packages that use `@tandem/components` now ask for `^0.12.0`.
- Playground: Pickers & tabs › Time picker (a wheel with every setting, and booking slots in Thai or English).

## 0.16.0 — 2026-12-04
- `@tandem/components` 0.11.0: new `multiSelect(el, { options, value, placeholder, max, creatable, closeOnSelect, name, disabled, words, onChange, onCreate })`.
  Pick several people, tags or options. Typing narrows the list (accents and case ignored, matching letters marked);
  picking one sends a chip flying from its row into the field while the other chips shuffle aside. Backspace in an
  empty field marks the last chip, a second Backspace removes it. Options can show an avatar (`person`), a colour
  dot (`color`) or an icon, and be grouped. `creatable` offers to create what was typed (sync or async), `max` dims
  the rest of the list and shakes on one more, `name` adds hidden inputs for plain forms. The list opens up or down,
  whichever has room inside the screen and any clipping box. Full keyboard: arrows, Enter, Escape, Left/Right along
  the chips, Delete.
- Packages that use `@tandem/components` now ask for `^0.11.0`.
- Playground: Forms › Multi-select (people, coloured tags or plain options with every setting, and a task form in Thai or English).

## 0.15.0 — 2026-12-04
- `@tandem/components` 0.10.0: new `photoUpload(el, { accept, max, maxSize, value, upload, concurrent, resize, cover, sortable, readOnly, capture, words, onChange, onReject, onUploaded, onError })`.
  Drop photos on it, click to choose or paste. Photos fly in from where they were dropped and sharpen as they load.
  While a photo uploads, a dark veil drains away from the bottom and a ring counts the percent; a tick pops when it
  is done, and a failed one turns red with a Retry button. Drag photos to reorder them (the first is the cover);
  on a phone, hold one to pick it up. Too big, wrong type or too many: the box shakes and says why. You bring the
  upload function (`progress` and an abort `signal` are passed in; removing a photo cancels its upload); without
  one the files are kept for a form. `resize` makes big photos smaller first. `settled()` waits for uploads.
- Packages that use `@tandem/components` now ask for `^0.10.0`.
- Playground: Forms › Photo upload (every option with sample photos and a pretend upload, and a listing form in Thai or English).

## 0.14.0 — 2026-12-04
- `@tandem/components` 0.9.0: new `signaturePad(el, { color, width, pressure, guide, tools, readOnly, words, onChange, onEnd })`.
  Sign with a finger, a pen or the mouse. The line is smoothed and gets thinner when you move fast and thicker
  when you slow down (a pen's pressure is used when there is one). The ink follows the text colour, so it stays
  readable in dark mode and redraws when the theme changes. The "Sign here" hint fades with the first stroke;
  undo lifts the last stroke off, clear dissolves it all, `replay()` draws it again at the speed it was signed.
  Export with `toImage()` (trimmed PNG, any background, dark ink), `toSVG()` or `toJSON()`, and load the strokes
  back with `fromJSON(data, { animate })`; they scale to any pad size. Shape: `--sig-ratio`.
- Packages that use `@tandem/components` now ask for `^0.9.0`.
- Playground: Forms › Signature pad (a pad with every option and image export, and an agreement form in Thai or English).

## 0.13.0 — 2026-12-04
- `@tandem/motion` 0.7.0: new `holdConfirm(button, { duration, look, tone, hint, done, back, haptic, onConfirm, onCancel })`.
  For actions that should not happen by accident. While held, colour floods the button from the left (the label
  turns white where it has passed), the button sinks in and the icon trembles harder near the end. Letting go
  early drains the colour with a small shake and a reminder ("Hold to confirm"). Holding to the end bursts a ring
  out, turns the icon into a tick that draws itself and changes the label. `look: 'ring'` fills a circle round a
  round icon button instead. Space or Enter held works the same, sliding a finger off lets go, phones buzz.
  With reduced motion the fill still shows how long to hold, but nothing shakes or bursts.
- Packages that use `@tandem/motion` now ask for `^0.7.0`.
- Playground: Motion › Hold to confirm (one button with every option, and a settings list in English or Thai).

## 0.12.0 — 2026-12-04
- `@tandem/components` 0.8.0: new `kanban(el, { columns, cards, render, strictLimit, canDrop, onMove, onOpen, onAdd, words })`.
  Columns of cards you drag between columns or up and down. The picked-up card lifts off the board, hangs from
  where you hold it and swings with your speed; a dashed gap opens where it will land and the other cards slide
  aside; letting go flies it into the gap with a small settle. Column limits (amber when full, red when over, or
  refused with `strictLimit`), your own drop rules (a refusing column tints red), the board and columns scroll
  near the edges while dragging. On phones, hold to pick up and columns snap one at a time. Full keyboard moves
  with spoken status, every text replaceable through `words`. API: cards, add, update, move, remove, setCards.
- Playground: Components › Data display › Kanban board (a team board with limits and rules, and plain cards in
  Thai or English).

## 0.11.0 — 2026-12-04
- `@tandem/components` 0.7.0: new `dateRange(el, { mode, value, months, min, max, disabled, count, minDays, maxDays,
  presets, locale, weekStart, words, onChange, onInvalid })` and `formatRange(value, { locale, count })`.
  A month calendar for one date or a start and an end. The start pops with a ripple; moving over the days shows a
  light band and a small tag counting the days (or nights); picking the end fills the band in like ink from start to
  end. Taken days are struck out and a range cannot run across them (the tag turns red and the day shakes; a second
  tap starts over there). Months slide in from the side they come from; two months side by side drop to one when
  narrow. Quick picks, min/max, Thai or any locale (month names from the browser), full keyboard support.
- Playground: Components › Pickers & tabs › Date range (a calendar with every option, and a field that opens it
  as a pop-over on a computer or a bottom sheet on a phone).

## 0.10.0 — 2026-12-04
- `@tandem/components` 0.6.0: new `swipeItem({ body, start, end, id, look })` and
  `swipeActions(list, { full, fullAt, single, haptic, onAction, onOpen, onClose })`. Slide a list row sideways to
  show buttons behind it: they fan out from under each other and each icon grows as it comes into view. Past half
  way (or after a quick flick) the row stays open. A long pull stretches the edge button over the row, its icon
  riding with the finger, with a small pop and a phone buzz; letting go runs it. `remove: true` slides the row off
  and closes the gap, and `ctx.undo()` slides it back in. One row open at a time, a tap elsewhere shuts it,
  `peek()` nudges a row to teach the gesture. Real buttons, keyboard (← → Escape), `touch-action: pan-y` so
  lists still scroll. Neutral by design: any row HTML, any labels and language, five tones.
- Playground: Components › Data display › Swipe actions (an inbox, and a phone task list in Thai or English).

## 0.9.0 — 2026-12-04
- `@tandem/components` 0.5.0: new `timeline(el, { rows, items, from, days, locale, edit, onChange, onOpen, onAdd, onClash })`.
  A booking calendar: rows (bikes, rooms, people) against days, with a bar per booking. Drag a bar to another day
  or row, or stretch it from either end; it snaps to whole days and a dashed outline shows where it will land,
  turning red on a clash (letting go there springs the bar back with a shake). Bars glide to their new place,
  every change can be undone, and a red line marks now. Real pick-up and return times (not just dates), statuses
  booked / out / late / done / service, `edit: 'end'` for a rental already out (only longer), Thai dates via
  `locale: 'th-TH'`. On a phone, hold a bar to pick it up; a quick swipe still scrolls. Arrow keys move a bar.
- Playground: Components › Data display › Booking timeline (a bike rental calendar in Thai or English with a
  details drawer, and a team plan).

## 0.8.0 — 2026-12-04
- `@tandem/motion` 0.6.0: new `liquidTabs(el, { mode, splash, onChange })` and `liquidBar(items, { active, labels, goo })`.
  A phone tab bar where the bar and the bubble over the active tab are one liquid (an SVG goo filter). Picking a tab:
  'dip' shrinks the bubble into the bar's top edge, runs it along as a small wave with a coloured bead and swells it
  up at the new tab with a wobble and splashing droplets; 'glide' slides it across, stretching like a drop with
  droplets trailing. The active icon rides up into the bubble. Arrow keys, Home/End, `aria-current`, icon-only mode
  with labels kept for screen readers. Restyle with `--lq-*` variables on the bar or any parent.
- Playground: Motion › Liquid tab bar page (a phone with five tabs, and a floating icon-only bar).

## 0.7.0 — 2026-12-04
- `@tandem/motion` 0.5.0: new `expandSearch(el, { width, typing, autoClose, key, onInput, onSearch })` and
  `searchField({ placeholder, look, size })`. A round magnifier opens into a search field: it stretches out with a
  little overshoot, the magnifier swings like it is looking around, the hint types itself in and a close × draws
  itself. Escape clears, then closes; clicking away from an empty field closes it; an optional key (such as `/`)
  opens it from anywhere. It is a real `<form role="search">`, and it shrinks to fit in a tight row on phones.
- Playground: Motion › Expanding search page (a top bar, and a menu list that filters as you type).

## 0.6.0 — 2026-12-04
- `@tandem/motion` 0.4.0: new `edgeProgress(button, { label, wait, done, fail, back, width })`. The button's own
  outline is the progress bar: a line grows round the edge from the top centre while the label counts up and the
  arrow bobs. `set(null)` (size unknown) sends a short segment chasing round the edge; `done()` closes the outline,
  fills the button green, drops the arrow into the tray and draws a tick; `fail()` turns it red and shakes.
  Also exports `downloadIcon` (the arrow-and-tray SVG).
- `@tandem/components` 0.4.1: fix the red (danger) button's hover. It took the light hover background while the
  text stayed white, so the word disappeared; it now turns a darker red.
- Playground: Motion › Download button page (one button with timing, unknown size and fail controls, plus a list
  of files with a Download all button).

## 0.5.0 — 2026-12-04
- `@tandem/motion` 0.3.0: new `binEat(button, { order, chew, done, back })`. The bin on a Delete button opens its lid
  and eats its own label: letters hop in one by one, the bin gulps as each lands, the lid snaps shut, the bin chews,
  and “Deleted” rises in, then the word comes back. Also exports `binIcon` (the two-part bin SVG).
- Playground: Motion › Delete button page (single button + a file list that asks first and folds the row away).

## 0.4.0 — 2026-12-04
- `@tandem/components` 0.4.0: new code field — `otp()`, `bindOtp()`, `otpState()`, `otpClear()`, `otpValue()`.
  One box per character; typing moves on, Backspace goes back, paste and phone autofill fill every box.
  A right code turns green in a wave and gathers into a drawn tick; a wrong one shakes red and clears.
- `@tandem/motion` 0.2.0: new `sendOff(button, { path, trail, done, back })`. The plane icon winds back and flies off
  (climb, straight or loop-the-loop), turning to face its path and leaving a dotted trail; “Sent” and a drawn tick
  roll in, then it resets. Works on icon-only buttons too.
- Playground: Forms › Code field and Motion › Send button pages.

## 0.3.0 — 2026-12-04
- `@tandem/components` 0.3.0: new `grid(el, options)` data grid. Search, category-style filters, click-to-sort
  headers, pages, row checkboxes with a Delete bar, an Add row button, and editing cells in place (text, number,
  select, yes/no, date) with `validate()` messages. Rows glide to their new place when sorted or filtered, new rows
  slide in, deleted rows fold away and a saved cell flashes green. Full keyboard support.
- `@tandem/shell` 0.1.1: fix the hidden phone menu showing a sliver of the brand text at the top-left corner.
- Playground: new Data display › Data grid page with two examples.

## 0.2.0 — 2026-12-04
- `@tandem/overlays` 0.2.0: new `dropdown(select)` / `dropdowns(root)`. A normal `<select>` becomes an animated dropdown:
  the list pops out of the button, options slide in, a stretchy highlight follows the mouse and arrow keys, and the
  chosen text rolls in. Loading overlays plugs it into `bindAll()`, so it happens on its own.
- `@tandem/components` 0.2.0: `range()` slider (filled track, springy thumb), `swatch()` round colour picker,
  `.input--sm`, a styled native `<select>` fallback, and `enhance(fn)` for other packages to add binders.
- Fix: `bindSeg`, `bindTabs`, `bindChips`, `bindSwitches`, `bindChecks` can now be called more than once on the same
  element and every `onChange` runs. Before, a second call was ignored, so code tabs and some playground controls did nothing.
- `@tandem/motion` 0.1.1: `retitle()` plays again when the text is unchanged.
- Playground: Components split into five sections; every control now updates the code shown under it.

## 0.1.0 — 2026-12-04
- First release: `@tandem/tokens`, `icons`, `motion`, `components`, `overlays`, `shell`.
- Playground with Getting started, Foundations, Motion, Components, Overlays and Layout.
