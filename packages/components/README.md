# @gecko-ui-kit/components

Small HTML builders + the behaviour that brings them to life.

```js
import '@gecko-ui-kit/components/style.css'
import { btn, seg, sw, tabs, meter, bindAll, animateBits } from '@gecko-ui-kit/components'

el.innerHTML = btn('Save', { variant: 'primary', icon: 'check' }) + seg('view', [['list', 'List'], ['grid', 'Grid', null, 3]], 'list')   // 4th item = a count after the label
bindAll(el, { seg: (name, value) => console.log(name, value) })   // stretchy thumbs, switches, tabs, hover
animateBits(el)                                                    // meters, rings, steps, count-ups
```

Don't want the builders? Copy the HTML from the playground — the CSS works on plain markup.

TypeScript types are included (`index.d.ts`): editors suggest every option, and `tsc` checks them. No `@types` package needed.

## Ship only what a page uses
JS: import pieces by name. Bundlers (Vite, Astro, Next.js, Nuxt) then leave out every piece you don't use: one
`card` is about 4 kB gzipped, not the whole package. `bindAll(root)` wires every kind of control, so it brings the
button binders (like, copy, follow, quantity…) along with it, about 26 kB.

CSS: `style.css` is every piece at once (about 71 kB gzipped). For a lighter page, load `css/core.css` (buttons,
inputs, tabs, cards, chips, table, segmented, switch, checkbox, meters, empty state), then one file per piece you
use. Each file is named like the piece's file in `src/` (`carousel()` → `css/carousel.css`, `listingGrid()` →
`css/listinggrid.css`). The first line of each file says what else it needs. Load those first, in the order given:
```js
import '@gecko-ui-kit/tokens/style.css'
import '@gecko-ui-kit/components/css/core.css'
// listinggrid.css: "needs core, like, shimmer, listing, adslot"
import '@gecko-ui-kit/components/css/like.css'
import '@gecko-ui-kit/components/css/shimmer.css'
import '@gecko-ui-kit/components/css/listing.css'
import '@gecko-ui-kit/components/css/adslot.css'
import '@gecko-ui-kit/components/css/listinggrid.css'
```
Pieces that need more than core: listingGrid (like, shimmer, listing, adslot), boostPicker (like, listing),
listingCard and sellerBadge (like), adSlot (shimmer), authForm (password), chat (typing), subscribeForm and adStats (spinner),
bookBar, bookingRequest, offerBox, savedSearch and slotBid (busybtn).

## Pages drawn on a server (Astro, SSR, a CMS): `island()` + `hydrate()`
The server writes the HTML, the browser only adds life to the pieces that need JavaScript, and fetches each
piece's code only when the page has that piece. Import it from `@gecko-ui-kit/components/hydrate`: that first file
is about 3 kB gzipped and brings no GSAP. GSAP (the animation library) arrives with the first piece that moves.
```astro
---
// Astro: src/pages/rent/[id].astro (runs on the server: island() needs no browser)
import { island, seg } from '@gecko-ui-kit/components'
const photos = bike.photos.map((p) => `<img src="${p}" alt="">`).join('')
---
<Fragment set:html={seg('view', [['day', 'Day'], ['week', 'Week']], 'day')} />
<Fragment set:html={island('carousel', { rewind: true }, { html: photos })} />
<Fragment set:html={island('dateRange', { months: 2 }, { when: 'visible', id: 'dates' })} />
<script>
  import { hydrate } from '@gecko-ui-kit/components/hydrate'
  const page = hydrate(document, { with: { dates: { onChange: (v) => console.log(v) } } })
</script>
```
Or by hand: `<div data-gk="carousel" data-gk-opts='{"rewind":true}' data-gk-when="idle">…</div>`.
- `data-gk-when`: `load` (default) · `idle` · `visible` (when it scrolls near) · `media:(max-width: 760px)`. The same idea as Astro's `client:*`.
- Options are JSON, so no functions: give the element `data-gk-id="dates"` and pass them in `with: { dates: { … } }`.
- Content already inside stays (a carousel's slides, an accordion's sections), so search engines see it.
- Your own pieces, or ones from overlays / motion: `hydrate(document, { pieces: { filterBar, marquee } })`.
- Plain controls (seg, switch, tabs, meters…) are wired too (`bindAll` + `animateBits`); turn off with `bind: false`,
  or wire them in the browser's first quiet moment with `bind: 'idle'` (a page that shows no control at once then
  fetches GSAP later).
- Returns `{ ready, get(el | id), destroy() }`. Running it again skips pieces already built. `HYDRATE_NAMES` lists every name.
- React / Vue apps don't need this: Next.js and Nuxt hydrate their own components.

## Thai / other languages
One call switches the built-in words of every piece (buttons, hints, screen reader text) and the date and number
format. Dictionaries ship for **Thai** (`th`), **Simplified Chinese** (`zh`) and **Russian** (`ru`), one per package:
```js
import { setLocale, addWords } from '@gecko-ui-kit/motion'
import th from '@gecko-ui-kit/components/locales/th.js'          // or zh.js, ru.js
import thOverlays from '@gecko-ui-kit/overlays/locales/th.js'
import thShell from '@gecko-ui-kit/shell/locales/th.js'

setLocale('th', th, thOverlays, thShell)   // once, before you build anything; also sets <html lang="th">
addWords({ carousel: { next: 'ต่อไป' } })   // change a few words your own way
```
- Load only the dictionaries of the packages you use. Keys are piece names (`carousel`, `dateRange`, `modal`, `shell`…),
  inside them the same keys as the piece's `words` option, which still wins over the dictionary.
- Dates and numbers follow too: `th` → `th-TH` (Buddhist year), `zh` → `zh-CN`, `ru` → `ru-RU`, unless you pass `locale`.
- Another language: write the same shape (copy `th.js`) and call `setLocale('de', de)`. `setLocale()` goes back to English.
- Pieces already on screen keep their words: build them again after a switch (`onLocale(fn)` tells you when).
- On a server, call it once at start; every request shares the dictionary.

## Images: `img()` and an image loader
Photos are most of a marketplace page. `img()` writes an `<img>` that keeps its space (width + height, so the page
does not jump), waits until it is near the screen, and, with an image loader, offers the browser a list of sizes so a
phone downloads a 480 px file instead of the 2000 px original.
```js
import { img, imgPreload, setImageLoader, loaders } from '@gecko-ui-kit/components'

// once, when the app starts: every photo of the kit goes through your image service
setImageLoader(loaders.cloudflare())                 // or loaders.imgix({ domain }), loaders.query({ … }), or ({ src, width, quality }) => url

box.innerHTML = img({
  src: '/photos/cb500x.jpg', alt: 'Honda CB500X',
  width: 800, height: 600,                           // the file's size: keeps the shape before it loads
  sizes: '(max-width: 640px) 100vw, 400px',          // how wide it shows; the browser picks the file
  priority: true,                                    // the page's main photo: load at once (leave out for the rest)
  placeholder: '#eceff3',                            // or a tiny blurred copy as a data: URL
})
head.insertAdjacentHTML('beforeend', imgPreload({ src: '/photos/cb500x.jpg', width: 800 }))   // main photo, in <head>
```
- Listing cards and the feed, seller badges, booking requests, ad slots, the compare tray, hover cards and the lightbox
  use the same loader. Without one, every image stays exactly as before.
- `listingCard({ priority: true, sizes })`, `listingGrid({ priority: 2 })` (the first 2 cards), photos as
  `{ src, alt, width, height }`.
- `imgSrc(src, { widths, sizes })` gives `src srcset sizes` for your own `<img>`; `imgSet()` the plain values for JS.
- Runs on a server too (no `window`).

## Emails: `email()`
A whole email (booking confirmed, reminder, receipt) as one HTML string that looks right in Gmail, Outlook, Apple Mail and
phone mail apps: tables and inline styles, a 600 px column, a button Outlook can draw. Every text is escaped. Run it on
your server where you send the mail, and send both parts.
```js
import { email } from '@gecko-ui-kit/components'

const { html, text } = email({
  brand: { name: 'Example Rentals', logo: 'https://example.com/logo.png', href: 'https://example.com' },
  preheader: 'Your bike is booked for 12–15 Dec',      // the grey line after the subject
  title: 'Booking confirmed',
  intro: `Hi ${guest.name}, your booking is confirmed.`,
  blocks: [
    { image: { src: 'https://example.com/photos/cb500x.jpg', alt: 'Honda CB500X', width: 1200, height: 630 } },
    { rows: [['Pick up', 'Fri 12 Dec, 10:00'], ['Return', 'Mon 15 Dec, 10:00']] },
    { total: ['Total paid', '฿1,950'] },
    { button: { label: 'View booking', href: 'https://example.com/b/123' } },
    { note: 'Bring your driving licence.' },
  ],
  footer: 'Example Rentals · 12 Nimman Rd, Chiang Mai',
  lang: 'th',
  theme: { accent: '#0f9f6e' },                        // plain colours: mail apps cannot read CSS variables
})
await mailer.send({ to, subject: 'Booking confirmed', html, text })
```
Other blocks: `'a paragraph'`, `{ heading }`, `{ divider: true }`, `{ html, text }` (your own markup, not escaped).
Pictures and links must be full `https://` addresses; `javascript:` links are dropped.

## Numbers & dates: `format`
One set of formatters for the whole app. They follow `setLocale()`, so your own text matches the kit's pieces;
before `setLocale()` they use English (the same on a server and in the browser). Thai writes Buddhist years (พ.ศ.).
```js
import { format } from '@gecko-ui-kit/components'

format.money(1290)                              // "฿1,290.00" in Thai · "1,290" in English (give a currency)
format.money(1290, { currency: 'THB', decimals: 0 })
format.number(1234567, { compact: true })       // "1.2M"
format.percent(0.256)                           // "26%"
format.date('2026-12-09')                       // "9 ธ.ค. 2569" · "Dec 9, 2026"
format.date('2026-12-09', { calendar: 'gregory', style: 'long' })   // Thai with 2026
format.date(order.at, { time: true })           // date and time
format.time(order.at)                           // "14:30"
format.range('2026-12-09', '2026-12-12')        // "9–12 ธ.ค. 2569"
format.relative(msg.at)                         // "3 วันที่ผ่านมา" · "3 days ago" · "in 2 hours"
format.duration(150 * 60e3)                     // "2 hours, 30 minutes"
format.bytes(1536)                              // "1.5 kB" · "1,5 кБ"
format.list(['Helmet', 'Rain coat', 'Lock'])    // "Helmet, Rain coat, and Lock"
```
- Every function takes `{ locale }` to change the language for one call.
- `'YYYY-MM-DD'` is a day: it never moves a day because of the time zone. Times use the browser's zone, or `{ timeZone }`.
- Intl objects are made once per language and options, so long lists stay fast.

## Safe HTML: `html` and `raw()`
Names, messages and reviews come from users. Put them into HTML through `html`, which escapes every value:
```js
import { html, raw, esc } from '@gecko-ui-kit/components'
import { icon } from '@gecko-ui-kit/icons'

el.innerHTML = html`<p><b>${user.name}</b> ${raw(icon('star'))}</p>`
card({ title: html`Bookings for ${user.name}`, body: html`<ul>${items.map((t) => html`<li>${t}</li>`)}</ul>` })
modal({ title: esc(user.name), body: html`<p>${review.text}</p>` })
```
- `${value}` is escaped; `raw(markup)` and nested `html` go in as they are. Arrays join; `null`, `undefined` and `false` write nothing.
- Never put user text in `raw()`.
- **Text options** are escaped by the kit: labels, names, titles and texts of the pieces you build on an element
  (`listingCard`, `chat`, `notifications`, `reviewSummary`, `kanban`, `tracker`…), and `tag()`, `cell()`, `tabs()`,
  `chips()`, `seg()`, `select()`, `input()`, `steps()`. Their `html` / `titleHtml` options take your own HTML.
- **HTML options** are written as they are: `btn(label)`, `card({ title, sub, right, body })`, `chead()`, `kpi()`,
  `empty()`, `field()`, the `body` of `swipeItem()`, an `attrs` string; in overlays, `toast(text)`, `popover(html)`
  and the `title`, `sub`, `body`, `foot` of `modal()`, `drawer()` and `confirm()`; in the shell, a page head's `sub`,
  `eyebrow` and `actions`. Pass user text to them through `esc()` or `html`.
- **Strict mode for the overlays:** `strictHtml()` once at start, and a plain string given to `toast()`, `popover()`, a
  tour step's `html`, a hover card's content, or the `title`, `sub`, `body`, `foot`, `head` of `modal()`, `drawer()` and
  `confirm()` shows as text. It can never turn into markup, even if you forget `esc()`. Markup goes in only through
  `html` or `raw()`:
  ```js
  import { strictHtml, html, raw } from '@gecko-ui-kit/components'
  strictHtml()
  toast(review.author)                                   // text, whatever the user typed
  modal({ title: user.name, body: html`<p>${review.text}</p>${raw(meter(0.6))}` })
  ```
  Gecko's own overlays (menus, dropdowns, confirm buttons, the filter bar, report and share dialogs) keep working.
  The builders (`card()`, `btn()`…) still return plain strings, so wrap them in `raw()` before handing them to an
  overlay in strict mode. React and Vue already pass text as text.

## Forms: `form()` (check and send)
Wire a `<form>` you wrote in plain HTML (booking, new listing, ID check). It checks every field, puts each message
under its field, makes the button busy and sends only once however often people press it. Without JS the same form
still works: the browser checks it and posts it to `action`.
```js
import { form, checkValues } from '@gecko-ui-kit/components'
import { z } from 'zod'                                   // or Valibot, ArkType… (anything with Standard Schema)

const Booking = z.object({ name: z.string().min(2), email: z.string().email(), days: z.number().max(30) })

form('#book', {
  schema: Booking,                                        // after the HTML attributes (required, type="email", min…)
  checks: { confirm: (v, all) => v !== all.email && 'Emails do not match' },
  submit: async (values, { signal }) => api.book(values), // or 'fetch': posts to the form's action
  onSuccess: (booking) => location.assign(`/booked/${booking.id}`),
  csrf: { name: '_csrf', value: token },                  // hidden field + X-CSRF-Token header
})
```
- `submit` returns anything for success, `{ errors: { email: 'Taken' }, message }` to show the server's errors, or
  throws (`error.field = 'email'` marks a field). Without `submit`, the browser posts the form once it checks out.
- Values: one key per `name`; a lone checkbox is true/false, number inputs are numbers, several fields with one name
  are a list. `parse(formData)` builds them yourself.
- On the server, `checkValues(values, { schema, checks })` runs the same checks → `{ ok, value, errors }`; answer
  `{ errors }` and `form()` puts them under the fields.
- `validateOn: 'blur'` (default: after leaving a field you changed), `'input'` or `'submit'`. Messages in
  Thai / Chinese / Russian come with `setLocale()`; `words` changes any of them.
