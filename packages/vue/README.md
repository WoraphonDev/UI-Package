# @gecko-ui-kit/vue

Every [Gecko UI Kit](https://woraphondev.github.io/UI-Package/playground/) piece as a Vue 3 component: buttons, forms,
pickers, data display, charts, text and scroll motion, overlays and the app shell. Made for Nuxt: every component
renders on the server and wakes up in the browser, and comes with TypeScript types.

```bash
npm install gsap @gecko-ui-kit/vue
```
It brings the other Gecko packages with it. `vue` 3.5 or newer comes from your app.

### Names that are the same everywhere
The same words mean the same thing on every piece (and in the vanilla and React packages), so you can guess them:
- **`v-model`** is the main value (`default-value` without v-model), and **`v-model:open`** is the open state of anything
  that opens and closes (Modal, Drawer, Popover, Menu, ContextMenu, HoverCard, Burger, ExpandSearch, SpeedDial,
  ShareButton, SplitButton, SavedSearch, ReportDialog, CommandPalette, Tour, Lightbox, Alert, BgTask…). It turns false
  when the piece closes by itself (✕, Esc, a click outside, a pick), before `@close`.
- On a template ref: **`el`** is the piece's element, **`destroy()`** takes it down (Vue does this for you on unmount),
  **`setItems(list)`** replaces the whole list (DataGrid rows, Kanban cards, Calendar events, Combobox / MultiSelect
  options, MentionInput people, SpeedDial actions, VirtualList items; the older names `setRows`, `setCards`,
  `setEvents`, `setOptions`, `setPeople`, `setActions` keep working), and **`update(options)`** changes options in place
  where a piece offers it.
- **`words`** changes the texts a piece shows (English by default).

## Set up (Nuxt)

Load the CSS once, in this order, and register the components with a small plugin:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  css: [
    '@gecko-ui-kit/tokens/style.css',      // variables + small reset (first)
    '@gecko-ui-kit/motion/motion.css',
    '@gecko-ui-kit/components/style.css',
    '@gecko-ui-kit/overlays/style.css',
    '@gecko-ui-kit/shell/style.css',       // only if you use the app shell
    '~/assets/main.css',                   // your own styles last
  ],
})
```

```ts
// plugins/gecko.ts
import { GeckoUI } from '@gecko-ui-kit/vue'
export default defineNuxtPlugin((nuxt) => {
  nuxt.vueApp.use(GeckoUI)                       // <Button>, <Rating>, <Modal>… in every template
  // nuxt.vueApp.use(GeckoUI, { prefix: 'G' })   // → <GButton>, <GRating>…
})
```

Then use them in any page or component:

```vue
<!-- pages/bikes.vue -->
<template>
  <Card title="Honda Click 125" sub="Plate 1กข 1234">
    <template #right><Tag tone="good">Available</Tag></template>
    <Segmented v-model="view" :options="[['list', 'List', 'list'], ['calendar', 'Calendar', 'calendar']]" />
    <Button variant="primary" icon="calendar" @click="open = true">Book</Button>
  </Card>
  <Modal v-model:open="open" title="Confirm booking">
    <DateRange v-model="range" />
    <template #footer><Button variant="primary" @click="book">Book</Button></template>
  </Modal>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from '@gecko-ui-kit/vue'
const view = ref('list'), open = ref(false), range = ref(null)
function book() { open.value = false; toast('Booked!') }
</script>
```

**Plain Vue (Vite):** import the same CSS files in `main.ts` and call `app.use(GeckoUI)`, or import each component
where you use it: `import { Button, Modal } from '@gecko-ui-kit/vue'`.

## Strict Content-Security-Policy

If your CSP's `style-src` has no `'unsafe-inline'`, the browser blocks `style="…"` attributes in the server HTML.
Turn on Gecko's strict mode on both sides: element styles then go out as `data-gk-css` and are applied from
JavaScript.

```js
// plugins/gecko-csp.ts: runs on the server and in the browser
import { strictCsp, strictCspScript } from '@gecko-ui-kit/motion';
export default defineNuxtPlugin(() => {
  strictCsp();
  // the watcher in <head>, so sizes are right from the first paint (nuxt-security adds the nonce or hash)
  useHead({ script: [{ innerHTML: strictCspScript(), tagPriority: 'critical' }] });
});
```

A `style` you put on your own elements is still blocked: use classes. See the motion README for details.

## Thai / other languages
One call switches the built-in words of every component (buttons, hints, screen reader text) and the date and number
format. Dictionaries ship for **Thai** (`th`), **Simplified Chinese** (`zh`) and **Russian** (`ru`):
```js
// main.js (or a Nuxt plugin), before app.mount()
import { setLocale } from '@gecko-ui-kit/vue'
import th from '@gecko-ui-kit/components/locales/th.js'          // or zh.js, ru.js
import thOverlays from '@gecko-ui-kit/overlays/locales/th.js'
import thShell from '@gecko-ui-kit/shell/locales/th.js'

setLocale('th', th, thOverlays, thShell)   // also sets <html lang="th">; dates use th-TH (zh-CN, ru-RU)
```
- Call it once, where both the server and the browser run it (a Nuxt plugin without `.client`), so the server HTML and the
  browser agree. Every request shares it; for one language per visitor, pass `words` instead.
- A component's own `words` prop still wins. `addWords({ shell: { more: '…' } })` changes a few; `getLocale()` reads it.
- Components already on screen keep their words until they draw again; switch before the app renders.

## Numbers & dates: `format`
The same formatters as `@gecko-ui-kit/components`, following `setLocale()` (Thai: พ.ศ. years). They run on the server
and in the browser alike, so Vue pages hydrate without a mismatch:
```js
import { format } from '@gecko-ui-kit/vue'

format.money(1290, { currency: 'THB' })   // "฿1,290.00"
format.date('2026-12-09')               // "9 ธ.ค. 2569" after setLocale('th')
format.relative(review.at)              // "3 days ago"
format.range(start, end)                // "9–12 ธ.ค. 2569"
```
Text you put in Vue components is escaped by Vue; for HTML strings you build yourself, use `html` from
`@gecko-ui-kit/components` (see its README, "Safe HTML").

## Images: `<Img>` and an image loader
```vue
<script setup>
import { Img, setImageLoader, loaders } from '@gecko-ui-kit/vue'
setImageLoader(loaders.cloudflare())       // once, e.g. in a Nuxt plugin (listing cards, seller badges… use it too)
</script>

<Img src="/photos/cb500x.jpg" alt="Honda CB500X" :width="800" :height="600" sizes="(max-width: 640px) 100vw, 400px" priority />
```
The same props as `img()` from components. Already using `@nuxt/image`? Keep it for your own photos; set the loader
anyway so the kit's cards use your image service.

## Icon sprite: `<IconSprite>`
Pages with many icons can draw each icon once and point at it. Turn sprite mode on (icons package) and put
`<IconSprite>` once near the top of the page:
```vue
<script setup>
import { setIconMode } from '@gecko-ui-kit/icons'
import { IconSprite } from '@gecko-ui-kit/vue'
setIconMode('sprite')                      // once, e.g. in a Nuxt plugin (server and browser)
</script>

