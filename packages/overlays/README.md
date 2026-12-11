# @gecko-ui-kit/overlays

```js
import '@gecko-ui-kit/overlays/style.css'
import { toast, modal, drawer, menu, popover, confirm, palette, initTips, bindEscape } from '@gecko-ui-kit/overlays'

initTips(); bindEscape()
toast('Saved', { undo: () => restore() })
modal({ title: 'Invite people', body: '…', foot: '…', anchor: button })   // zooms out of the button
// words: { close: 'ปิด' } names the ✕ button (modal and drawer)
drawer({ title: 'Pim Wong', body: '…' })                                  // slides in, bottom sheet on mobile
reader({ title: 'Privacy policy', body: '<div class="gk-prose">…</div>', progress: true })   // a long document
if (await confirm({ title: 'Delete?', danger: true, ok: 'Delete' })) remove()
menu(button, [{ label: 'Actions' }, { icon: 'edit', label: 'Rename', run: rename }, '-', { icon: 'trash', label: 'Delete', danger: true, run: del }])
palette({ search: (q) => [{ label: 'Pages', items: [{ title: 'Home', icon: 'home', run: () => go('#/') }] }] })
```
TypeScript types are included (`index.d.ts`): editors suggest every option, and `tsc` checks them. No `@types` package needed.

**HTML, not text:** `toast(text)`, `popover(html)` and the `title`, `sub`, `body`, `foot` of `modal()`, `drawer()`, `reader()` and `confirm()`
are written as HTML. Put names, messages and other user text through `esc()` or `html` from `@gecko-ui-kit/components`:
`` modal({ title: esc(user.name), body: html`<p>${review.text}</p>` }) ``. Labels of menus, the palette, tips and the other
pieces are text (escaped for you).

## Thai / other languages
One call switches the built-in words of every piece (buttons, hints, screen reader text) and the date and number
format. Dictionaries ship for **Thai** (`th`), **Simplified Chinese** (`zh`) and **Russian** (`ru`), one per package:
```js
import { setLocale, addWords } from '@gecko-ui-kit/motion'
import th from '@gecko-ui-kit/components/locales/th.js'          // or zh.js, ru.js
import thOverlays from '@gecko-ui-kit/overlays/locales/th.js'
import thShell from '@gecko-ui-kit/shell/locales/th.js'

setLocale('th', th, thOverlays, thShell)   // once, before you build anything; also sets <html lang="th">
addWords({ confirm: { ok: 'ตกลง' } })      // change a few words your own way
```
- Load only the dictionaries of the packages you use. Keys are piece names (`modal`, `drawer`, `confirm`, `toast`, `palette`, `filterBar`, `tour`…),
  inside them the same keys as the piece's `words` option, which still wins over the dictionary.
- Dates and numbers follow too: `th` → `th-TH` (Buddhist year), `zh` → `zh-CN`, `ru` → `ru-RU`, unless you pass `locale`.
- Another language: write the same shape (copy `th.js`) and call `setLocale('de', de)`. `setLocale()` goes back to English.
- Pieces already on screen keep their words: build them again after a switch (`onLocale(fn)` tells you when).
- On a server, call it once at start; every request shares the dictionary.

## Reader
For a long document to read in place: a privacy policy, terms of use, a shop's rules. Wider than a modal (800px), with
reading room: the head (title, sub, ✕) stays at the top and gets a thin line once the text has scrolled, the text
scrolls inside with room under its last line, and an optional `footer` stays at the bottom over a line.

```js
import { reader } from '@gecko-ui-kit/overlays'
import '@gecko-ui-kit/tokens/prose.css'   // article spacing for the text (optional)

link.addEventListener('click', (e) => {
  e.preventDefault()
  reader({
    title: 'Privacy policy',
    sub: 'Updated 1 December 2026',
    body: `<div class="gk-prose">
      <ol><li><a href="#collect">What we collect</a></li><li><a href="#rights">Your rights</a></li></ol>
      <h3 id="collect">What we collect</h3><p>…</p>
      <h3 id="rights">Your rights</h3><p>…</p></div>`,
    footer: '<a href="/privacy">Open as a full page</a><button type="button" class="gk-btn" data-close>Close</button>',
    progress: true,          // a thin bar under the head that fills as you read
    anchor: link,            // grows out of the link; focus goes back to it on close
    onMount: (body, close) => {},   // body: the part that scrolls
  })                         // → { close(), el }
})
```
- Links to `#id` inside the text (a table of contents) scroll the text, not the page, and leave the address alone,
  so a hash router does not take them for a page. The heading lands a little under the head.
- It opens with focus on its title, so a screen reader starts at the top and the first link is not lit up.
  Tab stays inside; Esc, the backdrop or any `data-close` closes it.
