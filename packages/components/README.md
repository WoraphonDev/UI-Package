# @tandem/components

Small HTML builders + the behaviour that brings them to life.

```js
import '@tandem/components/style.css'
import { btn, seg, sw, tabs, meter, bindAll, animateBits } from '@tandem/components'

el.innerHTML = btn('Save', { variant: 'primary', icon: 'check' }) + seg('view', [['list', 'List'], ['grid', 'Grid']], 'list')
bindAll(el, { seg: (name, value) => console.log(name, value) })   // stretchy thumbs, switches, tabs, hover
animateBits(el)                                                    // meters, rings, steps, count-ups
```

Don't want the builders? Copy the HTML from the playground — the CSS works on plain markup.

## Slider and colour swatch
```js
range({ min: 0, max: 100, step: 1, value: 60 })   // <input type="range" class="range">
swatch('#5b4cf0')                                  // <input type="color" class="swatch">
bindAll(root)                                      // keeps the slider's filled track in step
```


## Data grid
A table people can search, filter, sort, page through and edit in place.
```js
import { grid } from '@tandem/components'

const stock = grid(document.querySelector('#stock'), {
  rows: products,
  columns: [
    { key: 'name', label: 'Product', edit: true, validate: (v) => (v.trim() ? '' : 'Give it a name') },
    { key: 'cat', label: 'Category', type: 'select', options: [['coffee', 'Coffee'], ['tea', 'Tea']], edit: true, filter: true },
    { key: 'stock', label: 'In stock', type: 'number', align: 'right', edit: true },
    { key: 'active', label: 'On sale', type: 'bool', edit: true },
  ],
  search: true, pageSize: 8, select: true, remove: true, add: true,
  onChange: (row, key, value, old) => save(row),
})
stock.rows()          // every row after edits; also .visible(), .selected(), .search(q), .filter(key, v), .sort(key, dir)
```
Keys: Enter or F2 edits, Enter saves and moves down, Tab moves right, Esc cancels, arrows move, typing starts editing.
Load `@tandem/overlays` too and the filter becomes the animated dropdown.

## Booking timeline
Rows of things people book (bikes, rooms, staff) against days. Drag a bar to another day or row, stretch it from
either end; it snaps to whole days, refuses a clash with a shake, and every change can be undone.
```js
import { timeline } from '@tandem/components'

const cal = timeline(document.querySelector('#bikes'), {
  rows: bikes.map((b) => ({ id: b.id, label: b.plate, sub: b.model })),
  items: rentals.map((r) => ({ id: r.id, row: r.bikeId, start: r.startAt, end: r.dueAt, label: r.customer,
    status: r.status,                         // 'booked' | 'out' | 'done' | 'service' ('out' past its end shows late)
    edit: r.status === 'out' ? 'end' : true })),  // a bike already out can only be made longer
  days: 14, locale: 'th-TH', title: 'ปฏิทินรถ',
  onChange: (item, before) => save(item),     // after a drag or arrow-key move
  onOpen: (item) => showDetails(item),        // a tap on a bar
  onAdd: ({ row, start }) => newBooking(row, start),   // a tap on an empty day
})
cal.go(7); cal.today(); cal.undo(); cal.update(id, { status: 'done' })
```
On a phone, hold a bar for a moment to pick it up (a quick swipe still scrolls). Arrow keys move a focused bar,
Shift+arrows change its length, Up/Down change its row.

## Swipe actions
Slide a list row sideways to show buttons behind it. Past half way the row stays open; a long pull runs the
edge button straight away. An action can remove the row, and `ctx.undo()` puts it back.
```js
import { swipeItem, swipeActions } from '@tandem/components'

list.innerHTML = items.map((it) => swipeItem({
  id: it.id,
  body: renderRow(it),                                         // your own row HTML
  start: [{ id: 'done', label: 'Done', icon: 'check', tone: 'good' }],   // pull right
  end: [                                                       // pull left; the first sits at the edge
    { id: 'delete', label: 'Delete', icon: 'trash', tone: 'bad', remove: true },
    { id: 'later', label: 'Later', icon: 'clock' },
  ],
})).join('')

swipeActions(list, {
  onAction: (action, ctx) => {                                 // ctx: { row, id, action, undo }
    if (action === 'delete') toast('Deleted', { undo: () => ctx.undo() })
  },
}).peek()                                                      // a small nudge that hints at the gesture
```
Tones: good · bad · warn · accent · neutral. Button width: `--swp-w` (76px). Up-and-down scrolling still works.
Keyboard: focus a row, ← or → opens it, Escape shuts it.

