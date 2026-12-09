# @gecko-ui-kit/motion

Every animation helper, built on GSAP 3 (peer dependency). All of them respect
`prefers-reduced-motion`. The one-shot helpers (`rise`, `reveal`, `count`, `ring`, `bars`, `steps`, `flash`, `pop`…)
return the GSAP tween or timeline (an empty timeline when there is nothing to play), so you can always chain on them.

GSAP is downloaded only by code that animates. The small helpers (`esc`, `RM`, `D`, `$$`, `reduceMotion`, `fine`,
`ready`, the words `setLocale` / `wordsFor` / `localized`…) live apart from it, so a page that only builds HTML with
Gecko (cards, `img()`, `email()`, `format`, meta tags, `renderShell`) never makes the visitor download GSAP.
`npm run check:size` keeps it that way.

TypeScript types are included (`index.d.ts`): editors suggest every option, and `tsc` checks them. No `@types` package needed.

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
| `drag(el, e, opts)`, `landFrom(el, rect)`, `sortable(root)` → `{ destroy }` | Drag & drop with elastic landing |
| `theme(next, button)` / `toggleTheme` | Light/dark with a circle reveal from the button |
| `popIn`, `popOut`, `zoomFrom`, `fadeIn` | Overlay motions |
| `liquidTabs(el, opts)` / `liquidBar(items, opts)` | Liquid phone tab bar: the bubble over the active tab sinks and rises (or glides) to the new tab, melting into the bar |
| `expandSearch(el, opts)` / `searchField(opts)` | Search icon that opens into a field: it stretches out, the magnifier swings, the hint types itself in and a close × draws itself |
| `edgeProgress(button, opts)` | Download button: the outline fills round the edge as progress (or chases when the size is unknown), then the button fills and a tick draws |
| `holdConfirm(button, opts)` | Hold to confirm: colour floods the button (or a ring fills round it) while held, drains with a reminder if let go early, bursts into a tick when done |
| `typewriter(el, opts)` | Types phrases letter by letter with a caret, deletes and types the next; screen readers get the whole text |
| `rotator(el, opts)` | One word in a sentence rolls (drops, slides, blurs) through a list; the slot's width glides to fit |
| `shine(el, opts)` | A band of light sweeps across text: on a loop, on view or on hover (CSS-only with `shine--loop`) |
| `highlighter(el, opts)` | A marker stroke draws behind the words in `<mark>` when they scroll into view |
| `scrollReveal(targets, opts)` / `blurIn` / `scrollProgress` | Blocks or words fade, rise, slide, zoom or blur in on scroll; a reading-progress bar |
| `marquee(el, opts)` | Endless sideways strip of logos or items; eases to a stop on hover; pause button |
| `tilt(targets, opts)` | Card leans toward the pointer in 3D with glare and `data-depth` layers |
| `spotlight(group, opts)` | A soft light follows the pointer across a group of cards and lights their edges |
| `expand(cards, panel, opts)` | Card expand: a card grows into its detail panel (shared parts fly across) and shrinks back |
| `ripple(targets, opts)` | Ripple: a soft ring of colour spreads from where you pressed a button, row or card and fades as you let go |
| `stackCards(list, opts)` | Stack cards: on scroll each card slides up and settles on top of the one before it; covered cards shrink and dim |
| `pullRefresh(list, opts)` | Pull to refresh: drag a list down at the top, a badge fills, spins while `onRefresh()` runs, then ticks |
| `binEat(button, opts)` / `binEat.reset` | Delete button: the bin opens its lid and eats the word letter by letter, then “Deleted” rises in |
| `sendOff(button, opts)` / `sendOff.reset` | Send button: the plane flies off (climb, straight or loop) with a dotted trail, then “Sent” and a drawn tick roll in |
| `speed(x)`, `reduceMotion(bool)` | Global speed / force reduced motion |
| `strictCsp()`, `styleAttr(css)`, `applyCss(root)`, `strictCspScript()` | Strict Content-Security-Policy mode (below) |

## Strict Content-Security-Policy

