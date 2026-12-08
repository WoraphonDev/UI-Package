# @gecko-ui-kit/shell

A whole app frame from one config: sidebar with a stretchy pill and sub-menus, collapse to a rail
(`[` key) with hover flyouts, topbar with breadcrumbs / search palette (⌘K) / theme reveal / bell,
page header with a letter-roll title and tabs, hash router with direction-aware page swaps,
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
The open section's sub-pages fold and unfold when you click the section again (`aria-expanded` on the item);
moving to another section opens that one.
On phones the topbar's menu button is the animated burger from `@gecko-ui-kit/motion` (☰ morphs to ✕ while the sidebar is open,
with `aria-expanded`), and an open product tour closes when the page changes.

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
