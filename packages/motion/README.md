# @gecko-ui-kit/motion

Every animation helper, built on GSAP 3 (peer dependency). All of them respect
`prefers-reduced-motion`.

```bash
npm install gsap @gecko-ui-kit/motion
```
```js
import '@gecko-ui-kit/motion/motion.css'
import { indicator, rise, title, count, swap, drag, theme } from '@gecko-ui-kit/motion'
```

| Helper | What it does |
|---|---|
| `indicator(pill, target, opts)` / `trackIndicator` | Stretchy highlight: leading edge first, trailing edge follows |
| `swap(view, dir, render)` | Old page leaves, new page slides in from the direction of travel |
| `title(el)` / `retitle(el, text)` | Split a heading into letters that roll up |
| `rise`, `slide`, `deal`, `reveal` | Staggered entrances |
| `count(el, to, fmt)` / `countAll(root)` | Numbers that count up (`[data-count]`) |
| `bars`, `meter`, `ring`, `steps`, `growX`, `growY` | Data motion |
| `magnetic(root)` / `lift(root)` | `.magnetic` buttons follow the cursor, `[data-lift]` floats on hover |
| `pop`, `shake`, `flash`, `tick`, `wiggle` | Feedback |
| `drag(el, e, opts)`, `landFrom(el, rect)`, `sortable(root)` | Drag & drop with elastic landing |
| `theme(next, button)` / `toggleTheme` | Light/dark with a circle reveal from the button |
| `popIn`, `popOut`, `zoomFrom`, `fadeIn` | Overlay motions |
| `liquidTabs(el, opts)` / `liquidBar(items, opts)` | Liquid phone tab bar: the bubble over the active tab sinks and rises (or glides) to the new tab, melting into the bar |
| `expandSearch(el, opts)` / `searchField(opts)` | Search icon that opens into a field: it stretches out, the magnifier swings, the hint types itself in and a close × draws itself |
| `edgeProgress(button, opts)` | Download button: the outline fills round the edge as progress (or chases when the size is unknown), then the button fills and a tick draws |
| `holdConfirm(button, opts)` | Hold to confirm: colour floods the button (or a ring fills round it) while held, drains with a reminder if let go early, bursts into a tick when done |
| `binEat(button, opts)` / `binEat.reset` | Delete button: the bin opens its lid and eats the word letter by letter, then “Deleted” rises in |
| `sendOff(button, opts)` / `sendOff.reset` | Send button: the plane flies off (climb, straight or loop) with a dotted trail, then “Sent” and a drawn tick roll in |
| `speed(x)`, `reduceMotion(bool)` | Global speed / force reduced motion |

## Odometer
Numbers roll digit by digit, like the meter in a car: every digit is a reel that spins to its new digit, the reels
start one after the other from the right, and digits that stay the same don't move. When the number gets longer or
shorter the width glides; commas, currency signs and suffixes stay put. Screen readers get only the final text.
```js
import { odometer } from '@gecko-ui-kit/motion'

odometer(price, 29, { format: { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 } })
odometer(price, 23)                 // later: rolls down to $23 (format is remembered)
odometer(orders, 1284, { from: 0, duration: 1.2, stagger: 0.08, direction: 'up' })
```
Options: `format` (Intl options or a function), `locale`, `duration` (0.9), `stagger` (0.06), `direction` (`'auto'|'up'|'down'`),
`ease`, `from`. Returns the GSAP timeline. Row height: `--odo-lh`. With reduced motion the number just changes.

## Confetti
A burst of paper shoots up from a button (or any point), slows in the air and flutters down over the page, each piece
spinning, swaying and turning over before it fades. It draws on one fixed canvas that ignores the mouse; the canvas and
its animation frame are removed when the last piece lands. Colours come from the theme (`--accent` and the hues).
```js
import { confetti } from '@gecko-ui-kit/motion'

button.addEventListener('click', () => confetti(button))
const party = confetti({ x: innerWidth / 2, y: innerHeight }, { count: 200, spread: 70, shapes: ['rect', 'star'] })
await party          // resolves when the last piece is gone; party.stop() clears it now, confetti.clear() clears all
```
Options: `count` (120), `spread` (100°), `angle` (90 = up), `velocity`, `colors`, `shapes` (`rect circle strip star`),
`gravity`, `duration` (3 s), `zIndex` (9999), `reduced` (`'sparkle'` = a few soft twinkles at the origin, or `'none'`).

## Burger icon
Three lines that turn into an ✕: the outer lines slide to the middle while the middle one shrinks away, then they turn
and meet with a small springy settle; closing plays it backwards. `aria-expanded` and the button label follow.
```js
import { burgerIcon, burger, bindBurger } from '@gecko-ui-kit/motion'

menuButton.innerHTML = burgerIcon()
const menu = bindBurger(menuButton, { controls: 'main-menu', onToggle: (open) => { nav.hidden = !open } })
burger(otherButton, true)     // just the morph: ✕ (and aria-expanded="true")
```
`bindBurger` options: `onToggle`, `open`, `duration` (0.45), `words: { open, close }` (the label), `controls`, `escape`
(Escape closes and refocuses). Size with `--burger-w`, `--burger-h`, `--burger-t`, `--burger-r`, or `burger--sm` / `burger--lg`.