- Handle: `values()`, `validate()`, `setErrors(map, message)`, `clear()`, `submit()`, `set(options)`, `busy`, `destroy()`.

## SEO: meta tags and JSON-LD
The `<head>` tags that search engines and chat apps (LINE, Facebook, WhatsApp, X) read, and structured data so a
search result can show a price and stars. Write them on the server when you can:
```astro
---
// Astro: src/pages/rent/[id].astro
import { metaTags, schema } from '@gecko-ui-kit/components'
const item = await getItem(Astro.params.id)
const head = metaTags({
  title: item.title, siteName: 'My Shop',            // <title>Honda CB500X · My Shop</title>
  description: item.summary,
  image: { src: item.photos[0], width: 1200, height: 630, alt: item.title },
  canonical: new URL(Astro.url.pathname, 'https://example.com').href,
  alternates: { th: 'https://example.com/th/rent/7', en: 'https://example.com/rent/7' },
  jsonld: [
    schema.product({ ...item, currency: 'THB' }),     // listingCard() options work: title, photos, price, unit, rating, reviews, href
    schema.breadcrumbs([['Home', 'https://example.com/'], ['Bikes', 'https://example.com/rent'], [item.title]]),
  ],
})
---
<head><Fragment set:html={head} /></head>
```
- In the browser (a page that changes without loading): `setMeta(meta)` updates the same tags. It changes only its
  own tags and puts back the app's when a later page leaves them out. `@gecko-ui-kit/shell` calls it for you (`meta`).
- `noindex: true` keeps a page out of search results (sign-in, checkout, drafts).
- `schema.product`, `breadcrumbs`, `review`, `faq`, `organization`, `website` give plain objects; empty fields are left
  out, `offers` only with a price, `aggregateRating` only with a rating and a review count (search engines reject
  made-up stars). `jsonLd(data)` writes one `<script>`; it is safe for text typed by users.
- `og:locale` follows `setLocale()`. React: `<JsonLd data={…} />` and `toNextMetadata(meta)`; Vue: `<JsonLd>` and
  `toNuxtHead(meta)`.

## Names that are the same everywhere
Every piece is made the same way: `const x = piece(el, options)` returns a handle, or `null` when `el` is not found.
- `x.el`: the piece's own element. (Some older pieces also call it `x.root`; both work.)
- `x.destroy()`: stops its listeners, timers and motions and empties `el`.
- `x.value` and `x.set(value)`: read or change the value without calling `onChange` (unless the piece says otherwise).
- `x.setItems(list)`: replace the whole list in pieces that show one. The older names still work: `setRows` (grid),
  `setCards` (kanban), `setOptions` (combobox, multi-select), `setPeople` (mention), `setEvents` (calendar),
  `setActions` (speed dial).
- `x.update(options)`: new options in place, on the pieces that offer it.
- Text: every piece takes `words` to change its built-in English, for example `words: { done: 'เสร็จแล้ว' }`;
  for the whole kit at once, see *Thai / other languages* above.
- Building a piece again on the same `el` destroys the old one first, so nothing runs twice. If you already put
  new content in `el`, it is kept. Accordion, carousel and before/after read the content you put in `el`, so they
  leave this to you: call the old handle's `destroy()` before you fill `el` again.

## Slider and colour swatch
```js
range({ min: 0, max: 100, step: 1, value: 60 })   // <input type="range" class="gk-range">
swatch('#5b4cf0')                                  // <input type="color" class="gk-swatch">
bindAll(root)                                      // keeps the slider's filled track in step
```


## Data grid
A table people can search, filter, sort, page through and edit in place.
```js
import { grid } from '@gecko-ui-kit/components'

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
stock.rows()          // every row after edits; also .visible(), .selected(), .gk-search(q), .filter(key, v), .sort(key, dir)
```
Keys: Enter or F2 edits, Enter saves and moves down, Tab moves right, Esc cancels, arrows move, typing starts editing.
Load `@gecko-ui-kit/overlays` too and the filter becomes the animated dropdown.

## Booking timeline
Rows of things people book (bikes, rooms, staff) against days. Drag a bar to another day or row, stretch it from
either end; it snaps to whole days, refuses a clash with a shake, and every change can be undone.
```js
import { timeline } from '@gecko-ui-kit/components'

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
import { swipeItem, swipeActions } from '@gecko-ui-kit/components'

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
Tones: good · bad · warn · accent · neutral. Button width: `--gk-swp-w` (76px). Up-and-down scrolling still works.
Keyboard: focus a row, ← or → opens it, Escape shuts it.

## Date range picker
A month calendar for one date or a start and an end. A band and a small tag follow the pointer and count the
days (or nights); the band fills in like ink when the end is picked. Taken days are struck out and a range
cannot run across them.
```js
import { dateRange, formatRange } from '@gecko-ui-kit/components'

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
`mode: 'single'` picks one date. It sits inline: put it in a pop-over or a bottom sheet from `@gecko-ui-kit/overlays`.
Keyboard: arrows move a day or a week, Page Up / Page Down a month, Enter picks.

## Kanban board
Columns of cards you drag between columns or up and down. A picked-up card hangs from where you hold it and
swings as you move; a gap opens where it will land and the other cards slide aside.
```js
import { kanban } from '@gecko-ui-kit/components'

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
up, arrows move, Space drops, Escape cancels. Column width: `--gk-kb-col` (280px).

## Signature pad
Sign with a finger, a pen or the mouse. The line gets thinner when you move fast and thicker when you slow down.
```js
import { signaturePad } from '@gecko-ui-kit/components'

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
`readOnly: true, tools: false` shows a saved signature. Shape: `--gk-sig-ratio` (3 / 1); taller is easier on a phone.
Pass `words` to translate the hint, buttons and screen-reader text.

## Photo upload
Drop photos on it, click to choose or paste. Each one shows its upload progress; drag them to reorder (the first is
the cover).
```js
import { photoUpload } from '@gecko-ui-kit/components'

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
photos, Alt + arrows move one, Delete removes it. Sizes: `--gk-pu-size` (112px), `--gk-pu-ratio` (1), `--gk-pu-gap` (10px).

## Multi-select
Pick several people, tags or options. Typing narrows the list; picked ones become chips.
```js
import { multiSelect } from '@gecko-ui-kit/components'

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
`--gk-ms-list-h` (280px).

## Time picker
A wheel like a phone's clock, or a grid of time slots.
```js
import { timePicker } from '@gecko-ui-kit/components'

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
Pass `words` for the group names (morning, afternoon, evening) and other text. Wheel size: `--gk-tp-item`, `--gk-tp-rows`;
slots: `--gk-tp-slot`.

## Number stepper
A number with − and +; the digits roll like an odometer. Hold a button to count fast; click the number to type.
```js
import { stepper } from '@gecko-ui-kit/components'

const days = stepper(document.querySelector('#days'), {
  value: 3, min: 1, max: 30,
  unit: (n) => (n === 1 ? 'day' : 'days'),   // or a string; prefix: '฿' goes before
  size: 'sm',                                // 'sm' | 'lg'
  onChange: (n) => updateTotal(n),
})
days.value; days.set(7); days.stepBy(1); days.setRange({ max: 14 })
```
`step: 0.5` shows one decimal; `format` replaces the default grouping; `name` adds a hidden input. Sizes:
`--gk-st-h`, `--gk-st-fs`.

## Rating
Stars (or hearts) to pick or show a score.
```js
import { rating } from '@gecko-ui-kit/components'

const stars = rating(document.querySelector('#score'), {
  value: 0, half: true, size: 'lg',
  labels: ['Bad', 'Poor', 'Okay', 'Good', 'Great'],
  name: 'score',                                   // hidden input for plain forms
  onChange: (v) => save(v),
})
rating(avgEl, { readOnly: true, value: 4.3 })      // the fifth star filled by a third
```
`icon: 'heart'`, `showValue: true`, `clearable: false`. Colours and size: `--gk-rt-on`, `--gk-rt-off`, `--gk-rt-size`.

## Carousel
Swipe, drag or step through slides; the current dot stretches and fills with autoplay.
```js
import { carousel } from '@gecko-ui-kit/components'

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
import { tree } from '@gecko-ui-kit/components'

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
`--gk-tv-indent` and `--gk-tv-row` set the step per level and the row height.

## Accordion
Headings that open to show more — one at a time or many, chevron or plus, lines or cards.
```js
import { accordion } from '@gecko-ui-kit/components'

const acc = accordion(document.querySelector('#faq'), {
  items: [{ id: 'hours', title: 'Opening hours', body: '<p>Every day, 08:00 – 20:00.</p>', open: true },
          { id: 'park', title: 'Where to park', sub: 'Behind the shop', icon: 'pin', body: '<p>…</p>' }],
  multiple: false,            // opening one closes the others
  look: 'cards',              // 'lines' | 'cards'
  marker: 'plus',             // 'chevron' | 'plus'
})
acc.open('park'); acc.value; acc.filter('park', { open: true })   // FAQ search: hides the rest, marks the words
```
No `items`? The `<details>` inside the element become the accordion. Side padding: `--gk-acc-pad`.

## Notification feed
Newest first, grouped by day, unread dots, All / Unread tabs, "Mark all as read", row buttons and dismiss.
```js
import { notifications } from '@gecko-ui-kit/components'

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
`when(date)` for your own time text. Height: `--gk-nf-h`.

## Code field (one-time code / PIN)
```js
import { otp, bindOtp, otpState } from '@gecko-ui-kit/components'

box.innerHTML = otp({ length: 6, split: true })        // mask: true for a PIN, letters: true for A–Z too
bindOtp(box, async (code, el) => {                     // runs when every box is filled
  otpState(el, (await checkCode(code)) ? 'good' : 'bad') // green wave → tick, or red shake → cleared
})
```
Typing moves on, Backspace goes back, paste and the phone's code suggestion fill every box.

## Pagination
Page numbers with previous / next. The highlight on the current page stretches from number to number; when
the “…” moves, the numbers glide and new ones slide in from the side you are heading. Optional “21–30 of 240”
line and page-size list. It turns compact on its own at narrow widths.
```js
import { pagination } from '@gecko-ui-kit/components'

const pager = pagination(document.querySelector('#pager'), {
  total: 240,
  pageSize: 10,
  siblings: 1,                   // numbers either side of the current page
  boundaries: 1,                 // numbers always shown at each end
  sizes: [10, 20, 50],           // a page-size <select>; null for none
  info: true,                    // “21–30 of 240”
  look: 'numbers',               // or 'simple': arrows + “Page 3 of 24”
  onChange: (page, pageSize) => load(page, pageSize),
})
pager.go(3); pager.next(); pager.prev(); pager.setTotal(180); pager.page; pager.pages
```
Every word comes from `words` (`label`, `prev`, `next`, `perPage`, `none`, `page(n)`, `pageOf(n, pages)`, `info(from, to, total)`, `num(n)`).
`--gk-pgn-size` sets the button size. Call `dropdowns(pager.root)` from `@gecko-ui-kit/overlays` for an animated page-size list.

## Breadcrumbs
The path to the current page, each step a way back up. A long path folds its middle steps into “…” (press it
to open them in place), and more fold on their own when space is tight. `set(items)` moves like a route
change: shared steps stay, old ones fade out, new ones slide in from the right.
```js
import { breadcrumbs } from '@gecko-ui-kit/components'

const crumbs = breadcrumbs(document.querySelector('#crumbs'), {
  items: [
    { label: 'Home', href: '/', icon: 'home' },
    { label: 'Shop', href: '/shop' },
    { label: 'Helmets' },                 // the last one is the current page
  ],
  max: 4,                                 // more steps → the middle ones fold into “…”
  separator: 'chevron',                   // 'slash' | 'dot'
  onNavigate: (item, index, e) => { e.preventDefault(); router.go(item.href) },
})
crumbs.set(newItems); crumbs.expand(); crumbs.items
```
A step without `href` is a button. `words: { label, more(n) }`; `--gk-bc-max` sets the longest label before it is cut off.


## Navbar
The bar across the top of a website (a storefront, a booking site), not the app shell's topbar. The logo, the main
links with a pill that stretches from the old page to the new one, and on the right what a signed-in visitor reaches
for: search, currency / language, theme, notifications, a call to action and the account menu that opens from their
name. Three looks from one config:

- `'row'`: one row; the visitor's own pages (`quick`) are at the top of the account menu, with their counts.
- `'tabs'`: two rows; a wide search field and the tools on top, the links and quick pages as tabs below.
- `'icons'`: one row; the quick pages are icon buttons with a short name under each; the call to action moves into the account menu.

```js
import { navbar } from '@gecko-ui-kit/components'

const nav = navbar(document.querySelector('#top'), {
  variant: 'row',                                   // 'tabs' | 'icons'
  brand: { name: 'Gecko Rent', href: '/' },          // html: your own logo markup
  links: [
    { id: 'home', label: 'Home', icon: 'home', href: '/' },
    { id: 'find', label: 'Find a bike', icon: 'search', href: '/find' },
  ],
  current: 'home',
  quick: [
    { id: 'bookings', label: 'My bookings', short: 'Trips', icon: 'calendar', count: 2 },
    { id: 'messages', label: 'Messages', short: 'Inbox', icon: 'chat', count: 1 },
  ],
  search: { placeholder: 'Search bikes or shops…' },
  locale: { label: 'THB', flag: '🇹🇭' },
  theme: true,                                      // a light / dark button
  bell: { count: 2 },
  action: { label: 'List your shop', icon: 'store', href: '/host' },
  user: { name: 'Pim W.', sub: 'Member', menu: [{ id: 'profile', label: 'Profile', icon: 'user' }, { divider: true }, { id: 'out', label: 'Sign out', tone: 'bad' }] },
  sticky: true,
  onNavigate: (item, e) => { e.preventDefault(); router.go(item.href) },
  onSearch: () => palette.open(),
  onLocale: (button) => openPicker(button),
})
nav.setCurrent('find'); nav.setCount('messages', 3); nav.open(); nav.close(); nav.set({ user: null })
```
With no `user` it shows a Sign in button (`signIn: { href }`, `onSignIn`). The bar folds by its own width (a
container query): under 760px the links, quick pages, call to action, currency and theme go into a sheet under a menu
button. `set(options)` moves counts and the current page in place and redraws for anything else.
`words: { label, links, menu, search, searchPlaceholder, searchKey, theme, bell, bellShort, account, signIn, locale }`;
`--gk-nbar-h`, `--gk-nbar-pad`, `--gk-nbar-max` (line it up with your page: `--gk-nbar-max: 1200px`).
## Range slider
Two thumbs on one track pick a low and a high value: a price filter, opening hours. Drag a thumb, press the
track to send the nearest thumb there, or drag the filled middle to move both. Optional histogram behind the
track (bars inside the range light up), marks under it and two number boxes.
```js
import { rangeSlider } from '@gecko-ui-kit/components'

