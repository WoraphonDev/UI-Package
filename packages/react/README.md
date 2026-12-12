# @gecko-ui-kit/react

Every [Gecko UI Kit](https://woraphondev.github.io/UI-Package/playground/) piece as a React component: buttons, forms,
pickers, data display, charts, text and scroll motion, overlays and the app shell. Made for Next.js (App Router):
every component renders on the server and wakes up in the browser, and comes with TypeScript types.

```bash
npm install gsap @gecko-ui-kit/react
```
It brings the other Gecko packages with it. `react` and `react-dom` 18 or newer come from your app.

## Names that are the same everywhere

Learn these once; every piece that has the thing uses the same name (the older names still work):
- `ref.current.el`: the piece's element, on every handle (some also have the older `root`).
- `destroy()`: take it away (React calls it for you on unmount).
- `set(value)`: change the value from code, without calling `onChange`.
- `setItems(list)`: replace the whole list (DataGrid, Kanban, Calendar, VirtualList, MultiSelect, Combobox,
  MentionInput, SpeedDial; the same as their `setRows` / `setCards` / `setEvents` / `update` / `setOptions` /
  `setPeople` / `setActions`).
- `update(options)`: change options in place, where a piece offers it.
- `onOpenChange(open)`: anything that opens and closes tells you with this (Modal, Drawer, Popover, Menu,
  ContextMenu, CommandPalette, Tour, Lightbox, LightboxGallery, HoverCard, ShareButton, ReportButton, ReportDialog,
  SplitButton, SpeedDial, Burger, ExpandSearch, CardExpand, SavedSearch), next to the callbacks it already had.
  Pieces opened by an `open` prop (Modal, Drawer, CommandPalette, Tour, Lightbox, ReportDialog) call it with `false`
  when they close themselves, so `open={open} onOpenChange={setOpen}` is all they need.

## Set up (Next.js)

Load the CSS once, in the root layout, in this order:

```tsx
// app/layout.tsx
import '@gecko-ui-kit/tokens/style.css'      // variables + small reset (first)
import '@gecko-ui-kit/motion/motion.css'
import '@gecko-ui-kit/components/style.css'
import '@gecko-ui-kit/overlays/style.css'
import '@gecko-ui-kit/shell/style.css'       // only if you use the app shell
import './globals.css'                       // your own styles last
```

Then use the components anywhere, in server or client components:

```tsx
// app/bikes/page.tsx
import { Card, Tag, Button } from '@gecko-ui-kit/react'

export default function Bikes() {
  return (
    <Card title="Honda Click 125" sub="Plate 1กข 1234" right={<Tag tone="good">Available</Tag>}>
      <Button variant="primary" icon="calendar">Book</Button>
    </Card>
  )
}
```

Pieces you control with state need a client component, as usual in Next.js:

```tsx
'use client'
import { useState } from 'react'
import { Segmented, DateRange, toast } from '@gecko-ui-kit/react'

export function BookingFilters() {
  const [view, setView] = useState('list')
  return <>
    <Segmented value={view} onChange={setView} options={[['list', 'List', 'list'], ['calendar', 'Calendar', 'calendar']]} />
    <DateRange onChange={(range) => toast(`From ${range.start}`)} />
  </>
}
```

Works the same in Vite, Remix or any React 18+ app: just import the CSS in your entry file.

## Strict Content-Security-Policy (Next.js with a nonce)

If your CSP's `style-src` has no `'unsafe-inline'`, the browser blocks `style="…"` attributes in the server HTML.
Turn on Gecko's strict mode on both sides: element styles then go out as `data-gk-css` and are applied from
JavaScript.

```js
// app/gecko-csp.js: import it once at the top of app/layout.js (server and browser both run it)
'use client';
import { strictCsp } from '@gecko-ui-kit/motion';
strictCsp();
```

```jsx
// app/layout.js: the watcher in <head>, with the nonce your middleware made, so sizes are right from the first paint
import './gecko-csp.js';
import { headers } from 'next/headers';
import { strictCspScript } from '@gecko-ui-kit/motion';

export default async function RootLayout({ children }) {
  const nonce = (await headers()).get('x-nonce');
  return <html><head><script nonce={nonce} dangerouslySetInnerHTML={{ __html: strictCspScript() }} /></head><body>{children}</body></html>;
}
```

A `style` you put on your own elements is still blocked: use classes. See the motion README for details.

## Thai / other languages
One call switches the built-in words of every component (buttons, hints, screen reader text) and the date and number
format. Dictionaries ship for **Thai** (`th`), **Simplified Chinese** (`zh`) and **Russian** (`ru`):
```js
// app/gecko-locale.js: import it at the top of app/layout.js
import { setLocale } from '@gecko-ui-kit/react'
import th from '@gecko-ui-kit/components/locales/th.js'          // or zh.js, ru.js
import thOverlays from '@gecko-ui-kit/overlays/locales/th.js'
import thShell from '@gecko-ui-kit/shell/locales/th.js'

setLocale('th', th, thOverlays, thShell)   // also sets <html lang="th">; dates use th-TH (zh-CN, ru-RU)
```
- Call it once, where both the server and the browser run it (a module imported by `app/layout.js`), so the server HTML and the
  browser agree. Every request shares it; for one language per visitor, pass `words` instead.
- A component's own `words` prop still wins. `addWords({ shell: { more: '…' } })` changes a few; `getLocale()` reads it.
- Components already on screen keep their words until they draw again; switch before the app renders.

## Numbers & dates: `format`
The same formatters as `@gecko-ui-kit/components`, following `setLocale()` (Thai: พ.ศ. years). They run on the server
and in the browser alike, so React pages hydrate without a mismatch:
```jsx
import { format } from '@gecko-ui-kit/react'

format.money(1290, { currency: 'THB' })   // "฿1,290.00"
format.date('2026-12-09')               // "9 ธ.ค. 2569" after setLocale('th')
format.relative(review.at)              // "3 days ago"
format.range(start, end)                // "9–12 ธ.ค. 2569"
```
Text you put in React components is escaped by React; for HTML strings you build yourself, use `html` from
`@gecko-ui-kit/components` (see its README, "Safe HTML").

## Images: `<Img>` and an image loader
```jsx
import { Img, setImageLoader, loaders } from '@gecko-ui-kit/react'

setImageLoader(loaders.cloudflare())       // once, e.g. in app/layout.tsx (listing cards, seller badges… use it too)

<Img src="/photos/cb500x.jpg" alt="Honda CB500X" width={800} height={600} sizes="(max-width: 640px) 100vw, 400px" priority />
```
The same props as `img()` from components. With `priority`, React 19 also puts a `<link rel="preload">` for it in `<head>`.
Already using `next/image`? Keep it for your own photos; set the loader anyway so the kit's cards use your image service.

## Icon sprite: `<IconSprite>`
Pages with many icons can draw each icon once and point at it. Turn sprite mode on (icons package) and put
`<IconSprite>` once near the top of the page:
```jsx
import { setIconMode } from '@gecko-ui-kit/icons'
import { IconSprite } from '@gecko-ui-kit/react'

setIconMode('sprite')                      // once, before the first render (server and browser)
<body><IconSprite names={['pin', 'chevL', 'chevR', 'heart']} />{children}</body>   // leave names out for every icon
```
The icons the kit's built pieces draw (listing cards, menus…) then become `<use href="#gk-i-pin"/>`. The `<Icon>`
component keeps drawing inline. Measured numbers and the sprite-file option are in the icons README.

## Emails
`email()` builds a booking email for Gmail, Outlook and phones (see the components README, "Emails"). Call it in server
code (a route handler or server action), from `@gecko-ui-kit/react/server`:
```js
import { email } from '@gecko-ui-kit/react/server'
const { html, text } = email({ title: 'Booking confirmed', blocks: [/* … */] })
```

## SEO: page metadata and JSON-LD (Next.js)
`generateMetadata` runs on the server, so import from **`@gecko-ui-kit/react/server`** there (the main entry is a
client file, and Next.js does not let server code call its functions):
```tsx
// app/rent/[id]/page.tsx  (a server component)
import { toNextMetadata, JsonLd, schema } from '@gecko-ui-kit/react/server'

export async function generateMetadata({ params }) {
  const item = await getItem((await params).id)
  return toNextMetadata({
    title: item.title, siteName: 'My Shop', description: item.summary,
    image: { src: item.photos[0], width: 1200, height: 630 },
    canonical: `https://example.com/rent/${item.id}`,
    alternates: { th: `https://example.com/th/rent/${item.id}`, en: `https://example.com/rent/${item.id}` },
  })
}

export default async function Page({ params }) {
  const item = await getItem((await params).id)
  return <>
    <JsonLd data={[schema.product({ ...item, currency: 'THB' }), schema.breadcrumbs([['Home', 'https://example.com/'], [item.title]])]} />
    {/* … */}
  </>
}
```
- `toNextMetadata(meta)` takes the same meta as `metaTags()` in `@gecko-ui-kit/components` (title, siteName,
  description, image, canonical, alternates, noindex, type, locale, twitter) and returns Next's `Metadata`.
- `<JsonLd data>` writes one `<script type="application/ld+json">` per object, safe for text typed by users.
  `schema.product` takes `<ListingCard>` props too (title, photos, price, unit, rating, reviews, href); stars are
  added only with a rating and a review count.

## Fit it into an app that already has its own look

- **Nothing clashes.** Every class Gecko draws starts with `gk-` (`gk-btn`, `gk-card`, `gk-is-open`) and every CSS
  variable with `--gk-` (`--gk-accent`), so your own `.btn`, `.card` or `--accent` keep working as before.
- **The reset stays inside Gecko.** `tokens/style.css` only resets Gecko's own elements; your `body`, links and buttons
  are left alone. Want Gecko to set the page font, background and focus ring too? Add `@gecko-ui-kit/tokens/page.css`.
- **Match your theme** by setting variables after the imports (in your own CSS):

```css
:root {
  --gk-font: 'Prompt', system-ui, sans-serif;
  --gk-bg: #eef1f6; --gk-card: #ffffff; --gk-line: #e2e6ee; --gk-ink: #1a1a1a; --gk-muted: #595959;
  --gk-accent: #006ce4; --gk-accent-2: #0057b8; --gk-accent-soft: #ebf3ff;   /* main buttons, links, focus */
  --gk-selected: #ffb700; --gk-selected-ink: #1a1a1a;  /* the chosen segment, chip, tab line and page */
  --gk-r-card: 14px; --gk-r-btn: 10px; --gk-r-field: 10px; --gk-r-tag: 6px; --gk-r-badge: 6px; --gk-r-pill: 10px;
  --gk-w-strong: 500; --gk-w-semibold: 600;            /* lighter buttons and labels */
}
```
Corners: `--gk-r-btn`, `--gk-r-iconbtn`, `--gk-r-field`, `--gk-r-chip`, `--gk-r-check`, `--gk-r-tag`, `--gk-r-badge`,
`--gk-r-pill` (segmented), `--gk-r-card`, `--gk-r-kpi`, `--gk-r-pop`, `--gk-r-toast`. Weights: `--gk-w-light` 300,
`--gk-w-medium` 500, `--gk-w-label` 550, `--gk-w-semibold` 600, `--gk-w-strong` 650, `--gk-w-bold` 700, `--gk-w-heavy` 750,
`--gk-w-black` 800. `--gk-selected` / `--gk-selected-ink` are unset by default (each piece keeps its own look).

## Phone apps (PWA, Capacitor)

The kit works in a phone app made from your Next.js site: a PWA, or the site wrapped by Capacitor. Let the page run
under the notch and home bar, and the app frame, phone sheets, toasts and tab bar keep clear of them on their own:
```js
// app/layout.js
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' }
```
The room comes from `--gk-safe-t`, `--gk-safe-r`, `--gk-safe-b`, `--gk-safe-l` (0 on desktop); set them yourself if
your native shell already pads for the notch. React Native does not draw with HTML and CSS, so the kit does not run there.

## How the components behave

- **Same look as the vanilla kit.** Each component draws the same HTML (same classes) as its vanilla piece, or runs the
  vanilla piece inside an element React leaves alone, so the CSS, motion and accessibility are identical.
- **Value props.** A piece with a value takes `value` + `onChange` (controlled) or `defaultValue` (uncontrolled).
  A new `value` updates the piece in place (it animates to it); it does not rebuild it.
- **A controlled value is pushed, not enforced, in pieces the vanilla code builds** (Rating, DateRange, MultiSelect,
  Checklist…). When someone changes the piece, it shows their pick at once and calls `onChange`. If your `onChange`
  keeps the old `value`, the piece still shows their pick until you pass a different `value`. It is not forced back
  because many pieces animate each change and some call `onChange` again when set from code, so forcing could loop
  or replay the motion. To refuse a change, put the old value back yourself: `ref.current.set(old)`.
  Pieces React draws (Switch, Tabs, Select, QtyButton, LikeButton, FollowButton…) always show exactly `value`.
- **Callbacks are always fresh.** Pass inline arrow functions freely: they never cause a rebuild, and the piece always
  calls the latest one.
- **Your content is React.** Titles, card bodies, modal and drawer bodies, popover and tooltip content, slides, steps,
  kanban cards… take React nodes. Nothing asks you for HTML strings, except a few `render(value) → string` callbacks
  for many small cells (data grid), which say so in their types.
- **Refs.** Markup pieces give the DOM element. Pieces that the vanilla code builds (DataGrid, Calendar, Rating…) give
  their handle (`ref.current.set(4)`, `ref.current.el`), the same methods as the vanilla API.
- **Server rendering.** Markup pieces render fully on the server. Pieces the vanilla code builds render an empty slot on
  the server and appear when the page wakes up. Nothing reads `window` or `localStorage` while rendering.
- **Reduced motion** is honoured everywhere, as in the vanilla kit.
- **Texts** shown by a piece come from a `words` prop (English by default), e.g. `words={{ loading: 'กำลังโหลด…' }}`.
- **Any motion helper** without its own component can run on your own element with `useMotion`:
  `const ref = useMotion(rise, [])` then `<ul ref={ref}>…</ul>`.

## Components

- [Basics](#basics): `Button`, `IconButton`, `Spinner`, `Tag`, `Badge`, `Avatar`, `AvatarGroup`, `Cell`, `Card`, `CardHead`, `Kpi`, `Empty`, `Table`, `Meter`, `Ring`, `Steps`, `Bars`, `Field`, `Input`, `Textarea`
- [Controls](#controls): `Switch`, `Segmented`, `Checkbox`, `Tabs`, `Chips`, `Range`, `Swatch`, `SearchBox`, `Select`, `Otp`
- [Forms](#forms): `MultiSelect`, `Combobox`, `TagsInput`, `RangeSlider`, `Stepper`, `Rating`, `RadioCards`, `SubscribeForm`, `PasswordMeter`, `PasswordToggle`, `AuthForm`, `SignaturePad`, `PhotoUpload`, `FileDrop`, `PricingToggle`, `DateRange`, `TimePicker`, `Wizard`, `useValidation`, `InlineEdit`, `MentionInput`, `MoneyInput`, `PhoneInput`, `InspectPins`, `PhotoOrder`, `AdBooking`, `BoostPicker`
- [Data display](#data-display): `Accordion`, `Carousel`, `BeforeAfter`, `Tree`, `DataGrid`, `VirtualList`, `Timeline`, `Calendar`, `SwipeItem`, `SwipeActions`, `Kanban`, `Notifications`, `Activity`, `Pagination`, `Breadcrumbs`, `Navbar`, `Skeleton`, `Alert`, `Chat`, `Countdown`, `CompareTable`, `Checklist`, `Gantt`, `PriceSummary`, `ReviewSummary`, `ListingCard`, `ListingGrid`, `SellerBadge`, `AdSlot`, `Tracker`, `SegProgress`, `Completeness`, `GoalBar`, `UploadQueue`, `UsageBar`, `TimeLeft`, `BookBar`, `BookingRequest`, `CompareTray`, `SavedSearch`, `OfferBox`, `SlotBid`
- [Action buttons](#action-buttons): `LikeButton`, `BellSwitch`, `BellButton`, `PayButton`, `SpeedDial`, `Typing`, `CopyButton`, `CopyField`, `QtyButton`, `SwipeConfirm`, `ToggleGroup`, `FollowButton`, `ResendButton`, `BackToTop`, `GlowButton`
- [Charts](#charts): `LineChart`, `Donut`, `Gauge`, `Leaderboard`, `Heatmap`, `AdStats`
- [Text & scroll motion](#text--scroll-motion): `TextReveal`, `Typewriter`, `Rotator`, `Shine`, `Highlighter`, `ScrollReveal`, `BlurIn`, `ScrollProgress`, `Odometer`, `CountUp`
- [Motion wrappers](#motion-wrappers): `Rise`, `Magnetic`, `Lift`, `Tilt`, `Spotlight`, `Marquee`, `CardExpand`, `Ripple`, `StackCards`, `PullRefresh`, `useMotion`
- [Interactive effects](#interactive-effects): `Indicator`, `useIndicator`, `PageSwap`, `useFeedback`, `useFlash`, `useTick`, `ConfettiButton`, `useConfetti`, `confetti`, `Sortable`, `ThemeToggle`, `useTheme`, `SendButton`, `DeleteButton`, `DownloadButton`, `HoldButton`, `ExpandSearch`, `LiquidTabs`, `Burger`
- [Overlays](#overlays): `Modal`, `Reader`, `Drawer`, `confirm`, `useConfirm`, `Popover`, `Menu`, `ContextMenu`, `Tooltip`, `toast`, `CookieBanner`, `LoadingBar`, `useLoadingBar`, `CommandPalette`, `Tour`, `Lightbox`, `LightboxGallery`, `HoverCard`, `HoverCardBody`, `ShareButton`, `FilterBar`, `ReportButton`, `ReportDialog`, `SplitButton`, `BgTask`, `useBgTask`
- [App shell](#app-shell): `AppShell`, `useShell`, `shellBootScript`, `Sidebar`, `Topbar`, `PageHeader`, `MobileTabbar`

## Basics

### Button
A button with a look (variant), a size and an optional icon; `busy` locks it and shows a spinner while it works.
```tsx
<Button variant="primary" icon="check" busy={saving} busyText="Saving…" onClick={saveBooking}>Save booking</Button>
```
- `variant`: `primary` `dark` `ghost` `danger` · `size`: `sm` `lg`
- `icon`, `iconRight`: an icon name or any node · `block`: full width · `magnetic`: leans toward the mouse
- `busy`, `busyText`: working state (disabled, `aria-busy`, spinner) · every `<button>` prop works

### IconButton
A square button that shows only an icon; the label is read by screen readers.
```tsx
<IconButton icon="bell" label="Notifications" onClick={openInbox} />
<IconButton icon="heart" label="Favourite bike" pressed={fav} onChange={setFav} size="sm" />
```
- `icon`, `label` (aria-label), `size: 'sm'`
- `pressed` / `defaultPressed` + `onChange(pressed)`: an on/off button (`aria-pressed`, pops when pressed)

### Spinner
The orbit loader: a comet circling a faint ring; with reduced motion it breathes instead.
```tsx
{loading ? <Spinner size={36} label="Loading bookings…" stack /> : <BookingList />}
```
- `size` (px or CSS length, the ring is 1em), `tone` (`accent` `ink` `muted` `good` `warn` `bad` `current`), `speed` (s per lap)
- `label`, `stack` (label under the ring), `track`, `decorative` (hidden from screen readers), `words: { loading }`

### Tag
A small coloured status label.
```tsx
<Tag tone={booking.paid ? 'good' : 'warn'}>{booking.paid ? 'Paid' : 'Unpaid'}</Tag>
```
- `tone`: `good` `warn` `bad` `accent` `plain` · `dot` (default true) · `icon` instead of the dot

### Badge
A small round count.
```tsx
<Button variant="ghost">Inbox <Badge tone="accent">{unread}</Badge></Button>
```
- `tone: 'accent'` · children: the number

### Avatar
A round avatar with initials in one of eight colours; without a name it is an empty "open slot".
```tsx
<Avatar name="Pim Wong" tone="teal" size="lg" online />
<Avatar />  {/* nobody assigned yet */}
```
- `name` (tooltip, initials), `ini`, `tone` (`indigo` `teal` `rose` `amber` `violet` `green` `slate` `sky`)
- `size`: `sm` `lg` · `online`: green dot

### AvatarGroup
Small overlapping avatars, then "+N".
```tsx
<AvatarGroup people={task.assignees} max={4} />
```
- `people`: `{ id?, name, ini?, tone? }[]` · `max` (default 4)

### Cell
An avatar with a name and a small line under it, for lists and table cells.
```tsx
<Cell name={rider.name} tone="rose" sub={rider.phone} />
```
- `name`, `ini`, `tone`, `online` · `sub`: any node

### Card
A white panel with an optional head (title, small line, things on the right); `lift` rises on hover.
```tsx
<Card title="Today" sub={`${bookings.length} bookings`} right={<Button size="sm" variant="ghost">See all</Button>} lift>
  <BookingList items={bookings} />
