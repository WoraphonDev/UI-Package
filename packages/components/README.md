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

## Code field (one-time code / PIN)
```js
import { otp, bindOtp, otpState } from '@tandem/components'

box.innerHTML = otp({ length: 6, split: true })        // mask: true for a PIN, letters: true for A–Z too
bindOtp(box, async (code, el) => {                     // runs when every box is filled
  otpState(el, (await checkCode(code)) ? 'good' : 'bad') // green wave → tick, or red shake → cleared
})
```
Typing moves on, Backspace goes back, paste and the phone's code suggestion fill every box.
