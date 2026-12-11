# @gecko-ui-kit/shell

A whole app frame from one config: sidebar with a stretchy pill and sub-menus, collapse to a rail
(`[` key) with hover flyouts, topbar with breadcrumbs / search palette (⌘K) / theme reveal / bell,
page header with a letter-roll title and tabs, a router (`#/…` or real URLs) with direction-aware page swaps,
mobile tab bar and an intro animation.

```js
import '@gecko-ui-kit/tokens/style.css'
import '@gecko-ui-kit/motion/motion.css'
import '@gecko-ui-kit/components/style.css'
import '@gecko-ui-kit/overlays/style.css'
import '@gecko-ui-kit/shell/style.css'
import { createShell } from '@gecko-ui-kit/shell'

const app = createShell({
  mount: '#app',
  brand: { name: 'Acme', sub: 'Workspace', icon: 'logo' },
  nav: [
    { label: 'Main', items: [
      { id: 'home', label: 'Home', icon: 'home' },
      { id: 'projects', label: 'Projects', icon: 'layers', count: () => 3, subs: [['all', 'All'], ['mine', 'Mine']] },
    ] },
  ],
  end: [{ id: 'settings', label: 'Settings', icon: 'settings' }],
  user: { name: 'Pim Wong', role: 'Design lead', tone: 'indigo' },
  top: { bell: { count: 2 }, primary: { label: 'New', run: (btn) => {} } },
  pages: {
    home: { head: () => ({ title: 'Home', sub: 'Welcome back' }), body: () => '<div class="gk-card">Hi</div>' },
    'projects/all': { head: () => ({ title: 'All projects' }), body: () => '…', mount: (el, sub, app) => {} },
  },
})

app.go('#/projects/mine'); app.setRail(true); app.refresh({ swap: true }); app.setBell(5)
app.destroy()   // removes its window listeners, observers and markup (e.g. before mounting it again)
```
TypeScript types are included (`index.d.ts`): editors suggest every option, and `tsc` checks them. No `@types` package needed.

The open section's sub-pages fold and unfold when you click the section again (`aria-expanded` on the item);
moving to another section opens that one.
On phones the topbar's menu button is the animated burger from `@gecko-ui-kit/motion` (☰ morphs to ✕ while the sidebar is open,
with `aria-expanded`). Esc closes the dialog, sheet or pop-over on top (then the phone sidebar), with or without
`shortcuts`. Moving to another page closes every overlay opened on the old one: pop-overs, dialogs, sheets, the
lightbox and an open product tour.

## Your own words (Thai, or any language)
Every text the shell shows (menu labels for screen readers, tooltips, the search box, "More", the shortcuts list,
the account menu, the empty page) comes from `words`. Pass only the ones you want to change; the rest stay English.
```js
createShell({
  // …
  words: { search: 'ค้นหา', searchPlaceholder: 'ค้นหา…', searchPages: 'ค้นหาหน้า…', goTo: 'ไปที่', more: 'เพิ่มเติม',
    collapse: 'ย่อแถบข้าง', expand: 'ขยายแถบข้าง', menu: 'เปิดเมนู', shortcuts: 'ปุ่มลัด', close: 'ปิด', empty: 'ยังไม่มีอะไรที่นี่' },
})
```
Keys (English default): `sidebar` Sidebar · `main` Main · `collapse` Collapse sidebar · `expand` Expand sidebar ·
`collapseTip` / `expandTip` (tooltips, `Collapse  [`) · `account` account · `open` Open (rail flyout) · `menu` Open menu ·
`breadcrumb` Breadcrumb · `search` Search · `searchPlaceholder` Search… · `searchKey` ⌘K · `theme` Switch theme ·
`themeTip` Theme · `bell` Notifications · `primary` New · `tabs` Tabs · `more` More · `sections` Sections ·
`shortcuts` Keyboard shortcuts · `replay` Replay intro · `searchPages` Search pages… · `goTo` Go to ·
`toggleRail` Collapse / expand sidebar · `thisList` This list · `close` Close · `empty` Nothing here yet ·
`emptyHint` Add a page for this route.
The same keys work in the React `words` prop (`@gecko-ui-kit/react`), so one map serves both.

All of them at once, with the rest of the kit: Thai, Simplified Chinese and Russian ship as dictionaries.
```js
import { setLocale } from '@gecko-ui-kit/motion'
import thShell from '@gecko-ui-kit/shell/locales/th.js'   // or zh.js, ru.js
setLocale('th', thShell)   // before createShell(); add the components / overlays dictionaries in the same call
```
`words` still wins over the dictionary. More in the components README, *Thai / other languages*.