</Card>
```
- `title`, `sub`, `right`: any nodes (the head shows when `title` is set) · `flush`: no padding · `lift`
- `CardHead` draws just the head row (`title`, `sub`, `right`)

### CardHead
Just the head row of a card (a title, a small line, things on the right), for a panel you lay out yourself.
```tsx
<div className="gk-card">
  <CardHead title="Bookings" sub="This week" right={<Button size="sm" variant="ghost">Export</Button>} />
  <BookingTable rows={rows} />
</div>
```
- `title`, `sub`, `right`: any nodes. Same as `chead(title, sub, right)`; any other prop goes on the `<div>`.

### Kpi
A number tile: a caption, a big value and a small line.
```tsx
<div className="gk-kpis">
  <Kpi label="Bikes out" value={12} sub="of 20" />
  <Kpi label="Revenue" value="฿48,250" sub="This month" tone="good" />
</div>
```
- `label`, `value`, `sub`: any nodes · `tone`: `accent` `good` `bad`

### Empty
What to show when a list has nothing in it.
```tsx
<Empty icon="search" title={`No bikes match “${q}”`} body="Check the spelling or try a shorter word."
  action={<Button size="sm" icon="close" onClick={() => setQ('')}>Clear search</Button>} />
```
- `icon`, `title`, `body`, `action`: nodes

### Table
A table styled by `.gk-table`, inside `.gk-table-wrap` so it scrolls sideways on phones. Give it columns and rows, or write the `<thead>`/`<tbody>` yourself.
```tsx
<Card title="Bookings" flush>
  <Table rows={bookings} rowKey="id" slideRows columns={[
    { key: 'rider', title: 'Rider', render: (b) => <Cell name={b.rider} sub={b.phone} /> },
    { key: 'status', title: 'Status', render: (b) => <Tag tone={b.paid ? 'good' : 'warn'}>{b.paid ? 'Paid' : 'Unpaid'}</Tag> },
    { key: 'days', title: 'Days', align: 'right' },
  ]} />
</Card>
```
- `columns`: `{ key, title, align: 'right', render(row) }[]` · `rows` · `rowKey` (field or function) · `foot`: `<tr>`s for a `<tfoot>`
- `slideRows`: rows slide in when they first appear · `wrap` (default true)

### Meter
A thin bar that fills from zero, and glides when the value changes.
```tsx
<Meter value={task.done / task.total} tone={late ? 'warn' : undefined} />
```
- `value`: 0 to 1 · `tone`: `good` `warn` `bad` · `delay`

### Ring
A round progress ring with a label in the middle; it sweeps on from the last value.
```tsx
<Ring value={0.72} size={80} stroke={8} label="72%" />
```
- `value`: 0 to 1 · `size` (56), `stroke` (6) · `label`: any node

### Steps
A row of numbered steps: done ones get a tick, the bar fills up to the current one, the new dot pops.
```tsx
<Steps labels={['Bike', 'Dates', 'Extras', 'Pay']} now={step} />
```
- `labels`: nodes · `now`: the current step from 0

### Bars
A small column chart: bars grow up from the baseline, then morph when the values change.
```tsx
<Bars values={perDay} labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']} showValues height={160} />
```
- `values`, `max` (default: the biggest), `labels`, `showValues`, `format(value)`
- `highlightTop` (default true), `height` (210), `label` for screen readers

### Field
A label above a control and a small hint under it.
```tsx
<Field label="Phone" hint="We text the pick-up code here." invalid={!!error}>
  <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
</Field>
```
- `label`, `hint`: nodes · `invalid`: red border and hint

### Input
A text input with the kit's look; every `<input>` prop works.
```tsx
<Input type="email" placeholder="you@shop.com" size="sm" />
```
- `size: 'sm'` · all `<input>` props

### Textarea
A text area with the same look; `autoGrow` makes it taller with each line, up to a limit.
```tsx
<Field label="Note for the mechanic"><Textarea rows={1} autoGrow={6} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
```
- `autoGrow`: `true` (6 lines) or a number of lines · `size: 'sm'` · all `<textarea>` props

## Controls

Each control works controlled (`value` / `checked` + `onChange`) or uncontrolled (`defaultValue` / `defaultChecked`).

### Switch
An on/off switch; the knob springs across.
```tsx
<Switch checked={settings.sms} onChange={(on) => save({ sms: on })} label="SMS reminders" />
```
- `checked` / `defaultChecked`, `onChange(checked, event)`, `label` (aria-label)

### Segmented
A row of options where exactly one is picked; the thumb stretches to the new choice.
```tsx
<Segmented options={[['list', 'List', 'list'], ['board', 'Board', 'cards']]} value={view} onChange={setView} />
```
- `options`: `[value, label, icon?, count?]`, `{ value, label, icon, count, disabled }` or strings · `value` / `defaultValue` · `onChange(value)` · `size: 'sm'`
- `count` — a number after the label, e.g. `['free', 'Free', null, 4]` shows **Free 4**

### Checkbox
A tick box that pops when ticked.
```tsx
<Checkbox checked={task.done} onChange={(done) => updateTask(task.id, { done })} label={task.title} />
```
- `checked` / `defaultChecked`, `onChange(checked, event)`, `label` (aria-label)

### Tabs
Tab buttons with a line that stretches to the selected one; a count shows as a badge.
```tsx
<Tabs items={[['all', 'All tasks'], ['mine', 'Mine', myCount], ['done', 'Done']]} value={tab} onChange={setTab} />
```
- `items`: `[value, label, count?]`, `{ value, label, count, disabled }` or strings · `value` / `defaultValue` · `onChange(value)` · `name`

### Chips
Pill buttons for filters: one picked, or several with `multi`.
```tsx
<Chips options={[['all', 'All'], ['scooter', 'Scooters', 'moto'], ['ebike', 'E-bikes', 'bike']]} value={kind} onChange={setKind} />
<Chips multi options={['morning', 'day', 'late']} value={shifts} onChange={setShifts} />
```
- `options` (like Segmented) · `multi` · `value` / `defaultValue` (an array with `multi`) · `onChange(value | values)`

### Range
A slider with a filled track (it fills up from zero when first shown) and a springy thumb.
```tsx
<Field label="Days" hint={`${days} days`}><Range min={1} max={14} value={days} onChange={setDays} /></Field>
```
- `min`, `max`, `step` · `value` / `defaultValue` (number) · `onChange(value, event)`

### Swatch
A colour picker drawn as a round swatch; it pops when a colour is picked.
```tsx
<Swatch value={label.colour} onChange={(c) => setLabel({ ...label, colour: c })} aria-label="Label colour" />
```
- `value` / `defaultValue` (`'#rrggbb'`) · `onChange(value, event)`

### SearchBox
A text field with a magnifying glass; Enter searches, an empty box shakes.
```tsx
<SearchBox placeholder="Search bikes…" value={q} onChange={setQ} onSearch={(text) => router.push(`/bikes?q=${encodeURIComponent(text)}`)} />
```
- `placeholder` (also the aria-label) · `value` / `defaultValue` · `onChange(value)` · `onSearch(text)` · `size: 'sm'`
- `className` / `style` go on the box, other props on the `<input>`; `ref` is the `<input>`

### Select
The animated dropdown: a real `<select>` (forms and `FormData` keep working) shown as a button whose list pops out, with a highlight that follows the mouse and the arrow keys.
```tsx
<Field label="Assign to">
  <Select name="owner" value={owner} onChange={setOwner} options={[
    { group: 'Design', options: [['pim', 'Pim Wong'], ['ann', 'Ann Ko']] },
    { group: 'Engineering', options: [['tom', 'Tom Lee'], ['max', 'Max Ru']] },
  ]} />
</Field>
```
- `options`: `[value, label, icon?]`, `{ value, label, icon, disabled }`, strings, or `{ group, options }` (labels are text, icons are icon names)
- `value` / `defaultValue` (default: the first option) · `onChange(value, event)` · `size: 'sm'` · `disabled`, `name`, …
- `ref` is the `<select>`; `dropdown(ref.current)` from `@gecko-ui-kit/overlays` gives `{ open, close, sync }`

### Otp
A code field with one box per character: typing moves on, Backspace goes back, paste or the phone's code autofill fills every box. Return the answer from `onComplete` to play it.
```tsx
<Otp length={6} split autoFocus onComplete={async (code) => (await api.verifyPhone(code)).ok} />
```
- `length` (6), `split`, `mask` (PIN dots), `letters` (A–Z too), `label`, `name`
- `onComplete(code, el)`: return / resolve `true` (green wave, then a tick) or `false` (shake, then clear) · `gather`, `clear`
- `value` / `defaultValue`, `onChange(code)` · `disabled` · `ref` is the `.gk-otp` element (`otpState` / `otpClear` work on it)

## Forms

Every piece with a value works two ways: pass `value` + `onChange` to control it, or `defaultValue` to let it keep its own.
A new `value` is applied in place (the piece animates to it, nothing is rebuilt, and `onChange` is not called).
`ref` gives the piece's handle (its methods, plus `el`). Changing an option that has no in-place method builds the piece again.

### MultiSelect
Pick several people, labels or options; each pick flies up into the field as a chip.
```tsx
const [who, setWho] = useState<string[]>(['ploy']);
<MultiSelect
  options={[{ value: 'ploy', label: 'Ploy', person: true }, { value: 'tom', label: 'Tom', person: true }]}
  value={who} onChange={setWho} max={3} placeholder="Assign to…" />
```
- `options` (strings or `{ value, label, sub, group, person, color, icon, disabled }`), `value` / `defaultValue`
- `max`, `creatable`, `closeOnSelect`, `name`, `disabled`, `words`
- `onChange(values, options, ms)`, `onCreate(option, ms)`; ref: `set`, `add`, `remove`, `clear`, `open`, `setOptions`

### Combobox
A text field you type into to find one option; it can ask your server instead of a fixed list.
```tsx
<Combobox label="Pick-up branch" options={branches} value={branch} onChange={(v) => setBranch(v)} />
<Combobox label="Customer" source={(q, { signal }) => fetch(`/api/customers?q=${q}`, { signal }).then((r) => r.json())} />
```
- `options` or `source(query, { signal })`, `value` / `defaultValue`
- `clearable`, `allowCustom`, `minChars`, `debounce`, `maxResults`, `name`, `label`, `disabled`, `words`
- `onChange(value, option, cb)`, `onInput(text, cb)`

### TagsInput
Type words and each one becomes a tag; a comma or Enter makes a tag, pasting a list makes many.
```tsx
<TagsInput value={labels} onChange={setLabels} suggestions={['bug', 'design', 'mobile']} max={5} />
```
- `value` / `defaultValue`, `suggestions`, `max`, `unique`, `separators`
- `validate(text) → true | 'message'`, `transform(text)`, `name`, `disabled`, `words`
- `onChange(tags, ti)`; ref: `add`, `remove`, `clear`, `set`

### RangeSlider
Two thumbs for a low and a high value, with an optional histogram behind the track.
```tsx
<RangeSlider label="Price per day" min={0} max={2000} step={50} value={price} onChange={setPrice}
  format={(v) => `฿${v.toLocaleString()}`} histogram={[2, 5, 9, 4, 1]} />
```
- `min`, `max`, `step`, `value` / `defaultValue` (`[low, high]`), `minGap`
- `format`, `parse`, `marks`, `histogram`, `inputs`, `name`, `label`, `disabled`, `words`
- `onInput(value, rs)` while dragging, `onChange(value, rs)` when it settles

### Stepper
− and + around a number whose digits roll like an odometer.
```tsx
<Stepper value={days} onChange={setDays} min={1} max={30} unit={(n) => (n === 1 ? 'day' : 'days')} />
```
- `value` / `defaultValue`, `min`, `max` (applied in place), `step`
- `unit`, `prefix`, `format`, `locale`, `size`, `name`, `disabled`, `words`
- `onChange(value, st)`; ref: `set`, `stepBy`, `setRange`

### Rating
Stars (or hearts) to give a score, or to show one read-only.
```tsx
<Rating value={score} onChange={setScore} labels={['Bad', 'Poor', 'Okay', 'Good', 'Great']} />
<Rating defaultValue={4.6} readOnly size="sm" />
```
- `value` / `defaultValue`, `max`, `half`, `readOnly` (applied in place), `clearable`
- `icon`, `size`, `labels`, `showValue`, `name`, `disabled`, `words`
- `onChange(value, r)`; ref: `set`, `setReadOnly`

### RadioCards
Choices drawn as cards (real radio buttons underneath), exactly one picked.
```tsx
<RadioCards label="Choose a bike" value={bike} onChange={setBike} options={[
  { value: 'scoot', title: 'Scooter 125', desc: 'Easy in town', price: '฿350 / day', icon: 'moto' },
  { value: 'big', title: 'Scooter 160', desc: 'For two', price: '฿550 / day', badge: 'Popular' },
]} />
```
- `options` (`{ value, title, desc, price, icon, badge, disabled }`), `value` / `defaultValue`
- `label`, `hideLabel`, `layout` (`list` | `grid`), `min`, `name`, `required`, `disabled`, `words`
- `onChange(value, option, plan)`

### SubscribeForm
One email field and a button; the button grows into the thank-you message.
```tsx
<SubscribeForm icon="mail" words={{ button: 'Join the waitlist' }}
  onSubmit={async (email) => { const r = await fetch('/api/waitlist', { method: 'POST', body: email }); if (!r.ok) throw new Error('Try again later.'); }} />
```
- `defaultValue`, `name`, `icon`, `layout` (`row` | `stack`), `validate(email)`, `resetAfter`, `words`
- `onSubmit(email, sub)` — resolve (a string replaces the thanks text) or reject to show the error; ref: `setError`, `reset`, `state`

### PasswordMeter
A password field with the strength meter after it: bars, a checklist that ticks off and a padlock.
```tsx
const [pw, setPw] = useState('');
<div className="gk-field">
  <label htmlFor="team-pw">Password for the team account</label>
  <PasswordMeter id="team-pw" value={pw} onValueChange={setPw} reveal min={10} onChange={(s) => setCanSave(s.valid)} />
</div>
```
- The meter: `rules` (`{ id, test, label }`), `min`, `minScore`, `score`, `reveal`, `list`, `lock`, `words`, `onChange({ score, level, valid, rules }, pw)`
- The text: `value` / `defaultValue` + `onValueChange(text, event)`; every other prop (`id`, `name`, `placeholder`…) goes on the `<input>`
- ref: `score`, `level`, `valid`, `rules`, `check()`, `reveal(on)`

### PasswordToggle
A password field with a show / hide eye inside it (drawn by React, so it renders fully on the server).
```tsx
<PasswordToggle name="password" autoComplete="current-password" onToggle={(shown) => track(shown)} />
```
- `shown` / `defaultShown`, `onToggle(shown)`, `words: { show, hide }`
- Every other prop goes on the `<input>`; ref is the `<input>`

### Form
A real `<form>` around your fields, wired by `form()`: checks (HTML attributes, `checks`, a Zod / Valibot schema),
errors under each field, busy button, one send at a time. A Next.js server action can be the `submit`.
```tsx
<Form action="/api/bookings" method="post" schema={Booking}
  submit={(values) => bookAction(values)}            // return { errors, message } to show the server's errors
  onSuccess={(b) => router.push(`/booked/${b.id}`)} reset>
  <label className="gk-field"><span>Email</span><input className="gk-input" name="email" type="email" required /></label>
  <button className="gk-btn gk-btn--primary">Book now</button>
</Form>
```
- Every option of `form()`: `schema`, `checks`, `submit` (a function or `'fetch'`), `onSuccess`, `onError`, `onInvalid`,
  `csrf`, `parse`, `reset`, `validateOn`, `words`. They change in place; messages on screen stay.
- ref → the `<form>`; `onReady(handle)` → `setErrors`, `validate`, `submit`, `values`. On the server, `checkValues()`.

### AuthForm
One card for signing in and creating an account, with checks, a strength meter and a busy button.
```tsx
<AuthForm fields={{ confirm: true }} onForgot={(email) => sendResetLink(email)}
  onSubmit={async (values, mode) => {
    const r = await fetch(`/api/${mode === 'up' ? 'sign-up' : 'sign-in'}`, { method: 'POST', body: JSON.stringify(values) });
    if (r.status === 401) throw Object.assign(new Error('That password isn’t right.'), { field: 'password' });
  }} />
```
- `mode` / `defaultMode` (`in` | `up`), `fields`, `meter`, `min`, `values` (filled in when it mounts), `validate`, `words`
- `onSubmit(values, mode, f)`, `onModeChange(mode, f)`, `onForgot(email, f)`; ref: `setMode`, `setError`, `reset`, `values`

### SignaturePad
Sign with a finger, pen or mouse; the ink is thinner when you move fast.
```tsx
const sig = useRef<Mounted<SignaturePadHandle>>(null);
<SignaturePad ref={sig} onChange={(empty) => setSigned(!empty)} words={{ hint: 'Sign here' }} />
<Button onClick={() => saveAgreement(sig.current!.toJSON(), sig.current!.toImage({ background: '#fff' }))}>Sign and send</Button>
<SignaturePad readOnly tools={false} defaultValue={agreement.strokes} />
```
- `color`, `width`, `pressure`, `guide`, `tools`, `readOnly`, `defaultValue` (saved `toJSON()` data), `words`
- `onChange(isEmpty, sig)`, `onEnd(sig)`; ref: `undo`, `clear`, `replay`, `toJSON`, `fromJSON`, `toImage`, `toSVG`
- Changing `readOnly` or another option keeps what was signed

### PhotoUpload
Drop, pick or paste photos; each tile uploads with a ring and can be dragged to reorder (the first is the cover).
```tsx
<PhotoUpload max={8} defaultValue={bike.photos}
  upload={(file, { progress, signal }) => uploadPhoto(file, { onProgress: progress, signal })}
  onChange={(items) => setPhotos(items)} />
```
- `accept`, `max`, `maxSize` (MB), `value` / `defaultValue` (already uploaded: `[{ url }]`), `upload`, `concurrent`, `resize`
- `cover`, `sortable`, `readOnly`, `capture`, `words`
- `onChange(items, up)`, `onReject`, `onUploaded`, `onError`; ref: `value`, `settled()`, `add`, `remove`, `move`, `open`

### FileDrop
A drop zone that lists each file with its own progress bar, tick or error.
```tsx
<FileDrop accept=".pdf,image/*" maxSize={10 * 1024 * 1024} upload={(file, { progress, signal }) => sendReceipt(file, progress, signal)}
  onChange={(files) => setReceipts(files)} />
```
- `accept`, `multiple`, `maxSize` (bytes), `maxFiles`, `upload`, `auto`, `concurrent`, `compact`, `words`
- `onChange(files, fd)`, `onError(problem, fd)`; ref: `files`, `value`, `add`, `retry`, `cancel`, `clear`, `browse`, `upload()`

### PricingToggle
Plan cards with a monthly / yearly switch; every price rolls to its new number.
```tsx
<PricingToggle value={period} onChange={setPeriod} locale="th-TH" format={{ style: 'currency', currency: 'THB', maximumFractionDigits: 0 }}
  plans={[{ id: 'shop', name: 'Shop', price: { month: 390, year: 290 }, features: ['20 bikes'], action: 'Choose Shop', featured: true }]}
  onSelect={(plan, period) => router.push(`/checkout?plan=${plan.id}&period=${period}`)} />
