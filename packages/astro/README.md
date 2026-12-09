# @gecko-ui-kit/astro

Gecko UI Kit in an [Astro](https://astro.build) site. Add one line to `astro.config` and every page gets:

- Gecko's CSS (tokens, motion, components, plus overlays and shell when they are installed). It sits in the
  `gecko` cascade layer, so your own CSS always wins.
- The pieces built in the browser: `<Carousel>`, `<DateRange>`, `<Rating>`… and the plain controls (switches,
  segmented controls, tabs) wired. With Astro's `<ClientRouter />` the page changes without a reload. Before each
  change the old page's pieces are taken down, and after it the new page's pieces are built. A piece inside an
  element with `transition:persist` keeps running.
- Gecko's built-in words in the page's language (`<html lang="th">`), when you ask for it.
- The saved light or dark theme on `<html>` before the first paint, when you ask for it.
- Works under Astro's strict Content-Security-Policy (`security.csp`) with `csp: true`.

Each piece's code is downloaded only when a page has that piece. GSAP (the animation library) arrives with the first
thing that moves. A page with nothing of Gecko's on it, such as a plain article, downloads neither.

```sh
npm install gsap @gecko-ui-kit/astro
```

Works with Astro 6 and 7.

## Set up

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';
import gecko from '@gecko-ui-kit/astro';

export default defineConfig({
  integrations: [gecko({ locales: ['th'], theme: true })],
});
```

| Option | Default | What it does |
| --- | --- | --- |
| `css` | `true` | `true`: tokens, motion, components (+ overlays, shell when installed). `false`: none, so you import the CSS yourself (for example only `css/core.css` and a few pieces). Or a list: `['tokens', 'components']`. |
| `page` | `false` | Also `tokens/page.css`: Gecko styles the whole page (body font, links, focus ring). |
| `hydrate` | `true` | Builds the pieces and wires the controls on every page. `false`: call `start()` yourself (see below). |
| `bind` | `true` | Wire plain controls at once (`true`), in the first quiet moment (`'idle'`), or not at all (`false`). |
| `locales` | `[]` | `['th', 'zh', 'ru']`: Gecko's words for these languages. Each page uses the words of its `<html lang>`. A page downloads only its own language's words. |
| `csp` | `false` | `true` when your site has a strict Content-Security-Policy (Astro's `security.csp`): Gecko writes no `style="…"` attributes, and a small script in `<head>` applies its sizes and colours (Astro hashes it). |
| `theme` | `false` | `true` or `{ storageKey: 'shop' }`: puts the light or dark choice saved by `toggleTheme()` on `<html>` before the page paints, and keeps it when the page changes. |
| `fonts` | `false` | `true`: Plus Jakarta Sans and Anuphan are downloaded when you build and served from your own site (Astro 6 Fonts API), with no Google request when people visit. Also put `<GeckoFonts />` in `<head>` (below). |
| `devtools` | `true` | While `astro dev` runs: a "Gecko" app in Astro's dev toolbar, when `@gecko-ui-kit/devtools` is installed. |

### Fonts from your own site
```astro
---
import GeckoFonts from '@gecko-ui-kit/astro/GeckoFonts.astro';
---
<head>
  <GeckoFonts />          <!-- <GeckoFonts thai /> also preloads the Thai font on a Thai site -->
</head>
```
It preloads the Latin font and points `--gk-font` at both fonts. Until they arrive, the text uses size-matched
stand-ins, so it does not jump.

## Use the pieces

```astro
---
import { Carousel, Pagination, Rating } from '@gecko-ui-kit/astro/components';
const photos = await getPhotos();
---
<Carousel rewind perView={{ 0: 1, 760: 2 }} when="visible">
  {photos.map((p) => <img src={p.src} alt={p.alt} width="800" height="600" />)}
</Carousel>
<Pagination total={240} pageSize={10} />
<Rating value={4} />
```

- Every prop is an option of the piece (the same names as in `@gecko-ui-kit/components`, typed).
- The children stay in the HTML (slides, accordion sections), so search engines see them.
- `when` says when a piece wakes up: `load` (default), `idle`, `visible` (when it scrolls near), or
  `media:(max-width: 760px)`. These work like Astro's `client:*` directives, which only apply to framework
  components.
- `id`, `tag` and `class` go on the element.
- `<Island name="carousel" …>` does the same for any piece by name, including your own (see `pieces` below).

Markup-only pieces (`card`, `btn`, `sw`, `seg`…) are plain HTML strings from `@gecko-ui-kit/components`. Draw them
with `<Fragment set:html={sw(true, 'Alerts')} />`. The integration wires them.

### Options that are functions

Options travel as JSON in the HTML, so a function cannot be written into them (a function prop throws when the page
is built). Give the piece an id, turn the integration's `hydrate` off, and pass the functions in your own script:

```js
// astro.config.mjs
gecko({ hydrate: false, locales: ['th'] })
```

```astro
<DateRange id="dates" months={2} />

<script>
  import { start } from '@gecko-ui-kit/astro/client';
  start({
    with: { dates: { onChange: (v) => save(v) } },
    words: { th: () => Promise.all([import('@gecko-ui-kit/components/locales/th.js')]) },
  });
</script>
```

`start({ bind, words, pieces, with })` returns `{ islands(), stop() }`. `islands()` gives each page's `hydrate()`
handle, and `get('dates')` on it returns the piece.

## What it does not do

Routing, server rendering, images, sitemaps and content are Astro's job. Gecko only adds the UI. For images, use
Astro's `<Image>`, or hand Astro's `getImage()` to Gecko's `img()` as a `loader`.