## Date range picker
A month calendar for one date or a start and an end. A band and a small tag follow the pointer and count the
days (or nights); the band fills in like ink when the end is picked. Taken days are struck out and a range
cannot run across them.
```js
import { dateRange, formatRange } from '@tandem/components'

const dp = dateRange(document.querySelector('#dates'), {
  months: 2,                                  // drops to one when the box is narrow
  min: '2026-12-04',                          // 'YYYY-MM-DD'; earlier days can't be picked
  disabled: ['2026-12-24', { start: '2026-12-30', end: '2027-01-02' }],   // or (date) => isTaken(date)
  count: 'days',                              // or 'nights' (4–7 Dec = 3 nights)
  presets: [{ label: 'Next 7 days', days: 7 }],
  locale: 'th-TH',                            // Thai month names and the Buddhist year
  onChange: (v) => { label.textContent = formatRange(v, { locale: 'th-TH' }) },   // v = { start, end, count }
})
dp.value; dp.set({ start, end }); dp.clear(); dp.go(+1)
```
`mode: 'single'` picks one date. It sits inline: put it in a pop-over or a bottom sheet from `@tandem/overlays`.
Keyboard: arrows move a day or a week, Page Up / Page Down a month, Enter picks.

## Kanban board
Columns of cards you drag between columns or up and down. A picked-up card hangs from where you hold it and
swings as you move; a gap opens where it will land and the other cards slide aside.
```js
import { kanban } from '@tandem/components'

const board = kanban(document.querySelector('#board'), {      // give #board a height
  columns: [{ id: 'todo', title: 'To do' }, { id: 'doing', title: 'In progress', limit: 3 }, { id: 'done', title: 'Done' }],
  cards: tasks.map((t) => ({ id: t.id, column: t.status, title: t.title, text: t.note, tags: [t.area] })),
  render: (card) => '…',                                      // optional: your own card
  canDrop: (card, to) => to !== 'done' || card.column === 'doing',   // optional rules
  onMove: (card, { from, to, index }) => save(card.id, to, index),   // return false to put it back
  onOpen: (card) => openTask(card.id),
})
board.move(id, 'done'); board.add(card, 0); board.cards()
```
On a phone, hold a card to pick it up (a swipe still scrolls; columns snap one at a time). Keyboard: Space picks
up, arrows move, Space drops, Escape cancels. Column width: `--kb-col` (280px).

## Signature pad
Sign with a finger, a pen or the mouse. The line gets thinner when you move fast and thicker when you slow down.
```js
import { signaturePad } from '@tandem/components'

const sig = signaturePad(document.querySelector('#sign'), {
  // color: '#1f3a93',      default: the text colour (readable in dark mode)
  // width: [1.2, 3.6],     thinnest and thickest line in px
  onChange: (isEmpty) => { sendBtn.disabled = isEmpty },
})
sig.toImage({ background: '#fff' })   // trimmed PNG data URL (dark ink unless you pass color)
sig.toSVG()                            // an SVG string
const data = sig.toJSON()              // save the strokes…
sig.fromJSON(data, { animate: true })  // …and show them again, drawn stroke by stroke
sig.undo(); sig.clear(); sig.replay(); sig.isEmpty
```
`readOnly: true, tools: false` shows a saved signature. Shape: `--sig-ratio` (3 / 1); taller is easier on a phone.
Pass `words` to translate the hint, buttons and screen-reader text.