```
- `plans`, `periods`, `value` / `defaultValue`, `format`, `locale`, `motion` (`roll` | `count`), `strike`, `words`
- `onChange(periodId, prices)`, `onSelect(plan, periodId, prices)`
- Plan texts are plain strings (the piece draws them)

### DateRange
A month calendar to pick a start and an end (or one date), counting the days or nights.
```tsx
<DateRange value={dates} onChange={(r) => setDates(r)} count="days" min={today} disabled={bookedDays} months={2} />
```
- `mode` (`range` | `single`), `value` / `defaultValue` (`{ start, end }` or one date; `'YYYY-MM-DD'` or `Date`)
- `months`, `min`, `max`, `disabled`, `count`, `minDays`, `maxDays`, `blockSpan`, `presets`, `locale`, `weekStart`, `words`
- `onChange({ start, end, count }, dp)` (end is null until it is picked), `onInvalid(reason, dp)`

### TimePicker
A wheel or a grid of time slots.
```tsx
<TimePicker look="slots" min="09:00" max="18:00" value={pickUp} onChange={setPickUp} disabled={takenSlots} />
```
- `look` (`wheel` | `slots`), `value` / `defaultValue` (`'HH:MM'`), `step`, `min`, `max`, `disabled` (applied in place), `hour12`, `words`
- `onChange(value, tp)`; ref: `set`, `setDisabled`, `format`

### Wizard
A long form split into steps that slide sideways; each step's content is your own React.
```tsx
<Wizard words={{ finish: 'Book' }} onFinish={(values) => book(values)} steps={[
  { id: 'bike', title: 'Bike', content: <BikePicker /> },
  { id: 'rider', title: 'Rider', content: <><label className="gk-field"><span>Phone</span><input className="gk-input" name="phone" required /></label></> },
  { id: 'pay', title: 'Payment', content: <PaymentStep />, validate: () => (paid ? true : 'Choose how to pay.') },
]} />
```
- `steps` (`{ id, title, sub, content, optional, validate(panel, wz) }`), `index` (controlled) or `start`
- `linear`, `header` (`steps` | `bar` | `none`), `level`, `label`, `words`
- `onStep(index, wz)`, `onFinish(values, wz)`; ref: `next()`, `back()`, `go(i)`, `reset()`, `values`
- Without `validate`, the browser's own checks run on the step's fields (`required`, `type="email"`…)

### useValidation
The red-field pattern from the Validation page (`.gk-field.gk-is-bad`, the reason in `.gk-field__hint`, a small shake) as a hook.
It is a pattern, not a piece: you draw the fields, the hook keeps the messages.
```tsx
const v = useValidation({
  name: (x) => (x.trim() ? '' : 'Please type your name.'),
  email: (x) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x) ? '' : 'That email looks incomplete.'),
});
<label className={cx('field', v.errors.email && 'is-bad')}>
  <span>Email</span>
  <input className="gk-input" type="email" {...v.field('email')} />
  <small className="gk-field__hint">{v.errors.email || 'We send one email when we launch.'}</small>
</label>
<Button variant="primary" onClick={() => v.validate() && join(v.values())}>Join the waitlist</Button>
```
- A rule gets `(value, values)` and returns `''` (fine) or the message
- `v.field(name)` → `name`, `ref`, `onInput`, `aria-invalid` for the input; `v.validate()` marks and shakes the bad fields, true when all are fine
- `v.errors`, `v.check(name)`, `v.setError(name, message)` (e.g. a server answer), `v.reset()`, `v.values()`
- Options: `{ live: true }` re-checks a red field on every key, `{ shake: true }`

### InlineEdit

Text you click to change where it is; Enter saves, Esc cancels.

```tsx
<InlineEdit value={bike.name} label="Bike name" onSave={(name) => api.rename(bike.id, name)} onChange={setName} />
```

- `value` / `defaultValue`; a new `value` shows in place. `onChange(value)` after a save.
- `onSave(value)`: may return a promise; throw, or return `false` or a message, to refuse. `validate(value)` returns a message.
- `placeholder`, `multiline`, `blur` (`'save'` / `'cancel'`), `maxLength`, `onCancel`, `words`.
- `ref` → `{ value, editing, edit(), save(), cancel(), set(v), el }`.

### MentionInput

A comment box where @ opens a list of people at the caret; names become pills.

```tsx
<MentionInput people={team} value={text} onChange={(t, mentions) => setText(t)} onSubmit={post} />
```

- `people`: `[{ id, name, sub, tone }]` or `(query) => list | Promise`; a new list is used in place.
- `value` / `defaultValue`, `onChange(text, mentions)`, `onMention(person)`, `onSubmit(text, mentions)` (⌘ / Ctrl + Enter).
- `placeholder`, `label`, `rows`, `maxRows`, `trigger`, `max`, `words: { none, label }`.
- `ref` → `{ value, mentions, set(text), insert(person), focus(), close(), el }`.

### MoneyInput and PhoneInput

Fields that shape the number while you type.

```tsx
<MoneyInput value={price} onChange={(n) => setPrice(n)} currency="฿" max={100000} />
<PhoneInput value={phone} onChange={(digits) => setPhone(digits)} prefix="+66" onComplete={check} />
```

- MoneyInput: `value` (a number or `null`), `currency`, `after`, `decimals`, `locale`, `min`, `max`, `placeholder`, `label`, `size`; `onChange(number, text)`.
- PhoneInput: `value` (digits), `pattern` (`'###-###-####'` or `(digits) => pattern`), `prefix`, `placeholder`, `label`, `size`; `onChange(digits, text)`, `onComplete(digits)`.
- `ref` → `{ value, text, set(), focus(), el }` (PhoneInput also `complete`).

### InspectPins

Tap a picture to drop numbered damage pins (kind, note, photo) for a pickup or return check.

```tsx
<InspectPins image="/img/scooter-side.jpg" alt="Scooter, left side" stage="return" value={pins} onChange={setPins}
  onPhoto={(file) => api.upload(file)} />
```

- `value` / `defaultValue`: `[{ id, x, y, kind, note, photo, stage }]`, `x` and `y` in % of the picture. A new `value` is applied in place: pins that stay keep their place, new ones drop in.
- `image` + `alt`, or `backdrop` (an HTML string such as an `<svg>` outline) with `ratio` (`'16 / 10'`).
- `kinds` (`[{ id, label, color }]`), `stage` (`'pickup'`), `compare` (pins of another stage show faded and locked), `readOnly`, `photos`, `max`, `list`, `words`.
- `onChange(pins)`, `onSelect(pin | null)`, `onPhoto(file, pin)` → a URL (or a promise of one). Keyboard: Enter drops a pin, arrows move it, Delete removes it.
- `ref` → `{ value, set(pins), add(pin), remove(id), select(id), picture, el }`.

### PhotoOrder

A listing's photos in a grid you arrange; the first one is the cover.

```tsx
<PhotoOrder value={photos} onChange={setPhotos} max={10} upload={(file, progress, { signal }) => api.upload(file, progress, signal)} />
```

- `value` / `defaultValue`: `[{ id, url, name }]` in order (`[0]` is the cover). A new `value` is applied in place; the same list does nothing.
- Drag (a long press on touch) or Alt + arrows to move a photo; "Make cover" flies it to the front; remove shows an Undo chip.
- `upload(file, onProgress, { signal })` → a URL or `{ url, id }` (each tile shows a bar, and Retry when it fails). Without it the photo keeps its local URL.
- `max` (10), `accept` (`'image/*'`), `maxSize` (MB, 10), `undo` (ms, 5000), `cover`, `words`; `onReject(file, 'type' | 'size' | 'count')`, `onError(photo, error)`.
- `ref` → `{ photos, items, busy, set, add(files), remove, move(id, i), makeCover(id), retry(id), undo(), open(), el }`.

### AdBooking

Book an ad: a spot on a small page map, the days on a calendar and a total that rolls.

```tsx
<AdBooking placements={spots} booked={(id) => api.soldDays(id)} value={booking} onChange={setBooking}
  format={(n) => '฿' + n.toLocaleString()} onBook={(b) => api.book(b)} />
```

- `placements`: `[{ id, label, price, size, area: 'top' | 'side' | 'feed' | 'bottom', capacity }]` (price per day).
- `value` / `defaultValue`: `{ placement, from, to }` (`'YYYY-MM-DD'`); a new `value` is applied in place. Other props redraw it and keep the value.
- `booked`: `(placementId) => days | Promise`, a map `{ [id]: days }`, or one list for every spot. Days: `['2026-12-12', …]` (listed twice = 2 sold) or `{ '2026-12-12': 2 }`.
- `capacity`, `minDays`, `maxDays`, `min` (today), `max`, `locale`, `weekStart`, `format`, `words`.
- `onChange(value, { days, total, placement })`, `onBook({ placement, from, to, days, total })` (may return a promise; `false` or a rejection = failed).
- `ref` → `{ value, total, days, set(value), refresh(), go(month), el }` (call `refresh()` after a sale).

### BoostPicker

Buy a promotion for a listing: package cards, dates, a pay button and a live preview card.

```tsx
<BoostPicker plans={plans} listing={{ title: bike.name, photos: bike.photos, price: bike.price }} value={plan}
  onChange={(id) => setPlan(id)} onBuy={(plan) => api.boost(bike.id, plan.id)} format={(n) => '฿' + n} />
```

- `plans`: `[{ id, days, price, note, tag, reach }]`. `value` / `defaultValue`: the chosen plan id; a new `value` moves the rim.
- `listing`: [ListingCard](#listingcard) options for the preview (it gains its Promoted tag); none = no preview.
- `start` (today), `format`, `locale`, `formatDate`, `words`.
- `onChange(id, plan)` (people only), `onBuy(plan)` (may return a promise: busy, then done or failed).
- `ref` → `{ value, plan, card, set(id), setStart(date), el }`.

## Data display

These components wrap the vanilla data pieces. The vanilla code builds and animates each piece inside one
element, and React draws your own content (panels, slides, cards, rows, messages) into it. Data that changes
(rows, events, cards, items) is applied in place, so the piece's own motion plays: a new card grows in and a
removed booking folds away. Pass a `ref` to get the piece's handle (its methods, plus `el`).

### Accordion
A list of headings that open to show more. The panel grows open and the chevron turns.

```tsx
<Accordion
  defaultValue={['deposit']}
  items={[
    { id: 'helmet', title: 'Is a helmet included?', content: <p>Yes, two helmets come with every bike.</p> },
    { id: 'deposit', title: 'Deposit', sub: 'Returned at drop-off', content: <DepositInfo bike={bike} /> },
  ]}
/>
```
- `items`: `{ id, title, sub, icon, badge, content, open, disabled }`. `content` and `title` can be any React content.
- `value` / `defaultValue`: the open ids. `onChange(openIds)` · `onToggle(id, open)`.
- `multiple`, `collapsible`, `look: 'lines' | 'cards'`, `marker: 'chevron' | 'plus'`, `level`.

### Carousel
Slides you swipe, drag or step through. The current dot stretches into a pill.

```tsx
<Carousel perView={{ 0: 1, 640: 2, 960: 3 }} peek={40} label="Bikes">
  {bikes.map((b) => <BikeCard key={b.id} bike={b} />)}
</Carousel>
```
- Each child is one slide. `value` / `defaultValue`: the slide index. `onChange(index)`.
- `perView`, `gap`, `peek`, `focus`, `rewind`, `autoplay` (ms), `arrows`, `dots`, `label`, `words`.

### BeforeAfter
Two pictures on top of each other, with a divider you drag to wipe between them.

```tsx
<BeforeAfter
  before={<img src="/repairs/42-before.jpg" alt="Scratched side panel" />}
  after={<img src="/repairs/42-after.jpg" alt="Repaired side panel" />}
  hint
/>
```
- `before`, `after`: React content. `value` / `defaultValue`: 0–100 (default 50). `onChange(value)` while it moves.
- `hover`, `hint`, `labels`, `ratio` ('4/3'), `step`, `words`.

### Tree
Nested items that open and close, like folders, with keyboard support and optional checkboxes.

```tsx
<Tree
  label="Fleet"
  items={[{ id: 'scooters', label: 'Scooters', open: true, children: [{ id: 'click', label: 'Honda Click' }] }]}
  value={picked}
  onSelect={(ids) => setPicked(ids)}
/>
```
- `items`: `{ id, label, icon, badge, children, open, disabled }` (`children: true` loads with `load(item)`).
- `value` / `defaultValue`: selected ids. `checked`: ticked ids (with `checkable`). Both change in place.
- `select: 'single' | 'multiple' | 'none'`, `lines`, `icons`. `onSelect(ids, item)` · `onCheck(ids)` · `onToggle(id, open)` · `onActivate(item)`.

### DataGrid
A table people can search, filter, sort, page through and edit in place. Rows glide when the order changes.

```tsx
<DataGrid
  columns={[
    { key: 'plate', label: 'Plate' },
    { key: 'model', label: 'Model', type: 'select', options: ['Click', 'NMAX'], filter: true },
    { key: 'rate', label: 'Rate / day', type: 'number', align: 'right', edit: true },
  ]}
  rows={bikes}
  onChange={(row, key, value) => saveBike(row.id, { [key]: value })}
/>
```
- `rows` changes are applied in place with `setRows()`. Nothing happens when they already match what is on screen.
- `search`, `pageSize`, `select`, `add`, `remove`, `density`, `stripes`. `onChange(row, key, value, old)` · `onAdd(row)` · `onRemove(rows)`.
- `columns[].render(value, row)` returns trusted HTML. Escape app text yourself, or use `format` for plain text.

### VirtualList
Thousands of rows, but only the ones you can see are in the page.

```tsx
<VirtualList
  items={customers}
  rowHeight={56}
  height={480}
  selectable
  renderItem={(c) => <CustomerRow customer={c} />}
  onSelect={(c) => openCustomer(c.id)}
/>
```
- `renderItem(item, index)` draws a row with React. You can also use `render(item, index)`, which returns trusted HTML or a Node.
- `items` changes are applied in place with `update()`. `value` / `defaultValue`: the key of the picked row.
- `rowHeight` (px or `'auto'`), `estimate`, `height`, `overscan`, `itemKey(item, index)` (the vanilla `key`; React keeps `key` for itself), `label`. `onSelect(item, index)` · `onRange(range)`.

### Timeline
A booking timeline: rows of things you rent against days. Drag a bar to move it, or stretch it from either end.

```tsx
<Timeline
  title="Bookings"
  rows={bikes.map((b) => ({ id: b.id, label: b.name, sub: b.plate }))}
  items={bookings}
  days={14}
  onChange={(booking) => saveBooking(booking)}
/>
```
- `items`: `{ id, row, start, end, label, status, color, edit }`. Changes are applied in place (bars glide and grow).
- `from`, `days`, `locale`, `edit`, `overlap`, `minDays`, `now`, `late`, `sub(item, days)`. `onChange(item, before)` · `onOpen(item)` · `onAdd({ row, start })` · `onClash(item, other)`.

### Calendar
A month calendar with events as small chips. It slides from month to month, and you can drag events to other days.

```tsx
<Calendar
  events={bookings.map((b) => ({ id: b.id, title: b.bike, start: b.from, end: b.to, tone: 'good' }))}
  value={day}
  onDay={(date) => setDay(date)}
  draggable
  onMove={(ev, start, end) => moveBooking(ev.id, start, end)}
/>
```
- `value` / `defaultValue`: the picked day. `month`: the month on show. `events`: applied with `setEvents()`. All three change in place.
- `weekStart`, `locale` (`'th'` gives Thai with the Buddhist year), `maxPerDay`, `selectable`, `draggable`, `size`.
- `onMonth(date)` · `onDay(date, events)` · `onEvent(event)` · `onMove(event, start, end)` (return false to put it back).

### SwipeItem and SwipeActions
List rows you slide sideways to show buttons behind them (archive, delete…). A long swipe runs the edge button.

```tsx
<SwipeActions className="gk-card gk-card--flush" onAction={(action, ctx) => {
  if (action === 'cancel') toast('Booking cancelled', { undo: () => ctx.undo() });
}}>
  {bookings.map((b) => (
    <SwipeItem key={b.id} id={b.id}
      end={[{ id: 'cancel', label: 'Cancel', icon: 'trash', tone: 'bad', remove: true }, { id: 'call', label: 'Call', icon: 'phone' }]}>
      <BookingRow booking={b} />
    </SwipeItem>
  ))}
</SwipeActions>
```
- `SwipeItem`: `id`, `start` (pull right), `end` (pull left), `look: 'both' | 'icons' | 'labels'`, `label`. Children are the row.
- `SwipeActions`: `full`, `fullAt`, `single`, `haptic`. `onAction(action, ctx)`: ctx is `{ row, id, action, undo() }`. `onOpen(row, side)` · `onClose(row)`.
- A row with `remove: true` slides off and is hidden. Remove it from your list when you are done, or call `ctx.undo()` to bring it back.

### Kanban
Columns of cards you drag between columns or up and down. A picked-up card hangs from where you hold it.

```tsx
<Kanban
  columns={[{ id: 'todo', title: 'To do' }, { id: 'doing', title: 'Doing', limit: 3 }, { id: 'done', title: 'Done' }]}
  cards={tasks}
  renderCard={(t) => <TaskCard task={t} />}
  onMove={(card, { to, index }) => moveTask(card.id, to, index)}
/>
```
- `renderCard(card)` draws each card with React. Leave it out to get the built-in card (`tags`, `title`, `text`).
- `cards` changes are applied in place: new cards grow in, removed ones fold away, moved ones slide.
- `strictLimit`, `canDrop(card, column)`. `onMove(card, { from, to, index })` (return false to put it back) · `onOpen(card)` · `onAdd(column)`.

### Notifications
A notification feed, newest first and grouped by day. New ones slide in at the top, and unread dots fade when read.

```tsx
<Notifications
  items={notes}
  onOpen={(n) => markRead(n.id)}
  onAction={async (n, action) => { await api.answer(n.id, action); return action === 'accept' ? 'Accepted' : 'Declined'; }}
/>
```
- `items`: `{ id, time, title, body, person, icon, tone, read, actions, href }`. Changes are applied in place.
- `filter: 'all' | 'unread'`, `group`, `header`, `tabs`, `markAll`, `dismissible`, `height`, `plain`, `locale`.
- `onOpen(item)` · `onAction(item, actionId)` · `onDismiss(item)` · `onChange(unreadCount)`.

### Activity
An activity timeline: who did what, and when. The line draws down, and new events push in at the top.

```tsx
<Activity
  locale="th"
  items={[{ id: 'a1', who: { name: 'Pim' }, what: 'returned the Honda Click', time: returnedAt, icon: 'check', tone: 'good' }]}
/>
```
- `items`: `{ id, time, who, what, title, detail, icon, tone }`. New ones at the top are added with the push-down motion.
- `marks: 'auto' | 'icon' | 'avatar' | 'dot'`, `latest`, `max`, `intro`, `locale`, `format(date)`, `refresh`.

### Pagination
Page numbers with previous and next arrows. The highlight stretches from number to number.

```tsx
<Pagination total={240} pageSize={size} value={page} onChange={(p, s) => { setPage(p); setSize(s); }} />
```
- `value` / `defaultValue`: the page (from 1). `total` changes are applied in place. `onChange(page, pageSize)`.
- `pageSize`, `sizes`, `siblings`, `boundaries`, `info`, `look: 'numbers' | 'simple'`, `compact`, `words`.

### Breadcrumbs
The path to the current page. A long path folds its middle steps into “…”.

```tsx
<Breadcrumbs
  items={[{ label: 'Fleet', href: '/fleet' }, { label: 'Scooters', href: '/fleet/scooters' }, { label: 'Honda Click' }]}
  onNavigate={(item, i, e) => { if (item.href) { e.preventDefault(); router.push(item.href); } }}
