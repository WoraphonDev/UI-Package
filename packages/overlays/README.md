# @gecko-ui-kit/overlays

```js
import '@gecko-ui-kit/overlays/style.css'
import { toast, modal, drawer, menu, popover, confirm, palette, initTips, bindEscape } from '@gecko-ui-kit/overlays'

initTips(); bindEscape()
toast('Saved', { undo: () => restore() })
modal({ title: 'Invite people', body: '…', foot: '…', anchor: button })   // zooms out of the button
// words: { close: 'ปิด' } names the ✕ button (modal and drawer)
drawer({ title: 'Pim Wong', body: '…' })                                  // slides in, bottom sheet on mobile
if (await confirm({ title: 'Delete?', danger: true, ok: 'Delete' })) remove()
menu(button, [{ label: 'Actions' }, { icon: 'edit', label: 'Rename', run: rename }, '-', { icon: 'trash', label: 'Delete', danger: true, run: del }])
palette({ search: (q) => [{ label: 'Pages', items: [{ title: 'Home', icon: 'home', run: () => go('#/') }] }] })
```

## Lightbox
Images full screen that grow out of their thumbnails and shrink back into them.
```js
import { lightbox, lightboxAll } from '@gecko-ui-kit/overlays'

lightboxAll(document.querySelector('#gallery'))   // <a href="big.jpg" data-lightbox="trip" data-caption="…"><img src="small.jpg"></a>
lightbox([{ src: 'big.jpg', caption: 'Front', from: thumbImg }, 'second.jpg'], { start: 0, onChange: (i) => … })
```
Swipe or ← →, double-tap or pinch to zoom, drag down or Esc to close. `words` for other languages.

## Context menu
A right-click menu (also a long-press on touch screens and Shift+F10 / the Menu key) that grows out of the
point you clicked. Rows can have icons, shortcut hints, ticks, a red “danger” look and submenus; the menu stays
inside the screen and submenus flip near the edges. Full ARIA menu keyboard; Esc closes the top submenu first.
```js
import { contextMenu } from '@gecko-ui-kit/overlays'

const menu = contextMenu('#files', (event, row) => [
  { label: 'Rename', icon: 'edit', kbd: 'F2', run: (row) => rename(row) },
  { label: 'Move to', icon: 'folder', items: folders.map((f) => ({ label: f.name, run: (row) => move(row, f) })) },
  { label: 'Star', checked: isStarred(row), run: (row, item) => star(row, item.checked) },
  { sep: true },
  { label: 'Delete', icon: 'trash', danger: true, run: (row) => remove(row) },
], { selector: '.file', longPress: 500, words: { label: 'File actions' } })
// menu.open(x, y, el) · menu.close() · menu.setItems(items) · menu.destroy()
```
Shift + right-click still shows the browser's own menu (`nativeOnShift: false` to change that).

## Dropdown
Write a normal `<select>`. Once `@gecko-ui-kit/overlays` is imported, `bindAll(root)` from `@gecko-ui-kit/components`
turns every `<select>` inside `root` into an animated dropdown. You can also upgrade by hand:

```js
import { dropdown, dropdowns } from '@gecko-ui-kit/overlays'
dropdowns(form)                              // every <select> in form (add data-native to skip one)
const dd = dropdown(select, { size: 'sm' })  // → { button, open, close, sync }
```
The real `<select>` stays (hidden) and keeps the value, so `change` listeners and forms keep working.
Add `data-icon="name"` to an `<option>` for an icon; `<optgroup label>` becomes a group heading.