const price = rangeSlider(document.querySelector('#price'), {
  min: 0, max: 10000, step: 100,
  value: [1200, 4800],
  minGap: 500,                                  // the thumbs stay this far apart
  format: (v) => '฿' + v.toLocaleString('en-US'),
  label: 'Price per night',                     // heading with "฿1,200 – ฿4,800" next to it
  histogram: [3, 6, 11, 17, 22],                // counts, spread evenly from min to max
  marks: 2500,                                  // or [0, 1000, 5000]
  inputs: true,                                 // two boxes under the track
  name: 'price',                                // hidden inputs price_min and price_max
  onInput: ([lo, hi]) => showCount(lo, hi),     // while dragging
  onChange: ([lo, hi]) => search(lo, hi),       // when it is let go
})
price.value; price.set([2000, 6000]); price.set([0, 10000], { silent: true })
```
Pass `words: { min, max, to, range }` to translate it. Sizes: `--gk-rs-hist` (histogram height), `--gk-rs-knob` (thumb).

## Tags input
Type words (emails, topics, skills) and each one becomes a tag. A comma or Enter makes a tag; pasting
"a, b, c" makes three. Backspace twice removes the last tag; ← → walk along them. Optional suggestions under
the field, a limit, no repeats and a check of your own.
```js
import { tagsInput } from '@gecko-ui-kit/components'

const to = tagsInput(document.querySelector('#to'), {
  value: ['nok@example.com'],
  placeholder: 'Add people by email…',
  separators: [',', ' ', 'Enter', 'Tab'],         // characters, or the keys 'Enter' / 'Tab'
  transform: (t) => t.toLowerCase(),               // runs before the checks
  validate: (t) => /^\S+@\S+\.\S+$/.test(t) || 'Not an email address',
  max: 5,                                          // a counter shows 1/5
  suggestions: ['team@example.com'],               // optional list under the field
  name: 'to',                                      // one hidden input, tags joined by commas
  onChange: (tags) => save(tags),
})
to.value; to.add('ops@example.com'); to.remove(0); to.remove('ops@example.com'); to.clear(); to.focus()
```
`unique` (on by default) ignores upper/lower case. Pass `words` to translate every text. List height: `--gk-ti-list-h`.

## Combobox
A text field you type into to find one option. The matching letters are marked, the highlight stretches from row to
row, and the pick settles into the field. Options come from a list or from your server (`source`, with older
searches cancelled). Full ARIA 1.2 combobox keyboard.
```js
import { combobox } from '@gecko-ui-kit/components'

const where = combobox(document.querySelector('#country'), {
  label: 'Ship to',
  options: [{ value: 'th', label: 'Thailand', sub: 'Bangkok', icon: 'plane', group: 'Asia' }, /* … */],
  value: 'th',
  clearable: true, allowCustom: false,          // allowCustom: Enter keeps the typed text
  name: 'country',                              // optional: hidden input for a plain <form>
  onChange: (value, option) => save(value),
})
// or ask a server: source: async (query, { signal }) => (await fetch(`/api/people?q=${query}`, { signal })).json()
```

## File drop zone
Drop files on it, click it (a real button) or paste. Each file becomes a row with a type icon or a small preview,
its size and a progress bar; failed uploads can be retried, and files that are too big, of the wrong type or too
many get a row that says why. Without an `upload` function the files are only listed.
```js
import { fileDrop } from '@gecko-ui-kit/components'

const invoices = fileDrop(document.querySelector('#invoices'), {
  accept: '.pdf,image/*',
  maxSize: 2 * 1024 * 1024,                    // bytes per file
  maxFiles: 10,
  upload: (file, { progress, signal }) => sendWithProgress('/api/invoices', file, progress, signal),   // → anything
  onChange: (files) => save(invoices.value),   // value: results of finished uploads
})
// invoices.files · invoices.retry(id) · invoices.remove(id) · invoices.clear() · await invoices.upload()
```

## Skeleton
Grey placeholders in the shape of what is loading (`look: 'list' | 'card' | 'text' | 'table' | 'custom'`), with a
soft light that sweeps across all blocks at once. `reveal()` fades the placeholders row by row while the real rows
rise in, and the height moves from the skeleton's to the real one. With `look: 'custom'` every element marked
`data-sk` in your own markup becomes a block of its own size (one bar per line of text).
```js
import { skeleton, skeletonHtml } from '@gecko-ui-kit/components'

const team = skeleton(document.querySelector('#team'), { look: 'list', rows: 5, label: 'Team' })
await team.reveal(html)      // an HTML string, a Node, or (box) => …
team.loading(true)           // placeholders over the content again, same height
box.innerHTML = skeletonHtml('table', { rows: 4 })   // the same markup, if you render HTML yourself
```
Sets `aria-busy` on the element and says “Loading…” to screen readers (`words: { loading, loaded }`).
Colours and speed: `--gk-sk-base`, `--gk-sk-hi`, `--gk-sk-speed`, `--gk-sk-gap`, `--gk-sk-card`. No sweep with reduced motion.

## Alert / banner
A message that sits in the page. It grows open while its icon pops in; `update()` changes it in place (colours
cross-fade, the icon swaps with a pop, the text slides, the height follows); `close()` folds it away.
```js
import { alert } from '@gecko-ui-kit/components'

const note = alert(document.querySelector('#save-note'), {
  tone: 'info',                         // 'info' | 'good' | 'warn' | 'bad'
  look: 'soft',                         // 'soft' | 'outline' | 'solid' | 'banner' (full-width bar)
  title: 'Unsaved changes', body: 'Save to publish them.',   // body is HTML (trusted)
  dismissible: true,
  actions: [{ label: 'Save now', primary: true, run: () => save() }],   // a Promise makes the button wait
})
note.update({ tone: 'good', title: 'Saved', body: 'Your changes are live.', actions: [] })
note.shake(); await note.close(); note.show()
```
`role="status"` for info / good, `role="alert"` for warn / bad. `words: { close }`, `onClose(a)`, `open: false`.
Colours: `--gk-al-c`, `--gk-al-soft`, `--gk-al-on`.

## Wizard
A long form split into steps. Panels slide the way you go while the box resizes; Next checks the step first
(a message, a shake, a spinner while a server answers); finishing shows a success panel that draws its tick.
```js
import { wizard, field, input } from '@gecko-ui-kit/components'

const checkout = wizard(document.querySelector('#checkout'), {
  steps: [
    { id: 'cart', title: 'Cart', content: cartHtml },
    { id: 'delivery', title: 'Delivery', content: field('Phone', input({ type: 'tel', a: 'name="phone" required' })) },
    { id: 'pay', title: 'Payment', content: payChoices,
      validate: async (panel) => (await checkArea(panel)) ? true : 'We don’t deliver there yet.' },
    { id: 'review', title: 'Review', content: '<div id="review"></div>' },
  ],
  header: 'steps',               // 'bar' | 'none'
  linear: true,                  // the steps along the top can’t jump past unfinished ones
  onStep: (i, w) => i === 3 && showReview(w.values),
  onFinish: (values) => sendOrder(values),   // a Promise shows a spinner; false keeps the last step open
})
checkout.next(); checkout.back(); checkout.go(1); checkout.reset(); checkout.values
```
No `validate` → the browser’s own checks on the fields (`required`, `type="email"`, `pattern`…). Set `aria-invalid="true"` on the field at fault and it gets marked, shaken and focused.

## Line chart
Numbers over time, one or more series. Lines draw themselves in, a crosshair snaps to the nearest label
with a card that follows, legend keys hide a series (the axis rescales smoothly) and `update()` morphs every
point to its new value. Smooth lines never overshoot; `null` leaves a gap. Keyboard ← → reads each point.
```js
import { lineChart } from '@gecko-ui-kit/components'

const chart = lineChart(document.querySelector('#revenue'), {
  labels: ['Jan', 'Feb', 'Mar', 'Apr'],
  series: [
    { name: 'This year', data: [42800, 47100, 45300, null], tone: 'accent' },
    { name: 'Last year', data: [38200, 36900, 41500, 44100], tone: 'teal' },
  ],
  area: true, smooth: true, stacked: false,
  dots: 'hover',                       // true | false
  format: (v) => '$' + v.toLocaleString('en-US'),
  label: 'Revenue',
  onPoint: (i, info) => {},            // i is -1 when the crosshair hides
})
chart.update({ series: [{ name: 'This year', data: [50000, 52000, 49000, 61000] }] })
// chart.toggle('Last year') · chart.highlight(2) · chart.destroy()
```

## Virtual list
Thousands of rows with only the visible ones (plus a few either side) in the page; row elements are reused
as you scroll. Rows have one height or `'auto'` (measured as they show). `selectable` makes it a listbox
with an active row you move with the keys; `scrollTo` glides to any row.
```js
import { virtualList } from '@gecko-ui-kit/components'

const list = virtualList(document.querySelector('#contacts'), {
  items: contacts,                     // or a count: 10000
  rowHeight: 56,                       // or 'auto' (+ estimate: 64)
  height: 400,                         // leave out to fill the element
  render: (p) => `<b>${p.name}</b><small>${p.city}</small>`,
  key: (p) => p.id,
  selectable: true,
  label: 'Contacts',
  words: { empty: 'No contacts match' },
  onSelect: (p, i) => {},
  onRange: ({ start, end, rendered, count }) => {},
})
list.update(contacts.filter((p) => p.name.includes('Ann')))   // keeps your place when it can
await list.scrollTo(2500, { align: 'center', smooth: true })
list.select(2500)
```

## Calendar
A month with its events: chips on each day, a bar across the days for anything longer, “+2 more” when a day is full.
Months slide the way you go; with `draggable` an event lifts and lands on another day.
```js
import { calendar } from '@gecko-ui-kit/components'

const team = calendar(document.querySelector('#team'), {
  events: [
    { id: 'a', title: 'Design sprint', start: '2026-12-01', end: '2026-12-03', tone: 'teal' },
    { id: 'b', title: 'Stand-up', start: '2026-12-07', allDay: false, time: '10:00' },
  ],
  locale: 'en-GB', weekStart: 1, maxPerDay: 3,
  draggable: true,                                   // touch: press and hold, then drag
  onDay: (date, events) => showDay(date, events),
  onEvent: (event) => openDetails(event.id),
  onMove: (event, start, end) => save(event.id, start, end),   // return false to put it back
})
team.next(); team.prev(); team.today(); team.go('2027-01-01')
team.addEvent({ id: 'c', title: 'Demo day', start: '2026-12-18' }); team.removeEvent('a'); team.events
```
`size: 'sm'` (or a box narrower than 520px) shows thin colour bars instead of titles. Keyboard follows the ARIA grid pattern; Alt + arrow keys move a focused event.

## Password strength
Attach it to a password field. Four bars fill one after another and change colour together, the level word rolls
(too weak → weak → okay → strong), each rule ticks itself off with a drawn tick, and a padlock clicks shut when the
password is strong. `reveal: true` adds a show / hide eye (also on its own as `passwordToggle`).
```js
import { passwordMeter, passwordToggle } from '@gecko-ui-kit/components'

const pw = passwordMeter(document.querySelector('#new-password'), {
  min: 8,                 // the default length rule
  minScore: 3,            // pw.valid from “okay” up
  reveal: true,
  // rules: [{ id: 'long', test: (v) => v.length >= 12, label: '12 or more characters' }],
  // score: (value, met) => 0–4,  words: { tooWeak, weak, okay, strong, … },
  onChange: ({ score, level, valid, rules }) => { save.disabled = !valid },
})
pw.score; pw.level; pw.valid; pw.check(); pw.destroy()

const eye = passwordToggle(document.querySelector('#password'))   // just the eye
```
The level word and the rules describe the field (`aria-describedby`); a polite live region reads the level when it changes.
Colour: `--gk-pwm-c` per `.gk-pwm[data-level]`.

## Sign in / sign up
A sign in / create account card. The switch slides between the two, the name (and confirm) field grows in for sign-up,
the password has a show / hide eye and, on sign-up, a strength meter (`passwordMeter`); the submit label rolls.
Each field is checked before sending (red, a message under it, a shake); `onSubmit` may return a Promise (spinner,
error on reject). It sends nothing by itself.
```js
import { authForm } from '@gecko-ui-kit/components'

const auth = authForm(document.querySelector('#auth'), {
  mode: 'in',                                                   // or 'up'
  fields: { name: true, confirm: false, remember: true, forgot: true },
  meter: true,                                                  // or passwordMeter options
  onSubmit: async (values, mode) => {
    const res = await fetch(`/api/${mode === 'up' ? 'sign-up' : 'sign-in'}`, { method: 'POST', body: JSON.stringify(values) })
    if (!res.ok) throw Object.assign(new Error('That password isn’t right.'), { field: 'password' })
  },
  onModeChange: (mode) => {}, onForgot: (email) => {},
})
auth.mode; auth.setMode('up'); auth.values; auth.setError('email', 'Taken'); auth.reset(); auth.destroy()
```
Every string is in `words` (the meter's in `words.meter`).

## Donut chart
Parts of a whole as a ring. Slices draw in one after another when the chart scrolls into view and the total
counts up in the middle. Point at a slice or its legend row (or use the arrow keys) to lift it and see its
value and share; click or Enter keeps it picked. `set()` morphs the slices to the new shares.
```js
import { donut } from '@gecko-ui-kit/components'

const chart = donut(document.querySelector('#sales'), {
  data: [
    { label: 'Coffee', value: 2480 },
    { label: 'Pastries', value: 1320, tone: 'amber' },   // 'accent' | 'good' | 'warn' | 'bad' | 'teal' | 'rose' | … or any CSS colour
    { label: 'Tea', value: 760 },
  ],
  thickness: 26, gap: 3,
  legend: 'right',                     // 'bottom' | false
  sort: 'desc',                        // 'asc' | false
  format: (v) => '$' + v.toLocaleString('en-US'),
  label: 'Sales by category',
  onSelect: (i, item) => {},           // i is -1 when nothing is picked
})
chart.set([{ label: 'Coffee', value: 2900 }, { label: 'Tea', value: 810 }])   // morphs; Pastries shrinks away
// chart.select(0) · chart.select('Tea') · chart.data · chart.total · chart.destroy()
```

## Gauge
One number against a range or a goal, on a half-circle dial. The arc fills, the needle swings to the value
with a small overshoot and the number counts up; `set()` swings from where it is now. Add a `goal` tick and
coloured `zones` if you like.
```js
import { gauge } from '@gecko-ui-kit/components'

const sales = gauge(document.querySelector('#today'), {
  value: 864, min: 0, max: 1500,
  goal: 1200,                                   // a tick on the arc; "Goal reached" once it gets there
  zones: [{ to: 600, tone: 'bad', label: 'Slow' }, { to: 1000, tone: 'warn' }, { to: 1500, tone: 'good' }],
  format: (v) => '$' + Math.round(v).toLocaleString('en-US'),
  label: 'Sales today',
  needle: true,                                 // false: the number sits inside the arc
})
sales.set(1248)   // swings from 864
// sales.value · sales.destroy()
```

## Heatmap
Busy days at a glance: one square per day, weeks across and weekdays down, darker = busier, with month names on
top and a “Less ▢▢▢▢ More” key. Squares grow in week by week when it scrolls into view, a small card glides from
square to square on hover or with the arrow keys, and `set()` re-shades everything in a ripple.
```js
import { heatmap } from '@gecko-ui-kit/components'