/>
```
- `items`: `{ label, href, icon, id }`. A new path is set like a route change: shared steps stay, new ones slide in.
- `max`, `separator: 'chevron' | 'slash' | 'dot'`, `size`. `onNavigate(item, index, event)`.

### Navbar
The bar across the top of a website: logo, links with a pill on the current page, search, currency, alerts, a call to
action and the account menu. `variant`: `'row'` (one row), `'tabs'` (tabs on a second row) or `'icons'` (the visitor's
pages as icons with a name under each). It folds into a menu sheet when the bar itself is narrow.

```tsx
<Navbar variant="row" brand={{ name: 'Gecko Rent', href: '/' }} sticky
  links={[{ id: 'home', label: 'Home', href: '/' }, { id: 'find', label: 'Find a bike', href: '/find' }]}
  current={route.id}
  quick={[{ id: 'bookings', label: 'My bookings', icon: 'calendar', count: bookings.length }]}
  user={me && { name: me.name, sub: 'Member', menu: [{ id: 'out', label: 'Sign out', tone: 'bad' }] }}
  onNavigate={(item, e) => { if (item.href) { e.preventDefault(); router.push(item.href); } }}
/>
```
- A new `current` slides the pill; new counts spring in place; any other change redraws the bar.
- `search`, `locale`, `bell` are buttons: open your own palette, picker or feed in `onSearch`, `onLocale(button)`, `onBell(button)`.
- ref → `{ current, setCurrent(id), setCount(id | 'bell', n), open(), close(), el }`.

### Skeleton
Grey placeholders in the shape of what is loading. When loading ends, the real rows rise into their place.

```tsx
<Skeleton look="list" rows={4} loading={!riders} label="Riders">
  {riders && <RiderList riders={riders} />}
</Skeleton>
```
- Children are the real content. When `loading` turns false the content is revealed. Set it back to true to show the placeholders again.
- `look: 'list' | 'card' | 'text' | 'table' | 'custom'`, `rows`, `avatar`, `media`, `lines`, `cols`, `shimmer`, `label`.

### Alert
A message in the page: saved, couldn't save, a warning. Tone and text changes cross-fade and slide.

```tsx
<Alert tone="bad" title="Couldn't save the booking" dismissible open={showError} onClose={() => setShowError(false)}
  actions={[{ label: 'Try again', primary: true, run: () => saveBooking() }]}>
  The Honda Click is already booked on <b>4–6 Dec</b>.
</Alert>
```
- Children are the message. `tone`, `title`, `icon` and `actions` change in place.
- `open: false` folds it away, and `true` grows it back. `onClose()` runs after ✕ or Esc closes it.
- `look: 'soft' | 'outline' | 'solid' | 'banner'`, `dismissible`, `words`.

### Chat

Bubbles, sent / read ticks, retry, typing dots and a box to write in.

```tsx
<Chat me={user.id} people={people} messages={messages} typing={typingIds} onSend={(text) => api.send(text)} />
```

- `messages`: `{ id, from, text, time, status }`; new ones are added in place (with ids), a changed `status` updates its ticks.
- `onSend(text)`: return a promise (it may resolve to `{ id, time }`); throw and it shows “Not sent · Retry”.
- `typing`: ids or names, or `false`. `composer`, `avatars`, `time(date)`, `words`.
- `ref` → `{ messages, add(m), set(list), status(id, s), typing(who), send(text), scrollToEnd(), focus(), el }`.

### Countdown

Time left until a moment, each digit dropping in as it changes.

```tsx
<Countdown to={booking.returnAt} onEnd={() => setLate(true)} />
```

- `to`: a Date, a date string or ms; a new `to` counts to it in place.
- `units`, `hideZero`, `labels` (`'long'` `'short'` `'none'`), `look` (`'cards'` `'plain'`), `size`, `urgent`, `words`, `onTick(ms)`.
- `ref` → `{ left, ended, set(to), stop(), start(), el }`.

### CompareTable

Plans side by side; a band glides behind the column under the pointer.

```tsx
<CompareTable plans={plans} features={features} highlight="plus" value={plan} onSelect={(p) => setPlan(p.id)} />
```

- `plans`: `{ id, name, price, period, note, badge, cta }`. `features`: `{ label, hint, values }` and `{ group }` rows.
- `value` / `defaultValue`: the chosen plan's id. `highlight`, `narrow` (620), `words`.
- `ref` → `{ value, select(id), el }`.

### Checklist

The small steps inside a task: a drawn strike-through, a progress bar and a count that rolls.

```tsx
<Checklist title="Before handover" value={steps} onChange={setSteps} hideDone celebrate="confetti" />
```

- `value` / `defaultValue`: `[{ id, text, done }]`. A new `value` with the same ids changes ticks and words in place (with motion); a different list draws it again.
- Drag by the handle or Alt + arrows to reorder; type at the bottom to add; double-click (or Enter) to change the words; the × deletes.
- `title` (`true`, your text, or `false`), `hideDone`, `add`, `edit`, `remove`, `sort`, `readOnly`, `celebrate` (`'glow'` `'confetti'` `false`), `words`.
- `onChange(items)`. `ref` → `{ items, add(text), set(items), toggle(id, done), remove(id), el }`.

### Gantt

A project plan: bars from start to end day with progress, milestones, groups, a today line and finish → start arrows.

```tsx
<Gantt value={tasks} onChange={(tasks, changed) => { setTasks(tasks); api.save(changed) }} onConflict="push" />
```

- `value` / `defaultValue`: `[{ id, name, start, end, progress, deps, group, who, color, milestone }]` (`'YYYY-MM-DD'`, the end day counts). A new `value` glides the bars in place.
- Drag a bar to move it, an end to stretch it (snaps to days); Tab to a bar and use the arrows (Shift = its end).
- `from`, `to`, `today` (a Date made on each render is fine), `dayWidth`, `labelWidth`, `readOnly`, `onConflict` (`'push'` `'warn'`), `groups`, `links`, `scrollToToday`, `locale`, `sub(task, days)`, `words`.
- `onChange(tasks, changedTask)`, `onOpen(task, bar)`. `ref` → `{ tasks, from, to, set(tasks), scrollTo(date), el }`.

### PriceSummary

A booking's price breakdown whose amounts roll when anything changes.

```tsx
<PriceSummary rate={320} units={days} extras={extras} discount={promo} fee={50} deposit={2000}
  format={(n) => '฿' + n.toLocaleString()} coupon={(code) => api.coupon(code)} />
```

- `rate` × `units`, `extras` (`[{ id, label, price, per: 'unit' | 'once', on }]`), `discount` (`{ type: 'percent' | 'amount', value, label }`), `fee`, `deposit`, `depositMode` (`'separate'` `'included'`).
- New props are applied in place: amounts roll digit by digit, lines grow in or fold away.
- `toggleExtras`: a tick box on each extra. `coupon(code)` → a discount or `null` (shows a coupon field). `title`, `saving`, `format`, `round`, `words`.
- `onChange({ total, lines, extras, discount })` when people tick an extra or use a coupon. `ref` → `{ total, lines, extras, toggle(id, on), el }`.

### ReviewSummary

The average with stars filled to the fraction and five bars that filter by stars.

```tsx
<ReviewSummary counts={{ 5: 96, 4: 22, 3: 6, 2: 2, 1: 2 }} aspects={[{ label: 'Cleanliness', score: 4.8 }]} value={stars} onFilter={setStars} />
```

- `counts` or `reviews` (`[{ stars }]`), `average`, `aspects`, `aspectMax`, `filterable`, `barText` (`'count'` `'percent'`), `locale`, `words`.
- `value` / `defaultValue`: the star bar picked (1–5) or `null` for all; a new `value` lights its bar in place. New counts glide the bars.
- `onFilter(stars | null)`. `ref` → `{ filter, average, total, setFilter(n), el }`.

### ListingCard

One thing for rent: swipeable photos, price per day, stars, place, a save heart and Promoted / Instant book tags.

```tsx
<ListingCard id={bike.id} href={`/bikes/${bike.id}`} title={bike.name} photos={bike.photos} price={bike.price} unit="day"
  rating={4.86} reviews={128} location="Nimman, Chiang Mai" badges={['instant']} format={(n) => '฿' + n.toLocaleString()}
  saved={saved} onSave={(on) => api.save(bike.id, on)} onOpen={(id, e) => { e.preventDefault(); router.push(`/bikes/${id}`) }} />
```

- Draws the same HTML as `listingCard()`, so it renders on the server; the photos, heart and lift wake up in the browser.
- `saved` (controlled) or `defaultSaved`; `onSave(saved, id)` may return a promise (the heart goes back if it fails). `promoted`: a new value pops the tag in with a shine.
- `title`, `photos`, `price`, `unit`, `rating`, `reviews`, `location`, `distance`, `badges` (`'instant'`, `'new'`, text or `{ text, icon, tone }`), `layout` (`'grid'` `'row'`), `heading`, `ratio`, `format`, `words`, `className`.
- `onOpen(id, event)`, `onPhoto(index)`. Other props draw the card again. `ref` → `{ id, saved, setSaved, promoted, setPromoted, index, go(i), next(), prev(), el }`.

### ListingGrid

A feed of listing cards with an in-feed ad every few cards and more pages near the end.

```tsx
<ListingGrid items={firstPage} load={(page) => api.search(query, page)} loadAd={(n) => api.ad('feed', n)}
  card={{ format: (n) => '฿' + n }} onOpen={(id, e) => { e.preventDefault(); router.push(`/bikes/${id}`) }} />
```

- `items`: listings on hand (page 1; each is [ListingCard](#listingcard) options). New `items` start it again with them (a new search).
- `load(page)` → a promise of the next page (`[]` = the end; a failure shows "Try again"). `auto` (load near the end) or `false` for a "Load more" button.
- `loadAd(n)`, `adFirst` (3), `adEvery` (6), `ad` ([AdSlot](#adslot) options). `layout`, `min` (smallest card width) apply at once. `card`, `render`, `skeletons`, `margin`, `words`.
- `onSave(saved, id, item)`, `onOpen(id, event, item)`, `onLoad(items, page)`, `onAdImpression(info)`, `onAdClick(info)`.
- `ref` → `{ items, page, loading, done, cards, ads, more(), append(items), reset(items), el }`.

### SellerBadge

Who you would rent from: photo or initials, a Verified seal, a level tag and the numbers that build trust.

```tsx
<SellerBadge name="Somchai P." photo={seller.photo} verified level="top" rating={4.9} reviews={128} rentals={312} reply={45}
  since={2021} layout="card" following={following} onFollow={(on) => api.follow(seller.id, on)} onContact={openChat} />
```

- Draws the same HTML as `sellerBadge()` (renders on the server); in the browser the tick draws itself, the level tag pops and the numbers count up when it comes into view.
- `layout` (`'row'` `'card'`), `href`, `initials`, `tone`, `location`, `actions` (card default `['contact', 'follow']`), `words`, `className`.
- `following` (controlled) or `defaultFollowing`; `onFollow(on)` may return a promise (the heart goes back if it fails). `onContact()`, `onAction(id)`.
- `ref` → `{ following, setFollowing(on), el }`.

### AdSlot

A place for an ad that keeps its size from the start, loads when it scrolls near and counts viewable impressions.

```tsx
<AdSlot size="rectangle" load={(info) => api.ad('sidebar', info)} fallback={{ href: '/advertise' }} onImpression={(info) => track(info)} />
```

- `size`: `'leaderboard'` (a mobile banner when narrow), `'mobile-banner'`, `'rectangle'`, `'skyscraper'`, `'billboard'`, `'infeed'` or `{ w, h }`.
- `load(info)` → `{ html }`, `{ image, href, title, text, alt, brand, cta }` or `null` (sync or a promise). `fallback`: `null` folds away, a creative, or `{ href, text, sub }` for an "Advertise here" panel.
- `lazy`, `margin`, `label`, `target`, `index`, `words`. A new size, label or words redraws it and asks again; a new `load` is used from the next `reload()`.
- `onImpression(info)` (half on screen for a second, once per ad), `onClick(info)`, `onLoad(info)`, `onError(err)`. `ref` → `{ loaded, state, creative, reload(), el }`.

### Tracker

Where something is on its way, like a parcel tracker: stages behind are ticked, the current one breathes, and the dot
travels along the line when it moves on.

```tsx
<Tracker value={booking.stage} onChange={(id) => setStage(id)} stages={[
  { id: 'booked', label: 'Booked', time: 'Mon 10:00', sub: 'Order #1042' },
  { id: 'out', label: 'Picked up', time: 'Tue 09:12', flag: 'warn', note: '12 min late' },
  { id: 'use', label: 'In use', expected: 'Fri 18:00' },
  { id: 'back', label: 'Returned' },
]} />
```

- `value` / `defaultValue`: the current stage id; a new `value` moves there with the motion (it does not call `onChange`).
- `stages`: `{ id, label, time, sub, expected, flag ('warn' | 'bad'), note }`; new stages, `words` or `size` are applied in place, keeping the stage.
- `finish` (the last stage is drawn ticked, default `true`), `direction` (`'auto'` `'horizontal'` `'vertical'`), `minStage` (120), `size` (`''` `'sm'`), `words`.
- `onChange(id, stage)` after `ref.next()` / `ref.prev()`. `ref` → `{ value, index, stage, set(id), next(), prev(), el }`.

### SegProgress

A row of short bars, one per step, like the bars on top of a story ("Step 2 of 4").

```tsx
<SegProgress steps={['Bike', 'Dates', 'Extras', 'Pay']} value={step} onChange={setStep} jump />
<SegProgress count={5} duration={5} playing={!paused} look="media" label={false} onEnd={closeStory} />
```

- `value` / `defaultValue`: the step (0-based); `fraction`: how full the current bar is (0…1) when you drive it. A new `value` goes there quietly.
- `duration` (seconds per step, > 0 fills by itself), `playing` (a new value plays / pauses), `autoplay`, `loop`.
- `count` or `steps`, `jump` (tap a bar or use the arrow keys), `label`, `toggle`, `look` (`''` `'media'`), `size` (`''` `'sm'` `'lg'`), `words`.
- `onChange(index)` when the step changes (a tap, the timer, `ref.next()`), `onStep(index)`, `onEnd()`. `ref` → `{ value, index, playing, ended, set, next(), prev(), play(), pause(), el }`.

### Completeness

"Your profile is 60% complete": a ring that counts, the things that make up the whole and a hint for the next best one.

```tsx
<Completeness title="Your profile" value={items} onPick={(item) => openForm(item.id)} onComplete={() => toast('All set')} />
```

- `value` / `defaultValue`: `[{ id, label, weight, done, sub }]` (weights are shares, they need not add up to 100). A new `value` ticks the changed rows with motion and fills the ring.
- Missing things are buttons: `onPick(item)` (also the hint). At 100% it glows, throws confetti (`celebrate`) and folds to a "Complete" badge (`fold`, `foldDelay`).
- `title`, `size` (ring px, 64), `hint`, `words`. `onChange(items)` after `ref.complete(id)`, `onComplete()`.
- `ref` → `{ value, percent, folded, set(items), complete(id), fold(on), el }`.

### GoalBar

An amount counting toward a target, with milestones that light up as the bar passes them.

```tsx
<GoalBar title="December sales" value={sales} target={60000} expected={30000} format={(n) => '฿' + n.toLocaleString()}
  milestones={[{ at: 20000, label: 'Bronze' }, { at: 40000, label: 'Silver' }]} onReach={() => toast('Goal reached')} />
```

- `value`: a new amount counts up (or down) to it. `target`, `milestones` (`{ at, label }`), `expected` (a ghost bar + ahead / behind).
- `mode`: `'goal'` (past the target turns green with confetti) or `'budget'` (amber from `warnAt`, red and striped past 100%).
- `format(n)`: a new arrow function on every render is fine; it draws again only when the text it writes changes (e.g. another currency).
- `title`, `showTarget`, `celebrate`, `words`. `onReach(value)`, `onOver(value)`, `onMilestone(m)` (not on the first count-up). `ref` → `{ value, set(n), el }`.

### UploadQueue

One panel that looks after many uploads at once: a few run, the rest wait, each row can pause, retry or go.

```tsx
const queue = useRef<Mounted<UploadQueueHandle>>(null);
<UploadQueue ref={queue} upload={(file, { progress, signal }) => api.upload(file, { onProgress: progress, signal })}
  onChange={(items) => setFiles(items)} onDone={() => toast('All uploaded')} />
<input type="file" multiple onChange={(e) => e.target.files && queue.current?.add(e.target.files)} />
```

- It is not a drop zone: hand it files with `ref.add(files)` (a FileList, `File[]` or `{ name, size, type }` rows you drive by hand).
- `upload(file, { progress, signal, id, resumeFrom, attempt })` → a promise; call `progress(0…1)` or `progress(loaded, total)`, stop when `signal` aborts. Give it from the start (it is called through the latest props).
- The list is read-only: `onChange(items)` (added, removed, a new status), `onProgress(items, { pct, done, total, speed, left })`, `onDone(items)`, `onError(item, error)`. `defaultValue`: rows to start with.
- `parallel` (2), `fold`, `foldDelay`, `collapsed` (a new value folds / opens the list), `format`, `words`.
- `ref` → `{ value, busy, add(files), pause(id), resume(id), retry(id), remove(id), pauseAll(), resumeAll(), cancelAll(), clearDone(), progress(id, f), done(id), fail(id, msg), collapse(on), el }`.

### UsageBar

How much of a limit is used and by what: one bar of coloured parts, a legend and "2.4 GB of 15 GB used · 12.6 GB left".

```tsx
<UsageBar title="Storage" total={15e9} onSelect={(part) => openFolder(part.id)} parts={[
  { id: 'photos', label: 'Photos', value: 1.2e9 }, { id: 'docs', label: 'Documents', value: 4e8 }, { id: 'video', label: 'Video', value: 3e9 },
]} />
```

- `parts` (or `value`): `[{ id, label, value, color }]`; they grow in when the bar first shows, and a new list glides every part to its size.
- `total` (0 = no limit), `warnAt` (0.85: the summary turns warm; over the limit it turns red), `format` (bytes → KB / MB / GB by default; any count works).
- `title`, `size` (`''` `'sm'` `'lg'`), `legend`, `summary`, `percent`, `words`. Other props are applied in place.
- `onSelect(part)`: the legend items become buttons. `ref` → `{ value, used, state, set(parts), highlight(id), el }`.

### TimeLeft

A ring that empties as a span of time runs out (a rental, a booking hold), then counts the time late on a red ring.

```tsx
<TimeLeft start={booking.pickupAt} end={booking.returnAt} onWarn={() => notify('Almost time')} onEnd={() => setLate(true)} />
```

- `start`, `end`: a Date, a date string or ms. A new `end` (extend the rental) sweeps the ring back; every prop is applied in place.
- `warnAt` (0.15 of the span; above 1 = ms left), `overtime` (count the time late, default `true`), `size` (`'sm'` `'md'` `'lg'`), `label` (text, `false`, or "Until 18:00"), `locale`, `timeFormat(date)`, `words`.
- `now`: pretend it is this moment (ms / Date / string; the clock runs on from it) or a function — handy for tests and demos.
- `onWarn()`, `onEnd()` (only when it crosses the end), `onOvertime(msLate)` (once a minute), `onTick(msLeft)`. `ref` → `{ left, state, fraction, label, start(), stop(), el }`.

### BookBar

The booking bar that sticks to the bottom of a listing on a phone: price, dates and a Book button with the total.

```tsx
const box = useRef<HTMLDivElement>(null);
<div ref={box}>{/* the booking box */}</div>
<BookBar price={250} unit="day" dates={range} total={total} note="Free cancellation" watch={box}
  onDates={() => setPicking(true)} onBook={() => api.book(listing.id)} />