- The footer's last child sits on the end side: a link first and a button last fall on either side.
- On phones it is a sheet that slides up, the full width and at most 92% of the screen high.
- `modal()` is unchanged; use it for forms and short messages with buttons.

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
The real `<select>` stays (hidden) and keeps the value, so `change` listeners and forms keep working. The button follows
it on its own: setting `select.value` or `select.selectedIndex` from code, a form reset, and new or removed options
show at once (call `dd.sync()` only after `option.selected = …`).
A dropdown inside a pop-over opens on top of it and leaves it open (any pop-over or menu opened from inside another
one does the same); closing the outer one closes both.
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

## Share button
On a phone it opens the phone’s own share sheet; elsewhere a small panel pops out of the button with round buttons
for LINE, Facebook, X and email (they pop in one after another) and the link with “Copy link”, whose icon turns into
a tick while the word rolls to “Copied”. The marks are simple original glyphs, not brand logos.
```js
import { shareBtn, shareButton } from '@gecko-ui-kit/overlays'

box.innerHTML = shareBtn({ variant: 'primary' })           // or iconOnly: true; bindAll(box) wires it too
const sh = shareButton(box.querySelector('[data-share]'), {
  url: listing.url, title: listing.name, text: 'Found this one',
  targets: ['line', 'facebook', 'x', 'email', 'copy'],      // pick and order; or add { id, label, href: (d) => …, icon }
  onShare: (target) => track('share', target),              // … | 'copy' | 'native'
})
sh.open(); sh.close(); sh.update({ url }); sh.destroy()
```
Options: `native` (`'mobile'`: the system sheet on touch screens that have it; `true`: wherever the browser has it;
`false`: always the panel), `align` (`start`, `center`, `end`), `reset` (1600 ms before “Copied” rolls back),
`words: { share, title, line, facebook, x, email, copy, copied, failed, announce }`, `onOpen(panel)`, `onClose()`.
`SHARE_TARGETS` (the link builders) and `SHARE_GLYPHS` are exported to reuse.

## Filter bar
Filters for search results. Each button opens a small panel under it (a tick list, a two-thumb price range, a place
search, a calendar) and then says its value (“Price · ฿200–800”) in the accent colour. Chosen values show as chips
that shrink away when removed, and the result count rolls digit by digit a moment after the filters stop changing.
On a phone (`config.mobile`, 760px) it becomes one “Filters (3)” button that opens one bottom sheet with everything
stacked and the “Show 128 results” button at the bottom.
```js
import { filterBar } from '@gecko-ui-kit/overlays'

const fb = filterBar(document.querySelector('#filters'), {
  filters: [
    { id: 'type', type: 'options', label: 'Category', options: [{ value: 'bike', label: 'Motorbikes', count: 84 }] },
    { id: 'price', type: 'range', label: 'Price', min: 0, max: 2000, step: 50, format: (n) => '฿' + n },
    { id: 'city', type: 'search', label: 'Location', options: ['Chiang Mai', 'Phuket'] },
    { id: 'when', type: 'dates', label: 'Dates', min: today },
    { id: 'deliver', type: 'toggle', label: 'Free delivery' },
  ],
  count: (filters) => fetch('/api/count?' + toQuery(filters)).then((r) => r.json()),
  onChange: (filters) => loadResults(filters),             // { type: ['bike'], price: [200, 800], … }
  onApply: (filters) => scrollToResults(),                 // the “Show … results” button
})
fb.set({ city: 'Chiang Mai' }); fb.clear(); fb.open('price'); fb.value; fb.count; fb.destroy()
```
Filter types: `options` (`options`, `multi`: false = pick one), `range` (`min`, `max`, `step`, `format`,
`histogram`, `inputs`), `search` (`options` with `sub`, `placeholder`), `dates` (`min`, `max`, `minDays`, `maxDays`,
`locale`), `toggle` (`hint`); `picker: { … }` passes extra options to the range slider or the calendar. Options:
`inline` (4 buttons, the rest under “More”), `delay` (300 ms before `count`), `chips` (true), `locale`, `words`.
`set` does not call `onChange`; `clear` does. CSS: `--gk-fbar-on`.