<IconSprite :names="['pin', 'chevL', 'chevR', 'heart']" />   <!-- in app.vue; leave names out for every icon -->
```
The icons the kit's built pieces draw (listing cards, menus…) then become `<use href="#gk-i-pin"/>`. The `<Icon>`
component keeps drawing inline. Measured numbers and the sprite-file option are in the icons README.

## Emails
`email()` builds a booking email for Gmail, Outlook and phones (see the components README, "Emails"). Call it in a Nuxt
server route (`server/api/…`):
```js
import { email } from '@gecko-ui-kit/vue'
const { html, text } = email({ title: 'Booking confirmed', blocks: [/* … */] })
```

## SEO: page metadata and JSON-LD (Nuxt)
```vue
<script setup>
import { toNuxtHead } from '@gecko-ui-kit/vue'
import { schema } from '@gecko-ui-kit/components'
const { data: item } = await useFetch(`/api/items/${useRoute().params.id}`)
useHead(() => toNuxtHead({
  title: item.value.title, siteName: 'My Shop', description: item.value.summary,
  image: { src: item.value.photos[0], width: 1200, height: 630 },
  canonical: `https://example.com/rent/${item.value.id}`,
  jsonld: [schema.product({ ...item.value, currency: 'THB' }), schema.breadcrumbs([['Home', 'https://example.com/'], [item.value.title]])],
}))
</script>
```
- `toNuxtHead(meta)` gives `{ title, meta, link, script }` for `useHead()`, from the same meta as `metaTags()` in
  `@gecko-ui-kit/components` (title, siteName, description, image, canonical, alternates, noindex, jsonld…).
- `<JsonLd :data="schema.product(item)" />` writes the structured data inside a page instead; safe for text typed by
  users. Stars are added only with a rating and a review count.

## Fit it into an app that already has its own look

- **Nothing clashes.** Every class Gecko draws starts with `gk-` (`gk-btn`, `gk-card`, `gk-is-open`) and every CSS
  variable with `--gk-` (`--gk-accent`), so your own `.btn`, `.card` or `--accent` keep working as before.
- **The reset stays inside Gecko.** `tokens/style.css` only resets Gecko's own elements; your `body`, links and buttons
  are left alone. Want Gecko to set the page font, background and focus ring too? Add `@gecko-ui-kit/tokens/page.css`.
- **Match your theme** by setting variables after the imports (e.g. in `~/assets/main.css`):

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

The kit works in a phone app made from your Nuxt site: a PWA, or the site wrapped by Capacitor. Let the page run
under the notch and home bar, and the app frame, phone sheets, toasts and tab bar keep clear of them on their own:
```js
// nuxt.config.ts
app: { head: { meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' }] } }
```
The room comes from `--gk-safe-t`, `--gk-safe-r`, `--gk-safe-b`, `--gk-safe-l` (0 on desktop); set them yourself if
your native shell already pads for the notch. NativeScript-Vue does not draw with HTML and CSS, so the kit does not run there.

## How the components behave

- **Same look as the vanilla kit.** Each component draws the same HTML (same classes) as its vanilla piece, or runs the
  vanilla piece inside an element Vue leaves alone, so the CSS, motion and accessibility are identical.
- **v-model.** A piece with a value takes `v-model` (or `default-value` to let it keep its own). A new value updates the
  piece in place (it animates to it); it does not rebuild it. Changes inside arrays and objects you pass
  (`rows.value.push(…)`) are noticed too. Anything that opens and closes uses `v-model:open`.
- **Events** are the vanilla callbacks with the same arguments: `@change`, `@select`, `@close`… (declared as `onX`
  props, so a handler may also return a value, e.g. a promise).
- **Your content is Vue.** Titles, card bodies, modal and drawer bodies, popover and tooltip content, slides, steps,
  kanban cards… are slots (`#title`, `#footer`, scoped slots like `#cell="{ row }"`). Nothing asks you for HTML
  strings, except a few `render(value) → string` callbacks for many small cells (data grid), which say so in their types.
- **Template refs.** Pieces that the vanilla code builds (DataGrid, Calendar, Rating…) give their handle
  (`rating.value.set(4)`, `rating.value.el`), the same methods as the vanilla API. Markup pieces give the component
  (`.$el` is the element).
- **Booleans** work as attributes: `<Rating half read-only />`. A boolean you leave out keeps the piece's own default.
- **Server rendering.** Markup pieces render fully on the server. Pieces the vanilla code builds render an empty slot on
  the server and appear when the page wakes up. Nothing reads `window` or `localStorage` during setup or render.
- **Reduced motion** is honoured everywhere, as in the vanilla kit.
- **Texts** shown by a piece come from a `words` prop (English by default), e.g. `:words="{ loading: 'กำลังโหลด…' }"`.
- **Any motion helper** without its own component runs on your own element with `useMotion`:
  `const list = useMotion(rise)` then `<ul ref="list">…</ul>`.

## Components

- [Basics](#basics): `Spinner`, `Button`, `IconButton`, `Tag`, `Badge`, `Avatar`, `AvatarGroup`, `Cell`, `CardHead`, `Card`, `Kpi`, `Empty`, `Table`, `Meter`, `Ring`, `Steps`, `Bars`, `Field`, `Input`, `Textarea`
- [Controls](#controls): `Switch`, `Segmented`, `normOption`, `Checkbox`, `Tabs`, `Chips`, `Range`, `Swatch`, `SearchBox`, `Select`, `Otp`
- [Forms](#forms): `MultiSelect`, `Combobox`, `TagsInput`, `RangeSlider`, `Stepper`, `Rating`, `RadioCards`, `SubscribeForm`, `PasswordMeter`, `PasswordToggle`, `AuthForm`, `SignaturePad`, `PhotoUpload`, `FileDrop`, `PricingToggle`, `DateRange`, `TimePicker`, `Wizard`, `useValidation`, `InlineEdit`, `MentionInput`, `MoneyInput`, `PhoneInput`, `InspectPins`, `PhotoOrder`, `AdBooking`, `BoostPicker`
- [Data display](#data-display): `Accordion`, `Carousel`, `BeforeAfter`, `Tree`, `DataGrid`, `VirtualList`, `Timeline`, `Calendar`, `SwipeItem`, `SwipeActions`, `Kanban`, `Notifications`, `Activity`, `Pagination`, `Breadcrumbs`, `Navbar`, `Skeleton`, `Alert`, `Chat`, `Countdown`, `CompareTable`, `Checklist`, `Gantt`, `PriceSummary`, `ReviewSummary`, `ListingCard`, `ListingGrid`, `SellerBadge`, `AdSlot`, `Tracker`, `SegProgress`, `Completeness`, `GoalBar`, `UploadQueue`, `UsageBar`, `TimeLeft`, `BookBar`, `BookingRequest`, `CompareTray`, `SavedSearch`, `OfferBox`, `SlotBid`
- [Action buttons](#action-buttons): `LikeButton`, `BellSwitch`, `PayButton`, `SpeedDial`, `Typing`, `CopyButton`, `CopyField`, `QtyButton`, `SwipeConfirm`, `ToggleGroup`, `FollowButton`, `ResendButton`, `BackToTop`, `GlowButton`
- [Charts](#charts): `LineChart`, `Donut`, `Gauge`, `Leaderboard`, `Heatmap`, `AdStats`
- [Text & scroll motion](#text--scroll-motion): `TextReveal`, `Typewriter`, `Rotator`, `Shine`, `Highlighter`, `ScrollReveal`, `BlurIn`, `ScrollProgress`, `Odometer`, `CountUp`
- [Motion wrappers](#motion-wrappers): `Rise`, `Magnetic`, `Lift`, `Tilt`, `Spotlight`, `Marquee`, `CardExpand`, `Ripple`, `StackCards`, `PullRefresh`, `useMotion`
- [Interactive effects](#interactive-effects): `Indicator`, `useIndicator`, `PageSwap`, `useFeedback`, `useFlash`, `useTick`, `ConfettiButton`, `useConfetti`, `confetti`, `Sortable`, `ThemeToggle`, `useTheme`, `SendButton`, `DeleteButton`, `DownloadButton`, `HoldButton`, `ExpandSearch`, `LiquidTabs`, `Burger`
- [Overlays](#overlays): `Modal`, `Reader`, `Drawer`, `confirm`, `useConfirm`, `Popover`, `Menu`, `ContextMenu`, `Tooltip`, `toast`, `CookieBanner`, `LoadingBar`, `useLoadingBar`, `CommandPalette`, `Tour`, `Lightbox`, `LightboxGallery`, `HoverCard`, `HoverCardBody`, `ShareButton`, `FilterBar`, `ReportButton`, `ReportDialog`, `SplitButton`, `BgTask`, `useBgTask`
- [App shell](#app-shell): `AppShell`, `useShell`, `shellBootScript`, `Sidebar`, `Topbar`, `PageHeader`, `MobileTabbar`

## Basics

### Spinner
The orbit loader: a small spinning comet on a faint ring.
```vue
<Spinner :size="36" label="Loading bookings…" stack />
```
- `size` (px or any CSS length), `tone` (`accent` `ink` `muted` `good` `warn` `bad` `current`), `speed` (seconds per lap)
- `label`, `stack` (label under the ring), `track` (default true), `decorative` (hidden from screen readers), `words`

### Button
A button with a look (variant), a size and an optional icon; `busy` locks it and shows a spinner while it works.
```vue
<Button variant="primary" icon="check" :busy="saving" busy-text="Saving…" @click="saveBooking">Save booking</Button>
```
- `variant`: `primary` `dark` `ghost` `danger` · `size`: `sm` `lg`
- `icon`, `icon-right`: an icon name, a component or a VNode · `block`: full width · `magnetic`: leans toward the mouse
- `busy`, `busy-text`: working state (disabled, `aria-busy`, spinner) · every other attribute and listener goes on the `<button>`

### IconButton
A square button that shows only an icon; the label is read by screen readers.
```vue
<IconButton icon="bell" label="Notifications" @click="openInbox" />
<IconButton icon="heart" label="Favourite bike" v-model:pressed="fav" size="sm" />
```
- `icon`, `label` (aria-label), `size: 'sm'` · default slot: anything after the icon
- `v-model:pressed` (or `default-pressed`): an on/off button (`aria-pressed`, pops when pressed) · `@change(pressed, event)`

### Tag
A small coloured status label.
```vue
<Tag :tone="booking.paid ? 'good' : 'warn'">{{ booking.paid ? 'Paid' : 'Unpaid' }}</Tag>
```
- `tone`: `good` `warn` `bad` `accent` `plain` · `dot` (default true; `:dot="false"` hides it) · `icon` instead of the dot

### Badge
A small round count.
```vue
<Button variant="ghost">Inbox <Badge tone="accent">{{ unread }}</Badge></Button>
```
- `tone: 'accent'` · default slot: the number

### Avatar
A round avatar with initials in one of eight colours; without a name it is an empty "open slot".
```vue
<Avatar name="Pim Wong" tone="teal" size="lg" online />
<Avatar />  <!-- nobody assigned yet -->
```
- `name` (tooltip, initials), `ini`, `tone` (`indigo` `teal` `rose` `amber` `violet` `green` `slate` `sky`)
- `size`: `sm` `lg` · `online`: green dot

### AvatarGroup
Small overlapping avatars, then "+N".
```vue
<AvatarGroup :people="task.assignees" :max="4" />
```
- `people`: `{ id?, name, ini?, tone? }[]` · `max` (default 4)

### Cell
An avatar with a name and a small line under it, for lists and table cells.
```vue
<Cell :name="rider.name" tone="rose" :sub="rider.phone" />
<Cell :name="rider.name"><template #sub><a :href="`tel:${rider.phone}`">{{ rider.phone }}</a></template></Cell>
```
- `name`, `ini`, `tone`, `online` · `sub`: text, or the `#sub` slot

### CardHead
Just the head row of a card: a title, a small line and things on the right.
```vue
<CardHead title="Today" :sub="`${bookings.length} bookings`">
  <template #right><Button size="sm" variant="ghost">See all</Button></template>
</CardHead>
```
- `title`, `sub`, `right`: text props, or `#title` / `#sub` / `#right` slots

### Card
A white panel with an optional head (title, small line, things on the right); `lift` rises on hover.
```vue
<Card title="Today" :sub="`${bookings.length} bookings`" lift>
  <template #right><Button size="sm" variant="ghost" @click="openAll">See all</Button></template>
  <BookingList :items="bookings" />
</Card>
```
- `title`, `sub`, `right`: text props or `#title` / `#sub` / `#right` slots (the head shows when there is a title)
- `flush`: no padding (tables, lists) · `lift` · default slot: the body

### Kpi
A number tile: a caption, a big value and a small line.
```vue
<div class="gk-kpis">
  <Kpi label="Bikes out" :value="12" sub="of 20" />
  <Kpi label="Revenue" value="฿48,250" sub="This month" tone="good" />
</div>
```
- `label`, `value`, `sub`: text props or `#label` / `#value` / `#sub` slots · `tone`: `accent` `good` `bad`

### Empty
What to show when a list has nothing in it.
```vue
<Empty icon="search" :title="`No bikes match “${q}”`" body="Check the spelling or try a shorter word.">
  <template #action><Button size="sm" icon="close" @click="q = ''">Clear search</Button></template>
</Empty>
```
- `icon` (default `inbox`), `title`, `body`: props or `#title` / `#body` slots · `#action`: a button under the text

### Table
A table styled by `.gk-table`, inside `.gk-table-wrap` so it scrolls sideways on phones. Give it columns and rows (and draw cells with slots), or write the `<thead>`/`<tbody>` yourself.
```vue
<script setup>
const columns = [{ key: 'rider', title: 'Rider' }, { key: 'status', title: 'Status' }, { key: 'days', title: 'Days', align: 'right' }];
</script>
<template>
  <Card title="Bookings" flush>
    <Table :rows="bookings" :columns="columns" row-key="id" slide-rows>
      <template #cell-rider="{ row }"><Cell :name="row.rider" :sub="row.phone" /></template>
      <template #cell-status="{ row }"><Tag :tone="row.paid ? 'good' : 'warn'">{{ row.paid ? 'Paid' : 'Unpaid' }}</Tag></template>
      <template #foot><tr><td>Total</td><td></td><td class="gk-r">{{ totalDays }}</td></tr></template>
    </Table>
  </Card>
</template>
```
- `columns`: `{ key, title, align: 'right', class, render(row, i) }[]` · `rows` · `row-key` (field or function)
- slots: `#cell-<key>="{ row, column, value, index }"` for one column, `#cell="{ … }"` for any column (when it renders nothing the plain value shows), `#head-<key>` / `#head="{ column }"`, `#foot` (`<tr>`s for a `<tfoot>`)
- without `columns`: the default slot is the table's content · `slide-rows`: rows slide in when they first appear · `:wrap="false"` · attributes go on the `<table>`

### Meter
A thin bar that fills from zero, and glides when the value changes.
```vue
<Meter :value="task.done / task.total" :tone="late ? 'warn' : undefined" />
```
- `value`: 0 to 1 · `tone`: `good` `warn` `bad` · `delay`

### Ring
A round progress ring with a label in the middle; it sweeps on from the last value.
```vue
<Ring :value="0.72" :size="80" :stroke="8" label="72%" />
```
- `value`: 0 to 1 · `size` (56), `stroke` (6) · `label` or the `#label` slot

### Steps
A row of numbered steps: done ones get a tick, the bar fills up to the current one, the new dot pops.
```vue
<Steps :labels="['Bike', 'Dates', 'Extras', 'Pay']" :now="step" />
```
- `labels` · `now`: the current step from 0 · `#label="{ label, index }"` to draw a label yourself

### Bars
A small column chart: bars grow up from the baseline, then morph when the values change.
```vue
<Bars :values="perDay" :labels="['Mon', 'Tue', 'Wed', 'Thu', 'Fri']" show-values :height="160" :format="(v) => v + ' h'" />
```
- `values`, `max` (default: the biggest), `labels`, `show-values`, `format(value, index)`
- `highlight-top` (default true), `height` (210 px, or any CSS length), `label` for screen readers

### Field
A label above a control and a small hint under it.
```vue
<Field label="Phone" hint="We text the pick-up code here." :invalid="!!error">
  <Input v-model="phone" type="tel" />
</Field>
```
- `label`, `hint`: text props or `#label` / `#hint` slots · `invalid`: red border and hint · default slot: the control

### Input
A text box with the kit's look: an `<input class="gk-input">`.
```vue
<Input v-model.trim="email" type="email" placeholder="you@shop.com" size="sm" @blur="checkEmail" />
```
- `v-model` works like on a native input (`.lazy`, `.trim`, `.number`, waits for Thai/IME typing to finish) · or `default-value`
- `size: 'sm'` · `type` (default `text`) · every other attribute and listener (`placeholder`, `name`, `@input`, `@change`…) goes on the `<input>`

### Textarea
A text area with the same look; `auto-grow` makes it taller with each line, up to a limit.
```vue
<Field label="Note for the mechanic"><Textarea v-model="note" :rows="1" :auto-grow="6" /></Field>
```
- `v-model` like a native `<textarea>` · `auto-grow`: `true` (6 lines) or a number of lines · `size: 'sm'` · all `<textarea>` attributes

## Controls

### Switch
An on/off switch; the knob springs across.
```vue
<Switch v-model="settings.sms" label="SMS reminders" @change="(on) => save({ sms: on })" />
```
- `v-model` (boolean) or `default-value` · `@change(checked, event)` · `label` (aria-label)

### Segmented
A row of options where exactly one is picked; the thumb stretches to the new choice.
```vue
<Segmented v-model="view" :options="[['list', 'List', 'list'], ['board', 'Board', 'cards']]" />
```
- `options`: `[value, label, icon?, count?]`, `{ value, label, icon, count, disabled }` or strings · `v-model` / `default-value` · `@change(value, event)` · `size: 'sm'`
- `count` — a number after the label, e.g. `['free', 'Free', null, 4]` shows **Free 4**

### normOption
Turns any option form (`['id', 'Label', 'icon']`, `{ value, label }`, `'id'`) into `{ value, label, icon, disabled }`, for your own option lists.
```js
const list = bikes.map(normOption);
```

### Checkbox
A tick box that pops when ticked.
```vue
<Checkbox v-model="task.done" :label="task.title" @change="(done) => updateTask(task.id, { done })" />
```
- `v-model` (boolean) or `default-value` · `@change(checked, event)` · `label` (aria-label)

### Tabs
Tab buttons with a line that stretches to the selected one; a count shows as a badge.
```vue
<Tabs v-model="tab" :items="[['all', 'All tasks'], ['mine', 'Mine', myCount], ['done', 'Done']]" />
```
- `items`: `[value, label, count?]`, `{ value, label, count, disabled }` or strings · `v-model` / `default-value` · `@change(value, event)` · `name`

### Chips
Pill buttons for filters: one picked, or several with `multi`.
```vue
<Chips v-model="kind" :options="[['all', 'All'], ['scooter', 'Scooters', 'moto'], ['ebike', 'E-bikes', 'bike']]" />
<Chips v-model="shifts" multi :options="['morning', 'day', 'late']" />
```
- `options` (like Segmented) · `multi` · `v-model` / `default-value` (an array with `multi`) · `@change(value | values, event)` · `name`

### Range
A slider with a filled track (it fills up from zero when first shown) and a springy thumb.
```vue
<Field label="Days" :hint="`${days} days`"><Range v-model="days" :min="1" :max="14" /></Field>
```
- `min`, `max`, `step` · `v-model` (a number) or `default-value` (default: halfway) · `@change(value, event)` while it moves

### Swatch
A colour picker drawn as a round swatch; it pops when a colour is picked.
```vue
<Swatch v-model="label.colour" aria-label="Label colour" />
```
- `v-model` / `default-value` (`'#rrggbb'`, default `#5b4cf0`) · `@change(value, event)` while the colour changes

### SearchBox
A text field with a magnifying glass; Enter searches, an empty box shakes.
```vue
<SearchBox v-model="q" placeholder="Search bikes…" @search="(text) => router.push({ path: '/bikes', query: { q: text } })" />
```
- `placeholder` (also the aria-label) · `v-model` / `default-value` · `@change(value, event)` as it is typed · `@search(text, event)` · `size: 'sm'`
- `class` / `style` go on the box; every other attribute and listener (`name`, `@keydown`…) goes on the `<input>`

### Select
The animated dropdown: a real `<select>` (forms and `FormData` keep working) shown as a button whose list pops out, with a highlight that follows the mouse and the arrow keys.
```vue
<Field label="Assign to">
  <Select v-model="owner" name="owner" :options="[
    { group: 'Design', options: [['pim', 'Pim Wong'], ['ann', 'Ann Ko']] },
    { group: 'Engineering', options: [['tom', 'Tom Lee'], ['max', 'Max Ru']] },
  ]" />
</Field>
```
- `options`: `[value, label, icon?]`, `{ value, label, icon, disabled }`, strings, or `{ group, options }` (labels are text, icons are icon names)
- `v-model` / `default-value` (default: the first option) · `@change(value, event)` · `size: 'sm'` · `disabled`, `name`, `aria-label`… go on the `<select>`
- the template ref's `$el.querySelector('select')` is the `<select>`; `dropdown(select)` from `@gecko-ui-kit/overlays` gives `{ open, close, sync }`

### Otp
A code field with one box per character: typing moves on, Backspace goes back, paste or the phone's code autofill fills every box. Return the answer from `@complete` to play it.
```vue
<Otp v-model="code" :length="6" split autofocus @complete="async (c) => (await api.verifyPhone(c)).ok" />
```
- `length` (6), `split`, `mask` (PIN dots), `letters` (A–Z too), `label`, `name`
- `@complete(code, el)`: return / resolve `true` (green wave, then a tick) or `false` (shake, then clear) · `gather`, `clear`
- `v-model` / `default-value`, `@change(code)` as it is typed · `disabled` · `autofocus` · the template ref's `$el` is the `.gk-otp` element (`otpState` / `otpClear` work on it)

## Forms

### MultiSelect
Pick several people, labels or options; each pick flies up into the field as a chip.
```vue
<script setup>
const who = ref(['ploy'])
const team = [{ value: 'ploy', label: 'Ploy', person: true }, { value: 'tom', label: 'Tom', person: true }]
</script>
<template>
  <MultiSelect v-model="who" :options="team" :max="3" placeholder="Assign to…" />
</template>
```
- `v-model` (or `default-value`): the picked values; a new value or new `options` are applied in place
- `options` (strings or `{ value, label, sub, group, person, color, icon, disabled }`), `max`, `creatable`, `close-on-select`, `name`, `disabled`, `words`
- `@change(values, options, ms)`, `@create(option, ms)`; ref: `set`, `add`, `remove`, `clear`, `open`, `setOptions` (or `setItems`), `el`

### Combobox
A text field you type into to find one option; it can ask your server instead of a fixed list.
```vue
<Combobox v-model="branch" label="Pick-up branch" :options="branches" />
<Combobox v-model="customer" label="Customer" :source="(q, { signal }) => $fetch('/api/customers', { query: { q }, signal })" />
```
- `v-model` (or `default-value`): the picked value (or `{ value, label }` with a source); gets the value or `null`
- `options` or `source(query, { signal })`, `clearable`, `allow-custom`, `min-chars`, `debounce`, `max-results`, `name`, `label`, `disabled`, `words`
- `@change(value, option, cb)`, `@input(text, cb)`
- ref: `value`, `option`, `isOpen`, `set`, `clear`, `open`, `close`, `focus`, `setItems(options)` (= `setOptions`), `el`

### TagsInput
Type words and each one becomes a tag; a comma or Enter makes a tag, pasting a list makes many.
```vue
<TagsInput v-model="labels" :suggestions="['bug', 'design', 'mobile']" :max="5" />
```
- `v-model` (or `default-value`): the tags, applied in place
- `suggestions`, `max`, `unique`, `separators`, `validate(text) → true | 'message'`, `transform(text)`, `name`, `disabled`, `words`
- `@change(tags, ti)`; ref: `add`, `remove`, `clear`, `set`

### RangeSlider
Two thumbs for a low and a high value, with an optional histogram behind the track.
```vue
<RangeSlider v-model="price" label="Price per day" :min="0" :max="2000" :step="50"
  :format="(v) => `฿${v.toLocaleString()}`" :histogram="[2, 5, 9, 4, 1]" />
```
- `v-model` (or `default-value`): `[low, high]`; the thumbs glide to a new value
- `min`, `max`, `step`, `min-gap`, `format`, `parse`, `marks`, `histogram`, `inputs`, `name`, `label`, `disabled`, `words`
- `@input(value, rs)` while dragging, `@change(value, rs)` when it settles (v-model follows `@change`)

### Stepper
− and + around a number whose digits roll like an odometer.
```vue
<Stepper v-model="days" :min="1" :max="30" :unit="(n) => (n === 1 ? 'day' : 'days')" />
```
- `v-model` (or `default-value`), `min`, `max` (applied in place; a value outside is pulled in), `step`
- `unit`, `prefix`, `format`, `locale`, `size`, `name`, `disabled`, `words`
- `@change(value, st)`; ref: `set`, `stepBy`, `setRange`

### Rating
Stars (or hearts) to give a score, or to show one read-only.
```vue
<Rating v-model="score" :labels="['Bad', 'Poor', 'Okay', 'Good', 'Great']" />
<Rating :default-value="4.6" read-only size="sm" />
```
- `v-model` (or `default-value`), `max`, `half`, `read-only` (applied in place), `clearable`
- `icon`, `size`, `labels`, `show-value`, `name`, `disabled`, `words`
- `@change(value, r)`; ref: `set`, `setReadOnly`

### RadioCards
Choices drawn as cards (real radio buttons underneath), exactly one picked.
```vue
<RadioCards v-model="bike" label="Choose a bike" :options="[
  { value: 'scoot', title: 'Scooter 125', desc: 'Easy in town', price: '฿350 / day', icon: 'moto' },
  { value: 'big', title: 'Scooter 160', desc: 'For two', price: '฿550 / day', badge: 'Popular' },
]" />
```
- `v-model` (or `default-value`), `options` (`{ value, title, desc, price, icon, badge, disabled }`)
- `label`, `hide-label`, `layout` (`list` | `grid`), `min`, `name`, `required`, `disabled`, `words`
- `@change(value, option, plan)`

### SubscribeForm
One email field and a button; the button grows into the thank-you message.
```vue
<script setup>
async function join(email) {
  await $fetch('/api/waitlist', { method: 'POST', body: { email } })   // throw to show the error
}
</script>
<template>
  <SubscribeForm icon="mail" :words="{ button: 'Join the waitlist' }" @submit="join" />
</template>
```
- `default-value`, `name`, `icon`, `layout` (`row` | `stack`), `validate(email)`, `reset-after`, `words`
- `@submit(email, sub)`: resolve (a string replaces the thanks text) or reject to show the error; ref: `setError`, `reset`, `state`

### PasswordMeter
A password field with the strength meter after it: bars, a checklist that ticks off and a padlock.
```vue
<div class="gk-field">
  <label for="team-pw">Password for the team account</label>
  <PasswordMeter id="team-pw" v-model="pw" reveal :min="10" @change="(s) => (canSave = s.valid)" />
</div>
```
- The meter: `rules` (`{ id, test, label }`), `min`, `min-score`, `score`, `reveal`, `list`, `lock`, `words`, `@change({ score, level, valid, rules }, pw)`
- The text: `v-model` (or `default-value`) and `@value-change(text, event)`; every other attribute (`id`, `name`, `placeholder`…) goes on the `<input>`
- ref: `score`, `level`, `valid`, `rules`, `check()`, `reveal(on)`, `input`, `el` (the meter)

### PasswordToggle
A password field with a show / hide eye inside it (drawn by Vue, so it renders fully on the server).
```vue
<PasswordToggle v-model="password" name="password" autocomplete="current-password" @toggle="(shown) => track(shown)" />
```
- `v-model` (or `default-value`): the text; `v-model:shown` (or `default-shown`) and `@toggle(shown)`: the eye; `words: { show, hide }`
- Every other attribute goes on the `<input>`; ref: `input`, `focus()`

### Form
A real `<form>` around your slot, wired by `form()`: checks (HTML attributes, `checks`, a Zod / Valibot schema),
errors under each field, busy button, one send at a time.
```vue
<Form action="/api/bookings" method="post" :schema="Booking"
  :submit="(values) => $fetch('/api/bookings', { method: 'POST', body: values })"
  @success="(b) => navigateTo(`/booked/${b.id}`)" reset>
  <label class="gk-field"><span>Email</span><input class="gk-input" name="email" type="email" required></label>
  <button class="gk-btn gk-btn--primary">Book now</button>
</Form>
```
- Props: every option of `form()` (`schema`, `checks`, `submit`, `csrf`, `parse`, `reset`, `validate-on`, `words`);
  events `@success`, `@error`, `@invalid`, `@ready(handle)`. They change in place; messages on screen stay.
- In a Nuxt server route, `checkValues()` from components runs the same checks.

### AuthForm
One card for signing in and creating an account, with checks, a strength meter and a busy button.
```vue
<script setup>
const mode = ref('in')
async function submit(values, mode) {
  const r = await fetch(`/api/${mode === 'up' ? 'sign-up' : 'sign-in'}`, { method: 'POST', body: JSON.stringify(values) })
  if (r.status === 401) throw Object.assign(new Error('That password isn’t right.'), { field: 'password' })
}
</script>
<template>
  <AuthForm v-model:mode="mode" :fields="{ confirm: true }" @forgot="(email) => sendResetLink(email)" @submit="submit" />
</template>
```
- `v-model:mode` (or `default-mode`): `in` | `up`, applied in place; `fields`, `meter`, `min`, `values` (filled in when it mounts), `validate`, `words`
- `@submit(values, mode, f)`, `@mode-change(mode, f)`, `@forgot(email, f)`; ref: `setMode`, `setError`, `reset`, `values`

### SignaturePad
Sign with a finger, pen or mouse; the ink is thinner when you move fast.
```vue
<script setup>
const sig = ref(null)
const send = () => saveAgreement(sig.value.toJSON(), sig.value.toImage({ background: '#fff' }))
</script>
<template>
  <SignaturePad ref="sig" :words="{ hint: 'Sign here' }" @change="(empty) => (signed = !empty)" />
  <Button variant="primary" @click="send">Sign and send</Button>
  <SignaturePad read-only :tools="false" :default-value="agreement.strokes" />
</template>
```
- `color`, `width`, `pressure`, `guide`, `tools`, `read-only`, `default-value` (saved `toJSON()` data), `words`
- `@change(isEmpty, sig)`, `@end(sig)`; ref: `undo`, `clear`, `replay`, `toJSON`, `fromJSON`, `toImage`, `toSVG`
- Changing `read-only` or another option keeps what was signed

### PhotoUpload
Drop, pick or paste photos; each tile uploads with a ring and can be dragged to reorder (the first is the cover).
```vue
<PhotoUpload v-model="bike.photos" :max="8"
  :upload="(file, { progress, signal }) => uploadPhoto(file, { onProgress: progress, signal })" />
```
- `v-model` (or `default-value`): photos already uploaded (`[{ url }]` or URLs); after every change it gets each photo's upload result, in order
- `accept`, `max`, `max-size` (MB), `upload`, `concurrent`, `resize`, `cover`, `sortable`, `read-only`, `capture`, `words`
- `@change(items, up)`, `@reject`, `@uploaded`, `@error`; ref: `value`, `settled()`, `add`, `remove`, `move`, `open`

### FileDrop
A drop zone that lists each file with its own progress bar, tick or error.
```vue
<FileDrop accept=".pdf,image/*" :max-size="10 * 1024 * 1024"
  :upload="(file, { progress, signal }) => sendReceipt(file, progress, signal)" @change="(files) => (receipts = files)" />
```
- `accept`, `multiple`, `max-size` (bytes), `max-files`, `upload`, `auto`, `concurrent`, `compact`, `words`
- `@change(files, fd)`, `@error(problem, fd)`; ref: `files`, `value`, `add`, `retry`, `cancel`, `clear`, `browse`, `upload()`

### PricingToggle
Plan cards with a monthly / yearly switch; every price rolls to its new number.
```vue
<PricingToggle v-model="period" locale="th-TH" :format="{ style: 'currency', currency: 'THB', maximumFractionDigits: 0 }"
  :plans="[{ id: 'shop', name: 'Shop', price: { month: 390, year: 290 }, features: ['20 bikes'], action: 'Choose Shop', featured: true }]"
  @select="(plan, period) => navigateTo(`/checkout?plan=${plan.id}&period=${period}`)" />
```
- `v-model` (or `default-value`): the period id; `plans`, `periods`, `format`, `locale`, `motion` (`roll` | `count`), `strike`, `words`
- `@change(periodId, prices)`, `@select(plan, periodId, prices)`
- Plan texts are plain strings (the piece draws them)

### DateRange
A month calendar to pick a start and an end (or one date), counting the days or nights.
```vue
<script setup>
const dates = ref({ start: '2026-12-04', end: '2026-12-07' })
</script>
<template>
  <DateRange v-model="dates" count="days" :min="today" :disabled="bookedDays" :months="2" />
</template>
```
- `v-model` (or `default-value`): `{ start, end }` or one date (`'YYYY-MM-DD'` or `Date`); it gets `{ start, end, count }` back (end is `null` until it is picked)
- `mode` (`range` | `single`), `months`, `min`, `max`, `disabled`, `count`, `min-days`, `max-days`, `block-span`, `presets`, `locale`, `week-start`, `words`
- `@change(value, dp)`, `@invalid(reason, dp)`

### TimePicker
A wheel or a grid of time slots.
```vue
<TimePicker v-model="pickUp" look="slots" min="09:00" max="18:00" :disabled="takenSlots" />
```
- `v-model` (or `default-value`): `'HH:MM'`; `look` (`wheel` | `slots`), `step`, `min`, `max`, `disabled` (applied in place), `hour12`, `words`
- `@change(value, tp)`; ref: `set`, `setDisabled`, `format`

### Wizard
A long form split into steps that slide sideways; each step's content is your own Vue, in a slot named after the step's id.
```vue
<script setup>
const steps = [
  { id: 'bike', title: 'Bike' },
  { id: 'rider', title: 'Rider' },
  { id: 'pay', title: 'Payment', validate: () => (paid.value ? true : 'Choose how to pay.') },
]
</script>
<template>
  <Wizard :steps="steps" :words="{ finish: 'Book' }" @finish="(values) => book(values)">
    <template #bike><BikePicker /></template>
    <template #rider><label class="gk-field"><span>Phone</span><input class="gk-input" name="phone" required /></label></template>
    <template #pay><PaymentStep /></template>
  </Wizard>
</template>
```
- `steps` (`{ id, title, sub, optional, validate(panel, wz), content }`); slots: `#<id>` per step, or `#step="{ step, index }"` for every step (`content` is plain text when there is no slot)
- `v-model:index` (applied with `go()`, without checking) or `start`; `linear`, `header` (`steps` | `bar` | `none`), `level`, `label`, `words`
- `@step(index, wz)`, `@finish(values, wz)`; ref: `next()`, `back()`, `go(i)`, `reset()`, `values`
- Without `validate`, the browser's own checks run on the step's fields (`required`, `type="email"`…)

### useValidation
The red-field pattern from the Validation page (`.gk-field.gk-is-bad`, the reason in `.gk-field__hint`, a small shake) as a composable.
It is a pattern, not a piece: you draw the fields, the composable keeps the messages.
```vue
<script setup>
import { useValidation } from '@gecko-ui-kit/vue'
const v = useValidation({
  name: (x) => (x.trim() ? '' : 'Please type your name.'),
  email: (x) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x) ? '' : 'That email looks incomplete.'),
})
</script>
<template>
  <label :class="['field', { 'is-bad': v.errors.email }]">
    <span>Email</span>
    <input class="gk-input" type="email" v-bind="v.field('email')" />
    <small class="gk-field__hint">{{ v.errors.email || 'We send one email when we launch.' }}</small>
  </label>
  <Button variant="primary" @click="v.validate() && join(v.values())">Join the waitlist</Button>
</template>
```
- A rule gets `(value, values)` and returns `''` (fine) or the message; call it in `setup()`
- `v-bind="v.field(name)"` puts `name`, a ref, `@input` and `aria-invalid` on the input; `v.validate()` marks and shakes the bad fields, true when all are fine
- `v.errors` (reactive), `v.check(name)`, `v.setError(name, message)` (e.g. a server answer), `v.reset()`, `v.values()`
- Options: `{ live: true }` re-checks a red field on every key, `{ shake: true }`

### InlineEdit

Text you click to change where it is; Enter saves, Esc cancels.

```vue
<template>
  <InlineEdit v-model="bike.name" label="Bike name" :on-save="(name) => api.rename(bike.id, name)" />
</template>
```

- `v-model` follows each save (`@change` too).
- `on-save(value)`: may return a promise; throw, or return `false` or a message, to refuse. `validate(value)` returns a message.
- `placeholder`, `multiline`, `blur` (`'save'` / `'cancel'`), `max-length`, `@cancel`, `words`.
- Template ref → `{ value, editing, edit(), save(), cancel(), set(v), el }`.

### MentionInput

A comment box where @ opens a list of people at the caret; names become pills.

```vue
<template>
  <MentionInput v-model="text" :people="team" @submit="(t, mentions) => post(t, mentions)" />
</template>
```

- `people`: `[{ id, name, sub, tone }]` or `(query) => list | Promise`.
- `@change(text, mentions)`, `@mention(person)`, `@submit(text, mentions)` (⌘ / Ctrl + Enter).
- `placeholder`, `label`, `rows`, `max-rows`, `trigger`, `max`, `words: { none, label }`.
- Template ref → `{ value, mentions, set(text), insert(person), setPeople(list) / setItems(list), focus(), close(), el }`.

### MoneyInput and PhoneInput

Fields that shape the number while you type.

```vue
<template>
  <MoneyInput v-model="price" currency="฿" :max="100000" />
  <PhoneInput v-model="phone" prefix="+66" @complete="check" />
</template>
```

- MoneyInput: `v-model` is a number (or `null`); `currency`, `after`, `decimals`, `locale`, `min`, `max`, `placeholder`, `label`, `size`.
- PhoneInput: `v-model` is the digits; `pattern` (`'###-###-####'` or `(digits) => pattern`), `prefix`, `placeholder`, `label`, `size`, `@complete(digits)`.
- Template ref → `{ value, text, set(), focus(), el }` (PhoneInput also `complete`).

### InspectPins

Damage marks on a picture of the thing being handed over: tap to drop a numbered pin, pick its kind, write a note, add a photo.

```vue
<template>
  <InspectPins v-model="pins" image="/img/scooter-side.jpg" alt="Scooter, left side" stage="return" @change="save" />
</template>
```

- `v-model`: the pins `[{ id, x, y, kind, note, photo, stage }]` (`x`, `y` in % of the picture); a new value is applied in place (pins still there stay put, new ones drop in).
- `image` + `alt`, or `backdrop` (an SVG string or element) with `ratio`. `kinds` (`{ id, label, color }`), `stage` (`'pickup'`; pins of another stage show faded and locked with `compare`), `read-only`, `photos`, `on-photo(file, pin)` → URL or promise, `max`, `list`, `words`.
- `@select(pin | null)`. Other props go through `update()`.
- Template ref → `{ value, picture, set, add({ x, y, kind }), remove(id), select(id), update, el }`.

### PhotoOrder

A listing's photos in a grid: drag (or Alt + arrows) to reorder, the first is the cover, remove with Undo, a bar per upload.

```vue
<template>
  <PhotoOrder v-model="listing.photos" :upload="(file, progress, { signal }) => api.upload(file, progress, signal)" :max="12" />
</template>
```

- `v-model`: the uploaded photos in order `[{ id, url, name }]` (`[0]` is the cover); tiles still uploading are not in it yet.
- `upload(file, onProgress, { signal })` → URL or `{ url, id }` (none = keep the local URL). `max` (10), `accept`, `max-size` (MB), `undo` (ms, 0 = none), `cover`, `words`.
- `@reject(file, 'type' | 'size' | 'count')`, `@error(photo, error)`.
- Template ref → `{ photos, items, busy, set, add(files), remove(id), undo(), move(id, i), makeCover(id), retry(id), open(), el }`.

### AdBooking

Book an ad spot: pick it on a small page map, then the days on a calendar with sold-out and "1 left" days; the total rolls.

```vue
<template>
  <AdBooking v-model="booking" :placements="spots" :booked="(id) => api.soldDays(id)" :format="baht" @book="pay" />
</template>
```

- `v-model`: `{ placement, from, to }` (`'YYYY-MM-DD'` or `null`). `placements`: `{ id, label, price, size, area: 'top' | 'side' | 'feed' | 'bottom', capacity }`.
- `booked`: sold days per spot (`(id) => days | Promise`, a map by id, or the same days for all); days are `['2026-12-10', …]` (a repeat = one more sold) or `{ '2026-12-10': 2 }`.
- `capacity`, `min-days`, `max-days`, `min`, `max`, `locale`, `week-start`, `format`, `words`. `@change(value, { days, total, placement })`, `@book(booking)` may return a promise (false / reject = failed).
- Template ref → `{ value, total, days, set, update, refresh(), go(month | ±1), el }` (call `refresh()` after a sale).

### BoostPicker

Buy a promotion for a listing: package cards with a stretchy rim on the choice, start and end dates, a pay button and a live preview card.

```vue
<template>
  <BoostPicker v-model="plan" :plans="plans" :listing="{ title: bike.name, photos: bike.photos, price: bike.price }" :on-buy="(p) => api.boost(bike.id, p.id)" />
</template>
```

- `v-model`: the chosen plan id (`null` = none). `plans`: `{ id, days, price, note, tag, reach }`.
- `listing`: the ListingCard options of the preview (none = no preview). `start` (today), `format`, `locale`, `format-date`, `words`.
- `@change(id, plan)`; `on-buy(plan)` may return a promise (the button is busy; reject / false = failed).
- Template ref → `{ value, plan, card, set(id), setStart(date), update, el }`.

## Data display

### Accordion
A list of headings that open to show more. The panel grows open and the chevron turns.

```vue
<script setup>
const open = ref(['deposit'])
const faq = [
  { id: 'helmet', title: 'Is a helmet included?', content: 'Yes, two helmets come with every bike.' },
  { id: 'deposit', title: 'Deposit', sub: 'Returned at drop-off' },
]
</script>

<template>
  <Accordion v-model="open" :items="faq">
    <template #content="{ item }">
      <DepositInfo v-if="item.id === 'deposit'" :bike="bike" />
      <p v-else>{{ item.content }}</p>
    </template>
  </Accordion>
</template>
```
- `items`: `{ id, title, sub, icon, badge, content, open, disabled }`. `content` and `title` are text.
- Slots: `#content="{ item, index }"` draws each panel, `#title="{ item, index }"` draws every heading.
- `v-model` (or `default-value`): the open ids. `@change(openIds)` · `@toggle(id, open)`.
- `multiple`, `collapsible`, `look: 'lines' | 'cards'`, `marker: 'chevron' | 'plus'`, `level`. Template ref: `open`, `close`, `closeAll`, `filter`…

### Carousel
Slides you swipe, drag or step through. The current dot stretches into a pill.

```vue
<Carousel v-model="slide" :per-view="{ 0: 1, 640: 2, 960: 3 }" :peek="40" label="Bikes">
  <BikeCard v-for="b in bikes" :key="b.id" :bike="b" />
</Carousel>
```
- Each child of the default slot is one slide (a `v-for` works). `v-model` (or `default-value`): the slide index. `@change(index)`.
- `per-view`, `gap`, `peek`, `focus`, `rewind`, `autoplay` (ms), `arrows`, `dots`, `label`, `words`. Template ref: `go(i)`, `next()`, `prev()`, `play()`, `pause()`.

### BeforeAfter
Two pictures on top of each other, with a divider you drag to wipe between them.

```vue
<BeforeAfter hint>
  <template #before><img src="/repairs/42-before.jpg" alt="Scratched side panel" /></template>
  <template #after><img src="/repairs/42-after.jpg" alt="Repaired side panel" /></template>
</BeforeAfter>
```
- Slots `#before` and `#after` (or the `before` / `after` text props).
- `v-model` (or `default-value`): 0–100 (default 50). `@change(value)` while it moves.
- `hover`, `hint`, `labels`, `ratio` ('4/3'), `step`, `words`.

### Tree
Nested items that open and close, like folders, with keyboard support and optional checkboxes.

```vue
<Tree
  v-model="picked"
  v-model:checked="ticked"
  :items="[{ id: 'scooters', label: 'Scooters', children: [{ id: 'click', label: 'Honda Click' }, { id: 'nmax', label: 'Yamaha NMAX' }] }]"
  checkable
  label="Fleet"
  @activate="(item) => openBike(item.id)"
/>
```
- `items`: `{ id, label, icon, badge, children, open, disabled }`; `children: true` loads them with `load(item)` when it first opens.
- `v-model` (or `default-value`): the selected ids. `v-model:checked`: the ticked ids. Both change in place.
- `select: 'single' | 'multiple' | 'none'`, `checkable`, `lines`, `icons`, `open-on-click`. `@select(ids, item)` · `@check(ids)` · `@toggle(id, open)` · `@activate(item)`.

### DataGrid
A table people can search, filter, sort, page through and edit in place. Rows glide when the order changes.

```vue
<DataGrid
  :columns="[
    { key: 'plate', label: 'Plate' },
    { key: 'model', label: 'Model', type: 'select', options: ['Click', 'NMAX'], filter: true },
    { key: 'rate', label: 'Rate / day', type: 'number', align: 'right', edit: true },
  ]"
  :rows="bikes"
  @change="(row, key, value) => saveBike(row.id, { [key]: value })"
/>
```
- A new `rows` is applied in place with `setRows()`. Nothing happens when it already matches what is on screen.
- Template ref: `setItems(rows)` (= `setRows`), `rows()`, `visible()`, `search`, `filter`, `sort`, `page`, `reset`, `add`, `remove`, `selected()`, `el`.
- `search`, `page-size`, `select`, `add`, `remove`, `density`, `stripes`, `row-key` (the id field, default `'id'`). `@change(row, key, value, old)` · `@add(row)` · `@remove(rows)`.
- `columns[].render(value, row)` returns trusted HTML. Escape app text yourself, or use `format` for plain text.

### VirtualList
Thousands of rows, but only the ones you can see are in the page.

```vue
<VirtualList v-model="pickedId" :items="customers" :row-height="56" :height="480" selectable label="Customers">
  <template #item="{ item }"><CustomerRow :customer="item" /></template>
</VirtualList>
```
- Slot `#item="{ item, index }"` draws each row on screen (or `render(item, index)` → trusted HTML).
- `items`: an array or a count. A new `items` is applied in place. `row-height`: px or `'auto'` (measured).
- `v-model` (or `default-value`): the key of the picked row (`selectable`). `item-key(item, index)`. `@select(item, index)` · `@range(range)`. Template ref: `scrollTo(i)`, `select(i)`, `refresh()`, `update(items)` / `setItems(items)`, `el`.

### Timeline
Bookings as bars on a row per bike, room or person. Drag a bar to move it, pull its end to make it longer.

```vue
<Timeline
  title="Fleet"
  :rows="bikes.map((b) => ({ id: b.id, label: b.name }))"
  :items="bookings"
  from="2026-12-01"
  :days="14"
  @change="(booking) => saveBooking(booking)"
  @add="({ row, start }) => newBooking(row, start)"
/>
```
- `items`: `{ id, row, start, end, label, status, color, edit }`. Changes are applied in place (bars glide and grow).
- `from`, `days`, `locale`, `edit`, `overlap`, `now`, `late`, `sub(item, days)`. `@change(item, before)` · `@open(item, bar)` · `@add({ row, start })` · `@clash(item, other)`.

### Calendar
A month of days with your events on them. Drag an event to another day.

```vue
<Calendar v-model="day" v-model:month="month" :events="bookings" draggable locale="th"
  @move="(ev, start, end) => moveBooking(ev.id, start, end)" />
```
- `events`: `{ id, title, start, end, tone, allDay, time }`. A new `events` is applied in place.
- `v-model` (or `default-value`): the picked day (a click gives a `Date`). `v-model:month`: the month on show.
- `week-start`, `max-per-day`, `selectable`, `draggable`, `size: 'sm'`. `@day(date, events)` · `@event(event)` · `@month(date)` · `@move(event, start, end)` (return false to put it back).
- Template ref: `go(date)`, `next()`, `prev()`, `today()`, `select(date)`, `setItems(events)` (= `setEvents`), `addEvent`, `removeEvent`, `el`.

### SwipeItem and SwipeActions
Rows you swipe left or right to show actions behind them, like a phone's mail app.

```vue
<SwipeActions class="gk-card gk-card--flush" @action="(action, ctx) => action === 'cancel' && cancelBooking(ctx.id)">
  <SwipeItem v-for="b in bookings" :key="b.id" :id="b.id"
    :start="[{ id: 'call', label: 'Call', icon: 'phone', tone: 'accent' }]"
    :end="[{ id: 'cancel', label: 'Cancel', icon: 'trash', tone: 'bad', remove: true }]">
    <BookingRow :booking="b" />
  </SwipeItem>
</SwipeActions>
```
- `SwipeItem`: the default slot is the row. `start` (pulled right) and `end` (pulled left) actions `{ id, label, icon, tone, remove }`, listed from the edge inward. `look: 'icons' | 'labels'`, `label`.
- `SwipeActions`: `@action(action, ctx)` (ctx: `{ row, id, undo() }`; return false to keep the row) · `@open(row, side)` · `@close(row)`. A row with `remove: true` slides off and is hidden: drop it from your list when you are done.
- `full`, `full-at`, `single`, `haptic`, `as`. Template ref: `open(row, side)`, `close()`, `peek()`.

### Kanban
Columns of cards you drag between columns or up and down. A picked-up card hangs from where you hold it.

```vue
<Kanban
  :columns="[{ id: 'todo', title: 'To do' }, { id: 'doing', title: 'Doing', limit: 3 }, { id: 'done', title: 'Done' }]"
  :cards="tasks"
  @move="(card, { to, index }) => moveTask(card.id, to, index)"
>
  <template #card="{ card }"><TaskCard :task="card" /></template>
</Kanban>
```
- Slot `#card="{ card }"` draws each card. Leave it out to get the built-in card (`tags`, `title`, `text`).
- A new `cards` is applied in place: new cards grow in, removed ones fold away, moved ones slide.
- `strict-limit`, `can-drop(card, column)`. `@move(card, { from, to, index })` (return false to put it back) · `@open(card)` · `@add(column)`.
- Template ref: `cards()`, `add`, `update`, `remove`, `move`, `setItems(cards)` (= `setCards`), `el`.

### Notifications
A notification feed, newest first and grouped by day. New ones slide in at the top, and unread dots fade when read.

```vue
<Notifications
  :items="notes"
  :height="420"
  @open="(n) => markRead(n.id)"
  @action="async (n, action) => { await api.answer(n.id, action); return action === 'accept' ? 'Accepted' : 'Declined' }"
/>
```
- `items`: `{ id, time, title, body, person, icon, tone, read, actions, href }`. Changes are applied in place.
- `group`, `filter: 'all' | 'unread'`, `header`, `tabs`, `mark-all`, `dismissible`, `plain`. `@open(item)` · `@action(item, id)` · `@dismiss(item)` · `@change(unreadCount)`.

### Activity
A timeline of what happened, newest first, with a line that draws down through the marks.

```vue
<Activity :items="[{ id: 1, who: 'Pim', what: 'checked the Click in', icon: 'check', tone: 'good', time: returnedAt }]" marks="auto" locale="th" />
```
- `items`: `{ id, time, who, what, title, detail, icon, tone }`. New ones at the top push the list down; others are set in place.
- `marks: 'auto' | 'icon' | 'avatar' | 'dot'`, `latest`, `max`, `intro` (`'view'`, true or false), `refresh` (s).

### Pagination
Page numbers with previous / next, a page-size list and “21–30 of 240”.

```vue
<Pagination v-model="page" v-model:page-size="pageSize" :total="bookingsTotal" />
```
- `v-model` (or `default-value`): the page, from 1. `v-model:page-size` follows the size list. A smaller `total` moves to the last page and reports it.
- `siblings`, `boundaries`, `sizes`, `info`, `look: 'numbers' | 'simple'`, `compact`. `@change(page, pageSize)`.

### Breadcrumbs
The path to the current page. Steps slide in and out when the path changes.

```vue
<Breadcrumbs :items="[{ label: 'Fleet', href: '/fleet' }, { label: 'Scooters', href: '/fleet/scooters' }, { label: 'Honda Click' }]"
  @navigate="(item, i, e) => { e.preventDefault(); router.push(item.href) }" />
```
- `items`: `{ label, href, icon }`; the last one is the current page. A new `items` is set in place.
- `max`, `separator: 'chevron' | 'slash' | 'dot'`, `size`. `@navigate(item, index, event)`.


### Navbar
The bar across the top of a website: logo, links with a pill on the current page, search, currency, alerts, a call to
action and the account menu. `variant`: `'row'` (one row), `'tabs'` (tabs on a second row) or `'icons'` (the visitor's
pages as icons with a name under each). It folds into a menu sheet when the bar itself is narrow.

```vue
<Navbar variant="row" :brand="{ name: 'Gecko Rent', href: '/' }" sticky
  :links="[{ id: 'home', label: 'Home', href: '/' }, { id: 'find', label: 'Find a bike', href: '/find' }]"
  :current="route.name"
  :quick="[{ id: 'bookings', label: 'My bookings', icon: 'calendar', count: bookings.length }]"
  :user="me && { name: me.name, sub: 'Member', menu: [{ id: 'out', label: 'Sign out', tone: 'bad' }] }"
  @navigate="(item, e) => { if (item.href) { e.preventDefault(); router.push(item.href) } }" />
```
- A new `current` slides the pill; new counts spring in place; any other change redraws the bar.
- `search`, `locale`, `bell` are buttons: open your own palette, picker or feed in `@search`, `@locale`, `@bell`.
- Template ref → `{ current, setCurrent(id), setCount(id | 'bell', n), open(), close(), el }`.
### Skeleton
Grey placeholders in the shape of what is loading; the real content rises into place when it is ready.

```vue
<Skeleton look="list" :rows="4" :loading="!riders" label="Riders">
  <RiderList v-if="riders" :riders="riders" />
</Skeleton>
```
- The default slot is the real content. `loading` (default true): false reveals it, true brings the placeholders back.
- `look: 'list' | 'card' | 'text' | 'table' | 'custom'`, `rows`, `avatar`, `media`, `lines`, `cols`, `shimmer`.

### Alert
A message box in the page: info, success, warning or error, with actions and a close button.

```vue
<Alert v-model:open="showError" tone="bad" title="Couldn't save the booking" dismissible
  :actions="[{ label: 'Try again', primary: true, run: () => saveBooking() }]">
  The bike is already booked on those days.
</Alert>
```
- The default slot is the message. `tone`, `title`, `icon` and `actions` change in place (colours cross-fade, the text slides).
- `v-model:open`: false folds it away, true grows it back. Closing from inside (✕ or Esc) sets it to false and calls `@close`.
- `look: 'soft' | 'outline' | 'solid' | 'banner'`, `dismissible`, `icon` (false for none).

### Chat

Bubbles, sent / read ticks, retry, typing dots and a box to write in.

```vue
<template>
  <Chat :me="user.id" :people="people" :messages="messages" :typing="typingIds" :on-send="(text) => api.send(text)" />
</template>
```

- `messages`: `{ id, from, text, time, status }`; new ones are added in place (with ids), a changed `status` updates its ticks.
- `on-send(text)`: return a promise (it may resolve to `{ id, time }`); throw and it shows “Not sent · Retry”.
- `typing`: ids or names, or `false`. `composer`, `avatars`, `time(date)`, `words`.
- Template ref → `{ messages, add(m), set(list), status(id, s), typing(who), send(text), scrollToEnd(), focus(), el }`.

### Countdown

Time left until a moment, each digit dropping in as it changes.

```vue
<template>
  <Countdown :to="booking.returnAt" @end="late = true" />
</template>
```

- `to`: a Date, a date string or ms; a new `to` counts to it in place.
- `units`, `hide-zero`, `labels` (`'long'` `'short'` `'none'`), `look` (`'cards'` `'plain'`), `size`, `urgent`, `words`, `@tick(ms)`.
- Template ref → `{ left, ended, set(to), stop(), start(), el }`.

### CompareTable

Plans side by side; a band glides behind the column under the pointer.

```vue
<template>
  <CompareTable v-model="plan" :plans="plans" :features="features" highlight="plus" />
</template>
```

- `v-model`: the chosen plan's id (`@select(plan)` too). `plans`: `{ id, name, price, period, note, badge, cta }`. `features`: `{ label, hint, values }` and `{ group }` rows.
- `highlight`, `narrow` (620), `words`.
- Template ref → `{ value, select(id), el }`.

### Checklist

Sub-tasks with a drawn strike-through, a progress bar and count, drag or Alt + arrows to reorder, add / edit / delete in place.

```vue
<template>
  <Checklist v-model="task.subtasks" title="Before handover" celebrate="confetti" />
</template>
```

- `v-model`: `[{ id, text, done }]`; with the same ids in the same order a new value ticks and renames in place.
- `title` (true / text / false), `hide-done`, `add`, `edit`, `remove`, `sort`, `read-only`, `celebrate` (`'glow'` `'confetti'` `false`), `words`.
- Template ref → `{ items, add(text), set, toggle(id, done?), remove(id), update, el }`.

### Gantt

Tasks against days with progress, milestones, groups, a today line and finish → start arrows; drag or stretch a bar.

```vue
<template>
  <Gantt v-model="tasks" on-conflict="push" @open="(task) => openTask(task.id)" />
</template>
```

- `v-model`: `[{ id, name, start, end, progress, deps, group, who, color, milestone }]` (`'YYYY-MM-DD'`, end included); bars still there glide to a new value.
- `from`, `to`, `day-width`, `label-width`, `read-only`, `on-conflict` (`'push'` `'warn'`), `groups`, `links`, `today` (a date or `false`), `scroll-to-today`, `locale`, `sub(task, days)`, `words`.
- `@change(tasks, changed)`, `@open(task, bar)`. Template ref → `{ tasks, from, to, set, update, scrollTo(date), el }`.

### PriceSummary

Rate × units, extras, discount, fee, deposit and total; every amount rolls to its new value.

```vue
<template>
  <PriceSummary :rate="bike.price" :units="days" :extras="extras" toggle-extras :deposit="3000" :format="baht" />
</template>
```

- `rate`, `units`, `extras` (`{ id, label, price, per: 'unit' | 'once', on }`), `toggle-extras`, `discount` (`{ type: 'percent' | 'amount', value, label }`), `fee`, `deposit`, `deposit-mode`, `format`, `round`, `title`, `saving`, `words`.
- `coupon(code)` → a discount, `null` or a promise of one (shows the coupon field).
- A changed prop goes through `update()`; `@change({ total, lines, extras, discount })` when the person ticks an extra or applies a coupon.
- Template ref → `{ total, lines, extras, update, toggle(id, on?), el }`.

### ReviewSummary

The average with stars filled to the fraction, five bars that grow in and filter by stars, and sub-score meters.

```vue
<template>
  <ReviewSummary v-model="stars" :counts="{ 5: 120, 4: 31, 3: 6, 2: 1, 1: 2 }" :aspects="[{ label: 'Cleanliness', score: 4.9 }]" />
</template>
```

- `v-model`: the star filter (1–5, `null` = all), set by tapping a bar (`@filter(stars)`).
- `counts` or `reviews` (`[{ stars }]`), `average`, `aspects`, `aspect-max`, `filterable`, `bar-text` (`'count'` `'percent'`), `locale`, `words`. New numbers glide in place.
- Template ref → `{ filter, average, total, setFilter(n), update, el }`.

### ListingCard

Something for rent in a marketplace grid: swipeable photos, price per day, stars, place, a save heart and Promoted / Instant book tags.
Drawn on the server (same HTML as `listingCard()`), wired after mount.

```vue
<template>
  <ListingCard v-bind="bike" v-model:saved="bike.saved" :href="`/bikes/${bike.id}`" :format="baht"
               @save="(on, id) => api.save(id, on)" />
</template>
```

- `v-model:saved`: the heart. `@save(saved, id, card)` may return a promise: if it fails the heart and `saved` go back.
- `promoted`: adds or takes away the Promoted tag with a shine.
- `id`, `href` (none = the title is a button), `title`, `photos`, `price`, `unit`, `rating`, `reviews`, `location`, `distance`, `badges` (`'instant'`, `'new'`, text or `{ text, icon, tone }`), `layout` (`'grid'` `'row'`), `heading`, `ratio`, `format`, `words`. Any of these draws the card again.
- `@open(id, event, card)` (call `event.preventDefault()` to route yourself), `@photo(index, card)`.
- Template ref → `{ id, saved, setSaved, promoted, setPromoted, index, go(i), next(), prev(), el }`.

### ListingGrid

Listing cards in a grid with an infeed ad every few cards; the next page loads near the end behind skeleton cards.

```vue
<template>
  <ListingGrid :items="results" :load="(page) => api.search(query, page)" :card="{ format: baht }" :load-ad="(n) => ads.next(n)" />
</template>
```

- `items`: page 1 (ListingCard options); a new array starts again from it (a new search). `load(page)` → a promise of the next items (`[]` = the end).
- `auto` (false = a "Load more" button), `margin`, `skeletons`, `layout`, `min`, `card` (options for every card), `render(item, i)` → HTML string for your own card, `load-ad(n)`, `ad-first`, `ad-every`, `ad` (AdSlot options), `words`.
- `@save(saved, id, item)`, `@open(id, event, item)`, `@load(items, page)`, `@ad-impression(info)`, `@ad-click(info)`.
- Template ref → `{ items, page, loading, done, cards, ads, more(), append(items), reset(items?), el }`.

### SellerBadge

Who you rent from: photo or initials, name, a Verified seal, a "Top lender" tag, rating, rentals and reply time; `'row'` or `'card'` (with Contact and Follow).
Drawn on the server (same HTML as `sellerBadge()`); when it first comes into view the seal draws itself and the numbers count up.

```vue
<template>
  <SellerBadge :name="owner.name" :photo="owner.photo" verified level="top" :rating="4.9" :reviews="128" :rentals="312"
               :reply="45" :since="2021" layout="card" v-model:following="follows" @contact="openChat" />
</template>
```

- `v-model:following`: the Follow heart; `@follow(on, badge)` may return a promise (if it fails both go back).
- `name`, `photo`, `initials`, `tone`, `href`, `verified`, `level`, `location`, `rating`, `reviews`, `rentals`, `reply` (minutes or text), `since`, `layout`, `actions` (`'contact'`, `'follow'` or `{ id, label, icon, primary }`), `words`.
- `@contact(badge)`, `@action(id, badge)`. Template ref → `{ following, setFollowing(on), el }`.

### AdSlot

A place for an ad that keeps its size from the start, loads when scrolled near, and reports viewable impressions and clicks.

```vue
<template>
  <AdSlot size="leaderboard" :load="(info) => ads.fetch('home-top', info)" :fallback="{ href: '/advertise', text: 'Advertise here' }"
          @impression="(info) => ads.seen(info)" />
</template>
```

- `size`: `'leaderboard'` `'mobile-banner'` `'rectangle'` `'skyscraper'` `'billboard'` `'infeed'` or `{ w, h }`.
- `load(info)` → `{ html }`, `{ image, href, title, text, brand, cta }` or `null` (sync or a promise). `fallback`: `null` folds it away, a creative, or `{ href, text, sub }` for a house ad.
- `lazy`, `margin`, `label`, `target`, `index`, `words`. A new `size`, `label` or `words` redraws and asks again.
- `@impression(info)` (≥ 50 % in view for 1 s), `@click(info)`, `@load(info)`, `@error(err)`.
- Template ref → `{ loaded, state, creative, reload(), update, el }`.

### Tracker

Where something is on its way, like a parcel tracker (Booked → Picked up → In use → Returned): stages behind are
ticked, the current one breathes, and a new stage fills the line while the dot travels there.

```vue
<template>
  <Tracker v-model="booking.stage" :stages="[
    { id: 'booked', label: 'Booked', time: 'Mon 10:00', sub: 'Booking #1042' },
    { id: 'out', label: 'Picked up', time: 'Tue 09:12', flag: 'warn', note: '12 min late' },
    { id: 'use', label: 'In use', expected: 'Fri 18:00' },
    { id: 'back', label: 'Returned' },
  ]" />
</template>
```

- `v-model`: the current stage id (default: the first). A new value moves there with the animation, in place.
- `stages`: `{ id, label, time, sub, expected, flag: 'warn' | 'bad', note }`. New stages, `words` or `size` draw it again in place and keep the stage.
- `finish` (the last stage, once reached, is ticked; default true), `direction` (`'auto'` `'horizontal'` `'vertical'`), `min-stage` (px per stage in a row), `size` (`''` `'sm'`), `words`.
- `@change(id, stage)` after `ref.next()` / `ref.prev()`. Template ref → `{ value, index, stage, set(id), next(), prev(), update, el }`.

### SegProgress

A row of short bars like a story's ("Step 2 of 4"): finished steps full, the current one filling.

```vue
<template>
  <SegProgress v-model="step" :steps="['Bike', 'Dates', 'Extras', 'Pay']" jump />
  <SegProgress v-model="slide" :count="5" :duration="5" look="media" :playing="!paused" @end="closeStory" />
</template>
```

- `v-model`: the step index (0-based). `fraction`: how full the current bar is (0–1) when there is no timer.
- `duration` (seconds per step; each bar fills by itself, then the next starts), `autoplay`, `playing` (true / false plays or pauses it), `loop`, `toggle` (the pause button, shown with a timer).
- `jump` (tap a bar or use the arrow keys), `label`, `look` (`''` `'media'`), `size` (`''` `'sm'` `'lg'`), `words`. Changes apply in place.
- `@step(index)`, `@change({ index, fraction })`, `@end`. Template ref → `{ value, index, playing, ended, set, next(), prev(), play(), pause(), el }`.

### Completeness

"Your profile is 60% complete": a ring that counts, weighted items, a hint for the next best thing, confetti and a fold to a "Complete" badge at 100%.

```vue
<template>
  <Completeness v-model="profile.steps" title="Your profile" @pick="(item) => openForm(item.id)" />
</template>
```

- `v-model`: `[{ id, label, weight, done, sub }]`. A new value ticks the changed rows in place (the ring fills up); new or removed ids draw it again.
- Missing items are buttons: `@pick(item, cp)` opens your form; then set `done` in your data, or call `cp.complete(id)` (ticks it and emits `@change(items)`).
- `title`, `size` (ring px), `hint`, `celebrate`, `fold`, `fold-delay` (s), `words`. `@complete(cp)` at 100%.
- Template ref → `{ value, percent, folded, set, complete(id), fold(on), update, el }`.

### GoalBar

How far an amount has come toward a target, with milestones; the amount counts up while the bar fills.

```vue
<template>
  <GoalBar :value="sales" :target="60000" :milestones="[{ at: 20000, label: 'Bronze' }, { at: 40000, label: 'Silver' }]"
           :expected="30000" :format="baht" title="December sales" @reach="celebrate" />
</template>
```

- `value`: the amount, shown (not edited, so no v-model): a new one counts and fills to it.
- `target`, `mode` (`'goal'`: reaching it is good · `'budget'`: amber from `warn-at`, red past it), `milestones` (`{ at, label }`), `expected` (a ghost bar + ahead / behind), `format`, `title`, `show-target`, `celebrate`, `words`. Applied in place.
- `@milestone(m)`, `@reach(value)`, `@over(value)` when a new value crosses them going up (not on the first count-up).
- Template ref → `{ value, set(n, { silent }), update, el }`.

### UploadQueue

One panel that runs many uploads a few at a time: a total bar with speed and time left, pause / resume / retry / remove per row, and done rows folding into a "5 done" group. It is not a drop zone: hand it files through the template ref.

```vue
<script setup>
const queue = ref(), files = ref([]);
const upload = (file, { progress, signal }) => api.upload(file, { onProgress: progress, signal });
</script>

<template>
  <FileDrop @change="(list) => queue.add(list)" />
  <UploadQueue ref="queue" :upload="upload" @change="(items) => (files = items)" @done="toast('All uploaded')" />
</template>
```

- Its items are read-only (the queue changes them), so there is **no v-model**: `@change(items, q)` reports them when one is added, removed or changes status (not on every percent). `items` only gives the first list.
- `upload(file, { progress, signal, id, resumeFrom, attempt })` → a promise: call `progress(0..1)` or `progress(loaded, total)`, stop when `signal` aborts (pause, remove, cancel). Without `upload`, drive rows by hand with the ref.
- `parallel` (2), `fold`, `fold-delay` (ms), `collapsed` (folds the list in place), `format(bytes)`, `words`.
- `@progress(items, { pct, done, total, speed, left })`, `@done(items)`, `@error(item, err)`.
- Template ref → `{ add(files), items, busy, pause(id), resume(id), retry(id), remove(id), pauseAll(), resumeAll(), cancelAll(), clearDone(), progress(id, f), done(id), fail(id, msg), collapse(on), el }`.

### UsageBar

How much of a limit is used and by what: one bar of coloured parts, a legend and "2.4 GB of 15 GB used · 12.6 GB left".

```vue
<template>
  <UsageBar :parts="[{ id: 'photos', label: 'Photos', value: 4.2e9 }, { id: 'docs', label: 'Documents', value: 1.1e9 }]"
            :total="15e9" title="Storage" @select="(part) => openFolder(part.id)" />
</template>
```

- `parts`: `{ id, label, value, color }`, shown (no v-model); a new array glides every part to its size.
- `total` (none = the bar is the sum), `warn-at` (0.85), `format` (bytes by default; any `(n) => text` for credits, listings…), `title`, `size`, `legend`, `summary`, `percent`, `words`.
- `@select(part)` makes the legend items buttons. Template ref → `{ value, used, state, set(parts), highlight(id), update, el }`.

### TimeLeft

A ring that empties as a span of time runs out (a rental, a booking hold), the time left in the middle; warm near the end, then it counts the overtime on a red ring.

```vue
<template>
  <TimeLeft :start="booking.pickupAt" :end="booking.returnAt" :warn-at="30 * 60e3" @warn="remind" @end="markLate" />
</template>
```

- `start`, `end` (a Date, a date string or ms). A new `end` (extend the rental) sweeps the ring back in place.
- `warn-at` (a share of the span, 0.15; above 1 = ms left), `overtime` (false stops at "Time's up"), `size` (`'sm'` `'md'` `'lg'`), `label` (text, `false`, or "Until 18:00" by default), `locale`, `time-format`, `words`.
- `now`: a clock function, or a moment the clock runs on from (tests, demos).
- `@warn`, `@end` (only when the time crosses them), `@overtime(msLate)` once a minute, `@tick(msLeft)`. Template ref → `{ left, state, fraction, label, start(), stop(), update, el }`.

### BookBar

The booking bar that sticks to the bottom of a listing on a phone: price, dates and a Book button with the total.

```vue
<template>
  <div ref="box"><!-- the booking box --></div>
  <BookBar :price="250" unit="day" :dates="range" :total="total" note="Free cancellation" :watch="box"
           @dates="picking = true" @book="() => api.book(listing.id)" />
</template>
```

- `watch` (a template ref, an element or a selector): the bar slides up only while that box is out of sight. Without it, `open` shows / hides it.
- `price`, `unit`, `was`, `dates` (a label or `{ start, end }`), `count`, `total`, `note`, `cta`, `root`, `below` (768; 0 = always), `fixed`, `format`, `locale`, `words`; applied in place.
- `@book` may return a promise (reject or `false` = failed). `@dates`, `@show`, `@hide`. Template ref → `{ shown, show(), hide(), el }`.

### BookingRequest

The owner's card for a rental request: renter, listing, dates, pay / earn, message and a bar that empties until the answer is due.

```vue
<template>
  <BookingRequest v-model="req.status" :renter="req.renter" :listing="bike" :dates="{ start: req.from, end: req.to }"
                  :total="1000" :earn="900" :message="req.message" :sent-at="req.createdAt" :expires-at="req.answerBy"
                  @accept="() => api.accept(req.id)" @decline="(reason) => api.decline(req.id, reason)" />
</template>
```

- `v-model` is the status: `'pending'`, `'accepted'`, `'declined'` or `'expired'`.
- Decline asks why first (`reasons`; `[]` = no question). `@accept` / `@decline(reason)` may return a promise (`false` = failed).
- `warn-at` (0.25), `now` (tests, demos), `count`, `format`, `locale`, `words`, `@message`, `@expire`. Template ref → `{ status, reason, set(status, { reason }), el }`.

### CompareTray

A tray at the bottom of results: tapped listings fly into its places; full, it shakes; Compare turns on from two.

```vue
<template>
  <CompareTray ref="tray" v-model="picked" :max="3" @compare="(items) => router.push(`/compare?ids=${items.map((i) => i.id)}`)" />
  <button @click="(e) => tray.toggle({ id: bike.id, title: bike.name, image: bike.photo, sub: '฿250 / day' }, e.currentTarget)">Compare</button>
</template>
```

- `v-model`: `[{ id, title, image, sub }]`. Add through the ref's `add(item, fromEl)` / `toggle` to get the flight from the card.
- `max` (3), `minimum` (2), `fixed`, `words`, `@full(item)`. Template ref → `{ items, has(id), add, remove(id), toggle, clear(), el }`.

### SavedSearch

"Save search" with a bell grows into a panel (filters, how often, name) and shrinks back into "Alert on · Daily".

```vue
<template>
  <SavedSearch v-model="alert" :filters="['Scooter', 'Chiang Mai', '฿200–800']" :new-count="newMatches"
               @save="(v) => api.saveSearch(query, v)" @remove="() => api.removeSearch(query)" />
</template>
```

- `v-model`: `null` (not saved) or `{ frequency, name }`. `@save` / `@remove` may return a promise (`false` = failed).
- `filters`, `name`, `frequencies`, `frequency`, `new-count` (a new count pops onto the button), `words`, `@open`, `@close`. Template ref → `{ value, open, show(), hide(), el }`.
- `v-model:open` (optional): the panel is open; it turns false when the panel closes by itself (saved, ✕, Esc), before `@close`.

### OfferBox

Offer a lower price: a rolling amount, − / + and "−10 %" chips, and a bar of how likely the owner says yes.

```vue
<template>
  <OfferBox v-model="amount" :asking="250" unit="day" :units="7" :min="200" :status="status" :counter="counter"
            @send="({ amount, message }) => api.offer(listing.id, amount, message)" @accept="takeCounter" @again="status = 'draft'" />
</template>
```

- `v-model`: the amount. Zones `great`, `good`, `low`, `tooLow` (below `min`, never shown); `@change(amount, { zone, total })` comes with v-model.
- `status` (`'draft'` `'sent'` `'countered'` `'accepted'` `'declined'`) with `counter` for `'countered'`.
- `step`, `chips`, `strict`, `message`, `format`, `locale`, `words`. Template ref → `{ value, zone, status, setStatus(status, { amount }), el }`.

### SlotBid

Bid for a ranked ad spot: your row slides up and down a ladder of other bids, with views a day and the total.

```vue
<template>
  <SlotBid v-model="bid" :bids="[120, 95, 80, 60, 40]" :spots="5" :views="[1800, 1100, 700, 450, 250]"
           :min="20" :max="300" :step="5" :days="7" @submit="({ bid, days }) => api.placeBid(slot.id, bid, days)" />
</template>
```

- `v-model`: your daily bid. `rank` is 0 below the last shown place.
- `bids` (no names shown), `spots`, `views` (array or `(rank) => n`), `days` (null = no total), `day-choices`, `label`, `format`, `locale`, `words`.
- `@submit({ bid, rank, views, days, total })` may return a promise. Template ref → `{ value, rank, days, el }`.

## Action buttons

### LikeButton

A like, star or bookmark button that pops (or fills) when it turns on, with a count that rolls up and down.

```vue
<script setup>
import { ref } from 'vue';
const props = defineProps({ bike: Object });
const saved = ref(props.bike.saved);
const saves = ref(props.bike.saves);
// return the request: if it fails, the button (and saved / saves) goes back and shakes
const save = (on) => fetch(`/api/bikes/${props.bike.id}/save`, { method: on ? 'PUT' : 'DELETE' })
  .then((r) => { if (!r.ok) throw new Error(String(r.status)); });
</script>

<template>
  <LikeButton kind="bookmark" v-model="saved" v-model:count="saves" @change="save" />
</template>
```

- `kind`: `'heart'` (default), `'star'` or `'bookmark'`.
- `v-model`: on or off (or `default-value` without v-model). `v-model:count` keeps your number in step.
- `count`: a number shows a rolling count; a new value (for example from the server) rolls to it.
- `label` / `on-label`, `icon-only`, `size` (`'sm'` `''` `'lg'`), `tone`, `format(n)`, `words`.
- `@change(pressed, count, handle)`: return a promise; if it fails, the button goes back with a shake (v-model too).
- Template ref → `{ pressed, count, set(on), toggle(), setCount(n), el }`.

### BellSwitch

A notification switch: turning it on rings the bell, turning it off draws a slash across it. `BellButton` is the same component.

```vue
<script setup>
import { ref, onMounted } from 'vue';
const alerts = ref(true);
const bell = ref(null);
onMounted(() => onNewBooking(() => bell.value?.ring()));
</script>

<template>
  <BellSwitch ref="bell" v-model="alerts" label="Booking alerts" @change="(on) => saveSetting('booking-alerts', on)" />
</template>
```

- `v-model`: on or off (or `default-value`).
- `label` (text, or the `#label` slot; text with `icon-only`), `icon-only`, `tone`, `words: { label, on, off }`.
- `@change(on, handle)`: return a promise; if it fails, it switches back with a shake (v-model too).
- Template ref → `{ on, set(on), toggle(), ring(), el }`: `ring()` when something new comes in.

### PayButton

A checkout button: a card swipes through, "Processing", then "Paid" with a tick, or red "Try again" when the payment fails.

```vue
<script setup>
const checkout = async () => {
  const r = await fetch('/api/checkout', { method: 'POST', body: JSON.stringify(cart.value) });
  if (!r.ok) throw new Error('Card declined');
  return r.json();            // resolves = paid
};
</script>

<template>
  <PayButton block @pay="checkout" @done="(receipt) => router.push(`/bookings/${receipt.id}`)" @fail="(e) => (cardError = String(e))">
    Pay <b>฿{{ total }}</b>
  </PayButton>
</template>
```

- `@pay(handle)`: resolve = paid; throw, reject or return `false` = failed.
- `@done(result, handle)`, `@fail(error, handle)`.
- The label: the default slot, the `#label` slot or the `label` text. `variant` (`'dark'` default, `'primary'`), `size` (`'lg'` default), `block`, `icon` (`'card'`, `''` for none).
- `card` (the swipe, default on), `min-busy` (1.4 s), `back` (3 s; `0` stays "Paid"), `words`.
- Template ref → `{ state, pay(), reset(), el }`.

### SpeedDial

A round + button that fans out a few labelled quick actions.

```vue
<template>
  <SpeedDial
    fixed
    :actions="[
      { id: 'booking', label: 'New booking', icon: 'calendar' },
      { id: 'bike', label: 'Add a bike', icon: 'plus' },
      { id: 'note', label: 'Write a note', icon: 'edit' },
    ]"
    @select="(a) => router.push(`/new/${a.id}`)"
  />
</template>
```

- `actions`: `{ id, label, icon }` (icon name or `<svg>` string); a new list is swapped in place.
- `direction` (`'up'` / `'down'`), `side` (`'right'` / `'left'`), `labels`, `fixed`, `icon`, `words: { label, actions }`.
- `@select(action, handle)`, `@toggle(open, handle)`.
- `v-model:open` (optional): `true` fans the actions out, `false` folds them; it follows the + button too (before `@toggle`).
- Template ref → `{ isOpen, open(), close(), toggle(), setActions(list), setItems(list), el }` (`setItems` = `setActions`).

### Typing

Three bouncing dots in a chat bubble, with "Pim is typing…".

```vue
<template>
  <Typing :visible="typingNames.length > 0" :names="typingNames" />
</template>
```

- `visible`: shows or hides it in place (the row opens and closes, `collapse`).
- `names`: `'Pim'` or `['Pim', 'Mali']`; changes in place.
- `text`, `bubble`, `size` (`'sm'` `''` `'lg'`), `tone` (`'muted'` `'accent'` `'ink'`), `collapse`, `words: { anon, one, two, many }`.
- Template ref → `{ visible, text, show(), hide(), set(names), el }`.

### CopyButton and CopyField

The icon turns into a tick and “Copy” rolls to “Copied”.

```vue
<template>
  <CopyButton :text="booking.code" />
  <CopyButton :text="() => shareLink()" icon-only label="Copy link" size="sm" @copy="toast('Link copied')" />
  <CopyField :text="account.number" label="Copy account number" />
</template>
```

- `text`: a string, or a function called when pressed. `label`, `icon-only`, `size` (`'sm'`), `variant` (`'ghost'` `'primary'`), `reset` (ms), `words`.
- `@copy(text)`, `@error(text)`. Other attributes go to the `<button>`.
- Template ref → `{ copy(), state, el }`.

### QtyButton

An "Add" button that stretches open into − 1 + when pressed; the number rolls, at the lowest amount the − is a bin that folds it back.

```vue
<script setup>
import { ref } from 'vue';
const helmets = ref(0);
</script>

<template>
  <QtyButton v-model="helmets" :max="4" item="Helmet" @change="(n) => cart.set('helmet', n)" />
</template>
```

- `v-model`: the amount (`min` = not added, shows "Add"; or `default-value`).
- `min` (0), `max`, `step` (1), `start` (what "Add" puts in), `label`, `icon` (`'plus'`, `''` none), `item` (names it for screen readers).
- `size` (`'sm'` `''` `'lg'`), `variant` (`'primary'` `'dark'` `'soft'`), `block`, `bin` (default true), `disabled`, `format(n)`, `words`. All change in place.
- `@change(n, handle)`. Template ref → `{ value, open, set(n), stepBy(±1), el }`.

### SwipeConfirm

Drag the handle to the end of the track to confirm (or hold Space / press → on it); let go early and it springs back.

```vue
<template>
  <SwipeConfirm label="Slide to return the bike" tone="good" :on-confirm="() => api.returnBike(bike.id)" />
</template>
```

- `on-confirm(handle)`: a promise shows a spinner, then "Confirmed" with a tick; throw, reject or return `false` = it shakes and springs back.
- `@cancel(progress, handle)`: let go too early.
- `label`, `tone` (`'accent'` `'good'` `'bad'` `'warn'`), `reset-after` (ms, `0` stays confirmed), `threshold` (0.9), `disabled`, `haptic`, `words`. All change in place.
- Template ref → `{ state, progress, confirm(), reset(), el }`.

### ToggleGroup

Joined buttons that stay pressed: one at a time (a highlight slides between them) or many (`multiple`; pressed neighbours join into one band).

```vue
<script setup>
import { ref } from 'vue';
const days = ref(['mon', 'tue']);
</script>

<template>
  <ToggleGroup v-model="days" multiple label="Repeat on"
    :items="[['mon', 'Mon'], ['tue', 'Tue'], ['wed', 'Wed'], ['thu', 'Thu'], ['fri', 'Fri']]" />
</template>
```

- `v-model`: an id (or `null`), or an array of ids with `multiple` (or `default-value`).
- `items`: `{ id, label, icon, disabled }`, `[id, label, icon]` or plain ids; new items are drawn in place.
- `multiple`, `allow-empty` (default: yes when multiple), `icon-only`, `size` (`'sm'` `''` `'lg'`), `block`, `label` (its name for screen readers), `disabled`, `words`.
- `@change(value, handle, id)`. Template ref → `{ value, set(value), toggle(id), el }`.

### FollowButton

"Follow" → "Following": the + spins into a drawn tick and the word rolls; pointing at it again offers "Unfollow".

```vue
<template>
  <FollowButton v-model="shop.following" v-model:count="shop.followers" :name="shop.name"
    @change="(on) => api.follow(shop.id, on)" />
</template>
```

- `v-model`: following (or `default-value`), as on LikeButton. `v-model:count` keeps your number in step.
- `count`: a number shows a rolling count; a new value rolls to it.
- `name` (screen readers hear "Follow …"), `size`, `variant` (`'primary'` `'dark'` `'soft'`), `block`, `format(n)`, `words`.
- `@change(following, count, handle)`: return a promise; if it fails, the button goes back with a shake (v-model too).
- Template ref → `{ following, count, set(on), toggle(), setCount(n), el }`.

### ResendButton

"Resend code" under a one-time-code field: after a send it rests ("Resend in 0:30", the digits roll down), then it can be pressed again.

```vue
<template>
  <Otp v-model="code" />
  <ResendButton :seconds="30" start-counting :on-resend="() => api.sendCode(phone)" />
</template>
```

- `on-resend(handle)`: a promise shows "Sending…"; resolve = it rests; throw, reject or return `false` = it shakes and is ready again.
- `seconds` (30), `start-counting` (rest as soon as it is drawn), `label`, `words: { label, wait: 'Resend in {time}', busy, time(s), … }`.
- `variant` (`'link'` default, `''`, `'ghost'`, `'primary'`, `'dark'`), `size`, `icon` (`'refresh'`), `block`: a new value draws it again.
- `@ready(handle)`, `@tick(remaining, handle)`. It sits in a `<span style="display: contents">` of its own (its status for screen readers goes next to the button); attributes go to the `<button>`.
- Template ref → `{ state, remaining, start(seconds?), reset(), resend(), el }`.

### BackToTop

A round button with an up arrow that springs up once you scroll down (a ring fills as you read) and glides back to the top.

```vue
<script setup>
import { ref } from 'vue';
const list = ref(null);
</script>

<template>
  <BackToTop />                                   <!-- the window: fixed in the corner -->
  <div style="position: relative">
    <div ref="list" class="results" style="height: 70vh; overflow: auto">…</div>
    <BackToTop :target="list" side="left" />       <!-- a scrolling box: sits over its corner -->
  </div>
</template>
```

- `target`: a scrolling box (element, template ref or selector); left out = the window. `null` (a ref not filled yet) waits.
- `offset` (400 px before it shows), `side`, `bottom`, `inset`, `size`, `variant` (`'card'` `'dark'` `'primary'`), `ring`, `label`, `words`, `focus-to`: change in place. `container`.
- The component draws nothing itself: the vanilla code puts its button on the page and takes it away on unmount.
- `@top(handle)`. Template ref → `{ visible, progress, show(), hide(), toTop(), el }`.

### GlowButton

The one button you want people to see: a streak of light runs round its edge, a halo shows on hover.

```vue
<template>
  <GlowButton variant="primary" size="lg" icon="sparkle" follow pulse @click="book">Book now</GlowButton>
  <GlowButton soft>Upgrade</GlowButton>
</template>
```

- The label: the default slot or `label`. `variant`, `size`, `icon`, `icon-right`, `block`, `type`, `disabled` as on Button.
- `soft`: a calm turning band of colours · `still`: lit but not moving.
- `follow`: the streak turns to face a nearby pointer (`reach`, px) · `pulse`: the halo flashes on each press.
- Any other attribute and listener goes on the `<button>`.

## Charts

### LineChart
A line or area chart of one or more series over the same labels, with a crosshair, a tooltip and legend keys.
```vue
<LineChart
  label="Rental income by month"
  :labels="['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']"
  :series="[{ name: 'Walk-in', data: walkIn }, { name: 'Booked online', data: online, tone: 'teal' }]"
  :height="240"
  :format="(v) => `฿${v.toLocaleString()}`"
/>
```
- `labels`, `series: [{ name, data, tone, hidden }]` (`null` in data leaves a gap): new ones morph in place
- `area`, `smooth`, `stacked`, `height`, `y-min`, `y-max`, `ticks`, `grid`, `dots` (`'hover'` / `true` / `false`), `tooltip`, `legend`
- `format(v)`, `axis-format(v)`, `label`, `words`, `@point(index, info, chart)`
- ref: `labels`, `series`, `update()`, `highlight(i)`, `toggle(name, on?)`, `el`

### Donut
Parts of a whole as a ring of slices, with the total in the middle.
```vue
<Donut
  label="Bikes out today"
  :data="[{ label: 'Scooters', value: 48 }, { label: 'E-bikes', value: 20, tone: 'teal' }, { label: 'City bikes', value: 12 }]"
  centre="Bikes"
  @select="(i, item) => (filter = item ? item.label : null)"
/>
```
- `data: [{ label, value, tone }]`: new data morphs the slices (matched by label)
- `size`, `thickness`, `gap`, `legend` (`'right'` / `'bottom'` / `false`), `sort`, `format(v)`, `centre`, `label`, `words`
- `@select(index, item, donut)` (index -1 when cleared); ref: `data`, `total`, `selected`, `set(data)`, `select(index | label | -1)`, `el`

### Gauge
One number on a half-circle dial, like today's bookings against a daily goal.
```vue
<Gauge
  :value="todaySales" :max="12000" :goal="10000" label="Today's rentals"
  :format="(v) => `฿${v.toLocaleString()}`"
  :zones="[{ to: 4000, tone: 'bad' }, { to: 8000, tone: 'warn' }, { to: 12000, tone: 'good' }]"
/>
```
- `value` (a plain prop, not v-model: the gauge only shows it): a new value swings the needle from where it is now
- `min`, `max`, `goal`, `zones: [{ to, tone, label }]`, `tone`, `format(v)`, `label`, `size`, `needle`, `ends`, `words`
- ref: `value`, `set(v)`, `el`

### Leaderboard
A ranked list with a bar under each row; when the numbers change the rows glide to their new ranks.
```vue
<Leaderboard
  label="Tasks done this week" :max="5"
  :items="team.map((p) => ({ id: p.id, label: p.name, sub: p.role, value: p.done, avatar: { name: p.name } }))"
/>
```
- `items: [{ id, label, value, sub, avatar }]`: new items glide, bars stretch and numbers count
- `max` (rows shown, 0 = all), `format(v)`, `bars`, `medals`, `label`, `words`
- ref: `items`, `set(items)`, `el`

### Heatmap
A calendar of small squares, one per day, darker on busier days.
```vue
<script setup>
const day = ref(null)   // 'YYYY-MM-DD'
</script>
<template>
  <div style="padding: 4px">
    <Heatmap v-model="day" :data="bookings.map((b) => ({ date: b.day, value: b.count }))" :weeks="26"
      :format="(v) => `${v} bookings`" />
  </div>
</template>
```
- `data: [{ date, value }]` (`'YYYY-MM-DD'` or `Date`): new data re-shades every square in a ripple. (A function `(date) => number` is read once at the start.)
- `v-model`: the picked day; a new value picks it in place, a click sets it to `'YYYY-MM-DD'` (`default-value` only at the start)
- `@select(day, hm)` with `day = { date, value, level }`; `end` (default today), `weeks`, `week-start`, `levels`, `tone`, `format(v)`, `locale`, `words`
- The scroll area reaches 4px past its box (room for the focus ring): give its container a little padding
- ref: `value`, `set(data)`, `select(date | null)`, `el`

### AdStats

How an ad is doing: impressions, clicks, click rate, spend and cost per click that count up with ▲ / ▼ against the last period, a daily chart, campaign days and status.

```vue
<template>
  <AdStats title="Top of search" :daily="rows" :previous="lastWeek" :spend="840" start="2026-12-01" end="2026-12-14"
           :actions="['pause', 'extend']" :format="baht" @action="(id) => api.campaign(id)" />
</template>
```

- `daily`: `[{ date, impressions, clicks, spend }]`. `previous` (totals) or `compare` (rows) for the ▲ / ▼.
- `title`, `sub`, `spend`, `start`, `end`, `today`, `status`, `actions` (`'pause'`, `'extend'` or `{ id, label, icon, primary }`), `clicks-as` (`'bars'` `'line'`), `chart`, `format`, `number`, `date`, `words`.
- Every changed prop goes through `update()`: numbers count on from where they were and the chart morphs.
- `@action(id, ad)` may return a promise. Template ref → `{ totals, status, update, el }`.

## Text & scroll motion

### TextReveal

A headline whose letters roll up out of a mask, one after another (`title()`); a new text plays again in place.

```vue
<template>
  <TextReveal as="h1" :stagger="0.022" :tilt="6">Bikes for every trip, {{ city }}</TextReveal>
</template>
```

- The default slot is the text (or the `text` prop). A new text plays the reveal again (`retitle()`), on the same element.
- `delay`, `stagger` (0.022), `tilt` (6°), `duration` (0.85).
- `as` — the element (`'span'` by default: use `'h1'`, `'h2'`…).

### Typewriter

Text typed letter by letter behind a caret; several phrases are deleted and typed in turn. Screen readers hear the whole list once.

```vue
<template>
  <h2>We rent <Typewriter :phrases="['scooters', 'city bikes', 'e-bikes']" caret="bar" /></h2>
  <Typewriter as="p" :loop="false" :speed="0.03">Your bike is booked for {{ day }} at 9 am.</Typewriter>
</template>
```

- `phrases` — the list (or one phrase as the default slot). A new list (or slot text) deletes the current phrase and types the new one.
- `speed` (0.06 s a letter), `jitter`, `erase-speed`, `erase` (`'backspace'` | `'select'`), `hold`, `gap`, `delay`, `loop`.
- `caret` (`'bar'` | `'block'` | `'underscore'` | `false`), `locale`, `label`, `when-visible`, `paused`.
- `@phrase(i, text)`. Template ref → `{ phrase, play(), pause(), restart(), set(list), el }`.

### Rotator

One word in a sentence keeps changing; its slot glides to the new width so the sentence moves over smoothly.

```vue
<template>
  <h2>Rent a <Rotator :words="['scooter', 'city bike', 'e-bike']" effect="roll" pill /> by the hour</h2>
</template>
```

- `words` — the list. A new list starts again from the first word.
- `effect` (`'roll'` | `'drop'` | `'slide'` | `'blur'` | `'letters'`), `every` (2.2 s), `duration`, `ease`, `stagger`.
- `pill` — a soft highlight box behind the word. `index` — show this word; `:auto="false"` to drive it yourself; `paused`.
- `@change(i, word)`. Template ref → `{ index, next(), go(i), play(), pause(), set(words), el }`.

### Shine

A slanted band of light sweeps across the letters, like light on a shiny sign. The text stays real text.

```vue
<template>
  <Shine as="h2" look="gradient" trigger="loop">Summer rides, 20% off</Shine>
  <Shine look="ink" trigger="hover" tabindex="0">Loading your bookings…</Shine>
</template>
```

- `look` (`'gradient'` | `'ink'` | `'color'`), `trigger` (`'loop'` | `'view'` | `'hover'`).
- `duration` (1.4), `repeat-delay` (1.8), `delay`, `ease`, `angle` (110°), `width` (12), `color`, `as` (`'span'`).
- CSS only, no Vue needed: `<span class="gk-shine gk-shine--ink gk-shine--loop">…</span>`.

### Highlighter

A marker stroke draws behind the words in `<mark>`, one after another, when the paragraph scrolls into view.

```vue
<template>
  <Highlighter tone="amber">
    Every rental comes with <mark>a free helmet</mark> and <mark>a lock</mark>.
  </Highlighter>
</template>
```

- `look` (`'marker'` | `'underline'`), `tone` (`accent amber green rose sky violet`) or `color`.
- `trigger` (`'view'` | `'now'` | `'manual'`), `threshold` (0.6), `once`, `duration`, `stagger`, `delay`, `ease`, `selector`, `as` (`'p'`).
- `active` — with `trigger="manual"`: `true` draws the strokes, `false` clears them. A new slot text is marked again.

### ScrollReveal

Blocks (or their words) wait out of sight and arrive as they scroll into view: fade, rise, slide, zoom or blur.

```vue
<template>
  <ScrollReveal effect="rise"><BookingSummary :booking="b" /></ScrollReveal>

  <ScrollReveal items=":scope > article" effect="slide" :x="-40">
    <article v-for="s in steps" :key="s.id"><h4>{{ s.title }}</h4><p>{{ s.text }}</p></article>
  </ScrollReveal>

  <ScrollReveal as="p" words effect="blur">Pick a bike, choose your days and ride.</ScrollReveal>
</template>
```

- Without `items` the element itself is revealed (and hidden in the server HTML until then, no flash).
  `items` — a selector inside: each match is revealed, top to bottom; items added later are revealed too.
- `effect`, `words`, `y`, `x`, `scale`, `blur`, `duration`, `stagger`, `word-stagger`, `delay`, `ease`.
  With `words`, a new slot text is joined back before Vue draws it, then split and revealed again (links inside keep their `@click`).
- `once` (false = play every time), `threshold` (0.2), `root-margin`, `root` (the scrolling box: element, template ref or selector).
- `@enter(el)`, `@leave(el)`.

### BlurIn

The words of a paragraph come into focus one after another, right away (for a hero already on screen).

```vue
<template>
  <BlurIn as="p" :blur="12" :stagger="0.05">Slow mornings, fresh coffee and a bike waiting at the door.</BlurIn>
</template>
```

- `blur` (10 px), `y` (25), `duration` (0.7), `stagger` (0.04), `delay`, `ease`, `as` (`'p'`). A new text plays again.

### ScrollProgress

A thin line that fills as the page (or a scrolling box) is read.

```vue
<script setup>
import { ref } from 'vue';
const panel = ref(null);
const read = ref(0);
</script>

<template>
  <ScrollProgress style="position: sticky; top: 0" />
  <div ref="panel" class="panel">…</div>
  <ScrollProgress :root="panel" @change="(p) => (read = Math.round(p * 100))" />
</template>
```

- `root` — the scrolling box (element, template ref or selector; default the page). `@change(progress)` with 0…1.
- Colour and height: `--gk-scroll-progress-c`, `--gk-scroll-progress-h`.

### Odometer

A number that rolls digit by digit like a car's meter; only the digits that change spin.

```vue
<template>
  <Odometer :value="yearly ? 1990 : 2490" :format="{ style: 'currency', currency: 'THB', minimumFractionDigits: 0, maximumFractionDigits: 0 }" locale="th-TH" />
</template>
```

- `value` — a number (or a ready-made string). A new value rolls in place.
- `format` (Intl options or `(v) => text`), `locale`, `duration` (0.9), `stagger` (0.06), `direction` (`'auto'` | `'up'` | `'down'`), `ease`.
- `from` — roll in from this value on mount.

### CountUp

A number that counts up on mount, and from the number on screen to the new one when it changes.

```vue
<template>
  <div class="gk-kpi"><small>Revenue today</small><b><CountUp :value="stats.revenue" prefix="฿" tick /></b></div>
  <CountUp :value="4.8" :decimals="1" suffix=" / 5" />
</template>
```

- `value`, `from` (0), `duration` (1.2), `delay`.
- `prefix`, `suffix`, `decimals`, `locale` ('en-US'), or your own `format(v)`.
- `tick` — tint the number green going up, red going down.

## Motion wrappers

### Rise

Children that arrive one after another: they fade in and float up (or slide, or drop in like dealt cards).

```vue
<template>
  <Rise class="gk-grid" :stagger="0.05">
    <BikeCard v-for="bike in bikes" :key="bike.id" :bike="bike" />
  </Rise>

  <Rise kind="slide" :x="-24" as="ul" class="list">
    <li v-for="b in bookings" :key="b.id">{{ b.rider }} · {{ b.bike }}</li>
  </Rise>
</template>
```

- `kind`: `rise` (default) · `slide` · `deal` · `reveal` (a small fade-down of the element itself, e.g. an accordion body).
- `y`, `x`, `stagger`, `delay`, `duration`, `tilt` (deal) — the same options as `rise()` / `slide()` / `deal()`.
- Children added later (a new booking in the list) arrive the same way; `:animate-new="false"` turns that off.
- `items` — a selector inside to animate instead of the direct children; `as` — the element (`div`).

### Magnetic

The element leans toward the pointer and springs back when it leaves (mouse and trackpad only).

```vue
<template>
  <Magnetic :strength="0.3">
    <Button variant="primary" icon-right="arrowR">Book a bike</Button>
  </Magnetic>
</template>
```

- `strength` (0.2) and `strength-y` (0.28): how far it follows the pointer; `magnet` multiplies it for this element.
- It renders an inline-block `<span class="gk-magnetic">` around your content; `as="a"` makes the element itself magnetic.

### Lift

The element rises a few pixels while the pointer is over it (mouse and trackpad only).

```vue
<template>
  <Lift as="article" :y="-6" class="gk-card">
    <h3>Old town tour</h3>
    <p>2 hours · 3 stops</p>
  </Lift>
</template>
```

- `y` — pixels it moves (-4); `as` — the element (`div`).

### Tilt

A card that leans toward the pointer in 3D, with a soft glare; children with `data-depth` float above it.

```vue
<template>
  <Tilt :max="10" glare as="article" class="gk-card">
    <img data-depth="40" :src="bike.photo" :alt="bike.name" />
    <h3 data-depth="20">{{ bike.name }}</h3>
  </Tilt>
</template>
```

- `max` (12°), `scale` (1.03), `perspective` (900), `glare` (true), `parallax` (0.25), `follow` (0.35 s), `spring` (1 s).
- Mouse and trackpad only; with reduced motion it stays still.

### Spotlight

A soft light follows the pointer across a group of cards and lights up their edges.

```vue
<template>
  <Spotlight class="plans" :size="300">
    <div v-for="plan in plans" :key="plan.id" class="gk-card">
      <h3>{{ plan.name }}</h3>
      <p>{{ plan.price }} ฿ / day</p>
    </div>
  </Spotlight>
</template>
```

- `size` (240 px), `follow` (0.2 s), `border` (true), `fill` (true), `focus` (true: a focused card pulls the light onto itself).
- `items` — a selector (or elements) for the cards; by default the children.

### Marquee

An endless sideways strip of logos or items; hover or focus slows it to a stop.

```vue
<script setup>
import { ref } from 'vue';
const pause = ref(null);
const strip = ref(null);      // strip.value.pause(), .play(), .toggle(), .paused, .refresh(), .el
</script>

<template>
  <Marquee ref="strip" aria-label="Shops that ride with us" :speed="50" :gap="48" :button="pause">
    <img v-for="p in partners" :key="p.id" :src="p.logo" :alt="p.name" height="28" />
  </Marquee>
  <button ref="pause" class="gk-btn gk-btn--sm">⏸</button>
</template>
```

- Each child becomes one item (`<li>` in a `<ul>`; `list-as` to change). New items are measured again.
- `speed` (50 px/s), `direction`, `gap`, `fade` change in place; `pause-on-hover` (true), `paused`.
- `button` — a pause / play button (element, template ref or selector); `words` — its labels.
- Template ref → `{ play(), pause(), toggle(), paused, refresh(), el }`.


### CardExpand

Tap a card and it grows into its detail panel; parts marked with the same `data-expand="…"` in the card and the
panel (photo, name, price) fly across, and closing shrinks it back into the card. The panel is a dialog at the end of
`<body>`: focus moves in, Esc / the dimmed page / any `[data-close]` closes it, and focus returns to the card.

```vue
<script setup>
import { ref } from 'vue';
const openId = ref(null);     // the open card's data-value, or null
</script>

<template>
  <CardExpand v-model="openId" class="gk-grid" panel-label="Bike details">
    <button v-for="b in bikes" :key="b.id" :data-value="b.id" class="gk-card">
      <img data-expand="photo" :src="b.photo" alt="" />
      <b data-expand="name">{{ b.name }}</b>
    </button>

    <template #panel="{ value }">
      <img data-expand="photo" :src="byId[value].photo" alt="" style="width: 100%; aspect-ratio: 16 / 9; object-fit: cover" />
      <h3 data-expand="name">{{ byId[value].name }}</h3>
      <p>{{ byId[value].about }}</p>
      <button data-close aria-label="Close">✕</button>
    </template>
  </CardExpand>
</template>
```

- Cards are the children with `data-value` (or `items`, a selector inside). `v-model` is the open card's
  `data-value` as a string, or `null`; setting it from outside opens or closes it. `@change` too.
- `#panel="{ value }"` — the panel's content. `panel-class`, `panel-label` (the dialog's name). The panel is a
  centred sheet (full screen on phones); size it with `--gk-expand-w` / `--gk-expand-h`.
- `duration` (0.6 s), `ease` (`'expo.out'`), `shared` (true), `backdrop` (true), `lock` (true), `content`.
- `@open`, `@close`, `@opened`, `@closed` get the card's value. Template ref → `{ open(value), close(), isOpen, el, panel }`.
- Give photos a size before they load, so the panel can be measured.

### Ripple

A soft ring of colour spreads from where you pressed and fades as you let go. On the element itself, or on every
`items` match inside it (rows added later too).

```vue
<Ripple as="button" class="gk-btn gk-btn--primary" @click="book">Book now</Ripple>

<Ripple as="ul" class="gk-list" items="li" color="var(--gk-accent)">
  <li v-for="r in rows" :key="r.id">{{ r.name }}</li>
</Ripple>
```

- `items`, `color` (the text colour), `opacity` (0.22), `duration` (0.55 s), `center` (false), `keys` (true: Enter /
  Space ripple from the middle). Disabled elements do not ripple.

### StackCards

As you scroll, each card settles on top of the one before it; the covered cards shrink back and dim.

```vue
<StackCards class="steps" :top="72">
  <article v-for="s in steps" :key="s.id" class="gk-card">{{ s.title }}</article>
</StackCards>
```

- `top` (24 px: where the first card stops; add your header's height), `peek` (12 px), `shrink` (0.04), `dim` (0.25),
  `items`. Cards added or removed are picked up. No ancestor may have `overflow: hidden` (the cards are sticky).

### PullRefresh

At the top of its scrolling box, drag the list down and let go past the line: a badge spins until the promise your
`@refresh` handler returns settles, then ticks and slides away.

```vue
<script setup>
import { ref } from 'vue';
const pull = ref();
const reload = () => fetch('/api/bookings').then((r) => r.json()).then((b) => (bookings.value = b));
</script>

<template>
  <PullRefresh ref="pull" as="ul" class="bookings" @refresh="reload">
    <li v-for="b in bookings" :key="b.id">{{ b.name }}</li>
  </PullRefresh>
  <button @click="pull.refresh()">Refresh</button>
</template>
```

- `distance` (80 px), `max` (130 px), `rest` (64 px), `mouse` (false: touch only), `words` (`{ pull, release, busy, done }`).
- Template ref → `{ refresh(), busy, el }`. Colour `--gk-pull-c`.

## Interactive effects

### Indicator

A box with a stretchy pill (or an underline) that slides to the active item when `active` changes.

```vue
<script setup>
import { ref } from 'vue';
const page = ref('bikes');
</script>

<template>
  <Indicator as="nav" :active="page" :radius="99" class="gk-menu" style="display: flex; gap: 4px">
    <button v-for="p in ['today', 'bikes', 'returns']" :key="p" type="button"
      :aria-current="page === p ? 'page' : undefined" @click="page = p">{{ p }}</button>
  </Indicator>
</template>
```

- The active item is the child with `aria-current`, `aria-selected="true"`, `aria-pressed="true"` or `.gk-is-active` (`selector` to change).
- `radius` (13; 99 = round ends), `line` (an underline), `lead` / `trail` / `cross` (seconds per edge).
- `pill-class` / `pill-style` style the pill (with `pill-class` the accent background is left off).

### useIndicator

The same pill on a menu you draw yourself: put the returned template ref on a `<span>` inside it.

```vue
<script setup>
import { ref } from 'vue';
import { useIndicator } from '@gecko-ui-kit/vue';
const view = ref('week');
const pill = useIndicator(view, { radius: 99 });
</script>

<template>
  <nav class="gk-menu">
    <span ref="pill" class="gk-menu__pill" />
    <button v-for="v in ['day', 'week', 'month']" :key="v" :aria-pressed="String(view === v)" @click="view = v">{{ v }}</button>
  </nav>
</template>
```

- `useIndicator(active, options)` — `active` is a ref or getter; options as for `Indicator` (an object, ref or getter).

### PageSwap

A page transition: when `swap-key` changes, the old page steps back and fades, then the new one slides in.

```vue
<template>
  <PageSwap :swap-key="route.path" :dir="forward ? 1 : -1" @swap="(view) => rise(view.querySelectorAll('.gk-card'))">
    <RouterView />
  </PageSwap>
</template>
```

- `dir` — 1 forward (new page from the right), -1 back.
- `leave` — blocks that fade and drop on the way out (`.gk-card, .gk-kpi, .lane, [data-swap]`); `head` — header parts that lift away.
- `timing` — `{ out, in, shift, enter }` for this swap only. `@swap(view)` runs once the new page is in.

### useFeedback · useFlash · useTick

Small reactions: pop a pressed button, shake a form, bounce a total that changed, tint a number up or down.

```vue
<script setup>
import { ref, computed } from 'vue';
import { useFeedback, useFlash, useTick } from '@gecko-ui-kit/vue';
const days = ref(2);
const total = computed(() => days.value * 320);
const { ref: form, shake, pop } = useFeedback();
const totalEl = useFlash(total);
const daysEl = useTick(days);
</script>

<template>
  <form ref="form" @submit.prevent="days > 14 && shake()">
    <button type="button" @click="(e) => { pop(e); days++ }">+1 day</button>
    <b ref="daysEl">{{ days }}</b> days · <b ref="totalEl">฿{{ total }}</b>
  </form>
</template>
```

- `useFeedback()` → `{ ref, pop, shake, wiggle, flash, tick(up) }`; each runs on `ref`, or on what you pass (an element, a template ref or an event).
- `useFlash(value)` / `useTick(value)` — a ref or getter; they return the template ref to put on the element.

### ConfettiButton · useConfetti · confetti

A burst of paper confetti from a button (or from any element or point).

```vue
<script setup>
import { useConfetti } from '@gecko-ui-kit/vue';
const fire = useConfetti({ count: 150 });
</script>

<template>
  <ConfettiButton variant="primary" icon="sparkle" :count="150" @click="pay">Pay ฿640</ConfettiButton>
  <Button @click="(e) => fire(e)">Celebrate</Button>
</template>
```

- `ConfettiButton` is a `Button` (same props); call `event.preventDefault()` in `@click` to skip the burst; `@done` when it has landed.
- Options: `count`, `spread`, `angle`, `velocity`, `colors`, `shapes`, `gravity`, `duration`, `z-index`, `reduced`.
- `useConfetti(options)` → `fire(origin?, options?)`; bursts still flying stop on unmount. `confetti(origin, options)` is the plain function.

### Sortable

A list you reorder by dragging (mouse at once, touch after a long press); the card lifts, the others slide aside, it lands with a squash.

```vue
<script setup>
import { ref } from 'vue';
const lanes = ref({ todo: [{ id: 't1', title: 'Check brakes' }], done: [] });
</script>

<template>
  <Sortable v-for="(tasks, lane) in lanes" :key="lane" v-model="lanes[lane]" group="board" :get-key="(t) => t.id" class="lane">
    <h4>{{ lane }}</h4>
    <template #item="{ item }"><TaskCard :task="item" /></template>
  </Sortable>
</template>
```

- `v-model` is the list (or `default-value` to let it keep its own order); `@reorder(next, { item, from, to, fromList, toList })`.
- `#item="{ item, index }"` draws one item; the default slot is drawn before the items, inside the drop zone (a lane title).
- `group` — lists with the same group pass items to each other; `@item-click(item)` — a press without moving.
- `get-key`, `as` / `item-as` / `item-class`, `lift`, `squash` (true), `rotate` (3), `handle` (a grip selector).

### ThemeToggle · useTheme

A round moon / sun button that switches light ↔ dark with a circular reveal from the button, and saves the choice.

```vue
<script setup>
import { useTheme } from '@gecko-ui-kit/vue';
const [theme, setTheme] = useTheme();
</script>

<template>
  <ThemeToggle @change="(t) => saveSetting('theme', t)" />
  <Button @click="(e) => setTheme('dark', e)">Night mode</Button>
  <span>{{ theme }}</span>
</template>
```

- `storage-key` (`gecko:theme`; `''` = don't save), `duration` (450 ms), `easing`, `label`, `size`.
- `useTheme(options)` → `[theme, setTheme(next | (current) => next, fromElementOrEvent?)]`; `theme` is `'light'` on the server and the real theme once mounted.

### SendButton

The plane winds back and flies off, then "Sent" rolls in with a tick.

```vue
<template>
  <SendButton variant="primary" @click="sendInvoice">Send invoice</SendButton>
  <SendButton :sent="status === 'sent'" type="submit" />
</template>
```

- A click plays it and it comes back after `back` seconds (2.4; 0 = stays). With `sent` it follows the prop instead.
- `done` (Sent), `path` (`up` · `straight` · `loop`), `trail`, `duration`, `icon`; `@done(button)`.

### DeleteButton

The bin opens and eats its own label letter by letter, chews, and "Deleted" rises in.

```vue
<template>
  <DeleteButton variant="danger" :back="0" @done="removeBooking(id)">Delete</DeleteButton>
</template>
```

- The slot is the label (text). `deleted` follows a prop instead of the click; `done`, `order` (`first` · `last`), `chew`, `back`.
- `@done(button)` when "Deleted" is in: remove the row there.

### DownloadButton

The button's own outline is the progress bar; it glows and ticks when done, shakes red when it fails.

```vue
<template>
  <DownloadButton variant="primary" :progress="progress" :state="failed ? 'failed' : progress === 1 ? 'done' : undefined"
    @click="downloadReport">Download report</DownloadButton>
</template>
```

- `progress` 0–1 (null = size unknown: a segment chases round); `state` `idle` · `loading` · `done` · `failed`.
- `label(progress)`, `wait` (Preparing…), `done`, `fail`, `back`, `width`.

### HoldButton

Press and hold to confirm: colour floods the button and only a full hold runs the action.

```vue
<template>
  <HoldButton tone="bad" hint="Hold to delete" done="Deleted" @confirm="deleteBike(bike.id)">Delete bike</HoldButton>
  <HoldButton look="ring" tone="accent" icon="trash">Remove</HoldButton>
</template>
```

- `look` (`fill` · `ring`: a circle round a round icon button), `tone` (`bad` · `accent` · `good` · `warn`), `duration` (1.2 s).
- `hint`, `done`, `back`, `haptic`, `icon`; `confirmed` confirms or resets it from a prop.
- `@confirm(button, handle)`; `@cancel(button, handle, progress)` when let go too early.

### ExpandSearch

A round magnifier that stretches into a search field, types its hint in and draws a ×.

```vue
<template>
  <ExpandSearch v-model="query" placeholder="Search bikes…" :width="280" shortcut="/" @search="findBikes" />
</template>
```

- `v-model` (or `default-value`) is the text, `@change(text)` on every change; `@search(text)` on Enter.
- `v-model:open` (or `default-open`), `@open`, `@close`. Escape clears, then closes.
- `width`, `typing`, `auto-close`, `look` (`outline` · `quiet`), `size` (`md` · `sm`), `name`, `label`, `close-label`.

### LiquidTabs

A phone tab bar where a liquid bubble moves to the active tab.

```vue
<template>
  <LiquidTabs v-model="tab" label="Main" :items="[
    { label: 'Home', icon: 'home' }, { label: 'Bikes', icon: 'box' },
    { label: 'Trips', icon: 'calendar' }, { label: 'Me', icon: 'user' },
  ]" />
</template>
```

- `v-model` is the active index (or `default-value`); `@change(index, tabElement)`.
- `mode` (`dip` · `glide`), `splash`, `labels` (false: icons only), `goo`.
- Items with `href` are links; `:link-as="NuxtLink"` renders them with your router (it gets `to`). `#label="{ item, index }"` draws a label.

### Burger

Three lines that turn into an ✕ and back, for the button that opens a phone menu.

```vue
<template>
  <Burger v-model:open="menuOpen" controls="main-menu" />
  <nav id="main-menu" :hidden="!menuOpen">…</nav>
</template>
```

- `v-model:open` (or `default-open`); a click or Escape asks for the other state (`@toggle(open, button)`).
- `words` (`{ open, close }` labels), `duration` (0.45), `escape` (true), `size`, `icon-class`.

## Overlays

Things that pop up over the page. The vanilla `@gecko-ui-kit/overlays` code still opens, places, animates and
stacks them; your slot content is teleported inside. Open state is `v-model:open`: when an overlay closes itself
(✕, scrim, Esc), `open` turns false first and then its event (`@close`, `@end`…) runs. Esc closes the newest one
(installed once, the first time one opens). Nothing is drawn on the server; they wake up in the browser.

### Modal

A dialog in the middle of the screen that zooms out of the button that opened it (a bottom sheet on phones).

```vue
<script setup>
const open = ref(false);
const editBtn = ref(null);
</script>

<template>
  <Button ref="editBtn" icon="edit" @click="open = true">Edit bike</Button>
  <Modal v-model:open="open" :anchor="editBtn" title="Edit bike" sub="Honda Click · กข 1234">
    <BikeForm :bike="bike" />
    <template #footer>
      <Button @click="open = false">Cancel</Button>
      <Button variant="primary" @click="save">Save</Button>
    </template>
  </Modal>
</template>
```

- `v-model:open`, `@close` — closing from inside (✕, scrim, Esc) sets `open` to false, then calls `@close`.
- `title`, `sub` — text props, or `#title` / `#sub` slots for richer content; they may change while it is open.
- `size` — `''`, `'sm'` or `'lg'`. `anchor` — element, template ref or component it zooms out of.
- `words` — `{ close }`, the ✕ button's label for screen readers (default `'Close'`), e.g. `:words="{ close: 'ปิด' }"`.
- Slots: default (the body), `#footer` (buttons at the bottom), `#title`, `#sub`.

### Reader

A long document to read in place (privacy policy, terms, a shop's rules): 800px wide, the head and the footer stay put
while the text scrolls between them with room under its last line; a sheet up to 92% of the screen on phones.

```vue
<a href="/privacy" ref="link" @click.prevent="open = true">Privacy policy</a>
<Reader v-model:open="open" :anchor="link" title="Privacy policy" sub="Updated 1 December 2026" progress>
  <div class="gk-prose"><!-- import '@gecko-ui-kit/tokens/prose.css' -->
    <ol><li><a href="#rights">Your rights</a></li></ol>
    <h3 id="rights">Your rights</h3><p>…</p>
  </div>
  <template #footer><a href="/privacy">Open as a full page</a><Button @click="open = false">Close</Button></template>
</Reader>
```

- `v-model:open`, `@close`, `title`, `sub` (props or slots), `anchor`, `words` — as in Modal.
- `#footer` — optional; a link first and a button last fall on either side. `progress` — a bar under the head that fills as you read.
- Links to `#id` inside scroll the text, not the page, and leave the address alone. It opens with focus on its title.

### Drawer

A panel that slides in from the side (a bottom sheet on phones); its content drifts up as it lands.

```vue
<Drawer v-model:open="riderOpen" :title="rider.name" :sub="'Rider since ' + rider.since" side="right">
  <template #head><span class="gk-av gk-av--teal">{{ rider.initials }}</span></template>
  <RiderBookings :id="rider.id" />
  <template #footer><Button variant="primary">Message</Button></template>
</Drawer>
```

- `v-model:open`, `@close`, `title`, `sub`, `words` — as in Modal.
- `head` — something before the title (text prop, or the `#head` slot for an avatar). `side` — `'right'` (default) or `'left'`.
- Opening a drawer closes any other drawer (its `open` turns false and its `@close` runs).
- Slots: default (the body), `#head`, `#title`, `#sub`, `#footer`.

### confirm / useConfirm

An “are you sure?” dialog you `await`: `true` for OK, `false` for Cancel, ✕, scrim or Esc.

```vue
<script setup>
import { useConfirm, toast } from '@gecko-ui-kit/vue';
const confirm = useConfirm();

async function cancelBooking(b) {
  if (!(await confirm({ title: `Cancel booking #${b.id}?`, body: 'The rider gets a full refund.', ok: 'Cancel booking', danger: true }))) return;
  await api.cancel(b.id);
  toast('Booking cancelled', { tone: 'good' });
}
</script>
```

- `title`, `body`, `ok`, `cancel` — plain text (safe for your data). `danger` — red OK button. `anchor` — zooms out of it.
- `confirm()` works anywhere in the browser; `useConfirm()` (call it in `setup`) also closes a dialog that is still
  open when the component unmounts.

### Popover

A small panel that pops out of its trigger (the default slot: one element), with its origin pointing back at it.

```vue
<Popover align="end" label="Share" class-name="pop--wide">
  <Button icon="send">Share</Button>
  <template #content="{ close }">
    <ShareBooking :id="booking.id" @copied="close" />
  </template>
</Popover>
```

- `#content` slot (gets `{ close }`), or a `content` text prop.
- Clicking the trigger toggles it; a click outside, Esc or a resize closes it.
- `v-model:open` to control it, or `default-open`. `@open-change(open)` after every change.
- `align` — `'start' | 'center' | 'end'`. `class-name` (a class on the panel, e.g. `pop--wide`), `label`.
- Template ref → `{ open(), close(), isOpen, el }`.

### Menu

A popover with a ready-made list of actions that slide in; ↑ ↓ move between them.

```vue
<Menu align="end" :items="[
  { section: 'Booking' },
  { icon: 'edit', label: 'Edit', kbd: 'E', run: () => edit(b) },
  { icon: 'copy', label: 'Duplicate', run: () => duplicate(b) },
  '-',
  { icon: 'trash', label: 'Cancel booking', danger: true, run: () => cancelBooking(b) },
]">
  <IconButton icon="more" label="More" />
</Menu>
```

- `items` — `{ label, icon, kbd, danger, run(trigger) }`, `{ section: 'Heading' }`, or `'-'` for a line. Labels are plain text.
- `@select(item, index)` — after any action (after its `run`). `align`, `class-name`, `label`.
- `v-model:open` (optional): opens / closes it; turns true / false when it opens or closes (a click, a pick, Esc).
- Template ref → `{ open(), close(), isOpen, el }` (`el`: the open panel, or `null`).

### ContextMenu

The menu you get with a right-click, a long-press on touch screens or Shift+F10. It grows from the pointer and has submenus and ticks.

```vue
<script setup>
const rowMenu = (event, row) => [
  { section: `Booking #${row.dataset.id}` },
  { icon: 'edit', label: 'Edit', kbd: 'E', run: () => edit(row.dataset.id) },
  { label: 'Move to', items: bikes.value.map((bike) => ({ label: bike.name, run: () => move(row.dataset.id, bike.id) })) },
  { label: 'Paid', checked: isPaid(row.dataset.id), run: (_el, item) => setPaid(row.dataset.id, item.checked) },
  '-',
  { icon: 'trash', label: 'Cancel', danger: true, run: () => cancelBooking(row.dataset.id) },
];
</script>

<template>
  <table>
    <ContextMenu as="tbody" selector="tr[data-id]" :items="rowMenu">
      <tr v-for="b in bookings" :key="b.id" :data-id="b.id">…</tr>
    </ContextMenu>
  </table>
</template>
```

- `items` — a list, or `(event, el) => list` on every open (return `[]` to get the browser's own menu).
  Rows: `{ label, icon, kbd, hint, disabled, danger, checked, items, run(el, item) }`, `{ section }`, `'-'`.
- `checked` rows flip on a copy (never your data): `run` / `@select` get the new value in `item.checked`.
- `selector`, `long-press` (ms, 0 = off), `native-on-shift`, `icons`, `shortcuts`, `words: { label }`,
  `@select(item, el)`, `@open(el)`, `@close(el)`.
- `v-model:open` (optional): turns true / false as the menu opens and closes (before `@open` / `@close`); `false` closes it,
  `true` opens it at the top of the element.
- `as` — the wrapper element (default `div`). Template ref → `{ open(x, y, el?), close(), isOpen, menu, el }`.

### Tooltip

A small label that fades in under (or beside) an element on hover or keyboard focus. Hidden on phones.

```vue
<Tooltip text="Edit booking"><IconButton icon="edit" label="Edit booking" /></Tooltip>
<Tooltip side="right">
  <template #text>Somchai K.<br />Mechanic</template>
  <span class="gk-av gk-av--teal" tabindex="0">SK</span>
</Tooltip>
```

- `text` — a string (a `\n` makes a second line), or the `#text` slot. `side` — `'below'` (default) or `'right'`.
- `disabled` — turn it off for now. Inside an element with `data-tips-right` it opens to the right.
- The default slot is the element it explains (one element).

### toast

A short message that pops up at the bottom and goes away by itself. A plain function: call it from anywhere in the browser.

```js
import { toast } from '@gecko-ui-kit/vue';

toast('Booking saved', { tone: 'good' });
toast('Bike moved to the workshop', { icon: 'tool', undo: () => moveBack(bike) });
const close = toast('Uploading photos…', { duration: 60000 });   // close() when done
```

- `tone` — `''`, `'good'`, `'warn'` or `'bad'`. `icon` — an icon name. `duration` — ms (default 4200).
- `undo` — adds an Undo button; `undoLabel`, `undoneText`. The text is shown as plain text (safe for your data).

### CookieBanner

Asks once which cookies a visitor allows, remembers the answer and stays away until you raise `version`.

```vue
<script setup>
const cookies = ref(null);
</script>

<template>
  <CookieBanner ref="cookies" policy="/privacy" position="end"
    @change="(choices) => { if (choices.analytics) loadAnalytics(); }" />
  <footer><button @click="cookies.open({ settings: true })">Cookie settings</button></footer>
</template>
```

- `categories` — `{ id, label, text, required }[]` (default: necessary, analytics, marketing). Optional ones start off.
- `storage-key` (default `'gecko:consent'`, `''` = never saved), `version`, `show` (`'auto'` or `false`),
  `position` (`'bottom' | 'start' | 'end'`), `mount`, `policy`, `words`.
- `@change(choices, { action, at })`. Template ref → `{ choices, allowed(id), open({ settings }), close(), reset(), visible, el }`.
- It draws nothing where you place it.

### LoadingBar / useLoadingBar

The thin line along the top of the page while something loads. Quick loads never show it.

```vue
<script setup>
import { useLoadingBar } from '@gecko-ui-kit/vue';
const saving = ref(false);

// or by hand
const bar = useLoadingBar({ color: 'var(--gk-good)' });
async function save() { bar.start(); try { await api.save(booking); bar.done(); } catch { bar.fail(); } }
</script>

<template>
  <LoadingBar :active="saving" />
</template>
```

- `<LoadingBar :active>` starts when `active` turns true and finishes when it turns false. Template ref → the same handle as below.
- `useLoadingBar(options)` (in `setup`) → `{ start(), done(all?), fail(), set(0..1), inc(n), value, loads, active, el }`,
  the same object for the component's life; removed on unmount. `options` may be an object, a ref or a getter.
- Options: `mount` (element, template ref or selector; default the window), `height`, `color`, `trickle`, `delay`, `label`, `words`.

### CommandPalette

The ⌘K search window: type, move with the arrow keys, Enter picks, Esc closes.

```vue
<script setup>
const router = useRouter();
const search = (q) => [
  { label: 'Bikes', items: bikes.value.filter((b) => b.name.toLowerCase().includes(q)).map((b) => ({ title: b.name, sub: b.plate, icon: 'bike', run: () => router.push(`/bikes/${b.id}`) })) },
  { label: 'Riders', items: riders.value.filter((r) => r.name.toLowerCase().includes(q)).map((r) => ({ title: r.name, sub: r.phone, icon: 'user', run: () => openRider(r) })) },
];
</script>

<template>
  <CommandPalette v-model:open="searching" placeholder="Search bikes and riders…" :search="search" />
</template>
```

- `search(q)` → groups `{ label, items: [{ title, sub, icon, run }] }`; `q` is trimmed and lowercased. Titles are plain text.
- `v-model:open`, `@close`, `@select(item)` (after its `run`), `placeholder`, `empty-title`, `empty-body`.

### Tour

A walk-through: the page dims except a spotlight around each stop, and a bubble explains it. ← → move, Esc ends.

```vue
<script setup>
const touring = ref(false);
const searchBtn = ref(null);
const steps = [
  { title: 'Welcome to MotoRent', text: 'A one-minute look around.' },
  { target: searchBtn, title: 'Find a bike', text: 'Search by name or plate number.' },
  { target: '#calendar', title: 'Bookings', slot: 'drag' },
];
</script>

<template>
  <button ref="searchBtn" class="gk-btn">Search</button>
  <Tour v-model:open="touring" :steps="steps" @end="(finished) => finished && markTourSeen()">
    <template #drag><p>Drag a booking to <b>move</b> it to another bike.</p></template>
  </Tour>
</template>
```

- `steps` — `{ target, title, text, slot, placement, padding, radius }`. `target`: a template ref, element, component or
  selector (missing → skipped; none → bubble in the middle). `slot`: the name of a Tour slot shown instead of `text`
  (it gets `{ step, index }`).
- `v-model:open` (setting it to false ends it quietly, without `@end`), `start`, `@step(index, step)`, `@end(finished)`.
- `placement`, `padding`, `radius`, `backdrop`, `scroll`, `words`. Template ref → `{ start(i), next(), prev(), go(i), stop(), index, active }`.

### Lightbox

Full-screen photos that grow out of their thumbnail and shrink back into it. Swipe, zoom, drag down to close.

```vue
<script setup>
const thumbs = ref([]);
const shown = ref(false), photo = ref(0);
</script>

<template>
  <img v-for="(p, i) in bike.photos" :key="p.id" ref="thumbs" :src="p.thumb" :alt="p.alt" @click="photo = i; shown = true" />
  <Lightbox v-model:open="shown" v-model:index="photo"
    :items="bike.photos.map((p, i) => ({ src: p.big, alt: p.alt, caption: p.caption, from: thumbs[i] }))" />
</template>
```

- `items` — image addresses or `{ src, alt, caption, w, h, from }` (`from`: the thumbnail element, template ref or selector).
- `v-model:open`, `v-model:index` (changing it while open moves there), `@change(index)`, `@close(index)`, `zoom`, `max-zoom`, `words`.

### LightboxGallery

The no-state version: wrap links to big images and clicking one opens its whole group.

```vue
<LightboxGallery class="photos">
  <a v-for="p in bike.photos" :key="p.id" :href="p.big" data-lightbox="bike" :data-caption="p.caption">
    <img :src="p.thumb" :alt="p.alt" />
  </a>
</LightboxGallery>
```

- Elements with the same `data-lightbox` value form one gallery; image from `href`, `data-src` or the inner `<img>`.
- `selector`, `zoom`, `max-zoom`, `words`, `@change(index)`, `@close(index)`, `as` (the wrapper element, default `div`).

### HoverCard

A card that rises when the pointer rests on the default slot (or it gets focus).

```vue
<template>
  <HoverCard>
    <a href="/people/pim">Pim Wong</a>
    <template #card><HoverCardBody title="Pim Wong" sub="Design lead" :meta="[['Bookings', '128']]" /></template>
  </HoverCard>
</template>
```

- `#card` slot: what the card shows. `as` (`'span'`): the element around the default slot.
- `delay`, `hide-delay`, `align` (`'start'` `'center'` `'end'`), `width`, `touch`, `card-class`, `@open`, `@close`.
- `v-model:open` (optional): opens / closes the card; turns true / false as it opens and closes (before `@open` / `@close`).
- `HoverCardBody`: `title`, `sub`, `image`, `initials`, `tone`, `body`, `meta`, `cover`, plus a default slot.
- Template ref → `{ open(), close(), isOpen, el }`.

### ShareButton

A Share button (drawn on the server, same HTML as `shareBtn()`): on a phone the device's own share sheet, elsewhere a panel with
LINE, Facebook, X, email and "Copy link".

```vue
<template>
  <ShareButton :url="`https://rent.example/bikes/${bike.id}`" :title="bike.name" variant="primary" @share="(t) => track('share', t)" />
</template>
```

- `url`, `title`, `text`: text or `() => text` (default: this page). `label`, `icon-only`, `variant` (`''` `'primary'` `'ghost'`), `size`.
- `targets` (ids, or your own `{ id, label, href, icon }`), `native` (`'mobile'` `true` `false`), `align`, `reset`, `words`.
- `@share(target)`, `@open(panel)`, `@close`. Template ref → `{ open(), close(), isOpen, el }`.
- `v-model:open` (optional): the panel is open (turns true / false before `@open` / `@close`); `true` opens the panel, never the phone's own share sheet.

### FilterBar

Filter buttons with small panels (ticks, a price range, a place search, dates, on / off), removable chips and a result count; one bottom sheet on phones.

```vue
<template>
  <FilterBar v-model="filters" :filters="[{ id: 'type', type: 'options', label: 'Category', options: types },
                                          { id: 'price', type: 'range', label: 'Price', min: 0, max: 2000 }]"
             :count="(f) => api.count(f)" @apply="search" />
</template>
```

- `v-model`: `{ id: value }` (filters that are off are left out): options → an array, range → `[lo, hi]`, search → the value, dates → `{ start, end }`, toggle → `true`.
- `filters`: `{ id, type: 'options' | 'range' | 'search' | 'dates' | 'toggle', label, … }`. `inline` (4), `count(value)` → number or promise, `delay`, `chips`, `locale`, `words`.
- `@change(value)`, `@apply(value)`. Template ref → `{ value, count, set, clear(), open(id?), close(), refresh(), el }`.

### ReportButton

A quiet "Report listing" link (or `look="button"`) that opens the report dialog. `once`: after a sent report it becomes a disabled "Reported".

```vue
<template>
  <ReportButton :subject="`${bike.name} · ${bike.city}`" once :on-submit="(r) => api.report(bike.id, r)" />
</template>
```

- Every ReportDialog option below, plus `look`, `once` and `@result(result | null)`. `words.button` / `words.reported` for its own text.
- Template ref → `{ open(), reported, el }`.

### ReportDialog

A two-step report dialog: reason cards, then details (with a counter), screenshots and an email; busy while sending, then a drawn thank-you.

```vue
<template>
  <ReportDialog v-model:open="reporting" :subject="review.title" ask-email :on-submit="(r) => api.report(review.id, r)"
                @result="(r) => r && toast('Thanks, we will look at it')" />
</template>
```

- `v-model:open`: true opens it, false closes it. Sent or closed from inside: `open` turns false and `@result(result | null)` runs
  (`result = { reason, details, files?, email? }`); the thank-you stays until it closes itself (`auto-close`, ms).
- `on-submit(result)` may return a promise; reject with a string to show your own words.
- `reasons`, `subject`, `reason`, `details`, `require-details`, `min-length`, `max-length`, `allow-files`, `max-files`, `accept`, `max-size`, `ask-email`, `email`, `anchor`, `words`.

### SplitButton

One main action joined to a ▾ that opens a menu of related actions.

```vue
<template>
  <SplitButton label="Save" main-id="save" variant="primary"
    :items="[{ id: 'draft', label: 'Save as draft', icon: 'edit' }, '-', { id: 'delete', label: 'Delete', icon: 'trash', danger: true }]"
    @click="(a) => run(a.id)" @select="(item) => run(item.id)" />
</template>
```

- `items`: `{ id, label, icon?, danger?, kbd? }`, `'-'` (a line) or `{ label, section: true }` (a small heading).
- `label`, `main-id` (the id the main action reports, default `'main'`), `icon`, `variant` (`''` `'primary'` `'dark'` `'ghost'`), `size`, `align` (`'end'` `'start'`), `words: { more, group }`; `block` draws it again.
- `remember`: the main half takes the label of the last action picked; `v-model` is then its id (`null` = the main one).
- `@click(action, handle)` (the main half), `@select(item, handle)`, `@change(id, item, handle)`, `@open(menu, handle)`, `@close(handle)`.
- `v-model:open` (optional): the ▾ menu is open; turns true / false as it opens and closes (before `@open` / `@close`).
- Template ref → `{ value, isOpen, set(id), open(), close(), main, toggle, el }`.

### BgTask / useBgTask

A card in the corner for a job that keeps running while people go on working ("Exporting report…"): a bar (or a
sliding stripe when it cannot tell), the time left, Cancel, and a minimise button that shrinks it into a small pill.
It renders nothing where you place it: the card opens when the component mounts and is removed when it unmounts.

```vue
<script setup>
import { useBgTask } from '@gecko-ui-kit/vue';
const start = useBgTask();
function exportPdf() {
  start({ title: 'Exporting report…', action: 'Open file', onAction: openFile,
          run: async (task) => { for (let p = 1; p <= 40; p++) { await renderPage(p, task.signal); task.progress(p / 40, `${p} of 40 pages`); } } });
}
</script>

<template>
  <BgTask v-if="exporting" title="Exporting report…" :progress="done / total" :sub="`${done} of ${total} pages`"
          :status="failed ? 'error' : done === total ? 'done' : 'running'" error="The server is busy"
          action="Open file" v-model:minimized="small" @action="openFile" @close="exporting = false" />
</template>
```

- `progress` (0–1, or `null` for the stripe) and `sub` follow the props while it runs.
- `status`: `'running'`, `'done'` (a tick draws, the `action` button shows, it hides by itself after `auto-hide` ms) or `'error'` (red, `error` as the reason; Retry shows with `@retry` or `run`).
- `v-model:minimized`: the pill; it also turns true when the person minimises it or too many cards share a corner.
- `v-model:open` (optional, open by default): when it closes itself (✕, Cancel, the action, auto-hide) `open` turns false and `@close(task)` runs; `open = false` closes it; true again starts a new card.
- `run(task)` → a promise: it finishes or fails on its own (`task.signal` aborts on Cancel).
- Read when the card opens: `title`, `icon`, `place` (`'end'` `'start'`), `max-cards`, `short`, `eta`, `cancel`, `action`, `done-title`, `done-sub`, `auto-hide`, `words`.
- `@cancel`, `@action`, `@retry`, `@done`, `@fail(message)`, `@close`. Template ref → `{ status, value, minimized, signal, progress(n, sub), done(), fail(msg), minimize(), expand(), close(), el }`.
- `useBgTask()` (in `setup`) → `start(options)` → the task handle, with the same options as `bgTask()` from `@gecko-ui-kit/overlays`.
  Cards still open when the component unmounts are removed; for a job that must outlive the component, call `bgTask()` from `@gecko-ui-kit/overlays`.

## App shell

### AppShell

The whole frame around your pages: Sidebar, Topbar, the page in `<main class="gk-view">`, the phone tab bar, the ⌘K
palette, keyboard shortcuts and the opening animation. When the path changes, the new page slides in from the
direction of travel. It works with Nuxt and vue-router: give it the current path and a way to navigate.

```vue
<!-- layouts/default.vue (Nuxt) -->
<script setup>
import { AppShell } from '@gecko-ui-kit/vue';
import { NuxtLink } from '#components';

const route = useRoute();
const nav = [
  { label: 'Shop', items: [
    { id: 'today', label: 'Today', icon: 'today', href: '/' },
    { id: 'bikes', label: 'Bikes', icon: 'layers', subs: [['fleet', 'Fleet'], ['repairs', 'Repairs']] },   // /bikes/fleet, /bikes/repairs
    { id: 'bookings', label: 'Bookings', icon: 'rota', count: () => pending.value.length },
  ] },
  { label: 'People', items: [{ id: 'riders', label: 'Riders', icon: 'people' }] },
];
const me = { name: 'Pim Wong', role: 'Manager', menu: [{ icon: 'user', label: 'Profile', run: () => navigateTo('/profile') }] };
</script>

<template>
  <AppShell :brand="{ name: 'MotoRent', sub: 'Chiang Mai' }" :nav="nav" :end="[{ id: 'settings', label: 'Settings', icon: 'settings' }]" :user="me"
    :path="route.path" @navigate="(href) => navigateTo(href)" :link="NuxtLink" storage-key="motorent"
    :top="{ search: { placeholder: 'Search bikes…' }, bell: { count: unread, onClick: openInbox }, primary: { label: 'New booking', run: newBooking } }"
    :search="(q) => [{ label: 'Bikes', items: findBikes(q).map((b) => ({ title: b.name, sub: b.plate, icon: 'layers', run: () => navigateTo(`/bikes/${b.id}`) })) }]">
    <slot />
    <template #extra><TimerButton /></template>
  </AppShell>
</template>
```

- `nav` (groups of `{ id, label, icon, href, count, subs, blurb, tabs }`), `end` (items pinned to the bottom), `brand`, `user`.
  An item's address is `href`, else `/${id}` (`base` adds a prefix); a sub-page's is `/${id}/${subId}`.
- `path` — the current path (`useRoute().path`); `@navigate(href)` — called by every link, menu, the palette and keys
  (`navigateTo` / `router.push`); `link` — a link component such as `NuxtLink` or `RouterLink` (it gets `to`).
- `top` — `{ search: { placeholder, onOpen } | false, theme, bell: { count, onClick }, primary: { label, icon, run } }`. `crumbs-root`.
- `tabbar` (ids for the phone tab bar), `tabs`, `intro`, `shortcuts`, `keys: [{ key, label, run(shell) }]`, `search(q)`, `storage-key`, `rail-breakpoint`, `mobile`, `words`.
- Slots: default (the page), `#extra` (buttons in the topbar before the theme switch).
- `words` — every text the shell shows (English by default); pass only the ones you change. The keys are the same in
  the vanilla `createShell({ words })` and the React `<AppShell words>`: `sidebar`, `main`, `collapse`, `expand`,
  `collapseTip`, `expandTip`, `account`, `open`, `menu`, `breadcrumb`, `search`, `searchPlaceholder`, `searchKey`, `theme`,
  `themeTip`, `bell`, `primary`, `tabs`, `more`, `sections`, `shortcuts`, `replay`, `searchPages`, `goTo`, `toggleRail`,
  `thisList`, `close` (and `empty`, `emptyHint`, which only the vanilla shell draws). Sidebar, Topbar, PageHeader and
  MobileTabbar take the same `words`.
  ```vue
  <AppShell :nav="nav" :path="route.path" :words="{ search: 'ค้นหา', searchPlaceholder: 'ค้นหารถ…', more: 'เพิ่มเติม', bell: 'การแจ้งเตือน', close: 'ปิด' }" />
  ```

### useShell

Inside `<AppShell>` (in any page or component under it), the shell's state and actions; `null` outside.

```vue
<script setup>
import { useShell } from '@gecko-ui-kit/vue';
const shell = useShell();
</script>

<template>
  <p v-if="shell?.route.page === 'bikes'">Section: {{ shell.route.sub }}</p>
  <Button icon="search" @click="shell?.palette()">Find a bike</Button>
</template>
```

- A reactive object: `route` (`{ page, sub }`) and `path` follow the current path.
- `navigate(href)`, `palette()`, `shortcuts()`, `intro()`, `setRail(rail)`, `isRail()`.

### Faster pages in Nuxt

The vanilla shell's lazy pages, `load()`, prefetch and photo transitions (see the shell README) are built into Nuxt,
so `AppShell` leaves them to it:
- **Code on demand:** every `pages/…vue` is already its own file; `defineAsyncComponent` or the `Lazy` prefix for
  heavy parts.
- **Data first:** `useFetch` / `useAsyncData` in the page (they run on the server and pass the data along);
  `<NuxtLoadingIndicator />` for the thin bar, `error.vue` with a retry button.
- **Prefetch:** `<NuxtLink>` (pass it as `link`) fetches pages as their links come into view.
- **Photo grows into the next page:** `experimental: { viewTransition: true }` in `nuxt.config`, and the same
  `view-transition-name: bike-7` (one name per item) on both photos.

### shellBootScript

A small script for the page `<head>` that puts the saved theme and rail on `<html>` before the first paint, so
nothing jumps when the app wakes up.

```js
// app.vue (Nuxt)
import { shellBootScript } from '@gecko-ui-kit/vue';
useHead({ script: [{ innerHTML: shellBootScript({ storageKey: 'motorent' }), tagPriority: 'critical' }] });
```

- `storageKey` (same as on AppShell, default `'gecko'`), `railBreakpoint` (default 1280). Returns the script text.

### Sidebar

The main menu: a pill stretches to the current item, the open section unfolds its sub-pages, counts flash when
they change, and it collapses to a rail of icons with a flyout on hover. On phones it is a drawer.

```vue
<Sidebar :brand="{ name: 'Friday', sub: 'Projects', icon: 'logo' }" :nav="nav" :end="end" :user="me"
  :path="route.path" @navigate="(href) => router.push(href)" storage-key="friday" ref="sidebar" />
```

- Same `nav`, `end`, `path`, `base`, `home`, `@navigate`, `link`, `words` as AppShell; `brand`, `user`, `storage-key`, `rail-breakpoint`, `mobile`.
- Clicking the open item folds its sub-pages instead of navigating. The `[` key and the panel button switch the rail (inside AppShell).
- Template ref → `{ setRail(rail), isRail(), el }` (`sidebar.value.setRail(true)`).

### Topbar

The bar above the page: breadcrumbs from the route, a search button, your own buttons, a theme switch that
spreads from the button, a bell whose badge pops when the number goes up, and one main action.

```vue
<Topbar :nav="nav" :path="route.path" @navigate="(href) => router.push(href)" crumbs-root="Friday"
  :search="{ placeholder: 'Search projects…', onOpen: () => (searching = true) }"
  :bell="{ count: unread, onClick: (button) => openInbox(button) }"
  :primary="{ label: 'New project', icon: 'plus', run: () => (creating = true) }">
  <TimerButton />
</Topbar>
```

- `crumbs-root`, `search` (`false` hides it), `theme` (`false` hides it), `bell: { count, onClick(button) }`, `primary: { label, icon, tip, run(button) }`, `@search`.
- Default slot: buttons before the theme switch. The menu button (phones) opens the Sidebar drawer.

### PageHeader

The top of a page: an eyebrow, a big title whose letters roll up (again when it changes), a line of text,
buttons on the right, and tabs with an underline that stretches to the chosen tab.

```vue
<!-- pages/bikes/repairs.vue — inside AppShell the Bikes sub-pages become link tabs by themselves -->
<PageHeader eyebrow="Workshop" title="Repairs" sub="Bikes in the workshop this week." :counts="{ repairs: waiting.length }">
  <template #actions><Button variant="primary" icon="plus">Book a repair</Button></template>
</PageHeader>

<!-- your own tabs (buttons) -->
<PageHeader title="Project Apollo" :tabs="[['board', 'Board'], ['list', 'List'], ['files', 'Files', 4]]" v-model="view" />
```

- `title` (text), `eyebrow`, `sub` (text or `#eyebrow` / `#sub` slots), `#actions` slot.
- `tabs` — `[{ id, label, count, href }]` or `[id, label, count?, href?]`; with `href` they are links, without they are buttons
  (`v-model` = the chosen id, or `default-value`; `@tab-change(id)`). Inside AppShell, leave it out to get the current item's
  sub-pages; `:tabs="false"` hides them. `counts: { tabId: n }` adds badges.
- Letters are split by grapheme, so Thai vowels and tone marks stay on their letter. Template ref → `{ el }` (the `<header>`).

### MobileTabbar

On phones (760px and below) a tab bar at the bottom with your main sections; a soft highlight stretches to the
current one and “More” lists the rest. Hidden on wider screens.

```vue
<MobileTabbar :nav="nav" :end="end" :path="route.path" @navigate="(href) => router.push(href)" :tabbar="['today', 'bikes', 'bookings', 'riders']" />
```

- `tabbar` — ids that get a tab (default: the first four items). The rest go under “More” (`words.more`).

## Helpers

- `useMotion(fn, options)`: run any `@gecko-ui-kit/motion` helper on an element you render; returns a template ref.
  `options` may be a value, a ref or a getter (it runs again when they change). Stopped on unmount.
- `useModel(props)` + `modelProps()`: the v-model / default-value pattern the components use.
- `mounted(name, mountFn, spec)`, `enhancer(name, motionFn, spec)` and `wired(name, spec)` (a builder's HTML on the
  server, wired by its behaviour after mount): turn your own vanilla-style piece into a component the same way this
  package does (see `src/core.js`).
- `<Icon name="bike" />`: any icon from `@gecko-ui-kit/icons`.
- `GeckoUI` (plugin) and `components` (every component by name).

## Tests

`npm run check:vue` in the repo type-checks every component, draws each one on the server, hydrates it in a browser on
a desktop (light) and a phone (dark, reduced motion), clicks and types through it, unmounts it, mounts it again and
unmounts it again, and checks nothing is left behind. It runs on every push.