```

- `watch` (a ref, an element or a selector): the bar slides up only while that box is out of sight. Without it, `open` shows / hides it.
- `price`, `unit`, `was`, `dates` (a label or `{ start, end }`), `count` (`'days'` `'nights'`), `total`, `note`, `cta`, `root`, `below` (768; 0 = always), `fixed` (false = the bottom of its positioned parent), `format`, `locale`, `words`. Every prop is applied in place.
- `onBook()` may return a promise (reject or `false` = failed: the button shakes). `onDates()`, `onShow()`, `onHide()`. `ref` → `{ shown, show(), hide(), el }`.

### BookingRequest

The owner's card for a rental request: renter, listing, dates, pay / earn, message and a bar that empties until the answer is due.

```tsx
<BookingRequest renter={{ name: 'Anna K.', rating: 4.9, trips: 12, verified: true }} listing={{ title: bike.name, image: bike.photo }}
  dates={{ start: '2026-12-12', end: '2026-12-15' }} total={1000} earn={900} message={req.message}
  sentAt={req.createdAt} expiresAt={req.answerBy} status={req.status}
  onAccept={() => api.accept(req.id)} onDecline={(reason) => api.decline(req.id, reason)} onChange={(s) => setStatus(s)} />
```

- `status` (`'pending'` `'accepted'` `'declined'` `'expired'`): a new value moves the card there.
- Decline asks why first (`reasons`; `[]` = no question). `onAccept()` / `onDecline(reason)` may return a promise (`false` = failed).
- `warnAt` (0.25), `now` (tests, demos), `count`, `format`, `locale`, `words`. `onMessage()`, `onExpire()`, `onChange(status)`. `ref` → `{ status, reason, set(status, { reason }), el }`.

### CompareTray

A tray at the bottom of results: tapped listings fly into its places; full, it shakes; Compare turns on from two.

```tsx
const tray = useRef<Mounted<CompareTrayHandle>>(null);
<CompareTray ref={tray} value={picked} onChange={setPicked} max={3} onCompare={(items) => router.push(`/compare?ids=${items.map((i) => i.id)}`)} />
<button onClick={(e) => tray.current?.toggle({ id: bike.id, title: bike.name, image: bike.photo, sub: '฿250 / day' }, e.currentTarget)}>Compare</button>
```

- `value` / `defaultValue` / `onChange(items)`: `[{ id, title, image, sub }]`. Add through `ref.add(item, fromEl)` / `toggle` to get the flight from the card.
- `max` (3), `minimum` (2), `fixed` (false = where it is), `words`. `onCompare(items)`, `onFull(item)`.
- `ref` → `{ items, has(id), add(item, fromEl?), remove(id), toggle(item, fromEl?), clear(), el }`.

### SavedSearch

"Save search" with a bell grows into a panel (filters, how often, name) and shrinks back into "Alert on · Daily".

```tsx
<SavedSearch filters={['Scooter', 'Chiang Mai', '฿200–800']} value={alert} onChange={setAlert} newCount={newMatches}
  onSave={(v) => api.saveSearch(query, v)} onRemove={() => api.removeSearch(query)} />
```

- `value` / `defaultValue`: `null` (not saved) or `{ frequency, name }`; `onChange(value)` after a save or "Turn off".
- `onSave({ frequency, name })` / `onRemove()` may return a promise (`false` = failed).
- `filters`, `name`, `frequencies`, `frequency`, `newCount` (a new count pops onto the button), `words`. `onOpen()`, `onClose()`. `ref` → `{ value, open, show(), hide(), el }`.
- `onOpenChange(open)` — `true` when it opens, `false` when it closes (after the callbacks above).

### OfferBox

Offer a lower price: a rolling amount, − / + and "−10 %" chips, and a bar of how likely the owner says yes.

```tsx
<OfferBox asking={250} unit="day" units={7} min={200} value={amount} onChange={setAmount}
  status={status} counter={counter} onSend={({ amount, message }) => api.offer(listing.id, amount, message)}
  onAccept={(p) => api.acceptCounter(listing.id, p)} onAgain={() => setStatus('draft')} />
```

- `value` / `defaultValue` / `onChange(amount, { zone, total })`; the zones are `great`, `good`, `low` and `tooLow` (below `min`, which is never shown).
- `status` (`'draft'` `'sent'` `'countered'` `'accepted'` `'declined'`) with `counter` (the owner's price) for `'countered'`.
- `step`, `chips` (`[5, 10, 15]`), `strict`, `message`, `format`, `locale`, `words`. `ref` → `{ value, zone, status, setStatus(status, { amount }), el }`.

### SlotBid

Bid for a ranked ad spot: your row slides up and down a ladder of other bids, with views a day and the total.

```tsx
<SlotBid bids={[120, 95, 80, 60, 40]} spots={5} views={[1800, 1100, 700, 450, 250]} value={bid} onChange={setBid}
  min={20} max={300} step={5} days={7} label='Search results · "scooter"' onSubmit={({ bid, days }) => api.placeBid(slot.id, bid, days)} />
```

- `value` / `defaultValue` / `onChange(bid, { rank, views, total, days })`; `rank` is 0 below the last shown place.
- `bids` (no names shown), `spots` (5), `views` (array or `(rank) => n`), `days` (null = no total), `dayChoices`, `format`, `locale`, `words`.
- `onSubmit({ bid, rank, views, days, total })` may return a promise. `ref` → `{ value, rank, days, el }`.

## Action buttons

### LikeButton

A like, star or bookmark button that pops (or fills) when it turns on, with a count that rolls up and down.

```tsx
'use client';
import { LikeButton } from '@gecko-ui-kit/react';

export function SaveBike({ bike }: { bike: { id: string; saved: boolean; saves: number } }) {
  return (
    <LikeButton
      kind="bookmark"
      defaultPressed={bike.saved}
      count={bike.saves}
      // return the request: if it fails, the button goes back and shakes
      onChange={(on) => fetch(`/api/bikes/${bike.id}/save`, { method: on ? 'PUT' : 'DELETE' })
        .then((r) => { if (!r.ok) throw new Error(String(r.status)); })}
    />
  );
}
```

- `kind`: `'heart'` (default), `'star'` or `'bookmark'`.
- `pressed` (controlled) or `defaultPressed`. Controlled: set it from `onChange`, and set it back yourself if your request fails.
- `count`: a number shows a rolling count; a new value (for example from the server) rolls to it.
- `label` / `onLabel`, `iconOnly`, `size` (`'sm'` `''` `'lg'`), `tone`, `format(n)`, `words`.
- `onChange(pressed, count, handle)`: return a promise; if it fails, the button goes back with a shake.
- `ref` → `{ pressed, count, set(on), toggle(), setCount(n), el }`.

### BellSwitch

A notification switch: turning it on rings the bell, turning it off draws a slash across it. `BellButton` is the same component.

```tsx
const [alerts, setAlerts] = useState(true);
const bell = useRef<Mounted<BellHandle>>(null);
useEffect(() => onNewBooking(() => bell.current?.ring()), []);

<BellSwitch ref={bell} label="Booking alerts" on={alerts}
  onChange={(on) => { setAlerts(on); return saveSetting('booking-alerts', on); }} />
```

- `on` (controlled) or `defaultOn`.
- `label` (any React node; a string with `iconOnly`), `iconOnly`, `tone`, `words: { label, on, off }`.
- `onChange(on, handle)`: return a promise; if it fails, it switches back with a shake.
- `ref` → `{ on, set(on), toggle(), ring(), el }`: `ring()` when something new comes in.

### BellButton

Another name for `BellSwitch` (the same component, the same props and ref), to match the vanilla `bellBtn()`.

```tsx
<BellButton iconOnly label="Booking alerts" defaultOn onChange={(on) => saveSetting('booking-alerts', on)} />
```

### PayButton

A checkout button: a card swipes through, "Processing", then "Paid" with a tick, or red "Try again" when the payment fails.

```tsx
<PayButton
  label={<>Pay <b>฿{total}</b></>}
  block
  onPay={async () => {
    const r = await fetch('/api/checkout', { method: 'POST', body: JSON.stringify(cart) });
    if (!r.ok) throw new Error('Card declined');
    return r.json();            // resolves = paid
  }}
  onDone={(receipt) => router.push(`/bookings/${(receipt as { id: string }).id}`)}
  onFail={(error) => setCardError(String(error))}
/>
```

- `onPay(handle)`: resolve = paid; throw, reject or return `false` = failed.
- `onDone(result, handle)`, `onFail(error, handle)`.
- `label` (any React node), `variant` (`'dark'` default, `'primary'`), `size` (`'lg'` default), `block`, `icon` (`'card'`, `''` for none).
- `card` (the swipe, default on), `minBusy` (1.4 s), `back` (3 s; `0` stays "Paid"), `words`.
- `ref` → `{ state, pay(), reset(), el }`.

### SpeedDial

A round + button that fans out a few labelled quick actions.

```tsx
<SpeedDial
  fixed
  actions={[
    { id: 'booking', label: 'New booking', icon: 'calendar' },
    { id: 'bike', label: 'Add a bike', icon: 'plus' },
    { id: 'note', label: 'Write a note', icon: 'edit' },
  ]}
  onSelect={(a) => router.push(`/new/${a.id}`)}
/>
```

- `actions`: `{ id, label, icon }` (icon name or `<svg>` string); a new list is swapped in place.
- `direction` (`'up'` / `'down'`), `side` (`'right'` / `'left'`), `labels`, `fixed`, `icon`, `words: { label, actions }`.
- `onSelect(action, handle)`, `onToggle(open, handle)`, then `onOpenChange(open)`.
- `ref` → `{ isOpen, open(), close(), toggle(), setActions(list) (or setItems(list)), el }`.

### Typing

Three bouncing dots in a chat bubble, with "Pim is typing…".

```tsx
<Typing visible={typingNames.length > 0} names={typingNames} />
```

- `visible`: shows or hides it in place (the row opens and closes, `collapse`).
- `names`: `'Pim'` or `['Pim', 'Mali']`; changes in place.
- `text`, `bubble`, `size` (`'sm'` `''` `'lg'`), `tone` (`'muted'` `'accent'` `'ink'`), `collapse`, `words: { anon, one, two, many }`.
- `ref` → `{ visible, text, show(), hide(), set(names), el }`.

### CopyButton and CopyField

The icon turns into a tick and “Copy” rolls to “Copied”.

```tsx
<CopyButton text={booking.code} />
<CopyButton text={() => shareLink()} iconOnly label="Copy link" size="sm" onCopy={() => toast('Link copied')} />
<CopyField text={account.number} label="Copy account number" />
```

- `text`: a string, or a function called when pressed. `label`, `iconOnly`, `size` (`'sm'`), `variant` (`'ghost'` `'primary'`), `reset` (ms), `words`.
- `onCopy(text)`, `onError(text)`. Other props go to the `<button>`.
- `ref` → `{ copy(), state, el }`.

### QtyButton

"Add" that stretches open into − 1 + (the number rolls); at the lowest amount the − is a bin that folds it back.

```tsx
const [qty, setQty] = useState(0);

<QtyButton item="Helmet" max={stock} value={qty} onChange={setQty} />
```

- Draws the same HTML as `qtyBtn()` (renders on the server). `value` (controlled) or `defaultValue`; `onChange(n, handle)`.
- `min` (0), `max`, `step` (1), `start` (what "Add" puts in), `label`, `icon` (`'plus'`, `''` for none), `item` (names it for screen readers).
- `size` (`'sm'` `''` `'lg'`), `variant` (`'primary'` `'dark'` `'soft'`), `block`, `bin`, `disabled`, `format(n)`, `words`. All change in place.
- Arrow keys and + / − change the number from either button. `ref` → `{ value, open, set(n), stepBy(±1), el }`.

### SwipeConfirm

Drag the handle to the end to confirm (or hold Space); early release springs back, then a spinner, a drawn tick and "Confirmed".

```tsx
<SwipeConfirm label="Slide to return the bike" tone="good" resetAfter={2000}
  onConfirm={() => fetch(`/api/rentals/${id}/return`, { method: 'POST' }).then((r) => r.ok)} />
```

- `onConfirm(handle)`: return a promise for the spinner; throw, reject or return `false` = it shakes and springs back.
- `onCancel(progress, handle)` when let go early. `label`, `tone` (`'accent'` `'good'` `'bad'` `'warn'`), `threshold` (0.9),
  `resetAfter` (ms, 0 = stays "Confirmed"), `disabled`, `haptic`, `words`. Every prop changes in place.
- `ref` → `{ state, progress, confirm(), reset(), el }`.

### ToggleGroup

Joined buttons that stay pressed: one at a time (a highlight slides) or, with `multiple`, each on its own (pressed neighbours join into one band).

```tsx
const [days, setDays] = useState(['mon', 'tue']);

<ToggleGroup multiple label="Repeat on" value={days} onChange={setDays}
  items={[{ id: 'mon', label: 'Mon' }, { id: 'tue', label: 'Tue' }, { id: 'wed', label: 'Wed' }]} />
```

- Draws the same HTML as `toggleGroupHtml()`. `items`: `{ id, label, icon, disabled }`, `[id, label, icon]` or plain ids.
- `value` (controlled) or `defaultValue`: an id or `null`, or an array of ids with `multiple`. `onChange(value, handle, id)`.
- `allowEmpty` (default: yes with `multiple`), `iconOnly`, `size`, `block`, `label` (the group's name), `disabled`, `words`.
  New `items` / `multiple` / `iconOnly` rebuild the buttons in place and keep the value.
- `ref` → `{ value, set(value), toggle(id), el }`.

### FollowButton

"Follow" → "Following" with a drawn tick and a gliding width, "Unfollow" on hover, an optional rolling count.

```tsx
<FollowButton name={shop.name} count={shop.followers} defaultFollowing={shop.following}
  onChange={(on) => fetch(`/api/shops/${shop.id}/follow`, { method: on ? 'PUT' : 'DELETE' })
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); })} />
```

- Draws the same HTML as `followBtn()`. `following` (controlled) or `defaultFollowing`; `onChange(following, count, handle)`:
  return a promise and it goes back with a shake if it fails (controlled: set your state back too).
- `count`: a number shows a rolling count; a new value rolls to it. `name` (for screen readers), `size`, `variant`
  (`'primary'` `'dark'` `'soft'`), `block`, `format(n)`, `words`.
- `ref` → `{ following, count, set(on), toggle(), setCount(n), el }`.

### ResendButton

"Resend code" that rests after a press ("Resend in 0:30", the digits roll, a line drains), then pops back.

```tsx
<ResendButton seconds={30} startCounting onResend={() => api.sendOtp(phone)} />
```

- Draws the same HTML as `resendBtn()`, inside a box of its own (the status line for screen readers sits next to the button).
- `onResend(handle)`: a promise shows a spinner; resolve = the wait starts, reject or `false` = it shakes and is ready again.
- `onReady(handle)`, `onTick(seconds, handle)`. `startCounting`: it starts resting on mount.
- `seconds` (30), `label` and `words` change from the next wait; `variant` (`'link'` default, `''`, `'ghost'`, `'primary'`, `'dark'`),
  `size`, `icon` (`'refresh'`), `block` draw it again. `words.wait`: `'Resend in {time}'`, `words.time(s)`.
- `ref` → `{ state, remaining, start(seconds?), reset(), resend(), el }`.

### BackToTop

A round button that springs up after you scroll down, with a ring that fills as you read, and glides back up.

```tsx
<BackToTop />                                   // the page

const list = useRef<HTMLDivElement>(null);       // a scrolling box
<div style={{ position: 'relative' }}>
  <div ref={list} style={{ height: 480, overflow: 'auto' }}>…</div>
  <BackToTop target={list} offset={200} />
</div>
```

- Makes its own button (on `<body>`, or right after the box) and renders nothing itself; it goes away on unmount.
- `target`: an element, a ref or a selector (the window when left out); its parent should be `position: relative`.
  `container`: where the button goes. A new target or container makes the button again; other props change in place.
- `offset` (400), `side` (`'right'` `'left'`), `bottom` / `inset` (24), `size` (`''` `'sm'` `'lg'`), `variant` (`'card'` `'dark'` `'primary'`),
  `ring`, `label`, `words`, `focusTo`, `onTop(handle)`.
- `ref` → `{ visible, progress, show(), hide(), toTop(), el }`.

### GlowButton

The one button you want people to see: a streak of light laps its edge, a halo shows on hover and focus.

```tsx
<GlowButton variant="primary" icon="sparkle" onClick={book}>Book now</GlowButton>
<GlowButton soft follow pulse>Upgrade</GlowButton>
```

- The same button as `glowBtn()`; children are the label. Plain CSS unless `follow` or `pulse` is on.
- `soft` (a calm band of colours), `still` (lit, not moving), `variant`, `size`, `icon`, `iconRight`, `block`.
- `follow`: the streak turns to face a nearby pointer (`reach` px, 120); `pulse`: the halo flashes on each press.
- Other props go to the `<button>`. `ref` → `{ el, pulse() }`.

## Charts

New data never draws these charts again from zero: lines morph, slices change size, the needle swings and rows
glide to their new places. Pass new arrays as props; that is all.

### LineChart

A line or area chart of one or more series over the same labels, with a crosshair, a tooltip and legend keys.

```tsx
<LineChart
  label="Rental income by month"
  labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
  series={[
    { name: 'Walk-in', data: walkIn },
    { name: 'Booked online', data: online, tone: 'teal' },
  ]}
  height={240}
  format={(v) => `฿${v.toLocaleString()}`}
/>
```

- `labels`, `series: [{ name, data, tone, hidden }]` (`null` in data leaves a gap): new ones morph in place.
- `area`, `smooth`, `stacked`, `height`, `yMin`, `yMax`, `ticks`, `grid`, `dots` (`'hover'` / `true` / `false`), `tooltip`, `legend`.
- `format(v)`, `axisFormat(v)`, `label`, `words`, `onPoint(index, info, handle)`.
- `ref` → `{ labels, series, update(), highlight(i), toggle(name, on?), el }`.

### Donut

Parts of a whole as a ring of slices, with the total in the middle.

```tsx
<Donut
  label="Bikes out today"
  data={[
    { label: 'Scooters', value: 48 },
    { label: 'E-bikes', value: 20, tone: 'teal' },
    { label: 'City bikes', value: 12 },
  ]}
  centre="Bikes"
  onSelect={(i, item) => setFilter(item?.label ?? null)}
/>
```

- `data: [{ label, value, tone }]`: new data morphs the slices (matched by label).
- `size`, `thickness`, `gap`, `legend` (`'right'` / `'bottom'` / `false`), `sort`, `format(v)`, `centre`, `label`, `words`.
- `onSelect(index, item, handle)` (index -1 when cleared).
- `ref` → `{ data, total, selected, set(data), select(index | label | -1), el }`.

### Gauge

One number on a half-circle dial, like today's bookings against a daily goal.

```tsx
<Gauge
  value={todaySales}
  max={12000}
  goal={10000}
  label="Today's rentals"
  format={(v) => `฿${v.toLocaleString()}`}
  zones={[{ to: 4000, tone: 'bad' }, { to: 8000, tone: 'warn' }, { to: 12000, tone: 'good' }]}
/>
```

- `value`: a new value swings the needle from where it is now.
- `min`, `max`, `goal`, `zones: [{ to, tone, label }]`, `tone`, `format(v)`, `label`, `size`, `needle`, `ends`, `words`.
- `ref` → `{ value, set(v), el }`.

### Leaderboard

A ranked list with a bar under each row; when the numbers change the rows glide to their new ranks.

```tsx
<Leaderboard
  label="Tasks done this week"
  max={5}
  items={team.map((p) => ({ id: p.id, label: p.name, sub: p.role, value: p.done, avatar: { name: p.name } }))}
/>
```

- `items: [{ id, label, value, sub, avatar }]`: new items glide, bars stretch and numbers count.
- `max` (rows shown, 0 = all), `format(v)`, `bars`, `medals`, `label`, `words`.
- `ref` → `{ items, set(items), el }`.

### Heatmap

A calendar of small squares, one per day, darker on busier days.

```tsx
const [day, setDay] = useState<Date | null>(null);

<Heatmap
  data={bookings.map((b) => ({ date: b.day, value: b.count }))}   // 'YYYY-MM-DD' or Date
  weeks={26}
  value={day}
  onSelect={(d) => setDay(d.date)}
  format={(v) => `${v} bookings`}