## Routing: real URLs, :params, 404, redirects, a guard
All optional. Without them the shell works as before, on `#/page/sub`.
```js
createShell({
  router: 'history', base: '/app',           // /app/rent/cb500x instead of #/rent/cb500x (default 'hash')
  pages: {
    rent: { head: () => ({ title: 'Bikes' }), body: () => list() },
    'rent/:id': {                             // one entry for /app/rent/cb500x, /app/rent/pcx…
      head: (sub, app, route) => ({ title: bikes[route.params.id].name }),
      body: (sub, app, route) => detail(route.params.id, route.query.get('from')),
    },
    'help/*': { body: (sub, app, route) => doc(route.params['*']) },    // the rest of the path: 'a/b/c'
    404: { head: () => ({ title: 'Not found' }), body: () => '<p>No page here.</p>' },
    error: { body: (error, app) => `<p>Something broke: ${error.message}</p>` },   // when body or mount throws
  },
  redirects: { 'bike/:id': 'rent/:id' },
  beforeEach: (to, from) => signedIn() || 'login',   // false: stay · a path: go there instead · may be a Promise
});
app.go('rent/cb500x?from=today')   // or '#/rent/…' / '/app/rent/…'
app.href('rent/cb500x')            // the link in either mode: '#/rent/cb500x' or '/app/rent/cb500x'
app.route()                        // { page, sub, key, params, query, path, notFound }
app.on('error', (error, route) => report(error))
```
- Every `head`, `body`, `mount` and `headMount` gets the route as its last argument.
- A pattern page under a menu item (`rent/:id`) lights up that item, and the breadcrumbs end with its title.
- History mode: a click on a link inside `base` changes the page without loading a new one (links with
  `target`, `download` or `rel="external"` are left alone; old `#/page` links still work). Back and forward return
  to where the page was scrolled. **The server must answer every address under `base` with this same page.**
  In Astro that is one file, `src/pages/app/[...path].astro`. With a static host, add a rewrite of `/app/*` to
  `/app/index.html`.
- Without a `404` page an unknown address opens the start page, as before.