const busy = heatmap(document.querySelector('#busy'), {
  data: [{ date: '2026-12-03', value: 14 }, { date: '2026-12-04', value: 21 }],   // or (date) => number | null
  weeks: 26, weekStart: 1, levels: 4,          // or levels: [1, 10, 20, 30]
  tone: 'teal', locale: 'en-GB',
  words: { label: 'Bookings per day', count: (v, text) => (v == null ? 'No data' : `${text} bookings`) },
  onSelect: (day) => showDay(day.date, day.value),   // { date, value, level }
})
busy.set(newData); busy.select('2026-12-03'); busy.value; busy.destroy()
```
An ARIA grid: ↑ ↓ a day, ← → a week, Home / End, Page Up / Page Down a month, Enter picks.

## Leaderboard
A ranked list with a bar for each value. On `set()` every row glides to its new rank, bars stretch, numbers count
to their new value, climbers flash and show “▲2”, new rows slide in and rows that drop out fade away. A polite
status tells screen readers who moved up.
```js
import { leaderboard } from '@gecko-ui-kit/components'

const best = leaderboard(document.querySelector('#best'), {
  items: [
    { id: 'mug', label: 'Ceramic mug', sub: 'Kitchen', value: 88 },
    { id: 'tote', label: 'Canvas tote', sub: 'Bags', value: 64, avatar: { name: 'Pim Wong', ini: 'PW', tone: 'indigo' } },
  ],
  max: 5,                     // rows shown (0 = all)
  format: (v) => '฿' + v.toLocaleString('en-US'),
  bars: true, medals: true,
})
best.set(newItems)            // matched by id
best.items                    // [{ …item, rank }]
```
`--gk-lbd-c` sets the bar colour.

## Spinner
An orbit loader: a comet with a glowing head sweeps round a faint ring. Pure CSS (keeps turning while scripts are busy),
sized by `font-size` (the ring is 1em across). With reduced motion the comet stops and the ring breathes slowly.
```js
import { spinner } from '@gecko-ui-kit/components'

list.innerHTML = spinner({ size: 36, label: 'Loading bookings…', stack: true })
button.querySelector('svg').outerHTML = spinner({ size: '1.15em', tone: 'current', decorative: true })
```
Options: `size` (28), `tone` (`accent ink muted good warn bad current`), `speed` (s per lap), `track`, `label`, `stack`,
`words: { loading }` (the hidden text when there is no label), `decorative`, `cls`. CSS: `--gk-orb-c`, `--gk-orb-track`,
`--gk-orb-w`, `--gk-orb-head`, `--gk-orb-speed`. It has `role="status"`, so the label (or a hidden "Loading…") is read out.

## Radio cards
Pick one of a few choices drawn as cards: title, short description, a price on the right, an icon and a badge.
The picked card rings and tints, its round mark fills and a tick pops in with a little overshoot. They are real
radios in a `<fieldset>`, so arrow keys, Tab, forms and screen readers work like any radio group.
```js
import { radioCards } from '@gecko-ui-kit/components'

const delivery = radioCards(document.querySelector('#delivery'), {
  label: 'Delivery', name: 'delivery',
  options: [
    { value: 'standard', title: 'Standard', desc: '3–5 working days', price: 'Free' },
    { value: 'express', title: 'Express', desc: 'Arrives tomorrow', price: '$9', icon: 'zap', badge: 'Popular' },
    { value: 'pickup', title: 'Pick up in store', desc: 'Ready in 2 hours', price: 'Free', disabled: true },
  ],
  value: 'standard',
  layout: 'list',             // or 'grid' (side by side, min: 160 = narrowest card in px)
  onChange: (value, option) => updateTotal(option),
})
delivery.value; delivery.set('express'); delivery.focus(); delivery.destroy()
```
Also `hideLabel`, `required`, `disabled`, `words: { group }` (the name read out when there is no label). `--gk-rc-c` sets the picked colour.

## Pricing toggle
Plan cards under a billing-period switch. Picking another period slides the switch’s thumb and every price rolls
digit by digit to its new number (`odometer` from motion; `motion: 'count'` counts instead), the first period’s
price shows crossed out, the note under the price slides to its new words and the period’s badge pops.
Needs `@gecko-ui-kit/motion/motion.css` for the rolling digits.
```js
import { pricingToggle } from '@gecko-ui-kit/components'

const prices = pricingToggle(document.querySelector('#prices'), {
  periods: [
    { id: 'month', label: 'Monthly', per: '/mo' },
    { id: 'year', label: 'Yearly', per: '/mo', badge: 'Save 20%' },
  ],
  plans: [
    { id: 'starter', name: 'Starter', price: { month: 12, year: 9 }, note: { month: 'Billed monthly', year: '$108 billed yearly' },
      features: ['1 location', 'Email support'], action: 'Choose Starter' },
    { id: 'pro', name: 'Pro', price: { month: 29, year: 23 }, featured: true, tag: 'Popular', action: 'Start free trial' },
  ],
  format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 },   // or (value, periodId, plan) => text
  strike: true,
  words: { label: 'Billing period', showing: (period) => `Showing ${period} prices`, was: 'Was' },
  onSelect: (plan, period) => startCheckout(plan.id, period),
})
prices.period; prices.set('year'); prices.destroy()
```
A price can be text (`'Custom'`); a note can be `(periodId, plan) => text`. `--gk-pr-min` is the narrowest plan card.

## Email subscribe
An email field and a button for a newsletter or waitlist. The label floats up, a tick draws once the address looks
complete, a wrong one turns red and shakes, a good one makes the button busy while `onSubmit` runs, then the button
grows across the row into the thank-you message. Status changes are read out by a polite live region.
```js
import { subscribeForm } from '@gecko-ui-kit/components'

const signup = subscribeForm(document.querySelector('#signup'), {
  icon: 'mail',               // optional icon inside the field
  layout: 'row',              // or 'stack' (button under the field)
  validate: (email) => '',    // your own extra check: return a message to refuse it
  resetAfter: 0,              // ms until an empty field comes back (0 = stay thanked)
  words: { label: 'Email address', button: 'Subscribe', hint: 'One email a month. No spam.', done: 'You’re subscribed!' },
  onSubmit: async (email) => {           // reject / throw to show the message in red
    const res = await fetch('/api/subscribe', { method: 'POST', body: JSON.stringify({ email }) })
    if (!res.ok) throw new Error(await res.text())
  },
})
signup.value; signup.state; signup.setError('…'); signup.reset(); signup.destroy()
```
All words: `label, button, hint, missing, bad, busy, done, doneText, failed`.

## Activity timeline
Who did what, and when, newest at the top. When it first shows, the line draws down from mark to mark and each
event rises in after it; `add()` pushes the others down and pops the new event in at the top. Times read
“5 min ago” in any language and keep themselves up to date. New events are announced politely.
```js
import { activity } from '@gecko-ui-kit/components'

const feed = activity(document.querySelector('#activity'), {
  items: [
    { id: 'e1', who: { name: 'Pim Wong', ini: 'PW', tone: 'indigo' }, what: 'approved the refund', detail: '฿180 back to the card',
      icon: 'check', tone: 'good', time: '2026-12-04T09:41' },
    { id: 'e2', title: 'Order placed', detail: 'Flat white × 2', time: '2026-12-04T09:12' },   // bold title, no person
  ],
  marks: 'auto',              // 'icon' | 'avatar' | 'dot'
  max: 0, latest: true, intro: 'view', locale: 'th',
})
feed.add({ who: 'Online shop', what: 'received order #1043', icon: 'box', time: new Date() })
// feed.remove(id) · feed.set(items) · feed.play() · feed.items · feed.destroy()
```
Options: `format(date)` (your own time text), `refresh` (seconds, 30), `label`, `words: { label, now, added, more }`.
CSS: `--gk-act-mark`, `--gk-act-gap`, `--gk-act-line`, `--gk-act-bg`.

## Typing indicator
Three dots that bounce one after another in a chat bubble, with optional “Pim is typing…” text. `show()` pops it
up from its tail corner, `hide()` shrinks it away and the row closes up. The dots bounce with CSS; a polite
`role="status"` says the text once. With reduced motion the dots fade in turn and show / hide is a fade.
```js
import { typing } from '@gecko-ui-kit/components'

const dots = typing(document.querySelector('#chat-typing'), { names: 'Pim' })
dots.show()                    // or dots.show(['Pim', 'Mali']) → “Pim and Mali are typing…”
dots.hide()
```
Options: `text`, `bubble`, `size` (`sm` / `lg`), `tone` (`muted` / `accent` / `ink`), `collapse`, `visible`,
`words: { anon, one, two, many }`. CSS: `--gk-typing-c`, `--gk-typing-bg`, `--gk-typing-dot`, `--gk-typing-speed`.

## Before / after
Two pictures (or any two pieces of content) with a divider you drag to wipe between them. Mouse, touch and pen
drag (a vertical swipe still scrolls); the handle is an ARIA slider (← →, Shift, Page Up / Down, Home / End).
```js
import { beforeAfter } from '@gecko-ui-kit/components'

const ba = beforeAfter(document.querySelector('#shop'), {
  before: '<img src="before.jpg" alt="The shop before">',   // or leave out and put two children in #shop
  after: '<img src="after.jpg" alt="The shop after">',
  start: 50, hover: false, hint: true, ratio: '4/3',
  onChange: (v) => console.log(v),
})
ba.set(30)                     // ba.value · ba.destroy()
```
Options: `labels`, `step`, `words: { before, after, label, value }`. CSS: `--gk-ba-line`, `--gk-ba-knob`.

## Like & bookmark
On / off icon buttons that celebrate when they turn on: the heart (or star) pops with a ring and a burst of dots,
the bookmark fills from the top, dips and throws a few sparks. An optional count rolls up, or down when the like is
taken back. Real `<button aria-pressed>`; `bindAll(root)` wires every `.gk-lk` button inside root.
```js
import { likeBtn, likeButton, bindAll } from '@gecko-ui-kit/components'

bar.innerHTML = likeBtn({ kind: 'heart', count: 128 }) + likeBtn({ kind: 'bookmark' })   // bookmark: Save → Saved
bindAll(bar)

const like = likeButton(bar.querySelector('.gk-lk--heart'), {
  onChange: (on, count) => api.react(postId, on),   // return the promise: if it fails, the button goes back and shakes
})
like.pressed; like.count; like.set(true); like.setCount(200); like.destroy()
```
Options: `kind` (`heart` `star` `bookmark`), `pressed`, `count` (leave out for none), `label`, `onLabel`, `iconOnly`,
`size` (`sm` `lg`), `tone`, `format`, `words: { like, star, save, saved, withCount }`. CSS: `--gk-lk-c`, `--gk-lk-c2`, `--gk-lk-s`.

## Notification bell
A `role="switch"` for notifications: turning it on rings the bell (the clapper a beat behind, two little sound
waves), turning it off draws a slash across it. The “On / Off” line under the label comes from `words`.
```js
import { bellBtn, bellSwitch } from '@gecko-ui-kit/components'

box.innerHTML = bellBtn({ label: 'Booking alerts', on: true })   // bindAll(box) wires it too
const bell = bellSwitch(box.querySelector('.gk-nbell'), {
  words: { on: 'เปิดอยู่', off: 'ปิดอยู่' },
  onChange: (on) => saveSetting('booking-alerts', on),   // a failed promise switches it back
})
bell.ring()   // ring again when something new arrives
```
Options: `on`, `label`, `iconOnly`, `tone`, `words: { label, on, off }`. CSS: `--gk-nb-c`, `--gk-nb-bg`.

## Pay button
The busy-state button for checkout, built on `.gk-btn`: a card swipes through a little reader slot, “Processing”
slides in, then the button turns green and “Paid” springs in with a drawn tick — or turns red, shakes and offers
“Try again”. A polite live region reads each step; while busy it is `aria-busy` / `aria-disabled` (the focus stays).
```js
import { payBtn, payButton } from '@gecko-ui-kit/components'

box.innerHTML = payBtn({ label: 'Pay ฿700', variant: 'dark', block: true })
const pay = payButton(box.querySelector('.gk-pay'), {
  onPay: async () => { const r = await fetch('/api/checkout', { method: 'POST' }); if (!r.ok) throw new Error('Declined'); return r.json() },
  back: 3,            // seconds before it returns to the start after paying (0 = stays "Paid")
  minBusy: 1.4,       // the shortest busy time, so the swipe is seen
  onDone: (receipt) => showReceipt(receipt),
})
pay.state; pay.pay(); pay.reset(); pay.setLabel('Pay ฿850')
```
Options: `card` (the swipe), `variant`, `size`, `block`, `icon`, `words: { label, busy, done, retry, sayBusy, sayDone, sayFail(error) }`,
`onFail(error, pay)`. CSS: `--gk-pay-card`, `.gk-pay.gk-is-done`, `.gk-pay.gk-is-failed`.

## Speed dial
A round floating + button that fans out a few labelled actions, nearest first; the + turns into an ×. Escape, a
click outside or tabbing away closes it; opened from the keyboard the focus goes to the nearest action and the arrow
keys walk along them. `aria-expanded` + `aria-controls`; the closed list is `hidden`.
```js
import { speedDial } from '@gecko-ui-kit/components'

const dial = speedDial(document.querySelector('#create'), {
  actions: [{ id: 'booking', label: 'New booking', icon: 'calendar' }, { id: 'photo', label: 'Photo', icon: 'image' }],
  direction: 'up', side: 'right',   // 'down' for a button near the top, 'left' for the left edge
  fixed: false,                     // true = pinned to the screen corner (--gk-sd-x / --gk-sd-y)
  onSelect: (action) => openEditor(action.id),
})
dial.open({ focus: true }); dial.close(); dial.setActions(list); dial.destroy()
```
Options: `labels` (false = icons only), `icon` (`'plus'`), `words: { label, actions }`, `onToggle(open, dial)`. CSS: `--gk-sd-c`.

## Copy button
Press it and a text goes to the clipboard: the copy icon tips away while a tick draws itself in, the button pops and
its word rolls up from “Copy” to “Copied”, then back. If the clipboard says no, it shakes and says so. A polite status
says “Copied to clipboard” once; the button's own name never changes.
```js
import { copyBtn, copyField, copyButton, bindAll } from '@gecko-ui-kit/components'