/>
```

- `data: [{ date, value }]`: new data re-shades every square in a ripple. (A function `(date) => number` is read once at the start.)
- `value` picks a day in place (`defaultValue` only at the start); `onSelect(day, handle)` with `day = { date, value, level }`.
- `end` (default today), `weeks`, `weekStart`, `levels`, `tone`, `format(v)`, `locale`, `words`.
- The scroll area reaches 4px past its box (room for the focus ring): give its container a little padding.
- `ref` → `{ value, set(data), select(date | null), el }`.

### AdStats

How an ad is doing: numbers that count up with ▲ / ▼ against the last period, a daily chart and the campaign's days.

```tsx
<AdStats title="Honda Click · boost" daily={days} previous={lastWeek} start="2026-12-01" end="2026-12-14"
  actions={['pause', 'extend']} format={(n) => '฿' + n} onAction={(id) => api.campaign(bike.id, id)} />
```

- `daily`: `[{ date, impressions, clicks, spend }]`. Click rate and cost per click are worked out for you; money tiles show when there is spend.
- `previous` (`{ impressions, clicks, spend }`) or `compare` (rows of the period before), `spend`, `start`, `end`, `today`, `status`.
- `actions`: `'pause'` (Pause / Resume), `'extend'` or `{ id, label, icon, primary }`; `onAction(id)` may return a promise.
- `title`, `sub`, `clicksAs` (`'bars'` `'line'`), `chart`, `format`, `number`, `date`, `words`. New props count from where they were and the chart morphs.
- `ref` → `{ totals, status, el }`.

## Text & scroll motion

Text that moves: letters that roll up, typed words, a word that keeps changing, a band of light, marker strokes,
blocks that arrive on scroll, rolling numbers. Each component draws its first state on the server (so the text is
in the HTML), then the motion takes over in the browser. Changing a prop (new text, new words, a new value)
updates the piece in place. Every motion respects reduced motion.

### TextReveal

A headline whose letters roll up out of a mask, one after another (`title()`); a new text plays again in place.

```tsx
<TextReveal as="h1" stagger={0.022} tilt={6}>{`Bikes for every trip, ${city}`}</TextReveal>
```

- `children` — the text (a string). Changing it plays the reveal again (`retitle()`).
- `delay`, `stagger` (0.022), `tilt` (6°), `duration` (0.85).
- `as` — the element (`'span'` by default: use `'h1'`, `'h2'`…). ref → the element.

### Typewriter

Text typed letter by letter behind a caret; several phrases are deleted and typed in turn. Screen readers hear the whole list once.

```tsx
<h2>We rent <Typewriter phrases={['scooters', 'city bikes', 'e-bikes']} caret="bar" /></h2>
<Typewriter as="p" loop={false} speed={0.03}>Your bike is booked for Friday at 9 am.</Typewriter>
```

- `phrases` — the list (or one phrase as children). A new list deletes the current phrase and types the new ones.
- `speed` (0.06 s a letter), `jitter`, `eraseSpeed`, `erase` (`'backspace'` | `'select'`), `hold`, `gap`, `delay`, `loop`.
- `caret` (`'bar'` | `'block'` | `'underscore'` | `false`), `locale`, `label`, `whenVisible`, `paused`.
- `onPhrase(i, text)`. ref → `{ phrase, play(), pause(), restart(), set(list), el }`.

### Rotator

One word in a sentence keeps changing; its slot glides to the new width so the sentence moves over smoothly.

```tsx
<h2>Rent a <Rotator words={['scooter', 'city bike', 'e-bike']} effect="roll" pill /> by the hour</h2>
```

- `words` — the list. A new list starts again from the first word.
- `effect` (`'roll'` | `'drop'` | `'slide'` | `'blur'` | `'letters'`), `every` (2.2 s), `duration`, `ease`, `stagger`.
- `pill` — a soft highlight box behind the word. `index` — show this word; `auto={false}` to drive it yourself; `paused`.
- `onChange(i, word)`. ref → `{ index, next(), go(i), play(), pause(), set(words), el }`.

### Shine

A slanted band of light sweeps across the letters, like light on a shiny sign. The text stays real text.

```tsx
<Shine as="h2" look="gradient" trigger="loop">Summer rides, 20% off</Shine>
<Shine look="ink" trigger="hover" tabIndex={0}>Loading your bookings…</Shine>
```

- `look` (`'gradient'` | `'ink'` | `'color'`), `trigger` (`'loop'` | `'view'` | `'hover'`).
- `duration` (1.4), `repeatDelay` (1.8), `delay`, `ease`, `angle` (110°), `width` (12), `color`.
- CSS only, no React needed: `<span className="gk-shine gk-shine--ink gk-shine--loop">…</span>`.

### Highlighter

A marker stroke draws behind the words in `<mark>`, one after another, when the paragraph scrolls into view.

```tsx
<Highlighter tone="amber">
  Every rental comes with <mark>a free helmet</mark> and <mark>a lock</mark>.
</Highlighter>
```

- `look` (`'marker'` | `'underline'`), `tone` (`accent amber green rose sky violet`) or `color`.
- `trigger` (`'view'` | `'now'` | `'manual'`), `threshold` (0.6), `once`, `duration`, `stagger`, `delay`, `ease`, `selector`.
- `active` — with `trigger="manual"`: `true` draws the strokes, `false` clears them.

### ScrollReveal

Blocks (or their words) wait out of sight and arrive as they scroll into view: fade, rise, slide, zoom or blur.

```tsx
<ScrollReveal effect="rise"><BookingSummary booking={b} /></ScrollReveal>

<ScrollReveal items=":scope > article" effect="slide" x={-40}>
  {steps.map((s) => <article key={s.id}><h4>{s.title}</h4><p>{s.text}</p></article>)}
</ScrollReveal>

<ScrollReveal as="p" words effect="blur">Pick a bike, choose your days and ride.</ScrollReveal>
```

- Without `items` the element itself is revealed (and hidden in the server HTML until then, no flash).
  `items` — a selector inside: each match is revealed, top to bottom; items added later are revealed too.
- `effect`, `words`, `y`, `x`, `scale`, `blur`, `duration`, `stagger`, `wordStagger`, `delay`, `ease`.
- `once` (false = play every time), `threshold` (0.2), `rootMargin`, `root` (the scrolling box: element, ref or selector).
- `onEnter(el)`, `onLeave(el)`. ref → the element.

### BlurIn

The words of a paragraph come into focus one after another, right away (for a hero already on screen).

```tsx
<BlurIn as="p" blur={12} stagger={0.05}>Slow mornings, fresh coffee and a bike waiting at the door.</BlurIn>
```

- `blur` (10 px), `y` (25), `duration` (0.7), `stagger` (0.04), `delay`, `ease`. A new text plays again.

### ScrollProgress

A thin line that fills as the page (or a scrolling box) is read.

```tsx
<ScrollProgress style={{ position: 'sticky', top: 0 }} />
<ScrollProgress root={panelRef} onChange={(p) => setRead(Math.round(p * 100))} />
```

- `root` — the scrolling box (default the page). `onChange(progress)` with 0…1.
- Colour and height: `--gk-scroll-progress-c`, `--gk-scroll-progress-h`.

### Odometer

A number that rolls digit by digit like a car's meter; only the digits that change spin.

```tsx
<Odometer value={yearly ? 1990 : 2490} format={{ style: 'currency', currency: 'THB', minimumFractionDigits: 0, maximumFractionDigits: 0 }} locale="th-TH" />
```

- `value` — a number (or a ready-made string). A new value rolls in place.
- `format` (Intl options or `(v) => text`), `locale`, `duration` (0.9), `stagger` (0.06), `direction` (`'auto'` | `'up'` | `'down'`), `ease`.
- `from` — roll in from this value on mount.

### CountUp

A number that counts up on mount, and from the number on screen to the new one when it changes.

```tsx
<div className="gk-kpi"><small>Revenue today</small><b><CountUp value={stats.revenue} prefix="฿" tick /></b></div>
<CountUp value={4.8} decimals={1} suffix=" / 5" />
```

- `value`, `from` (0), `duration` (1.2), `delay`.
- `prefix`, `suffix`, `decimals`, `locale` ('en-US'), or your own `format(v)`.
- `tick` — tint the number green going up, red going down.

## Motion wrappers

Motions that wrap elements you already have: entrances for lists and grids, hover effects, a 3D tilt, a spotlight
across cards and an endless marquee. Hover effects only run with a mouse or trackpad, and nothing moves with reduced
motion. Everything is cleaned up when the component unmounts.

### Rise

Lists and grids arrive one item after another; items added later arrive the same way.

```tsx
<Rise className="bike-grid" stagger={0.06}>
  {bikes.map((b) => <BikeCard key={b.id} bike={b} />)}
</Rise>

<Rise kind="slide" x={-24}>{tasks.map((t) => <TaskRow key={t.id} task={t} />)}</Rise>
<Rise kind="deal" tilt={4}>{shifts.map((s) => <ShiftCard key={s.id} shift={s} />)}</Rise>
{open && <Rise kind="reveal"><p>Works mornings this week.</p></Rise>}
```

- `kind` — `'rise'` (fade in and float up), `'slide'` (from a side), `'deal'` (tilted cards), `'reveal'` (a small fade-down of the element itself).
- `y`, `x`, `stagger`, `delay`, `duration`, `tilt`. `items` — a selector inside instead of the direct children.
- `animateNew` (true) — children added later arrive too. To play everything again, change the `key`.

### Magnetic

The element leans toward the pointer while it hovers and springs back when it leaves.

```tsx
<Magnetic strength={0.3}><Button variant="primary" iconRight="arrowR">Book a bike</Button></Magnetic>
<Magnetic as="a" href="/bikes" className="gk-btn" magnet={1.5}>See all bikes</Magnetic>
```

- `strength` (0.2), `strengthY` (0.28), `magnet` — a multiplier for this element.
- `<Button magnetic>` does the same for a single button.

### Lift

The element rises a few pixels while the pointer is over it: “you can click this”.

```tsx
<Lift as="article" y={-6} className="gk-card project-card">…</Lift>
```

- `y` — px it moves (-4). Pair it with a deeper shadow in your CSS (`:hover { box-shadow: var(--gk-shadow-2) }`).

### Tilt

The card leans toward the pointer in 3D with a soft glare; layers marked `data-depth` float above it.

```tsx
<Tilt as="article" className="gk-card" max={12} glare>
  <img data-depth="30" src="/bikes/e-bike.png" alt="" />
  <h3 data-depth="14">City e-bike</h3>
</Tilt>
```

- `max` (12°), `scale` (1.03), `perspective` (900), `glare` (true), `parallax` (0.25), `follow` (0.35), `spring` (1).
- Keep `overflow` visible on the card, or the layers flatten.

### Spotlight

A soft light follows the pointer across a group of cards and lights up their edges; keyboard focus pulls it too.

```tsx
<Spotlight className="plans" size={300}>
  {plans.map((p) => <div key={p.id} className="gk-card">{p.name} · {p.price}</div>)}
</Spotlight>
```

- `size` (240 px), `follow` (0.2 s), `border` (true), `fill` (true), `focus` (true), `items` (default: the children).
- Colour: `--gk-spot-c`; edge: `--gk-spot-ring`.

### Marquee

An endless sideways strip of logos or items; hover or focus slows it to a stop.

```tsx
const pause = useRef<HTMLButtonElement>(null);

<Marquee aria-label="Shops that ride with us" speed={50} gap={48} button={pause}>
  {partners.map((p) => <img key={p.id} src={p.logo} alt={p.name} height={28} />)}
</Marquee>
<button ref={pause} className="gk-btn gk-btn--sm">⏸</button>
```

- Each child becomes one item (`<li>` in a `<ul>`; `listAs` to change).
- `speed` (50 px/s), `direction`, `gap`, `fade` change in place; `pauseOnHover` (true), `paused`.
- `button` — a pause / play button (element, ref or selector); `words` — its labels.
- ref → `{ play(), pause(), toggle(), paused, refresh(), el }`.

### CardExpand

Tap a card and it grows into its detail panel; parts marked with the same `data-expand="…"` in the card and the
panel (photo, name, price) fly across, and closing shrinks it back into the card. The panel is a dialog at the end of
`<body>`: focus moves in, Esc / the dimmed page / any `[data-close]` closes it, and focus returns to the card.

```tsx
const [openId, setOpenId] = useState<string | null>(null);

<CardExpand className="gk-grid" value={openId} onChange={setOpenId} panelLabel="Bike details"
  panel={(id) => {
    const bike = byId[id];
    return <>
      <img data-expand="photo" src={bike.photo} alt="" style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover' }} />
      <h3 data-expand="name">{bike.name}</h3>
      <p>{bike.about}</p>
      <button data-close aria-label="Close">✕</button>
    </>;
  }}>
  {bikes.map((b) => (
    <button key={b.id} data-value={b.id} className="gk-card">
      <img data-expand="photo" src={b.photo} alt="" />
      <b data-expand="name">{b.name}</b>
    </button>
  ))}
</CardExpand>
```

- Cards are the children with `data-value` (or `items`, a selector inside). `value` is the open card's `data-value`
  as a string, or `null`; `defaultValue` without state. Setting `value` from outside opens or closes it.
- `panel` — the panel's content, a function of the value. `panelClassName`, `panelLabel` (the dialog's name).
  The panel is a centred sheet (full screen on phones); size it with `--gk-expand-w` / `--gk-expand-h`.
- `duration` (0.6 s), `ease` (`'expo.out'`), `shared` (true), `backdrop` (true), `lock` (true), `content`.
- `onOpen`, `onClose`, `onOpened`, `onClosed` get the card's value. ref → `{ open(value), close(), isOpen, el, panel }`.
- `onOpenChange(open)` — `true` when a card starts to open, `false` when it starts to close.
- Give photos a size before they load, so the panel can be measured.

### Ripple

A soft ring of colour spreads from where you pressed and fades as you let go. On the element itself, or on every
`items` match inside it (rows added later too).

```tsx
<Ripple as="button" className="gk-btn gk-btn--primary" onClick={book}>Book now</Ripple>

<Ripple as="ul" className="gk-list" items="li" color="var(--gk-accent)">
  {rows.map((r) => <li key={r.id}>{r.name}</li>)}
</Ripple>
```

- `items`, `color` (the text colour), `opacity` (0.22), `duration` (0.55 s), `center` (false), `keys` (true: Enter /
  Space ripple from the middle). Disabled elements do not ripple. ref → the element.

### StackCards

As you scroll, each card settles on top of the one before it; the covered cards shrink back and dim.

```tsx
<StackCards className="steps" top={72}>
  {steps.map((s) => <article key={s.id} className="gk-card">{s.title}</article>)}
</StackCards>
```

- `top` (24 px: where the first card stops; add your header's height), `peek` (12 px), `shrink` (0.04), `dim` (0.25),
  `items`. Cards added or removed are picked up. No ancestor may have `overflow: hidden` (the cards are sticky).

### PullRefresh

At the top of its scrolling box, drag the list down and let go past the line: a badge spins until the promise
`onRefresh` returns settles, then ticks and slides away.

```tsx
const pull = useRef<PullRefreshHandle>(null);

<PullRefresh ref={pull} as="ul" className="bookings" onRefresh={() => reload()}>
  {bookings.map((b) => <li key={b.id}>{b.name}</li>)}
</PullRefresh>
<button onClick={() => pull.current?.refresh()}>Refresh</button>
```

- `distance` (80 px), `max` (130 px), `rest` (64 px), `mouse` (false: touch only), `words` (`{ pull, release, busy, done }`).
- ref → `{ refresh(), busy, el }`. Colour `--gk-pull-c`.

### useMotion — any other helper

Helpers without a component of their own (`flash`, `tick`, `pop`, `shake`, `wiggle`, `swap`, `count`, `retitle`,
`indicator`…) run on an element you render with `useMotion` from the core. It runs after mount, again when the
options (or deps) change, and stops the tween or handle on unmount.

```tsx
import { useMotion } from '@gecko-ui-kit/react';
import { rise, shake, tilt } from '@gecko-ui-kit/motion';

// a function of the element; the deps array plays it again
const list = useMotion((el) => rise(el.querySelectorAll('.gk-row'), { stagger: 0.04 }), [rows.length]);
<div ref={list}>{rows.map((r) => <div key={r.id} className="gk-row">{r.name}</div>)}</div>

// play it when something happens
const err = useMotion((el) => (error ? shake(el) : undefined), [error]);
<p ref={err} className="field-error">{error}</p>

// a helper that takes (el, options): options are compared by content
const card = useMotion(tilt, { max: 8, glare: false });
<article ref={card} className="gk-card">…</article>
```

## Interactive effects

### Indicator
A highlight that stretches toward the newly active item, then snaps into place (sidebar pills, tab lines, segmented thumbs).

```tsx
import { Indicator } from '@gecko-ui-kit/react';

const [page, setPage] = useState('bikes');
<Indicator as="nav" active={page} radius={99} className="gk-menu">
  {['bikes', 'bookings', 'returns'].map((p) => (
    <button key={p} aria-current={page === p ? 'page' : undefined} onClick={() => setPage(p)}>{p}</button>
  ))}
</Indicator>
```
- `active`: anything that changes when the active item changes; the pill goes to the child with `aria-current`, `aria-selected="true"`, `aria-pressed="true"` or `.gk-is-active` (`selector` to change it).
- `radius` (13; 99 = round ends), `line` (an underline), `lead` / `trail` / `cross` (seconds per edge).
- `pillClassName` / `pillStyle` style the pill (default: the accent colour). `as` picks the element.
- Hook form for your own markup: `const pill = useIndicator(page, { radius: 99 })`, then `<span ref={pill} className="gk-menu__pill" />` as a child of the menu.

### useIndicator
The hook behind `Indicator`, for a menu you draw yourself: you give it the active item, it gives you a ref for the pill.

```tsx
const pill = useIndicator(page, { radius: 99 });
<nav className="gk-menu">
  <span ref={pill} className="gk-menu__pill" />
  {pages.map((p) => <a key={p.id} href={p.href} aria-current={page === p.id ? 'page' : undefined}>{p.label}</a>)}
</nav>
```
- The pill must be a child of the menu; it goes to the sibling that matches `selector` (default: `aria-current`, `aria-selected="true"`, `aria-pressed="true"`, `.gk-is-active`).
- Options: `radius`, `line`, `lead` / `trail` / `cross`, `selector`. It follows the item when the menu resizes too, and stops on unmount.

### PageSwap
A page transition: when `swapKey` changes, the old page steps back and fades, then the new one slides in from the side you are heading to.

```tsx
'use client';
import { usePathname } from 'next/navigation';
import { PageSwap } from '@gecko-ui-kit/react';