## Photo upload
Drop photos on it, click to choose or paste. Each one shows its upload progress; drag them to reorder (the first is
the cover).
```js
import { photoUpload } from '@tandem/components'

const up = photoUpload(document.querySelector('#photos'), {
  max: 8, maxSize: 10,                       // photos, MB each
  value: listing.photos,                     // [{ url, … }] already uploaded
  upload: (file, { progress, signal }) => sendWithProgress('/api/photos', file, progress, signal),   // → { url, … }
  resize: { max: 2000, quality: 0.85 },      // optional: make big photos smaller first
})
const photos = await up.settled()            // the results in order, once uploads have finished
up.add(files); up.remove(id); up.move(id, 0); up.retry(id); up.open(); up.busy; up.items
```
Without `upload` the files are kept and `up.value` gives the `File`s, ready for `FormData`. Removing a photo that is
still uploading aborts its `signal`. `onReject(file, 'type' | 'size' | 'count')`. Keyboard: arrows move between
photos, Alt + arrows move one, Delete removes it. Sizes: `--pu-size` (112px), `--pu-ratio` (1), `--pu-gap` (10px).

## Multi-select
Pick several people, tags or options. Typing narrows the list; picked ones become chips.
```js
import { multiSelect } from '@tandem/components'

const ms = multiSelect(document.querySelector('#who'), {
  options: team.map((p) => ({ value: p.id, label: p.name, sub: p.role, person: p })),   // or ['A', 'B'] or { color: 'teal' }
  value: ['pw'],
  max: 3,                                   // optional limit
  creatable: (text) => api.createLabel(text),   // optional: offer to create what was typed
  name: 'who',                              // optional: hidden inputs for a plain <form>
  onChange: (values) => save(values),
})
ms.value; ms.add('ab'); ms.remove('pw'); ms.set(['ab']); ms.clear(); ms.setOptions(list)
```
Backspace twice removes the last chip; Left walks along the chips. Pass `words` to translate it. List height:
`--ms-list-h` (280px).

## Time picker
A wheel like a phone's clock, or a grid of time slots.
```js
import { timePicker } from '@tandem/components'

const tp = timePicker(document.querySelector('#time'), {
  look: 'wheel',                         // or 'slots'
  value: '09:30', step: 5,               // minutes (slots: 30)
  min: '08:00', max: '20:00',
  disabled: ['12:00', '12:30'],          // or (time) => true
  hour12: false,                         // shows 9:30 AM; values stay 'HH:MM'
  onChange: (value) => save(value),
})
tp.value; tp.set('13:30'); tp.setDisabled(booked); tp.format()   // '09:30' or '9:30 AM'
```
Pass `words` for the group names (morning, afternoon, evening) and other text. Wheel size: `--tp-item`, `--tp-rows`;
slots: `--tp-slot`.

## Number stepper
A number with − and +; the digits roll like an odometer. Hold a button to count fast; click the number to type.
```js
import { stepper } from '@tandem/components'

const days = stepper(document.querySelector('#days'), {
  value: 3, min: 1, max: 30,
  unit: (n) => (n === 1 ? 'day' : 'days'),   // or a string; prefix: '฿' goes before
  size: 'sm',                                // 'sm' | 'lg'
  onChange: (n) => updateTotal(n),
})
days.value; days.set(7); days.stepBy(1); days.setRange({ max: 14 })
```
`step: 0.5` shows one decimal; `format` replaces the default grouping; `name` adds a hidden input. Sizes:
`--st-h`, `--st-fs`.

## Rating
Stars (or hearts) to pick or show a score.
```js
import { rating } from '@tandem/components'

const stars = rating(document.querySelector('#score'), {
  value: 0, half: true, size: 'lg',
  labels: ['Bad', 'Poor', 'Okay', 'Good', 'Great'],
  name: 'score',                                   // hidden input for plain forms
  onChange: (v) => save(v),
})
rating(avgEl, { readOnly: true, value: 4.3 })      // the fifth star filled by a third
```
`icon: 'heart'`, `showValue: true`, `clearable: false`. Colours and size: `--rt-on`, `--rt-off`, `--rt-size`.