box.innerHTML = copyBtn('GK-2041') + copyField('123-4-56789-0', { label: 'Copy account number' })
bindAll(box)                                         // wires every .gk-copy inside
copyButton(shareButton, { text: () => shareLink(), reset: 1600, onCopy: () => toast('Link copied') })
```
Options: `copyBtn(text, { label, iconOnly, size, variant, words })` (`variant`: `''` soft, `ghost`, `primary`),
`copyField(text, { label, mono, words })`, `copyButton(el, { text, reset, words, onCopy, onError })` →
`{ copy(), state, set(text), destroy() }` (put on a plain button, it gets the icon; a `.gk-btn` keeps its look).
`writeClipboard(text)` on its own. `words: { copy, copied, failed, announce, label }`. CSS: `--gk-copy-c`.

## Quantity button (Add → − 1 +)
The add-to-cart button of a shop or rental list. At first it says “Add”; press it and it stretches open from the
middle into − 1 +: the word fades, the − slides out, the + spins in and the number rolls up like a meter. − and +
change the number (it rolls up or down). At the lowest amount the − turns into a bin, and pressing it folds the box
back into “Add”. At `max` the + refuses with a small nudge. Enter on “Add” opens it and moves the focus to +; the arrow
keys (and + / −) change the number; a polite status says “2 in cart” or “Removed”.
```js
import { qtyBtn, qtyButton, bindAll } from '@gecko-ui-kit/components'

row.innerHTML = qtyBtn({ value: 0, max: 4, item: 'Helmet', size: 'sm' })
bindAll(row)                                          // wires every .gk-qty inside
qtyButton(row.querySelector('.gk-qty'), { onChange: (n) => cart.set('helmet', n) })

// or build it in an empty element
const days = qtyButton('#extra-days', { label: 'Add a day', icon: 'calendar', max: 7, format: (n) => `${n} days` })
days.set(2)
```
Options: `value` (0), `min` (0 = shows “Add”), `max` (Infinity), `step` (1), `start` (what “Add” puts in, `min + step`),
`label` / `icon` (`'plus'`, `''` = none), `item` (names the buttons for screen readers: “Add Helmet”), `size`
(`''` `sm` `lg`), `variant` (`primary` default, `dark`, `soft`), `block`, `bin` (true), `disabled`, `format(n)`,
`words: { add, less, more, remove, label, addItem(item), itemLabel(item), count(n), removed, max(n) }`, `onChange(n, q)`.
Handle: `q.value · q.open · q.set(n, { silent, animate }) · q.stepBy(±1) · q.update(opts) · q.destroy()`.
`qtyBtn()` writes the HTML (words travel with it in `data-words`). CSS: `--gk-qty-h`, `.gk-qty--block`.
Needs the odometer styles from `@gecko-ui-kit/motion/motion.css`.

## Swipe to confirm
Drag a round handle along a track to the end to confirm a step that should be deliberate (return a bike, close a
rental). A soft fill follows the handle and the words fade and drift as you go; let go early and it springs back. At
the end it snaps home; if `onConfirm` returns a promise a spinner turns in the handle, then the track floods with
colour, a tick draws itself and “Confirmed” rises in. If it fails (throws, rejects or returns `false`) the track shakes,
says so and the handle springs back. Unlike hold to confirm (time on a button) this counts distance, so a tap or a
scroll can never set it off. Keyboard: Tab to the handle (`role="slider"`), hold Space or Enter and it glides to the
end, or press → about five times (← back, Esc lets go).
```js
import { swipeConfirm } from '@gecko-ui-kit/components'

const swipe = swipeConfirm('#confirm-return', {
  label: 'Slide to confirm return',
  tone: 'good',
  resetAfter: 3000,                           // back to the start after 3 s (0 = stays “Confirmed”)
  onConfirm: async () => {
    const r = await fetch('/api/rentals/2041/return', { method: 'POST' })
    if (!r.ok) throw new Error(r.status)      // shakes and springs back
  },
})
swipe.update({ disabled: !allChecked })
```
Options: `label` (words.label), `onConfirm(s)`, `resetAfter` (ms, 0), `threshold` (0.9: let go past this share and it
finishes), `tone` (`accent` `good` `bad` `warn`), `disabled`, `haptic` (true), `words: { label, busy, done, failed, hint,
value(pct) }`, `onCancel(progress, s)`. Handle: `s.state` (`idle` `busy` `done`) · `s.progress` · `s.confirm()` ·
`s.reset()` · `s.update(opts)` · `s.destroy()`. CSS: `--gk-swc-h` (height), `--gk-swc-c` / `--gk-swc-ink`.

## Toggle group
Joined buttons that stay pressed, like an editor's B / I / U or the days of a week. One at a time: a tinted highlight
slides from the old button to the new one. With `multiple`, each turns on and off by itself, its tint grows in from
the middle and pressed neighbours join into one band. It is a `role="group"` of `<button aria-pressed>`, one Tab stop:
arrows move the focus, Home / End jump, Space or Enter presses. Use it to set options; use the segmented control
(`seg`) to switch a view (always exactly one choice).
```js
import { toggleGroup, toggleGroupHtml, bindAll } from '@gecko-ui-kit/components'

const period = toggleGroup('#rent-by', {
  label: 'Rent by',
  items: [{ id: 'hour', label: 'Hour' }, { id: 'day', label: 'Day' }, { id: 'week', label: 'Week' }],
  value: 'day',
  onChange: (id) => showPrice(id),
})
box.innerHTML = toggleGroupHtml({ items: days, multiple: true, value: ['mon', 'tue'], block: true })
bindAll(box)
```
Options: `items` (`[{ id, label, icon, disabled }]`, `[id, label, icon]` or plain ids), `value` (an id, or an array with
`multiple`), `multiple` (false), `allowEmpty` (default: yes with `multiple`, no without), `iconOnly` (labels become
`aria-label` + `title`), `size` (`''` `sm` `lg`), `block`, `label` (the group's name), `disabled`, `words: { label }`,
`onChange(value, t, id)` (value = id or `null`, or the array of ids in item order). Handle: `t.value · t.set(value,
{ silent }) · t.toggle(id) · t.update(opts) · t.destroy()`. CSS: `--gk-tg-c` (pressed colour), `--gk-tg-h`.

## Follow button
“Follow” → “Following”: the + spins away, a tick draws itself in, the word rolls and the button eases to its new width
as it turns into a quiet outlined button. Pointing at (or Tabbing to) a followed one offers “Unfollow” in a warning
colour — but not straight after you pressed it. An optional follower count rolls a digit at a time. If `onChange`
returns a promise that fails, it goes back and shakes. A real `<button aria-pressed>` whose name stays “Follow …”.
```js
import { followBtn, followButton, bindAll } from '@gecko-ui-kit/components'

box.innerHTML = followBtn({ name: 'Chiang Mai Rentals', count: 1280 })
bindAll(box)                                          // wires every .gk-fol inside
followButton(box.querySelector('.gk-fol'), {
  onChange: (on) => fetch('/api/shops/cm/follow', { method: on ? 'PUT' : 'DELETE' })
    .then((r) => { if (!r.ok) throw new Error(r.status) }),
})
```
Options: `following` (false), `count` (a number shows a rolling count), `name` (who, for screen readers), `size`
(`''` `sm` `lg`), `variant` (the look while off: `primary` default, `dark`, `soft`), `block`, `format(n)`,
`words: { follow, following, unfollow, name(who), count(n) }`, `onChange(following, count, f)`. Handle:
`f.following · f.count · f.set(on, { silent, animate }) · f.toggle() · f.setCount(n) · f.update(opts) · f.destroy()`.
CSS: `--gk-fol-c` / `--gk-fol-ink` (off colours), `--gk-fol-warn` (the “Unfollow” colour).

## Resend countdown
The “Resend code” button under a code field. After a press it rests: it says “Resend in 0:30”, the digits roll down
each second and a thin line drains under the words; when the time is up it pops back and can be pressed again. If
`onResend()` returns a promise, a small spinner shows “Sending…”; a failed send (throw / reject / `false`) shakes and
is ready again at once. While it waits it is `aria-disabled` (the focus stays on it) and a polite status says when a new
code can be asked for, instead of reading out the ticking digits.
```js
import { otp, bindOtp, resendBtn, resendButton } from '@gecko-ui-kit/components'

box.innerHTML = otp({ split: true }) + resendBtn({ startCounting: true })   // the first code was just sent
const resend = resendButton(box.querySelector('.gk-resend'), {
  seconds: 30,
  onResend: () => api.post('/sms/code', { phone }),   // resolved → it rests 30 s again
})
// resend.state ('ready' | 'busy' | 'counting') · resend.remaining · resend.start(seconds?) · resend.reset() · resend.resend() · resend.destroy()
```
Options: `seconds` (30), `startCounting` (false), `onResend(r)`, `onReady(r)`, `onTick(remaining, r)`, and for the
button `label`, `variant` (`'link'` default, `''`, `'ghost'`, `'primary'`, `'dark'`), `size`, `icon` (`'refresh'`),
`block`. `words: { label, wait: 'Resend in {time}', busy, time(s), sayWait(s), sayReady, saySent, sayFail }` — pass the
same `words` to `resendBtn()` and `resendButton()`. `bindAll(root)` wires every `.gk-resend` inside. Reduced motion:
the faces swap and the line steps once a second.

## Back to top
A round floating button that springs up once you have scrolled past `offset`, with a ring around it that fills as you
go down. A press shoots the arrow up and glides the page back to the top (a wheel, touch or arrow key on the way stops
it), then puts the keyboard focus at the top. It sinks away again near the top. Works for the window or a scrolling box.
```js
import { backToTop } from '@gecko-ui-kit/components'

const top = backToTop()                                                  // fixed in the bottom-right corner of the window
const inBox = backToTop({ target: '#list', offset: 250, side: 'left' })  // over the corner of a scrolling box
// top.show() · top.hide() · top.toTop() · top.visible · top.progress (0 → 1) · top.update(opts) · top.destroy()
```
Options: `target` (window), `offset` (400 px), `side` (`'right'` | `'left'`), `bottom` / `inset` (24 px), `size` (`''`
48 px, `'sm'`, `'lg'`), `variant` (`'card'`, `'dark'`, `'primary'`), `ring` (true), `label` / `words: { label }` ('Back to
top'), `container` (where the button element goes; default `body`, or right after the box), `focusTo` (what gets the
focus afterwards; default the box, or `main` / `h1`), `onTop(top)`. For a box, its parent should be positioned. CSS:
`--gk-btt-s`, `--gk-btt-c`, `--gk-btt-track`. Reduced motion: it jumps to the top; the ring still follows the scroll.

## Glow button
For the one button you want people to find. Add `.gk-btn--glow` to any `.gk-btn` and a streak of light keeps
travelling round its edge, with a soft halo (leaning towards the streak) on hover and focus. `.gk-btn--glow-soft` is
calmer: the whole edge is a slow band of colours and the halo is always faintly there. Plain CSS, in every variant,
light or dark; it stands still with `prefers-reduced-motion` (or `.gk-is-still`).
```js
import { glowBtn, glow } from '@gecko-ui-kit/components'

box.innerHTML = glowBtn('Book now', { variant: 'primary', icon: 'calendar' })   // = btn() + .gk-btn--glow
const gl = glow(box.querySelector('.gk-btn'), { follow: true, reach: 120, pulse: true })   // optional extra
// gl.pulse() · gl.update(opts) · gl.destroy()
```
`glowBtn(label, { soft, still, …btn() options })`. `glow(el, { follow, reach, pulse })`: the streak swings round to
face a pointer within `reach` px (mouse / trackpad), and the halo flashes on each press. CSS: `--gk-glow-c`,
`--gk-glow-c2` (colours), `--gk-glow-speed` (one lap, 3s / soft 6s), `--gk-glow-w` (edge, 1.5px), `--gk-glow-halo` (0 → 1).
Needs `@property` for the movement (older browsers show a still edge).

## Inline edit
Text you click to change right where it is. It turns into a field of the same size, a line draws itself under it,
Enter saves with a tick, Esc puts it back; a refused text shakes and says why. The text is a real button, so Tab and
Enter reach it too.
```js
import { inlineEdit } from '@gecko-ui-kit/components'

const ed = inlineEdit(document.querySelector('#bike-name'), {
  value: bike.name, label: 'Bike name',
  validate: (v) => (v.trim() ? '' : 'Give it a name'),
  onSave: async (name) => { const r = await api.rename(bike.id, name); if (r.status === 409) return 'That name is taken' },
  onChange: (name) => (bike.name = name),
})
// ed.value · ed.editing · ed.edit() · ed.save() · ed.cancel() · ed.set(v) · ed.destroy()
```
Options: `placeholder`, `multiline` (⌘ / Ctrl + Enter saves), `blur` (`'save'` or `'cancel'`), `maxLength`,
`onCancel`, `words: { edit, save, cancel, saved, empty, failed }`. CSS: `--gk-inline-c`.

## Mentions
A comment box where typing @ opens a list of people right at the caret; arrows pick, Enter or Tab puts the name in,
and each name becomes a soft pill inside the text. A `textarea` with `role="combobox"` and a `listbox`.
```js
import { mentionInput } from '@gecko-ui-kit/components'

const box = mentionInput(document.querySelector('#comment'), {
  people: team,                                       // [{ id, name, sub, tone }] or (query) => list | Promise
  placeholder: 'Write a comment… type @ to mention someone',
  onChange: (text, mentions) => saveDraft(text),
  onSubmit: (text, mentions) => post({ text, notify: mentions.map((p) => p.id) }),   // ⌘ / Ctrl + Enter
})
// box.value · box.mentions · box.set(text) · box.insert(person) · box.setPeople(list) · box.focus() · box.destroy()
```
Options: `value`, `label`, `rows` (3), `maxRows` (8), `trigger` (`'@'`), `max` (6 names), `onMention(person)`,
`words: { none, label }`.

## Money & phone
Fields that shape the number while you type: a price gets group commas and its currency sign, a phone number gets
its dashes, and the caret stays where you are.
```js
import { moneyInput, phoneInput } from '@gecko-ui-kit/components'

const price = moneyInput(document.querySelector('#price'), { value: 1250, currency: '฿', decimals: 2, max: 100000, onChange: (n) => (form.price = n) })
const phone = phoneInput(document.querySelector('#phone'), { pattern: '###-###-####', prefix: '+66', onComplete: (digits) => check(digits) })
// price.value (a number or null) · price.text · price.set(n)   ·   phone.value (digits) · phone.complete · phone.set(d)
```
Money options: `after` (sign after the number), `locale` (`'en-US'`, `'de-DE'`…), `min`, `max`, `placeholder`,
`label`, `size`. Phone options: `pattern` (`#` = a digit, or `(digits) => pattern`), `prefix`, `placeholder`,
`label`, `size`, `onChange(digits, text)`.

