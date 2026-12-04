# Changelog

## 0.24.0 — 2026-12-04
- `@tandem/components` 0.18.0: new `tree(el, { items, select, checkable, lines, icons, openOnClick, indent, value, checked, load, label, words, onSelect, onCheck, onToggle, onActivate })`.
  Nested items that open and close. A branch grows open while its rows drop in, the chevron turns with a
  small overshoot and the folder icon opens. With one pick, the highlight stretches from row to row (the
  sidebar motion). Many picks with Ctrl/⌘- and Shift-click. Checkboxes tick a whole branch and show “some”
  on the branches above it; a locked item keeps its state. `children: true` loads a branch with `load(item)`
  the first time it opens, with a spinner and “Try again” when it fails. `filter(text)` keeps the matches and
  the branches that lead to them, then puts back what was open. `add`, `remove` and `rename` animate the row;
  `reveal(id)` opens the way to an item. ARIA tree keyboard with type-to-jump.
- `@tandem/icons` 0.2.0: new `folder`, `folderOpen` and `file` icons. `@tandem/components` asks for `^0.2.0`.
- Playground: Data display › Tree view (files with search, new and delete; permissions with checkboxes in Thai or English; an org chart that loads as you open).

## 0.23.0 — 2026-12-04
- `@tandem/overlays` 0.3.0: new `lightbox(items, { start, zoom, maxZoom, words, onChange, onClose })` and
  `lightboxAll(root, { selector })`. Images full screen: the picture grows out of the thumbnail it came from
  (with the same crop and corners, then opening up to the whole image) and shrinks back into it on close; the
  thumbnail stays empty while its image is open. Swipe or ← → between images, double-tap / double-click,
  pinch or Ctrl/⌘ + wheel to zoom, drag to look around, drag down or Esc to close, tap to hide the buttons.
  A modal dialog that keeps focus inside, joins the overlay stack and loads the next images ahead.
  `lightboxAll` turns links with the same `data-lightbox` into one gallery.
- `@tandem/shell` 0.1.2: now asks for `@tandem/overlays ^0.3.0`, and its keyboard shortcuts no longer throw
  when a key event comes from the page itself rather than an element.
- Playground: Overlays › Lightbox (a photo grid with corner, caption and zoom options, and opening from a carousel in Thai or English).

## 0.22.0 — 2026-12-04
- `@tandem/components` 0.17.0: new `carousel(el, { slides, perView, gap, peek, focus, rewind, autoplay, arrows, dots, start, label, words, onChange })`.
  Slides you swipe, drag or step through. A flick carries on to the next slide; past the ends the track gives
  like a rubber band, and an arrow pressed at an end gives a small nudge. The current dot stretches into a
  pill; with autoplay it fills like a progress bar, pausing on hover, focus, drag and hidden tabs (with a pause
  button, and off under reduced motion). One or several slides in view, by the carousel's own width; `peek`
  shows part of the next one; `focus` shrinks the slides beside the current one. Slides out of view are
  `inert`; ← → Home End move; vertical swipes still scroll the page; a drag never clicks a link inside.
- Packages that use `@tandem/components` now ask for `^0.17.0`.
- Playground: Data display › Carousel (options, and a bike photo gallery with thumbnails, in Thai or English).

## 0.21.0 — 2026-12-04
- `@tandem/components` 0.16.0: new `rating(el, { value, max, half, readOnly, clearable, icon, size, labels, showValue, name, disabled, words, onChange })`.
  Stars (or hearts, or any icon) to pick a score or to show one. Moving over them fills a preview; picking
  pops the filled stars one after another and throws a few sparks from the last one. Drag along them on a
  phone. Half steps, click the same score to clear, a word beside the stars (`labels`), the number, and a
  hidden input via `name`. Read-only shows any number with a partial fill (4.3). Keyboard as a slider:
  arrows, 1–5, Home, End, Delete.
- Packages that use `@tandem/components` now ask for `^0.16.0`.
- Playground: Forms › Rating (options, and a rental review that updates an average and its bars, in Thai or English).