## Carousel
Swipe, drag or step through slides; the current dot stretches and fills with autoplay.
```js
import { carousel } from '@tandem/components'

const slider = carousel(document.querySelector('#photos'), {
  slides: photos.map((url) => `<img src="${url}" alt="">`),   // or leave out: el's children
  perView: { 0: 1, 600: 2 },     // by the carousel's own width
  peek: 40, focus: true,         // show part of the next one; shrink the ones beside
  autoplay: 4000,                // pauses on hover, focus and drag; a pause button is added
  onChange: (i) => console.log(i),
})
slider.go(2); slider.next(); slider.prev(); slider.index
```
`rewind: true` goes from the last slide back to the first; `arrows: false`, `dots: false`.

## Tree view
Nested items that open and close: folders and files, categories, an org chart. The selection highlight
stretches from row to row; checkboxes tick a whole branch; branches can load their children when opened.
```js
import { tree } from '@tandem/components'

const files = tree(document.querySelector('#files'), {
  items: [
    { id: 'src', label: 'src', open: true, children: [
      { id: 'src/main.js', label: 'main.js' },
      { id: 'src/theme.css', label: 'theme.css', icon: 'droplet' },
    ] },
    { id: 'api', label: 'api', children: true },     // loaded with load() when first opened
  ],
  label: 'Files',
  select: 'single',              // 'multiple' | 'none'
  checkable: false,              // true: tri-state checkboxes
  load: async (item) => (await fetch(`/files/${item.id}`)).json(),
  onSelect: (ids) => console.log(ids),
  onActivate: (item) => open(item.id),   // double-click or Enter on a leaf
})
files.filter('main'); files.reveal('src/theme.css'); files.add('src', { id: 'src/new.js', label: 'new.js' })
files.value; files.checkedLeaves; files.expandAll(); files.collapseAll(); files.remove(id); files.rename(id, label)
```
Keyboard follows the ARIA tree pattern: ↑ ↓ Home End, → / ← open, close or step in and out, Enter, Space, `*`, and type to jump.
`--tv-indent` and `--tv-row` set the step per level and the row height.

## Accordion
Headings that open to show more — one at a time or many, chevron or plus, lines or cards.
```js
import { accordion } from '@tandem/components'

const acc = accordion(document.querySelector('#faq'), {
  items: [{ id: 'hours', title: 'Opening hours', body: '<p>Every day, 08:00 – 20:00.</p>', open: true },
          { id: 'park', title: 'Where to park', sub: 'Behind the shop', icon: 'pin', body: '<p>…</p>' }],
  multiple: false,            // opening one closes the others
  look: 'cards',              // 'lines' | 'cards'
  marker: 'plus',             // 'chevron' | 'plus'
})
acc.open('park'); acc.value; acc.filter('park', { open: true })   // FAQ search: hides the rest, marks the words
```
No `items`? The `<details>` inside the element become the accordion. Side padding: `--acc-pad`.

## Notification feed
Newest first, grouped by day, unread dots, All / Unread tabs, "Mark all as read", row buttons and dismiss.
```js
import { notifications } from '@tandem/components'

const nf = notifications(document.querySelector('#inbox'), {
  items: [{ id: 1, time: new Date(), person: { name: 'Pim Wong' }, icon: 'chat',
            title: 'commented on “Roadmap”', body: 'Looks good!',
            actions: [{ id: 'like', label: 'Like', done: 'Liked' }] }],
  height: 420,                                         // the list scrolls past this
  onAction: (item, action) => api.answer(item.id, action),   // a Promise: the button spins until it settles
  onChange: (unread) => setBadge(unread),
})
nf.add(item)          // slides in at the top (or waits behind a "1 new" pill if the reader scrolled down)
nf.readAll(); nf.read(id); nf.remove(id); nf.setFilter('unread'); nf.unread
```
`plain: true` for inside a popover; `group: false` for one list; `words` and `locale` for other languages;
`when(date)` for your own time text. Height: `--nf-h`.

## Code field (one-time code / PIN)
```js
import { otp, bindOtp, otpState } from '@tandem/components'

box.innerHTML = otp({ length: 6, split: true })        // mask: true for a PIN, letters: true for A–Z too
bindOtp(box, async (code, el) => {                     // runs when every box is filled
  otpState(el, (await checkCode(code)) ? 'good' : 'bad') // green wave → tick, or red shake → cleared
})
```
Typing moves on, Backspace goes back, paste and the phone's code suggestion fill every box.