## Chat
A conversation: bubbles that pop in from their corner, your messages with ticks for sent and read, “Not sent · Retry”
when sending fails, the typing dots and a box that grows as you type. Scroll up and a “New messages” pill waits.
The list is a `role="log"`.
```js
import { chat } from '@gecko-ui-kit/components'

const room = chat(document.querySelector('#chat'), {
  me: user.id,
  people: { pim: { name: 'Pim Wong', tone: 'rose' } },
  messages: history,                                  // [{ id, from, text, time, status }]
  onSend: async (text) => { const r = await api.send(text); if (!r.ok) throw new Error(); return r.json() },
})
socket.on('message', (m) => room.add(m)); socket.on('typing', (who) => room.typing(who)); socket.on('read', (id) => room.status(id, 'read'))
```
Options: `composer` (true), `avatars` (true), `time(date)`, `words: { log, placeholder, send, newer, sending, sent,
read, failed, retry, you }`. Handle: `add`, `set`, `status(id, s)`, `typing(names | false)`, `send(text)`,
`messages`, `scrollToEnd()`, `focus()`, `destroy()`.

## Countdown
Time left until a moment. Each digit drops in like a station board as it changes, the tiles warm up near the end and
it says when it is over. A `role="timer"` whose name is updated once a minute.
```js
import { countdown } from '@gecko-ui-kit/components'

const cd = countdown(document.querySelector('#due'), { to: booking.returnAt, onEnd: () => markLate(booking) })
// cd.left (ms) · cd.ended · cd.set(to) · cd.stop() · cd.start() · cd.destroy()
```
Options: `units` (`['d', 'h', 'm', 's']`), `hideZero` (true), `labels` (`'long'`, `'short'`, `'none'`), `look`
(`'cards'` or `'plain'`), `size` (`'sm'`, `''`, `'lg'`), `urgent` (60 seconds), `words: { d, h, m, s, label, ended }`,
`onTick(msLeft)`.

## Compare plans
Plans side by side, features down the rows. A soft band glides behind the column under the pointer, the ticks draw in
row by row, and the chosen plan's button becomes “Chosen ✓”. Under `narrow` px it shows one plan at a time with a
switcher. A real `<table>` with column and row headers.
```js
import { compareTable } from '@gecko-ui-kit/components'

compareTable(document.querySelector('#plans'), {
  plans: [{ id: 'city', name: 'City', price: '฿250', period: '/ day' }, { id: 'plus', name: 'Plus', price: '฿320', period: '/ day' }],
  features: [{ group: 'Ride' }, { label: 'Helmet', values: { city: true, plus: true } }, { label: 'Insurance', values: [false, 'Basic'] }],
  highlight: 'plus',
  onSelect: (plan) => startBooking(plan.id),
})
```
Options: plan `note`, `badge`, `cta`; feature `hint`; `value`, `narrow` (620), `words: { yes, no, choose, chosen,
recommended, plans }`. Handle: `value`, `select(id)`, `destroy()`. CSS: `--gk-cmp-c`.

## Inspection pins
Mark damage on a picture at pickup and return. Tap the picture and a numbered pin drops onto that spot with a bounce
and a ring; a panel under the picture picks the kind, takes a note and a photo. Pins can be dragged, deleted (the other
numbers roll) and are listed beside the picture (below it on narrow boxes). Positions are kept in % of the picture.
Pins carry a `stage`; with `compare` the pins of the other stage show faded and locked, so new damage stands out.
```js
import { inspectPins } from '@gecko-ui-kit/components'

const check = inspectPins(document.querySelector('#check'), {
  image: '/photos/scooter-left.jpg', alt: 'Scooter, left side',
  value: booking.marks,                      // [{ id, x, y, kind, note, photo, stage }] — x, y in %
  stage: 'return',                           // new pins get this stage; 'pickup' pins show faded
  kinds: [{ id: 'scratch', label: 'Scratch', color: '#e39a14' }, { id: 'dent', label: 'Dent', color: '#e25577' }],
  onPhoto: async (file) => (await api.upload(file)).url,
  onChange: (pins) => saveMarks(booking.id, pins),
})
// check.value · check.set(pins) · check.add({ x, y, kind }) · check.remove(id) · check.select(id) · check.update(opts) · check.destroy()
```
Options: `backdrop` (HTML or an element, instead of `image`) with `ratio` (`'16 / 10'`), `compare` (true), `readOnly`,
`photos` (true), `max`, `list` (true), `onSelect(pin)`, `words: { label, hint, mark(n), marks, empty, emptyRead, kind,
note, notePlaceholder, photo, photoChange, photoRemove, photoFailed, remove, done, close, earlier, stages: { pickup,
return }, added(n, kind), removed(n), moved(n), full }`. Keyboard: Enter on the picture drops a pin in the middle,
arrows move the selected pin (Shift = 5 %), Delete removes it, Escape closes the panel. CSS: `--gk-ip-pin`, `--gk-ip-side`.

## Price summary
The breakdown under a booking: rate × units, extras (per unit or once), a discount (amount or %), a fee, a deposit and
the total. Change anything with `update()` and every amount rolls digit by digit; lines that appear grow in and lines
that go away fold up; a “You save” tag shows while there is a discount.
```js
import { priceSummary } from '@gecko-ui-kit/components'

const sum = priceSummary(document.querySelector('#price'), {
  rate: 320, units: 3,
  extras: [{ id: 'helmet', label: 'Second helmet', price: 40, per: 'unit', on: true }, { id: 'ins', label: 'Insurance', price: 150, per: 'once', on: false }],
  toggleExtras: true,                        // tick boxes inside the summary
  discount: { type: 'percent', value: 10, label: 'Early bird' },
  fee: 30, deposit: 2000,                    // depositMode: 'separate' (refundable, not in the total) | 'included'
  format: (n) => '฿' + n.toLocaleString(),
  onChange: ({ total, lines, extras }) => form.setTotal(total),
})
dates.onChange((days) => sum.update({ units: days }))
// sum.total · sum.lines · sum.extras · sum.update(opts) · sum.toggle(id, on) · sum.destroy()
```
Options: `fee` (a number or `{ value, type: 'amount' | 'percent', label }`), `coupon: async (code) => discount | null`
(shows a coupon field), `round` (to 2 decimals), `title` (true, a string or false), `saving` (true), `words: { title,
unit, units, base(rate, n, unit), perUnit(price, unit), once, extras, discount, fee, deposit, refundable, depositNote,
total, save(amount), coupon, apply, couponBad, couponOk(code), removeCoupon }`. Needs `@gecko-ui-kit/motion/motion.css`
(the odometer styles).

## Checklist
The small steps inside a task. Ticking draws a line through the words from left to right, the bar fills and the
“3 / 5” count rolls. Drag the dotted handle (or Alt + ↑ / ↓) to reorder, type at the bottom and press Enter to add,
double-click (or Enter) to edit, the cross deletes. When all are done the bar turns green and glows once.
```js
import { checklist } from '@gecko-ui-kit/components'

const steps = checklist(document.querySelector('#steps'), {
  items: task.subtasks,                      // [{ id, text, done }]
  hideDone: true,                            // ticked items fold into “Done (n)”
  onChange: (items) => api.patch('/tasks/' + task.id, { subtasks: items }),
})
// steps.items · steps.add(text) · steps.set(items) · steps.toggle(id, done) · steps.remove(id) · steps.update(opts) · steps.destroy()
```
Options: `title` (true, a string or false), `add`, `edit`, `remove`, `sort` (all true), `readOnly`, `celebrate`
(`'glow'`, `'confetti'` or false), `words: { title, add, addButton, remove, edit, move, done(n), allDone,
progress(done, total), hint, added(t), removed(t), moved(t, pos, total), empty }`.

## Gantt chart
A project plan: one row per task against days, progress filled in, milestones as diamonds, optional group rows with a
bracket, weekend shading and a today line. Finish → start arrows bend around the bars and follow them live. Drag a bar
to move it or an end to change its length (whole days, with the new dates on a tag); tasks that wait for it are pushed
along (`onConflict: 'push'`) or the arrow turns red (`'warn'`). Long plans scroll sideways inside the chart with the
names fixed on the left. On phones a sideways drag on a bar moves it, a vertical swipe scrolls the page.
```js
import { gantt } from '@gecko-ui-kit/components'

const plan = gantt(document.querySelector('#plan'), {
  tasks: [
    { id: 'design', name: 'Page designs', start: '2026-12-09', end: '2026-12-14', progress: 40, group: 'Design', who: 'Mint' },
    { id: 'build', name: 'Front end', start: '2026-12-15', end: '2026-12-22', deps: ['design'], group: 'Build', color: '#0f9f9a' },
    { id: 'live', name: 'Go live', start: '2026-12-29', milestone: true, deps: ['build'] },
  ],
  onChange: (tasks, moved) => api.patch('/plans/launch', { tasks }),
  onOpen: (task) => openTask(task.id),
})
// plan.tasks · plan.set(tasks) · plan.update(opts) · plan.scrollTo(date) · plan.from · plan.to · plan.destroy()
```
Dates are `YYYY-MM-DD` and both days count (`end` is the last day of work). Options: `from`, `to` (default: from the
tasks, whole weeks), `dayWidth` (zoom, px), `readOnly`, `onConflict` (`'push'`), `groups` (true), `links` (true),
`today` (a date or false), `scrollToToday` (true), `locale` (`'en-GB'`), `labelWidth`, `sub(task, days)`, `words: {
chart, task, today, milestone, day, days, done, tasks(n), pushed(n), late(name), hint, week(start, end) }`. Keyboard:
← / → move a focused bar a day, Shift + ← / → change its end, Enter opens it. CSS: `--gk-gt-day`, `--gk-gt-label`,
`--gk-gt-row`, `--gk-gt-max-h` (then the header sticks while the rows scroll).

## Ad slot
A place on a page where an ad shows. The box keeps its size from the start, so the page never jumps. It asks for the
ad only when you scroll near it (a calm shimmer waits there), then the ad fades and rises in. No ad: a house ad
("Advertise here") or the slot folds away. A small "Ad" / "Sponsored" tag says what it is, and links get
`rel="sponsored noopener"`.
```js
import { adSlot } from '@gecko-ui-kit/components'

const slot = adSlot(document.querySelector('#ad-top'), {
  size: 'leaderboard',                    // a 320×100 banner when the space is narrow
  load: ({ fit }) => fetch('/api/ads?size=' + fit).then((r) => (r.ok ? r.json() : null)),
  fallback: { href: '/advertise', text: 'Advertise here' },
  onImpression: (info) => track('ad_view', info.creative.id),   // ½ on screen for 1 s, once
  onClick: (info) => track('ad_click', info.creative.id),
})
// slot.loaded · slot.state · slot.creative · slot.reload() · slot.update(opts) · slot.destroy()
```
Sizes: `leaderboard` (728×90), `mobile-banner` (320×100), `rectangle` (300×250, default), `skyscraper` (300×600),
`billboard` (970×250, fluid when narrow), `infeed` (a card the size of the listing cards beside it) or `{ w, h }`.
`load(info)` returns (or resolves to) `{ html }`, `{ image, href, title, alt, text, brand, cta }` or `null`.
Options: `fallback` (`null` = fold away, a creative, or `{ href, text, sub }`), `lazy` (true), `margin` (`'200px'`),
`label` (true, a text, or false), `target`, `index`, `words: { ad, sponsored, loading, advertise, advertiseSub }`,
`onLoad(info)`, `onError(err)`. Every callback gets `info = { size, fit, index, creative, house, slot, href, event }`.

## Listing card
One thing for rent in a marketplace: photos you swipe (or drag with a mouse, or flip with the arrows) inside the card,
title, price per day, stars, place and distance, a heart to save it, and "Promoted" / "Instant book" tags. The whole
card is one link, while the heart and arrows stay their own buttons. It lifts a little under a mouse.
```js
import { listingCard, bindAll, bindListing } from '@gecko-ui-kit/components'

list.innerHTML = items.map((it) => listingCard({ ...it, format: (n) => '฿' + n.toLocaleString() })).join('')
bindAll(list)                                   // or, with callbacks:
bindListing(list.firstElementChild, {
  onSave: (saved, id) => api.save(id, saved),   // a failed promise puts the heart back
  onOpen: (id, e) => { e.preventDefault(); router.push('/rent/' + id) },
})
// card.saved · card.setSaved(on) · card.promoted · card.setPromoted(on) · card.go(i) · card.next() · card.prev() · card.destroy()
```
Options: `id`, `href`, `title`, `photos` (URLs or `{ src, alt }`), `price`, `unit` (`'day'`), `rating`, `reviews`,
`location`, `distance` (km or a text), `badges` (`'instant'`, `'new'`, a text or `{ text, icon, tone }`), `promoted`,
`saved`, `layout` (`'grid'` or `'row'`), `heading` (3), `ratio` (`'4/3'`), `format(n)`,
`words: { save, prev, next, photos, photo, promoted, instant, new, per, units, rated, reviews, distance }`.
`bindListing` also takes `onPhoto(index)`.

## Listings with ads
A grid of listing cards that fits any screen, with an infeed ad after the first few cards and then every few. More
cards load near the end (or with a "Load more" button) behind skeleton cards, and rise in one after another.
```js
import { listingGrid } from '@gecko-ui-kit/components'

const feed = listingGrid(document.querySelector('#feed'), {
  load: (page) => fetch(`/api/listings?page=${page}`).then((r) => r.json()),   // [] = the end
  card: { format: (n) => '฿' + n.toLocaleString() },
  loadAd: (n) => getAd('infeed', n),
  adFirst: 3, adEvery: 6,
  onOpen: (id, e) => { e.preventDefault(); router.push('/rent/' + id) },
})
// feed.items · feed.page · feed.loading · feed.done · feed.more() · feed.append(items) · feed.reset(items?) · feed.update(opts) · feed.destroy()
```
Options: `items` (page 1 on hand), `auto` (true; false = a button), `margin` (`'400px'`), `skeletons` (3), `layout`
(`'grid'` or `'row'`), `min` (240, the smallest card width), `render(item, i)` (your own card), `ad` (more adSlot
options), `words: { more, loading, end, error, retry, loaded, empty }`, `onSave`, `onLoad(items, page)`,
`onAdImpression(info)`, `onAdClick(info)`.

## Boost picker
The seller buys a promotion for a listing. Package cards (days, price, price per day, a tag such as "Popular") with a
coloured rim that stretches across to the one you pick, the start and end dates, a pay button that shows busy and
then done, and a live preview of the listing card that gains its "Promoted" tag and the extra views to expect.
```js
import { boostPicker } from '@gecko-ui-kit/components'

const boost = boostPicker(document.querySelector('#boost'), {
  plans: [
    { id: '3d', days: 3, price: 49, reach: 2 },
    { id: '7d', days: 7, price: 99, tag: 'Popular', reach: 3 },
    { id: '30d', days: 30, price: 299, tag: 'Best value', reach: 4 },
  ],
  value: '7d',
  listing: myListing,                       // listingCard() options for the preview
  format: (n) => '฿' + n.toLocaleString(),
  onBuy: (plan) => api.boost(myListing.id, plan.id),   // a promise: busy until it settles
})
// boost.value · boost.plan · boost.set(id) · boost.setStart(date) · boost.update(opts) · boost.card · boost.destroy()
```
Options: `start` (a Date or `'2026-12-08'`; today), `locale`, `formatDate(d)`, `onChange(id, plan)`,
`words: { plans, days, perDay, starts, ends, total, buy, pick, busy, done, failed, preview, reach, now, boosted }`.
Plans may have a `note`. The packages are a radio group (the arrow keys move the choice).