export default function Template({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return <PageSwap swapKey={path} dir={1}>{children}</PageSwap>;
}
```
- `swapKey`: the page's identity (route, tab id). `dir`: `1` forward, `-1` back.
- `leave` (blocks that drop out: `.gk-card, .gk-kpi, .lane, [data-swap]`), `head` (header parts that lift away).
- `timing`: `{ out, in, shift, enter }` for this swap only. `onSwap(view)` runs when the new page is in.

### useFeedback · useFlash · useTick
Tiny answers to what the user just did: a pop for a press, a shake for "no", a wiggle for a new alert, a flash or tint when a value changes.

```tsx
import { useFeedback, useFlash, useTick } from '@gecko-ui-kit/react';

const fb = useFeedback<HTMLFormElement>();
const totalRef = useFlash(days * 250);      // bounces when the price changes
const daysRef = useTick(days);              // green when it goes up, red when down

<form ref={fb.ref} onSubmit={(e) => { e.preventDefault(); if (!phone) fb.shake(); }}>
  <button type="button" onClick={(e) => { fb.pop(e); setDays(days + 1); }}>+1 day</button>
  <b ref={daysRef}>{days}</b> days · <b ref={totalRef}>฿{days * 250}</b>
</form>
```
- `fb.pop()`, `fb.shake()`, `fb.wiggle()`, `fb.flash()`, `fb.tick(up)`: run on `fb.ref`, or on an element / ref / event you pass (`onClick={fb.pop}` pops the clicked button).
- Tweens are stopped when the component unmounts. With reduced motion only the colour changes stay.

### ConfettiButton · useConfetti
A burst of paper that shoots up from a button and flutters down over the page (a few sparkles with reduced motion).

```tsx
import { ConfettiButton, useConfetti } from '@gecko-ui-kit/react';

<ConfettiButton variant="primary" icon="sparkle" count={150} onClick={finishProject}>Mark as done</ConfettiButton>

const fire = useConfetti({ spread: 120 });
async function pay(e: React.MouseEvent) { await charge(); fire(e); }   // from the clicked button
```
- Options: `count` (120), `spread` (100°), `angle` (90 = up), `velocity`, `colors`, `shapes`, `gravity`, `duration` (3 s), `zIndex`, `reduced` (`'sparkle'` | `'none'`).
- `ConfettiButton` takes every `Button` prop too; `onDone` runs when the last piece has landed. Call `event.preventDefault()` in `onClick` to skip the burst.
- `confetti(origin, options)` is the vanilla function itself; bursts from `useConfetti` stop when the component unmounts.

### confetti
The vanilla burst itself, for code outside a component (after a save, from a store action…).

```tsx
import { confetti } from '@gecko-ui-kit/react';

await confetti('#pay-button', { count: 80 });   // from an element or selector; resolves when the last piece lands
confetti({ x: innerWidth / 2, y: 120 });       // from a point on the screen
confetti.clear();                              // stop every burst now
```
- `origin`: an element, a selector, or `{ x, y }` in screen pixels. Same options as `useConfetti`.
- Returns a promise with `stop()`. Call it from an event or an effect, never while rendering. Bursts started here are
  not stopped on unmount: prefer `useConfetti` inside components.

### Sortable
A list you reorder by dragging (mouse at once, touch after a long press): the card lifts and tilts, the others slide aside, and it lands with a squash. React keeps the order.

```tsx
import { Sortable } from '@gecko-ui-kit/react';

const [lanes, setLanes] = useState({ todo: tasksTodo, doing: [], done: [] });
<div className="board">
  {Object.entries(lanes).map(([id, tasks]) => (
    <Sortable key={id} group="board" className="lane" items={tasks} getKey={(t) => t.id}
      onReorder={(next) => setLanes((l) => ({ ...l, [id]: next }))}
      renderItem={(t) => <div className="kcard">{t.title}</div>}>
      <h3>{id}</h3>
    </Sortable>
  ))}
</div>
```
- `items` + `onReorder(next, { item, from, to, fromList, toList })` (controlled) or `defaultItems`.
- `getKey` (a stable key), `renderItem(item, index)`, `onItemClick(item)` (pressed without moving).
- `group`: lists with the same group pass items to each other (kanban lanes); `children` are drawn inside the drop zone, before the items.
- `lift` (`{ scale, rotation }` in your hand), `squash`, `rotate`, `handle` (a selector to drag from), `as` / `itemAs` / `itemClassName`.
- Buttons, inputs and links inside a card do not start a drag. Give cards `cursor: grab; user-select: none` in your CSS.

### ThemeToggle · useTheme
A round moon / sun button that switches light ↔ dark with a circular reveal growing from the button, and a hook for your own controls.

```tsx
import { ThemeToggle, useTheme } from '@gecko-ui-kit/react';

<ThemeToggle onChange={(t) => saveUserPref(t)} />

const [theme, setTheme] = useTheme();
<button onClick={(e) => setTheme(theme === 'dark' ? 'light' : 'dark', e)}>Night mode</button>
```
- `storageKey` (`'gecko:theme'`; `''` = don't save), `duration` (450 ms), `easing`, `label` (`'Switch theme'`).
- `useTheme()` returns `'light'` on the server and the real theme in the browser (no mismatch); it also applies a saved choice if `<html>` has none.
- To avoid a flash on load in Next.js, set it before React starts: `<html suppressHydrationWarning>` and in `<head>`
  `<script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('gecko:theme');if(t)document.documentElement.dataset.theme=t}catch(e){}" }} />`.

### SendButton
A send button whose plane winds back and flies off with a dotted trail; the button turns green and "Sent" rolls in with a tick.

```tsx
import { SendButton } from '@gecko-ui-kit/react';

<SendButton variant="primary" path="loop" onClick={sendReminder}>Send reminder</SendButton>

// play it when the server says OK:
<SendButton variant="primary" type="submit" sent={status === 'sent'}>Send</SendButton>
```
- A click plays it (unless `onClick` calls `preventDefault()`) and it comes back after `back` seconds (2.4; 0 = stays).
- `sent` (controlled): `true` flies it off, `false` brings it back.
- `done` ('Sent'), `path` (`'up'` | `'straight'` | `'loop'`), `trail`, `duration`, `onDone(button)`; plus `variant`, `size`, `icon` and any button prop.

### DeleteButton
A delete button whose bin opens its lid and eats its own label letter by letter, chews, and shows "Deleted".

```tsx
import { DeleteButton } from '@gecko-ui-kit/react';

<DeleteButton variant="danger" size="sm" back={0} onDone={() => removeBooking(id)}>Delete</DeleteButton>
```
- The label is text (`children`, 'Delete'). A click plays it (unless `onClick` calls `preventDefault()`); `deleted` makes it controlled.
- `done` ('Deleted'), `order` (`'first'` | `'last'` letter jumps first), `chew`, `back` (2.4 s; 0 = stays), `onDone(button)`.

### DownloadButton
A download button whose own outline is the progress bar; it glows, fills and draws a tick when done.

```tsx
import { DownloadButton } from '@gecko-ui-kit/react';

const [p, setP] = useState<number | null | undefined>();
const [state, setState] = useState<'done' | 'failed'>();
<DownloadButton variant="primary" progress={p} state={state} onClick={() => startDownload(setP, setState)}>
  Invoice PDF
</DownloadButton>
```
- `progress`: 0–1 fills the outline, `null` = size unknown (a segment chases round), `undefined` = not started.
- `state`: `'loading'` (default once `progress` is set), `'done'`, `'failed'` (red + shake), `'idle'` (back to start).
- `label(p)` (the text while loading, default '40%'), `wait` ('Preparing…'), `done` ('Done'), `fail` ('Try again'), `back` (seconds after done before it resets), `width` (outline px).

### HoldButton
For actions that must not happen by accident: press and hold, colour floods the button, and only a full hold confirms.

```tsx
import { HoldButton } from '@gecko-ui-kit/react';

<HoldButton tone="bad" icon="trash" hint="Hold to delete" done="Deleted" onConfirm={() => deleteBike(bike.id)}>
  Delete bike
</HoldButton>
<HoldButton look="ring" tone="warn" icon="lock" onConfirm={signOutEverywhere}>Sign out everywhere</HoldButton>
```
- `onConfirm(button, handle)` instead of `onClick`; `onCancel(button, handle, progress)` when let go too early.
- `duration` (1.2 s), `look` (`'fill'` | `'ring'`: a circle round a round icon button; the label becomes its accessible name), `tone` (`'bad'` | `'accent'` | `'good'` | `'warn'`).
- `hint` ('Hold to confirm'), `done` ('Done'), `back` (seconds before it resets; 0 = stays), `haptic`, `confirmed` (controlled).

### ExpandSearch
A round magnifier that stretches into a search field, types its hint in and draws a close ×; Escape clears, then closes.

```tsx
import { ExpandSearch } from '@gecko-ui-kit/react';

const [q, setQ] = useState('');
<ExpandSearch placeholder="Search bikes…" width={280} shortcut="/" value={q} onChange={setQ} onSearch={(text) => router.push(`/bikes?q=${encodeURIComponent(text)}`)} />
```
- `value` / `defaultValue` + `onChange(text)`; `onSearch(text)` on Enter or a click on the magnifier.
- `open` / `defaultOpen` + `onOpen` / `onClose`, and `onOpenChange(open)` after each. `width` (260, or any CSS width), `typing`, `autoClose`, `shortcut` (a key that opens it from anywhere, e.g. `'/'`).
- `look` (`'outline'` | `'quiet'`), `size` (`'md'` | `'sm'`), `label` ('Search'), `closeLabel`, `name` ('q').

### LiquidTabs
A tab bar where the bar and a bubble over the active tab move like one liquid; the active icon rides up into the bubble.