### Title, description and sharing tags per page
```js
import { schema } from '@gecko-ui-kit/components'

createShell({
  brand: { name: 'My Shop' },                 // titles end with " · My Shop" (or titleSuffix)
  meta: { description: 'Rent from people near you', image: '/share.jpg' },   // site defaults
  pages: {
    'rent/:id': {
      head: (sub, app, r) => ({ title: bikes[r.params.id].name }),
      meta: (r) => ({                          // an object, or a function of the route
        description: bikes[r.params.id].summary,
        image: bikes[r.params.id].photos[0],
        canonical: 'https://example.com' + r.path,
        jsonld: schema.product({ ...bikes[r.params.id], currency: 'THB' }),
      }),
    },
  },
})
```
On every page change the shell writes `<title>`, the description, the Open Graph / X tags and the JSON-LD into
`<head>` with `setMeta()` from `@gecko-ui-kit/components` (it changes only its own tags and puts the app's back).
Search engines that run JavaScript read them; for the best results, also write them on the server with
`metaTags()` (see the components README, "SEO: meta tags and JSON-LD"). Without `meta` only the title changes.

## Drawn on the server (Astro, any Node server)
`renderShell(config, url)` draws the same frame as HTML for one address, with no `window` or `document`: the sidebar
with the current item marked, the topbar, the page header and the page's `body`, and the phone tab bar. It uses the
same router (`router: 'history'` + `base`, `:params`, query, `redirects`, the `404` page) and the same `meta`.
People and search engines get a whole page before any JavaScript runs. In the browser, `createShell(config)` finds
that HTML in `mount` and takes it over: it wires the buttons and links, runs the page's `mount()`, and plays no
intro and draws nothing again, so nothing flashes.

```astro
---
// src/pages/app/[...path].astro (one file for every address under /app)
import { renderShell } from '@gecko-ui-kit/shell/server';   // the server part alone (or from '@gecko-ui-kit/shell')
import { config } from '../../app/config.js';   // the same object the browser passes to createShell

const { html, head, status, redirect } = renderShell(config, Astro.url);
if (redirect) return Astro.redirect(redirect, 301);
Astro.response.status = status;               // 404 for an unknown address
---
<html lang="th">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <Fragment set:html={head} />
    <link rel="stylesheet" href="/gecko.css" />
  </head>
  <body>
    <Fragment set:html={html} />
    <script>
      import { createShell } from '@gecko-ui-kit/shell';
      import { config } from '../../app/config.js';
      createShell(config);
    </script>
  </body>
</html>
```
- `html` is the mount element itself (`<div id="app" class="gk-t-app" data-gk-shell="server" …>`), taken from
  `mount: '#app'`; `head` is `<title>` and the meta tags; `status` is 200 or 404; `redirect` is the new address when
  the path matched `redirects`, else `null`; `route` is the route.
- The browser takes the frame over only when its own route is the same as the server's (`data-gk-path`). If not
  (a `beforeEach` sent it elsewhere, or hash mode: browsers never send the `#/…` part), it draws the frame itself, as
  without a server.
- Not run on the server: `beforeEach` (check sign-in on the server yourself), `mount()` / `headMount()` (they run in
  the browser), and the saved rail and theme (put back when `createShell` runs). A page's `head`, `body` and `meta`
  get an `app` whose `route()` and `href()` work and whose `app.server` is `true`; keep `window` out of them.
- When a page's `body` throws on the server, the `error` page is drawn and the browser draws that page again.

## Faster pages: code on demand, data first, prefetch, transitions
Big apps do not need to send every page's code at the start, and a page that needs data should get it before it
shows, not flash an empty page. All of this is optional: pages written as plain objects work exactly as before.

```js
const app = createShell({
  router: 'history', base: '/app',
  prefetch: 'hover',                            // 'hover' (default) · 'visible' · 'load' · false
  pages: {
    today,                                      // a plain page: drawn at once, as always
    fleet: () => import('./pages/fleet.js'),    // its code is fetched the first time it is needed (default export)
    'rent/:id': {
      // runs before the page shows; the page on screen stays, with a thin loading bar, until it is ready
      load: async (route, { signal }) => (await fetch(`/api/bikes/${route.params.id}`, { signal })).json(),
      head: (sub, app, r) => ({ title: r.data.name }),
      body: (sub, app, r) => `<img data-gk-transition="bike-${r.params.id}" src="${r.data.photo}" alt="">…`,
      skeleton: () => '<div class="gk-sk">…</div>',   // only when the app OPENS on this page (default: grey blocks)
    },
  },
});
```
- **Lazy code.** A page may be a function that imports its file. Bundlers (Vite, esbuild, webpack) then make that
  page a separate small file, fetched once, the first time it is needed.
- **`load(route, { signal, app, prefetch })`.** The data lands in `route.data` for `head`, `body`, `mount` and
  `meta`. Leaving for another page before it is ready aborts `signal` (pass it to `fetch`), and only the last
  page asked for shows. If `load` (or the page's code) fails, the body says "This page could not load" with a
  **Try again** button, and `app.on('error')` hears about it. The words are in `words` / the locales (`loadFailed`,
  `loadFailedHint`, `retry`, `loading`).
- **Prefetch.** With `'hover'`, pointing at a link (or focusing or touching it) fetches that page's code and its
  `load()` data, so the click is instant. The data is kept 30 s (`prefetchTime`) and used once. `'visible'`
  also fetches links that scroll into view; `'load'` fetches every nav page's code once the app is idle. Nothing
  is fetched ahead when the visitor's browser asks to save data. Call `app.prefetch('rent/7')` yourself for
  anything else.
- **Photo grows into the next page.** Mark the same thing on both pages with `data-gk-transition="name"` (a card's
  photo and the detail page's big photo), one name per item: `bike-7` on that bike's card and on its page. Where the browser has View Transitions (Chrome, Edge, Safari 18) and
  motion is on, the photo grows from one place to the other and the rest fades. Elsewhere the usual slide plays.
  `viewTransitions: true` uses them for every page change.
- **Keep something alive across pages.** `data-gk-persist="player"` on a video or a chat: when the next page has an
  element with the same `data-gk-persist="player"` (an empty spot), the same element moves there and keeps playing.
- **Lifecycle.** `app.on('before-leave', (next, current) => …)` just before the swap, and
  `app.on('after-enter', (route) => …)` once the new page is in and wired. Both are also DOM events on the mount
  element: `gk:before-leave`, `gk:after-enter` (`event.detail` holds the same arguments).
- **Back and forward** land where the page was scrolled before.

### On the server
`renderShell` (above) does not wait: a page with lazy code or `load()` is drawn as its skeleton, and the browser
loads it. `await renderShellAsync(config, url)` waits instead. It fetches the code, runs `load()` (with
`ctx.server === true`), draws the page with the data, and puts the data in the HTML, so the browser takes the page
over without fetching again. When `load()` throws, `status` is 500 and the browser tries again.
```astro
const { html, head, status, redirect } = await renderShellAsync(config, Astro.url);
```

## Hot reload of one page (Vite)
`app.setPage(id, page)` puts a new version of a page in. When it is the page on screen, it draws again in place
(the same scroll, no page swap); otherwise the new version shows the next time you open it. A new pattern key
(`'rent/:id'`) is learned by the router.
```js
// main.js
import rent from './pages/rent.js';
const app = createShell({ …, pages: { rent } });
if (import.meta.hot) import.meta.hot.accept('./pages/rent.js', (m) => app.setPage('rent', m.default));
```

## Phone apps (PWA, Capacitor)
The frame works as a phone app made from the web page: a PWA (added to the home screen) or the same site wrapped by
Capacitor for the App Store and Play Store. To run edge to edge under the notch and home bar, add `viewport-fit=cover`:
```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
```
Then the topbar, sidebar, tab bar and page keep clear of the notch, rounded corners and home bar on their own
(through the `--gk-safe-t/r/b/l` tokens from `@gecko-ui-kit/tokens`; they are 0 on desktop). If your native shell
already pads for the notch, or a plugin gives the sizes on older Android, set those tokens yourself.
React Native and Flutter do not draw with HTML and CSS, so the kit does not run there.