## Ad booking
An advertiser books a spot on your site on one card: tap a spot on a small wireframe of the page (header banner,
side box, in-feed, footer) — a soft highlight glides to it and it glows — then pick a first and a last day on a
calendar where sold-out days are struck through and nearly full days say “1 left”. The days between fill in like
ink, a range may not run over a sold-out day, and the total (days × price) rolls digit by digit. “Book” hands it all
to `onBook`, which may return a promise (the button waits, then shows a tick, or shakes and says it failed). On a
narrow box the map sits above the calendar.
```js
import { adBooking } from '@gecko-ui-kit/components'

const ab = adBooking(document.querySelector('#ad-space'), {
  placements: [
    { id: 'top', label: 'Header banner', price: 1200, size: '728 × 90', area: 'top' },
    { id: 'feed', label: 'Between listings', price: 900, size: 'Card', area: 'feed', capacity: 3 },
  ],
  booked: (spot) => fetch(`/api/ads/${spot}/sold`).then((r) => r.json()),   // ['2026-12-12', …] or { '2026-12-12': 2 }
  minDays: 3,
  format: (n) => '฿' + n.toLocaleString(),
  onChange: (value, { days, total }) => …,                 // value = { placement, from, to }
  onBook: (order) => fetch('/api/ads/book', { method: 'POST', body: JSON.stringify(order) }).then((r) => r.ok),
})
ab.value; ab.total; ab.days; ab.set({ placement: 'top', from: '2026-12-22', to: '2026-12-26' }); ab.refresh(); ab.destroy()
```
Options: `area` is `top`, `side`, `feed` or `bottom`; `booked` may also be a map `{ [spotId]: dates }` or one array for
every spot (a date listed twice = 2 sold); `capacity` (1, or per spot): ads per spot per day, partly sold days say
“2 left”; `minDays` (1), `maxDays` (0 = no limit), `min` (today), `max`, `locale` ('en-GB'), `weekStart` (1),
`words` for every text. Handle: `value`, `total`, `days`, `set(value)` (no onChange; `null` clears), `update(opts)`,
`refresh()`, `go(month | ±1)`, `destroy()`. CSS: `--gk-adb-c`, `--gk-adb-sold`.

## Review summary
The big average with five stars filled to the exact fraction, the number of reviews and five bars (5★ → 1★) that
grow to their share when they scroll into view. Each bar is a button: tap it to show only those reviews, tap again
to show all (the bar lights up, the others dim). Optional sub-scores show as small meters.
```js
import { reviewSummary } from '@gecko-ui-kit/components'

const rs = reviewSummary(document.querySelector('#reviews'), {
  counts: { 5: 96, 4: 22, 3: 6, 2: 2, 1: 2 },              // or reviews: [{ stars: 5 }, …]
  aspects: [{ label: 'Cleanliness', score: 4.8 }, { label: 'Value', score: 4.4 }],
  onFilter: (stars) => showReviews(stars),                 // null = all
})
rs.update({ counts }); rs.setFilter(4); rs.filter; rs.average; rs.total; rs.destroy()
```
Options: `average` (your own; default from the counts), `aspectMax` (5), `filter` (start value), `filterable` (true),
`barText` (`'count'` or `'percent'`), `locale`, `words: { label, reviews, outOf, filterBy, bar, showing, all, aspects,
aspect }`. CSS: `--gk-rvs-star`, `--gk-rvs-bar`, `--gk-rvs-on`.

## Photo order
A listing's photos in a grid you arrange. Drag a photo (long-press on a phone) and the others glide out of its way; the
first photo is the cover and “Make cover” flies any photo there. Removing one shrinks it away and an Undo chip waits a
few seconds. New photos (the + tile, or files dropped from the desktop) show a progress bar on their tile while your
upload runs, and Retry if it fails. Keyboard: arrows move between photos, Alt + arrows (or Enter, arrows, Enter) move
the photo, Delete removes it.
```js
import { photoOrder } from '@gecko-ui-kit/components'

const photos = photoOrder(document.querySelector('#photos'), {
  value: listing.photos,                                            // [{ id, url, name }], [0] is the cover
  max: 8, maxSize: 10, accept: 'image/*',                           // MB per photo
  upload: (file, onProgress) => api.uploadPhoto(file, onProgress),  // → Promise<url> (or { url, id })
  onChange: (list) => save({ photos: list }),
})
// photos.photos · photos.items · photos.busy · set(list) · add(files) · remove(id) · move(id, i) · makeCover(id)
// retry(id) · undo() · open() · destroy()
```
Options: `undo` (5000 ms; 0 = none), `cover` (true), `words: { add, empty, hint, cover, makeCover, remove, removed,
undo, retry, failed, uploading, tooBig, wrongType, tooMany, … }`, `onReject(file, 'type'|'size'|'count')`,
`onError(photo, error)`. Without `upload` new photos keep a local URL. Photos still uploading are not in the value yet.
`set()` with the same list does nothing. CSS: `--gk-pord-size` (120px), `--gk-pord-ratio` (4 / 3), `--gk-pord-gap`.

## Ad stats
How an ad or a promoted listing is doing, on one card. Impressions, clicks, click rate and (when you pass spend) the
spend and cost per click count up when the card is seen, each with ▲ / ▼ against the previous period (green when
better; for cost per click, lower is better). A small chart: daily impressions as an area whose line draws itself in,
clicks as bars or a second line; point at it, drag a finger, or use the arrow keys for each day. Below: a status pill
and “Day 4 of 7 · 3 days left” over a bar that fills, and optional Pause / Resume and Extend buttons.
```js
import { adStats } from '@gecko-ui-kit/components'

const ad = adStats(document.querySelector('#boost'), {
  title: 'Boost: Honda Click 125', sub: 'Phuket',
  daily: [{ date: '2026-12-01', impressions: 820, clicks: 31, spend: 74 }, …],
  previous: { impressions: 9480, clicks: 294, spend: 948 },   // or compare: [...rows of the period before]
  start: '2026-11-30', end: '2026-12-13',
  format: (n) => '฿' + n.toLocaleString(),
  actions: ['pause', 'extend'],
  onAction: (id) => api.campaign(boost.id, id),               // a promise: the button waits; pause ↔ resume then flips
})
ad.update({ daily: fresh })   // numbers count from where they were, the chart morphs
```
Options: `spend` (a total), `today`, `status` (`running`, `paused`, `ended`, `scheduled`; null = from the dates),
`clicksAs` (`'bars'` | `'line'`), `chart` (true), `number(n)`, `date(d)`, `words`. Handle: `totals`, `status`,
`update(opts)`, `destroy()`. CSS: `--gk-ads-c`, `--gk-ads-c2`, `--gk-ads-h` (120px).

## Seller badge
Who you would rent from: photo or initials, name, a Verified seal that says what was checked (on hover and on focus), a
level tag (“Top lender”), rating, rentals and reply time. `'row'` for a listing page, `'card'` for a profile with a
Contact button and a Follow heart. When it first comes into view the tick draws itself and the numbers count up.
```js
import { sellerBadge, bindAll } from '@gecko-ui-kit/components'

box.innerHTML = sellerBadge({ name: 'Somchai P.', photo: owner.photo, verified: true, level: 'top',
  rating: 4.9, reviews: 128, rentals: 312, reply: 45 /* minutes */, since: 2021, layout: 'card' })
bindAll(box)   // or bindSeller(el, { …, onContact, onFollow })
```
Options: `initials`, `tone`, `href`, `location`, `actions` (card: `['contact', 'follow']`, or `{ id, label, icon,
primary }`), `following`, `words: { verified, verifiedHint, levels: { top }, reviews, rentals, since, reply, contact,
follow, following }`. `bindSeller(el, { onContact, onFollow(on) /* a failed promise puts the heart back */, onAction })`
returns `{ following, setFollowing(on), update(opts), destroy() }`; buttons also send a bubbling `seller:action` event.

## Status tracker
Where something is on its way through a few stages, like a parcel tracker: a rental (Booked → Picked up → In use →
Returned), a delivery, a repair. Stages behind are ticked, the current one has a softly breathing dot, and when it
moves on the line fills and the dot travels to the next stage, ticking each stage it passes. A stage can be late
(`flag: 'warn'`) or have a problem (`flag: 'bad'`) with a short note, and can show an "expected by" time. It lies in a
row when there is room and stands up as a list on narrow boxes (it measures itself). An ordered list with
`aria-current="step"`; moves are announced.
```js
import { tracker } from '@gecko-ui-kit/components'

const status = tracker(document.querySelector('#status'), {
  stages: [
    { id: 'booked', label: 'Booked', time: 'Mon 10:24' },
    { id: 'out', label: 'Picked up', time: 'Tue 09:12', flag: 'warn', note: '25 min late' },
    { id: 'use', label: 'In use', expected: 'Fri 18:00' },
    { id: 'back', label: 'Returned' },
  ],
  value: 'use',
})
status.set('back')   // the dot travels there
// status.value · status.index · status.stage · status.next() · status.prev() · status.update(opts) · status.destroy()
```
Stage fields: `id`, `label`, `time`, `sub`, `expected` (shown until the stage is done), `flag` (`'warn'` | `'bad'`),
`note`. Options: `value` (the current stage id), `finish` (true: the last stage, once reached, is ticked),
`direction` (`'auto'`, `'horizontal'`, `'vertical'`), `minStage` (120 px per stage for a row), `size` (`''` | `'sm'`),
`words: { label, done, now, todo, warn, bad, expected, moved }` (`{time}`, `{label}` filled in),
`onChange(id, stage)` (after `next()` / `prev()`; `set()` is quiet unless `{ silent: false }`).

## Segmented progress
A row of short bars, one per step, like the bars on top of a story: finished steps full, the current one filling, the
rest empty. The current bar fills to a share you give, or by itself over `duration` seconds (then the next starts;
`onStep`, `onEnd`, pause / play, a pause button comes with it). The “Step 2 of 4” label rolls its number; with `jump`
each bar is a button (arrow keys, Home, End). One `role="progressbar"`, updated per step, not per frame.
```js
import { segProgress } from '@gecko-ui-kit/components'

// a booking in steps
const progress = segProgress(document.querySelector('#progress'), {
  steps: ['Bike', 'Dates', 'Extras', 'Pay'],
  value: { index: 1, fraction: 0.4 },
  jump: true,
  onChange: ({ index }) => showStep(index),
})
progress.next()

// a photo story
const story = segProgress(bars, { count: photos.length, duration: 4, look: 'media', label: false, onStep: showPhoto, onEnd: close })
// story.value ({ index, fraction }) · story.index · story.playing · story.ended · story.set(v) · story.prev()
// story.play() · story.pause() · story.update(opts) · story.destroy()
```
Options: `count` (4) or `steps` (names), `value` (index or `{ index, fraction }`), `duration` (0 = you set the fraction),
`autoplay` (true), `loop` (false), `jump` (false), `label` (true), `toggle` (pause button; default on with a duration),
`look` (`''` | `'media'` for white bars on a photo), `size` (`''`, `'sm'`, `'lg'`),
`words: { step, label, steps, goTo, pause, play }` (`{n}`, `{total}` filled in), `onStep(index)`, `onEnd()`,
`onChange({ index, fraction })` (when the step changes). CSS: `--gk-sgp-h`, `--gk-sgp-gap`, `--gk-sgp-c`, `--gk-sgp-bg`.

## Profile completeness
“Your profile is 60% complete”: a ring that fills and counts to the share done, the things that make up the whole with
their weight (done ones ticked and softly struck through, missing ones buttons that call `onPick(item)`), and a hint
for the next best thing (“Upload your ID card: +30%”). When one gets done the tick pops, the ring fills and the hint
moves on. At 100% the ring turns green with a glow and a little confetti, then the card folds to a compact “Complete”
badge that can be opened again.
```js
import { completeness } from '@gecko-ui-kit/components'

const profile = completeness(document.querySelector('#profile'), {
  items: [
    { id: 'phone', label: 'Verify your phone', weight: 15, done: true },
    { id: 'photo', label: 'Add a profile photo', weight: 25, sub: 'Renters book faces they can see' },
    { id: 'id', label: 'Upload your ID card', weight: 30 },
  ],
  onPick: (item) => openForm(item.id),
})
profile.complete('photo')   // when the form is saved
// profile.value (items) · profile.percent · profile.folded · profile.set(items) · profile.fold(on) · profile.update(opts) · profile.destroy()
```
Weights are shares of the total (they need not add up to 100). Options: `title`, `size` (ring px, 64), `hint` (true),
`celebrate` (true), `fold` (true), `foldDelay` (1.4 s), `words: { title, pct, next, gain, done, todo, complete, allDone,
show, hide }` (`{p}`, `{label}` filled in), `onChange(items)` (after `complete`), `onComplete()`. Uses `ring()` and
`confetti()` from motion.

## Goal & budget bar
An amount on its way to a target: sales, savings, a budget. The amount counts up while the bar fills; milestone
markers light up (with a pop) as the fill passes them; an optional ghost bar shows where you should be by today and
the line on the right says ahead or behind. Past the target, `mode: 'goal'` turns green and celebrates, `mode:
'budget'` turns amber from `warnAt` and red past 100% with the extra striped past the budget line (the scale grows so
it fits, and the markers glide left). Labels under the bar never overlap (a second row when needed).
```js
import { goalBar } from '@gecko-ui-kit/components'

const income = goalBar(document.querySelector('#income'), {
  title: 'December rental income',
  value: 42500, target: 60000,
  milestones: [{ at: 20000, label: 'Bronze' }, { at: 40000, label: 'Silver' }],
  expected: 30000,
  format: (n) => '฿' + Math.round(n).toLocaleString(),
  onReach: () => toast('Goal reached!'),
})
income.set(47500)   // counts and fills
// income.value · income.update({ target, milestones, expected, mode, … }) · income.destroy()
```
Options: `mode` (`'goal'` | `'budget'`), `warnAt` (0.8), `showTarget` (true), `celebrate` (true), `words: { label, of,
toGo, reached, overGoal, left, overBudget, target, budget, expected, ahead, behind, onPlan, underPlan, overPlan }`
(`{amount}`, `{target}` filled in), `onMilestone(m)`, `onOver(value)` (budget), `onChange(value)` (after
`set(n, { silent: false })`). A `role="progressbar"` whose text says amount, target, share and state.