A Content-Security-Policy (CSP) is the browser's list of what a page may run. Its `style-src` rule decides which CSS
may apply. Without `'unsafe-inline'` (for example Astro's `security.csp`, or Next.js with a nonce), the browser blocks
every `style="…"` attribute written into HTML. Some Gecko pieces need those for sizes and colours (a ring's size, a
chart's colour, an icon's size). Styles set from JavaScript (`el.style`) are not blocked.

Turn on strict mode once, before Gecko draws anything, on the server too if it draws Gecko's HTML:

```js
import { strictCsp } from '@gecko-ui-kit/motion';
strictCsp();
```

Then Gecko writes `data-gk-css="…"` instead of `style="…"`, in every package (the React and Vue components too). A
small watcher copies those values into `el.style`: on the page as it loads, on everything added later, and again
when a value changes. With it off (the default) nothing changes.

So that sizes are right from the first paint, put the watcher in `<head>`, with your CSP's nonce or hash:

```js
import { strictCspScript } from '@gecko-ui-kit/motion';
const head = `<script nonce="${nonce}">${strictCspScript()}</script>`;
```

In Astro, `gecko({ csp: true })` from `@gecko-ui-kit/astro` does all of this, and Astro adds the hash itself.

Scripts: Gecko runs no `eval`, no inline event handlers and adds no `<script>` or `<style>` tags. The only inline
scripts are the optional ones you place yourself (`shellBootScript`, `strictCspScript`, the Astro theme script), so
give them your nonce or hash.

Your own HTML still needs to follow your policy: a `style="…"` you write yourself is blocked too. Use classes, or
write it with `styleAttr('…')`, which follows the switch.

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
`ease`, `from`. Returns the GSAP timeline. Row height: `--gk-odo-lh`. With reduced motion the number just changes.

## Confetti
A burst of paper shoots up from a button (or any point), slows in the air and flutters down over the page, each piece
spinning, swaying and turning over before it fades. It draws on one fixed canvas that ignores the mouse; the canvas and
its animation frame are removed when the last piece lands. Colours come from the theme (`--gk-accent` and the hues).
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
(Escape closes and refocuses). Size with `--gk-burger-w`, `--gk-burger-h`, `--gk-burger-t`, `--gk-burger-r`, or `burger--sm` / `burger--lg`.

## Typewriter
Text appears letter by letter behind a caret, with a slightly uneven, human rhythm (a little longer after commas and
full stops). With several phrases it types one, waits, deletes it and types the next. Thai vowels and tone marks arrive
together with their letter. Screen readers hear the whole text once (several phrases as a list), never single letters.
```js
import { typewriter } from '@gecko-ui-kit/motion'

// <p>We design <span id="what"></span></p>
const tw = typewriter('#what', { phrases: ['websites', 'mobile apps', 'online shops'] })
typewriter(message, { phrases: ['Your table is booked.'], loop: false, caret: 'block' })
tw.pause(); tw.play(); tw.set(['new', 'phrases']); tw.destroy()
```
Options: `speed` (0.06 s a letter), `jitter` (0.6), `eraseSpeed` (0.03), `erase` (`'backspace'|'select'`), `hold` (1.6),
`gap` (0.35), `delay` (0.3), `loop` (true), `caret` (`'bar'|'block'|'underscore'|false`), `whenVisible` (true), `locale`,
`label`, `onPhrase`. Caret colour `--gk-tw-caret`, selection `--gk-tw-sel`. With reduced motion each phrase appears whole.

## Word rotator
One word in a sentence keeps changing: the old word leaves, the new one rolls into the same slot (or drops, slides,
comes out of a blur, or rolls up letter by letter) and the slot's width glides to fit, so the rest of the sentence
moves over smoothly. Screen readers hear the sentence once with every word as a list.
```js
import { rotator } from '@gecko-ui-kit/motion'

// <h2>Rent a <span id="vehicle" class="gk-rot--pill">scooter</span> by the hour</h2>
const r = rotator('#vehicle', { words: ['scooter', 'city bike', 'e-bike'], effect: 'roll', every: 2.2 })
r.next(); r.go(2); r.pause(); r.play(); r.set(['a', 'b']); r.destroy()
```
Options: `words` (or `data-words="a|b"`, or child elements), `effect` (`'roll'|'drop'|'slide'|'blur'|'letters'`), `every`
(2.2 s), `duration` (0.6), `ease` (`back.out(1.6)`), `stagger` (letters), `auto` (true), `whenVisible` (true), `locale`,
`label`, `onChange`. `rot--pill` adds a highlight box (`--gk-rot-bg`, `--gk-rot-c`); `--gk-rot-lh` is the line height inside the slot.
With reduced motion the word simply changes.

## Shine text
A slanted band of light sweeps across the letters: repeating with a rest in between, once when it scrolls into view, or
when the pointer (or keyboard focus) arrives. The text stays real, selectable text.
```js
import { shine } from '@gecko-ui-kit/motion'

shine('.hero')                                       // brand gradient letters, white glint, repeats
shine('.status', { look: 'ink', duration: 1.2 })     // grey letters, ink band: a "loading…" shimmer
shine('.cta', { look: 'color', trigger: 'hover' })
```
```html
<!-- no JavaScript: CSS repeats the sweep (turned off with reduced motion) -->
<span class="gk-shine gk-shine--ink gk-shine--loop" style="--gk-shine-dur: 2.4s">Brewing your order…</span>
```
Options: `look` (`'gradient'|'ink'|'color'`), `trigger` (`'loop'|'view'|'hover'`), `duration` (1.4), `repeatDelay` (1.8),
`delay`, `ease`, `angle` (110°), `width` (12), `color`. Returns `{ play, pause, destroy, tween }`. CSS: `--gk-shine-c` (band),
`--gk-shine-base` (the letters' fill). With reduced motion there is no sweep.

## Highlighter
A marker stroke with soft, uneven ends draws behind the words in `<mark>`, left to right and one after another, when the
paragraph scrolls into view. A phrase that wraps gets a stroke on each line.
```js
import { highlighter } from '@gecko-ui-kit/motion'

// <p class="story">We roast in <mark>small batches</mark> every morning…</p>
const hl = highlighter('.story', { tone: 'amber' })
highlighter('.terms', { look: 'underline', once: false })
hl.reset(); hl.play()
```
Options: `selector` (`'mark'`), `look` (`'marker'|'underline'`), `tone` (`accent amber green rose sky violet`), `color`,
`trigger` (`'view'|'now'|'manual'`), `threshold` (0.6), `once` (true), `duration` (0.8), `stagger` (0.35), `delay`, `ease`.
`<mark class="gk-hl">` on its own is a still highlight; `--gk-hl-c` colour, `--gk-hl-h` stroke height. Without the script, or with
reduced motion, the words are simply highlighted.

## Scroll reveal & blur-in text
Blocks wait out of sight and arrive as they scroll into view: they fade, rise, slide, zoom or come into focus from a
blur, top to bottom when several arrive together. With `words: true` a paragraph arrives word by word (screen readers
still get the sentence once). It uses an IntersectionObserver, once or every time.
```js
import { scrollReveal, blurIn, scrollProgress } from '@gecko-ui-kit/motion'

scrollReveal('[data-reveal]')                                     // rise in, once
scrollReveal('.step', { effect: 'slide', once: false, root: panel }) // every time, inside a scrolling box
scrollReveal('.quote', { effect: 'blur', words: true })             // words come into focus one by one
blurIn('.hero p', { blur: 12 })                                     // the same word blur, right now
scrollProgress('.gk-scroll-progress')                                  // a reading line: --gk-progress 0 → 1
```
Options: `effect` (`fade rise slide zoom blur`), `words`, `y` (28), `x` (−32), `scale`, `blur` (10), `duration`, `stagger`
(0.08), `wordStagger` (0.04), `delay`, `ease`, `once` (true), `threshold` (0.2), `root`, `rootMargin`, `onEnter`, `onLeave`.
Returns `{ show(), reset(), destroy() }`. Put `data-reveal` on the targets so they are hidden before the script runs.
With reduced motion everything is simply there.

## Marquee
An endless strip of logos or items sliding sideways. The list is copied just enough to fill the strip (copies are
`aria-hidden` and `inert`) and the loop has no seam. Hover or focus slows it to a gentle stop; it stops off screen.
With reduced motion it is a still row you can scroll by hand.
```js
import { marquee } from '@gecko-ui-kit/motion'

// <div class="gk-marquee" aria-label="Our customers"><ul><li>…</li><li>…</li></ul></div>
const strip = marquee('.gk-marquee', { speed: 50, direction: 'left', button: '#pause-logos' })
strip.set({ speed: 80 })      // also play(), pause(), toggle(), refresh(), destroy()
```
Options: `speed` (px/s, 50), `direction` (`'left'|'right'`), `pauseOnHover` (true), `gap` (`--gk-marquee-gap`, 40px),
`fade` (soft edges, true), `button` (a pause/play button: aria-pressed + label), `words: { pause, play }`.

## Tilt card
The card leans toward the pointer in 3D and grows a touch, a soft glare slides across it, and `data-depth` layers float
above it and drift against the tilt. It springs back with a small wobble. Mouse and trackpad only; flat with reduced motion.
```js
import { tilt } from '@gecko-ui-kit/motion'

// <article class="product"><img data-depth="30" …><h3 data-depth="15">…</h3></article>
tilt('.product', { max: 12, scale: 1.03, glare: true })
```
Options: `max` (12°), `scale` (1.03), `perspective` (900), `glare` (true; colour `--gk-tilt-glare`), `parallax` (0.25),
`follow` (0.35 s), `spring` (1 s). Returns `{ reset(), destroy() }`. Keep `overflow` visible on the card.

## Spotlight cards
A soft light follows the pointer across a group of cards: the edges it touches light up and a faint glow fills them.
Tabbing to a card brings the light to it. Touch is ignored; with reduced motion the light doesn't glide or fade.
```js
import { spotlight } from '@gecko-ui-kit/motion'

spotlight('.features')                         // every child is a card
spotlight(grid, { items: '.plan', size: 300, follow: 0 })
```
Options: `items`, `size` (240 px), `follow` (0.2 s), `border` (true), `fill` (true), `focus` (true). Colour `--gk-spot-c`
(default `--gk-accent`), edge `--gk-spot-ring`. Uses the cards' `::before` / `::after`.

## Card expand
Tap a card and it grows into its detail panel: the surface swells from the card to the panel while the page dims,
parts with the same `data-expand="…"` in both (photo, name, price) fly from card to panel, and the rest of the panel
rises in. Closing plays it the other way. The panel is a dialog: focus moves in, Tab stays inside, Esc / the dimmed
page / any `[data-close]` closes it and focus returns to the card. One panel can serve every card through `fill`.
```js
import { expand } from '@gecko-ui-kit/motion'

expand('.bike', '.bike-panel', {
  fill: (panel, card) => {                       // put this card's details in before it opens
    panel.querySelector('h3').textContent = card.dataset.name
  },
})
```
```html
<button class="bike" data-name="Click 125"><img data-expand="photo" src="click.jpg" alt=""><b data-expand="name">Click 125</b></button>
<div class="bike-panel" hidden aria-label="Bike details">   <!-- at the end of <body> -->
  <img data-expand="photo" src="click.jpg" alt=""><h3 data-expand="name"></h3>
  <button data-close aria-label="Close">✕</button>
</div>
```
Options: `fill(panel, card)` (may return a promise), `trigger` (true), `duration` (0.6 s), `ease` (`'expo.out'`),
`shared` (true), `content` (what rises in; default the panel's children), `backdrop` (true), `lock` (true),
`onOpen` / `onClose` / `onOpened` / `onClosed`. Returns `{ open(card), close(), toggle(card), isOpen, card, panel,
set(options), refresh(), destroy() }`. The panel gets `.gk-expand`: a centred sheet, full screen on phones; size it
with `--gk-expand-w` / `--gk-expand-h` or give it your own position. Give photos a size before they load. With reduced
motion it just appears and goes.

## Ripple
Press a button, a row or a card and a soft ring of colour spreads out from the exact spot you touched, filling the
element; it fades when you let go (hold and it stays filled). Enter / Space start it from the middle. It is drawn in
its own clipped layer, so the element keeps its overflow, shadows and badges.
```js
import { ripple } from '@gecko-ui-kit/motion'

ripple('.gk-btn')                                     // every button there is now
ripple(list, { items: '.row' })                       // rows inside the list, also rows added later
ripple(card, { color: 'var(--gk-accent)', opacity: 0.18, center: true })
```
Options: `items`, `color` (the text colour; or `--gk-ripple-c`), `opacity` (0.22), `duration` (0.55 s), `center`
(false), `keys` (true). Returns `{ els, play(el, x, y), destroy() }`. Disabled elements do not ripple. With reduced
motion nothing spreads.

## Stack cards
As you scroll, each card slides up and settles on top of the one before it, like a deck being dealt onto a pile. A thin
edge of every earlier card still shows, and the covered cards shrink back and dim the more cards lie on them. It
follows the scroll exactly, in the page or in any scrolling box.
```js
import { stackCards } from '@gecko-ui-kit/motion'

stackCards('.steps')                                  // every child is a card
stackCards(list, { top: 72, peek: 14, shrink: 0.05, dim: 0.3 })
```
Options: `items`, `top` (24 px: where the first card stops; add your header's height), `peek` (12 px), `shrink`
(0.04 per card), `dim` (0.25). Returns `{ els, refresh(), destroy() }`; `refresh()` picks up added cards. Cards get
`position: sticky`, so no ancestor between them and the scrolling box may have `overflow: hidden`. With reduced
motion they still stack but do not shrink or dim.

## Pull to refresh
At the top of a list, drag down and the list follows your finger with growing resistance while a round badge slides in,
its arrow turns and its ring fills. Past the line it pops and says "Release to refresh"; let go and it spins while your
`onRefresh()` runs, shows a tick when its promise settles, then everything slides back. Screen readers hear
"Refreshing…" and "Updated".
```js
import { pullRefresh } from '@gecko-ui-kit/motion'

const pull = pullRefresh('.bookings', { onRefresh: () => fetch('/api/bookings').then(render) })
refreshButton.onclick = () => pull.refresh()          // the same thing from a button
```
Options: `onRefresh()`, `distance` (80 px to pull), `max` (130 px), `rest` (64 px while it spins), `mouse` (false:
touch only), `words` (`{ pull, release, busy, done }`). Returns `{ refresh(), busy, destroy() }`. Colour
`--gk-pull-c` (default `--gk-accent`). Works in the page or in a scrolling box; it only starts when that box is at its
top. With reduced motion nothing slides or spins.