## 0.20.0 — 2026-12-04
- `@tandem/components` 0.15.0: new `accordion(el, { items, multiple, collapsible, look, marker, level, onToggle })`.
  Headings that open to show more. The panel grows to its height while its content drops in; the chevron turns
  with a small overshoot, or a plus folds into a minus. One at a time (default) or many; `collapsible: false`
  keeps one open. When one closes above the one you open, the heading you clicked stays where it was on screen.
  `filter(text, { open })` hides items that don't match, marks the words and returns the count (for FAQ search).
  Without `items` it upgrades the `<details>` already in the page. Closed panels use `hidden="until-found"`, so
  find-in-page opens them. Real headings and buttons; ↑ ↓ Home End move between headings.
- Packages that use `@tandem/components` now ask for `^0.15.0`.
- Playground: Data display › Accordion (options, a FAQ with search in Thai or English, and upgrading `<details>`).

## 0.19.0 — 2026-12-04
- `@tandem/components` 0.14.0: new `notifications(el, { items, group, filter, header, tabs, markAll, dismissible, height, plain, locale, when, words, onOpen, onAction, onDismiss, onChange })`.
  A notification feed, newest first, grouped into Today, Yesterday and Earlier with sticky headings. Unread rows
  carry a dot and a light tint; opening one, or "Mark all as read", lets the dots go one after another. All /
  Unread tabs with a live count. A new notification slides in at the top; if the reader has scrolled down, the
  list stays still and a "2 new" pill waits at the top. Rows can carry buttons (Accept / Decline): the button
  spins while `onAction` works, then the buttons turn into a short result ("Accepted"); a failure shakes it.
  Rows can be dismissed (✕ or Delete). Times follow the `locale` and stay fresh. ↑ ↓ Home End move between rows.
- Packages that use `@tandem/components` now ask for `^0.14.0`.
- Playground: Data display › Notification feed (a list with its options, and a bell in a top bar that opens the
  feed in a popover, in Thai or English).

## 0.18.0 — 2026-12-04
- `@tandem/components` 0.13.0: new `stepper(el, { value, min, max, step, unit, prefix, format, locale, size, name, disabled, words, onChange })`.
  A number with − and +. Its digits roll like an odometer, up when it goes up and down when it goes down, and only
  the digits that change; a new digit drops in (9 → 10) and a lost one drops away. Holding a button repeats,
  faster and faster. At a limit the number gives a small elastic nudge and a status line says why. Click the
  number (or type a digit on it) to type a value. `unit` can follow the number (`(n) => n === 1 ? 'day' : 'days'`),
  `step: 0.5` shows a decimal, `name` adds a hidden input. Keyboard: arrows, Page Up/Down, Home/End, Enter.
- Packages that use `@tandem/components` now ask for `^0.13.0`.
- Playground: Forms › Number stepper (sizes, steps, ranges and labels, and a booking summary in Thai or English).

## 0.17.0 — 2026-12-04
- `@tandem/components` 0.12.0: new `timePicker(el, { look, value, step, min, max, disabled, hour12, words, onChange })` and `formatTime()`.
  Two looks. `wheel`: hour and minute columns (and AM/PM) you scroll, drag or flick like a phone's clock; the
  numbers curve away round a drum, taken or out-of-hours times are dimmed and skipped, and it always settles on
  the nearest allowed time. `slots`: a grid of times grouped into morning, afternoon and evening; the highlight
  slides to the new time (stretching across when it stays on the same row) and taken times are crossed out.
  Values are always `'HH:MM'` (24-hour); `hour12` only changes what is shown. `setDisabled()` updates taken
  times, e.g. when another day is picked. Wheel columns are spinbuttons; slots move with the arrow keys.
- Packages that use `@tandem/components` now ask for `^0.12.0`.
- Playground: Pickers & tabs › Time picker (a wheel with every setting, and booking slots in Thai or English).