## Upload queue
One panel for many uploads at once, wherever the files come from (a picker, a drop zone, the camera). It is not a drop
zone: you give it files with `add()` and your own upload function. It runs `parallel` uploads at a time and the rest
wait as “Queued”. The header sums it up (“Uploading 3 of 8 · 45%”, one bar, size done, speed, time left) with pause all /
resume all, cancel all and an arrow that folds the list. Each row has an icon for the file type, its own bar and speed,
pause / resume, Retry when it failed, and remove. Finished rows pop a tick, then fold into a “5 done” group.
```js
import { uploadQueue } from '@gecko-ui-kit/components'

const queue = uploadQueue(document.querySelector('#uploads'), {
  // report progress, stop when the signal aborts (pause, remove, cancel all)
  upload: (file, { progress, signal, resumeFrom }) => api.upload(file, { onProgress: (e) => progress(e.loaded, e.total), signal }),
  parallel: 2,
  onDone: (items) => saveListing(items.filter((i) => i.status === 'done').map((i) => i.result.url)),
})
picker.addEventListener('change', () => queue.add(picker.files))   // Files, or [{ name, size, type }]
```
Options: `parallel` (2), `fold` (true), `foldDelay` (1200 ms), `collapsed` (false), `format(bytes)` (sizes and speeds),
`words` (every text, e.g. `uploading(k, n, pct)`, `allDone(n)`, `queued`, `pauseAll`, `doneGroup(n)`; see the file),
`onChange(items)` (added, removed or status changed), `onProgress(items, { pct, done, total, speed, left })` (at most
once a frame), `onDone(items)`, `onError(item, error)`.
Items: `{ id, name, size, type, kind, status, progress, error, result, file }`, status `queued` · `uploading` · `paused` ·
`done` · `error`. Handle: `value` / `items`, `busy`, `add(files)`, `pause(id)`, `resume(id)`, `retry(id)`, `remove(id)`,
`pauseAll()`, `resumeAll()`, `cancelAll()`, `clearDone()`, `collapse(on)`, `update(opts)`, `destroy()`. Without
`upload`, drive rows yourself: `progress(id, f)`, `done(id, result)`, `fail(id, message)`.
Pausing aborts the upload and frees its slot; resuming starts it again and passes `resumeFrom` (0…1) so your server
can carry on if it supports that. Screen readers hear when a file is done or fails and when all are finished.

## Usage bar
How much of a limit is used, and by what: one bar of coloured parts with a legend (colour, name, amount) and a summary,
“2.4 GB of 15 GB used · 12.6 GB left”. The parts grow in from the left one after another; pointing at or tabbing to a
legend item lights up its part and dims the rest (and pointing at a part lights its legend item). From `warnAt` the
summary turns warm; over the limit it turns red, says how much over, and the parts share the whole bar.
```js
import { usageBar } from '@gecko-ui-kit/components'

const storage = usageBar(document.querySelector('#storage'), {
  title: 'Storage',
  parts: [{ id: 'photos', label: 'Photos', value: 4.6e9 }, { id: 'video', label: 'Video', value: 3.2e9 }, { id: 'docs', label: 'Documents', value: 1.3e9 }],
  total: 15e9,
})
storage.set(newParts)   // the parts glide to their new sizes
```
Options: `parts` (the value: `[{ id, label, value, color }]`; colours default to the kit's hues), `total` (0 = no
limit), `warnAt` (0.85), `format(n)` (default `formatBytes`: KB / MB / GB; pass your own for credits, baht, minutes…),
`title`, `size` (`'sm'`, `''`, `'lg'`), `legend` (true), `summary` (true), `percent` (false), `words: { label, used(used,
total), usedOnly(used), left(n), over(n), full, free, part(label, amount, pct) }`, `onSelect(part)` (legend items become
buttons). Handle: `value`, `used`, `state` (`ok` · `warn` · `over`), `set(parts)`, `update(opts)`, `highlight(id | null)`,
`destroy()`. Also exported: `formatBytes(n)`. The bar is a `role="img"` whose name lists every part and its share.

## Time left
A ring that empties as a span of time runs out (a rental from pick-up to return, a booking hold), with the time left
in the middle: “2d 4h”, “2h 15m”, then “14:59” under an hour, down to “0:45”, and a label below (“Until 6:00 PM”). It
turns warm at `warnAt` and red at the end; after the end it counts the time late (“+12m late”) on a red ring that
breathes once a minute. `update({ end })` (e.g. “extend rental”) sweeps the ring back. Built on `ring()`; where
[Countdown](#countdown) counts digits to a moment, this shows how much of a span is used up and how late it is.
```js
import { timeLeft } from '@gecko-ui-kit/components'

const due = timeLeft(document.querySelector('#due'), {
  start: rental.pickedUpAt, end: rental.returnBy,   // Date, string or ms
  onWarn: () => notify('Due back soon'), onEnd: () => markLate(rental),
})
due.update({ end: rental.returnBy + 30 * 60e3 })     // extended: the ring sweeps back
```
Options: `now` (a function, or a moment in ms that the clock then runs on from; for tests and demos), `warnAt` (0.15 of
the span; a number above 1 means ms left), `overtime` (true; false stops at “Time's up”), `size` (`'sm'`, `'md'`,
`'lg'`), `label` (text, `false`, or `words.label(time)` by default), `locale`, `timeFormat(date)`, `words: { units: { d,
h, m, s }, left, late, ended, over(t), label(time), days(n), hours(n), minutes(n), lessThanMinute, leftLong(t),
lateLong(t), warnSay(t), endSay }`, `onWarn()`, `onEnd()`, `onOvertime(msLate)` (once a minute while late),
`onTick(msLeft)`. Handle: `left` (ms, below 0 when late), `state` (`normal` · `warn` · `over` · `ended`), `fraction`,
`update(opts)`, `stop()`, `start()`, `destroy()`. A `role="timer"` whose name changes at most once a minute; turning warm
and running out are announced once. `onWarn` / `onEnd` fire when the time crosses the line, not when it starts past it.

## Book bar
The bar that sticks to the bottom of a listing on a phone: the price per day (an old price struck through), the picked
dates (“Add dates” when none) and a Book button with the total. Give it `watch` (the booking box on the page) and it
slides up only while that box is scrolled out of sight, and away again when it comes back. Book waits for `onBook`
(a promise is fine): the button spins, then shows a tick, or shakes and says it failed. While a fixed bar shows, the
page gets `--gk-bookbar-h` so you can add room at the bottom.
```js
import { bookBar } from '@gecko-ui-kit/components'

const bar = bookBar(document.querySelector('#book-bar'), {
  price: 250, unit: 'day', note: 'Free cancellation',
  watch: '#booking-box',                       // show only while the booking box is out of sight
  onDates: () => datePicker.open(),
  onBook: () => api.book(listing.id),          // a promise; reject or false = failed
})
bar.update({ dates: { start, end }, total: 1000 })   // after picking dates: "Book · ฿1,000"
```
Options: `price`, `unit` (`'day'` · `'night'` · `'hour'` · `'week'` · `'month'` or any word), `was`, `dates` (a ready
label or `{ start, end }`), `count` (`'days'` or `'nights'`), `total`, `note`, `cta`, `watch`, `root` (the scrolling box
`watch` is in), `below` (768: only narrower screens; 0 = always), `fixed` (true; false = the bottom of `el`'s positioned
parent), `open` (without `watch`), `format(n)`, `locale`, `words: { label, per(unit), units, was(p), addDates,
changeDates(text), book, bookTotal(t), busy, done, failed }`, `onBook(bar)`, `onDates(bar)`, `onShow(bar)`,
`onHide(bar)`. Handle: `shown`, `show()`, `hide()`, `update(opts)`, `el`, `destroy()`.

## Booking request
The owner's card for a new rental request: who is asking (avatar, rating, trips, “ID checked”), the listing, the dates,
what the renter pays and what the owner earns, their message, and a bar that empties until the answer is due
(“Answer within 9 h 42 min”; warm near the end, minutes and seconds in the last 10 minutes). Accept and Decline wait
for your callbacks; Decline first asks why (reason chips, or none when `reasons: []`). The card then settles into
Accepted, Declined (with the reason) or Expired.
```js
import { bookingRequest } from '@gecko-ui-kit/components'

const req = bookingRequest(document.querySelector('#request'), {
  renter: { name: 'Anna K.', rating: 4.9, trips: 12, verified: true },
  listing: { title: 'Automatic scooter 125cc', image: '/bike.jpg' },
  dates: { start: '2026-12-12', end: '2026-12-15' }, total: 1000, earn: 900,
  message: 'Hi! Could I pick it up at 9?',
  sentAt: request.createdAt, expiresAt: request.answerBy,
  onAccept: () => api.accept(request.id),
  onDecline: (reason) => api.decline(request.id, reason),
})
```
Options: `renter: { name, tone, rating, trips, verified, image }`, `listing: { title, image }`, `dates`, `count`,
`total`, `earn`, `message`, `sentAt`, `expiresAt`, `now` (a function or a starting moment, for tests and demos),
`warnAt` (0.25), `reasons`, `status` (`'pending'` · `'accepted'` · `'declined'` · `'expired'`), `format(n)`, `locale`,
`words` (every line, plus `reasons`), `onAccept(req)`, `onDecline(reason, req)`, `onMessage(req)`, `onExpire(req)`,
`onChange(status, req)`. Handle: `status`, `reason`, `set(status, { reason, animate })`, `update(opts)`, `el`,
`destroy()`. Status changes are announced.

## Compare tray
A tray at the bottom of a results page with a few places (3 by default). `add(item, fromEl)` flies a small picture of the
listing from the card the user tapped into its place along a curve. When the tray is full it gives a little shake and
says so (`onFull`). Each item has a remove button; Compare turns on from `minimum` items. The tray hides when it is
empty.
```js
import { compareTray } from '@gecko-ui-kit/components'

const tray = compareTray(document.querySelector('#compare'), {
  max: 3,
  onCompare: (items) => router.go(`/compare?ids=${items.map((i) => i.id).join(',')}`),
})
card.querySelector('.compare-btn').onclick = (e) =>
  tray.toggle({ id: bike.id, title: bike.name, image: bike.photo, sub: '฿250 / day' }, e.currentTarget.closest('.card'))
```
Options: `items` (`[{ id, title, image, sub }]`), `max` (3), `minimum` (2), `fixed` (true; false = where `el` is),
`words: { label, title, count(n, max), empty(i), remove(t), clear, go(n), full(max), added(t, n, max), removed(t, n,
max) }`, `onChange(items, tray)`, `onCompare(items, tray)`, `onFull(item, tray)`. Handle: `items`, `has(id)`,
`add(item, fromEl?)`, `remove(id)`, `toggle(item, fromEl?)`, `clear()`, `set(items)`, `update(opts)`, `el`, `destroy()`.

## Saved search
“Tell me when something new matches this search.” A small “Save search” button with a bell grows into a panel: the
filters as chips, how often (Instant · Daily · Weekly) and a name. Saved, the panel shrinks back into the button, now
filled in (“Alert on · Daily”) with a ring of the bell and a count of new matches. Tapping it again changes how often or
turns the alert off. Escape or Cancel closes without saving.
```js
import { savedSearch } from '@gecko-ui-kit/components'

const alert = savedSearch(document.querySelector('#save-search'), {
  filters: ['Scooter', 'Chiang Mai', '฿200–800'],
  onSave: ({ frequency, name }) => api.saveSearch({ query, frequency, name }),
  onRemove: () => api.removeSearch(query),
})
alert.update({ newCount: 3 })   // "3 new" pops onto the button
```
Options: `filters`, `name` (default: the filters joined), `value` (`null` or `{ frequency, name }`), `frequencies`
(`['instant', 'daily', 'weekly']`), `frequency` ('daily'), `newCount`, `words` (every line, plus `frequencies`),
`onSave({ frequency, name }, ss)`, `onRemove(ss)`, `onChange(value, ss)`, `onOpen(ss)`, `onClose(ss)`. Handle: `value`,
`open`, `show()`, `hide()`, `set(value)`, `update(opts)`, `el`, `destroy()`.

## Make an offer
Offer a lower price to the owner. The amount is a big number that rolls as it changes (− / + and quick “−5 %”, “−10 %”
chips, or type it). Under it a bar shows how likely the owner says yes, in three zones: very likely, good chance, the
owner may counter. Below the owner's lowest price (`min`, never shown as a number) Send stays off. After Send the box
waits; `setStatus('countered', { amount })` shows the owner's price with Accept / Offer again, and it can end Accepted or
Declined.
```js
import { offerBox } from '@gecko-ui-kit/components'

const offer = offerBox(document.querySelector('#offer'), {
  asking: 250, unit: 'day', units: 7, min: 200,
  onSend: ({ amount, message }) => api.sendOffer(listing.id, amount, message),
  onAccept: (amount) => api.acceptCounter(listing.id, amount),
})
socket.on('counter', (p) => offer.setStatus('countered', { amount: p }))
```
Options: `asking`, `unit`, `units` (the total = offer × units; 1 hides it), `value` (default 10 % below asking), `min`,
`strict` (true), `step`, `chips` (`[5, 10, 15]`), `message` (true), `status` (`'draft'` · `'sent'` · `'countered'` ·
`'accepted'` · `'declined'`), `counter`, `format(n)`, `locale`, `words` (every line, plus `zones`), `onChange(amount, {
zone, total }, offer)`, `onSend({ amount, total, message }, offer)`, `onAccept(amount, offer)`, `onAgain(offer)`. Handle:
`value`, `zone` (`great` · `good` · `low` · `tooLow`), `status`, `set(amount)`, `setStatus(status, { amount })`,
`update(opts)`, `el`, `destroy()`.

## Slot bid
Bid for a ranked ad spot (the top places in search results). A ladder shows the places with the other daily bids
(no names) and the views each place gets; your row slides up and down the ladder as you change your bid, and below the
last place a line marks “Not shown”. It tells you where you'd be, about how many views a day, and how much more gets
you one place higher (a button bids exactly that). Pick how many days for the total, then Place bid.
```js
import { slotBid } from '@gecko-ui-kit/components'

const bid = slotBid(document.querySelector('#bid'), {
  bids: [120, 95, 80, 60, 40], spots: 5,
  views: [1800, 1100, 700, 450, 250],
  value: 100, min: 20, max: 300, step: 5, days: 7,
  label: 'Search results · "scooter" · Chiang Mai',
  onSubmit: ({ bid, days, total }) => api.placeBid(slot.id, bid, days),
})
```
Options: `bids`, `spots` (5), `views` (an array by place or `(rank) => n`), `value`, `min`, `max`, `step`, `days` (7;
null = no days or total), `dayChoices` (`[3, 7, 14, 30]`; empty = fixed), `label`, `format(n)`, `locale`, `words` (every
line), `onChange(bid, { rank, views, total, days }, sb)`, `onSubmit({ bid, rank, views, days, total }, sb)`. Handle:
`value`, `rank` (0 when not shown), `days`, `set(bid)`, `update(opts)`, `el`, `destroy()`. Moving to a new place is
announced.