## Product tour
Walks someone through a screen one stop at a time. The page dims except for a spotlight around the thing
being explained, and a bubble beside it says what it is. On Next the spotlight glides to the next stop with a
small spring and the bubble travels along; off-screen stops are scrolled into view first, and stops whose
target isn't on the page are skipped. ← → and Esc work, focus stays in the bubble and goes back when it ends.
```js
import { tour } from '@gecko-ui-kit/overlays'

const t = tour([
  { title: 'Welcome', text: 'A quick look around.' },              // no target: bubble in the middle
  { target: '#search', title: 'Search anything', text: 'Orders, customers and products.' },
  { target: '#new', title: 'Create in one click', text: 'Start a new order here.', placement: 'left' },
], {
  start: false,                                  // open it later with t.start()
  words: { next: 'Next', back: 'Back', skip: 'Skip', done: 'Done', stepOf: 'Step {n} of {total}' },
  onEnd: (finished) => localStorage.setItem('tour', finished ? 'done' : 'skipped'),
})
t.start()   // t.next() · t.prev() · t.go(i) · t.stop() · t.destroy() · t.index
```
Options: `placement` ('auto' | 'top' | 'bottom' | 'left' | 'right'), `padding`, `radius`, `backdrop: false` (only a
ring, the page stays usable), `scroll: false`, `onStep(i, step)`.

## Loading bar
The thin line along the top of the page while something loads. It waits a moment first (quick loads never show
it), then creeps forward on its own in smaller and smaller steps; on `done()` it shoots to the end and fades, on
`fail()` it turns red. Every `start()` needs a `done()`, so overlapping loads finish together.
```js
import { loadingBar } from '@gecko-ui-kit/overlays'

const bar = loadingBar({ height: 3, delay: 150 })   // fixed to the top of the window
// const bar = loadingBar({ mount: '#panel' })       // or along the top edge of an element

app.on('route', (route) => {                         // e.g. with createShell from @gecko-ui-kit/shell
  bar.start()
  loadPage(route).then(() => bar.done(), () => bar.fail())
})
// bar.set(0.5) · bar.inc(0.1) · bar.value · bar.loads · bar.destroy()
```
Options: `color`, `trickle` (`false` or a speed such as `0.5` / `2`), `words: { label, loading, done, failed }`.
It is a `role="progressbar"` and says “Loading…” politely once per load.

## Cookie banner
Asks once which cookies a visitor allows, then remembers. It slides up from the bottom with Reject all, Accept all
(equally easy) and Settings, which opens a switch per type. Optional types start off; the choice is saved under
`storageKey` with a `version` (raise it to ask again). Not a modal: the page stays usable, it does not steal focus
when it shows by itself, and Esc closes only the settings part.
```js
import { cookieBanner } from '@gecko-ui-kit/overlays'

const cookies = cookieBanner({
  storageKey: 'gecko:consent', version: 1,
  position: 'bottom',          // or 'start' / 'end' for a corner card
  policy: '/privacy',
  onChange: (choices) => { if (choices.analytics) loadAnalytics() },
})
if (cookies.allowed('analytics')) loadAnalytics()
footerLink.onclick = () => cookies.open({ settings: true })
// cookies.choices · cookies.close() · cookies.reset() · cookies.destroy()
```
Options: `categories: [{ id, label, text, required }]` (default necessary / analytics / marketing), `show`
(`'auto'` or `false`), `mount`, `words: { label, title, text, accept, reject, settings, save, always, policy }`.
CSS: `--gk-cookie-w`, `--gk-cookie-gap`.

## Hover card
Rest the pointer on a name and, after a short pause, a card rises with more about it. Moving to the next name glides
the card across. Keyboard focus opens it too, Esc closes it, and you can move into the card to click a link in it.
The trigger gets `aria-describedby`.
```js
import { hoverCard, hoverCardHTML } from '@gecko-ui-kit/overlays'

hoverCard('.person-link', {
  content: async (link) => {                          // HTML, an element, or a promise (a shimmer shows meanwhile)
    const p = await fetch('/api/people/' + link.dataset.id).then((r) => r.json())
    return hoverCardHTML({ title: p.name, sub: p.role, image: p.photo, body: p.about, meta: [['Bookings', p.bookings]] })
  },
})
hoverCard('#bikes', { items: '[data-bike]', content: (row) => bikeCard(row.dataset.bike) })   // rows, now and later
```
Options: `delay` (450 ms), `hideDelay` (220 ms), `align` (`'start'`, `'center'`, `'end'`), `width` (300), `touch`
(false: phones keep the link), `className`, `onOpen(trigger, card)`, `onClose(trigger)`. Handle: `open(trigger)`,
`close()`, `isOpen`, `trigger`, `destroy()`. `hoverCardHTML({ title, sub, image, initials, tone, body, meta, cover })`.