## 0.16.0 — 2026-12-04
- `@tandem/components` 0.11.0: new `multiSelect(el, { options, value, placeholder, max, creatable, closeOnSelect, name, disabled, words, onChange, onCreate })`.
  Pick several people, tags or options. Typing narrows the list (accents and case ignored, matching letters marked);
  picking one sends a chip flying from its row into the field while the other chips shuffle aside. Backspace in an
  empty field marks the last chip, a second Backspace removes it. Options can show an avatar (`person`), a colour
  dot (`color`) or an icon, and be grouped. `creatable` offers to create what was typed (sync or async), `max` dims
  the rest of the list and shakes on one more, `name` adds hidden inputs for plain forms. The list opens up or down,
  whichever has room inside the screen and any clipping box. Full keyboard: arrows, Enter, Escape, Left/Right along
  the chips, Delete.
- Packages that use `@tandem/components` now ask for `^0.11.0`.
- Playground: Forms › Multi-select (people, coloured tags or plain options with every setting, and a task form in Thai or English).

## 0.15.0 — 2026-12-04
- `@tandem/components` 0.10.0: new `photoUpload(el, { accept, max, maxSize, value, upload, concurrent, resize, cover, sortable, readOnly, capture, words, onChange, onReject, onUploaded, onError })`.
  Drop photos on it, click to choose or paste. Photos fly in from where they were dropped and sharpen as they load.
  While a photo uploads, a dark veil drains away from the bottom and a ring counts the percent; a tick pops when it
  is done, and a failed one turns red with a Retry button. Drag photos to reorder them (the first is the cover);
  on a phone, hold one to pick it up. Too big, wrong type or too many: the box shakes and says why. You bring the
  upload function (`progress` and an abort `signal` are passed in; removing a photo cancels its upload); without
  one the files are kept for a form. `resize` makes big photos smaller first. `settled()` waits for uploads.
- Packages that use `@tandem/components` now ask for `^0.10.0`.
- Playground: Forms › Photo upload (every option with sample photos and a pretend upload, and a listing form in Thai or English).