## Report dialog
A calm two-step modal to report a listing. Step 1: reason cards (the picked one lights up, its tick draws). Step 2: a
description with a counter (needed for “Something else”, with a minimum length), optional screenshots and email. The
panels slide and the height glides between steps; errors are written by the field and shake; Send waits for your
`onSubmit`, then a thank-you draws its tick and the dialog closes. A bottom sheet on phones.
```js
import { reportDialog, reportButton } from '@gecko-ui-kit/overlays'

reportButton(document.querySelector('#report'), {                 // a “Report listing” link that opens it
  subject: listing.title, allowFiles: true, once: true,
  onSubmit: (data) => api.report(listing.id, data),               // { reason, details, files?, email? }
})
const result = await reportDialog({ reasons: [{ id: 'noshow', label: 'Didn’t show up' }, { id: 'other', label: 'Other' }] })
// → the data, or null when closed without sending
```
Options: `reasons` (default scam, photos, price, prohibited, spam, other), `reason`, `details`, `requireDetails`
(`['other']`; `true` = all), `minLength` (20), `maxLength` (500), `allowFiles`, `maxFiles` (3), `accept`, `maxSize`
(5 MB), `askEmail`, `email`, `autoClose` (2600 ms; 0 = stays), `anchor`, `words`. Reject `onSubmit` with a string to
show your own message. `reportButton` adds `look` (`'link'` | `'button'`), `once`, `onResult(result)`; handle:
`open()`, `reported`, `destroy()`.

## Split button
A main action joined to a small ▾ that opens a menu of related actions (“Save” ▾ → “Save as draft”, “Save and send”).
The two halves are real buttons in one group; the ▾ turns over while the menu is open. With `remember` the main half
takes the label of the last action picked (its words roll over), the original action moves to the top of the menu and
the current one gets a tick. ↓ / Enter / Space open the menu (↑ on its last item), ↑ ↓ Home End move, Esc or Tab close
it and the focus returns to the ▾.
```js
import { splitBtn, splitButton } from '@gecko-ui-kit/overlays'

box.innerHTML = splitBtn({ label: 'Save', variant: 'primary' })
const s = splitButton(box.querySelector('.gk-splitbtn'), {
  items: [{ id: 'draft', label: 'Save as draft', icon: 'edit' }, { id: 'send', label: 'Save and send', icon: 'send' }, '-', { id: 'delete', label: 'Delete', icon: 'trash', danger: true }],
  onClick: (action) => save(),           // the main half; action = { id, label, icon } it does now
  onSelect: (item) => run(item.id),      // a menu action
})
// s.value · s.set(id) · s.open() · s.close() · s.isOpen · s.update(opts) · s.destroy()
```
Options: `label`, `id` ('main'), `icon`, `items` (`{ id, label, icon, danger, kbd }`, `'-'` a line, `{ label, section: true }`
a heading), `variant` (`''`, `'primary'`, `'dark'`, `'ghost'`), `size`, `block`, `remember` (false), `value` (the
remembered action's id), `align` (`'end'` | `'start'`), `words: { more, group }`, `onChange(id, item)` (with remember),
`onOpen(menuEl)`, `onClose()`. `splitButton()` on an empty element builds the button.

## Background task
A card in the corner for a job that keeps running while people go on working (an export, a big upload, a sync): a bar
(a percent, or a sliding stripe when you cannot tell), a line under it (“12 of 40 pages · About 1 min left”, the time
left worked out from the speed so far) and Cancel. Minimise shrinks the card's surface into a pill with a ring and a
short label; click the pill to grow it back. Several tasks stack, newest nearest the corner; past `maxCards` open cards
the oldest running ones become pills. When done the icon becomes a tick that draws itself, an action can appear (“Open
file”), and the card hides itself after `autoHide` (not while hovered or focused). When it fails it turns red and offers
Retry.
```js
import { bgTask } from '@gecko-ui-kit/overlays'

bgTask({
  title: 'Exporting rentals report…',
  action: 'Open file', onAction: () => window.open(report.url),
  run: async (task) => {                       // resolves → done(), throws → fail(message); task.signal aborts on Cancel
    for (let page = 1; page <= 40; page++) {
      await report.renderPage(page, task.signal)
      task.progress(page / 40, `${page} of 40 pages`)
    }
  },
})
```
Options: `sub`, `progress` (0…1 or `null`), `icon` ('download'), `place` (`'end'` bottom right, `'start'` bottom left),
`minimized`, `maxCards` (3; 2 on narrow screens; 0 = no limit), `short` (the pill's label without a percent), `eta`
(true), `cancel` (true), `action`, `doneTitle`, `doneSub`, `autoHide` (6000 ms; 0 = stays), `run(task)`, `words` (every
text; see the file), `onCancel`, `onAction`, `onRetry`, `onDone`, `onFail(message)`, `onClose`. Handle: `progress(n,
sub)`, `done({ title, sub, action, onAction, autoHide })`, `fail(message)`, `minimize()`, `expand()`, `close()`,
`destroy()`, `status` (`running` · `done` · `error` · `closed`), `value`, `minimized`, `signal`, `el`.
It keeps clear of the phone's home bar (`--gk-safe-*`); give it more room above a bottom tab bar with
`--gk-bgt-bottom: 72px`, and change the card width with `--gk-bgt-w`. Screen readers hear when a task starts, every
quarter of the way (at most every 8 s), and when it is done or fails.