```tsx
import Link from 'next/link';
import { LiquidTabs } from '@gecko-ui-kit/react';

<LiquidTabs label="Main" linkAs={Link} value={active} onChange={setActive} items={[
  { label: 'Home', icon: 'home', href: '/' },
  { label: 'Bikes', icon: 'box', href: '/bikes' },
  { label: 'Trips', icon: 'calendar', href: '/trips' },
]} />
```
- `items`: `{ label, icon, href? }` (an `href` makes it a link; `linkAs={Link}` for Next.js).
- `value` / `defaultValue`: the active index; `onChange(index, tabElement)` on click or arrow keys.
- `mode` (`'dip'` | `'glide'`), `splash`, `labels` (false = icons only), `goo` (false = plain shapes), `label` (the nav's name).

### Burger
A menu button whose three lines turn into an ✕ and back; React owns `open`.

```tsx
import { Burger } from '@gecko-ui-kit/react';

const [open, setOpen] = useState(false);
<Burger open={open} onToggle={setOpen} controls="main-menu" words={{ open: 'เปิดเมนู', close: 'ปิดเมนู' }} />
<nav id="main-menu" hidden={!open}>…</nav>
```
- `open` / `defaultOpen` + `onToggle(open, button)` (a click, or Escape when `escape` is on), then `onOpenChange(open)`
  (so `open={open} onOpenChange={setOpen}` works too).
- `words` (`{ open: 'Open menu', close: 'Close menu' }`), `duration` (0.45 s), `controls` (the menu's id), `size`, `iconClassName` (size the lines with `--gk-burger-w`, `--gk-burger-h`, `--gk-burger-t`).

## Overlays

Things that pop up over the page. The vanilla `@gecko-ui-kit/overlays` code still opens, places, animates and
stacks them; your React content is drawn inside. Esc closes the newest one (installed once, the first time one opens).

### Modal

A dialog in the middle of the screen that zooms out of the button that opened it (a bottom sheet on phones).

```tsx
const [open, setOpen] = useState(false);
const editBtn = useRef<HTMLButtonElement>(null);

<Button ref={editBtn} icon="edit" onClick={() => setOpen(true)}>Edit bike</Button>
<Modal open={open} onClose={() => setOpen(false)} anchor={editBtn} title="Edit bike" sub="Honda Click · กข 1234"
  footer={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" onClick={save}>Save</Button></>}>
  <BikeForm bike={bike} />
</Modal>
```

- `open` / `onClose()` — closing from inside (✕, scrim, Esc) calls `onClose`; set `open` to false there.
- `onOpenChange(open)` — called with `false` right after `onClose`, so `open={open} onOpenChange={setOpen}` works too.
- `title`, `sub` — text or React nodes; they may change while it is open.
- `size` — `''`, `'sm'` or `'lg'`. `anchor` — element or ref it zooms out of. `footer` — buttons at the bottom.
- `words` — `{ close }`, the ✕ button's label for screen readers (default `'Close'`), e.g. `words={{ close: 'ปิด' }}`.

### Reader

A long document to read in place (privacy policy, terms, a shop's rules): 800px wide, the head and the footer stay put
while the text scrolls between them with room under its last line; a sheet up to 92% of the screen on phones.

```tsx
<a href="/privacy" ref={link} onClick={(e) => { e.preventDefault(); setOpen(true); }}>Privacy policy</a>
<Reader open={open} onClose={() => setOpen(false)} anchor={link} title="Privacy policy" sub="Updated 1 December 2026" progress
  footer={<><a href="/privacy">Open as a full page</a><Button onClick={() => setOpen(false)}>Close</Button></>}>
  <div className="gk-prose">{/* import '@gecko-ui-kit/tokens/prose.css' */}
    <ol><li><a href="#rights">Your rights</a></li></ol>
    <h3 id="rights">Your rights</h3><p>…</p>
  </div>
</Reader>
```

- `open` / `onClose()`, `onOpenChange(false)`, `title`, `sub`, `anchor`, `words` — as in Modal.
- `footer` — optional; a link first and a button last fall on either side. `progress` — a bar under the head that fills as you read.
- Links to `#id` inside scroll the text, not the page, and leave the address alone. It opens with focus on its title.

### Drawer

A panel that slides in from the side (a bottom sheet on phones); its content drifts up as it lands.

```tsx
<Drawer open={!!rider} onClose={() => setRider(null)} title={rider?.name} sub={`Rider since ${rider?.since}`}
  head={<span className="gk-av gk-av--teal">{rider?.initials}</span>} footer={<Button variant="primary">Message</Button>}>
  <RiderBookings id={rider?.id} />
</Drawer>
```

- `open` / `onClose()`, `onOpenChange(false)`, `title`, `sub`, `footer`, `words` — as in Modal.
- `head` — something before the title (an avatar). `side` — `'right'` (default) or `'left'`.
- Opening a drawer closes any other drawer (its `onClose` runs).

### confirm / useConfirm

An “are you sure?” dialog you `await`: `true` for OK, `false` for Cancel, ✕, scrim or Esc.

```tsx
const confirm = useConfirm();

async function cancelBooking(b: Booking) {
  if (!(await confirm({ title: `Cancel booking #${b.id}?`, body: 'The rider gets a full refund.', ok: 'Cancel booking', danger: true }))) return;
  await api.cancel(b.id);
  toast('Booking cancelled', { tone: 'good' });
}
```

- `title`, `body`, `ok`, `cancel` — plain text (safe for your data). `danger` — red OK button. `anchor` — zooms out of it.
- `confirm()` works anywhere; `useConfirm()` also closes a dialog that is still open when the component unmounts.

### Popover

A small panel that pops out of its trigger (the one child), with its origin pointing back at it.

```tsx
<Popover align="end" label="Share" className="gk-pop--wide"
  content={(close) => <ShareBooking id={booking.id} onCopied={() => { close(); toast('Link copied', { icon: 'copy' }); }} />}>
  <Button icon="send">Share</Button>
</Popover>
```

- `content` — React nodes, or `(close) => nodes`.
- Clicking the trigger toggles it; a click outside, Esc or a resize closes it.
- `open` + `onOpenChange(open)` to control it, or `defaultOpen`. `align` — `'start' | 'center' | 'end'`. `className`, `label`.
- `ref` → `{ open(), close(), isOpen, el }`.

### Menu

A popover with a ready-made list of actions that slide in; ↑ ↓ move between them.

```tsx
<Menu align="end" items={[
  { section: 'Booking' },
  { icon: 'edit', label: 'Edit', kbd: 'E', run: () => edit(b) },
  { icon: 'copy', label: 'Duplicate', run: () => duplicate(b) },
  '-',
  { icon: 'trash', label: 'Cancel booking', danger: true, run: () => cancelBooking(b) },
]}>
  <Button icon="more" aria-label="More" />
</Menu>
```

- `items` — `{ label, icon, kbd, danger, run(trigger) }`, `{ section: 'Heading' }`, or `'-'` for a line.
- `onSelect(item, index)` — after any action (after its `run`). `align`, `className`, `label`. `ref` → `{ open(), close(), isOpen }`.
- `onOpenChange(open)` — `true` when it opens, `false` when it closes (a pick, a click outside, Esc, `ref.close()`).

### ContextMenu

The menu you get with a right-click, a long-press on touch screens or Shift+F10. It grows from the pointer and has submenus and ticks.

```tsx
<ContextMenu as="tbody" selector="tr[data-id]"
  items={(event, row) => [
    { section: `Booking #${row.dataset.id}` },
    { icon: 'edit', label: 'Edit', kbd: 'E', run: () => edit(row.dataset.id) },
    { label: 'Move to', items: bikes.map((bike) => ({ label: bike.name, run: () => move(row.dataset.id, bike.id) })) },
    { label: 'Paid', checked: isPaid(row.dataset.id), run: (_el, item) => setPaid(row.dataset.id, item.checked) },
    '-',
    { icon: 'trash', label: 'Cancel', danger: true, run: () => cancelBooking(row.dataset.id) },
  ]}>
  {bookings.map((b) => <tr key={b.id} data-id={b.id}>…</tr>)}
</ContextMenu>
```

- `items` — a list, or `(event, el) => list` on every open (return `[]` to get the browser's own menu).
  Rows: `{ label, icon, kbd, hint, disabled, danger, checked, items, run(el, item) }`, `{ section }`, `'-'`.
- `checked` rows flip on a copy (never your data): `run` / `onSelect` get the new value in `item.checked`.
- `selector`, `longPress` (ms, 0 = off), `nativeOnShift`, `icons`, `shortcuts`, `words: { label }`, `onSelect(item, el)`, `onOpen`, `onClose`.
- `onOpenChange(open)` — `true` when it opens, `false` when it closes (after the callbacks above).
- `as` — the wrapper element (default `div`). `ref` → `{ open(x, y, el?), close(), isOpen, menu, el }`.

### Tooltip

A small label that fades in under (or beside) an element on hover or keyboard focus. Hidden on phones.

```tsx
<Tooltip text="Edit booking"><Button icon="edit" aria-label="Edit booking" /></Tooltip>
<Tooltip text={<>Somchai K.<br />Mechanic</>} side="right"><span className="gk-av gk-av--teal" tabIndex={0}>SK</span></Tooltip>
```

- `text` — a string (a `\n` makes a second line) or React nodes. `side` — `'below'` (default) or `'right'`.
- `disabled` — turn it off for now. Inside an element with `data-tips-right` it opens to the right.
- For plain HTML elements you can still use `data-tip="…"` with `initTips()` from `@gecko-ui-kit/overlays`.

### toast

A short message that pops up at the bottom and goes away by itself. A plain function: call it from anywhere.

```tsx
toast('Booking saved', { tone: 'good' });
toast('Bike moved to the workshop', { icon: 'tool', undo: () => moveBack(bike) });
const close = toast('Uploading photos…', { duration: 60000 });   // close() when done
```

- `tone` — `''`, `'good'`, `'warn'` or `'bad'`. `icon` — an icon name. `duration` — ms (default 4200).
- `undo` — adds an Undo button; `undoLabel`, `undoneText`. The text is shown as plain text (safe for your data).

### CookieBanner

Asks once which cookies a visitor allows, remembers the answer and stays away until you raise `version`.

```tsx
const cookies = useRef<CookieBannerHandle>(null);

<CookieBanner ref={cookies} policy="/privacy" position="end"
  onChange={(choices) => { if (choices.analytics) loadAnalytics(); }} />
<footer><button onClick={() => cookies.current?.open({ settings: true })}>Cookie settings</button></footer>
```

- `categories` — `{ id, label, text, required }[]` (default: necessary, analytics, marketing). Optional ones start off.
- `storageKey` (default `'gecko:consent'`, `''` = never saved), `version`, `show` (`'auto'` or `false`), `position` (`'bottom' | 'start' | 'end'`), `mount`, `policy`, `words`.
- `onChange(choices, { action, at })`. `ref` → `{ choices, allowed(id), open({ settings }), close(), reset(), visible, el }`.

### LoadingBar / useLoadingBar

The thin line along the top of the page while something loads. Quick loads never show it.

```tsx
// with a state
const [isPending, startTransition] = useTransition();
<LoadingBar active={isPending} />

// or by hand
const bar = useLoadingBar({ color: 'var(--gk-good)' });
async function save() { bar.start(); try { await api.save(booking); bar.done(); } catch { bar.fail(); } }
```

- `<LoadingBar active>` starts when `active` turns true and finishes when it turns false.
- `useLoadingBar(options)` → `{ start(), done(all?), fail(), set(0..1), inc(n), value, loads, active, el }`, the same object for the component's life.
- Options: `mount` (element, ref or selector; default the window), `height`, `color`, `trickle`, `delay`, `label`, `words`.

### CommandPalette

The ⌘K search window: type, move with the arrow keys, Enter picks, Esc closes.

```tsx
<CommandPalette open={open} onClose={() => setOpen(false)} placeholder="Search bikes and riders…"
  search={(q) => [
    { label: 'Bikes', items: bikes.filter((b) => b.name.toLowerCase().includes(q)).map((b) => ({ title: b.name, sub: b.plate, icon: 'bike', run: () => router.push(`/bikes/${b.id}`) })) },
    { label: 'Riders', items: riders.filter((r) => r.name.toLowerCase().includes(q)).map((r) => ({ title: r.name, sub: r.phone, icon: 'user', run: () => openRider(r) })) },
  ]} />
```

- `search(q)` → groups `{ label, items: [{ title, sub, icon, run }] }`; `q` is trimmed and lowercased.
- `open` / `onClose()`, `onSelect(item)`, `placeholder`, `emptyTitle`, `emptyBody`.
- `onOpenChange(open)` — called with `false` right after `onClose` (`open={open} onOpenChange={setOpen}` works too).
- Inside `<AppShell>`, ⌘K already opens a palette with your pages; add groups with its `search` prop.

### Tour

A walk-through: the page dims except a spotlight around each stop, and a bubble explains it. ← → move, Esc ends.

```tsx
const searchRef = useRef<HTMLButtonElement>(null);

<Tour open={touring} onEnd={(finished) => { setTouring(false); if (finished) markTourSeen(); }} steps={[
  { title: 'Welcome to MotoRent', text: 'A one-minute look around.' },
  { target: searchRef, title: 'Find a bike', text: 'Search by name or plate number.' },
  { target: '#calendar', title: 'Bookings', content: <p>Drag a booking to <b>move</b> it to another bike.</p> },
]} />
```

- `steps` — `{ target, title, text, content, placement, padding, radius }`. `target`: a ref, element or selector
  (missing → skipped; none → bubble in the middle). `content`: React nodes instead of `text`.
- `open`, `start`, `onStep(index, step)`, `onEnd(finished)` (setting `open` to false ends it quietly).
- `onOpenChange(open)` — called with `false` right after `onEnd` (`open={touring} onOpenChange={setTouring}` works too).
- `placement`, `padding`, `radius`, `backdrop`, `scroll`, `words`. `ref` → `{ start(i), next(), prev(), go(i), stop(), index, active }`.

### Lightbox

Full-screen photos that grow out of their thumbnail and shrink back into it. Swipe, zoom, drag down to close.

```tsx
const thumbs = useRef<(HTMLImageElement | null)[]>([]);
const [shown, setShown] = useState(-1);

{bike.photos.map((p, i) => <img key={p.id} ref={(el) => { thumbs.current[i] = el; }} src={p.thumb} alt={p.alt} onClick={() => setShown(i)} />)}
<Lightbox open={shown >= 0} index={Math.max(0, shown)} onChange={setShown} onClose={() => setShown(-1)}
  items={bike.photos.map((p, i) => ({ src: p.big, alt: p.alt, caption: p.caption, from: thumbs.current[i] }))} />
```

- `items` — image addresses or `{ src, alt, caption, w, h, from }` (`from`: the thumbnail element, ref or selector).
- `open`, `index` (changing it while open moves there), `onChange(index)`, `onClose(index)`, `zoom`, `maxZoom`, `words`.
- `onOpenChange(open)` — called with `false` right after `onClose`.

### LightboxGallery

The no-state version: wrap links to big images and clicking one opens its whole group.

```tsx
<LightboxGallery className="photos">
  {bike.photos.map((p) => <a key={p.id} href={p.big} data-lightbox="bike" data-caption={p.caption}><img src={p.thumb} alt={p.alt} /></a>)}
</LightboxGallery>
```

- Elements with the same `data-lightbox` value form one gallery; image from `href`, `data-src` or the inner `<img>`.
- `selector`, `zoom`, `maxZoom`, `words`, `onChange`, `onClose`, `as`.
- `onOpenChange(open)` — `true` on the click that opens it, `false` once it has closed.

### HoverCard

A card that rises when the pointer rests on its child (or it gets focus).

```tsx
<HoverCard content={<HoverCardBody title="Pim Wong" sub="Design lead" meta={[['Bookings', '128']]} />}>
  <a href="/people/pim">Pim Wong</a>
</HoverCard>
```

- `content`: any React node (rendered into the card). `as` (`'span'`): the element around the children.
- `delay`, `hideDelay`, `align` (`'start'` `'center'` `'end'`), `width`, `touch`, `className` (on the card), `onOpen`, `onClose`.
- `onOpenChange(open)` — `true` when it opens, `false` when it closes (after the callbacks above).
- `HoverCardBody`: `title`, `sub`, `image`, `initials`, `tone`, `body`, `meta`, `cover`, plus children.
- `ref` → `{ open(), close(), isOpen, el }`.

### ShareButton

The phone's own share sheet, or a panel with LINE, Facebook, X, email and "Copy link".

```tsx
<ShareButton url={`https://motorent.example/bikes/${bike.id}`} title={bike.name} onShare={(target) => track('share', target)} />
<ShareButton iconOnly label="Share this bike" url={() => location.href} />
```

- Draws the same button as `shareBtn()` (renders on the server). `url`, `title`, `text`: a string or `() => string` (default: the page).
- `targets` (order and choice, or your own `{ id, label, href, icon }`), `native` (`'mobile'` `true` `false`), `align`, `reset`, `words`.
- `label`, `iconOnly`, `variant` (`''` `'primary'` `'ghost'`), `size`, or your own children instead of the label.
- `onShare(target)`, `onOpen(panel)`, `onClose()`. `ref` → `{ open(), close(), isOpen, el }`.
- `onOpenChange(open)` — `true` when it opens, `false` when it closes (after the callbacks above).

### FilterBar

Filter buttons with panels, removable chips and a result count that rolls; one bottom sheet on phones.

```tsx
<FilterBar filters={filters} value={value} onChange={setValue} count={(v) => api.count(v)} onApply={search} />
```

- `filters`: `{ id, type, label, … }` with `type` `'options'` (`options`, `multi`), `'range'` (`min`, `max`, `step`, `format`, `histogram`), `'search'` (`options`, `placeholder`), `'dates'` (`min`, `max`, `minDays`) or `'toggle'` (`hint`).
- `value` / `defaultValue`: `{ [id]: value }` (inactive filters are left out); a new `value` is applied in place. New filters or words redraw it and keep the values that still fit.
- `inline` (4 buttons, the rest under "More"), `count(value)` → a number or a promise, `delay`, `chips`, `locale`, `words`.
- `onChange(value)`, `onApply(value)`. `ref` → `{ value, count, set, clear(), open(id), close(), refresh(), el }`.

### ReportButton

A quiet "Report listing" link (or a small button) that opens the report dialog.

```tsx
<ReportButton subject={`${bike.name} · ${bike.place}`} onSubmit={(data) => api.report(bike.id, data)} once />
```

- `look` (`'link'` `'button'`), `once` (after a sent report it turns into a disabled "Reported"), `onResult(data | null)`.
- Every [ReportDialog](#reportdialog) option is a prop. `ref` → `{ reported, open(), el }`.
- `onOpenChange(open)` — `true` when its dialog opens, `false` once it has closed (after `onResult`).

### ReportDialog

A calm two-step dialog: reason cards, then details, screenshots and an email; a thank-you that closes by itself.

```tsx
<ReportDialog open={open} onOpenChange={setOpen} subject={bike.name} allowFiles
  onSubmit={(data) => api.report(bike.id, data)} onResult={(data) => data && toast('Thanks')} />
```

- Opens when `open` turns true; turning it false closes it (a sent report's thank-you is left to finish).
- `onResult(data | null)` when it is sent (`{ reason, details, files?, email? }`) or closed without sending, then `onOpenChange(false)`.
- `reasons`, `subject`, `reason`, `details`, `requireDetails`, `minLength`, `maxLength`, `allowFiles`, `maxFiles`, `accept`, `maxSize`, `askEmail`, `email`, `autoClose`, `anchor`, `words`.
- `onSubmit(data)` may return a promise; reject (with a string for your own words) to show an error.

### SplitButton

One main action joined to a ▾ that opens a menu of related actions; with `remember` the main half takes the last one picked.

```tsx
<SplitButton label="Save" variant="primary"
  items={[{ id: 'draft', label: 'Save as draft', icon: 'edit' }, { id: 'send', label: 'Save and send', icon: 'send' }, '-',
    { id: 'delete', label: 'Delete', icon: 'trash', danger: true }]}
  onClick={(action) => save(action.id)} onSelect={(item) => save(item.id)} />
```

- Draws the same HTML as `splitBtn()`; the menu is the kit's `menu()` (arrow keys, Esc, focus back to the ▾).
- `items`: `{ id, label, icon, danger, kbd }`, `'-'` (a line) or `{ label, section: true }` (a heading).
- `onClick(action, handle)`: the main half (`action.id` is `actionId`, default `'main'`, or the remembered one); `onSelect(item, handle)`.
- `remember`: `value` (controlled) or `defaultValue` is the id of the action the main half does (`null` = the main one);
  `onChange(id, item, handle)`. `icon`, `align` (`'end'` `'start'`), `variant`, `size`, `block`, `words: { more, group }`,
  `onOpen(menu, handle)`, `onClose(handle)`.
- `onOpenChange(open)` — `true` when it opens, `false` when it closes (after the callbacks above).
- `ref` → `{ value, isOpen, set(id), open(), close(), main, toggle, el }`.

### BgTask · useBgTask

A card in the corner for a job that keeps running while people go on working: a bar (or a sliding stripe), the time
left, Cancel; it shrinks to a pill, finishes with a drawn tick and an action, or turns red with Retry.

```tsx
// as a component: opens when it mounts, goes away when it unmounts (it draws nothing in place)
{exporting && <BgTask title="Exporting report…" progress={pct} sub={`${done} of ${total} pages`} status={state}
  action="Open file" onAction={openFile} onClose={() => setExporting(false)} />}

// or started from an event
const startTask = useBgTask();
startTask({ title: 'Uploading 40 photos…', run: async (task) => { for (…) { await send(photo); task.progress(i / 40) } } });
```

- `progress` (0…1, or `null` for "can't tell") and `sub` are applied in place; `status` `'running'` `'done'` `'error'` (with `error`, the message) finishes it; back to `'running'` opens a new card.
- `minimized` (controlled, with `onMinimizedChange(minimized)`: its own button, the pill, or another card making room) or `defaultMinimized`.
- Read when it opens: `icon`, `place` (`'end'` `'start'`), `maxCards`, `short`, `eta`, `cancel`, `action`, `doneTitle`, `doneSub`, `autoHide`, `run`, `words`; give it a new `key` for a new task. `onCancel`, `onAction`, `onRetry`, `onDone`, `onFail(message)`, `onClose`.
- `useBgTask()` → `start(options)` → the task. Cards it started that are still open when the component unmounts are closed, so call it in a layout that stays when tasks should outlive a page.
- `ref` / the task → `{ status, value, minimized, signal, progress(n, sub), done(), fail(msg), minimize(), expand(), close(), el }`.

## App shell

The app frame — sidebar, topbar, page header, phone tab bar — for a Next.js app. These components draw the same
markup as `createShell()` (so they render on the server), but the router is Next's: you pass the current path and
`onNavigate`, and your pages are ordinary React children.

### AppShell

The whole frame around your pages: Sidebar, Topbar, the page in `<main class="gk-view">`, the phone tab bar, the ⌘K
palette, keyboard shortcuts and the opening animation. When the path changes, the new page slides in from the
direction of travel.

```tsx
// app/(app)/layout.tsx
'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AppShell } from '@gecko-ui-kit/react';

const nav = [
  { label: 'Shop', items: [
    { id: 'today', label: 'Today', icon: 'today', href: '/' },
    { id: 'bikes', label: 'Bikes', icon: 'layers', subs: [['fleet', 'Fleet'], ['repairs', 'Repairs']] },   // /bikes/fleet, /bikes/repairs
    { id: 'bookings', label: 'Bookings', icon: 'rota', count: () => pending.length },
  ] },
  { label: 'People', items: [{ id: 'riders', label: 'Riders', icon: 'people' }] },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  return (
    <AppShell brand={{ name: 'MotoRent', sub: 'Chiang Mai' }} nav={nav} end={[{ id: 'settings', label: 'Settings', icon: 'settings' }]}
      user={{ name: 'Pim Wong', role: 'Manager', menu: [{ icon: 'user', label: 'Profile', run: () => router.push('/profile') }] }}
      path={usePathname()} onNavigate={(href) => router.push(href)} link={Link} storageKey="motorent"
      top={{ search: { placeholder: 'Search bikes…' }, bell: { count: unread, onClick: openInbox }, primary: { label: 'New booking', run: newBooking } }}
      search={(q) => [{ label: 'Bikes', items: findBikes(q).map((b) => ({ title: b.name, sub: b.plate, icon: 'layers', run: () => router.push(`/bikes/${b.id}`) })) }]}>
      {children}
    </AppShell>
  );
}
```

- `nav` (groups of `{ id, label, icon, href, count, subs, blurb, tabs }`), `end` (items pinned to the bottom), `brand`, `user`.
  An item's address is `href`, else `/${id}` (`base` adds a prefix); a sub-page's is `/${id}/${subId}`.
- `path` — the current path (`usePathname()`); `onNavigate(href)` — called by every link, menu, the palette and keys; `link` — e.g. Next's `Link`.
- `top` — `{ search: { placeholder, onOpen } | false, theme, bell: { count, onClick }, primary: { label, icon, run }, extra }`. `crumbsRoot`.
- `tabbar` (ids for the phone tab bar), `tabs`, `intro`, `shortcuts`, `keys: [{ key, label, run }]`, `search(q)`, `storageKey`, `railBreakpoint`, `mobile`, `words`.
- `useShell()` inside it → `{ route, path, navigate, palette(), shortcuts(), intro(), setRail(b), isRail() }`.
- Put `shellBootScript({ storageKey })` in an inline `<script>` in your `<head>` so the saved theme and rail are set before the first paint
  (and add `suppressHydrationWarning` to `<html>`). Set the page title with Next's `metadata`.

### useShell

Inside `AppShell`, any component can read where the app is and drive the frame.

```tsx
function NewBookingKey() {
  const shell = useShell();
  return <Button onClick={() => shell?.navigate('/bookings/new')}>New booking</Button>;
}
```

- Returns `{ route: { page, sub }, path, navigate(href), palette(), shortcuts(), intro(), setRail(rail), isRail() }`,
  or `null` outside `AppShell`.
- `palette()` opens search, `shortcuts()` the keyboard list, `intro()` plays the opening again. Call them from events.

### Faster pages in Next.js

The vanilla shell's lazy pages, `load()`, prefetch and photo transitions (see the shell README) are built into
Next.js, so `AppShell` leaves them to it:
- **Code on demand:** every `app/…/page.tsx` is already its own file; `next/dynamic` for heavy parts.
- **Data first:** fetch in a server component, show `loading.tsx` while it comes, `error.tsx` with a retry button.
- **Prefetch:** pass Next's `Link` as `link` to `AppShell`; it fetches pages as their links come into view.
- **Photo grows into the next page:** wrap both photos in React's `` <ViewTransition name={`bike-${id}`}> `` (with
  `experimental: { viewTransition: true }` in `next.config`).

### shellBootScript

A tiny script for `<head>` that puts the saved theme and the rail (collapsed sidebar) on `<html>` before the first
paint, so the page does not flash from light to dark or jump when it wakes up.

```tsx
// app/shell-boot.tsx
'use client';
import { shellBootScript } from '@gecko-ui-kit/react';
export const ShellBoot = () => <script dangerouslySetInnerHTML={{ __html: shellBootScript({ storageKey: 'motorent' }) }} />;

// app/layout.tsx
<html lang="en" suppressHydrationWarning>
  <head><ShellBoot /></head>
  <body>{children}</body>
</html>
```

- `storageKey`: the same one you give `AppShell` / `Sidebar` (default `'gecko'`). `railBreakpoint` (1280): narrower
  screens start as a rail unless someone pinned the sidebar open.
- It returns a string (the script runs in the browser only). The package is a client module (`'use client'`), so a
  Next.js server layout cannot call it directly: call it in a small client component, as above.

### Sidebar

The main menu: a pill stretches to the current item, the open section unfolds its sub-pages, counts flash when
they change, and it collapses to a rail of icons with a flyout on hover. On phones it is a drawer.

```tsx
<Sidebar brand={{ name: 'Friday', sub: 'Projects', icon: 'logo' }} nav={nav} end={end} user={me}
  path={pathname} onNavigate={(href) => router.push(href)} storageKey="friday" />
```

- Same `nav`, `end`, `path`, `base`, `home`, `onNavigate`, `link`, `words` as AppShell; `brand`, `user`, `storageKey`, `railBreakpoint`, `mobile`.
- Clicking the open item folds its sub-pages instead of navigating. The `[` key and the panel button switch the rail (inside AppShell).
- `ref` → `{ setRail(rail), isRail(), el }`.

### Topbar

The bar above the page: breadcrumbs from the route, a search button, your own buttons, a theme switch that
spreads from the button, a bell whose badge pops when the number goes up, and one main action.

```tsx
<Topbar nav={nav} path={pathname} onNavigate={router.push} crumbsRoot="Friday"
  search={{ placeholder: 'Search projects…', onOpen: () => setSearching(true) }}
  bell={{ count: unread, onClick: (button) => openInbox(button) }}
  primary={{ label: 'New project', icon: 'plus', run: () => setCreating(true) }}>
  <TimerButton />
</Topbar>
```

- `crumbsRoot`, `search` (`false` hides it), `theme` (`false` hides it), `bell: { count, onClick(button) }`, `primary: { label, icon, tip, run(button) }`.
- `children` go before the theme switch. The menu button (phones) opens the Sidebar drawer.

### PageHeader

The top of a page: an eyebrow, a big title whose letters roll up (again when it changes), a line of text,
buttons on the right, and tabs with an underline that stretches to the chosen tab.

```tsx
// app/(app)/bikes/repairs/page.tsx — inside AppShell the Bikes sub-pages become link tabs by themselves
<PageHeader eyebrow="Workshop" title="Repairs" sub="Bikes in the workshop this week."
  actions={<Button variant="primary" icon="plus">Book a repair</Button>} counts={{ repairs: waiting.length }} />

// your own tabs (buttons)
<PageHeader title="Project Apollo" tabs={[['board', 'Board'], ['list', 'List'], ['files', 'Files', 4]]} value={view} onTabChange={setView} />
```

- `title` (text), `eyebrow`, `sub`, `actions` (React nodes).
- `tabs` — `[{ id, label, count, href }]` or `[id, label, count?, href?]`; with `href` they are links, without they are buttons (`value` + `onTabChange(id)`).
  Inside AppShell, leave it out to get the current item's sub-pages; `tabs={false}` hides them. `counts: { tabId: n }` adds badges.
- Letters are split by grapheme, so Thai vowels and tone marks stay on their letter.

### MobileTabbar

On phones (760px and below) a tab bar at the bottom with your main sections; a soft highlight stretches to the
current one and “More” lists the rest. Hidden on wider screens.

```tsx
<MobileTabbar nav={nav} end={end} path={pathname} onNavigate={router.push} tabbar={['today', 'bikes', 'bookings', 'riders']} />
```

- `tabbar` — ids that get a tab (default: the first four items). The rest go under “More” (`words.more`).

## Helpers

- `useMotion(fn, options | deps)`: run any `@gecko-ui-kit/motion` helper on an element you render; it is cleaned up
  on unmount.
- `useControllable(value, defaultValue, onChange)`: the controlled / uncontrolled pattern the components use.
- `mounted(name, mountFn, spec)` and `enhancer(name, motionFn, spec)`: turn your own vanilla-style piece into a
  component the same way this package does (see `src/core.js`).
- `<Icon name="bike" />`: any icon from `@gecko-ui-kit/icons`.

## Tests

`npm run check:react` in the repo draws every component on the server, hydrates it in a browser inside React
StrictMode on a desktop (light) and a phone (dark, reduced motion), clicks and types through it, unmounts it and checks
nothing is left behind. It runs on every push.