## 0.14.0 — 2026-12-04
- `@tandem/components` 0.9.0: new `signaturePad(el, { color, width, pressure, guide, tools, readOnly, words, onChange, onEnd })`.
  Sign with a finger, a pen or the mouse. The line is smoothed and gets thinner when you move fast and thicker
  when you slow down (a pen's pressure is used when there is one). The ink follows the text colour, so it stays
  readable in dark mode and redraws when the theme changes. The "Sign here" hint fades with the first stroke;
  undo lifts the last stroke off, clear dissolves it all, `replay()` draws it again at the speed it was signed.
  Export with `toImage()` (trimmed PNG, any background, dark ink), `toSVG()` or `toJSON()`, and load the strokes
  back with `fromJSON(data, { animate })`; they scale to any pad size. Shape: `--sig-ratio`.
- Packages that use `@tandem/components` now ask for `^0.9.0`.
- Playground: Forms › Signature pad (a pad with every option and image export, and an agreement form in Thai or English).

## 0.13.0 — 2026-12-04
- `@tandem/motion` 0.7.0: new `holdConfirm(button, { duration, look, tone, hint, done, back, haptic, onConfirm, onCancel })`.
  For actions that should not happen by accident. While held, colour floods the button from the left (the label
  turns white where it has passed), the button sinks in and the icon trembles harder near the end. Letting go
  early drains the colour with a small shake and a reminder ("Hold to confirm"). Holding to the end bursts a ring
  out, turns the icon into a tick that draws itself and changes the label. `look: 'ring'` fills a circle round a
  round icon button instead. Space or Enter held works the same, sliding a finger off lets go, phones buzz.
  With reduced motion the fill still shows how long to hold, but nothing shakes or bursts.
- Packages that use `@tandem/motion` now ask for `^0.7.0`.
- Playground: Motion › Hold to confirm (one button with every option, and a settings list in English or Thai).

## 0.12.0 — 2026-12-04
- `@tandem/components` 0.8.0: new `kanban(el, { columns, cards, render, strictLimit, canDrop, onMove, onOpen, onAdd, words })`.
  Columns of cards you drag between columns or up and down. The picked-up card lifts off the board, hangs from
  where you hold it and swings with your speed; a dashed gap opens where it will land and the other cards slide
  aside; letting go flies it into the gap with a small settle. Column limits (amber when full, red when over, or
  refused with `strictLimit`), your own drop rules (a refusing column tints red), the board and columns scroll
  near the edges while dragging. On phones, hold to pick up and columns snap one at a time. Full keyboard moves
  with spoken status, every text replaceable through `words`. API: cards, add, update, move, remove, setCards.
- Playground: Components › Data display › Kanban board (a team board with limits and rules, and plain cards in
  Thai or English).

## 0.11.0 — 2026-12-04
- `@tandem/components` 0.7.0: new `dateRange(el, { mode, value, months, min, max, disabled, count, minDays, maxDays,
  presets, locale, weekStart, words, onChange, onInvalid })` and `formatRange(value, { locale, count })`.
  A month calendar for one date or a start and an end. The start pops with a ripple; moving over the days shows a
  light band and a small tag counting the days (or nights); picking the end fills the band in like ink from start to
  end. Taken days are struck out and a range cannot run across them (the tag turns red and the day shakes; a second
  tap starts over there). Months slide in from the side they come from; two months side by side drop to one when
  narrow. Quick picks, min/max, Thai or any locale (month names from the browser), full keyboard support.
- Playground: Components › Pickers & tabs › Date range (a calendar with every option, and a field that opens it
  as a pop-over on a computer or a bottom sheet on a phone).

## 0.10.0 — 2026-12-04
- `@tandem/components` 0.6.0: new `swipeItem({ body, start, end, id, look })` and
  `swipeActions(list, { full, fullAt, single, haptic, onAction, onOpen, onClose })`. Slide a list row sideways to
  show buttons behind it: they fan out from under each other and each icon grows as it comes into view. Past half
  way (or after a quick flick) the row stays open. A long pull stretches the edge button over the row, its icon
  riding with the finger, with a small pop and a phone buzz; letting go runs it. `remove: true` slides the row off
  and closes the gap, and `ctx.undo()` slides it back in. One row open at a time, a tap elsewhere shuts it,
  `peek()` nudges a row to teach the gesture. Real buttons, keyboard (← → Escape), `touch-action: pan-y` so
  lists still scroll. Neutral by design: any row HTML, any labels and language, five tones.
- Playground: Components › Data display › Swipe actions (an inbox, and a phone task list in Thai or English).

## 0.9.0 — 2026-12-04
- `@tandem/components` 0.5.0: new `timeline(el, { rows, items, from, days, locale, edit, onChange, onOpen, onAdd, onClash })`.
  A booking calendar: rows (bikes, rooms, people) against days, with a bar per booking. Drag a bar to another day
  or row, or stretch it from either end; it snaps to whole days and a dashed outline shows where it will land,
  turning red on a clash (letting go there springs the bar back with a shake). Bars glide to their new place,
  every change can be undone, and a red line marks now. Real pick-up and return times (not just dates), statuses
  booked / out / late / done / service, `edit: 'end'` for a rental already out (only longer), Thai dates via
  `locale: 'th-TH'`. On a phone, hold a bar to pick it up; a quick swipe still scrolls. Arrow keys move a bar.
- Playground: Components › Data display › Booking timeline (a bike rental calendar in Thai or English with a
  details drawer, and a team plan).

## 0.8.0 — 2026-12-04
- `@tandem/motion` 0.6.0: new `liquidTabs(el, { mode, splash, onChange })` and `liquidBar(items, { active, labels, goo })`.
  A phone tab bar where the bar and the bubble over the active tab are one liquid (an SVG goo filter). Picking a tab:
  'dip' shrinks the bubble into the bar's top edge, runs it along as a small wave with a coloured bead and swells it
  up at the new tab with a wobble and splashing droplets; 'glide' slides it across, stretching like a drop with
  droplets trailing. The active icon rides up into the bubble. Arrow keys, Home/End, `aria-current`, icon-only mode
  with labels kept for screen readers. Restyle with `--lq-*` variables on the bar or any parent.
- Playground: Motion › Liquid tab bar page (a phone with five tabs, and a floating icon-only bar).

## 0.7.0 — 2026-12-04
- `@tandem/motion` 0.5.0: new `expandSearch(el, { width, typing, autoClose, key, onInput, onSearch })` and
  `searchField({ placeholder, look, size })`. A round magnifier opens into a search field: it stretches out with a
  little overshoot, the magnifier swings like it is looking around, the hint types itself in and a close × draws
  itself. Escape clears, then closes; clicking away from an empty field closes it; an optional key (such as `/`)
  opens it from anywhere. It is a real `<form role="search">`, and it shrinks to fit in a tight row on phones.
- Playground: Motion › Expanding search page (a top bar, and a menu list that filters as you type).

## 0.6.0 — 2026-12-04
- `@tandem/motion` 0.4.0: new `edgeProgress(button, { label, wait, done, fail, back, width })`. The button's own
  outline is the progress bar: a line grows round the edge from the top centre while the label counts up and the
  arrow bobs. `set(null)` (size unknown) sends a short segment chasing round the edge; `done()` closes the outline,
  fills the button green, drops the arrow into the tray and draws a tick; `fail()` turns it red and shakes.
  Also exports `downloadIcon` (the arrow-and-tray SVG).
- `@tandem/components` 0.4.1: fix the red (danger) button's hover. It took the light hover background while the
  text stayed white, so the word disappeared; it now turns a darker red.
- Playground: Motion › Download button page (one button with timing, unknown size and fail controls, plus a list
  of files with a Download all button).

## 0.5.0 — 2026-12-04
- `@tandem/motion` 0.3.0: new `binEat(button, { order, chew, done, back })`. The bin on a Delete button opens its lid
  and eats its own label: letters hop in one by one, the bin gulps as each lands, the lid snaps shut, the bin chews,
  and “Deleted” rises in, then the word comes back. Also exports `binIcon` (the two-part bin SVG).
- Playground: Motion › Delete button page (single button + a file list that asks first and folds the row away).

## 0.4.0 — 2026-12-04
- `@tandem/components` 0.4.0: new code field — `otp()`, `bindOtp()`, `otpState()`, `otpClear()`, `otpValue()`.
  One box per character; typing moves on, Backspace goes back, paste and phone autofill fill every box.
  A right code turns green in a wave and gathers into a drawn tick; a wrong one shakes red and clears.
- `@tandem/motion` 0.2.0: new `sendOff(button, { path, trail, done, back })`. The plane icon winds back and flies off
  (climb, straight or loop-the-loop), turning to face its path and leaving a dotted trail; “Sent” and a drawn tick
  roll in, then it resets. Works on icon-only buttons too.
- Playground: Forms › Code field and Motion › Send button pages.

## 0.3.0 — 2026-12-04
- `@tandem/components` 0.3.0: new `grid(el, options)` data grid. Search, category-style filters, click-to-sort
  headers, pages, row checkboxes with a Delete bar, an Add row button, and editing cells in place (text, number,
  select, yes/no, date) with `validate()` messages. Rows glide to their new place when sorted or filtered, new rows
  slide in, deleted rows fold away and a saved cell flashes green. Full keyboard support.
- `@tandem/shell` 0.1.1: fix the hidden phone menu showing a sliver of the brand text at the top-left corner.
- Playground: new Data display › Data grid page with two examples.

## 0.2.0 — 2026-12-04
- `@tandem/overlays` 0.2.0: new `dropdown(select)` / `dropdowns(root)`. A normal `<select>` becomes an animated dropdown:
  the list pops out of the button, options slide in, a stretchy highlight follows the mouse and arrow keys, and the
  chosen text rolls in. Loading overlays plugs it into `bindAll()`, so it happens on its own.
- `@tandem/components` 0.2.0: `range()` slider (filled track, springy thumb), `swatch()` round colour picker,
  `.input--sm`, a styled native `<select>` fallback, and `enhance(fn)` for other packages to add binders.
- Fix: `bindSeg`, `bindTabs`, `bindChips`, `bindSwitches`, `bindChecks` can now be called more than once on the same
  element and every `onChange` runs. Before, a second call was ignored, so code tabs and some playground controls did nothing.
- `@tandem/motion` 0.1.1: `retitle()` plays again when the text is unchanged.
- Playground: Components split into five sections; every control now updates the code shown under it.

## 0.1.0 — 2026-12-04
- First release: `@tandem/tokens`, `icons`, `motion`, `components`, `overlays`, `shell`.
- Playground with Getting started, Foundations, Motion, Components, Overlays and Layout.
